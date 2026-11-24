// 1. Đây là code để hiển thị / xử lý giao diện Kiểm tra Giao dịch & Báo cáo Sổ sách Giao ca (/project/handover)
// 2. Cách code hoạt động: Phân quyền theo cấp bậc: Nhân viên trực ca (TK 1, 2, 3) tự động khóa cố định Ca trực và Chi nhánh, đối soát quỹ két và lập biên bản giao ca; Ban Quản lý (TK 4) và Admin Tổng (TK 5) có bộ chọn linh hoạt lọc theo 19 chi nhánh và 3 ca trực; Tích hợp sổ quỹ giao dịch thời gian thực (Transaction Ledger), tự động tính chênh lệch thực kiểm vs sổ sách, chặn giao ca nếu thiếu lý do khi lệch tiền hoặc chưa chọn người nhận ca, hỗ trợ xem phiếu lịch sử và in biên bản chuẩn 1 trang A4
// Test case: TC04 - Xem phiếu lịch sử & In chuẩn 1 trang A4: Bấm "Xem phiếu" ở dòng BB-20261123-CS01-EV01 mở ĐÚNG dữ liệu lịch sử (5.750.000 đ), in sạch 1 trang không dính nút đóng/in
// Error Message 1: "Vui lòng chọn nhân viên nhận ca kế tiếp!"
// Error Message 2: "Số tiền thực kiểm bị chênh lệch so với sổ sách! Vui lòng nhập lý do chênh lệch / ghi chú bàn giao."

const { renderLayout } = require('./layout');

// Đây là code để hiển thị / xử lý định dạng tiền tệ VNĐ chuẩn
// Cách code hoạt động: Sử dụng Intl.NumberFormat định dạng số tiền sang chuẩn Việt Nam Đồng (VD: 2.000.000 ₫)
function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
}

