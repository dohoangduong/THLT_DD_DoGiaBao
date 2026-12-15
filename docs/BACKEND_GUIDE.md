# Gays Station Backend Guide (`/project` & `/api`)

The **Admin CMS** and **RESTful JSON API** are powered by **Node.js + Express** (port `3000`), connected directly to **MySQL XAMPP** (`gays_station_db`).

---

## 1. MySQL Configuration & Startup

- **Host / Port:** `127.0.0.1:3306`
- **User / Password:** `root` / *(empty)*
- **Database:** `gays_station_db`
- **Auto-initialization & seed scripts:** [backend/database/init_mysql.sql](../backend/database/init_mysql.sql), [backend/database/seed_mysql.js](../backend/database/seed_mysql.js), [backend/database/schema.sql](../backend/database/schema.sql)
- **CORS configuration ([backend/server.js](../backend/server.js)):** Allows `http://localhost:8081`, `http://127.0.0.1:8081`, `http://localhost:3000`, `http://127.0.0.1:3000`, and local LAN IP ranges with `credentials: true` and `Authorization: Bearer <token>`.

Run from the root directory `THLT_DD/`:

```bash
npm run dev
```

- **Admin CMS:** `http://localhost:3000/project` (or `/admin`)
- **RESTful JSON API:** `http://localhost:3000/api`
- **Member App on Expo Web (separate port):** `npm run web` at `http://localhost:8081/login`

---

## 2. Test Accounts (RBAC & Members)

### 2.1. Admin & Staff Accounts (`/project/login`)

| Quick Select | Username | Password | Role | Permission Scope |
|---|---|---|---|---|
| `1` | `casang` | `1` | Morning Shift Staff | View packages/classes; manage Members, Contracts, Bookings, and Shift Handover |
| `2` | `cachieu` | `1` | Afternoon Shift Staff | Same scope for afternoon shift |
| `3` | `catoi` | `1` | Evening Shift Staff | Same scope for evening shift |
| `4` | `quanly` | `1` | Branch Manager | Full branch management (excluding Vouchers & permanent contract deletion) |
| `5` | `admin` | `1` | Super Admin (`SUPER_ADMIN`) | Full system access, including Vouchers, Branches & record deletion |

### 2.2. Member App Accounts (`http://localhost:8081/login`)

| Member | Phone / Email Login | Password | Status in `gays_station_db` |
|---|---|---|---|
| **NGUYỄN NGỌC LIÊN** (Primary Member) | `0355670212` / `0889555569` / `nguyenngoclien@gmail.com` | `123456` | `active`, `has_app_account = 1`, `Standard 6 tháng` + Add-on Whey 15 servings |
| Other sample members | `0901234567`, `0912345678`, `0987654321`, `0934567890`, `0933445566`, `0944556677`, `0955667788` | `123456` | `active`, `has_app_account = 1` |
| **Đặng Thu Thảo** / **Vũ Minh Tuấn** | `0966778899` / `0978901234` | `123456` | `blocked` (Suspended — used to test HTTP `403` login restriction) |

---

## 3. Admin CMS Routes (`/project/*`)

| Route | Screen | Key Features |
|---|---|---|
| `GET /project` | **Overview** | 4 KPI cards, 3D Highcharts, recent activity, and shift-based revenue filter |
| `GET /project/user` | **Members** | Front-desk member registration, status/App activation filters, lock/unlock, edit & delete |
| `GET /project/packages` | **Packages & Services** | 4 product categories (`MEMBERSHIP`, `PT`, `ADDON`, `COMBO`), `perks_json` config, toggle & pricing |
| `GET /project/contracts` | **Contracts & Debt** | Create contracts, collect debt, tier upgrades, assign & deduct Add-on credits |
| `GET /project/classes` | **Classes & Instructors** | Drag-and-drop weekly schedule grid, session/class editing, MySQL sync |
| `GET /project/vouchers` | **Vouchers** | Create/edit/delete percentage or fixed-amount promo codes and usage limits |
| `GET /project/branches` | **Branches & Notices** | Manage club branches and broadcast notifications to the Member App |
| `GET /project/handover` | **Shift Handover & Cashbook** | Shift cashbook reconciliation, handover submission & A4 Times New Roman print report with logo watermark |

---

## 4. Main RESTful JSON API Groups (`/api/*`)

| Feature Group | Methods & Endpoints | Description |
|---|---|---|
| **Admin Authentication** | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Staff login/logout and `staff_accounts` session verification |
| **Member Authentication (App 8081)** | `POST /api/user/login` (aliases `/api/member/login`, `/api/auth/member-login`), `POST /api/user/register`, `POST /api/member/logout` | Login by primary/secondary phone or email (`bcryptjs` & `scrypt`), branch-scoped App account activation |
| **Member App Sync** | `GET /api/member/bootstrap`, `PUT /api/member/profile`, `POST /api/member/change-password`, `POST /api/member/orders`, `POST /api/member/contracts/:id/pay-debt`, `POST /api/member/classes/:id/enroll`, `POST /api/member/bookings`, `POST /api/member/checkins`, `POST /api/member/notifications/read-all` | Bidirectional MySQL sync for profile, contracts, upgrades, Add-ons, class schedules, bookings & check-ins |
| **Member Management** | `GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PUT /api/users/:id`, `POST /api/users/:id/toggle-lock`, `DELETE /api/users/:id` | Front-desk member CRUD |
| **Packages, Contracts & Add-ons** | `GET/POST/PUT/DELETE /api/packages`, `GET/POST/PUT/DELETE /api/contracts`, `POST /api/contracts/:id/upgrade`, `POST /api/contracts/:id/pay-debt`, `GET/POST /api/member-addons`, `POST /api/member-addons/:id/use` | Package catalog, membership upgrades & Add-on credit deduction |
| **Classes, Bookings, Vouchers, Branches, Handover** | `/api/classes*`, `/api/bookings*`, `/api/vouchers*`, `/api/branches*`, `/api/notifications*`, `/api/handovers*`, `GET /api/dashboard` | Transactional business operations synchronized with MySQL |
