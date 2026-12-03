# AI Engineering Log – Truong Van Dat (PhysLab Gear)

### 2026-12-03 – Session 03: Auth, Borrow/Return & Inventory Consistency
- **Goal:** Implement JWT authentication (`User`) and atomic `BorrowRecord` borrow/return transactions maintaining `totalQty = availableQty + borrowedQty + damagedQty`.
- **What the agent did:** Added `User` and `BorrowRecord` Prisma models, `borrow-service.ts` using `prisma.$transaction`, `borrows.ts` routes, and React UI for Auth, Borrow, and Return (good + damaged + `returnImageUrl`).
- **What I checked:** Verified `prisma migrate dev` and `npm run build` pass, and checked that `returnGoodQty + returnDamagedQty === borrow.quantity` is enforced on the server.
