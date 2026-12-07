// Đây là code để xử lý xác thực tài khoản từ bảng staff_accounts & members trên MySQL và phân quyền RBAC & Shift-Based Access Control
// Cách code hoạt động: Truy vấn trực tiếp bảng staff_accounts trong MySQL để kiểm tra mật khẩu hash scrypt khi đăng nhập (/project/login, /api/auth/login), quản lý phiên gắn SERVER_BOOT_ID trong RAM, quản lý phiên hội viên gs_member_session cho App /home và trả về thông báo lỗi chuẩn

const crypto = require('crypto');
const {
  getPool,
  verifyPasswordHash,
  isMysqlConnectionError,
  formatMysqlError
} = require('../config/mysql');
const { SEED_STAFF_ACCOUNTS } = require('../database/seed_mysql');

const SERVER_BOOT_ID = Date.now().toString(36);
const MEMBER_TOKEN_SECRET = process.env.MEMBER_TOKEN_SECRET || 'gays_station_member_secret_v1';
const activeSessions = new Map();
const memberSessions = new Map();
const revokedMemberTokens = new Set();

// Giữ tham chiếu ACCOUNTS để tương thích cấu trúc dữ liệu nội bộ
const ACCOUNTS = SEED_STAFF_ACCOUNTS;

// Đây là code để tạo phiên làm việc mới cho Quản trị/Nhân viên gắn với SERVER_BOOT_ID hiện tại
// Cách code hoạt động: Sinh chuỗi token ngẫu nhiên gắn bootId và lưu vào Map activeSessions
function createSession(user) {
  const rand = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
  const token = `gs_${SERVER_BOOT_ID}_${rand}_${Date.now().toString(36)}`;
  const sessionData = {
    ...user,
    sessionToken: token,
    bootId: SERVER_BOOT_ID,
    createdAt: Date.now()
  };
  activeSessions.set(token, sessionData);
  return token;
}

// Đây là code để lấy phiên làm việc Quản trị/Nhân viên từ token
// Cách code hoạt động: Kiểm tra sự tồn tại và đối chiếu đúng SERVER_BOOT_ID
function getSession(token) {
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;
  if (session.bootId !== SERVER_BOOT_ID) {
    activeSessions.delete(token);
    return null;
  }
  return session;
}

// Đây là code để hủy phiên làm việc Quản trị/Nhân viên khi đăng xuất
// Cách code hoạt động: Xóa token khỏi Map activeSessions
function destroySession(token) {
  if (token) {
    activeSessions.delete(token);
  }
}

// Đây là code để tạo, truy xuất và hủy phiên làm việc riêng cho Hội viên App (8081 & /home)
// Cách code hoạt động: Sinh token HMAC-SHA256 kèm payload memberId để giữ phiên ổn định giữa các lần reload, đồng thời đọc linh hoạt từ Authorization Bearer Header hoặc cookie gs_member_session
function createMemberSession(member) {
  const payloadObj = {
    memberId: member.id,
    phoneNumber: member.phoneNumber || '',
    ts: Date.now(),
    nonce: Math.random().toString(36).substring(2, 10)
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sigHex = crypto.createHmac('sha256', MEMBER_TOKEN_SECRET).update(payloadB64).digest('hex');
  const token = `gsm_${payloadB64}.${sigHex}`;
  memberSessions.set(token, {
    memberId: member.id,
    fullName: member.fullName,
    phoneNumber: member.phoneNumber,
    bootId: SERVER_BOOT_ID,
    createdAt: Date.now()
  });
  return token;
}

function extractMemberTokenFromRequest(req) {
  if (req.headers && req.headers.authorization) {
    const authHeader = String(req.headers.authorization);
    if (authHeader.startsWith('Bearer ')) {
      const bearer = authHeader.substring(7).trim();
      if (bearer) return bearer;
    }
  }
  if (req.cookies && req.cookies.gs_member_session) {
    return String(req.cookies.gs_member_session).trim();
  }
  if (req.headers && req.headers.cookie) {
    const m = String(req.headers.cookie).match(/(?:^|;\s*)gs_member_session=([^;]+)/);
    if (m) return decodeURIComponent(m[1]).trim();
  }
  return null;
}

function getMemberSession(req) {
  const token = extractMemberTokenFromRequest(req);
  if (!token || revokedMemberTokens.has(token)) return null;
  const cached = memberSessions.get(token);
  if (cached) return cached;

  if (token.startsWith('gsm_') && token.includes('.')) {
    try {
      const dotIdx = token.indexOf('.');
      const payloadB64 = token.slice(4, dotIdx);
      const sigHex = token.slice(dotIdx + 1);
      const expectedSig = crypto.createHmac('sha256', MEMBER_TOKEN_SECRET).update(payloadB64).digest('hex');
      const sigBuf = Buffer.from(sigHex, 'hex');
      const expBuf = Buffer.from(expectedSig, 'hex');
      if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
        const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
        if (parsed && parsed.memberId) {
          const restored = {
            memberId: parsed.memberId,
            phoneNumber: parsed.phoneNumber || '',
            createdAt: parsed.ts || Date.now()
          };
          memberSessions.set(token, restored);
          return restored;
        }
      }
    } catch (_err) {
      return null;
    }
  }
  return null;
}

