// Đây là code để hiển thị và điều phối màn hình Quản lý Lớp học & Đặt lịch (GET /project/classes) dạng Bảng lưới Lịch tuần Kéo thả trực quan
// Cách code hoạt động: Kết xuất lưới lịch tuần Clean Light Mode không thanh cuộn lồng nhau (nấc 28px kèm gộp khung giờ thấp điểm 10:00 - 16:30), đồng bộ 100% số buổi/chi nhánh giữa Header, KPI, Bộ lọc, Lưới lịch và Modal chi tiết trực tiếp từ MySQL, hỗ trợ xóa từng buổi cụ thể / xóa cả lớp, tách phân trang bảng dưới và phân quyền RBAC

const { renderLayout } = require('./layout');

// Đây là code để chuyển đổi dữ liệu JSON nhúng vào HTML an toàn, tránh lỗi ký tự đặc biệt XSS hoặc phá vỡ chuỗi script
// Cách code hoạt động: Mã hóa các ký tự <, >, &, ' sang dạng unicode escape trước khi ghi vào thẻ script
function safeSerializeForScript(data) {
  return JSON.stringify(data || [])
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/'/g, '\\u0027');
}

// Đây là code để chuẩn hóa danh sách lớp học phục vụ render SSR ban đầu cho chế độ Danh sách và dữ liệu gốc cho Bảng lưới lịch tuần
// Cách code hoạt động: Đảm bảo tên lớp cls-5 chuẩn hóa, gán tỷ lệ lấp đầy và danh sách buổi học schedules thực tế lấy từ MySQL
function normalizeClassesForView(classes = []) {
  return (classes || []).map((c) => ({
    ...c,
    name: c.id === 'cls-5' && !c.name ? 'Core & Stretching Phục Hồi Cơ Trọng Tâm' : c.name,
    currentSlots: Number(c.currentSlots || 0),
    maxSlots: Number(c.maxSlots || 25),
    schedules: Array.isArray(c.schedules) ? c.schedules : [],
    isActive: c.isActive !== false
  }));
}

