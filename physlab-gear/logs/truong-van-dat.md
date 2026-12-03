# AI Engineering Log – Truong Van Dat (PhysLab Gear)

### 2026-12-03 – Session 03: Auth, Borrow/Return & Inventory Consistency
- **Goal:** Implement JWT authentication (`User`) and atomic `BorrowRecord` borrow/return transactions maintaining `totalQty = availableQty + borrowedQty + damagedQty`.
- **What the agent did:** Added `User` and `BorrowRecord` Prisma models, `borrow-service.ts` using `prisma.$transaction`, `borrows.ts` routes, and React UI for Auth, Borrow, and Return (good + damaged + `returnImageUrl`).
- **What I checked:** Verified `prisma migrate dev` and `npm run build` pass, and checked that `returnGoodQty + returnDamagedQty === borrow.quantity` is enforced on the server.

### 2026-12-03 – Session 04: Automated Testing & Inventory Invariant Verification
- **Goal:** Add Vitest + Supertest API tests, Testing Library client tests, Playwright E2E, and GitHub Actions CI.
- **What the agent did:** Wrote `inventory.test.ts` verifying `totalQty === availableQty + borrowedQty + damagedQty` across over-borrow (`400`), valid borrow, mismatch return (`400`), damaged return, and delete-while-borrowed (`400`).
- **What I checked:** Ran `npm test` and `npm run build`.

### 2026-12-03 – Session 05: Agent Automations & Repair/Retire API
- **Goal:** Create `.claude/` automations, `.mcp.json`, `docs/automations.md`, and implement US-04 (`repair`, `retire`, `stats`).
- **What I checked:** Ran `npm test` (including repair/retire invariant tests) and `npm run build`.

### 2026-12-03 – Session 06: Design Tokens, InventoryStatsBar & Accessibility
- **Goal:** Add design tokens (`tokens.css`), `InventoryStatsBar`, Repair/Retire UI controls, and keyboard/375px accessibility.
- **What I checked:** Ran `npm test` and `npm run build`.

### 2026-12-03 – Session 07: Security Audit & 3 Fixes
- **Goal:** Fix privilege escalation on `/api/auth/register`, enforce `requireAdmin` on equipment mutations, and harden CORS/headers/error handling.
- **What I checked:** Ran `npm test` (verifying `403` for student mutations and `400` for `javascript:` image URLs) and `npm run build`.

### 2026-12-03 – Session 08: Review Comparison & Bug Hunt
- **Goal:** Document Human vs. AI code review (`docs/review-comparison.md`) and systematic debugging (`docs/bug-hunt.md`).
- **What I checked:** Verified `npm test` and `npm run build` pass.

### 2026-12-03 – Session 09: Health Check, Logging, Postgres Schema & Runbook
- **Goal:** Add `GET /health`, JSON request/error logging with `requestId`, fail-fast env check, `schema.postgresql.prisma`, `docs/runbook.md`, and `docs/postmortem-drill.md`.
- **What I checked:** Ran `npm test` (including `/health` test) and `npm run build`.

---

## Final Reflection (Session 10)
1. **Workflow evolution:** Moved from ad-hoc prompting to spec-first (`docs/PRD.md`), invariant-driven (`CLAUDE.md`), and test-verified development.
2. **Saved vs. cost time:** Prisma `$transaction` and Supertest suites saved hours; catching subtle privilege escalation (`register` accepting `role`) required manual security review.
3. **Explainable line-by-line:** `borrow-service.ts`, `equipment-service.ts`, `middleware/auth.ts`, and `client/src/App.tsx`.
4. **Personal rules:** Always wrap multi-counter inventory updates in DB transactions, enforce RBAC on the server, and keep `CLAUDE.md` updated.
