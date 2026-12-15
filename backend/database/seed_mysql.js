// Đây là code để kiểm tra hợp lệ dữ liệu khởi tạo, tự động tạo bảng MySQL và nạp dữ liệu mẫu Gays Station một cách idempotent
// Cách code hoạt động: Đọc đối tượng SAMPLE_SEED_DATA thuần JavaScript từ sampleSeedData.js (không dùng tệp JSON tĩnh), kiểm tra các trường bắt buộc, chạy init_mysql.sql, tự động nạp dữ liệu nếu database trống trong lần chạy npm start đầu tiên

const fs = require('fs');
const path = require('path');
const {
  MYSQL_CONFIG,
  createServerConnection,
  formatMysqlError,
  hashPasswordDeterministic
} = require('../config/mysql');
const { SAMPLE_SEED_DATA } = require('./sampleSeedData');
const { ensureAuditLogsSchemaAndSeed } = require('../utils/auditLog');

const DEFAULT_INIT_SQL_PATH = path.join(__dirname, 'init_mysql.sql');

const SEED_STAFF_ACCOUNTS = [
  {
    id: 'usr-1',
    username: 'casang',
    aliases: ['1', 'nvsang', 'casang'],
    password: '1',
    fullName: 'Lê Minh Khôi',
    role: 'STAFF_MORNING',
    roleLabel: 'Nhân viên Ca Sáng',
    allowedShifts: ['morning'],
    branch: 'Cơ sở 342 Tô Ký, Quận 12',
    avatarText: 'MK'
  },
  {
    id: 'usr-2',
    username: 'cachieu',
    aliases: ['2', 'nvchieu', 'cachieu'],
    password: '1',
    fullName: 'Phạm Thu Hà',
    role: 'STAFF_AFTERNOON',
    roleLabel: 'Nhân viên Ca Chiều',
    allowedShifts: ['afternoon'],
    branch: 'Cơ sở 342 Tô Ký, Quận 12',
    avatarText: 'TH'
  },
  {
    id: 'usr-3',
    username: 'catoi',
    aliases: ['3', 'nvtoi', 'catoi'],
    password: '1',
    fullName: 'Đặng Quốc Bảo',
    role: 'STAFF_EVENING',
    roleLabel: 'Nhân viên Ca Tối',
    allowedShifts: ['evening', 'night'],
    branch: 'Cơ sở 342 Tô Ký, Quận 12',
    avatarText: 'QB'
  },
  {
    id: 'usr-4',
    username: 'quanly',
    aliases: ['4', 'bql', 'quanly'],
    password: '1',
    fullName: 'Ban Quản lý',
    role: 'BRANCH_MANAGER',
    roleLabel: 'Quản lý chi nhánh',
    allowedShifts: ['morning', 'afternoon', 'evening', 'night'],
    branch: 'Quản lý Liên Chi nhánh (19 cơ sở)',
    avatarText: 'QL'
  },
  {
    id: 'usr-5',
    username: 'admin',
    aliases: ['5', 'admin'],
    password: '1',
    fullName: 'Admin',
    role: 'SUPER_ADMIN',
    roleLabel: 'Toàn quyền',
    allowedShifts: ['morning', 'afternoon', 'evening', 'night'],
    branch: 'Toàn hệ thống Gays Station',
    avatarText: 'AD'
  }
];

const TABLE_NAMES_ORDER = [
  'branches',
  'staff_accounts',
  'membership_packages',
  'members',
  'contracts',
  'classes',
  'class_schedules',
  'class_enrollments',
  'handover_records',
  'cash_transactions',
  'notifications',
  'vouchers',
  'bookings',
  'checkins'
];

// Đây là code để kiểm tra tính hợp lệ của đối tượng dữ liệu nguồn trước khi nạp vào MySQL
// Cách code hoạt động: Xác minh đủ 11 mảng thực thể và từng trường bắt buộc trên mỗi bản ghi, dừng giao dịch ghi nếu phát hiện dữ liệu thiếu hoặc sai định dạng
function validateSeedDataObject(db, sourceLabel = 'sampleSeedData.js') {
  if (!db || typeof db !== 'object' || Array.isArray(db)) {
    throw new Error(`[LOI DU LIEU] Nguon '${sourceLabel}' phai la mot doi tuong chua cac bang du lieu.`);
  }

  const requiredSchema = {
    branches: ['id', 'code', 'name', 'address'],
    users: ['id', 'fullName', 'phoneNumber', 'branch'],
    packages: ['id', 'code', 'name', 'price'],
    contracts: ['id', 'code', 'memberId', 'packageName', 'price', 'startDate', 'endDate'],
    classes: ['id', 'code', 'name', 'instructor', 'schedule', 'timeSlot', 'branch'],
    transactions: ['id', 'date', 'time', 'shift', 'amount', 'paymentMethod'],
    handovers: ['id', 'handoverCode', 'date', 'shift'],
    notifications: ['id', 'title', 'content'],
    vouchers: ['id', 'code', 'title', 'discountType', 'discountValue', 'expiryDate'],
    bookings: ['id', 'memberId', 'title', 'date', 'startTime'],
    checkins: ['id', 'memberId', 'date', 'time', 'branch']
  };

  for (const [tableName, fields] of Object.entries(requiredSchema)) {
    if (!Array.isArray(db[tableName])) {
      throw new Error(
        `[LOI DU LIEU] Nguon '${sourceLabel}' -> bang '${tableName}': thieu mang du lieu hoac sai dinh dang. Da dung thao tac nap du lieu.`
      );
    }

    db[tableName].forEach((record, index) => {
      if (!record || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error(
          `[LOI DU LIEU] Nguon '${sourceLabel}' -> bang '${tableName}' (ban ghi thu ${index + 1}): khong phai doi tuong hop le. Da dung thao tac nap du lieu.`
        );
      }
      for (const field of fields) {
        const val = record[field];
        const isMissing =
          val === undefined ||
          val === null ||
          (typeof val === 'string' && val.trim() === '');
        if (isMissing) {
          throw new Error(
            `[LOI DU LIEU] Nguon '${sourceLabel}' -> bang '${tableName}' (ban ghi thu ${index + 1}, id='${record.id || 'khong_co'}'): thieu hoac rong truong '${field}'. Da dung thao tac nap du lieu.`
          );
        }
      }
    });
  }

  return db;
}

// Đây là code để chuyển đổi chuỗi ngày dd/mm/yyyy hoặc ISO sang chuẩn MySQL DATE yyyy-mm-dd
// Cách code hoạt động: Hỗ trợ các định dạng dd/mm/yyyy, yyyy-mm-dd và ISO timestamp, trả về fallback nếu chuỗi không hợp lệ
function toSqlDate(value, fallback = '2026-11-24') {
  if (!value) return fallback;
  const str = String(value).trim();
  const dmyMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const month = dmyMatch[2].padStart(2, '0');
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }
  const ymdMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (ymdMatch) {
    const year = ymdMatch[1];
    const month = ymdMatch[2].padStart(2, '0');
    const day = ymdMatch[3].padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return fallback;
}

// Đây là code để chuẩn hóa chuỗi giờ sang định dạng MySQL TIME hh:mm:ss
// Cách code hoạt động: Bổ sung :00 nếu chuỗi đầu vào chỉ có giờ và phút (VD: 07:30 -> 07:30:00)
function toSqlTime(value, fallback = '00:00:00') {
  if (!value) return fallback;
  const str = String(value).trim();
  const hmsMatch = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!hmsMatch) return fallback;
  const hh = hmsMatch[1].padStart(2, '0');
  const mm = hmsMatch[2].padStart(2, '0');
  const ss = (hmsMatch[3] || '00').padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

