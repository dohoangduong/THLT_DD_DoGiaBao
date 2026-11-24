// Đây là code để hiển thị / xử lý giao diện Quản lý Hợp đồng & Công nợ (GET /project/contracts) kèm Phân quyền Cấp bậc & Ca trực
// Cách code hoạt động: Tự động tính ngày kết thúc hợp đồng theo thời hạn gói tập (30, 120, 180, 365 ngày), khóa quyền sửa giá và ngày hết hạn đối với Nhân viên ca (chỉ Admin mới được chỉnh sửa), tự động tính công nợ và khóa trạng thái 'Đang hiệu lực' nếu chưa thanh toán đủ, hiển thị banner lỗi đỏ (#FEF2F2, border #FECACA, text #DC2626) khi số tiền hoặc ngày không hợp lệ
// Đây là code để hiển thị / xử lý tìm kiếm và phân trang bảng Hợp đồng
// Cách code hoạt động: Gắn cờ data-search-hidden cho các dòng không khớp từ khóa tìm kiếm hoặc trạng thái, sau đó gọi initTablePagination để phân trang 5 dòng/trang kèm hạt đậu Slime trượt và hiệu ứng Staggered Row Animation
// Test case: TC01 - Nhân viên Ca Sáng/Chiều/Tối (TK 1, 2, 3 với pass là 1): Ẩn/khóa nút Sửa/Xóa hóa đơn hợp đồng, hiển thị chữ "Chỉ xem" xám nhạt tối giản
// Test case: TC02 - Ban Quản lý (TK 4 với pass là 1): Chỉ xem đối soát công nợ, khóa nút Sửa/Xóa số tiền hóa đơn hợp đồng nhạy cảm
// Test case: TC03 - Xóa bỏ icon trước tiêu đề bảng Hợp đồng và chuẩn hóa trạng thái Clean Status Indicator
// Error Message: Chặn thao tác trái quyền: "Tài khoản của bạn không có quyền thực hiện thao tác nhạy cảm này!"

const { renderLayout } = require('./layout');

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
}