// Đây là code để render trang Quản lý Lớp học & Đặt lịch (/project/classes) với thanh công cụ 1 hàng cố định không giật bố cục và hiệu ứng chuyển động 60fps
// Cách code hoạt động: Tách nút Mở rộng/Thu gọn 10:00 - 16:30 vào thanh tiêu đề phụ .tt-week-subheader của riêng Lịch tuần, giữ thanh công cụ chính cố định 5 thành phần trên 1 hàng, thêm sliding pill translateX 220ms cho cụm Lịch tuần | Danh sách và hiệu ứng opacity/translateY 200ms khi chuyển tab hoặc lọc dữ liệu
function renderClassPage(classes = [], bookings = [], branches = [], currentUser = null) {
  const isStaff = Boolean(currentUser && currentUser.role && currentUser.role.startsWith('STAFF_'));
  const normalizedClasses = normalizeClassesForView(classes);
  const safeClassesJson = safeSerializeForScript(normalizedClasses);
  const safeBranchesJson = safeSerializeForScript(branches);

  const uniqueInstructors = Array.from(
    new Set(normalizedClasses.map((c) => String(c.instructor || '').trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'vi'));

  const uniqueRooms = Array.from(
    new Set(
      ['Studio Yoga 01', 'Studio Dance', 'Võ đài Boxing', 'Phòng Xe Đạp RPM', 'Khu Functional']
        .concat(normalizedClasses.map((c) => String(c.room || '').trim()).filter(Boolean))
    )
  ).sort((a, b) => a.localeCompare(b, 'vi'));

  const totalSessionsInit = normalizedClasses.reduce(
    (sum, c) => sum + (Array.isArray(c.schedules) ? c.schedules.length : 0),
    0
  );
  const highLoadInit = normalizedClasses.filter((c) => {
    const pct = c.maxSlots > 0 ? (c.currentSlots / c.maxSlots) * 100 : 0;
    return c.isActive && pct >= 80;
  }).length;
  const totalCurInit = normalizedClasses.reduce((s, c) => s + c.currentSlots, 0);
  const totalMaxInit = normalizedClasses.reduce((s, c) => s + c.maxSlots, 0);
  const avgPctInit = totalMaxInit > 0 ? Math.round((totalCurInit / totalMaxInit) * 100) : 0;

  const nowInit = new Date();
  const dayIdxInit = nowInit.getDay() === 0 ? 6 : nowInit.getDay() - 1;
  const monInit = new Date(nowInit.getFullYear(), nowInit.getMonth(), nowInit.getDate() - dayIdxInit);
  const sunInit = new Date(monInit.getFullYear(), monInit.getMonth(), monInit.getDate() + 6);
  const fmtFullDateInit = (dObj) => String(dObj.getDate()).padStart(2, '0') + '/' + String(dObj.getMonth() + 1).padStart(2, '0') + '/' + dObj.getFullYear();
  const initWeekRangeText = 'Tuần từ ' + fmtFullDateInit(monInit) + ' đến ' + fmtFullDateInit(sunInit);

  // Đây là code để định nghĩa giao diện CSS Clean Light Mode và cấu trúc HTML cho thanh công cụ cố định 1 hàng, thanh tiêu đề phụ Lịch tuần và hiệu ứng chuyển động 60fps
  // Cách code hoạt động: Sử dụng transform và opacity chuẩn 60fps cho sliding pill (.tt-seg-pill), chuyển cảnh .tt-view-panel / .tt-content-refreshing, hiệu ứng hover #F5FAFF kèm vạch nhấn #0088FF cho bảng Danh sách và hỗ trợ @media (prefers-reduced-motion: reduce)
  const content = `
    <style>
      .admin-main,
      #classListSection,
      #classListSection .table-container {
        scroll-behavior: smooth;
      }

      .admin-main {
        background-color: #F5F6F8;
      }

      .tt-summary-strip {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 14px;
      }

      .tt-metric-item {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 10px;
        padding: 12px 16px;
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
      }

      .tt-metric-label {
        font-size: 12px;
        font-weight: 600;
        color: #64748B;
      }

      .tt-metric-right {
        display: flex;
        align-items: baseline;
        gap: 5px;
        font-variant-numeric: tabular-nums;
      }

      .tt-metric-value {
        font-size: 20px;
        font-weight: 800;
        color: #0F172A;
        letter-spacing: -0.02em;
      }

      .tt-metric-sub {
        font-size: 12px;
        font-weight: 500;
        color: #64748B;
      }

      .tt-toolbar {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 52px;
        padding: 8px 14px;
        border-bottom: 1px solid #E2E8F0;
        background: #FFFFFF;
        box-sizing: border-box;
      }

      .tt-filters-row {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        gap: 8px;
        flex: 0 1 auto;
        min-width: 0;
      }

      .tt-filter-group {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: #F5F6F8;
        border: 1px solid #E2E8F0;
        border-radius: 8px;
        padding: 0 8px;
        height: 34px;
        flex-shrink: 0;
        box-sizing: border-box;
        transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
      }

      .tt-filter-group:hover {
        background: #EEF2F6;
        border-color: #CBD5E1;
      }

      .tt-filter-group:focus-within {
        background: #FFFFFF;
        border-color: #0088FF;
        box-shadow: 0 0 0 3px rgba(0, 136, 255, 0.12);
      }

      .tt-filter-group--time {
        flex-shrink: 0;
        white-space: nowrap;
        width: auto;
      }

      .tt-filter-icon {
        color: #64748B;
        flex-shrink: 0;
      }

      .tt-filter-select {
        border: none;
        background: transparent;
        font-size: 12px;
        font-weight: 600;
        color: #0F172A;
        font-family: inherit;
        outline: none;
        cursor: pointer;
        max-width: 175px;
        text-overflow: ellipsis;
      }

      #ttFilterTimeRange {
        flex-shrink: 0;
        white-space: nowrap;
        width: auto;
        max-width: none;
      }

      .tt-actions-row {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      .tt-actions-row .btn-primary {
        height: 34px;
        padding: 0 12px;
        font-size: 12.5px;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
      }

      .tt-actions-row .btn-primary:active {
        transform: scale(0.985);
      }

      .tt-week-subheader {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 40px;
        padding: 6px 14px;
        background: #FAFBFD;
        border-bottom: 1px solid #E2E8F0;
        box-sizing: border-box;
      }

      .tt-week-subheader-left {
        display: flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        flex-wrap: wrap;
      }

      .tt-week-range-title {
        font-size: 12.5px;
        font-weight: 700;
        color: #0F172A;
        font-variant-numeric: tabular-nums;
      }

      .tt-week-range-sep {
        color: #CBD5E1;
        font-size: 12px;
      }

      .tt-week-range-shift {
        font-size: 12px;
        font-weight: 600;
        color: #0088FF;
        font-variant-numeric: tabular-nums;
      }

      .tt-week-subheader-right {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        min-height: 28px;
        flex-shrink: 0;
      }

      .tt-offpeak-collapse-btn {
        height: 28px;
        padding: 0 10px;
        border-radius: 7px;
        border: 1px solid #E2E8F0;
        background: #FFFFFF;
        color: #475569;
        font-size: 11.5px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        display: none;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
        white-space: nowrap;
        width: auto;
        box-sizing: border-box;
        transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
      }

      .tt-offpeak-collapse-btn:hover {
        background: #EBF5FF;
        border-color: #BAE6FD;
        color: #0088FF;
      }

      .tt-offpeak-collapse-btn:active {
        transform: scale(0.985);
      }

      .tt-segmented {
        position: relative;
        display: inline-grid;
        grid-template-columns: 1fr 1fr;
        align-items: center;
        background: #F5F6F8;
        border: 1px solid #E2E8F0;
        border-radius: 9px;
        padding: 3px;
        height: 34px;
        box-sizing: border-box;
        flex-shrink: 0;
      }

      .tt-seg-pill {
        position: absolute;
        top: 3px;
        bottom: 3px;
        left: 3px;
        width: calc(50% - 3px);
        background: #FFFFFF;
        border-radius: 7px;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
        pointer-events: none;
        z-index: 0;
        transform: translateX(0%);
        transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
        will-change: transform;
      }

      .tt-segmented.is-list-mode .tt-seg-pill {
        transform: translateX(100%);
      }

      .tt-seg-btn {
        position: relative;
        z-index: 1;
        border: none;
        background: transparent;
        color: #64748B;
        font-size: 12px;
        font-weight: 600;
        font-family: inherit;
        padding: 0 11px;
        height: 26px;
        border-radius: 7px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        white-space: nowrap;
        transition: color 160ms ease;
      }

      .tt-seg-btn:hover {
        color: #0F172A;
      }

      .tt-seg-btn.is-active {
        color: #0088FF;
      }

      @keyframes ttViewSmoothIn {
        from {
          opacity: 0;
          transform: translateY(6px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }

      @keyframes ttListRowFadeIn {
        from {
          opacity: 0;
          transform: translateY(4px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }

      .tt-view-panel.is-hidden {
        display: none;
      }

      .tt-view-panel.is-entering,
      .tt-content-refreshing {
        animation: ttViewSmoothIn 200ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      #classTable tbody tr.tt-list-row-enter {
        animation: ttListRowFadeIn 190ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      #classListSection .data-table tbody tr:not(.empty-spacer-row),
      #classListSection .data-table tbody tr:not(.empty-spacer-row) td {
        transition: background-color 150ms ease, box-shadow 150ms ease;
      }

      #classListSection .data-table tbody tr:not(.empty-spacer-row):hover,
      #classListSection .data-table tbody tr:not(.empty-spacer-row):hover td {
        background-color: #F5FAFF;
      }

      #classListSection .data-table tbody tr:not(.empty-spacer-row):hover td:first-child {
        box-shadow: inset 3px 0 0 #0088FF;
      }

      #classListSection .btn-icon {
        transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform 150ms ease, box-shadow 150ms ease;
      }

      #classListSection .btn-icon.edit:hover {
        background-color: #EBF5FF;
        border-color: #93C5FD;
        color: #0088FF;
        transform: translateY(-1px);
      }

      #classListSection .btn-icon.delete:hover {
        background-color: #FEF2F2;
        border-color: #FCA5A5;
        color: #DC2626;
        transform: translateY(-1px);
      }

      #classListSection .btn-icon:active {
        transform: scale(0.95);
      }

      .tt-readonly-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 34px;
        padding: 0 12px;
        border-radius: 8px;
        background: #F5F6F8;
        border: 1px solid #E2E8F0;
        color: #475569;
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
      }

      .tt-inline-alert {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin: 10px 14px 0;
        padding: 9px 14px;
        background: #FFFFFF;
        border: 1px solid #FECACA;
        border-left: 3px solid #DC2626;
        border-radius: 8px;
        color: #B91C1C;
        font-size: 12.5px;
        font-weight: 600;
      }

      .tt-inline-alert.is-visible {
        display: flex;
      }

      .tt-filter-empty-notice {
        display: none;
        align-items: center;
        gap: 8px;
        margin: 10px 14px 0;
        padding: 9px 14px;
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
        border-left: 3px solid #0088FF;
        border-radius: 8px;
        color: #475569;
        font-size: 12.5px;
        font-weight: 600;
      }

      .tt-filter-empty-notice.is-visible {
        display: flex;
      }

      .tt-inline-alert-left {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .tt-inline-alert-close {
        background: transparent;
        border: none;
        color: #991B1B;
        cursor: pointer;
        font-size: 16px;
        line-height: 1;
        padding: 2px 6px;
      }

      .tt-grid-scroll {
        width: 100%;
        max-height: none;
        overflow: visible;
        background: #FFFFFF;
        position: relative;
      }

      .tt-grid-inner {
        min-width: 0;
        width: 100%;
        position: relative;
      }

      .tt-day-headers {
        display: grid;
        grid-template-columns: 64px repeat(7, minmax(0, 1fr));
        position: sticky;
        top: 64px;
        z-index: 15;
        background: #FFFFFF;
        border-bottom: 1px solid #E2E8F0;
      }

      .tt-corner-cell {
        padding: 7px 6px;
        font-size: 10.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #64748B;
        border-right: 1px solid #E2E8F0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #F5F6F8;
      }

      .tt-day-header-cell {
        padding: 7px 4px;
        border-top: 1px solid transparent;
        border-right: 1px solid #F1F5F9;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        background: #FFFFFF;
        min-width: 0;
        box-sizing: border-box;
      }

      .tt-day-header-cell:last-child {
        border-right: none;
      }

      .tt-day-header-cell.is-today {
        background: #EBF5FF;
        border-top: 3px solid #0088FF;
        border-left: 1px solid #BFDBFE;
        border-right: 1px solid #BFDBFE;
        box-shadow: none;
      }

      .tt-day-header-cell.is-past {
        background: #FEF2F2;
        border-top: 1px solid #FCA5A5;
      }

      .tt-day-header-cell.is-future {
        background: #F0FDF4;
        border-top: 1px solid #86EFAC;
      }

      .tt-day-name-row {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 5px;
        font-size: 12px;
        font-weight: 700;
        color: #0F172A;
      }

      .tt-day-header-cell.is-today .tt-day-name-row {
        color: #0066CC;
        font-weight: 700;
      }

      .tt-day-header-cell.is-past .tt-day-name-row {
        color: #B91C1C;
      }

      .tt-day-header-cell.is-future .tt-day-name-row {
        color: #166534;
      }

      .tt-today-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #0088FF;
        color: #FFFFFF;
        border-radius: 4px;
        font-size: 10px;
        font-weight: 700;
        line-height: 1.25;
        padding: 1px 5px;
        white-space: nowrap;
      }

      .tt-day-date-sub {
        font-size: 10.5px;
        font-weight: 500;
        color: #64748B;
        font-variant-numeric: tabular-nums;
      }

      .tt-day-header-cell.is-today .tt-day-date-sub {
        color: #0066CC;
        font-weight: 700;
      }

      .tt-day-header-cell.is-past .tt-day-date-sub {
        color: #B91C1C;
        font-weight: 600;
      }

      .tt-day-header-cell.is-future .tt-day-date-sub {
        color: #166534;
        font-weight: 600;
      }

      .tt-grid-body {
        display: grid;
        grid-template-columns: 64px repeat(7, minmax(0, 1fr));
        position: relative;
      }

      .tt-time-axis {
        background: #F5F6F8;
        border-right: 1px solid #E2E8F0;
        position: relative;
      }

      .tt-time-label-cell {
        height: 28px;
        padding: 2px 6px 0 0;
        text-align: right;
        font-size: 10.5px;
        font-weight: 600;
        color: #64748B;
        font-variant-numeric: tabular-nums;
        border-bottom: 1px solid #F1F5F9;
        box-sizing: border-box;
      }

      .tt-time-label-cell.is-hour-mark {
        color: #334155;
        font-weight: 700;
        border-bottom-color: #E2E8F0;
      }

      .tt-time-label-cell.is-half-hour {
        font-size: 9.5px;
        color: #94A3B8;
        font-weight: 500;
        border-bottom-style: dashed;
      }

      .tt-time-label-cell.is-active-shift {
        box-shadow: inset 3px 0 0 #0088FF;
        background: #EBF5FF;
        color: #0088FF;
      }

      .tt-time-label-cell.is-collapsed-band {
        height: 30px;
        padding: 0 6px 0 0;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        font-size: 9.5px;
        font-weight: 600;
        color: #64748B;
        background: #F5F6F8;
        border-top: 1px dashed #CBD5E1;
        border-bottom: 1px dashed #CBD5E1;
      }

      .tt-day-col {
        position: relative;
        border-right: 1px solid #F1F5F9;
        background: #FFFFFF;
        min-width: 0;
        box-sizing: border-box;
      }

      .tt-day-col:last-child {
        border-right: none;
      }

      .tt-day-col.is-today-col {
        background: #F5FAFF;
        border-left: 1px solid #BFDBFE;
        border-right: 1px solid #BFDBFE;
      }

      .tt-day-col.is-past-col {
        background: #FFF5F5;
      }

      .tt-day-col.is-future-col {
        background: #F7FEF9;
      }

      .tt-day-col.is-past-col .tt-session-card:not(.is-dragging) {
        opacity: 0.72;
      }

      .tt-day-col.is-past-col .tt-session-card:not(.is-dragging):hover {
        opacity: 0.88;
      }

      .tt-slot-cell {
        height: 28px;
        border-bottom: 1px solid #F1F5F9;
        box-sizing: border-box;
        position: relative;
        transition: background-color 0.12s ease;
      }

      .tt-slot-cell.is-half-hour {
        border-bottom-style: dashed;
        border-bottom-color: #F1F5F9;
      }

      .tt-slot-cell.is-hour-mark {
        border-bottom-color: #E2E8F0;
      }

      .tt-slot-cell.is-active-shift {
        background: transparent;
      }

      .tt-slot-cell.is-collapsed-band {
        height: 30px;
        background: #F5F6F8;
        border-top: 1px dashed #CBD5E1;
        border-bottom: 1px dashed #CBD5E1;
        pointer-events: none;
      }

      .tt-slot-cell.is-clickable {
        cursor: pointer;
      }

      .tt-slot-cell.is-clickable:hover {
        background: rgba(0, 136, 255, 0.06);
      }

      .tt-slot-cell.is-clickable:hover::after {
        content: '+ ' attr(data-time);
        position: absolute;
        right: 4px;
        top: 3px;
        font-size: 9.5px;
        font-weight: 700;
        color: #0088FF;
        font-variant-numeric: tabular-nums;
        background: #FFFFFF;
        padding: 1px 5px;
        border-radius: 4px;
        border: 1px solid #BAE6FD;
        pointer-events: none;
      }

      .tt-offpeak-bar {
        position: absolute;
        left: 64px;
        right: 0;
        height: 30px;
        z-index: 11;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        background: #F5F6F8;
        border: none;
        border-top: 1px dashed #CBD5E1;
        border-bottom: 1px dashed #CBD5E1;
        color: #475569;
        font-size: 11px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease;
      }

      .tt-offpeak-bar:hover {
        background: #EBF5FF;
        color: #0088FF;
      }

      .tt-current-time-line {
        position: absolute;
        left: 0;
        right: 0;
        height: 1.5px;
        background: #0088FF;
        z-index: 12;
        pointer-events: none;
      }

      .tt-current-time-dot {
        position: absolute;
        left: -4px;
        top: -3.25px;
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: #0088FF;
        box-shadow: 0 0 0 2px #FFFFFF;
      }

      .tt-drop-preview {
        position: absolute;
        left: 3px;
        right: 3px;
        background: #EBF5FF;
        border: 1.5px dashed #0088FF;
        border-radius: 6px;
        z-index: 10;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2px 6px;
        box-sizing: border-box;
      }

      .tt-drop-preview-label {
        font-size: 10.5px;
        font-weight: 700;
        color: #0088FF;
        background: #FFFFFF;
        padding: 2px 6px;
        border-radius: 5px;
        font-variant-numeric: tabular-nums;
        text-align: center;
        border: 1px solid #BAE6FD;
      }

      .tt-drop-preview.is-blocked-past {
        background: #FEF2F2;
        border-color: #FCA5A5;
      }

      .tt-drop-preview.is-blocked-past .tt-drop-preview-label {
        color: #B91C1C;
        border-color: #FECACA;
      }

      .tt-session-card {
        position: absolute;
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-left-width: 3px;
        border-left-style: solid;
        border-radius: 6px;
        padding: 4px 6px;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
        z-index: 6;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 1px;
        overflow: hidden;
        user-select: none;
        box-sizing: border-box;
        min-width: 0;
        transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, opacity 160ms ease, transform 160ms ease;
      }

      .tt-session-card:not(.is-dragging):hover {
        transform: translateY(-1px);
        box-shadow: 0 6px 14px rgba(15, 23, 42, 0.09);
        z-index: 8;
      }

      .tt-session-card:not(.is-dragging):active {
        transform: scale(0.985);
      }

      .tt-session-card.is-compact-30 {
        padding: 1px 6px;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      .tt-session-card.is-compact-30 .tt-card-title {
        flex: 1;
        font-size: 11px;
      }

      .tt-session-card.is-compact-30 .tt-card-row1 {
        flex-shrink: 0;
      }

      .tt-session-card.is-compact-30 .tt-card-meta {
        display: none;
      }

      .tt-session-card.is-draggable {
        cursor: grab;
      }

      .tt-session-card.is-draggable:hover {
        box-shadow: 0 6px 14px rgba(15, 23, 42, 0.09);
        z-index: 8;
      }

      .tt-session-card.is-readonly {
        cursor: pointer;
      }

      .tt-session-card.is-dragging {
        opacity: 0.42;
        cursor: grabbing;
        box-shadow: 0 10px 24px rgba(0, 136, 255, 0.18);
      }

      .tt-session-card.is-reverting {
        animation: ttCardRevertShake 240ms ease;
      }

      @keyframes ttCardRevertShake {
        0%, 100% { transform: translate3d(0, 0, 0); }
        25% { transform: translate3d(-4px, 0, 0); }
        75% { transform: translate3d(4px, 0, 0); }
      }

      .tt-session-card.status-normal {
        border-left-color: #0088FF;
      }

      .tt-session-card.status-warning {
        border-left-color: #D97706;
      }

      .tt-session-card.status-full {
        border-left-color: #DC2626;
      }

      .tt-session-card.status-paused {
        border-left-color: #64748B;
        background: #F8FAFC;
      }

      .tt-card-title {
        font-size: 11.5px;
        font-weight: 600;
        color: #0F172A;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }

      .tt-card-row1 {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        min-width: 0;
        line-height: 1.2;
      }

      .tt-card-time {
        font-size: 10.5px;
        font-weight: 600;
        color: #334155;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }

      .tt-card-cap {
        font-size: 10px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        flex-shrink: 0;
        background: transparent;
        padding: 0;
      }

      .tt-card-cap.cap-normal {
        color: #0088FF;
      }

      .tt-card-cap.cap-warning {
        color: #D97706;
      }

      .tt-card-cap.cap-full {
        color: #DC2626;
      }

      .tt-card-cap.cap-paused {
        color: #64748B;
      }

      .tt-card-meta {
        font-size: 10px;
        font-weight: 500;
        color: #64748B;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }

      .tt-resize-handle {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 6px;
        cursor: ns-resize;
        z-index: 9;
      }

      .tt-resize-handle:hover::after {
        content: '';
        position: absolute;
        left: 28%;
        right: 28%;
        bottom: 1px;
        height: 2px;
        border-radius: 2px;
        background: #0088FF;
      }

      .tt-legend-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding: 10px 16px;
        border-top: 1px solid #E2E8F0;
        background: #F5F6F8;
        font-size: 11.5px;
        color: #64748B;
        border-bottom-left-radius: 12px;
        border-bottom-right-radius: 12px;
      }

      .tt-legend-items {
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
      }

      .tt-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-weight: 500;
      }

      .tt-legend-swatch {
        width: 10px;
        height: 10px;
        border-radius: 3px;
      }

      .tt-sessions-builder {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 210px;
        overflow-y: auto;
        padding: 2px 0;
      }

      .tt-session-row {
        display: grid;
        grid-template-columns: 1.15fr 1fr auto 1fr auto;
        align-items: center;
        gap: 6px;
      }

      .tt-session-row .form-select {
        height: 36px;
        padding: 0 8px;
        font-size: 12.5px;
      }

      .tt-session-sep {
        font-size: 12px;
        color: #64748B;
        font-weight: 600;
      }

      .tt-session-delete-btn {
        background: transparent;
        border: none;
        color: #DC2626;
        border-radius: 6px;
        padding: 5px 10px;
        height: 32px;
        font-size: 12.5px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s ease;
      }

      .tt-session-delete-btn:hover {
        background: #FEF2F2;
      }

      .tt-btn-delete-class {
        background: #FFFFFF;
        border: 1px solid #FCA5A5;
        color: #DC2626;
        border-radius: 8px;
        height: 36px;
        padding: 0 14px;
        font-size: 13px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background-color 0.15s ease;
      }

      .tt-btn-delete-class:hover {
        background: #FEF2F2;
      }

      .tt-add-session-btn {
        margin-top: 6px;
        background: #FFFFFF;
        color: #0088FF;
        border: 1px dashed #CBD5E1;
        border-radius: 8px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }

      .tt-add-session-btn:hover {
        background: #EBF5FF;
        border-color: #0088FF;
      }

      .tt-status-plain {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 12.5px;
        font-weight: 600;
        color: #0F172A;
        background: transparent;
        white-space: nowrap;
      }

      .tt-status-dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        display: inline-block;
        flex-shrink: 0;
      }

      .field-inline-error {
        display: none;
        color: #DC2626;
        font-size: 11.5px;
        font-weight: 600;
        margin-top: 4px;
        line-height: 1.35;
      }

      .field-inline-error.is-visible {
        display: block;
      }

      .form-input.is-field-invalid,
      .form-select.is-field-invalid {
        border-color: #DC2626 !important;
        background: #FFFFFF;
      }

      @media (max-width: 1100px) {
        .tt-summary-strip {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 1024px) {
        .tt-grid-scroll {
          overflow-x: auto;
          overflow-y: visible;
        }
        .tt-grid-inner {
          min-width: 860px;
        }
      }

      @media (max-width: 960px) {
        .tt-toolbar {
          flex-wrap: wrap;
        }
        .tt-filters-row,
        .tt-actions-row {
          flex-wrap: wrap;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .admin-main,
        #classListSection,
        #classListSection .table-container {
          scroll-behavior: auto !important;
        }
        .tt-seg-pill,
        .tt-seg-btn,
        .tt-filter-group,
        .tt-offpeak-collapse-btn,
        .tt-actions-row .btn-primary,
        .tt-view-panel,
        .tt-content-refreshing,
        .tt-session-card,
        #classTable tbody tr,
        #classTable tbody tr td,
        #classListSection .btn-icon {
          animation: none !important;
          transition: none !important;
        }
      }
    </style>

    <div class="tt-summary-strip">
      <div class="tt-metric-item">
        <span class="tt-metric-label">Tổng số buổi/tuần</span>
        <div class="tt-metric-right">
          <strong class="tt-metric-value" id="ttMetricSessions">${totalSessionsInit}</strong>
          <span class="tt-metric-sub" id="ttMetricSessionsUnit">(buổi)</span>
        </div>
      </div>

      <div class="tt-metric-item">
        <span class="tt-metric-label">Sắp đầy / Đã đầy (&ge; 80%)</span>
        <div class="tt-metric-right">
          <strong class="tt-metric-value" id="ttMetricHighLoad" style="color: ${highLoadInit > 0 ? '#D97706' : '#0F172A'};">${highLoadInit}</strong>
          <span class="tt-metric-sub">lớp cần chú ý</span>
        </div>
      </div>

      <div class="tt-metric-item">
        <span class="tt-metric-label">Tỷ lệ lấp đầy trung bình</span>
        <div class="tt-metric-right">
          <strong class="tt-metric-value" id="ttMetricAvgPct" style="color: #0088FF;">${avgPctInit}%</strong>
          <span class="tt-metric-sub" id="ttMetricSlotsDetail">${totalCurInit}/${totalMaxInit} chỗ</span>
        </div>
      </div>
    </div>

    <div class="data-panel" style="margin-bottom: 24px;">
      <div class="tt-toolbar">
        <div class="tt-filters-row">
          <div class="tt-filter-group" title="Lọc theo Chi nhánh">
            <svg class="tt-filter-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <select id="ttFilterBranch" class="tt-filter-select">
              <option value="all">Tất cả chi nhánh (${branches.length})</option>
              ${branches.map((b) => `<option value="${b.id}">${b.shortCode ? b.shortCode + ' - ' : ''}${b.name}</option>`).join('')}
            </select>
          </div>

          <div class="tt-filter-group" title="Lọc theo Huấn luyện viên">
            <svg class="tt-filter-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <select id="ttFilterInstructor" class="tt-filter-select">
              <option value="all">Tất cả Huấn luyện viên</option>
              ${uniqueInstructors.map((inst) => `<option value="${inst}">${inst}</option>`).join('')}
            </select>
          </div>

          <div class="tt-filter-group tt-filter-group--time" title="Chọn khung giờ hiển thị">
            <svg class="tt-filter-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <select id="ttFilterTimeRange" class="tt-filter-select">
              <option value="all_day" selected>Cả ngày (06:00 - 22:00)</option>
              <option value="morning">Ca Sáng (06:00 - 12:00)</option>
              <option value="afternoon">Ca Chiều (12:00 - 18:00)</option>
              <option value="evening">Ca Tối (18:00 - 22:00)</option>
            </select>
          </div>
        </div>

        <div class="tt-actions-row">
          <div class="tt-segmented" id="ttViewSegment" role="tablist" aria-label="Chế độ hiển thị lịch lớp">
            <span class="tt-seg-pill" id="ttViewSegPill" aria-hidden="true"></span>
            <button type="button" class="tt-seg-btn is-active" data-view="grid" role="tab" aria-selected="true" onclick="switchClassViewMode('grid')">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>Lịch tuần</span>
            </button>
            <button type="button" class="tt-seg-btn" data-view="list" role="tab" aria-selected="false" onclick="switchClassViewMode('list')">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
              <span>Danh sách</span>
            </button>
          </div>

          ${isStaff ? `
            <span class="tt-readonly-chip" title="Tài khoản nhân viên ca chỉ được xem lịch lớp">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              Chế độ Chỉ xem
            </span>
          ` : `
            <button type="button" class="btn-primary" onclick="openAddClassModal()">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Mở lớp học mới
            </button>
          `}
        </div>
      </div>

      <div id="ttInlineAlert" class="tt-inline-alert" role="alert">
        <div class="tt-inline-alert-left">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span id="ttInlineAlertText"></span>
        </div>
        <button type="button" class="tt-inline-alert-close" onclick="hideTimetableAlert()" aria-label="Đóng thông báo">&times;</button>
      </div>

      <div id="ttFilterEmptyNotice" class="tt-filter-empty-notice" role="status">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#0088FF" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
        <span id="ttFilterEmptyNoticeText"></span>
      </div>

      <div id="timetableGridView" class="tt-view-panel">
        <div class="tt-week-subheader" id="ttWeekSubheader">
          <div class="tt-week-subheader-left">
            <span class="tt-week-range-title" id="ttWeekRangeTitle">${initWeekRangeText}</span>
            <span class="tt-week-range-sep">&bull;</span>
            <span class="tt-week-range-shift" id="ttWeekRangeShift">Cả ngày (06:00 - 22:00)</span>
          </div>
          <div class="tt-week-subheader-right">
            <button type="button" id="ttBtnCollapseOffPeak" class="tt-offpeak-collapse-btn" onclick="toggleOffPeakBand()">
              <svg id="ttBtnCollapseOffPeakIcon" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
              <span id="ttBtnCollapseOffPeakText">Mở rộng 10:00 - 16:30</span>
            </button>
          </div>
        </div>
        <div class="tt-grid-scroll" id="ttGridScroll">
          <div class="tt-grid-inner" id="ttGridInner">
            <div class="tt-day-headers" id="ttDayHeaders">
              <div class="tt-corner-cell">Khung giờ</div>
              <div class="tt-day-header-cell" data-day="mon"><div class="tt-day-name-row">Thứ 2</div></div>
              <div class="tt-day-header-cell" data-day="tue"><div class="tt-day-name-row">Thứ 3</div></div>
              <div class="tt-day-header-cell" data-day="wed"><div class="tt-day-name-row">Thứ 4</div></div>
              <div class="tt-day-header-cell" data-day="thu"><div class="tt-day-name-row">Thứ 5</div></div>
              <div class="tt-day-header-cell" data-day="fri"><div class="tt-day-name-row">Thứ 6</div></div>
              <div class="tt-day-header-cell" data-day="sat"><div class="tt-day-name-row">Thứ 7</div></div>
              <div class="tt-day-header-cell" data-day="sun"><div class="tt-day-name-row">Chủ nhật</div></div>
            </div>
            <div class="tt-grid-body" id="ttGridBody"></div>
          </div>
        </div>
        <div class="tt-legend-bar" id="ttLegendBar">
          <div class="tt-legend-items">
            <span class="tt-legend-item"><span class="tt-legend-swatch" style="background: #0088FF;"></span>Còn chỗ (&lt; 80%)</span>
            <span class="tt-legend-item"><span class="tt-legend-swatch" style="background: #D97706;"></span>Sắp đầy (&ge; 80%)</span>
            <span class="tt-legend-item"><span class="tt-legend-swatch" style="background: #DC2626;"></span>Đã đầy (100%)</span>
            <span class="tt-legend-item"><span class="tt-legend-swatch" style="background: #64748B;"></span>Tạm ngưng</span>
          </div>
          <span>${isStaff ? 'Chế độ Chỉ xem theo phân quyền ca trực' : 'Kéo thả thẻ lớp để dời ngày/giờ • Kéo cạnh dưới để đổi thời lượng • Nhấp ô trống để tạo lớp mới'}</span>
        </div>
      </div>

      <div id="classListSection" class="tt-view-panel is-hidden" data-pagination-scope="class-list">
        <div class="table-container">
          <table class="data-table" id="classTable">
            <thead>
              <tr>
                <th style="min-width: 200px;">Lớp học &amp; Mã lớp</th>
                <th style="min-width: 180px;">HLV &amp; Phòng tập</th>
                <th style="min-width: 180px;">Lịch học trong tuần</th>
                <th style="min-width: 140px;">Sĩ số &amp; Lấp đầy</th>
                <th style="min-width: 130px;">Trạng thái</th>
                <th style="text-align: right; width: 100px; white-space: nowrap;">Thao tác</th>
              </tr>
            </thead>
            <tbody id="classListTbody">
              ${normalizedClasses.map((c) => {
    const current = c.currentSlots || 0;
    const max = c.maxSlots || 25;
    const pct = Math.min(100, Math.round((current / max) * 100));
    const barColor = pct >= 100 ? '#DC2626' : (pct >= 80 ? '#D97706' : '#0088FF');
    const dotColor = c.isActive ? '#16A34A' : '#94A3B8';
    return `
                  <tr>
                    <td>
                      <strong>${c.name}</strong>
                      <div style="font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; margin-top: 2px;">${c.code}</div>
                    </td>
                    <td>
                      <div style="font-weight: 600; color: #1E293B;">${c.instructor}</div>
                      <div style="font-size: 11px; color: var(--text-dim); margin-top: 2px;">${c.room || 'Studio 01'} &bull; ${c.branch || 'Toàn chi nhánh'}</div>
                    </td>
                    <td style="font-size: 12px; color: var(--text-dim);">${c.schedule}</td>
                    <td>
                      <div style="min-width: 120px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; font-size: 12px; font-variant-numeric: tabular-nums;">
                          <span style="font-weight: 700; color: ${barColor};">${current}/${max}${current >= max ? ' Đầy' : ''}</span>
                          <span style="font-size: 11px; font-weight: 700; color: ${barColor};">${pct}%</span>
                        </div>
                        <div style="width: 100%; height: 6px; background: #E2E8F0; border-radius: 999px; overflow: hidden;">
                          <div style="width: ${pct}%; height: 100%; background: ${barColor}; border-radius: 999px;"></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="tt-status-plain">
                        <span class="tt-status-dot" style="background: ${dotColor};"></span>
                        ${c.isActive ? 'Đang mở đăng ký' : 'Tạm ngưng'}
                      </span>
                    </td>
                    <td style="text-align: right; white-space: nowrap;">
                      ${isStaff ? `<span style="font-size: 11.5px; color: #94A3B8; font-weight: 500;">Chỉ xem</span>` : `
                        <div class="btn-action-group" style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px;">
                          <button type="button" class="btn-icon edit" title="Chỉnh sửa" onclick="openEditClassModal('${c.id}')">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                          </button>
                          <button type="button" class="btn-icon delete" title="Xóa lớp học" onclick="deleteClassPrompt('${c.id}', '${c.name.replace(/'/g, '')}')">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                          </button>
                        </div>
                      `}
                    </td>
                  </tr>
                `;
  }).join('')}
            </tbody>
          </table>
        </div>
        <div class="pagination-bar" id="classPaginationBar"></div>
      </div>
    </div>

    <div class="data-panel" data-pagination-scope="booking-list">
      <div class="panel-header">
        <div class="panel-title">
          Lịch hẹn đặt trước phòng tập &amp; Huấn luyện viên (${bookings.length})
        </div>
      </div>

      <div class="table-container">
        <table class="data-table" id="bookingTable">
          <thead>
            <tr>
              <th style="min-width: 150px;">Hội viên</th>
              <th style="min-width: 120px;">Loại hình</th>
              <th style="min-width: 170px;">Nội dung buổi tập</th>
              <th style="min-width: 140px;">Khung giờ hẹn</th>
              <th style="min-width: 160px;">Cơ sở tập luyện</th>
              <th style="min-width: 120px;">Trạng thái</th>
              <th style="text-align: right; width: 100px; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${bookings.map((b) => {
    const statusText = b.status === 'approved' ? 'Đã xác nhận' : (b.status === 'completed' ? 'Đã hoàn thành' : 'Chờ xác nhận');
    const statusDotColor = b.status === 'approved' ? '#16A34A' : (b.status === 'completed' ? '#0088FF' : '#D97706');
    return `
              <tr>
                <td>
                  <strong>${b.memberName}</strong>
                  <div style="font-size: 11px; color: var(--text-dim);">${b.notes ? b.notes : 'Khách vãng lai / Hội viên'}</div>
                </td>
                <td>
                  <span style="color: #334155; font-weight: 600;">
                    ${b.type === 'service' ? 'Kèm HLV 1:1' : 'Tập tự do'}
                  </span>
                </td>
                <td><strong>${b.title}</strong></td>
                <td style="font-variant-numeric: tabular-nums; font-size: 12px; color: var(--text-dim); white-space: nowrap;">${b.startTime} - ${b.date}</td>
                <td style="font-size: 12px; max-width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text-muted);" title="${b.branch}">${b.branch}</td>
                <td>
                  <span class="tt-status-plain">
                    <span class="tt-status-dot" style="background: ${statusDotColor};"></span>
                    ${statusText}
                  </span>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  ${isStaff ? `<span style="font-size: 11.5px; color: #94A3B8; font-weight: 500;">Chỉ xem</span>` : `
                    <div class="btn-action-group" style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; white-space: nowrap;">
                      <button type="button" class="btn-icon edit" title="Cập nhật trạng thái lịch hẹn" onclick="approveBookingPrompt('${b.id}', '${b.memberName}')">
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </button>
                      <button type="button" class="btn-icon delete" title="Hủy lịch hẹn" onclick="deleteBookingPrompt('${b.id}', '${b.memberName}')">
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  `}
                </td>
              </tr>
              `;
  }).join('')}
          </tbody>
        </table>
      </div>
      <div class="pagination-bar" id="bookingPaginationBar"></div>
    </div>
  `;

  const modals = `
    <div id="classModal" class="modal-overlay">
      <div class="modal-card" style="max-width: 580px;">
        <div class="modal-header">
          <h3 id="classModalTitle">Mở lớp học mới</h3>
          <button type="button" class="modal-close-btn" onclick="closeClassModal()">&times;</button>
        </div>
        <div class="modal-body">
          <div id="classFormErrorBanner" class="form-error-banner">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="classFormErrorText"></span>
          </div>

          <form id="classForm" novalidate onsubmit="handleClassFormSubmit(event)">
            <input type="hidden" id="classIdField" value="">
            <input type="hidden" id="classActiveScheduleId" value="">

            <div class="form-group">
              <label class="form-label">Tên lớp học<span class="req">*</span></label>
              <input type="text" id="className" class="form-input" placeholder="Ví dụ: Yoga Vinyasa Năng Lượng Sáng">
              <div class="field-inline-error" id="err_className"></div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Huấn luyện viên phụ trách<span class="req">*</span></label>
                <input type="text" id="classInstructor" list="instructorDatalist" class="form-input" placeholder="Ví dụ: Master Hạnh Nguyễn">
                <datalist id="instructorDatalist">
                  ${uniqueInstructors.map((inst) => `<option value="${inst}">`).join('')}
                </datalist>
                <div class="field-inline-error" id="err_classInstructor"></div>
              </div>
              <div class="form-group">
                <label class="form-label">Phòng tập / Studio<span class="req">*</span></label>
                <input type="text" id="classRoom" list="roomDatalist" class="form-input" placeholder="Studio Yoga 01" value="Studio Yoga 01">
                <datalist id="roomDatalist">
                  ${uniqueRooms.map((rm) => `<option value="${rm}">`).join('')}
                </datalist>
                <div class="field-inline-error" id="err_classRoom"></div>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Cơ sở tổ chức<span class="req">*</span></label>
                <select id="classBranch" class="form-select">
                  ${branches.map((b) => `<option value="${b.name}">${b.name}</option>`).join('')}
                </select>
                <div class="field-inline-error" id="err_classBranch"></div>
              </div>
              <div class="form-grid-2" style="gap: 8px; margin-bottom: 0;">
                <div class="form-group">
                  <label class="form-label">Sức chứa tối đa<span class="req">*</span></label>
                  <input type="number" id="classMaxSlots" class="form-input" value="25" min="1">
                  <div class="field-inline-error" id="err_classMaxSlots"></div>
                </div>
                <div class="form-group">
                  <label class="form-label">Trạng thái mở</label>
                  <select id="classIsActive" class="form-select">
                    <option value="1">Đang mở đăng ký</option>
                    <option value="0">Tạm ngưng</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 8px;">
              <label class="form-label">Lịch các buổi học trong tuần<span class="req">*</span></label>
              <div id="classSessionsBuilder" class="tt-sessions-builder"></div>
              <button type="button" id="btnAddSessionRow" class="tt-add-session-btn" onclick="addSessionBuilderRow()">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Thêm buổi học trong tuần
              </button>
              <div class="field-inline-error" id="err_classSessions"></div>
            </div>

            <div class="modal-footer" style="padding: 12px 0 0; background: transparent; border-top: 1px solid var(--border-color); margin-top: 8px; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 8px;" id="classModalDeleteGroup">
                <button type="button" class="tt-btn-delete-class" id="btnDeleteWholeClass" style="display: none;" onclick="deleteCurrentClassFromModal()">Xóa cả lớp</button>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <button type="button" class="btn-secondary" id="classCancelBtn" onclick="closeClassModal()">Hủy</button>
                <button type="submit" class="btn-primary" id="classSubmitBtn">Tạo lớp mới</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  // Đây là code để điều phối tương tác client cho bộ lọc 4 khung giờ, thanh công cụ cố định 1 hàng, sliding pill 60fps và hiệu ứng mượt cho Lịch tuần / Danh sách
  // Cách code hoạt động: Đồng bộ thanh tiêu đề tuần #ttWeekSubheader chứa nút Mở rộng/Thu gọn 10:00-16:30, trượt .tt-seg-pill bằng translateX 220ms, tạo hiệu ứng fade/slide 200ms khi đổi tab/bộ lọc và staggered fade-in cho các dòng bảng Danh sách
  const scripts = `
    <script>
      (function() {
        window.__GS_CLASSES = ${safeClassesJson};
        window.__GS_BRANCHES = ${safeBranchesJson};
        window.__GS_IS_STAFF = ${isStaff ? 'true' : 'false'};

        const SLOT_HEIGHT = 28;
        const COLLAPSED_BAND_HEIGHT = 30;
        const OFF_PEAK_START_MIN = 600;
        const OFF_PEAK_END_MIN = 990;
        const TIME_RANGE_CONFIG = {
          all_day: { startMin: 360, endMin: 1320, label: 'Cả ngày (06:00 - 22:00)' },
          morning: { startMin: 360, endMin: 720, label: 'Ca Sáng (06:00 - 12:00)' },
          afternoon: { startMin: 720, endMin: 1080, label: 'Ca Chiều (12:00 - 18:00)' },
          evening: { startMin: 1080, endMin: 1320, label: 'Ca Tối (18:00 - 22:00)' }
        };
        const DAYS_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        const DAY_LABELS = {
          mon: 'Thứ 2',
          tue: 'Thứ 3',
          wed: 'Thứ 4',
          thu: 'Thứ 5',
          fri: 'Thứ 6',
          sat: 'Thứ 7',
          sun: 'Chủ nhật'
        };

        let activeViewMode = 'grid';
        let offPeakExpanded = false;
        let dragContext = null;
        let resizeContext = null;

        function pad2(n) {
          return String(n).padStart(2, '0');
        }

        function toMinutes(hhmm) {
          const m = String(hhmm || '').trim().match(/^(\\d{1,2}):(\\d{2})$/);
          if (!m) return 360;
          return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
        }

        function minutesToHHMM(mins) {
          const clamped = Math.max(0, Math.min(1440, mins));
          if (clamped === 1440) return '24:00';
          return pad2(Math.floor(clamped / 60)) + ':' + pad2(clamped % 60);
        }

        function escapeHtml(str) {
          return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        }

        function formatLocalIsoDate(dateObj) {
          const d = dateObj instanceof Date ? dateObj : new Date();
          return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
        }

        function getTodayDayKey(refDate) {
          const jsDay = (refDate instanceof Date ? refDate : new Date()).getDay();
          return jsDay === 0 ? 'sun' : DAYS_ORDER[jsDay - 1];
        }

        function formatFullDateDisplay(dateObj) {
          const d = dateObj instanceof Date ? dateObj : new Date();
          return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
        }

        function getCurrentWeekMeta(refDate) {
          const now = refDate instanceof Date ? refDate : new Date();
          const todayIso = formatLocalIsoDate(now);
          const dayIdx = now.getDay() === 0 ? 6 : now.getDay() - 1;
          const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayIdx);
          const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
          const byDay = {};
          DAYS_ORDER.forEach((d, idx) => {
            const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
            const isoDate = formatLocalIsoDate(cur);
            const displayDate = pad2(cur.getDate()) + '/' + pad2(cur.getMonth() + 1);
            const state = isoDate < todayIso ? 'past' : (isoDate === todayIso ? 'today' : 'future');
            byDay[d] = {
              isoDate,
              displayDate,
              state,
              isPast: state === 'past',
              isToday: state === 'today',
              isFuture: state === 'future'
            };
          });
          return {
            todayIso,
            byDay,
            mondayFull: formatFullDateDisplay(monday),
            sundayFull: formatFullDateDisplay(sunday),
            weekRangeLabel: 'Tuần từ ' + formatFullDateDisplay(monday) + ' đến ' + formatFullDateDisplay(sunday)
          };
        }

        function getCurrentWeekDates() {
          const meta = getCurrentWeekMeta(new Date());
          const map = {};
          DAYS_ORDER.forEach((d) => {
            map[d] = meta.byDay[d].displayDate;
          });
          return map;
        }

        function syncBranchCountUI(branchesList) {
          const branches = Array.isArray(branchesList) ? branchesList : (window.__GS_BRANCHES || []);
          const count = branches.length;
          const headerScopeEl = document.getElementById('headerBranchScope');
          if (headerScopeEl) {
            headerScopeEl.innerText = 'Toàn bộ hệ thống (' + count + ' chi nhánh)';
          }
          const branchSel = document.getElementById('ttFilterBranch');
          if (branchSel && branchSel.options && branchSel.options.length > 0 && branchSel.options[0].value === 'all') {
            branchSel.options[0].text = 'Tất cả chi nhánh (' + count + ')';
          }
        }

        function checkHasOffPeakSessions(filteredClasses) {
          return (filteredClasses || []).some((cls) =>
            (cls.schedules || []).some((sc) => {
              const sMin = toMinutes(sc.startTime);
              const eMin = toMinutes(sc.endTime);
              return sMin < OFF_PEAK_END_MIN && eMin > OFF_PEAK_START_MIN;
            })
          );
        }

        function playSmoothTransition(targetEl) {
          if (!targetEl) return;
          targetEl.classList.remove('is-entering', 'tt-content-refreshing');
          void targetEl.offsetWidth;
          targetEl.classList.add('tt-content-refreshing');
          if (targetEl.__gsAnimTimer) clearTimeout(targetEl.__gsAnimTimer);
          targetEl.__gsAnimTimer = setTimeout(() => {
            targetEl.classList.remove('is-entering', 'tt-content-refreshing');
          }, 220);
        }

        function animateClassListRows() {
          const tbody = document.getElementById('classListTbody');
          if (!tbody || typeof tbody.querySelectorAll !== 'function') return;
          const rows = tbody.querySelectorAll('tr:not(.empty-spacer-row)');
          let visIdx = 0;
          rows.forEach((row) => {
            if (row.style && row.style.display === 'none') return;
            row.classList.remove('tt-list-row-enter');
            if (row.style) {
              row.style.animationDelay = Math.min(180, visIdx * 18) + 'ms';
            }
            row.classList.add('tt-list-row-enter');
            visIdx++;
          });
        }

        function toggleOffPeakBand(expanded) {
          if (typeof expanded === 'boolean') {
            offPeakExpanded = expanded;
          } else {
            offPeakExpanded = !offPeakExpanded;
          }
          renderTimetableGrid();
          playSmoothTransition(document.getElementById('ttGridInner'));
        }
        window.toggleOffPeakBand = toggleOffPeakBand;

        function getSelectedTimeRangeKey() {
          const modeEl = document.getElementById('ttFilterTimeRange');
          const val = modeEl ? modeEl.value : 'all_day';
          return TIME_RANGE_CONFIG[val] ? val : 'all_day';
        }

        function getVisibleSlots(filteredClasses) {
          const rangeKey = getSelectedTimeRangeKey();
          const rangeCfg = TIME_RANGE_CONFIG[rangeKey] || TIME_RANGE_CONFIG.all_day;
          const hasOffPeak = checkHasOffPeakSessions(filteredClasses);
          const slots = [];

          const collapseBtn = document.getElementById('ttBtnCollapseOffPeak');
          if (collapseBtn) {
            const showToggleControl = activeViewMode === 'grid' && rangeKey === 'all_day' && !hasOffPeak;
            collapseBtn.style.display = showToggleControl ? 'inline-flex' : 'none';
            const txtEl = document.getElementById('ttBtnCollapseOffPeakText');
            const iconEl = document.getElementById('ttBtnCollapseOffPeakIcon');
            if (txtEl) {
              txtEl.innerText = offPeakExpanded ? 'Thu gọn 10:00 - 16:30' : 'Mở rộng 10:00 - 16:30';
            }
            if (iconEl) {
              iconEl.innerHTML = offPeakExpanded
                ? '<polyline points="18 15 12 9 6 15"></polyline>'
                : '<polyline points="6 9 12 15 18 9"></polyline>';
            }
          }

          const pushRange = (startMin, endMin) => {
            for (let m = startMin; m < endMin; m += 30) {
              slots.push({
                type: 'slot',
                slotMin: m,
                endMin: m + 30,
                label: minutesToHHMM(m),
                height: SLOT_HEIGHT
              });
            }
          };

          if (rangeKey === 'all_day') {
            if (!hasOffPeak && !offPeakExpanded) {
              pushRange(360, OFF_PEAK_START_MIN);
              slots.push({
                type: 'collapsed',
                slotMin: OFF_PEAK_START_MIN,
                endMin: OFF_PEAK_END_MIN,
                label: '10:00–16:30',
                height: COLLAPSED_BAND_HEIGHT
              });
              pushRange(OFF_PEAK_END_MIN, 1320);
            } else {
              pushRange(360, 1320);
            }
          } else {
            pushRange(rangeCfg.startMin, rangeCfg.endMin);
          }

          let accTop = 0;
          slots.forEach((s, idx) => {
            s.idx = idx;
            s.top = accTop;
            accTop += s.height;
            s.bottom = accTop;
          });
          slots.totalHeight = accTop;
          return slots;
        }

        function getFilteredClasses() {
          const branchSel = document.getElementById('ttFilterBranch');
          const instSel = document.getElementById('ttFilterInstructor');
          const branchId = branchSel ? branchSel.value : 'all';
          const instVal = instSel ? instSel.value : 'all';
          const rangeKey = getSelectedTimeRangeKey();
          const rangeCfg = TIME_RANGE_CONFIG[rangeKey] || TIME_RANGE_CONFIG.all_day;

          const matched = [];
          (window.__GS_CLASSES || []).forEach((cls) => {
            const matchBranch = branchId === 'all' || String(cls.branchId) === String(branchId) || String(cls.branch) === String(branchId);
            const matchInst = instVal === 'all' || String(cls.instructor || '').trim() === String(instVal).trim();
            if (!matchBranch || !matchInst) return;

            const allScheds = Array.isArray(cls.schedules) ? cls.schedules : [];
            if (rangeKey === 'all_day') {
              matched.push({ ...cls, schedules: allScheds });
              return;
            }

            const matchedScheds = allScheds.filter((sc) => {
              const sMin = toMinutes(sc.startTime);
              const eMin = toMinutes(sc.endTime);
              return sMin < rangeCfg.endMin && eMin > rangeCfg.startMin;
            });
            if (matchedScheds.length > 0) {
              matched.push({ ...cls, schedules: matchedScheds });
            }
          });
          return matched;
        }

        function refreshInstructorFilterOptions() {
          const instSel = document.getElementById('ttFilterInstructor');
          const instListEl = document.getElementById('instructorDatalist');
          if (!instSel) return;
          const prevVal = instSel.value;
          const instructors = Array.from(
            new Set((window.__GS_CLASSES || []).map((c) => String(c.instructor || '').trim()).filter(Boolean))
          ).sort((a, b) => a.localeCompare(b, 'vi'));

          instSel.innerHTML = '<option value="all">Tất cả Huấn luyện viên</option>' +
            instructors.map((n) => '<option value="' + escapeHtml(n) + '">' + escapeHtml(n) + '</option>').join('');
          if (prevVal === 'all' || instructors.includes(prevVal)) {
            instSel.value = prevVal;
          }
          if (instListEl) {
            instListEl.innerHTML = instructors.map((n) => '<option value="' + escapeHtml(n) + '">').join('');
          }
        }

        function updateSummaryMetrics(filteredClasses) {
          const list = filteredClasses || [];
          const totalSessions = list.reduce(
            (sum, c) => sum + (Array.isArray(c.schedules) ? c.schedules.length : 0),
            0
          );
          const highLoadCount = list.filter((c) => c.isActive && c.maxSlots > 0 && ((c.currentSlots / c.maxSlots) * 100) >= 80).length;
          const totalCur = list.reduce((s, c) => s + Number(c.currentSlots || 0), 0);
          const totalMax = list.reduce((s, c) => s + Number(c.maxSlots || 0), 0);
          const avgPct = totalMax > 0 ? Math.round((totalCur / totalMax) * 100) : 0;

          const sEl = document.getElementById('ttMetricSessions');
          const uEl = document.getElementById('ttMetricSessionsUnit');
          const hEl = document.getElementById('ttMetricHighLoad');
          const pEl = document.getElementById('ttMetricAvgPct');
          const dEl = document.getElementById('ttMetricSlotsDetail');

          if (sEl) sEl.innerText = String(totalSessions);
          if (uEl) uEl.innerText = '(buổi)';
          if (hEl) {
            hEl.innerText = String(highLoadCount);
            hEl.style.color = highLoadCount > 0 ? '#D97706' : '#0F172A';
          }
          if (pEl) pEl.innerText = avgPct + '%';
          if (dEl) dEl.innerText = totalCur + '/' + totalMax + ' chỗ';
        }

        function assignOverlapLanes(items) {
          const sorted = [...items].sort((a, b) => a.startMin - b.startMin || (b.durMin - a.durMin));
          const active = [];
          const groups = [];
          let currentGroup = [];

          sorted.forEach((item) => {
            for (let i = active.length - 1; i >= 0; i--) {
              if (active[i].endMin <= item.startMin) active.splice(i, 1);
            }
            if (active.length === 0 && currentGroup.length > 0) {
              groups.push(currentGroup);
              currentGroup = [];
            }
            const usedCols = new Set(active.map((a) => a.col));
            let col = 0;
            while (usedCols.has(col)) col++;
            item.col = col;
            active.push(item);
            currentGroup.push(item);
          });
          if (currentGroup.length > 0) groups.push(currentGroup);

          groups.forEach((grp) => {
            const maxCols = Math.max(...grp.map((x) => x.col)) + 1;
            grp.forEach((x) => { x.totalCols = maxCols; });
          });
          return sorted;
        }

        function showTimetableAlert(msg) {
          const el = document.getElementById('ttInlineAlert');
          const txt = document.getElementById('ttInlineAlertText');
          if (txt) txt.innerText = msg;
          if (el) el.classList.add('is-visible');
        }

        function hideTimetableAlert() {
          const el = document.getElementById('ttInlineAlert');
          if (el) el.classList.remove('is-visible');
        }
        window.hideTimetableAlert = hideTimetableAlert;

        function findSlotForMinute(slots, minVal) {
          const floored = Math.floor(minVal / 30) * 30;
          return slots.find((s) => s.type === 'slot' && s.slotMin === floored) || null;
        }

        function computeCurrentTimeLineTop(slots, refDate) {
          const d = refDate instanceof Date ? refDate : new Date();
          const nowTotalMin = d.getHours() * 60 + d.getMinutes();
          if (nowTotalMin < 360 || nowTotalMin >= 1320) {
            return null;
          }
          const nowSlot = findSlotForMinute(slots, nowTotalMin);
          if (nowSlot) {
            return nowSlot.top + ((nowTotalMin - nowSlot.slotMin) / 30) * nowSlot.height;
          }
          const collapsed = slots.find((s) => s.type === 'collapsed' && nowTotalMin >= s.slotMin && nowTotalMin < s.endMin);
          if (collapsed && collapsed.endMin > collapsed.slotMin) {
            return collapsed.top + ((nowTotalMin - collapsed.slotMin) / (collapsed.endMin - collapsed.slotMin)) * collapsed.height;
          }
          return null;
        }

        function renderTimetableGrid(revertScheduleId = null) {
          const headersEl = document.getElementById('ttDayHeaders');
          const bodyEl = document.getElementById('ttGridBody');
          if (!headersEl || !bodyEl) return;

          syncBranchCountUI();
          const filteredClasses = getFilteredClasses();
          updateSummaryMetrics(filteredClasses);

          const nowRef = new Date();
          const weekMeta = getCurrentWeekMeta(nowRef);
          const rangeKey = getSelectedTimeRangeKey();
          const rangeCfg = TIME_RANGE_CONFIG[rangeKey] || TIME_RANGE_CONFIG.all_day;
          const slots = getVisibleSlots(filteredClasses);

          const weekTitleEl = document.getElementById('ttWeekRangeTitle');
          const weekShiftEl = document.getElementById('ttWeekRangeShift');
          if (weekTitleEl) weekTitleEl.innerText = weekMeta.weekRangeLabel;
          if (weekShiftEl) weekShiftEl.innerText = rangeCfg.label;

          const emptyNoticeEl = document.getElementById('ttFilterEmptyNotice');
          const emptyNoticeTxt = document.getElementById('ttFilterEmptyNoticeText');
          const totalFilteredSessions = filteredClasses.reduce(
            (sum, c) => sum + (Array.isArray(c.schedules) ? c.schedules.length : 0),
            0
          );
          if (emptyNoticeEl) {
            if (totalFilteredSessions === 0) {
              if (emptyNoticeTxt) {
                emptyNoticeTxt.innerText = 'Không có lớp học nào trong khung giờ ' + rangeCfg.label + ' phù hợp với bộ lọc hiện tại.';
              }
              emptyNoticeEl.classList.add('is-visible');
            } else {
              emptyNoticeEl.classList.remove('is-visible');
            }
          }

          headersEl.innerHTML = '<div class="tt-corner-cell">Khung giờ</div>' +
            DAYS_ORDER.map((d) => {
              const meta = weekMeta.byDay[d];
              const stateCls = meta.isToday ? 'is-today' : (meta.isPast ? 'is-past' : 'is-future');
              const badgeHtml = meta.isToday ? '<span class="tt-today-badge">Hôm nay</span>' : '';
              return '<div class="tt-day-header-cell ' + stateCls + '" data-day="' + d + '" data-iso-date="' + meta.isoDate + '" data-day-state="' + meta.state + '">' +
                '<div class="tt-day-name-row"><span>' + DAY_LABELS[d] + '</span>' + badgeHtml + '</div>' +
                '<div class="tt-day-date-sub">' + meta.displayDate + '</div>' +
              '</div>';
            }).join('');

          const timeAxisHtml = '<div class="tt-time-axis">' +
            slots.map((s) => {
              if (s.type === 'collapsed') {
                return '<div class="tt-time-label-cell is-collapsed-band" title="Nhấn hàng này để mở rộng giờ thấp điểm 10:00 - 16:30">' + escapeHtml(s.label) + '</div>';
              }
              const isHour = s.slotMin % 60 === 0;
              return '<div class="tt-time-label-cell ' + (isHour ? 'is-hour-mark' : 'is-half-hour') + '">' + s.label + '</div>';
            }).join('') +
          '</div>';

          const sessionsByDay = {};
          DAYS_ORDER.forEach((d) => { sessionsByDay[d] = []; });

          filteredClasses.forEach((cls) => {
            (cls.schedules || []).forEach((sc) => {
              if (!sessionsByDay[sc.dayOfWeek]) return;
              const actualStartMin = toMinutes(sc.startTime);
              const actualEndMin = toMinutes(sc.endTime);
              const clampedStartMin = Math.max(rangeCfg.startMin, actualStartMin);
              const clampedEndMin = Math.min(rangeCfg.endMin, actualEndMin);
              if (clampedEndMin <= clampedStartMin) return;
              const startSlot = findSlotForMinute(slots, clampedStartMin);
              if (!startSlot) return;
              const exactOffsetRatio = (clampedStartMin % 30) / 30;
              const topPx = Math.round(startSlot.top + exactOffsetRatio * startSlot.height) + 2;
              const durMin = Math.max(30, actualEndMin - actualStartMin);
              const visualDurMin = Math.max(30, clampedEndMin - clampedStartMin);
              const durSlots = visualDurMin / 30;

              sessionsByDay[sc.dayOfWeek].push({
                cls,
                sc,
                startMin: clampedStartMin,
                endMin: clampedEndMin,
                durMin,
                visualDurMin,
                topPx,
                durationSlots: durSlots
              });
            });
          });

          const currentTimeLineTop = computeCurrentTimeLineTop(slots, nowRef);

          const collapsedSlot = slots.find((s) => s.type === 'collapsed');
          const offPeakOverlayHtml = collapsedSlot
            ? '<button type="button" class="tt-offpeak-bar" style="top: ' + collapsedSlot.top + 'px;" onclick="toggleOffPeakBand(true)">' +
                '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2">' +
                  '<polyline points="6 9 12 15 18 9"></polyline>' +
                '</svg>' +
                '<span>Khung giờ thấp điểm 10:00 - 16:30 (Không có lớp) - Bấm để mở rộng</span>' +
              '</button>'
            : '';

          const colsHtml = DAYS_ORDER.map((dayKey) => {
            const meta = weekMeta.byDay[dayKey];
            const colStateCls = meta.isToday ? 'is-today-col' : (meta.isPast ? 'is-past-col' : 'is-future-col');
            const slotRowsHtml = slots.map((s) => {
              if (s.type === 'collapsed') {
                return '<div class="tt-slot-cell is-collapsed-band"></div>';
              }
              const isHour = s.slotMin % 60 === 0;
              const clickableClass = window.__GS_IS_STAFF ? '' : 'is-clickable';
              return '<div class="tt-slot-cell ' + (isHour ? 'is-hour-mark' : 'is-half-hour') + ' ' + clickableClass + '" data-day="' + dayKey + '" data-time="' + s.label + '"></div>';
            }).join('');

            const laidOutCards = assignOverlapLanes(sessionsByDay[dayKey]);
            const cardsHtml = laidOutCards.map((item) => {
              const c = item.cls;
              const sc = item.sc;
              const pct = c.maxSlots > 0 ? Math.min(100, Math.round((c.currentSlots / c.maxSlots) * 100)) : 0;
              let statusCls = 'status-normal';
              let capCls = 'cap-normal';
              let capLabel = c.currentSlots + '/' + c.maxSlots;

              if (!c.isActive) {
                statusCls = 'status-paused';
                capCls = 'cap-paused';
                capLabel = 'Tạm ngưng';
              } else if (c.currentSlots >= c.maxSlots) {
                statusCls = 'status-full';
                capCls = 'cap-full';
                capLabel = c.currentSlots + '/' + c.maxSlots + ' Đầy';
              } else if (pct >= 80) {
                statusCls = 'status-warning';
                capCls = 'cap-warning';
              }

              const heightPx = Math.max(24, Math.round(item.durationSlots * SLOT_HEIGHT) - 4);
              const compactCls = item.durMin <= 30 ? 'is-compact-30' : '';
              let leftCalc = '3px';
              let widthCalc = 'calc(100% - 6px)';
              if (item.totalCols >= 2) {
                const n = item.totalCols;
                const k = item.col;
                const subPx = ((6 + (n - 1) * 4) / n).toFixed(2);
                const offsetPx = (3 + k * (4 - parseFloat(subPx))).toFixed(2);
                leftCalc = 'calc(' + ((k * 100) / n).toFixed(4) + '% + ' + offsetPx + 'px)';
                widthCalc = 'calc(' + (100 / n).toFixed(4) + '% - ' + subPx + 'px)';
              }
              const revertCls = (revertScheduleId && String(revertScheduleId) === String(sc.id)) ? 'is-reverting' : '';
              const dragAttr = window.__GS_IS_STAFF ? 'draggable="false"' : 'draggable="true"';
              const roleCls = window.__GS_IS_STAFF ? 'is-readonly' : 'is-draggable';
              const instName = sc.instructor || c.instructor;
              const roomName = sc.room || c.room;
              const timeDisplay = item.totalCols >= 2 ? (sc.startTime + '-' + sc.endTime) : (sc.startTime + ' - ' + sc.endTime);
              const tooltipFull = c.name + ' | Giờ học: ' + sc.startTime + ' - ' + sc.endTime + ' | HLV: ' + instName + ' | Phòng tập: ' + roomName + ' | Sĩ số: ' + c.currentSlots + '/' + c.maxSlots;

              return '<div class="tt-session-card ' + statusCls + ' ' + roleCls + ' ' + compactCls + ' ' + revertCls + '" ' +
                dragAttr + ' ' +
                'data-class-id="' + escapeHtml(c.id) + '" ' +
                'data-schedule-id="' + escapeHtml(sc.id) + '" ' +
                'data-day="' + escapeHtml(sc.dayOfWeek) + '" ' +
                'data-start="' + escapeHtml(sc.startTime) + '" ' +
                'data-end="' + escapeHtml(sc.endTime) + '" ' +
                'data-dur="' + item.durMin + '" ' +
                'title="' + escapeHtml(tooltipFull) + '" ' +
                'style="top: ' + item.topPx + 'px; height: ' + heightPx + 'px; left: ' + leftCalc + '; width: ' + widthCalc + ';">' +
                '<div class="tt-card-title">' + escapeHtml(c.name) + '</div>' +
                '<div class="tt-card-row1">' +
                  '<span class="tt-card-time">' + escapeHtml(timeDisplay) + '</span>' +
                  '<span class="tt-card-cap ' + capCls + '">' + escapeHtml(capLabel) + '</span>' +
                '</div>' +
                '<div class="tt-card-meta">' + escapeHtml(instName) + ' &bull; ' + escapeHtml(roomName) + '</div>' +
                (window.__GS_IS_STAFF ? '' : '<div class="tt-resize-handle" title="Kéo để thay đổi thời lượng buổi học"></div>') +
              '</div>';
            }).join('');

            const timeLineHtml = (meta.isToday && currentTimeLineTop !== null)
              ? '<div class="tt-current-time-line" style="top: ' + Math.round(currentTimeLineTop) + 'px;"><span class="tt-current-time-dot"></span></div>'
              : '';

            return '<div class="tt-day-col ' + colStateCls + '" data-day="' + dayKey + '" data-iso-date="' + meta.isoDate + '" data-display-date="' + meta.displayDate + '" data-day-state="' + meta.state + '">' +
              slotRowsHtml + timeLineHtml + cardsHtml +
            '</div>';
          }).join('');

          bodyEl.innerHTML = timeAxisHtml + colsHtml + offPeakOverlayHtml;
          bindGridInteractions(slots);
        }

        function renderClassListTable(animateRows = false) {
          const tbody = document.getElementById('classListTbody');
          if (!tbody) return;
          const filteredClasses = getFilteredClasses();
          const rangeCfg = TIME_RANGE_CONFIG[getSelectedTimeRangeKey()] || TIME_RANGE_CONFIG.all_day;
          updateSummaryMetrics(filteredClasses);
          if (filteredClasses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 32px; color: #64748B;">Không có lớp học nào trong khung giờ ' + escapeHtml(rangeCfg.label) + ' phù hợp với bộ lọc hiện tại.</td></tr>';
            const bar = document.querySelector('#classListSection .table-pagination-footer');
            if (bar) bar.innerHTML = '';
            return;
          }

          tbody.innerHTML = filteredClasses.map((c) => {
            const current = c.currentSlots || 0;
            const max = c.maxSlots || 25;
            const pct = Math.min(100, Math.round((current / max) * 100));
            const barColor = pct >= 100 ? '#DC2626' : (pct >= 80 ? '#D97706' : '#0088FF');
            const dotColor = c.isActive ? '#16A34A' : '#94A3B8';
            const actionCell = window.__GS_IS_STAFF
              ? '<span style="font-size: 11.5px; color: #94A3B8; font-weight: 500;">Chỉ xem</span>'
              : '<div class="btn-action-group" style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px;">' +
                  '<button type="button" class="btn-icon edit" title="Chỉnh sửa" onclick="openEditClassModal(\\'' + escapeHtml(c.id) + '\\')">' +
                    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>' +
                  '</button>' +
                  '<button type="button" class="btn-icon delete" title="Xóa lớp học" onclick="deleteClassPrompt(\\'' + escapeHtml(c.id) + '\\', \\'' + escapeHtml(c.name) + '\\')">' +
                    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>' +
                  '</button>' +
                '</div>';

            return '<tr>' +
              '<td><strong>' + escapeHtml(c.name) + '</strong><div style="font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; margin-top: 2px;">' + escapeHtml(c.code) + '</div></td>' +
              '<td><div style="font-weight: 600; color: #1E293B;">' + escapeHtml(c.instructor) + '</div><div style="font-size: 11px; color: var(--text-dim); margin-top: 2px;">' + escapeHtml(c.room || 'Studio 01') + ' &bull; ' + escapeHtml(c.branch || '') + '</div></td>' +
              '<td style="font-size: 12px; color: var(--text-dim);">' + escapeHtml(c.schedule || '') + '</td>' +
              '<td><div style="min-width: 120px;"><div style="display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 12px; font-variant-numeric: tabular-nums;"><span style="font-weight: 700; color: ' + barColor + ';">' + current + '/' + max + (current >= max ? ' Đầy' : '') + '</span><span style="font-size: 11px; font-weight: 700; color: ' + barColor + ';">' + pct + '%</span></div><div style="width: 100%; height: 6px; background: #E2E8F0; border-radius: 999px; overflow: hidden;"><div style="width: ' + pct + '%; height: 100%; background: ' + barColor + ';"></div></div></div></td>' +
              '<td><span class="tt-status-plain"><span class="tt-status-dot" style="background: ' + dotColor + ';"></span>' + (c.isActive ? 'Đang mở đăng ký' : 'Tạm ngưng') + '</span></td>' +
              '<td style="text-align: right; white-space: nowrap;">' + actionCell + '</td>' +
            '</tr>';
          }).join('');

          if (typeof initTablePagination === 'function') {
            initTablePagination('#classTable', 5, 'lớp học');
          }
          if (animateRows) {
            animateClassListRows();
          }
        }

        function switchClassViewMode(mode) {
          const nextMode = mode === 'list' ? 'list' : 'grid';
          const modeChanged = activeViewMode !== nextMode;
          activeViewMode = nextMode;
          const segEl = document.getElementById('ttViewSegment');
          const gridEl = document.getElementById('timetableGridView');
          const listEl = document.getElementById('classListSection');
          if (segEl) {
            segEl.classList.toggle('is-list-mode', activeViewMode === 'list');
          }
          document.querySelectorAll('#ttViewSegment .tt-seg-btn').forEach((btn) => {
            const isAct = btn.getAttribute('data-view') === activeViewMode;
            btn.classList.toggle('is-active', isAct);
            if (typeof btn.setAttribute === 'function') {
              btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
            }
          });
          if (activeViewMode === 'list') {
            if (gridEl) gridEl.classList.add('is-hidden');
            if (listEl) listEl.classList.remove('is-hidden');
            renderClassListTable(true);
            if (modeChanged) playSmoothTransition(listEl);
          } else {
            if (listEl) listEl.classList.add('is-hidden');
            if (gridEl) gridEl.classList.remove('is-hidden');
            renderTimetableGrid();
            if (modeChanged) playSmoothTransition(gridEl);
          }
        }
        window.switchClassViewMode = switchClassViewMode;

        function computeTargetSlotFromDrop(colEl, clientY, slots, dragCtx) {
          const rect = colEl.getBoundingClientRect();
          const relY = Math.max(0, clientY - rect.top - (dragCtx.offsetY || 8));
          const realSlots = slots.filter((s) => s.type === 'slot');
          if (realSlots.length === 0) {
            return { topPx: 2, durSlots: 2, startMin: 360, endMin: 420, startTime: '06:00', endTime: '07:00' };
          }

          let chosen = realSlots[0];
          let minDiff = Infinity;
          realSlots.forEach((s) => {
            const diff = Math.abs(relY - s.top);
            if (diff < minDiff) {
              minDiff = diff;
              chosen = s;
            }
          });

          const durSlots = Math.max(1, Math.round(dragCtx.durMin / 30));
          const minGridStart = realSlots[0].slotMin;
          const maxGridEnd = realSlots[realSlots.length - 1].endMin;
          let startMin = chosen.slotMin;
          let endMin = startMin + dragCtx.durMin;
          if (endMin > maxGridEnd) {
            endMin = maxGridEnd;
            startMin = Math.max(minGridStart, endMin - dragCtx.durMin);
          }

          const hasCollapsed = slots.some((s) => s.type === 'collapsed');
          if (hasCollapsed && startMin < OFF_PEAK_START_MIN && endMin > OFF_PEAK_START_MIN) {
            startMin = OFF_PEAK_START_MIN - dragCtx.durMin;
            endMin = OFF_PEAK_START_MIN;
          }
          const matchedStart = findSlotForMinute(slots, startMin) || chosen;

          return {
            topPx: matchedStart.top + 2,
            durSlots,
            startMin,
            endMin,
            startTime: minutesToHHMM(startMin),
            endTime: minutesToHHMM(endMin)
          };
        }

        function clearDropPreviews() {
          document.querySelectorAll('.tt-drop-preview').forEach((el) => el.remove());
        }

        async function syncAllClassesFromMysql() {
          try {
            const res = await fetch('/api/classes', { cache: 'no-store' });
            let result = null;
            try { result = await res.json(); } catch (_) { result = null; }
            if (res.status === 503) {
              const dbMsg = (result && result.message) || 'Không thể tải danh sách lớp học từ Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
              showTimetableAlert(dbMsg);
              showToast(dbMsg, 'error');
              return;
            }
            if (!res.ok || !result || !result.success) {
              const errMsg = (result && result.message) || 'Không thể tải danh sách lớp học. Vui lòng thử tải lại trang.';
              showTimetableAlert(errMsg);
              showToast(errMsg, 'error');
              return;
            }
            if (Array.isArray(result.data)) {
              window.__GS_CLASSES = normalizeClientClasses(result.data);
              if (Array.isArray(result.branches)) {
                window.__GS_BRANCHES = result.branches;
              }
              syncBranchCountUI(window.__GS_BRANCHES);
              refreshInstructorFilterOptions();
              renderTimetableGrid();
              renderClassListTable(activeViewMode === 'list');
            }
          } catch (_) {
            const netMsg = 'Không thể tải danh sách lớp học từ Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
            showTimetableAlert(netMsg);
            showToast(netMsg, 'error');
          }
        }

        function normalizeClientClasses(list) {
          return (list || []).map((c) => ({
            ...c,
            currentSlots: Number(c.currentSlots || 0),
            maxSlots: Number(c.maxSlots || 25),
            schedules: Array.isArray(c.schedules) ? c.schedules : [],
            isActive: c.isActive !== false
          }));
        }

        async function persistScheduleChange(classId, scheduleId, payload, okMsg, backupOverride) {
          const clsObj = (window.__GS_CLASSES || []).find((c) => String(c.id) === String(classId));
          const scObj = clsObj && Array.isArray(clsObj.schedules)
            ? clsObj.schedules.find((s) => String(s.id) === String(scheduleId))
            : null;
          const backup = backupOverride
            ? {
                dayOfWeek: backupOverride.dayOfWeek,
                dayLabel: DAY_LABELS[backupOverride.dayOfWeek] || backupOverride.dayOfWeek,
                startTime: backupOverride.startTime,
                endTime: backupOverride.endTime
              }
            : (scObj
                ? {
                    dayOfWeek: scObj.dayOfWeek,
                    dayLabel: scObj.dayLabel,
                    startTime: scObj.startTime,
                    endTime: scObj.endTime
                  }
                : null);

          function restoreFromBackup() {
            if (scObj && backup) {
              scObj.dayOfWeek = backup.dayOfWeek;
              scObj.dayLabel = backup.dayLabel;
              scObj.startTime = backup.startTime;
              scObj.endTime = backup.endTime;
            }
          }

          hideTimetableAlert();
          try {
            const res = await fetch('/api/classes/' + encodeURIComponent(classId) + '/schedules/' + encodeURIComponent(scheduleId), {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            let result = null;
            try { result = await res.json(); } catch (_) { result = null; }

            if (res.status === 503 || !result) {
              restoreFromBackup();
              const offlineMsg = (result && result.message) || 'Không thể lưu thay đổi lịch vào Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
              renderTimetableGrid(scheduleId);
              showTimetableAlert(offlineMsg);
              showToast(offlineMsg, 'error');
              return;
            }
            if (!res.ok || !result.success) {
              restoreFromBackup();
              const errMsg = result.message || 'Không thể cập nhật lịch buổi học.';
              renderTimetableGrid(scheduleId);
              showTimetableAlert(errMsg);
              showToast(errMsg, 'error');
              return;
            }

            if (clsObj && result.data) {
              clsObj.schedule = result.data.schedule;
              clsObj.timeSlot = result.data.timeSlot;
              clsObj.shift = result.data.shift;
              if (Array.isArray(result.data.schedules)) {
                clsObj.schedules = result.data.schedules;
              }
            }
            renderTimetableGrid();
            renderClassListTable();
            showToast(okMsg || result.message || 'Đã cập nhật lịch học thành công!', 'success');
          } catch (err) {
            restoreFromBackup();
            const netMsg = 'Không thể lưu thay đổi lịch vào Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
            renderTimetableGrid(scheduleId);
            showTimetableAlert(netMsg);
            showToast(netMsg, 'error');
          }
        }

        function bindGridInteractions(slots) {
          const cards = document.querySelectorAll('.tt-session-card');
          cards.forEach((card) => {
            card.addEventListener('click', (e) => {
              if (e.target.closest('.tt-resize-handle')) return;
              if (dragContext && dragContext.didDrag) return;
              const classId = card.getAttribute('data-class-id');
              const scheduleId = card.getAttribute('data-schedule-id');
              openEditClassModal(classId, scheduleId);
            });

            if (window.__GS_IS_STAFF) return;

            card.addEventListener('dragstart', (e) => {
              const rect = card.getBoundingClientRect();
              dragContext = {
                classId: card.getAttribute('data-class-id'),
                scheduleId: card.getAttribute('data-schedule-id'),
                origDay: card.getAttribute('data-day'),
                origStart: card.getAttribute('data-start'),
                origEnd: card.getAttribute('data-end'),
                durMin: Number(card.getAttribute('data-dur')) || 60,
                offsetY: e.clientY - rect.top,
                didDrag: true
              };
              card.classList.add('is-dragging');
              if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', dragContext.scheduleId);
              }
            });

            card.addEventListener('dragend', () => {
              card.classList.remove('is-dragging');
              clearDropPreviews();
              setTimeout(() => { dragContext = null; }, 40);
            });

            const resizeHandle = card.querySelector('.tt-resize-handle');
            if (resizeHandle) {
              resizeHandle.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                e.preventDefault();
                const startY = e.clientY;
                const origHeight = card.offsetHeight;
                const startMin = toMinutes(card.getAttribute('data-start'));
                const origDur = Number(card.getAttribute('data-dur')) || 60;
                const timeSpan = card.querySelector('.tt-card-time');
                card.setAttribute('draggable', 'false');
                resizeContext = {
                  card,
                  classId: card.getAttribute('data-class-id'),
                  scheduleId: card.getAttribute('data-schedule-id'),
                  dayOfWeek: card.getAttribute('data-day'),
                  startTime: card.getAttribute('data-start'),
                  origEndTime: card.getAttribute('data-end'),
                  startMin,
                  origDur,
                  newEndTime: card.getAttribute('data-end')
                };

                const onMouseMove = (moveEvt) => {
                  if (!resizeContext) return;
                  const deltaY = moveEvt.clientY - startY;
                  const deltaSlots = Math.round(deltaY / SLOT_HEIGHT);
                  const nextDur = Math.max(30, origDur + deltaSlots * 30);
                  const hasCollapsedNow = slots.some((s) => s.type === 'collapsed');
                  const rangeCfgNow = TIME_RANGE_CONFIG[getSelectedTimeRangeKey()] || TIME_RANGE_CONFIG.all_day;
                  const maxAllowedEnd = (hasCollapsedNow && startMin < OFF_PEAK_START_MIN)
                    ? OFF_PEAK_START_MIN
                    : rangeCfgNow.endMin;
                  let nextEndMin = Math.min(maxAllowedEnd, startMin + nextDur);
                  if (nextEndMin - startMin < 30) nextEndMin = startMin + 30;
                  const nextEndStr = minutesToHHMM(nextEndMin);
                  resizeContext.newEndTime = nextEndStr;
                  const snappedHeight = Math.max(24, Math.round(((nextEndMin - startMin) / 30) * SLOT_HEIGHT) - 4);
                  card.style.height = snappedHeight + 'px';
                  card.classList.toggle('is-compact-30', (nextEndMin - startMin) <= 30);
                  if (timeSpan) {
                    timeSpan.innerText = resizeContext.startTime + ' - ' + nextEndStr;
                  }
                };

                const onMouseUp = () => {
                  document.removeEventListener('mousemove', onMouseMove);
                  document.removeEventListener('mouseup', onMouseUp);
                  card.setAttribute('draggable', 'true');
                  if (!resizeContext) return;
                  const ctx = resizeContext;
                  resizeContext = null;
                  if (ctx.newEndTime && ctx.newEndTime !== ctx.origEndTime) {
                    persistScheduleChange(
                      ctx.classId,
                      ctx.scheduleId,
                      { dayOfWeek: ctx.dayOfWeek, startTime: ctx.startTime, endTime: ctx.newEndTime },
                      'Đã đổi thời lượng sang ' + ctx.startTime + ' - ' + ctx.newEndTime + '!'
                    );
                  } else {
                    card.style.height = origHeight + 'px';
                    card.classList.toggle('is-compact-30', origDur <= 30);
                  }
                };

                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
              });
            }
          });

          if (window.__GS_IS_STAFF) return;

          document.querySelectorAll('.tt-day-col').forEach((colEl) => {
            colEl.addEventListener('dragover', (e) => {
              if (!dragContext) return;
              e.preventDefault();
              const targetDay = colEl.getAttribute('data-day');
              const targetIso = colEl.getAttribute('data-iso-date') || '';
              const targetDisp = colEl.getAttribute('data-display-date') || '';
              const dayState = colEl.getAttribute('data-day-state') || '';
              const isPastCol = dayState === 'past' || (targetIso && targetIso < formatLocalIsoDate(new Date()));
              if (e.dataTransfer) e.dataTransfer.dropEffect = isPastCol ? 'none' : 'move';
              const calc = computeTargetSlotFromDrop(colEl, e.clientY, slots, dragContext);

              clearDropPreviews();
              const preview = document.createElement('div');
              preview.className = 'tt-drop-preview' + (isPastCol ? ' is-blocked-past' : '');
              preview.style.top = calc.topPx + 'px';
              preview.style.height = Math.max(24, Math.round(calc.durSlots * SLOT_HEIGHT) - 4) + 'px';
              if (isPastCol) {
                const dayText = (DAY_LABELS[targetDay] || targetDay) + (targetDisp ? ' ' + targetDisp : '');
                preview.innerHTML = '<span class="tt-drop-preview-label">Không thể xếp vào ngày đã qua (' + escapeHtml(dayText) + ')</span>';
              } else {
                preview.innerHTML = '<span class="tt-drop-preview-label">Chuyển tới: ' + (DAY_LABELS[targetDay] || targetDay) + ' &bull; ' + calc.startTime + ' - ' + calc.endTime + '</span>';
              }
              colEl.appendChild(preview);
            });

            colEl.addEventListener('drop', (e) => {
              if (!dragContext) return;
              e.preventDefault();
              clearDropPreviews();
              const targetDay = colEl.getAttribute('data-day');
              const targetIso = colEl.getAttribute('data-iso-date') || '';
              const targetDisp = colEl.getAttribute('data-display-date') || '';
              const targetState = colEl.getAttribute('data-day-state') || '';
              const todayIsoNow = formatLocalIsoDate(new Date());
              const ctx = dragContext;
              dragContext = null;

              if (targetState === 'past' || (targetIso && targetIso < todayIsoNow)) {
                const dayText = (DAY_LABELS[targetDay] || targetDay) + (targetDisp ? ' ' + targetDisp : '');
                const pastErrMsg = 'Không thể dời buổi học sang ngày đã qua (' + dayText + '). Vui lòng chọn hôm nay hoặc ngày sắp tới.';
                renderTimetableGrid(ctx.scheduleId);
                showTimetableAlert(pastErrMsg);
                showToast(pastErrMsg, 'error');
                return;
              }

              const calc = computeTargetSlotFromDrop(colEl, e.clientY, slots, ctx);

              if (targetDay === ctx.origDay && calc.startTime === ctx.origStart && calc.endTime === ctx.origEnd) {
                return;
              }

              const origBackup = {
                dayOfWeek: ctx.origDay,
                startTime: ctx.origStart,
                endTime: ctx.origEnd
              };

              const clsObj = (window.__GS_CLASSES || []).find((c) => String(c.id) === String(ctx.classId));
              const scObj = clsObj && Array.isArray(clsObj.schedules)
                ? clsObj.schedules.find((s) => String(s.id) === String(ctx.scheduleId))
                : null;
              if (scObj) {
                scObj.dayOfWeek = targetDay;
                scObj.dayLabel = DAY_LABELS[targetDay] || targetDay;
                scObj.startTime = calc.startTime;
                scObj.endTime = calc.endTime;
              }
              renderTimetableGrid();

              persistScheduleChange(
                ctx.classId,
                ctx.scheduleId,
                { dayOfWeek: targetDay, startTime: calc.startTime, endTime: calc.endTime },
                'Đã dời buổi học sang ' + (DAY_LABELS[targetDay] || targetDay) + ' (' + calc.startTime + ' - ' + calc.endTime + ')',
                origBackup
              );
            });
          });

          document.querySelectorAll('.tt-slot-cell.is-clickable').forEach((cell) => {
            cell.addEventListener('click', (e) => {
              if (e.target.closest('.tt-session-card')) return;
              const dayOfWeek = cell.getAttribute('data-day');
              const startTime = cell.getAttribute('data-time');
              const startMin = toMinutes(startTime);
              const rangeCfgNow = TIME_RANGE_CONFIG[getSelectedTimeRangeKey()] || TIME_RANGE_CONFIG.all_day;
              const endTime = minutesToHHMM(Math.min(rangeCfgNow.endMin, startMin + 60));
              const selectedBranchId = document.getElementById('ttFilterBranch')?.value || 'all';
              const branchMatch = (window.__GS_BRANCHES || []).find((b) => String(b.id) === String(selectedBranchId));
              openAddClassModal({
                dayOfWeek,
                startTime,
                endTime,
                branch: branchMatch ? branchMatch.name : ''
              });
            });
          });
        }

        function buildTimeOptionsHtml(selectedVal) {
          const opts = [];
          for (let m = 0; m <= 1440; m += 30) {
            const val = minutesToHHMM(m);
            opts.push('<option value="' + val + '"' + (val === selectedVal ? ' selected' : '') + '>' + val + '</option>');
          }
          return opts.join('');
        }

        function addSessionBuilderRow(dayOfWeek = 'mon', startTime = '06:00', endTime = '07:00', highlight = false, scheduleId = '') {
          const container = document.getElementById('classSessionsBuilder');
          if (!container) return;
          const row = document.createElement('div');
          row.className = 'tt-session-row';
          row.dataset.scheduleId = scheduleId || '';
          if (highlight) {
            row.style.background = '#EBF5FF';
            row.style.padding = '4px';
            row.style.borderRadius = '8px';
            row.style.border = '1px solid #BAE6FD';
          }
          const disAttr = window.__GS_IS_STAFF ? ' disabled' : '';
          row.innerHTML =
            '<select class="form-select tt-row-day"' + disAttr + '>' +
              DAYS_ORDER.map((d) => '<option value="' + d + '"' + (d === dayOfWeek ? ' selected' : '') + '>' + DAY_LABELS[d] + '</option>').join('') +
            '</select>' +
            '<select class="form-select tt-row-start"' + disAttr + '>' + buildTimeOptionsHtml(startTime) + '</select>' +
            '<span class="tt-session-sep">-</span>' +
            '<select class="form-select tt-row-end"' + disAttr + '>' + buildTimeOptionsHtml(endTime) + '</select>' +
            (window.__GS_IS_STAFF
              ? '<span></span>'
              : '<button type="button" class="tt-session-delete-btn" title="Xóa buổi học này" onclick="handleDeleteSessionRow(this)">Xóa</button>');
          container.appendChild(row);
        }
        window.addSessionBuilderRow = addSessionBuilderRow;

        function renderModalSessionsFromArray(schedules, activeScheduleId = '') {
          const container = document.getElementById('classSessionsBuilder');
          if (!container) return;
          container.innerHTML = '';
          const list = Array.isArray(schedules) ? schedules : [];
          if (list.length > 0) {
            list.forEach((sc) => {
              addSessionBuilderRow(
                sc.dayOfWeek,
                sc.startTime,
                sc.endTime,
                Boolean(activeScheduleId && String(sc.id) === String(activeScheduleId)),
                sc.id || ''
              );
            });
          } else {
            addSessionBuilderRow('mon', '06:00', '07:00', false, '');
          }
        }

        function handleDeleteSessionRow(btn) {
          if (window.__GS_IS_STAFF) return;
          const container = document.getElementById('classSessionsBuilder');
          const row = btn ? btn.closest('.tt-session-row') : null;
          if (!container || !row) return;

          const classId = document.getElementById('classIdField').value;
          const scheduleId = row.dataset.scheduleId || '';
          const className = document.getElementById('className').value.trim();
          const dayKey = row.querySelector('.tt-row-day')?.value || 'mon';
          const dayLabel = DAY_LABELS[dayKey] || dayKey;
          const startTime = row.querySelector('.tt-row-start')?.value || '06:00';
          const endTime = row.querySelector('.tt-row-end')?.value || '07:00';

          if (!classId || !scheduleId) {
            if (container.querySelectorAll('.tt-session-row').length <= 1) {
              setFieldError('classSessions', 'Lớp học cần có ít nhất 1 buổi trong tuần.');
              return;
            }
            row.remove();
            return;
          }

          const persistedRows = Array.from(container.querySelectorAll('.tt-session-row')).filter((r) => Boolean(r.dataset.scheduleId));
          const confirmMsg = persistedRows.length <= 1
            ? 'Xác nhận xóa buổi học ' + dayLabel + ' (' + startTime + ' - ' + endTime + ') khỏi lớp này? Lưu ý: Đây là buổi học duy nhất còn lại nên xóa buổi cuối cùng sẽ xóa luôn cả lớp học ' + className + '.'
            : 'Xác nhận xóa buổi học ' + dayLabel + ' (' + startTime + ' - ' + endTime + ') khỏi lớp này?';

          openConfirmModal('Xác nhận xóa buổi học', confirmMsg, async () => {
            try {
              const res = await fetch('/api/classes/' + encodeURIComponent(classId) + '/schedules/' + encodeURIComponent(scheduleId), {
                method: 'DELETE'
              });
              let result = null;
              try { result = await res.json(); } catch (_) { result = null; }

              if (res.status === 503 || !result) {
                const offlineMsg = (result && result.message) || 'Không thể xóa buổi học trong Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
                setFieldError('classSessions', offlineMsg);
                showToast(offlineMsg, 'error');
                return;
              }
              if (!res.ok || !result.success) {
                const errMsg = result.message || 'Không thể xóa buổi học khỏi MySQL.';
                setFieldError('classSessions', errMsg);
                showToast(errMsg, 'error');
                return;
              }

              if (result.deletedClass) {
                window.__GS_CLASSES = (window.__GS_CLASSES || []).filter((x) => String(x.id) !== String(classId));
                closeClassModal();
              } else if (result.data) {
                const idx = (window.__GS_CLASSES || []).findIndex((x) => String(x.id) === String(classId));
                if (idx >= 0) {
                  window.__GS_CLASSES[idx] = result.data;
                }
                const draftRows = Array.from(container.querySelectorAll('.tt-session-row'))
                  .filter((r) => !r.dataset.scheduleId)
                  .map((r) => ({
                    dayOfWeek: r.querySelector('.tt-row-day').value,
                    startTime: r.querySelector('.tt-row-start').value,
                    endTime: r.querySelector('.tt-row-end').value
                  }));
                renderModalSessionsFromArray(result.data.schedules || []);
                draftRows.forEach((d) => addSessionBuilderRow(d.dayOfWeek, d.startTime, d.endTime, false, ''));
                clearAllClassFieldErrors();
              }

              refreshInstructorFilterOptions();
              renderTimetableGrid();
              renderClassListTable();
              showToast(result.message || 'Đã xóa buổi học thành công!', 'success');
            } catch (err) {
              const netMsg = 'Không thể xóa buổi học trong Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
              setFieldError('classSessions', netMsg);
              showToast(netMsg, 'error');
            }
          });
        }
        window.handleDeleteSessionRow = handleDeleteSessionRow;

        function clearAllClassFieldErrors() {
          const banner = document.getElementById('classFormErrorBanner');
          if (banner) banner.style.display = 'none';
          ['className', 'classInstructor', 'classRoom', 'classBranch', 'classMaxSlots', 'classSessions'].forEach((id) => {
            const errEl = document.getElementById('err_' + id);
            if (errEl) {
              errEl.innerText = '';
              errEl.classList.remove('is-visible');
            }
            const inpEl = document.getElementById(id);
            if (inpEl) inpEl.classList.remove('is-field-invalid');
          });
        }

        function setFieldError(fieldKey, msg) {
          const errEl = document.getElementById('err_' + fieldKey);
          const inpEl = document.getElementById(fieldKey);
          if (errEl) {
            errEl.innerText = msg;
            errEl.classList.add('is-visible');
          }
          if (inpEl) inpEl.classList.add('is-field-invalid');
          const errTxt = document.getElementById('classFormErrorText');
          const banner = document.getElementById('classFormErrorBanner');
          if (errTxt) errTxt.innerText = msg;
          if (banner) banner.style.display = 'flex';
        }

        function setModalReadOnlyState(readOnly) {
          ['className', 'classInstructor', 'classRoom', 'classBranch', 'classMaxSlots', 'classIsActive'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.disabled = Boolean(readOnly);
          });
          const addBtn = document.getElementById('btnAddSessionRow');
          const subBtn = document.getElementById('classSubmitBtn');
          if (addBtn) addBtn.style.display = readOnly ? 'none' : 'inline-flex';
          if (subBtn) subBtn.style.display = readOnly ? 'none' : 'inline-flex';
        }

        function fillModalWithClassData(c, activeScheduleId = '') {
          document.getElementById('classIdField').value = c.id;
          document.getElementById('classActiveScheduleId').value = activeScheduleId || '';
          document.getElementById('className').value = c.name || '';
          document.getElementById('classInstructor').value = c.instructor || '';
          document.getElementById('classRoom').value = c.room || 'Studio 01';
          document.getElementById('classMaxSlots').value = c.maxSlots || 25;
          document.getElementById('classIsActive').value = c.isActive === false ? '0' : '1';
          if (c.branch) document.getElementById('classBranch').value = c.branch;
          renderModalSessionsFromArray(c.schedules || [], activeScheduleId);
        }

        function openAddClassModal(prefill = null) {
          if (window.__GS_IS_STAFF) return;
          clearAllClassFieldErrors();
          setModalReadOnlyState(false);

          const modalEl = document.getElementById('classModal');
          if (modalEl) modalEl.dataset.activeClassId = '';

          document.getElementById('classModalTitle').innerText = 'Mở lớp học mới';
          document.getElementById('classIdField').value = '';
          document.getElementById('classActiveScheduleId').value = '';
          document.getElementById('className').value = '';
          document.getElementById('classInstructor').value = '';
          document.getElementById('classRoom').value = 'Studio Yoga 01';
          document.getElementById('classMaxSlots').value = '25';
          document.getElementById('classIsActive').value = '1';

          const branchEl = document.getElementById('classBranch');
          if (prefill && prefill.branch && branchEl) {
            branchEl.value = prefill.branch;
          }

          const container = document.getElementById('classSessionsBuilder');
          if (container) {
            container.innerHTML = '';
            if (prefill && prefill.dayOfWeek && prefill.startTime) {
              addSessionBuilderRow(prefill.dayOfWeek, prefill.startTime, prefill.endTime || minutesToHHMM(toMinutes(prefill.startTime) + 60), true, '');
            } else {
              addSessionBuilderRow('mon', '06:00', '07:00', false, '');
              addSessionBuilderRow('wed', '06:00', '07:00', false, '');
              addSessionBuilderRow('fri', '06:00', '07:00', false, '');
            }
          }

          document.getElementById('btnDeleteWholeClass').style.display = 'none';
          document.getElementById('classSubmitBtn').innerText = 'Tạo lớp mới';
          openModal('classModal');
        }
        window.openAddClassModal = openAddClassModal;

        async function openEditClassModal(classOrId, activeScheduleId = '') {
          const targetId = typeof classOrId === 'string' ? classOrId : (classOrId && classOrId.id);
          const cached = typeof classOrId === 'string'
            ? (window.__GS_CLASSES || []).find((item) => String(item.id) === String(targetId))
            : classOrId;
          if (!targetId) return;

          clearAllClassFieldErrors();
          setModalReadOnlyState(window.__GS_IS_STAFF);

          const modalEl = document.getElementById('classModal');
          if (modalEl) modalEl.dataset.activeClassId = String(targetId);

          document.getElementById('classModalTitle').innerText = window.__GS_IS_STAFF
            ? 'Chi tiết lớp học & Thời khóa biểu'
            : 'Chỉnh sửa thông tin & Lịch lớp học';

          if (cached) {
            fillModalWithClassData(cached, activeScheduleId);
          }

          const delWholeBtn = document.getElementById('btnDeleteWholeClass');
          if (delWholeBtn) {
            delWholeBtn.style.display = window.__GS_IS_STAFF ? 'none' : 'inline-flex';
          }
          document.getElementById('classSubmitBtn').innerText = 'Lưu thay đổi';
          openModal('classModal');

          try {
            const res = await fetch('/api/classes/' + encodeURIComponent(targetId), { cache: 'no-store' });
            let result = null;
            try { result = await res.json(); } catch (_) { result = null; }
            if (res.status === 503 || !result) {
              setFieldError('classSessions', (result && result.message) || 'Không thể đồng bộ dữ liệu lớp từ Cơ sở dữ liệu MySQL.');
              return;
            }
            if (!res.ok || !result.success || !result.data) {
              setFieldError('classSessions', (result && result.message) || 'Không tìm thấy dữ liệu lớp học trong MySQL.');
              return;
            }
            if (modalEl && modalEl.dataset.activeClassId !== String(targetId)) return;

            const idx = (window.__GS_CLASSES || []).findIndex((x) => String(x.id) === String(targetId));
            if (idx >= 0) window.__GS_CLASSES[idx] = result.data;
            else window.__GS_CLASSES.push(result.data);

            fillModalWithClassData(result.data, activeScheduleId);
            renderTimetableGrid();
            renderClassListTable();
          } catch (_) {
            setFieldError('classSessions', 'Không thể kết nối Cơ sở dữ liệu MySQL để đồng bộ chi tiết lớp.');
          }
        }
        window.openEditClassModal = openEditClassModal;

        function closeClassModal() {
          const modalEl = document.getElementById('classModal');
          if (modalEl) modalEl.dataset.activeClassId = '';
          closeModal('classModal');
        }
        window.closeClassModal = closeClassModal;

        function collectSessionsFromModal() {
          const rows = Array.from(document.querySelectorAll('#classSessionsBuilder .tt-session-row'));
          return rows.map((row) => ({
            dayOfWeek: row.querySelector('.tt-row-day').value,
            startTime: row.querySelector('.tt-row-start').value,
            endTime: row.querySelector('.tt-row-end').value
          }));
        }

        async function handleClassFormSubmit(e) {
          e.preventDefault();
          if (window.__GS_IS_STAFF) return;
          clearAllClassFieldErrors();

          const id = document.getElementById('classIdField').value;
          const name = document.getElementById('className').value.trim();
          const instructor = document.getElementById('classInstructor').value.trim();
          const room = document.getElementById('classRoom').value.trim();
          const branch = document.getElementById('classBranch').value;
          const maxSlots = document.getElementById('classMaxSlots').value;
          const isActive = document.getElementById('classIsActive').value === '1';
          const sessions = collectSessionsFromModal();

          let hasErr = false;
          if (!name) {
            setFieldError('className', 'Vui lòng nhập tên lớp học.');
            hasErr = true;
          }
          if (!instructor) {
            setFieldError('classInstructor', 'Vui lòng nhập Huấn luyện viên phụ trách.');
            hasErr = true;
          }
          if (!room) {
            setFieldError('classRoom', 'Vui lòng nhập tên phòng tập / Studio.');
            hasErr = true;
          }
          const numSlots = Number(maxSlots);
          if (isNaN(numSlots) || numSlots <= 0) {
            setFieldError('classMaxSlots', 'Sĩ số tối đa phải lớn hơn 0.');
            hasErr = true;
          }
          if (!sessions.length) {
            setFieldError('classSessions', 'Vui lòng chọn ít nhất một buổi học trong tuần.');
            hasErr = true;
          } else {
            for (const s of sessions) {
              const sm = toMinutes(s.startTime);
              const em = toMinutes(s.endTime);
              if (em <= sm) {
                setFieldError('classSessions', 'Giờ kết thúc (' + s.endTime + ') phải lớn hơn giờ bắt đầu (' + s.startTime + ').');
                hasErr = true;
                break;
              }
              if (em - sm < 30) {
                setFieldError('classSessions', 'Thời lượng mỗi buổi học tối thiểu là 30 phút.');
                hasErr = true;
                break;
              }
            }
          }
          if (hasErr) return;

          const submitBtn = document.getElementById('classSubmitBtn');
          submitBtn.disabled = true;
          try {
            const url = id ? '/api/classes/' + encodeURIComponent(id) : '/api/classes';
            const method = id ? 'PUT' : 'POST';
            const res = await fetch(url, {
              method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, instructor, room, branch, maxSlots: numSlots, isActive, sessions })
            });
            let result = null;
            try { result = await res.json(); } catch (_) { result = null; }

            if (res.status === 503 || !result) {
              const offlineMsg = (result && result.message) || 'Không thể lưu thay đổi lớp học vào Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
              setFieldError('classSessions', offlineMsg);
              showToast(offlineMsg, 'error');
              return;
            }
            if (!res.ok || !result.success) {
              const fieldMap = {
                name: 'className',
                instructor: 'classInstructor',
                room: 'classRoom',
                branch: 'classBranch',
                maxSlots: 'classMaxSlots',
                endTime: 'classSessions',
                sessions: 'classSessions'
              };
              const targetField = fieldMap[result.field] || 'classSessions';
              setFieldError(targetField, result.message || 'Không thể lưu lớp học.');
              showToast(result.message || 'Không thể lưu lớp học.', 'error');
              return;
            }

            if (result.data) {
              if (id) {
                const idx = (window.__GS_CLASSES || []).findIndex((x) => String(x.id) === String(id));
                if (idx >= 0) window.__GS_CLASSES[idx] = result.data;
              } else {
                window.__GS_CLASSES.push(result.data);
              }
            }
            refreshInstructorFilterOptions();
            renderTimetableGrid();
            renderClassListTable();
            closeClassModal();
            showToast(result.message || 'Đã lưu lớp học vào MySQL!', 'success');
          } catch (err) {
            setFieldError('classSessions', 'Không thể lưu thay đổi lớp học vào Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.');
          } finally {
            submitBtn.disabled = false;
          }
        }
        window.handleClassFormSubmit = handleClassFormSubmit;

        function deleteCurrentClassFromModal() {
          if (window.__GS_IS_STAFF) return;
          const classId = document.getElementById('classIdField').value;
          const name = document.getElementById('className').value;
          if (!classId) return;
          deleteClassPrompt(classId, name, true);
        }
        window.deleteCurrentClassFromModal = deleteCurrentClassFromModal;

        function deleteClassPrompt(id, name, closeEditAfter = false) {
          if (window.__GS_IS_STAFF) return;
          openConfirmModal(
            'Xác nhận xóa cả lớp học',
            'Xác nhận xóa toàn bộ lớp ' + name + ' và tất cả các buổi học liên quan?',
            async () => {
              try {
                const res = await fetch('/api/classes/' + encodeURIComponent(id), { method: 'DELETE' });
                let result = null;
                try { result = await res.json(); } catch (_) { result = null; }
                if (res.status === 503 || !result) {
                  const offlineMsg = (result && result.message) || 'Không thể xóa lớp học trong Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.';
                  showToast(offlineMsg, 'error');
                  return;
                }
                if (result.success) {
                  window.__GS_CLASSES = (window.__GS_CLASSES || []).filter((x) => String(x.id) !== String(id));
                  if (closeEditAfter) closeClassModal();
                  refreshInstructorFilterOptions();
                  renderTimetableGrid();
                  renderClassListTable();
                  showToast(result.message, 'success');
                } else {
                  showToast(result.message || 'Không thể xóa lớp học.', 'error');
                }
              } catch (err) {
                showToast('Không thể xóa lớp học trong Cơ sở dữ liệu MySQL. Vui lòng kiểm tra kết nối XAMPP.', 'error');
              }
            }
          );
        }
        window.deleteClassPrompt = deleteClassPrompt;

        async function approveBookingPrompt(id, name) {
          if (window.__GS_IS_STAFF) return;
          try {
            const res = await fetch('/api/bookings/' + encodeURIComponent(id) + '/status', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'approved' })
            });
            const result = await res.json();
            if (result.success) {
              showToast(result.message || ('Đã xác nhận lịch hẹn của ' + name), 'success');
              setTimeout(() => location.reload(), 600);
            } else {
              showToast(result.message || 'Không thể cập nhật trạng thái lịch hẹn', 'error');
            }
          } catch (err) {
            showToast('Lỗi khi xác nhận lịch hẹn: ' + err.message, 'error');
          }
        }
        window.approveBookingPrompt = approveBookingPrompt;

        function deleteBookingPrompt(id, name) {
          if (window.__GS_IS_STAFF) return;
          openConfirmModal(
            'Hủy lịch hẹn đặt trước',
            'Bạn có chắc chắn muốn hủy lịch hẹn của ' + name + '?',
            async () => {
              try {
                const res = await fetch('/api/bookings/' + encodeURIComponent(id), { method: 'DELETE' });
                const result = await res.json();
                if (result.success) {
                  showToast(result.message || 'Đã hủy lịch hẹn thành công', 'success');
                  setTimeout(() => location.reload(), 600);
                } else {
                  showToast(result.message || 'Không thể hủy lịch hẹn', 'error');
                }
              } catch (err) {
                showToast('Lỗi khi hủy lịch hẹn: ' + err.message, 'error');
              }
            }
          );
        }
        window.deleteBookingPrompt = deleteBookingPrompt;

        function initClassTimetableView() {
          const bSel = document.getElementById('ttFilterBranch');
          const iSel = document.getElementById('ttFilterInstructor');
          const tSel = document.getElementById('ttFilterTimeRange');

          const onFilterChange = () => {
            renderTimetableGrid();
            renderClassListTable(activeViewMode === 'list');
            playSmoothTransition(
              activeViewMode === 'list'
                ? document.getElementById('classListSection')
                : document.getElementById('ttGridInner')
            );
          };

          if (bSel && !bSel.dataset.bound) {
            bSel.dataset.bound = '1';
            bSel.addEventListener('change', onFilterChange);
          }
          if (iSel && !iSel.dataset.bound) {
            iSel.dataset.bound = '1';
            iSel.addEventListener('change', onFilterChange);
          }
          if (tSel && !tSel.dataset.bound) {
            tSel.dataset.bound = '1';
            tSel.addEventListener('change', onFilterChange);
          }

          if (window.__GS_TIMETABLE_CLOCK_TIMER) {
            clearInterval(window.__GS_TIMETABLE_CLOCK_TIMER);
          }
          window.__GS_TIMETABLE_CLOCK_TIMER = setInterval(() => {
            if (document.getElementById('ttGridBody') && activeViewMode === 'grid') {
              renderTimetableGrid();
            }
          }, 30000);

          renderTimetableGrid();
          renderClassListTable();
          if (typeof initTablePagination === 'function') {
            initTablePagination('#bookingTable', 5, 'lịch hẹn');
          }
          syncAllClassesFromMysql();
        }

        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', initClassTimetableView);
        } else {
          initClassTimetableView();
        }
      })();
    </script>
  `;

  // Đây là code để kết xuất trang Lịch lớp & HLV (/project/classes) với tiêu đề rút gọn đồng bộ Sidebar
  // Cách code hoạt động: Truyền title 'Lịch lớp & HLV' vào renderLayout
  return renderLayout({
    title: 'Lịch lớp & HLV',
    activeNav: 'classes',
    breadcrumb: 'Lớp học & Đặt lịch',
    content: content,
    modals: modals,
    scripts: scripts,
    currentUser: currentUser,
    branchCount: branches.length
  });
}

module.exports = {
  renderClassPage
};
