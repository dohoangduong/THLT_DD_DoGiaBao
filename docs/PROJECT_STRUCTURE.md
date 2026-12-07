# Sơ đồ Cấu trúc Thư mục Dự án Gays Station (`THLT_DD`)

Tài liệu này mô tả vị trí các phân hệ mã nguồn, cấu hình và tài liệu trong dự án **Gays Station Fitness** để tra cứu nhanh khi phát triển và bảo trì.

## Cây thư mục tổng quan

```text
THLT_DD/
├── backend/                     # Máy chủ Node.js + Express cổng 3000 (REST API /api/* & Web Quản trị /project/*)
│   ├── config/                  # Cấu hình kết nối MySQL Pool & băm/kiểm tra mật khẩu bcryptjs/scrypt (mysql.js)
│   ├── controllers/             # Bộ điều phối nghiệp vụ xác thực hội viên đăng nhập/đăng ký/đăng xuất (authController.js)
│   ├── database/                # Script schema SQL, nạp dữ liệu mẫu & khởi tạo bảng (init_mysql.sql, seed_mysql.js, schema.sql)
│   ├── public/                  # Tài nguyên tĩnh Web Quản trị: assets/images/ (logo), gym-live.mp4 & bản build member-app/
│   ├── routes/                  # Định tuyến RESTful JSON API (api.js) và trang Web Quản trị (web.js)
│   ├── scripts/                 # Script tự động build Expo Web từ frontend/ sang backend/public/member-app (sync_member_web.js)
│   ├── utils/                   # Tầng truy vấn & giao dịch MySQL (db.js), phiên & phân quyền RBAC (auth.js), số liệu ca (shiftMetrics.js)
│   ├── views/                   # Giao diện HTML quản trị (layout, login, dashboard, user, package, contract, class, handover, voucher, branch)
│   ├── .env.example             # Mẫu biến môi trường kết nối MySQL & cổng máy chủ
│   ├── package.json             # Khai báo thư viện Backend (express, mysql2, cors, bcryptjs, highcharts)
│   └── server.js                # Điểm khởi chạy máy chủ Express cổng 3000 & cấu hình CORS
├── docs/                        # Toàn bộ tài liệu dự án tập trung một nơi duy nhất
│   ├── PROJECT_STRUCTURE.md     # Sơ đồ cây thư mục chuẩn & chức năng từng thành phần
│   ├── BACKEND_GUIDE.md         # Hướng dẫn MySQL XAMPP, bảng route /project/*, API /api/* và tài khoản Demo/RBAC
│   └── GIT_WORKFLOW.md          # Quy trình làm việc, đồng bộ 2 nhánh Git (DOGIABAO & main) và quy tắc lưu tài liệu
├── frontend/                    # Ứng dụng Hội viên React Native / Expo Router cổng 8081
│   ├── app/                     # Các màn hình App theo Expo Router (login, register, home, contract, workout, notifications, account...)
│   ├── assets/                  # Icon ứng dụng, splash screen và logo thương hiệu (assets/images/Logo*.png)
│   ├── components/              # Thành phần giao diện tái sử dụng (NavLogo, ScalePressable, ScreenTransitionWrapper)
│   ├── context/                 # Quản lý trạng thái toàn cục, từ điển VI/EN & đồng bộ 2 chiều MySQL (AppContext.jsx, mockData.js)
│   ├── services/                # Điểm cấu hình API_BASE_URL cổng 3000 duy nhất & hàm apiRequest (api.js)
│   ├── utils/                   # Tiện ích điều hướng an toàn (navigation.js) & nén ảnh đại diện (imageCompressor.js)
│   ├── App.js / index.js        # Điểm khởi chạy ứng dụng React Native / Expo
│   ├── app.json                 # Cấu hình Expo (tên app, icon, favicon, plugin expo-router)
│   ├── babel.config.js          # Cấu hình Babel preset cho Expo
│   ├── global.css               # CSS toàn cục & Google Fonts cho nền tảng Web
│   ├── metro.config.js          # Cấu hình Metro Bundler cổng 8081
│   ├── package.json             # Khai báo thư viện Frontend (Expo SDK 57, React Native, Expo Router, NativeWind)
│   └── tailwind.config.js       # Cấu hình Tailwind CSS quét class trong app/ và components/
├── .gitignore                   # Loại trừ node_modules/, .expo/, dist/, .env, *.log, .DS_Store, Thumbs.db
├── .npmrc                       # Thiết lập legacy-peer-deps=true khi cài đặt thư viện Expo
├── package.json                 # Tập lệnh điều phối nhanh tại gốc (npm run dev, npm run web, npm run install:all)
└── README.md                    # Trang giới thiệu tổng quan kho lưu trữ & liên kết nhanh tới docs/
```
