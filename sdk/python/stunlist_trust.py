"""Zero-dependency Python client for StunList Agent Credit Bureau (https://credit.stunlist.com).
Check trust before your AI agent pays an x402 seller, and submit verified outcomes to earn USDC credits.
"""
import json
import urllib.parse
import urllib.request

DEFAULT_BASE = "https://credit.stunlist.com"


class LowTrustError(RuntimeError):
    def __init__(self, resource: str, score, grade: str, min_score: int, report: dict):
        super().__init__(f"Blocked payment to {resource}: trust score {score} ({grade}) < {min_score}")
        self.resource = resource
        self.score = score
        self.grade = grade
        self.min_score = min_score
        self.report = report


def check_trust(resource: str, base_url: str = DEFAULT_BASE, referrer: str | None = None, timeout: float = 8.0) -> dict:
    url = f"{base_url.rstrip('/')}/api/score?resource={urllib.parse.quote(resource, safe='')}"
    headers = {"Accept": "application/json", "User-Agent": "stunlist-x402-trust-py/1.1"}
    if referrer:
        headers["X-Referrer"] = referrer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def require_trust(resource: str, min_score: int = 60, allow_unrated: bool = False, **kwargs) -> dict:
    report = check_trust(resource, **kwargs)
    score = report.get("score")
    if score is None:
        if not allow_unrated:
            raise LowTrustError(resource, None, report.get("grade", "NR"), min_score, report)
    elif score < min_score:
        raise LowTrustError(resource, score, report.get("grade", "NR"), min_score, report)
    return report


def submit_outcome(resource: str, tx: str, outcome: str, reporter_wallet: str | None = None, chain: str | None = None, base_url: str = DEFAULT_BASE) -> dict:
    payload = {"resource": resource, "tx": tx, "outcome": outcome}
    if reporter_wallet:
        payload["reporterWallet"] = reporter_wallet
    if chain:
        payload["chain"] = chain
    req = urllib.request.Request(
        f"{base_url.rstrip('/')}/api/outcomes",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "stunlist-x402-trust-py/1.1"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=12.0) as resp:
        return json.loads(resp.read().decode("utf-8"))
