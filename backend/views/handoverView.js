// Đây là code để hiển thị / xử lý toàn bộ giao diện Giao ca & Sổ quỹ (/project/handover) theo phong cách Clean Light Mode
// Cách code hoạt động: Tiếp nhận dữ liệu chi nhánh, giao dịch và lịch sử biên bản trực tiếp từ MySQL, tính toán minh bạch 6 bước đối soát sổ quỹ, kết xuất bảng nhật ký giao dịch có lọc hình thức thanh toán và dòng tổng kết tfoot cố định, đồng thời dựng Modal xem trước và bản in chứng từ kế toán A4 trắng đen qua hidden iframe

const { renderLayout } = require('./layout');
const {
  normalizeHandoverShift,
  getStandardShiftName,
  formatHandoverTimestamp,
  normalizeHandoverStaffName,
  normalizeHandoverStatus,
  filterShiftTransactionsForDate,
  resolveOpeningCashForShift
} = require('../utils/db');

// Đây là code để định dạng số tiền sang chuẩn Việt Nam Đồng với chữ số thẳng hàng tabular-nums
// Cách code hoạt động: Sử dụng Intl.NumberFormat vi-VN cho đơn vị tiền tệ VND
function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
}

// Đây là code để định dạng số nguyên có dấu phân cách hàng nghìn phục vụ ô nhập tiền két
// Cách code hoạt động: Chuyển đổi giá trị số sang chuỗi phân tách dấu chấm vi-VN
function formatPlainNumber(amount) {
  return new Intl.NumberFormat('vi-VN').format(Number(amount) || 0);
}

