<a id="aegispay-submission-packet--draft"></a>

# AegisPay submission packet

Prepared 2026-11-07 for Salvador Vincent Javier (solo; Discord handle unconfirmed). Updated Nov18: the hosted Testnet application preserves the verified Nov14 Gemini purchase/report and separate claim verified Nov15Manila; broader production qualification remains deferred. The supplied handbook is local ignored source; basename/update/SHA256 and page mapping are in [research](../research.md#builder-handbook-reconciliation--2026-11-07).

## December Finals media

The 1:53 Finals backup shows the public proof viewer, Gemini’s 0.03 Testnet XLM purchase on November 14, and the separate merchant claim verified November 15 in Manila. It uses English synthetic narration and on-screen captions. The 1080p H.264/AAC file passed full decoding and browser playback checks. [Finals backup MP4](AegisPay-finals-backup.mp4)

The project logo uses the original AegisPay mark with a transparent margin. The 1024 × 1024 PNG is 51,882 bytes, within the form’s 10 MB limit. [Finals logo PNG](AegisPay-finals-logo.png)

The Finals form asks for a Google Drive or unlisted YouTube link viewable by anyone with the link. The 1:53 MP4 is included in this repository. The existing Drive URL was verified signed out on December 10 and plays the 1:52 replay of the November 7 integration. To select the updated recording on the form, upload that MP4 to Drive or unlisted YouTube and verify its exact link signed out. [Historical replay on Drive](https://drive.google.com/file/d/1Z4gZgayrfRG39nrDYUSMEiVxbUK7GoSc/view)

## Public-link register

| Deliverable | Current state | Completion gate |
|-------------|---------------|-----------------|
| Public repo | https://github.com/slvdrvncntjvr/AegisPay; main/TASK-002 pushed | TASK-011 real root-declared workspaces; final README delivered |
| Live working app | [Finals application](https://aegispay-finals-app.onrender.com/login) delivered with saved history; [Nov7 proof viewer](https://aegispay-live.vercel.app/) and earlier preview remain separate | TASK-033 narrower hosted profile delivered; broader TASK-012 gates deferred |
| November submission video | [112-second integration replay](aegispay-demo.mp4) | TASK-013 actual hosted model purchase recording; public link |
| Pitch deck | [Eight-slide source](pitch-deck.md) and [public PDF](https://github.com/slvdrvncntjvr/AegisPay/blob/main/docs/submission/AegisPay-pitch-draft.pdf) published | TASK-013 export/public Slides, Canva or PDF; anonymous viewing |
| Short write-up | Current write-up below | Reconcile final behavior before submitting |
| Team | Salvador Vincent Javier; Discord missing | Confirm handle and Luma/form registration |
| Testnet proof | [README proof](../../README.md#testnet-proof) and saved report | Nov7 integration proof is separate from the Nov14 application purchase and Nov15Manila claim |

The November handbook entry used a registration form and Luma RSVP. Registration status and its original support screenshots remain unverified. For December, use the Finals project form and its upload fields. [Finals project form](https://docs.google.com/forms/d/e/1FAIpQLSeQMCOk0pFTlEPT0AOIM7bQDB0tZtmyHpu95FCswL6bo4i06Q/viewform) · [Historical entry form](https://forms.gle/hQ73PnsR1w2YwAq57)

The Nov 7, 2026 noon Philippine-time deadline has passed. No extension or organizer-specific Gas approval supplied. Continue by user instruction without asserting late acceptance, on-time eligibility or guaranteed win. The two-minute target satisfies the handbook even if the form accepts up to five minutes.

<a id="draft-short-write-up"></a>

## Short write-up

AegisPay enables an agent to buy useful API data while a human retains explicit spending limits. The intended user is an agent developer integrating small paid data services; demand/pricing remain hypotheses. The bounded model sees two fictional reports, requests an immutable HTTP 402 quote and chooses whether the report is useful. Deterministic tools enforce trusted prices/budgets; keys stay outside the model.

The implemented Testnet SDK spike uses Noir 0.3.0 and the mandatory October 24 device, agent and escrow contracts. An owner registers a virtual device and policy, funds escrow, and a server-held constrained agent key prepares/signs one 300000-stroop authorization. Velo 1.0.0 Gas sponsors, submits and observes the same transaction. Independent successful envelope, invocation and event evidence matches Velo identity. Authorization credits merchant-pending escrow; claim is separate. Actual over-cap refusal is deployed-contract simulation, not an included failed payment.

One historical real authorization and separate claim are linked in the README. Model-loop code, PostgreSQL entitlement implementation, UI, four workspaces and separate preview are implemented, and TASK-002 fixes were accepted. The Nov14 real Gemini QuickSignal purchase/report paid300000stroops; the separate merchant claim was verified Nov15Manila. Future metadata400000 leaves that paid quote unchanged. TASK-033 delivered the preserved history on the hosted Testnet application, with the original policy/report window expired. Broader release qualification remains deferred. The original November video replays the integration evidence. [Earlier readiness](../evidence/demo-readiness-2026-11-14/report.md) owns the remaining gates.

## Final publication checklist

- Preserve accepted foundations and all dated proof; broader app/release gates remain deferred and are not silently passed.
- Preserve the active hosted web/worker/database authority; no cutover replay or new financial action is needed for this presentation refresh.
- A new model-purchase recording remains separate work; present dated saved evidence and label the earlier recording and fictional reports.
- Export deck and publish video/deck with anonymous access. Replace missing README link statuses with verified URLs; validate source anchors against final code.
- Confirm Discord, registration/support evidence and late acceptance/Gas interpretation; disclose unresolved facts. Validate all six requirements, ordered README and form fields.
- Run both documentation checks; these do not establish application acceptance. Submit only through an authorized delivery step and retain actual receipt, never planned submission as success.

[Application purchase](../evidence/first-app-purchase-2026-11-14/report.md) · [Separate claim](../evidence/merchant-claim-2026-11-14/report.md) · [Operator handoff](../demo-handoff.md)