function renderContractPage(contracts = [], users = [], packages = [], branches = [], currentUser = null) {
  const userRole = (currentUser && currentUser.role) || 'SUPER_ADMIN';
  const isStaff = userRole.startsWith('STAFF_');
  const isManager = userRole === 'BRANCH_MANAGER';
  const isAdmin = userRole === 'SUPER_ADMIN';
  const content = `
    <div class="data-panel">
      <div class="panel-header">
        <div class="panel-title">
          Danh sách Hợp đồng Hội viên (${contracts.length})
        </div>

        <div class="panel-actions">
          <div class="search-box">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="contractSearchInput" placeholder="Tìm theo mã HĐ, tên hội viên..." oninput="filterContractTable()">
          </div>

          <select id="contractStatusFilter" class="filter-select" onchange="filterContractTable()">
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hiệu lực</option>
            <option value="pending_payment">Chờ thanh toán / Còn công nợ</option>
            <option value="expired">Đã hết hạn</option>
          </select>

          <button class="btn-primary" onclick="openAddContractModal()">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Tạo hợp đồng mới
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table" id="contractTable">
          <thead>
            <tr>
              <th style="min-width: 170px;">Hội viên & Mã HĐ</th>
              <th style="min-width: 160px;">Gói tập & Chi nhánh</th>
              <th style="min-width: 140px;">Thời hạn hiệu lực</th>
              <th style="min-width: 160px;">Tổng tiền & Công nợ</th>
              <th style="min-width: 120px;">Trạng thái</th>
              <th style="text-align: right; width: 100px; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${contracts.map(c => `
              <tr data-id="${c.id}" data-code="${(c.code || '').toLowerCase()}" data-member="${(c.memberName || '').toLowerCase()}" data-package="${(c.packageName || '').toLowerCase()}" data-status="${c.status}">
                <td>
                  <strong>${c.memberName}</strong>
                  <div style="font-size: 11px; color: var(--text-dim); font-family: var(--font-sans); font-variant-numeric: tabular-nums;">${c.code} &bull; ${c.memberId}</div>
                </td>
                <td>
                  <div style="font-weight: 600; color: #1E293B;">${c.packageName}</div>
                  <div style="font-size: 11px; color: var(--text-dim);">${c.branch || 'Tất cả chi nhánh'}</div>
                </td>
                <td style="font-size: 12px; color: var(--text-dim); font-family: var(--font-sans); font-variant-numeric: tabular-nums; white-space: nowrap;">
                  ${c.startDate} &rarr; ${c.endDate}
                </td>
                <td>
                  <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: var(--text-main); font-size: 13px;">${formatCurrency(c.price)}</div>
                  <div style="font-size: 11px; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin-top: 2px;">
                    Đã thu: <span style="color: #15803D; font-weight: 600;">${formatCurrency(c.paidAmount)}</span>
                    ${c.remainingDebt > 0 ? ` &bull; Nợ: <span style="color: #DC2626; font-weight: 700;">${formatCurrency(c.remainingDebt)}</span>` : ''}
                  </div>
                </td>
                <td>
                  <span class="badge ${c.status === 'active' ? 'badge-success' : (c.status === 'expired' ? 'badge-danger' : 'badge-warning')}">
                    <span class="badge-dot"></span>
                    ${c.status === 'active' ? 'Đang hiệu lực' : (c.status === 'expired' ? 'Đã hết hạn' : 'Còn công nợ')}
                  </span>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  ${isAdmin ? `
                    <div class="btn-action-group" style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; white-space: nowrap;">
                      <button class="btn-icon edit" title="Cập nhật / Gia hạn hợp đồng" onclick='openEditContractModal(${JSON.stringify(c)})'>
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button class="btn-icon delete" title="Xóa hợp đồng" onclick="deleteContractPrompt('${c.id}', '${c.code}')">
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  ` : `
                    <span style="color: #94A3B8; font-size: 12.5px; font-weight: 500; font-style: italic;" title="Tài khoản không có quyền sửa/xóa hóa đơn hợp đồng nhạy cảm">
                      Chỉ xem
                    </span>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="pagination-bar" id="contractPaginationBar"></div>
    </div>
  `;

  // MODAL FORM COMPACT HIỂN THỊ TRỌN VẸN 100%, ZERO VERTICAL SCROLLBAR (TC01)
  const modals = `
    <div id="contractModal" class="modal-overlay">
      <div class="modal-card">
        <div class="modal-header">
          <h3 id="contractModalTitle">Tạo hợp đồng mới</h3>
          <button class="modal-close-btn" onclick="closeContractModal()">&times;</button>
        </div>
        <div class="modal-body">
          <div id="contractFormErrorBanner" class="form-error-banner" style="display: none; background: #FEF2F2; border: 1px solid #FECACA; color: #DC2626; border-radius: 12px; padding: 10px 14px; margin-bottom: 16px; font-size: 12.5px; font-weight: 600; align-items: center; gap: 8px;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#DC2626" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="contractFormErrorText"></span>
          </div>

          <form id="contractForm" onsubmit="handleContractFormSubmit(event)">
            <input type="hidden" id="contractIdField" value="">

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Mã hợp đồng<span class="req">*</span></label>
                <input type="text" id="contractCode" class="form-input" placeholder="WTKM-..." required>
              </div>
              <div class="form-group">
                <label class="form-label">Hội viên ký hợp đồng<span class="req">*</span></label>
                <select id="contractMemberSelect" class="form-select" required onchange="onContractMemberChange()">
                  ${users.map(u => `<option value="${u.id}" data-name="${u.fullName}">${u.fullName} (${u.memberId})</option>`).join('')}
                </select>
                <input type="hidden" id="contractMemberName" value="${users[0] ? users[0].fullName : ''}">
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Gói tập đăng ký<span class="req">*</span></label>
                <select id="contractPackageSelect" class="form-select" required onchange="onContractPackageChange()">
                  ${packages.map(p => {
                    let days = p.durationDays;
                    if (!days) {
                      if (p.sessionCount) {
                        days = p.sessionCount <= 3 ? 30 : (p.sessionCount <= 12 ? 60 : 90);
                      } else {
                        days = 30;
                      }
                    }
                    return `<option value="${p.name}" data-price="${p.price}" data-type="${p.type}" data-days="${days}">${p.name} - ${formatCurrency(p.price)}</option>`;
                  }).join('')}
                </select>
                <input type="hidden" id="contractType" value="membership">
              </div>
              <div class="form-group">
                <label class="form-label">Cơ sở kích hoạt<span class="req">*</span></label>
                <select id="contractBranch" class="form-select" required>
                  ${branches.map(b => `<option value="${b.name}">${b.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="form-grid-3">
              <div class="form-group">
                <label class="form-label">Tổng giá trị (VNĐ)<span class="req">*</span></label>
                <input type="number" id="contractPrice" class="form-input" min="0" required oninput="onContractFinanceChange()">
              </div>
              <div class="form-group">
                <label class="form-label">Đã thanh toán (VNĐ)</label>
                <input type="number" id="contractPaid" class="form-input" min="0" value="0" oninput="onContractFinanceChange()">
              </div>
              <div class="form-group">
                <label class="form-label">Trạng thái HĐ</label>
                <select id="contractStatus" class="form-select" onchange="onContractStatusChange()">
                  <option value="active">Đang hiệu lực</option>
                  <option value="pending_payment">Còn công nợ</option>
                  <option value="expired">Đã hết hạn</option>
                </select>
              </div>
            </div>

            <div id="contractDebtHint" style="display: none; margin: -6px 0 14px; padding: 7px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; align-items: center; gap: 6px;">
              <span id="contractDebtDot" style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;"></span>
              <span id="contractDebtText">Số tiền còn nợ: 0 ₫</span>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Ngày bắt đầu hiệu lực</label>
                <input type="text" id="contractStartDate" class="form-input" placeholder="DD/MM/YYYY" oninput="onContractStartDateChange()">
              </div>
              <div class="form-group">
                <label class="form-label">Ngày hết hạn hiệu lực</label>
                <input type="text" id="contractEndDate" class="form-input" placeholder="DD/MM/YYYY" oninput="validateContractDates()">
              </div>
            </div>

            <div class="modal-footer" style="padding: 14px 0 0; background: transparent; border-top: 1px solid var(--border-color); margin-top: 8px;">
              <button type="button" class="btn-secondary" onclick="closeContractModal()">Đóng cửa sổ</button>
              <button type="submit" class="btn-primary" id="contractSubmitBtn">Lưu hợp đồng</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  const scripts = `
    <script>
      const CURRENT_USER_IS_STAFF = ${isStaff ? 'true' : 'false'};

      function formatCurrencyJS(num) {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
      }

      function getTodayDateStr() {
        const now = new Date();
        const d = String(now.getDate()).padStart(2, '0');
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const y = now.getFullYear();
        return d + '/' + m + '/' + y;
      }

      function calculateEndDateStr(startDateStr, days) {
        const parts = (startDateStr || '').split('/');
        if (parts.length === 3) {
          const d = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10) - 1;
          const y = parseInt(parts[2], 10);
          const dt = new Date(y, m, d);
          dt.setDate(dt.getDate() + Number(days));
          const newD = String(dt.getDate()).padStart(2, '0');
          const newM = String(dt.getMonth() + 1).padStart(2, '0');
          const newY = dt.getFullYear();
          return newD + '/' + newM + '/' + newY;
        }
        return startDateStr;
      }

      function parseDateStr(str) {
        const parts = (str || '').split('/');
        if (parts.length === 3) {
          return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
        }
        return new Date();
      }

      function applyRolePermissionsToContractForm() {
        const priceInput = document.getElementById('contractPrice');
        const endDateInput = document.getElementById('contractEndDate');
        if (CURRENT_USER_IS_STAFF) {
          priceInput.readOnly = true;
          priceInput.style.backgroundColor = '#F1F5F9';
          priceInput.style.cursor = 'not-allowed';
          priceInput.title = 'Nhân viên ca trực không có quyền chỉnh sửa giá trị hợp đồng';
          endDateInput.readOnly = true;
          endDateInput.style.backgroundColor = '#F1F5F9';
          endDateInput.style.cursor = 'not-allowed';
          endDateInput.title = 'Nhân viên ca trực không có quyền chỉnh sửa ngày hết hạn hợp đồng';
        } else {
          priceInput.readOnly = false;
          priceInput.style.backgroundColor = '';
          priceInput.style.cursor = '';
          priceInput.removeAttribute('title');
          endDateInput.readOnly = false;
          endDateInput.style.backgroundColor = '';
          endDateInput.style.cursor = '';
          endDateInput.removeAttribute('title');
        }
      }

      
      function filterContractTable() {
        const query = document.getElementById('contractSearchInput').value.toLowerCase().trim();
        const status = document.getElementById('contractStatusFilter').value;
        const rows = document.querySelectorAll('#contractTable tbody tr:not(.empty-spacer-row)');

        rows.forEach(row => {
          const code = (row.getAttribute('data-code') || '').toLowerCase();
          const member = (row.getAttribute('data-member') || '').toLowerCase();
          const pkg = (row.getAttribute('data-package') || '').toLowerCase();
          const rowStatus = row.getAttribute('data-status') || '';

          const matchText = !query || code.includes(query) || member.includes(query) || pkg.includes(query);
          const matchStatus = status === 'all' || rowStatus === status;

          row.setAttribute('data-search-hidden', (matchText && matchStatus) ? 'false' : 'true');
        });

        initTablePagination('#contractTable', 5, 'hợp đồng');
      }

      function onContractMemberChange() {
        const sel = document.getElementById('contractMemberSelect');
        const opt = sel.options[sel.selectedIndex];
        document.getElementById('contractMemberName').value = opt ? opt.getAttribute('data-name') : '';
      }

      function onContractPackageChange() {
        const sel = document.getElementById('contractPackageSelect');
        const opt = sel.options[sel.selectedIndex];
        if (opt) {
          const price = opt.getAttribute('data-price') || '0';
          const type = opt.getAttribute('data-type') || 'membership';
          const days = Number(opt.getAttribute('data-days')) || 30;

          document.getElementById('contractPrice').value = price;
          document.getElementById('contractPaid').value = price;
          document.getElementById('contractType').value = type;

          const startDate = document.getElementById('contractStartDate').value || getTodayDateStr();
          document.getElementById('contractEndDate').value = calculateEndDateStr(startDate, days);

          onContractFinanceChange();
        }
      }

      function onContractStartDateChange() {
        const sel = document.getElementById('contractPackageSelect');
        const opt = sel.options[sel.selectedIndex];
        const days = opt ? (Number(opt.getAttribute('data-days')) || 30) : 30;
        const startDate = document.getElementById('contractStartDate').value;
        if (startDate && startDate.split('/').length === 3) {
          document.getElementById('contractEndDate').value = calculateEndDateStr(startDate, days);
        }
        validateContractDates();
      }

      function onContractFinanceChange() {
        hideContractError();
        const price = Number(document.getElementById('contractPrice').value) || 0;
        const paid = Number(document.getElementById('contractPaid').value) || 0;
        const statusSel = document.getElementById('contractStatus');
        const debtHint = document.getElementById('contractDebtHint');
        const debtText = document.getElementById('contractDebtText');
        const debtDot = document.getElementById('contractDebtDot');

        if (paid > price) {
          showContractError('Số tiền đã thanh toán (' + formatCurrencyJS(paid) + ') không được lớn hơn tổng giá trị hợp đồng (' + formatCurrencyJS(price) + ')');
          if (debtHint) debtHint.style.display = 'none';
          return false;
        }

        if (paid < price) {
          const debt = price - paid;
          statusSel.value = 'pending_payment';
          if (debtHint && debtText && debtDot) {
            debtHint.style.display = 'flex';
            debtHint.style.background = '#FEF2F2';
            debtHint.style.border = '1px solid #FECACA';
            debtHint.style.color = '#DC2626';
            debtDot.style.background = '#DC2626';
            debtText.innerText = 'Số tiền còn nợ: ' + formatCurrencyJS(debt);
          }
        } else {
          statusSel.value = 'active';
          if (debtHint && debtText && debtDot) {
            debtHint.style.display = 'flex';
            debtHint.style.background = '#F0FDF4';
            debtHint.style.border = '1px solid #BBF7D0';
            debtHint.style.color = '#15803D';
            debtDot.style.background = '#15803D';
            debtText.innerText = 'Đã thanh toán đủ (Không còn công nợ)';
          }
        }
        return true;
      }

      function onContractStatusChange() {
        const price = Number(document.getElementById('contractPrice').value) || 0;
        const paid = Number(document.getElementById('contractPaid').value) || 0;
        const statusSel = document.getElementById('contractStatus');
        if (statusSel.value === 'active' && paid < price) {
          statusSel.value = 'pending_payment';
          showContractError('Hợp đồng còn công nợ (' + formatCurrencyJS(price - paid) + '), không thể kích hoạt trạng thái Đang hiệu lực!');
        }
      }

      function validateContractDates() {
        const startDate = document.getElementById('contractStartDate').value.trim();
        const endDate = document.getElementById('contractEndDate').value.trim();
        if (startDate && endDate && startDate.split('/').length === 3 && endDate.split('/').length === 3) {
          const startDt = parseDateStr(startDate);
          const endDt = parseDateStr(endDate);
          if (endDt <= startDt) {
            showContractError('Ngày hết hạn hiệu lực phải sau ngày bắt đầu hiệu lực');
            return false;
          }
        }
        return true;
      }

      function showContractError(msg) {
        const banner = document.getElementById('contractFormErrorBanner');
        const text = document.getElementById('contractFormErrorText');
        if (banner && text) {
          text.innerText = msg;
          banner.style.display = 'flex';
        }
        showToast(msg, 'error');
      }

      function hideContractError() {
        const banner = document.getElementById('contractFormErrorBanner');
        if (banner) banner.style.display = 'none';
      }

      function openAddContractModal() {
        hideContractError();
        document.getElementById('contractModalTitle').innerText = 'Tạo hợp đồng mới';
        document.getElementById('contractIdField').value = '';
        document.getElementById('contractCode').value = 'WTKM-' + String(Date.now()).slice(-8);
        onContractMemberChange();

        const todayStr = getTodayDateStr();
        document.getElementById('contractStartDate').value = todayStr;

        onContractPackageChange();
        applyRolePermissionsToContractForm();

        document.getElementById('contractSubmitBtn').innerText = 'Kích hoạt hợp đồng';
        openModal('contractModal');
      }

      function openEditContractModal(c) {
        hideContractError();
        document.getElementById('contractModalTitle').innerText = 'Cập nhật / Gia hạn hợp đồng';
        document.getElementById('contractIdField').value = c.id;
        document.getElementById('contractCode').value = c.code;
        document.getElementById('contractMemberSelect').value = c.memberId;
        document.getElementById('contractMemberName').value = c.memberName;
        document.getElementById('contractPackageSelect').value = c.packageName;
        document.getElementById('contractType').value = c.type;
        document.getElementById('contractPrice').value = c.price;
        document.getElementById('contractPaid').value = c.paidAmount;
        document.getElementById('contractStartDate').value = c.startDate;
        document.getElementById('contractEndDate').value = c.endDate;
        document.getElementById('contractStatus').value = c.status;
        document.getElementById('contractBranch').value = c.branch;

        applyRolePermissionsToContractForm();
        onContractFinanceChange();

        document.getElementById('contractSubmitBtn').innerText = 'Lưu thay đổi';
        openModal('contractModal');
      }

      function closeContractModal() {
        closeModal('contractModal');
      }

      async function handleContractFormSubmit(e) {
        e.preventDefault();
        hideContractError();

        const id = document.getElementById('contractIdField').value;
        const code = document.getElementById('contractCode').value.trim();
        const memberId = document.getElementById('contractMemberSelect').value;
        const memberName = document.getElementById('contractMemberName').value;
        const packageName = document.getElementById('contractPackageSelect').value;
        const type = document.getElementById('contractType').value;
        const price = document.getElementById('contractPrice').value;
        const paidAmount = document.getElementById('contractPaid').value;
        const startDate = document.getElementById('contractStartDate').value.trim();
        const endDate = document.getElementById('contractEndDate').value.trim();
        const status = document.getElementById('contractStatus').value;
        const branch = document.getElementById('contractBranch').value;

        if (!code || !memberId || !packageName || price === '') {
          showContractError('Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
          return;
        }

        const numPrice = Number(price);
        const numPaid = Number(paidAmount) || 0;
        if (isNaN(numPrice) || numPrice < 0 || isNaN(numPaid) || numPaid < 0) {
          showContractError('Số tiền không hợp lệ, vui lòng kiểm tra lại');
          return;
        }

        if (numPaid > numPrice) {
          showContractError('Số tiền đã thanh toán không được lớn hơn tổng giá trị hợp đồng');
          return;
        }

        if (status === 'active' && numPaid < numPrice) {
          showContractError('Hợp đồng còn công nợ, không thể kích hoạt trạng thái Đang hiệu lực');
          return;
        }

        const startDt = parseDateStr(startDate);
        const endDt = parseDateStr(endDate);
        if (endDt <= startDt) {
          showContractError('Ngày hết hạn hiệu lực phải sau ngày bắt đầu hiệu lực');
          return;
        }

        const payload = { code, memberId, memberName, packageName, type, price: numPrice, paidAmount: numPaid, startDate, endDate, status, branch };
        const url = id ? '/api/contracts/' + id : '/api/contracts';
        const method = id ? 'PUT' : 'POST';

        try {
          const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const result = await res.json();

          if (!result.success) {
            showContractError(result.message);
            return;
          }

          showToast(result.message, 'success');
          closeContractModal();
          setTimeout(() => location.reload(), 700);
        } catch (err) {
          showContractError('Lỗi kết nối máy chủ: ' + err.message);
        }
      }

      function deleteContractPrompt(id, code) {
        openConfirmModal(
          'Xác nhận xóa hợp đồng',
          'Bạn có chắc chắn muốn xóa hợp đồng ' + code + ' khỏi hệ thống? Thao tác này không thể hoàn tác.',
          async () => {
            try {
              const res = await fetch('/api/contracts/' + id, { method: 'DELETE' });
              const result = await res.json();
              if (result.success) {
                showToast(result.message, 'success');
                setTimeout(() => location.reload(), 600);
              } else {
                showToast(result.message, 'error');
              }
            } catch (err) {
              showToast('Lỗi khi xóa hợp đồng: ' + err.message, 'error');
            }
          }
        );
      }

      if (typeof initTablePagination === 'function') {
        initTablePagination('#contractTable', 5, 'hợp đồng');
      }
      document.addEventListener('DOMContentLoaded', () => {
        if (typeof initTablePagination === 'function') {
          initTablePagination('#contractTable', 5, 'hợp đồng');
        }
      });
    </script>
  `;

  return renderLayout({
    title: 'Quản lý Hợp đồng & Công nợ',
    activeNav: 'contracts',
    breadcrumb: 'Hợp đồng',
    content: content,
    modals: modals,
    scripts: scripts,
    currentUser: currentUser
  });
}

module.exports = {
  renderContractPage
};
