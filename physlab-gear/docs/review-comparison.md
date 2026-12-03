# Review Comparison Report – PhysLab Gear (Session 8)

## 1. Setup
- PR reviewed: `Session07` (RBAC + security fixes for PhysLab Gear)
- Human reviewers: Truong Van Dat + pair (20 min) | AI reviewer: `code-reviewer` subagent (3 min)

## 2. Results
| # | Comment summary | Category | Found by | Valid? | Severity |
|---|-----------------|----------|----------|--------|----------|
| 1 | Public `/api/auth/register` accepted `role: 'ADMIN'` | security | Both | Y | H |
| 2 | Equipment mutations lacked `requireAdmin` | security | Human | Y | H |
| 3 | `imageUrl` lacked protocol allowlist (`javascript:`) | security | AI | Y | H |
| 4 | `borrow-service.ts` needs `$transaction` around stock updates | correctness | Both | Y | H |
| 5 | Suggested adding Redis caching for `/api/equipment` | performance | AI | N (out of scope) | L |

## 3. Summary numbers
- Human comments: 3 (valid: 3) | AI comments: 4 (valid: 3) | Overlap: 2
- Heuristics:
  1. Trust AI for input validation (`javascript:` URL check, CORS/headers).
  2. Always verify role/permission rules (`requireAdmin`, `STUDENT` vs `ADMIN`) manually against `docs/PRD.md`.
  3. Reject out-of-scope infra suggestions (Redis).
