<a id="aegispay-pitch-and-demo-runbook"></a>

# Presenting AegisPay

Salvador Vincent Javier · December 12, 2026 · StreamYard Finals, 7–10 p.m. Philippine time. The pitch runs five minutes, followed by three minutes of questions.

[Pitch deck · PDF](submission/AegisPay-pitch-draft.pdf) · [Speaker notes](submission/pitch-deck.md) · [Watch the Finals video · 1:53](https://aegispay-live.vercel.app/watch) · [Public proof viewer](https://aegispay-live.vercel.app/)

## Business narrative

A release assistant needs one piece of advice about a dependency. A catalog can tell it which reports exist. Its developer still has to decide what the assistant may spend and what to do if the API charges it but delivery is uncertain.

On November 14, Gemini obtained a quote, bought QuickSignal for 0.03 Testnet XLM and read the fictional report. The owner had funded 0.10 XLM of escrow. The app reserved the price against the task's budget, and Noir enforced the owner's per-payment limit and policy expiry. Velo sponsored the same authorization the agent signed. AegisPay checked the chain record before releasing the report. The merchant collected the pending payment in a second transaction. [Application purchase](evidence/first-app-purchase-2026-11-14/report.md) · [Merchant payout](evidence/merchant-claim-2026-11-14/report.md)

## Business Model Canvas

| Question | Proposed pilot |
|---|---|
| Who has the problem? | A team building a release assistant that occasionally needs specialist data, and a provider willing to sell one report at a time. |
| What would they gain? | The developer can limit spending and review a receipt. The provider can tie access to a paid quote and collect from escrow. |
| How would we reach and support them? | Work directly with one developer and one provider on a recurring release decision. Observe the first integration and a repeat use. |
| What would we operate? | The catalog, quote and access gateway, payment observer and receipt history. Core dependencies are Noir, Velo, Stellar and the model API. |
| What would it cost? | Measure model calls, worker and database hosting, RPC access, sponsored transaction fees and support per fulfilled request. |
| Who might pay? | Ask the provider to price a successfully fulfilled request. Customer demand, willingness to pay and margin are open questions. |

## Timed script and demonstration

Use the saved owner Run and Audit views and the merchant's saved claim. The purchase took place through the application before its history moved to the hosted service. The original policy and access window have expired. The receipt, merchant claim and public evidence can all be shown without a new signature or payment. [Hosted sign-in](https://aegispay-finals-app.onrender.com/login) · [Public purchase and payout records](submission/README.md#follow-the-money)

| Clock | Slide | What to show |
|---|---|---|
| 0:00–0:25 | 1 · Purchase | Introduce the release assistant and the 0.03 Testnet XLM purchase. |
| 0:25–1:00 | 2 · Choice | Compare the 0.03 XLM paid quote with the 0.12 XLM DeepTrace listing and the 0.10 XLM cap. |
| 1:00–1:50 | 3 · Run | Open the November 14 run. Point to discovery, quote, purchase and report read. Show one paid attempt and the receipt. |
| 1:50–2:35 | 4 · Verification | Trace one signed authorization through Noir, Velo Gas and the independent Stellar checks. Identify the November 7 integration as the earlier test. |
| 2:35–3:15 | 5 · Payout | Show the merchant's separate claim and the two ledger numbers. Point out the zero pending balance after payout. |
| 3:15–3:55 | 6 · Uncertain payment | Show the reserved amount and locked report in the November 9 case. Explain what the November 7 over-cap simulation establishes. |
| 3:55–4:30 | 7 · Pilot | Describe one developer, one provider and the decision the report would need to improve. |
| 4:30–5:00 | 8 · Invitation | Invite a developer and a provider to bring a recurring release decision and a report endpoint. Leave the public receipts on screen. |

If the hosted console is waking, play **0:32–1:22** of the Finals video during slide 3 and **1:23–1:38** during slide 5. Let the recording narrate those excerpts. The November 7 Drive replay covers the earlier SDK integration. [Local Finals MP4](submission/AegisPay-finals-backup.mp4) · [Chapter guide](submission/README.md#in-the-recording)

## Q&A ownership map

Salvador Vincent Javier takes the product, engineering and business questions.

| Question | Answer |
|---|---|
| Did the model buy anything? | Yes. Gemini requested and accepted the QuickSignal quote, then read the fictional report. The payment and separate payout are real Stellar Testnet transactions. |
| Who controls how much it can spend? | The owner funds finite escrow and signs a policy with a cap and expiry. The app enforces the run budget and the accepted price. The model has no signing key. |
| What does each SDK do? | Noir prepares the escrow call under the owner's policy. Velo Gas sponsors and submits that signed authorization. The worker saves the reservation ID before dispatch so later checks can identify the original payment. |
| How does the API know which report to release? | The gateway binds the buyer, quoted resource, asset, amount and merchant to the payment. It checks successful Velo execution, independently verifies the chain envelope and Noir call, and matches the event. The event alone omits the agent and asset. |
| What happens if the payment times out? | The original reservation stays under observation. Spending capacity stays reserved and the report stays locked. Rechecking the reservation uses no new signature or payment. |
| Did the merchant get paid immediately? | Authorization credits the merchant's pending balance. The merchant signed a separate claim for 0.03 Testnet XLM. It was verified after midnight on November 15 in Manila. |
| Why does QuickSignal now show 0.04 XLM? | The merchant changed the price for later quotes. The November 14 receipt still shows 0.03 XLM. The receipt remains available after the report's 15-minute access window. |
| Is this x402? | AegisPay uses HTTP 402 for its own quote and access flow. The integration has not been certified against x402 v2. |
| Who would pay for this? | A provider fee per fulfilled request is one option to test. The proposed pilot would measure benefit to the developer and cost to the provider. |

## Interview probes for the proposed pilot

1. Show us the last release decision where the free listing left a question unanswered. What did you do next?
2. Which report would have changed that decision, and how often does that question recur?
3. What did it take to buy and integrate a similar API response? What happened when a request failed after payment?
4. Would you bring a recurring task or a report endpoint to a pilot, and what outcome would justify using it again?
