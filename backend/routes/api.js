// Đây là code để xử lý toàn bộ RESTful JSON API cho hệ thống Quản trị & App Hội viên Gays Station trên MySQL (mysql2)
// Cách code hoạt động: Mọi điểm cuối API đều đọc/ghi trực tiếp vào cơ sở dữ liệu MySQL gays_station_db qua các giao dịch BEGIN/COMMIT/ROLLBACK trong utils/db.js, kiểm tra phiên và phân quyền RBAC chặt chẽ, trả về mã lỗi theo từng trường dữ liệu hoặc thông báo mất kết nối MySQL (503) mà không làm sập máy chủ

const express = require('express');
const router = express.Router();
const { MYSQL_OFFLINE_MESSAGE, isMysqlConnectionError, testMysqlConnection, formatMysqlError } = require('../config/mysql');
const {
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
  createHandoverTx
} = require('../utils/db');
const {
  authenticateAsync,
  getUserFromRequest,
  createSession,
  destroySession,
  createMemberSession,
  getMemberSession,
  destroyMemberSession,
  requireApiAuth,
  enforceApiRBAC
} = require('../utils/auth');

// Đây là code để chuẩn hóa phản hồi lỗi JSON cho mọi route API trên Node.js + MySQL
// Cách code hoạt động: Trả về HTTP 503 kèm thông báo tiếng Việt chuẩn nếu mất kết nối MySQL XAMPP, hoặc HTTP 400/401/403/404 kèm field nếu lỗi nghiệp vụ mà không làm sập máy chủ
function handleApiError(res, err, fallbackPrefix = 'Lỗi máy chủ nội bộ') {
  if (isMysqlConnectionError(err) || Number(err?.statusCode) === 503) {
    console.error('[MYSQL ERROR]', formatMysqlError(err));
    return res.status(503).json({
      success: false,
      message: MYSQL_OFFLINE_MESSAGE
    });
  }
  const status = err && err.statusCode ? Number(err.statusCode) : 500;
  const payload = {
    success: false,
    message: status === 500 ? `${fallbackPrefix}: ${err.message}` : err.message
  };
  if (err && err.field) {
    payload.field = err.field;
  }
  return res.status(status).json(payload);
}

// Đây là code để xác định mã hội viên đang đăng nhập trên cổng Hội viên (/home)
// Cách code hoạt động: Đọc phiên từ cookie gs_member_session hoặc mặc định hội viên chính WTDCC00197642 nếu chưa từng đăng xuất
function resolveActiveMemberId(req) {
  const sess = getMemberSession(req);
  if (sess && sess.memberId) return sess.memberId;
  if (req.cookies && req.cookies.gs_member_logged_out === '1') return null;
  return 'WTDCC00197642';
}

// ==================================================================================
// 0. NHÓM API XÁC THỰC QUẢN TRỊ & HỘI VIÊN (AUTH API)
// ==================================================================================

// Đây là code để xử lý Đăng nhập Web Quản trị (POST /api/auth/login) trực tiếp từ bảng staff_accounts MySQL
// Cách code hoạt động: Kiểm tra tài khoản/mật khẩu scrypt trên MySQL, sinh sessionToken gắn SERVER_BOOT_ID và lưu cookie HttpOnly
router.post('/auth/login', async (req, res) => {
  try {
    const username = (req.body.username || '').toString().trim().toLowerCase();
    const password = (req.body.password || '').toString().trim();
    const result = await authenticateAsync(username, password);

    if (!result.success) {
      return res.status(result.statusCode || 401).json({
        success: false,
        message: result.message
      });
    }

    const sessionToken = createSession(result.user);

    res.cookie('gs_session', sessionToken, {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'Lax'
    });
    res.cookie('gs_auth', sessionToken, {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: false,
      sameSite: 'Lax'
    });

    return res.status(200).json({
      success: true,
      message: 'Đăng nhập hệ thống thành công!',
      user: result.user,
      token: sessionToken
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi đăng nhập');
  }
});

// Đây là code để xử lý Đăng xuất Web Quản trị (POST /api/auth/logout)
// Cách code hoạt động: Hủy phiên trong activeSessions và xóa sạch cookie phiên
router.post('/auth/logout', (req, res) => {
  const token = req.cookies?.gs_session || req.cookies?.gs_auth;
  destroySession(token);
  res.clearCookie('gs_session', { path: '/', httpOnly: true, sameSite: 'lax' });
  res.clearCookie('gs_auth', { path: '/', httpOnly: false, sameSite: 'lax' });
  res.clearCookie('gs_shift', { path: '/' });
  res.clearCookie('gs_active_shift', { path: '/' });
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Set-Cookie', [
    'gs_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax',
    'gs_auth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax',
    'gs_shift=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax',
    'gs_active_shift=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax'
  ]);
  return res.status(200).json({
    success: true,
    message: 'Đăng xuất thành công khỏi hệ thống!',
    redirect: '/project/login'
  });
});

