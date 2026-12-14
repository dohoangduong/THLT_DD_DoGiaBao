// Đây là code để quản lý bảng lịch sử chỉnh sửa (audit_logs) và ghi/đọc nhật ký thao tác theo phân quyền RBAC trên MySQL
// Cách code hoạt động: Tự động đảm bảo bảng audit_logs tồn tại, ghi log bọc try/catch an toàn không chặn thao tác chính và truy vấn danh sách mới nhất theo quyền hạn (Admin/Quản lý xem toàn bộ, Nhân viên ca chỉ xem thao tác của mình)

const { getPool } = require('../config/mysql');

const AUDIT_TABLE_DDL = `
  CREATE TABLE IF NOT EXISTS audit_logs (
    id INT NOT NULL AUTO_INCREMENT,
    actor_name VARCHAR(120) NOT NULL,
    actor_role VARCHAR(40) NOT NULL DEFAULT 'SUPER_ADMIN',
    action_type VARCHAR(20) NOT NULL DEFAULT 'UPDATE',
    module_name VARCHAR(60) NOT NULL DEFAULT 'Hệ thống',
    summary VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_audit_created (created_at),
    KEY idx_audit_actor (actor_name, actor_role)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

const DEFAULT_AUDIT_SEEDS = [
  {
    actor_name: 'Admin',
    actor_role: 'SUPER_ADMIN',
    action_type: 'UPDATE',
    module_name: 'Lịch lớp & HLV',
    summary: 'Cập nhật lịch lớp Yoga Vinyasa Năng Lượng Sáng',
    offsetMinutes: 14
  },
  {
    actor_name: 'Admin',
    actor_role: 'SUPER_ADMIN',
    action_type: 'UPGRADE',
    module_name: 'Hợp đồng & Công nợ',
    summary: 'Nâng hạng gói thẻ cho hội viên NGUYỄN NGỌC LIÊN',
    offsetMinutes: 42
  },
  {
    actor_name: 'Admin',
    actor_role: 'SUPER_ADMIN',
    action_type: 'UPDATE',
    module_name: 'Gói tập & Dịch vụ',
    summary: 'Chỉnh sửa giá niêm yết gói Standard 6 tháng',
    offsetMinutes: 95
  },
  {
    actor_name: 'Lê Minh Khôi',
    actor_role: 'STAFF_MORNING',
    action_type: 'PAYMENT',
    module_name: 'Giao ca & Sổ quỹ',
    summary: 'Chốt sổ quỹ bàn giao Ca Sáng tại cơ sở Quận 1',
    offsetMinutes: 160
  },
  {
    actor_name: 'Trần Bảo Ngọc',
    actor_role: 'STAFF_AFTERNOON',
    action_type: 'CREATE',
    module_name: 'Hội viên',
    summary: 'Tiếp nhận hồ sơ hội viên mới và kích hoạt dịch vụ Add-on',
    offsetMinutes: 230
  },
  {
    actor_name: 'Admin',
    actor_role: 'SUPER_ADMIN',
    action_type: 'DELETE',
    module_name: 'Ưu đãi',
    summary: 'Gỡ bỏ mã ưu đãi thử nghiệm đã hết hiệu lực',
    offsetMinutes: 310
  }
];

let auditTableEnsured = false;

// Đây là code để đảm bảo bảng audit_logs đã tồn tại và nạp 6 bản ghi mẫu nếu bảng trống
// Cách code hoạt động: Chạy CREATE TABLE IF NOT EXISTS và kiểm tra COUNT(*), nếu bằng 0 sẽ chèn dữ liệu mẫu chuẩn nghiệp vụ Gays Station
async function ensureAuditLogsSchemaAndSeed(externalConn = null) {
  const conn = externalConn || getPool();
  await conn.query(AUDIT_TABLE_DDL);
  const [[row]] = await conn.query('SELECT COUNT(*) AS cnt FROM audit_logs');
  if (Number(row?.cnt || 0) === 0) {
    for (const item of DEFAULT_AUDIT_SEEDS) {
      await conn.execute(
        `INSERT INTO audit_logs (actor_name, actor_role, action_type, module_name, summary, created_at)
         VALUES (?, ?, ?, ?, ?, DATE_SUB(NOW(), INTERVAL ? MINUTE))`,
        [item.actor_name, item.actor_role, item.action_type, item.module_name, item.summary, item.offsetMinutes]
      );
    }
  }
  auditTableEnsured = true;
}

// Đây là code để ghi nhận 1 thao tác chỉnh sửa vào bảng audit_logs một cách an toàn tuyệt đối
// Cách code hoạt động: Bọc toàn bộ câu lệnh INSERT trong try/catch để mọi lỗi kết nối hay truy vấn log không bao giờ làm hỏng thao tác chính
async function recordAuditLog({ actorName, actorRole, actionType = 'UPDATE', moduleName = 'Hệ thống', summary = '' } = {}) {
  try {
    const cleanSummary = String(summary || '').trim().slice(0, 250);
    if (!cleanSummary) return;
    const pool = getPool();
    if (!auditTableEnsured) {
      await ensureAuditLogsSchemaAndSeed(pool);
    }
    await pool.execute(
      `INSERT INTO audit_logs (actor_name, actor_role, action_type, module_name, summary, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        String(actorName || 'Admin').trim().slice(0, 120),
        String(actorRole || 'SUPER_ADMIN').trim().slice(0, 40),
        String(actionType || 'UPDATE').trim().toUpperCase().slice(0, 20),
        String(moduleName || 'Hệ thống').trim().slice(0, 60),
        cleanSummary
      ]
    );
  } catch (err) {
    console.warn('[AuditLog] Skipped recording audit log:', err && err.message ? err.message : err);
  }
}

// Đây là code để lấy danh sách lịch sử chỉnh sửa gần nhất từ MySQL có áp dụng phân quyền RBAC
// Cách code hoạt động: Admin/Quản lý (SUPER_ADMIN, BRANCH_MANAGER) xem toàn hệ thống; Nhân viên ca (STAFF_*) chỉ xem các bản ghi do chính mình thực hiện
async function listAuditLogs({ limit = 10, currentUser = null } = {}) {
  const safeLimit = Math.min(Math.max(1, Number(limit) || 10), 50);
  const pool = getPool();
  if (!auditTableEnsured) {
    await ensureAuditLogsSchemaAndSeed(pool);
  }

  const role = String(currentUser?.role || '').toUpperCase();
  const isStaff = role.startsWith('STAFF_');
  const actorName = String(currentUser?.fullName || '').trim();

  let rows = [];
  if (isStaff) {
    const [result] = await pool.query(
      `SELECT id, actor_name AS actorName, actor_role AS actorRole, action_type AS actionType, module_name AS moduleName, summary, created_at AS createdAt
       FROM audit_logs
       WHERE actor_name = ? OR actor_role = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
      [actorName, role, safeLimit]
    );
    rows = result;
  } else {
    const [result] = await pool.query(
      `SELECT id, actor_name AS actorName, actor_role AS actorRole, action_type AS actionType, module_name AS moduleName, summary, created_at AS createdAt
       FROM audit_logs
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
      [safeLimit]
    );
    rows = result;
  }

  return rows;
}

module.exports = {
  ensureAuditLogsSchemaAndSeed,
  recordAuditLog,
  listAuditLogs
};
