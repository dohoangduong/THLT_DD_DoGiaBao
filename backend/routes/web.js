// Đây là code để điều hướng các trang Web Quản trị Admin CMS (/project/*) kèm Xác thực phiên và Phân quyền Cấp bậc & Ca trực trên MySQL
// Cách code hoạt động: Xác thực phiên qua requireWebAuth và enforceWebRoleAccess, truy vấn toàn bộ dữ liệu từ MySQL (loadDbSnapshot), kết xuất giao diện SSR và hiển thị trang thông báo lỗi thân thiện nếu dịch vụ MySQL trên XAMPP chưa bật

const express = require('express');
const router = express.Router();
const { MYSQL_OFFLINE_MESSAGE, isMysqlConnectionError, formatMysqlError } = require('../config/mysql');
const { loadDbSnapshot } = require('../utils/db');
const {
  authenticateAsync,
  getUserFromRequest,
  createSession,
  destroySession,
  requireWebAuth,
  enforceWebRoleAccess
} = require('../utils/auth');
const { getShiftMetrics, buildDynamicShiftSyncData } = require('../utils/shiftMetrics');

const { renderLoginPage } = require('../views/loginView');
const { renderDashboardPage } = require('../views/dashboardView');
const { renderUserPage } = require('../views/userView');
const { renderPackagePage } = require('../views/packageView');
const { renderContractPage } = require('../views/contractView');
const { renderClassPage } = require('../views/classView');
const { renderVoucherPage } = require('../views/voucherView');
const { renderBranchPage } = require('../views/branchView');
const { renderHandoverPage } = require('../views/handoverView');