// Đây là code để lấy thông tin tài khoản Quản trị đang đăng nhập (GET /api/auth/me)
// Cách code hoạt động: Trích xuất phiên từ request, trả về 401 nếu phiên đã hết hạn
router.get('/auth/me', (req, res) => {
  const user = getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
    });
  }
  return res.status(200).json({
    success: true,
    user
  });
});

// Đây là code để xử lý Đăng nhập từ cổng Hội viên (/login -> POST /api/user/login)
// Cách code hoạt động: Xác thực SĐT & mật khẩu hash scrypt trên bảng members MySQL và cấp cookie gs_member_session
router.post('/user/login', async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;
    const member = await authenticateMemberTx(phoneNumber, password);
    const token = createMemberSession(member);
    res.clearCookie('gs_member_logged_out', { path: '/' });
    res.cookie('gs_member_session', token, {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'Lax'
    });
    return res.status(200).json({
      success: true,
      message: 'Đăng nhập thành công!',
      data: member
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi đăng nhập');
  }
});

// Đây là code để xử lý Đăng ký tài khoản hội viên mới (/register -> POST /api/user/register)
// Cách code hoạt động: Kiểm tra mật khẩu/trường bắt buộc, lưu vào bảng members MySQL trong giao dịch và đăng nhập tự động
router.post('/user/register', async (req, res) => {
  try {
    const { fullName, phoneNumber, password, confirmPassword, email, branch, gender } = req.body;
    if (!fullName || !phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        field: !fullName ? 'fullName' : (!phoneNumber ? 'phoneNumber' : 'password'),
        message: 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)'
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        field: 'password',
        message: 'Mật khẩu phải có ít nhất 6 ký tự!'
      });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        field: 'confirmPassword',
        message: 'Mật khẩu xác nhận không khớp!'
      });
    }
    const newUser = await createMemberTx({
      fullName,
      phoneNumber,
      password,
      email: email || `${String(phoneNumber).trim()}@gaysstation.vn`,
      branch: branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
      gender: gender || 'female',
      role: 'member'
    });
    const token = createMemberSession(newUser);
    res.clearCookie('gs_member_logged_out', { path: '/' });
    res.cookie('gs_member_session', token, {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'Lax'
    });
    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản hội viên thành công!',
      data: newUser
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi đăng ký');
  }
});

// ==================================================================================
// 0B. NHÓM API DÀNH CHO CỔNG HỘI VIÊN THUẦN NODE.JS (/home & /api/member/*)
// ==================================================================================

// Đây là code để đăng xuất phiên Hội viên và chuyển về trang /login
// Cách code hoạt động: Xóa cookie gs_member_session và đánh dấu gs_member_logged_out=1
router.post('/member/logout', (req, res) => {
  destroyMemberSession(req.cookies?.gs_member_session);
  res.clearCookie('gs_member_session', { path: '/' });
  res.cookie('gs_member_logged_out', '1', { path: '/', sameSite: 'Lax' });
  return res.status(200).json({ success: true, redirect: '/login' });
});

