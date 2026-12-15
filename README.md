# Gays Station Fitness

Gym Chain Management System & Member Application **Gays Station Fitness** (Node.js + Express on port `3000`, React Native / Expo Router on port `8081`, MySQL XAMPP `gays_station_db`).

## Root Directory Structure

```text
THLT_DD/
├── backend/       # Node.js + Express server (REST API /api/* & Admin CMS /project/*)
├── docs/          # Project documentation, API/MySQL guides & Git workflow
├── frontend/      # React Native / Expo Router Member App
├── .gitignore     # Excludes node_modules/, .expo/, dist/, .env, *.log...
├── .npmrc         # npm configuration (legacy-peer-deps=true)
├── package.json   # Root orchestration scripts
└── README.md      # Project overview and quick links
```

## Quick Start Commands (Run from Root)

- Install dependencies (first run): `npm run install:all`
- Start Backend & Admin CMS (port `3000`): `npm run dev`
- Start Member App on Expo Web (port `8081`): `npm run web`

## Documentation (`docs/`)

- [Project Directory Structure (`docs/PROJECT_STRUCTURE.md`)](./docs/PROJECT_STRUCTURE.md)
- [Backend, MySQL XAMPP, Routes & API Guide (`docs/BACKEND_GUIDE.md`)](./docs/BACKEND_GUIDE.md)
- [Git Workflow & Branch Sync (`DOGIABAO` & `main`) (`docs/GIT_WORKFLOW.md`)](./docs/GIT_WORKFLOW.md)
