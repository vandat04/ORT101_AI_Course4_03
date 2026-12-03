# Final Report – PhysLab Gear

## 1. Problem & users
University physics labs track equipment borrowing on paper sheets or group chats, leading to lost tools, unknown stock availability, and untracked damaged items. **PhysLab Gear** serves students and lab managers with real-time stock visibility.

## 2. Solution & Inventory Consistency
All 5 Must stories from [PRD.md](PRD.md) are implemented:
- **Strict Inventory Invariant:** Every `Equipment` record satisfies `totalQty === availableQty + borrowedQty + damagedQty` inside `prisma.$transaction`:
  - Borrow: `availableQty -= qty`, `borrowedQty += qty` (rejects `qty > availableQty` with `400`).
  - Return: `returnGoodQty + returnDamagedQty === borrow.quantity`, `borrowedQty -= borrow.quantity`, `availableQty += returnGoodQty`, `damagedQty += returnDamagedQty`.
  - Repair / Retire: transitions units from `damagedQty` back to `availableQty` or removes them from `totalQty`.
- **Image Fields:** `Equipment.imageUrl` (device photo) and `BorrowRecord.returnImageUrl` (return/damage evidence photo).

## 3. Architecture
React 19 + Vite 6 + TypeScript (`client/`) -> Express + zod + JWT (`server/`) -> Prisma ORM -> SQLite (dev/test) / PostgreSQL (prod).

## 4. AI-native workflow, Quality, Security & Ops
- `CLAUDE.md`, `/test-and-fix` slash command, `code-reviewer` subagent, Playwright MCP.
- Automated tests (`npm test`) + Playwright E2E + GitHub Actions CI + Semgrep.
- Security fixes: forced `STUDENT` on public register, `requireAdmin` on equipment mutations, `imageUrl` protocol allowlist, CORS/headers/JSON error handler.
- Ops: `GET /health`, JSON request/error logging with `requestId`, [runbook.md](runbook.md), [postmortem-drill.md](postmortem-drill.md).