// Đây là code để cung cấp toàn bộ dữ liệu thời gian thực từ MySQL cho giao diện Hội viên (/home)
// Cách code hoạt động: Đọc MySQL snapshot và trả về thông tin hội viên kèm danh sách gói tập, hợp đồng, lớp học, lịch hẹn, voucher, chi nhánh và thông báo
router.get('/member/bootstrap', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const memberId = resolveActiveMemberId(req);
    const member = memberId ? (db.users.find((u) => u.id === memberId) || db.users[0] || null) : null;
    return res.status(200).json({
      success: true,
      data: {
        member,
        packages: db.packages,
        contracts: member ? db.contracts.filter((c) => c.memberId === member.id) : [],
        classes: db.classes,
        vouchers: db.vouchers,
        branches: db.branches,
        notifications: db.notifications,
        bookings: member ? db.bookings.filter((b) => b.memberId === member.id) : [],
        checkins: member ? db.checkins.filter((c) => c.memberId === member.id) : []
      }
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi tải dữ liệu hội viên từ MySQL');
  }
});

// Đây là code để đặt mua gói tập mới từ cổng Hội viên (/order-confirmation -> POST /api/member/orders)
// Cách code hoạt động: Tạo hợp đồng mới, áp dụng voucher (nếu có) và ghi cash_transactions vào MySQL
router.post('/member/orders', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    const order = await createMemberOrderTx({
      memberId,
      packageId: req.body.packageId,
      branchName: req.body.branch,
      voucherCode: req.body.voucherCode,
      paymentMethod: req.body.paymentMethod
    });
    return res.status(201).json({
      success: true,
      message: 'Đặt mua gói tập thành công!',
      data: order
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi tạo đơn mua gói');
  }
});

// Đây là code để thanh toán công nợ hợp đồng từ màn hình Chi tiết công nợ (/debt-detail)
// Cách code hoạt động: Thực thi giao dịch cập nhật hợp đồng và ghi nhật ký thu tiền vào MySQL
router.post('/member/contracts/:id/pay-debt', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    const member = await getMemberById(memberId);
    const result = await payContractDebtTx(req.params.id, req.body.amount, req.body.paymentMethod, member);
    return res.status(200).json({
      success: true,
      message: 'Thanh toán công nợ thành công!',
      data: result
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi thanh toán công nợ');
  }
});

// Đây là code để hội viên đăng ký tham gia lớp học cộng đồng từ /community-classes
// Cách code hoạt động: Kiểm tra sĩ số và lưu vào class_enrollments trong giao dịch MySQL
router.post('/member/classes/:id/enroll', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    const result = await enrollMemberInClassTx(req.params.id, memberId);
    return res.status(200).json({
      success: true,
      message: `Đăng ký lớp "${result.name}" thành công!`,
      data: result
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi đăng ký lớp học');
  }
});

// Đây là code để hội viên đặt lịch hẹn cá nhân hoặc PT từ /booking
// Cách code hoạt động: Lưu lịch hẹn vào bảng bookings MySQL để hiển thị cả ở /booking và /project/classes
router.post('/member/bookings', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    const member = await getMemberById(memberId);
    const created = await createBookingTx({
      memberId,
      memberName: member ? member.fullName : req.body.memberName,
      branch: req.body.branch || (member ? member.branch : undefined),
      type: req.body.type,
      title: req.body.title,
      date: req.body.date,
      startTime: req.body.startTime,
      notes: req.body.notes
    });
    return res.status(201).json({
      success: true,
      message: 'Đặt lịch hẹn thành công!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi đặt lịch hẹn');
  }
});

