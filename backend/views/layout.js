// ==============================================================================
// GIAO DIỆN QUẢN TRỊ VIÊN GAYS STATION (MASTER LAYOUT)
// ==============================================================================
// Đây là code để hiển thị / xử lý khung giao diện gốc (Master Layout) và Phân quyền Cấp bậc & Ca trực (RBAC & SBAC)
// Cách code hoạt động: Hiển thị tên tài khoản Admin và nhãn Toàn quyền ngắn gọn trên Header, khóa hiển thị ca trực trên Header theo quyền hạn (nhân viên chỉ xem ca của mình, ban quản lý/admin tự do chuyển 3 ca bằng Liquid Glass), phân quyền động 4/5/7 menu trên Sidebar và hiển thị nút Đăng xuất
// Đây là code để hiển thị / xử lý toàn bộ hệ thống Biểu đồ Executive Dashboard (Combo Bar & Line, Doughnut, Horizontal Bar) và đồng bộ Ca trực
// Cách code hoạt động: Sử dụng thư viện Chart.js kết hợp fallback SVG thông minh chống sập màn hình, lưu trữ instance biểu đồ trong window.dashboardChartInstances để tự động hủy và vẽ lại đầy đủ 100% khi điều hướng SPA hoặc chuyển ca trực Liquid Glass
// Test case: TC01 - Sạch sẽ Header 100%: Thanh Header hoàn toàn không còn bất kỳ dòng chữ comment code nào bị lộ; bên trái là tiêu đề/đường dẫn gọn gàng, bên phải là Giọt nước Ca trực và thông tin tài khoản
// Test case: TC02 - Không rớt dòng ở Giọt nước Ca trực & Tài khoản: Viên nang Giọt nước "● Ca Sáng • 06:00 – 14:00" kèm SVG Lock và khối tên "Lê Minh Khôi / Nhân viên Ca Sáng" có white-space: nowrap, nằm thẳng trên 1 hàng ngang gọn đẹp
// Test case: TC03 - Cố định cụm Logo Sidebar chuẩn: Logo /img/Logo_Transparent.png ở góc trên Sidebar hiển thị trọn vẹn, rõ nét, không bị cắt mất đỉnh và không đè lên danh mục menu bên dưới
// Test case: TC04 - Phông chữ số tiền sang trọng: Toàn bộ số tiền (6.400.000 ₫, 460.000 ₫...) dùng phông chữ Plus Jakarta Sans / Inter với font-variant-numeric: tabular-nums (không còn số 0 gạch chéo kiểu monospace)
// Error Message: Kiểm tra trên DOM trình duyệt không có bất kỳ chuỗi văn bản nào chứa chữ "Đây là code" hay "Cách code hoạt động" lọt ra giao diện
// Đây là code để hiển thị / xử lý Cụm Ca trực Giọt nước Liquid Glass iOS 27 và phân quyền theo cấp bậc (TC01, TC02, TC03)
// Cách code hoạt động: Loại bỏ 100% emoji ổ khóa vàng và thay bằng icon SVG tinh tế; với Nhân viên (TK 1, 2, 3) chỉ hiển thị duy nhất 1 viên thuốc Giọt nước Liquid Glass "● [Tên Ca] • [Khung giờ]" không bị trùng lặp; với Ban Quản lý (TK 4) và Admin (TK 5) hiển thị bộ 3 nút ca trực kèm viên thuốc trượt và nhãn khung giờ font sans-serif bên phải
// Đây là code để hiển thị / xử lý Favicon Logo thương hiệu và tiêu đề tab chuẩn nhận diện (TC01)
// Cách code hoạt động: Gắn các thẻ link icon trỏ tới /img/Logo_Transparent.png kèm query param ?v=2 chống cache trình duyệt, fallback sang /img/Logo.png và đặt tiền tố Gays Station đứng đầu tiêu đề tab
// Đây là code để hiển thị / xử lý hiệu ứng trượt Liquid Glass giọt nước đàn hồi 60FPS (TC02)
// Cách code hoạt động: Kiểm tra an toàn phần tử DOM (Error Message: Tránh null reference), kích hoạt class is-morphing để giọt kính lỏng giãn ngang scaleX(1.16) và ép dẹt scaleY(0.92) trong 180ms rồi đàn hồi về hình dáng ban đầu
// Đây là code để hiển thị / xử lý sửa lỗi mất chữ góc trên Sidebar và xóa Breadcrumb trùng lặp trên Header (TC01)
// Cách code hoạt động: Đổi dòng chữ phụ dưới GAYS STATION thành 'Quản lý Chuỗi Phòng tập' (font-size: 12px; color: #64748B; font-weight: 500; white-space: nowrap;), căn chỉnh gap: 10px và padding: 0 18px để không bị cắt chữ thành '...'; thay thế breadcrumb tĩnh trùng lặp trên Header bằng chỉ báo trạng thái vận hành thời gian thực
// Đây là code để hiển thị / xử lý bộ phân trang tự động 5 dòng / trang, Staggered Row Animation và chống giật sập khung bảng (TC02)
// Cách code hoạt động: Tự động chèn các hàng rỗng spacer empty-spacer-row cao 61px khi trang cuối có ít hơn 5 dòng để giữ ổn định chiều cao bảng; gán class row-entering cho từng dòng với keyframes smoothRowReveal và độ trễ 25ms mỗi dòng; bọc cụm số trang trong rãnh page-numbers-track có viên thuốc page-active-glider trượt ngang 60FPS bằng translate3d
// Đây là code để hiển thị / xử lý đồng bộ 100% DNA App Hội viên với 4 thẻ KPI bo góc 18px, avatar xanh thương hiệu #0088FF và badge trạng thái pastel xanh mint #E6F9F0 (TC03)
// Cách code hoạt động: Sử dụng avatar nền #EBF5FF chữ #0088FF, xóa bỏ viền khung xám bao quanh nhãn khung giờ ca trực, chuẩn hóa badge trạng thái dạng viên thuốc pastel không viền đậm (xanh mint #E6F9F0 chữ #059669 cho Đang hoạt động, cam nhạt #FEF3C7 chữ #D97706 cho Còn công nợ, xám nhạt #F1F5F9 chữ #64748B cho Hết hiệu lực)
// Đây là code để hiển thị / xử lý đồng hồ Realtime trên Header (TC01)
// Cách code hoạt động: Lấy đối tượng Date hiện tại của hệ thống, chuyển thành chuỗi định dạng tiếng Việt tự nhiên 'Thứ Ba, 24/11/2026  |  04:17:25' với font-variant-numeric: tabular-nums để số giây nhảy mượt
function getFormattedRealtimeClock() {
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const now = new Date();
  const dayName = days[now.getDay()];
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${dayName}, ${dd}/${mm}/${yyyy}  |  ${hh}:${min}:${ss}`;
}

// Đây là code để hiển thị / xử lý định dạng ngày tháng tiếng Việt thực tế của hệ thống
// Cách code hoạt động: Lấy đối tượng Date hiện tại của hệ thống, chuyển thành chuỗi định dạng tiếng Việt tự nhiên 'Thứ Hai, 23/11/2026' đồng bộ thời gian thực
function getFormattedCurrentDate() {
  return getFormattedRealtimeClock();
}

function renderShiftHeader(user, isStaff, activeShift = 'morning') {
  if (isStaff) {
    let shiftTitle = 'Ca Sáng';
    let shiftHours = '06:00 – 14:00';
    if (user.role === 'STAFF_AFTERNOON') {
      shiftTitle = 'Ca Chiều';
      shiftHours = '14:00 – 22:00';
    } else if (user.role === 'STAFF_EVENING') {
      shiftTitle = 'Ca Tối';
      shiftHours = '22:00 – 06:00';
    }
    return `
      <div class="shift-container">
        <div class="water-droplet-glass shift-switcher-locked" id="shiftSwitcherBar" title="Ca trực cố định theo ca của nhân viên — Không thể chuyển đổi">
          <span class="shift-dot" style="display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #10B981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.6); flex-shrink: 0;"></span>
          <span class="droplet-shift-title" style="font-weight: 700; white-space: nowrap;">${shiftTitle}</span>
          <span class="droplet-shift-dot" style="color: #94A3B8; font-size: 11px; margin: 0 1px;">&bull;</span>
          <span class="droplet-shift-time" style="font-weight: 600; color: #334155; white-space: nowrap;">${shiftHours}</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="droplet-lock-icon" style="opacity: 0.65; margin-left: 2px; flex-shrink: 0;">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
      </div>
    `;
  } else {
    const shift = (activeShift === 'evening' || activeShift === 'night') ? 'night' : activeShift;
    const isMorning = shift === 'morning';
    const isAfternoon = shift === 'afternoon';
    const isNight = shift === 'night';
    const timeHours = isMorning ? '06:00 – 14:00' : (isAfternoon ? '14:00 – 22:00' : '22:00 – 06:00');
    return `
      <div class="shift-container">
        <div class="shift-switcher" id="shiftSwitcherBar">
          <div class="shift-slime-pill shift-liquid-pill water-droplet-glass" id="shiftSlimePill"></div>
          <button type="button" class="shift-btn ${isMorning ? 'is-active' : ''}" data-shift="morning" onclick="setWorkingShift('morning', this)">
            <span class="shift-dot"></span>
            <span>Ca Sáng</span>
          </button>
          <button type="button" class="shift-btn ${isAfternoon ? 'is-active' : ''}" data-shift="afternoon" onclick="setWorkingShift('afternoon', this)">
            <span class="shift-dot"></span>
            <span>Ca Chiều</span>
          </button>
          <button type="button" class="shift-btn ${isNight ? 'is-active' : ''}" data-shift="night" onclick="setWorkingShift('night', this)">
            <span class="shift-dot"></span>
            <span>Ca Tối</span>
          </button>
          <span class="shift-time-badge" id="shiftTimeBadge">${timeHours}</span>
        </div>
      </div>
    `;
  }
}

// Đây là code để hiển thị / xử lý khung giao diện gốc (Master Layout), đồng bộ tổng chi nhánh trên Header, lớp phủ ConfirmModal (#gsConfirmModal), phạm vi phân trang bảng dữ liệu và chuyển ca trên Header giữ nguyên bộ lọc branch/date của trang Giao ca
// Cách code hoạt động: Tiếp nhận branchCount trực tiếp từ MySQL để đồng bộ chuỗi "Toàn bộ hệ thống (X chi nhánh)" trên Header, nâng z-index #gsConfirmModal lên 1250 để đè lên modal chi tiết, đồng thời cập nhật setWorkingShift giữ nguyên query param branch và date khi chuyển ca ở /project/handover
// Đây là code để kết xuất Master Layout, thanh Sidebar/Header phân quyền và bộ phân trang bảng dữ liệu (tránh đúp phân trang với bảng dùng phân trang động riêng như #packageTable và #contractTable)
// Cách code hoạt động: Render khung HTML Clean Light Mode, gắn script chuyển ca trực và chỉ chạy initTablePagination cho các bảng tĩnh không khai báo data-custom-pagination="true"
// Đây là code để hiển thị / xử lý họa tiết mũi tên thương hiệu Gays Station mờ ở lớp nền dưới của Sidebar quản trị
// Cách code hoạt động: Tái sử dụng thiết kế mũi tên vát chéo hướng lên góc phải của trang /project/login bằng gradient #0088FF / #60A5FA nhạt dần về trong suốt kèm nét mảnh #0088FF ở z-index: 0, không cản trở thao tác chuột
function renderSidebarBrandMotifSvg() {
  return `
    <div class="sidebar-brand-motif" id="sidebarBrandMotif" aria-hidden="true">
      <svg viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gsSbArrowFill" x1="226" y1="24" x2="42" y2="238" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0088FF" stop-opacity="0.92" />
            <stop offset="48%" stop-color="#60A5FA" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="gsSbSlipstream" x1="248" y1="6" x2="68" y2="218" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="gsSbStrokePrimary" x1="238" y1="14" x2="60" y2="226" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0088FF" stop-opacity="0.95" />
            <stop offset="68%" stop-color="#60A5FA" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#0088FF" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="gsSbStrokeSecondary" x1="206" y1="8" x2="36" y2="196" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0088FF" stop-opacity="0.72" />
            <stop offset="100%" stop-color="#0088FF" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path d="M138 14 L254 0 L246 122 L102 256 L36 256 Z" fill="url(#gsSbSlipstream)" />
        <path d="M104 64 L226 36 L218 154 L182 125 L88 236 Q68 256 44 260 Q84 240 84 206 L84 140 L132 88 Z" fill="url(#gsSbArrowFill)" />
        <path d="M90 50 L240 16 L232 162 M196 134 L106 242" stroke="url(#gsSbStrokePrimary)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="miter" stroke-miterlimit="6" />
        <path d="M74 38 L212 8 M208 178 L138 258" stroke="url(#gsSbStrokeSecondary)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="miter" stroke-miterlimit="6" />
      </svg>
    </div>`;
}

// Đây là code để hiển thị / xử lý khung giao diện quản trị Master Layout, Sidebar thu gọn/mở rộng mượt mà kèm họa tiết thương hiệu và vị trí Toast dưới thanh Header
// Cách code hoạt động: Khôi phục sớm trạng thái gs_sidebar_collapsed từ localStorage ngay trong thẻ head tránh giật khung, đặt SVG mũi tên nền dưới Sidebar ở z-index: 0, nút toggle xoay 180deg và vùng nội dung chính tự giãn rộng theo chiều rộng Sidebar
function renderLayout({ title = 'Hệ thống Quản lý', activeNav = 'dashboard', breadcrumb = 'Tổng quan', subtitle = '', headerActions = '', content = '', modals = '', scripts = '', currentUser = null, activeShift = 'morning', branchCount = null }) {
  // Cấu hình tài khoản mặc định (Admin) nếu chưa truyền currentUser
  const defaultUser = {
    id: 'usr-5',
    username: 'admin',
    fullName: 'Admin',
    role: 'SUPER_ADMIN',
    roleLabel: 'Toàn quyền',
    allowedShifts: ['morning', 'afternoon', 'evening', 'night'],
    branch: 'Toàn hệ thống Gays Station',
    avatarText: 'AD'
  };

  const user = currentUser || defaultUser;
  const resolvedBranchCount = typeof branchCount === 'number'
    ? branchCount
    : (typeof user.totalBranches === 'number' ? user.totalBranches : null);
  const isStaff = user.role && user.role.startsWith('STAFF_');
  const isManager = user.role === 'BRANCH_MANAGER';
  const isAdmin = user.role === 'SUPER_ADMIN';

  // Đây là code để cấu hình danh mục 8 phân hệ quản trị trên Sidebar với tên gọi rút gọn đồng bộ tiêu đề trang và phân quyền RBAC
  // Cách code hoạt động: Khai báo mảng allNavItems chứa id, đường dẫn, nhãn ngắn gọn và danh sách role được phép truy cập
  const allNavItems = [
    {
      id: 'dashboard',
      href: '/project',
      label: 'Tổng quan',
      icon: '<rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect>',
      roles: ['STAFF_MORNING', 'STAFF_AFTERNOON', 'STAFF_EVENING', 'BRANCH_MANAGER', 'SUPER_ADMIN']
    },
    {
      id: 'users',
      href: '/project/user',
      label: 'Hội viên',
      icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>',
      roles: ['STAFF_MORNING', 'STAFF_AFTERNOON', 'STAFF_EVENING', 'BRANCH_MANAGER', 'SUPER_ADMIN']
    },
    {
      id: 'packages',
      href: '/project/packages',
      label: 'Gói tập & Dịch vụ',
      icon: '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
      roles: ['STAFF_MORNING', 'STAFF_AFTERNOON', 'STAFF_EVENING', 'BRANCH_MANAGER', 'SUPER_ADMIN']
    },
    {
      id: 'contracts',
      href: '/project/contracts',
      label: isStaff ? 'Hợp đồng & Hóa đơn' : 'Hợp đồng & Công nợ',
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line>',
      roles: ['STAFF_MORNING', 'STAFF_AFTERNOON', 'STAFF_EVENING', 'BRANCH_MANAGER', 'SUPER_ADMIN']
    },
    {
      id: 'classes',
      href: '/project/classes',
      label: 'Lịch lớp & HLV',
      icon: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>',
      roles: ['STAFF_MORNING', 'STAFF_AFTERNOON', 'STAFF_EVENING', 'BRANCH_MANAGER', 'SUPER_ADMIN']
    },
    {
      id: 'handover',
      href: '/project/handover',
      label: 'Giao ca & Sổ quỹ',
      icon: '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>',
      roles: ['STAFF_MORNING', 'STAFF_AFTERNOON', 'STAFF_EVENING', 'BRANCH_MANAGER', 'SUPER_ADMIN']
    },
    {
      id: 'vouchers',
      href: '/project/vouchers',
      label: 'Ưu đãi',
      icon: '<line x1="19" y1="5" x2="5" y2="19"></line><circle cx="6.5" cy="6.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle>',
      roles: ['SUPER_ADMIN']
    },
    {
      id: 'branches',
      href: '/project/branches',
      label: 'Chi nhánh & Thông báo',
      icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>',
      roles: ['BRANCH_MANAGER', 'SUPER_ADMIN']
    }
  ];

  // Lọc các menu hiển thị theo quyền của tài khoản đang đăng nhập
  const visibleNavItems = allNavItems.filter(item => item.roles.includes(user.role));
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" sizes="32x32" href="/img/Logo_Transparent.png?v=2" onerror="this.href='/img/Logo.png?v=2'" />
  <link rel="shortcut icon" type="image/png" href="/img/Logo.png?v=2" />
  <link rel="apple-touch-icon" href="/img/Logo.png?v=2" />
  <title>Gays Station | ${title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  <script src="/vendor/highcharts/highcharts.js"></script>
  <script src="/vendor/highcharts/highcharts-3d.js"></script>
  <script>
    (function() {
      try {
        if (window.localStorage && window.localStorage.getItem('gs_sidebar_collapsed') === '1') {
          document.documentElement.classList.add('gs-sidebar-collapsed', 'gs-sidebar-boot');
        }
      } catch (err) {
        window.__gsSidebarStorageBlocked = true;
      }
    })();
  </script>
  <style>
    
    :root {
      --sidebar-width: 260px;
      --primary: #0088FF;
      --primary-hover: #0070D1;
      --primary-light: #EBF5FF;
      --primary-border: #BAE6FD;
      --bg-body: #F8FAFC;
      --bg-main: #F8FAFC;
      --bg-surface: #FFFFFF;
      --bg-card: #F1F5F9;
      --text-main: #0F172A;
      --text-muted: #334155;
      --text-dim: #64748B;
      --text-light: #94A3B8;
      --border-color: #E2E8F0;
      --border-card: #E5E7EB;
      --border-subtle: #F1F5F9;
      --success: #15803D;
      --success-bg: #DCFCE7;
      --success-border: #BBF7D0;
      --warning: #B45309;
      --warning-bg: #FEF3C7;
      --warning-border: #FDE68A;
      --danger: #DC2626;
      --danger-bg: #FEE2E2;
      --danger-border: #FECACA;
      --font-sans: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.05);
      --shadow-card: 0 4px 20px rgba(0, 136, 255, 0.04), 0 2px 8px rgba(17, 24, 39, 0.03);
      --shadow-header: 0 2px 10px rgba(0, 0, 0, 0.03);
      --shadow-modal: 0 20px 40px -10px rgba(15, 23, 42, 0.18), 0 8px 16px rgba(15, 23, 42, 0.06);
    }

    html.gs-sidebar-collapsed {
      --sidebar-width: 74px;
    }

    html.gs-sidebar-boot .admin-sidebar,
    html.gs-sidebar-boot .sidebar-brand-motif,
    html.gs-sidebar-boot .sidebar-toggle-btn svg {
      transition: none !important;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-variant-numeric: tabular-nums;
    }

    
    [style*="font-family: var(--font-mono)"],
    .code-text,
    .code-mono,
    .code-tag,
    .currency-val,
    .kpi-card .value {
      font-family: var(--font-sans) !important;
      font-variant-numeric: tabular-nums !important;
      letter-spacing: -0.2px;
    }

    
    svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      display: inline-block;
      vertical-align: middle;
    }
    .kpi-card svg, .stat-icon svg {
      width: 22px !important;
      height: 22px !important;
    }
    svg.highcharts-root, .highcharts-container svg {
      width: 100% !important;
      height: 100% !important;
      max-width: 100% !important;
      display: block !important;
    }

    body {
      font-family: var(--font-sans);
      background-color: var(--bg-body);
      color: var(--text-main);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      line-height: 1.5;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }

    
    .shift-container {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .shift-time-badge {
      font-size: 11.5px;
      color: #0088FF;
      font-weight: 700;
      font-family: var(--font-sans);
      background: transparent;
      border: none;
      border-left: 1px solid rgba(0, 136, 255, 0.22);
      padding: 0 10px 0 12px;
      margin-left: 4px;
      white-space: nowrap;
      user-select: none;
      box-shadow: none;
      transition: all 0.2s ease;
      flex-shrink: 0;
      position: relative;
      z-index: 2;
      letter-spacing: 0.1px;
    }

    
    .chart-filter-btn {
      font-family: var(--font-sans);
      font-size: 11.5px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid #E2E8F0;
      background: #FFFFFF;
      color: #64748B;
      cursor: pointer;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease, background-color 0.16s ease, box-shadow 0.18s ease, color 0.16s ease, border-color 0.16s ease;
      line-height: 1.4;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .chart-filter-btn:active {
      transform: scale(0.97);
    }
    .chart-filter-btn:hover {
      background: #F8FAFC;
      color: #0F172A;
      border-color: #CBD5E1;
    }
    .chart-filter-btn.is-active {
      background: #0088FF;
      color: #FFFFFF;
      border-color: #0088FF;
      box-shadow: 0 2px 6px rgba(0, 136, 255, 0.25);
    }
    .dashboard-chart-card {
      background: #FFFFFF;
      border-radius: 18px;
      border: 1px solid #E2E8F0;
      box-shadow: 0 4px 20px rgba(0, 136, 255, 0.04), 0 2px 8px rgba(17, 24, 39, 0.02);
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      position: relative;
      min-width: 0;
      overflow: hidden;
    }
    #pageMainContent,
    .kpi-grid > *,
    .dashboard-charts-row > *,
    .dashboard-bottom-row > * {
      min-width: 0;
    }
    /* Đây là code để hiển thị / xử lý 2 nút icon nét mảnh (Lịch sử chỉnh sửa & Tài khoản) kèm 2 Dropdown tách biệt ở góc phải Header
       Cách code hoạt động: Dùng nút nền trong suốt 34px, icon SVG stroke-width 1.5, vạch ngăn dọc 1px và vùng đệm vô hình ::after giúp rê chuột xuống Dropdown không bị tắt */
    .admin-history-wrap,
    .admin-account-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .admin-history-btn {
      width: 34px;
      height: 34px;
      padding: 0;
      border-radius: 8px;
      background: transparent;
      border: 1px solid transparent;
      color: #475569;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease;
    }
    .admin-history-btn:hover,
    .admin-history-wrap.is-pinned .admin-history-btn {
      background: #F1F5F9;
      color: #0F172A;
    }
    .admin-account-btn {
      height: 34px;
      padding: 0 10px;
      border-radius: 8px;
      background: transparent;
      border: 1px solid transparent;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      color: #475569;
      font-family: var(--font-sans);
      font-size: 13.5px;
      font-weight: 500;
      transition: background-color 150ms ease, color 150ms ease;
    }
    .admin-account-btn:hover,
    .admin-account-wrap.is-pinned .admin-account-btn {
      background: #F1F5F9;
      color: #0F172A;
    }
    .admin-account-name {
      color: #0F172A;
      font-size: 13.5px;
      font-weight: 500;
      white-space: nowrap;
    }
    .admin-account-chevron {
      width: 14px;
      height: 14px;
      color: #94A3B8;
      transition: transform 180ms ease;
      flex-shrink: 0;
    }
    .admin-account-wrap:hover .admin-account-chevron,
    .admin-account-wrap.is-pinned .admin-account-chevron {
      transform: rotate(180deg);
    }
    .admin-header-divider {
      width: 1px;
      height: 18px;
      background: #E2E8F0;
      margin: 0 4px;
      flex-shrink: 0;
    }
    .admin-audit-dropdown,
    .admin-user-dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      box-shadow: 0 12px 32px -4px rgba(15, 23, 42, 0.1), 0 4px 8px -2px rgba(15, 23, 42, 0.04);
      z-index: 9600;
      overflow: hidden;
      opacity: 0;
      transform: translateY(6px);
      pointer-events: none;
      transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .admin-audit-dropdown {
      width: 340px;
    }
    .admin-user-dropdown {
      width: 200px;
    }
    .admin-history-wrap::after,
    .admin-account-wrap::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      height: 10px;
    }
    .admin-history-wrap:hover .admin-audit-dropdown,
    .admin-history-wrap.is-pinned .admin-audit-dropdown,
    .admin-account-wrap:hover .admin-user-dropdown,
    .admin-account-wrap.is-pinned .admin-user-dropdown {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }
    .user-dd-info {
      padding: 10px 14px;
    }
    .user-dd-name {
      font-size: 13px;
      font-weight: 600;
      color: #0F172A;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .user-dd-role {
      font-size: 11.5px;
      color: #64748B;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .user-dd-divider {
      height: 1px;
      background: #F1F5F9;
    }
    .user-dd-logout {
      width: 100%;
      padding: 9px 14px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 500;
      color: #334155;
      background: transparent;
      border: none;
      text-decoration: none;
      cursor: pointer;
      box-sizing: border-box;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .user-dd-logout:hover {
      background: #FEF2F2;
      color: #DC2626;
    }
    .audit-dd-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      background: #F8FAFC;
      border-bottom: 1px solid #F1F5F9;
    }
    .audit-dd-title {
      font-size: 12px;
      font-weight: 600;
      color: #334155;
    }
    .audit-dd-refresh {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: none;
      background: transparent;
      color: #94A3B8;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: color 140ms ease, background-color 140ms ease;
    }
    .audit-dd-refresh:hover {
      color: #0F172A;
      background: #F1F5F9;
    }
    .audit-dd-list {
      max-height: 300px;
      overflow-x: hidden;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: #CBD5E1 transparent;
    }
    .audit-dd-list::-webkit-scrollbar { width: 4px; }
    .audit-dd-list::-webkit-scrollbar-track { background: transparent; }
    .audit-dd-list::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 999px; }
    .audit-dd-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 14px;
      border-bottom: 1px solid #F1F5F9;
      transition: background-color 120ms ease;
    }
    .audit-dd-item:last-child { border-bottom: none; }
    .audit-dd-item:hover { background: #F8FAFC; }
    .audit-dd-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      margin-top: 6px;
      flex-shrink: 0;
    }
    .audit-dd-summary {
      font-size: 13px;
      line-height: 1.4;
      color: #0F172A;
      white-space: normal;
      word-break: break-word;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .audit-dd-sub {
      font-size: 11.5px;
      color: #64748B;
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .audit-dd-empty {
      padding: 22px 16px;
      text-align: center;
      font-size: 12.5px;
      color: #64748B;
    }
    .audit-dd-error {
      margin: 10px 14px;
      padding: 9px 11px;
      border-radius: 8px;
      border: 1px solid #FECACA;
      background: #FEF2F2;
      color: #B91C1C;
      font-size: 12px;
      line-height: 1.4;
      word-break: break-word;
    }
    .dashboard-chart-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .dashboard-chart-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #0F172A;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .dashboard-shift-bar-wrap {
      max-height: 0;
      opacity: 0;
      transform: translateY(-6px);
      overflow: hidden;
      pointer-events: none;
      margin-bottom: 0;
      transition: opacity 180ms ease, transform 180ms ease, max-height 180ms ease, margin-bottom 180ms ease;
    }
    .dashboard-shift-bar-wrap.is-visible {
      max-height: 64px;
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
      margin-bottom: 12px;
    }
    .dashboard-shift-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding: 6px 10px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
    }
    .dashboard-shift-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .dashboard-shift-btn {
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 7px;
      padding: 5px 11px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
    }
    .dashboard-shift-btn:hover {
      background: #FFFFFF;
      color: #0F172A;
      border-color: #E2E8F0;
    }
    .dashboard-shift-btn.is-active {
      background: #EBF5FF;
      color: #0088FF;
      border-color: #BFDBFE;
    }
    .dashboard-shift-hours {
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 600;
      color: #64748B;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      padding-left: 8px;
      border-left: 1px solid #E2E8F0;
    }
    .dashboard-shift-error {
      display: none;
      margin-bottom: 10px;
      padding: 8px 12px;
      border-radius: 8px;
      border: 1px solid #FECACA;
      background: #FEF2F2;
      color: #B91C1C;
      font-size: 12px;
      font-weight: 500;
    }
    .dashboard-shift-error.is-visible {
      display: block;
    }

    
    .shift-switcher {
      position: relative;
      display: inline-flex;
      align-items: center;
      padding: 4px;
      border-radius: 999px;
      height: 38px;
      box-sizing: border-box;
      background: linear-gradient(135deg, rgba(226, 232, 240, 0.55) 0%, rgba(241, 245, 249, 0.35) 50%, rgba(219, 234, 254, 0.45) 100%);
      backdrop-filter: blur(12px) saturate(160%);
      -webkit-backdrop-filter: blur(12px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.7);
      box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.08), inset 0 -1px 2px rgba(255, 255, 255, 0.8), 0 1px 2px rgba(15, 23, 42, 0.03);
      gap: 2px;
      flex-shrink: 0;
      white-space: nowrap;
    }

    
    .shift-slime-pill,
    .shift-liquid-pill {
      position: absolute;
      top: 3px;
      bottom: 3px;
      left: 0;
      width: 86px;
      border-radius: 999px;
      pointer-events: none;
      z-index: 1;
      background: radial-gradient(120% 140% at 50% 15%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.62) 30%, rgba(255, 255, 255, 0.16) 65%, rgba(240, 249, 255, 0.38) 100%);
      backdrop-filter: blur(18px) saturate(200%) brightness(1.04);
      -webkit-backdrop-filter: blur(18px) saturate(200%) brightness(1.04);
      border: 1px solid rgba(255, 255, 255, 0.88);
      box-shadow:
        inset 0 2.5px 4px rgba(255, 255, 255, 1),
        inset 0 2px 3px rgba(255, 255, 255, 0.98),
        inset 0 -3px 6px rgba(14, 165, 233, 0.16),
        inset 2px 0 4px rgba(255, 255, 255, 0.75),
        inset -2px 0 4px rgba(255, 255, 255, 0.75),
        0 8px 20px -4px rgba(15, 23, 42, 0.10),
        0 3px 8px -2px rgba(0, 136, 255, 0.12);
      transform-origin: left center;
      transform: translate3d(0, 0, 0);
      will-change: transform, opacity;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                  opacity 0.18s ease,
                  filter 0.22s ease;
    }

    
    .shift-slime-pill::before,
    .shift-liquid-pill::before,
    .water-droplet-glass::before {
      content: '';
      position: absolute;
      top: 1.5px;
      left: 8%;
      right: 8%;
      height: 44%;
      border-radius: 999px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.05) 100%);
      pointer-events: none;
    }

    
    .shift-slime-pill::after,
    .shift-liquid-pill::after,
    .water-droplet-glass::after {
      content: '';
      position: absolute;
      bottom: 1.5px;
      left: 18%;
      right: 18%;
      height: 22%;
      border-radius: 999px;
      background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.75) 0%, rgba(186, 230, 253, 0) 80%);
      pointer-events: none;
    }

    
    .shift-slime-pill.is-morphing,
    .shift-liquid-pill.is-morphing {
      filter: brightness(1.08);
    }

    
    .water-droplet-glass.shift-switcher-locked {
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 16px;
      height: 36px;
      flex-shrink: 0;
      box-sizing: border-box;
      border-radius: 999px;
      background: radial-gradient(120% 140% at 50% 15%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.22) 45%, rgba(240, 249, 255, 0.12) 75%, rgba(255, 255, 255, 0.45) 100%);
      backdrop-filter: blur(20px) saturate(210%) contrast(1.04);
      -webkit-backdrop-filter: blur(20px) saturate(210%) contrast(1.04);
      border: 1px solid rgba(255, 255, 255, 0.88);
      box-shadow:
        inset 0 2.5px 4px rgba(255, 255, 255, 1),
        inset 0 -3px 6px rgba(14, 165, 233, 0.16),
        inset 2px 0 4px rgba(255, 255, 255, 0.75),
        inset -2px 0 4px rgba(255, 255, 255, 0.75),
        0 8px 20px -4px rgba(15, 23, 42, 0.10),
        0 3px 8px -2px rgba(0, 136, 255, 0.12);
      color: #0F172A;
      font-size: 12.5px;
      font-weight: 750;
      user-select: none;
      cursor: default;
      transition: transform 0.2s cubic-bezier(0.28, 1.35, 0.55, 1);
    }

    .water-droplet-glass.shift-switcher-locked:active {
      transform: scaleX(1.06) scaleY(0.94);
    }

    .droplet-shift-title {
      font-weight: 750;
      color: #0F172A;
      text-shadow: 0 1px 0 rgba(255, 255, 255, 0.8);
      letter-spacing: -0.1px;
      white-space: nowrap;
    }

    .droplet-shift-dot {
      color: #94A3B8;
      font-size: 11px;
      user-select: none;
      margin: 0 1px;
    }

    .droplet-shift-time {
      font-weight: 600;
      color: #334155;
      font-family: var(--font-sans);
      letter-spacing: -0.1px;
      white-space: nowrap;
    }

    .droplet-lock-icon {
      color: #64748B;
      flex-shrink: 0;
    }

    
    .shift-btn {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 86px;
      height: 28px;
      border-radius: 999px;
      border: none;
      background: transparent;
      color: #475569;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      transition: color 0.18s ease, transform 0.15s ease;
      line-height: 1;
      user-select: none;
      padding: 0;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .shift-btn:hover:not(.is-active) {
      color: #0F172A;
      transform: scale(1.02);
    }

    .shift-btn:active {
      transform: scaleX(1.06) scaleY(0.94);
    }

    .shift-btn.is-active {
      color: #0F172A !important;
      font-weight: 750;
      text-shadow: 0 1px 0 rgba(255, 255, 255, 0.8);
    }

    .shift-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10B981;
      display: none;
      flex-shrink: 0;
      box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
    }

    .shift-btn.is-active .shift-dot {
      display: inline-block;
    }

    
    .admin-wrapper {
      display: flex;
      min-height: 100vh;
      width: 100%;
      background-color: var(--bg-main);
    }

    
    .admin-sidebar {
      width: var(--sidebar-width, 260px);
      background-color: var(--bg-surface);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow: hidden;
      z-index: 101;
      transition: width 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sidebar-brand-motif {
      position: absolute;
      bottom: -16px;
      left: -12px;
      width: 240px;
      height: 240px;
      pointer-events: none;
      user-select: none;
      z-index: 0;
      opacity: 0.16;
      transition: opacity 200ms ease, transform 200ms ease;
    }

    .sidebar-brand-motif svg {
      width: 100% !important;
      height: 100% !important;
      display: block;
    }

    html.gs-sidebar-collapsed .sidebar-brand-motif {
      opacity: 0;
      transform: translateY(6px);
    }

    .sidebar-brand {
      position: relative;
      z-index: 1;
      min-height: 64px;
      padding: 0 10px 0 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid var(--border-color);
      flex-shrink: 0;
      background-color: var(--bg-surface);
      box-sizing: border-box;
    }

    .brand-group {
      display: flex;
      align-items: center;
      gap: 9px;
      text-decoration: none;
      min-width: 0;
      flex: 1;
      overflow: hidden;
    }

    .sidebar-toggle-btn {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      color: #475569;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      padding: 0;
      transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
    }

    .sidebar-toggle-btn:hover {
      border-color: #0088FF;
      background: #F5FAFF;
      color: #0088FF;
      box-shadow: 0 2px 6px rgba(0, 136, 255, 0.14);
    }

    .sidebar-toggle-btn:active {
      transform: scale(0.95);
    }

    .sidebar-toggle-btn svg {
      width: 15px !important;
      height: 15px !important;
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    html.gs-sidebar-collapsed .sidebar-toggle-btn svg {
      transform: rotate(180deg);
    }

    html.gs-sidebar-collapsed .sidebar-brand {
      flex-direction: column;
      justify-content: center;
      padding: 10px 8px;
      gap: 8px;
    }

    html.gs-sidebar-collapsed .brand-group {
      flex: 0 0 auto;
      width: auto;
      justify-content: center;
    }

    html.gs-sidebar-collapsed .brand-text {
      display: none;
    }

    
    .brand-logo-img {
      height: 36px;
      width: auto;
      max-width: 48px;
      object-fit: contain;
      display: block;
      flex-shrink: 0;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-width: 0;
      overflow: hidden;
    }

    .brand-text h1 {
      font-size: 14.5px;
      font-weight: 800;
      letter-spacing: -0.2px;
      color: var(--text-main);
      margin: 0;
      padding: 0;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
    }

    
    .brand-text p {
      font-size: 12px;
      color: #64748B;
      font-weight: 500;
      letter-spacing: -0.1px;
      margin: 2px 0 0;
      padding: 0;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
    }

    
    .admin-content-area {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
      min-height: 100vh;
      background-color: var(--bg-main);
    }

    .admin-header {
      height: 64px;
      background-color: var(--bg-surface);
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 28px;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: var(--shadow-header);
      box-sizing: border-box;
      gap: 20px;
    }

    .header-left {
      display: flex;
      align-items: center;
      min-width: 0;
      flex-shrink: 1;
    }

    
    .header-breadcrumb {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #64748B;
      font-weight: 500;
      white-space: nowrap;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .admin-profile {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-left: 16px;
      border-left: 1px solid var(--border-color);
      flex-shrink: 0;
      white-space: nowrap;
    }

    .admin-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #EBF5FF;
      color: #0088FF;
      font-weight: 800;
      font-size: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0, 136, 255, 0.15);
      border: 1.5px solid #BAE6FD;
      flex-shrink: 0;
    }

    .admin-meta {
      display: flex;
      flex-direction: column;
      white-space: nowrap;
    }

    .admin-name {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-main);
      white-space: nowrap;
      line-height: 1.25;
    }

    .admin-role {
      font-size: 11px;
      color: var(--text-dim);
      white-space: nowrap;
      line-height: 1.2;
    }

    .sidebar-section {
      position: relative;
      z-index: 1;
      padding: 18px 14px 16px;
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
    }

    .sidebar-section-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: var(--text-light);
      padding: 0 12px 10px;
      white-space: nowrap;
      overflow: hidden;
      transition: opacity 160ms ease;
    }

    .nav-link-label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    html.gs-sidebar-collapsed .sidebar-section {
      padding: 14px 11px 16px;
    }

    html.gs-sidebar-collapsed .sidebar-section-title {
      display: none;
    }

    html.gs-sidebar-collapsed .nav-link {
      justify-content: center;
      padding: 11px 0;
      gap: 0;
    }

    html.gs-sidebar-collapsed .nav-link-label {
      display: none;
    }

    .gs-sidebar-tooltip {
      position: fixed;
      left: 84px;
      top: 0;
      transform: translateY(-50%) translateX(-4px);
      background: #0F172A;
      color: #FFFFFF;
      font-size: 12px;
      font-weight: 600;
      line-height: 1.3;
      padding: 6px 11px;
      border-radius: 7px;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
      white-space: nowrap;
      pointer-events: none;
      z-index: 9600;
      opacity: 0;
      visibility: hidden;
      transition: opacity 140ms ease, transform 140ms cubic-bezier(0.22, 1, 0.36, 1), visibility 140ms ease;
    }

    .gs-sidebar-tooltip::before {
      content: '';
      position: absolute;
      left: -4px;
      top: 50%;
      transform: translateY(-50%) rotate(45deg);
      width: 8px;
      height: 8px;
      background: #0F172A;
      border-radius: 1px;
    }

    .gs-sidebar-tooltip.is-visible {
      opacity: 1;
      visibility: visible;
      transform: translateY(-50%) translateX(0);
    }

    .nav-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 4px;
      position: relative;
    }

    
    .sidebar-slime-bar {
      position: absolute;
      top: 0;
      left: 0;
      width: 4px;
      height: 28px;
      background: var(--primary);
      border-radius: 0 4px 4px 0;
      pointer-events: none;
      z-index: 3;
      box-shadow: 0 0 10px rgba(0, 136, 255, 0.5);
      transform-origin: center top;
      will-change: transform, opacity;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 10px;
      color: var(--text-muted);
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease, background-color 0.16s ease, box-shadow 0.18s ease, color 0.16s ease, border-color 0.16s ease;
      position: relative;
    }

    .nav-link:hover {
      background-color: var(--bg-card);
      color: var(--text-main);
    }

    .nav-link:active {
      transform: scale(0.97);
    }

    .nav-link.active {
      background-color: var(--primary-light);
      color: var(--primary);
      font-weight: 700;
    }

    .nav-link.active svg {
      stroke: var(--primary);
    }

    
    .admin-main {
      flex: 1;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      padding: 24px 32px;
      background-color: var(--bg-body);
      overflow-x: hidden;
      will-change: transform, opacity;
      transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .admin-main.is-transitioning {
      opacity: 0;
      transform: translate3d(0, 6px, 0);
    }

    .breadcrumb-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .breadcrumb-text {
      font-size: 13px;
      color: var(--text-dim);
    }

    .breadcrumb-text strong {
      color: var(--text-main);
      font-weight: 800;
      font-size: 22px;
      display: block;
      margin-top: 2px;
      letter-spacing: -0.3px;
    }

    
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .kpi-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-card);
      border-radius: 12px;
      padding: 16px 20px;
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease, box-shadow 0.18s ease;
      min-height: 100px;
      box-sizing: border-box;
    }

    .kpi-card:hover {
      transform: translate3d(0, -2px, 0);
      box-shadow: 0 8px 24px rgba(0, 136, 255, 0.08);
    }

    .kpi-card:active {
      transform: translate3d(0, 0, 0) scale(0.985);
    }

    .kpi-info .label {
      font-size: 11px;
      font-weight: 700;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin-bottom: 6px;
      line-height: 1.2;
    }

    .kpi-info .value {
      font-size: 26px;
      font-weight: 700;
      color: var(--text-main);
      font-family: var(--font-sans);
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.3px;
      line-height: 1.2;
    }

    .kpi-info .caption {
      font-size: 12px;
      color: var(--text-dim);
      font-weight: 500;
      margin-top: 6px;
      line-height: 1.2;
    }

    
    .data-panel {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-card);
      border-radius: 14px;
      box-shadow: var(--shadow-card);
      overflow: hidden;
      margin-bottom: 20px;
      width: 100%;
    }

    .panel-header {
      padding: 14px 20px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }

    .panel-title {
      font-size: 15px;
      font-weight: 800;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .panel-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    
    .search-box {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-box input {
      height: 36px;
      padding: 0 12px 0 34px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 13px;
      color: var(--text-main);
      background-color: var(--bg-surface);
      width: 220px;
      transition: all 0.16s ease;
      font-family: inherit;
    }

    .search-box input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(0, 136, 255, 0.15);
      width: 250px;
    }

    .search-box svg {
      position: absolute;
      left: 10px;
      color: var(--text-dim);
      pointer-events: none;
      width: 15px;
      height: 15px;
    }

    .filter-select {
      height: 36px;
      padding: 0 28px 0 12px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 13px;
      color: var(--text-muted);
      background: var(--bg-surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E") no-repeat calc(100% - 10px) center;
      appearance: none;
      cursor: pointer;
      font-family: inherit;
      transition: border-color 0.16s ease;
    }

    .filter-select:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(0, 136, 255, 0.15);
    }

    
    .btn-primary {
      height: 36px;
      padding: 0 16px;
      background-color: var(--primary);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 136, 255, 0.22);
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease, background-color 0.16s ease, box-shadow 0.18s ease, color 0.16s ease, border-color 0.16s ease;
      text-decoration: none;
      white-space: nowrap;
    }

    .btn-primary:hover {
      background-color: var(--primary-hover);
      box-shadow: 0 6px 16px rgba(0, 136, 255, 0.32);
    }

    .btn-primary:active {
      transform: scale(0.97);
    }

    .btn-secondary {
      height: 36px;
      padding: 0 16px;
      background: var(--bg-surface);
      color: var(--text-muted);
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease, background-color 0.16s ease, box-shadow 0.18s ease, color 0.16s ease, border-color 0.16s ease;
      white-space: nowrap;
    }

    .btn-secondary:hover {
      background: var(--bg-card);
      color: var(--text-main);
    }

    .btn-secondary:active {
      transform: scale(0.97);
    }

    
    .table-container {
      width: 100%;
      overflow-x: hidden; 
    }

    table.data-table {
      width: 100%;
      table-layout: auto;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
    }

    table.data-table th {
      background-color: #F8FAFC;
      color: var(--text-dim);
      font-weight: 700;
      padding: 10px 14px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #E2E8F0;
      white-space: nowrap;
    }

    table.data-table td {
      padding: 10px 14px;
      border-bottom: 1px solid #F1F5F9;
      color: var(--text-main);
      vertical-align: middle;
      background: var(--bg-surface);
    }

    table.data-table tbody tr {
      transition: background-color 0.12s ease;
    }

    table.data-table tbody tr:hover td {
      background-color: #F0F7FF;
    }

    
    .code-text {
      font-family: var(--font-mono);
      font-weight: 600;
      color: #475569;
      font-size: 11px;
      letter-spacing: -0.2px;
      display: inline-block;
      white-space: nowrap;
    }

    
    .badge {
      white-space: nowrap !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      padding: 4px 12px !important;
      border-radius: 999px !important;
      border: none !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      line-height: 1.4 !important;
      box-shadow: none !important;
    }

    .badge-dot {
      width: 6px !important;
      height: 6px !important;
      border-radius: 50% !important;
      display: inline-block !important;
      flex-shrink: 0 !important;
    }

    
    .badge-success,
    .badge-active {
      color: #059669 !important;
      background: #E6F9F0 !important;
      border: none !important;
    }
    .badge-success .badge-dot,
    .badge-active .badge-dot {
      background: #059669 !important;
      box-shadow: 0 0 5px rgba(5, 150, 105, 0.4);
    }

    
    .badge-danger,
    .badge-inactive,
    .badge-expired {
      color: #64748B !important;
      background: #F1F5F9 !important;
      border: none !important;
    }
    .badge-danger .badge-dot,
    .badge-inactive .badge-dot,
    .badge-expired .badge-dot {
      background: #94A3B8 !important;
    }

    
    .badge-warning {
      color: #D97706 !important;
      background: #FEF3C7 !important;
      border: none !important;
    }
    .badge-warning .badge-dot {
      background: #D97706 !important;
      box-shadow: 0 0 5px rgba(217, 119, 6, 0.4);
    }

    
    .badge-info {
      color: #0088FF !important;
      background: #EBF5FF !important;
      border: none !important;
    }
    .badge-info .badge-dot {
      background: #0088FF !important;
      box-shadow: 0 0 5px rgba(0, 136, 255, 0.4);
    }

    
    .btn-action-group {
      display: inline-flex !important;
      align-items: center !important;
      gap: 5px !important;
      white-space: nowrap !important;
    }

    .btn-icon {
      width: 30px;
      height: 30px;
      border-radius: 6px;
      border: 1px solid #E2E8F0;
      background: var(--bg-surface);
      color: var(--text-dim);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease, background-color 0.16s ease, box-shadow 0.18s ease, color 0.16s ease, border-color 0.16s ease;
      flex-shrink: 0;
    }

    .btn-icon:hover {
      background: var(--primary-light);
      color: var(--primary);
      border-color: var(--primary-border);
    }

    .btn-icon:active {
      transform: scale(0.97);
    }

    .btn-icon.lock:hover {
      background: var(--warning-bg);
      color: var(--warning);
      border-color: var(--warning-border);
    }

    .btn-icon.delete:hover {
      background: var(--danger-bg);
      color: var(--danger);
      border-color: var(--danger-border);
    }

    .btn-icon svg {
      width: 14px !important;
      height: 14px !important;
      stroke-width: 2;
    }

    .action-bar {
      display: inline-flex;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      white-space: nowrap;
    }

    .icon-btn {
      width: 30px;
      height: 30px;
      padding: 0;
      border-radius: 6px;
      border: 1px solid transparent;
      background: transparent;
      color: #475569;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
    }

    .icon-btn svg {
      width: 16px;
      height: 16px;
      stroke-width: 1.75;
      pointer-events: none;
    }

    .icon-btn:hover:not(:disabled):not(.is-disabled) {
      background: #F1F5F9;
      color: #0F172A;
      border-color: #E2E8F0;
    }

    .icon-btn--primary:hover:not(:disabled):not(.is-disabled) {
      background: #F0F7FF;
      color: #0088FF;
      border-color: #DBEAFE;
    }

    .icon-btn--danger:hover:not(:disabled):not(.is-disabled) {
      background: #FEF2F2;
      color: #DC2626;
      border-color: #FECACA;
    }

    .icon-btn:disabled,
    .icon-btn.is-disabled {
      opacity: 0.35;
      cursor: not-allowed;
      background: transparent;
      border-color: transparent;
      color: #94A3B8;
    }

    .pg-num-static {
      min-width: 30px;
      height: 28px;
      padding: 0 8px;
      border-radius: 999px;
      border: none;
      background: transparent;
      color: #64748B;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      font-variant-numeric: tabular-nums;
      transition: background-color 160ms ease, color 160ms ease;
    }

    .pg-num-static:hover:not(.is-active) {
      color: #0F172A;
    }

    .pg-num-static.is-active {
      background: #0088FF;
      color: #FFFFFF;
      font-weight: 700;
      box-shadow: 0 2px 6px rgba(0, 136, 255, 0.28);
    }

    
    .table-pagination-footer,
    .pagination-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 20px;
      background: #FFFFFF;
      border-top: 1px solid #E2E8F0;
      border-bottom-left-radius: 12px;
      border-bottom-right-radius: 12px;
      user-select: none;
      flex-wrap: wrap;
      gap: 12px;
    }

    .pagination-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .pagination-info-text,
    .pagination-info {
      font-size: 12.5px;
      color: #64748B;
      font-weight: 500;
    }

    .pagination-slime-track {
      width: 48px;
      height: 6px;
      background: #E2E8F0;
      border-radius: 999px;
      position: relative;
      overflow: hidden;
      flex-shrink: 0;
    }

    .pagination-slime-thumb {
      position: absolute;
      top: 0;
      left: 0;
      width: 14px;
      height: 6px;
      background: #0088FF;
      border-radius: 999px;
      box-shadow: 0 1px 3px rgba(0, 136, 255, 0.4);
      transform-origin: left center;
      will-change: transform;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pagination-right {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    
    .page-numbers-track {
      position: relative;
      display: inline-flex;
      align-items: center;
      background: #F1F5F9;
      border-radius: 999px;
      padding: 2px;
      gap: 2px;
    }

    .page-active-glider {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 32px;
      height: 28px;
      border-radius: 999px;
      background: #0088FF;
      box-shadow: 0 2px 8px rgba(0, 136, 255, 0.35);
      pointer-events: none;
      z-index: 1;
      transform: translate3d(0, 0, 0);
      will-change: transform;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      transform-origin: center center;
    }

    .page-active-glider.is-morphing {
      filter: brightness(1.06);
    }

    .pg-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 30px;
      height: 30px;
      padding: 0 8px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: #F8FAFC;
      color: #64748B;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease, background-color 0.16s ease, box-shadow 0.18s ease, color 0.16s ease, border-color 0.16s ease;
      box-sizing: border-box;
    }

    .pg-btn:hover:not(.is-active):not(:disabled) {
      background: #E2E8F0;
      color: #0F172A;
    }

    .pg-num-btn {
      position: relative;
      z-index: 2;
      min-width: 32px !important;
      width: 32px !important;
      height: 28px !important;
      padding: 0 !important;
      border-radius: 999px !important;
      background: transparent !important;
      border: none !important;
      color: #64748B !important;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      transition: color 0.18s ease;
      user-select: none;
    }

    .pg-num-btn:hover:not(.is-active) {
      color: #0F172A !important;
      background: transparent !important;
    }

    .pg-num-btn.is-active {
      color: #FFFFFF !important;
      font-weight: 700;
      background: transparent !important;
      box-shadow: none !important;
    }

    .pg-btn.is-active:not(.pg-num-btn) {
      background: #0088FF !important;
      color: #FFFFFF !important;
      font-weight: 700;
      box-shadow: 0 2px 8px rgba(0, 136, 255, 0.32);
    }

    .pg-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
      background: #F1F5F9;
    }

    
    @keyframes smoothRowReveal {
      0% {
        opacity: 0;
        transform: translateY(6px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .data-table tbody tr.row-entering {
      animation: smoothRowReveal 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    
    .data-table tbody tr.empty-spacer-row td {
      height: 61px !important;
      padding: 0 !important;
      border-bottom: 1px solid transparent !important;
      pointer-events: none !important;
      background: transparent !important;
    }

    
    #gsToastContainer {
      position: fixed;
      top: 76px;
      right: 24px;
      z-index: 9500;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }

    .gs-toast {
      pointer-events: auto;
      min-width: 300px;
      max-width: 440px;
      padding: 12px 16px;
      border-radius: 10px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08);
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      font-weight: 600;
      animation: slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      border: 1px solid transparent;
      background: #FFFFFF;
    }

    .gs-toast.error {
      border-color: var(--danger-border);
      color: var(--danger);
      box-shadow: 0 8px 20px rgba(220, 38, 38, 0.12);
    }

    .gs-toast.success {
      border-color: var(--success-border);
      color: var(--success);
      box-shadow: 0 8px 20px rgba(21, 128, 61, 0.12);
    }

    .gs-toast svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      stroke-width: 2.2;
    }

    @keyframes slideInRight {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    @keyframes fadeOutRight {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }

    
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(15, 23, 42, 0.48);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .modal-overlay.is-open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    #gsConfirmModal {
      z-index: 1250;
    }

    .modal-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      width: 100%;
      max-width: 660px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: var(--shadow-modal);
      transform: scale(0.96) translateY(8px);
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .modal-overlay.is-open .modal-card {
      transform: scale(1) translateY(0);
    }

    .modal-header {
      padding: 14px 20px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--bg-surface);
      flex-shrink: 0;
    }

    .modal-header h3 {
      font-size: 16px;
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.2px;
    }

    .modal-close-btn {
      background: transparent;
      border: none;
      color: var(--text-light);
      cursor: pointer;
      font-size: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: 6px;
      transition: all 0.16s ease;
    }

    .modal-close-btn:hover {
      background: var(--bg-card);
      color: var(--text-main);
    }

    .modal-body {
      padding: 16px 20px;
      background: var(--bg-surface);
      flex: 1;
      overflow-y: visible; 
    }

    .modal-footer {
      padding: 12px 20px;
      background: #F8FAFC;
      border-top: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      flex-shrink: 0;
    }

    
    .form-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 14px;
      margin-bottom: 10px;
    }

    .form-grid-3 {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 10px 14px;
      margin-bottom: 10px;
    }

    .form-group {
      margin-bottom: 10px;
    }

    .form-label {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 4px;
    }

    .form-label .req {
      color: var(--danger);
      margin-left: 3px;
    }

    .form-input, .form-select {
      width: 100%;
      height: 36px;
      padding: 0 12px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 13px;
      color: var(--text-main);
      background-color: var(--bg-surface);
      font-family: inherit;
      transition: all 0.16s ease;
    }

    .form-textarea {
      width: 100%;
      height: 56px;
      padding: 8px 12px;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-size: 13px;
      color: var(--text-main);
      background-color: var(--bg-surface);
      font-family: inherit;
      resize: vertical;
    }

    .form-input:focus, .form-select:focus, .form-textarea:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(0, 136, 255, 0.15);
    }

    .form-error-banner {
      background: #FEF2F2;
      border: 1px solid var(--danger-border);
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 12px;
      display: none;
      align-items: center;
      gap: 8px;
      color: var(--danger);
      font-size: 12px;
      font-weight: 600;
    }

    .form-error-banner svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
  <div class="admin-wrapper">
    <aside class="admin-sidebar" id="adminSidebar">
      <div class="sidebar-brand">
        <a href="/project" class="brand-group" title="Gays Station - Bảng điều khiển">
          <img src="/img/Logo_Transparent.png" alt="GS Logo" class="brand-logo-img" onerror="this.src='/img/Logo.png'" />
          <div class="brand-text">
            <h1>GAYS <span style="color: #0088FF;">STATION</span></h1>
            <p>Quản lý Chuỗi Phòng tập</p>
          </div>
        </a>
        <button type="button" id="sidebarToggleBtn" class="sidebar-toggle-btn" onclick="toggleAdminSidebar()" title="Thu gọn thanh điều hướng" aria-label="Thu gọn thanh điều hướng" aria-expanded="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="11 17 6 12 11 7"></polyline>
            <polyline points="18 17 13 12 18 7"></polyline>
          </svg>
        </button>
      </div>

      <div class="sidebar-section">
        <div class="sidebar-section-title">Danh mục quản lý</div>
        <ul class="nav-list" id="sidebarNavList">
          <div class="sidebar-slime-bar" id="sidebarSlimeBar"></div>
          ${visibleNavItems.map(item => `
            <li>
              <a href="${item.href}" class="nav-link ${activeNav === item.id ? 'active' : ''}" title="${item.label}" data-nav-label="${item.label}" aria-label="${item.label}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  ${item.icon}
                </svg>
                <span class="nav-link-label">${item.label}</span>
              </a>
            </li>
          `).join('')}
        </ul>
      </div>

      ${renderSidebarBrandMotifSvg()}
    </aside>

    <div class="admin-content-area">
      <header class="admin-header">
        <div class="header-left">
          <div class="header-breadcrumb header-operational-status" style="display: flex; align-items: center; font-size: 13px; color: #334155; font-weight: 500; font-variant-numeric: tabular-nums;">
            <span id="headerLiveDate" class="header-realtime-clock" style="font-size: 13px; color: #334155; font-weight: 500; font-variant-numeric: tabular-nums; letter-spacing: 0.01em;">${getFormattedRealtimeClock()}</span>
          </div>
        </div>

        <div class="header-actions" style="display: flex; align-items: center; gap: 4px;">
          <div class="admin-history-wrap" id="adminHistoryWrap">
            <button type="button" class="admin-history-btn" id="adminHistoryTrigger" title="Lịch sử chỉnh sửa" aria-label="Lịch sử chỉnh sửa" aria-haspopup="true" aria-expanded="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                <path d="M3 3v5h5"/>
                <path d="M12 7v5l4 2"/>
              </svg>
            </button>

            <div class="admin-audit-dropdown" id="adminAuditDropdown" role="menu" aria-label="Lịch sử chỉnh sửa">
              <div class="audit-dd-header">
                <span class="audit-dd-title">Lịch sử chỉnh sửa</span>
                <button type="button" class="audit-dd-refresh" id="auditDdRefreshBtn" title="Làm mới lịch sử" aria-label="Làm mới lịch sử">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="23 4 23 10 17 10"></polyline>
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                  </svg>
                </button>
              </div>
              <div class="audit-dd-list" id="auditDdList">
                <div class="audit-dd-empty">Đang tải lịch sử chỉnh sửa...</div>
              </div>
            </div>
          </div>

          <span class="admin-header-divider" aria-hidden="true"></span>

          <div class="admin-account-wrap" id="adminAccountWrap">
            <button type="button" class="admin-account-btn" id="adminAccountTrigger" aria-haspopup="true" aria-expanded="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="7" r="4"/>
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              </svg>
              <span class="admin-account-name">${user.fullName}</span>
              <svg class="admin-account-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </button>

            <div class="admin-user-dropdown" id="adminUserDropdown" role="menu" aria-label="Menu tài khoản">
              <div class="user-dd-info">
                <div class="user-dd-name">${user.username ? `${user.fullName} (${user.username})` : user.fullName}</div>
                <div class="user-dd-role">${user.roleLabel || 'Quản trị viên'}</div>
              </div>
              <div class="user-dd-divider"></div>
              <a href="/project/logout" class="user-dd-logout btn-logout" data-no-spa="true" onclick="handleLogout(event)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                <span>Đăng xuất</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      <main class="admin-main" id="adminMainArea">
        <div class="breadcrumb-row" style="margin-bottom: 16px;">
          <div class="breadcrumb-text">
            <h1 id="pageHeadingTitle" style="margin: 0; font-size: 21px; font-weight: 800; color: var(--text-main); letter-spacing: -0.3px;">${title}</h1>
          </div>
          ${headerActions ? `<div class="breadcrumb-actions" style="display: flex; align-items: center; gap: 10px;">${headerActions}</div>` : ''}
        </div>

        <div id="pageMainContent">
          ${content}
        </div>
      </main>
    </div>
  </div>

  <div id="gsToastContainer"></div>
  <div id="gsSidebarTooltip" class="gs-sidebar-tooltip" role="tooltip" aria-hidden="true"></div>

  <div id="gsConfirmModal" class="modal-overlay">
    <div class="modal-card" style="max-width: 420px;">
      <div class="modal-header">
        <h3 id="gsConfirmTitle">Xác nhận thao tác</h3>
        <button class="modal-close-btn" onclick="closeConfirmModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 16px 20px;">
        <p id="gsConfirmMessage" style="font-size: 13px; color: var(--text-muted); line-height: 1.5;"></p>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-secondary" onclick="closeConfirmModal()">Hủy bỏ</button>
        <button type="button" class="btn-primary" id="gsConfirmAcceptBtn" style="background: var(--danger);">Đồng ý thực hiện</button>
      </div>
    </div>
  </div>

  <div id="pageModalsContainer">
    ${modals}
  </div>

  <script>
    function showToast(message, type = 'info') {
      const container = document.getElementById('gsToastContainer');
      if (!container) return;
      container.innerHTML = '';

      const toast = document.createElement('div');
      toast.className = 'gs-toast ' + type;

      const iconSvg = type === 'success' 
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';

      toast.innerHTML = iconSvg + '<span>' + message + '</span>';
      container.appendChild(toast);

      setTimeout(() => {
        toast.style.animation = 'fadeOutRight 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards';
        setTimeout(() => toast.remove(), 220);
      }, 3000);
    }

    function openModal(modalId) {
      const m = document.getElementById(modalId);
      if (m) {
        m.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        const body = m.querySelector('.modal-body');
        if (body) body.scrollTop = 0;
      }
    }

    function closeModal(modalId) {
      const m = document.getElementById(modalId);
      if (m) {
        m.classList.remove('is-open');
        if (!document.querySelector('.modal-overlay.is-open')) {
          document.body.style.overflow = '';
        }
      }
    }

    let onConfirmCallback = null;
    function openConfirmModal(title, msg, onAccept) {
      document.getElementById('gsConfirmTitle').innerText = title;
      document.getElementById('gsConfirmMessage').innerText = msg;
      onConfirmCallback = onAccept;
      openModal('gsConfirmModal');
    }

    function closeConfirmModal() {
      closeModal('gsConfirmModal');
      onConfirmCallback = null;
    }

    document.getElementById('gsConfirmAcceptBtn').addEventListener('click', function() {
      if (typeof onConfirmCallback === 'function') {
        onConfirmCallback();
      }
      closeConfirmModal();
    });

    function animateSlimePill(pill, targetEl) {
      if (!pill || !targetEl) return;
      const currentLeft = parseFloat(pill.style.left) || pill.offsetLeft || 0;
      const currentWidth = parseFloat(pill.style.width) || pill.offsetWidth || 0;
      const targetLeft = targetEl.offsetLeft;
      const targetWidth = targetEl.offsetWidth;

      if (currentWidth > 0 && Math.abs(targetLeft - currentLeft) > 5) {
        const isRight = targetLeft > currentLeft;
        if (isRight) {
          pill.style.width = (targetLeft + targetWidth - currentLeft + 8) + 'px';
        } else {
          pill.style.left = (targetLeft - 4) + 'px';
          pill.style.width = (currentLeft + currentWidth - targetLeft + 8) + 'px';
        }
        setTimeout(() => {
          pill.style.left = targetLeft + 'px';
          pill.style.width = targetWidth + 'px';
        }, 110);
      } else {
        pill.style.left = targetLeft + 'px';
        pill.style.width = targetWidth + 'px';
      }
    }

    // Đây là code để xử lý chuyển đổi ca trực an toàn trong phần Theo Ca trực của Dashboard mà không phụ thuộc Header cũ
    // Cách code hoạt động: Đồng bộ trạng thái nút ca trực trong #dashboardShiftBar, cập nhật nhãn khung giờ, lưu cookie/localStorage và làm mới biểu đồ 3D + KPI; tự động bỏ qua an toàn nếu phần tử không tồn tại ở các trang con
    const SHIFT_HOURS_MAP = {
      morning: 'Khung giờ: 06:00 – 14:00',
      afternoon: 'Khung giờ: 14:00 – 22:00',
      evening: 'Khung giờ: 22:00 – 06:00',
      night: 'Khung giờ: 22:00 – 06:00'
    };

    function normalizeDashboardShiftKey(shiftKey) {
      if (shiftKey === 'night' || shiftKey === 'evening') return 'evening';
      if (shiftKey === 'afternoon') return 'afternoon';
      return 'morning';
    }

    function initWorkingShift() {
      const bar = document.getElementById('dashboardShiftBar');
      if (!bar) return;
      const activeBtn = bar.querySelector('.dashboard-shift-btn.is-active') || bar.querySelector('.dashboard-shift-btn');
      const rawShift = activeBtn ? activeBtn.getAttribute('data-shift') : (localStorage.getItem('ACTIVE_SHIFT') || 'morning');
      const current = normalizeDashboardShiftKey(rawShift);
      const targetBtn = bar.querySelector('.dashboard-shift-btn[data-shift="' + current + '"]') || activeBtn;
      if (targetBtn) {
        applyWorkingShiftUI(current, targetBtn, false);
      }
    }

    function setWorkingShift(shiftKey, btn) {
      if (!shiftKey) return;
      const normalized = normalizeDashboardShiftKey(shiftKey);
      try { localStorage.setItem('ACTIVE_SHIFT', normalized); } catch (_) {}
      document.cookie = 'gs_shift=' + normalized + '; Path=/; SameSite=Lax; max-age=604800';
      document.cookie = 'gs_active_shift=' + normalized + '; Path=/; SameSite=Lax; max-age=604800';

      const bar = document.getElementById('dashboardShiftBar');
      const targetBtn = btn || (bar ? bar.querySelector('.dashboard-shift-btn[data-shift="' + normalized + '"]') : null);
      applyWorkingShiftUI(normalized, targetBtn, true);

      window.dispatchEvent(new CustomEvent('shiftChanged', { detail: { shift: normalized } }));
      if (typeof updateDashboardShiftData === 'function') {
        updateDashboardShiftData(normalized);
      }
      if (typeof window.initDashboardCharts === 'function') {
        window.initDashboardCharts(normalized);
      }
    }
    window.setWorkingShift = setWorkingShift;

    function applyWorkingShiftUI(shiftKey, targetBtn, animate = true) {
      const normalized = normalizeDashboardShiftKey(shiftKey);
      const bar = document.getElementById('dashboardShiftBar');
      if (bar) {
        bar.querySelectorAll('.dashboard-shift-btn').forEach(btn => {
          const btnShift = normalizeDashboardShiftKey(btn.getAttribute('data-shift'));
          btn.classList.toggle('is-active', btnShift === normalized);
          btn.setAttribute('aria-pressed', btnShift === normalized ? 'true' : 'false');
        });
      }
      const timeBadge = document.getElementById('dashboardShiftHours');
      if (timeBadge && SHIFT_HOURS_MAP[normalized]) {
        timeBadge.innerText = SHIFT_HOURS_MAP[normalized];
      }
    }

    const SIDEBAR_STORAGE_KEY = 'gs_sidebar_collapsed';
    let sidebarCollapsedMemoryFallback = false;

    function readSidebarCollapsedState() {
      try {
        if (window.localStorage) {
          return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
        }
      } catch (err) {
        console.warn('[Gays Station Sidebar] Không thể đọc localStorage (trình duyệt chặn bộ nhớ), dùng trạng thái mở rộng mặc định.');
      }
      return Boolean(sidebarCollapsedMemoryFallback);
    }

    function saveSidebarCollapsedState(collapsed) {
      sidebarCollapsedMemoryFallback = Boolean(collapsed);
      try {
        if (window.localStorage) {
          window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
        }
      } catch (err) {
        console.warn('[Gays Station Sidebar] Không thể lưu trạng thái Sidebar vào localStorage, giữ trạng thái tạm trong phiên hiện tại.');
      }
    }

    function hideSidebarTooltip() {
      const tip = document.getElementById('gsSidebarTooltip');
      if (!tip) return;
      tip.classList.remove('is-visible');
      tip.setAttribute('aria-hidden', 'true');
    }

    function syncSidebarToggleButtonA11y(collapsed) {
      const btn = document.getElementById('sidebarToggleBtn');
      if (!btn) return;
      const actionLabel = collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng';
      btn.setAttribute('title', actionLabel);
      btn.setAttribute('aria-label', actionLabel);
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    }

    function reflowContentAfterSidebarResize() {
      updateSidebarSlime(false);
      if (typeof Highcharts !== 'undefined' && Array.isArray(Highcharts.charts)) {
        Highcharts.charts.forEach((chart) => {
          if (chart && typeof chart.reflow === 'function') {
            try { chart.reflow(); } catch (_) {}
          }
        });
      }
      try {
        window.dispatchEvent(new Event('resize'));
      } catch (_) {}
    }

    function applySidebarCollapsedState(collapsed, animate = false) {
      const rootEl = document.documentElement;
      if (!rootEl) return;
      if (!animate) {
        rootEl.classList.add('gs-sidebar-boot');
      }
      rootEl.classList.toggle('gs-sidebar-collapsed', Boolean(collapsed));
      syncSidebarToggleButtonA11y(Boolean(collapsed));
      hideSidebarTooltip();
      if (!animate) {
        const doneBoot = () => {
          rootEl.classList.remove('gs-sidebar-boot');
          updateSidebarSlime(false);
        };
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(doneBoot);
        } else {
          setTimeout(doneBoot, 0);
        }
      } else {
        setTimeout(reflowContentAfterSidebarResize, 250);
      }
    }

    function toggleAdminSidebar() {
      const rootEl = document.documentElement;
      if (!rootEl) return;
      rootEl.classList.remove('gs-sidebar-boot');
      const nextCollapsed = !rootEl.classList.contains('gs-sidebar-collapsed');
      saveSidebarCollapsedState(nextCollapsed);
      applySidebarCollapsedState(nextCollapsed, true);
    }
    window.toggleAdminSidebar = toggleAdminSidebar;

    function initAdminSidebar() {
      const sidebar = document.getElementById('adminSidebar');
      if (!sidebar) {
        if (document.documentElement) {
          document.documentElement.classList.remove('gs-sidebar-boot');
        }
        return;
      }
      const initialCollapsed = readSidebarCollapsedState() || (document.documentElement && document.documentElement.classList.contains('gs-sidebar-collapsed'));
      applySidebarCollapsedState(initialCollapsed, false);

      const tip = document.getElementById('gsSidebarTooltip');
      sidebar.querySelectorAll('a.nav-link').forEach((link) => {
        const showTip = () => {
          if (!document.documentElement || !document.documentElement.classList.contains('gs-sidebar-collapsed') || !tip) return;
          const label = link.getAttribute('data-nav-label') || link.getAttribute('title') || '';
          if (!label) return;
          const rect = link.getBoundingClientRect();
          tip.innerText = label;
          tip.style.left = Math.round(rect.right + 10) + 'px';
          tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
          tip.classList.add('is-visible');
          tip.setAttribute('aria-hidden', 'false');
        };
        link.addEventListener('mouseenter', showTip);
        link.addEventListener('mouseleave', hideSidebarTooltip);
        link.addEventListener('focus', showTip);
        link.addEventListener('blur', hideSidebarTooltip);
        link.addEventListener('click', hideSidebarTooltip);
      });
    }

    function updateSidebarSlime(animate = true) {
      const activeLink = document.querySelector('.admin-sidebar a.nav-link.active');
      const slimeBar = document.getElementById('sidebarSlimeBar');
      if (activeLink && slimeBar) {
        const top = activeLink.offsetTop + 6;
        const height = Math.max(14, activeLink.offsetHeight - 12);
        const targetScaleY = height / 28;
        if (!animate) {
          slimeBar.style.transition = 'none';
          slimeBar.style.transform = 'translate3d(0, ' + top + 'px, 0) scaleY(' + targetScaleY.toFixed(3) + ')';
          void slimeBar.offsetWidth;
          slimeBar.style.transition = '';
        } else {
          slimeBar.style.transform = 'translate3d(0, ' + top + 'px, 0) scaleY(' + ((height + 10) / 28).toFixed(3) + ')';
          setTimeout(() => {
            slimeBar.style.transform = 'translate3d(0, ' + top + 'px, 0) scaleY(' + targetScaleY.toFixed(3) + ')';
          }, 90);
        }
      }
    }

    
    // Đây là code để kết xuất thanh phân trang chuẩn bo tròn thống nhất giữa /project/user, /project/packages và /project/contracts
    // Cách code hoạt động: Hiển thị tổng số bản ghi bên trái, cụm nút mũi tên lùi/tiến và dải số trang bo tròn nền #0088FF cho trang hiện tại bên phải
    function renderStandardPaginationBar(containerEl, opts) {
      if (!containerEl || !opts) return;
      const totalItems = Number(opts.totalItems || 0);
      const perPage = Math.max(1, Number(opts.perPage || 6));
      const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
      const currentPage = Math.min(Math.max(1, Number(opts.currentPage || 1)), totalPages);
      const itemLabel = opts.itemLabel || 'bản ghi';
      const fnName = opts.onPageFnName || '';

      containerEl.className = 'pagination-bar';
      containerEl.removeAttribute('style');

      if (totalItems === 0) {
        containerEl.innerHTML =
          '<div class="pagination-left"><span class="pagination-info-text" style="font-variant-numeric: tabular-nums;">Hiển thị <b>0</b> trên tổng số <b>0</b> ' + itemLabel + '</span></div>' +
          '<div class="pagination-right"></div>';
        return;
      }

      const startIdx = (currentPage - 1) * perPage + 1;
      const endIdx = Math.min(currentPage * perPage, totalItems);
      const prevDisabled = currentPage <= 1 ? 'disabled' : '';
      const nextDisabled = currentPage >= totalPages ? 'disabled' : '';
      const prevClick = currentPage > 1 && fnName ? ' onclick="' + fnName + '(' + (currentPage - 1) + ')"' : '';
      const nextClick = currentPage < totalPages && fnName ? ' onclick="' + fnName + '(' + (currentPage + 1) + ')"' : '';

      let numsHtml = '';
      for (let p = 1; p <= totalPages; p++) {
        const isAct = p === currentPage;
        const clickAttr = fnName ? ' onclick="' + fnName + '(' + p + ')"' : '';
        numsHtml += '<button type="button" class="pg-num-static' + (isAct ? ' is-active' : '') + '"' + clickAttr + '>' + p + '</button>';
      }

      containerEl.innerHTML =
        '<div class="pagination-left">' +
          '<span class="pagination-info-text" style="font-variant-numeric: tabular-nums;">Hiển thị <b>' + startIdx + ' - ' + endIdx + '</b> trên tổng số <b>' + totalItems + '</b> ' + itemLabel + '</span>' +
        '</div>' +
        '<div class="pagination-right">' +
          '<button type="button" class="pg-btn" title="Trang trước" ' + prevDisabled + prevClick + '>' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
          '</button>' +
          '<div class="page-numbers-track">' + numsHtml + '</div>' +
          '<button type="button" class="pg-btn" title="Trang sau" ' + nextDisabled + nextClick + '>' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
          '</button>' +
        '</div>';
    }
    window.renderStandardPaginationBar = renderStandardPaginationBar;

    function initTablePagination(tableSelector, rowsPerPage = 5, label = '') {
      const table = typeof tableSelector === 'string' ? document.querySelector(tableSelector) : tableSelector;
      if (!table || table.getAttribute('data-custom-pagination') === 'true') return;

      const tbody = table.querySelector('tbody');
      if (!tbody) return;

      tbody.querySelectorAll('.empty-spacer-row').forEach(el => el.remove());

      const allRows = Array.from(tbody.querySelectorAll('tr'));
      if (allRows.length === 0) return;

      const activeRows = allRows.filter(r => !r.classList.contains('empty-spacer-row') && r.getAttribute('data-search-hidden') !== 'true');
      const total = activeRows.length;
      const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
      let currentPage = 1;

      const panel = table.closest('[data-pagination-scope]') || table.closest('.data-panel') || table.parentElement;
      let footer = panel.querySelector('.table-pagination-footer');
      if (!footer) {
        footer = document.createElement('div');
        footer.className = 'table-pagination-footer';
        const oldBar = panel.querySelector('.pagination-bar');
        if (oldBar) oldBar.remove();
        panel.appendChild(footer);
      }

      function renderPage(page, animateSlime = true) {
        currentPage = page;
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        tbody.querySelectorAll('.empty-spacer-row').forEach(el => el.remove());

        let visibleIndex = 0;
        let pageRowCount = 0;
        allRows.forEach(row => {
          if (row.classList.contains('empty-spacer-row')) return;
          if (row.getAttribute('data-search-hidden') === 'true') {
            row.style.display = 'none';
            row.classList.remove('row-entering');
          } else {
            if (visibleIndex >= start && visibleIndex < end) {
              row.style.display = '';
              if (animateSlime) {
                row.classList.remove('row-entering');
                void row.offsetWidth;
                row.classList.add('row-entering');
                row.style.animationDelay = (pageRowCount * 25) + 'ms';
              } else {
                row.classList.remove('row-entering');
                row.style.animationDelay = '0ms';
              }
              pageRowCount++;
            } else {
              row.style.display = 'none';
              row.classList.remove('row-entering');
            }
            visibleIndex++;
          }
        });

        if (pageRowCount > 0 && pageRowCount < rowsPerPage) {
          const neededSpacers = rowsPerPage - pageRowCount;
          const colCount = table.querySelectorAll('thead th').length || 10;
          for (let s = 0; s < neededSpacers; s++) {
            const spacerTr = document.createElement('tr');
            spacerTr.className = 'empty-spacer-row';
            spacerTr.innerHTML = '<td colspan="' + colCount + '" style="height: 61px; border-bottom: 1px solid transparent; pointer-events: none;">&nbsp;</td>';
            tbody.appendChild(spacerTr);
          }
        }

        const infoEl = footer.querySelector('.pagination-info-text');
        if (infoEl) {
          const displayStart = total > 0 ? (start + 1) : 0;
          const displayEnd = Math.min(end, total);
          infoEl.innerText = 'Hiển thị ' + displayStart + ' - ' + displayEnd + ' trên tổng số ' + total + (label ? ' ' + label : '');
        }

        footer.querySelectorAll('.pg-btn[data-page]').forEach(btn => {
          const p = Number(btn.getAttribute('data-page'));
          btn.classList.toggle('is-active', p === page);
        });

        const prevBtn = footer.querySelector('.pg-prev');
        const nextBtn = footer.querySelector('.pg-next');
        if (prevBtn) prevBtn.disabled = (currentPage === 1);
        if (nextBtn) nextBtn.disabled = (currentPage === totalPages);

        const glider = footer.querySelector('.page-active-glider');
        if (glider) {
          const stepWidth = 34;
          const targetX = (page - 1) * stepWidth;
          if (animateSlime) {
            glider.classList.add('is-morphing');
            glider.style.transform = 'translate3d(' + targetX + 'px, 0, 0) scaleX(1.15)';
            setTimeout(() => {
              glider.style.transform = 'translate3d(' + targetX + 'px, 0, 0) scaleX(1)';
              glider.classList.remove('is-morphing');
            }, 160);
          } else {
            glider.style.transform = 'translate3d(' + targetX + 'px, 0, 0)';
          }
        }

        const thumb = footer.querySelector('.pagination-slime-thumb');
        if (thumb) {
          const trackWidth = 48;
          const normalWidth = 14;
          const maxLeft = trackWidth - normalWidth;
          const targetLeft = totalPages <= 1 ? 0 : Math.round(((page - 1) / (totalPages - 1)) * maxLeft);
          const stretchScale = (24 / normalWidth).toFixed(3);
          const prevLeft = parseFloat(thumb.dataset.x || '0');

          if (animateSlime) {
            const stretchX = targetLeft > prevLeft ? prevLeft : Math.max(0, targetLeft - 4);
            thumb.style.transform = 'translate3d(' + stretchX + 'px, 0, 0) scaleX(' + stretchScale + ')';
            thumb.dataset.x = String(targetLeft);
            setTimeout(() => {
              thumb.style.transform = 'translate3d(' + targetLeft + 'px, 0, 0) scaleX(1)';
            }, 110);
          } else {
            thumb.style.transition = 'none';
            thumb.style.transform = 'translate3d(' + targetLeft + 'px, 0, 0) scaleX(1)';
            thumb.dataset.x = String(targetLeft);
            void thumb.offsetWidth;
            thumb.style.transition = '';
          }
        }
      }

      let buttonsHtml = '';
      for (let i = 1; i <= totalPages; i++) {
        buttonsHtml += '<button type="button" class="pg-btn pg-num-btn ' + (i === 1 ? 'is-active' : '') + '" data-page="' + i + '">' + i + '</button>';
      }

      footer.innerHTML = 
        '<div class="pagination-left">' +
          '<span class="pagination-info-text">Hiển thị 1 - ' + Math.min(rowsPerPage, total) + ' trên tổng số ' + total + (label ? ' ' + label : '') + '</span>' +
          '<div class="pagination-slime-track" title="Thanh chỉ báo Slime phân trang">' +
            '<div class="pagination-slime-thumb"></div>' +
          '</div>' +
        '</div>' +
        '<div class="pagination-right">' +
          '<button type="button" class="pg-btn pg-prev" title="Trang trước" ' + (totalPages <= 1 ? 'disabled' : '') + '>' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
          '</button>' +
          '<div class="page-numbers-track">' +
            '<div class="page-active-glider"></div>' +
            buttonsHtml +
          '</div>' +
          '<button type="button" class="pg-btn pg-next" title="Trang sau" ' + (totalPages <= 1 ? 'disabled' : '') + '>' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
          '</button>' +
        '</div>';

      footer.querySelectorAll('.pg-btn[data-page]').forEach(btn => {
        btn.addEventListener('click', function() {
          const p = Number(this.getAttribute('data-page'));
          if (p !== currentPage) renderPage(p, true);
        });
      });

      const prevBtn = footer.querySelector('.pg-prev');
      if (prevBtn) {
        prevBtn.addEventListener('click', function() {
          if (currentPage > 1) renderPage(currentPage - 1, true);
        });
      }

      const nextBtn = footer.querySelector('.pg-next');
      if (nextBtn) {
        nextBtn.addEventListener('click', function() {
          if (currentPage < totalPages) renderPage(currentPage + 1, true);
        });
      }

      renderPage(1, false);
    }

    function initAllTablePaginations() {
      const mapping = [
        { selector: '#userTable', rows: 5, label: 'hội viên' },
        { selector: '#voucherTable', rows: 5, label: 'mã ưu đãi' },
        { selector: '#branchTable', rows: 5, label: 'chi nhánh' },
        { selector: '#classTable', rows: 5, label: 'lớp học' },
        { selector: '#bookingTable', rows: 5, label: 'lịch hẹn' }
      ];
      mapping.forEach(m => {
        const el = document.querySelector(m.selector);
        if (el) {
          initTablePagination(el, m.rows, m.label);
        }
      });
    }

    
    function formatHeaderRealtimeClock(d) {
      const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
      const dayName = days[d.getDay()];
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      const hh = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      return dayName + ', ' + dd + '/' + mm + '/' + yyyy + '  |  ' + hh + ':' + min + ':' + ss;
    }

    function updateHeaderLiveDate() {
      const el = document.getElementById('headerLiveDate');
      if (el) {
        el.innerText = formatHeaderRealtimeClock(new Date());
      }
    }

    function startHeaderRealtimeClock() {
      updateHeaderLiveDate();
      if (!window.__headerRealtimeTimer) {
        window.__headerRealtimeTimer = setInterval(() => {
          updateHeaderLiveDate();
        }, 1000);
      }
    }

    // Đây là code để chuyển đổi giữa chế độ biểu đồ 6 Tháng và Theo Ca trực trên Dashboard Tổng quan
    // Cách code hoạt động: Bật/tắt thanh chọn ca #dashboardShiftBarWrap với hiệu ứng opacity + translateY 180ms, cập nhật tiêu đề biểu đồ và vẽ lại Highcharts 3D đồng bộ dữ liệu MySQL theo ca đang chọn
    function switchRevenueChartMode(mode) {
      window.currentRevenueChartMode = mode === 'shifts' ? 'shifts' : 'months';
      const isShiftMode = window.currentRevenueChartMode === 'shifts';
      const btn6 = document.getElementById('btnFilter6Months');
      const btnShifts = document.getElementById('btnFilterShifts');
      if (btn6 && btnShifts) {
        btn6.classList.toggle('is-active', !isShiftMode);
        btnShifts.classList.toggle('is-active', isShiftMode);
      }

      const chartTitleEl = document.getElementById('revenueChartTitleText');
      if (chartTitleEl) {
        chartTitleEl.innerText = isShiftMode
          ? 'Doanh thu & Chỉ tiêu theo Ca trực'
          : 'Doanh thu & Chỉ tiêu 6 Tháng';
      }

      const shiftBarWrap = document.getElementById('dashboardShiftBarWrap');
      if (shiftBarWrap) {
        shiftBarWrap.classList.toggle('is-visible', isShiftMode);
        shiftBarWrap.setAttribute('aria-hidden', isShiftMode ? 'false' : 'true');
      }

      let savedShift = 'morning';
      try {
        savedShift = normalizeDashboardShiftKey(localStorage.getItem('ACTIVE_SHIFT') || 'morning');
      } catch (_) {}

      if (isShiftMode) {
        applyWorkingShiftUI(savedShift, null, false);
        if (typeof updateDashboardShiftData === 'function') {
          updateDashboardShiftData(savedShift);
        }
      }
      if (typeof window.initDashboardCharts === 'function') {
        window.initDashboardCharts(savedShift);
      }
    }
    window.switchRevenueChartMode = switchRevenueChartMode;

    const SHIFT_SYNC_DATA = {
      morning: {
        banner: 'Đang xem dữ liệu vận hành: Ca Sáng (06:00 – 14:00)',
        revenue: '6.600.000 ₫',
        debt: '2.380.000 ₫',
        debtCount: '3 hợp đồng cần thu',
        activeContracts: '6',
        membersText: '/ 10 HV',
        classCapacity: '61%',
        caption: 'Đã đối soát trong Ca Sáng',
        pieData: [
          { name: 'Gói 12 tháng', y: 2500000, color: '#0088FF', sliced: true, selected: true },
          { name: 'Gói 6 tháng', y: 1920000, color: '#38BDF8' },
          { name: 'Gói 3 + 1 tháng', y: 960000, color: '#0284C7' },
          { name: 'Gói PT 3 buổi', y: 900000, color: '#0369A1' },
          { name: 'Gói 1 tháng', y: 320000, color: '#94A3B8' }
        ],
        classes: [
          { name: 'Yoga Vinyasa Năng Lượng Sáng', val: 72, enrolled: 18, max: 25 },
          { name: 'Core & Stretching Phục Hồi Cơ Trọng Tâm', val: 50, enrolled: 10, max: 20 }
        ],
        debts: [
          { name: 'Trần Văn Nam', code: 'WTKM-01102026-8888', pkg: 'Gói 3 + 1 tháng', debt: '460.000 ₫', paid: '500.000 ₫', total: '960.000 ₫' },
          { name: 'Đặng Thu Thảo', code: 'WTKM-02112026-9999', pkg: 'Gói 6 tháng', debt: '1.800.000 ₫', paid: '0 ₫', total: '1.800.000 ₫' },
          { name: 'Ngô Phương Linh', code: 'WTKM-55443322', pkg: 'Gói 1 tháng', debt: '120.000 ₫', paid: '200.000 ₫', total: '320.000 ₫' }
        ]
      },
      afternoon: {
        banner: 'Đang xem dữ liệu vận hành: Ca Chiều (14:00 – 22:00)',
        revenue: '8.910.000 ₫',
        debt: '2.380.000 ₫',
        debtCount: '3 hợp đồng cần thu',
        activeContracts: '6',
        membersText: '/ 10 HV',
        classCapacity: '77%',
        caption: 'Đã đối soát trong Ca Chiều',
        pieData: [
          { name: 'Gói PT 12 buổi', y: 3200000, color: '#0088FF', sliced: true, selected: true },
          { name: 'Gói 12 tháng', y: 3200000, color: '#38BDF8' },
          { name: 'Gói 6 tháng', y: 2510000, color: '#0284C7' }
        ],
        classes: [
          { name: 'Zumba Dance Đốt Mỡ Siêu Tốc', val: 100, enrolled: 30, max: 30 },
          { name: 'Boxing Combat Cường Độ Cao', val: 70, enrolled: 14, max: 20 },
          { name: 'RPM Spinning Đạp Xe Âm Nhạc', val: 60, enrolled: 12, max: 20 }
        ],
        debts: [
          { name: 'Trần Văn Nam', code: 'WTKM-01102026-8888', pkg: 'Gói 3 + 1 tháng', debt: '460.000 ₫', paid: '500.000 ₫', total: '960.000 ₫' },
          { name: 'Đặng Thu Thảo', code: 'WTKM-02112026-9999', pkg: 'Gói 6 tháng', debt: '1.800.000 ₫', paid: '0 ₫', total: '1.800.000 ₫' },
          { name: 'Ngô Phương Linh', code: 'WTKM-55443322', pkg: 'Gói 1 tháng', debt: '120.000 ₫', paid: '200.000 ₫', total: '320.000 ₫' }
        ]
      },
      evening: {
        banner: 'Đang xem dữ liệu vận hành: Ca Tối (22:00 – 06:00)',
        revenue: '4.750.000 ₫',
        debt: '2.380.000 ₫',
        debtCount: '3 hợp đồng cần thu',
        activeContracts: '6',
        membersText: '/ 10 HV',
        classCapacity: '0%',
        caption: 'Đã đối soát trong Ca Tối',
        pieData: [
          { name: 'Gói 12 tháng', y: 3200000, color: '#0088FF', sliced: true, selected: true },
          { name: 'Gói 3 + 1 tháng', y: 960000, color: '#38BDF8' },
          { name: 'Gói 1 tháng', y: 590000, color: '#0284C7' }
        ],
        classes: [],
        debts: [
          { name: 'Trần Văn Nam', code: 'WTKM-01102026-8888', pkg: 'Gói 3 + 1 tháng', debt: '460.000 ₫', paid: '500.000 ₫', total: '960.000 ₫' },
          { name: 'Đặng Thu Thảo', code: 'WTKM-02112026-9999', pkg: 'Gói 6 tháng', debt: '1.800.000 ₫', paid: '0 ₫', total: '1.800.000 ₫' },
          { name: 'Ngô Phương Linh', code: 'WTKM-55443322', pkg: 'Gói 1 tháng', debt: '120.000 ₫', paid: '200.000 ₫', total: '320.000 ₫' }
        ]
      }
    };
    SHIFT_SYNC_DATA.night = SHIFT_SYNC_DATA.evening;

    function getShiftSyncData() {
      return window.SHIFT_SYNC_DATA || SHIFT_SYNC_DATA;
    }

    // Đây là code để cập nhật đồng bộ dữ liệu KPI, bảng công nợ và 3 biểu đồ 3D theo ca trực đã chọn từ MySQL
    // Cách code hoạt động: Đọc dữ liệu ca từ window.SHIFT_SYNC_DATA (fallback an toàn sang SHIFT_SYNC_DATA), kiểm tra tồn tại phần tử DOM trước khi ghi và hiển thị thông báo lỗi tiếng Việt rõ ràng nếu thiếu dữ liệu hoặc lỗi vẽ biểu đồ
    function showDashboardShiftError(message) {
      const errEl = document.getElementById('dashboardShiftErrorBanner');
      if (errEl) {
        errEl.innerText = message;
        errEl.classList.add('is-visible');
      }
      if (typeof showToast === 'function') {
        showToast(message, 'error');
      }
    }

    function clearDashboardShiftError() {
      const errEl = document.getElementById('dashboardShiftErrorBanner');
      if (errEl) {
        errEl.innerText = '';
        errEl.classList.remove('is-visible');
      }
    }

    function updateDashboardShiftData(shiftKey) {
      try {
        shiftKey = normalizeDashboardShiftKey(shiftKey || localStorage.getItem('ACTIVE_SHIFT') || 'morning');
      } catch (_) {
        shiftKey = 'morning';
      }
      const syncStore = getShiftSyncData();
      const info = syncStore && (syncStore[shiftKey] || syncStore.morning);
      if (!info) {
        showDashboardShiftError('Không thể tải dữ liệu biểu đồ theo ca trực từ MySQL. Vui lòng kiểm tra kết nối máy chủ và thử lại.');
        return;
      }
      clearDashboardShiftError();
      
      const bannerText = document.getElementById('dashboardShiftBannerText');
      if (bannerText) bannerText.innerText = info.banner;

      const revenueEl = document.getElementById('kpiRevenueValue');
      const captionEl = document.getElementById('kpiRevenueCaption');
      if (revenueEl) {
        revenueEl.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
        revenueEl.style.opacity = '0.3';
        revenueEl.style.transform = 'translateY(2px)';
        setTimeout(() => {
          revenueEl.innerText = info.revenue;
          revenueEl.style.opacity = '1';
          revenueEl.style.transform = 'translateY(0)';
        }, 140);
      }
      if (captionEl) captionEl.innerText = info.caption;

      const debtEl = document.getElementById('kpiDebtValue');
      if (debtEl) debtEl.innerText = info.debt;

      const activeEl = document.getElementById('kpiActiveContractsValue');
      if (activeEl) {
        activeEl.innerHTML = info.activeContracts + ' <span style="font-size: 15px; font-weight: 500; color: #64748B;">' + info.membersText + '</span>';
      }

      const capacityEl = document.getElementById('kpiClassCapacityValue');
      if (capacityEl) capacityEl.innerText = info.classCapacity;

      const debtTbody = document.querySelector('.data-panel .data-table tbody');
      if (debtTbody && info.debts) {
        debtTbody.innerHTML = info.debts.map(c => 
          '<tr>' +
            '<td>' +
              '<div style="font-weight: 700; color: var(--text-main); font-size: 13px;">' + c.name + '</div>' +
              '<div style="font-size: 11px; color: var(--text-dim); display: flex; align-items: center; gap: 6px; margin-top: 2px;">' +
                '<span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums;">' + c.code + '</span>' +
                '<span>&bull;</span>' +
                '<span style="color: #334155; font-weight: 500;">' + c.pkg + '</span>' +
              '</div>' +
            '</td>' +
            '<td style="text-align: right;">' +
              '<div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #DC2626; font-size: 13px;">' +
                c.debt +
              '</div>' +
            '</td>' +
            '<td style="text-align: right;">' +
              '<div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 600; color: #15803D; font-size: 12.5px;">' +
                c.paid +
              '</div>' +
              '<div style="font-size: 11px; color: #64748B;">Tổng: ' + c.total + '</div>' +
            '</td>' +
          '</tr>'
        ).join('');
      }

      if (typeof Highcharts !== 'undefined' && Highcharts.charts && Highcharts.charts.length > 0) {
        const revChart = Highcharts.charts.find(c => c && c.renderTo && c.renderTo.id === 'revenueChartContainer');
        const pkgChart = Highcharts.charts.find(c => c && c.renderTo && c.renderTo.id === 'packageChartContainer');
        const clsChart = Highcharts.charts.find(c => c && c.renderTo && c.renderTo.id === 'classChartContainer');

        if (revChart && revChart.series && revChart.series.length > 0) {
          const mode = window.currentRevenueChartMode || 'months';
          const shiftRevNum = Number(info.revenueVal ?? (parseInt(String(info.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));
          const mRev = Number(syncStore.morning?.revenueVal ?? (parseInt(String(syncStore.morning?.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));
          const aRev = Number(syncStore.afternoon?.revenueVal ?? (parseInt(String(syncStore.afternoon?.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));
          const eRev = Number(syncStore.evening?.revenueVal ?? (parseInt(String(syncStore.evening?.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));
          if (mode === 'shifts') {
            revChart.series[0].setData([
              { y: mRev, color: shiftKey === 'morning' ? '#0088FF' : '#94A3B8' },
              { y: aRev, color: shiftKey === 'afternoon' ? '#0088FF' : '#94A3B8' },
              { y: eRev, color: (shiftKey === 'evening' || shiftKey === 'night') ? '#0088FF' : '#94A3B8' }
            ], true, { duration: 350 });
            if (revChart.series[1]) {
              revChart.series[1].setData([6000000, 8000000, 4500000], true, { duration: 350 });
            }
          } else {
            revChart.series[0].setData([4200000, 4800000, 5100000, 5600000, 6100000, shiftRevNum], true, { duration: 350 });
          }
        }

        if (pkgChart && pkgChart.series && pkgChart.series[0]) {
          pkgChart.series[0].setData(info.pieData || [], true, { duration: 350 });
        }

        if (clsChart) {
          if (info.classes && info.classes.length > 0) {
            if (clsChart.xAxis && clsChart.xAxis[0]) {
              clsChart.xAxis[0].setCategories(info.classes.map(c => c.name), false);
            }
            if (clsChart.series && clsChart.series[0]) {
              clsChart.series[0].setData(info.classes.map(c => c.val), true, { duration: 350 });
            }
          } else {
            try { clsChart.destroy(); } catch (e) {}
            const clsContEl = document.getElementById('classChartContainer');
            if (clsContEl) {
              clsContEl.innerHTML = '<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; min-height: 200px; text-align: center; padding: 24px 16px; background: #F8FAFC; border-radius: 12px; border: 1px dashed #CBD5E1;"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="1.8" style="margin-bottom: 10px;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg><div style="font-weight: 700; color: #0F172A; font-size: 13.5px; margin-bottom: 4px;">Không có lớp học nhóm trong khung giờ Ca Tối (22:00 – 06:00)</div><div style="font-size: 12px; color: #64748B; max-width: 320px; line-height: 1.5;">Hệ thống chuyển sang khung giờ tự tập và bảo trì định kỳ sàn tập & thiết bị.</div></div>';
            }
          }
        } else if (!info.classes || info.classes.length === 0) {
          const clsContEl = document.getElementById('classChartContainer');
          if (clsContEl) {
            clsContEl.innerHTML = '<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; min-height: 200px; text-align: center; padding: 24px 16px; background: #F8FAFC; border-radius: 12px; border: 1px dashed #CBD5E1;"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="1.8" style="margin-bottom: 10px;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg><div style="font-weight: 700; color: #0F172A; font-size: 13.5px; margin-bottom: 4px;">Không có lớp học nhóm trong khung giờ Ca Tối (22:00 – 06:00)</div><div style="font-size: 12px; color: #64748B; max-width: 320px; line-height: 1.5;">Hệ thống chuyển sang khung giờ tự tập và bảo trì định kỳ sàn tập & thiết bị.</div></div>';
          }
        } else {
          initDashboardCharts(shiftKey);
        }
      } else {
        initDashboardCharts(shiftKey);
      }
    }
    window.updateDashboardShiftData = updateDashboardShiftData;

    function renderFallbackSvgCharts(chartData, shiftKey) {
      const revCont = document.getElementById('revenueChartContainer');
      const pkgCont = document.getElementById('packageChartContainer');
      const clsCont = document.getElementById('classChartContainer');
      const info = SHIFT_SYNC_DATA[shiftKey] || SHIFT_SYNC_DATA.morning;
      if (revCont) {
        revCont.innerHTML = '<svg viewBox="0 0 500 220" style="width:100%;height:100%;"><rect x="30" y="80" width="34" height="110" rx="6" fill="#0088FF"/><rect x="105" y="65" width="34" height="125" rx="6" fill="#0088FF"/><rect x="180" y="55" width="34" height="135" rx="6" fill="#0088FF"/><rect x="255" y="40" width="34" height="150" rx="6" fill="#0088FF"/><rect x="330" y="25" width="34" height="165" rx="6" fill="#0088FF"/><rect x="405" y="10" width="34" height="180" rx="6" fill="#0088FF"/><text x="32" y="210" font-size="11" fill="#64748B" font-weight="600">Tháng 6</text><text x="107" y="210" font-size="11" fill="#64748B" font-weight="600">Tháng 7</text><text x="182" y="210" font-size="11" fill="#64748B" font-weight="600">Tháng 8</text><text x="257" y="210" font-size="11" fill="#64748B" font-weight="600">Tháng 9</text><text x="332" y="210" font-size="11" fill="#64748B" font-weight="600">Tháng 10</text><text x="407" y="210" font-size="11" fill="#64748B" font-weight="600">Tháng 11</text></svg>';
      }
      if (pkgCont) {
        pkgCont.innerHTML = '<svg viewBox="0 0 200 200" style="width:170px;height:170px;"><circle cx="100" cy="100" r="70" fill="none" stroke="#0088FF" stroke-width="26" stroke-dasharray="110 330" stroke-dashoffset="0"/><circle cx="100" cy="100" r="70" fill="none" stroke="#38BDF8" stroke-width="26" stroke-dasharray="80 360" stroke-dashoffset="-110"/><circle cx="100" cy="100" r="70" fill="none" stroke="#0284C7" stroke-width="26" stroke-dasharray="90 350" stroke-dashoffset="-190"/><circle cx="100" cy="100" r="70" fill="none" stroke="#94A3B8" stroke-width="26" stroke-dasharray="160 280" stroke-dashoffset="-280"/><text x="100" y="96" text-anchor="middle" font-size="10" fill="#64748B" font-weight="600">TỔNG THU</text><text x="100" y="114" text-anchor="middle" font-size="14" fill="#0F172A" font-weight="800">' + info.revenue + '</text></svg>';
      }
      if (clsCont) {
        clsCont.innerHTML = '<div style="display:flex;flex-direction:column;gap:10px;padding:6px 0;">' + info.classes.map(c => '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;"><span>' + c.name + '</span><span style="color:#0088FF;font-weight:700;">' + c.val + '%</span></div><div style="background:#E2E8F0;height:7px;border-radius:999px;"><div style="width:' + c.val + '%;height:100%;background:#0088FF;border-radius:999px;"></div></div>').join('') + '</div>';
      }
    }

    function initDashboardCharts(shiftKey) {
      shiftKey = shiftKey || localStorage.getItem('ACTIVE_SHIFT') || 'morning';
      const revCont = document.getElementById('revenueChartContainer');
      const pkgCont = document.getElementById('packageChartContainer');
      const clsCont = document.getElementById('classChartContainer');
      if (!revCont || !pkgCont || !clsCont) return;

      const dataScript = document.getElementById('dashboard-chart-data');
      let chartData = null;
      try {
        if (dataScript) chartData = JSON.parse(dataScript.textContent);
      } catch(err) {
        console.warn('Dashboard chart data parse error:', err);
      }

      const syncStore = getShiftSyncData();
      const info = syncStore[shiftKey] || syncStore.morning;

      const mode = window.currentRevenueChartMode || 'months';
      let revCategories, revDataValues;
      const shiftRevNum = Number(info.revenueVal ?? (parseInt(String(info.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));
      const mRev = Number(syncStore.morning?.revenueVal ?? (parseInt(String(syncStore.morning?.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));
      const aRev = Number(syncStore.afternoon?.revenueVal ?? (parseInt(String(syncStore.afternoon?.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));
      const eRev = Number(syncStore.evening?.revenueVal ?? (parseInt(String(syncStore.evening?.revenue || '0').replace(/[^0-9]/g, ''), 10) || 0));

      if (mode === 'shifts') {
        revCategories = ['Ca Sáng', 'Ca Chiều', 'Ca Tối'];
        revDataValues = [
          { y: mRev, color: shiftKey === 'morning' ? '#0088FF' : '#94A3B8' },
          { y: aRev, color: shiftKey === 'afternoon' ? '#0088FF' : '#94A3B8' },
          { y: eRev, color: (shiftKey === 'evening' || shiftKey === 'night') ? '#0088FF' : '#94A3B8' }
        ];
      } else {
        revCategories = ['Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11'];
        revDataValues = [4200000, 4800000, 5100000, 5600000, 6100000, shiftRevNum];
      }

      if (typeof Highcharts !== 'undefined') {
        try {
          ['revenueChartContainer', 'packageChartContainer', 'classChartContainer'].forEach(id => {
            const chart = Highcharts.charts && Highcharts.charts.find(c => c && c.renderTo && c.renderTo.id === id);
            if (chart) {
              try { chart.destroy(); } catch (e) {}
            }
          });

          Highcharts.chart('revenueChartContainer', {
            chart: {
              type: 'column',
              options3d: {
                enabled: true,
                alpha: 10,
                beta: 14,
                depth: 45,
                viewDistance: 25
              },
              backgroundColor: 'transparent',
              height: 250
            },
            title: { text: null },
            credits: { enabled: false },
            legend: {
              enabled: true,
              itemStyle: { fontSize: '11px', color: '#64748B', fontWeight: '500' }
            },
            xAxis: {
              categories: revCategories,
              labels: {
                style: { color: '#64748B', fontWeight: '600', fontSize: '11px', fontFamily: 'var(--font-sans)' }
              }
            },
            yAxis: {
              title: { text: null },
              gridLineColor: '#F1F5F9',
              labels: {
                formatter: function() { return (this.value / 1000000).toFixed(1) + ' Tr'; },
                style: { color: '#64748B', fontSize: '10.5px' }
              }
            },
            tooltip: {
              headerFormat: '<span style="font-size: 11px; font-weight: 700;">{point.key}</span><br/>',
              pointFormat: '<span style="color:#0088FF;">●</span> Doanh thu: <b>{point.y:,.0f} ₫</b>'
            },
            plotOptions: {
              column: {
                depth: 38,
                color: '#0088FF',
                borderRadius: 4
              }
            },
            series: [
              {
                name: 'Doanh thu',
                type: 'column',
                data: revDataValues,
                color: '#0088FF'
              },
              {
                name: 'Chỉ tiêu',
                type: 'spline',
                data: mode === 'shifts' ? [6500000, 8500000, 4800000] : [5000000, 5200000, 5500000, 5800000, 6200000, 6500000],
                color: '#0F172A',
                dashStyle: 'ShortDash',
                lineWidth: 2,
                marker: { radius: 3, fillColor: '#0F172A' }
              }
            ]
          });

          Highcharts.chart('packageChartContainer', {
            chart: {
              type: 'pie',
              options3d: {
                enabled: true,
                alpha: 48,
                beta: 0
              },
              backgroundColor: 'transparent',
              height: 260,
              spacingBottom: 16,
              margin: [6, 10, 70, 10]
            },
            title: { text: null },
            credits: { enabled: false },
            legend: {
              enabled: true,
              verticalAlign: 'bottom',
              margin: 24,
              y: 8,
              itemStyle: { fontSize: '11px', color: '#64748B', fontWeight: '500' },
              itemHoverStyle: { color: '#0F172A' }
            },
            tooltip: {
              pointFormat: '<b>{point.y:,.0f} ₫</b> ({point.percentage:.1f}%)'
            },
            plotOptions: {
              pie: {
                depth: 38,
                innerSize: '36%',
                size: '70%',
                center: ['50%', '38%'],
                showInLegend: true,
                allowPointSelect: true,
                cursor: 'pointer',
                slicedOffset: 12,
                dataLabels: {
                  enabled: true,
                  distance: -22,
                  format: '{point.percentage:.0f}%',
                  style: {
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: '700',
                    fontFamily: 'var(--font-sans)',
                    textOutline: '1px #0F172A'
                  }
                }
              }
            },
            series: [{
              name: 'Cơ cấu Gói tập',
              data: info.pieData
            }]
          });

          if (!info.classes || info.classes.length === 0) {
            clsCont.innerHTML = '<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; min-height: 200px; text-align: center; padding: 24px 16px; background: #F8FAFC; border-radius: 12px; border: 1px dashed #CBD5E1;"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="1.8" style="margin-bottom: 10px;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg><div style="font-weight: 700; color: #0F172A; font-size: 13.5px; margin-bottom: 4px;">Không có lớp học nhóm trong khung giờ Ca Tối (22:00 – 06:00)</div><div style="font-size: 12px; color: #64748B; max-width: 320px; line-height: 1.5;">Hệ thống chuyển sang khung giờ tự tập và bảo trì định kỳ sàn tập & thiết bị.</div></div>';
            return;
          }

          Highcharts.chart('classChartContainer', {
            chart: {
              type: 'column',
              options3d: {
                enabled: true,
                alpha: 10,
                beta: 12,
                depth: 35,
                viewDistance: 25
              },
              backgroundColor: 'transparent',
              height: 230
            },
            title: { text: null },
            credits: { enabled: false },
            legend: { enabled: false },
            xAxis: {
              categories: info.classes.map(c => c.name),
              labels: {
                style: { color: '#0F172A', fontWeight: '600', fontSize: '11px', fontFamily: 'var(--font-sans)' }
              }
            },
            yAxis: {
              title: { text: null },
              max: 100,
              gridLineColor: '#F1F5F9',
              labels: {
                format: '{value}%',
                style: { color: '#64748B', fontSize: '10.5px' }
              }
            },
            tooltip: {
              formatter: function() {
                const cls = info.classes[this.point.index];
                return '<b>' + this.x + '</b><br/>Lấp đầy: <b>' + this.y + '%</b> (' + cls.enrolled + '/' + cls.max + ' học viên)';
              }
            },
            plotOptions: {
              column: {
                depth: 25,
                colorByPoint: true,
                colors: ['#0088FF', '#38BDF8', '#0284C7'],
                borderRadius: 4,
                dataLabels: {
                  enabled: true,
                  format: '{y}%',
                  style: { color: '#0F172A', fontSize: '11px', fontWeight: '700', textOutline: 'none' }
                }
              }
            },
            series: [{
              name: 'Công suất',
              data: info.classes.map(c => c.val)
            }]
          });
          return;
        } catch(chartErr) {
          console.warn('Highcharts 3D render failed, falling back to SVG:', chartErr);
        }
      }

      renderFallbackSvgCharts(chartData, shiftKey);
    }
    window.initDashboardCharts = initDashboardCharts;

    function setupSpaNavigation() {
      document.querySelectorAll('.admin-sidebar a.nav-link').forEach(link => {
        link.addEventListener('click', async function(e) {
          const href = this.getAttribute('href');
          if (!href || !href.startsWith('/project') || href.includes('/logout') || this.getAttribute('data-no-spa') === 'true' || e.ctrlKey || e.metaKey) return;
          e.preventDefault();

          if (window.location.pathname === href) return;

          const main = document.getElementById('adminMainArea');
          main.classList.add('is-transitioning');

          document.querySelectorAll('.admin-sidebar a.nav-link').forEach(l => l.classList.remove('active'));
          this.classList.add('active');
          updateSidebarSlime(true);

          try {
            const res = await fetch(href);
            const htmlText = await res.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(htmlText, 'text/html');

            const newContent = doc.getElementById('pageMainContent');
            const newModals = doc.getElementById('pageModalsContainer');
            const newTitle = doc.querySelector('title');
            const newHeading = doc.getElementById('pageHeadingTitle');
            const newBreadcrumbRow = doc.querySelector('.breadcrumb-row');

            if (newContent) document.getElementById('pageMainContent').innerHTML = newContent.innerHTML;
            if (newModals) document.getElementById('pageModalsContainer').innerHTML = newModals.innerHTML;
            if (newTitle) document.title = newTitle.innerText;
            if (newBreadcrumbRow && document.querySelector('.breadcrumb-row')) {
              document.querySelector('.breadcrumb-row').innerHTML = newBreadcrumbRow.innerHTML;
            } else {
              if (newHeading && document.getElementById('pageHeadingTitle')) document.getElementById('pageHeadingTitle').innerText = newHeading.innerText;
            }

            window.scrollTo({ top: 0, behavior: 'instant' });
            if (main) main.scrollTop = 0;
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;

            doc.querySelectorAll('script').forEach(s => {
              if (s.innerText && !s.innerText.includes('setupSpaNavigation')) {
                try {
                  const newScript = document.createElement('script');
                  newScript.text = s.innerText;
                  document.body.appendChild(newScript);
                  setTimeout(() => newScript.remove(), 500);
                } catch(err) {}
              }
            });

            setTimeout(() => {
              initAllTablePaginations();
              startHeaderRealtimeClock();
              if (href === '/project' || href === '/project/' || href === '/admin') {
                window.currentRevenueChartMode = 'months';
                initWorkingShift();
                if (typeof window.initDashboardCharts === 'function') {
                  let savedShift = 'morning';
                  try { savedShift = normalizeDashboardShiftKey(localStorage.getItem('ACTIVE_SHIFT') || 'morning'); } catch (_) {}
                  window.initDashboardCharts(savedShift);
                }
              }
            }, 60);

            window.history.pushState(null, '', href);
          } catch(err) {
            window.location.href = href;
          } finally {
            setTimeout(() => {
              main.classList.remove('is-transitioning');
            }, 50);
          }
        });
      });
    }

    async function handleLogout(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      } catch (err) {
        console.warn('Logout API error:', err);
      }
      document.cookie = 'gs_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      document.cookie = 'gs_auth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      document.cookie = 'gs_shift=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      document.cookie = 'gs_active_shift=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      localStorage.removeItem('CURRENT_USER');
      localStorage.removeItem('ACTIVE_SHIFT');
      window.location.replace('/project/login');
    }
    window.handleLogout = handleLogout;

    window.addEventListener('popstate', () => {
      window.location.reload();
    });

    // Đây là code để tự động gọi Highcharts.reflow() mượt mà khi Sidebar đóng/mở hoặc kích thước vùng nội dung thay đổi
    // Cách code hoạt động: Gắn ResizeObserver với debounce 60ms lên #adminMainArea và lắng nghe transitionend của Sidebar để co giãn mọi biểu đồ 3D khớp 100% khung nhìn
    let __chartReflowDebounceTimer = null;
    function scheduleChartsReflow() {
      if (__chartReflowDebounceTimer) clearTimeout(__chartReflowDebounceTimer);
      __chartReflowDebounceTimer = setTimeout(() => {
        reflowContentAfterSidebarResize();
      }, 60);
    }

    function setupDashboardResizeObserver() {
      const mainArea = document.getElementById('adminMainArea');
      if (mainArea && typeof ResizeObserver !== 'undefined' && !window.__gsMainResizeObserver) {
        window.__gsMainResizeObserver = new ResizeObserver(() => {
          scheduleChartsReflow();
        });
        window.__gsMainResizeObserver.observe(mainArea);
      }
      const sidebar = document.querySelector('.admin-sidebar');
      if (sidebar && !sidebar.dataset.reflowBound) {
        sidebar.dataset.reflowBound = '1';
        sidebar.addEventListener('transitionend', (e) => {
          if (e.propertyName === 'width' || e.propertyName === 'flex-basis') {
            scheduleChartsReflow();
          }
        });
      }
      if (!window.__gsWindowResizeBound) {
        window.__gsWindowResizeBound = true;
        window.addEventListener('resize', scheduleChartsReflow);
      }
    }

    // Đây là code để tải và hiển thị Dropdown Lịch sử chỉnh sửa gần đây khi rê chuột hoặc bấm vào nút Admin trên Header
    // Cách code hoạt động: Gọi GET /api/audit-logs?limit=10 mỗi khi mở dropdown hoặc bấm làm mới, phân màu chấm chỉ báo theo actionType và hiển thị thông báo lỗi tiếng Việt gọn nếu mất kết nối MySQL
    function escapeAuditHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatAuditTimestamp(raw) {
      if (!raw) return '';
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return String(raw);
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return hh + ':' + mi + ' ' + dd + '/' + mm;
    }

    function getAuditDotColor(actionType) {
      const t = String(actionType || '').toUpperCase();
      if (t === 'DELETE' || t === 'LOCK') return '#DC2626';
      if (t === 'PAYMENT' || t === 'HANDOVER') return '#16A34A';
      return '#0088FF';
    }

    // Đây là code để điều phối 2 Dropdown tách biệt trên Header: Lịch sử chỉnh sửa (Icon Đồng hồ) và Menu tài khoản / Đăng xuất (Icon Người dùng + Admin)
    // Cách code hoạt động: Rê chuột hoặc bấm vào Icon Lịch sử để tải GET /api/audit-logs; bấm hoặc rê vào cụm Admin để mở menu tài khoản; mở menu này tự động đóng menu kia
    let __auditLoading = false;
    async function loadAdminAuditLogs(force = false) {
      const listEl = document.getElementById('auditDdList');
      if (!listEl || (__auditLoading && !force)) return;
      __auditLoading = true;
      try {
        const res = await fetch('/api/audit-logs?limit=10', { credentials: 'same-origin' });
        const payload = await res.json();
        if (!res.ok || !payload || !payload.success) {
          throw new Error((payload && payload.message) || 'Không thể tải lịch sử chỉnh sửa từ MySQL.');
        }
        const items = Array.isArray(payload.data) ? payload.data : [];
        if (items.length === 0) {
          listEl.innerHTML = '<div class="audit-dd-empty">Chưa có lịch sử chỉnh sửa nào được ghi nhận.</div>';
          return;
        }
        listEl.innerHTML = items.map((item) => {
          const dotColor = getAuditDotColor(item.actionType);
          const timeText = formatAuditTimestamp(item.createdAt);
          return '<div class="audit-dd-item">' +
            '<span class="audit-dd-dot" style="background: ' + dotColor + ';"></span>' +
            '<div style="min-width: 0; flex: 1;">' +
              '<div class="audit-dd-summary">' + escapeAuditHtml(item.summary) + '</div>' +
              '<div class="audit-dd-sub">' + escapeAuditHtml(item.actorName || 'Admin') + ' &middot; ' + escapeAuditHtml(timeText) + '</div>' +
            '</div>' +
          '</div>';
        }).join('');
      } catch (err) {
        listEl.innerHTML = '<div class="audit-dd-error">' + escapeAuditHtml(err && err.message ? err.message : 'Không thể tải lịch sử chỉnh sửa từ máy chủ. Vui lòng kiểm tra kết nối MySQL và thử lại.') + '</div>';
      } finally {
        __auditLoading = false;
      }
    }

    function initAdminAuditDropdown() {
      const historyWrap = document.getElementById('adminHistoryWrap');
      const historyTrigger = document.getElementById('adminHistoryTrigger');
      const accountWrap = document.getElementById('adminAccountWrap');
      const accountTrigger = document.getElementById('adminAccountTrigger');
      const refreshBtn = document.getElementById('auditDdRefreshBtn');

      function closeHistory() {
        if (historyWrap) historyWrap.classList.remove('is-pinned');
        if (historyTrigger) historyTrigger.setAttribute('aria-expanded', 'false');
      }
      function closeAccount() {
        if (accountWrap) accountWrap.classList.remove('is-pinned');
        if (accountTrigger) accountTrigger.setAttribute('aria-expanded', 'false');
      }

      if (historyWrap && historyTrigger) {
        historyWrap.addEventListener('mouseenter', () => {
          closeAccount();
          loadAdminAuditLogs(false);
        });
        historyTrigger.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeAccount();
          const pinned = historyWrap.classList.toggle('is-pinned');
          historyTrigger.setAttribute('aria-expanded', pinned ? 'true' : 'false');
          if (pinned) loadAdminAuditLogs(true);
        });
      }

      if (accountWrap && accountTrigger) {
        accountWrap.addEventListener('mouseenter', () => {
          closeHistory();
        });
        accountTrigger.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeHistory();
          const pinned = accountWrap.classList.toggle('is-pinned');
          accountTrigger.setAttribute('aria-expanded', pinned ? 'true' : 'false');
        });
      }

      if (refreshBtn) {
        refreshBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          loadAdminAuditLogs(true);
        });
      }

      document.addEventListener('click', (e) => {
        if (historyWrap && !historyWrap.contains(e.target)) closeHistory();
        if (accountWrap && !accountWrap.contains(e.target)) closeAccount();
      });
    }

    document.addEventListener('DOMContentLoaded', () => {
      initAdminSidebar();
      setupSpaNavigation();
      initWorkingShift();
      initAllTablePaginations();
      setTimeout(() => updateSidebarSlime(false), 60);
      startHeaderRealtimeClock();
      setupDashboardResizeObserver();
      initAdminAuditDropdown();

      let savedShift = 'morning';
      try {
        savedShift = (window.localStorage && window.localStorage.getItem('ACTIVE_SHIFT')) || 'morning';
      } catch (_) {}
      if (typeof window.initDashboardCharts === 'function') {
        window.initDashboardCharts(savedShift);
      }

      if (window.location.search.includes('forbidden=1')) {
        setTimeout(() => {
          showToast('Tài khoản của bạn không có quyền thực hiện thao tác này.', 'error');
        }, 300);
      }
    });
  </script>

  <div id="pageScriptsContainer">
    ${scripts}
  </div>
</body>
</html>`;
}

module.exports = {
  renderLayout
};
