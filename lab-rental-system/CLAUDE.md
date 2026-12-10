# CLAUDE.md

## Project
SciLab Rent — Laboratory Equipment Rental Management System. A modern, responsive React + TypeScript web application for managing university laboratory equipment, rental approvals, handovers, returns, and overdue tracking, structured for integration with a Java Spring Boot + SQL Server + JWT REST API. Full spec: `docs/PRD.md`.

## Tech stack
- Frontend: React 19 + Vite + TypeScript (`src/`)
- Routing: React Router v7 with role-based protection (`ADMIN` and `USER`)
- Icons: `lucide-react`
- Tests: Vitest + React Testing Library (`src/__tests__/`)
- Linting & Types: `oxlint` and `tsc --noEmit`
- Target Backend (integration-ready): Java Spring Boot REST API + SQL Server + JWT (`src/services/apiClient.ts`)

## Commands
```bash
npm install          # install dependencies
npm run dev          # start Vite dev server (5173)
npm test             # run Vitest unit & integration tests
npm run lint         # run oxlint
npm run typecheck    # run TypeScript compiler check
npm run build        # production build to dist/
```

## Project structure
- `src/types/` — TypeScript DTO interfaces matching Spring Boot API
- `src/utils/` — Pure validation, date, sanitization, and overdue helpers
- `src/data/` — Realistic laboratory equipment, user, and rental mock data
- `src/services/` — REST API client (`apiClient.ts`) with JWT header support
- `src/context/` — `AuthContext`, `LabContext`, `ToastContext`
- `src/components/` — Reusable UI components (`Layouts`, `StatusBadge`, `ConfirmModal`, `StatCard`, `ProtectedRoute`)
- `src/pages/public/` — 4 public pages (Home, Login, Register, Forgot Password)
- `src/pages/admin/` — 12 admin pages (Dashboard, Equipment CRUD, Categories, Users, Rentals, Returns, Notifications, Profile)
- `src/pages/user/` — 9 user pages (Dashboard, Catalog, Details, Rental Request, My Rentals, Returns, Notifications, Profile)
- `docs/` — PRD, engineering notes, security report, review comparison, runbook, final report
- `logs/` — Individual AI Engineering Logs

## Conventions
- TypeScript strict mode; no `any` unless explained in a comment.
- Keep business rules in pure helpers (`src/utils/validation.ts`) and context actions (`src/context/LabContext.tsx`).
- Name React component files in PascalCase and utility files in camelCase.
- Preserve existing docstrings and comments unrelated to your change.

## Workflow rules for the agent
- For any change bigger than one file: **propose a plan first** and wait for approval.
- Write or update tests with every feature; run `npm test` and `npm run build` before finishing.
- Never commit directly to `main`; never run `git push --force`.
- Never read, print, or commit `.env` files or secrets.

## Security rules (added in Session 7)
- Sanitize all user-supplied text with `sanitizeText()` before persisting or rendering.
- Validate uploaded image files with `validateImageFile()` (JPEG/PNG/WebP only, max 2 MB).
- Enforce role checks (`ADMIN` vs `USER`) both in `ProtectedRoute` and inside state mutation actions.
- Never hardcode production secrets or JWT signing keys in frontend code.