// Đây là code để hiển thị trang báo lỗi kết nối MySQL thân thiện chuẩn Light Mode mà không làm sập máy chủ Express
// Cách code hoạt động: Kiểm tra lỗi kết nối MySQL (ECONNREFUSED...), trả về HTTP 503 kèm thông điệp hướng dẫn kiểm tra XAMPP cổng 3306
function renderWebDbError(res, error) {
  const isConnErr = isMysqlConnectionError(error);
  if (isConnErr) {
    console.error('[MYSQL ERROR]', formatMysqlError(error));
  }
  const status = isConnErr ? 503 : 500;
  const msg = isConnErr ? MYSQL_OFFLINE_MESSAGE : ('Lỗi máy chủ nội bộ: ' + error.message);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(status).send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Gays Station | Lỗi kết nối Cơ sở dữ liệu</title>
</head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #F5F6F8; color: #0F172A; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px;">
  <div style="max-width: 480px; width: 100%; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 28px; box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06); text-align: center;">
    <img src="/img/Logo_Transparent.png" alt="Gays Station" style="height: 44px; margin-bottom: 16px;" />
    <h2 style="font-size: 18px; font-weight: 700; color: #DC2626; margin: 0 0 10px;">Lỗi kết nối hệ thống dữ liệu</h2>
    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px;">${msg}</p>
    <a href="/project" style="display: inline-block; padding: 10px 20px; background: #0088FF; color: #FFFFFF; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 13.5px;">Thử tải lại trang</a>
  </div>
</body>
</html>`);
}

// Đây là code để hiển thị màn hình Đăng nhập Web Quản trị (GET /project/login)
// Cách code hoạt động: Nếu đã đăng nhập thì chuyển thẳng về /project, ngược lại hiển thị trang đăng nhập Split-Screen Live Video Canvas
router.get('/project/login', (req, res) => {
  const user = getUserFromRequest(req);
  if (user) {
    return res.redirect('/project');
  }
  const html = renderLoginPage();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(html);
});

// Đây là code để xử lý form đăng nhập qua POST /project/login xác thực trên MySQL
// Cách code hoạt động: Xác thực tài khoản trong bảng staff_accounts bằng scrypt, cấp sessionToken gắn SERVER_BOOT_ID và điều hướng về /project
router.post('/project/login', async (req, res) => {
  try {
    const username = (req.body.username || '').toString().trim().toLowerCase();
    const password = (req.body.password || '').toString().trim();
    const result = await authenticateAsync(username, password);

    if (!result.success) {
      const html = renderLoginPage(result.message);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(result.statusCode || 400).send(html);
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

    return res.redirect('/project');
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để xử lý Đăng xuất Web Quản trị (/project/logout)
// Cách code hoạt động: Hủy phiên trong activeSessions, xóa sạch mọi cookie phiên và chuyển hướng về /project/login
router.get('/project/logout', (req, res) => {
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
  return res.redirect(302, '/project/login');
});

router.post('/project/logout', (req, res) => {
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
  return res.status(200).json({ success: true, redirect: '/project/login' });
});

// Đây là code để chuyển hướng mọi truy cập vào đường dẫn quản trị cũ (/admin) sang Web Quản trị chuẩn (/project)
// Cách code hoạt động: Trả về mã HTTP 302 chuyển thẳng tới /project (nếu chưa đăng nhập sẽ tự điều hướng về /project/login)
router.get(['/admin', '/admin/*'], (_req, res) => {
  return res.redirect(302, '/project');
});

// Áp dụng middleware kiểm tra đăng nhập và phân quyền RBAC cho các trang Web Quản trị (/project/*)
router.use('/project', requireWebAuth, enforceWebRoleAccess);

// Đây là code để hiển thị trang Dashboard Tổng quan (/project) lấy số liệu trực tiếp từ MySQL
// Cách code hoạt động: Nạp snapshot từ MySQL, tính toán số liệu theo ca bằng getShiftMetrics và kết xuất dashboardView kèm biểu đồ Highcharts 3D cục bộ
router.get('/project', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const currentUser = req.currentUser;
    const isStaff = currentUser && currentUser.role && currentUser.role.startsWith('STAFF_');

    let activeShift = 'morning';
    if (isStaff) {
      if (currentUser.role === 'STAFF_AFTERNOON') activeShift = 'afternoon';
      else if (currentUser.role === 'STAFF_EVENING') activeShift = 'evening';
    } else {
      activeShift = req.query.shift || req.cookies?.gs_active_shift || req.cookies?.gs_shift || 'morning';
    }

    res.cookie('gs_active_shift', activeShift, { path: '/', sameSite: 'Lax', maxAge: 604800000 });
    res.cookie('gs_shift', activeShift, { path: '/', sameSite: 'Lax', maxAge: 604800000 });

    const shiftMetrics = getShiftMetrics(db, activeShift);
    const dynamicShiftSyncData = buildDynamicShiftSyncData(db);

    const html = renderDashboardPage({
      totalMembers: db.users.length,
      activeContracts: shiftMetrics.activeContracts,
      totalPackages: db.packages.filter((p) => p.isActive).length,
      totalRevenue: shiftMetrics.totalRevenue,
      totalDebt: shiftMetrics.totalDebt,
      debtContracts: shiftMetrics.debtContracts,
      contracts: db.contracts,
      classes: db.classes,
      recentContracts: db.contracts.slice(0, 5),
      recentCheckins: db.checkins.slice(0, 5),
      currentUser,
      activeShift,
      shiftSyncData: dynamicShiftSyncData
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để hiển thị màn hình Quản lý Hội viên (/project/user) từ MySQL
// Cách code hoạt động: Đọc danh sách members và branches từ MySQL, kết xuất userView theo vai trò RBAC
router.get('/project/user', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const html = renderUserPage(db.users, db.branches, req.currentUser);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để hiển thị màn hình Quản lý Gói tập (/project/packages) từ MySQL
// Cách code hoạt động: Đọc danh sách membership_packages từ MySQL và kết xuất packageView
router.get('/project/packages', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const html = renderPackagePage(db.packages, req.currentUser);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để hiển thị màn hình Quản lý Hợp đồng & Công nợ (/project/contracts) từ MySQL
// Cách code hoạt động: Đọc contracts, members, membership_packages, branches từ MySQL và kết xuất contractView
router.get('/project/contracts', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const html = renderContractPage(db.contracts, db.users, db.packages, db.branches, req.currentUser);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để hiển thị màn hình Quản lý Lớp học & Đặt lịch (/project/classes) từ MySQL
// Cách code hoạt động: Đọc classes, bookings, branches từ MySQL và kết xuất classView
router.get('/project/classes', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const html = renderClassPage(db.classes, db.bookings, db.branches, req.currentUser);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để hiển thị màn hình Quản lý Mã ưu đãi (/project/vouchers) từ MySQL
// Cách code hoạt động: Đọc vouchers từ MySQL và kết xuất voucherView
router.get('/project/vouchers', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const html = renderVoucherPage(db.vouchers, req.currentUser);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để hiển thị màn hình Quản lý Chi nhánh & Thông báo (/project/branches) từ MySQL
// Cách code hoạt động: Đọc 19 branches và notifications từ MySQL và kết xuất branchView
router.get('/project/branches', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const html = renderBranchPage(db.branches, db.notifications, req.currentUser);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để hiển thị màn hình Giao ca & Sổ quỹ (/project/handover) từ MySQL
// Cách code hoạt động: Tổng hợp cash_transactions và handover_records theo ca/chi nhánh từ MySQL và kết xuất handoverView hỗ trợ in biên bản A4
router.get('/project/handover', async (req, res) => {
  try {
    const db = await loadDbSnapshot();
    const currentUser = req.currentUser;
    const isStaff = currentUser && (
      currentUser.role === 'STAFF_MORNING' ||
      currentUser.role === 'STAFF_AFTERNOON' ||
      currentUser.role === 'STAFF_EVENING'
    );

    let activeShift = 'morning';
    let activeShiftName = 'Ca Sáng (06:00 – 14:00)';
    let activeBranch = 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12';
    let activeBranchCode = 'CS01';

    if (isStaff) {
      if (currentUser.role === 'STAFF_AFTERNOON') {
        activeShift = 'afternoon';
        activeShiftName = 'Ca Chiều (14:00 – 22:00)';
      } else if (currentUser.role === 'STAFF_EVENING') {
        activeShift = 'evening';
        activeShiftName = 'Ca Tối (22:00 – 06:00)';
      }
    } else {
      const selectedShift = req.query.shift || req.cookies?.gs_shift;
      if (selectedShift) {
        activeShift = selectedShift;
        if (activeShift === 'afternoon') activeShiftName = 'Ca Chiều (14:00 – 22:00)';
        else if (activeShift === 'evening') activeShiftName = 'Ca Tối (22:00 – 06:00)';
        else if (activeShift === 'all') activeShiftName = 'Tất cả ca trực';
        else if (activeShift === 'morning') activeShiftName = 'Ca Sáng (06:00 – 14:00)';
      }
      if (req.query.branch) {
        activeBranch = req.query.branch;
      }
    }

    const html = renderHandoverPage({
      currentUser,
      isStaff,
      activeShift,
      activeShiftName,
      activeBranch,
      activeBranchCode,
      selectedDate: req.query.date || '24/11/2026',
      transactions: db.transactions,
      handovers: db.handovers,
      branches: db.branches
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (error) {
    return renderWebDbError(res, error);
  }
});

// Đây là code để chuyển hướng đường dẫn gốc (/) sang App Hội viên (/home)
// Cách code hoạt động: Tự động chuyển người dùng truy cập http://localhost:3000/ sang màn hình chính /home của App Hội viên
router.get('/', (_req, res) => {
  return res.redirect(302, '/home');
});

module.exports = router;
