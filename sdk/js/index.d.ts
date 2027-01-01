export interface TrustSummary {
  ok: boolean;
  status: number;
  id?: string;
  resource?: string;
  domain?: string;
  score?: number | null;
  grade?: string;
  verified?: boolean;
  probed?: boolean;
  flagCount?: number;
  verifiedOutcomes?: number;
  badgeUrl?: string;
  profileUrl?: string;
  error?: string;
}

export class LowTrustError extends Error {
  resource: string;
  score: number | null;
  grade?: string;
  minScore: number;
  report: TrustSummary;
}

export function checkTrust(resource: string, options?: {
  baseUrl?: string;
  full?: boolean;
  referrer?: string;
  paymentSignature?: string;
  creditWallet?: string;
  creditKey?: string;
  fetch?: typeof fetch;
}): Promise<TrustSummary>;

export function createTrustFetch(options?: {
  minScore?: number;
  mode?: "block" | "warn";
  allowUnrated?: boolean;
  baseUrl?: string;
  referrer?: string;
  cacheTtlMs?: number;
  onWarn?: (msg: string, report: TrustSummary) => void;
  fetch?: typeof fetch;
}): typeof fetch;

export function submitOutcome(input: {
  resource: string;
  tx: string;
  outcome: "delivered" | "failed" | "slow";
  chain?: "solana" | "base";
  latencyMs?: number;
  reporterWallet?: string;
  notes?: string;
  baseUrl?: string;
}): Promise<Record<string, unknown>>;

export function registerReferrer(wallet: string, label?: string, options?: { baseUrl?: string }): Promise<Record<string, unknown>>;
