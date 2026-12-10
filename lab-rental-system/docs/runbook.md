# Runbook – SciLab Rent (Session 9)

## Service Overview
- **Frontend**: React + TypeScript + Vite SPA (Vercel / Nginx Docker container)
- **Target Backend**: Java Spring Boot REST API + SQL Server + JWT (`VITE_API_BASE_URL`)
- **Mode**: Mock-first (`VITE_USE_MOCK=true`) or Live API (`VITE_USE_MOCK=false`)

## Run Locally
```bash
cp .env.example .env
npm install
npm run dev
```

## Environment Variables
| Name | Purpose | Default |
|------|---------|---------|
| `VITE_API_BASE_URL` | Spring Boot REST API base URL | `http://localhost:8080/api/v1` |
| `VITE_USE_MOCK` | Toggle in-browser mock service | `true` |

## Deploy
1. Push to `main` (GitHub Actions CI runs `typecheck`, `lint`, `test`, `build`).
2. Vercel auto-deploys `dist/` using `vercel.json` SPA rewrites, or build container via `docker build -t scilab-rent .`.

## Roll Back
- Revert the offending commit on `main` (`git revert <sha>`) or promote the previous healthy deployment in Vercel.

## Known Issues
| Symptom | Likely Cause | First Action |
|---------|-------------|--------------|
| Stale mock state after schema change | Old `localStorage` keys | Click **Reset Demo Data** in Admin Profile |
| 401 Unauthorized on live API | Expired JWT token | Re-login to refresh `lab_rental_jwt_token` |