// Đây là code để chuyển đổi nhiều dạng chuỗi ngày giờ sang chuẩn MySQL DATETIME yyyy-mm-dd hh:mm:ss
// Cách code hoạt động: Xử lý chuỗi ISO, định dạng "HH:MM:SS - DD/MM/YYYY", "DD/MM/YYYY HH:MM" và "YYYY-MM-DD HH:MM:SS"
function toSqlDateTime(value, fallbackDate = '2026-11-24', fallbackTime = '00:00:00') {
  if (!value) return `${fallbackDate} ${fallbackTime}`;
  const str = String(value).trim();

  const ymdHms = str.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})/);
  if (ymdHms) {
    return `${ymdHms[1]} ${ymdHms[2]}`;
  }

  const timeDashDmy = str.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*(\d{1,2}\/\d{1,2}\/\d{4})$/);
  if (timeDashDmy) {
    return `${toSqlDate(timeDashDmy[2], fallbackDate)} ${toSqlTime(timeDashDmy[1], fallbackTime)}`;
  }

  const dmyTime = str.match(/^(\d{1,2}\/\d{1,2}\/\d{4})\s+(\d{1,2}:\d{2}(?::\d{2})?)$/);
  if (dmyTime) {
    return `${toSqlDate(dmyTime[1], fallbackDate)} ${toSqlTime(dmyTime[2], fallbackTime)}`;
  }

  return `${fallbackDate} ${fallbackTime}`;
}

// Đây là code để tách danh sách buổi học trong tuần từ chuỗi lịch lớp và khung giờ
// Cách code hoạt động: Tách phần thứ trước dấu ngoặc đơn (VD: "Thứ 2, 4, 6", "Thứ 7, CN") và ghép với start_time/end_time chuẩn TIME
function parseClassSchedules(cls, branchId) {
  const scheduleStr = String(cls.schedule || '');
  const dayPart = scheduleStr.split('(')[0].toLowerCase();
  const timePart = String(cls.timeSlot || '06:00 - 07:00');
  const timeMatches = timePart.match(/(\d{1,2}:\d{2})/g) || [];
  const startTime = toSqlTime(timeMatches[0], '06:00:00');
  const endTime = toSqlTime(timeMatches[1], '07:00:00');

  const dayMap = [
    { regex: /\b(?:thu|thứ)?\s*2\b/, code: 'mon', label: 'Thứ 2' },
    { regex: /\b(?:thu|thứ)?\s*3\b/, code: 'tue', label: 'Thứ 3' },
    { regex: /\b(?:thu|thứ)?\s*4\b/, code: 'wed', label: 'Thứ 4' },
    { regex: /\b(?:thu|thứ)?\s*5\b/, code: 'thu', label: 'Thứ 5' },
    { regex: /\b(?:thu|thứ)?\s*6\b/, code: 'fri', label: 'Thứ 6' },
    { regex: /\b(?:thu|thứ)?\s*7\b/, code: 'sat', label: 'Thứ 7' },
    { regex: /\b(?:cn|chu nhat|chủ nhật)\b/, code: 'sun', label: 'Chủ nhật' }
  ];

  const rows = [];
  for (const d of dayMap) {
    if (d.regex.test(dayPart)) {
      rows.push({
        id: `sched-${cls.id}-${d.code}`,
        classId: cls.id,
        branchId,
        dayOfWeek: d.code,
        dayLabel: d.label,
        startTime,
        endTime,
        shift: cls.shift || 'morning',
        room: cls.room || 'Studio 01',
        instructor: cls.instructor,
        isActive: cls.isActive === false ? 0 : 1
      });
    }
  }
  return rows;
}

// Đây là code để chuẩn hóa danh sách hội viên và xử lý an toàn mã trùng lặp
// Cách code hoạt động: Nếu có 2 bản ghi cùng id (như HV-001005), ưu tiên giữ mã gốc cho hội viên đứng tên hợp đồng và tạo mã phân biệt theo 4 số cuối SĐT cho bản ghi còn lại
function normalizeMembers(users, contracts) {
  const counts = new Map();
  for (const u of users) {
    counts.set(u.id, (counts.get(u.id) || 0) + 1);
  }

  const contractOwnerNameById = new Map();
  for (const c of contracts) {
    if (c.memberId && c.memberName) {
      contractOwnerNameById.set(c.memberId, String(c.memberName).trim().toLowerCase());
    }
  }

  const assignedPrimaryIds = new Set();
  return users.map((u) => {
    const rawId = String(u.id).trim();
    const isDuplicate = (counts.get(rawId) || 0) > 1;
    let normalizedId = rawId;

    if (isDuplicate) {
      const ownerName = contractOwnerNameById.get(rawId);
      const userName = String(u.fullName || '').trim().toLowerCase();
      const shouldKeepRawId = !assignedPrimaryIds.has(rawId) && (!ownerName || ownerName === userName);
      if (shouldKeepRawId) {
        assignedPrimaryIds.add(rawId);
        normalizedId = rawId;
      } else {
        const phoneDigits = String(u.phoneNumber || '0000').replace(/\D/g, '');
        const suffix = phoneDigits.slice(-4) || 'dup';
        normalizedId = `${rawId}-${suffix}`;
      }
    } else {
      assignedPrimaryIds.add(rawId);
    }

    return {
      ...u,
      normalizedId,
      sourceMemberId: rawId
    };
  });
}

