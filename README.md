# AegisPay

AegisPay lets an AI assistant buy an API report within a spending limit set by its owner. The provider releases the report after it verifies the quoted payment on Stellar Testnet.

**Live website** · [Explore the payment](https://aegispay-live.vercel.app/) · [Owner and merchant sign-in](https://aegispay-finals-app.onrender.com/login)

**Video (1:53)** · [Watch the purchase and payout](https://aegispay-live.vercel.app/watch)

**Pitch deck** · [Eight slides (PDF)](docs/submission/AegisPay-pitch-draft.pdf)

**Team** · Salvador Vincent Javier

## Problem

A release engineer may need one dependency report from a paid API. Giving an assistant a reusable payment credential gives it more authority than that purchase requires. The API provider also needs a way to tell whether a particular request was paid.

## Solution

AegisPay lets the assistant compare reports and accept a fixed quote. Its owner sets a spending limit and funds an escrow. The API checks the payment against the quote before it grants access. In the recorded run, Gemini bought QuickSignal for **0.03 Testnet XLM** and read the report. The reports are fictional release-triage fixtures. [Purchase record](docs/evidence/first-app-purchase-2026-11-14/report.md)

## How the agentic payment works

1. The assistant discovers two offers and requests an HTTP 402 quote for QuickSignal. The quote fixes the report, merchant, asset, amount and expiry.
2. Accepting it reserves 300,000 stroops against the task budget. The worker checks the owner's Noir policy and escrow, allocates a nonce, and signs that specific authorization.
3. Velo sponsors the transaction. The worker saves Velo's reservation ID and the inner transaction hash before submitting once. If the outcome is uncertain, it observes that same reservation and keeps the budget held.
4. The gateway matches successful Velo execution with the Stellar envelope, the Noir invocation and the authorization event. The assistant can then read the report for 15 minutes. The merchant signs a separate claim to collect the escrowed payment. [Payment worker](apps/server/src/worker/payment.ts) · [Receipt verification](src/server/integrations/payment-verifier.ts)

## Architecture

```mermaid
flowchart LR
  O[Owner or merchant] -->|Freighter| W[Next.js console and API]
  W <--> D[(PostgreSQL)]
  W -->|Wake| R[Node worker]
  R <--> D
  R <--> G[Gemini tool loop]
  R -->|Signed Noir authorization| V[Velo Gas Station]
  V --> S[Stellar Testnet · Noir contracts]
  S -->|Envelope, invocation and event| R
```

The public viewer pairs the QuickSignal receipt with the available report prices, the time-limited access and the separate merchant payout. A second record explains the earlier contract integration. The authenticated console reads the owner's runs, receipts and policy, or the merchant's offers and claims. [Architecture](docs/system-design.md) · [HTTP API](docs/api-spec.md)

## Noir integration

`@noirx402/agent-sdk` **0.3.0** connects the Device Registry, Agent Registry and Payment Escrow. The worker calls `getDeviceOwner`, `getDeviceAgent`, `getPolicy`, `getEscrowToken` and `checkPayment` against the quoted asset and amount. It uses `prepare` to build the `authorize` invocation, inspects it, then signs. Freighter handles owner setup and the merchant's claim. [Authorization calls](apps/server/src/worker/live-adapter.ts#L25-L35) · [Wallet operations](src/server/domain/wallet.ts) · [Contract and ABI checks](scripts/verify-contracts.ts)

## Velo integration

`@carts1024/velo-sdk` **1.0.0** carries that same signed authorization through Gas Station. The worker calls `gas.sponsor`, persists the reservation, calls `gas.submit` with retries disabled and uses `gas.getStatus` to observe the original identity. The recorded outer transaction charged **85,639 stroops** in fees. [Sponsorship, submission and status](apps/server/src/worker/payment.ts#L117-L153) · [Velo client](src/server/integrations/velo.ts)

## Testnet proof

| November 14 application transaction | Ledger | Evidence |
|---|---:|---|
| QuickSignal purchase, 0.03 XLM | 5,729,440 | [Stellar Expert](https://stellar.expert/explorer/testnet/tx/01067cca03fa5de9c03bdc401b999fa4b241c3677721ce98a57f66848ad304a2) · [Purchase verification](docs/evidence/first-app-purchase-2026-11-14/verification.json) |
| Merchant claim, 0.03 XLM | 5,729,654 | [Stellar Expert](https://stellar.expert/explorer/testnet/tx/ccebd961e44e4b8550688a43d0e6938bb97385fade73bb47a2d7016407eb9a96) · [Claim verification](docs/evidence/merchant-claim-2026-11-14/verification.json) |

The original report-access window and owner policy have expired. The receipt retains the original price and nonce. The public viewer also includes the separate November 7 SDK transaction and an over-cap contract simulation. [November 7 source record](docs/evidence/testnet/spike-c080d947-714b-43cf-92d0-ad9ed7c01439-1794064999769.json)

## Repo structure

| Directory | Contents |
|---|---|
| `apps/web/` | Public proof viewer, sign-in, private console and Node API routes |
| `apps/server/` | Durable job consumers, wallet observation and payment execution |
| `packages/agent/`, `packages/shared/` | Tool-loop limits, shared schemas and types |
| `src/server/` | Quotes, authorization, database migrations, receipt verification and provider adapters |
| `tests/`, `scripts/` | Unit, PostgreSQL, browser and SDK checks |
| `deployment/`, `docs/` | Runtime configuration, technical references, transaction records and pitch materials |

## Run it locally

Use Node **24.22.1** and Corepack pnpm **12.18.0**. From the repository root, start the public viewer:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open `http://localhost:3000`. The public viewer works without keys or a database. On Windows, use `corepack.cmd` if PowerShell blocks the script shim.

For local database and payment-boundary tests, start Docker and run `corepack pnpm db:setup`, then `corepack pnpm test:integration`. Unit tests run with `corepack pnpm test:unit`. To operate a private Testnet instance, configure the web and worker separately and use Freighter with the intended Testnet account. [Setup and verification](docs/onboarding.md)

## Environment variables

| Names | Purpose | Source |
|---|---|---|
| `APP_ORIGIN`, `DATABASE_URL`, `TEST_DATABASE_URL` | Web origin, application storage and isolated test storage | Local runtime, PostgreSQL and `db:setup` |
| `GEMINI_API_KEY`, `AGENT_MODEL` | Worker model access and model selection | Google AI Studio project |
| `VELO_GAS_API_KEY`, `VELO_GAS_BASE_URL` | Testnet transaction sponsorship | Velo Gas Station project |
| `STELLAR_RPC_URL`, `NOIR_*_ID` | Network and deployed contract identities | Stellar Testnet RPC and the hackathon contract deployment |
| `AGENT_SECRET`, `ENVELOPE_ENCRYPTION_KEY`, `RECEIPT_SIGNING_KEY` | Agent signer, stored-envelope encryption and receipt authentication | Dedicated Testnet agent key and independently generated server secrets |
| Role tokens, public wallet addresses and worker wake settings | Bind each role and authorize the web-to-worker wake request | Operator configuration |

The variable catalog identifies the process that receives each value. Keep worker credentials out of web configuration. [Full environment template](.env.example)

## Screenshots

![AegisPay spending limits and the November 14 QuickSignal purchase receipt for 0.03 Testnet XLM.](docs/images/payment-proof.png)

![The dated November 7 integration receipt shows the inner authorization, outer sponsored transaction and separate merchant claim.](docs/images/receipt-detail.png)

## What's next

Qualify a second purchase after a price change and exercise revocation and recovery end to end on Testnet. The earlier unresolved application attempt retains its original reservation and grants no report access.

## Credits

Noir provides the wallet policy and escrow contracts. Velo provides transaction sponsorship and status. AegisPay uses the Stellar SDK, Freighter, Gemini, Next.js, PostgreSQL and Drizzle. Bricolage Grotesque ships under the SIL Open Font License. [Font license](apps/web/public/fonts/OFL-Bricolage-Grotesque.txt)
