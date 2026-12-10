# PRD – SciLab Rent: Laboratory Equipment Rental Management System (v1)

> Product Requirements Document — Milestone M1 (Session 2)

## 1. Overview & Goals
Build a responsive, professional web application for managing university laboratory equipment rentals with two distinct roles (**ADMIN** and **USER**), complete mock-data workflows, and a Spring Boot + SQL Server + JWT-ready REST API client layer.

## 2. User Roles
- **ADMIN**: Manages equipment, categories, users, rental approvals/handovers, return inspections, and system notifications.
- **USER**: Registers, browses equipment catalog, submits validated rental requests, tracks personal rentals, submits returns, and manages profile.

## 3. Must-Have User Stories & Acceptance Criteria

### US-01: Authentication & Role-Based Access
- **AC1**: Users can register with Full Name, Email, Password, Confirm Password, Student ID, and Phone Number; duplicate email/student ID is rejected.
- **AC2**: Users can log in with email/password and are redirected to `/admin` or `/user` based on role.
- **AC3**: Unauthenticated users accessing `/admin/*` or `/user/*` are redirected to `/login`; `USER` cannot access `/admin/*`.
- **AC4**: Forgot Password & Reset Password flow updates credentials cleanly.

### US-02: Equipment & Category Management (Admin)
- **AC1**: Admin can view all equipment in Table or Grid mode, search by name/ID/location, and filter by category and status (`AVAILABLE`, `BORROWED`, `MAINTENANCE`, `UNAVAILABLE`).
- **AC2**: Admin can add, edit, and delete equipment (with confirmation dialog), upload image previews (PNG/JPG/WebP ≤ 2MB), and manage categories.

### US-03: Equipment Catalog & Rental Request (User)
- **AC1**: User can search, filter by category/availability, and sort equipment by name or availability.
- **AC2**: Rental request form validates: `quantity >= 1 && quantity <= availableQuantity`, `borrowDate >= today`, `expectedReturnDate > borrowDate`, and blocks `MAINTENANCE` or `UNAVAILABLE` equipment.
- **AC3**: User can cancel `PENDING` rental requests and view rejection reasons on `REJECTED` requests.

### US-04: Rental Approval, Handover & Overdue Tracking (Admin)
- **AC1**: Admin can approve `PENDING` requests or reject them with a mandatory reason; user receives a notification.
- **AC2**: Admin confirms handover (`APPROVED` → `BORROWED`), which decrements `availableQuantity`.
- **AC3**: Any `BORROWED` rental with `expectedReturnDate < today` is automatically computed as `OVERDUE`.

### US-05: Equipment Return Management (User & Admin)
- **AC1**: User can submit a return request for `BORROWED` or `OVERDUE` items with return notes and optional condition photo.
- **AC2**: Admin can confirm return, record actual return date, condition, damaged/missing quantities, and restore `availableQuantity` accordingly.

### US-06: Dashboards, Users, Notifications & Profiles
- **AC1**: Admin Dashboard displays 6 KPI cards, usage-by-category bar chart, status breakdown chart, and recent activities.
- **AC2**: User Dashboard displays borrowed count, pending count, overdue count, upcoming deadlines, and recent activities.
- **AC3**: Admin can search users by name/email/student ID, edit user info, activate/deactivate accounts, and view user rental/overdue history.

## 4. Out of Scope (v1)
- Live payment/fine processing.
- Direct SQL Server connection from browser (handled via Spring Boot REST API in production).

## 5. Constraints
- Navy Blue (`#0f2942`), White, and Light Blue (`#e8f1f8`) scientific UI.
- Responsive across Desktop, Tablet, and Mobile.
