# Wisper — Audit & Demo deliverables

Everything from the full attack + test + demo pass of 2026-11-30.

| File | What it is |
|---|---|
| [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md) | Vulnerability report — every attack tried, what was defended, and the 5 findings (all abuse/hardening; no High/Critical). |
| [`TEST_REPORT.md`](TEST_REPORT.md) | Full test results — 35 Python + 25 Node tests, 30/30 functional checks, 30/31 attack probes, and the demo. |
| [`FLOWCHART.md`](FLOWCHART.md) | 8 Mermaid flowcharts of the whole app: architecture, auth, approval workflow, delay broadcast, alerts, translated calls, the voice→agent pipeline, and the role→capability map. |
| [`wisper-3way-demo.mp4`](wisper-3way-demo.mp4) | 41 s side-by-side video of **Agency · Guide · Tourist** communicating live on one trip (join → announcement → help alert → translated Hindi↔English call). |
| `attack_results.json` | Raw output of the 31 security probes. |
| `function_results.json` | Raw output of the 30 functional checks. |

## Findings — all fixed ✅ (see SECURITY_AUDIT.md §5)

1. **F3 (Medium)** — no per-action/AI rate limiting → **Fixed:** per-user token-bucket on writes + all Gemini/Sarvam endpoints.
2. **F2 (Medium)** — no cap on travellers per trip → **Fixed:** `GROUP_SIZE_LIMIT` (default 60).
3. **F4 (Low)** — missing security headers → **Fixed:** CSP + X-Frame-Options + nosniff + Referrer-Policy + Permissions-Policy.
4. **F1 (Low)** — shared per-IP login bucket locked out valid users → **Fixed:** scoped per IP+role, cleared on success.
5. **F5 (Low)** — geocoder lock contention → **Fixed:** geocode rate limit.

Backend suite after fixes: **41 passed** (6 new security regression tests). Live re-checks confirmed F1, F3, and F4.

**Strong and verified from the start:** authentication, cross-trip/cross-tenant isolation, the approval gate, call privacy & isolation, location privacy (agency never sees it), XSS/SQL injection, SSRF, mass assignment, prompt-injection role-filtering, and idempotency were all blocked.
