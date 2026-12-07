// Đây là code để hiển thị / xử lý toàn bộ giao diện Quản lý Hợp đồng, Đăng ký Mô-đun kèm Add-on và Nâng hạng Thẻ (/project/contracts)
// Cách code hoạt động: Kết xuất bảng hợp đồng Clean Light Mode (chấm tròn 6px không dùng badge pastel), hỗ trợ đăng ký 3 bước kèm gói PT/Add-on, mở Modal 2 Tab Nâng hạng thẻ (Khấu trừ giữa kỳ > 5 ngày / Gia hạn cuối kỳ <= 5 ngày) và Trừ lượt Add-on đồng bộ MySQL + Sổ quỹ /project/handover

const { renderLayout } = require('./layout');

// Đây là code để định dạng số tiền sang chuẩn Việt Nam Đồng với chữ số tabular-nums
// Cách code hoạt động: Dùng Intl.NumberFormat vi-VN cho đơn vị tiền tệ VND
function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
}

// Đây là code để mã hóa dữ liệu JSON an toàn khi nhúng vào script phía trình duyệt
// Cách code hoạt động: Thoát dấu < và ký tự phân tách dòng Unicode tránh lỗi cú pháp JS
function safeJsonEmbed(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// Đây là code để thoát ký tự HTML đặc biệt khi kết xuất dữ liệu văn bản từ MySQL
// Cách code hoạt động: Chuyển đổi &, <, >, ", ' thành thực thể HTML an toàn
function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Đây là code để hiển thị các thẻ Modal của trang Hợp đồng (Đăng ký mô-đun 3 bước, Chỉnh sửa hợp đồng và Modal 2 Tab Nâng hạng / Mua & Trừ lượt Add-on)
// Cách code hoạt động: Dùng Flexbox cột max-height 90vh với tiêu đề và chân Modal cố định, phần nội dung cuộn độc lập để toàn bộ bảng tính 4 dòng luôn hiển thị trọn vẹn
function renderContractModals(users = [], packages = [], branches = []) {
  const mainPackages = packages.filter((p) => p.isActive && (p.category === 'MEMBERSHIP' || p.category === 'COMBO' || p.category === 'PT'));
  const bundleOptionalPackages = packages.filter((p) => p.isActive && (p.category === 'ADDON' || p.category === 'PT'));

  return `
    <!-- Modal Đăng ký Mới / Chỉnh sửa Hợp đồng -->
    <div id="contractModal" class="modal-overlay" onclick="if(event.target === this) closeContractModal()">
      <div class="modal-card" style="max-width: 780px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;">
        <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
          <h3 id="contractModalTitle" style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Tạo hợp đồng mới kiểu Mô-đun</h3>
          <button type="button" class="modal-close-btn" onclick="closeContractModal()">&times;</button>
        </div>

        <div class="modal-body" id="contractModalBody" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 22px; background: #FFFFFF;">
          <div id="contractFormErrorBanner" class="form-error-banner" style="display: none;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#DC2626" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="contractFormErrorText"></span>
          </div>

          <form id="contractForm" onsubmit="handleContractFormSubmit(event)" novalidate>
            <input type="hidden" id="contractIdField" value="">
            <input type="hidden" id="contractType" value="membership">

            <div style="font-size: 12.5px; font-weight: 700; color: #0088FF; margin-bottom: 8px; text-transform: uppercase;">Bước 1: Chọn Hội viên &amp; Chi nhánh</div>
            <div class="form-grid-3">
              <div class="form-group">
                <label class="form-label">Mã hợp đồng<span class="req">*</span></label>
                <input type="text" id="contractCode" class="form-input" placeholder="WTKM-..." required>
              </div>
              <div class="form-group">
                <label class="form-label">Hội viên ký hợp đồng<span class="req">*</span></label>
                <select id="contractMemberSelect" class="form-select" required onchange="onContractMemberChange()">
                  ${users.map((u) => `<option value="${escapeHtml(u.id)}" data-name="${escapeHtml(u.fullName)}">${escapeHtml(u.fullName)} (${escapeHtml(u.memberId)})</option>`).join('')}
                </select>
                <input type="hidden" id="contractMemberName" value="${users[0] ? escapeHtml(users[0].fullName) : ''}">
              </div>
              <div class="form-group">
                <label class="form-label">Cơ sở kích hoạt<span class="req">*</span></label>
                <select id="contractBranch" class="form-select" required>
                  ${branches.map((b) => `<option value="${escapeHtml(b.name)}">${escapeHtml(b.shortCode ? b.shortCode + ' - ' + b.name : b.name)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div style="font-size: 12.5px; font-weight: 700; color: #0088FF; margin: 6px 0 8px; text-transform: uppercase;">Bước 2: Chọn 1 Gói chính &amp; Thời hạn</div>
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Gói chính đăng ký<span class="req">*</span></label>
                <select id="contractPackageSelect" class="form-select" required onchange="onContractPackageChange()">
                  ${mainPackages.map((p) => {
                    const days = p.durationDays || (p.sessionCount ? 90 : 30);
                    return `<option value="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}" data-price="${Number(p.price || 0)}" data-type="${escapeHtml(p.type)}" data-category="${escapeHtml(p.category)}" data-days="${days}">${escapeHtml(p.name)} (${escapeHtml(p.categoryLabel)}) - ${formatCurrency(p.price)}</option>`;
                  }).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Hình thức thanh toán tại quầy</label>
                <select id="contractPaymentMethod" class="form-select" onchange="recalculateModularSummary()">
                  <option value="Tiền mặt">Tiền mặt (Ghi nhận vào két tiền mặt)</option>
                  <option value="Chuyển khoản">Chuyển khoản VietQR / Thẻ</option>
                </select>
              </div>
            </div>

            <div class="form-grid-3">
              <div class="form-group">
                <label class="form-label">Giá trị gói chính (VNĐ)<span class="req">*</span></label>
                <input type="number" id="contractPrice" class="form-input" min="0" required oninput="onContractFinanceChange()">
              </div>
              <div class="form-group">
                <label class="form-label">Thanh toán gói chính (VNĐ)</label>
                <input type="number" id="contractPaid" class="form-input" min="0" value="0" oninput="onContractFinanceChange()">
              </div>
              <div class="form-group">
                <label class="form-label">Trạng thái HĐ</label>
                <select id="contractStatus" class="form-select" onchange="onContractStatusChange()">
                  <option value="ACTIVE">Đang hiệu lực</option>
                  <option value="PENDING_PAYMENT">Còn công nợ</option>
                  <option value="EXPIRED">Đã hết hạn</option>
                </select>
              </div>
            </div>

            <div id="contractDebtHint" style="display: none; margin: -4px 0 12px; padding: 7px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; align-items: center; gap: 6px;">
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

            <!-- Bước 3: Tùy chọn bán kèm PT / Add-on (chỉ hiển thị khi tạo mới) -->
            <div id="modularBundleSection" style="margin-top: 6px; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px 14px; background: #F8FAFC;">
              <div style="font-size: 12.5px; font-weight: 700; color: #0088FF; margin-bottom: 8px; text-transform: uppercase;">Bước 3 (Tùy chọn): Tích chọn Gói PT &amp; Dịch vụ Add-on bán kèm</div>
              <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;" id="modularAddonChecklist">
                ${bundleOptionalPackages.map((p) => `
                  <label style="display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; cursor: pointer; font-size: 12.5px;">
                    <input type="checkbox" class="modular-addon-chk" value="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}" data-price="${Number(p.price || 0)}" data-cat="${escapeHtml(p.category)}" onchange="recalculateModularSummary()" style="margin-top: 2px; width: 15px; height: 15px; accent-color: #0088FF; flex-shrink: 0;">
                    <span style="flex: 1; min-width: 0;">
                      <span style="display: block; font-weight: 700; color: #0F172A;">${escapeHtml(p.name)}</span>
                      <span style="display: block; font-size: 11.5px; color: #64748B;">${escapeHtml(p.categoryLabel)} &bull; <b style="color: #0088FF; font-variant-numeric: tabular-nums;">${formatCurrency(p.price)}</b></span>
                    </span>
                  </label>
                `).join('')}
              </div>

              <div id="modularPriceSummary" style="margin-top: 12px; padding-top: 10px; border-top: 1px dashed #CBD5E1; font-size: 13px; color: #0F172A;"></div>
            </div>
          </form>
        </div>

        <div class="modal-footer" style="flex-shrink: 0; padding: 12px 22px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn-secondary" onclick="closeContractModal()">Đóng cửa sổ</button>
          <button type="submit" form="contractForm" class="btn-primary" id="contractSubmitBtn">Kích hoạt &amp; Ghi nhận Sổ quỹ</button>
        </div>
      </div>
    </div>

    <!-- Modal 2 Tab: Nâng hạng thẻ (Upgrade) & Gắn thêm / Trừ lượt Dịch vụ Add-on -->
    <div id="upgradeAddonModal" class="modal-overlay" onclick="if(event.target === this) closeUpgradeAddonModal()">
      <div class="modal-card" style="max-width: 780px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;">
        <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
          <div>
            <h3 id="upgradeModalTitle" style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Nâng hạng Thẻ &amp; Dịch vụ Cộng thêm</h3>
            <div id="upgradeModalSubtitle" style="font-size: 12.5px; color: #64748B; margin-top: 2px;"></div>
          </div>
          <button type="button" class="modal-close-btn" onclick="closeUpgradeAddonModal()">&times;</button>
        </div>

        <!-- Thanh Tab 2 chức năng -->
        <div style="flex-shrink: 0; display: flex; gap: 6px; padding: 10px 22px 0; border-bottom: 1px solid #E2E8F0; background: #F8FAFC;">
          <button type="button" id="tabBtnUpgrade" onclick="switchUpgradeModalTab('upgrade')" style="padding: 9px 16px; border: 1px solid #E2E8F0; border-bottom: none; border-radius: 8px 8px 0 0; font-size: 13px; font-weight: 700; cursor: pointer; background: #FFFFFF; color: #0088FF;">
            Tab 1: Nâng cấp Hạng thẻ (Upgrade)
          </button>
          <button type="button" id="tabBtnAddon" onclick="switchUpgradeModalTab('addon')" style="padding: 9px 16px; border: 1px solid transparent; border-bottom: none; border-radius: 8px 8px 0 0; font-size: 13px; font-weight: 600; cursor: pointer; background: transparent; color: #475569;">
            Tab 2: Gắn thêm &amp; Dùng lượt Add-on
          </button>
        </div>

        <div class="modal-body" id="upgradeAddonBody" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 22px; background: #FFFFFF;">
          <div id="upgradeErrorBanner" class="form-error-banner" style="display: none;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#DC2626" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="upgradeErrorText"></span>
          </div>

          <!-- Nội dung Tab 1: Upgrade -->
          <div id="tabPanelUpgrade"></div>

          <!-- Nội dung Tab 2: Add-on -->
          <div id="tabPanelAddon" style="display: none;"></div>
        </div>

        <div class="modal-footer" id="upgradeModalFooter" style="flex-shrink: 0; padding: 12px 22px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn-secondary" onclick="closeUpgradeAddonModal()">Đóng</button>
          <button type="button" id="btnConfirmUpgradeSubmit" class="btn-primary" onclick="submitContractUpgrade()">Xác nhận Nâng hạng &amp; Thu tiền</button>
          <button type="button" id="btnConfirmAddonBuySubmit" class="btn-primary" style="display: none;" onclick="submitAdditionalAddons()">Xác nhận Gắn dịch vụ &amp; Thu tiền</button>
        </div>
      </div>
    </div>
  `;
}

// Đây là code để sinh toàn bộ script tương tác phía trình duyệt cho trang Quản lý Hợp đồng (/project/contracts)
// Cách code hoạt động: Quản lý lọc & phân trang bảng hợp đồng, tính tổng tiền mô-đun 3 bước theo thời gian thực, diễn giải 4 dòng công thức nâng hạng (Kịch bản A > 5 ngày & Kịch bản B <= 5 ngày) và thực thi mua/trừ lượt Add-on đồng bộ MySQL + /project/handover
function buildContractClientScripts({ contracts = [], packages = [], memberAddons = [], isStaff = false, canEditContract = true, isAdmin = true }) {
  return `
    <script>
      (function() {
        const CT_STATE = {
          contracts: ${safeJsonEmbed(contracts)},
          packages: ${safeJsonEmbed(packages)},
          memberAddons: ${safeJsonEmbed(memberAddons)},
          isStaff: ${isStaff ? 'true' : 'false'},
          canEdit: ${canEditContract ? 'true' : 'false'},
          isAdmin: ${isAdmin ? 'true' : 'false'}
        };
        let activeUpgradeContract = null;
        let currentUpgradeTab = 'upgrade';
        let currentPage = 1;

        function esc(val) {
          return String(val == null ? '' : val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        }

        function fmtVnd(num) {
          return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(num) || 0);
        }

        function getActiveHeaderShift() {
          const activeBtn = document.querySelector('#shiftSwitcherBar .shift-btn.is-active');
          if (activeBtn) {
            const s = activeBtn.getAttribute('data-shift');
            return s === 'night' ? 'evening' : (s || 'morning');
          }
          const m = document.cookie.match(/(?:^|;\\s*)gs_shift=([^;]+)/);
          if (m) return m[1] === 'night' ? 'evening' : m[1];
          return 'morning';
        }

        function getTodayDateStr() {
          const now = new Date();
          return String(now.getDate()).padStart(2, '0') + '/' + String(now.getMonth() + 1).padStart(2, '0') + '/' + now.getFullYear();
        }

        function calculateEndDateStr(startDateStr, days) {
          const parts = (startDateStr || '').split('/');
          if (parts.length === 3) {
            const dt = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
            dt.setDate(dt.getDate() + Number(days));
            return String(dt.getDate()).padStart(2, '0') + '/' + String(dt.getMonth() + 1).padStart(2, '0') + '/' + dt.getFullYear();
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

        function getStatusUi(statusRaw) {
          const st = String(statusRaw || 'ACTIVE').toUpperCase();
          if (st === 'ACTIVE') return { label: 'Đang hiệu lực', dot: '#16A34A', color: '#0F172A' };
          if (st === 'UPGRADED') return { label: 'Đã nâng hạng', dot: '#0088FF', color: '#0088FF' };
          if (st === 'PENDING_PAYMENT') return { label: 'Còn công nợ', dot: '#D97706', color: '#B45309' };
          if (st === 'EXPIRED') return { label: 'Đã hết hạn', dot: '#DC2626', color: '#DC2626' };
          if (st === 'CANCELLED') return { label: 'Đã hủy', dot: '#94A3B8', color: '#64748B' };
          return { label: st, dot: '#64748B', color: '#334155' };
        }

        function renderContractRows() {
          const tbody = document.getElementById('contractTbody');
          const query = (document.getElementById('contractSearchInput')?.value || '').trim().toLowerCase();
          const stFilter = String(document.getElementById('contractStatusFilter')?.value || 'all').toUpperCase();
          if (!tbody) return;

          const matched = CT_STATE.contracts.filter((c) => {
            const hay = ((c.code || '') + ' ' + (c.memberName || '') + ' ' + (c.packageName || '') + ' ' + (c.memberId || '')).toLowerCase();
            const matchQ = !query || hay.includes(query);
            const cStatus = String(c.status || 'ACTIVE').toUpperCase();
            const matchSt = stFilter === 'ALL' || cStatus === stFilter;
            return matchQ && matchSt;
          });

          const perPage = 6;
          const totalPages = Math.max(1, Math.ceil(matched.length / perPage));
          if (currentPage > totalPages) currentPage = totalPages;
          const start = (currentPage - 1) * perPage;
          const slice = matched.slice(start, start + perPage);

          if (slice.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 34px 16px; color: #64748B; font-size: 13.5px;">Không tìm thấy hợp đồng nào phù hợp với bộ lọc.</td></tr>';
          } else {
            tbody.innerHTML = slice.map((c) => {
              const stInfo = getStatusUi(c.status);
              const isUpgraded = String(c.status || '').toUpperCase() === 'UPGRADED';
              const isActive = String(c.status || '').toUpperCase() === 'ACTIVE';
              const memberAddons = (CT_STATE.memberAddons || []).filter((a) => a.memberId === c.memberId && a.status === 'ACTIVE');

              const traceHtml = c.parentContractId
                ? '<div style="font-size: 11px; color: #0088FF; margin-top: 2px;">Nâng hạng từ HĐ gốc (' + esc(c.parentContractId) + ')</div>'
                : '';

              const addonSummaryHtml = (memberAddons.length > 0 && c.type === 'membership' && isActive)
                ? '<div style="font-size: 11.5px; color: #475569; margin-top: 2px;">Dịch vụ kèm: <b>' + memberAddons.length + '</b> Add-on đang mở</div>'
                : '';

              let timeMeta = '';
              if (isUpgraded) {
                timeMeta = '<div style="font-size: 11.5px; color: #0088FF; margin-top: 2px;">Nâng hạng ngày ' + esc(c.upgradedEndDate || c.endDate) + '</div>';
              } else if (c.type === 'membership' && c.totalDays) {
                timeMeta = '<div style="font-size: 11.5px; color: #475569; margin-top: 2px; font-variant-numeric: tabular-nums;">Còn ' + (c.remainingDays ?? 0) + ' / ' + c.totalDays + ' ngày</div>';
              } else if (c.type === 'service' && c.totalSessions) {
                timeMeta = '<div style="font-size: 11.5px; color: #475569; margin-top: 2px; font-variant-numeric: tabular-nums;">Còn ' + (c.remainingSessions ?? 0) + ' / ' + c.totalSessions + ' buổi</div>';
              }

              const creditLine = Number(c.upgradeCreditAmount || 0) > 0
                ? '<div style="font-size: 11px; color: #475569; margin-top: 1px; font-variant-numeric: tabular-nums;">Khấu trừ thẻ cũ: ' + esc(fmtVnd(c.upgradeCreditAmount)) + '</div>'
                : '';

              const debtLine = Number(c.remainingDebt || 0) > 0
                ? ' &bull; Nợ: <span style="color: #DC2626; font-weight: 700;">' + esc(fmtVnd(c.remainingDebt)) + '</span>'
                : '';

              const upgradeBtn = (isActive && c.type === 'membership')
                ? '<button type="button" data-cid="' + esc(c.id) + '" onclick="openUpgradeModalById(this.getAttribute(&quot;data-cid&quot;), &quot;upgrade&quot;)" style="background: #EBF5FF; border: 1px solid #BAE6FD; border-radius: 6px; padding: 5px 10px; font-size: 12px; font-weight: 700; color: #0088FF; cursor: pointer; white-space: nowrap;">Nâng hạng / Thêm DV</button>'
                : '';

              const manageAddonBtn = (isActive && memberAddons.some((a) => a.unitType === 'CREDITS'))
                ? '<button type="button" data-cid="' + esc(c.id) + '" onclick="openUpgradeModalById(this.getAttribute(&quot;data-cid&quot;), &quot;addon&quot;)" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 5px 9px; font-size: 12px; font-weight: 600; color: #0F172A; cursor: pointer; white-space: nowrap;">Trừ lượt DV</button>'
                : '';

              const editBtn = CT_STATE.canEdit && !isUpgraded
                ? '<button type="button" data-cid="' + esc(c.id) + '" onclick="openEditContractById(this.getAttribute(&quot;data-cid&quot;))" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 5px 9px; font-size: 12px; font-weight: 600; color: #334155; cursor: pointer;">Sửa</button>'
                : '';

              const delBtn = CT_STATE.isAdmin
                ? '<button type="button" data-cid="' + esc(c.id) + '" onclick="deleteContractById(this.getAttribute(&quot;data-cid&quot;))" style="background: #FFFFFF; border: 1px solid #FECACA; border-radius: 6px; padding: 5px 9px; font-size: 12px; font-weight: 600; color: #DC2626; cursor: pointer;">Xóa</button>'
                : '';

              return '<tr data-id="' + esc(c.id) + '">' +
                '<td>' +
                  '<div style="font-weight: 700; color: #0F172A; font-size: 13.5px;">' + esc(c.memberName) + '</div>' +
                  '<div style="font-size: 11.5px; color: #64748B; font-variant-numeric: tabular-nums;">' + esc(c.code) + ' &bull; ' + esc(c.memberId) + '</div>' +
                  traceHtml +
                '</td>' +
                '<td>' +
                  '<div style="font-weight: 700; color: #0F172A; font-size: 13px;">' + esc(c.packageName) + (c.tierLabel ? ' <span style="color: #0088FF; font-weight: 600; font-size: 11.5px;">(' + esc(c.tierLabel) + ')</span>' : '') + '</div>' +
                  '<div style="font-size: 11.5px; color: #64748B;">' + esc(c.branch || 'Toàn hệ thống') + '</div>' +
                  addonSummaryHtml +
                '</td>' +
                '<td style="font-size: 12px; color: #334155; font-variant-numeric: tabular-nums; white-space: nowrap;">' +
                  '<div>' + esc(c.startDate) + ' &rarr; ' + esc(c.endDate) + '</div>' +
                  timeMeta +
                '</td>' +
                '<td style="font-variant-numeric: tabular-nums;">' +
                  '<div style="font-weight: 700; color: #0F172A; font-size: 13px;">' + esc(fmtVnd(c.price)) + '</div>' +
                  '<div style="font-size: 11.5px; color: #475569;">Đã thu: <b style="color: #15803D;">' + esc(fmtVnd(c.paidAmount)) + '</b>' + debtLine + '</div>' +
                  creditLine +
                '</td>' +
                '<td>' +
                  '<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: ' + stInfo.color + '; white-space: nowrap;">' +
                    '<span style="width: 6px; height: 6px; border-radius: 50%; background: ' + stInfo.dot + '; display: inline-block;"></span>' +
                    esc(stInfo.label) +
                  '</span>' +
                '</td>' +
                '<td style="text-align: right; white-space: nowrap;">' +
                  '<div style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; flex-wrap: nowrap;">' +
                    upgradeBtn + manageAddonBtn + editBtn + delBtn +
                    (!upgradeBtn && !manageAddonBtn && !editBtn && !delBtn ? '<span style="color:#94A3B8; font-size:12px;">Chỉ xem</span>' : '') +
                  '</div>' +
                '</td>' +
              '</tr>';
            }).join('');
          }

          const pgEl = document.getElementById('contractCustomPagination');
          if (pgEl) {
            if (matched.length <= perPage) {
              pgEl.innerHTML = '<div style="font-size: 12.5px; color: #64748B; font-variant-numeric: tabular-nums;">Hiển thị tất cả <b>' + matched.length + '</b> hợp đồng</div><div></div>';
            } else {
              let btns = '';
              for (let p = 1; p <= totalPages; p++) {
                const isAct = p === currentPage;
                btns += '<button type="button" onclick="goContractPage(' + p + ')" style="width: 30px; height: 30px; border-radius: 6px; border: 1px solid ' + (isAct ? '#0088FF' : '#E2E8F0') + '; background: ' + (isAct ? '#0088FF' : '#FFFFFF') + '; color: ' + (isAct ? '#FFFFFF' : '#0F172A') + '; font-weight: 700; font-size: 12px; cursor: pointer;">' + p + '</button>';
              }
              pgEl.innerHTML = '<div style="font-size: 12.5px; color: #64748B; font-variant-numeric: tabular-nums;">Hiển thị <b>' + (start + 1) + ' - ' + Math.min(start + slice.length, matched.length) + '</b> trên <b>' + matched.length + '</b> hợp đồng</div><div style="display: flex; gap: 6px;">' + btns + '</div>';
            }
          }
        }

        function filterContractTable() {
          currentPage = 1;
          renderContractRows();
        }
        window.filterContractTable = filterContractTable;

        function goContractPage(p) {
          currentPage = p || 1;
          renderContractRows();
        }
        window.goContractPage = goContractPage;

        function applyRolePermissionsToContractForm() {
          const priceInput = document.getElementById('contractPrice');
          const endDateInput = document.getElementById('contractEndDate');
          if (!priceInput || !endDateInput) return;
          if (CT_STATE.isStaff) {
            priceInput.readOnly = true;
            priceInput.style.backgroundColor = '#F1F5F9';
            endDateInput.readOnly = true;
            endDateInput.style.backgroundColor = '#F1F5F9';
          } else {
            priceInput.readOnly = false;
            priceInput.style.backgroundColor = '';
            endDateInput.readOnly = false;
            endDateInput.style.backgroundColor = '';
          }
        }

        function onContractMemberChange() {
          const sel = document.getElementById('contractMemberSelect');
          const opt = sel && sel.options[sel.selectedIndex];
          document.getElementById('contractMemberName').value = opt ? opt.getAttribute('data-name') : '';
        }
        window.onContractMemberChange = onContractMemberChange;

        function recalculateModularSummary() {
          const sumEl = document.getElementById('modularPriceSummary');
          if (!sumEl) return;
          const pkgSel = document.getElementById('contractPackageSelect');
          const opt = pkgSel && pkgSel.options[pkgSel.selectedIndex];
          const mainName = opt ? opt.getAttribute('data-name') : 'Gói chính';
          const mainPaid = Number(document.getElementById('contractPaid')?.value || 0);
          const chks = Array.from(document.querySelectorAll('.modular-addon-chk:checked'));
          let addonSum = 0;
          const addonLines = chks.map((c) => {
            const p = Number(c.getAttribute('data-price') || 0);
            addonSum += p;
            return '<div style="display: flex; justify-content: space-between; margin-top: 3px; color: #334155;"><span>+ Dịch vụ kèm: ' + esc(c.getAttribute('data-name')) + '</span><span style="font-variant-numeric: tabular-nums; font-weight: 600;">' + esc(fmtVnd(p)) + '</span></div>';
          }).join('');
          const grandPayNow = mainPaid + addonSum;
          sumEl.innerHTML = '' +
            '<div style="display: flex; justify-content: space-between; color: #334155;"><span>Thu gói chính (' + esc(mainName) + '):</span><span style="font-variant-numeric: tabular-nums; font-weight: 600;">' + esc(fmtVnd(mainPaid)) + '</span></div>' +
            addonLines +
            '<div style="display: flex; justify-content: space-between; margin-top: 8px; padding-top: 8px; border-top: 1px solid #E2E8F0; font-size: 14.5px; font-weight: 800; color: #0088FF;">' +
              '<span>Tổng thực thu hôm nay (Đồng bộ Sổ quỹ):</span>' +
              '<span style="font-variant-numeric: tabular-nums;">' + esc(fmtVnd(grandPayNow)) + '</span>' +
            '</div>';
        }
        window.recalculateModularSummary = recalculateModularSummary;

        function onContractPackageChange() {
          const sel = document.getElementById('contractPackageSelect');
          const opt = sel && sel.options[sel.selectedIndex];
          if (!opt) return;
          const price = opt.getAttribute('data-price') || '0';
          const type = opt.getAttribute('data-type') || 'membership';
          const days = Number(opt.getAttribute('data-days')) || 30;
          document.getElementById('contractPrice').value = price;
          document.getElementById('contractPaid').value = price;
          document.getElementById('contractType').value = type;
          const startDate = document.getElementById('contractStartDate').value || getTodayDateStr();
          document.getElementById('contractEndDate').value = calculateEndDateStr(startDate, days);
          onContractFinanceChange();
          recalculateModularSummary();
        }
        window.onContractPackageChange = onContractPackageChange;

        function onContractStartDateChange() {
          const sel = document.getElementById('contractPackageSelect');
          const opt = sel && sel.options[sel.selectedIndex];
          const days = opt ? (Number(opt.getAttribute('data-days')) || 30) : 30;
          const startDate = document.getElementById('contractStartDate').value;
          if (startDate && startDate.split('/').length === 3) {
            document.getElementById('contractEndDate').value = calculateEndDateStr(startDate, days);
          }
          validateContractDates();
        }
        window.onContractStartDateChange = onContractStartDateChange;

        function onContractFinanceChange() {
          hideContractError();
          const price = Number(document.getElementById('contractPrice').value) || 0;
          const paid = Number(document.getElementById('contractPaid').value) || 0;
          const statusSel = document.getElementById('contractStatus');
          const debtHint = document.getElementById('contractDebtHint');
          const debtText = document.getElementById('contractDebtText');
          const debtDot = document.getElementById('contractDebtDot');

          if (paid > price) {
            showContractError('Số tiền đã thanh toán (' + fmtVnd(paid) + ') không được lớn hơn tổng giá trị gói chính (' + fmtVnd(price) + ')');
            if (debtHint) debtHint.style.display = 'none';
            recalculateModularSummary();
            return false;
          }
          if (paid < price) {
            const debt = price - paid;
            statusSel.value = 'PENDING_PAYMENT';
            if (debtHint && debtText && debtDot) {
              debtHint.style.display = 'flex';
              debtHint.style.background = '#FFFFFF';
              debtHint.style.border = '1px solid #FECACA';
              debtHint.style.color = '#DC2626';
              debtDot.style.background = '#DC2626';
              debtText.innerText = 'Số tiền còn nợ gói chính: ' + fmtVnd(debt);
            }
          } else {
            statusSel.value = 'ACTIVE';
            if (debtHint && debtText && debtDot) {
              debtHint.style.display = 'flex';
              debtHint.style.background = '#FFFFFF';
              debtHint.style.border = '1px solid #E2E8F0';
              debtHint.style.color = '#15803D';
              debtDot.style.background = '#16A34A';
              debtText.innerText = 'Đã thanh toán đủ gói chính (Không còn công nợ)';
            }
          }
          recalculateModularSummary();
          return true;
        }
        window.onContractFinanceChange = onContractFinanceChange;

        function onContractStatusChange() {
          const price = Number(document.getElementById('contractPrice').value) || 0;
          const paid = Number(document.getElementById('contractPaid').value) || 0;
          const statusSel = document.getElementById('contractStatus');
          if (statusSel.value === 'ACTIVE' && paid < price) {
            statusSel.value = 'PENDING_PAYMENT';
            showContractError('Hợp đồng còn công nợ (' + fmtVnd(price - paid) + '), không thể kích hoạt trạng thái Đang hiệu lực!');
          }
        }
        window.onContractStatusChange = onContractStatusChange;

        function validateContractDates() {
          const startDate = document.getElementById('contractStartDate').value.trim();
          const endDate = document.getElementById('contractEndDate').value.trim();
          if (startDate && endDate && startDate.split('/').length === 3 && endDate.split('/').length === 3) {
            if (parseDateStr(endDate) <= parseDateStr(startDate)) {
              showContractError('Ngày hết hạn hiệu lực phải sau ngày bắt đầu hiệu lực');
              return false;
            }
          }
          return true;
        }
        window.validateContractDates = validateContractDates;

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
          document.getElementById('contractModalTitle').innerText = 'Đăng ký Hợp đồng mới kiểu Mô-đun';
          document.getElementById('contractIdField').value = '';
          document.getElementById('contractCode').value = 'WTKM-' + String(Date.now()).slice(-8);
          document.getElementById('modularBundleSection').style.display = '';
          document.querySelectorAll('.modular-addon-chk').forEach((chk) => { chk.checked = false; });
          onContractMemberChange();
          document.getElementById('contractStartDate').value = getTodayDateStr();
          onContractPackageChange();
          applyRolePermissionsToContractForm();
          document.getElementById('contractSubmitBtn').innerText = 'Kích hoạt & Ghi nhận Sổ quỹ';
          openModal('contractModal');
        }
        window.openAddContractModal = openAddContractModal;

        function openEditContractById(id) {
          const c = CT_STATE.contracts.find((item) => item.id === id);
          if (!c) return;
          hideContractError();
          document.getElementById('contractModalTitle').innerText = 'Cập nhật / Gia hạn hợp đồng ' + c.code;
          document.getElementById('contractIdField').value = c.id;
          document.getElementById('contractCode').value = c.code;
          document.getElementById('contractMemberSelect').value = c.memberId;
          document.getElementById('contractMemberName').value = c.memberName;
          const pkgSel = document.getElementById('contractPackageSelect');
          if (pkgSel && c.packageId) {
            pkgSel.value = c.packageId;
          }
          document.getElementById('contractType').value = c.type;
          document.getElementById('contractPrice').value = c.price;
          document.getElementById('contractPaid').value = c.paidAmount;
          document.getElementById('contractStartDate').value = c.startDate;
          document.getElementById('contractEndDate').value = c.endDate;
          document.getElementById('contractStatus').value = String(c.status || 'ACTIVE').toUpperCase();
          document.getElementById('contractBranch').value = c.branch;
          document.getElementById('modularBundleSection').style.display = 'none';
          applyRolePermissionsToContractForm();
          onContractFinanceChange();
          document.getElementById('contractSubmitBtn').innerText = 'Lưu thay đổi';
          openModal('contractModal');
        }
        window.openEditContractById = openEditContractById;

        function closeContractModal() {
          closeModal('contractModal');
        }
        window.closeContractModal = closeContractModal;

        async function handleContractFormSubmit(e) {
          e.preventDefault();
          hideContractError();

          const id = document.getElementById('contractIdField').value;
          const code = document.getElementById('contractCode').value.trim();
          const memberId = document.getElementById('contractMemberSelect').value;
          const memberName = document.getElementById('contractMemberName').value;
          const pkgSel = document.getElementById('contractPackageSelect');
          const pkgOpt = pkgSel && pkgSel.options[pkgSel.selectedIndex];
          const packageId = pkgSel ? pkgSel.value : '';
          const packageName = (pkgOpt && pkgOpt.getAttribute('data-name')) || '';
          const type = document.getElementById('contractType').value;
          const price = document.getElementById('contractPrice').value;
          const paidAmount = document.getElementById('contractPaid').value;
          const startDate = document.getElementById('contractStartDate').value.trim();
          const endDate = document.getElementById('contractEndDate').value.trim();
          const status = document.getElementById('contractStatus').value;
          const branch = document.getElementById('contractBranch').value;
          const paymentMethod = document.getElementById('contractPaymentMethod').value;
          const addonPackageIds = id ? [] : Array.from(document.querySelectorAll('.modular-addon-chk:checked')).map((c) => c.value);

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
          if (status === 'ACTIVE' && numPaid < numPrice) {
            showContractError('Hợp đồng còn công nợ, không thể kích hoạt trạng thái Đang hiệu lực');
            return;
          }
          if (!validateContractDates()) return;

          const payload = {
            code,
            memberId,
            memberName,
            packageId,
            packageName,
            type,
            price: numPrice,
            paidAmount: numPaid,
            startDate,
            endDate,
            status,
            branch,
            paymentMethod,
            addonPackageIds,
            shift: getActiveHeaderShift()
          };

          const url = id ? '/api/contracts/' + encodeURIComponent(id) : '/api/contracts';
          const method = id ? 'PUT' : 'POST';

          try {
            const res = await fetch(url, {
              method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showContractError(result.message || 'Không thể lưu hợp đồng vào MySQL!');
              return;
            }
            showToast(result.message, 'success');
            closeContractModal();
            setTimeout(() => location.reload(), 550);
          } catch (err) {
            showContractError('Lỗi kết nối máy chủ: ' + err.message);
          }
        }
        window.handleContractFormSubmit = handleContractFormSubmit;

        function deleteContractById(id) {
          const c = CT_STATE.contracts.find((item) => item.id === id);
          if (!c) return;
          openConfirmModal(
            'Xác nhận xóa hợp đồng',
            'Bạn có chắc chắn muốn xóa hợp đồng ' + c.code + ' khỏi hệ thống? Thao tác này không thể hoàn tác.',
            async () => {
              try {
                const res = await fetch('/api/contracts/' + encodeURIComponent(id), { method: 'DELETE' });
                const result = await res.json();
                if (result.success) {
                  CT_STATE.contracts = CT_STATE.contracts.filter((x) => x.id !== id);
                  renderContractRows();
                  showToast(result.message, 'success');
                } else {
                  showToast(result.message, 'error');
                }
              } catch (err) {
                showToast('Lỗi khi xóa hợp đồng: ' + err.message, 'error');
              }
            }
          );
        }
        window.deleteContractById = deleteContractById;

        function showUpgradeError(msg) {
          const b = document.getElementById('upgradeErrorBanner');
          const t = document.getElementById('upgradeErrorText');
          if (t) t.innerText = msg;
          if (b) b.style.display = 'flex';
          showToast(msg, 'error');
        }

        function hideUpgradeError() {
          const b = document.getElementById('upgradeErrorBanner');
          if (b) b.style.display = 'none';
        }

        function switchUpgradeModalTab(tab) {
          currentUpgradeTab = tab === 'addon' ? 'addon' : 'upgrade';
          hideUpgradeError();
          const btnU = document.getElementById('tabBtnUpgrade');
          const btnA = document.getElementById('tabBtnAddon');
          const panelU = document.getElementById('tabPanelUpgrade');
          const panelA = document.getElementById('tabPanelAddon');
          const subU = document.getElementById('btnConfirmUpgradeSubmit');
          const subA = document.getElementById('btnConfirmAddonBuySubmit');

          if (currentUpgradeTab === 'upgrade') {
            if (btnU) { btnU.style.background = '#FFFFFF'; btnU.style.color = '#0088FF'; btnU.style.borderColor = '#E2E8F0'; }
            if (btnA) { btnA.style.background = 'transparent'; btnA.style.color = '#475569'; btnA.style.borderColor = 'transparent'; }
            if (panelU) panelU.style.display = '';
            if (panelA) panelA.style.display = 'none';
            if (subU) subU.style.display = '';
            if (subA) subA.style.display = 'none';
          } else {
            if (btnA) { btnA.style.background = '#FFFFFF'; btnA.style.color = '#0088FF'; btnA.style.borderColor = '#E2E8F0'; }
            if (btnU) { btnU.style.background = 'transparent'; btnU.style.color = '#475569'; btnU.style.borderColor = 'transparent'; }
            if (panelU) panelU.style.display = 'none';
            if (panelA) panelA.style.display = '';
            if (subU) subU.style.display = 'none';
            if (subA) subA.style.display = '';
          }
        }
        window.switchUpgradeModalTab = switchUpgradeModalTab;

        function renderUpgradeTabContent(c) {
          const container = document.getElementById('tabPanelUpgrade');
          if (!container) return;

          const curTier = Number(c.tierLevel || 1);
          const remainingDays = Number(c.remainingDays || 0);
          const totalDays = Number(c.totalDays || 30);
          const workedDays = Math.max(0, totalDays - remainingDays);
          const higherPkgs = (CT_STATE.packages || []).filter((p) => p.isActive && p.category === 'MEMBERSHIP' && Number(p.tierLevel || 0) > curTier);

          if (c.type === 'service') {
            container.innerHTML = '<div style="padding: 18px; border: 1px solid #E2E8F0; border-radius: 10px; color: #475569; font-size: 13.5px;">Hợp đồng PT hiện tại không thuộc nhóm Thẻ Hội Viên. Vui lòng chuyển sang <b>Tab 2</b> để gắn thêm dịch vụ Add-on.</div>';
            const btnU = document.getElementById('btnConfirmUpgradeSubmit');
            if (btnU) btnU.disabled = true;
            return;
          }

          if (higherPkgs.length === 0) {
            container.innerHTML = '<div style="padding: 18px; border: 1px solid #E2E8F0; border-radius: 10px; color: #0F172A; font-size: 13.5px;">Hội viên đang sở hữu hạng thẻ cao nhất hệ thống (<b>' + esc(c.packageName) + '</b>). Bạn có thể chuyển sang Tab 2 để gắn thêm dịch vụ Add-on.</div>';
            const btnU = document.getElementById('btnConfirmUpgradeSubmit');
            if (btnU) btnU.disabled = true;
            return;
          }

          const btnU = document.getElementById('btnConfirmUpgradeSubmit');
          if (btnU) btnU.disabled = false;

          const isMidTerm = remainingDays > 5;
          const modeLabel = isMidTerm
            ? 'Kịch bản A: Nâng hạng giữa kỳ (Còn trên 5 ngày - tự động khấu trừ tỷ lệ ngày còn lại)'
            : 'Kịch bản B: Gia hạn nâng hạng cuối kỳ (Còn từ 5 ngày trở xuống - không khấu trừ lẻ)';

          container.innerHTML = '' +
            '<div style="border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px 14px; background: #F8FAFC; margin-bottom: 14px;">' +
              '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; font-size: 12.5px;">' +
                '<div><div style="color:#64748B;">Hội viên</div><b style="color:#0F172A;">' + esc(c.memberName) + '</b></div>' +
                '<div><div style="color:#64748B;">Hạng thẻ hiện tại</div><b style="color:#0088FF;">' + esc(c.packageName) + ' (Cấp ' + curTier + ')</b></div>' +
                '<div><div style="color:#64748B;">Tiến độ đã dùng</div><b style="font-variant-numeric: tabular-nums;">' + workedDays + ' / ' + totalDays + ' ngày (Còn ' + remainingDays + ' ngày)</b></div>' +
                '<div><div style="color:#64748B;">Số tiền đã thanh toán</div><b style="font-variant-numeric: tabular-nums;">' + esc(fmtVnd(c.paidAmount || c.price)) + '</b></div>' +
              '</div>' +
              '<div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed #CBD5E1; font-size: 12px; font-weight: 700; color: #0088FF;">' + esc(modeLabel) + '</div>' +
            '</div>' +

            '<div class="form-grid-2">' +
              '<div class="form-group">' +
                '<label class="form-label">Chọn hạng thẻ đích muốn nâng cấp (Cấp cao hơn)<span class="req">*</span></label>' +
                '<select id="upgTargetPkgSelect" class="form-select" onchange="recalculateUpgradeBreakdown()">' +
                  higherPkgs.map((p) => '<option value="' + esc(p.id) + '" data-price="' + Number(p.price || 0) + '" data-days="' + Number(p.durationDays || 30) + '">' + esc(p.name) + ' (Cấp ' + p.tierLevel + ') - ' + esc(fmtVnd(p.price)) + '</option>').join('') +
                '</select>' +
              '</div>' +
              '<div class="form-group">' +
                '<label class="form-label">Phương thức thu phần chênh lệch</label>' +
                '<select id="upgPaymentMethod" class="form-select">' +
                  '<option value="Tiền mặt">Tiền mặt (Ghi nhận két tiền mặt)</option>' +
                  '<option value="Chuyển khoản">Chuyển khoản VietQR / Thẻ</option>' +
                '</select>' +
              '</div>' +
            '</div>' +

            (!isMidTerm ? (
              '<div class="form-group">' +
                '<label class="form-label">Thời điểm kích hoạt hiệu lực gói mới</label>' +
                '<select id="upgStartOption" class="form-select">' +
                  '<option value="TODAY">Bắt đầu ngay hôm nay (' + esc(getTodayDateStr()) + ')</option>' +
                  '<option value="AFTER_OLD_END">Nối tiếp sau ngày hết hạn gói cũ (' + esc(c.endDate) + ')</option>' +
                '</select>' +
              '</div>'
            ) : '<input type="hidden" id="upgStartOption" value="TODAY">') +

            '<div id="upgCalculationTableWrap" style="margin-top: 6px;"></div>';

          recalculateUpgradeBreakdown();
        }

        function recalculateUpgradeBreakdown() {
          const c = activeUpgradeContract;
          const wrap = document.getElementById('upgCalculationTableWrap');
          const sel = document.getElementById('upgTargetPkgSelect');
          if (!c || !wrap || !sel) return;

          const opt = sel.options[sel.selectedIndex];
          if (!opt) return;
          const newPrice = Number(opt.getAttribute('data-price') || 0);
          const oldPaid = Number(c.paidAmount || c.price || 0);
          const totalDays = Math.max(1, Number(c.totalDays || 30));
          const remainingDays = Math.max(0, Number(c.remainingDays || 0));
          const isMidTerm = remainingDays > 5;

          const creditAmt = isMidTerm ? Math.round((oldPaid * remainingDays) / totalDays) : 0;
          const netPayable = Math.max(0, newPrice - creditAmt);

          wrap.innerHTML = '' +
            '<div style="border: 1px solid #E2E8F0; border-radius: 10px; overflow: hidden; background: #FFFFFF;">' +
              '<div style="padding: 9px 14px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; font-size: 12.5px; font-weight: 700; color: #0F172A;">Bảng diễn giải đối soát tiền nâng hạng (4 bước minh bạch)</div>' +
              '<table style="width: 100%; border-collapse: collapse; font-size: 13px;">' +
                '<tbody>' +
                  '<tr>' +
                    '<td style="padding: 8px 14px; border-bottom: 1px solid #F1F5F9; color: #334155;">(1) Giá niêm yết hạng thẻ mới (' + esc(opt.text.split(' - ')[0]) + ')</td>' +
                    '<td style="padding: 8px 14px; border-bottom: 1px solid #F1F5F9; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums;">' + esc(fmtVnd(newPrice)) + '</td>' +
                  '</tr>' +
                  '<tr>' +
                    '<td style="padding: 8px 14px; border-bottom: 1px solid #F1F5F9; color: #334155;">' + (isMidTerm ? '(2) Giá trị quy đổi còn lại khấu trừ = Làm tròn (' + esc(fmtVnd(oldPaid)) + ' × ' + remainingDays + ' / ' + totalDays + ' ngày)' : '(2) Khấu trừ thẻ cũ (Chế độ Gia hạn nâng hạng cuối kỳ <= 5 ngày)') + '</td>' +
                    '<td style="padding: 8px 14px; border-bottom: 1px solid #F1F5F9; text-align: right; font-weight: 700; color: #15803D; font-variant-numeric: tabular-nums;">- ' + esc(fmtVnd(creditAmt)) + '</td>' +
                  '</tr>' +
                  '<tr style="background: #EBF5FF;">' +
                    '<td style="padding: 10px 14px; border-bottom: 1px solid #BAE6FD; font-weight: 700; color: #0F172A;">(3) Số tiền chênh lệch khách cần đóng bù (1 - 2)</td>' +
                    '<td style="padding: 10px 14px; border-bottom: 1px solid #BAE6FD; text-align: right; font-size: 16px; font-weight: 800; color: #0088FF; font-variant-numeric: tabular-nums;">' + esc(fmtVnd(netPayable)) + '</td>' +
                  '</tr>' +
                  '<tr>' +
                    '<td colspan="2" style="padding: 8px 14px; font-size: 12px; color: #475569;">(4) Sổ quỹ /project/handover chỉ ghi nhận thêm đúng <b>' + esc(fmtVnd(netPayable)) + '</b>; hợp đồng cũ <b>' + esc(c.code) + '</b> giữ nguyên lịch sử và chuyển sang trạng thái <b>Đã nâng hạng (UPGRADED)</b>.</td>' +
                  '</tr>' +
                '</tbody>' +
              '</table>' +
            '</div>';
        }
        window.recalculateUpgradeBreakdown = recalculateUpgradeBreakdown;

        function renderAddonTabContent(c) {
          const container = document.getElementById('tabPanelAddon');
          if (!container) return;

          const memberAddons = (CT_STATE.memberAddons || []).filter((a) => a.memberId === c.memberId);
          const addonPackages = (CT_STATE.packages || []).filter((p) => p.isActive && p.category === 'ADDON');

          const existingRowsHtml = memberAddons.length === 0
            ? '<div style="padding: 12px 14px; border: 1px dashed #CBD5E1; border-radius: 8px; color: #64748B; font-size: 12.5px;">Hội viên chưa đăng ký dịch vụ Add-on nào.</div>'
            : memberAddons.map((ad) => {
                const isCredits = ad.unitType === 'CREDITS';
                const rem = isCredits ? Math.max(0, Number(ad.totalCredits) - Number(ad.usedCredits)) : 0;
                const canUse = isCredits && ad.status === 'ACTIVE' && rem > 0;
                const statusTxt = ad.status === 'ACTIVE' ? (isCredits ? ('Còn ' + rem + '/' + ad.totalCredits + ' lượt') : ('Hết hạn ' + ad.endDate)) : (ad.status === 'USED_UP' ? 'Đã dùng hết' : 'Hết hạn');
                return '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: 1px solid #E2E8F0; border-radius: 8px; background: #FFFFFF; margin-bottom: 8px;">' +
                  '<div>' +
                    '<div style="font-weight: 700; color: #0F172A; font-size: 13px;">' + esc(ad.addonName) + '</div>' +
                    '<div style="font-size: 12px; color: #475569; margin-top: 2px; font-variant-numeric: tabular-nums;">' + esc(statusTxt) + ' &bull; HSD: ' + esc(ad.endDate) + '</div>' +
                  '</div>' +
                  (isCredits
                    ? '<button type="button" data-addon-id="' + ad.id + '" onclick="useOneCreditInModal(this.getAttribute(&quot;data-addon-id&quot;))" ' + (canUse ? '' : 'disabled') + ' style="padding: 6px 12px; border-radius: 7px; border: 1px solid ' + (canUse ? '#0088FF' : '#E2E8F0') + '; background: ' + (canUse ? '#0088FF' : '#F8FAFC') + '; color: ' + (canUse ? '#FFFFFF' : '#94A3B8') + '; font-size: 12px; font-weight: 700; cursor: ' + (canUse ? 'pointer' : 'not-allowed') + '; white-space: nowrap;">' + (canUse ? 'Dùng 1 lượt' : 'Đã hết lượt') + '</button>'
                    : '<span style="font-size: 12px; color: #15803D; font-weight: 600;">Theo ngày</span>') +
                '</div>';
              }).join('');

          container.innerHTML = '' +
            '<div style="margin-bottom: 16px;">' +
              '<div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">Dịch vụ Cộng thêm đang có của ' + esc(c.memberName) + '</div>' +
              '<div id="modalMemberAddonsList">' + existingRowsHtml + '</div>' +
            '</div>' +
            '<div style="border-top: 1px solid #E2E8F0; padding-top: 14px;">' +
              '<div style="font-size: 13px; font-weight: 700; color: #0088FF; margin-bottom: 8px;">Mua gắn thêm Dịch vụ Cộng thêm mới</div>' +
              '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px;">' +
                addonPackages.map((p) => '' +
                  '<label style="display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; cursor: pointer; font-size: 12.5px;">' +
                    '<input type="checkbox" class="tab-addon-chk" value="' + esc(p.id) + '" data-price="' + Number(p.price || 0) + '" onchange="recalculateTabAddonSum()" style="margin-top: 2px; width: 15px; height: 15px; accent-color: #0088FF;">' +
                    '<span><b style="color:#0F172A; display:block;">' + esc(p.name) + '</b><span style="font-size:11.5px; color:#0088FF; font-weight:700; font-variant-numeric: tabular-nums;">' + esc(fmtVnd(p.price)) + '</span></span>' +
                  '</label>'
                ).join('') +
              '</div>' +
              '<div class="form-grid-2">' +
                '<div class="form-group" style="margin-bottom: 0;">' +
                  '<label class="form-label">Hình thức thanh toán</label>' +
                  '<select id="tabAddonPayMethod" class="form-select">' +
                    '<option value="Tiền mặt">Tiền mặt (Két tiền mặt)</option>' +
                    '<option value="Chuyển khoản">Chuyển khoản VietQR</option>' +
                  '</select>' +
                '</div>' +
                '<div class="form-group" style="margin-bottom: 0; display: flex; flex-direction: column; justify-content: flex-end;">' +
                  '<div id="tabAddonTotalBox" style="padding: 9px 12px; background: #EBF5FF; border: 1px solid #BAE6FD; border-radius: 8px; font-size: 13px; font-weight: 700; color: #0088FF; font-variant-numeric: tabular-nums;">Tổng thu thêm: 0 ₫</div>' +
                '</div>' +
              '</div>' +
            '</div>';
        }

        function recalculateTabAddonSum() {
          let sum = 0;
          document.querySelectorAll('.tab-addon-chk:checked').forEach((chk) => {
            sum += Number(chk.getAttribute('data-price') || 0);
          });
          const box = document.getElementById('tabAddonTotalBox');
          if (box) box.innerText = 'Tổng thu thêm: ' + fmtVnd(sum);
        }
        window.recalculateTabAddonSum = recalculateTabAddonSum;

        function openUpgradeModalById(contractId, defaultTab) {
          const c = CT_STATE.contracts.find((item) => item.id === contractId);
          if (!c) return;
          activeUpgradeContract = c;
          hideUpgradeError();
          document.getElementById('upgradeModalTitle').innerText = 'Nâng hạng & Dịch vụ - ' + c.memberName;
          document.getElementById('upgradeModalSubtitle').innerText = 'Hợp đồng: ' + c.code + ' • Chi nhánh: ' + (c.branch || 'CS01');
          renderUpgradeTabContent(c);
          renderAddonTabContent(c);
          switchUpgradeModalTab(defaultTab || 'upgrade');
          openModal('upgradeAddonModal');
        }
        window.openUpgradeModalById = openUpgradeModalById;

        function closeUpgradeAddonModal() {
          closeModal('upgradeAddonModal');
          activeUpgradeContract = null;
        }
        window.closeUpgradeAddonModal = closeUpgradeAddonModal;

        async function submitContractUpgrade() {
          if (!activeUpgradeContract) return;
          hideUpgradeError();
          const sel = document.getElementById('upgTargetPkgSelect');
          if (!sel || !sel.value) {
            showUpgradeError('Vui lòng chọn hạng thẻ muốn nâng cấp!');
            return;
          }
          const payload = {
            targetPackageId: sel.value,
            paymentMethod: document.getElementById('upgPaymentMethod')?.value || 'Chuyển khoản',
            startOption: document.getElementById('upgStartOption')?.value || 'TODAY',
            shift: getActiveHeaderShift()
          };
          try {
            const res = await fetch('/api/contracts/' + encodeURIComponent(activeUpgradeContract.id) + '/upgrade', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showUpgradeError(result.message || 'Không thể nâng hạng hợp đồng!');
              return;
            }
            showToast(result.message, 'success');
            closeUpgradeAddonModal();
            setTimeout(() => location.reload(), 600);
          } catch (err) {
            showUpgradeError('Lỗi kết nối máy chủ khi nâng hạng: ' + err.message);
          }
        }
        window.submitContractUpgrade = submitContractUpgrade;

        async function submitAdditionalAddons() {
          if (!activeUpgradeContract) return;
          hideUpgradeError();
          const ids = Array.from(document.querySelectorAll('.tab-addon-chk:checked')).map((el) => el.value);
          if (ids.length === 0) {
            showUpgradeError('Vui lòng tích chọn ít nhất 1 dịch vụ Add-on cần mua thêm!');
            return;
          }
          try {
            const res = await fetch('/api/member-addons', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                memberId: activeUpgradeContract.memberId,
                contractId: activeUpgradeContract.id,
                addonPackageIds: ids,
                branch: activeUpgradeContract.branch,
                paymentMethod: document.getElementById('tabAddonPayMethod')?.value || 'Tiền mặt',
                shift: getActiveHeaderShift()
              })
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showUpgradeError(result.message || 'Không thể gắn thêm dịch vụ Add-on!');
              return;
            }
            CT_STATE.memberAddons = [...(result.data.addons || []), ...(CT_STATE.memberAddons || [])];
            renderAddonTabContent(activeUpgradeContract);
            renderContractRows();
            showToast(result.message, 'success');
          } catch (err) {
            showUpgradeError('Lỗi kết nối máy chủ: ' + err.message);
          }
        }
        window.submitAdditionalAddons = submitAdditionalAddons;

        async function useOneCreditInModal(addonId) {
          if (!addonId) return;
          try {
            const res = await fetch('/api/member-addons/' + encodeURIComponent(addonId) + '/use', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ branchCode: activeUpgradeContract?.branchCode || 'CS01' })
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showUpgradeError(result.message || 'Không thể trừ lượt dịch vụ!');
              return;
            }
            CT_STATE.memberAddons = (CT_STATE.memberAddons || []).map((ad) => {
              if (String(ad.id) === String(addonId)) {
                return {
                  ...ad,
                  usedCredits: result.data.usedCredits,
                  remainingCredits: result.data.remainingCredits,
                  status: result.data.status
                };
              }
              return ad;
            });
            if (activeUpgradeContract) renderAddonTabContent(activeUpgradeContract);
            renderContractRows();
            showToast(result.message, 'success');
          } catch (err) {
            showUpgradeError('Lỗi kết nối máy chủ khi trừ lượt: ' + err.message);
          }
        }
        window.useOneCreditInModal = useOneCreditInModal;

        renderContractRows();
      })();
    </script>
  `;
}

// Đây là code để kết xuất giao diện Quản lý Hợp đồng & Công nợ (/project/contracts) vào Master Layout
// Cách code hoạt động: Hiển thị bảng hợp đồng Clean Light Mode không badge pastel, cung cấp nút Đăng ký mô-đun kèm Add-on và nút Nâng hạng / Thêm DV cho nhân sự tư vấn & quản lý
function renderContractPage(contracts = [], users = [], packages = [], branches = [], currentUser = null, memberAddons = []) {
  const userRole = (currentUser && currentUser.role) || 'SUPER_ADMIN';
  const isStaff = userRole.startsWith('STAFF_');
  const isManager = userRole === 'BRANCH_MANAGER';
  const isAdmin = userRole === 'SUPER_ADMIN';
  const canEditContract = isAdmin || isManager;

  const content = `
    <style>
      .admin-content-area, .admin-main { background-color: #F5F6F8 !important; }
    </style>

    <div class="data-panel" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px;">
      <div class="panel-header" style="flex-wrap: wrap; gap: 10px;">
        <div class="panel-title">
          Danh sách Hợp đồng Hội viên (${contracts.length})
        </div>

        <div class="panel-actions" style="flex-wrap: wrap;">
          <div class="search-box">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="contractSearchInput" placeholder="Tìm theo mã HĐ, tên hội viên..." oninput="filterContractTable()">
          </div>

          <select id="contractStatusFilter" class="filter-select" onchange="filterContractTable()">
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hiệu lực</option>
            <option value="UPGRADED">Đã nâng hạng</option>
            <option value="PENDING_PAYMENT">Còn công nợ</option>
            <option value="EXPIRED">Đã hết hạn</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>

          <button type="button" id="btnAddContract" class="btn-primary" onclick="openAddContractModal()">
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
              <th>Hội viên &amp; Mã HĐ</th>
              <th>Gói tập &amp; Chi nhánh</th>
              <th>Thời hạn hiệu lực</th>
              <th>Tổng tiền &amp; Công nợ</th>
              <th>Trạng thái</th>
              <th style="text-align: right; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody id="contractTbody"></tbody>
        </table>
      </div>

      <div id="contractCustomPagination" style="display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-top: 1px solid #E2E8F0; background: #FFFFFF;"></div>
    </div>
  `;

  return renderLayout({
    title: 'Quản lý Hợp đồng & Công nợ',
    activeNav: 'contracts',
    breadcrumb: 'Hợp đồng & Nâng hạng',
    subtitle: 'Đăng ký hợp đồng kèm dịch vụ Add-on, nâng cấp hạng thẻ minh bạch và đồng bộ sổ quỹ theo ca',
    content,
    modals: renderContractModals(users, packages, branches),
    scripts: buildContractClientScripts({ contracts, packages, memberAddons, isStaff, canEditContract, isAdmin }),
    currentUser
  });
}

module.exports = {
  renderContractPage
};