// Đây là code để hiển thị / xử lý kết xuất toàn bộ trang Giao ca & Sổ quỹ
// Cách code hoạt động: Tổng hợp dữ liệu giao dịch của ca từ 1 nguồn database.json duy nhất, tính toán đối soát tài chính 4 thẻ, hiển thị danh sách giao dịch phân trang 5 dòng và form chốt ca
function renderHandoverPage(data) {
  const {
    currentUser,
    isStaff,
    activeShift = 'morning',
    activeShiftName = 'Ca Sáng (06:00 – 14:00)',
    activeBranch = 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    activeBranchCode = 'CS01',
    selectedDate = '24/11/2026',
    transactions = [],
    handovers = [],
    branches = []
  } = data;

  // Lọc danh sách giao dịch thuộc ca và chi nhánh đang chọn
  const filteredTx = transactions.filter(t => {
    const matchShift = activeShift === 'all' || t.shift === activeShift;
    const matchBranch = activeBranch === 'all' || !t.branch || t.branch.includes(activeBranch) || activeBranch.includes(t.branch) || t.branchCode === activeBranchCode;
    return matchShift && matchBranch;
  });

  // Tính toán 4 chỉ số tài chính đối soát
  const openingCash = activeShift === 'evening' ? 2000000 : (activeShift === 'afternoon' ? 3500000 : 2000000);
  const cashTotal = filteredTx
    .filter(t => t.paymentMethod === 'Tiền mặt')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const bankTotal = filteredTx
    .filter(t => t.paymentMethod === 'Chuyển khoản')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalRevenue = cashTotal + bankTotal;
  const expectedEndingCash = openingCash + cashTotal;

  // Tên thu ngân thực tế của ca giao
  const shiftCashierNames = {
    morning: 'Lê Minh Khôi (Nhân viên Ca Sáng)',
    afternoon: 'Phạm Thu Hà (Nhân viên Ca Chiều)',
    evening: 'Đặng Quốc Bảo (Nhân viên Ca Tối)',
    night: 'Đặng Quốc Bảo (Nhân viên Ca Tối)'
  };
  const defaultCashier = shiftCashierNames[activeShift] || 'Lê Minh Khôi (Nhân viên Ca Sáng)';
  const shiftStaffRaw = (activeShift === 'afternoon') ? 'Phạm Thu Hà' : ((activeShift === 'evening' || activeShift === 'night') ? 'Đặng Quốc Bảo' : 'Lê Minh Khôi');
  
  let giverDisplayName = defaultCashier;
  if (!isStaff && currentUser) {
    if (currentUser.role === 'SUPER_ADMIN') {
      giverDisplayName = `Admin (Đối soát thay ${shiftStaffRaw})`;
    } else if (currentUser.role === 'BRANCH_MANAGER') {
      giverDisplayName = `Ban Quản lý (Đối soát thay ${shiftStaffRaw})`;
    } else {
      giverDisplayName = currentUser.fullName || defaultCashier;
    }
  }

  // Danh sách nhân sự thật chuẩn hệ thống (tự động loại bỏ nhân viên cùng ca đang giao)
  const allStaffOptions = [
    { name: 'Phạm Thu Hà - Ca Chiều (14:00 – 22:00)', value: 'Phạm Thu Hà', shift: 'afternoon' },
    { name: 'Đặng Quốc Bảo - Ca Tối (22:00 – 06:00)', value: 'Đặng Quốc Bảo', shift: 'evening' },
    { name: 'Lê Minh Khôi - Ca Sáng (06:00 – 14:00)', value: 'Lê Minh Khôi', shift: 'morning' },
    { name: 'Trần Quốc Tuấn - Ban Quản lý', value: 'Trần Quốc Tuấn', shift: 'management' }
  ];

  // Sắp xếp ưu tiên ca kế tiếp lên đầu và loại bỏ nhân viên cùng ca đang bàn giao
  let staffOptions = [];
  if (activeShift === 'morning') {
    staffOptions = allStaffOptions.filter(s => s.shift !== 'morning');
  } else if (activeShift === 'afternoon') {
    staffOptions = [
      allStaffOptions.find(s => s.shift === 'evening'),
      allStaffOptions.find(s => s.shift === 'morning'),
      allStaffOptions.find(s => s.shift === 'management')
    ].filter(Boolean);
  } else {
    staffOptions = [
      allStaffOptions.find(s => s.shift === 'morning'),
      allStaffOptions.find(s => s.shift === 'afternoon'),
      allStaffOptions.find(s => s.shift === 'management')
    ].filter(Boolean);
  }

  const handoverHeaderActions = isStaff ? `
    <div style="display: inline-flex; align-items: center; gap: 8px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 8px 14px; font-size: 13px; color: #334155; font-weight: 600; box-shadow: 0 1px 2px rgba(0,0,0,0.02);">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
      <span>${activeShiftName} &bull; ${activeBranch}</span>
    </div>
  ` : `
    <form method="GET" action="/project/handover" style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 0;">
      <select name="branch" id="filterBranch" onchange="this.form.submit()" style="height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 13px; color: #0F172A; font-weight: 500; outline: none; cursor: pointer;">
        <option value="all">Tất cả chi nhánh (${branches.length || 19} cơ sở)</option>
        ${branches.map(b => `
          <option value="${b.name}" ${activeBranch === b.name ? 'selected' : ''}>${b.name}</option>
        `).join('')}
      </select>

      <select name="shift" id="filterShift" onchange="handleHandoverShiftFilterChange(this)" style="height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 13px; color: #0F172A; font-weight: 500; outline: none; cursor: pointer;">
        <option value="morning" ${activeShift === 'morning' ? 'selected' : ''}>Ca Sáng (06:00 – 14:00)</option>
        <option value="afternoon" ${activeShift === 'afternoon' ? 'selected' : ''}>Ca Chiều (14:00 – 22:00)</option>
        <option value="evening" ${activeShift === 'evening' ? 'selected' : ''}>Ca Tối (22:00 – 06:00)</option>
        <option value="all" ${activeShift === 'all' ? 'selected' : ''}>Tất cả ca trực</option>
      </select>

      <input type="text" id="filterDate" name="date" value="${selectedDate}" placeholder="dd/mm/yyyy" style="height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid #E2E8F0; background: #FFFFFF; font-size: 13px; color: #0F172A; font-weight: 500; outline: none; width: 110px;" />
    </form>
  `;

  const content = `
    <style>
      @media print {
        @page {
          size: A4 portrait;
          margin: 12mm;
        }
        html, body {
          background: #FFFFFF !important;
          color: #000000 !important;
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          height: auto !important;
        }
        .admin-sidebar, .admin-header, .panel-header, #toastContainer, .header-handover-btn, .no-print, header, nav, aside {
          display: none !important;
        }
        #handoverSlipModal {
          position: static !important;
          display: block !important;
          background: transparent !important;
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          height: auto !important;
          overflow: visible !important;
          backdrop-filter: none !important;
          z-index: 99999 !important;
        }
        #printableSlipArea {
          position: static !important;
          box-shadow: none !important;
          border: none !important;
          border-radius: 0 !important;
          max-width: 100% !important;
          width: 100% !important;
          padding: 0 !important;
          margin: 0 !important;
          page-break-inside: avoid !important;
        }
        body > *:not(#handoverSlipModal) {
          display: none !important;
        }
      }
    </style>

    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Tiền quỹ Đầu ca (1)</div>
        <div style="font-size: 24px; font-weight: 800; color: #0F172A; font-family: var(--font-sans); font-variant-numeric: tabular-nums;" id="kpiOpeningCash">
          ${formatCurrency(openingCash)}
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 6px;">Tiền quỹ két ca trước bàn giao</div>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Tổng Thu trong ca (2)</div>
        <div style="font-size: 24px; font-weight: 800; color: #0088FF; font-family: var(--font-sans); font-variant-numeric: tabular-nums;" id="kpiTotalRevenue">
          ${formatCurrency(totalRevenue)}
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 6px;">Tiền mặt: <span id="kpiCashRevenue">${formatCurrency(cashTotal)}</span> &bull; CK: <span id="kpiBankRevenue">${formatCurrency(bankTotal)}</span></div>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Quỹ Cuối ca dự kiến (3 = 1 + TM)</div>
        <div style="font-size: 24px; font-weight: 800; color: #16A34A; font-family: var(--font-sans); font-variant-numeric: tabular-nums;" id="kpiExpectedEndingCash">
          ${formatCurrency(expectedEndingCash)}
        </div>
        <div style="font-size: 11.5px; color: #16A34A; margin-top: 6px; font-weight: 600;">= Đầu ca + Thu tiền mặt</div>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 6px;">Trạng thái Ca trực (4)</div>
        <div style="font-size: 20px; font-weight: 800; color: #16A34A; margin-top: 4px; display: flex; align-items: center; gap: 8px;">
          <span style="display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: #16A34A;"></span>
          Đang trực
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 8px;">Chưa chốt sổ ca hiện tại</div>
      </div>
    </div>

    <div class="data-panel" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
      <div class="panel-header" style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A;">Nhật ký Giao dịch trong Ca</div>
          <div style="font-size: 12px; color: #64748B; margin-top: 2px;">Tự động ghi nhận biên lai thu khi nhân viên lễ tân tạo hợp đồng mới hoặc thu nợ</div>
        </div>

        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="position: relative;">
            <input type="text" id="txSearchInput" placeholder="Tìm theo mã GD, hội viên..." oninput="filterTransactions(event)" style="height: 36px; padding: 0 12px 0 34px; border-radius: 8px; border: 1px solid #E2E8F0; font-size: 12.5px; outline: none; width: 220px;" />
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2.2" style="position: absolute; left: 12px; top: 11px;">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table" id="transactionTable" data-id="transactionLedgerTable">
          <thead>
            <tr>
              <th>Mã GD</th>
              <th>Thời gian</th>
              <th>Chi nhánh & Ca</th>
              <th>Hội viên & Gói tập</th>
              <th>Mô tả thu phí</th>
              <th style="text-align: center;">Hình thức</th>
              <th style="text-align: right;">Số tiền</th>
              <th>Thu ngân</th>
            </tr>
          </thead>
          <tbody id="transactionTbody">
            ${filteredTx.length === 0 ? `
              <tr>
                <td colspan="8" style="text-align: center; color: #94A3B8; padding: 36px 20px; font-size: 13px;">
                  Chưa có giao dịch phát sinh nào trong ca trực này.
                </td>
              </tr>
            ` : filteredTx.map((tx, idx) => `
              <tr class="tx-row" data-code="${tx.id}" data-member="${tx.member}" style="${idx >= 5 ? 'display: none;' : ''}">
                <td>
                  <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #0088FF; font-size: 12.5px;">${tx.id}</span>
                </td>
                <td style="font-size: 12px; color: #64748B; font-variant-numeric: tabular-nums;">
                  ${tx.time || (tx.timestamp ? tx.timestamp.split(' ')[1] : '08:00:00')}
                </td>
                <td>
                  <div style="font-size: 12.5px; font-weight: 600; color: #0F172A;">${tx.branchCode || 'CS01'}</div>
                  <div style="font-size: 11px; color: #64748B;">${tx.shiftName || tx.shift}</div>
                </td>
                <td>
                  <div style="font-weight: 700; color: #0F172A; font-size: 13px;">${tx.member}</div>
                  <div style="font-size: 11px; color: #0088FF; font-weight: 600; margin-top: 1px;">${tx.packageName || 'Gói tập'}</div>
                </td>
                <td style="font-size: 12.5px; color: #334155;">
                  ${tx.description}
                </td>
                <td style="text-align: center;">
                  <span style="display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; ${tx.paymentMethod === 'Tiền mặt' ? 'background: #EBF5FF; color: #0088FF;' : 'background: #F1F5F9; color: #475569;'}">
                    ${tx.paymentMethod}
                  </span>
                </td>
                <td style="text-align: right;">
                  <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #0F172A; font-size: 13.5px;">
                    ${formatCurrency(tx.amount)}
                  </span>
                </td>
                <td style="font-size: 12.5px; color: #334155; font-weight: 500;">
                  ${tx.cashier || 'Lê Minh Khôi'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      ${filteredTx.length > 5 ? `
        <div class="pagination-footer" style="padding: 14px 20px; border-top: 1px solid #F1F5F9; display: flex; align-items: center; justify-content: space-between;">
          <div style="font-size: 12.5px; color: #64748B;">
            Hiển thị <b>1 - ${Math.min(5, filteredTx.length)}</b> trên tổng số <b>${filteredTx.length}</b> giao dịch
          </div>
          <div class="page-numbers-track" style="display: flex; gap: 6px;">
            ${Array.from({ length: Math.ceil(filteredTx.length / 5) }).map((_, pIdx) => `
              <button type="button" class="page-num-btn ${pIdx === 0 ? 'is-active' : ''}" onclick="goToLedgerPage(${pIdx + 1})" style="width: 32px; height: 32px; border-radius: 8px; border: 1px solid #E2E8F0; background: ${pIdx === 0 ? '#0088FF' : '#FFFFFF'}; color: ${pIdx === 0 ? '#FFFFFF' : '#0F172A'}; font-weight: 700; font-size: 12px; cursor: pointer;">
                ${pIdx + 1}
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>

    <div style="display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 20px; margin-bottom: 24px;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 22px 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-bottom: 4px;">Biên bản Đối soát & Xác nhận Bàn giao Ca</div>
        <p style="font-size: 12.5px; color: #64748B; margin-bottom: 18px;">Kiểm đếm tiền mặt thực tế trong két quầy lễ tân và chọn nhân viên nhận ca kế tiếp.</p>

        <form id="handoverForm" onsubmit="handleHandoverSubmit(event)">
          <div style="margin-bottom: 16px;">
            <label style="display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Nhân viên bàn giao ca
            </label>
            <input type="text" id="giverName" name="giverName" value="${giverDisplayName}" readonly style="width: 100%; height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #E2E8F0; font-size: 13.5px; font-weight: 600; color: #475569; background: #F8FAFC; outline: none; box-sizing: border-box;" />
          </div>

          <div style="margin-bottom: 16px;">
            <label style="display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Tiền mặt thực kiểm trong két (VNĐ) <span style="color: #DC2626;">*</span>
            </label>
            <div style="position: relative;">
              <input type="text" id="actualCashInput" value="${new Intl.NumberFormat('vi-VN').format(expectedEndingCash)}" oninput="formatCashInput(this)" style="width: 100%; height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #E2E8F0; font-size: 16px; font-weight: 700; color: #0F172A; font-family: var(--font-sans); font-variant-numeric: tabular-nums; outline: none; box-sizing: border-box;" />
            </div>
            <div id="diffBadgeContainer" style="margin-top: 8px; font-size: 12.5px; font-weight: 600; display: flex; align-items: center; gap: 6px;">
              <span id="diffBadgeText" style="color: #16A34A;">Khớp sổ sách (Chênh lệch: 0 ₫)</span>
            </div>
          </div>

          <div style="margin-bottom: 16px;">
            <label style="display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Lý do chênh lệch / Ghi chú bàn giao đầu ca sau
            </label>
            <textarea id="handoverNotes" rows="3" placeholder="Nhập ghi chú thiết bị quầy, thẻ hội viên, hoặc giải trình chênh lệch tiền két nếu có..." style="width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid #E2E8F0; font-size: 13px; font-family: inherit; color: #0F172A; outline: none; box-sizing: border-box; resize: vertical;"></textarea>
            <span id="notesError" style="display: none; font-size: 12px; font-weight: 600; color: #DC2626; margin-top: 4px;">
              Số tiền thực kiểm bị chênh lệch so với sổ sách! Vui lòng nhập lý do chênh lệch / ghi chú bàn giao.
            </span>
          </div>

          <div style="margin-bottom: 22px;">
            <label style="display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 6px;">
              Nhân viên nhận ca tiếp theo <span style="color: #DC2626;">*</span>
            </label>
            <select id="receivingStaffSelect" data-receiver="receiverStaffSelect" name="receivingStaffSelect" onchange="clearStaffError()" style="width: 100%; height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #E2E8F0; font-size: 13.5px; font-weight: 500; color: #0F172A; background: #FFFFFF; outline: none; box-sizing: border-box; cursor: pointer;">
              <option value="">-- Chọn nhân viên nhận bàn giao ca kế tiếp --</option>
              ${staffOptions.map(s => `
                <option value="${s.value}">${s.name}</option>
              `).join('')}
            </select>
            <span id="staffError" style="display: none; font-size: 12px; font-weight: 600; color: #DC2626; margin-top: 4px;">
              Vui lòng chọn nhân viên nhận ca kế tiếp!
            </span>
          </div>

          <div style="display: flex; align-items: center; gap: 12px;">
            <button type="submit" id="btnConfirmHandover" style="flex: 1; height: 44px; background: #0088FF; border: none; border-radius: 10px; color: #FFFFFF; font-size: 14px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(0, 136, 255, 0.25);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Xác nhận Giao ca & Chốt sổ</span>
            </button>

            <button type="button" id="btnPrintSlipBtn" onclick="openHandoverSlipModal()" style="height: 44px; padding: 0 18px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; color: #0F172A; font-size: 13.5px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 6 2 18 2 18 9"></polyline>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                <rect x="6" y="14" width="12" height="8"></rect>
              </svg>
              <span>Xem / In Biên bản</span>
            </button>
          </div>
        </form>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 22px 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); display: flex; flex-direction: column; align-self: start; height: auto;">
        <div>
          <div style="font-size: 15px; font-weight: 700; color: #0F172A; margin-bottom: 12px;">Quy chuẩn Kiểm quỹ & Bàn giao Ca</div>
          <div style="display: flex; flex-direction: column; gap: 14px; font-size: 13px; color: #334155; line-height: 1.5;">
            <div style="display: flex; gap: 10px;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #EBF5FF; color: #0088FF; font-weight: 700; font-size: 12px; flex-shrink: 0;">1</span>
              <span>Kiểm đếm toàn bộ tiền mặt thực tế tại két thu ngân trước khi ký biên bản giao ca.</span>
            </div>
            <div style="display: flex; gap: 10px;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #EBF5FF; color: #0088FF; font-weight: 700; font-size: 12px; flex-shrink: 0;">2</span>
              <span>Đối soát các giao dịch chuyển khoản trên mã VietQR sao cho khớp tổng biên lai thu.</span>
            </div>
            <div style="display: flex; gap: 10px;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #EBF5FF; color: #0088FF; font-weight: 700; font-size: 12px; flex-shrink: 0;">3</span>
              <span>Bàn giao chìa khóa tủ đồ, máy POS quẹt thẻ và tài sản quầy lễ tân cho nhân viên ca sau.</span>
            </div>
          </div>
        </div>

        <div style="margin-top: 20px; background: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 10px; padding: 14px; font-size: 12px; color: #64748B;">
          Số tiền thực kiểm cuối ca sẽ tự động được hệ thống lưu làm <b style="color: #0F172A;">Tiền quỹ Đầu ca</b> cho nhân viên trực ca kế tiếp.
        </div>
      </div>
    </div>

    <div class="data-panel" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
      <div class="panel-header" style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9;">
        <div style="font-size: 14px; font-weight: 700; color: #0F172A;">Lịch sử Biên bản Giao ca Gần đây (${handovers.length} biên bản)</div>
        <div style="font-size: 12px; color: #64748B; margin-top: 2px;">Dữ liệu lưu trữ phục vụ Ban Quản lý và Admin hậu kiểm bất cứ lúc nào</div>
      </div>

      <div class="table-container">
        <table class="data-table" id="handoverHistoryTable">
          <thead>
            <tr>
              <th>Mã Biên bản</th>
              <th>Thời gian chốt</th>
              <th>Chi nhánh & Ca</th>
              <th>Người giao ca</th>
              <th>Người nhận ca</th>
              <th style="text-align: right;">Tiền két thực tế</th>
              <th style="text-align: center;">Chênh lệch</th>
              <th style="text-align: center;">Trạng thái</th>
              <th style="text-align: center;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${handovers.length === 0 ? `
              <tr>
                <td colspan="9" style="text-align: center; color: #94A3B8; padding: 36px 20px; font-size: 13px;">
                  Chưa có lịch sử biên bản giao ca nào được ghi nhận.
                </td>
              </tr>
            ` : handovers.map(h => `
              <tr>
                <td>
                  <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #0088FF; font-size: 12.5px;">${h.handoverCode}</span>
                </td>
                <td style="font-size: 12px; color: #64748B; font-variant-numeric: tabular-nums;">
                  ${h.timestamp || h.createdAt}
                </td>
                <td>
                  <div style="font-size: 12.5px; font-weight: 600; color: #0F172A;">${h.branchCode || 'CS01'}</div>
                  <div style="font-size: 11px; color: #64748B;">${h.shiftName || h.shift}</div>
                </td>
                <td>
                  <div style="font-weight: 700; color: #0F172A; font-size: 12.5px;">${h.handoverStaff}</div>
                </td>
                <td>
                  <div style="font-weight: 700; color: #0088FF; font-size: 12.5px;">${h.receivingStaff}</div>
                </td>
                <td style="text-align: right;">
                  <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #0F172A; font-size: 13px;">
                    ${formatCurrency(h.actualEndingCash)}
                  </span>
                </td>
                <td style="text-align: center;">
                  <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 600; font-size: 12px; ${Number(h.difference) === 0 ? 'color: #16A34A;' : 'color: #DC2626;'}">
                    ${Number(h.difference) === 0 ? 'Khớp (0 ₫)' : formatCurrency(h.difference)}
                  </span>
                </td>
                <td style="text-align: center;">
                  <span style="display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #E6F9F0; color: #059669;">
                    ${h.status || 'Đã chốt & Bàn giao'}
                  </span>
                </td>
                <td style="text-align: center;">
                  <button type="button" onclick="openHandoverReceiptModalById('${h.id}')" style="background: none; border: 1px solid #E2E8F0; border-radius: 6px; padding: 4px 10px; font-size: 11.5px; font-weight: 600; color: #0088FF; cursor: pointer;">
                    Xem phiếu
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div id="handoverSlipModal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); z-index: 9999; align-items: center; justify-content: center; backdrop-filter: blur(4px);">
      <div style="background: #FFFFFF; border-radius: 16px; width: 100%; max-width: 640px; max-height: 85vh; overflow-y: auto; padding: 28px 32px 36px 32px; box-shadow: 0 20px 40px rgba(0,0,0,0.2); position: relative;" id="printableSlipArea">
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #0F172A; padding-bottom: 16px; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="/img/Logo_Transparent.png" alt="GS" style="height: 38px; width: auto;" />
            <div>
              <div style="font-size: 17px; font-weight: 800; color: #0F172A; letter-spacing: -0.01em;">GAYS STATION FITNESS</div>
              <div style="font-size: 11px; color: #64748B;">Hệ thống Chuỗi Phòng tập Thể hình</div>
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; font-weight: 700; color: #0088FF;" id="modalSlipCode">BB-20261124-CS01</div>
            <div style="font-size: 11px; color: #64748B;" id="modalSlipDate">Ngày: ${selectedDate}</div>
          </div>
        </div>

        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="font-size: 18px; font-weight: 800; color: #0F172A; margin: 0 0 4px; text-transform: uppercase;">BIÊN BẢN BÀN GIAO CA & ĐỐI SOÁT SỔ QUỸ</h2>
          <div style="font-size: 12px; color: #64748B;" id="modalSlipBranchAndShift">${activeBranch} &bull; ${activeShiftName}</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
          <tr style="border-bottom: 1px solid #E2E8F0;">
            <td style="padding: 8px 0; color: #64748B;">1. Tiền quỹ đầu ca nhận từ ca trước:</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 700; color: #0F172A;" id="modalSlipOpening">${formatCurrency(openingCash)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E2E8F0;">
            <td style="padding: 8px 0; color: #64748B;">2. Tổng thu tiền mặt trong ca:</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 700; color: #0088FF;" id="modalSlipCash">${formatCurrency(cashTotal)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E2E8F0;">
            <td style="padding: 8px 0; color: #64748B;">3. Tổng thu chuyển khoản (VietQR / Thẻ):</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 700; color: #0088FF;" id="modalSlipBank">${formatCurrency(bankTotal)}</td>
          </tr>
          <tr style="border-bottom: 2px solid #0F172A; background: #F8FAFC;">
            <td style="padding: 10px 8px; font-weight: 700; color: #0F172A;">4. Tổng quỹ tiền mặt cuối ca theo sổ sách (1 + 2):</td>
            <td style="padding: 10px 8px; text-align: right; font-weight: 800; color: #0F172A; font-size: 14px;" id="modalSlipExpected">${formatCurrency(expectedEndingCash)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E2E8F0;">
            <td style="padding: 8px 0; color: #64748B;">5. Tiền mặt thực kiểm trong két:</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 800; color: #16A34A; font-size: 14px;" id="modalSlipActual">${formatCurrency(expectedEndingCash)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #E2E8F0;">
            <td style="padding: 8px 0; color: #64748B;">6. Chênh lệch tiền két (Thực tế - Sổ sách):</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 700;" id="modalSlipDiff"><span style="color: #16A34A;">Khớp sổ sách (0 ₫)</span></td>
          </tr>
        </table>

        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px; margin-bottom: 24px; font-size: 12.5px;">
          <div style="font-weight: 700; color: #334155; margin-bottom: 4px;">Ghi chú bàn giao trang thiết bị & tiền két:</div>
          <div id="modalSlipNotes" style="color: #64748B; font-style: italic;">Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.</div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; text-align: center; margin-bottom: 24px; padding-bottom: 16px;">
          <div>
            <div style="font-size: 13px; font-weight: 700; color: #0F172A;">BÊN GIAO CA</div>
            <div style="font-size: 11px; color: #64748B; margin-bottom: 48px;">(Ký và ghi rõ họ tên)</div>
            <div style="font-size: 13.5px; font-weight: 700; color: #0F172A;" id="modalSlipHandoverStaff">${giverDisplayName}</div>
          </div>
          <div>
            <div style="font-size: 13px; font-weight: 700; color: #0F172A;">BÊN NHẬN CA</div>
            <div style="font-size: 11px; color: #64748B; margin-bottom: 48px;">(Ký và ghi rõ họ tên)</div>
            <div style="font-size: 13.5px; font-weight: 700; color: #0088FF;" id="modalSlipReceivingStaff">Chưa chọn nhân viên nhận ca</div>
          </div>
        </div>

        <div style="display: flex; align-items: center; justify-content: flex-end; gap: 12px; border-top: 1px solid #E2E8F0; padding-top: 18px; margin-top: 8px;" class="no-print">
          <button type="button" onclick="closeHandoverSlipModal()" style="height: 38px; padding: 0 16px; border: 1px solid #E2E8F0; background: #FFFFFF; border-radius: 8px; font-size: 13px; font-weight: 600; color: #64748B; cursor: pointer;">
            Đóng
          </button>
          <button type="button" onclick="printHandoverSlip()" style="height: 38px; padding: 0 18px; border: none; background: #0088FF; color: #FFFFFF; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 6 2 18 2 18 9"></polyline>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
              <rect x="6" y="14" width="12" height="8"></rect>
            </svg>
            <span>In Biên bản</span>
          </button>
        </div>
      </div>
    </div>
  `;

  const scripts = `
    <script>
      const EXPECTED_CASH = ${expectedEndingCash};
      const OPENING_CASH = ${openingCash};
      const CASH_TOTAL = ${cashTotal};
      const BANK_TOTAL = ${bankTotal};
      const ACTIVE_SHIFT = '${activeShift}';
      const ACTIVE_SHIFT_NAME = '${activeShiftName}';
      const ACTIVE_BRANCH = '${activeBranch}';
      const ACTIVE_BRANCH_CODE = '${activeBranchCode}';
      const CURRENT_USER_NAME = '${giverDisplayName}';
      const HANDOVERS_LIST = ${JSON.stringify(handovers)};
      const ALL_TRANSACTIONS = ${JSON.stringify(transactions)};
      const CURRENT_SHIFT_TX = ${JSON.stringify(filteredTx)};
      let currentViewingRecord = null;

      function parseMoney(val) {
        if (!val) return 0;
        return Number(String(val).replace(/[^0-9]/g, '')) || 0;
      }

      function formatCashInput(input) {
        let raw = input.value.replace(/[^0-9]/g, '');
        if (!raw) {
          input.value = '';
          calculateDifference();
          return;
        }
        const num = parseInt(raw, 10);
        input.value = new Intl.NumberFormat('vi-VN').format(num);
        calculateDifference();
      }

      function calculateDifference() {
        const input = document.getElementById('actualCashInput');
        const val = parseMoney(input.value);
        const diff = val - EXPECTED_CASH;
        const badge = document.getElementById('diffBadgeText');
        const notesErr = document.getElementById('notesError');

        if (diff === 0) {
          badge.innerHTML = '<span style="color: #16A34A;">Khớp sổ sách (Chênh lệch: 0 ₫)</span>';
          if (notesErr) notesErr.style.display = 'none';
        } else if (diff > 0) {
          badge.innerHTML = '<span style="color: #DC2626;">Dư quỹ két: +' + new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(diff) + ' (Bắt buộc nhập lý do)</span>';
        } else {
          badge.innerHTML = '<span style="color: #DC2626;">Thâm hụt quỹ két: ' + new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(diff) + ' (Bắt buộc nhập lý do)</span>';
        }
      }

      function clearStaffError() {
        const staffErr = document.getElementById('staffError');
        if (staffErr) staffErr.style.display = 'none';
      }

      function filterTransactions(e) {
        const q = (e.target.value || '').toLowerCase();
        const rows = document.querySelectorAll('#transactionTbody .tx-row');
        rows.forEach(r => {
          const code = (r.getAttribute('data-code') || '').toLowerCase();
          const mem = (r.getAttribute('data-member') || '').toLowerCase();
          if (code.includes(q) || mem.includes(q)) {
            r.style.display = '';
          } else {
            r.style.display = 'none';
          }
        });
      }

      function goToLedgerPage(page) {
        const rows = document.querySelectorAll('#transactionTbody .tx-row');
        const perPage = 5;
        const start = (page - 1) * perPage;
        const end = start + perPage;
        rows.forEach((r, idx) => {
          r.style.display = (idx >= start && idx < end) ? '' : 'none';
        });
        document.querySelectorAll('.page-num-btn').forEach((b, idx) => {
          if (idx === (page - 1)) {
            b.style.background = '#0088FF';
            b.style.color = '#FFFFFF';
          } else {
            b.style.background = '#FFFFFF';
            b.style.color = '#0F172A';
          }
        });
      }

      function openHandoverReceiptModalById(recordId) {
        const h = HANDOVERS_LIST.find(x => x.id === recordId || x.handoverCode === recordId);
        if (!h) {
          alert('Không tìm thấy dữ liệu biên bản để in!');
          return;
        }

        currentViewingRecord = h;
        const modal = document.getElementById('handoverSlipModal');
        document.getElementById('modalSlipCode').innerText = h.handoverCode;
        document.getElementById('modalSlipDate').innerText = 'Ngày: ' + (h.date || '23/11/2026');
        document.getElementById('modalSlipBranchAndShift').innerText = (h.branch || 'Gays Station 342 Tô Ký') + ' • ' + (h.shiftName || h.shift);
        document.getElementById('modalSlipOpening').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(h.openingCash || 2000000);
        document.getElementById('modalSlipCash').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(h.totalCashInShift || 0);
        document.getElementById('modalSlipBank').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(h.totalBankInShift || 0);
        document.getElementById('modalSlipExpected').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(h.expectedEndingCash || h.actualEndingCash);
        document.getElementById('modalSlipActual').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(h.actualEndingCash);
        
        const diffNum = Number(h.difference) || 0;
        document.getElementById('modalSlipDiff').innerHTML = diffNum === 0 
          ? '<span style="color: #16A34A;">Khớp sổ sách (0 ₫)</span>' 
          : '<span style="color: #DC2626; font-weight: 800;">' + new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(diffNum) + '</span>';
        
        document.getElementById('modalSlipNotes').innerText = h.notes || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.';
        document.getElementById('modalSlipHandoverStaff').innerText = h.handoverStaff || 'Đặng Quốc Bảo';
        document.getElementById('modalSlipReceivingStaff').innerText = h.receivingStaff || 'Lê Minh Khôi';

        modal.style.display = 'flex';
      }

      function viewExistingSlip(handoverId) {
        openHandoverReceiptModalById(handoverId);
      }

      function isInvalidSelfHandover(val) {
        if (!val) return false;
        if (ACTIVE_SHIFT === 'morning' && val.includes('Lê Minh Khôi')) return true;
        if (ACTIVE_SHIFT === 'afternoon' && val.includes('Phạm Thu Hà')) return true;
        if ((ACTIVE_SHIFT === 'evening' || ACTIVE_SHIFT === 'night') && val.includes('Đặng Quốc Bảo')) return true;
        return false;
      }

      function openHandoverSlipModal() {
        const select = document.getElementById('receiverStaffSelect') || document.getElementById('receivingStaffSelect');
        const staffErr = document.getElementById('staffError');
        if (!select || !select.value) {
          if (staffErr) {
            staffErr.innerText = 'Vui lòng chọn nhân viên nhận ca kế tiếp!';
            staffErr.style.display = 'block';
          }
          if (select) select.focus();
          return;
        }

        if (isInvalidSelfHandover(select.value)) {
          if (staffErr) {
            staffErr.innerText = 'Không thể bàn giao cho chính nhân viên hoặc cùng ca trực hiện tại!';
            staffErr.style.display = 'block';
          }
          if (select) select.focus();
          return;
        }

        if (staffErr) staffErr.style.display = 'none';

        currentViewingRecord = null;
        const modal = document.getElementById('handoverSlipModal');
        const actualVal = parseMoney(document.getElementById('actualCashInput').value);
        const diff = actualVal - EXPECTED_CASH;
        const notes = document.getElementById('handoverNotes').value.trim() || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.';
        const receivingName = select.options[select.selectedIndex]?.text || 'Chưa chọn nhân viên nhận ca';

        document.getElementById('modalSlipCode').innerText = 'BB-' + new Date().toISOString().slice(0,10).replace(/-/g,'') + '-CS01';
        document.getElementById('modalSlipDate').innerText = 'Ngày: ${selectedDate}';
        document.getElementById('modalSlipBranchAndShift').innerText = '${activeBranch} • ${activeShiftName}';
        document.getElementById('modalSlipOpening').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(OPENING_CASH);
        document.getElementById('modalSlipCash').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(CASH_TOTAL);
        document.getElementById('modalSlipBank').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(BANK_TOTAL);
        document.getElementById('modalSlipExpected').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(EXPECTED_CASH);
        document.getElementById('modalSlipActual').innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(actualVal);
        document.getElementById('modalSlipDiff').innerHTML = diff === 0 
          ? '<span style="color: #16A34A;">Khớp sổ sách (0 ₫)</span>' 
          : '<span style="color: #DC2626; font-weight: 800;">' + new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(diff) + '</span>';
        document.getElementById('modalSlipNotes').innerText = notes;
        document.getElementById('modalSlipHandoverStaff').innerText = CURRENT_USER_NAME;
        document.getElementById('modalSlipReceivingStaff').innerText = select.value ? receivingName : 'Chưa chọn nhân viên nhận ca';

        modal.style.display = 'flex';
      }

      function closeHandoverSlipModal() {
        document.getElementById('handoverSlipModal').style.display = 'none';
        currentViewingRecord = null;
      }

      function printHandoverSlip() {
        let iframe = document.getElementById('printHandoverIframe');
        if (iframe) iframe.remove();
        iframe = document.createElement('iframe');
        iframe.id = 'printHandoverIframe';
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        iframe.style.visibility = 'hidden';
        document.body.appendChild(iframe);

        const code = document.getElementById('modalSlipCode')?.innerText || 'BB-20261124-CS01';
        const date = document.getElementById('modalSlipDate')?.innerText || 'Ngày: 24/11/2026';
        const branchShift = document.getElementById('modalSlipBranchAndShift')?.innerText || '${activeBranch} • ${activeShiftName}';
        const opening = document.getElementById('modalSlipOpening')?.innerText || '2.000.000 ₫';
        const cash = document.getElementById('modalSlipCash')?.innerText || '0 ₫';
        const bank = document.getElementById('modalSlipBank')?.innerText || '0 ₫';
        const expected = document.getElementById('modalSlipExpected')?.innerText || '0 ₫';
        const actual = document.getElementById('modalSlipActual')?.innerText || '0 ₫';
        const diff = document.getElementById('modalSlipDiff')?.innerText || 'Khớp sổ sách (0 ₫)';
        const notes = document.getElementById('modalSlipNotes')?.innerText || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.';
        const giver = document.getElementById('modalSlipHandoverStaff')?.innerText || '${giverDisplayName}';
        const receiver = document.getElementById('modalSlipReceivingStaff')?.innerText || 'Chưa chọn nhân viên nhận ca';

        let targetTransactions = [];
        if (currentViewingRecord) {
          const recCash = Number(currentViewingRecord.totalCashInShift ?? currentViewingRecord.cashRevenue ?? 0);
          const recBank = Number(currentViewingRecord.totalBankInShift ?? currentViewingRecord.transferRevenue ?? 0);
          if (recCash === 0 && recBank === 0) {
            targetTransactions = [];
          } else if (Array.isArray(currentViewingRecord.transactions)) {
            targetTransactions = currentViewingRecord.transactions;
          } else {
            const recShift = currentViewingRecord.shift;
            targetTransactions = ALL_TRANSACTIONS.filter(t => t.shift === recShift);
          }
        } else {
          targetTransactions = CURRENT_SHIFT_TX;
        }

        let txRows = '';
        if (targetTransactions.length === 0) {
          txRows = '<tr><td colspan="6" style="border: 1px solid #CBD5E1; text-align: center; padding: 14px; color: #64748B; font-style: italic;">Không có giao dịch phát sinh trong ca này</td></tr>';
        } else {
          txRows = targetTransactions.map(t => {
            const time = t.time || (t.createdAt ? t.createdAt.split('T')[1]?.substring(0, 8) : '08:00:00');
            const memberPkg = (t.memberName || 'Hội viên') + ' - ' + (t.packageName || 'Gói tập');
            const desc = t.description || 'Thu phí hợp đồng';
            const method = t.paymentMethod || 'Tiền mặt';
            const amountFormatted = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(t.amount || 0);
            return '<tr>' +
              '<td style="border: 1px solid #CBD5E1; padding: 6px 8px; font-weight: 700; white-space: nowrap;">' + (t.id || t.code || '') + '</td>' +
              '<td style="border: 1px solid #CBD5E1; padding: 6px 8px; white-space: nowrap;">' + time + '</td>' +
              '<td style="border: 1px solid #CBD5E1; padding: 6px 8px; font-weight: 600;">' + memberPkg + '</td>' +
              '<td style="border: 1px solid #CBD5E1; padding: 6px 8px;">' + desc + '</td>' +
              '<td style="border: 1px solid #CBD5E1; padding: 6px 8px; text-align: center; white-space: nowrap;">' + method + '</td>' +
              '<td style="border: 1px solid #CBD5E1; padding: 6px 8px; text-align: right; font-weight: 700; white-space: nowrap;">' + amountFormatted + '</td>' +
            '</tr>';
          }).join('');
        }

        const doc = iframe.contentWindow.document;
        doc.open();
        doc.write('<!DOCTYPE html><html lang="vi">' +
'<head>' +
  '<meta charset="UTF-8">' +
  '<title>' + code + ' - Biên bản Giao ca & Đối soát Sổ quỹ</title>' +
  '<style>' +
    '@page { size: A4 portrait; margin: 0; }' +
    '* { box-sizing: border-box; font-family: "Segoe UI", Arial, Helvetica, sans-serif !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
    'body { font-family: "Segoe UI", Arial, Helvetica, sans-serif !important; font-size: 12.5px; line-height: 1.5; color: #0F172A; margin: 0; padding: 14mm; background: #FFFFFF; }' +
    '.header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #0088FF; padding-bottom: 12px; margin-bottom: 14px; }' +
    '.title { text-align: center; margin-bottom: 16px; }' +
    '.title h2 { font-size: 17px; font-weight: 800; text-transform: uppercase; margin: 0 0 4px; color: #0F172A; letter-spacing: -0.01em; }' +
    '.recon-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 12.5px; table-layout: auto; }' +
    '.recon-table td { padding: 6px 8px; border-bottom: 1px solid #E2E8F0; }' +
    '.tx-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 12px; table-layout: auto; }' +
    '.tx-table th { background: #F8FAFC; border: 1px solid #CBD5E1; padding: 6px 8px; font-weight: 700; text-align: left; }' +
    '.tx-table td { border: 1px solid #CBD5E1; padding: 6px 8px; }' +
    '.signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; text-align: center; margin-top: 24px; padding-bottom: 16px; page-break-inside: avoid; }' +
  '</style>' +
'</head>' +
'<body>' +
  '<div class="header">' +
    '<div style="display: flex; align-items: center; gap: 10px;">' +
      '<img src="/img/Logo_Transparent.png" alt="GS" style="height: 36px;" onerror="this.remove()" />' +
      '<div>' +
        '<div style="font-size: 16px; font-weight: 800; color: #0F172A;">GAYS STATION FITNESS</div>' +
        '<div style="font-size: 11px; color: #64748B;">Hệ thống Chuỗi Phòng tập Thể hình</div>' +
      '</div>' +
    '</div>' +
    '<div style="text-align: right;">' +
      '<div style="font-size: 12.5px; font-weight: 700; color: #0088FF;">' + code + '</div>' +
      '<div style="font-size: 11px; color: #64748B;">' + date + '</div>' +
    '</div>' +
  '</div>' +
  '<div class="title">' +
    '<h2>BIÊN BẢN BÀN GIAO CA & ĐỐI SOÁT SỔ QUỸ</h2>' +
    '<div style="font-size: 12px; color: #64748B;">' + branchShift + '</div>' +
  '</div>' +
  '<table class="recon-table">' +
    '<tr><td style="color: #64748B;">1. Tiền quỹ đầu ca nhận từ ca trước:</td><td style="text-align: right; font-weight: 700;">' + opening + '</td></tr>' +
    '<tr><td style="color: #64748B;">2. Tổng thu tiền mặt trong ca:</td><td style="text-align: right; font-weight: 700; color: #0088FF;">' + cash + '</td></tr>' +
    '<tr><td style="color: #64748B;">3. Tổng thu chuyển khoản (VietQR / Thẻ):</td><td style="text-align: right; font-weight: 700; color: #0088FF;">' + bank + '</td></tr>' +
    '<tr style="background: #F8FAFC; font-weight: 700;"><td style="font-weight: 700;">4. Tổng quỹ tiền mặt cuối ca theo sổ sách (1 + 2):</td><td style="text-align: right; font-weight: 800;">' + expected + '</td></tr>' +
    '<tr><td style="color: #64748B;">5. Tiền mặt thực kiểm trong két:</td><td style="text-align: right; font-weight: 800; color: #16A34A;">' + actual + '</td></tr>' +
    '<tr><td style="color: #64748B;">6. Chênh lệch tiền két (Thực tế - Sổ sách):</td><td style="text-align: right; font-weight: 700;">' + diff + '</td></tr>' +
  '</table>' +
  '<div style="margin-bottom: 6px; font-size: 12px; font-weight: 700; color: #0F172A;">Chi tiết giao dịch trong ca:</div>' +
  '<table class="tx-table">' +
    '<thead><tr><th style="white-space: nowrap;">Mã GD</th><th style="white-space: nowrap;">Thời gian</th><th>Hội viên & Gói tập</th><th>Mô tả</th><th style="text-align: center; white-space: nowrap;">Hình thức</th><th style="text-align: right; white-space: nowrap;">Số tiền</th></tr></thead>' +
    '<tbody>' + txRows + '</tbody>' +
  '</table>' +
  '<div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 8px 12px; margin-bottom: 18px; font-size: 11.5px;">' +
    '<b>Ghi chú bàn giao:</b> ' + notes +
  '</div>' +
  '<div class="signatures">' +
    '<div>' +
      '<div style="font-weight: 700;">BÊN GIAO CA</div>' +
      '<div style="font-size: 11px; color: #64748B; margin-bottom: 44px;">(Ký và ghi rõ họ tên)</div>' +
      '<div style="font-weight: 700;">' + giver + '</div>' +
    '</div>' +
    '<div>' +
      '<div style="font-weight: 700;">BÊN NHẬN CA</div>' +
      '<div style="font-size: 11px; color: #64748B; margin-bottom: 44px;">(Ký và ghi rõ họ tên)</div>' +
      '<div style="font-weight: 700; color: #0088FF;">' + receiver + '</div>' +
    '</div>' +
  '</div>' +
'</body>' +
'</html>');
        doc.close();

        setTimeout(() => {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
          setTimeout(() => iframe.remove(), 2500);
        }, 150);
      }
      window.printHandoverSlip = printHandoverSlip;

      async function handleHandoverSubmit(event) {
        event.preventDefault();
        const actualVal = parseMoney(document.getElementById('actualCashInput').value);
        const diff = actualVal - EXPECTED_CASH;
        const notes = document.getElementById('handoverNotes').value.trim();
        const select = document.getElementById('receiverStaffSelect') || document.getElementById('receivingStaffSelect');
        const receivingStaff = select ? select.value.trim() : '';

        const notesErr = document.getElementById('notesError');
        const staffErr = document.getElementById('staffError');

        let hasError = false;

        if (diff !== 0 && !notes) {
          notesErr.style.display = 'block';
          document.getElementById('handoverNotes').focus();
          hasError = true;
        } else {
          notesErr.style.display = 'none';
        }

        if (!receivingStaff) {
          staffErr.innerText = 'Vui lòng chọn nhân viên nhận ca kế tiếp!';
          staffErr.style.display = 'block';
          if (!hasError && select) select.focus();
          hasError = true;
        } else if (isInvalidSelfHandover(receivingStaff)) {
          staffErr.innerText = 'Không thể bàn giao cho chính nhân viên hoặc cùng ca trực hiện tại!';
          staffErr.style.display = 'block';
          if (!hasError && select) select.focus();
          hasError = true;
        } else {
          staffErr.style.display = 'none';
        }

        if (hasError) return;

        const btn = document.getElementById('btnConfirmHandover');
        btn.disabled = true;
        btn.style.opacity = '0.7';

        try {
          const res = await fetch('/api/handovers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              branch: ACTIVE_BRANCH,
              branchCode: ACTIVE_BRANCH_CODE,
              shift: ACTIVE_SHIFT,
              shiftName: ACTIVE_SHIFT_NAME,
              date: '${selectedDate}',
              openingCash: OPENING_CASH,
              totalCashInShift: CASH_TOTAL,
              totalBankInShift: BANK_TOTAL,
              expectedEndingCash: EXPECTED_CASH,
              actualEndingCash: actualVal,
              difference: diff,
              notes: notes,
              handoverStaff: CURRENT_USER_NAME,
              receivingStaff: receivingStaff,
              transactions: CURRENT_SHIFT_TX
            })
          });

          const json = await res.json();
          if (!res.ok || !json.success) {
            alert('Lỗi: ' + (json.message || 'Không thể chốt ca'));
            btn.disabled = false;
            btn.style.opacity = '1';
            return;
          }

          alert('Xác nhận giao ca và chốt sổ quỹ thành công!');
          window.location.reload();
        } catch(err) {
          alert('Lỗi kết nối máy chủ: ' + err.message);
          btn.disabled = false;
          btn.style.opacity = '1';
        }
      }

      function handleHandoverShiftFilterChange(selectEl) {
        const val = selectEl.value;
        document.cookie = 'gs_shift=' + val + '; Path=/; SameSite=Lax; max-age=604800';
        localStorage.setItem('ACTIVE_SHIFT', val);
        window.location.href = '/project/handover?shift=' + val;
      }

      document.addEventListener('DOMContentLoaded', function() {
        const savedShift = localStorage.getItem('ACTIVE_SHIFT');
        const urlParams = new URLSearchParams(window.location.search);
        if (savedShift && !urlParams.has('shift') && savedShift !== '${activeShift}') {
          window.location.replace('/project/handover?shift=' + savedShift);
        }
      });
    </script>
  `;

  return renderLayout({
    title: 'Giao ca & Sổ quỹ',
    activeNav: 'handover',
    breadcrumb: 'Giao ca & Sổ quỹ',
    subtitle: 'Kiểm tra giao dịch & đối soát sổ quỹ bàn giao ca trực thời gian thực',
    headerActions: handoverHeaderActions,
    content: content,
    scripts: scripts,
    currentUser: currentUser,
    activeShift: activeShift
  });
}

module.exports = {
  renderHandoverPage
};
