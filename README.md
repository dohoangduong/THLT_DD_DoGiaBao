# Gays Station Fitness — Hệ thống Quản lý Phòng tập & App Hội viên

Hệ thống gồm 2 phân hệ chính kết nối trực tiếp cơ sở dữ liệu MySQL XAMPP (`127.0.0.1:3306`, user `root`, mật khẩu rỗng, database `gays_station_db`).

## Cấu trúc thư mục

```text
THLT_DD/
├── backend/                     # Máy chủ Express cổng 3000 (REST API /api/* & Web Quản trị /project/*)
│   ├── config/                  # Cấu hình kết nối MySQL Pool & hàm băm/kiểm tra mật khẩu (mysql.js)
│   ├── controllers/             # Bộ điều phối nghiệp vụ xác thực hội viên (authController.js)
│   ├── database/                # Script khởi tạo bảng SQL & dữ liệu mẫu (init_mysql.sql, seed_mysql.js)
│   ├── public/                  # Tài nguyên tĩnh Web Quản trị, logo (/assets/images), video & build Web App
│   ├── routes/                  # Tuyến đường API (/api/*) và Web Quản trị (/project/*)
│   ├── scripts/                 # Công cụ đóng gói bản Web App Hội viên vào backend/public/member-app
│   ├── utils/                   # Truy vấn MySQL giao dịch (db.js), phiên & phân quyền RBAC (auth.js)
│   ├── views/                   # Giao diện HTML quản trị (Hội viên, Gói tập, Hợp đồng, Lớp học, Giao ca)
│   ├── package.json             # Thư viện Backend (express, mysql2, cors, bcryptjs, highcharts)
│   └── server.js                # Điểm khởi chạy máy chủ Backend cổng 3000
├── frontend/                    # Ứng dụng Hội viên React Native / Expo Router cổng 8081
│   ├── app/                     # Các màn hình App (login, register, home, contract, workout, account...)
│   ├── assets/                  # Icon, splash và logo thương hiệu (assets/images/)
│   ├── components/              # Thành phần giao diện tái sử dụng (NavLogo, ScalePressable...)
│   ├── context/                 # Trạng thái toàn cục & đồng bộ 2 chiều MySQL (AppContext.jsx)
│   ├── services/                # Cấu hình tập trung API_BASE_URL (cổng 3000) & hàm gọi API (api.js)
│   ├── utils/                   # Tiện ích điều hướng an toàn & nén ảnh
│   └── package.json             # Thư viện Expo SDK 57, React Native, Expo Router, NativeWind
├── package.json                 # Tập lệnh điều phối nhanh ở thư mục gốc
├── .gitignore                   # Loại trừ node_modules/, .expo/, dist/, .env, *.log, .DS_Store, Thumbs.db
└── .npmrc                       # Cấu hình cài đặt gói npm (legacy-peer-deps=true)
```

## Lệnh chạy nhanh tại thư mục gốc

1. Cài đặt đầy đủ thư viện cho cả `backend/` và `frontend/` (chạy lần đầu):
   ```bash
   npm run install:all
   ```
2. Khởi chạy **Backend & Web Quản trị** (cổng `3000`):
   ```bash
   npm run dev
   ```
   - Web Quản trị: `http://localhost:3000/project`
   - RESTful API: `http://localhost:3000/api`
3. Khởi chạy **App Hội viên Expo Web** (cổng `8081`, mở terminal thứ 2):
   ```bash
   npm run web
   ```
   - App Hội viên: `http://localhost:8081/login`
