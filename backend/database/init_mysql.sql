-- Đây là code để khởi tạo cơ sở dữ liệu quan hệ MySQL chuẩn hóa cho hệ thống Gays Station (XAMPP)
-- Cách code hoạt động: Tạo database gays_station_db với bộ mã utf8mb4_unicode_ci, thiết lập 14 bảng InnoDB đầy đủ khóa chính, khóa ngoại, kiểu tiền tệ DECIMAL(12,2) và chỉ mục theo ngày, ca trực, chi nhánh

CREATE DATABASE IF NOT EXISTS `gays_station_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `gays_station_db`;

-- 1. Đây là code để tạo bảng branches (19 cơ sở phòng tập tại TP.HCM)
-- Cách code hoạt động: Lưu mã cơ sở chuẩn, mã viết tắt CS01..CS19, tên chi nhánh, địa chỉ, hotline và quản lý cơ sở
CREATE TABLE IF NOT EXISTS `branches` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `short_code` VARCHAR(20) DEFAULT NULL,
  `name` VARCHAR(255) NOT NULL,
  `address` VARCHAR(500) NOT NULL,
  `phone` VARCHAR(20) NOT NULL DEFAULT '0889555569',
  `manager` VARCHAR(150) DEFAULT NULL,
  `is_headquarters` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branches_code` (`code`),
  UNIQUE KEY `uk_branches_name` (`name`),
  KEY `idx_branches_short_code` (`short_code`),
  KEY `idx_branches_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Đây là code để tạo bảng staff_accounts (5 tài khoản phân quyền RBAC & theo ca trực)
-- Cách code hoạt động: Lưu tài khoản casang, cachieu, catoi, quanly, admin kèm mã đăng nhập nhanh 1..5 và mật khẩu hash scrypt
CREATE TABLE IF NOT EXISTS `staff_accounts` (
  `id` VARCHAR(50) NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `quick_login_code` VARCHAR(10) NOT NULL,
  `aliases_json` LONGTEXT NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `hash_algorithm` VARCHAR(30) NOT NULL DEFAULT 'scrypt',
  `full_name` VARCHAR(150) NOT NULL,
  `role` ENUM('STAFF_MORNING','STAFF_AFTERNOON','STAFF_EVENING','BRANCH_MANAGER','SUPER_ADMIN') NOT NULL,
  `role_label` VARCHAR(100) NOT NULL,
  `allowed_shifts` VARCHAR(100) NOT NULL,
  `branch_id` VARCHAR(50) DEFAULT NULL,
  `branch_scope_label` VARCHAR(255) NOT NULL,
  `avatar_text` VARCHAR(10) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_staff_username` (`username`),
  UNIQUE KEY `uk_staff_quick_code` (`quick_login_code`),
  KEY `idx_staff_role` (`role`),
  KEY `idx_staff_branch` (`branch_id`),
  CONSTRAINT `fk_staff_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Đây là code để tạo bảng membership_packages và view packages (danh mục 4 nhóm gói tập, PT, dịch vụ cộng thêm và combo)
-- Cách code hoạt động: Quản lý phân loại (MEMBERSHIP/PT/ADDON/COMBO), bậc hạng thẻ (tier_level 1-4), đơn vị tính (DAYS/SESSIONS/CREDITS/MIXED), giá DECIMAL(12,2) và cấu trúc quyền lợi perks_json chuẩn
CREATE TABLE IF NOT EXISTS `membership_packages` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `type` ENUM('membership','service') NOT NULL DEFAULT 'membership',
  `category` VARCHAR(20) NOT NULL DEFAULT 'MEMBERSHIP',
  `tier_level` TINYINT NOT NULL DEFAULT 0,
  `unit_type` VARCHAR(20) NOT NULL DEFAULT 'DAYS',
  `total_credits` INT NOT NULL DEFAULT 0,
  `price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `duration_days` INT DEFAULT NULL,
  `session_count` INT DEFAULT NULL,
  `duration_text` VARCHAR(100) NOT NULL,
  `time_slot` VARCHAR(100) DEFAULT '00:00 - 23:59',
  `perks` TEXT DEFAULT NULL,
  `perks_json` TEXT DEFAULT NULL,
  `training_branch_desc` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_packages_code` (`code`),
  UNIQUE KEY `uk_packages_name` (`name`),
  KEY `idx_packages_type_active` (`type`, `is_active`),
  KEY `idx_packages_category_tier` (`category`, `tier_level`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW `packages` AS SELECT * FROM `membership_packages`;

-- 4. Đây là code để tạo bảng members (hồ sơ hội viên tại 19 chi nhánh)
-- Cách code hoạt động: Lưu mã hội viên chuẩn hóa, SĐT duy nhất, chỉ số cơ thể, điểm thưởng, mật khẩu hash và liên kết khóa ngoại về chi nhánh
CREATE TABLE IF NOT EXISTS `members` (
  `id` VARCHAR(50) NOT NULL,
  `member_code` VARCHAR(50) NOT NULL,
  `source_member_id` VARCHAR(50) NOT NULL,
  `old_member_id` VARCHAR(50) DEFAULT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `role` ENUM('admin','staff','member') NOT NULL DEFAULT 'member',
  `phone_number` VARCHAR(20) NOT NULL,
  `secondary_phone` VARCHAR(20) DEFAULT NULL,
  `email` VARCHAR(150) DEFAULT '',
  `gender` ENUM('male','female','other') NOT NULL DEFAULT 'female',
  `birth_date` DATE DEFAULT NULL,
  `birth_date_display` VARCHAR(20) DEFAULT NULL,
  `id_card` VARCHAR(30) DEFAULT NULL,
  `height_cm` INT DEFAULT NULL,
  `weight_kg` DECIMAL(5,2) DEFAULT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `branch_id` VARCHAR(50) NOT NULL,
  `branch_name` VARCHAR(255) NOT NULL,
  `points` INT NOT NULL DEFAULT 0,
  `password_hash` VARCHAR(255) DEFAULT NULL,
  `has_app_account` TINYINT(1) NOT NULL DEFAULT 0,
  `app_activated_at` DATETIME DEFAULT NULL,
  `status` ENUM('active','blocked') NOT NULL DEFAULT 'active',
  `joined_date` DATE DEFAULT NULL,
  `joined_date_display` VARCHAR(20) DEFAULT NULL,
  `dependents` VARCHAR(255) DEFAULT NULL,
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_members_code` (`member_code`),
  UNIQUE KEY `uk_members_phone` (`phone_number`),
  KEY `idx_members_email` (`email`),
  KEY `idx_members_branch_status` (`branch_id`, `status`),
  KEY `idx_members_joined_date` (`joined_date`),
  CONSTRAINT `fk_members_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Đây là code để tạo bảng contracts (hợp đồng tập luyện, truy vết nâng hạng thẻ và theo dõi công nợ)
-- Cách code hoạt động: Lưu giá trị hợp đồng, đã thanh toán, công nợ, thông tin nâng hạng (parent_contract_id, upgrade_credit_amount, net_payable_amount), hỗ trợ trạng thái ACTIVE/UPGRADED/EXPIRED/CANCELLED/PENDING_PAYMENT
CREATE TABLE IF NOT EXISTS `contracts` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(80) NOT NULL,
  `member_id` VARCHAR(50) NOT NULL,
  `member_name` VARCHAR(150) NOT NULL,
  `package_id` VARCHAR(50) DEFAULT NULL,
  `package_name` VARCHAR(150) NOT NULL,
  `type` ENUM('membership','service') NOT NULL DEFAULT 'membership',
  `parent_contract_id` VARCHAR(50) DEFAULT NULL,
  `upgrade_credit_amount` BIGINT NOT NULL DEFAULT 0,
  `net_payable_amount` BIGINT NOT NULL DEFAULT 0,
  `upgraded_at` DATETIME DEFAULT NULL,
  `upgraded_end_date_display` VARCHAR(20) DEFAULT NULL,
  `branch_id` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(20) DEFAULT 'CS01',
  `branch_name` VARCHAR(255) NOT NULL,
  `shift` ENUM('morning','afternoon','evening','night') NOT NULL DEFAULT 'morning',
  `total_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `paid_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `remaining_debt` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `start_date_display` VARCHAR(20) NOT NULL,
  `end_date_display` VARCHAR(20) NOT NULL,
  `total_days` INT DEFAULT NULL,
  `worked_days` INT NOT NULL DEFAULT 0,
  `remaining_days` INT NOT NULL DEFAULT 0,
  `total_sessions` INT DEFAULT NULL,
  `worked_sessions` INT NOT NULL DEFAULT 0,
  `remaining_sessions` INT NOT NULL DEFAULT 0,
  `status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_contracts_code` (`code`),
  KEY `idx_contracts_member` (`member_id`),
  KEY `idx_contracts_parent` (`parent_contract_id`),
  KEY `idx_contracts_branch_shift` (`branch_id`, `shift`),
  KEY `idx_contracts_dates` (`start_date`, `end_date`),
  KEY `idx_contracts_status_debt` (`status`, `remaining_debt`),
  CONSTRAINT `fk_contracts_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_contracts_package` FOREIGN KEY (`package_id`) REFERENCES `membership_packages` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_contracts_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Đây là code để tạo bảng classes (danh mục lớp học cộng đồng theo chi nhánh và ca trực)
-- Cách code hoạt động: Lưu huấn luyện viên, phòng studio, khung giờ, sĩ số hiện tại/tối đa và khóa ngoại về branches
CREATE TABLE IF NOT EXISTS `classes` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `instructor` VARCHAR(120) NOT NULL,
  `room` VARCHAR(100) NOT NULL,
  `schedule_summary` VARCHAR(150) NOT NULL,
  `time_slot` VARCHAR(50) NOT NULL,
  `shift` ENUM('morning','afternoon','evening','night') NOT NULL DEFAULT 'morning',
  `branch_id` VARCHAR(50) NOT NULL,
  `branch_name` VARCHAR(255) NOT NULL,
  `current_slots` INT NOT NULL DEFAULT 0,
  `max_slots` INT NOT NULL DEFAULT 25,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_classes_code` (`code`),
  KEY `idx_classes_branch_shift` (`branch_id`, `shift`),
  CONSTRAINT `fk_classes_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Đây là code để tạo bảng class_schedules (lịch học chi tiết theo từng thứ trong tuần và ca trực)
-- Cách code hoạt động: Chuẩn hóa lịch học từ chuỗi tổng hợp thành từng buổi theo thứ, giờ bắt đầu/kết thúc và ca sáng/chiều/tối
CREATE TABLE IF NOT EXISTS `class_schedules` (
  `id` VARCHAR(60) NOT NULL,
  `class_id` VARCHAR(50) NOT NULL,
  `branch_id` VARCHAR(50) NOT NULL,
  `day_of_week` ENUM('mon','tue','wed','thu','fri','sat','sun') NOT NULL,
  `day_label` VARCHAR(30) NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `shift` ENUM('morning','afternoon','evening','night') NOT NULL,
  `room` VARCHAR(100) NOT NULL,
  `instructor` VARCHAR(120) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_class_day_time` (`class_id`, `day_of_week`, `start_time`),
  KEY `idx_schedules_shift_day` (`shift`, `day_of_week`),
  KEY `idx_schedules_branch_shift` (`branch_id`, `shift`),
  CONSTRAINT `fk_schedules_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_schedules_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Đây là code để tạo bảng class_enrollments (danh sách hội viên đăng ký tham gia lớp học)
-- Cách code hoạt động: Bảng trung gian nhiều-nhiều liên kết classes và members
CREATE TABLE IF NOT EXISTS `class_enrollments` (
  `class_id` VARCHAR(50) NOT NULL,
  `member_id` VARCHAR(50) NOT NULL,
  `enrolled_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`class_id`, `member_id`),
  CONSTRAINT `fk_enroll_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_enroll_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Đây là code để tạo bảng handover_records (lịch sử biên bản giao ca và đối soát sổ quỹ)
-- Cách code hoạt động: Lưu mã biên bản BB-..., quỹ đầu ca, thu tiền mặt/chuyển khoản, quỹ cuối dự kiến, tiền thực kiểm, chênh lệch, nhân sự giao nhận và snapshot giao dịch
CREATE TABLE IF NOT EXISTS `handover_records` (
  `id` VARCHAR(50) NOT NULL,
  `handover_code` VARCHAR(60) NOT NULL,
  `handover_date` DATE NOT NULL,
  `date_display` VARCHAR(20) NOT NULL,
  `timestamp_display` VARCHAR(40) NOT NULL,
  `branch_id` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(20) NOT NULL DEFAULT 'CS01',
  `branch_name` VARCHAR(255) NOT NULL,
  `shift` ENUM('morning','afternoon','evening','night') NOT NULL,
  `shift_name` VARCHAR(100) NOT NULL,
  `opening_cash` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `total_cash_in_shift` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `total_bank_in_shift` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `expected_ending_cash` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `actual_ending_cash` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `difference` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `notes` TEXT DEFAULT NULL,
  `handover_staff_id` VARCHAR(50) DEFAULT NULL,
  `handover_staff_name` VARCHAR(150) NOT NULL,
  `receiving_staff_id` VARCHAR(50) DEFAULT NULL,
  `receiving_staff_name` VARCHAR(150) NOT NULL,
  `status` VARCHAR(60) NOT NULL DEFAULT 'Đã chốt & Bàn giao',
  `transactions_snapshot` LONGTEXT DEFAULT NULL,
  `recorded_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_handover_code` (`handover_code`),
  KEY `idx_handover_date_shift` (`handover_date`, `shift`),
  KEY `idx_handover_branch_date` (`branch_id`, `handover_date`),
  CONSTRAINT `fk_handover_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_handover_giver` FOREIGN KEY (`handover_staff_id`) REFERENCES `staff_accounts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_handover_receiver` FOREIGN KEY (`receiving_staff_id`) REFERENCES `staff_accounts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Đây là code để tạo bảng cash_transactions (nhật ký thu tiền mặt và chuyển khoản theo ca)
