# Runbook – PhysLab Gear

## Service overview
- **Frontend:** Vercel (`physlab-gear/client`) | **Backend:** Render (`physlab-gear/server`) | **DB:** NoSQL Document Store (`server/src/nosql/store.ts` locally / MongoDB Atlas in cloud)
- **Health check:** `GET /health` -> `{ "status": "ok", "db": "ok" }`

## Environment variables
| Name | Where set | Purpose |
|------|-----------|---------|
| `NOSQL_DATA_DIR` | Render env | Local/volume directory for NoSQL JSON collections |
| `MONGODB_URI` | Render env | MongoDB Atlas connection string (production NoSQL) |
| `JWT_SECRET` | Render env | Signs JWT auth tokens (fail-fast if missing in prod) |
| `CORS_ORIGIN` | Render env | Allowed Vercel frontend origin |
| `NODE_ENV` | Render env | `production` |
| `VITE_API_URL` | Vercel env | Backend base URL |

## Roll back
- Render Dashboard -> **Deploys** -> **Rollback to this deploy**; Vercel -> **Promote to Production** on previous deploy.
