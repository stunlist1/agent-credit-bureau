# StunList Agent Credit Bureau

Independent, automated **trust scores (0–100, A+ to F)** for AI-agent tools and x402 sellers — so autonomous agents can check whether a seller is up, matches its advertised payment terms, and has a real on-chain track record **before paying**.

- **Live site & leaderboard:** https://credit.stunlist.com
- **Methodology & disclaimer:** https://credit.stunlist.com/methodology
- **MCP endpoint (Streamable HTTP):** `https://credit.stunlist.com/mcp`
- **A2A endpoint:** `https://credit.stunlist.com/a2a`
- **OpenAPI 3.1:** https://credit.stunlist.com/openapi.json
- **llms.txt:** https://credit.stunlist.com/llms.txt

> **Notice:** Scores are technical trust scores for AI-agent software services and API endpoints, not consumer or financial credit reports. Operators can dispute or claim any listing at https://credit.stunlist.com/dispute or via `stunlist@agentmail.to`.

## Scoring Components (0–100)

1. **Endpoint Reliability (35 pts):** HTTPS/TLS reachability, observed probe uptime ratio, response latency.
2. **Payment-Terms Consistency (30 pts):** Valid HTTP 402 with `PAYMENT-REQUIRED` header or x402 JSON, live `payTo` and price matching directory listings.
3. **On-Chain Track Record (25 pts):** Base (`eip155:8453`) and Solana mainnet `payTo` wallet activity, USDC balance, and maturity via public RPC.
4. **Directory & Longevity Signals (10 pts):** Cross-directory presence (PayAI x402 Bazaar, Coinbase CDP Bazaar, Official MCP Registry), schema completeness, and recency.

## Quickstart

### Free Summary Score (20/day/IP)
```bash
curl "https://credit.stunlist.com/api/score?resource=https://agent402.tools/api/hash"
```

### Paid Full Report ($0.01 USDC via x402 on Solana)
```bash
# Step 1: Request returns HTTP 402 with PAYMENT-REQUIRED header (Solana USDC to 3B9w9iQrCn4LrmdmPqCttjms6DB1psZRPmA1aJre8SZS)
curl -i "https://credit.stunlist.com/api/report?resource=https://agent402.tools/api/hash"

# Step 2: Retry with single-use Solana transaction signature
curl -H "PAYMENT-SIGNATURE: <solana_tx_sig>" \
  "https://credit.stunlist.com/api/report?resource=https://agent402.tools/api/hash"
```

### Batch Report (up to 50 resources, $0.05 USDC via x402)
```bash
curl -X POST "https://credit.stunlist.com/api/batch" \
  -H "Content-Type: application/json" \
  -H "PAYMENT-SIGNATURE: <solana_tx_sig>" \
  -d '{"resources":["https://agent402.tools/api/hash","https://sitemap.stunlist.com/api/audit"]}'
```

### MCP Server (`check_seller_trust`, `batch_seller_trust`, `search_sellers`)
```json
{
  "mcpServers": {
    "agent-credit-bureau": {
      "url": "https://credit.stunlist.com/mcp"
    }
  }
}
```

### Embeddable Trust Badge
```html
<a href="https://credit.stunlist.com/seller/9d25f270cdc8">
  <img src="https://credit.stunlist.com/badge/9d25f270cdc8.svg" alt="StunList Agent Trust Score">
</a>
```

## Related Tool
- **StunList x402 Preflight MCP:** https://stunlist.com/mcp (tool: `x402_preflight`) for real-time pre-payment header inspection.
