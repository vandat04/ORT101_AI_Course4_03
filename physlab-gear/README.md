# PhysLab Gear – Physics Lab Equipment Rental System

A full-stack web app for managing physics laboratory equipment inventory, borrowing, returning, and damaged-item tracking with strict quantity consistency (`totalQty = availableQty + borrowedQty + damagedQty`).

## Prerequisites
- Node.js 20+
- npm 10+

## Setup & Run
```bash
cd physlab-gear
npm install
cp .env.example server/.env
npm --workspace=server run prisma:migrate -- --name init
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001/api/equipment`
- Health check: `http://localhost:3001/api/health`

## Documentation Index
- [PRD](docs/PRD.md) · [CLAUDE.md](CLAUDE.md) · [Automations](docs/automations.md)
- [Security Report](docs/security-report.md) · [Review Comparison](docs/review-comparison.md) · [Bug Hunt](docs/bug-hunt.md)
- [Runbook](docs/runbook.md) · [Postmortem Drill](docs/postmortem-drill.md) · [Final Report](docs/final-report.md) · [Demo Day Slides](docs/demo-day-slides.md)
