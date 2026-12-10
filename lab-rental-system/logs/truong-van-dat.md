# AI Engineering Log – Truong Van Dat (Team 03)

### Session 3 – Plan → Build → Verify (Auth & Equipment CRUD)
- **Goal:** Implement role-based routing and Admin Equipment Management from `docs/PRD.md`.
- **What I checked:** Verified `ProtectedRoute` redirects unauthenticated users to `/login` and blocks `USER` from `/admin/*`.
- **What I changed:** Added confirmation modal before deleting equipment and enforced active-rental check.
- **What I learned:** Writing a short plan in `docs/notes/us-02.md` first prevented unnecessary rewrites.

### Session 4 – Testing with AI
- **Goal:** Add Vitest unit & integration tests for rental validation and overdue calculation.
- **What I checked:** Ran `npm test` — all 10 tests pass after fixing the test selector for `Catalog`.
- **What I learned:** Pure validation functions in `src/utils/validation.ts` are trivial to test thoroughly.

### Session 5 – Extending the Agent
- **Goal:** Create `/review-story` command and `test-writer` subagent for Feature 4 (Returns).
- **What I learned:** Separating test writing into a dedicated prompt keeps production code cleaner.

### Session 6 – Rapid UI & MVP Checkpoint
- **Goal:** Polish all 25 pages in Navy Blue, White, and Light Blue with responsive sidebar/navbar.
- **What I learned:** Consistent CSS variables and reusable `StatCard`/`StatusBadge` components keep 25 pages cohesive.

### Session 7–8 – Security & Code Review
- **Goal:** Harden input sanitization, image upload validation, and clamp return damage quantities.
- **What I learned:** AI review catches lint/type issues quickly, while human review catches domain edge cases.

### Session 9–10 – Deploy, Operate & Final Reflection
- **Goal:** Add `Dockerfile`, `vercel.json`, `docs/runbook.md`, `docs/API_INTEGRATION.md`, and `docs/final-report.md`.
- **Final Reflection:** Moving from vague prompts in Session 1 to spec-driven, test-verified development with `CLAUDE.md` dramatically improved code quality and predictability.