function destroyMemberSession(token) {
  if (token) {
    revokedMemberTokens.add(token);
    memberSessions.delete(token);
  }
}

// Đây là code để xác thực đồng bộ tài khoản Quản trị/Nhân viên trực tiếp từ MySQL staff_accounts
// Cách code hoạt động: Tìm bản ghi khớp username, quick_login_code (1..5) hoặc bí danh trong aliases_json, kiểm tra mật khẩu bằng verifyPasswordHash scrypt
async function authenticateAsync(username, password) {
  if (!username || !password || String(username).trim() === '' || String(password).trim() === '') {
    return {
      success: false,
      statusCode: 400,
      message: 'Vui lòng nhập đầy đủ tên tài khoản và mật khẩu!'
    };
  }

  const cleanUser = String(username).trim().toLowerCase();
  const cleanPass = String(password).trim();

  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM staff_accounts WHERE is_active = 1');
    const matched = rows.find((acc) => {
      const uname = String(acc.username || '').toLowerCase();
      const qCode = String(acc.quick_login_code || '').toLowerCase();
      let aliases = [];
      try { aliases = JSON.parse(acc.aliases_json || '[]'); } catch { aliases = []; }
      return uname === cleanUser || qCode === cleanUser || aliases.includes(cleanUser);
    });

    if (!matched || !verifyPasswordHash(cleanPass, matched.password_hash)) {
      return {
        success: false,
        statusCode: 401,
        message: 'Tài khoản hoặc mật khẩu không chính xác.'
      };
    }

    return {
      success: true,
      user: {
        id: matched.id,
        username: matched.username,
        fullName: matched.full_name,
        role: matched.role,
        roleLabel: matched.role_label,
        allowedShifts: String(matched.allowed_shifts || 'morning').split(','),
        branchId: matched.branch_id,
        branch: matched.branch_scope_label,
        avatarText: matched.avatar_text || 'GS'
      }
    };
  } catch (err) {
    if (isMysqlConnectionError(err)) {
      return {
        success: false,
        statusCode: 503,
        message: formatMysqlError(err)
      };
    }
    return {
      success: false,
      statusCode: 500,
      message: 'Lỗi xác thực máy chủ MySQL: ' + err.message
    };
  }
}

// Đây là code để trích xuất phiên người dùng từ Cookie hoặc Authorization Bearer Header
// Cách code hoạt động: Đọc gs_session/gs_auth hoặc Authorization Bearer và đối chiếu activeSessions
function getUserFromRequest(req) {
  try {
    let token = null;

    if (req.cookies) {
      if (req.cookies.gs_session) token = req.cookies.gs_session;
      else if (req.cookies.gs_auth) token = req.cookies.gs_auth;
    }

    if (!token && req.headers && req.headers.cookie) {
      const matchSess = req.headers.cookie.match(/(?:^|;\s*)gs_session=([^;]+)/);
      if (matchSess) {
        token = decodeURIComponent(matchSess[1]);
      } else {
        const matchAuth = req.headers.cookie.match(/(?:^|;\s*)gs_auth=([^;]+)/);
        if (matchAuth) token = decodeURIComponent(matchAuth[1]);
      }
    }

    if (!token && req.headers && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7).trim();
      }
    }

    if (!token) return null;
    return getSession(token) || null;
  } catch (err) {
    return null;
  }
}

// Đây là code để bảo vệ toàn bộ tuyến đường Web Quản trị (/project/*)
// Cách code hoạt động: Sử dụng req.originalUrl (không bị Express router strip tiền tố /project) để nhận diện đường dẫn đầy đủ, bắt buộc phiên đăng nhập hợp lệ nếu không xóa cookie cũ và điều hướng về /project/login; để trống /login và /logout cho App Hội viên
function requireWebAuth(req, res, next) {
  const fullPath = String(req.originalUrl || req.path || '').split('?')[0];
  if (fullPath === '/project/login') {
    const user = getUserFromRequest(req);
    if (user) {
      return res.redirect('/project');
    }
    return next();
  }

  if (fullPath === '/project/logout') {
    const token = req.cookies?.gs_session || req.cookies?.gs_auth;
    destroySession(token);
    res.clearCookie('gs_session', { path: '/' });
    res.clearCookie('gs_auth', { path: '/' });
    res.setHeader('Set-Cookie', [
      'gs_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT',
      'gs_auth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT'
    ]);
    return res.redirect('/project/login');
  }

  const user = getUserFromRequest(req);
  if (!user) {
    res.clearCookie('gs_session', { path: '/' });
    res.clearCookie('gs_auth', { path: '/' });
    res.setHeader('Set-Cookie', [
      'gs_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT',
      'gs_auth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT'
    ]);
    return res.redirect('/project/login');
  }

  req.currentUser = user;
  next();
}

