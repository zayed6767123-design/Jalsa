# Jalsa Analytics Security Specification

## 1. Data Invariants
1. **Owner-Only Reads:** Nobody except the verified owner (`zayedzayed305305@gmail.com` with `email_verified == true`) can ever `get` or `list` `/metrics/*`, `/daily/*`, or `/presence/*`.
2. **Monotonic (+0/+1) Counter Integrity:** Unauthenticated visitors can only `create` valid initial counter documents (`0` or `1`) or `update` existing counters by `+0` or `+1` per field, with `updatedAt == request.time`. Counters can never be decremented, wiped, or inflated by `+1000`.
3. **Strict Schema & No PII:** `presence` documents accept only `sessionId`, `platform` (`android`/`ios`/`desktop`), `displayMode` (`browser`/`standalone`), `game`, and `lastSeen == request.time`. No emails, IPs, names, or arbitrary shadow keys are permitted.
4. **Path Hardening:** Document IDs in `daily/{dateId}` must match `YYYY-MM-DD` and `presence/{sessionId}` must match `^[a-zA-Z0-9_\-]{8,64}$`.

## 2. Adversarial Payloads Guarded Against
1. Shadow key injection (`extraAdminFlag: true`) on `metrics/summary`, `daily/{dateId}`, or `presence/{sessionId}` -> Rejected via `keys().hasOnly(...)`.
2. Counter inflation (`totalVisits: existing + 500`) or reset (`totalVisits: 0`) -> Rejected via `[k] >= existing()[k] && [k] <= existing()[k] + 1`.
3. Unverified email spoof (`email: zayedzayed305305@gmail.com`, `email_verified: false`) -> Rejected via `request.auth.token.email_verified == true`.
4. Blanket anonymous read on `metrics`, `daily`, or `presence` -> Rejected (`isOwnerAdmin()` required).
5. Fake timestamp in `presence` or `metrics` (`lastSeen: 2099-01-01`) -> Rejected via `== request.time`.
6. Oversized `sessionId` or invalid `dateId` path poisoning -> Rejected via regex and size bounds.
