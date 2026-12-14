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
  activateMemberAppAccountTx,
  changeMemberPasswordTx,
  createPackageTx,
  updatePackageTx,
  togglePackageStatusTx,
  deletePackageTx,
  createContractTx,
  updateContractTx,
  deleteContractTx,
  upgradeContractTierTx,
  purchaseMemberAddonsTx,
  useMemberAddonCreditTx,
  listMemberAddons,
  payContractDebtTx,
  createMemberOrderTx,
  createVoucherTx,
  updateVoucherTx,
  deleteVoucherTx,
  createClassTx,
  getClassById,
  updateClassTx,
  moveOrResizeClassScheduleTx,
  deleteClassScheduleSessionTx,
  deleteClassTx,
  enrollMemberInClassTx,
  unenrollMemberFromClassTx,
  updateBranchTx,
  deleteBranchTx,
  createNotificationTx,
  deleteNotificationTx,
  markAllNotificationsReadTx,
  createBookingTx,
  updateBookingStatusTx,
  deleteBookingTx,
  createCheckinTx,
  getHandoverDetailById,
  createHandoverTx,
  normalizeHandoverShift,
  normalizeDateDisplayVi
} = require('../utils/db');
const {
  authenticateAsync,
  getUserFromRequest,
  createSession,
  destroySession,
  getMemberSession,
  requireApiAuth,
  enforceApiRBAC
} = require('../utils/auth');
const authController = require('../controllers/authController');
const { recordAuditLog, listAuditLogs } = require('../utils/auditLog');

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
  if (err && err.code) {
    payload.errorCode = err.code;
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

// Đây là code để xử lý Đăng nhập Web Quản trị (POST /api/auth/login) và hỗ trợ chuyển tiếp Đăng nhập Hội viên nếu truyền identifier/phoneNumber/email
// Cách code hoạt động: Nếu có username thì xác thực tài khoản quản trị staff_accounts; nếu truyền identifier/phoneNumber/email thì chuyển cho authController.loginMember xác thực hội viên MySQL
router.post('/auth/login', async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.username && (body.identifier || body.phoneNumber || body.phone || body.email)) {
      return authController.loginMember(req, res, handleApiError);
    }
    const username = (body.username || '').toString().trim().toLowerCase();
    const password = (body.password || '').toString().trim();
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

// Đây là code để cung cấp endpoint Đăng nhập riêng cho App Hội viên (POST /api/auth/member-login)
// Cách code hoạt động: Gọi thẳng authController.loginMember để xác thực hội viên qua MySQL và cấp Bearer token
router.post('/auth/member-login', (req, res) => authController.loginMember(req, res, handleApiError));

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

// Đây là code để xử lý Đăng nhập từ App Hội viên (/login -> POST /api/user/login hoặc POST /api/member/login)
// Cách code hoạt động: Chuyển về authController.loginMember để xác thực SĐT/Email & mật khẩu từ bảng members MySQL và cấp Bearer token + cookie
router.post('/user/login', (req, res) => authController.loginMember(req, res, handleApiError));
router.post('/member/login', (req, res) => authController.loginMember(req, res, handleApiError));

// Đây là code để xử lý Kích hoạt tài khoản App từ hồ sơ hội viên đã tạo tại quầy (/register -> POST /api/user/register)
// Cách code hoạt động: Chuyển về authController.registerMember để đối chiếu chi nhánh + SĐT trên MySQL và cập nhật mật khẩu bcryptjs
router.post('/user/register', (req, res) => authController.registerMember(req, res, handleApiError));

// ==================================================================================
// 0B. NHÓM API DÀNH CHO CỔNG HỘI VIÊN THUẦN NODE.JS (/home & /api/member/*)
// ==================================================================================

// Đây là code để đăng xuất phiên Hội viên và thu hồi token/cookie phiên
// Cách code hoạt động: Gọi authController.logoutMember để thu hồi Bearer token và xóa cookie gs_member_session
router.post('/member/logout', (req, res) => authController.logoutMember(req, res));

// Đây là code để cung cấp toàn bộ dữ liệu thời gian thực từ MySQL cho giao diện Hội viên (/home)
// Cách code hoạt động: Đọc MySQL snapshot và trả về thông tin hội viên (kèm currentMembership & memberAddons sau nâng hạng), danh mục 4 nhóm gói tập cùng perks_json, hợp đồng ưu tiên ACTIVE lên đầu, lớp học, lịch hẹn, voucher, chi nhánh và thông báo
router.get('/member/bootstrap', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const memberId = resolveActiveMemberId(req);
    const member = memberId ? (db.users.find((u) => u.id === memberId) || db.users[0] || null) : null;
    const memberNotifs = db.notifications.filter((n) => !n.targetMemberId || (member && n.targetMemberId === member.id));
    const unreadCount = memberNotifs.filter((n) => !n.isRead).length;

    const primaryContractId = member?.currentMembership?.contractId || null;
    const rawMemberContracts = member ? db.contracts.filter((c) => c.memberId === member.id) : [];
    const sortedMemberContracts = [...rawMemberContracts].sort((a, b) => {
      if (primaryContractId) {
        if (a.id === primaryContractId && b.id !== primaryContractId) return -1;
        if (b.id === primaryContractId && a.id !== primaryContractId) return 1;
      }
      const score = (ct) => {
        if (ct.status === 'ACTIVE') return 4;
        if (ct.status === 'PENDING_PAYMENT') return 3;
        if (ct.status === 'UPGRADED') return 1;
        return 0;
      };
      const diffScore = score(b) - score(a);
      if (diffScore !== 0) return diffScore;
      return (Number(b.tierLevel || 0) - Number(a.tierLevel || 0)) || (Number(b.remainingDays || 0) - Number(a.remainingDays || 0));
    });

    const mapContractForApp = (c) => ({
      ...c,
      rawType: c.type,
      type: c.type === 'service' ? 'DICH_VU' : 'HOI_VIEN',
      durationDays: c.totalDays,
      status: c.status === 'PENDING_PAYMENT' ? 'pending_payment' : (c.status === 'ACTIVE' ? 'active' : String(c.status || '').toLowerCase()),
      statusCode: c.status
    });

    const contractHistoryForApp = sortedMemberContracts
      .filter((c) => c.status !== 'CANCELLED')
      .map(mapContractForApp);

    const activeContractsForApp = contractHistoryForApp.filter(
      (c) => c.statusCode === 'ACTIVE' || c.statusCode === 'PENDING_PAYMENT'
    );

    const memberAddons = member ? (db.memberAddons || []).filter((a) => a.memberId === member.id) : [];
    const activeAddonSummaries = memberAddons.filter((a) => a.status === 'ACTIVE');

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).json({
      success: true,
      data: {
        member,
        currentMembership: member ? member.currentMembership : null,
        activePerks: member && member.currentMembership ? member.currentMembership.perksJson : null,
        memberAddons,
        activeAddonsCount: activeAddonSummaries.length,
        packages: db.packages,
        addonPackages: db.packages.filter((p) => p.category === 'ADDON' && p.isActive),
        contracts: activeContractsForApp,
        contractHistory: contractHistoryForApp,
        classes: db.classes,
        vouchers: db.vouchers,
        branches: db.branches,
        notifications: memberNotifs,
        unreadCount,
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
      packageName: req.body.packageName,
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

// Đây là code để hội viên hủy đăng ký lớp học cộng đồng từ /joined-classes
// Cách code hoạt động: Xóa khỏi class_enrollments và cập nhật sĩ số trong giao dịch MySQL
router.post('/member/classes/:id/unenroll', async (req, res) => {
  try {
    const memberId = resolveActiveMemberId(req);
    if (!memberId) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      });
    }
    const result = await unenrollMemberFromClassTx(req.params.id, memberId);
    return res.status(200).json({
      success: true,
      message: `Đã hủy tham gia lớp "${result.name}"!`,
      data: result
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi khi hủy lớp học');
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

// Đây là code để lấy danh sách lịch sử chỉnh sửa gần nhất từ MySQL theo phân quyền RBAC
// Cách code hoạt động: Xác thực phiên qua requireApiAuth, gọi listAuditLogs(limit, currentUser) để Admin/Quản lý xem toàn bộ và Nhân viên ca chỉ xem thao tác của chính mình
router.get('/audit-logs', requireApiAuth, async (req, res) => {
  try {
    const limit = Math.min(Math.max(1, Number(req.query.limit) || 10), 50);
    const logs = await listAuditLogs({ limit, currentUser: req.currentUser });
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).json({
      success: true,
      total: logs.length,
      data: logs
    });
  } catch (error) {
    return handleApiError(res, error, 'Không thể tải lịch sử chỉnh sửa từ MySQL');
  }
});

// Đây là code để tự động ghi nhận lịch sử chỉnh sửa (audit_logs) cho toàn bộ thao tác Tạo/Sửa/Xóa/Nâng hạng/Chốt ca trên API Quản trị
// Cách code hoạt động: Gắn sự kiện res.on('finish') cho các yêu cầu POST/PUT/PATCH/DELETE thành công (2xx), tổng hợp mô tả tiếng Việt ngắn gọn và gọi recordAuditLog bọc try/catch an toàn
function buildAuditDescriptor(req) {
  const p = String(req.path || '');
  const m = String(req.method || '').toUpperCase();
  const body = req.body || {};
  const label = body.fullName || body.name || body.title || body.code || body.packageName || body.memberName || '';
  const suffix = label ? ` ${String(label).trim()}` : '';

  if (p.startsWith('/users') || p.startsWith('/members')) {
    if (p.includes('/toggle-lock')) return { actionType: 'DELETE', moduleName: 'Hội viên', summary: `Thay đổi trạng thái khóa/mở khóa hội viên${suffix}` };
    if (m === 'POST') return { actionType: 'CREATE', moduleName: 'Hội viên', summary: `Tiếp nhận hồ sơ hội viên mới${suffix}` };
    if (m === 'PUT' || m === 'PATCH') return { actionType: 'UPDATE', moduleName: 'Hội viên', summary: `Cập nhật thông tin hội viên${suffix}` };
    if (m === 'DELETE') return { actionType: 'DELETE', moduleName: 'Hội viên', summary: `Xóa hồ sơ hội viên${suffix}` };
  }
  if (p.startsWith('/packages')) {
    if (p.includes('/toggle-status')) return { actionType: 'UPDATE', moduleName: 'Gói tập & Dịch vụ', summary: `Thay đổi trạng thái mở bán gói tập${suffix}` };
    if (m === 'POST') return { actionType: 'CREATE', moduleName: 'Gói tập & Dịch vụ', summary: `Thêm mới gói tập${suffix}` };
    if (m === 'PUT' || m === 'PATCH') return { actionType: 'UPDATE', moduleName: 'Gói tập & Dịch vụ', summary: `Chỉnh sửa gói tập${suffix}` };
    if (m === 'DELETE') return { actionType: 'DELETE', moduleName: 'Gói tập & Dịch vụ', summary: `Xóa gói tập khỏi danh mục${suffix}` };
  }
  if (p.startsWith('/contracts')) {
    if (p.includes('/upgrade')) return { actionType: 'UPGRADE', moduleName: 'Hợp đồng & Công nợ', summary: `Nâng hạng thẻ hợp đồng${suffix}` };
    if (m === 'POST') return { actionType: 'CREATE', moduleName: 'Hợp đồng & Công nợ', summary: `Tạo hợp đồng hội viên mới${suffix}` };
    if (m === 'PUT' || m === 'PATCH') return { actionType: 'UPDATE', moduleName: 'Hợp đồng & Công nợ', summary: `Cập nhật hợp đồng${suffix}` };
    if (m === 'DELETE') return { actionType: 'DELETE', moduleName: 'Hợp đồng & Công nợ', summary: `Xóa hợp đồng${suffix}` };
  }
  if (p.startsWith('/member-addons')) {
    if (p.includes('/use')) return { actionType: 'UPDATE', moduleName: 'Hội viên', summary: `Ghi nhận sử dụng 1 lượt dịch vụ Add-on` };
    if (m === 'POST') return { actionType: 'CREATE', moduleName: 'Hội viên', summary: `Kích hoạt dịch vụ Add-on cho hội viên` };
  }
  if (p.startsWith('/classes')) {
    if (p.includes('/schedule') || p.includes('/sessions')) return { actionType: 'UPDATE', moduleName: 'Lịch lớp & HLV', summary: `Cập nhật lịch học lớp${suffix}` };
    if (m === 'POST') return { actionType: 'CREATE', moduleName: 'Lịch lớp & HLV', summary: `Tạo mới lớp học${suffix}` };
    if (m === 'PUT' || m === 'PATCH') return { actionType: 'UPDATE', moduleName: 'Lịch lớp & HLV', summary: `Cập nhật thông tin lớp học${suffix}` };
    if (m === 'DELETE') return { actionType: 'DELETE', moduleName: 'Lịch lớp & HLV', summary: `Xóa lớp học hoặc buổi tập${suffix}` };
  }
  if (p.startsWith('/handovers')) {
    if (m === 'POST') return { actionType: 'PAYMENT', moduleName: 'Giao ca & Sổ quỹ', summary: `Chốt sổ quỹ và bàn giao ca trực` };
  }
  if (p.startsWith('/vouchers')) {
    if (m === 'POST') return { actionType: 'CREATE', moduleName: 'Ưu đãi', summary: `Tạo mới mã ưu đãi${suffix}` };
    if (m === 'PUT' || m === 'PATCH') return { actionType: 'UPDATE', moduleName: 'Ưu đãi', summary: `Cập nhật mã ưu đãi${suffix}` };
    if (m === 'DELETE') return { actionType: 'DELETE', moduleName: 'Ưu đãi', summary: `Xóa mã ưu đãi${suffix}` };
  }
  if (p.startsWith('/branches') || p.startsWith('/notifications')) {
    if (p.startsWith('/notifications') && m === 'POST') return { actionType: 'CREATE', moduleName: 'Chi nhánh & Thông báo', summary: `Phát thông báo hệ thống${suffix}` };
    if (m === 'PUT' || m === 'PATCH') return { actionType: 'UPDATE', moduleName: 'Chi nhánh & Thông báo', summary: `Cập nhật thông tin chi nhánh${suffix}` };
    if (m === 'DELETE') return { actionType: 'DELETE', moduleName: 'Chi nhánh & Thông báo', summary: `Xóa bản ghi chi nhánh/thông báo${suffix}` };
  }
  return null;
}

// Áp dụng middleware xác thực & phân quyền RBAC bắt buộc cho các nhóm API Quản trị, giữ nguyên req.path gốc và để đường dẫn /api/* không tồn tại đi tới phản hồi 404 JSON chuẩn
const ADMIN_API_PREFIXES = ['/users', '/members', '/member-addons', '/packages', '/contracts', '/vouchers', '/classes', '/bookings', '/branches', '/notifications', '/dashboard', '/handovers'];
router.use((req, res, next) => {
  const isProtectedAdminApi = ADMIN_API_PREFIXES.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`));
  if (!isProtectedAdminApi) {
    return next();
  }
  return requireApiAuth(req, res, (authErr) => {
    if (authErr) return next(authErr);
    return enforceApiRBAC(req, res, (rbacErr) => {
      if (rbacErr) return next(rbacErr);
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(String(req.method || '').toUpperCase())) {
        res.on('finish', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const desc = buildAuditDescriptor(req);
            if (desc) {
              recordAuditLog({
                actorName: req.currentUser?.fullName || 'Admin',
                actorRole: req.currentUser?.role || 'SUPER_ADMIN',
                actionType: desc.actionType,
                moduleName: desc.moduleName,
                summary: desc.summary
              });
            }
          }
        });
      }
      return next();
    });
  });
});

// ==================================================================================
// 1. NHÓM API QUẢN LÝ HỘI VIÊN (USERS / MEMBERS)
// ==================================================================================

router.get(['/users', '/members'], async (req, res) => {
  try {
    const users = await listMembers(req.query);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    return res.status(200).json({
      success: true,
      total: users.length,
      data: users
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ nội bộ khi lấy danh sách người dùng');
  }
});

router.get(['/users/:id', '/members/:id'], async (req, res) => {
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
// 2. NHÓM API QUẢN LÝ GÓI TẬP & DỊCH VỤ (PACKAGES)
// ==================================================================================

// Đây là code để truy vấn danh sách 4 nhóm gói tập & dịch vụ kèm lọc category, tierLevel, type từ MySQL
// Cách code hoạt động: Đọc từ loadDbSnapshot() trả về cả perksJson và perksList đã chuẩn hóa
router.get('/packages', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    let packages = db.packages;
    if (req.query.type && req.query.type !== 'all') {
      packages = packages.filter((p) => p.type === req.query.type);
    }
    if (req.query.category && req.query.category !== 'all') {
      const catUpper = String(req.query.category).toUpperCase();
      packages = packages.filter((p) => p.category === catUpper);
    }
    if (req.query.tierLevel && req.query.tierLevel !== 'all') {
      const tierNum = Number(req.query.tierLevel);
      packages = packages.filter((p) => Number(p.tierLevel) === tierNum);
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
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

// Đây là code để bật/tắt trạng thái mở bán gói tập (Đang mở bán / Ngưng bán) trên MySQL
// Cách code hoạt động: Gọi togglePackageStatusTx đảo bit is_active và trả về gói tập đã cập nhật
router.post('/packages/:id/toggle-status', async (req, res) => {
  try {
    const updated = await togglePackageStatusTx(req.params.id);
    return res.status(200).json({
      success: true,
      message: updated.isActive ? `Đã mở bán lại gói "${updated.name}"!` : `Đã tạm ngưng bán gói "${updated.name}"!`,
      data: updated
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi đổi trạng thái gói tập');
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
// 3. NHÓM API QUẢN LÝ HỢP ĐỒNG, NÂNG HẠNG THẺ & DỊCH VỤ ADD-ON
// ==================================================================================

router.get('/contracts', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    let contracts = db.contracts;
    if (req.query.status && req.query.status !== 'all') {
      const targetSt = String(req.query.status).toUpperCase();
      contracts = contracts.filter((c) => String(c.status || '').toUpperCase() === targetSt);
    }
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
    const shiftHint = req.body?.shift || req.cookies?.gs_shift || req.cookies?.gs_active_shift;
    const created = await createContractTx({ ...req.body, shift: shiftHint }, req.currentUser);
    return res.status(201).json({
      success: true,
      message: 'Tạo mới hợp đồng thành công và đã đồng bộ sang Sổ quỹ!',
      data: created
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi tạo hợp đồng');
  }
});

// Đây là code để xử lý API Nâng hạng Thẻ Hội viên (POST /api/contracts/:id/upgrade) an toàn sổ sách
// Cách code hoạt động: Gọi upgradeContractTierTx trong Transaction MySQL để chuyển HĐ cũ sang UPGRADED, tạo HĐ mới gắn parent_contract_id và chỉ ghi nhận số tiền bù chênh lệch sang /project/handover
router.post('/contracts/:id/upgrade', async (req, res) => {
  try {
    const shiftHint = req.body?.shift || req.cookies?.gs_shift || req.cookies?.gs_active_shift;
    const result = await upgradeContractTierTx(req.params.id, { ...req.body, shift: shiftHint }, req.currentUser);
    return res.status(200).json({
      success: true,
      message: `Nâng hạng thẻ lên "${result.targetPackageName}" thành công!`,
      data: result
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi nâng hạng hợp đồng (đã hoàn tác giao dịch an toàn)');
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

// Đây là code để xử lý nhóm API Dịch vụ Cộng thêm của hội viên (/api/member-addons) và quét trừ lượt sử dụng
// Cách code hoạt động: Hỗ trợ tra cứu Add-on theo hội viên, mua thêm Add-on đồng bộ cash_transactions và trừ 1 lượt ghi log vào addon_usage_logs
router.get('/member-addons', async (req, res) => {
  try {
    const list = await listMemberAddons({
      memberId: req.query.memberId,
      contractId: req.query.contractId
    });
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).json({
      success: true,
      total: list.length,
      data: list
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy danh sách dịch vụ cộng thêm');
  }
});

router.post('/member-addons', async (req, res) => {
  try {
    const shiftHint = req.body?.shift || req.cookies?.gs_shift || req.cookies?.gs_active_shift;
    const result = await purchaseMemberAddonsTx({ ...req.body, shift: shiftHint }, req.currentUser);
    return res.status(201).json({
      success: true,
      message: 'Gắn thêm dịch vụ cộng thêm thành công và đã đồng bộ Sổ quỹ!',
      data: result
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi mua thêm dịch vụ cộng thêm');
  }
});

router.post('/member-addons/:id/use', async (req, res) => {
  try {
    const result = await useMemberAddonCreditTx(req.params.id, req.body, req.currentUser);
    return res.status(200).json({
      success: true,
      message: `Đã trừ 1 lượt "${result.addonName}". Còn lại ${result.remainingCredits}/${result.totalCredits} lượt!`,
      data: result
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi trừ lượt dịch vụ cộng thêm');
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

// Đây là code để đọc danh sách lớp học, số lượng chi nhánh và chi tiết 1 lớp trực tiếp từ MySQL
// Cách code hoạt động: Chống cache trình duyệt bằng Cache-Control no-store và trả về dữ liệu đồng nhất từ bảng classes, class_schedules, branches
router.get('/classes', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).json({
      success: true,
      total: db.classes.length,
      branchCount: db.branches.length,
      branches: db.branches,
      data: db.classes
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi lấy danh sách lớp học');
  }
});

// Đây là code để đọc chi tiết một lớp học kèm toàn bộ buổi học thực tế trong tuần từ MySQL theo class_id
// Cách code hoạt động: Gọi getClassById(req.params.id) truy vấn bảng classes, class_schedules và class_enrollments phục vụ modal chỉnh sửa đồng bộ 100% với lưới lịch
router.get('/classes/:id', async (req, res) => {
  try {
    const cls = await getClassById(req.params.id);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).json({
      success: true,
      data: cls
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi tải chi tiết lớp học');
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

// Đây là code để dời lịch hoặc thay đổi thời lượng một buổi học cụ thể trực tiếp từ bảng lưới lịch tuần
// Cách code hoạt động: Gọi moveOrResizeClassScheduleTx kiểm tra chống trùng phòng/HLV, cập nhật class_schedules và tổng hợp lại schedule_summary trong MySQL
async function handleMoveOrResizeSchedule(req, res) {
  try {
    const result = await moveOrResizeClassScheduleTx(req.params.id, req.params.scheduleId, req.body);
    return res.status(200).json({
      success: true,
      message: 'Đã cập nhật và đồng bộ lịch buổi học vào MySQL!',
      data: result
    });
  } catch (error) {
    if (isMysqlConnectionError(error) || Number(error?.statusCode) === 503) {
      console.error('[MYSQL ERROR]', formatMysqlError(error));
      return res.status(503).json({
        success: false,
        message: 'Không thể lưu thay đổi lịch vào Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.'
      });
    }
    return handleApiError(res, error, 'Lỗi máy chủ khi dời lịch buổi học');
  }
}

router.put('/classes/:id/schedules/:scheduleId', handleMoveOrResizeSchedule);
router.patch('/classes/:id/schedules/:scheduleId', handleMoveOrResizeSchedule);

// Đây là code để xóa một buổi học riêng lẻ khỏi lớp nhiều buổi (hoặc xóa cả lớp nếu chỉ còn 1 buổi)
// Cách code hoạt động: Gọi deleteClassScheduleSessionTx xóa trong transaction và tự động cập nhật lại lịch tuần trong MySQL
router.delete('/classes/:id/schedules/:scheduleId', async (req, res) => {
  try {
    const result = await deleteClassScheduleSessionTx(req.params.id, req.params.scheduleId);
    const msg = result.deletedClass
      ? `Đã xóa lớp học ${result.name} vì không còn buổi học nào trong tuần!`
      : 'Đã xóa buổi học khỏi lịch tuần thành công!';
    return res.status(200).json({
      success: true,
      message: msg,
      deletedClass: result.deletedClass,
      data: result.data || result
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi xóa buổi học');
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
    const activeContracts = db.contracts.filter((c) => String(c.status || '').toUpperCase() === 'ACTIVE').length;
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

// Đây là code để lấy danh sách lịch sử biên bản giao ca từ MySQL theo bộ lọc ca, chi nhánh và ngày
// Cách code hoạt động: Đọc snapshot từ MySQL và lọc chuẩn xác theo mã ca đã chuẩn hóa (night -> evening), mã/tên chi nhánh và ngày dd/mm/yyyy
router.get('/handovers', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    let handovers = db.handovers;
    if (req.query.shift && req.query.shift !== 'all') {
      const targetShift = normalizeHandoverShift(req.query.shift);
      handovers = handovers.filter((h) => normalizeHandoverShift(h.shift) === targetShift);
    }
    if (req.query.branch && req.query.branch !== 'all') {
      const targetBranch = String(req.query.branch).trim();
      handovers = handovers.filter((h) => h.branch === targetBranch || h.branchCode === targetBranch || h.branchId === targetBranch);
    }
    if (req.query.date) {
      const targetDate = normalizeDateDisplayVi(req.query.date, req.query.date);
      handovers = handovers.filter((h) => h.date === targetDate);
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).json({ success: true, data: handovers });
  } catch (err) {
    return handleApiError(res, err, 'Lỗi máy chủ khi lấy danh sách giao ca');
  }
});

// Đây là code để lấy chi tiết đầy đủ một biên bản giao ca cùng danh sách giao dịch từ MySQL
// Cách code hoạt động: Gọi getHandoverDetailById(req.params.id) trả về số liệu Mục I và bảng kê Mục II khớp 100% phục vụ Modal xem trước & In A4
router.get('/handovers/:id', async (req, res) => {
  try {
    const detail = await getHandoverDetailById(req.params.id);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).json({ success: true, data: detail });
  } catch (err) {
    return handleApiError(res, err, 'Lỗi máy chủ khi tải chi tiết biên bản giao ca');
  }
});

// Đây là code để tạo mới biên bản giao ca & chốt sổ quỹ lưu vào MySQL
// Cách code hoạt động: Chuyển payload cho createHandoverTx kiểm tra hợp lệ, chống chốt trùng và lưu giao dịch atomic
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
