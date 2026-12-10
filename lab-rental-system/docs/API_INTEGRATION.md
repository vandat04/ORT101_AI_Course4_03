# Spring Boot + SQL Server + JWT Integration Guide

`src/services/apiClient.ts` is pre-configured to attach `Authorization: Bearer <token>` from `localStorage` (`lab_rental_jwt_token`) and target `VITE_API_BASE_URL` (default `http://localhost:8080/api/v1`).

## Expected REST Endpoints
- **Auth**: `POST /auth/login`, `POST /auth/register`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- **Equipment**: `GET /equipment`, `POST /equipment`, `PUT /equipment/{id}`, `DELETE /equipment/{id}`
- **Categories**: `GET /categories`, `POST /categories`, `PUT /categories/{id}`, `DELETE /categories/{id}`
- **Users**: `GET /users`, `PUT /users/{id}`, `PATCH /users/{id}/status`
- **Rentals**: `GET /rentals`, `POST /rentals`, `PATCH /rentals/{id}/approve`, `PATCH /rentals/{id}/reject`, `PATCH /rentals/{id}/handover`
- **Returns**: `PATCH /rentals/{id}/return-submit`, `PATCH /rentals/{id}/return-confirm`
- **Notifications**: `GET /notifications`, `PATCH /notifications/{id}/read`
