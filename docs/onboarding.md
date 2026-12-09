# Run AegisPay

## Public viewer

Install Node 24.22.1. Run the commands below from the repository root with Corepack pnpm 12.18.0. PowerShell users can invoke `corepack.cmd`. No provider credentials are required for the public page, recording or saved receipts.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open `http://localhost:3000` for the viewer or `http://localhost:3000/watch` for the recording. For a production build, run `corepack pnpm build` and then `corepack pnpm start`. The web build copies the canonical recording from the submission packet into its static media directory.

## Verification

```sh
corepack pnpm workspace:smoke
corepack pnpm verify:sdk-imports
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:unit
corepack pnpm test:spike
corepack pnpm build
python tools/check-docs.py
```

PostgreSQL integration tests use a dedicated PostgreSQL 17 database. With Docker running, execute `corepack pnpm db:setup`, then `corepack pnpm test:integration`. The setup binds to loopback and writes an ignored `.env.integration.local`. Tests create an owned UUID schema, apply migrations and remove their own schema afterward.

Browser tests need the production web server and Chromium. Set `UI_BASE_URL` to the local origin and `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` if using a separately installed browser. Run `corepack pnpm exec playwright test tests/e2e --workers=1`. The private-console test responses are synthetic. [Test coverage](qa-test-plan.md) · [Observed results](verification.md)

## Private Testnet configuration

Use the [environment template](../.env.example) as a catalog. Put web values in `apps/web/.env.local` and worker values in `.env.worker.local`. Provision a dedicated application database and configure the Testnet RPC, deployed Noir contract IDs, native XLM asset, wallet identities and receipt key consistently on both processes. Generate distinct high-entropy role tokens and worker wake credentials. Keep model, Velo, agent signer and envelope-encryption secrets in the worker.

Apply the five checked-in migrations and starter catalog only to the intended application database, using `corepack pnpm db:migrate` and `corepack pnpm db:seed`. Start the web with `corepack pnpm dev`. For an independently provisioned operational context, `corepack pnpm worker` starts the durable consumers. Starting a funded worker can consume existing jobs. The historical integration harness uses a separate optional `.env.spike.local`. [Migrations](../src/server/db/migrations/) · [Hosting configuration](../deployment/README.md)

## Wallet and receipt access

Select the intended owner or merchant wallet on Stellar Testnet in Freighter. Review each setup or claim operation before signing. A new purchase requires a current policy and fresh task intent. The console can display existing receipts after their report-access windows expire. [Hosted product](demo-handoff.md) · [HTTP contracts](api-spec.md)
