// Đây là code để quản lý toàn bộ tầng truy vấn và giao dịch MySQL (XAMPP gays_station_db) duy nhất cho hệ thống Node.js
// Cách code hoạt động: Sử dụng mysql2/promise Pool thực hiện SELECT đồng bộ sang định dạng đối tượng chuẩn cho Web Quản trị (/project/*), API (/api/*) và App Hội viên (/home), đồng thời bọc mọi thao tác ghi trong BEGIN/COMMIT/ROLLBACK bảo toàn ràng buộc khóa ngoại

const {
  getPool,
  formatMysqlError,
  isMysqlConnectionError,
  hashPasswordDeterministic,
  verifyPasswordHash
} = require('../config/mysql');
const {
  toSqlDate,
  toSqlTime,
  toSqlDateTime,
  parseClassSchedules
} = require('../database/seed_mysql');

// Đây là code để format đối tượng Date sang chuỗi ngày Việt Nam dd/mm/yyyy
// Cách code hoạt động: Đệm số 0 cho ngày và tháng thành định dạng 2 chữ số
function formatDateVi(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// Đây là code để format đối tượng Date sang chuỗi giờ hh:mm:ss
// Cách code hoạt động: Lấy giờ, phút, giây dạng 24h có đệm số 0
function formatTime24(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// Đây là code để xác định ca trực hiện tại từ giờ trong ngày
// Cách code hoạt động: 06:00-13:59 -> morning, 14:00-21:59 -> afternoon, còn lại -> evening
function detectShiftFromDate(d = new Date()) {
  const h = d.getHours();
  if (h >= 14 && h < 22) {
    return { shift: 'afternoon', shiftName: 'Ca Chiều (14:00 – 22:00)' };
  }
  if (h >= 22 || h < 6) {
    return { shift: 'evening', shiftName: 'Ca Tối (22:00 – 06:00)' };
  }
  return { shift: 'morning', shiftName: 'Ca Sáng (06:00 – 14:00)' };
}

// Đây là code để tính số ngày mặc định cho một tên hoặc loại gói tập
// Cách code hoạt động: Dùng để tính ngày hết hạn dự kiến khi tạo hợp đồng từ gói tập
function inferDaysFromPackageName(name, type, fallbackDays) {
  if (fallbackDays) return Number(fallbackDays);
  const lower = String(name || '').toLowerCase();
  if (lower.includes('12 tháng')) return 365;
  if (lower.includes('6 tháng')) return 180;
  if (lower.includes('3 + 1') || lower.includes('4 tháng')) return 120;
  if (type === 'service') return 60;
  return 30;
}

// Đây là code để thực thi một khối lệnh SQL trong giao dịch MySQL an toàn (BEGIN / COMMIT / ROLLBACK)
// Cách code hoạt động: Mượn 1 connection từ Pool, gọi beginTransaction(), chạy callback async, commit nếu thành công hoặc rollback ngay lập tức nếu có bất kỳ lỗi nào
async function withTransaction(workFn) {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await workFn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

// Đây là code để tạo thông báo lỗi nghiệp vụ có gắn tên trường dữ liệu (field) và mã HTTP
// Cách code hoạt động: Gắn statusCode và field vào Error để lớp API trả về JSON thống nhất
function createFieldError(statusCode, field, message, code = 'VALIDATION_ERROR') {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.field = field || null;
  err.code = code;
  return err;
}

// Đây là code để chuẩn hóa lỗi MySQL phát sinh trong thao tác CRUD thành lỗi phản hồi cho người dùng
// Cách code hoạt động: Phân biệt lỗi kết nối XAMPP (503), lỗi khóa ngoại ER_NO_REFERENCED_ROW / ER_ROW_IS_REFERENCED (400), trùng mã ER_DUP_ENTRY (400)
function normalizeRepoError(err, fallbackField = null) {
  if (err && err.statusCode) return err;
  if (isMysqlConnectionError(err)) {
    const wrapped = new Error(formatMysqlError(err));
    wrapped.statusCode = 503;
    wrapped.code = err.code || 'MYSQL_CONNECTION_ERROR';
    return wrapped;
  }
  const code = String(err?.code || '');
  if (code === 'ER_NO_REFERENCED_ROW_2' || code === 'ER_NO_REFERENCED_ROW') {
    return createFieldError(
      400,
      fallbackField || 'referenceId',
      'Dữ liệu tham chiếu không tồn tại trong Cơ sở dữ liệu MySQL (đã hoàn tác giao dịch an toàn).',
      code
    );
  }
  if (code === 'ER_ROW_IS_REFERENCED_2' || code === 'ER_ROW_IS_REFERENCED') {
    return createFieldError(
      400,
      fallbackField || 'id',
      'Không thể xóa bản ghi vì đang được tham chiếu ở bảng khác trong MySQL (đã hoàn tác giao dịch an toàn).',
      code
    );
  }
  if (code === 'ER_DUP_ENTRY') {
    return createFieldError(
      400,
      fallbackField || 'code',
      'Mã định danh hoặc số điện thoại này đã tồn tại trong Cơ sở dữ liệu MySQL!',
      code
    );
  }
  return err;
}

// Đây là code để tìm chi nhánh trong bảng branches theo tên, mã hoặc short_code
// Cách code hoạt động: Dùng trong các giao dịch tạo hội viên, hợp đồng, lớp học, lịch hẹn để gắn branch_id hợp lệ
async function resolveBranchRow(conn, branchNameOrCode, branchCodeHint) {
  const cleanName = branchNameOrCode ? String(branchNameOrCode).trim() : '';
  const cleanCode = branchCodeHint ? String(branchCodeHint).trim() : '';
  if (cleanName) {
    const [byName] = await conn.query(
      'SELECT id, code, short_code, name, address, phone, manager FROM branches WHERE name = ? OR id = ? OR code = ? LIMIT 1',
      [cleanName, cleanName, cleanName]
    );
    if (byName.length > 0) return byName[0];
  }
  if (cleanCode) {
    const [byCode] = await conn.query(
      'SELECT id, code, short_code, name, address, phone, manager FROM branches WHERE short_code = ? OR code = ? LIMIT 1',
      [cleanCode, cleanCode]
    );
    if (byCode.length > 0) return byCode[0];
  }
  const [fallback] = await conn.query(
    'SELECT id, code, short_code, name, address, phone, manager FROM branches ORDER BY is_headquarters DESC, id ASC LIMIT 1'
  );
  if (fallback.length === 0) {
    throw createFieldError(400, 'branch', 'Hệ thống chưa có dữ liệu chi nhánh nào trong MySQL.');
  }
  return fallback[0];
}

// Đây là code để tải toàn bộ ảnh chụp dữ liệu thời gian thực từ 14 bảng MySQL của gays_station_db
// Cách code hoạt động: Chạy các câu SELECT song song qua Promise.all và ánh xạ về cùng cấu trúc đối tượng cho Admin CMS và App Hội viên
async function loadDbSnapshot() {
  try {
    const pool = getPool();
    const [
      [branchRows],
      [staffRows],
      [pkgRows],
      [memberRows],
      [contractRows],
      [classRows],
      [scheduleRows],
      [enrollRows],
      [voucherRows],
      [notifRows],
      [bookingRows],
      [checkinRows],
      [txRows],
      [handoverRows]
    ] = await Promise.all([
      pool.query('SELECT * FROM branches ORDER BY is_headquarters DESC, id ASC'),
      pool.query('SELECT * FROM staff_accounts ORDER BY quick_login_code ASC'),
      pool.query('SELECT * FROM membership_packages ORDER BY created_at ASC, id ASC'),
      pool.query('SELECT * FROM members ORDER BY is_primary DESC, joined_date DESC, id ASC'),
      pool.query('SELECT * FROM contracts ORDER BY start_date DESC, created_at DESC, id ASC'),
      pool.query('SELECT * FROM classes ORDER BY id ASC'),
      pool.query('SELECT * FROM class_schedules ORDER BY class_id ASC, id ASC'),
      pool.query('SELECT * FROM class_enrollments'),
      pool.query('SELECT * FROM vouchers ORDER BY id ASC'),
      pool.query('SELECT * FROM notifications ORDER BY notified_at DESC, created_at DESC, id ASC'),
      pool.query('SELECT * FROM bookings ORDER BY booking_date DESC, start_time DESC, id ASC'),
      pool.query('SELECT * FROM checkins ORDER BY checkin_date DESC, checkin_time DESC, id ASC'),
      pool.query('SELECT * FROM cash_transactions ORDER BY occurred_at DESC, id ASC'),
      pool.query('SELECT * FROM handover_records ORDER BY recorded_at DESC, handover_date DESC, id DESC')
    ]);

    const enrolledByClass = new Map();
    for (const er of enrollRows) {
      if (!enrolledByClass.has(er.class_id)) enrolledByClass.set(er.class_id, []);
      enrolledByClass.get(er.class_id).push(er.member_id);
    }

    const schedulesByClass = new Map();
    for (const sc of scheduleRows) {
      if (!schedulesByClass.has(sc.class_id)) schedulesByClass.set(sc.class_id, []);
      schedulesByClass.get(sc.class_id).push({
        id: sc.id,
        dayOfWeek: sc.day_of_week,
        dayLabel: sc.day_label,
        startTime: String(sc.start_time || '').slice(0, 5),
        endTime: String(sc.end_time || '').slice(0, 5),
        shift: sc.shift
      });
    }

    return {
      branches: branchRows.map((b) => ({
        id: b.id,
        code: b.code,
        shortCode: b.short_code,
        name: b.name,
        address: b.address,
        phone: b.phone,
        manager: b.manager,
        isHeadquarters: Boolean(b.is_headquarters),
        isActive: Boolean(b.is_active)
      })),
      staffAccounts: staffRows.map((s) => ({
        id: s.id,
        username: s.username,
        quickLoginCode: s.quick_login_code,
        aliases: (() => {
          try { return JSON.parse(s.aliases_json || '[]'); } catch { return []; }
        })(),
        fullName: s.full_name,
        role: s.role,
        roleLabel: s.role_label,
        allowedShifts: String(s.allowed_shifts || 'morning').split(','),
        branchId: s.branch_id,
        branch: s.branch_scope_label,
        avatarText: s.avatar_text
      })),
      users: memberRows.map((u) => ({
        id: u.id,
        memberId: u.member_code,
        sourceMemberId: u.source_member_id,
        oldMemberId: u.old_member_id,
        fullName: u.full_name,
        role: u.role,
        phoneNumber: u.phone_number,
        secondaryPhone: u.secondary_phone || '',
        email: u.email,
        gender: u.gender,
        birthDate: u.birth_date_display || '01/01/2000',
        idCard: u.id_card || '',
        height: u.height_cm,
        weight: u.weight_kg !== null ? Number(u.weight_kg) : 52,
        address: u.address || '',
        branchId: u.branch_id,
        branch: u.branch_name,
        points: Number(u.points || 0),
        status: u.status,
        joinedDate: u.joined_date_display || '05/10/2026',
        dependents: u.dependents || 'Chưa có người phụ thuộc',
        isPrimary: Boolean(u.is_primary)
      })),
      packages: pkgRows.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        type: p.type,
        price: Number(p.price || 0),
        durationDays: p.duration_days,
        sessionCount: p.session_count,
        durationText: p.duration_text,
        timeSlot: p.time_slot || '00:00 - 23:59',
        perks: p.perks || '',
        trainingBranchDesc: p.training_branch_desc || '',
        isActive: Boolean(p.is_active)
      })),
      contracts: contractRows.map((c) => ({
        id: c.id,
        code: c.code,
        memberId: c.member_id,
        memberName: c.member_name,
        packageId: c.package_id,
        packageName: c.package_name,
        type: c.type,
        price: Number(c.total_price || 0),
        paidAmount: Number(c.paid_amount || 0),
        remainingDebt: Number(c.remaining_debt || 0),
        startDate: c.start_date_display,
        endDate: c.end_date_display,
        totalDays: c.total_days,
        workedDays: c.worked_days,
        remainingDays: c.remaining_days,
        totalSessions: c.total_sessions,
        workedSessions: c.worked_sessions,
        remainingSessions: c.remaining_sessions,
        branchId: c.branch_id,
        branchCode: c.branch_code,
        branch: c.branch_name,
        shift: c.shift,
        status: c.status
      })),
      classes: classRows.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        instructor: c.instructor,
        room: c.room,
        schedule: c.schedule_summary,
        timeSlot: c.time_slot,
        shift: c.shift,
        branchId: c.branch_id,
        branch: c.branch_name,
        currentSlots: Number(c.current_slots || 0),
        maxSlots: Number(c.max_slots || 25),
        enrolledMembers: enrolledByClass.get(c.id) || [],
        schedules: schedulesByClass.get(c.id) || [],
        isActive: Boolean(c.is_active)
      })),
      vouchers: voucherRows.map((v) => ({
        id: v.id,
        code: v.code,
        title: v.title,
        discountType: v.discount_type,
        discountValue: Number(v.discount_value || 0),
        minOrderAmount: Number(v.min_order_amount || 0),
        expiryDate: v.expiry_date_display,
        remainingQuantity: Number(v.remaining_quantity || 0),
        description: v.description || '',
        isActive: Boolean(v.is_active)
      })),
      notifications: notifRows.map((n) => ({
        id: n.id,
        category: n.category,
        title: n.title,
        content: n.content,
        target: n.target,
        targetMemberId: n.target_member_id,
        time: n.time_display,
        isRead: Boolean(n.is_read)
      })),
      bookings: bookingRows.map((bk) => ({
        id: bk.id,
        memberId: bk.member_id,
        memberName: bk.member_name,
        branchId: bk.branch_id,
        branch: bk.branch_name,
        type: bk.type,
        title: bk.title,
        date: bk.date_display,
        startTime: String(bk.start_time || '').slice(0, 5),
        notes: bk.notes || '',
        status: bk.status
      })),
      checkins: checkinRows.map((chk) => ({
        id: chk.id,
        memberId: chk.member_id,
        memberName: chk.member_name,
        branchId: chk.branch_id,
        branch: chk.branch_name,
        date: chk.date_display,
        time: String(chk.checkin_time || '').slice(0, 5),
        type: chk.type
      })),
      transactions: txRows.map((t) => ({
        id: t.id,
        code: t.transaction_code,
        timestamp: t.occurred_at ? toSqlDateTime(t.occurred_at instanceof Date ? `${t.occurred_at.toISOString().slice(0, 10)} ${t.occurred_at.toTimeString().slice(0, 8)}` : String(t.occurred_at)) : `${t.transaction_date} ${t.transaction_time}`,
        time: String(t.transaction_time || '').slice(0, 8),
        date: t.date_display,
        branchId: t.branch_id,
        branchCode: t.branch_code,
        branch: t.branch_name,
        shift: t.shift,
        shiftName: t.shift_name,
        member: t.member_name,
        memberName: t.member_name,
        memberCode: t.member_code || t.member_id || '',
        contractId: t.contract_id,
        packageId: t.package_id,
        packageName: t.package_name || 'Gói tập',
        description: t.description,
        paymentMethod: t.payment_method,
        amount: Number(t.amount || 0),
        cashier: t.cashier_name
      })),
      handovers: handoverRows.map((h) => ({
        id: h.id,
        handoverCode: h.handover_code,
        createdAt: h.recorded_at ? new Date(h.recorded_at).toISOString() : new Date().toISOString(),
        timestamp: h.timestamp_display,
        date: h.date_display,
        branchId: h.branch_id,
        branchCode: h.branch_code,
        branch: h.branch_name,
        shift: h.shift,
        shiftName: h.shift_name,
        openingCash: Number(h.opening_cash || 0),
        totalCashInShift: Number(h.total_cash_in_shift || 0),
        totalBankInShift: Number(h.total_bank_in_shift || 0),
        expectedEndingCash: Number(h.expected_ending_cash || 0),
        actualEndingCash: Number(h.actual_ending_cash || 0),
        difference: Number(h.difference || 0),
        notes: h.notes || '',
        handoverStaff: h.handover_staff_name,
        receivingStaff: h.receiving_staff_name,
        status: h.status,
        transactions: (() => {
          try { return JSON.parse(h.transactions_snapshot || '[]'); } catch { return []; }
        })()
      }))
    };
  } catch (err) {
    throw normalizeRepoError(err);
  }
}

