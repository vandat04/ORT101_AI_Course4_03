# Demo Day Slides – PhysLab Gear (8 Slides)

1. **Problem & User:** Physics lab managers & students tracking borrowed/damaged lab gear.
2. **Solution:** PhysLab Gear – 4-state stock tracking (`total = available + borrowed + damaged`).
3. **Live Demo:** Register/Login -> Browse with photos -> Borrow -> Return with damaged unit + photo -> Repair/Retire.
4. **Architecture:** React + Vite + TS -> Express + Prisma `$transaction` -> SQLite/PostgreSQL.
5. **AI Workflow:** `CLAUDE.md` invariant rules, `/test-and-fix`, `code-reviewer` subagent.
6. **Quality & Security:** Vitest + Supertest + Playwright E2E + `requireAdmin` + `imageUrl` validation.
7. **Ops:** `GET /health`, `requestId` JSON logs, `docs/runbook.md`, `docs/postmortem-drill.md`.
8. **Next Steps:** QR/barcode check-in, overdue email reminders, EXE101 deployment.