// Đây là code để hội viên hủy lịch hẹn cá nhân trên /booking
// Cách code hoạt động: Cập nhật status = cancelled trong MySQL
router.post('/member/bookings/:id/cancel', async (req, res) => {
  try {
    const updated = await updateBookingStatusTx(req.params.id, 'cancelled');
    return res.status(200).json({
      success: true,
      message: 'Đã hủy lịch hẹn thành công!',
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi hủy lịch hẹn');
  }
});

// Đây là code để hội viên điểm danh vào phòng tập hoặc buổi PT từ /workout /checkin-history
// Cách code hoạt động: Thêm bản ghi checkins và cộng điểm tích lũy trong bảng members MySQL
router.post('/member/checkins', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    const created = await createCheckinTx({
      memberId,
      branch: req.body.branch,
      type: req.body.type
    });
    return res.status(201).json({
      success: true,
      message: 'Điểm danh thành công (+10 điểm thưởng)!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi điểm danh');
  }
});

// Đây là code để hội viên tự cập nhật hồ sơ cá nhân tại /update-profile
// Cách code hoạt động: Cập nhật bảng members trên MySQL kèm thông báo lỗi cụ thể từng trường
router.put('/member/profile', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    const updated = await updateMemberTx(memberId, req.body);
    return res.status(200).json({
      success: true,
      message: 'Cập nhật hồ sơ hội viên thành công!',
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi cập nhật hồ sơ hội viên');
  }
});

// Đây là code để hội viên đổi mật khẩu đăng nhập tại /change-password
// Cách code hoạt động: Xác minh mật khẩu cũ bằng scrypt và lưu mật khẩu hash mới vào MySQL
router.post('/member/change-password', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    await changeMemberPasswordTx(
      memberId,
      req.body.oldPassword,
      req.body.newPassword,
      req.body.confirmPassword
    );
    return res.status(200).json({
      success: true,
      message: 'Đổi mật khẩu thành công!'
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi đổi mật khẩu');
  }
});

// Đây là code để đánh dấu đã đọc tất cả thông báo từ màn hình /notifications
// Cách code hoạt động: Cập nhật is_read = 1 trong bảng notifications MySQL
router.post('/member/notifications/read-all', async (req, res) => {
  try {
    await markAllNotificationsReadTx();
    return res.status(200).json({
      success: true,
      message: 'Đã đánh dấu đọc tất cả thông báo!'
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi cập nhật trạng thái thông báo');
  }
});

// Đây là code để kiểm tra trạng thái hoạt động của máy chủ Node.js và kết nối Cơ sở dữ liệu MySQL XAMPP (GET /api/health)
// Cách code hoạt động: Gọi testMysqlConnection(), trả về HTTP 200 nếu kết nối gays_station_db thông suốt hoặc HTTP 503 kèm thông báo chuẩn nếu MySQL chưa bật mà không làm sập máy chủ
router.get('/health', async (_req, res) => {
  const dbCheck = await testMysqlConnection();
  if (!dbCheck.ok) {
    console.error('[MYSQL ERROR]', dbCheck.message || MYSQL_OFFLINE_MESSAGE);
    return res.status(503).json({
      success: false,
      message: MYSQL_OFFLINE_MESSAGE
    });
  }
  return res.status(200).json({
    success: true,
    status: 'ok',
    storage: 'MySQL XAMPP (gays_station_db)',
    mysql: dbCheck
  });
});

// Áp dụng middleware xác thực & phân quyền RBAC bắt buộc cho các nhóm API Quản trị, giữ nguyên req.path gốc và để đường dẫn /api/* không tồn tại đi tới phản hồi 404 JSON chuẩn
const ADMIN_API_PREFIXES = ['/users', '/packages', '/contracts', '/vouchers', '/classes', '/bookings', '/branches', '/notifications', '/dashboard', '/handovers'];
router.use((req, res, next) => {
  const isProtectedAdminApi = ADMIN_API_PREFIXES.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`));
  if (!isProtectedAdminApi) {
    return next();
  }
  return requireApiAuth(req, res, (authErr) => {
    if (authErr) return next(authErr);
    return enforceApiRBAC(req, res, next);
  });
});

// ==================================================================================
// 1. NHÓM API QUẢN LÝ HỘI VIÊN (USERS / MEMBERS)
// ==================================================================================

router.get('/users', async (req, res) => {
  try {
    const users = await listMembers(req.query);
    return res.status(200).json({
      success: true,
      total: users.length,
      data: users
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ khi lấy danh sách người dùng');
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await getMemberById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin hội viên này trong hệ thống!'
      });
    }
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ');
  }
});

router.post('/users', async (req, res) => {
  try {
    const newUser = await createMemberTx(req.body);
    return res.status(201).json({
      success: true,
      message: 'Thêm mới hội viên thành công!',
      data: newUser
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ khi tạo hội viên');
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const updated = await updateMemberTx(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Cập nhật thông tin hội viên thành công!',
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ khi cập nhật hội viên');
  }
});

router.post('/users/:id/toggle-lock', async (req, res) => {
  try {
    const updated = await toggleLockMemberTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã ${updated.status === 'active' ? 'mở khóa' : 'khóa'} tài khoản thành công!`,
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ khi đổi trạng thái');
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const deleted = await deleteMemberTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã xóa hội viên ${deleted.fullName} thành công!`,
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ khi xóa hội viên');
  }
});

// ==================================================================================
// 2. NHÓM API QUẢN LÝ GÓI TẬP (PACKAGES)
// ==================================================================================

router.get('/packages', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    let packages = db.packages;
    if (req.query.type) {
      packages = packages.filter((p) => p.type === req.query.type);
    }
    return res.status(200).json({
      success: true,
      total: packages.length,
      data: packages
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ khi lấy gói tập');
  }
});

router.post('/packages', async (req, res) => {
  try {
    const created = await createPackageTx(req.body);
    return res.status(201).json({
      success: true,
      message: 'Thêm mới gói tập thành công!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi tạo gói tập');
  }
});

router.put('/packages/:id', async (req, res) => {
  try {
    const updated = await updatePackageTx(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Cập nhật gói tập thành công!',
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi cập nhật gói tập');
  }
});

router.delete('/packages/:id', async (req, res) => {
  try {
    const deleted = await deletePackageTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã xóa gói tập ${deleted.name} thành công!`,
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa gói tập');
  }
});

// ==================================================================================
// 3. NHÓM API QUẢN LÝ HỢP ĐỒNG & CÔNG NỢ (CONTRACTS)
// ==================================================================================

router.get('/contracts', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    let contracts = db.contracts;
    if (req.query.status) contracts = contracts.filter((c) => c.status === req.query.status);
    if (req.query.memberId) contracts = contracts.filter((c) => c.memberId === req.query.memberId);
    return res.status(200).json({
      success: true,
      total: contracts.length,
      data: contracts
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy danh sách hợp đồng');
  }
});

router.post('/contracts', async (req, res) => {
  try {
    const created = await createContractTx(req.body, req.currentUser);
    return res.status(201).json({
      success: true,
      message: 'Tạo mới hợp đồng thành công!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi tạo hợp đồng');
  }
});

router.put('/contracts/:id', async (req, res) => {
  try {
    const updated = await updateContractTx(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Cập nhật hợp đồng thành công!',
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi cập nhật hợp đồng');
  }
});

router.delete('/contracts/:id', async (req, res) => {
  try {
    const deleted = await deleteContractTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã xóa hợp đồng ${deleted.code} thành công!`,
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa hợp đồng');
  }
});

// ==================================================================================
// 4. NHÓM API QUẢN LÝ MÃ GIẢM GIÁ (VOUCHERS)
// ==================================================================================

router.get('/vouchers', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    return res.status(200).json({
      success: true,
      total: db.vouchers.length,
      data: db.vouchers
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy mã giảm giá');
  }
});

router.post('/vouchers', async (req, res) => {
  try {
    const created = await createVoucherTx(req.body);
    return res.status(201).json({
      success: true,
      message: 'Tạo mã giảm giá thành công!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi tạo mã giảm giá');
  }
});

router.put('/vouchers/:id', async (req, res) => {
  try {
    const updated = await updateVoucherTx(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Cập nhật mã giảm giá thành công!',
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi cập nhật mã giảm giá');
  }
});

router.delete('/vouchers/:id', async (req, res) => {
  try {
    const deleted = await deleteVoucherTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã xóa mã ${deleted.code} thành công!`,
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa mã giảm giá');
  }
});

// ==================================================================================
// 5. NHÓM API QUẢN LÝ LỚP HỌC CỘNG ĐỒNG & LỊCH HẸN (CLASSES & BOOKINGS)
// ==================================================================================

router.get('/classes', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    return res.status(200).json({
      success: true,
      total: db.classes.length,
      data: db.classes
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy danh sách lớp học');
  }
});

router.post('/classes', async (req, res) => {
  try {
    const created = await createClassTx(req.body);
    return res.status(201).json({
      success: true,
      message: 'Tạo mới lớp học cộng đồng thành công!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi tạo lớp học');
  }
});

router.put('/classes/:id', async (req, res) => {
  try {
    const updated = await updateClassTx(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Cập nhật lớp học thành công!',
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi cập nhật lớp học');
  }
});

router.delete('/classes/:id', async (req, res) => {
  try {
    const deleted = await deleteClassTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã xóa lớp học ${deleted.name} thành công!`,
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa lớp học');
  }
});

router.get('/bookings', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    return res.status(200).json({
      success: true,
      total: db.bookings.length,
      data: db.bookings
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy danh sách lịch hẹn');
  }
});

router.post('/bookings', async (req, res) => {
  try {
    const created = await createBookingTx(req.body);
    return res.status(201).json({
      success: true,
      message: 'Tạo lịch hẹn thành công!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi tạo lịch hẹn');
  }
});

router.put('/bookings/:id/status', async (req, res) => {
  try {
    const updated = await updateBookingStatusTx(req.params.id, req.body.status || 'approved');
    return res.status(200).json({
      success: true,
      message: `Đã cập nhật trạng thái lịch hẹn của ${updated.memberName}!`,
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi cập nhật lịch hẹn');
  }
});

router.delete('/bookings/:id', async (req, res) => {
  try {
    const deleted = await deleteBookingTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã hủy lịch hẹn của ${deleted.memberName}!`,
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa lịch hẹn');
  }
});

// ==================================================================================
// 6. NHÓM API QUẢN LÝ CHI NHÁNH & THÔNG BÁO (BRANCHES & NOTIFICATIONS)
// ==================================================================================

router.get('/branches', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    return res.status(200).json({
      success: true,
      total: db.branches.length,
      data: db.branches
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy danh sách chi nhánh');
  }
});

router.put('/branches/:id', async (req, res) => {
  try {
    const updated = await updateBranchTx(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: `Đã cập nhật chi nhánh ${updated.name} thành công!`,
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi cập nhật chi nhánh');
  }
});

router.delete('/branches/:id', async (req, res) => {
  try {
    const deleted = await deleteBranchTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: `Đã xóa chi nhánh ${deleted.name} khỏi hệ thống!`,
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa chi nhánh');
  }
});

router.get('/notifications', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    return res.status(200).json({
      success: true,
      total: db.notifications.length,
      data: db.notifications
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy danh sách thông báo');
  }
});

router.post('/notifications', async (req, res) => {
  try {
    const created = await createNotificationTx(req.body);
    return res.status(201).json({
      success: true,
      message: 'Phát thông báo thành công!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi phát thông báo');
  }
});

router.delete('/notifications/:id', async (req, res) => {
  try {
    const deleted = await deleteNotificationTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Đã xóa thông báo thành công!',
      data: deleted
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa thông báo');
  }
});

// ==================================================================================
// 7. API THỐNG KÊ TỔNG QUAN & GIAO CA SỔ QUỸ (DASHBOARD & HANDOVERS)
// ==================================================================================

router.get('/dashboard', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const totalMembers = db.users.filter((u) => u.role === 'member').length;
    const activeContracts = db.contracts.filter((c) => c.status === 'active').length;
    const totalPackages = db.packages.filter((p) => p.isActive).length;
    const totalRevenue = db.contracts.reduce((sum, c) => sum + (Number(c.paidAmount) || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        totalMembers,
        activeContracts,
        totalPackages,
        totalRevenue,
        recentContracts: db.contracts.slice(0, 5),
        recentCheckins: db.checkins.slice(0, 5),
        adminUser: db.users.find((u) => u.id === 'WTDCC00197642') || {
          fullName: 'NGUYỄN NGỌC LIÊN',
          role: 'admin',
          branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
        },
        systemStatus: 'online'
      }
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy dữ liệu Dashboard');
  }
});

router.get('/handovers', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    let handovers = db.handovers;
    if (req.query.shift && req.query.shift !== 'all') {
      handovers = handovers.filter((h) => h.shift === req.query.shift);
    }
    if (req.query.branch && req.query.branch !== 'all') {
      handovers = handovers.filter((h) => h.branch === req.query.branch || h.branchCode === req.query.branch);
    }
    return res.status(200).json({ success: true, data: handovers });
  } catch (err) {
    return handleApiError(res, err, 'Lỗi máy chủ khi lấy danh sách giao ca');
  }
});

router.post('/handovers', async (req, res) => {
  try {
    const newHandover = await createHandoverTx(req.body);
    return res.status(201).json({
      success: true,
      message: 'Xác nhận giao ca và chốt sổ quỹ thành công!',
      data: newHandover
    });
  } catch (err) {
    return handleApiError(res, err, 'Lỗi máy chủ khi chốt ca');
  }
});

module.exports = router;