// Đây là code để lọc danh sách hội viên trực tiếp từ MySQL phục vụ GET /api/users
// Cách code hoạt động: Nạp snapshot từ MySQL và lọc theo q, status, role
async function listMembers(filters = {}) {
  const db = await loadDbSnapshot();
  let users = db.users;
  const { q, status, role } = filters;
  if (q) {
    const keyword = String(q).toLowerCase().trim();
    users = users.filter((u) =>
      (u.fullName && u.fullName.toLowerCase().includes(keyword)) ||
      (u.phoneNumber && u.phoneNumber.includes(keyword)) ||
      (u.email && u.email.toLowerCase().includes(keyword)) ||
      (u.memberId && u.memberId.toLowerCase().includes(keyword))
    );
  }
  if (status) users = users.filter((u) => u.status === status);
  if (role) users = users.filter((u) => u.role === role);
  return users;
}

// Đây là code để tìm một hội viên duy nhất theo ID hoặc member_code từ MySQL
// Cách code hoạt động: Dùng cho GET /api/users/:id và khôi phục phiên hội viên
async function getMemberById(idOrCode) {
  const db = await loadDbSnapshot();
  return db.users.find((u) => u.id === idOrCode || u.memberId === idOrCode) || null;
}

// Đây là code để thêm mới một hội viên vào bảng members trong giao dịch MySQL
// Cách code hoạt động: Kiểm tra SĐT/Email trùng, băm mật khẩu scrypt, chèn vào MySQL và hoàn tác nếu vi phạm ràng buộc
async function createMemberTx(payload) {
  const { fullName, phoneNumber, email, branch, gender, birthDate, idCard, height, weight, address, role, secondaryPhone, dependents, password } = payload;

  if (!fullName || !String(fullName).trim()) {
    throw createFieldError(400, 'fullName', 'Vui lòng nhập đầy đủ họ tên hội viên (*)');
  }
  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw createFieldError(400, 'phoneNumber', 'Vui lòng nhập số điện thoại (*)');
  }
  const cleanPhone = String(phoneNumber).trim();
  if (cleanPhone.length < 10 || !/^\d+$/.test(cleanPhone)) {
    throw createFieldError(400, 'phoneNumber', 'Số điện thoại phải gồm ít nhất 10 chữ số!');
  }
  if (!email || !String(email).trim() || !String(email).includes('@')) {
    throw createFieldError(400, 'email', 'Vui lòng nhập địa chỉ Email hợp lệ (*)');
  }
  if (!branch || !String(branch).trim()) {
    throw createFieldError(400, 'branch', 'Vui lòng chọn chi nhánh phòng tập (*)');
  }

  const numHeight = height !== undefined && height !== '' ? Number(height) : 165;
  const numWeight = weight !== undefined && weight !== '' ? Number(weight) : 52;
  if (isNaN(numHeight) || numHeight < 0) {
    throw createFieldError(400, 'height', 'Chiều cao không được là số âm hoặc ký tự không hợp lệ!');
  }
  if (isNaN(numWeight) || numWeight < 0) {
    throw createFieldError(400, 'weight', 'Cân nặng không được là số âm hoặc ký tự không hợp lệ!');
  }

  try {
    return await withTransaction(async (conn) => {
      const cleanEmail = String(email).trim();
      const [dupRows] = await conn.query(
        'SELECT id, phone_number, email FROM members WHERE phone_number = ? OR LOWER(email) = LOWER(?) LIMIT 1',
        [cleanPhone, cleanEmail]
      );
      if (dupRows.length > 0) {
        const field = dupRows[0].phone_number === cleanPhone ? 'phoneNumber' : 'email';
        throw createFieldError(400, field, 'Số điện thoại hoặc Email này đã tồn tại trong hệ thống!');
      }

      const br = await resolveBranchRow(conn, branch);
      const newMemberId = 'HV-' + String(Date.now()).slice(-6);
      const joinedDisplay = formatDateVi(new Date());
      const birthDisplay = (birthDate && String(birthDate).trim()) || '01/01/2000';
      const passwordHash = hashPasswordDeterministic(password || '123456', newMemberId);

      await conn.execute(
        `INSERT INTO members
          (id, member_code, source_member_id, old_member_id, full_name, role, phone_number, secondary_phone, email, gender,
           birth_date, birth_date_display, id_card, height_cm, weight_kg, address, branch_id, branch_name, points,
           password_hash, status, joined_date, joined_date_display, dependents, is_primary)
         VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 100, ?, 'active', ?, ?, ?, 0)`,
        [
          newMemberId,
          newMemberId,
          newMemberId,
          String(fullName).trim(),
          role || 'member',
          cleanPhone,
          secondaryPhone || null,
          cleanEmail,
          gender || 'female',
          toSqlDate(birthDisplay, null),
          birthDisplay,
          idCard || null,
          numHeight,
          numWeight,
          address || 'TP. Hồ Chí Minh',
          br.id,
          br.name,
          passwordHash,
          toSqlDate(joinedDisplay),
          joinedDisplay,
          dependents || 'Chưa có người phụ thuộc'
        ]
      );

      return {
        id: newMemberId,
        memberId: newMemberId,
        oldMemberId: null,
        fullName: String(fullName).trim(),
        role: role || 'member',
        phoneNumber: cleanPhone,
        secondaryPhone: secondaryPhone || '',
        email: cleanEmail,
        gender: gender || 'female',
        birthDate: birthDisplay,
        idCard: idCard || '',
        height: numHeight,
        weight: numWeight,
        address: address || 'TP. Hồ Chí Minh',
        branch: br.name,
        points: 100,
        status: 'active',
        joinedDate: joinedDisplay,
        dependents: dependents || 'Chưa có người phụ thuộc',
        isPrimary: false
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'phoneNumber');
  }
}

// Đây là code để cập nhật hồ sơ hội viên trong bảng members MySQL
// Cách code hoạt động: Kiểm tra các trường bắt buộc, chống trùng SĐT/Email với hội viên khác, cập nhật bản ghi trong giao dịch MySQL
async function updateMemberTx(id, payload) {
  const { fullName, phoneNumber, email, branch, gender, birthDate, idCard, height, weight, address, status, role, points, dependents } = payload;

  if (!fullName || !String(fullName).trim()) {
    throw createFieldError(400, 'fullName', 'Vui lòng nhập đầy đủ tên khách hàng (*)');
  }
  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw createFieldError(400, 'phoneNumber', 'Vui lòng nhập số điện thoại (*)');
  }
  const cleanPhone = String(phoneNumber).trim();
  if (cleanPhone.length < 10 || !/^\d+$/.test(cleanPhone)) {
    throw createFieldError(400, 'phoneNumber', 'Dữ liệu số điện thoại không hợp lệ, vui lòng kiểm tra lại!');
  }
  if (!email || !String(email).trim() || !String(email).includes('@')) {
    throw createFieldError(400, 'email', 'Email không đúng định dạng (ví dụ: example@domain.com)');
  }
  if (!branch || !String(branch).trim()) {
    throw createFieldError(400, 'branch', 'Vui lòng chọn chi nhánh (*)');
  }

  try {
    return await withTransaction(async (conn) => {
      const [existingRows] = await conn.query(
        'SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1',
        [id, id]
      );
      if (existingRows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông tin hội viên cần cập nhật!');
      }
      const existing = existingRows[0];

      const cleanEmail = String(email).trim();
      const [conflictRows] = await conn.query(
        'SELECT id, phone_number FROM members WHERE id <> ? AND (phone_number = ? OR LOWER(email) = LOWER(?)) LIMIT 1',
        [existing.id, cleanPhone, cleanEmail]
      );
      if (conflictRows.length > 0) {
        const field = conflictRows[0].phone_number === cleanPhone ? 'phoneNumber' : 'email';
        throw createFieldError(400, field, 'Số điện thoại hoặc Email này đã tồn tại trong hệ thống!');
      }

      const br = await resolveBranchRow(conn, branch);
      const nextBirthDisplay = birthDate !== undefined ? birthDate : existing.birth_date_display;
      const nextHeight = height !== undefined && height !== '' ? Number(height) : existing.height_cm;
      const nextWeight = weight !== undefined && weight !== '' ? Number(weight) : Number(existing.weight_kg || 52);

      if (isNaN(Number(nextHeight)) || Number(nextHeight) < 0) {
        throw createFieldError(400, 'height', 'Chiều cao không được là số âm!');
      }
      if (isNaN(Number(nextWeight)) || Number(nextWeight) < 0) {
        throw createFieldError(400, 'weight', 'Cân nặng không được là số âm!');
      }

      await conn.execute(
        `UPDATE members
         SET full_name = ?, phone_number = ?, email = ?, branch_id = ?, branch_name = ?,
             gender = ?, birth_date = ?, birth_date_display = ?, id_card = ?,
             height_cm = ?, weight_kg = ?, address = ?, status = ?, role = ?, points = ?, dependents = ?
         WHERE id = ?`,
        [
          String(fullName).trim(),
          cleanPhone,
          cleanEmail,
          br.id,
          br.name,
          gender !== undefined ? gender : existing.gender,
          nextBirthDisplay ? toSqlDate(nextBirthDisplay, null) : existing.birth_date,
          nextBirthDisplay,
          idCard !== undefined ? idCard : existing.id_card,
          nextHeight,
          nextWeight,
          address !== undefined ? address : existing.address,
          status !== undefined ? status : existing.status,
          role !== undefined ? role : existing.role,
          points !== undefined ? Number(points) : existing.points,
          dependents !== undefined ? dependents : existing.dependents,
          existing.id
        ]
      );

      return await getMemberById(existing.id);
    });
  } catch (err) {
    throw normalizeRepoError(err, 'phoneNumber');
  }
}