// Đây là code để kiểm tra phân quyền truy cập các trang Web Quản trị theo vai trò (RBAC)
// Cách code hoạt động: Cho phép Nhân viên ca trực (TK 1-3) xem danh mục Gói tập & So sánh hạng thẻ, quản lý Hợp đồng/Hội viên/Lớp học/Giao ca nhưng khóa trang Ưu đãi & Chi nhánh; Ban Quản lý (TK 4) mở toàn quyền trừ Chương trình Ưu đãi
function enforceWebRoleAccess(req, res, next) {
  const user = req.currentUser;
  if (!user) return res.redirect('/project/login');

  const path = String(req.originalUrl || req.path || '').split('?')[0];
  const isStaff = user.role.startsWith('STAFF_');
  const isManager = user.role === 'BRANCH_MANAGER';

  if (isStaff) {
    if (
      path.startsWith('/project/vouchers') ||
      path.startsWith('/project/branches')
    ) {
      return res.redirect('/project?forbidden=1');
    }
  }

  if (isManager) {
    if (path.startsWith('/project/vouchers')) {
      return res.redirect('/project?forbidden=1');
    }
  }

  next();
}

// Đây là code để kiểm tra đăng nhập bắt buộc cho nhóm REST API Quản trị
// Cách code hoạt động: Ngoại lệ nhóm endpoint đăng nhập/hội viên tự đăng ký, các API quản trị khác trả 401 khi phiên hết hạn
function requireApiAuth(req, res, next) {
  if (
    req.path === '/auth/login' ||
    req.path === '/auth/member-login' ||
    req.path === '/auth/logout' ||
    req.path === '/user/login' ||
    req.path === '/user/register' ||
    req.path === '/member/login' ||
    req.path.startsWith('/member/')
  ) {
    return next();
  }

  const user = getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
    });
  }

  req.currentUser = user;
  next();
}

// Đây là code để kiểm tra phân quyền thao tác ghi (POST/PUT/DELETE) trên Backend API theo vai trò RBAC
// Cách code hoạt động: Cho phép Admin Tổng toàn quyền; giới hạn Quản lý và Nhân viên trực ca theo đúng nghiệp vụ phòng tập
function enforceApiRBAC(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }

  if (
    req.path === '/auth/login' ||
    req.path === '/auth/member-login' ||
    req.path === '/auth/logout' ||
    req.path === '/user/login' ||
    req.path === '/user/register' ||
    req.path === '/member/login' ||
    req.path.startsWith('/member/')
  ) {
    return next();
  }

  const user = req.currentUser || getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
    });
  }

  const role = user.role;
  const path = req.path;
  const method = req.method;

  if (role === 'SUPER_ADMIN') {
    req.currentUser = user;
    return next();
  }

  if (role === 'BRANCH_MANAGER') {
    if (method === 'DELETE' && path.startsWith('/users/')) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản của bạn không có quyền thực hiện thao tác này.'
      });
    }
    if (method === 'DELETE' && path.startsWith('/contracts/')) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị viên hệ thống mới có quyền xóa vĩnh viễn hợp đồng!'
      });
    }
    if (path.startsWith('/vouchers')) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản của bạn không có quyền thực hiện thao tác này.'
      });
    }

    req.currentUser = user;
    return next();
  }

  if (role.startsWith('STAFF_')) {
    if (path === '/packages' || path.startsWith('/packages/')) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản nhân viên ca không có quyền thêm, sửa hoặc xóa cấu hình bảng giá gói tập gốc!'
      });
    }
    // Đây là code để chặn tài khoản Nhân viên ca trực (TK 1-3) chỉnh sửa lịch lớp học cộng đồng ở tầng API
    // Cách code hoạt động: Trả về mã 403 với thông điệp riêng cho /classes hoặc /classes/*, chỉ cho phép xem lịch
    if (path === '/classes' || path.startsWith('/classes/')) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản nhân viên ca chỉ có quyền xem lịch lớp, không được phép thay đổi thời khóa biểu.'
      });
    }
    if (method === 'POST' && (path === '/users' || path === '/members')) {
      req.currentUser = user;
      return next();
    }
    if (method === 'POST' && (path === '/contracts' || /^\/contracts\/[^/]+\/upgrade$/.test(path))) {
      req.currentUser = user;
      return next();
    }
    if (method === 'POST' && (path === '/member-addons' || /^\/member-addons\/[^/]+\/use$/.test(path))) {
      req.currentUser = user;
      return next();
    }
    if (method === 'POST' && path === '/handovers') {
      req.currentUser = user;
      return next();
    }
    if (method === 'POST' && (path === '/bookings' || path.startsWith('/bookings/'))) {
      req.currentUser = user;
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Tài khoản của bạn không có quyền thực hiện thao tác này.'
    });
  }

  return res.status(403).json({
    success: false,
    message: 'Tài khoản của bạn không có quyền thực hiện thao tác này.'
  });
}

module.exports = {
  SERVER_BOOT_ID,
  activeSessions,
  memberSessions,
  ACCOUNTS,
  createSession,
  getSession,
  destroySession,
  createMemberSession,
  extractMemberTokenFromRequest,
  getMemberSession,
  destroyMemberSession,
  authenticateAsync,
  getUserFromRequest,
  requireWebAuth,
  enforceWebRoleAccess,
  requireApiAuth,
  enforceApiRBAC
};
