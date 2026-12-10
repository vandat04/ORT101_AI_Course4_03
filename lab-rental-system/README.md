# SciLab Rent — Laboratory Equipment Rental Management System

A modern, responsive React + TypeScript web application for managing university laboratory equipment rentals, approvals, handovers, returns, and overdue alerts.

## Features
- **Public Portal**: Homepage, Login (with demo credentials), Student Registration, Forgot/Reset Password.
- **Admin Portal (12 pages)**: Dashboard with usage charts, Equipment CRUD & image upload, Category Management, User Management & overdue tracking, Rental Request approval/rejection/handover, Equipment Return inspection & stock restoration, Notifications, Admin Profile.
- **User Portal (9 pages)**: User Dashboard with return deadlines, Equipment Catalog with search/filter/sort, Equipment Details, Rental Request with business-rule validation, My Rentals, Return Equipment with condition photo upload, Notifications, User Profile.
- **Spring Boot Ready**: Clean `src/services/apiClient.ts` and DTO types ready for Java Spring Boot + SQL Server + JWT integration.

## Quick Start
```bash
cp .env.example .env
npm install
npm run dev
```

## Verification
```bash
npm run typecheck
npm run lint
npm test
npm run build
```
