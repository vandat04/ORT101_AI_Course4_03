# Postmortem – Incident Drill: Missing Production Env Var (blameless)

- **Date / duration:** 2026-12-03 / 10 minutes | **Severity:** SEV2
- **Detected by:** `GET /health` and structured JSON logs (`"level": 50`, `requestId`)

## Summary & Root Cause
Simulated removal of `JWT_SECRET` caused 500 errors on `/api/auth/login`. Filtering Render logs by `"level": 50` and `requestId` isolated the missing env var.

## Fix & Action Items
- Added startup fail-fast validation in `server/src/index.ts` for `DATABASE_URL` and `JWT_SECRET` when `NODE_ENV === 'production'`.
