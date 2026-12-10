# Interface design

The public entry point explains how an owner can cap an assistant’s spending on paid API reports. A dated QuickSignal receipt illustrates the product. Owners and merchants sign in to their own Testnet workspaces. [Viewer source](../apps/web/src/components/purchase-page.tsx) · [Account access](../apps/web/src/app/login/page.tsx)

## Public evidence

The November 14 receipt links to the sponsored transaction. Its purchase record shows the accepted quote, the unpurchased offer, the 15-minute report window and the separately signed payout. The November 7 authorization and unsigned over-cap simulation have their own integration section. The recovery rule describes the behavior of an unresolved payment. The walkthrough includes native playback controls, English captions, a chapter transcript and a downloadable MP4. The repository submission directory holds the pitch and supporting media. [Interactive integration](../apps/web/src/app/console.tsx) · [Walkthrough](../apps/web/src/app/watch/page.tsx) · [Submission materials](submission/README.md)

## Type, color and layout

Use warm ivory for the page, pine for primary actions and green for verified state. Each status also has a text label. The locally served Bricolage Grotesque sets headings and large amounts. The homepage uses a system serif for the spending-limit phrase. Controls and prose use a system sans serif, with monospace for dates and identifiers. Align amounts and labels as a receipt and use thin rules to group related entries. At narrow widths the navigation takes a second row and the receipt follows the product description. [Shared styles](../apps/web/src/app/globals.css) · [Evidence styles](../apps/web/src/app/proof.css) · [Private-console styles](../apps/web/src/app/product.css)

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

Public views provide a skip link, visible focus and reduced-motion support. Saved evidence links show the selected scenario and transaction step in the first HTML response. The keyboard can switch tabs, and Back restores the previous scenario. Native disclosures expose the receipt, recovery rule and transcript. Private forms label their inputs and distinguish loading, empty and unavailable data. Browser coverage includes phone, tablet and wide desktop sizes. [Public browser tests](../tests/e2e/public-proof.spec.ts) · [Console browser tests](../tests/e2e/authenticated-console.spec.ts)
