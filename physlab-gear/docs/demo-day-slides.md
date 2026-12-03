# Demo Day Slides – PhysLab Gear (8 Slides)

1. **Problem & User:** Physics lab managers (`ADMIN`) & students (`STUDENT`) tracking borrowed/damaged lab gear.
2. **Solution:** PhysLab Gear – 4-state stock tracking (`total = available + borrowed + damaged`).
3. **Live Demo:** Student borrows & returns with damage photo; Admin repairs/retires & manages stock.
4. **Architecture:** React + Vite + TS -> Express + NoSQL Document Store (`withTransaction`).
5. **AI Workflow:** `CLAUDE.md` invariant rules, `/test-and-fix`, `code-reviewer` subagent.
6. **Quality & Security:** Vitest + Supertest + Playwright E2E + `requireAdmin` + `imageUrl` validation.
7. **Ops:** `GET /health`, `requestId` JSON logs, `docs/runbook.md`, `docs/postmortem-drill.md`.
8. **Next Steps:** MongoDB Atlas cloud sync, QR/barcode check-in, EXE101 deployment.