// Đây là code để chạy tệp SQL init_mysql.sql tạo cơ sở dữ liệu và 14 bảng trên MySQL XAMPP
// Cách code hoạt động: Mở kết nối mức server có bật multipleStatements, thực thi toàn bộ init_mysql.sql và đóng kết nối an toàn
async function runInitSql(initSqlPath = DEFAULT_INIT_SQL_PATH) {
  if (!fs.existsSync(initSqlPath)) {
    throw new Error(`[LOI TEP SQL] Khong tim thay tep khoi tao schema tai '${initSqlPath}'.`);
  }
  const sqlContent = fs.readFileSync(initSqlPath, 'utf8');
  let conn = null;
  try {
    conn = await createServerConnection({
      database: null,
      multipleStatements: true
    });
    await conn.query(sqlContent);
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
}

// Đây là code để truy vấn số lượng bản ghi hiện có trong toàn bộ 14 bảng của gays_station_db
// Cách code hoạt động: Đếm số dòng từng bảng phục vụ kiểm tra trạng thái trống và đối chiếu sau khi seed
async function fetchTableCounts(conn) {
  const counts = {};
  for (const table of TABLE_NAMES_ORDER) {
    const [rows] = await conn.query(`SELECT COUNT(*) AS cnt FROM \`${table}\``);
    counts[table] = rows && rows[0] ? Number(rows[0].cnt) : 0;
  }
  return counts;
}

// Đây là code để nạp toàn bộ dữ liệu mẫu từ SAMPLE_SEED_DATA vào MySQL gays_station_db theo giao dịch idempotent
// Cách code hoạt động: Chạy init_mysql.sql, kiểm tra hợp lệ dữ liệu, thực hiện INSERT ... ON DUPLICATE KEY UPDATE trong BEGIN/COMMIT/ROLLBACK để có thể chạy lại nhiều lần không lỗi trùng lặp
async function seedMysqlDatabase(options = {}) {
  const initSqlPath = options.initSqlPath || DEFAULT_INIT_SQL_PATH;
  const db = validateSeedDataObject(options.seedData || SAMPLE_SEED_DATA, options.sourceLabel || 'sampleSeedData.js');

  await runInitSql(initSqlPath);

  let conn = null;
  let activeTable = 'ket_noi';
  let activeRecordKey = '';

  try {
    conn = await createServerConnection({
      database: MYSQL_CONFIG.database,
      multipleStatements: false
    });

    await conn.beginTransaction();

    // 1. Nạp bảng branches (19 cơ sở)
    activeTable = 'branches';
    const branchByName = new Map();
    const branchByCode = new Map();
    const branchByShortCode = new Map();

    const normalizedBranches = db.branches.map((b, idx) => {
      const shortCode = `CS${String(idx + 1).padStart(2, '0')}`;
      const record = {
        ...b,
        shortCode,
        isHeadquarters: b.id === 'br-1' ? 1 : 0,
        isActive: b.isActive === false ? 0 : 1
      };
      branchByName.set(String(record.name).trim(), record);
      branchByCode.set(String(record.code).trim(), record);
      branchByShortCode.set(shortCode, record);
      return record;
    });

    const resolveBranch = (nameOrCode, codeHint) => {
      if (nameOrCode && branchByName.has(String(nameOrCode).trim())) {
        return branchByName.get(String(nameOrCode).trim());
      }
      if (codeHint && branchByShortCode.has(String(codeHint).trim())) {
        return branchByShortCode.get(String(codeHint).trim());
      }
      if (codeHint && branchByCode.has(String(codeHint).trim())) {
        return branchByCode.get(String(codeHint).trim());
      }
      return normalizedBranches[0];
    };

    for (const b of normalizedBranches) {
      activeRecordKey = b.id;
      await conn.execute(
        `INSERT INTO branches (id, code, short_code, name, address, phone, manager, is_headquarters, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           code = VALUES(code),
           short_code = VALUES(short_code),
           name = VALUES(name),
           address = VALUES(address),
           phone = VALUES(phone),
           manager = VALUES(manager),
           is_headquarters = VALUES(is_headquarters),
           is_active = VALUES(is_active)`,
        [
          b.id,
          b.code,
          b.shortCode,
          b.name,
          b.address,
          b.phone || '0889555569',
          b.manager || null,
          b.isHeadquarters,
          b.isActive
        ]
      );
    }

    // 2. Nạp bảng staff_accounts (5 tài khoản RBAC: casang, cachieu, catoi, quanly, admin)
    activeTable = 'staff_accounts';
    const staffByFullName = new Map();
    for (let i = 0; i < SEED_STAFF_ACCOUNTS.length; i++) {
      const acc = SEED_STAFF_ACCOUNTS[i];
      activeRecordKey = acc.id;
      const quickCode = String(i + 1);
      const branchId = acc.role.startsWith('STAFF_') ? 'br-1' : null;
      const passwordHash = hashPasswordDeterministic(acc.password || '1', acc.id);

      await conn.execute(
        `INSERT INTO staff_accounts
           (id, username, quick_login_code, aliases_json, password_hash, hash_algorithm, full_name, role, role_label, allowed_shifts, branch_id, branch_scope_label, avatar_text, is_active)
         VALUES (?, ?, ?, ?, ?, 'scrypt', ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           username = VALUES(username),
           quick_login_code = VALUES(quick_login_code),
           aliases_json = VALUES(aliases_json),
           password_hash = VALUES(password_hash),
           full_name = VALUES(full_name),
           role = VALUES(role),
           role_label = VALUES(role_label),
           allowed_shifts = VALUES(allowed_shifts),
           branch_id = VALUES(branch_id),
           branch_scope_label = VALUES(branch_scope_label),
           avatar_text = VALUES(avatar_text),
           is_active = VALUES(is_active)`,
        [
          acc.id,
          acc.username,
          quickCode,
          JSON.stringify(acc.aliases || []),
          passwordHash,
          acc.fullName,
          acc.role,
          acc.roleLabel,
          (acc.allowedShifts || []).join(','),
          branchId,
          acc.branch,
          acc.avatarText || null
        ]
      );
      staffByFullName.set(String(acc.fullName).trim(), acc);
    }

    const resolveStaffId = (nameStr) => {
      if (!nameStr) return null;
      const clean = String(nameStr).trim();
      if (staffByFullName.has(clean)) {
        return staffByFullName.get(clean).id;
      }
      for (const acc of SEED_STAFF_ACCOUNTS) {
        if (clean.includes(acc.fullName)) {
          return acc.id;
        }
      }
      return null;
    };

    // 3. Nạp bảng membership_packages (đầy đủ 4 phân loại: MEMBERSHIP, PT, ADDON, COMBO)
    activeTable = 'membership_packages';
    const packageByName = new Map();
    for (const pkg of db.packages) {
      activeRecordKey = pkg.id;
      const category = String(pkg.category || (pkg.type === 'service' ? 'PT' : 'MEMBERSHIP')).toUpperCase();
      const tierLevel = Number(pkg.tierLevel || 0);
      const unitType = String(pkg.unitType || (category === 'PT' ? 'SESSIONS' : (category === 'COMBO' ? 'MIXED' : 'DAYS'))).toUpperCase();
      const totalCredits = Number(pkg.totalCredits || 0);
      const perksJsonStr = pkg.perksJson ? (typeof pkg.perksJson === 'string' ? pkg.perksJson : JSON.stringify(pkg.perksJson)) : null;

      await conn.execute(
        `INSERT INTO membership_packages
           (id, code, name, type, category, tier_level, unit_type, total_credits, price, duration_days, session_count, duration_text, time_slot, perks, perks_json, training_branch_desc, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           code = VALUES(code),
           name = VALUES(name),
           type = VALUES(type),
           category = VALUES(category),
           tier_level = VALUES(tier_level),
           unit_type = VALUES(unit_type),
           total_credits = VALUES(total_credits),
           price = VALUES(price),
           duration_days = VALUES(duration_days),
           session_count = VALUES(session_count),
           duration_text = VALUES(duration_text),
           time_slot = VALUES(time_slot),
           perks = VALUES(perks),
           perks_json = VALUES(perks_json),
           training_branch_desc = VALUES(training_branch_desc),
           is_active = VALUES(is_active)`,
        [
          pkg.id,
          pkg.code,
          pkg.name,
          pkg.type || ((category === 'PT' || category === 'ADDON') ? 'service' : 'membership'),
          category,
          tierLevel,
          unitType,
          totalCredits,
          Number(pkg.price || 0),
          pkg.durationDays !== undefined ? pkg.durationDays : null,
          pkg.sessionCount !== undefined ? pkg.sessionCount : null,
          pkg.durationText || '',
          pkg.timeSlot || '00:00 - 23:59',
          pkg.perks || null,
          perksJsonStr,
          pkg.trainingBranchDesc || null,
          pkg.isActive === false ? 0 : 1
        ]
      );
      packageByName.set(String(pkg.name).trim().toLowerCase(), pkg);
    }

    const resolvePackageId = (packageName) => {
      if (!packageName) return null;
      const pkg = packageByName.get(String(packageName).trim().toLowerCase());
      return pkg ? pkg.id : null;
    };

    // 4. Nạp bảng members
    await ensureMembersAppAccountColumns(conn);
    activeTable = 'members';
    const normalizedMembers = normalizeMembers(db.users, db.contracts);
    const memberById = new Map();
    const memberByName = new Map();

    for (const u of normalizedMembers) {
      activeRecordKey = u.normalizedId;
      const br = resolveBranch(u.branch);
      const passwordHash = hashPasswordDeterministic(u.password || '123456', u.normalizedId);
      const joinedDateDisplay = u.joinedDate || '05/10/2026';
      const birthDateDisplay = u.birthDate || null;

      await conn.execute(
        `INSERT INTO members
           (id, member_code, source_member_id, old_member_id, full_name, role, phone_number, secondary_phone, email, gender,
            birth_date, birth_date_display, id_card, height_cm, weight_kg, address, branch_id, branch_name, points,
            password_hash, has_app_account, app_activated_at, status, joined_date, joined_date_display, dependents, is_primary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           member_code = VALUES(member_code),
           source_member_id = VALUES(source_member_id),
           old_member_id = VALUES(old_member_id),
           full_name = VALUES(full_name),
           role = VALUES(role),
           phone_number = VALUES(phone_number),
           secondary_phone = VALUES(secondary_phone),
           email = VALUES(email),
           gender = VALUES(gender),
           birth_date = VALUES(birth_date),
           birth_date_display = VALUES(birth_date_display),
           id_card = VALUES(id_card),
           height_cm = VALUES(height_cm),
           weight_kg = VALUES(weight_kg),
           address = VALUES(address),
           branch_id = VALUES(branch_id),
           branch_name = VALUES(branch_name),
           points = VALUES(points),
           password_hash = VALUES(password_hash),
           has_app_account = VALUES(has_app_account),
           app_activated_at = COALESCE(members.app_activated_at, VALUES(app_activated_at)),
           status = VALUES(status),
           joined_date = VALUES(joined_date),
           joined_date_display = VALUES(joined_date_display),
           dependents = VALUES(dependents),
           is_primary = VALUES(is_primary)`,
        [
          u.normalizedId,
          u.normalizedId,
          u.sourceMemberId,
          u.oldMemberId || null,
          u.fullName,
          u.role || 'member',
          u.phoneNumber,
          u.secondaryPhone || null,
          u.email || `${u.normalizedId.toLowerCase()}@gaysstation.vn`,
          u.gender || 'female',
          birthDateDisplay ? toSqlDate(birthDateDisplay, null) : null,
          birthDateDisplay,
          u.idCard || null,
          u.height !== undefined ? Number(u.height) : null,
          u.weight !== undefined ? Number(u.weight) : null,
          u.address || null,
          br.id,
          br.name,
          Number(u.points || 0),
          passwordHash,
          1,
          u.status || 'active',
          toSqlDate(joinedDateDisplay, '2026-10-05'),
          joinedDateDisplay,
          u.dependents || null,
          u.isPrimary ? 1 : 0
        ]
      );
      memberById.set(u.normalizedId, u);
      memberByName.set(String(u.fullName).trim().toLowerCase(), u);
    }

    // 5. Nạp bảng contracts
    activeTable = 'contracts';
    const contractByMemberAndPkg = new Map();
    for (const c of db.contracts) {
      activeRecordKey = c.id;
      const br = resolveBranch(c.branch, c.branchCode);
      const pkgId = resolvePackageId(c.packageName);
      const memberId = c.memberId;

      await conn.execute(
        `INSERT INTO contracts
           (id, code, member_id, member_name, package_id, package_name, type, branch_id, branch_code, branch_name, shift,
            total_price, paid_amount, remaining_debt, start_date, end_date, start_date_display, end_date_display,
            total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           code = VALUES(code),
           member_id = VALUES(member_id),
           member_name = VALUES(member_name),
           package_id = VALUES(package_id),
           package_name = VALUES(package_name),
           type = VALUES(type),
           branch_id = VALUES(branch_id),
           branch_code = VALUES(branch_code),
           branch_name = VALUES(branch_name),
           shift = VALUES(shift),
           total_price = VALUES(total_price),
           paid_amount = VALUES(paid_amount),
           remaining_debt = VALUES(remaining_debt),
           start_date = VALUES(start_date),
           end_date = VALUES(end_date),
           start_date_display = VALUES(start_date_display),
           end_date_display = VALUES(end_date_display),
           total_days = VALUES(total_days),
           worked_days = VALUES(worked_days),
           remaining_days = VALUES(remaining_days),
           total_sessions = VALUES(total_sessions),
           worked_sessions = VALUES(worked_sessions),
           remaining_sessions = VALUES(remaining_sessions),
           status = VALUES(status)`,
        [
          c.id,
          c.code,
          memberId,
          c.memberName,
          pkgId,
          c.packageName,
          c.type || 'membership',
          br.id,
          c.branchCode || br.shortCode,
          br.name,
          c.shift || 'morning',
          Number(c.price || 0),
          Number(c.paidAmount || 0),
          Number(c.remainingDebt || 0),
          toSqlDate(c.startDate),
          toSqlDate(c.endDate),
          c.startDate,
          c.endDate,
          c.totalDays !== undefined ? c.totalDays : null,
          Number(c.workedDays || 0),
          Number(c.remainingDays || 0),
          c.totalSessions !== undefined ? c.totalSessions : null,
          Number(c.workedSessions || 0),
          Number(c.remainingSessions || 0),
          c.status || 'active'
        ]
      );
      contractByMemberAndPkg.set(`${memberId}::${String(c.packageName).trim().toLowerCase()}`, c.id);
    }

    // 6. Nạp bảng classes, class_schedules và class_enrollments
    for (const cls of db.classes) {
      activeTable = 'classes';
      activeRecordKey = cls.id;
      const br = resolveBranch(cls.branch);

      await conn.execute(
        `INSERT INTO classes
           (id, code, name, instructor, room, schedule_summary, time_slot, shift, branch_id, branch_name, current_slots, max_slots, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           code = VALUES(code),
           name = VALUES(name),
           instructor = VALUES(instructor),
           room = VALUES(room),
           schedule_summary = VALUES(schedule_summary),
           time_slot = VALUES(time_slot),
           shift = VALUES(shift),
           branch_id = VALUES(branch_id),
           branch_name = VALUES(branch_name),
           current_slots = VALUES(current_slots),
           max_slots = VALUES(max_slots),
           is_active = VALUES(is_active)`,
        [
          cls.id,
          cls.code,
          cls.name,
          cls.instructor,
          cls.room || 'Studio 01',
          cls.schedule,
          cls.timeSlot,
          cls.shift || 'morning',
          br.id,
          br.name,
          Number(cls.currentSlots || 0),
          Number(cls.maxSlots || 25),
          cls.isActive === false ? 0 : 1
        ]
      );

      activeTable = 'class_schedules';
      const schedules = parseClassSchedules(cls, br.id);
      for (const sched of schedules) {
        activeRecordKey = sched.id;
        await conn.execute(
          `INSERT INTO class_schedules
             (id, class_id, branch_id, day_of_week, day_label, start_time, end_time, shift, room, instructor, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             branch_id = VALUES(branch_id),
             day_label = VALUES(day_label),
             end_time = VALUES(end_time),
             shift = VALUES(shift),
             room = VALUES(room),
             instructor = VALUES(instructor),
             is_active = VALUES(is_active)`,
          [
            sched.id,
            sched.classId,
            sched.branchId,
            sched.dayOfWeek,
            sched.dayLabel,
            sched.startTime,
            sched.endTime,
            sched.shift,
            sched.room,
            sched.instructor,
            sched.isActive
          ]
        );
      }

      activeTable = 'class_enrollments';
      const enrolled = Array.isArray(cls.enrolledMembers) ? cls.enrolledMembers : [];
      for (const mId of enrolled) {
        if (!memberById.has(mId)) continue;
        activeRecordKey = `${cls.id}:${mId}`;
        await conn.execute(
          `INSERT IGNORE INTO class_enrollments (class_id, member_id) VALUES (?, ?)`,
          [cls.id, mId]
        );
      }
    }

    // 7. Nạp bảng handover_records
    activeTable = 'handover_records';
    const handoverByBranchShiftDate = new Map();
    for (const h of db.handovers) {
      activeRecordKey = h.id;
      const br = resolveBranch(h.branch, h.branchCode);
      const handoverDate = toSqlDate(h.date);
      const recordedAt = toSqlDateTime(h.createdAt || h.timestamp, handoverDate, '22:00:00');
      const giverId = resolveStaffId(h.handoverStaff);
      const receiverId = resolveStaffId(h.receivingStaff);

      await conn.execute(
        `INSERT INTO handover_records
           (id, handover_code, handover_date, date_display, timestamp_display, branch_id, branch_code, branch_name,
            shift, shift_name, opening_cash, total_cash_in_shift, total_bank_in_shift, expected_ending_cash,
            actual_ending_cash, difference, notes, handover_staff_id, handover_staff_name,
            receiving_staff_id, receiving_staff_name, status, transactions_snapshot, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           handover_code = VALUES(handover_code),
           handover_date = VALUES(handover_date),
           date_display = VALUES(date_display),
           timestamp_display = VALUES(timestamp_display),
           branch_id = VALUES(branch_id),
           branch_code = VALUES(branch_code),
           branch_name = VALUES(branch_name),
           shift = VALUES(shift),
           shift_name = VALUES(shift_name),
           opening_cash = VALUES(opening_cash),
           total_cash_in_shift = VALUES(total_cash_in_shift),
           total_bank_in_shift = VALUES(total_bank_in_shift),
           expected_ending_cash = VALUES(expected_ending_cash),
           actual_ending_cash = VALUES(actual_ending_cash),
           difference = VALUES(difference),
           notes = VALUES(notes),
           handover_staff_id = VALUES(handover_staff_id),
           handover_staff_name = VALUES(handover_staff_name),
           receiving_staff_id = VALUES(receiving_staff_id),
           receiving_staff_name = VALUES(receiving_staff_name),
           status = VALUES(status),
           transactions_snapshot = VALUES(transactions_snapshot),
           recorded_at = VALUES(recorded_at)`,
        [
          h.id,
          h.handoverCode,
          handoverDate,
          h.date,
          h.timestamp || h.date,
          br.id,
          h.branchCode || br.shortCode,
          br.name,
          h.shift || 'morning',
          h.shiftName || 'Ca trực',
          Number(h.openingCash || 0),
          Number(h.totalCashInShift || 0),
          Number(h.totalBankInShift || 0),
          Number(h.expectedEndingCash || 0),
          Number(h.actualEndingCash || 0),
          Number(h.difference || 0),
          h.notes || null,
          giverId,
          h.handoverStaff || 'Nhân viên ca',
          receiverId,
          h.receivingStaff || 'Nhân viên ca sau',
          h.status || 'Đã chốt & Bàn giao',
          JSON.stringify(h.transactions || []),
          recordedAt
        ]
      );
      handoverByBranchShiftDate.set(`${br.id}::${h.shift}::${handoverDate}`, h.id);
    }

    // 8. Nạp bảng cash_transactions
    activeTable = 'cash_transactions';
    for (const tx of db.transactions) {
      activeRecordKey = tx.id;
      const br = resolveBranch(tx.branch, tx.branchCode);
      const txDate = toSqlDate(tx.date);
      const txTime = toSqlTime(tx.time);
      const occurredAt = toSqlDateTime(tx.timestamp, txDate, txTime);
      const pkgId = resolvePackageId(tx.packageName);
      const cashierId = resolveStaffId(tx.cashier);

      let matchedMemberId = null;
      if (tx.memberCode && memberById.has(tx.memberCode)) {
        matchedMemberId = tx.memberCode;
      } else if (tx.member && memberByName.has(String(tx.member).trim().toLowerCase())) {
        matchedMemberId = memberByName.get(String(tx.member).trim().toLowerCase()).normalizedId;
      }

      const matchedContractId = matchedMemberId && tx.packageName
        ? (contractByMemberAndPkg.get(`${matchedMemberId}::${String(tx.packageName).trim().toLowerCase()}`) || null)
        : null;
      const matchedHandoverId = handoverByBranchShiftDate.get(`${br.id}::${tx.shift}::${txDate}`) || null;

      await conn.execute(
        `INSERT INTO cash_transactions
           (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
            branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
            contract_id, package_id, package_name, description, payment_method, amount, cashier_account_id, cashier_name, handover_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           transaction_code = VALUES(transaction_code),
           transaction_date = VALUES(transaction_date),
           transaction_time = VALUES(transaction_time),
           occurred_at = VALUES(occurred_at),
           date_display = VALUES(date_display),
           branch_id = VALUES(branch_id),
           branch_code = VALUES(branch_code),
           branch_name = VALUES(branch_name),
           shift = VALUES(shift),
           shift_name = VALUES(shift_name),
           member_id = VALUES(member_id),
           member_code = VALUES(member_code),
           member_name = VALUES(member_name),
           contract_id = VALUES(contract_id),
           package_id = VALUES(package_id),
           package_name = VALUES(package_name),
           description = VALUES(description),
           payment_method = VALUES(payment_method),
           amount = VALUES(amount),
           cashier_account_id = VALUES(cashier_account_id),
           cashier_name = VALUES(cashier_name),
           handover_id = VALUES(handover_id)`,
        [
          tx.id,
          tx.id,
          txDate,
          txTime,
          occurredAt,
          tx.date,
          br.id,
          tx.branchCode || br.shortCode,
          br.name,
          tx.shift || 'morning',
          tx.shiftName || 'Ca trực',
          matchedMemberId,
          tx.memberCode || null,
          tx.member || tx.memberName || 'Khách lẻ',
          matchedContractId,
          pkgId,
          tx.packageName || null,
          tx.description || 'Thu phí dịch vụ',
          tx.paymentMethod === 'Chuyển khoản' ? 'Chuyển khoản' : 'Tiền mặt',
          Number(tx.amount || 0),
          cashierId,
          tx.cashier || 'Thu ngân quầy',
          matchedHandoverId
        ]
      );
    }

    // 9. Nạp bảng notifications
    activeTable = 'notifications';
    for (const n of db.notifications) {
      activeRecordKey = n.id;
      const matchedTarget = n.target && memberByName.has(String(n.target).trim().toLowerCase())
        ? memberByName.get(String(n.target).trim().toLowerCase()).normalizedId
        : null;
      const notifiedAt = toSqlDateTime(n.time, '2026-10-05', '09:00:00');

      await conn.execute(
        `INSERT INTO notifications
           (id, category, title, content, target, target_member_id, time_display, notified_at, is_read)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           category = VALUES(category),
           title = VALUES(title),
           content = VALUES(content),
           target = VALUES(target),
           target_member_id = VALUES(target_member_id),
           time_display = VALUES(time_display),
           notified_at = VALUES(notified_at),
           is_read = VALUES(is_read)`,
        [
          n.id,
          n.category === 'club' ? 'club' : 'system',
          n.title,
          n.content,
          n.target || 'Toàn hệ thống',
          matchedTarget,
          n.time || '05/10/2026 09:00',
          notifiedAt,
          n.isRead ? 1 : 0
        ]
      );
    }

    // 10. Nạp bảng vouchers
    activeTable = 'vouchers';
    for (const v of db.vouchers) {
      activeRecordKey = v.id;
      await conn.execute(
        `INSERT INTO vouchers
           (id, code, title, discount_type, discount_value, min_order_amount, expiry_date, expiry_date_display, remaining_quantity, description, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           code = VALUES(code),
           title = VALUES(title),
           discount_type = VALUES(discount_type),
           discount_value = VALUES(discount_value),
           min_order_amount = VALUES(min_order_amount),
           expiry_date = VALUES(expiry_date),
           expiry_date_display = VALUES(expiry_date_display),
           remaining_quantity = VALUES(remaining_quantity),
           description = VALUES(description),
           is_active = VALUES(is_active)`,
        [
          v.id,
          v.code,
          v.title,
          v.discountType === 'percent' ? 'percent' : 'amount',
          Number(v.discountValue || 0),
          Number(v.minOrderAmount || 0),
          toSqlDate(v.expiryDate, '2026-12-31'),
          v.expiryDate,
          Number(v.remainingQuantity || 0),
          v.description || null,
          v.isActive === false ? 0 : 1
        ]
      );
    }

    // 11. Nạp bảng bookings
    activeTable = 'bookings';
    for (const bk of db.bookings) {
      activeRecordKey = bk.id;
      const br = resolveBranch(bk.branch);
      await conn.execute(
        `INSERT INTO bookings
           (id, member_id, member_name, branch_id, branch_name, type, title, booking_date, date_display, start_time, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           member_id = VALUES(member_id),
           member_name = VALUES(member_name),
           branch_id = VALUES(branch_id),
           branch_name = VALUES(branch_name),
           type = VALUES(type),
           title = VALUES(title),
           booking_date = VALUES(booking_date),
           date_display = VALUES(date_display),
           start_time = VALUES(start_time),
           notes = VALUES(notes),
           status = VALUES(status)`,
        [
          bk.id,
          bk.memberId,
          bk.memberName || 'Hội viên',
          br.id,
          br.name,
          bk.type === 'service' ? 'service' : 'personal',
          bk.title,
          toSqlDate(bk.date),
          bk.date,
          toSqlTime(bk.startTime),
          bk.notes || null,
          bk.status || 'pending'
        ]
      );
    }

    // 12. Nạp bảng checkins
    activeTable = 'checkins';
    for (const chk of db.checkins) {
      activeRecordKey = chk.id;
      const br = resolveBranch(chk.branch);
      await conn.execute(
        `INSERT INTO checkins
           (id, member_id, member_name, branch_id, branch_name, checkin_date, date_display, checkin_time, type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           member_id = VALUES(member_id),
           member_name = VALUES(member_name),
           branch_id = VALUES(branch_id),
           branch_name = VALUES(branch_name),
           checkin_date = VALUES(checkin_date),
           date_display = VALUES(date_display),
           checkin_time = VALUES(checkin_time),
           type = VALUES(type)`,
        [
          chk.id,
          chk.memberId,
          chk.memberName || 'Hội viên',
          br.id,
          br.name,
          toSqlDate(chk.date),
          chk.date,
          toSqlTime(chk.time),
          chk.type === 'service' ? 'service' : 'member'
        ]
      );
    }

    await conn.commit();
    const counts = await fetchTableCounts(conn);

    return {
      success: true,
      database: MYSQL_CONFIG.database,
      counts
    };
  } catch (err) {
    if (conn) {
      await conn.rollback().catch(() => {});
    }
    const detail = formatMysqlError(err, MYSQL_CONFIG);
    const wrapped = new Error(
      `[ROLLBACK] Giao dich nap du lieu da hoan tac an toan. Bang: '${activeTable}', Ban ghi: '${activeRecordKey}'. ${detail}`
    );
    wrapped.code = err.code || 'SEED_FAILED';
    throw wrapped;
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
}

// Đây là code để nâng cấp tự động các cột phục vụ luồng kích hoạt tài khoản App trên bảng members hiện có
// Cách code hoạt động: Kiểm tra INFORMATION_SCHEMA.COLUMNS để cho phép email rỗng, password_hash NULL, thêm has_app_account và app_activated_at rồi đánh dấu đã kích hoạt cho các tài khoản demo có sẵn mật khẩu
async function ensureMembersAppAccountColumns(conn) {
  const dbName = MYSQL_CONFIG.database;
  const [cols] = await conn.query(
    `SELECT COLUMN_NAME, IS_NULLABLE
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'members'`,
    [dbName]
  );
  const colMap = new Map(cols.map((c) => [c.COLUMN_NAME, c]));

  const emailCol = colMap.get('email');
  if (emailCol && emailCol.IS_NULLABLE === 'NO') {
    await conn.query("ALTER TABLE members MODIFY COLUMN email VARCHAR(150) DEFAULT ''");
  }

  const pwdCol = colMap.get('password_hash');
  if (pwdCol && pwdCol.IS_NULLABLE === 'NO') {
    await conn.query('ALTER TABLE members MODIFY COLUMN password_hash VARCHAR(255) DEFAULT NULL');
  }

  if (!colMap.has('has_app_account')) {
    await conn.query('ALTER TABLE members ADD COLUMN has_app_account TINYINT(1) NOT NULL DEFAULT 0 AFTER password_hash');
  }

  if (!colMap.has('app_activated_at')) {
    await conn.query('ALTER TABLE members ADD COLUMN app_activated_at DATETIME DEFAULT NULL AFTER has_app_account');
  }

  await conn.query(
    `UPDATE members
     SET has_app_account = 1,
         app_activated_at = COALESCE(app_activated_at, updated_at, created_at, NOW())
     WHERE password_hash IS NOT NULL
       AND TRIM(password_hash) <> ''
       AND has_app_account = 0`
  );
}

// Đây là code để nâng cấp an toàn cấu trúc bảng gói tập, hợp đồng nâng hạng, bảng dịch vụ cộng thêm (member_addons, addon_usage_logs) và nạp chuẩn 17 gói tập 4 phân loại
// Cách code hoạt động: Kiểm tra INFORMATION_SCHEMA trước khi ALTER TABLE/CREATE TABLE để không mất dữ liệu cũ, giữ nguyên toàn bộ giao dịch & biên bản giao ca, chuẩn hóa danh mục 17 gói tập và khởi tạo 2 hợp đồng/Add-on mẫu phục vụ nâng hạng
async function ensureExtendedGymSchemaAndSeed(conn) {
  const dbName = MYSQL_CONFIG.database;

  const getColumnSet = async (tableName) => {
    const [rows] = await conn.query(
      `SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
      [dbName, tableName]
    );
    return new Map(rows.map((r) => [r.COLUMN_NAME, r]));
  };

  // 1. Nâng cấp bảng membership_packages + view packages
  const pkgCols = await getColumnSet('membership_packages');
  if (!pkgCols.has('category')) {
    await conn.query("ALTER TABLE membership_packages ADD COLUMN category VARCHAR(20) NOT NULL DEFAULT 'MEMBERSHIP' AFTER type");
  }
  if (!pkgCols.has('tier_level')) {
    await conn.query('ALTER TABLE membership_packages ADD COLUMN tier_level TINYINT NOT NULL DEFAULT 0 AFTER category');
  }
  if (!pkgCols.has('unit_type')) {
    await conn.query("ALTER TABLE membership_packages ADD COLUMN unit_type VARCHAR(20) NOT NULL DEFAULT 'DAYS' AFTER tier_level");
  }
  if (!pkgCols.has('total_credits')) {
    await conn.query('ALTER TABLE membership_packages ADD COLUMN total_credits INT NOT NULL DEFAULT 0 AFTER unit_type');
  }
  if (!pkgCols.has('perks_json')) {
    await conn.query('ALTER TABLE membership_packages ADD COLUMN perks_json TEXT DEFAULT NULL AFTER perks');
  }
  await conn.query('CREATE OR REPLACE VIEW packages AS SELECT * FROM membership_packages');

  // 2. Nâng cấp bảng contracts (truy vết nâng hạng & mở rộng trạng thái)
  const ctCols = await getColumnSet('contracts');
  const statusInfo = ctCols.get('status');
  if (statusInfo && String(statusInfo.DATA_TYPE || '').toLowerCase() !== 'varchar') {
    await conn.query("ALTER TABLE contracts MODIFY COLUMN status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'");
  }
  if (!ctCols.has('parent_contract_id')) {
    await conn.query('ALTER TABLE contracts ADD COLUMN parent_contract_id VARCHAR(50) DEFAULT NULL AFTER type');
  }
  if (!ctCols.has('upgrade_credit_amount')) {
    await conn.query('ALTER TABLE contracts ADD COLUMN upgrade_credit_amount BIGINT NOT NULL DEFAULT 0 AFTER parent_contract_id');
  }
  if (!ctCols.has('net_payable_amount')) {
    await conn.query('ALTER TABLE contracts ADD COLUMN net_payable_amount BIGINT NOT NULL DEFAULT 0 AFTER upgrade_credit_amount');
  }
  if (!ctCols.has('upgraded_at')) {
    await conn.query('ALTER TABLE contracts ADD COLUMN upgraded_at DATETIME DEFAULT NULL AFTER net_payable_amount');
  }
  if (!ctCols.has('upgraded_end_date_display')) {
    await conn.query('ALTER TABLE contracts ADD COLUMN upgraded_end_date_display VARCHAR(20) DEFAULT NULL AFTER upgraded_at');
  }

  // Chuẩn hóa trạng thái cũ sang chữ in hoa chuẩn (ACTIVE / UPGRADED / EXPIRED / CANCELLED / PENDING_PAYMENT)
  await conn.query(
    `UPDATE contracts
     SET status = CASE UPPER(TRIM(status))
       WHEN 'ACTIVE' THEN 'ACTIVE'
       WHEN 'UPGRADED' THEN 'UPGRADED'
       WHEN 'EXPIRED' THEN 'EXPIRED'
       WHEN 'CANCELLED' THEN 'CANCELLED'
       WHEN 'PENDING_PAYMENT' THEN 'PENDING_PAYMENT'
       ELSE 'ACTIVE'
     END`
  );
  await conn.query(
    `UPDATE contracts
     SET net_payable_amount = CAST(paid_amount AS SIGNED)
     WHERE net_payable_amount = 0 AND paid_amount > 0 AND parent_contract_id IS NULL`
  );

  // 3. Tạo bảng member_addons và addon_usage_logs nếu chưa tồn tại
  await conn.query(
    `CREATE TABLE IF NOT EXISTS member_addons (
      id INT NOT NULL AUTO_INCREMENT,
      member_id VARCHAR(50) NOT NULL,
      contract_id VARCHAR(50) DEFAULT NULL,
      package_id VARCHAR(50) DEFAULT NULL,
      addon_name VARCHAR(200) NOT NULL,
      branch_code VARCHAR(20) NOT NULL DEFAULT 'CS01',
      unit_type VARCHAR(20) NOT NULL DEFAULT 'CREDITS',
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      total_credits INT NOT NULL DEFAULT 0,
      used_credits INT NOT NULL DEFAULT 0,
      price_paid BIGINT NOT NULL DEFAULT 0,
      status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_member_addons_member (member_id, status),
      KEY idx_member_addons_contract (contract_id),
      CONSTRAINT fk_member_addons_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_member_addons_contract FOREIGN KEY (contract_id) REFERENCES contracts (id) ON DELETE SET NULL ON UPDATE CASCADE,
      CONSTRAINT fk_member_addons_package FOREIGN KEY (package_id) REFERENCES membership_packages (id) ON DELETE SET NULL ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  await conn.query(
    `CREATE TABLE IF NOT EXISTS addon_usage_logs (
      id INT NOT NULL AUTO_INCREMENT,
      member_addon_id INT NOT NULL,
      member_id VARCHAR(50) NOT NULL,
      branch_code VARCHAR(20) NOT NULL DEFAULT 'CS01',
      used_by_staff VARCHAR(150) NOT NULL,
      note VARCHAR(255) DEFAULT NULL,
      used_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_addon_logs_addon (member_addon_id, used_at),
      KEY idx_addon_logs_member (member_id, used_at),
      CONSTRAINT fk_addon_logs_addon FOREIGN KEY (member_addon_id) REFERENCES member_addons (id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_addon_logs_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  // 4. Dọn gói thử nghiệm rác không có ràng buộc và chuẩn hóa các gói tập 4 phân loại từ SAMPLE_SEED_DATA
  await conn.query(
    `UPDATE membership_packages
     SET category = 'PT', unit_type = 'SESSIONS'
     WHERE type = 'service' AND category = 'MEMBERSHIP'`
  ).catch(() => {});
  await conn.query(
    `DELETE FROM membership_packages
     WHERE (id = 'pkg-1796044118552' OR code = 'PKG-01234')
       AND NOT EXISTS (SELECT 1 FROM contracts WHERE package_id = membership_packages.id)
       AND NOT EXISTS (SELECT 1 FROM cash_transactions WHERE package_id = membership_packages.id)`
  ).catch(() => {});

  const seedPackages = Array.isArray(SAMPLE_SEED_DATA.packages) ? SAMPLE_SEED_DATA.packages : [];
  for (const pkg of seedPackages) {
    const category = String(pkg.category || 'MEMBERSHIP').toUpperCase();
    const tierLevel = Number(pkg.tierLevel || 0);
    const unitType = String(pkg.unitType || 'DAYS').toUpperCase();
    const totalCredits = Number(pkg.totalCredits || 0);
    const perksJsonStr = pkg.perksJson ? JSON.stringify(pkg.perksJson) : null;

    await conn.execute(
      `INSERT INTO membership_packages
         (id, code, name, type, category, tier_level, unit_type, total_credits, price, duration_days, session_count, duration_text, time_slot, perks, perks_json, training_branch_desc, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         code = VALUES(code),
         name = VALUES(name),
         type = VALUES(type),
         category = VALUES(category),
         tier_level = VALUES(tier_level),
         unit_type = VALUES(unit_type),
         total_credits = VALUES(total_credits),
         price = VALUES(price),
         duration_days = VALUES(duration_days),
         session_count = VALUES(session_count),
         duration_text = VALUES(duration_text),
         time_slot = VALUES(time_slot),
         perks = VALUES(perks),
         perks_json = VALUES(perks_json),
         training_branch_desc = VALUES(training_branch_desc),
         is_active = VALUES(is_active)`,
      [
        pkg.id,
        pkg.code,
        pkg.name,
        pkg.type || ((category === 'PT' || category === 'ADDON') ? 'service' : 'membership'),
        category,
        tierLevel,
        unitType,
        totalCredits,
        Number(pkg.price || 0),
        pkg.durationDays !== undefined ? pkg.durationDays : null,
        pkg.sessionCount !== undefined ? pkg.sessionCount : null,
        pkg.durationText || '',
        pkg.timeSlot || '00:00 - 23:59',
        pkg.perks || null,
        perksJsonStr,
        pkg.trainingBranchDesc || null,
        pkg.isActive === false ? 0 : 1
      ]
    );
  }

  // 5. Tạo sẵn 2 hợp đồng ACTIVE phục vụ đối soát ngay kịch bản nâng hạng giữa kỳ (TC04) và gia hạn cuối kỳ (TC05) nếu chưa tồn tại
  const fmtDmy = (dt) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}/${dt.getFullYear()}`;
  };
  const fmtYmd = (dt) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  };
  const dayMs = 86400000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [midRows] = await conn.query("SELECT id FROM contracts WHERE id = 'c_std_6m_mid' LIMIT 1");
  if (midRows.length === 0) {
    const [[hasMember]] = await conn.query("SELECT id, full_name FROM members WHERE id = 'WTDCC00197642' LIMIT 1");
    if (hasMember) {
      const startMid = new Date(today.getTime() - 30 * dayMs);
      const endMid = new Date(startMid.getTime() + 180 * dayMs);
      await conn.execute(
        `INSERT INTO contracts
          (id, code, member_id, member_name, package_id, package_name, type, net_payable_amount,
           branch_id, branch_code, branch_name, shift, total_price, paid_amount, remaining_debt,
           start_date, end_date, start_date_display, end_date_display,
           total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES ('c_std_6m_mid', 'WTKM-STD6M-TC04', ?, ?, 'pkg-3', 'Standard 6 tháng', 'membership', 1800000,
                 'br-1', 'CS01', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'morning', 1800000, 1800000, 0,
                 ?, ?, ?, ?, 180, 30, 150, NULL, 0, 0, 'ACTIVE')`,
        [hasMember.id, hasMember.full_name, fmtYmd(startMid), fmtYmd(endMid), fmtDmy(startMid), fmtDmy(endMid)]
      ).catch(() => {});
    }
  }

  const [endRows] = await conn.query("SELECT id FROM contracts WHERE id = 'c_std_1m_end' LIMIT 1");
  if (endRows.length === 0) {
    const [[hasMemberEnd]] = await conn.query("SELECT id, full_name FROM members WHERE id = 'HV-001007' LIMIT 1");
    if (hasMemberEnd) {
      const startEnd = new Date(today.getTime() - 27 * dayMs);
      const endEnd = new Date(startEnd.getTime() + 30 * dayMs);
      await conn.execute(
        `INSERT INTO contracts
          (id, code, member_id, member_name, package_id, package_name, type, net_payable_amount,
           branch_id, branch_code, branch_name, shift, total_price, paid_amount, remaining_debt,
           start_date, end_date, start_date_display, end_date_display,
           total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES ('c_std_1m_end', 'WTKM-STD1M-TC05', ?, ?, 'pkg-1', 'Standard 1 tháng', 'membership', 320000,
                 'br-1', 'CS01', 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', 'morning', 320000, 320000, 0,
                 ?, ?, ?, ?, 30, 27, 3, NULL, 0, 0, 'ACTIVE')`,
        [hasMemberEnd.id, hasMemberEnd.full_name, fmtYmd(startEnd), fmtYmd(endEnd), fmtDmy(startEnd), fmtDmy(endEnd)]
      ).catch(() => {});
    }
  }

  // 6. Khởi tạo 2 dịch vụ Add-on mẫu nếu bảng member_addons đang trống
  const [[addonCountRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM member_addons');
  if (Number(addonCountRow?.cnt || 0) === 0) {
    const [[m1]] = await conn.query("SELECT id FROM members WHERE id = 'WTDCC00197642' LIMIT 1");
    const [[m2]] = await conn.query("SELECT id FROM members WHERE id = 'HV-001001' LIMIT 1");
    const end90 = new Date(today.getTime() + 90 * dayMs);
    const end30 = new Date(today.getTime() + 30 * dayMs);
    if (m1) {
      await conn.execute(
        `INSERT INTO member_addons
          (member_id, contract_id, package_id, addon_name, branch_code, unit_type, start_date, end_date, total_credits, used_credits, price_paid, status)
         VALUES (?, 'c_std_6m_mid', 'pkg-ad-whey-15c', 'Combo Quầy Dinh Dưỡng 15 ly Whey Isolate / BCAA', 'CS01', 'CREDITS', ?, ?, 15, 0, 600000, 'ACTIVE')`,
        [m1.id, fmtYmd(today), fmtYmd(end90)]
      ).catch(() => {});
    }
    if (m2) {
      await conn.execute(
        `INSERT INTO member_addons
          (member_id, contract_id, package_id, addon_name, branch_code, unit_type, start_date, end_date, total_credits, used_credits, price_paid, status)
         VALUES (?, 'c3', 'pkg-ad-towel-01m', 'Gói Khăn Tập Không Giới Hạn - 1 tháng', 'CS01', 'DAYS', ?, ?, 0, 0, 150000, 'ACTIVE')`,
        [m2.id, fmtYmd(today), fmtYmd(end30)]
      ).catch(() => {});
    }
  }
}

// Đây là code để đảm bảo hệ thống bảng MySQL đã sẵn sàng và tự động nạp dữ liệu mẫu ban đầu nếu database đang trống
// Cách code hoạt động: Chạy init_mysql.sql tạo bảng nếu chưa có, nâng cấp các cột còn thiếu của bảng members/packages/contracts/addons và tự động seed nếu bảng trống
async function ensureMysqlReadyAndSeeded(options = {}) {
  const initSqlPath = options.initSqlPath || DEFAULT_INIT_SQL_PATH;
  await runInitSql(initSqlPath);

  let conn = null;
  try {
    conn = await createServerConnection({
      database: MYSQL_CONFIG.database,
      multipleStatements: false
    });
    await ensureMembersAppAccountColumns(conn);
    await ensureExtendedGymSchemaAndSeed(conn);
    await ensureAuditLogsSchemaAndSeed(conn);
    const [[brRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM branches');
    const [[stRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM staff_accounts');
    const branchCount = Number(brRow?.cnt || 0);
    const staffCount = Number(stRow?.cnt || 0);

    if (branchCount === 0 || staffCount === 0) {
      await conn.end().catch(() => {});
      conn = null;
      const seeded = await seedMysqlDatabase(options);
      return { ready: true, autoSeeded: true, counts: seeded.counts };
    }

    const counts = await fetchTableCounts(conn);
    return { ready: true, autoSeeded: false, counts };
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
}

// Đây là code để kiểm tra kết nối MySQL và đếm số bản ghi hiện tại (--verify-only)
// Cách code hoạt động: Mở kết nối tới gays_station_db và truy vấn COUNT(*) cho toàn bộ 14 bảng mà không ghi dữ liệu
async function verifyOnlyMysqlDatabase() {
  let conn = null;
  try {
    conn = await createServerConnection({
      database: MYSQL_CONFIG.database,
      multipleStatements: false
    });
    const counts = await fetchTableCounts(conn);
    return { success: true, database: MYSQL_CONFIG.database, counts };
  } catch (err) {
    throw new Error(formatMysqlError(err, MYSQL_CONFIG));
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
}

// Đây là code để in bảng thống kê bản ghi từng bảng ra console bằng ký tự ASCII sạch
// Cách code hoạt động: Hiển thị tên 14 bảng và số dòng tương ứng sau khi nạp hoặc kiểm tra
function printSummary(counts, modeLabel) {
  console.log('================================================================');
  console.log(`   GAYS STATION MYSQL (${MYSQL_CONFIG.database}) - ${modeLabel}`);
  console.log('================================================================');
  for (const table of TABLE_NAMES_ORDER) {
    const padded = table.padEnd(24, ' ');
    console.log(`  [OK] ${padded}: ${counts[table]} ban ghi`);
  }
  console.log('================================================================');
}

if (require.main === module) {
  const isVerifyOnly = process.argv.includes('--verify-only');
  (async () => {
    try {
      if (isVerifyOnly) {
        const res = await verifyOnlyMysqlDatabase();
        printSummary(res.counts, 'KIEM TRA KET NOI & BAN GHI');
      } else {
        const res = await seedMysqlDatabase();
        printSummary(res.counts, 'NAP DU LIEU MAU THANH CONG');
      }
      process.exit(0);
    } catch (err) {
      console.error(err.message);
      process.exit(1);
    }
  })();
}

module.exports = {
  TABLE_NAMES_ORDER,
  SEED_STAFF_ACCOUNTS,
  validateSeedDataObject,
  runInitSql,
  seedMysqlDatabase,
  ensureMembersAppAccountColumns,
  ensureExtendedGymSchemaAndSeed,
  ensureMysqlReadyAndSeeded,
  verifyOnlyMysqlDatabase,
  toSqlDate,
  toSqlTime,
  toSqlDateTime,
  parseClassSchedules,
  normalizeMembers
};