// Đây là code để khóa hoặc mở khóa trạng thái hội viên trong MySQL
// Cách code hoạt động: Bảo vệ tài khoản Quản trị Master NGUYỄN NGỌC LIÊN không bị khóa, đảo ngược active <-> blocked
async function toggleLockMemberTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông tin hội viên!');
      }
      const user = rows[0];
      if (user.id === 'WTDCC00197642' || user.role === 'admin') {
        throw createFieldError(403, 'id', 'Không thể khóa tài khoản Quản trị viên Master NGUYỄN NGỌC LIÊN!');
      }
      const nextStatus = user.status === 'active' ? 'blocked' : 'active';
      await conn.execute('UPDATE members SET status = ? WHERE id = ?', [nextStatus, user.id]);
      return {
        id: user.id,
        memberId: user.member_code,
        fullName: user.full_name,
        status: nextStatus
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để xóa hội viên khỏi bảng members trong giao dịch MySQL
// Cách code hoạt động: Chặn xóa Admin Master, thực hiện DELETE trong transaction và rollback nếu hội viên còn hợp đồng tham chiếu
async function deleteMemberTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông tin hội viên cần xóa!');
      }
      const user = rows[0];
      if (user.id === 'WTDCC00197642' || user.role === 'admin') {
        throw createFieldError(403, 'id', 'Không thể xóa tài khoản Quản trị viên Master NGUYỄN NGỌC LIÊN!');
      }
      await conn.execute('DELETE FROM members WHERE id = ?', [user.id]);
      return {
        id: user.id,
        memberId: user.member_code,
        fullName: user.full_name
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để xác thực đăng nhập hội viên qua MySQL (SĐT và mật khẩu scrypt)
// Cách code hoạt động: Truy vấn bảng members theo phone_number, kiểm tra hash scrypt bằng verifyPasswordHash và kiểm tra trạng thái khóa
async function authenticateMemberTx(phoneNumber, password) {
  if (!phoneNumber || !password) {
    throw createFieldError(400, 'phoneNumber', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM members WHERE phone_number = ? LIMIT 1',
      [String(phoneNumber).trim()]
    );
    if (rows.length === 0 || !verifyPasswordHash(password, rows[0].password_hash)) {
      throw createFieldError(401, 'password', 'Số điện thoại hoặc mật khẩu không chính xác!');
    }
    const u = rows[0];
    if (u.status === 'blocked') {
      throw createFieldError(403, 'phoneNumber', 'Tài khoản của bạn đã bị khóa tạm thời. Vui lòng liên hệ ban quản lý!');
    }
    return await getMemberById(u.id);
  } catch (err) {
    throw normalizeRepoError(err, 'phoneNumber');
  }
}

// Đây là code để đổi mật khẩu hội viên trong MySQL
// Cách code hoạt động: Kiểm tra mật khẩu cũ bằng verifyPasswordHash, ràng buộc >= 6 ký tự, không trùng mật khẩu cũ và cập nhật hash mới
async function changeMemberPasswordTx(memberId, oldPassword, newPassword, confirmPassword) {
  if (!oldPassword || !newPassword || !confirmPassword) {
    throw createFieldError(400, 'oldPassword', 'Vui lòng nhập đầy đủ thông tin mật khẩu!');
  }
  if (String(newPassword).length < 6) {
    throw createFieldError(400, 'newPassword', 'Mật khẩu mới phải có ít nhất 6 ký tự!');
  }
  if (newPassword === oldPassword) {
    throw createFieldError(400, 'newPassword', 'Mật khẩu mới không được trùng với mật khẩu cũ!');
  }
  if (newPassword !== confirmPassword) {
    throw createFieldError(400, 'confirmPassword', 'Mật khẩu nhập lại không khớp!');
  }
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT id, password_hash FROM members WHERE id = ? LIMIT 1', [memberId]);
      if (rows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy tài khoản hội viên!');
      }
      if (!verifyPasswordHash(oldPassword, rows[0].password_hash)) {
        throw createFieldError(400, 'oldPassword', 'Mật khẩu hiện tại không chính xác!');
      }
      const nextHash = hashPasswordDeterministic(newPassword, rows[0].id);
      await conn.execute('UPDATE members SET password_hash = ? WHERE id = ?', [nextHash, rows[0].id]);
      return { success: true };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'oldPassword');
  }
}

