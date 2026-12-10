# Verification and operating limits

## Spending-limit and receipt redesign

The December 11 demo rehearsal passed the production build, 36 browser tests, 128 unit tests, 50 offline SDK tests and 156 PostgreSQL 17.11 integration tests. One browser test holds the sign-in scripts while the page loads. The form waits until it can accept input, then submits the first role and token entered. The public viewer forwards sign-in to the account host, returns 404 for private routes and serves the recording in byte ranges.

On the hosted account site, the owner opened the receipt for the 0.03 Testnet XLM purchase and the merchant saw the separately confirmed payout. Both roles navigated their workspaces on desktop and phone and signed out. Each session then returned 401. The original report access window has expired. The receipt and public recording remain available for the demo. [Purchase record](https://aegispay-live.vercel.app/#use-case) · [Recording](https://aegispay-live.vercel.app/watch)

Chromium checks covered widths from 360 to 1920 pixels. Across 18 desktop and phone scans, axe reported zero automated A or AA violations. The same views fit at 200% text size. Each of the 12 shareable combinations of scenario and transaction step opened with the requested detail in both production builds with JavaScript disabled. [Browser tests](../tests/e2e/public-proof.spec.ts) · [Console tests](../tests/e2e/authenticated-console.spec.ts)

Across three cold homepage loads per profile, median largest contentful paint was 176 ms on desktop loopback and 1.02 s on a phone profile with 4× CPU throttling, 1.6 Mbps down and 150 ms latency. Median cumulative layout shift was 0 and 0.00034 respectively. The longest sampled interaction was 56 ms. Field INP and production-user percentiles were outside this local measurement.

## Recorded Testnet release

The December 10 recording release passed a frozen-lockfile install, type checks, ESLint, a production Next.js build, 128 unit tests, 50 offline SDK boundary tests, 156 PostgreSQL integration tests and 31 browser cases. The integration suite ran on pinned PostgreSQL 17.11 and left zero test schemas. Private browser tests used intercepted transport. The evidence navigation suite also covers keyboard and pointer access to the authorization, refusal and recovery records with client scripts blocked.

The purchase and recording opened at 1280, 390 and 320 pixels wide. The player has 20 selectable English cues and a seven-part transcript. The 113-second MP4 matched its source file byte for byte. Buffered chapter jumps worked. An immediate jump on a cold phone connection stalled for over 45 seconds in one run. Use the downloaded recording for an offline pitch.

Hosted owner and merchant sessions read their respective records on desktop and mobile, then returned 401 after logout. The existing receipt returned 200. Its expired report returned 403. A direct Velo status read matched the saved reservation, hashes and fee. Stellar independently reported the purchase at ledger 5,729,440 and the separate payout at ledger 5,729,654. A Gemini discovery call returned one tool proposal. [Purchase evidence](evidence/first-app-purchase-2026-11-14/report.md) · [Payout evidence](evidence/merchant-claim-2026-11-14/report.md)

The December 10 worker release checked the financial queue before and after restart. It had zero open jobs, runs, attempts, wallet operations or claims. Nonce 1 and the single payment, entitlement and claim were preserved. Private PostgreSQL backups of the Finals and older preview each restored with matching counts and contents for all 18 tables.

The historical November 9 application attempt is in a separate context and remains unresolved. Its budget stays held, and it grants no report access. New Testnet purchases need fresh owner consent. A second distinct purchase, full live recovery and revocation/reclaim qualification remain open. [Original checkpoint](evidence/finals-payment/actual-testnet-unresolved-checkpoint.json)

The active PostgreSQL service expires December 14 at 22:00:40 PH. Hosting hours, Gemini quota, Velo sponsorship and wallet access have separate limits. The public viewer, recording and PDF are independent of the application database. [Hosted application](demo-handoff.md) · [Coverage](qa-test-plan.md)
