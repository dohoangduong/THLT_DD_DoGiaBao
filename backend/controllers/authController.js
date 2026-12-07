// Đây là code để xử lý điều phối nghiệp vụ Đăng nhập, Kích hoạt tài khoản và Đăng xuất cho App Hội viên (cổng 8081 & 3000)
// Cách code hoạt động: Tiếp nhận yêu cầu từ /api/user/login, /api/member/login, /api/user/register và /api/member/logout; xác thực trực tiếp trên bảng members MySQL, cấp Bearer token HMAC + cookie phiên và trả mã lỗi tiếng Việt chuẩn xác

const {
  authenticateMemberTx,
  activateMemberAppAccountTx
} = require('../utils/db');
const {
  createMemberSession,
  extractMemberTokenFromRequest,
  destroyMemberSession
} = require('../utils/auth');

// Đây là code để xử lý Đăng nhập hội viên bằng SĐT hoặc Email trực tiếp từ MySQL
// Cách code hoạt động: Đọc identifier/phoneNumber/account/email và password từ body, xác thực qua authenticateMemberTx, trả HTTP 200 kèm token & dữ liệu hội viên hoặc chuyển lỗi về errorHandler
async function loginMember(req, res, handleApiError) {
  try {
    const body = req.body || {};
    const identifier = body.identifier || body.phoneNumber || body.phone || body.account || body.email || '';
    const password = body.password !== undefined && body.password !== null ? body.password : '';
    const member = await authenticateMemberTx(identifier, password);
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
      token,
      data: member
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi đăng nhập hội viên');
  }
}

// Đây là code để xử lý kích hoạt tài khoản App từ hồ sơ hội viên đã tạo tại quầy lễ tân
// Cách code hoạt động: Đối chiếu chi nhánh và SĐT trên MySQL qua activateMemberAppAccountTx, băm mật khẩu bcryptjs và bật has_app_account = 1
async function registerMember(req, res, handleApiError) {
  try {
    const activatedUser = await activateMemberAppAccountTx(req.body || {});
    return res.status(200).json({
      success: true,
      message: 'Kích hoạt tài khoản App thành công! Vui lòng đăng nhập bằng mật khẩu vừa tạo.',
      data: activatedUser
    });
  } catch (error) {
    return handleApiError(res, error, 'Lỗi máy chủ khi kích hoạt tài khoản App');
  }
}

// Đây là code để đăng xuất phiên Hội viên và thu hồi token Bearer / cookie gs_member_session
// Cách code hoạt động: Trích xuất token từ Authorization Header hoặc Cookie để thu hồi trong bộ nhớ và xóa cookie phiên phía trình duyệt
function logoutMember(req, res) {
  const token = extractMemberTokenFromRequest(req);
  destroyMemberSession(token);
  res.clearCookie('gs_member_session', { path: '/' });
  res.cookie('gs_member_logged_out', '1', { path: '/', sameSite: 'Lax' });
  return res.status(200).json({
    success: true,
    message: 'Đăng xuất thành công!',
    redirect: '/login'
  });
}

module.exports = {
  loginMember,
  registerMember,
  logoutMember
};