// Đây là code để thêm mới, cập nhật và xóa gói tập trong bảng membership_packages MySQL
// Cách code hoạt động: Kiểm tra trường bắt buộc, giá dương, chống trùng mã gói và cập nhật trong transaction
async function createPackageTx(payload) {
  const { name, code, type, price, durationText, durationDays, sessionCount, perks, trainingBranchDesc } = payload;
  if (!name || !code || price === undefined || price === null || price === '') {
    throw createFieldError(400, 'name', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  const numPrice = Number(price);
  if (isNaN(numPrice) || numPrice <= 0) {
    throw createFieldError(400, 'price', 'Dữ liệu số không hợp lệ, vui lòng kiểm tra lại!');
  }
  try {
    return await withTransaction(async (conn) => {
      const cleanCode = String(code).trim().toUpperCase();
      const [dup] = await conn.query('SELECT id FROM membership_packages WHERE UPPER(code) = ? OR LOWER(name) = LOWER(?) LIMIT 1', [cleanCode, String(name).trim()]);
      if (dup.length > 0) {
        throw createFieldError(400, 'code', 'Mã định danh hoặc tên gói tập này đã tồn tại, vui lòng nhập mã khác!');
      }
      const id = 'pkg-' + Date.now();
      const durDays = durationDays ? Number(durationDays) : (type === 'service' ? null : 30);
      const sesCount = sessionCount ? Number(sessionCount) : null;
      const durTxt = durationText || (sesCount ? `${sesCount} buổi huấn luyện` : `${durDays || 30} ngày`);
      const perksTxt = perks || 'Tập tại tất cả chi nhánh, tủ đồ cá nhân';
      const branchTxt = trainingBranchDesc || 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.';
      const timeSlot = type === 'service' ? 'Linh hoạt theo lịch hẹn' : '00:00 - 23:59';

      await conn.execute(
        `INSERT INTO membership_packages
          (id, code, name, type, price, duration_days, session_count, duration_text, time_slot, perks, training_branch_desc, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [id, cleanCode, String(name).trim(), type || 'membership', numPrice, durDays, sesCount, durTxt, timeSlot, perksTxt, branchTxt]
      );
      return {
        id,
        code: cleanCode,
        name: String(name).trim(),
        type: type || 'membership',
        price: numPrice,
        durationDays: durDays,
        sessionCount: sesCount,
        durationText: durTxt,
        timeSlot,
        perks: perksTxt,
        trainingBranchDesc: branchTxt,
        isActive: true
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function updatePackageTx(id, payload) {
  const { name, code, type, price, durationText, durationDays, sessionCount, perks, isActive } = payload;
  if (!name || !code || price === undefined || price === null) {
    throw createFieldError(400, 'name', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  const numPrice = Number(price);
  if (isNaN(numPrice) || numPrice <= 0) {
    throw createFieldError(400, 'price', 'Dữ liệu số không hợp lệ, vui lòng kiểm tra lại!');
  }
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy gói tập cần cập nhật!');
      }
      const existing = rows[0];
      const cleanCode = String(code).trim().toUpperCase();
      const [dup] = await conn.query('SELECT id FROM membership_packages WHERE id <> ? AND UPPER(code) = ? LIMIT 1', [id, cleanCode]);
      if (dup.length > 0) {
        throw createFieldError(400, 'code', 'Mã định danh này đã tồn tại, vui lòng nhập mã khác!');
      }
      await conn.execute(
        `UPDATE membership_packages
         SET code = ?, name = ?, type = ?, price = ?, duration_days = ?, session_count = ?, duration_text = ?, perks = ?, is_active = ?
         WHERE id = ?`,
        [
          cleanCode,
          String(name).trim(),
          type || existing.type,
          numPrice,
          durationDays !== undefined ? durationDays : existing.duration_days,
          sessionCount !== undefined ? sessionCount : existing.session_count,
          durationText || existing.duration_text,
          perks !== undefined ? perks : existing.perks,
          isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
          id
        ]
      );
      return { id, code: cleanCode, name: String(name).trim(), type: type || existing.type, price: numPrice };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function deletePackageTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy gói tập cần xóa!');
      }
      await conn.execute('DELETE FROM membership_packages WHERE id = ?', [id]);
      return { id, name: rows[0].name, code: rows[0].code };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để kiểm tra hợp lệ ngày tháng dd/mm/yyyy
// Cách code hoạt động: Đảm bảo startDate và endDate hợp lệ và ngày kết thúc phải lớn hơn ngày bắt đầu
function parseDateStrict(str) {
  if (!str) return null;
  const parts = String(str).trim().split('/');
  if (parts.length !== 3) return null;
  const d = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const y = parseInt(parts[2], 10);
  if (isNaN(d) || isNaN(m) || isNaN(y) || d < 1 || d > 31 || m < 1 || m > 12 || y < 2000) return null;
  return new Date(y, m - 1, d);
}

// Đây là code để tạo hợp đồng mới và tự động ghi nhật ký giao dịch vào cash_transactions trong 1 giao dịch MySQL
// Cách code hoạt động: Kiểm tra giá trị/ngày hợp lệ, chèn bảng contracts (giữ memberId gốc để khóa ngoại MySQL tự kiểm tra và rollback nếu sai), sau đó chèn cash_transactions nếu paidAmount > 0
async function createContractTx(payload, currentUser) {
  const { code, memberId, memberName, packageName, type, price, paidAmount, startDate, endDate, branch, paymentMethod } = payload;

  if (!code || !memberId || !memberName || !packageName || price === undefined || price === '') {
    throw createFieldError(400, 'code', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }

  const numPrice = Number(price);
  const numPaid = Number(paidAmount) || 0;
  if (isNaN(numPrice) || numPrice < 0 || numPaid < 0) {
    throw createFieldError(400, 'price', 'Dữ liệu số không hợp lệ, vui lòng kiểm tra lại!');
  }
  if (numPaid > numPrice) {
    throw createFieldError(400, 'paidAmount', 'Số tiền đã thanh toán không được lớn hơn tổng giá trị hợp đồng!');
  }

  const startDisp = startDate || formatDateVi(new Date());
  const endDisp = endDate || '19/12/2026';
  const dStart = parseDateStrict(startDisp);
  const dEnd = parseDateStrict(endDisp);
  if (!dStart || !dEnd) {
    throw createFieldError(400, 'startDate', 'Định dạng ngày không hợp lệ, vui lòng nhập dạng dd/mm/yyyy!');
  }
  if (dEnd <= dStart) {
    throw createFieldError(400, 'endDate', 'Ngày hết hạn hiệu lực phải sau ngày bắt đầu hiệu lực!');
  }

  try {
    return await withTransaction(async (conn) => {
      const cleanCode = String(code).trim().toUpperCase();
      const [dupRows] = await conn.query('SELECT id FROM contracts WHERE UPPER(code) = ? LIMIT 1', [cleanCode]);
      if (dupRows.length > 0) {
        throw createFieldError(400, 'code', 'Mã định danh này đã tồn tại, vui lòng nhập mã khác!');
      }

      const br = await resolveBranchRow(conn, branch, payload.branchCode);
      const [pkgRows] = await conn.query('SELECT id, type, duration_days, session_count FROM membership_packages WHERE LOWER(name) = LOWER(?) LIMIT 1', [String(packageName).trim()]);
      const pkg = pkgRows[0] || null;
      const finalType = type || (pkg && pkg.type) || 'membership';
      const remainingDebt = Math.max(0, numPrice - numPaid);
      const finalStatus = remainingDebt > 0 ? 'pending_payment' : (payload.status || 'active');
      const now = new Date();
      const shiftInfo = detectShiftFromDate(now);
      const contractShift = payload.shift || shiftInfo.shift;
      const contractId = 'c' + Date.now();
      const totalDays = finalType === 'membership' ? inferDaysFromPackageName(packageName, finalType, pkg?.duration_days) : null;
      const totalSessions = finalType === 'service' ? (pkg?.session_count || 12) : null;

      await conn.execute(
        `INSERT INTO contracts
          (id, code, member_id, member_name, package_id, package_name, type, branch_id, branch_code, branch_name, shift,
           total_price, paid_amount, remaining_debt, start_date, end_date, start_date_display, end_date_display,
           total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, ?, ?)`,
        [
          contractId,
          cleanCode,
          String(memberId).trim(),
          String(memberName).trim(),
          pkg ? pkg.id : null,
          String(packageName).trim(),
          finalType,
          br.id,
          br.short_code || 'CS01',
          br.name,
          contractShift,
          numPrice,
          numPaid,
          remainingDebt,
          toSqlDate(startDisp),
          toSqlDate(endDisp),
          startDisp,
          endDisp,
          totalDays,
          totalDays || 0,
          totalSessions,
          totalSessions || 0,
          finalStatus
        ]
      );

      if (numPaid > 0) {
        const txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
        const dateDisp = formatDateVi(now);
        const timeStr = formatTime24(now);
        const sqlDate = toSqlDate(dateDisp);
        const cashierName = (currentUser && currentUser.fullName) || 'Lê Minh Khôi';
        const method = paymentMethod === 'Tiền mặt' ? 'Tiền mặt' : 'Chuyển khoản';

        await conn.execute(
          `INSERT INTO cash_transactions
            (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
             branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
             contract_id, package_id, package_name, description, payment_method, amount, cashier_account_id, cashier_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            txCode,
            txCode,
            sqlDate,
            timeStr,
            `${sqlDate} ${timeStr}`,
            dateDisp,
            br.id,
            br.short_code || 'CS01',
            br.name,
            contractShift,
            shiftInfo.shiftName,
            String(memberId).trim(),
            String(memberId).trim(),
            String(memberName).trim(),
            contractId,
            pkg ? pkg.id : null,
            String(packageName).trim(),
            `Đăng ký mới hợp đồng ${cleanCode} (${String(packageName).trim()})`,
            method,
            numPaid,
            (currentUser && currentUser.id) || null,
            cashierName
          ]
        );
      }

      return {
        id: contractId,
        code: cleanCode,
        memberId: String(memberId).trim(),
        memberName: String(memberName).trim(),
        type: finalType,
        packageName: String(packageName).trim(),
        price: numPrice,
        paidAmount: numPaid,
        remainingDebt,
        startDate: startDisp,
        endDate: endDisp,
        branch: br.name,
        status: finalStatus
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'memberId');
  }
}

// Đây là code để cập nhật thông tin hợp đồng và công nợ trong MySQL
// Cách code hoạt động: Ràng buộc đã thanh toán <= tổng giá trị, ngày hết hạn > ngày bắt đầu và cập nhật trong giao dịch MySQL
async function updateContractTx(id, payload) {
  const { packageName, price, paidAmount, startDate, endDate, status, branch } = payload;
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM contracts WHERE id = ? OR code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy hợp đồng cần cập nhật!');
      }
      const existing = rows[0];
      const numPrice = price !== undefined ? Number(price) : Number(existing.total_price);
      const numPaid = paidAmount !== undefined ? Number(paidAmount) : Number(existing.paid_amount);

      if (isNaN(numPrice) || numPrice < 0 || isNaN(numPaid) || numPaid < 0) {
        throw createFieldError(400, 'price', 'Số tiền hợp đồng không hợp lệ!');
      }
      if (numPaid > numPrice) {
        throw createFieldError(400, 'paidAmount', 'Số tiền đã thanh toán không được lớn hơn tổng giá trị hợp đồng!');
      }

      const checkStart = startDate || existing.start_date_display;
      const checkEnd = endDate || existing.end_date_display;
      const dS = parseDateStrict(checkStart);
      const dE = parseDateStrict(checkEnd);
      if (dS && dE && dE <= dS) {
        throw createFieldError(400, 'endDate', 'Ngày hết hạn hiệu lực phải sau ngày bắt đầu hiệu lực!');
      }

      const remainingDebt = Math.max(0, numPrice - numPaid);
      let finalStatus = status || existing.status;
      if (remainingDebt > 0) {
        finalStatus = 'pending_payment';
      } else if (remainingDebt === 0 && finalStatus === 'pending_payment') {
        finalStatus = 'active';
      }

      const br = branch ? await resolveBranchRow(conn, branch) : { id: existing.branch_id, name: existing.branch_name };
      const finalPkgName = packageName || existing.package_name;

      await conn.execute(
        `UPDATE contracts
         SET package_name = ?, total_price = ?, paid_amount = ?, remaining_debt = ?,
             start_date = ?, end_date = ?, start_date_display = ?, end_date_display = ?,
             status = ?, branch_id = ?, branch_name = ?
         WHERE id = ?`,
        [
          finalPkgName,
          numPrice,
          numPaid,
          remainingDebt,
          toSqlDate(checkStart),
          toSqlDate(checkEnd),
          checkStart,
          checkEnd,
          finalStatus,
          br.id,
          br.name,
          existing.id
        ]
      );

      return {
        id: existing.id,
        code: existing.code,
        packageName: finalPkgName,
        price: numPrice,
        paidAmount: numPaid,
        remainingDebt,
        startDate: checkStart,
        endDate: checkEnd,
        status: finalStatus,
        branch: br.name
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'price');
  }
}

async function deleteContractTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM contracts WHERE id = ? OR code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy hợp đồng cần xóa!');
      }
      await conn.execute('DELETE FROM contracts WHERE id = ?', [rows[0].id]);
      return { id: rows[0].id, code: rows[0].code };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để thanh toán công nợ hợp đồng từ giao diện Hội viên trong giao dịch MySQL
