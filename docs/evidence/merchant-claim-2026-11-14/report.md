# QuickSignal merchant payout

On November 14, 2026, the merchant signed a claim for **0.03 Testnet XLM**. Stellar recorded it at 15:58:34 UTC in ledger 5,729,654. The verifier matched the signed invocation, the Noir claim event and a native-token transfer to the merchant. RPC and Horizon agreed on the outcome. [Claim verification](verification.json) · [Stellar Expert](https://stellar.expert/explorer/testnet/tx/ccebd961e44e4b8550688a43d0e6938bb97385fade73bb47a2d7016407eb9a96)

| Recorded field | Value |
|---|---|
| Claim transaction | `ccebd961e44e4b8550688a43d0e6938bb97385fade73bb47a2d7016407eb9a96` |
| Gross transfer | 300,000 stroops |
| Claim transaction fee | 10,068 stroops |
| Merchant balance awaiting claim | 300,000 stroops before, zero after |
| Remaining device escrow | 700,000 stroops |

The earlier purchase authorized the payment and released one report. The claim moved the pending balance to the merchant. The application retained one purchase attempt, one entitlement and one claim. [Original purchase](../first-app-purchase-2026-11-14/report.md)

The merchant later changed QuickSignal's price for future quotes to **0.04 XLM**. The accepted quote remained 0.03 XLM and kept its original terms hash. The price update created no payment. [Price-change record](future-price.json)
