# SDK and contract references

The worker pins Noir 0.3.0, Stellar SDK 16.4.1 and Velo 1.0.0. Noir prepares contract calls and reads registry state. Velo Gas Station sponsors and submits the signed transaction. The worker verifies settlement separately. [Package versions](../package.json) · [Authorization adapter](../apps/server/src/worker/live-adapter.ts) · [Velo client](../src/server/integrations/velo.ts)

## Stellar Testnet deployment

| Contract | Deployed ID |
|---|---|
| Device Registry | `CAC4KOLHDLDYDWBOKXNKRN5KVHO56PLOIFXDLTBUWGVN6GVDEB7FQHU5` |
| Agent Registry | `CCMZDSPTLX7IIJWCYEUM5DJUHOSOYSTHGK777S2TXZWEMC5ZZGPJ3EBV` |
| Payment Escrow | `CC7EAW5FNJEDBS7THM5IT6XIOHO4AOYMLXT3KSZ3HWUIKEACTW7E5BFS` |
| Native XLM asset contract | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` |

The hackathon handbook specifies the October 24 deployment. The verifier checks live instances, Wasm interfaces, network, registry links and the native asset before signing. Testnet data can expire or reset. The dated records preserve the original transaction identities. [Contract verifier](../scripts/verify-contracts.ts) · [November 7 record](evidence/testnet/spike-c080d947-714b-43cf-92d0-ad9ed7c01439-1794064999769.json) · [Stellar networks](https://developers.stellar.org/docs/networks)

## External interfaces

- `NoirAgentClient` reads device ownership, policy and escrow state and prepares wallet and agent invocations. [Noir 0.3.0](https://www.npmjs.com/package/@noirx402/agent-sdk/v/0.3.0)
- `gas.sponsor`, `gas.submit` and `gas.getStatus` give the application a durable reservation identity and execution status. [Velo 1.0.0](https://www.npmjs.com/package/@carts1024/velo-sdk/v/1.0.0)
- Gemini lists model capabilities and proposes bounded tools through `generateContent`. Credentials and quotas belong to the configured project. [Gemini model API](https://ai.google.dev/api/models) · [Rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)
- Freighter supplies the human wallet signatures for setup and claim. [Wallet interface](../apps/web/src/components/wallet.ts)