// Cách code hoạt động: Kiểm tra số tiền thanh toán hợp lệ (<= remaining_debt), cập nhật contracts và ghi nhận cash_transactions đồng bộ
async function payContractDebtTx(contractId, amountInput, paymentMethod, currentMember) {
  const numPay = Number(amountInput);
  if (isNaN(numPay) || numPay <= 0) {
    throw createFieldError(400, 'amount', 'Số tiền thanh toán phải lớn hơn 0!');
  }
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM contracts WHERE id = ? OR code = ? LIMIT 1 FOR UPDATE', [contractId, contractId]);
      if (rows.length === 0) {
        throw createFieldError(404, 'contractId', 'Không tìm thấy hợp đồng cần thanh toán!');
      }
      const c = rows[0];
      const currentDebt = Number(c.remaining_debt || 0);
      if (currentDebt <= 0) {
        throw createFieldError(400, 'amount', 'Hợp đồng này đã thanh toán đầy đủ công nợ!');
      }
      if (numPay > currentDebt) {
        throw createFieldError(400, 'amount', 'Số tiền thanh toán không được vượt quá công nợ còn lại!');
      }

      const nextPaid = Number(c.paid_amount || 0) + numPay;
      const nextDebt = Math.max(0, currentDebt - numPay);
      const nextStatus = nextDebt === 0 ? 'active' : 'pending_payment';

      await conn.execute(
        'UPDATE contracts SET paid_amount = ?, remaining_debt = ?, status = ? WHERE id = ?',
        [nextPaid, nextDebt, nextStatus, c.id]
      );

      const now = new Date();
      const shiftInfo = detectShiftFromDate(now);
      const txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
      const dateDisp = formatDateVi(now);
      const timeStr = formatTime24(now);
      const sqlDate = toSqlDate(dateDisp);
      const method = paymentMethod === 'Tiền mặt' ? 'Tiền mặt' : 'Chuyển khoản';

      await conn.execute(
        `INSERT INTO cash_transactions
          (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
           branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
           contract_id, package_id, package_name, description, payment_method, amount, cashier_name)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          txCode,
          txCode,
          sqlDate,
          timeStr,
          `${sqlDate} ${timeStr}`,
          dateDisp,
          c.branch_id,
          c.branch_code || 'CS01',
          c.branch_name,
          shiftInfo.shift,
          shiftInfo.shiftName,
          c.member_id,
          c.member_id,
          currentMember ? currentMember.fullName : c.member_name,
          c.id,
          c.package_id,
          c.package_name,
          `Thu nợ hợp đồng ${c.code} (${c.package_name})`,
          method,
          numPay,
          'Quầy lễ tân / Cổng Hội viên'
        ]
      );

      return {
        contractId: c.id,
        code: c.code,
        paidAmount: nextPaid,
        remainingDebt: nextDebt,
        status: nextStatus,
        transactionCode: txCode
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'amount');
  }
}

// Đây là code để xử lý đặt mua gói tập trực tiếp từ App Hội viên trong 1 giao dịch MySQL thống nhất
// Cách code hoạt động: Kiểm tra gói tập và mã giảm giá (nếu có), trừ lượt voucher, tạo hợp đồng mới, ghi sổ quỹ nếu thanh toán QR và gửi thông báo cho hội viên
async function createMemberOrderTx({ memberId, packageId, branchName, voucherCode, paymentMethod }) {
  if (!memberId) {
    throw createFieldError(401, 'memberId', 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }
  if (!packageId) {
    throw createFieldError(400, 'packageId', 'Vui lòng chọn gói tập cần đăng ký!');
  }

  try {
    return await withTransaction(async (conn) => {
      const [mRows] = await conn.query('SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1', [memberId, memberId]);
      if (mRows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy hồ sơ hội viên trong hệ thống!');
      }
      const member = mRows[0];

      const [pRows] = await conn.query('SELECT * FROM membership_packages WHERE (id = ? OR code = ?) AND is_active = 1 LIMIT 1', [packageId, packageId]);
      if (pRows.length === 0) {
        throw createFieldError(404, 'packageId', 'Gói tập này hiện không khả dụng!');
      }
      const pkg = pRows[0];

      const br = await resolveBranchRow(conn, branchName || member.branch_name);
      const originalPrice = Number(pkg.price || 0);
      let discount = 0;

      if (voucherCode && String(voucherCode).trim() !== '') {
        const cleanVCode = String(voucherCode).trim().toUpperCase();
        const [vRows] = await conn.query('SELECT * FROM vouchers WHERE UPPER(code) = ? AND is_active = 1 LIMIT 1 FOR UPDATE', [cleanVCode]);
        if (vRows.length === 0) {
          throw createFieldError(400, 'voucherCode', 'Mã giảm giá không tồn tại hoặc đã ngừng áp dụng!');
        }
        const v = vRows[0];
        if (Number(v.remaining_quantity || 0) <= 0) {
          throw createFieldError(400, 'voucherCode', 'Mã giảm giá này đã hết lượt sử dụng!');
        }
        if (originalPrice < Number(v.min_order_amount || 0)) {
          throw createFieldError(400, 'voucherCode', `Đơn hàng tối thiểu phải từ ${new Intl.NumberFormat('vi-VN').format(v.min_order_amount)} đ mới áp dụng được mã này!`);
        }
        discount = v.discount_type === 'percent'
          ? Math.round((originalPrice * Number(v.discount_value || 0)) / 100)
          : Number(v.discount_value || 0);
        discount = Math.min(originalPrice, Math.max(0, discount));

        await conn.execute('UPDATE vouchers SET remaining_quantity = GREATEST(0, remaining_quantity - 1) WHERE id = ?', [v.id]);
      }

      const finalAmount = Math.max(0, originalPrice - discount);
      const isCashAtGym = paymentMethod === 'Tiền mặt';
      const paidAmount = isCashAtGym ? 0 : finalAmount;
      const remainingDebt = isCashAtGym ? finalAmount : 0;
      const status = isCashAtGym ? 'pending_payment' : 'active';

      const now = new Date();
      const totalDays = inferDaysFromPackageName(pkg.name, pkg.type, pkg.duration_days);
      const endDt = new Date(now.getTime() + totalDays * 86400000);
      const startDisp = formatDateVi(now);
      const endDisp = formatDateVi(endDt);
      const prefix = pkg.type === 'service' ? 'PTKM' : 'WTKM';
      const codeSuffix = String(now.getTime()).slice(-4);
      const contractCode = `${prefix}-${startDisp.replace(/\//g, '')}-${codeSuffix}`;
      const contractId = 'c' + now.getTime();
      const shiftInfo = detectShiftFromDate(now);
      const totalSessions = pkg.type === 'service' ? (pkg.session_count || 3) : null;

      await conn.execute(
        `INSERT INTO contracts
          (id, code, member_id, member_name, package_id, package_name, type, branch_id, branch_code, branch_name, shift,
           total_price, paid_amount, remaining_debt, start_date, end_date, start_date_display, end_date_display,
           total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, ?, ?)`,
        [
          contractId,
          contractCode,
          member.id,
          member.full_name,
          pkg.id,
          pkg.name,
          pkg.type,
          br.id,
          br.short_code || 'CS01',
          br.name,
          shiftInfo.shift,
          finalAmount,
          paidAmount,
          remainingDebt,
          toSqlDate(startDisp),
          toSqlDate(endDisp),
          startDisp,
          endDisp,
          pkg.type === 'membership' ? totalDays : null,
          pkg.type === 'membership' ? totalDays : 0,
          totalSessions,
          totalSessions || 0,
          status
        ]
      );

      if (paidAmount > 0) {
        const txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
        const dateDisp = formatDateVi(now);
        const timeStr = formatTime24(now);
        const sqlDate = toSqlDate(dateDisp);
        await conn.execute(
          `INSERT INTO cash_transactions
            (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
             branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
             contract_id, package_id, package_name, description, payment_method, amount, cashier_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Chuyển khoản', ?, 'Cổng Hội viên Online')`,
          [
            txCode,
            txCode,
            sqlDate,
            timeStr,
            `${sqlDate} ${timeStr}`,
            dateDisp,
            br.id,
            br.short_code || 'CS01',
            br.name,
            shiftInfo.shift,
            shiftInfo.shiftName,
            member.id,
            member.member_code,
            member.full_name,
            contractId,
            pkg.id,
            pkg.name,
            `Hội viên mua gói ${pkg.name} (${contractCode})`
          ]
        );
      }

      const notifId = 'notif-' + now.getTime();
      const notifTime = `${formatDateVi(now)} ${formatTime24(now).slice(0, 5)}`;
      await conn.execute(
        `INSERT INTO notifications (id, category, title, content, target, target_member_id, time_display, notified_at, is_read)
         VALUES (?, 'system', ?, ?, ?, ?, ?, ?, 0)`,
        [
          notifId,
          isCashAtGym ? 'Đặt mua gói tập chờ thanh toán' : 'Kích hoạt gói tập thành công',
          `Hợp đồng ${contractCode} (${pkg.name}) tại ${br.name} trị giá ${new Intl.NumberFormat('vi-VN').format(finalAmount)} đ.`,
          member.full_name,
          member.id,
          notifTime,
          toSqlDateTime(notifTime)
        ]
      );

      return {
        id: contractId,
        code: contractCode,
        packageName: pkg.name,
        originalPrice,
        discount,
        finalAmount,
        paidAmount,
        remainingDebt,
        status,
        branch: br.name
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'packageId');
  }
}

// Đây là code để thêm, sửa và xóa mã ưu đãi trong bảng vouchers MySQL
// Cách code hoạt động: Ràng buộc discountValue > 0, chống trùng code và thực thi trong transaction
async function createVoucherTx(payload) {
  const { code, title, discountType, discountValue, minOrderAmount, expiryDate, remainingQuantity, description } = payload;
  if (!code || !title || discountValue === undefined) {
    throw createFieldError(400, 'code', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  const numDiscount = Number(discountValue);
  if (isNaN(numDiscount) || numDiscount <= 0) {
    throw createFieldError(400, 'discountValue', 'Dữ liệu số không hợp lệ, vui lòng kiểm tra lại!');
  }
  try {
    return await withTransaction(async (conn) => {
      const cleanCode = String(code).trim().toUpperCase();
      const [dup] = await conn.query('SELECT id FROM vouchers WHERE UPPER(code) = ? LIMIT 1', [cleanCode]);
      if (dup.length > 0) {
        throw createFieldError(400, 'code', 'Mã định danh này đã tồn tại, vui lòng nhập mã khác!');
      }
      const id = 'vch-' + Date.now();
      const expDisp = expiryDate || '31/12/2026';
      const qty = remainingQuantity ? Number(remainingQuantity) : 50;
      const minOrd = Number(minOrderAmount) || 0;
      const desc = description || 'Áp dụng cho mọi hợp đồng tại Gays Station.';
      const dType = discountType === 'percent' ? 'percent' : 'amount';

      await conn.execute(
        `INSERT INTO vouchers
          (id, code, title, discount_type, discount_value, min_order_amount, expiry_date, expiry_date_display, remaining_quantity, description, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [id, cleanCode, String(title).trim(), dType, numDiscount, minOrd, toSqlDate(expDisp, '2026-12-31'), expDisp, qty, desc]
      );
      return {
        id,
        code: cleanCode,
        title: String(title).trim(),
        discountType: dType,
        discountValue: numDiscount,
        minOrderAmount: minOrd,
        expiryDate: expDisp,
        remainingQuantity: qty,
        description: desc,
        isActive: true
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function updateVoucherTx(id, payload) {
  const { code, title, discountType, discountValue, minOrderAmount, expiryDate, remainingQuantity, description, isActive } = payload;
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM vouchers WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy mã giảm giá cần cập nhật!');
      }
      const existing = rows[0];
      const cleanCode = code ? String(code).trim().toUpperCase() : existing.code;
      const expDisp = expiryDate || existing.expiry_date_display;
      await conn.execute(
        `UPDATE vouchers
         SET code = ?, title = ?, discount_type = ?, discount_value = ?, min_order_amount = ?,
             expiry_date = ?, expiry_date_display = ?, remaining_quantity = ?, description = ?, is_active = ?
         WHERE id = ?`,
        [
          cleanCode,
          title ? String(title).trim() : existing.title,
          discountType || existing.discount_type,
          discountValue !== undefined ? Number(discountValue) : existing.discount_value,
          minOrderAmount !== undefined ? Number(minOrderAmount) : existing.min_order_amount,
          toSqlDate(expDisp, '2026-12-31'),
          expDisp,
          remainingQuantity !== undefined ? Number(remainingQuantity) : existing.remaining_quantity,
          description !== undefined ? description : existing.description,
          isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
          id
        ]
      );
      return { id, code: cleanCode };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function deleteVoucherTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM vouchers WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy mã giảm giá cần xóa!');
      }
      await conn.execute('DELETE FROM vouchers WHERE id = ?', [id]);
      return { id, code: rows[0].code };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để quản lý lớp học cộng đồng (classes) và lịch buổi (class_schedules) trong MySQL
// Cách code hoạt động: Ghi đồng thời bảng classes và tách lịch các thứ vào class_schedules trong cùng 1 transaction
async function createClassTx(payload) {
  const { name, instructor, room, schedule, timeSlot, branch, maxSlots } = payload;
  if (!name || !instructor || !schedule) {
    throw createFieldError(400, 'name', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  const numSlots = Number(maxSlots) || 25;
  if (isNaN(numSlots) || numSlots <= 0) {
    throw createFieldError(400, 'maxSlots', 'Dữ liệu số không hợp lệ, vui lòng kiểm tra lại!');
  }

  try {
    return await withTransaction(async (conn) => {
      const br = await resolveBranchRow(conn, branch);
      const id = 'cls-' + Date.now();
      const code = 'CLS-' + String(Date.now()).slice(-4);
      const scheduleTxt = String(schedule).trim();
      const timeMatch = scheduleTxt.match(/(\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})/);
      const finalTimeSlot = timeSlot || (timeMatch ? timeMatch[1] : '06:00 - 07:00');
      const hourNum = parseInt(finalTimeSlot.split(':')[0], 10);
      const shift = hourNum >= 14 && hourNum < 22 ? 'afternoon' : (hourNum >= 22 || hourNum < 6 ? 'evening' : 'morning');

      await conn.execute(
        `INSERT INTO classes
          (id, code, name, instructor, room, schedule_summary, time_slot, shift, branch_id, branch_name, current_slots, max_slots, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 1)`,
        [id, code, String(name).trim(), String(instructor).trim(), room || 'Studio 01', scheduleTxt, finalTimeSlot, shift, br.id, br.name, numSlots]
      );

      const schedules = parseClassSchedules({ id, schedule: scheduleTxt, timeSlot: finalTimeSlot, shift, room: room || 'Studio 01', instructor: String(instructor).trim(), isActive: true }, br.id);
      for (const sc of schedules) {
        await conn.execute(
          `INSERT INTO class_schedules (id, class_id, branch_id, day_of_week, day_label, start_time, end_time, shift, room, instructor, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
           ON DUPLICATE KEY UPDATE end_time = VALUES(end_time), room = VALUES(room), instructor = VALUES(instructor)`,
          [sc.id, sc.classId, sc.branchId, sc.dayOfWeek, sc.dayLabel, sc.startTime, sc.endTime, sc.shift, sc.room, sc.instructor]
        );
      }

      return {
        id,
        code,
        name: String(name).trim(),
        instructor: String(instructor).trim(),
        room: room || 'Studio 01',
        schedule: scheduleTxt,
        timeSlot: finalTimeSlot,
        shift,
        branch: br.name,
        currentSlots: 0,
        maxSlots: numSlots,
        enrolledMembers: [],
        isActive: true
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'name');
  }
}

async function updateClassTx(id, payload) {
  const { name, instructor, room, schedule, timeSlot, branch, maxSlots, isActive } = payload;
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lớp học cần cập nhật!');
      }
      const existing = rows[0];
      const br = branch ? await resolveBranchRow(conn, branch) : { id: existing.branch_id, name: existing.branch_name };
      const finalSchedule = schedule ? String(schedule).trim() : existing.schedule_summary;
      const finalTimeSlot = timeSlot || existing.time_slot;
      const finalName = name ? String(name).trim() : existing.name;
      const finalInstructor = instructor ? String(instructor).trim() : existing.instructor;
      const finalRoom = room || existing.room;

      await conn.execute(
        `UPDATE classes
         SET name = ?, instructor = ?, room = ?, schedule_summary = ?, time_slot = ?, branch_id = ?, branch_name = ?, max_slots = ?, is_active = ?
         WHERE id = ?`,
        [
          finalName,
          finalInstructor,
          finalRoom,
          finalSchedule,
          finalTimeSlot,
          br.id,
          br.name,
          maxSlots !== undefined ? Number(maxSlots) : existing.max_slots,
          isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
          id
        ]
      );

      return { id, name: finalName, instructor: finalInstructor, schedule: finalSchedule, branch: br.name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'name');
  }
}

async function deleteClassTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lớp học cần xóa!');
      }
      await conn.execute('DELETE FROM classes WHERE id = ?', [id]);
      return { id, name: rows[0].name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để đăng ký hoặc hủy tham gia lớp học cộng đồng cho hội viên trong MySQL
// Cách code hoạt động: Khóa dòng lớp học FOR UPDATE kiểm tra sức chứa, chèn vào class_enrollments và tăng current_slots +1
async function enrollMemberInClassTx(classId, memberId) {
  if (!memberId) {
    throw createFieldError(401, 'memberId', 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }
  try {
    return await withTransaction(async (conn) => {
      const [clsRows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1 FOR UPDATE', [classId]);
      if (clsRows.length === 0) {
        throw createFieldError(404, 'classId', 'Không tìm thấy lớp học này!');
      }
      const cls = clsRows[0];

      const [existingEnroll] = await conn.query(
        'SELECT 1 FROM class_enrollments WHERE class_id = ? AND member_id = ? LIMIT 1',
        [classId, memberId]
      );
      if (existingEnroll.length > 0) {
        throw createFieldError(400, 'classId', `Bạn đã đăng ký lớp "${cls.name}" trước đó rồi!`);
      }

      if (Number(cls.current_slots) >= Number(cls.max_slots)) {
        throw createFieldError(400, 'classId', `Lớp học "${cls.name}" đã đủ số lượng học viên (${cls.current_slots}/${cls.max_slots}), không thể đăng ký thêm!`);
      }

      await conn.execute('INSERT INTO class_enrollments (class_id, member_id) VALUES (?, ?)', [classId, memberId]);
      const nextSlots = Number(cls.current_slots) + 1;
      await conn.execute('UPDATE classes SET current_slots = ? WHERE id = ?', [nextSlots, classId]);

      return { classId, name: cls.name, currentSlots: nextSlots, maxSlots: cls.max_slots };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'classId');
  }
}

// Đây là code để cập nhật hoặc xóa chi nhánh phòng tập trong MySQL
// Cách code hoạt động: Cập nhật bảng branches hoặc xóa an toàn (báo lỗi tiếng Việt nếu chi nhánh đang có hợp đồng/hội viên ràng buộc)
async function updateBranchTx(idOrCode, payload) {
  const { name, address, phone, manager } = payload;
  if (!name || !address || !phone) {
    throw createFieldError(400, 'name', 'Vui lòng nhập đầy đủ Tên chi nhánh, Địa chỉ và Hotline!');
  }
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM branches WHERE id = ? OR code = ? LIMIT 1', [idOrCode, idOrCode]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy chi nhánh phòng tập này!');
      }
      const b = rows[0];
      await conn.execute(
        'UPDATE branches SET name = ?, address = ?, phone = ?, manager = ? WHERE id = ?',
        [String(name).trim(), String(address).trim(), String(phone).trim(), manager ? String(manager).trim() : b.manager, b.id]
      );
      return { id: b.id, code: b.code, name: String(name).trim(), address: String(address).trim(), phone: String(phone).trim(), manager: manager ? String(manager).trim() : b.manager };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'name');
  }
}

async function deleteBranchTx(idOrCode) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM branches WHERE id = ? OR code = ? LIMIT 1', [idOrCode, idOrCode]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy chi nhánh phòng tập này!');
      }
      await conn.execute('DELETE FROM branches WHERE id = ?', [rows[0].id]);
      return { id: rows[0].id, name: rows[0].name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để phát, xóa hoặc đánh dấu đã đọc thông báo trong bảng notifications MySQL
// Cách code hoạt động: Lưu thông báo mới kèm thời gian thực và đồng bộ trực tiếp tới trang Quản trị lẫn trang Hội viên /notifications
async function createNotificationTx(payload) {
  const { title, content, category, target } = payload;
  if (!title || !content) {
    throw createFieldError(400, 'title', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  try {
    return await withTransaction(async (conn) => {
      const now = new Date();
      const id = 'notif-' + now.getTime();
      const timeDisp = `${formatDateVi(now)} ${formatTime24(now).slice(0, 5)}`;
      const cat = category === 'club' ? 'club' : 'system';
      const targetStr = target || 'Toàn hệ thống';

      await conn.execute(
        `INSERT INTO notifications (id, category, title, content, target, time_display, notified_at, is_read)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [id, cat, String(title).trim(), String(content).trim(), targetStr, timeDisp, toSqlDateTime(timeDisp)]
      );
      return { id, category: cat, title: String(title).trim(), content: String(content).trim(), target: targetStr, time: timeDisp, isRead: false };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'title');
  }
}

async function deleteNotificationTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM notifications WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông báo này!');
      }
      await conn.execute('DELETE FROM notifications WHERE id = ?', [id]);
      return { id };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

async function markAllNotificationsReadTx() {
  try {
    const pool = getPool();
    await pool.execute('UPDATE notifications SET is_read = 1');
    return { success: true };
  } catch (err) {
    throw normalizeRepoError(err);
  }
}

// Đây là code để tạo, duyệt và hủy lịch hẹn (bookings) trong MySQL
// Cách code hoạt động: Ràng buộc tiêu đề, ngày hẹn và giờ hẹn hợp lệ; đồng bộ 2 chiều giữa màn hình Hội viên /booking và Quản trị /project/classes
async function createBookingTx(payload) {
  const { memberId, memberName, branch, type, title, date, startTime, notes } = payload;
  if (!title || !String(title).trim()) {
    throw createFieldError(400, 'title', 'Vui lòng nhập tên lịch hẹn (*)')
  }
  const dateDisp = date || formatDateVi(new Date());
  if (!parseDateStrict(dateDisp)) {
    throw createFieldError(400, 'date', 'Ngày đặt lịch không hợp lệ (định dạng dd/mm/yyyy)!');
  }
  const cleanTime = startTime || '08:00';
  if (!/^\d{1,2}:\d{2}(:\d{2})?$/.test(String(cleanTime).trim())) {
    throw createFieldError(400, 'startTime', 'Giờ bắt đầu không hợp lệ (ví dụ: 08:00)!');
  }

  try {
    return await withTransaction(async (conn) => {
      const br = await resolveBranchRow(conn, branch);
      const id = 'bk-' + Date.now();
      const targetMemberId = memberId || 'WTDCC00197642';
      let resolvedName = memberName;
      if (!resolvedName) {
        const [mRows] = await conn.query('SELECT full_name FROM members WHERE id = ? LIMIT 1', [targetMemberId]);
        resolvedName = mRows[0]?.full_name || 'NGUYỄN NGỌC LIÊN';
      }
      await conn.execute(
        `INSERT INTO bookings (id, member_id, member_name, branch_id, branch_name, type, title, booking_date, date_display, start_time, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          id,
          targetMemberId,
          resolvedName,
          br.id,
          br.name,
          type === 'service' ? 'service' : 'personal',
          String(title).trim(),
          toSqlDate(dateDisp),
          dateDisp,
          toSqlTime(cleanTime),
          notes ? String(notes).trim() : null
        ]
      );
      return {
        id,
        memberId: targetMemberId,
        memberName: resolvedName,
        branch: br.name,
        type: type === 'service' ? 'service' : 'personal',
        title: String(title).trim(),
        date: dateDisp,
        startTime: String(cleanTime).slice(0, 5),
        notes: notes || '',
        status: 'pending'
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'memberId');
  }
}

async function updateBookingStatusTx(id, status) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lịch hẹn!');
      }
      const allowed = ['pending', 'approved', 'completed', 'cancelled'];
      const nextStatus = allowed.includes(status) ? status : 'approved';
      await conn.execute('UPDATE bookings SET status = ? WHERE id = ?', [nextStatus, id]);
      return { id, status: nextStatus, memberName: rows[0].member_name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

async function deleteBookingTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lịch hẹn cần xóa!');
      }
      await conn.execute('DELETE FROM bookings WHERE id = ?', [id]);
      return { id, memberName: rows[0].member_name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để ghi nhận lượt điểm danh mới vào bảng checkins MySQL
// Cách code hoạt động: Lưu ngày, giờ, chi nhánh và loại điểm danh cho hội viên hiện tại
async function createCheckinTx({ memberId, branch, type }) {
  try {
    return await withTransaction(async (conn) => {
      const targetId = memberId || 'WTDCC00197642';
      const [mRows] = await conn.query('SELECT id, full_name, branch_name FROM members WHERE id = ? LIMIT 1', [targetId]);
      if (mRows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy thông tin hội viên!');
      }
      const member = mRows[0];
      const br = await resolveBranchRow(conn, branch || member.branch_name);
      const now = new Date();
      const id = 'chk-' + now.getTime();
      const dateDisp = formatDateVi(now);
      const timeDisp = formatTime24(now).slice(0, 5);
      const finalType = type === 'service' ? 'service' : 'member';

      await conn.execute(
        `INSERT INTO checkins (id, member_id, member_name, branch_id, branch_name, checkin_date, date_display, checkin_time, type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, member.id, member.full_name, br.id, br.name, toSqlDate(dateDisp), dateDisp, toSqlTime(timeDisp), finalType]
      );
      await conn.execute('UPDATE members SET points = points + 10 WHERE id = ?', [member.id]);

      return { id, memberId: member.id, memberName: member.full_name, branch: br.name, date: dateDisp, time: timeDisp, type: finalType };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'memberId');
  }
}

// Đây là code để lập biên bản giao ca & chốt sổ quỹ trong bảng handover_records MySQL
// Cách code hoạt động: Chụp ảnh snapshot các giao dịch thuộc ca trực, lưu quỹ đầu/cuối, chênh lệch và ghi chú vào MySQL
async function createHandoverTx(payload) {
  const {
    branch,
    branchCode,
    shift,
    shiftName,
    date,
    openingCash,
    totalCashInShift,
    totalBankInShift,
    expectedEndingCash,
    actualEndingCash,
    difference,
    notes,
    handoverStaff,
    receivingStaff,
    transactions
  } = payload;

  if (!receivingStaff || !String(receivingStaff).trim()) {
    throw createFieldError(400, 'receivingStaff', 'Vui lòng chọn nhân viên nhận ca tiếp theo!');
  }

  const isSameStaffOrShift =
    String(receivingStaff).trim() === String(handoverStaff || '').trim() ||
    (shift === 'morning' && String(receivingStaff).includes('Lê Minh Khôi')) ||
    (shift === 'afternoon' && String(receivingStaff).includes('Phạm Thu Hà')) ||
    ((shift === 'evening' || shift === 'night') && String(receivingStaff).includes('Đặng Quốc Bảo'));

  if (isSameStaffOrShift) {
    throw createFieldError(400, 'receivingStaff', 'Không thể bàn giao cho chính nhân viên hoặc cùng ca trực hiện tại!');
  }

  const diff = difference !== undefined && !isNaN(Number(difference))
    ? Number(difference)
    : Number(actualEndingCash || 0) - Number(expectedEndingCash || 0);

  if (diff !== 0 && (!notes || !String(notes).trim())) {
    throw createFieldError(400, 'notes', 'Số tiền thực kiểm bị chênh lệch so với sổ sách! Vui lòng nhập lý do chênh lệch / ghi chú bàn giao.');
  }

  try {
    return await withTransaction(async (conn) => {
      const br = await resolveBranchRow(conn, branch, branchCode);
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} - ${formatDateVi(now)}`;
      const dateDisp = date || formatDateVi(now);
      const handoverDate = toSqlDate(dateDisp);
      const handoverCode = `BB-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${br.short_code || branchCode || 'CS01'}-${Math.floor(1000 + Math.random() * 9000)}`;
      const id = 'ho_' + now.getTime();
      const finalShift = shift || 'morning';
      const finalShiftName = shiftName || 'Ca Sáng (06:00 – 14:00)';
      const finalNotes = (notes || '').trim() || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.';

      let snapshotTx = Array.isArray(transactions) ? transactions : null;
      if (!snapshotTx) {
        const [txRows] = await conn.query(
          'SELECT id, shift, branch_code, transaction_time, member_name, package_name, description, payment_method, amount FROM cash_transactions WHERE (? = "all" OR shift = ?) ORDER BY occurred_at DESC',
          [finalShift, finalShift]
        );
        snapshotTx = txRows.map((t) => ({
          id: t.id,
          shift: t.shift,
          branchCode: t.branch_code,
          time: String(t.transaction_time || '').slice(0, 8),
          memberName: t.member_name,
          packageName: t.package_name,
          description: t.description,
          paymentMethod: t.payment_method,
          amount: Number(t.amount || 0)
        }));
      }

      const [staffRows] = await conn.query('SELECT id, full_name FROM staff_accounts');
      const findStaffId = (nameStr) => {
        if (!nameStr) return null;
        const found = staffRows.find((s) => String(nameStr).includes(s.full_name));
        return found ? found.id : null;
      };

      await conn.execute(
        `INSERT INTO handover_records
          (id, handover_code, handover_date, date_display, timestamp_display, branch_id, branch_code, branch_name,
           shift, shift_name, opening_cash, total_cash_in_shift, total_bank_in_shift, expected_ending_cash,
           actual_ending_cash, difference, notes, handover_staff_id, handover_staff_name,
           receiving_staff_id, receiving_staff_name, status, transactions_snapshot, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Đã chốt & Bàn giao', ?, ?)`,
        [
          id,
          handoverCode,
          handoverDate,
          dateDisp,
          timeStr,
          br.id,
          br.short_code || branchCode || 'CS01',
          br.name,
          finalShift,
          finalShiftName,
          Number(openingCash) || 2000000,
          Number(totalCashInShift) || 0,
          Number(totalBankInShift) || 0,
          Number(expectedEndingCash) || 0,
          Number(actualEndingCash) || 0,
          diff,
          finalNotes,
          findStaffId(handoverStaff),
          handoverStaff || 'Nhân viên giao ca',
          findStaffId(receivingStaff),
          String(receivingStaff).trim(),
          JSON.stringify(snapshotTx),
          toSqlDateTime(timeStr, handoverDate, formatTime24(now))
        ]
      );

      return {
        id,
        handoverCode,
        createdAt: now.toISOString(),
        timestamp: timeStr,
        date: dateDisp,
        branch: br.name,
        branchCode: br.short_code || branchCode || 'CS01',
        shift: finalShift,
        shiftName: finalShiftName,
        openingCash: Number(openingCash) || 2000000,
        totalCashInShift: Number(totalCashInShift) || 0,
        totalBankInShift: Number(totalBankInShift) || 0,
        expectedEndingCash: Number(expectedEndingCash) || 0,
        actualEndingCash: Number(actualEndingCash) || 0,
        difference: diff,
        notes: finalNotes,
        handoverStaff: handoverStaff || 'Nhân viên giao ca',
        receivingStaff: String(receivingStaff).trim(),
        status: 'Đã chốt & Bàn giao',
        transactions: snapshotTx
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'receivingStaff');
  }
}

module.exports = {
  loadDbSnapshot,
  listMembers,
  getMemberById,
  createMemberTx,
  updateMemberTx,
  toggleLockMemberTx,
  deleteMemberTx,
  authenticateMemberTx,
  changeMemberPasswordTx,
  createPackageTx,
  updatePackageTx,
  deletePackageTx,
  createContractTx,
  updateContractTx,
  deleteContractTx,
  payContractDebtTx,
  createMemberOrderTx,
  createVoucherTx,
  updateVoucherTx,
  deleteVoucherTx,
  createClassTx,
  updateClassTx,
  deleteClassTx,
  enrollMemberInClassTx,
  updateBranchTx,
  deleteBranchTx,
  createNotificationTx,
  deleteNotificationTx,
  markAllNotificationsReadTx,
  createBookingTx,
  updateBookingStatusTx,
  deleteBookingTx,
  createCheckinTx,
  createHandoverTx,
  withTransaction,
  createFieldError,
  normalizeRepoError,
  formatDateVi,
  formatTime24,
  detectShiftFromDate
};
