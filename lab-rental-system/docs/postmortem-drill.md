# Postmortem – Simulated API Outage Drill (Session 9, Blameless)

- **Date / Duration:** 2026-12-10 (15 minutes) | **Severity:** SEV2
- **Detected by:** Health check / manual smoke test

## Summary
During the Session 9 deployment drill, switching `VITE_USE_MOCK=false` against an unstarted Spring Boot backend caused catalog fetches to fail. The SPA fallback and error boundary surfaced clear user feedback, and reverting `VITE_USE_MOCK=true` restored demo availability within 2 minutes.

## Timeline
| Time | Event |
|------|-------|
| 10:00 | Switched `VITE_USE_MOCK=false` in staging env |
| 10:03 | Catalog API returned connection refused |
| 10:06 | Diagnosed via `apiClient.ts` base URL check |
| 10:08 | Restored `VITE_USE_MOCK=true` and verified smoke test |

## Action Items
| Action | Owner | Due |
|--------|-------|-----|
| Add `/actuator/health` pre-flight check in CI before toggling `VITE_USE_MOCK=false` | Security & DevOps Lead | Session 10 |
