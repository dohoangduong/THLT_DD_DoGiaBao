# Hướng dẫn Hệ thống Backend Gays Station (`/project` & `/api`)

Hệ thống **Web Quản trị (Admin CMS)** và **RESTful JSON API** dùng **Node.js + Express** (cổng `3000`), kết nối trực tiếp cơ sở dữ liệu **MySQL XAMPP** (`gays_station_db`).

---

## 1. Cấu hình Kết nối MySQL & Khởi chạy

- **Host / Port:** `127.0.0.1:3306`
- **User / Password:** `root` / *(rỗng)*
- **Database:** `gays_station_db`
- **File khởi tạo & nạp mẫu tự động:** [backend/database/init_mysql.sql](../backend/database/init_mysql.sql), [backend/database/seed_mysql.js](../backend/database/seed_mysql.js), [backend/database/schema.sql](../backend/database/schema.sql)
- **Cấu hình CORS ([backend/server.js](../backend/server.js)):** Cho phép `http://localhost:8081`, `http://127.0.0.1:8081`, `http://localhost:3000`, `http://127.0.0.1:3000` và dải IP mạng nội bộ LAN gọi API kèm `credentials: true` và `Authorization: Bearer <token>`.

Chạy từ thư mục gốc `THLT_DD/`:

```bash
npm run dev
```

- **Web Quản trị Admin CMS:** `http://localhost:3000/project` (hoặc `/admin`)
- **RESTful JSON API:** `http://localhost:3000/api`
- **App Hội viên Expo Web (cổng riêng):** `npm run web` tại `http://localhost:8081/login`

---

## 2. Danh sách Tài khoản Kiểm thử (RBAC & Hội viên)

### 2.1. Tài khoản Quản trị & Nhân viên (`/project/login`)

| Mã chọn nhanh | Tên đăng nhập | Mật khẩu | Vai trò | Phạm vi quyền hạn |
|---|---|---|---|---|
| `1` | `casang` | `1` | Nhân viên Ca Sáng | Xem gói tập/lịch lớp; quản lý Hội viên, Hợp đồng, Đặt lịch, Giao ca |
| `2` | `cachieu` | `1` | Nhân viên Ca Chiều | Tương tự ca trực chiều |
| `3` | `catoi` | `1` | Nhân viên Ca Tối | Tương tự ca trực tối |
| `4` | `quanly` | `1` | Quản lý Chi nhánh | Toàn quyền chi nhánh (trừ Chương trình Ưu đãi & xóa vĩnh viễn hợp đồng) |
| `5` | `admin` | `1` | Toàn quyền (`SUPER_ADMIN`) | Toàn quyền toàn hệ thống, quản lý Ưu đãi, Chi nhánh & xóa dữ liệu |

### 2.2. Tài khoản Hội viên App (`http://localhost:8081/login`)

| Đối tượng | SĐT / Email đăng nhập | Mật khẩu | Trạng thái trong `gays_station_db` |
|---|---|---|---|
| **NGUYỄN NGỌC LIÊN** (Hội viên chính) | `0355670212` / `0889555569` / `nguyenngoclien@gmail.com` | `123456` | `active`, `has_app_account = 1`, gói `Standard 6 tháng` + Add-on Whey 15 ly |
| Các hội viên mẫu khác | `0901234567`, `0912345678`, `0987654321`, `0934567890`, `0933445566`, `0944556677`, `0955667788` | `123456` | `active`, `has_app_account = 1` |
| **Đặng Thu Thảo** / **Vũ Minh Tuấn** | `0966778899` / `0978901234` | `123456` | `blocked` (Tạm khóa — dùng kiểm thử chặn đăng nhập HTTP `403`) |

---

## 3. Các tuyến đường Web Quản trị (`/project/*`)

| Tuyến đường | Màn hình | Chức năng chính |
|---|---|---|
| `GET /project` | **Dashboard Tổng quan** | 4 thẻ KPI, biểu đồ Highcharts 3D, hoạt động gần đây, lọc theo ca trực |
| `GET /project/user` | **Quản lý Hội viên** | Tạo hồ sơ tại quầy, lọc trạng thái/kích hoạt App, khóa/mở khóa, cập nhật & xóa |
| `GET /project/packages` | **Quản lý Gói tập & Add-on** | Danh mục 4 nhóm (`MEMBERSHIP`, `PT`, `ADDON`, `COMBO`), đặc quyền `perks_json`, bật/tắt & sửa giá |
| `GET /project/contracts` | **Quản lý Hợp đồng & Công nợ** | Tạo hợp đồng, thu công nợ, nâng hạng thẻ (Upgrade), cấp & trừ lượt dịch vụ Add-on |
| `GET /project/classes` | **Lịch lớp & Đặt lịch** | Lưới lịch kéo thả/thay đổi giờ học, sửa/xóa buổi học & lớp học, đồng bộ MySQL |
| `GET /project/vouchers` | **Chương trình Ưu đãi** | Tạo/sửa/xóa mã giảm giá `%` hoặc tiền mặt, kiểm soát lượt dùng |
| `GET /project/branches` | **Chi nhánh & Thông báo** | Quản lý chi nhánh và phát thông báo tới App Hội viên |
| `GET /project/handover` | **Giao ca & Sổ quỹ** | Minh bạch thu/chi theo ca, chốt ca & in biên bản A4 font Times New Roman kèm logo watermark |

---

## 4. Nhóm RESTful JSON API chính (`/api/*`)

| Nhóm chức năng | Phương thức & Endpoint | Mô tả |
|---|---|---|
| **Xác thực Quản trị** | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Đăng nhập/xuất quản trị và kiểm tra phiên `staff_accounts` |
| **Xác thực Hội viên (App 8081)** | `POST /api/user/login` (alias `/api/member/login`, `/api/auth/member-login`), `POST /api/user/register`, `POST /api/member/logout` | Đăng nhập bằng SĐT chính/phụ hoặc Email (hỗ trợ `bcryptjs` & `scrypt`), kích hoạt tài khoản App theo chi nhánh + SĐT |
| **Đồng bộ App Hội viên** | `GET /api/member/bootstrap`, `PUT /api/member/profile`, `POST /api/member/change-password`, `POST /api/member/orders`, `POST /api/member/contracts/:id/pay-debt`, `POST /api/member/classes/:id/enroll`, `POST /api/member/bookings`, `POST /api/member/checkins`, `POST /api/member/notifications/read-all` | Đồng bộ 2 chiều hồ sơ, hợp đồng, nâng hạng, Add-on, lịch lớp, lịch hẹn & điểm danh từ MySQL |
| **Quản trị Hội viên** | `GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PUT /api/users/:id`, `POST /api/users/:id/toggle-lock`, `DELETE /api/users/:id` | CRUD hội viên tại quầy |
| **Gói tập, Hợp đồng & Add-on** | `GET/POST/PUT/DELETE /api/packages`, `GET/POST/PUT/DELETE /api/contracts`, `POST /api/contracts/:id/upgrade`, `POST /api/contracts/:id/pay-debt`, `GET/POST /api/member-addons`, `POST /api/member-addons/:id/use` | Quản lý gói tập, nâng hạng thẻ & trừ lượt dịch vụ Add-on |
| **Lớp học, Lịch hẹn, Ưu đãi, Chi nhánh, Giao ca** | `/api/classes*`, `/api/bookings*`, `/api/vouchers*`, `/api/branches*`, `/api/notifications*`, `/api/handovers*`, `GET /api/dashboard` | Toàn bộ thao tác nghiệp vụ đồng bộ giao dịch MySQL |
