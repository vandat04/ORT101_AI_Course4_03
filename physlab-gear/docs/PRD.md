# PRD – PhysLab Gear (v1)

> Product Requirements Document for **PhysLab Gear – Physics Lab Equipment Rental System**.

## 1. Goal
A web application for university physics laboratories to manage equipment inventory, student borrowing/returning, and damaged-item tracking while guaranteeing strict quantity consistency:
`totalQty = availableQty + borrowedQty + damagedQty`.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Guest | Not signed in | View login/register screen |
| Student (`STUDENT`) | Signed-in student | Browse equipment, borrow available items, view own borrow history |
| Lab Manager (`ADMIN`) | Lab staff / TA | Manage equipment inventory, process returns (good/damaged), repair or retire damaged items |

## 3. User stories & acceptance criteria

### US-01 (Must) – Equipment Catalog CRUD & Image Support
**As a** lab manager, **I want** to create, edit, and delete physics lab equipment with total quantity and an optional image URL, **so that** students know what gear is available.

Acceptance criteria (Given / When / Then):
- **Given** a new item `"Digital Multimeter"` with `totalQty: 10`, **when** created via `POST /api/equipment`, **then** `availableQty = 10`, `borrowedQty = 0`, `damagedQty = 0`, and it appears in the catalog.
- **Given** `name` is empty or `totalQty < 1`, **when** submitted, **then** the API returns `400` with `{ "error": "..." }` and nothing is saved.

### US-02 (Must) – Authentication & Role-Based Access
**As a** student or lab manager, **I want** to register and log in with email and password, **so that** every borrow record is tied to a verified user.

Acceptance criteria (Given / When / Then):
- **Given** valid email, name, and password (>= 8 chars), **when** registering via `POST /api/auth/register`, **then** the password is stored as a `bcryptjs` hash and a JWT is returned.
- **Given** an unauthenticated request to `/api/equipment` or `/api/borrows`, **when** received, **then** the server returns `401 Unauthorized`.

### US-03 (Must) – Borrow & Return with Inventory Consistency
**As a** student, **I want** to borrow available equipment and return it (reporting any damaged units with an optional photo URL), **so that** stock counts stay accurate at all times.

Acceptance criteria (Given / When / Then):
- **Given** an item with `availableQty = 5`, **when** I borrow `quantity = 2`, **then** inside a DB transaction `availableQty` becomes `3` and `borrowedQty` becomes `2` (`totalQty` unchanged).
- **Given** `quantity > availableQty`, **when** I submit a borrow request, **then** the server returns `400` (`"Not enough available quantity"`) and stock is unchanged.
- **Given** an active borrow of `2` units, **when** returned with `returnGoodQty = 1` and `returnDamagedQty = 1`, **then** `borrowedQty` decreases by `2`, `availableQty` increases by `1`, and `damagedQty` increases by `1`.

### US-04 (Must) – Repair & Retire Damaged Equipment
**As a** lab manager, **I want** to mark damaged units as repaired (back to available) or retired (removed from total), **so that** broken gear is tracked without corrupting inventory totals.

Acceptance criteria (Given / When / Then):
- **Given** `damagedQty = 2`, **when** `POST /api/equipment/:id/repair` is called with `quantity = 1`, **then** `damagedQty` becomes `1` and `availableQty` becomes `availableQty + 1`.
- **Given** `damagedQty = 2`, **when** `POST /api/equipment/:id/retire` is called with `quantity = 1`, **then** `damagedQty` becomes `1` and `totalQty` decreases by `1`.

- Stack: React + Vite + TypeScript (`client/`), Node.js + Express + TypeScript (`server/`), NoSQL JSON Document Store (`server/src/nosql/store.ts`, MongoDB-compatible collections `users`, `equipment`, `borrows`), zod.
**As a** student, **I want** to search equipment by name/code and filter by category on desktop or mobile (375 px), **so that** I can find lab gear quickly.

## 4. Data model & Image fields
| Entity | Key fields | Image fields |
|--------|-----------|--------------|
| `User` | `id`, `email`, `name`, `role` (`STUDENT` \| `ADMIN`), `passwordHash`, `createdAt` | — |
| `Equipment` | `id`, `code`, `name`, `category`, `totalQty`, `availableQty`, `borrowedQty`, `damagedQty` | `imageUrl` (photo of equipment) |
| `BorrowRecord` | `id`, `equipmentId`, `userId`, `quantity`, `status` (`BORROWED` \| `RETURNED`), `returnGoodQty`, `returnDamagedQty`, `damageNote` | `returnImageUrl` (photo on return/damage) |

## 5. Out of scope
- Online payment / late-fee billing
- Barcode/QR hardware scanner integration
- Email/SMS reminders
