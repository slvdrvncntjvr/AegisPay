# Owner policy and escrow

The owner signed three transactions on Stellar Testnet before the November 14 QuickSignal purchase. AegisPay verified their inclusion and read back the funded policy. [Setup verification](setup-preflight.json)

| Action | Ledger | Confirmation (UTC) |
|---|---:|---|
| Register device | 5,728,971 | [15:01:39](https://stellar.expert/explorer/testnet/tx/1a90bea9260d2043fb62a5b26ded7ac4dd8a6426f51955d3767cfe44ce19b288) |
| Register agent and finite policy | 5,729,179 | [15:18:59](https://stellar.expert/explorer/testnet/tx/fee5f97d0e62af1d0f4e2eb435e55af0b6bf53adc6057b8ac984c8afc745e9ea) |
| Fund escrow | 5,729,186 | [15:19:34](https://stellar.expert/explorer/testnet/tx/cb428c033e7756e97ebbfb8f4781e9fb999693def2f9748c6edc849a92c5d0ef) |

The funded escrow and per-payment limit were each **0.10 Testnet XLM**. At setup, the merchant's pending balance and agent nonce were both zero. The policy expired on November 14 at 15:48:20 UTC. The later 0.03 XLM purchase used nonce 1. [Purchase receipt](../first-app-purchase-2026-11-14/report.md)
