# AegisPay pitch and speaker notes

Salvador Vincent Javier · Stellar Testnet · December 12, 2026 Finals. Eight slides run five minutes, with three minutes for questions. Open the downloaded HTML for presenter controls. The arrow keys move between slides, N toggles notes and Escape closes notes or questions. [PDF](AegisPay-pitch-draft.pdf) · [HTML deck](deck.html) · [Watch the Finals video · 1:53](https://aegispay-live.vercel.app/watch)

## Slide 1 — An agent bought a specialist report

**0:00–0:25 · 25 seconds**

A release assistant needs advice about a dependency. Its developer wants it to buy a useful report without giving it an open wallet. On November 14, Gemini bought QuickSignal for 0.03 Testnet XLM and read it. Here is the choice it faced and the receipt its owner got back.

## Slide 2 — Which report fits a 0.10 XLM limit?

**0:25–1:00 · 35 seconds**

The free catalog describes two fictional reports. QuickSignal offers a short advisory. DeepTrace offers a deeper investigation. The owner funded 0.10 Testnet XLM and set a per-payment cap. QuickSignal cost 0.03. DeepTrace was listed at 0.12. Gemini could choose which report would help. It could also finish without buying. The app checked the quoted price against the money left in the task.

## Slide 3 — Gemini bought and read QuickSignal

**1:00–1:50 · 50 seconds**

Follow the four steps in this saved run. Gemini found the reports, asked for a QuickSignal quote, accepted it and read the report. The receipt shows one payment attempt for 300,000 stroops. The price later rose to 0.04 XLM, but the buyer's quote still says 0.03. The report was available to this buyer for fifteen minutes. Today we can open the receipt and see when that access expired.

**Show** the saved Run and its receipt in Audit. The public purchase record shows the same amounts and ledger. If the console is waking, play 0:32–1:22 of the Finals video. [Application purchase record](../evidence/first-app-purchase-2026-11-14/report.md)

## Slide 4 — Velo submits the signed Noir call

**1:50–2:35 · 45 seconds**

Noir prepares an escrow authorization under the owner's policy. The agent key signs it on the server. AegisPay saves the Velo reservation before handing over the signed call. Velo Gas sponsors the fee and submits that call. The gateway then checks Velo's success against the Stellar envelope, the Noir invocation and its event. The event leaves out the agent and asset, so the gateway checks them in the transaction before unlocking the quoted report.

**Show** the November 7 integration in the public viewer. Its inner authorization and outer fee-bump hashes identify one payment. The separate merchant claim has its own hash. [November 7 proof viewer](https://aegispay-live.vercel.app/)

## Slide 5 — When did the merchant get paid?

**2:35–3:15 · 40 seconds**

Look at the two ledger numbers for the November 14 purchase. The first records the authorization. It moved 0.03 XLM into the merchant's pending balance. The merchant then signed a separate claim. The second ledger records a transfer from escrow to the merchant wallet. The pending balance fell to zero. We verified that payout after midnight on November 15 in Manila.

**Show** the saved merchant claim and the gross transfer. If using the video, play 1:23–1:38 during this slide. [Merchant claim and transfer](../evidence/merchant-claim-2026-11-14/report.md)

## Slide 6 — What if the payment is uncertain?

**3:15–3:55 · 40 seconds**

An earlier attempt on November 9 shows why the reservation matters. Velo returned a conflict, and the chain lookup found no matching transaction. Neither answer settled the payment. The app kept 300,000 stroops reserved, recorded zero spent and kept the report locked. It can check that original reservation again. On November 7, a different request exceeded the cap. The deployed contract refused it in simulation, before anyone signed or submitted it.

## Slide 7 — Would the report change a release decision?

**3:55–4:30 · 35 seconds**

I'd like to try this with a developer who reviews dependency updates and a provider who sells a relevant report. Start with a decision the developer makes every week. See whether the report changes what ships. Then measure the effort to connect the API, the cost of fulfilling a request and whether the provider would pay a fee to handle it this way.

<a id="slide-8--next-one-complete-purchase-verified-end-to-end"></a>

## Slide 8 — Bring a release decision and a report

**4:30–5:00 · 30 seconds**

If you build a release assistant or publish specialist data, bring one recurring question or one report endpoint. The two receipts here show what a pilot could inspect after a purchase. One records what Gemini bought and the other shows what reached the merchant. The video walks through both in under two minutes.

## Three-minute Q&A

- **Who sets the limits?** The owner signs the finite policy and funds escrow. The app reserves the accepted price against the task budget. A fresh purchase needs a current owner policy and fresh task intent.
- **What binds payment to the report?** The gateway matches the verified payment to the buyer, immutable quote and exact resource. An unknown payment grants no entitlement. The receipt remains after the access window expires.
- **Which run does the public proof viewer show?** Its interactive authorization, over-cap simulation and claim come from November 7. The later Gemini application purchase and payout have their own records.
- **Was the purchase made on the hosted site?** It ran in the application before its history moved to the hosted service. The hosted console preserves that history.
- **What is the business model?** A fee per fulfilled request is a proposal for the pilot. Customer demand and unit costs still need to be measured.

[Pitch kit and demonstration cues](../pitch-kit.md) · [Recording and public receipts](README.md)
