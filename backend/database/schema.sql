-- ==================================================================================
-- HỆ THỐNG CƠ SỞ DỮ LIỆU PHÒNG TẬP CAO CẤP "GAYS STATION" (MYSQL / MARIADB)
-- MÔN HỌC: LẬP TRÌNH DI ĐỘNG 2 (LTDD2) - GIAI ĐOẠN: BUỔI 1 - 3 (KIỂM TRA 1) & BUỔI 4 - 6
-- TÀI LIỆU MINH CHỨNG THIẾT KẾ CSDL PHỤC VỤ BÁO CÁO ĐỒ ÁN (CHƯƠNG 2 & CHƯƠNG 3)
-- HỘI VIÊN & ADMIN TRUNG TÂM: NGUYỄN NGỌC LIÊN (SĐT: 0355670212 - CHI NHÁNH 342 TÔ KÝ)
-- ==================================================================================

-- 1. Đây là code để khởi tạo Database và thiết lập cấu hình mã hóa ký tự UTF-8
-- 2. Cách code hoạt động: Tạo CSDL 'gays_station_db' nếu chưa tồn tại, dùng utf8mb4 để hỗ trợ đầy đủ tiếng Việt có dấu và ký tự biểu cảm
CREATE DATABASE IF NOT EXISTS `gays_station_db` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `gays_station_db`;

-- Tắt kiểm tra khóa ngoại tạm thời để tránh lỗi xung đột thứ tự khi xóa hoặc khởi tạo lại bảng
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `checkins`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `community_class_members`;
DROP TABLE IF EXISTS `community_classes`;
DROP TABLE IF EXISTS `contracts`;
DROP TABLE IF EXISTS `packages`;
DROP TABLE IF EXISTS `vouchers`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `branches`;

SET FOREIGN_KEY_CHECKS = 1;

-- ==================================================================================
-- BẢNG 1: BRANCHES (DANH SÁCH CHI NHÁNH HỆ THỐNG PHÒNG TẬP)
-- ==================================================================================
-- 1. Đây là code để tạo bảng danh sách chi nhánh của phòng tập Gays Station
-- 2. Cách code hoạt động: Quản lý 16 chi nhánh trải rộng trên các quận huyện TP.HCM, lưu địa chỉ, SĐT hotline và người quản lý
CREATE TABLE `branches` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(255) NOT NULL,
  `address` VARCHAR(500) NOT NULL,
  `phone` VARCHAR(20) NOT NULL DEFAULT '0889555569',
  `manager` VARCHAR(100) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_branches_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 2: USERS (NGƯỜI DÙNG / HỘI VIÊN / QUẢN TRỊ VIÊN)
