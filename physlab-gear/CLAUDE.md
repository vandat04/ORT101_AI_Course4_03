# CLAUDE.md

> Keep this file short (< 150 lines), concrete, and true.

## Project
PhysLab Gear – Physics Lab Equipment Rental & Return System. Full spec: `docs/PRD.md`.

## Tech stack
- Frontend: React + Vite + TypeScript (`client/`)
- Backend: Node.js + Express + TypeScript (`server/`)
- Database: NoSQL JSON Document Store (`server/src/nosql/store.ts` -> `users.json`, `equipment.json`, `borrows.json`)
- Validation: `zod`
- Tests: Vitest + Supertest (`server/`), Vitest + Testing Library (`client/`), Playwright (`e2e/`)

## Commands
```bash
npm install                                # install all workspaces
npm run dev                                # start server (3001) + client (5173)
npm run build                              # build server + client
npm test                                   # run unit + API tests
npm --workspace=server run prisma:migrate  # apply Prisma migrations
```

## Critical domain invariant
- Every `Equipment` record MUST ALWAYS satisfy:
  `totalQty === availableQty + borrowedQty + damagedQty`
- All borrow, return, repair, and retire mutations MUST run inside `prisma.$transaction(...)`.

## Conventions
- TypeScript strict mode; no `any` unless explained in a comment.
- Validate every request body with `zod`; return errors as `{ "error": "<message>" }`.
- Keep `server/src/app.ts` separate from `server/src/index.ts` for testing.
- Never return `passwordHash` from any API response.
- Never commit `.env` or secrets; never change tests to make them pass without asking.
- Use only the tokens in `client/src/styles/tokens.css` for colours and spacing.

## Security rules (Session 7)
- Never allow public registration to assign `ADMIN` role.
- Enforce `requireAdmin` on all equipment inventory mutations (`POST/PUT/DELETE/repair/retire`).
- Validate `imageUrl` and `returnImageUrl` to allow only `http(s)://` or `/images/...` (block `javascript:`).