-- Cách code hoạt động: Ghi nhận mã giao dịch GD-..., ngày giờ, ca trực, hình thức thanh toán, số tiền DECIMAL(12,2) và liên kết chi nhánh, gói tập, nhân sự thu ngân
CREATE TABLE IF NOT EXISTS `cash_transactions` (
  `id` VARCHAR(50) NOT NULL,
  `transaction_code` VARCHAR(50) NOT NULL,
  `transaction_date` DATE NOT NULL,
  `transaction_time` TIME NOT NULL,
  `occurred_at` DATETIME NOT NULL,
  `date_display` VARCHAR(20) NOT NULL,
  `branch_id` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(20) NOT NULL DEFAULT 'CS01',
  `branch_name` VARCHAR(255) NOT NULL,
  `shift` ENUM('morning','afternoon','evening','night') NOT NULL,
  `shift_name` VARCHAR(100) NOT NULL,
  `member_id` VARCHAR(50) DEFAULT NULL,
  `member_code` VARCHAR(50) DEFAULT NULL,
  `member_name` VARCHAR(150) NOT NULL,
  `contract_id` VARCHAR(50) DEFAULT NULL,
  `package_id` VARCHAR(50) DEFAULT NULL,
  `package_name` VARCHAR(150) DEFAULT NULL,
  `description` VARCHAR(500) NOT NULL,
  `payment_method` ENUM('Tiền mặt','Chuyển khoản') NOT NULL DEFAULT 'Tiền mặt',
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `cashier_account_id` VARCHAR(50) DEFAULT NULL,
  `cashier_name` VARCHAR(150) NOT NULL,
  `handover_id` VARCHAR(50) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tx_code` (`transaction_code`),
  KEY `idx_tx_date_shift` (`transaction_date`, `shift`),
  KEY `idx_tx_branch_shift_date` (`branch_id`, `shift`, `transaction_date`),
  KEY `idx_tx_payment_method` (`payment_method`),
  CONSTRAINT `fk_tx_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_tx_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tx_contract` FOREIGN KEY (`contract_id`) REFERENCES `contracts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tx_package` FOREIGN KEY (`package_id`) REFERENCES `membership_packages` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tx_cashier` FOREIGN KEY (`cashier_account_id`) REFERENCES `staff_accounts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tx_handover` FOREIGN KEY (`handover_id`) REFERENCES `handover_records` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Đây là code để tạo bảng notifications (thông báo nội bộ và thông báo hội viên)
-- Cách code hoạt động: Phân loại thông báo system/club, đối tượng nhận, trạng thái đã đọc và liên kết tùy chọn tới hội viên mục tiêu
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(50) NOT NULL,
  `category` ENUM('system','club') NOT NULL DEFAULT 'system',
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `target` VARCHAR(150) NOT NULL DEFAULT 'Toàn hệ thống',
  `target_member_id` VARCHAR(50) DEFAULT NULL,
  `time_display` VARCHAR(50) NOT NULL,
  `notified_at` DATETIME DEFAULT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_category_read` (`category`, `is_read`),
  KEY `idx_notif_member` (`target_member_id`),
  CONSTRAINT `fk_notif_member` FOREIGN KEY (`target_member_id`) REFERENCES `members` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Đây là code để tạo bảng vouchers (mã giảm giá và chương trình ưu đãi)
-- Cách code hoạt động: Lưu mã voucher, hình thức giảm (tiền mặt hoặc phần trăm), giá trị tối thiểu, hạn dùng và số lượng còn lại
CREATE TABLE IF NOT EXISTS `vouchers` (
  `id` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `discount_type` ENUM('amount','percent') NOT NULL DEFAULT 'amount',
  `discount_value` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `min_order_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `expiry_date` DATE NOT NULL,
  `expiry_date_display` VARCHAR(20) NOT NULL,
  `remaining_quantity` INT NOT NULL DEFAULT 0,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_vouchers_code` (`code`),
  KEY `idx_vouchers_expiry_active` (`expiry_date`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Đây là code để tạo bảng bookings (lịch hẹn tập cá nhân và PT của hội viên)
-- Cách code hoạt động: Lưu lịch đặt trước, ngày giờ bắt đầu, trạng thái duyệt và khóa ngoại về members, branches
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` VARCHAR(50) NOT NULL,
  `member_id` VARCHAR(50) NOT NULL,
  `member_name` VARCHAR(150) NOT NULL,
  `branch_id` VARCHAR(50) NOT NULL,
  `branch_name` VARCHAR(255) NOT NULL,
  `type` ENUM('personal','service') NOT NULL DEFAULT 'personal',
  `title` VARCHAR(255) NOT NULL,
  `booking_date` DATE NOT NULL,
  `date_display` VARCHAR(20) NOT NULL,
  `start_time` TIME NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `status` ENUM('pending','approved','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bookings_date_branch_status` (`booking_date`, `branch_id`, `status`),
  CONSTRAINT `fk_bookings_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bookings_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Đây là code để tạo bảng checkins (nhật ký điểm danh ra vào phòng tập)
-- Cách code hoạt động: Ghi nhận thời gian điểm danh tại quầy theo ngày, chi nhánh và liên kết tới members, branches
CREATE TABLE IF NOT EXISTS `checkins` (
  `id` VARCHAR(50) NOT NULL,
  `member_id` VARCHAR(50) NOT NULL,
  `member_name` VARCHAR(150) NOT NULL,
  `branch_id` VARCHAR(50) NOT NULL,
  `branch_name` VARCHAR(255) NOT NULL,
  `checkin_date` DATE NOT NULL,
  `date_display` VARCHAR(20) NOT NULL,
  `checkin_time` TIME NOT NULL,
  `type` ENUM('member','service') NOT NULL DEFAULT 'member',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_checkins_date_branch` (`checkin_date`, `branch_id`),
  CONSTRAINT `fk_checkins_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_checkins_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Đây là code để tạo bảng member_addons (dịch vụ & tiện ích cộng thêm của hội viên)
-- Cách code hoạt động: Lưu dịch vụ mua kèm hoặc mua lẻ theo ngày (DAYS) hoặc lượt (CREDITS), theo dõi used_credits / total_credits và tự chuyển trạng thái USED_UP / EXPIRED
CREATE TABLE IF NOT EXISTS `member_addons` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `member_id` VARCHAR(50) NOT NULL,
  `contract_id` VARCHAR(50) DEFAULT NULL,
  `package_id` VARCHAR(50) DEFAULT NULL,
  `addon_name` VARCHAR(200) NOT NULL,
  `branch_code` VARCHAR(20) NOT NULL DEFAULT 'CS01',
  `unit_type` VARCHAR(20) NOT NULL DEFAULT 'CREDITS',
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `total_credits` INT NOT NULL DEFAULT 0,
  `used_credits` INT NOT NULL DEFAULT 0,
  `price_paid` BIGINT NOT NULL DEFAULT 0,
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member_addons_member` (`member_id`, `status`),
  KEY `idx_member_addons_contract` (`contract_id`),
  CONSTRAINT `fk_member_addons_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_member_addons_contract` FOREIGN KEY (`contract_id`) REFERENCES `contracts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_member_addons_package` FOREIGN KEY (`package_id`) REFERENCES `membership_packages` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Đây là code để tạo bảng addon_usage_logs (nhật ký quét trừ lượt sử dụng dịch vụ cộng thêm tại quầy)
-- Cách code hoạt động: Ghi nhận mỗi lần khách dùng 1 lượt Whey/BCAA, xông hơi hoặc trị liệu giãn cơ kèm nhân sự phục vụ và chi nhánh thực hiện
CREATE TABLE IF NOT EXISTS `addon_usage_logs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `member_addon_id` INT NOT NULL,
  `member_id` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(20) NOT NULL DEFAULT 'CS01',
  `used_by_staff` VARCHAR(150) NOT NULL,
  `note` VARCHAR(255) DEFAULT NULL,
  `used_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_addon_logs_addon` (`member_addon_id`, `used_at`),
  KEY `idx_addon_logs_member` (`member_id`, `used_at`),
  CONSTRAINT `fk_addon_logs_addon` FOREIGN KEY (`member_addon_id`) REFERENCES `member_addons` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_addon_logs_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
