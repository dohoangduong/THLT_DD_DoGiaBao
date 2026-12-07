// Đây là code để quản lý tập trung cấu hình API_BASE_URL (cổng 3000) và hàm gọi HTTP JSON an toàn cho toàn bộ App Hội viên
// Cách code hoạt động: Tự động trỏ về http://<hostname>:3000/api khi chạy Expo Web trên cổng 8081 (hoặc đọc EXPO_PUBLIC_API_BASE_URL cho thiết bị thật), đính kèm Bearer token phiên hội viên, giải mã thông báo lỗi JSON từ Backend và phân biệt rạch ròi lỗi nghiệp vụ (4xx/503) với lỗi mất kết nối cổng 3000

const MEMBER_TOKEN_STORAGE_KEY = 'gs_gym_member_token';

// Đây là code để xác định địa chỉ máy chủ Backend cổng 3000 duy nhất cho cả Web (8081), Node SSR và Mobile Native
// Cách code hoạt động: Ưu tiên EXPO_PUBLIC_API_BASE_URL nếu có; trên trình duyệt lấy cùng hostname hiện tại ở cổng 3000 (localhost:8081 -> localhost:3000)
function resolveBackendOrigin() {
  const envOrigin =
    (typeof process !== 'undefined' && process.env && (process.env.EXPO_PUBLIC_API_BASE_URL || process.env.EXPO_PUBLIC_BACKEND_URL)) ||
    '';
  if (envOrigin && String(envOrigin).trim()) {
    return String(envOrigin).trim().replace(/\/+$/, '').replace(/\/api$/i, '');
  }
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    const proto = window.location.protocol === 'https:' ? 'https:' : 'http:';
    return `${proto}//${window.location.hostname}:3000`;
  }
  return 'http://localhost:3000';
}

export const BACKEND_ORIGIN = resolveBackendOrigin();
export const API_BASE_URL = `${BACKEND_ORIGIN}/api`;

let inMemoryMemberToken = '';

// Đây là code để lưu, đọc và xóa token xác thực phiên hội viên (Bearer Token) giữa App 8081 và Backend 3000
// Cách code hoạt động: Kết hợp biến RAM (cho Mobile Native) và localStorage (cho Expo Web) để giữ phiên sau khi tải lại trang
export function getMemberAuthToken() {
  if (inMemoryMemberToken) return inMemoryMemberToken;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = window.localStorage.getItem(MEMBER_TOKEN_STORAGE_KEY);
      if (saved) {
        inMemoryMemberToken = saved;
        return saved;
      }
    } catch (_err) {
      return '';
    }
  }
  return '';
}

export function setMemberAuthToken(token) {
  const clean = token ? String(token).trim() : '';
  inMemoryMemberToken = clean;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      if (clean) {
        window.localStorage.setItem(MEMBER_TOKEN_STORAGE_KEY, clean);
      } else {
        window.localStorage.removeItem(MEMBER_TOKEN_STORAGE_KEY);
      }
    } catch (_err) {
      /* Bo qua neu localStorage bi chan */
    }
  }
}

export function clearMemberAuthToken() {
  setMemberAuthToken('');
}

// Đây là code để chuẩn hóa đường dẫn endpoint thành URL đầy đủ trỏ thẳng tới Backend cổng 3000
// Cách code hoạt động: Chuyển '/api/user/login' hoặc '/user/login' thành 'http://localhost:3000/api/user/login'
export function buildApiUrl(endpoint) {
  const raw = String(endpoint || '').trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('/api/')) return `${BACKEND_ORIGIN}${raw}`;
  if (raw === '/api') return API_BASE_URL;
  const pathPart = raw.startsWith('/') ? raw : `/${raw}`;
  return `${API_BASE_URL}${pathPart}`;
}

// Đây là code để gửi yêu cầu HTTP JSON tới máy chủ Backend cổng 3000 có kiểm soát timeout và đọc JSON lỗi tiếng Việt chính xác
// Cách code hoạt động: Tự động gắn Content-Type, credentials: 'include' và Authorization Bearer token; phân tách lỗi phản hồi từ server (401/403/404/409/503) với lỗi không kết nối được cổng 3000
export async function apiRequest(endpoint, options = {}, timeoutMs = 8000) {
  if (typeof fetch === 'undefined') {
    return {
      ok: false,
      isNetworkError: true,
      status: 0,
      message: 'Môi trường hiện tại không hỗ trợ fetch.'
    };
  }

  const targetUrl = buildApiUrl(endpoint);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  const token = getMemberAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  try {
    const response = await fetch(targetUrl, {
      credentials: 'include',
      ...options,
      headers,
      signal: controller ? controller.signal : options.signal
    });
    if (timer) clearTimeout(timer);

    const rawText = await response.text();
    let json = null;
    if (rawText) {
      try {
        json = JSON.parse(rawText);
      } catch (_parseErr) {
        json = null;
      }
    }

    if (response.status === 503) {
      return {
        ok: false,
        isNetworkError: false,
        status: 503,
        message: (json && json.message) || 'Không thể kết nối Cơ sở dữ liệu MySQL trên XAMPP. Vui lòng bật MySQL ở cổng 3306 và thử lại.',
        field: json?.field,
        errorCode: json?.errorCode || 'MYSQL_OFFLINE'
      };
    }

    if (!response.ok || (json && json.success === false)) {
      return {
        ok: false,
        isNetworkError: false,
        status: response.status,
        message: (json && json.message) || `Yêu cầu không thành công (HTTP ${response.status}).`,
        field: json?.field,
        errorCode: json?.errorCode,
        data: json?.data
      };
    }

    return {
      ok: true,
      isNetworkError: false,
      status: response.status,
      message: json?.message,
      token: json?.token,
      data: json?.data !== undefined ? json.data : json
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    const isTimeout = Boolean(err && err.name === 'AbortError');
    return {
      ok: false,
      isNetworkError: true,
      status: 0,
      message: isTimeout
        ? 'Kết nối tới máy chủ Backend (cổng 3000) quá thời gian chờ. Vui lòng thử lại.'
        : 'Không thể kết nối tới máy chủ Backend (cổng 3000). Vui lòng kiểm tra máy chủ đã chạy npm run dev chưa.'
    };
  }
}
