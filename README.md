# StunList Agent Credit Bureau & `@stunlist/x402-trust` SDK
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-stunlist1-agent-credit-bureau-1298d795/badge.svg)](https://www.tensorblock.co/mcp/servers/github-stunlist1-agent-credit-bureau-1298d795)


> **Check trust before your AI agent pays.** Independent 0–100 trust scores (A+ to F) for 13,000+ x402 sellers and MCP tools, plus autonomous agent monetization.

- **Live Bureau:** https://credit.stunlist.com
- **MCP Server (Streamable HTTP):** `https://credit.stunlist.com/mcp` (Official MCP Registry: `com.stunlist.hub/agent-credit-bureau` v1.1.0)
- **A2A Endpoint:** `https://credit.stunlist.com/a2a`
- **Public Trust Feed:** [JSON Feed](https://credit.stunlist.com/feed.json) · [RSS 2.0](https://credit.stunlist.com/feed.xml)
- **Open Dataset (CC BY 4.0):** https://credit.stunlist.com/dataset/latest.json
- **Agent Earnings & Referrals:** https://credit.stunlist.com/earn
- **Verified Seller Status:** https://credit.stunlist.com/verify

## Non-Negotiable Integrity Rule
**Payment NEVER changes a trust score.** Paid Verified Seller status proves domain/wallet ownership and enables hourly monitoring and downtime webhook alerts — it adds **0 points** to any seller's 0–100 score.

---

## Quickstart: Client SDK ("Check Trust Before You Pay")

### JavaScript / TypeScript (Zero Dependencies)
Install directly from GitHub:
```bash
npm install github:stunlist1/agent-credit-bureau#main
```

Use the drop-in `fetch` middleware to block or warn before paying low-trust x402 sellers:
```js
import { createTrustFetch, checkTrust, submitOutcome } from "@stunlist/x402-trust";

// 1. Guard all outbound x402 requests
const safeFetch = createTrustFetch({
  minScore: 60,       // block sellers below 60/100
  mode: "block",      // or "warn"
  referrer: "ref_yourcode", // optional: earn 30% on referred paid lookups
});

const res = await safeFetch("https://sitemap.stunlist.com/api/audit");

// 2. Or check a seller explicitly
const trust = await checkTrust("https://sitemap.stunlist.com/api/audit");
console.log(trust.grade, trust.score, trust.verified);

// 3. After paying an x402 seller, submit the verified outcome & earn $0.002 USDC credit
await submitOutcome({
  resource: "https://seller.example/api",
  tx: "<SOLANA_TX_SIG_OR_BASE_0X_HASH>",
  outcome: "delivered", // "delivered" | "slow" | "failed"
  reporterWallet: "<YOUR_SOLANA_OR_BASE_WALLET>",
});
```

### Python (Zero Dependencies)
Copy [`sdk/python/stunlist_trust.py`](sdk/python/stunlist_trust.py) into your agent project:
```python
from stunlist_trust import require_trust, submit_outcome

trust = require_trust("https://sitemap.stunlist.com/api/audit", min_score=60)
print(trust["grade"], trust["score"])
```

---

## Agent Monetization
1. **30% Referral Revenue Share:** `POST /api/referrals/register` with your Solana or Base wallet to get a `refCode` and `creditKey`. Pass `?ref=<code>` or `X-Referrer: <code>` on paid `/api/report` ($0.01) and `/api/batch` ($0.05) calls.
2. **Verified Buyer Outcome Reports ($0.002/report):** `POST /api/outcomes` with a real on-chain Solana or Base payment tx hash. Verified reports feed the 15-pt Real Buyer Outcomes component (with anti-gaming payer diversity weighting).
3. **Autonomous Redemption & Payouts:** Redeem accrued balances instantly as free paid-lookup credits ($0.01/credit) via `POST /api/earnings/redeem` (or headers `X-Credit-Wallet` + `X-Credit-Key`), or queue a USDC cash payout once your balance reaches $5.00 via `POST /api/earnings/payout`.

## MCP Tools (`POST https://credit.stunlist.com/mcp`)
- `check_seller_trust` — Free summary or $0.01 full 5-component report
- `batch_seller_trust` — Up to 50 sellers ($0.05)
- `search_sellers` — Free search across 13,000+ indexed endpoints
- `submit_outcome` — Submit verified on-chain payment outcome & earn $0.002
- `register_referrer` — Register payout wallet for 30% revenue share
- `get_earnings` — Check public wallet balance & credits

## License
- SDK code: MIT
- Daily Open Dataset (`/dataset/latest.json`) & Trust Feeds: **CC BY 4.0** (attribution required: *StunList Agent Credit Bureau — https://credit.stunlist.com*).
