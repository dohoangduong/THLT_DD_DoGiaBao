# Gays Station Project Directory Structure (`THLT_DD`)

This document outlines the source modules, configuration files, and documentation in **Gays Station Fitness** for quick reference during development and maintenance.

## Directory Tree Overview

```text
THLT_DD/
├── backend/                     # Node.js + Express server on port 3000 (REST API /api/* & Admin CMS /project/*)
│   ├── config/                  # MySQL pool configuration & bcryptjs/scrypt password hashing (mysql.js)
│   ├── controllers/             # Member authentication controllers for login/register/logout (authController.js)
│   ├── database/                # SQL schema scripts, sample seed data & table initialization (init_mysql.sql, seed_mysql.js, schema.sql)
│   ├── public/                  # Static assets for Admin CMS: assets/images/ (logos), gym-live.mp4 & member-app/ build
│   ├── routes/                  # RESTful JSON API routes (api.js) and Admin CMS web routes (web.js)
│   ├── scripts/                 # Script to export Expo Web from frontend/ into backend/public/member-app (sync_member_web.js)
│   ├── utils/                   # MySQL query & transaction layer (db.js), session & RBAC (auth.js), shift metrics (shiftMetrics.js)
│   ├── views/                   # Admin HTML views (layout, login, dashboard, user, package, contract, class, handover, voucher, branch)
│   ├── .env.example             # Sample environment variables for MySQL connection & server port
│   ├── package.json             # Backend dependencies (express, mysql2, cors, bcryptjs, highcharts)
│   └── server.js                # Express server entry point on port 3000 & CORS configuration
├── docs/                        # Centralized project documentation
│   ├── PROJECT_STRUCTURE.md     # Standard directory tree & module responsibilities
│   ├── BACKEND_GUIDE.md         # MySQL XAMPP setup, /project/* routes, /api/* endpoints & Demo/RBAC accounts
│   └── GIT_WORKFLOW.md          # Branching workflow, DOGIABAO & main sync rules, and documentation conventions
├── frontend/                    # React Native / Expo Router Member App on port 8081
│   ├── app/                     # App screens using Expo Router (login, register, home, contract, workout, notifications, account...)
│   ├── assets/                  # App icons, splash screen, and brand logos (assets/images/Logo*.png)
│   ├── components/              # Reusable UI components (NavLogo, ScalePressable, ScreenTransitionWrapper)
│   ├── context/                 # Global state, VI/EN dictionary & bidirectional MySQL sync (AppContext.jsx, mockData.js)
│   ├── services/                # Centralized API_BASE_URL (port 3000) & apiRequest helper (api.js)
│   ├── utils/                   # Safe navigation helpers (navigation.js) & avatar compression (imageCompressor.js)
│   ├── App.js / index.js        # React Native / Expo entry point
│   ├── app.json                 # Expo configuration (app name, icon, favicon, expo-router plugin)
│   ├── babel.config.js          # Babel preset configuration for Expo
│   ├── global.css               # Global CSS & Google Fonts for Web target
│   ├── metro.config.js          # Metro Bundler configuration on port 8081
│   ├── package.json             # Frontend dependencies (Expo SDK 57, React Native, Expo Router, NativeWind)
│   └── tailwind.config.js       # Tailwind CSS configuration scanning app/ and components/
├── .gitignore                   # Excludes node_modules/, .expo/, dist/, .env, *.log, .DS_Store, Thumbs.db
├── .npmrc                       # Sets legacy-peer-deps=true for Expo dependency installation
├── package.json                 # Root orchestration scripts (npm run dev, npm run web, npm run install:all)
└── README.md                    # Repository overview & quick links to docs/
```
