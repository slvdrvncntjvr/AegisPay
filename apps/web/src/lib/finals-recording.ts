// Cue times follow the English narration in the published Finals recording.
export const recordingChapters = [
  {
    title: "The QuickSignal purchase",
    cues: [
      { start: '00:00:00.560', end: '00:00:04.088', text: "A developer needs to decide whether to ship a dependency update." },
      { start: '00:00:04.470', end: '00:00:08.779', text: "Can a release assistant buy a specialist report and stay within a spending limit?" },
      { start: '00:00:09.150', end: '00:00:12.665', text: "AegisPay gives the owner that control on Stellar Testnet." },
    ],
  },
  {
    title: "November 7 contract simulation",
    cues: [
      { start: '00:00:13.590', end: '00:00:18.484', text: "Open the public proof viewer. It shows a November 7 integration test." },
      { start: '00:00:18.870', end: '00:00:25.831', text: "Select the over-cap example. The request was 0.12 XLM against a 0.10 limit." },
      { start: '00:00:26.190', end: '00:00:30.772', text: "Noir’s contract refused it in simulation, before signing or submission." },
    ],
  },
  {
    title: "November 14 application purchase",
    cues: [
      { start: '00:00:31.710', end: '00:00:36.319', text: "On November 14, Gemini made a purchase in the Testnet application." },
      { start: '00:00:36.670', end: '00:00:41.739', text: "It found QuickSignal in the catalog and requested an HTTP 402 quote." },
      { start: '00:00:42.110', end: '00:00:47.357', text: "At 0.03 Testnet XLM, this fictional report fit the owner’s limit." },
    ],
  },
  {
    title: "Noir authorization and Velo sponsorship",
    cues: [
      { start: '00:00:48.270', end: '00:00:54.204', text: "Trusted tools reserved the budget. The server-held agent key signed a Noir escrow authorization." },
      { start: '00:00:54.590', end: '00:00:59.961', text: "The app saved the Velo reservation ID. Velo Gas sponsored and submitted that same signed call." },
      { start: '00:01:00.350', end: '00:01:04.461', text: "When the outcome was uncertain, the worker checked that reservation again." },
    ],
  },
  {
    title: "Verification and report access",
    cues: [
      { start: '00:01:05.390', end: '00:01:13.134', text: "Velo reported success. AegisPay independently checked Stellar’s transaction envelope, the Noir call and its event." },
      { start: '00:01:13.510', end: '00:01:16.648', text: "Only then did Gemini gain access and read the report." },
      { start: '00:01:17.030', end: '00:01:22.406', text: "One payment attempt. One report receipt. Anonymous access was denied." },
    ],
  },
  {
    title: "The merchant payout",
    cues: [
      { start: '00:01:23.350', end: '00:01:26.970', text: "The authorized amount first went into the merchant’s pending balance." },
      { start: '00:01:27.350', end: '00:01:31.904', text: "The merchant signed a separate claim, verified on November 15 in Manila." },
      { start: '00:01:32.270', end: '00:01:37.732', text: "It paid out 0.03 Testnet XLM and brought the pending balance to zero." },
    ],
  },
  {
    title: "A proposed developer and provider pilot",
    cues: [
      { start: '00:01:38.670', end: '00:01:43.070', text: "A developer can trace the assistant’s spending back to the quote and the owner’s rules." },
      { start: '00:01:43.430', end: '00:01:49.679', text: "The next pilot would pair one developer with one data provider to see whether that report improves a release decision." },
    ],
  },
] as const;
