# Security Report – PhysLab Gear (Session 7)

## 1. Scans run
| Tool | Command | Date | # findings |
|------|---------|------|-----------|
| npm audit | `npm audit --workspaces` | 2026-12-03 | 7 (dev-only vitest/esbuild/tinypool, zod) |
| AI Security Review | Manual + agent audit of `server/src` | 2026-12-03 | 3 real code issues |
| Semgrep (CI) | `semgrep scan --config auto --error physlab-gear` | Configured in CI | Pending GitHub Actions run |

## 2. Findings overview
- **Categories:** Privilege escalation (`POST /api/auth/register` allowed self-assigning `ADMIN`), Missing role authorization (`requireAdmin` on equipment mutations), Security misconfiguration (permissive CORS, missing security headers, no global JSON error handler).
- **False positives:** `vitest` / `esbuild` / `tinypool` advisories are dev-only (`--omit=dev` clean).

## 3. Fixes (3 real issues fixed)
1. **Prevent Privilege Escalation on Registration (`server/src/routes/auth.ts`):** Removed `role` from public `registerSchema` and forced `role: 'STUDENT'`.
2. **Enforce `requireAdmin` on Equipment Mutations (`server/src/middleware/auth.ts`, `server/src/routes/equipment.ts`):** Added `requireAdmin` returning `403` for students attempting to create, edit, delete, repair, or retire equipment.
3. **CORS Restriction, Security Headers & JSON Error Handler (`server/src/app.ts`):** Restricted CORS to `CORS_ORIGIN`, added `X-Content-Type-Options: nosniff` and `X-Frame-Options: DENY`, and added a global JSON error handler.