-- ==================================================================================
-- 1. Đây là code để tạo bảng người dùng và quản lý phân quyền (Admin / Member)
-- 2. Cách code hoạt động: Lưu thông tin định danh, tài khoản đăng nhập (SĐT/mật khẩu), chỉ số thể hình (chiều cao, cân nặng, CCCD), điểm thưởng tích lũy
CREATE TABLE `users` (
  `id` VARCHAR(50) NOT NULL,
  `member_id` VARCHAR(50) NOT NULL UNIQUE,
  `old_member_id` VARCHAR(50) DEFAULT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `role` ENUM('admin', 'staff', 'member') NOT NULL DEFAULT 'member',
  `phone_number` VARCHAR(15) NOT NULL UNIQUE,
  `secondary_phone` VARCHAR(15) DEFAULT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `gender` ENUM('male', 'female', 'other') NOT NULL DEFAULT 'female',
  `birth_date` VARCHAR(20) DEFAULT NULL,
  `id_card` VARCHAR(20) DEFAULT NULL,
  `height` INT DEFAULT 165,
  `weight` INT DEFAULT 52,
  `address` VARCHAR(255) DEFAULT NULL,
  `branch` VARCHAR(255) NOT NULL,
  `points` INT NOT NULL DEFAULT 0,
  `password` VARCHAR(255) NOT NULL DEFAULT '123456',
  `status` ENUM('active', 'blocked') NOT NULL DEFAULT 'active',
  `joined_date` VARCHAR(20) DEFAULT '05/10/2026',
  `dependents` VARCHAR(255) DEFAULT 'Chưa có người phụ thuộc',
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  `avatar_url` VARCHAR(500) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_users_phone` (`phone_number`),
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_member_id` (`member_id`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 3: PACKAGES (DANH MỤC GÓI TẬP HỘI VIÊN & GÓI HUẤN LUYỆN VIÊN CÁ NHÂN PT)
-- ==================================================================================
-- 1. Đây là code để tạo bảng danh mục gói tập phòng gym
-- 2. Cách code hoạt động: Phân loại gói Hội viên (membership) tính theo ngày/tháng và gói PT (service) tính theo số buổi kèm 1-1
CREATE TABLE `packages` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL,
  `type` ENUM('membership', 'service') NOT NULL DEFAULT 'membership',
  `price` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `duration_days` INT DEFAULT 30,
  `duration_text` VARCHAR(100) NOT NULL,
  `session_count` INT DEFAULT NULL,
  `time_slot` VARCHAR(100) DEFAULT '00:00 - 23:59',
  `perks` TEXT DEFAULT NULL,
  `training_branch_desc` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_packages_type` (`type`),
  INDEX `idx_packages_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 4: CONTRACTS (HỢP ĐỒNG HỘI VIÊN & QUẢN LÝ CÔNG NỢ)
-- ==================================================================================
-- 1. Đây là code để tạo bảng hợp đồng hội viên
-- 2. Cách code hoạt động: Quản lý thời hạn kích hoạt, công nợ phải thu, số ngày/số buổi còn lại, liên kết khóa ngoại với bảng users
CREATE TABLE `contracts` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `member_id` VARCHAR(50) NOT NULL,
  `member_name` VARCHAR(150) NOT NULL,
  `type` ENUM('membership', 'service') NOT NULL DEFAULT 'membership',
  `package_name` VARCHAR(150) NOT NULL,
  `price` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `paid_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `remaining_debt` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `start_date` VARCHAR(20) NOT NULL,
  `end_date` VARCHAR(20) NOT NULL,
  `total_days` INT DEFAULT 30,
  `worked_days` INT DEFAULT 0,
  `remaining_days` INT DEFAULT 0,
  `total_sessions` INT DEFAULT NULL,
  `worked_sessions` INT DEFAULT 0,
  `remaining_sessions` INT DEFAULT 0,
  `branch` VARCHAR(255) NOT NULL,
  `status` ENUM('active', 'expired', 'pending_payment', 'cancelled') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_contracts_member_id` (`member_id`),
  INDEX `idx_contracts_code` (`code`),
  INDEX `idx_contracts_status` (`status`),
  CONSTRAINT `fk_contracts_users` FOREIGN KEY (`member_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 5: VOUCHERS (MÃ KHUYẾN MÃI & PHIẾU GIẢM GIÁ)
-- ==================================================================================
-- 1. Đây là code để tạo bảng mã giảm giá
-- 2. Cách code hoạt động: Quản lý mã voucher, loại giảm giá (tiền mặt/phần trăm), đơn tối thiểu, số lượng còn lại và hạn dùng
CREATE TABLE `vouchers` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `title` VARCHAR(255) NOT NULL,
  `discount_type` ENUM('amount', 'percent') NOT NULL DEFAULT 'amount',
  `discount_value` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `min_order_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `expiry_date` VARCHAR(20) NOT NULL,
  `remaining_quantity` INT NOT NULL DEFAULT 100,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_vouchers_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 6: COMMUNITY_CLASSES (LỚP HỌC CỘNG ĐỒNG)
-- ==================================================================================
-- 1. Đây là code để tạo bảng lớp học cộng đồng (Yoga, Zumba, Boxing, Spinning)
-- 2. Cách code hoạt động: Lưu thông tin lớp, HLV phụ trách, phòng tập, lịch học trong tuần và giới hạn sĩ số hội viên
CREATE TABLE `community_classes` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL,
  `instructor` VARCHAR(100) NOT NULL,
  `room` VARCHAR(100) NOT NULL DEFAULT 'Studio 01',
  `schedule` VARCHAR(150) NOT NULL,
  `time_slot` VARCHAR(50) NOT NULL,
  `branch` VARCHAR(255) NOT NULL,
  `current_slots` INT NOT NULL DEFAULT 0,
  `max_slots` INT NOT NULL DEFAULT 25,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_classes_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 7: BOOKINGS (ĐẶT LỊCH TẬP VÀ ĐẶT CHỖ)
-- ==================================================================================
-- 1. Đây là code để tạo bảng danh sách lịch hẹn đặt trước của hội viên
-- 2. Cách code hoạt động: Phân loại đặt lịch tập cá nhân hoặc tập với PT, theo dõi trạng thái duyệt
CREATE TABLE `bookings` (
  `id` VARCHAR(50) NOT NULL,
  `member_id` VARCHAR(50) NOT NULL,
  `member_name` VARCHAR(150) NOT NULL,
  `type` ENUM('personal', 'service') NOT NULL DEFAULT 'personal',
  `title` VARCHAR(255) NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `start_time` VARCHAR(20) NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `branch` VARCHAR(255) NOT NULL,
  `status` ENUM('pending', 'approved', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_bookings_member_id` (`member_id`),
  CONSTRAINT `fk_bookings_users` FOREIGN KEY (`member_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 8: NOTIFICATIONS (THÔNG BÁO HỆ THỐNG & CÂU LẠC BỘ)
-- ==================================================================================
-- 1. Đây là code để tạo bảng thông báo hệ thống và ưu đãi câu lạc bộ
-- 2. Cách code hoạt động: Phân loại thông báo hệ thống (system) gửi riêng hội viên hoặc câu lạc bộ (club) gửi toàn hệ thống
CREATE TABLE `notifications` (
  `id` VARCHAR(50) NOT NULL,
  `category` ENUM('system', 'club') NOT NULL DEFAULT 'system',
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `target` VARCHAR(150) NOT NULL DEFAULT 'Toàn hệ thống',
  `time` VARCHAR(50) NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- BẢNG 9: CHECKINS (LỊCH SỬ ĐIỂM DANH VÀO PHÒNG TẬP)
-- ==================================================================================
-- 1. Đây là code để tạo bảng lưu nhật ký điểm danh vào phòng tập
-- 2. Cách code hoạt động: Ghi nhận thời gian, ngày, chi nhánh và loại checkin (member/service)
CREATE TABLE `checkins` (
  `id` VARCHAR(50) NOT NULL,
  `member_id` VARCHAR(50) NOT NULL,
  `member_name` VARCHAR(150) NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `time` VARCHAR(20) NOT NULL,
  `branch` VARCHAR(255) NOT NULL,
  `type` ENUM('member', 'service') NOT NULL DEFAULT 'member',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_checkins_member_id` (`member_id`),
  CONSTRAINT `fk_checkins_users` FOREIGN KEY (`member_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================================================
-- CHÈN DỮ LIỆU MẪU (SEED DATA)
-- TẬP TRUNG HỘI VIÊN & ADMIN: NGUYỄN NGỌC LIÊN (SĐT: 0355670212)
-- ==================================================================================

-- 1. Chèn dữ liệu Chi nhánh (Branches)
INSERT INTO `branches` (`id`, `code`, `name`, `address`, `phone`, `manager`, `is_active`) VALUES
('br-1', 'BR-Q12-TK', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', '342 Tô Ký, Tân Chánh Hiệp, Quận 12, TP.HCM', '0889555569', 'Nguyễn Ngọc Liên', 1),
('br-2', 'BR-Q12-DHT', 'Gays Station 121B Đông Hưng Thuận Quận 12', '121B Đông Hưng Thuận 02, Đông Hưng Thuận, Quận 12, TP.HCM', '0889555569', 'Lê Văn Tân', 1),
('br-3', 'BR-TB-TTN', 'Gays Station 01 Thái Thị Nhạn Tân Bình', '01 Thái Thị Nhạn, Phường 10, Tân Bình, TP.HCM', '0889555569', 'Hoàng Minh Trí', 1),
('br-4', 'BR-BT-UVK', 'Gays Station 165 Ung Văn Khiêm Bình Thạnh', '165 Ung Văn Khiêm, Phường 25, Bình Thạnh, TP.HCM', '0889555569', 'Trần Thị Thu', 1),
('br-5', 'BR-TD-HB', 'Gays Station 135-137 Hiệp Bình Thủ Đức', '135-137 Hiệp Bình, Hiệp Bình Chánh, Thủ Đức, TP.HCM', '0889555569', 'Vũ Đình Khải', 1),
('br-6', 'BR-Q6-ADV', 'Gays Station 395 An Dương Vương Quận 6', '395 An Dương Vương, Phường 10, Quận 6, TP.HCM', '0889555569', 'Ngô Quốc Thịnh', 1),
('br-7', 'BR-BT-PHO', 'Gays Station 9 Phan Huy Ôn Bình Thạnh', '9 Phan Huy Ôn, Phường 19, Bình Thạnh, TP.HCM', '0889555569', 'Phan Hữu Tình', 1),
('br-8', 'BR-GV-DQH', 'Gays Station 262 Đường Quảng Hàm Gò Vấp', '262 Dương Quảng Hàm, Phường 5, Gò Vấp, TP.HCM', '0889555569', 'Đinh Công Minh', 1),
('br-9', 'BR-TP-KTH', 'Gays Station 58 Kênh Tân Hóa Tân Phú', '58 Kênh Tân Hóa, P.Phú Trung, Q.Tân Phú, TP.HCM', '0889555569', 'Bùi Văn Sang', 1),
('br-10', 'BR-TD-DC', 'Gays Station 56 Dân Chủ Thủ Đức', '56 Dân Chủ, Bình Thọ, Thủ Đức, TP.HCM', '0889555569', 'Đoàn Tấn Lộc', 1),
('br-11', 'BR-GV-LL', 'Gays Station 66 Lê Lợi Gò Vấp', '66 Lê Lợi, Phường 4, Gò Vấp, TP.HCM', '0889555569', 'Dương Thùy Linh', 1),
('br-12', 'BR-BT-HHT', 'Gays Station 64 Hoàng Hoa Thám Bình Thạnh', '64 Hoàng Hoa Thám, Phường 7, Bình Thạnh, TP.HCM', '0889555569', 'Nguyễn Bá Toàn', 1),
('br-13', 'BR-GV-QT', 'Gays Station 770 Quang Trung Gò Vấp', '770 Quang Trung, Phường 8, Gò Vấp, TP.HCM', '0889555569', 'Mai Phương Loan', 1),
('br-14', 'BR-GV-NVL', 'Gays Station 70 Nguyễn Văn Lượng Gò Vấp', '70 Nguyễn Văn Lượng, Phường 17, Gò Vấp, TP.HCM', '0889555569', 'Huỳnh Tấn Phát', 1),
('br-15', 'BR-TP-NQA', 'Gays Station 86 Nguyễn Quý Anh Tân Phú', '86 Nguyễn Quý Anh, Tân Sơn Nhì, Tân Phú, TP.HCM', '0889555569', 'Trương Ngọc Lan', 1),
('br-16', 'BR-Q12-NTK', 'Gays Station 111 Nguyễn Thị Kiểu Quận 12', '111 Nguyễn Thị Kiểu, Thới An, Quận 12, TP.HCM', '0889555569', 'Vũ Đức Long', 1);

-- 2. Chèn dữ liệu Người dùng / Hội viên (Users)
INSERT INTO `users` (`id`, `member_id`, `old_member_id`, `full_name`, `role`, `phone_number`, `secondary_phone`, `email`, `gender`, `birth_date`, `id_card`, `height`, `weight`, `address`, `branch`, `points`, `password`, `status`, `joined_date`, `dependents`, `is_primary`) VALUES
('WTDCC00197642', 'WTDCC00197642', 'HV-005092', 'NGUYỄN NGỌC LIÊN', 'admin', '0355670212', '0889555569', 'nguyenngoclien@gmail.com', 'female', '15/08/2000', '079300012345', 165, 52, '342 Tô Ký, Quận 12, TP.HCM', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 320, '123456', 'active', '05/10/2026', 'Chưa có người phụ thuộc', 1),
('HV-001001', 'HV-001001', NULL, 'Trần Văn Nam', 'member', '0901234567', NULL, 'nam.tran@gmail.com', 'male', '12/03/1998', '079200011111', 175, 70, 'Bình Thạnh, TP.HCM', 'Gays Station 9 Phan Huy Ôn Bình Thạnh', 150, '123456', 'active', '01/10/2026', '1 con nhỏ', 0),
('HV-001002', 'HV-001002', NULL, 'Lê Thị Mai', 'member', '0912345678', NULL, 'mai.le@gmail.com', 'female', '25/11/2001', '079300022222', 160, 48, 'Gò Vấp, TP.HCM', 'Gays Station 262 Đường Quảng Hàm Gò Vấp', 240, '123456', 'active', '15/09/2026', 'Chưa có người phụ thuộc', 0),
('HV-001003', 'HV-001003', NULL, 'Phạm Hoàng Long', 'member', '0987654321', NULL, 'long.pham@gmail.com', 'male', '08/07/1995', '079199533333', 180, 82, 'Tân Phú, TP.HCM', 'Gays Station 58 Kênh Tân Hóa Tân Phú', 80, '123456', 'active', '01/08/2026', 'Chưa có người phụ thuộc', 0),
('HV-001004', 'HV-001004', NULL, 'Đặng Thu Thảo', 'member', '0934567890', NULL, 'thao.dang@gmail.com', 'female', '19/04/2002', '079300044444', 168, 50, 'Thủ Đức, TP.HCM', 'Gays Station 56 Dân Chủ Thủ Đức', 410, '123456', 'active', '02/11/2026', 'Chưa có người phụ thuộc', 0),
('HV-001005', 'HV-001005', NULL, 'Vũ Minh Tuấn', 'member', '0978901234', NULL, 'tuan.vu@gmail.com', 'male', '30/09/1997', '079199755555', 172, 68, 'Quận 7, TP.HCM', 'Gays Station 395 An Dương Vương Quận 6', 20, '123456', 'blocked', '10/07/2026', 'Chưa có người phụ thuộc', 0);

-- 3. Chèn dữ liệu Gói tập (Packages)
INSERT INTO `packages` (`id`, `code`, `name`, `type`, `price`, `duration_days`, `duration_text`, `session_count`, `time_slot`, `perks`, `training_branch_desc`, `is_active`) VALUES
('pkg-1', 'PKG-MB-01M', 'Gói 1 tháng', 'membership', 320000.00, 30, '1 tháng (30 ngày)', NULL, '00:00 - 23:59', 'Tập tại tất cả chi nhánh, tủ đồ cá nhân, phòng tắm nóng lạnh', 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.', 1),
('pkg-2', 'PKG-MB-04M', 'Gói 3 + 1 tháng', 'membership', 960000.00, 120, '4 tháng (120 ngày)', NULL, '00:00 - 23:59', 'Tặng thêm 1 tháng, miễn phí đo InBody định kỳ, tập toàn hệ thống', 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.', 1),
('pkg-3', 'PKG-MB-06M', 'Gói 6 tháng', 'membership', 1800000.00, 180, '6 tháng (180 ngày)', NULL, '00:00 - 23:59', 'Tặng 1 buổi định hướng với HLV, tủ đồ VIP, tặng bình nước GS', 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.', 1),
('pkg-4', 'PKG-MB-12M', 'Gói 12 tháng', 'membership', 3200000.00, 365, '12 tháng (365 ngày)', NULL, '00:00 - 23:59', 'Gói VIP không giới hạn, khăn tập miễn phí mỗi ngày, bảo lưu 60 ngày', 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.', 1),
('pkg-5', 'PKG-PT-03S', 'Gói PT 3 buổi', 'service', 900000.00, NULL, '3 buổi huấn luyện cá nhân 1:1', 3, 'Linh hoạt theo lịch hẹn', 'Kèm riêng HLV chuyên nghiệp, giáo án cá nhân hóa, đo chỉ số InBody', 'Áp dụng với HLV chuyên nghiệp tại chi nhánh đăng ký.', 1),
('pkg-6', 'PKG-PT-12S', 'Gói PT 12 buổi', 'service', 3200000.00, NULL, '12 buổi huấn luyện cá nhân 1:1', 12, 'Linh hoạt theo lịch hẹn', 'Kèm riêng HLV cấp cao, thực đơn dinh dưỡng riêng, cam kết số đo', 'Áp dụng với HLV chuyên nghiệp tại chi nhánh đăng ký.', 1),
('pkg-7', 'PKG-PT-24S', 'Gói PT 24 buổi', 'service', 6000000.00, NULL, '24 buổi huấn luyện cá nhân 1:1', 24, 'Linh hoạt theo lịch hẹn', 'Gói lột xác toàn diện, HLV trưởng trực tiếp huấn luyện, tặng bộ phụ kiện tập cao cấp', 'Áp dụng với HLV chuyên nghiệp tại chi nhánh đăng ký.', 1);

-- 4. Chèn dữ liệu Hợp đồng (Contracts)
INSERT INTO `contracts` (`id`, `code`, `member_id`, `member_name`, `type`, `package_name`, `price`, `paid_amount`, `remaining_debt`, `start_date`, `end_date`, `total_days`, `worked_days`, `remaining_days`, `total_sessions`, `worked_sessions`, `remaining_sessions`, `branch`, `status`) VALUES
('c1', 'WTKM-05102026-5092', 'WTDCC00197642', 'NGUYỄN NGỌC LIÊN', 'membership', 'Gói 1 tháng', 320000.00, 320000.00, 0.00, '05/10/2026', '05/11/2026', 31, 7, 13, NULL, 0, 0, 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'active'),
('c2', 'PTKM-10102026-1024', 'WTDCC00197642', 'NGUYỄN NGỌC LIÊN', 'service', 'Gói PT 3 buổi', 900000.00, 900000.00, 0.00, '10/10/2026', '05/11/2026', NULL, 0, 0, 3, 1, 2, 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'active'),
('c3', 'WTKM-01102026-8888', 'HV-001001', 'Trần Văn Nam', 'membership', 'Gói 3 + 1 tháng', 960000.00, 500000.00, 460000.00, '01/10/2026', '01/02/2027', 120, 12, 88, NULL, 0, 0, 'Gays Station 9 Phan Huy Ôn Bình Thạnh', 'active'),
('c4', 'PTKM-15092026-2222', 'HV-001002', 'Lê Thị Mai', 'service', 'Gói PT 12 buổi', 3200000.00, 3200000.00, 0.00, '15/09/2026', '15/12/2026', NULL, 0, 0, 12, 5, 7, 'Gays Station 262 Đường Quảng Hàm Gò Vấp', 'active'),
('c5', 'WTKM-01082026-3333', 'HV-001003', 'Phạm Hoàng Long', 'membership', 'Gói 1 tháng', 320000.00, 320000.00, 0.00, '01/08/2026', '01/09/2026', 31, 15, 0, NULL, 0, 0, 'Gays Station 58 Kênh Tân Hóa Tân Phú', 'expired'),
('c6', 'WTKM-02112026-9999', 'HV-001004', 'Đặng Thu Thảo', 'membership', 'Gói 6 tháng', 1800000.00, 0.00, 1800000.00, '02/11/2026', '02/05/2027', 180, 0, 180, NULL, 0, 0, 'Gays Station 56 Dân Chủ Thủ Đức', 'pending_payment');

-- 5. Chèn dữ liệu Mã giảm giá (Vouchers)
INSERT INTO `vouchers` (`id`, `code`, `title`, `discount_type`, `discount_value`, `min_order_amount`, `expiry_date`, `remaining_quantity`, `description`, `is_active`) VALUES
('vch-1', 'GS50K', 'Giảm 50.000đ Gói Tập Bất Kỳ', 'amount', 50000.00, 300000.00, '31/12/2026', 85, 'Áp dụng cho mọi hợp đồng hội viên và PT tại Gays Station.', 1),
('vch-2', 'GS100K', 'Giảm 100.000đ Gói Tập Từ 800K', 'amount', 100000.00, 800000.00, '15/11/2026', 42, 'Áp dụng khi thanh toán Gói 3 + 1 tháng hoặc Gói PT.', 1),
('vch-3', 'GAYSVIP20', 'Ưu Đãi VIP 20% Dành Riêng Hội Viên', 'percent', 20.00, 500000.00, '30/11/2026', 18, 'Giảm tối đa 300.000đ cho khách hàng thân thiết.', 1),
('vch-4', 'NEWYEAR15', 'Đón Năm Mới Giảm 15%', 'percent', 15.00, 400000.00, '01/01/2027', 50, 'Áp dụng khi gia hạn hợp đồng từ 3 tháng trở lên.', 1);

-- 6. Chèn dữ liệu Lớp học cộng đồng (Community Classes)
INSERT INTO `community_classes` (`id`, `code`, `name`, `instructor`, `room`, `schedule`, `time_slot`, `branch`, `current_slots`, `max_slots`, `is_active`) VALUES
('cls-1', 'CLS-YOGA-01', 'Yoga Vinyasa Năng Lượng Sáng', 'Master Hạnh Nguyễn', 'Studio Yoga 01', 'Thứ 2, 4, 6 (06:00 - 07:00)', '06:00 - 07:00', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 18, 25, 1),
('cls-2', 'CLS-ZUMB-02', 'Zumba Dance Đốt Mỡ Siêu Tốc', 'HLV Minh Hằng', 'Studio Dance', 'Thứ 3, 5, 7 (18:30 - 19:30)', '18:30 - 19:30', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 30, 30, 1),
('cls-3', 'CLS-BOX-03', 'Boxing Combat Cường Độ Cao', 'HLV Quốc Cường', 'Võ đài Boxing', 'Thứ 2, 4, 6 (19:00 - 20:00)', '19:00 - 20:00', 'Gays Station 9 Phan Huy Ôn Bình Thạnh', 14, 20, 1),
('cls-4', 'CLS-SPIN-04', 'RPM Spinning Đạp Xe Âm Nhạc', 'HLV Tuấn Trần', 'Phòng Xe Đạp RPM', 'Thứ 7, CN (17:00 - 18:00)', '17:00 - 18:00', 'Gays Station 56 Dân Chủ Thủ Đức', 12, 20, 1),
('cls-5', 'CLS-CORE-05', 'Core & Stretching Phục Hồi Thần Tốc', 'HLV Phạm Quốc Bảo', 'Khu Functional', 'Thứ 3, 5 (07:30 - 08:30)', '07:30 - 08:30', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 10, 20, 1);

-- 7. Chèn dữ liệu Đặt lịch (Bookings)
INSERT INTO `bookings` (`id`, `member_id`, `member_name`, `type`, `title`, `date`, `start_time`, `notes`, `branch`, `status`) VALUES
('bk-1', 'WTDCC00197642', 'NGUYỄN NGỌC LIÊN', 'personal', 'Tập ngực & tay sau cá nhân', '28/10/2026', '18:00', 'Tập cùng bạn, yêu cầu giá tạ tự do', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'approved'),
('bk-2', 'WTDCC00197642', 'NGUYỄN NGỌC LIÊN', 'service', 'Buổi 2 PT kèm 1:1 Siết cơ bụng', '30/10/2026', '19:00', 'HLV Tuấn Anh hướng dẫn máy kéo cáp', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'approved'),
('bk-3', 'HV-001001', 'Trần Văn Nam', 'personal', 'Cardio chạy bộ phục hồi', '02/11/2026', '07:30', 'Khởi động nhẹ nhàng', 'Gays Station 9 Phan Huy Ôn Bình Thạnh', 'pending');

-- 8. Chèn dữ liệu Thông báo (Notifications)
INSERT INTO `notifications` (`id`, `category`, `title`, `content`, `target`, `time`, `is_read`) VALUES
('notif-1', 'system', 'Kích hoạt hợp đồng hội viên thành công', 'Hợp đồng WTKM-05102026-5092 gói 1 tháng của bạn đã được kích hoạt thành công tại chi nhánh 342 Tô Ký.', 'NGUYỄN NGỌC LIÊN', '05/10/2026 18:02', 0),
('notif-2', 'system', 'Xác nhận thanh toán học phí PT 3 buổi', 'Đã nhận số tiền 900.000đ cho hợp đồng PTKM-10102026-1024 qua Chuyển khoản QR.', 'NGUYỄN NGỌC LIÊN', '10/10/2026 09:31', 0),
('notif-3', 'system', 'Cập nhật chỉ số cơ thể InBody', 'Chỉ số đo ngày 15/10 của bạn đã được cập nhật vào hồ sơ. Cân nặng: 52kg, Tỷ lệ mỡ: 21%.', 'NGUYỄN NGỌC LIÊN', '15/10/2026 09:15', 0),
('notif-4', 'system', 'Nhận ngay 100 điểm thưởng tích lũy', 'Chúc mừng bạn đã hoàn thành 5 buổi tập trong tháng và được thưởng 100 điểm hội viên.', 'Toàn hệ thống', '20/10/2026 21:00', 0),
('notif-5', 'club', 'Khai trương phòng xông hơi thảo dược mới', 'Chi nhánh 342 Tô Ký chính thức đưa vào vận hành khu xông hơi đá muối Himalaya miễn phí cho hội viên.', 'Chi nhánh Tô Ký', '12/10/2026 10:00', 0),
('notif-6', 'club', 'Sự kiện Gays Station Challenge tháng 10', 'Thử thách Plank 3 phút nhận ngay bình nước cao cấp GS và 500 điểm tích lũy.', 'Toàn bộ hội viên', '18/10/2026 08:30', 0);

-- 9. Chèn dữ liệu Điểm danh (Checkins)
INSERT INTO `checkins` (`id`, `member_id`, `member_name`, `date`, `time`, `branch`, `type`) VALUES
('chk-1', 'WTDCC00197642', 'NGUYỄN NGỌC LIÊN', '29/10/2026', '19:37', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'member'),
('chk-2', 'WTDCC00197642', 'NGUYỄN NGỌC LIÊN', '24/10/2026', '20:30', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'member'),
('chk-3', 'HV-001001', 'Trần Văn Nam', '28/10/2026', '18:30', 'Gays Station 9 Phan Huy Ôn Bình Thạnh', 'member');
