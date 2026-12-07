# Gays Station Fitness

Hệ thống Quản lý Chuỗi Phòng tập & Ứng dụng Hội viên **Gays Station** (Node.js + Express cổng `3000`, React Native / Expo Router cổng `8081`, MySQL XAMPP `gays_station_db`).

## Cấu trúc thư mục gốc

```text
THLT_DD/
├── backend/       # Máy chủ Node.js + Express (REST API /api/* & Web Quản trị /project/*)
├── docs/          # Toàn bộ tài liệu dự án, hướng dẫn API/MySQL & quy trình Git
├── frontend/      # Ứng dụng Hội viên React Native / Expo Router
├── .gitignore     # Danh sách loại trừ node_modules/, .expo/, dist/, .env, *.log...
├── .npmrc         # Cấu hình npm (legacy-peer-deps=true)
├── package.json   # Tập lệnh điều phối nhanh tại thư mục gốc
└── README.md      # Trang giới thiệu tổng quan dự án
```

## Lệnh chạy nhanh tại thư mục gốc

- Cài đặt thư viện (lần đầu): `npm run install:all`
- Chạy Backend & Web Quản trị (cổng `3000`): `npm run dev`
- Chạy App Hội viên Expo Web (cổng `8081`): `npm run web`

## Tài liệu chi tiết (`docs/`)

- [Sơ đồ cấu trúc mã nguồn (`docs/PROJECT_STRUCTURE.md`)](./docs/PROJECT_STRUCTURE.md)
- [Hướng dẫn Backend, MySQL XAMPP, Route & API (`docs/BACKEND_GUIDE.md`)](./docs/BACKEND_GUIDE.md)
- [Quy trình đồng bộ Git `DOGIABAO` & `main` (`docs/GIT_WORKFLOW.md`)](./docs/GIT_WORKFLOW.md)