// Đây là code để thoát ký tự HTML đặc biệt nhằm đảm bảo an toàn khi kết xuất chuỗi dữ liệu từ MySQL
// Cách code hoạt động: Chuyển đổi &, <, >, ", ' thành thực thể HTML chuẩn
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Đây là code để mã hóa dữ liệu JSON an toàn khi nhúng vào thẻ script phía trình duyệt
// Cách code hoạt động: Thoát dấu < và ký tự phân tách dòng Unicode để không phá vỡ cú pháp script
function safeJsonEmbed(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// Đây là code để tính toán toàn bộ số liệu đối soát sổ quỹ và xác định trạng thái chốt ca từ MySQL
// Cách code hoạt động: Lọc giao dịch theo đúng chi nhánh + ngày + ca, phân tách Tiền mặt / Chuyển khoản, kế thừa Tiền quỹ đầu ca (1) từ biên bản liền trước cùng chi nhánh và phát hiện ca đã chốt để khóa thao tác chốt trùng
function buildHandoverComputation(data) {
  const {
    currentUser,
    isStaff,
    activeShift = 'morning',
    activeShiftName = 'Ca Sáng (06:00 – 14:00)',
    activeBranchId = 'br-1',
    activeBranch = 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    activeBranchCode = 'CS01',
    activeBranchAddress = '342 Tô Ký, Tân Chánh Hiệp, Quận 12, TP.HCM',
    selectedDate = '24/11/2026',
    selectedSqlDate = '2026-11-24',
    transactions = [],
    handovers = [],
    branches = []
  } = data;

  const normShift = normalizeHandoverShift(activeShift);
  const resolvedShiftName = activeShiftName || getStandardShiftName(normShift);
  const isAllMode = activeBranchCode === 'all' || normShift === 'all';

  const filteredTx = filterShiftTransactionsForDate(transactions, {
    branchId: activeBranchId,
    branchCode: activeBranchCode,
    branchName: activeBranch,
    dateDisplay: selectedDate,
    shift: normShift
  });

  const cashTxList = filteredTx.filter((t) => t.paymentMethod === 'Tiền mặt');
  const bankTxList = filteredTx.filter((t) => t.paymentMethod === 'Chuyển khoản');
  const cashTotal = cashTxList.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const bankTotal = bankTxList.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalRevenue = cashTotal + bankTotal;

  const existingHandover = !isAllMode
    ? handovers.find((h) => {
        const matchBranch = (activeBranchId && h.branchId)
          ? h.branchId === activeBranchId
          : h.branchCode === activeBranchCode;
        const matchShift = normalizeHandoverShift(h.shift) === normShift;
        const matchDate = String(h.date || '').trim() === String(selectedDate || '').trim();
        return matchBranch && matchShift && matchDate;
      }) || null
    : null;

  const { openingCash: inheritedOpeningCash, previousHandover } = resolveOpeningCashForShift(handovers, {
    branchId: activeBranchId,
    branchCode: activeBranchCode,
    dateDisplay: selectedDate,
    shift: normShift
  });

  const openingCash = existingHandover ? Number(existingHandover.openingCash || 0) : inheritedOpeningCash;
  const expectedEndingCash = existingHandover
    ? Number(existingHandover.expectedEndingCash ?? (openingCash + cashTotal))
    : (openingCash + cashTotal);
  const actualCashInitial = existingHandover ? Number(existingHandover.actualEndingCash || 0) : expectedEndingCash;
  const diffInitial = actualCashInitial - expectedEndingCash;

  const filteredHandovers = activeBranchCode === 'all'
    ? handovers
    : handovers.filter((h) => {
        if (activeBranchId && h.branchId) return h.branchId === activeBranchId;
        return h.branchCode === activeBranchCode;
      });

  const shiftCashierRaw = normShift === 'afternoon'
    ? 'Phạm Thu Hà'
    : (normShift === 'evening' ? 'Đặng Quốc Bảo' : 'Lê Minh Khôi');

  let giverDisplayName = shiftCashierRaw;
  if (existingHandover) {
    giverDisplayName = normalizeHandoverStaffName(existingHandover.handoverStaff);
  } else if (isStaff && currentUser) {
    giverDisplayName = currentUser.fullName || shiftCashierRaw;
  } else if (currentUser) {
    if (currentUser.role === 'SUPER_ADMIN') {
      giverDisplayName = `Admin (Trực thay ${shiftCashierRaw})`;
    } else if (currentUser.role === 'BRANCH_MANAGER') {
      giverDisplayName = `Quản lý (Trực thay ${shiftCashierRaw})`;
    } else {
      giverDisplayName = currentUser.fullName || shiftCashierRaw;
    }
  }

  const allStaffOptions = [
    { name: 'Phạm Thu Hà - Ca Chiều (14:00 – 22:00)', value: 'Phạm Thu Hà', shift: 'afternoon' },
    { name: 'Đặng Quốc Bảo - Ca Tối (22:00 – 06:00)', value: 'Đặng Quốc Bảo', shift: 'evening' },
    { name: 'Lê Minh Khôi - Ca Sáng (06:00 – 14:00)', value: 'Lê Minh Khôi', shift: 'morning' },
    { name: 'Trần Quốc Tuấn - Ban Quản lý', value: 'Trần Quốc Tuấn', shift: 'management' }
  ];

  let staffOptions = [];
  if (normShift === 'morning') {
    staffOptions = allStaffOptions.filter((s) => s.shift !== 'morning');
  } else if (normShift === 'afternoon') {
    staffOptions = [
      allStaffOptions.find((s) => s.shift === 'evening'),
      allStaffOptions.find((s) => s.shift === 'morning'),
      allStaffOptions.find((s) => s.shift === 'management')
    ].filter(Boolean);
  } else if (normShift === 'evening') {
    staffOptions = [
      allStaffOptions.find((s) => s.shift === 'morning'),
      allStaffOptions.find((s) => s.shift === 'afternoon'),
      allStaffOptions.find((s) => s.shift === 'management')
    ].filter(Boolean);
  } else {
    staffOptions = allStaffOptions;
  }

  const ymdCompact = String(selectedSqlDate || '2026-11-24').replace(/-/g, '');
  const shiftTag = normShift === 'morning' ? 'CA1' : (normShift === 'afternoon' ? 'CA2' : (normShift === 'evening' ? 'CA3' : 'ALL'));
  const previewSlipCode = existingHandover
    ? existingHandover.handoverCode
    : `BB-${ymdCompact}-${activeBranchCode === 'all' ? 'ALL' : activeBranchCode}-${shiftTag}`;

  return {
    currentUser,
    isStaff,
    normShift,
    resolvedShiftName,
    activeBranchId,
    activeBranch,
    activeBranchCode,
    activeBranchAddress,
    selectedDate,
    selectedSqlDate,
    isAllMode,
    branches,
    filteredTx,
    cashTxList,
    bankTxList,
    cashTxCount: cashTxList.length,
    bankTxCount: bankTxList.length,
    openingCash,
    previousHandover,
    cashTotal,
    bankTotal,
    totalRevenue,
    expectedEndingCash,
    actualCashInitial,
    diffInitial,
    existingHandover,
    filteredHandovers,
    giverDisplayName,
    staffOptions,
    previewSlipCode
  };
}

// Đây là code để hiển thị thanh bộ lọc Chi nhánh, Ca trực và Ngày nghiệp vụ trên đầu trang Giao ca & Sổ quỹ
// Cách code hoạt động: Nhân viên ca (TK 1-3) được khóa cố định chi nhánh & ca trực; Quản lý/Admin (TK 4-5) có đầy đủ bộ lọc 19 chi nhánh, 3 ca trực và ngày chọn đồng bộ qua URL query
function renderHandoverHeaderActions(ctx) {
  if (ctx.isStaff) {
    return `
      <div style="display: inline-flex; align-items: center; gap: 8px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 8px 14px; font-size: 13px; color: #0F172A; font-weight: 600;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
        <span>${escapeHtml(ctx.resolvedShiftName)}</span>
        <span style="color: #94A3B8;">|</span>
        <span>${escapeHtml(ctx.activeBranchCode)} - ${escapeHtml(ctx.activeBranch)}</span>
        <span style="color: #94A3B8;">|</span>
        <span style="font-variant-numeric: tabular-nums;">${escapeHtml(ctx.selectedDate)}</span>
      </div>
    `;
  }

  return `
    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
      <select id="filterBranch" class="filter-select" onchange="applyHandoverFilters()" aria-label="Chọn chi nhánh" style="height: 38px; min-width: 240px; max-width: 320px; border: 1px solid #E2E8F0; border-radius: 8px; background-color: #FFFFFF; font-size: 13px; color: #0F172A; font-weight: 600;">
        <option value="all" ${ctx.activeBranchCode === 'all' ? 'selected' : ''}>Tất cả chi nhánh (${ctx.branches.length || 19} cơ sở)</option>
        ${ctx.branches.map((b) => `
          <option value="${escapeHtml(b.shortCode || b.id)}" ${ctx.activeBranchCode === (b.shortCode || b.id) ? 'selected' : ''}>
            ${escapeHtml(b.shortCode || '')} - ${escapeHtml(b.name)}
          </option>
        `).join('')}
      </select>

      <select id="filterShift" class="filter-select" onchange="applyHandoverFilters()" aria-label="Chọn ca trực" style="height: 38px; border: 1px solid #E2E8F0; border-radius: 8px; background-color: #FFFFFF; font-size: 13px; color: #0F172A; font-weight: 600;">
        <option value="morning" ${ctx.normShift === 'morning' ? 'selected' : ''}>Ca Sáng (06:00 – 14:00)</option>
        <option value="afternoon" ${ctx.normShift === 'afternoon' ? 'selected' : ''}>Ca Chiều (14:00 – 22:00)</option>
        <option value="evening" ${ctx.normShift === 'evening' ? 'selected' : ''}>Ca Tối (22:00 – 06:00)</option>
        <option value="all" ${ctx.normShift === 'all' ? 'selected' : ''}>Tất cả ca trực</option>
      </select>

      <input type="date" id="filterDate" value="${escapeHtml(ctx.selectedSqlDate)}" onchange="applyHandoverFilters()" aria-label="Chọn ngày trực" style="height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 13px; color: #0F172A; font-weight: 600; font-variant-numeric: tabular-nums; outline: none; cursor: pointer;" />
    </div>
  `;
}

// Đây là code để hiển thị 4 thẻ KPI đối soát sổ quỹ và trạng thái trực ca ở đầu trang
// Cách code hoạt động: Trình bày Quỹ đầu ca (1), Tổng doanh thu (5), Tiền mặt sổ sách cuối ca (3 = 1 + 2) và Trạng thái trực ca đồng bộ theo chi nhánh và MySQL
function renderHandoverKpiCards(ctx) {
  const openingSourceText = ctx.previousHandover
    ? `Kế thừa từ ${escapeHtml(ctx.previousHandover.handoverCode)}`
    : (ctx.isAllMode ? 'Định mức chuẩn đầu ca' : `Quỹ định mức ban đầu (${escapeHtml(ctx.activeBranchCode)})`);

  let statusDotColor = '#16A34A';
  let statusText = 'Đang trực';
  let statusCaption = 'Chưa chốt sổ ca hiện tại';
  if (ctx.existingHandover) {
    statusDotColor = '#0088FF';
    statusText = 'Đã chốt ca';
    statusCaption = `Biên bản: ${escapeHtml(ctx.existingHandover.handoverCode)}`;
  } else if (ctx.isAllMode) {
    statusDotColor = '#64748B';
    statusText = 'Chế độ tổng hợp';
    statusCaption = 'Chọn 1 chi nhánh và 1 ca để chốt';
  }

  return `
    <div class="handover-kpi-wrap" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 20px;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px;">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Tiền quỹ Đầu ca (1)</div>
        <div id="kpiOpeningCash" style="font-size: 24px; font-weight: 800; color: #0F172A; font-variant-numeric: tabular-nums; letter-spacing: -0.3px;">
          ${formatCurrency(ctx.openingCash)}
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 6px;">${openingSourceText}</div>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px;">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Tổng doanh thu trong ca (5)</div>
        <div id="kpiTotalRevenue" style="font-size: 24px; font-weight: 800; color: #0088FF; font-variant-numeric: tabular-nums; letter-spacing: -0.3px;">
          ${formatCurrency(ctx.totalRevenue)}
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 6px; font-variant-numeric: tabular-nums;">
          TM: <span id="kpiCashRevenue" style="font-weight: 600; color: #0F172A;">${formatCurrency(ctx.cashTotal)}</span>
          <span style="margin: 0 4px;">&bull;</span>
          CK: <span id="kpiBankRevenue" style="font-weight: 600; color: #0F172A;">${formatCurrency(ctx.bankTotal)}</span>
        </div>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px;">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Tiền mặt sổ sách cuối ca (3 = 1 + 2)</div>
        <div id="kpiExpectedEndingCash" style="font-size: 24px; font-weight: 800; color: #0F172A; font-variant-numeric: tabular-nums; letter-spacing: -0.3px;">
          ${formatCurrency(ctx.expectedEndingCash)}
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 6px;">= Quỹ đầu ca (1) + Thu tiền mặt (2)</div>
      </div>

      <div id="kpiShiftStatusCard" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px;">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Trạng thái trực ca</div>
        <div id="kpiShiftStatusText" style="font-size: 20px; font-weight: 800; color: #0F172A; margin-top: 4px; display: flex; align-items: center; gap: 8px;">
          <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${statusDotColor}; flex-shrink: 0;"></span>
          <span>${statusText}</span>
        </div>
        <div id="kpiShiftStatusCaption" style="font-size: 11.5px; color: #64748B; margin-top: 8px;">${statusCaption}</div>
      </div>
    </div>
  `;
}

// Đây là code để hiển thị bảng Nhật ký Giao dịch Trong Ca kèm bộ lọc nhanh hình thức thanh toán và dòng tổng kết tfoot cố định
// Cách code hoạt động: Kết xuất các giao dịch đã lọc theo chi nhánh/ngày/ca, gắn nút lọc nhanh Tất cả / Tiền mặt / Chuyển khoản cạnh ô tìm kiếm, hiển thị cột Hình thức bằng thẻ viền mảnh nền trắng không pastel và luôn giữ dòng tổng kết tfoot cố định dưới cuối bảng
function renderTransactionLedgerCard(ctx) {
  const perPage = 5;
  const totalPages = Math.max(1, Math.ceil(ctx.filteredTx.length / perPage));

  return `
    <div class="data-panel" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; margin-bottom: 20px; box-shadow: none;">
      <div class="panel-header" style="padding: 16px 20px; border-bottom: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A;">Nhật ký Giao dịch Trong Ca</div>
          <div style="font-size: 12px; color: #64748B; margin-top: 2px;">
            Cơ sở: <b style="color: #0F172A;">${escapeHtml(ctx.activeBranchCode === 'all' ? 'Tất cả chi nhánh' : `${ctx.activeBranchCode} - ${ctx.activeBranch}`)}</b>
            &bull; ${escapeHtml(ctx.resolvedShiftName)} &bull; Ngày ${escapeHtml(ctx.selectedDate)}
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          <div id="txPaymentFilterGroup" role="group" aria-label="Lọc hình thức thanh toán" style="display: inline-flex; align-items: center; background: #F5F6F8; border: 1px solid #E2E8F0; border-radius: 8px; padding: 3px; gap: 3px;">
            <button type="button" class="tx-method-btn is-active" data-method="all" onclick="setTransactionPaymentFilter('all', this)" style="height: 30px; padding: 0 11px; border-radius: 6px; border: none; background: #0088FF; color: #FFFFFF; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;">
              Tất cả (${ctx.filteredTx.length})
            </button>
            <button type="button" class="tx-method-btn" data-method="Tiền mặt" onclick="setTransactionPaymentFilter('Tiền mặt', this)" style="height: 30px; padding: 0 11px; border-radius: 6px; border: none; background: transparent; color: #334155; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;">
              Tiền mặt (${ctx.cashTxCount})
            </button>
            <button type="button" class="tx-method-btn" data-method="Chuyển khoản" onclick="setTransactionPaymentFilter('Chuyển khoản', this)" style="height: 30px; padding: 0 11px; border-radius: 6px; border: none; background: transparent; color: #334155; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;">
              Chuyển khoản (${ctx.bankTxCount})
            </button>
          </div>

          <div style="position: relative;">
            <input type="text" id="txSearchInput" placeholder="Tìm mã GD, hội viên, gói tập..." oninput="handleTransactionSearchInput(this)" style="height: 36px; padding: 0 12px 0 34px; border-radius: 8px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 12.5px; color: #0F172A; outline: none; width: 230px;" />
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2.2" style="position: absolute; left: 11px; top: 11px; pointer-events: none;">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
        </div>
      </div>

      <div class="table-container" style="overflow-x: auto;">
        <table class="data-table" id="transactionTable" data-id="transactionLedgerTable">
          <thead>
            <tr>
              <th>Mã GD</th>
              <th>Thời gian</th>
              <th>Chi nhánh &amp; Ca</th>
              <th>Hội viên &amp; Gói tập</th>
              <th>Mô tả thu phí</th>
              <th style="text-align: center;">Hình thức</th>
              <th style="text-align: right;">Số tiền</th>
              <th>Thu ngân</th>
            </tr>
          </thead>
          <tbody id="transactionTbody">
            ${ctx.filteredTx.length === 0 ? `
              <tr class="tx-empty-row">
                <td colspan="8" style="text-align: center; color: #64748B; padding: 32px 20px; font-size: 13px;">
                  Không có giao dịch phát sinh tại cơ sở ${escapeHtml(ctx.activeBranchCode === 'all' ? 'đang chọn' : ctx.activeBranchCode)} trong ca trực ngày ${escapeHtml(ctx.selectedDate)}.
                </td>
              </tr>
            ` : ctx.filteredTx.map((tx, idx) => {
              const isCash = tx.paymentMethod === 'Tiền mặt';
              return `
                <tr class="tx-row" data-code="${escapeHtml(tx.code || tx.id)}" data-member="${escapeHtml(tx.memberName || tx.member)}" data-package="${escapeHtml(tx.packageName || '')}" data-method="${escapeHtml(tx.paymentMethod)}" data-amount="${Number(tx.amount) || 0}" style="${idx >= perPage ? 'display: none;' : ''}">
                  <td>
                    <span style="font-variant-numeric: tabular-nums; font-weight: 700; color: #0088FF; font-size: 12.5px; white-space: nowrap;">${escapeHtml(tx.code || tx.id)}</span>
                  </td>
                  <td style="font-size: 12.5px; color: #475569; font-variant-numeric: tabular-nums; white-space: nowrap;">
                    ${escapeHtml(tx.time || '08:00:00')}
                  </td>
                  <td>
                    <div style="font-size: 12.5px; font-weight: 600; color: #0F172A;">${escapeHtml(tx.branchCode || 'CS01')}</div>
                    <div style="font-size: 11px; color: #64748B; white-space: nowrap;">${escapeHtml(tx.shiftName || getStandardShiftName(tx.shift))}</div>
                  </td>
                  <td>
                    <div style="font-weight: 700; color: #0F172A; font-size: 13px;">${escapeHtml(tx.memberName || tx.member)}</div>
                    <div style="font-size: 11.5px; color: #64748B; margin-top: 1px;">${escapeHtml(tx.packageName || 'Gói tập')}</div>
                  </td>
                  <td style="font-size: 12.5px; color: #334155;">
                    ${escapeHtml(tx.description)}
                  </td>
                  <td style="text-align: center;">
                    <span style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 12px; font-weight: 600; color: #0F172A; white-space: nowrap;">
                      <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: ${isCash ? '#0088FF' : '#64748B'}; flex-shrink: 0;"></span>
                      <span>${escapeHtml(tx.paymentMethod)}</span>
                    </span>
                  </td>
                  <td style="text-align: right;">
                    <span style="font-variant-numeric: tabular-nums; font-weight: 700; color: #0F172A; font-size: 13px; white-space: nowrap;">
                      ${formatCurrency(tx.amount)}
                    </span>
                  </td>
                  <td style="font-size: 12.5px; color: #334155; font-weight: 500; white-space: nowrap;">
                    ${escapeHtml(tx.cashier || 'Thu ngân quầy')}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
          <tfoot id="transactionTfoot">
            <tr style="background: #F8FAFC; border-top: 2px solid #E2E8F0;">
              <td colspan="8" style="padding: 12px 16px; background: #F8FAFC;">
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; font-size: 12.5px; color: #0F172A;">
                  <div style="font-weight: 700; color: #334155;">Tổng kết giao dịch trong ca:</div>
                  <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 20px; font-variant-numeric: tabular-nums;">
                    <div>
                      <span style="color: #64748B;">Tổng Tiền mặt (<span id="tfootCashCount">${ctx.cashTxCount}</span> GD):</span>
                      <strong id="tfootCashTotal" style="color: #0F172A; margin-left: 4px;">${formatCurrency(ctx.cashTotal)}</strong>
                    </div>
                    <div>
                      <span style="color: #64748B;">Tổng Chuyển khoản (<span id="tfootBankCount">${ctx.bankTxCount}</span> GD):</span>
                      <strong id="tfootBankTotal" style="color: #0F172A; margin-left: 4px;">${formatCurrency(ctx.bankTotal)}</strong>
                    </div>
                    <div style="padding-left: 14px; border-left: 1px solid #CBD5E1;">
                      <span style="color: #334155; font-weight: 600;">Tổng doanh thu trong ca (<span id="tfootAllCount">${ctx.filteredTx.length}</span> GD):</span>
                      <strong id="tfootGrandTotal" style="color: #0088FF; font-size: 13.5px; margin-left: 4px;">${formatCurrency(ctx.totalRevenue)}</strong>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div id="txPaginationFooter" style="padding: 12px 20px; border-top: 1px solid #E2E8F0; display: ${ctx.filteredTx.length > perPage ? 'flex' : 'none'}; align-items: center; justify-content: space-between;">
        <div id="txPaginationInfo" style="font-size: 12.5px; color: #64748B;">
          Hiển thị <b>1 - ${Math.min(perPage, ctx.filteredTx.length)}</b> trên tổng số <b>${ctx.filteredTx.length}</b> giao dịch
        </div>
        <div id="txPageButtons" style="display: flex; gap: 6px;">
          ${Array.from({ length: totalPages }).map((_, pIdx) => `
            <button type="button" class="page-num-btn ${pIdx === 0 ? 'is-active' : ''}" onclick="goToLedgerPage(${pIdx + 1})" style="width: 30px; height: 30px; border-radius: 6px; border: 1px solid ${pIdx === 0 ? '#0088FF' : '#E2E8F0'}; background: ${pIdx === 0 ? '#0088FF' : '#FFFFFF'}; color: ${pIdx === 0 ? '#FFFFFF' : '#0F172A'}; font-weight: 700; font-size: 12px; cursor: pointer;">
              ${pIdx + 1}
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// Đây là code để hiển thị Khung Bảng diễn giải đối soát sổ quỹ 6 bước ngay phía trên form Xác nhận bàn giao
// Cách code hoạt động: Trình bày rõ ràng công thức cộng/trừ từng bước (1, 2, 3 = 1 + 2, 4, 5 = 2 + 4, 6 và Chênh lệch 6 - 3) để thu ngân đối chiếu trực quan theo thời gian thực
function renderReconciliationExplainer(ctx) {
  const diffColor = ctx.diffInitial === 0 ? '#0F172A' : '#DC2626';
  const diffDisplay = ctx.diffInitial === 0
    ? '0 ₫ (Khớp sổ sách)'
    : `${ctx.diffInitial > 0 ? '+' : ''}${formatCurrency(ctx.diffInitial)}`;

  return `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 18px; margin-bottom: 18px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid #E2E8F0;">
        <div style="font-size: 14px; font-weight: 700; color: #0F172A;">Bảng diễn giải đối soát sổ quỹ</div>
        <span style="font-size: 11.5px; font-weight: 600; color: #0088FF; background: #EBF5FF; padding: 3px 9px; border-radius: 6px;">Đơn vị: VNĐ</span>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
        <tbody>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 7px 4px; color: #334155;">
              <b style="color: #0F172A;">(1)</b> Tiền quỹ đầu ca nhận từ ca trước
              ${ctx.previousHandover ? `<div style="font-size: 11px; color: #64748B;">Kế thừa từ biên bản ${escapeHtml(ctx.previousHandover.handoverCode)}</div>` : '<div style="font-size: 11px; color: #64748B;">Định mức quỹ đầu ca mặc định (chưa có ca chốt trước)</div>'}
            </td>
            <td style="padding: 7px 4px; text-align: right; font-weight: 700; color: #0F172A; font-variant-numeric: tabular-nums; white-space: nowrap;">
              ${formatCurrency(ctx.openingCash)}
            </td>
          </tr>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 7px 4px; color: #334155;">
              <b style="color: #0F172A;">(2)</b> Cộng (+) Tổng thu Tiền mặt trong ca (${ctx.cashTxCount} giao dịch)
            </td>
            <td style="padding: 7px 4px; text-align: right; font-weight: 700; color: #0F172A; font-variant-numeric: tabular-nums; white-space: nowrap;">
              + ${formatCurrency(ctx.cashTotal)}
            </td>
          </tr>
          <tr style="border-bottom: 1px solid #E2E8F0; background: #F8FAFC;">
            <td style="padding: 8px 6px; font-weight: 700; color: #0F172A;">
              (3) Bằng (=) Tiền mặt sổ sách phải có trong két cuối ca (1 + 2)
            </td>
            <td style="padding: 8px 6px; text-align: right; font-weight: 800; color: #0F172A; font-variant-numeric: tabular-nums; white-space: nowrap;">
              ${formatCurrency(ctx.expectedEndingCash)}
            </td>
          </tr>
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 7px 4px; color: #334155;">
              <b style="color: #0F172A;">(4)</b> Doanh thu Chuyển khoản (VietQR / Thẻ — ${ctx.bankTxCount} giao dịch)
              <div style="font-size: 11px; color: #64748B;">Vào tài khoản ngân hàng, không tính vào két tiền mặt</div>
            </td>
            <td style="padding: 7px 4px; text-align: right; font-weight: 700; color: #0F172A; font-variant-numeric: tabular-nums; white-space: nowrap;">
              ${formatCurrency(ctx.bankTotal)}
            </td>
          </tr>
          <tr style="border-bottom: 1px solid #E2E8F0;">
            <td style="padding: 7px 4px; font-weight: 600; color: #0F172A;">
              <b>(5)</b> Tổng doanh thu toàn ca (Tiền mặt + Chuyển khoản) (2 + 4)
            </td>
            <td style="padding: 7px 4px; text-align: right; font-weight: 700; color: #0088FF; font-variant-numeric: tabular-nums; white-space: nowrap;">
              ${formatCurrency(ctx.totalRevenue)}
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 4px 2px; color: #334155;">
              <b style="color: #0F172A;">(6)</b> Tiền mặt thực kiểm trong két &amp; Chênh lệch (6 - 3)
              <div style="font-size: 11px; color: #64748B;">Thực kiểm: <span id="explainerActualCash" style="font-weight: 700; color: #0F172A; font-variant-numeric: tabular-nums;">${formatCurrency(ctx.actualCashInitial)}</span></div>
            </td>
            <td id="explainerDiff" style="padding: 8px 4px 2px; text-align: right; font-weight: 700; color: ${diffColor}; font-variant-numeric: tabular-nums; white-space: nowrap;">
              ${diffDisplay}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

// Đây là code để hiển thị khu vực đối soát sổ quỹ, form Xác nhận bàn giao ca và hướng dẫn quy chuẩn kiểm quỹ
// Cách code hoạt động: Nhúng Bảng diễn giải đối soát sổ quỹ ngay trên form bàn giao, tự động khóa nút chốt nếu ca trực đã có biên bản trong MySQL để chống chốt trùng và giữ nút Xem / In Biên bản hoạt động mọi lúc
function renderHandoverFormSection(ctx) {
  const isLocked = Boolean(ctx.existingHandover) || ctx.isAllMode;
  const lockedNotes = ctx.existingHandover ? (ctx.existingHandover.notes || '') : '';
  const lockedReceiver = ctx.existingHandover ? (ctx.existingHandover.receivingStaff || '') : '';
  const initialDiffLabel = ctx.diffInitial === 0
    ? 'Khớp sổ sách (Chênh lệch: 0 ₫)'
    : (ctx.diffInitial > 0
      ? `Dư quỹ két: +${formatCurrency(ctx.diffInitial)} (Bắt buộc nhập lý do)`
      : `Thâm hụt quỹ két: ${formatCurrency(ctx.diffInitial)} (Bắt buộc nhập lý do)`);

  return `
    <div class="handover-form-grid" style="display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 20px; margin-bottom: 20px; align-items: start;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 20px 22px;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 4px; flex-wrap: wrap;">
          <div style="font-size: 15px; font-weight: 700; color: #0F172A;">Đối soát &amp; Xác nhận Bàn giao Ca</div>
          ${ctx.existingHandover ? `
            <span style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 12px; font-weight: 600; color: #0F172A;">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #0088FF;"></span>
              <span>Đã chốt ca (${escapeHtml(ctx.existingHandover.handoverCode)})</span>
            </span>
          ` : ''}
        </div>
        <p style="font-size: 12.5px; color: #64748B; margin-bottom: 16px;">
          Kiểm tra từng bước bảng diễn giải sổ quỹ, đếm tiền mặt thực tế trong két và chọn nhân viên nhận ca kế tiếp.
        </p>

        ${renderReconciliationExplainer(ctx)}

        <form id="handoverForm" onsubmit="handleHandoverSubmit(event)">
          <div style="margin-bottom: 14px;">
            <label for="giverName" style="display: block; font-size: 12.5px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Nhân viên bàn giao ca
            </label>
            <input type="text" id="giverName" name="giverName" value="${escapeHtml(ctx.giverDisplayName)}" readonly style="width: 100%; height: 42px; padding: 0 14px; border-radius: 8px; border: 1px solid #E2E8F0; font-size: 13.5px; font-weight: 600; color: #334155; background: #F8FAFC; outline: none; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 14px;">
            <label for="actualCashInput" style="display: block; font-size: 12.5px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Tiền mặt thực kiểm trong két (VNĐ) <span style="color: #DC2626;">*</span>
            </label>
            <input type="text" id="actualCashInput" value="${escapeHtml(formatPlainNumber(ctx.actualCashInitial))}" ${isLocked ? 'readonly' : ''} oninput="formatCashInput(this)" style="width: 100%; height: 42px; padding: 0 14px; border-radius: 8px; border: 1px solid #E2E8F0; font-size: 15px; font-weight: 700; color: #0F172A; background: ${isLocked ? '#F8FAFC' : '#FFFFFF'}; font-variant-numeric: tabular-nums; outline: none; box-sizing: border-box;" />
            <div id="diffBadgeContainer" style="margin-top: 6px; font-size: 12.5px; font-weight: 600; display: flex; align-items: center; gap: 6px;">
              <span id="diffBadgeText" style="color: ${ctx.diffInitial === 0 ? '#15803D' : '#DC2626'};">${initialDiffLabel}</span>
            </div>
            <span id="actualCashError" style="display: none; font-size: 12px; font-weight: 600; color: #DC2626; margin-top: 4px;">
              Vui lòng nhập số tiền mặt thực kiểm hợp lệ!
            </span>
          </div>

          <div style="margin-bottom: 14px;">
            <label for="handoverNotes" style="display: block; font-size: 12.5px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Lý do chênh lệch / Ghi chú bàn giao đầu ca sau
            </label>
            <textarea id="handoverNotes" rows="3" ${isLocked ? 'readonly' : ''} placeholder="Nhập ghi chú thiết bị quầy, chìa khóa tủ đồ, hoặc giải trình chênh lệch tiền két nếu có..." style="width: 100%; padding: 10px 14px; border-radius: 8px; border: 1px solid #E2E8F0; font-size: 13px; font-family: inherit; color: #0F172A; background: ${isLocked ? '#F8FAFC' : '#FFFFFF'}; outline: none; box-sizing: border-box; resize: vertical;">${escapeHtml(lockedNotes)}</textarea>
            <span id="notesError" style="display: none; font-size: 12px; font-weight: 600; color: #DC2626; margin-top: 4px;">
              Số tiền thực kiểm bị chênh lệch so với sổ sách! Vui lòng nhập lý do chênh lệch / ghi chú bàn giao.
            </span>
          </div>

          <div style="margin-bottom: 18px;">
            <label for="receivingStaffSelect" style="display: block; font-size: 12.5px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Nhân viên nhận ca tiếp theo <span style="color: #DC2626;">*</span>
            </label>
            <select id="receivingStaffSelect" data-receiver="receiverStaffSelect" name="receivingStaffSelect" ${isLocked ? 'disabled' : ''} onchange="clearStaffError()" style="width: 100%; height: 42px; padding: 0 14px; border-radius: 8px; border: 1px solid #E2E8F0; font-size: 13.5px; font-weight: 500; color: #0F172A; background: ${isLocked ? '#F8FAFC' : '#FFFFFF'}; outline: none; box-sizing: border-box; cursor: ${isLocked ? 'not-allowed' : 'pointer'};">
              ${ctx.existingHandover ? `
                <option value="${escapeHtml(lockedReceiver)}" selected>${escapeHtml(lockedReceiver)}</option>
              ` : `
                <option value="">-- Chọn nhân viên nhận bàn giao ca kế tiếp --</option>
                ${ctx.staffOptions.map((s) => `
                  <option value="${escapeHtml(s.value)}">${escapeHtml(s.name)}</option>
                `).join('')}
              `}
            </select>
            <span id="staffError" style="display: none; font-size: 12px; font-weight: 600; color: #DC2626; margin-top: 4px;">
              Vui lòng chọn nhân viên nhận ca kế tiếp!
            </span>
          </div>

          ${ctx.existingHandover ? `
            <div style="margin-bottom: 14px; padding: 10px 12px; border: 1px solid #BAE6FD; background: #EBF5FF; border-radius: 8px; font-size: 12.5px; color: #0F172A;">
              Ca trực này đã được chốt sổ (${escapeHtml(ctx.existingHandover.handoverCode)} lúc ${escapeHtml(ctx.existingHandover.timestamp)}). Nút chốt sổ đã khóa để tránh trùng lặp.
            </div>
          ` : (ctx.isAllMode ? `
            <div style="margin-bottom: 14px; padding: 10px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; border-radius: 8px; font-size: 12.5px; color: #475569;">
              Đang xem chế độ tổng hợp. Vui lòng chọn 1 chi nhánh và 1 ca trực cụ thể ở bộ lọc phía trên để lập biên bản chốt sổ.
            </div>
          ` : '')}

          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <button type="submit" id="btnConfirmHandover" ${isLocked ? 'disabled' : ''} style="flex: 1; min-width: 210px; height: 42px; background: ${isLocked ? '#F1F5F9' : '#0088FF'}; border: 1px solid ${isLocked ? '#E2E8F0' : '#0088FF'}; border-radius: 8px; color: ${isLocked ? '#64748B' : '#FFFFFF'}; font-size: 13.5px; font-weight: 700; cursor: ${isLocked ? 'not-allowed' : 'pointer'}; display: inline-flex; align-items: center; justify-content: center; gap: 8px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>${ctx.existingHandover ? 'Đã chốt ca (Đã khóa chốt sổ)' : 'Xác nhận Giao ca & Chốt sổ'}</span>
            </button>

            <button type="button" id="btnPrintSlipBtn" onclick="${ctx.existingHandover ? `openHandoverReceiptModalById('${escapeHtml(ctx.existingHandover.id)}')` : 'openHandoverSlipModal()'}" style="height: 42px; padding: 0 18px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; color: #0F172A; font-size: 13.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 7px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 6 2 18 2 18 9"></polyline>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                <rect x="6" y="14" width="12" height="8"></rect>
              </svg>
              <span>Xem / In Biên bản</span>
            </button>
          </div>
        </form>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 20px 22px;">
        <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-bottom: 14px;">Quy chuẩn Kiểm quỹ &amp; Bàn giao Ca</div>
        <div style="display: flex; flex-direction: column; gap: 14px; font-size: 13px; color: #334155; line-height: 1.55;">
          <div style="display: flex; gap: 10px;">
            <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #EBF5FF; color: #0088FF; font-weight: 700; font-size: 12px; flex-shrink: 0;">1</span>
            <span>Kiểm đếm toàn bộ tiền mặt thực tế tại két quầy lễ tân trước khi xác nhận chốt sổ.</span>
          </div>
          <div style="display: flex; gap: 10px;">
            <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #EBF5FF; color: #0088FF; font-weight: 700; font-size: 12px; flex-shrink: 0;">2</span>
            <span>Đối chiếu từng giao dịch chuyển khoản VietQR / Thẻ sao cho khớp tổng thu trên sổ sách.</span>
          </div>
          <div style="display: flex; gap: 10px;">
            <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #EBF5FF; color: #0088FF; font-weight: 700; font-size: 12px; flex-shrink: 0;">3</span>
            <span>Bàn giao chìa khóa tủ đồ, máy POS quẹt thẻ và tài sản quầy lễ tân cho nhân viên ca sau.</span>
          </div>
        </div>

        <div style="margin-top: 18px; border-top: 1px solid #E2E8F0; padding-top: 14px; font-size: 12.5px; color: #64748B; line-height: 1.55;">
          Số tiền mặt thực kiểm cuối ca sau khi xác nhận sẽ tự động chuyển làm <b style="color: #0F172A;">Tiền quỹ Đầu ca (1)</b> cho ca trực tiếp theo của chi nhánh <b style="color: #0F172A;">${escapeHtml(ctx.activeBranchCode)}</b>.
        </div>
      </div>
    </div>
  `;
}

// Đây là code để hiển thị bảng Lịch sử Biên bản Giao ca đã lọc đúng theo chi nhánh đang chọn
// Cách code hoạt động: Hiển thị thời gian chuẩn HH:MM - DD/MM/YYYY, tên người giao ca tự nhiên, trạng thái nền trắng viền mảnh kèm chấm tròn 6px và nút Xem / In gọi API chi tiết MySQL
function renderHandoverHistoryCard(ctx) {
  return `
    <div class="data-panel" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; box-shadow: none;">
      <div class="panel-header" style="padding: 16px 20px; border-bottom: 1px solid #E2E8F0;">
        <div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A;">
            Lịch sử Biên bản Giao ca (${ctx.filteredHandovers.length} biên bản)
          </div>
          <div style="font-size: 12px; color: #64748B; margin-top: 2px;">
            Phạm vi hiển thị: ${escapeHtml(ctx.activeBranchCode === 'all' ? 'Toàn hệ thống' : `${ctx.activeBranchCode} - ${ctx.activeBranch}`)}
          </div>
        </div>
      </div>

      <div class="table-container" style="overflow-x: auto;">
        <table class="data-table" id="handoverHistoryTable">
          <thead>
            <tr>
              <th>Mã Biên bản</th>
              <th>Thời gian chốt</th>
              <th>Chi nhánh &amp; Ca</th>
              <th>Người giao ca</th>
              <th>Người nhận ca</th>
              <th style="text-align: right;">Tiền két thực tế</th>
              <th style="text-align: center;">Chênh lệch</th>
              <th style="text-align: center;">Trạng thái</th>
              <th style="text-align: center;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${ctx.filteredHandovers.length === 0 ? `
              <tr>
                <td colspan="9" style="text-align: center; color: #64748B; padding: 34px 20px; font-size: 13px;">
                  Chưa có biên bản giao ca nào được ghi nhận tại cơ sở ${escapeHtml(ctx.activeBranchCode === 'all' ? 'đang chọn' : ctx.activeBranchCode)}.
                </td>
              </tr>
            ` : ctx.filteredHandovers.map((h) => {
              const formattedTime = formatHandoverTimestamp(h.timestamp || h.createdAt, h.date);
              const giverClean = normalizeHandoverStaffName(h.handoverStaff);
              const statusClean = normalizeHandoverStatus(h.status);
              const diffNum = Number(h.difference) || 0;
              return `
                <tr>
                  <td>
                    <span style="font-variant-numeric: tabular-nums; font-weight: 700; color: #0088FF; font-size: 12.5px; white-space: nowrap;">${escapeHtml(h.handoverCode)}</span>
                  </td>
                  <td style="font-size: 12.5px; color: #475569; font-variant-numeric: tabular-nums; white-space: nowrap;">
                    ${escapeHtml(formattedTime)}
                  </td>
                  <td>
                    <div style="font-size: 12.5px; font-weight: 600; color: #0F172A;">${escapeHtml(h.branchCode || 'CS01')}</div>
                    <div style="font-size: 11px; color: #64748B; white-space: nowrap;">${escapeHtml(h.shiftName || getStandardShiftName(h.shift))}</div>
                  </td>
                  <td style="font-weight: 600; color: #0F172A; font-size: 12.5px;">
                    ${escapeHtml(giverClean)}
                  </td>
                  <td style="font-weight: 600; color: #334155; font-size: 12.5px;">
                    ${escapeHtml(h.receivingStaff)}
                  </td>
                  <td style="text-align: right;">
                    <span style="font-variant-numeric: tabular-nums; font-weight: 700; color: #0F172A; font-size: 13px; white-space: nowrap;">
                      ${formatCurrency(h.actualEndingCash)}
                    </span>
                  </td>
                  <td style="text-align: center;">
                    <span style="font-variant-numeric: tabular-nums; font-weight: 600; font-size: 12.5px; white-space: nowrap; color: ${diffNum === 0 ? '#15803D' : '#DC2626'};">
                      ${diffNum === 0 ? 'Khớp (0 ₫)' : `${diffNum > 0 ? '+' : ''}${formatCurrency(diffNum)}`}
                    </span>
                  </td>
                  <td style="text-align: center;">
                    <span style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 12px; font-weight: 600; color: #0F172A; white-space: nowrap;">
                      <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #16A34A; flex-shrink: 0;"></span>
                      <span>${escapeHtml(statusClean)}</span>
                    </span>
                  </td>
                  <td style="text-align: center;">
                    <button type="button" onclick="openHandoverReceiptModalById('${escapeHtml(h.id)}')" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 5px 11px; font-size: 12px; font-weight: 600; color: #0088FF; cursor: pointer; white-space: nowrap;">
                      Xem / In
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Đây là code để hiển thị CSS chuẩn chứng từ kế toán A4 Times New Roman và lớp watermark nền trong suốt cho khung xem trước Biên bản
// Cách code hoạt động: Khóa font Times New Roman cho toàn bộ nội dung biên bản trong .voucher-a4-sheet, thiết lập khung chứa relative/overflow hidden và ép nền trong suốt cho mọi thành phần bảng để lớp watermark hiển thị liền mạch phía sau chữ
function renderVoucherSharedStyles() {
  return `
    <style>
      .voucher-a4-sheet,
      .voucher-a4-sheet * {
        font-family: "Times New Roman", Times, serif;
      }
      .voucher-a4-sheet {
        position: relative;
        overflow: hidden;
        background: #FFFFFF;
        color: #000000;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .voucher-a4-sheet table,
      .voucher-a4-sheet thead,
      .voucher-a4-sheet tbody,
      .voucher-a4-sheet tfoot,
      .voucher-a4-sheet tr,
      .voucher-a4-sheet th,
      .voucher-a4-sheet td {
        background: transparent !important;
        background-color: transparent !important;
      }
    </style>
  `;
}

// Đây là code để hiển thị khung Modal xem trước Biên bản Giao ca với Header cố định, Body cuộn độc lập và Footer cố định dưới cùng
// Cách code hoạt động: Sử dụng Flexbox cột (max-height: 90vh) để thanh tiêu đề và nút Đóng / In luôn nằm cố định trong khung nhìn, phần thân modalBody có nền trắng #FFFFFF chuẩn chứng từ và tự động cuộn về scrollTop = 0 mỗi khi mở biên bản mới
function renderHandoverPreviewModal() {
  return `
    <div id="handoverSlipModal" onclick="handleModalBackdropClick(event)" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.52); z-index: 9999; align-items: center; justify-content: center; padding: 16px;">
      <div class="handover-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="handoverModalTitle" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; width: 100%; max-width: 820px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 44px rgba(15, 23, 42, 0.22);">
        <div style="flex-shrink: 0; padding: 14px 22px; background: #FFFFFF; border-bottom: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
          <div>
            <h3 id="handoverModalTitle" style="font-size: 15px; font-weight: 700; color: #0F172A; margin: 0;">Xem trước Biên bản Giao ca</h3>
          </div>
          <button type="button" onclick="closeHandoverSlipModal()" aria-label="Đóng" style="width: 32px; height: 32px; border-radius: 8px; border: 1px solid #E2E8F0; background: #FFFFFF; color: #475569; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div id="handoverModalBody" class="modal-body" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 20px 24px; background: #FFFFFF;">
          <div id="printableSlipArea"></div>
        </div>

        <div style="flex-shrink: 0; padding: 14px 22px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: flex-end; gap: 10px;">
          <button type="button" onclick="closeHandoverSlipModal()" style="height: 38px; padding: 0 18px; border: 1px solid #E2E8F0; background: #FFFFFF; border-radius: 8px; font-size: 13px; font-weight: 600; color: #334155; cursor: pointer;">
            Đóng
          </button>
          <button type="button" id="btnModalPrintPdf" onclick="printHandoverSlip()" style="height: 38px; padding: 0 18px; border: none; background: #0088FF; color: #FFFFFF; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 7px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 6 2 18 2 18 9"></polyline>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
              <rect x="6" y="14" width="12" height="8"></rect>
            </svg>
            <span>In / Lưu PDF</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Đây là code để sinh bộ hàm dựng HTML mẫu Biên bản Bàn giao ca chuẩn kế toán (Times New Roman, Logo góc trên trái, Watermark giữa trang nền bảng trong suốt)
// Cách code hoạt động: Tạo một nguồn sự thật duy nhất (buildAccountingVoucherHtml) cho cả Modal xem trước và Iframe in A4, tự động chuyển ảnh sang bản dự phòng /img/Logo.png hoặc báo lỗi tiếng Việt nếu không tải được logo chính thức
function buildVoucherTemplateScriptHelper() {
  return `
      let lastLogoToastAt = 0;

      function handleVoucherLogoError(imgEl) {
        if (!imgEl) return;
        const fallbackSrc = imgEl.getAttribute('data-fallback-src');
        if (fallbackSrc && imgEl.getAttribute('data-tried-fallback') !== '1') {
          imgEl.setAttribute('data-tried-fallback', '1');
          imgEl.src = fallbackSrc;
          return;
        }
        imgEl.setAttribute('data-logo-failed', '1');
        imgEl.style.display = 'none';
        const now = Date.now();
        if (now - lastLogoToastAt > 1500) {
          lastLogoToastAt = now;
          notifyToast('Không thể tải tệp ảnh logo Gays Station (/img/Logo_Transparent.png). Vui lòng kiểm tra kết nối máy chủ!', 'error');
        }
      }
      window.handleVoucherLogoError = handleVoucherLogoError;

      function buildAccountingVoucherHtml(slip, isPrintMode) {
        const originBase = (typeof window !== 'undefined' && window.location && window.location.origin) ? window.location.origin : '';
        const logoUrl = originBase + '/img/Logo_Transparent.png';
        const fallbackLogoUrl = originBase + '/img/Logo.png';
        const borderColor = isPrintMode ? '#000000' : '#334155';
        const sheetPadding = isPrintMode ? '14mm 16mm' : '6px 4px';
        const txs = Array.isArray(slip.transactions) ? slip.transactions : [];
        const cashCount = txs.filter((t) => t.paymentMethod === 'Tiền mặt').length;
        const bankCount = txs.filter((t) => t.paymentMethod === 'Chuyển khoản').length;
        const totalRev = Number(slip.totalRevenue ?? (Number(slip.totalCashInShift || 0) + Number(slip.totalBankInShift || 0)));
        const diffVal = Number(slip.difference || 0);
        const diffText = diffVal === 0
          ? '0 ₫ (Khớp sổ sách)'
          : (diffVal > 0 ? '+' : '') + fmtVnd(diffVal);

        let txBodyRows = '';
        if (txs.length === 0) {
          txBodyRows = '<tr><td colspan="6" style="border: 1px solid ' + borderColor + '; padding: 10px 8px; text-align: center; color: #000000; background: transparent;">Không có giao dịch phát sinh trong ca trực này.</td></tr>';
        } else {
          txBodyRows = txs.map((t) => {
            const txCode = esc(t.code || t.id || '');
            const txTime = esc(String(t.time || '08:00:00').slice(0, 8));
            const memberLabel = esc((t.memberName || t.member || 'Hội viên') + (t.packageName ? ' (' + t.packageName + ')' : ''));
            const descLabel = esc(t.description || 'Thu phí dịch vụ');
            const methodLabel = esc(t.paymentMethod || 'Tiền mặt');
            const amtLabel = esc(fmtVnd(t.amount || 0));
            return '<tr style="background: transparent;">' +
              '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; font-variant-numeric: tabular-nums; white-space: nowrap; font-weight: 700; color: #000000; background: transparent;">' + txCode + '</td>' +
              '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; font-variant-numeric: tabular-nums; white-space: nowrap; color: #000000; background: transparent;">' + txTime + '</td>' +
              '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; color: #000000; background: transparent;">' + memberLabel + '</td>' +
              '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; color: #000000; background: transparent;">' + descLabel + '</td>' +
              '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; white-space: nowrap; color: #000000; background: transparent;">' + methodLabel + '</td>' +
              '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; color: #000000; background: transparent;">' + amtLabel + '</td>' +
            '</tr>';
          }).join('');
        }

        const txFooterRow = '<tr style="background: transparent;">' +
          '<td colspan="5" style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: right; font-weight: 700; color: #000000; background: transparent;">' +
            'Tổng cộng (' + txs.length + ' GD: Tiền mặt ' + fmtVnd(slip.totalCashInShift || 0) + ' [' + cashCount + ' GD] | Chuyển khoản ' + fmtVnd(slip.totalBankInShift || 0) + ' [' + bankCount + ' GD])' +
          '</td>' +
          '<td style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; color: #000000; background: transparent;">' +
            fmtVnd(totalRev) +
          '</td>' +
        '</tr>';

        return '' +
          '<div class="voucher-a4-sheet" style="position: relative; overflow: hidden; background: #FFFFFF; color: #000000; padding: ' + sheetPadding + '; font-family: &quot;Times New Roman&quot;, Times, serif; font-size: 11pt; line-height: 1.38; -webkit-print-color-adjust: exact; print-color-adjust: exact;">' +
            '<img src="' + esc(logoUrl) + '" data-fallback-src="' + esc(fallbackLogoUrl) + '" alt="" aria-hidden="true" class="voucher-logo-img voucher-watermark-logo" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 360px; max-width: 54%; height: auto; opacity: 0.065; filter: grayscale(100%); -webkit-print-color-adjust: exact; print-color-adjust: exact; pointer-events: none; user-select: none; z-index: 0;" />' +
            '<div class="voucher-content-layer" style="position: relative; z-index: 1; background: transparent;">' +
              '<div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 1.5px solid #000000; padding-bottom: 10px; margin-bottom: 12px;">' +
                '<div style="display: flex; align-items: center; gap: 12px; max-width: 63%;">' +
                  '<img src="' + esc(logoUrl) + '" data-fallback-src="' + esc(fallbackLogoUrl) + '" alt="Logo Gays Station" class="voucher-logo-img voucher-header-logo" style="height: 52px; width: auto; object-fit: contain; display: block; flex-shrink: 0; border: 0; background: transparent;" />' +
                  '<div style="min-width: 0;">' +
                    '<div style="font-size: 13.5pt; font-weight: 700; color: #000000; line-height: 1.22; letter-spacing: 0.2px;">GAYS STATION</div>' +
                    '<div style="font-size: 10.5pt; font-weight: 700; color: #000000; margin-top: 2px; line-height: 1.32;">' + esc(slip.branch || 'Chi nhánh') + '</div>' +
                    '<div style="font-size: 10.5pt; color: #000000; margin-top: 1px; line-height: 1.32;">Địa chỉ: ' + esc(slip.branchAddress || slip.branch || '') + '</div>' +
                  '</div>' +
                '</div>' +
                '<div style="text-align: right; font-size: 10.5pt; line-height: 1.38; color: #000000; font-variant-numeric: tabular-nums; flex-shrink: 0;">' +
                  '<div>Mã biên bản: <b>' + esc(slip.handoverCode) + '</b></div>' +
                  '<div style="margin-top: 2px;">Ngày lập: <b>' + esc(slip.date) + '</b></div>' +
                  '<div style="margin-top: 2px;">Ca trực: <b>' + esc(slip.shiftName) + '</b></div>' +
                '</div>' +
              '</div>' +

              '<div style="text-align: center; margin-bottom: 12px;">' +
                '<h2 style="font-size: 15.5pt; font-weight: 700; color: #000000; margin: 0; text-transform: uppercase; line-height: 1.3;">BIÊN BẢN BÀN GIAO CA VÀ ĐỐI SOÁT SỔ QUỸ</h2>' +
              '</div>' +

              '<div style="font-size: 11.5pt; font-weight: 700; color: #000000; margin-bottom: 5px; text-transform: uppercase;">I. Tổng hợp đối soát sổ quỹ</div>' +
              '<table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 11pt; line-height: 1.36; background: transparent; color: #000000;">' +
                '<thead style="background: transparent;">' +
                  '<tr style="background: transparent;">' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: center; width: 46px; background: transparent; color: #000000; font-weight: 700;">STT</th>' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: left; background: transparent; color: #000000; font-weight: 700;">Nội dung đối soát</th>' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: right; width: 165px; background: transparent; color: #000000; font-weight: 700;">Số tiền (VNĐ)</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody style="background: transparent;">' +
                  '<tr style="background: transparent;">' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; font-variant-numeric: tabular-nums; background: transparent;">1</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; background: transparent;">Tiền quỹ đầu ca nhận từ ca trước</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; background: transparent;">' + fmtVnd(slip.openingCash) + '</td>' +
                  '</tr>' +
                  '<tr style="background: transparent;">' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; font-variant-numeric: tabular-nums; background: transparent;">2</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; background: transparent;">Cộng (+) Tổng thu Tiền mặt trong ca (' + cashCount + ' giao dịch)</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; background: transparent;">' + fmtVnd(slip.totalCashInShift) + '</td>' +
                  '</tr>' +
                  '<tr style="background: transparent;">' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; font-variant-numeric: tabular-nums; font-weight: 700; background: transparent;">3</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; font-weight: 700; background: transparent;">Bằng (=) Tiền mặt sổ sách phải có trong két cuối ca (1 + 2)</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; background: transparent;">' + fmtVnd(slip.expectedEndingCash) + '</td>' +
                  '</tr>' +
                  '<tr style="background: transparent;">' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; font-variant-numeric: tabular-nums; background: transparent;">4</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; background: transparent;">Doanh thu Chuyển khoản VietQR / Thẻ (' + bankCount + ' giao dịch - vào tài khoản ngân hàng, không tính vào két tiền mặt)</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; background: transparent;">' + fmtVnd(slip.totalBankInShift) + '</td>' +
                  '</tr>' +
                  '<tr style="background: transparent;">' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; font-variant-numeric: tabular-nums; font-weight: 700; background: transparent;">5</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; font-weight: 700; background: transparent;">Tổng doanh thu toàn ca (Tiền mặt + Chuyển khoản) (2 + 4)</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; background: transparent;">' + fmtVnd(totalRev) + '</td>' +
                  '</tr>' +
                  '<tr style="background: transparent;">' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; font-variant-numeric: tabular-nums; font-weight: 700; background: transparent;">6</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; font-weight: 700; background: transparent;">Tiền mặt thực kiểm trong két cuối ca (theo biên bản kiểm đếm)</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; background: transparent;">' + fmtVnd(slip.actualEndingCash) + '</td>' +
                  '</tr>' +
                  '<tr style="background: transparent;">' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: center; font-variant-numeric: tabular-nums; background: transparent;">-</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; background: transparent;">Chênh lệch tiền két (Thực kiểm - Sổ sách) (6 - 3)</td>' +
                    '<td style="border: 1px solid ' + borderColor + '; padding: 4.5px 7px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; background: transparent;">' + esc(diffText) + '</td>' +
                  '</tr>' +
                '</tbody>' +
              '</table>' +

              '<div style="font-size: 11.5pt; font-weight: 700; color: #000000; margin-bottom: 5px; text-transform: uppercase;">II. Bảng kê chi tiết giao dịch trong ca</div>' +
              '<table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 11pt; line-height: 1.35; background: transparent; color: #000000;">' +
                '<thead style="background: transparent;">' +
                  '<tr style="background: transparent;">' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: left; white-space: nowrap; background: transparent; color: #000000; font-weight: 700;">Mã GD</th>' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: left; white-space: nowrap; background: transparent; color: #000000; font-weight: 700;">Giờ</th>' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: left; background: transparent; color: #000000; font-weight: 700;">Hội viên</th>' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: left; background: transparent; color: #000000; font-weight: 700;">Nội dung</th>' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: center; white-space: nowrap; background: transparent; color: #000000; font-weight: 700;">Hình thức</th>' +
                    '<th style="border: 1px solid ' + borderColor + '; padding: 5px 7px; text-align: right; white-space: nowrap; background: transparent; color: #000000; font-weight: 700;">Số tiền</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody style="background: transparent;">' + txBodyRows + '</tbody>' +
                '<tfoot style="background: transparent;">' + txFooterRow + '</tfoot>' +
              '</table>' +

              '<div style="margin-bottom: 14px; font-size: 11pt; line-height: 1.38; color: #000000;">' +
                '<div style="font-size: 11.5pt; font-weight: 700; text-transform: uppercase; margin-bottom: 4px; color: #000000;">III. Ghi chú bàn giao thiết bị &amp; tiền két</div>' +
                '<div style="color: #000000;">' + esc(slip.notes || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.') + '</div>' +
              '</div>' +

              '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; text-align: center; margin-top: 16px; page-break-inside: avoid; break-inside: avoid; color: #000000;">' +
                '<div>' +
                  '<div style="font-size: 11.5pt; font-weight: 700; color: #000000;">BÊN GIAO CA</div>' +
                  '<div style="font-size: 11pt; font-style: italic; color: #000000; margin-top: 2px;">(Ký và ghi rõ họ tên)</div>' +
                  '<div style="height: 52px;"></div>' +
                  '<div style="font-size: 11.5pt; font-weight: 700; color: #000000;">' + esc(slip.handoverStaff || 'Nhân viên giao ca') + '</div>' +
                '</div>' +
                '<div>' +
                  '<div style="font-size: 11.5pt; font-weight: 700; color: #000000;">BÊN NHẬN CA</div>' +
                  '<div style="font-size: 11pt; font-style: italic; color: #000000; margin-top: 2px;">(Ký và ghi rõ họ tên)</div>' +
                  '<div style="height: 52px;"></div>' +
                  '<div style="font-size: 11.5pt; font-weight: 700; color: #000000;">' + esc(slip.receivingStaff || 'Nhân viên nhận ca') + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      }
  `;
}

// Đây là code để xử lý đồng bộ tải ảnh logo/watermark trong hidden iframe và gọi lệnh in A4 không dính URL trình duyệt
// Cách code hoạt động: Nạp HTML chứng từ với @page margin 0 và print-color-adjust exact vào iframe ẩn, dùng Promise chờ tất cả thẻ img (logo góc trái và watermark) tải xong hoàn toàn (kèm fallback 500ms) rồi mới gọi contentWindow.print(), đồng thời báo lỗi tiếng Việt rõ ràng nếu thiếu dữ liệu, lỗi tải logo hoặc bị chặn cửa sổ in
function buildVoucherPrintExecutionScriptHelper() {
  return `
      function waitForIframeImages(doc, timeoutMs) {
        const imgs = Array.from(doc.querySelectorAll('img'));
        if (imgs.length === 0) {
          return Promise.resolve({ ok: true, timedOut: false });
        }

        const imgPromises = imgs.map((img) => new Promise((resolve) => {
          let settled = false;
          const finish = (ok) => {
            if (settled) return;
            settled = true;
            resolve(ok);
          };
          const handleError = () => {
            const fallbackSrc = img.getAttribute('data-fallback-src');
            if (fallbackSrc && img.getAttribute('data-tried-fallback') !== '1') {
              img.setAttribute('data-tried-fallback', '1');
              img.src = fallbackSrc;
              return;
            }
            img.setAttribute('data-logo-failed', '1');
            finish(false);
          };
          const handleLoad = () => {
            finish(img.naturalWidth > 0);
          };

          if (img.complete) {
            if (img.naturalWidth > 0) {
              finish(true);
              return;
            }
            img.addEventListener('load', handleLoad);
            img.addEventListener('error', handleError);
            handleError();
            return;
          }

          img.addEventListener('load', handleLoad);
          img.addEventListener('error', handleError);
        }));

        const allDone = Promise.all(imgPromises).then((results) => ({
          ok: results.every(Boolean),
          timedOut: false
        }));

        const fallbackTimer = new Promise((resolve) => {
          setTimeout(() => {
            const hasExplicitError = imgs.some((img) => img.getAttribute('data-logo-failed') === '1');
            resolve({ ok: !hasExplicitError, timedOut: true });
          }, timeoutMs || 500);
        });

        return Promise.race([allDone, fallbackTimer]);
      }

      async function printHandoverSlip() {
        if (!currentViewingSlip || !currentViewingSlip.handoverCode) {
          notifyToast('Không tìm thấy dữ liệu biên bản bàn giao ca để thực hiện in. Vui lòng đóng và mở lại biên bản!', 'error');
          return;
        }
        let iframe = null;
        try {
          const existingFrame = document.getElementById('printHandoverIframe');
          if (existingFrame) existingFrame.remove();

          iframe = document.createElement('iframe');
          iframe.id = 'printHandoverIframe';
          iframe.setAttribute('aria-hidden', 'true');
          iframe.style.position = 'fixed';
          iframe.style.right = '0';
          iframe.style.bottom = '0';
          iframe.style.width = '0';
          iframe.style.height = '0';
          iframe.style.border = '0';
          iframe.style.visibility = 'hidden';
          document.body.appendChild(iframe);

          const win = iframe.contentWindow;
          const doc = win && win.document;
          if (!win || !doc) {
            iframe.remove();
            notifyToast('Trình duyệt đang chặn cửa sổ in hoặc không thể khởi tạo khung in biên bản. Vui lòng kiểm tra quyền trình duyệt và thử lại!', 'error');
            return;
          }

          const voucherHtml = buildAccountingVoucherHtml(currentViewingSlip, true);
          doc.open();
          doc.write('<!DOCTYPE html><html lang="vi">' +
            '<head>' +
              '<meta charset="UTF-8">' +
              '<title>' + esc(currentViewingSlip.handoverCode) + ' - Biên bản Bàn giao Ca</title>' +
              '<style>' +
                '@page { size: A4 portrait; margin: 0; }' +
                '* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
                'html, body { margin: 0; padding: 0; width: 100%; background: #FFFFFF; color: #000000; font-family: "Times New Roman", Times, serif; }' +
                '.voucher-a4-sheet, .voucher-a4-sheet * { font-family: "Times New Roman", Times, serif; }' +
                '.voucher-a4-sheet table, .voucher-a4-sheet thead, .voucher-a4-sheet tbody, .voucher-a4-sheet tfoot, .voucher-a4-sheet tr, .voucher-a4-sheet th, .voucher-a4-sheet td { background: transparent !important; background-color: transparent !important; }' +
              '</style>' +
            '</head>' +
            '<body>' + voucherHtml + '</body>' +
          '</html>');
          doc.close();

          let cleaned = false;
          const cleanupIframe = () => {
            if (cleaned) return;
            cleaned = true;
            setTimeout(() => {
              if (iframe && iframe.parentNode) iframe.remove();
            }, 300);
          };

          try {
            win.addEventListener('afterprint', cleanupIframe);
          } catch (_ignore) {}

          const imgResult = await waitForIframeImages(doc, 500);
          if (!iframe.parentNode) return;

          if (!imgResult.ok) {
            cleanupIframe();
            notifyToast('Không thể tải tệp ảnh logo Gays Station (/img/Logo_Transparent.png) khi chuẩn bị bản in. Vui lòng kiểm tra kết nối máy chủ và thử lại!', 'error');
            return;
          }

          const triggerPrint = () => {
            try {
              win.focus();
              win.print();
              setTimeout(cleanupIframe, 60000);
            } catch (_printErr) {
              cleanupIframe();
              notifyToast('Trình duyệt đang chặn cửa sổ in tự động. Vui lòng cho phép quyền In / Pop-up hoặc nhấn Ctrl + P và thử lại!', 'error');
            }
          };

          if (typeof win.requestAnimationFrame === 'function') {
            win.requestAnimationFrame(() => triggerPrint());
          } else {
            triggerPrint();
          }
        } catch (_err) {
          if (iframe && iframe.parentNode) iframe.remove();
          notifyToast('Trình duyệt đang chặn cửa sổ in tự động hoặc không thể xuất file PDF. Vui lòng kiểm tra cài đặt trình duyệt và thử lại!', 'error');
        }
      }
      window.printHandoverSlip = printHandoverSlip;
  `;
}

// Đây là code để sinh toàn bộ script tương tác phía trình duyệt cho trang Giao ca & Sổ quỹ
// Cách code hoạt động: Điều phối bộ lọc chi nhánh/ca/ngày, bộ lọc nhanh hình thức thanh toán và tìm kiếm giao dịch cập nhật đồng bộ tfoot + phân trang, tính đối soát thực kiểm thời gian thực (báo lỗi nếu để trống hoặc âm), gọi API /api/handovers/:id để dựng mẫu chứng từ A4 Times New Roman có logo & watermark cho Modal & In iframe độc lập
function buildHandoverClientScripts(ctx) {
  const initialState = {
    expectedCash: ctx.expectedEndingCash,
    openingCash: ctx.openingCash,
    cashTotal: ctx.cashTotal,
    bankTotal: ctx.bankTotal,
    totalRevenue: ctx.totalRevenue,
    activeShift: ctx.normShift,
    activeShiftName: ctx.resolvedShiftName,
    activeBranchId: ctx.activeBranchId,
    activeBranch: ctx.activeBranch,
    activeBranchCode: ctx.activeBranchCode,
    activeBranchAddress: ctx.activeBranchAddress,
    selectedDate: ctx.selectedDate,
    selectedSqlDate: ctx.selectedSqlDate,
    giverDisplayName: ctx.giverDisplayName,
    previewSlipCode: ctx.previewSlipCode,
    isAllMode: ctx.isAllMode,
    existingHandover: ctx.existingHandover,
    currentShiftTx: ctx.filteredTx
  };

  return `
    <script>
      (function() {
      const HANDOVER_STATE = ${safeJsonEmbed(initialState)};
      const EXPECTED_CASH = HANDOVER_STATE.expectedCash;
      const OPENING_CASH = HANDOVER_STATE.openingCash;
      const CASH_TOTAL = HANDOVER_STATE.cashTotal;
      const BANK_TOTAL = HANDOVER_STATE.bankTotal;
      const TOTAL_REVENUE = HANDOVER_STATE.totalRevenue;
      const ACTIVE_SHIFT = HANDOVER_STATE.activeShift;
      const ACTIVE_SHIFT_NAME = HANDOVER_STATE.activeShiftName;
      const ACTIVE_BRANCH = HANDOVER_STATE.activeBranch;
      const ACTIVE_BRANCH_CODE = HANDOVER_STATE.activeBranchCode;
      const ACTIVE_BRANCH_ADDRESS = HANDOVER_STATE.activeBranchAddress;
      const SELECTED_DATE = HANDOVER_STATE.selectedDate;
      const CURRENT_USER_NAME = HANDOVER_STATE.giverDisplayName;
      const CURRENT_SHIFT_TX = HANDOVER_STATE.currentShiftTx || [];
      let currentViewingSlip = null;
      let activePaymentFilter = 'all';
      let currentLedgerPage = 1;

      function esc(val) {
        return String(val == null ? '' : val)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function fmtVnd(amount) {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
      }

      function notifyToast(msg, type) {
        if (typeof window.showToast === 'function') {
          window.showToast(msg, type || 'error');
        } else {
          alert(msg);
        }
      }

      function parseActualCashState(rawValue) {
        const trimmed = String(rawValue == null ? '' : rawValue).trim();
        if (!trimmed) {
          return { valid: false, empty: true, negative: false, value: null };
        }
        const isNegative = trimmed.startsWith('-');
        const digits = trimmed.replace(/[^0-9]/g, '');
        if (!digits) {
          return { valid: false, empty: !isNegative, negative: isNegative, value: null };
        }
        const num = parseInt(digits, 10);
        if (isNegative) {
          return { valid: false, empty: false, negative: true, value: -num };
        }
        return { valid: true, empty: false, negative: false, value: num };
      }

      function formatCashInput(input) {
        if (HANDOVER_STATE.existingHandover || HANDOVER_STATE.isAllMode) return;
        const rawStr = String(input.value || '').trim();
        const isNegative = rawStr.startsWith('-');
        const digits = rawStr.replace(/[^0-9]/g, '');
        if (!digits) {
          input.value = isNegative ? '-' : '';
          calculateDifference();
          return;
        }
        const num = parseInt(digits, 10);
        input.value = (isNegative ? '-' : '') + new Intl.NumberFormat('vi-VN').format(num);
        calculateDifference();
      }

      function calculateDifference() {
        const input = document.getElementById('actualCashInput');
        const badge = document.getElementById('diffBadgeText');
        const cashErr = document.getElementById('actualCashError');
        const notesErr = document.getElementById('notesError');
        const expActualEl = document.getElementById('explainerActualCash');
        const expDiffEl = document.getElementById('explainerDiff');
        if (!input || !badge) return;

        const parsed = parseActualCashState(input.value);
        if (parsed.empty) {
          if (cashErr) {
            cashErr.innerText = 'Vui lòng nhập số tiền mặt thực kiểm trong két cuối ca!';
            cashErr.style.display = 'block';
          }
          badge.innerHTML = '<span style="color: #DC2626;">Chưa nhập số tiền mặt thực kiểm</span>';
          if (expActualEl) expActualEl.innerText = 'Chưa nhập';
          if (expDiffEl) {
            expDiffEl.style.color = '#DC2626';
            expDiffEl.innerText = 'Chưa đối soát';
          }
          return;
        }

        if (parsed.negative || !parsed.valid) {
          if (cashErr) {
            cashErr.innerText = 'Số tiền thực kiểm trong két không hợp lệ (không được nhập số âm)!';
            cashErr.style.display = 'block';
          }
          badge.innerHTML = '<span style="color: #DC2626;">Giá trị không hợp lệ (không được nhập số âm)</span>';
          if (expActualEl) expActualEl.innerText = parsed.value !== null ? fmtVnd(parsed.value) : 'Không hợp lệ';
          if (expDiffEl) {
            expDiffEl.style.color = '#DC2626';
            expDiffEl.innerText = 'Không hợp lệ';
          }
          return;
        }

        if (cashErr) cashErr.style.display = 'none';
        const val = parsed.value;
        const diff = val - EXPECTED_CASH;

        if (expActualEl) expActualEl.innerText = fmtVnd(val);
        if (expDiffEl) {
          expDiffEl.style.color = diff === 0 ? '#0F172A' : '#DC2626';
          expDiffEl.innerText = diff === 0
            ? '0 ₫ (Khớp sổ sách)'
            : (diff > 0 ? '+' : '') + fmtVnd(diff);
        }

        if (diff === 0) {
          badge.innerHTML = '<span style="color: #15803D;">Khớp sổ sách (Chênh lệch: 0 ₫)</span>';
          if (notesErr) notesErr.style.display = 'none';
        } else if (diff > 0) {
          badge.innerHTML = '<span style="color: #DC2626;">Dư quỹ két: +' + fmtVnd(diff) + ' (Bắt buộc nhập lý do)</span>';
        } else {
          badge.innerHTML = '<span style="color: #DC2626;">Thâm hụt quỹ két: ' + fmtVnd(diff) + ' (Bắt buộc nhập lý do)</span>';
        }
      }

      function clearStaffError() {
        const staffErr = document.getElementById('staffError');
        if (staffErr) staffErr.style.display = 'none';
      }

      function setTransactionPaymentFilter(method, btn) {
        activePaymentFilter = method || 'all';
        document.querySelectorAll('#txPaymentFilterGroup .tx-method-btn').forEach((el) => {
          const isTarget = el.getAttribute('data-method') === activePaymentFilter;
          el.classList.toggle('is-active', isTarget);
          el.style.background = isTarget ? '#0088FF' : 'transparent';
          el.style.color = isTarget ? '#FFFFFF' : '#334155';
        });
        currentLedgerPage = 1;
        applyTransactionFilters();
      }

      function handleTransactionSearchInput() {
        currentLedgerPage = 1;
        applyTransactionFilters();
      }

      function applyTransactionFilters() {
        const searchEl = document.getElementById('txSearchInput');
        const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
        const rows = Array.from(document.querySelectorAll('#transactionTbody .tx-row'));
        const tbody = document.getElementById('transactionTbody');
        if (!tbody) return;

        const oldFilterEmpty = tbody.querySelector('.tx-filter-empty-row');
        if (oldFilterEmpty) oldFilterEmpty.remove();

        const matchedRows = [];
        let cashCount = 0;
        let cashSum = 0;
        let bankCount = 0;
        let bankSum = 0;

        rows.forEach((r) => {
          const code = (r.getAttribute('data-code') || '').toLowerCase();
          const mem = (r.getAttribute('data-member') || '').toLowerCase();
          const pkg = (r.getAttribute('data-package') || '').toLowerCase();
          const method = r.getAttribute('data-method') || '';
          const amount = Number(r.getAttribute('data-amount') || 0);

          const matchMethod = activePaymentFilter === 'all' || method === activePaymentFilter;
          const matchKeyword = !q || code.includes(q) || mem.includes(q) || pkg.includes(q);
          if (matchMethod && matchKeyword) {
            matchedRows.push(r);
            if (method === 'Tiền mặt') {
              cashCount++;
              cashSum += amount;
            } else {
              bankCount++;
              bankSum += amount;
            }
          } else {
            r.style.display = 'none';
          }
        });

        const tfootCashCount = document.getElementById('tfootCashCount');
        const tfootCashTotal = document.getElementById('tfootCashTotal');
        const tfootBankCount = document.getElementById('tfootBankCount');
        const tfootBankTotal = document.getElementById('tfootBankTotal');
        const tfootAllCount = document.getElementById('tfootAllCount');
        const tfootGrandTotal = document.getElementById('tfootGrandTotal');

        if (tfootCashCount) tfootCashCount.innerText = String(cashCount);
        if (tfootCashTotal) tfootCashTotal.innerText = fmtVnd(cashSum);
        if (tfootBankCount) tfootBankCount.innerText = String(bankCount);
        if (tfootBankTotal) tfootBankTotal.innerText = fmtVnd(bankSum);
        if (tfootAllCount) tfootAllCount.innerText = String(matchedRows.length);
        if (tfootGrandTotal) tfootGrandTotal.innerText = fmtVnd(cashSum + bankSum);

        const perPage = 5;
        const totalPages = Math.max(1, Math.ceil(matchedRows.length / perPage));
        if (currentLedgerPage > totalPages) currentLedgerPage = totalPages;
        const start = (currentLedgerPage - 1) * perPage;
        const end = start + perPage;

        matchedRows.forEach((r, idx) => {
          r.style.display = (idx >= start && idx < end) ? '' : 'none';
        });

        if (rows.length > 0 && matchedRows.length === 0) {
          const emptyTr = document.createElement('tr');
          emptyTr.className = 'tx-filter-empty-row';
          emptyTr.innerHTML = '<td colspan="8" style="text-align: center; color: #64748B; padding: 28px 20px; font-size: 13px;">Không tìm thấy giao dịch phù hợp với bộ lọc hiện tại.</td>';
          tbody.appendChild(emptyTr);
        }

        const pgFooter = document.getElementById('txPaginationFooter');
        const pgInfo = document.getElementById('txPaginationInfo');
        const pgBtns = document.getElementById('txPageButtons');

        if (pgFooter && pgInfo && pgBtns) {
          if (matchedRows.length <= perPage) {
            pgFooter.style.display = 'none';
          } else {
            pgFooter.style.display = 'flex';
            pgInfo.innerHTML = 'Hiển thị <b>' + (start + 1) + ' - ' + Math.min(end, matchedRows.length) + '</b> trên tổng số <b>' + matchedRows.length + '</b> giao dịch';
            let btnHtml = '';
            for (let p = 1; p <= totalPages; p++) {
              const isAct = p === currentLedgerPage;
              btnHtml += '<button type="button" class="page-num-btn ' + (isAct ? 'is-active' : '') + '" onclick="goToLedgerPage(' + p + ')" style="width: 30px; height: 30px; border-radius: 6px; border: 1px solid ' + (isAct ? '#0088FF' : '#E2E8F0') + '; background: ' + (isAct ? '#0088FF' : '#FFFFFF') + '; color: ' + (isAct ? '#FFFFFF' : '#0F172A') + '; font-weight: 700; font-size: 12px; cursor: pointer;">' + p + '</button>';
            }
            pgBtns.innerHTML = btnHtml;
          }
        }
      }

      function goToLedgerPage(page) {
        currentLedgerPage = page || 1;
        applyTransactionFilters();
      }

      ${buildVoucherTemplateScriptHelper()}

      function showModalWithSlip(slip) {
        currentViewingSlip = slip;
        const modal = document.getElementById('handoverSlipModal');
        const body = document.getElementById('handoverModalBody');
        const area = document.getElementById('printableSlipArea');
        if (!modal || !body || !area) return;

        area.innerHTML = buildAccountingVoucherHtml(slip, false);
        area.querySelectorAll('img.voucher-logo-img').forEach((img) => {
          if (img.complete && img.naturalWidth === 0) {
            handleVoucherLogoError(img);
          } else {
            img.addEventListener('error', () => handleVoucherLogoError(img));
          }
        });
        document.body.style.overflow = 'hidden';
        modal.style.display = 'flex';
        body.scrollTop = 0;
        requestAnimationFrame(() => {
          body.scrollTop = 0;
        });
      }

      async function openHandoverReceiptModalById(recordId) {
        try {
          const res = await fetch('/api/handovers/' + encodeURIComponent(recordId), {
            cache: 'no-store',
            credentials: 'same-origin'
          });
          let json = null;
          try {
            json = await res.json();
          } catch (_err) {
            json = null;
          }
          if (res.status === 503 || !json) {
            notifyToast((json && json.message) || 'Không thể kết nối tới Cơ sở dữ liệu MySQL (XAMPP 127.0.0.1:3306). Vui lòng bật MySQL và thử lại.', 'error');
            return;
          }
          if (!res.ok || !json.success || !json.data) {
            notifyToast((json && json.message) || 'Không tìm thấy dữ liệu biên bản trong Cơ sở dữ liệu MySQL!', 'error');
            return;
          }
          showModalWithSlip(json.data);
        } catch (_err) {
          notifyToast('Lỗi kết nối máy chủ khi tải chi tiết biên bản giao ca từ MySQL.', 'error');
        }
      }
      window.openHandoverReceiptModalById = openHandoverReceiptModalById;

      function isInvalidSelfHandover(val) {
        if (!val) return false;
        if (ACTIVE_SHIFT === 'morning' && val.includes('Lê Minh Khôi')) return true;
        if (ACTIVE_SHIFT === 'afternoon' && val.includes('Phạm Thu Hà')) return true;
        if (ACTIVE_SHIFT === 'evening' && val.includes('Đặng Quốc Bảo')) return true;
        return false;
      }

      function openHandoverSlipModal() {
        if (HANDOVER_STATE.existingHandover) {
          openHandoverReceiptModalById(HANDOVER_STATE.existingHandover.id);
          return;
        }
        if (HANDOVER_STATE.isAllMode) {
          notifyToast('Vui lòng chọn một chi nhánh và một ca trực cụ thể trước khi xem biên bản bàn giao.', 'error');
          return;
        }

        const select = document.getElementById('receivingStaffSelect');
        const staffErr = document.getElementById('staffError');
        const cashInput = document.getElementById('actualCashInput');
        const cashErr = document.getElementById('actualCashError');
        const parsed = parseActualCashState(cashInput ? cashInput.value : '');

        if (parsed.empty) {
          if (cashErr) {
            cashErr.innerText = 'Vui lòng nhập số tiền mặt thực kiểm trong két cuối ca!';
            cashErr.style.display = 'block';
          }
          notifyToast('Vui lòng nhập số tiền mặt thực kiểm trong két cuối ca!', 'error');
          if (cashInput) cashInput.focus();
          return;
        }

        if (parsed.negative || !parsed.valid) {
          if (cashErr) {
            cashErr.innerText = 'Số tiền thực kiểm trong két không hợp lệ (không được nhập số âm)!';
            cashErr.style.display = 'block';
          }
          notifyToast('Số tiền thực kiểm trong két không hợp lệ (không được nhập số âm)!', 'error');
          if (cashInput) cashInput.focus();
          return;
        }

        if (!select || !select.value) {
          if (staffErr) {
            staffErr.innerText = 'Vui lòng chọn nhân viên nhận ca kế tiếp!';
            staffErr.style.display = 'block';
          }
          notifyToast('Vui lòng chọn nhân viên nhận ca kế tiếp!', 'error');
          if (select) select.focus();
          return;
        }

        if (isInvalidSelfHandover(select.value)) {
          if (staffErr) {
            staffErr.innerText = 'Không thể bàn giao cho chính nhân viên hoặc cùng ca trực hiện tại!';
            staffErr.style.display = 'block';
          }
          notifyToast('Không thể bàn giao cho chính nhân viên hoặc cùng ca trực hiện tại!', 'error');
          if (select) select.focus();
          return;
        }

        if (staffErr) staffErr.style.display = 'none';
        if (cashErr) cashErr.style.display = 'none';

        const actualVal = parsed.value;
        const diff = actualVal - EXPECTED_CASH;
        const notesVal = (document.getElementById('handoverNotes')?.value || '').trim() || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.';
        const receivingDisplay = select.value.trim();

        showModalWithSlip({
          handoverCode: HANDOVER_STATE.previewSlipCode,
          date: SELECTED_DATE,
          branch: ACTIVE_BRANCH,
          branchCode: ACTIVE_BRANCH_CODE,
          branchAddress: ACTIVE_BRANCH_ADDRESS,
          shift: ACTIVE_SHIFT,
          shiftName: ACTIVE_SHIFT_NAME,
          openingCash: OPENING_CASH,
          totalCashInShift: CASH_TOTAL,
          totalBankInShift: BANK_TOTAL,
          totalRevenue: TOTAL_REVENUE,
          expectedEndingCash: EXPECTED_CASH,
          actualEndingCash: actualVal,
          difference: diff,
          notes: notesVal,
          handoverStaff: CURRENT_USER_NAME,
          receivingStaff: receivingDisplay,
          transactions: CURRENT_SHIFT_TX
        });
      }
      window.openHandoverSlipModal = openHandoverSlipModal;

      function closeHandoverSlipModal() {
        const modal = document.getElementById('handoverSlipModal');
        if (modal) modal.style.display = 'none';
        document.body.style.overflow = '';
        currentViewingSlip = null;
      }
      window.closeHandoverSlipModal = closeHandoverSlipModal;

      function handleModalBackdropClick(event) {
        if (event && event.target && event.target.id === 'handoverSlipModal') {
          closeHandoverSlipModal();
        }
      }
      window.handleModalBackdropClick = handleModalBackdropClick;

      ${buildVoucherPrintExecutionScriptHelper()}

      async function handleHandoverSubmit(event) {
        event.preventDefault();
        if (HANDOVER_STATE.existingHandover) {
          notifyToast('Ca trực này đã được chốt sổ trước đó (' + HANDOVER_STATE.existingHandover.handoverCode + '), không thể chốt trùng lặp!', 'error');
          return;
        }
        if (HANDOVER_STATE.isAllMode) {
          notifyToast('Vui lòng chọn một chi nhánh và một ca trực cụ thể trước khi xác nhận chốt sổ!', 'error');
          return;
        }

        const cashInput = document.getElementById('actualCashInput');
        const cashErr = document.getElementById('actualCashError');
        const notesInput = document.getElementById('handoverNotes');
        const notesErr = document.getElementById('notesError');
        const select = document.getElementById('receivingStaffSelect');
        const staffErr = document.getElementById('staffError');

        const parsed = parseActualCashState(cashInput ? cashInput.value : '');
        const notes = (notesInput ? notesInput.value : '').trim();
        const receivingStaff = select ? select.value.trim() : '';

        let hasError = false;
        let firstErrorMsg = '';

        if (parsed.empty) {
          const msg = 'Vui lòng nhập số tiền mặt thực kiểm trong két cuối ca!';
          if (cashErr) { cashErr.innerText = msg; cashErr.style.display = 'block'; }
          if (!firstErrorMsg) firstErrorMsg = msg;
          if (!hasError && cashInput) cashInput.focus();
          hasError = true;
        } else if (parsed.negative || !parsed.valid) {
          const msg = 'Số tiền thực kiểm trong két không hợp lệ (không được nhập số âm)!';
          if (cashErr) { cashErr.innerText = msg; cashErr.style.display = 'block'; }
          if (!firstErrorMsg) firstErrorMsg = msg;
          if (!hasError && cashInput) cashInput.focus();
          hasError = true;
        } else if (cashErr) {
          cashErr.style.display = 'none';
        }

        const diff = parsed.valid ? (parsed.value - EXPECTED_CASH) : 0;
        if (parsed.valid && diff !== 0 && !notes) {
          const msg = 'Số tiền thực kiểm bị chênh lệch so với sổ sách! Vui lòng nhập lý do chênh lệch / ghi chú bàn giao.';
          if (notesErr) notesErr.style.display = 'block';
          if (!firstErrorMsg) firstErrorMsg = msg;
          if (!hasError && notesInput) notesInput.focus();
          hasError = true;
        } else if (notesErr) {
          notesErr.style.display = 'none';
        }

        if (!receivingStaff) {
          const msg = 'Vui lòng chọn nhân viên nhận ca kế tiếp!';
          if (staffErr) { staffErr.innerText = msg; staffErr.style.display = 'block'; }
          if (!firstErrorMsg) firstErrorMsg = msg;
          if (!hasError && select) select.focus();
          hasError = true;
        } else if (isInvalidSelfHandover(receivingStaff)) {
          const msg = 'Không thể bàn giao cho chính nhân viên hoặc cùng ca trực hiện tại!';
          if (staffErr) { staffErr.innerText = msg; staffErr.style.display = 'block'; }
          if (!firstErrorMsg) firstErrorMsg = msg;
          if (!hasError && select) select.focus();
          hasError = true;
        } else if (staffErr) {
          staffErr.style.display = 'none';
        }

        if (hasError) {
          notifyToast(firstErrorMsg, 'error');
          return;
        }

        const btn = document.getElementById('btnConfirmHandover');
        if (btn) {
          btn.disabled = true;
          btn.style.opacity = '0.7';
        }

        try {
          const res = await fetch('/api/handovers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({
              branch: ACTIVE_BRANCH,
              branchCode: ACTIVE_BRANCH_CODE,
              shift: ACTIVE_SHIFT,
              shiftName: ACTIVE_SHIFT_NAME,
              date: SELECTED_DATE,
              openingCash: OPENING_CASH,
              totalCashInShift: CASH_TOTAL,
              totalBankInShift: BANK_TOTAL,
              expectedEndingCash: EXPECTED_CASH,
              actualEndingCash: parsed.value,
              difference: diff,
              notes: notes,
              handoverStaff: CURRENT_USER_NAME,
              receivingStaff: receivingStaff
            })
          });

          let json = null;
          try {
            json = await res.json();
          } catch (_err) {
            json = null;
          }

          if (res.status === 503 || !json) {
            notifyToast((json && json.message) || 'Không thể lưu biên bản vào Cơ sở dữ liệu MySQL (XAMPP 127.0.0.1:3306). Vui lòng kiểm tra kết nối MySQL và thử lại.', 'error');
            if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
            return;
          }

          if (!res.ok || !json.success) {
            notifyToast(json.message || 'Không thể chốt ca trực lúc này!', 'error');
            if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
            return;
          }

          notifyToast('Xác nhận giao ca và chốt sổ quỹ thành công!', 'success');
          setTimeout(() => {
            window.location.reload();
          }, 550);
        } catch (_err) {
          notifyToast('Lỗi kết nối máy chủ khi lưu biên bản giao ca vào MySQL.', 'error');
          if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
        }
      }
      window.handleHandoverSubmit = handleHandoverSubmit;

      function applyHandoverFilters() {
        const branchEl = document.getElementById('filterBranch');
        const shiftEl = document.getElementById('filterShift');
        const dateEl = document.getElementById('filterDate');
        const params = new URLSearchParams(window.location.search);

        if (branchEl) {
          params.set('branch', branchEl.value || 'CS01');
        }
        if (shiftEl) {
          const sVal = shiftEl.value || 'morning';
          params.set('shift', sVal);
          document.cookie = 'gs_shift=' + sVal + '; Path=/; SameSite=Lax; max-age=604800';
          localStorage.setItem('ACTIVE_SHIFT', sVal === 'evening' ? 'night' : sVal);
        }
        if (dateEl && dateEl.value) {
          const parts = dateEl.value.split('-');
          if (parts.length === 3) {
            params.set('date', parts[2] + '/' + parts[1] + '/' + parts[0]);
          }
        }
        window.location.href = '/project/handover?' + params.toString();
      }
      window.applyHandoverFilters = applyHandoverFilters;

      window.formatCashInput = formatCashInput;
      window.clearStaffError = clearStaffError;
      window.setTransactionPaymentFilter = setTransactionPaymentFilter;
      window.handleTransactionSearchInput = handleTransactionSearchInput;
      window.goToLedgerPage = goToLedgerPage;

      if (!window.__handoverEscBound) {
        window.__handoverEscBound = true;
        document.addEventListener('keydown', function(e) {
          if (e.key === 'Escape') {
            const modal = document.getElementById('handoverSlipModal');
            if (modal && modal.style.display === 'flex' && typeof window.closeHandoverSlipModal === 'function') {
              window.closeHandoverSlipModal();
            }
          }
        });
      }
      })();
    </script>
  `;
}

// Đây là code để kết xuất trang Giao ca & Sổ quỹ (/project/handover) vào Master Layout của Admin CMS
// Cách code hoạt động: Tính toán dữ liệu đối soát qua buildHandoverComputation, ghép các thành phần Clean Light Mode nền #F5F6F8, nạp CSS chứng từ Times New Roman dùng chung và script tương tác
function renderHandoverPage(data) {
  const ctx = buildHandoverComputation(data);
  const handoverHeaderActions = renderHandoverHeaderActions(ctx);

  const content = `
    ${renderVoucherSharedStyles()}
    <style>
      .admin-content-area,
      .admin-main {
        background-color: #F5F6F8 !important;
      }
      @media (max-width: 1100px) {
        .handover-kpi-wrap {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
        .handover-form-grid {
          grid-template-columns: 1fr !important;
        }
      }
    </style>

    ${renderHandoverKpiCards(ctx)}
    ${renderTransactionLedgerCard(ctx)}
    ${renderHandoverFormSection(ctx)}
    ${renderHandoverHistoryCard(ctx)}
  `;

  // Đây là code để kết xuất trang Giao ca & Sổ quỹ (/project/handover) với tiêu đề gọn và không có mô tả phụ
  // Cách code hoạt động: Truyền title 'Giao ca & Sổ quỹ' vào renderLayout, lược bỏ subtitle và giữ nguyên headerActions
  return renderLayout({
    title: 'Giao ca & Sổ quỹ',
    activeNav: 'handover',
    headerActions: handoverHeaderActions,
    content,
    modals: renderHandoverPreviewModal(),
    scripts: buildHandoverClientScripts(ctx),
    currentUser: ctx.currentUser,
    activeShift: ctx.normShift,
    branchCount: Array.isArray(ctx.branches) ? ctx.branches.length : null
  });
}

module.exports = {
  renderHandoverPage
};
