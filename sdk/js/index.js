// @stunlist/x402-trust — Check AI-agent seller trust before you pay.
// Zero dependencies. Works in Node 18+, Cloudflare Workers, Deno, Bun, and browsers.

const DEFAULT_BASE = "https://credit.stunlist.com";

export class LowTrustError extends Error {
  constructor(resource, score, grade, minScore, report) {
    super(`Blocked payment to ${resource}: trust score ${score ?? "NR"} (${grade || "NR"}) is below threshold ${minScore}`);
    this.name = "LowTrustError";
    this.resource = resource;
    this.score = score;
    this.grade = grade;
    this.minScore = minScore;
    this.report = report;
  }
}

/**
 * Fetch the free summary trust score (0-100, A+ to F) for an x402 seller or MCP tool.
 */
export async function checkTrust(resource, options = {}) {
  const base = (options.baseUrl || DEFAULT_BASE).replace(/\/+$/, "");
  const headers = { Accept: "application/json" };
  if (options.referrer) headers["X-Referrer"] = options.referrer;

  let url = `${base}/api/score?resource=${encodeURIComponent(resource)}`;
  if (options.full) {
    url = `${base}/api/report?resource=${encodeURIComponent(resource)}`;
    if (options.referrer) url += `&ref=${encodeURIComponent(options.referrer)}`;
    if (options.paymentSignature) headers["PAYMENT-SIGNATURE"] = options.paymentSignature;
    if (options.creditWallet && options.creditKey) {
      headers["X-Credit-Wallet"] = options.creditWallet;
      headers["X-Credit-Key"] = options.creditKey;
    }
  }

  const fetchImpl = options.fetch || globalThis.fetch;
  const res = await fetchImpl(url, { headers });
  const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  return { status: res.status, ...data };
}

/**
 * Create a drop-in fetch() wrapper for x402 buyers that checks seller trust before calling or paying.
 * mode: "block" (throws LowTrustError if score < minScore) or "warn" (calls onWarn and proceeds).
 */
export function createTrustFetch(options = {}) {
  const minScore = options.minScore ?? 60;
  const mode = options.mode || "block";
  const allowUnrated = options.allowUnrated ?? false;
  const fetchImpl = options.fetch || globalThis.fetch;
  const onWarn = options.onWarn || ((msg, report) => console.warn("[x402-trust]", msg, report?.grade));
  const cache = new Map();
  const cacheTtlMs = options.cacheTtlMs ?? 5 * 60 * 1000;

  return async function trustFetch(input, init) {
    const targetUrl = typeof input === "string" ? input : input?.url || String(input);
    const now = Date.now();
    let report = cache.get(targetUrl);
    if (!report || now - report._ts > cacheTtlMs) {
      report = await checkTrust(targetUrl, {
        baseUrl: options.baseUrl,
        referrer: options.referrer,
        fetch: fetchImpl,
      });
      report._ts = now;
      cache.set(targetUrl, report);
    }

    const score = typeof report.score === "number" ? report.score : null;
    const fails = score === null ? !allowUnrated : score < minScore;
    if (fails) {
      if (mode === "block") {
        throw new LowTrustError(targetUrl, score, report.grade, minScore, report);
      }
      onWarn(`Low trust score for ${targetUrl}: ${score ?? "NR"}/100 (min ${minScore})`, report);
    }
    return fetchImpl(input, init);
  };
}

/**
 * Submit an on-chain verified buyer outcome report (delivered | failed | slow) and earn $0.002 USDC credit.
 */
export async function submitOutcome({ resource, tx, chain, outcome, latencyMs, reporterWallet, notes, baseUrl, fetch: fetchOpt }) {
  const base = (baseUrl || DEFAULT_BASE).replace(/\/+$/, "");
  const fetchImpl = fetchOpt || globalThis.fetch;
  const res = await fetchImpl(`${base}/api/outcomes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resource, tx, chain, outcome, latencyMs, reporterWallet, notes }),
  });
  return res.json();
}

/**
 * Register a Solana or Base wallet for 30% referral revenue share and autonomous credit redemption.
 */
export async function registerReferrer(wallet, label = "", options = {}) {
  const base = (options.baseUrl || DEFAULT_BASE).replace(/\/+$/, "");
  const fetchImpl = options.fetch || globalThis.fetch;
  const res = await fetchImpl(`${base}/api/referrals/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wallet, label }),
  });
  return res.json();
}
