# Architecture

AegisPay separates a model's choice of report from authority to spend. Four pnpm workspaces share an integer-valued payment protocol. PostgreSQL persists quotes, tasks, jobs, reservations and entitlements across process restarts.

## Context diagram

```mermaid
flowchart LR
  W[Owner or merchant console] --> API[Next.js Node routes]
  API <--> DB[(PostgreSQL 17)]
  API -->|Wake| Worker[Node worker]
  Worker <--> DB
  Worker <--> Model[Gemini]
  Worker -->|Authorize| Noir[Noir Device Registry, Agent Registry, Payment Escrow]
  Worker -->|Sponsor and submit| Velo[Velo Gas Station]
  Velo --> Chain[Stellar Testnet]
  Noir --> Chain
  Chain -->|Transaction and event evidence| Worker
```

## Components & responsibilities

- `apps/web` serves the public receipt viewer, recording and role-specific console. Its Node routes authenticate the caller and enforce ownership, origin and input constraints.
- `apps/server` consumes PostgreSQL jobs under leases. It runs the model loop, executes payment handoffs and observes submitted wallet operations by their saved identities.
- `packages/agent` bounds model turns, tool steps and run time. `packages/shared` defines the schemas shared across process boundaries.
- `src/server` owns the database, domain rules, verification and server-only report bodies. Neither a browser nor the model receives the agent's signing key. [Worker entry](../apps/server/src/index.ts) · [Gateway](../src/server/http/application.ts)

## Data flow

1. The owner registers a device and agent, sets a finite policy and funds escrow with a wallet signature. The merchant sets prices for future offers.
2. The model discovers offers, requests a quote and may accept it. Trusted code checks the immutable terms, run budget, policy, available escrow and next nonce. Acceptance reserves the amount atomically.
3. The worker prepares and inspects a Noir authorization, signs it with the constrained agent key, then asks Velo to sponsor it. It persists the Velo reservation and inner hash before a single financial submission.
4. The verifier checks the successful outer transaction, inner invocation and matching contract event. Time-limited access binds the owner, run, resource and paid quote. The verified amount credits merchant-pending escrow. A separately signed merchant claim transfers the payout.
5. If submission is uncertain, the reservation and held budget survive. A recovery job observes the existing identity. [Worker handoff](../apps/server/src/worker/payment.ts) · [Evidence matcher](../src/server/integrations/payment-verifier.ts) · [Receipt records](data-model.md)

## Key technology choices

Node 24.22.1 runs Next.js 16.4.5 and the worker. Drizzle and PostgreSQL guard financial state with transactions, constraints and triggers. Noir 0.3.0 requires Stellar SDK 16.x and this application pins 16.4.1. Velo 1.0.0 supplies Gas Station. Gemini 3.5 Flash proposes tools over its REST API. [Workspace manifest](../package.json) · [Pinned integrations](research.md)

## Integration points

Freighter signs human-controlled wallet operations on Stellar Testnet. The server compares the returned signed envelope to the prepared terms. The worker checks the selected asset, ledger evidence and contract identities. No separate checkout or webhook is needed for the recorded purchase. [Wallet domain](../src/server/domain/wallet.ts) · [Testnet evidence](evidence/first-app-purchase-2026-11-14/report.md)

## Deployment topology

The Finals web, worker and database run on Render. The private web process has session and database access. The worker holds the model, sponsorship, signing and envelope-encryption credentials. Vercel separately serves the public viewer and recording, which require no database or financial credentials. [Hosting](../deployment/README.md)

## Scaling and limits

The delivered context has one owner, one agent, one merchant and two fictional API reports. Leases, unique constraints, persisted nonces and reservations serialize competing financial actions. Multi-tenant checkout, mainnet operation and unrestricted agent spending are outside this implementation. [Security](security-compliance.md) · [Validation](verification.md)
