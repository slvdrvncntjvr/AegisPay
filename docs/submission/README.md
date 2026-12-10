<a id="aegispay-submission-packet--draft"></a>

# AegisPay Finals

Gemini bought and read a fictional QuickSignal report for **0.03 Testnet XLM**. The owner had set a 0.10 XLM spending limit. The purchase receipt records what Gemini bought. A second transaction shows when the merchant collected the money.

**[Watch the Finals video · 1:53](https://aegispay-live.vercel.app/watch)** · **[Download the eight-slide pitch · PDF](https://raw.githubusercontent.com/slvdrvncntjvr/AegisPay/main/docs/submission/AegisPay-pitch-draft.pdf)** · **[Explore the public proof viewer](https://aegispay-live.vercel.app/)**

For offline viewing, download the [1080p Finals MP4](https://raw.githubusercontent.com/slvdrvncntjvr/AegisPay/main/docs/submission/AegisPay-finals-backup.mp4).

## In the recording

| Start | What to look for |
|---|---|
| 0:00 | The release decision and the owner's spending limit. |
| 0:13 | November 7 integration. The public viewer shows a 0.12 XLM request refused in contract simulation against a 0.10 XLM cap. |
| 0:32 | November 14 application purchase. Gemini finds QuickSignal and requests a quote. |
| 0:48 | The app saves the Velo reservation. Velo sponsors and submits the signed Noir authorization. |
| 1:05 | The gateway checks Velo's result against Stellar evidence before Gemini can read the report. |
| 1:23 | The merchant signs a separate claim to collect 0.03 Testnet XLM. |
| 1:38 | A proposed pilot with one developer and one data provider. |

The player offers selectable English captions and a transcript with chapter times. The downloadable Finals recording includes English narration and open captions. For a timed pitch, play the downloaded MP4 so chapter jumps work offline. The earlier 1:52 Drive recording covers the November 7 integration. [November integration replay on Drive](https://drive.google.com/file/d/1Z4gZgayrfRG39nrDYUSMEiVxbUK7GoSc/view)

## Follow the money

| Record | What it establishes |
|---|---|
| [Application purchase · November 14](../evidence/first-app-purchase-2026-11-14/report.md) | Ledger 5,729,440. One payment attempt authorized 300,000 stroops, credited the merchant's pending balance and unlocked QuickSignal for this buyer. |
| [Merchant payout · verified November 15 in Manila](../evidence/merchant-claim-2026-11-14/report.md) | Ledger 5,729,654. The merchant's separate signed claim transferred 300,000 stroops from escrow to the merchant wallet. Pending fell to zero. |
| [Later QuickSignal offer](../evidence/merchant-claim-2026-11-14/future-price.json) | The listed price changed to 0.04 Testnet XLM. The November 14 receipt still shows the accepted 0.03 XLM quote. |
| [November 7 integration proof](https://aegispay-live.vercel.app/) | The earlier SDK test shows a Noir authorization, Velo sponsorship of the same call, a separate claim and an over-cap simulation. |
| [Unresolved November 9 attempt](../evidence/live-setup-2026-11-14/original-identity-observation.json) | At the recorded check, 300,000 stroops remained reserved, zero were recorded as spent, and the buyer had no report access. |

The hosted application preserves the November 14 purchase and the merchant's claim. The original 15-minute report window has expired. Receipt metadata is still available to the owner. The public receipts above can be read without signing in. [Application sign-in](https://aegispay-finals-app.onrender.com/login)

<a id="draft-short-write-up"></a>

## Short write-up

A release assistant can read a free catalog listing, but a provider may charge for the advisory behind it. AegisPay lets the owner fund escrow and set a limit before the model shops. Gemini requested an HTTP 402 quote and bought QuickSignal from a catalog of two fictional reports. The app recorded the next payment nonce and reserved the quoted amount against the run's budget. A repeated request for that quote returns the original attempt. Prices, signing keys and payment permissions stayed outside the model.

The server-held agent key signed a Noir escrow authorization. AegisPay saved the Velo reservation before Velo Gas sponsored and submitted that same signed call. The gateway verified Velo's success against the Stellar transaction envelope, the Noir invocation and its event. It then granted the buyer access to the quoted report. If a payment is uncertain, the budget stays reserved while the worker checks the original reservation. The report stays locked.

## Presentation materials

Salvador Vincent Javier presents AegisPay at the December 12, 2026 Finals. To use the speaker notes and Q&A panel offline, save the HTML deck with GitHub's **Download raw file** control and open it in a browser. The display face is Bricolage Grotesque, distributed under the SIL Open Font License. [Presenter deck · HTML](deck.html) · [Timed speaker notes](pitch-deck.md) · [Pitch kit](../pitch-kit.md) · [AegisPay logo · transparent PNG](AegisPay-finals-logo.png) · [Font license](../../apps/web/public/fonts/OFL-Bricolage-Grotesque.txt)
