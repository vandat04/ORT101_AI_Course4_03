# Final Report – PhysLab Gear

## 1. Problem & users
University physics labs track equipment borrowing on paper sheets or group chats, leading to lost tools, unknown stock availability, and untracked damaged items. **PhysLab Gear** serves 2 roles: **Lab Manager (`ADMIN`)** and **Student (`STUDENT`)**.

## 2. Solution & Inventory Consistency
All 5 Must stories from [PRD.md](PRD.md) are implemented:
- **Strict Inventory Invariant:** Every `Equipment` document satisfies `totalQty === availableQty + borrowedQty + damagedQty` inside atomic `withTransaction(...)`:
  - Borrow: `availableQty -= qty`, `borrowedQty += qty` (rejects `qty > availableQty` with `400`).
  - Return: `returnGoodQty + returnDamagedQty === borrow.quantity`, `borrowedQty -= borrow.quantity`, `availableQty += returnGoodQty`, `damagedQty += returnDamagedQty`.
  - Repair / Retire: transitions units from `damagedQty` back to `availableQty` or removes them from `totalQty`.
- **Image Fields:** `Equipment.imageUrl` (device photo) and `BorrowRecord.returnImageUrl` (return/damage evidence photo).

## 3. Architecture (NoSQL)
React 19 + Vite 6 + TypeScript (`client/`) -> Express + zod + JWT (`server/`) -> NoSQL Document Store (`users.json`, `equipment.json`, `borrows.json` with async transaction mutex).

## 4. AI-native workflow, Quality, Security & Ops
- `CLAUDE.md`, `/test-and-fix` slash command, `code-reviewer` subagent, Playwright MCP.
- Automated tests (`npm test`: 10/10 pass) + Playwright E2E + GitHub Actions CI + Semgrep.
- Security fixes: forced `STUDENT` on public register, `requireAdmin` on equipment mutations & hidden Admin controls in Student UI, `imageUrl` protocol allowlist, CORS/headers/JSON error handler.
- Ops: `GET /health`, JSON request/error logging with `requestId`, [runbook.md](runbook.md), [postmortem-drill.md](postmortem-drill.md).
