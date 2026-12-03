# Bug Hunt Notes – PhysLab Gear (Session 8)

## Bug 1 – Public registration allowed self-assigning `ADMIN`
- **Reproduce:** `POST /api/auth/register` with `{ role: "ADMIN" }` returned an `ADMIN` JWT.
- **Root cause:** `registerSchema` accepted `role` from untrusted client input.
- **Fix:** Forced `role: 'STUDENT'` in `POST /api/auth/register` and verified with `inventory.test.ts`.

## Bug 2 – Express route ordering `/api/equipment/stats` vs `/:id`
- **Reproduce:** Registering `/:id` before `/stats` caused `GET /api/equipment/stats` to return `400 Invalid equipment id`.
- **Fix:** Registered `/stats` before `/:id` in `server/src/routes/equipment.ts`.
