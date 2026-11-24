# HƯỚNG DẪN HỆ THỐNG GAYS STATION ADMIN CMS & BACKEND API

Hệ thống **Web Quản trị Nội dung (Admin CMS)** và **RESTful JSON API** phục vụ môn học **Lập Trình Di Động 2 (LTDD2)**.
- Giai đoạn: **Buổi 1 - 3 (Kiểm tra 1)** & **Buổi 4 - 6**
- Công nghệ: **Node.js + Express**
- Cổng kết nối (Port): **3000**
- Trung tâm dữ liệu & Hội viên mẫu: **NGUYỄN NGỌC LIÊN** (Admin Master)

---

## 1. CÁCH KHỞI ĐỘNG NHANH CHO GIÁO VIÊN CHẤM BÀI

Hệ thống đã được thiết kế sẵn cơ sở dữ liệu tệp độc lập (`backend/data/database.json`), **có thể chạy ngay lập tức mà không cần cài đặt hay bật MySQL**:

```bash
cd backend
npm start
# hoặc chạy trực tiếp bằng Node.js:
node server.js
```

Sau khi chạy lệnh trên, máy chủ sẽ mở tại:
- **Trang Quản trị Web Admin CMS**: [http://localhost:3000/project](http://localhost:3000/project) (hoặc [http://localhost:3000/admin](http://localhost:3000/admin))
- **Ứng dụng Mobile Web (React Native Expo)**: [http://localhost:8081](http://localhost:8081)

---

## 2. THÔNG TIN TÀI KHOẢN ADMIN TRUNG TÂM

- **Họ và tên**: NGUYỄN NGỌC LIÊN
- **Vai trò**: Admin Master (Quản trị viên toàn hệ thống)
- **Số điện thoại đăng nhập**: `0355670212`
- **Mật khẩu mặc định**: `123456`
- **Mã hội viên**: `WTDCC00197642` (Mã cũ: `HV-005092`)
- **Chi nhánh quản lý gốc**: Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12

---

## 3. DANH SÁCH CÁC MÀN HÌNH QUẢN TRỊ (WEB ADMIN CMS)

| Tuyến đường (Route) | Tên màn hình | Chức năng nghiệp vụ |
|---------------------|--------------|----------------------|
| `GET /project` (hoặc `/admin`) | **Dashboard Tổng quan** | Thống kê 4 thẻ KPI: Tổng hội viên, Hợp đồng hiệu lực, Gói tập mở bán, Doanh thu ước tính; Hoạt động gần đây; Thông tin Admin Master. |
| `GET /project/user` | **Quản lý Hội viên** | Tìm kiếm thời gian thực, lọc trạng thái, thêm mới, cập nhật hồ sơ, khóa/mở khóa tài khoản, xóa hội viên. |
| `GET /project/packages` | **Quản lý Gói tập** | Phân loại gói Hội viên & Gói PT kèm 1:1, thêm mới gói, sửa giá niêm yết, đặc quyền, tạm dừng hoặc xóa gói. |
| `GET /project/contracts` | **Quản lý Hợp đồng** | Quản lý hợp đồng hội viên, theo dõi công nợ, thời hạn bắt đầu/kết thúc, gia hạn và cập nhật thanh toán. |
| `GET /project/classes` | **Lớp học & Đặt lịch** | Quản lý các lớp Yoga, Zumba, Boxing, kiểm soát sĩ số, theo dõi lịch hẹn tập cá nhân & PT. |
| `GET /project/vouchers` | **Mã giảm giá** | Quản lý voucher khuyến mãi, mức giảm tiền mặt hoặc %, đơn tối thiểu, số lượng còn lại, hạn sử dụng. |
| `GET /project/branches` | **Chi nhánh & Thông báo**| Danh sách 16 cơ sở phòng tập tại TP.HCM, phát thông báo mới tới toàn bộ hội viên trên ứng dụng. |

---

## 4. DANH SÁCH RESTFUL JSON API (BUỔI 4 - 6)

| Phương thức | Điểm cuối (Endpoint) | Chức năng |
|-------------|----------------------|-----------|
| `GET` | `/api/dashboard` | Lấy dữ liệu thống kê KPI và hoạt động gần đây |
| `GET` | `/api/users` | Lấy danh sách hội viên (hỗ trợ `?q=` và `?status=`) |
| `GET` | `/api/users/:id` | Lấy chi tiết thông tin hội viên |
| `POST` | `/api/users` | Thêm mới hội viên (bắt lỗi trùng SĐT/Email, thiếu trường bắt buộc) |
| `PUT` | `/api/users/:id` | Cập nhật thông tin hội viên |
| `POST` | `/api/users/:id/toggle-lock` | Khóa / Mở khóa tài khoản hội viên |
| `DELETE`| `/api/users/:id` | Xóa hội viên khỏi hệ thống |
| `POST` | `/api/user/login` | API Đăng nhập cho ứng dụng di động |
| `POST` | `/api/user/register` | API Đăng ký tài khoản hội viên mới |
| `GET` | `/api/packages` | Danh mục gói tập hội viên và PT |
| `POST` | `/api/packages` | Thêm mới gói tập (kiểm tra giá > 0) |
| `PUT` | `/api/packages/:id` | Cập nhật giá và trạng thái gói tập |
| `DELETE`| `/api/packages/:id` | Xóa gói tập |
| `GET` | `/api/contracts` | Danh sách hợp đồng và công nợ |
| `POST` | `/api/contracts` | Tạo mới hợp đồng |
| `PUT` | `/api/contracts/:id` | Cập nhật / Gia hạn hợp đồng |
| `DELETE`| `/api/contracts/:id` | Xóa hợp đồng |
| `GET` | `/api/vouchers` | Danh sách mã giảm giá |
| `POST` | `/api/vouchers` | Tạo mới mã voucher |
| `PUT` | `/api/vouchers/:id` | Cập nhật mã voucher |
| `DELETE`| `/api/vouchers/:id` | Xóa voucher |
| `GET` | `/api/classes` | Danh sách lớp học cộng đồng |
| `POST` | `/api/classes` | Mở lớp học cộng đồng mới |
| `PUT` | `/api/classes/:id` | Cập nhật thông tin lớp học |
| `DELETE`| `/api/classes/:id` | Xóa lớp học |
| `GET` | `/api/branches` | Danh sách 16 chi nhánh phòng tập tại TP.HCM |
| `GET` | `/api/notifications` | Danh sách thông báo hệ thống |
| `POST` | `/api/notifications` | Phát thông báo mới |

---

## 5. HỒ SƠ CƠ SỞ DỮ LIỆU MYSQL (TÀI LIỆU BÁO CÁO NỘP ĐỒ ÁN)

File kịch bản SQL chuẩn hóa nằm tại:
- `backend/database/schema.sql`

Bao gồm đầy đủ các bảng CSDL:
1. `users` (Định danh, phân quyền Admin/Member, chỉ số thể hình, điểm tích lũy)
2. `packages` (Gói hội viên & Gói PT)
3. `contracts` (Hợp đồng, công nợ, liên kết khóa ngoại với `users`)
4. `vouchers` (Mã khuyến mãi)
5. `community_classes` (Lớp Yoga, Zumba, Boxing...)
6. `bookings` (Lịch hẹn đặt phòng)
7. `branches` (16 chi nhánh)
8. `notifications` (Thông báo hệ thống & CLB)
9. `checkins` (Nhật ký điểm danh vào phòng tập)

Để nhập dữ liệu vào phpMyAdmin (XAMPP):
1. Mở phpMyAdmin tại `http://localhost/phpmyadmin`
2. Nhấn vào thẻ **Import** (Nhập)
3. Chọn file `backend/database/schema.sql` và nhấn **Go** (Thực hiện).
