// =========================================================================
// HỆ THỐNG ĐIỀU HƯỚNG AN TOÀN TOÀN CỤC (GLOBAL SAFE NAVIGATION SYSTEM)
// =========================================================================
// 1. Error Message (Thông báo lỗi): Fallback xử lý điều hướng an toàn (Safe Navigation)
//    - Kiểm tra và bắt lỗi khi đường dẫn route không tồn tại hoặc lịch sử canGoBack() bị rỗng
//    - Tự động ghi log cảnh báo [SafeNavigation Warning/Error] và fallback êm ái về '/home'
//    - Tuyệt đối ngăn chặn hiện tượng crash ứng dụng hoặc màn hình trắng xóa (White Screen of Death)
//
// 2. Test Case (Trường hợp kiểm thử):
//    - (TC01) Điều hướng an toàn khi canGoBack() rỗng: fallback về /home an toàn
//    - (TC02) Điều hướng an toàn khi route mục tiêu không hợp lệ: log warning và chuyển về /home
// =========================================================================
// Đây là code để hiển thị / xử lý hàm quay lại trang trước an toàn (safeBack)
// Cách code hoạt động: Kiểm tra phương thức canGoBack() của router Expo; nếu có lịch sử hợp lệ
// thì thực hiện router.back(); nếu lịch sử rỗng hoặc xảy ra lỗi, ghi log cảnh báo chi tiết
// [SafeNavigation Warning] và tự động fallback về '/home' bằng router.replace('/home') để người dùng không bị kẹt màn hình.
export const safeBack = router => {
  try {
    if (router && typeof router.canGoBack === 'function' && router.canGoBack()) {
      router.back();
    } else {
      console.warn('[SafeNavigation Warning] Lịch sử canGoBack() bị rỗng hoặc không tồn tại. Tự động fallback êm ái về /home.');
      if (router && typeof router.replace === 'function') {
        router.replace('/home');
      }
    }
  } catch (error) {
    console.error('[SafeNavigation Error] Lỗi trong quá trình điều hướng safeBack, chuyển an toàn về /home:', error);
    try {
      if (router && typeof router.replace === 'function') {
        router.replace('/home');
      }
    } catch (e) {
      // Bỏ qua lỗi phụ nếu có
    }
  }
};

// Đây là code để hiển thị / xử lý hàm chuyển trang an toàn (safeNavigate)
// Cách code hoạt động: Kiểm tra pathname mục tiêu; nếu rỗng hoặc không hợp lệ, ghi log cảnh báo
// [SafeNavigation Warning] và điều hướng an toàn về '/home'. Khi có tham số params, truyền dưới dạng object
// pathname + params chuẩn Expo Router, bọc trong try/catch toàn diện.
export const safeNavigate = (router, pathname, params) => {
  try {
    if (!pathname || typeof pathname !== 'string' || pathname.trim() === '') {
      console.warn('[SafeNavigation Warning] Đường dẫn route không tồn tại hoặc rỗng. Tự động fallback êm ái về /home.');
      if (router && typeof router.replace === 'function') {
        router.replace('/home');
      }
      return;
    }
    if (params && typeof params === 'object') {
      router.push({
        pathname,
        params
      });
    } else {
      router.push(pathname);
    }
  } catch (error) {
    console.error(`[SafeNavigation Error] Không thể chuyển tới route "${pathname}", chuyển an toàn về /home:`, error);
    try {
      if (router && typeof router.replace === 'function') {
        router.replace('/home');
      }
    } catch (e) {
      // Bỏ qua lỗi phụ
    }
  }
};
