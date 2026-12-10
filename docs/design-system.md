# Interface design

The public viewer opens with Gemini's November 14 QuickSignal purchase. The signed-in console gives owners and merchants access to their own Testnet records. [Public viewer](https://aegispay-live.vercel.app/) · [Console access](https://aegispay-finals-app.onrender.com/login)

## Public evidence

The purchase record shows the two quoted offers, the 0.03 XLM authorization, the 15-minute report window and the separate merchant payout. The November 7 integration has its own date and receipt. Each evidence tab links to its own record, including the unsigned over-cap simulation and the recovery rule. The recording has native playback controls, selectable English captions and a chapter transcript. [Viewer source](../apps/web/src/components/purchase-page.tsx) · [Interactive integration](../apps/web/src/app/console.tsx)

## Type, color and layout

The viewer uses a warm paper background, dark green text and a mint accent. It pairs a locally served Bricolage Grotesque display face with a system sans serif for controls and prose. Transaction identities use monospace text. On a phone the purchase summary and actions stack. At projector sizes the dated purchase, video and operator sign-in remain visible. [Viewer styles](../apps/web/src/app/globals.css) · [Private-console styles](../apps/web/src/app/product.css)

## Owner and merchant console

Owners can review policy and wallet setup, start tasks and inspect run and payment history. Merchants can edit future offer prices and review their claim history. The server enforces the role and resource boundaries. An unsigned wallet action requires explicit confirmation in Freighter. Checking a submitted or unknown operation reads its existing identity. [Console](../apps/web/src/components/product/console.tsx) · [Access rules](security-compliance.md)

## Financial state and language

| Requirement | What the interface shows |
|---|---|
| INV-001 | The accepted quote keeps its original price. A change to a future offer is displayed separately. |
| INV-002, INV-004 | A confirmed authorization requires successful Velo execution and the matching Noir transaction evidence. |
| INV-003, INV-006 | A receipt identifies its buyer, report and access window. |
| INV-005, INV-010 | An uncertain handoff keeps the spend reserved. The user can inspect its status using the saved identity. |
| INV-007 | The model's stated choice is separate from the server's quote, policy and payment result. |
| INV-008 | An over-cap simulation is labeled as a simulation. Its refusal creates no signature or submitted transaction. |
| INV-009 | An authorization credits pending escrow. The merchant's separately signed claim transfers that balance. |

## Accessibility and interaction

Public views provide a skip link, keyboard-operable integration tabs, visible focus, meaningful link text and reduced-motion support. Private forms label their inputs, expose errors and preserve the distinction between loading, empty and unavailable data. Browser coverage exercises narrow screens and the 1280 × 720 projector layout. [Public browser tests](../tests/e2e/public-proof.spec.ts) · [Console browser tests](../tests/e2e/authenticated-console.spec.ts)
