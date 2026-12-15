// Đây là code để hiển thị / xử lý toàn bộ giao diện Quản lý Hợp đồng, Đăng ký gói kèm dịch vụ và Nâng hạng Thẻ (/project/contracts)
// Cách code hoạt động: Kết xuất bảng hợp đồng tinh gọn theo chuẩn Clean Light Mode, gộp cột khách hàng kèm SĐT, rút gọn thao tác còn 1 nút chính + 2 icon Sửa/Xóa, hiển thị 1 thanh phân trang duy nhất và Modal nâng hạng 3 dòng số liệu làm tròn nghìn đồng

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

// Đây là code để hiển thị các thẻ Modal của trang Hợp đồng theo phong cách tối giản (chỉ lọc nhóm Hạng thẻ hội viên vào Gói chính đăng ký và bỏ tiêu đề BƯỚC 1/2/3 màu xanh)
// Cách code hoạt động: Lọc mainPackages chỉ gồm category === 'MEMBERSHIP', phân khu bằng tiêu đề đơn sắc 01/02/03 kèm đường kẻ mảnh và định dạng số tiền dấu chấm ngăn nghìn
function renderContractModals(users = [], packages = [], branches = []) {
  const membershipOnly = packages.filter((p) => p.isActive && p.category === 'MEMBERSHIP');
  const mainPackages = membershipOnly.length > 0 ? membershipOnly : packages.filter((p) => p.isActive);
  const bundleOptionalPackages = packages.filter((p) => p.isActive && (p.category === 'ADDON' || p.category === 'PT'));

  return `
    <!-- Modal Đăng ký Mới / Chỉnh sửa Hợp đồng -->
    <div id="contractModal" class="modal-overlay" onclick="if(event.target === this) closeContractModal()">
      <div class="modal-card" style="max-width: 780px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px;">
        <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
          <h3 id="contractModalTitle" style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Tạo hợp đồng mới</h3>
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

            <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: #0F172A; padding-bottom: 6px; margin-bottom: 10px; border-bottom: 1px solid #E2E8F0;">
              <span style="color: #94A3B8; font-variant-numeric: tabular-nums;">01</span>
              <span>Hội viên &amp; Chi nhánh</span>
            </div>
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

            <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: #0F172A; padding-bottom: 6px; margin: 12px 0 10px; border-bottom: 1px solid #E2E8F0;">
              <span style="color: #94A3B8; font-variant-numeric: tabular-nums;">02</span>
              <span>Gói đăng ký &amp; Thanh toán</span>
            </div>
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Gói chính đăng ký<span class="req">*</span></label>
                <select id="contractPackageSelect" class="form-select" required onchange="onContractPackageChange()">
                  ${mainPackages.map((p) => {
                    const days = p.durationDays || (p.sessionCount ? 90 : 30);
                    return `<option value="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}" data-price="${Number(p.price || 0)}" data-type="${escapeHtml(p.type)}" data-category="${escapeHtml(p.category)}" data-tier="${Number(p.tierLevel || 0)}" data-days="${days}">${escapeHtml(p.name)} — ${formatCurrency(p.price)}</option>`;
                  }).join('')}
                </select>
                <div id="contractPkgFallbackNote" style="display: none; font-size: 11.5px; color: #64748B; margin-top: 4px; line-height: 1.35;"></div>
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
                <input type="text" inputmode="numeric" id="contractPrice" class="form-input" style="font-variant-numeric: tabular-nums;" required oninput="formatContractMoneyInput(this); onContractFinanceChange()">
              </div>
              <div class="form-group">
                <label class="form-label">Thanh toán gói chính (VNĐ)</label>
                <input type="text" inputmode="numeric" id="contractPaid" class="form-input" style="font-variant-numeric: tabular-nums;" value="0" oninput="formatContractMoneyInput(this); onContractFinanceChange()">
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

            <div id="contractDebtHint" style="display: none; margin: -4px 0 12px; padding: 7px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; align-items: center; gap: 6px;">
              <span id="contractDebtDot" style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;"></span>
              <span id="contractDebtText">Số tiền còn nợ: 0 đ</span>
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

            <div id="modularBundleSection" style="margin-top: 10px; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; background: #F8FAFC;">
              <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: #0F172A; padding-bottom: 6px; margin-bottom: 10px; border-bottom: 1px solid #E2E8F0;">
                <span style="color: #94A3B8; font-variant-numeric: tabular-nums;">03</span>
                <span>PT &amp; Dịch vụ đi kèm</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;" id="modularAddonChecklist">
                ${bundleOptionalPackages.map((p) => `
                  <label style="display: flex; align-items: flex-start; gap: 8px; padding: 7px 10px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; cursor: pointer; font-size: 12.5px;">
                    <input type="checkbox" class="modular-addon-chk" value="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}" data-price="${Number(p.price || 0)}" data-cat="${escapeHtml(p.category)}" onchange="recalculateModularSummary()" style="margin-top: 2px; width: 14px; height: 14px; accent-color: #0F172A; flex-shrink: 0;">
                    <span style="flex: 1; min-width: 0;">
                      <span style="display: block; font-weight: 600; color: #0F172A;">${escapeHtml(p.name)}</span>
                      <span style="display: block; font-size: 11.5px; color: #64748B;">${escapeHtml(p.categoryLabel)} &middot; <b style="color: #334155; font-weight: 600; font-variant-numeric: tabular-nums;">${formatCurrency(p.price)}</b></span>
                    </span>
                  </label>
                `).join('')}
              </div>

              <div id="modularPriceSummary" style="margin-top: 12px; padding-top: 10px; border-top: 1px solid #E2E8F0; font-size: 12.5px; color: #0F172A;"></div>
            </div>
          </form>
        </div>

        <div class="modal-footer" style="flex-shrink: 0; padding: 12px 22px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; justify-content: flex-end; gap: 8px;">
          <button type="button" class="btn-secondary" style="border-radius: 6px;" onclick="closeContractModal()">Đóng</button>
          <button type="submit" form="contractForm" class="btn-primary" id="contractSubmitBtn" style="border-radius: 6px; box-shadow: none;">Kích hoạt hợp đồng</button>
        </div>
      </div>
    </div>

    <!-- Modal Nâng hạng thẻ & Dịch vụ đi kèm -->
    <div id="upgradeAddonModal" class="modal-overlay" onclick="if(event.target === this) closeUpgradeAddonModal()">
      <div class="modal-card" style="max-width: 720px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;">
        <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
          <div>
            <h3 id="upgradeModalTitle" style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Nâng hạng &amp; Dịch vụ</h3>
            <div id="upgradeModalSubtitle" style="font-size: 12.5px; color: #64748B; margin-top: 2px;"></div>
          </div>
          <button type="button" class="modal-close-btn" onclick="closeUpgradeAddonModal()">&times;</button>
        </div>

        <!-- Thanh 2 Tab chuyển đổi Nâng hạng thẻ & Dịch vụ đi kèm -->
        <div style="flex-shrink: 0; display: flex; gap: 8px; padding: 10px 22px 0; border-bottom: 1px solid #E2E8F0; background: #F8FAFC;">
          <button type="button" id="tabBtnUpgrade" onclick="switchUpgradeModalTab('upgrade')" style="padding: 9px 16px; border: 1px solid #E2E8F0; border-bottom: none; border-radius: 8px 8px 0 0; font-size: 13px; font-weight: 700; cursor: pointer; background: #FFFFFF; color: #0088FF;">
            Nâng hạng thẻ
          </button>
          <button type="button" id="tabBtnAddon" onclick="switchUpgradeModalTab('addon')" style="padding: 9px 16px; border: 1px solid transparent; border-bottom: none; border-radius: 8px 8px 0 0; font-size: 13px; font-weight: 600; cursor: pointer; background: transparent; color: #475569;">
            Dịch vụ đi kèm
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

          <div id="tabPanelUpgrade"></div>
          <div id="tabPanelAddon" style="display: none;"></div>
        </div>

        <div class="modal-footer" id="upgradeModalFooter" style="flex-shrink: 0; padding: 12px 22px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn-secondary" onclick="closeUpgradeAddonModal()">Hủy</button>
          <button type="button" id="btnConfirmUpgradeSubmit" class="btn-primary" onclick="submitContractUpgrade()">Xác nhận thanh toán</button>
          <button type="button" id="btnConfirmAddonBuySubmit" class="btn-primary" style="display: none;" onclick="submitAdditionalAddons()">Xác nhận thanh toán</button>
        </div>
      </div>
    </div>
  `;
}

// Đây là code để sinh toàn bộ script tương tác phía trình duyệt cho trang Quản lý Hợp đồng (/project/contracts)
// Cách code hoạt động: Quản lý lọc và phân trang duy nhất trên bảng hợp đồng gọn nhẹ (gộp tên khách + SĐT, 1 nút Nâng hạng / DV + 2 icon Sửa/Xóa), làm tròn tiền khấu trừ về bội số 1.000 đ và trình bày 3 dòng cốt lõi trong modal Nâng hạng & Dịch vụ
function buildContractClientScripts({ contracts = [], packages = [], memberAddons = [], memberPhones = {}, isStaff = false, canEditContract = true, isAdmin = true }) {
  return `
    <script>
      (function() {
        const CT_STATE = {
          contracts: ${safeJsonEmbed(contracts)},
          packages: ${safeJsonEmbed(packages)},
          memberAddons: ${safeJsonEmbed(memberAddons)},
          memberPhones: ${safeJsonEmbed(memberPhones)},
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

        // Đây là code để lấy ca trực hiện hành an toàn từ cookie/localStorage sau khi gỡ cụm chọn ca khỏi Header chung
        // Cách code hoạt động: Đọc cookie gs_shift hoặc localStorage ACTIVE_SHIFT (mặc định morning), chuẩn hóa night -> evening mà không truy vấn DOM Header cũ
        function getActiveHeaderShift() {
          const m = document.cookie.match(/(?:^|;\\s*)gs_shift=([^;]+)/);
          if (m) return m[1] === 'night' ? 'evening' : m[1];
          try {
            const saved = localStorage.getItem('ACTIVE_SHIFT');
            if (saved) return saved === 'night' ? 'evening' : saved;
          } catch (_) {}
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
            const phone = (CT_STATE.memberPhones && CT_STATE.memberPhones[c.memberId]) || '';
            const hay = ((c.code || '') + ' ' + (c.memberName || '') + ' ' + phone + ' ' + (c.packageName || '') + ' ' + (c.memberId || '')).toLowerCase();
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
              const phone = (CT_STATE.memberPhones && CT_STATE.memberPhones[c.memberId]) || '';
              const customerMeta = (phone ? phone : c.memberId) + ' · ' + c.code;

              const branchShort = String(c.branch || 'Toàn hệ thống').replace(/^Gays Station\s+/i, '');
              const addonSummary = (memberAddons.length > 0 && c.type === 'membership' && isActive)
                ? ' · Kèm ' + memberAddons.length + ' dịch vụ'
                : '';

              let timeMeta = '';
              if (isUpgraded) {
                timeMeta = '<div style="font-size: 11.5px; color: #0088FF; margin-top: 2px;">Đã nâng hạng ngày ' + esc(c.upgradedEndDate || c.endDate) + '</div>';
              } else if (c.type === 'membership' && c.totalDays) {
                timeMeta = '<div style="font-size: 11.5px; color: #475569; margin-top: 2px; font-variant-numeric: tabular-nums;">Còn ' + (c.remainingDays ?? 0) + ' / ' + c.totalDays + ' ngày</div>';
              } else if (c.type === 'service' && c.totalSessions) {
                timeMeta = '<div style="font-size: 11.5px; color: #475569; margin-top: 2px; font-variant-numeric: tabular-nums;">Còn ' + (c.remainingSessions ?? 0) + ' / ' + c.totalSessions + ' buổi</div>';
              }

              const debtLine = Number(c.remainingDebt || 0) > 0
                ? '<div style="font-size: 11.5px; color: #DC2626; font-weight: 700; margin-top: 1px;">Còn nợ: ' + esc(fmtVnd(c.remainingDebt)) + '</div>'
                : '<div style="font-size: 11.5px; color: #475569; margin-top: 1px;">Đã thu: <b style="color: #15803D;">' + esc(fmtVnd(c.paidAmount)) + '</b></div>';

              // Đây là code để kết xuất 3 nút icon tối giản (Nâng hạng & Dịch vụ, Chỉnh sửa, Xóa) luôn thẳng hàng dọc ở mọi dòng bảng Hợp đồng
              // Cách code hoạt động: Giữ nguyên vị trí icon nâng hạng ở trạng thái disabled kèm tooltip tiếng Việt khi hợp đồng còn công nợ hoặc hết hiệu lực thay vì ẩn khỏi DOM
              const hasPendingDebt = String(c.status || '').toUpperCase() === 'PENDING_PAYMENT' || Number(c.remainingDebt || 0) > 0;
              const canUpgradeRow = isActive && !hasPendingDebt;
              const upgradeDisabledTitle = hasPendingDebt
                ? 'Vui lòng tất toán công nợ trước khi nâng hạng'
                : 'Hợp đồng đã nâng hạng hoặc không còn hiệu lực';
              const upgradeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>';
              const primaryBtn = canUpgradeRow
                ? '<button type="button" class="icon-btn icon-btn--primary" title="Nâng hạng thẻ &amp; Dịch vụ đi kèm" aria-label="Nâng hạng thẻ &amp; Dịch vụ đi kèm" data-cid="' + esc(c.id) + '" onclick="openUpgradeModalById(this.getAttribute(&quot;data-cid&quot;), &quot;' + (c.type === 'membership' ? 'upgrade' : 'addon') + '&quot;)">' + upgradeSvg + '</button>'
                : '<button type="button" class="icon-btn icon-btn--primary is-disabled" disabled aria-disabled="true" title="' + esc(upgradeDisabledTitle) + '" aria-label="' + esc(upgradeDisabledTitle) + '">' + upgradeSvg + '</button>';

              const editSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';
              const editBtn = CT_STATE.canEdit
                ? (!isUpgraded
                    ? '<button type="button" class="icon-btn" title="Chỉnh sửa hợp đồng" aria-label="Chỉnh sửa hợp đồng" data-cid="' + esc(c.id) + '" onclick="openEditContractById(this.getAttribute(&quot;data-cid&quot;))">' + editSvg + '</button>'
                    : '<button type="button" class="icon-btn is-disabled" disabled aria-disabled="true" title="Hợp đồng đã nâng hạng không thể chỉnh sửa" aria-label="Hợp đồng đã nâng hạng không thể chỉnh sửa">' + editSvg + '</button>')
                : '';

              const delBtn = CT_STATE.isAdmin
                ? '<button type="button" class="icon-btn icon-btn--danger" title="Xóa hợp đồng" aria-label="Xóa hợp đồng" data-cid="' + esc(c.id) + '" onclick="deleteContractById(this.getAttribute(&quot;data-cid&quot;))"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>'
                : '';

              return '<tr data-id="' + esc(c.id) + '">' +
                '<td class="col-ct-customer">' +
                  '<div class="ct-cell-ellipsis" style="font-weight: 700; color: #0F172A; font-size: 13px;" title="' + esc(c.memberName) + '">' + esc(c.memberName) + '</div>' +
                  '<div class="ct-cell-ellipsis" style="font-size: 11px; color: #64748B; font-variant-numeric: tabular-nums; margin-top: 2px;" title="' + esc(customerMeta) + '">' + esc(customerMeta) + '</div>' +
                '</td>' +
                '<td class="col-ct-pkg">' +
                  '<div class="ct-cell-ellipsis" style="font-weight: 700; color: #0F172A; font-size: 12.5px;" title="' + esc(c.packageName + (c.tierLabel ? ' (' + c.tierLabel + ')' : '')) + '">' + esc(c.packageName) + (c.tierLabel ? ' <span style="color: #0088FF; font-weight: 600; font-size: 11px;">(' + esc(c.tierLabel) + ')</span>' : '') + '</div>' +
                  '<div class="ct-cell-ellipsis" style="font-size: 11px; color: #64748B; margin-top: 2px;" title="' + esc(branchShort + addonSummary) + '">' + esc(branchShort + addonSummary) + '</div>' +
                '</td>' +
                '<td class="col-ct-time" style="font-size: 12px; color: #334155; font-variant-numeric: tabular-nums; white-space: nowrap;">' +
                  '<div>' + esc(c.startDate) + ' - ' + esc(c.endDate) + '</div>' +
                  timeMeta +
                '</td>' +
                '<td class="col-ct-money" style="font-variant-numeric: tabular-nums;">' +
                  '<div style="font-weight: 700; color: #0F172A; font-size: 12.5px;">' + esc(fmtVnd(c.price)) + '</div>' +
                  debtLine +
                '</td>' +
                '<td class="col-ct-status">' +
                  '<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: ' + stInfo.color + '; white-space: nowrap;">' +
                    '<span style="width: 6px; height: 6px; border-radius: 50%; background: ' + stInfo.dot + '; display: inline-block;"></span>' +
                    esc(stInfo.label) +
                  '</span>' +
                '</td>' +
                '<td class="col-ct-actions" style="text-align: right; white-space: nowrap;">' +
                  '<div class="action-bar">' +
                    primaryBtn + editBtn + delBtn +
                  '</div>' +
                '</td>' +
              '</tr>';
            }).join('');
          }

          const pgEl = document.getElementById('contractCustomPagination');
          if (pgEl && typeof window.renderStandardPaginationBar === 'function') {
            window.renderStandardPaginationBar(pgEl, {
              totalItems: matched.length,
              currentPage: currentPage,
              perPage: perPage,
              itemLabel: 'hợp đồng',
              onPageFnName: 'goContractPage'
            });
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

        // Đây là code để định dạng số tiền có dấu chấm ngăn nghìn (12.800.000) trong ô nhập form Hợp đồng và phân giải lại thành số nguyên khi gửi MySQL
        // Cách code hoạt động: parseMoneyField lọc bỏ ký tự không phải số, formatContractMoneyInput tự động chèn dấu chấm nghìn bằng Intl.NumberFormat vi-VN khi người dùng gõ
        function parseMoneyField(val) {
          const digits = String(val == null ? '' : val).replace(/[^\d]/g, '');
          return digits === '' ? 0 : Number(digits);
        }

        function formatMoneyInputVal(num) {
          const n = Math.max(0, Math.round(Number(num) || 0));
          return new Intl.NumberFormat('vi-VN').format(n);
        }

        function formatContractMoneyInput(el) {
          if (!el) return;
          const rawDigits = String(el.value || '').replace(/[^\d]/g, '');
          el.value = rawDigits === '' ? '' : formatMoneyInputVal(Number(rawDigits));
        }
        window.formatContractMoneyInput = formatContractMoneyInput;

        function recalculateModularSummary() {
          const sumEl = document.getElementById('modularPriceSummary');
          if (!sumEl) return;
          const pkgSel = document.getElementById('contractPackageSelect');
          const opt = pkgSel && pkgSel.options[pkgSel.selectedIndex];
          const mainName = opt ? opt.getAttribute('data-name') : 'Gói chính';
          const mainPaid = parseMoneyField(document.getElementById('contractPaid')?.value);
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
            '<div style="display: flex; justify-content: space-between; margin-top: 8px; padding-top: 8px; border-top: 1px solid #E2E8F0; font-size: 13.5px; font-weight: 700; color: #0F172A;">' +
              '<span>Tổng thực thu hôm nay (Đồng bộ Sổ quỹ):</span>' +
              '<span style="font-variant-numeric: tabular-nums;">' + esc(fmtVnd(grandPayNow)) + '</span>' +
            '</div>';
        }
        window.recalculateModularSummary = recalculateModularSummary;

        function onContractPackageChange() {
          const sel = document.getElementById('contractPackageSelect');
          const opt = sel && sel.options[sel.selectedIndex];
          if (!opt) return;
          const price = Number(opt.getAttribute('data-price') || 0);
          const type = opt.getAttribute('data-type') || 'membership';
          const days = Number(opt.getAttribute('data-days')) || 30;
          document.getElementById('contractPrice').value = formatMoneyInputVal(price);
          document.getElementById('contractPaid').value = formatMoneyInputVal(price);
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
          const price = parseMoneyField(document.getElementById('contractPrice').value);
          const paid = parseMoneyField(document.getElementById('contractPaid').value);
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
          const price = parseMoneyField(document.getElementById('contractPrice').value);
          const paid = parseMoneyField(document.getElementById('contractPaid').value);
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
          const noteEl = document.getElementById('contractPkgFallbackNote');
          if (noteEl) { noteEl.style.display = 'none'; noteEl.innerText = ''; }
          document.getElementById('contractModalTitle').innerText = 'Tạo hợp đồng mới';
          document.getElementById('contractIdField').value = '';
          document.getElementById('contractCode').value = 'WTKM-' + String(Date.now()).slice(-8);
          document.getElementById('modularBundleSection').style.display = '';
          document.querySelectorAll('.modular-addon-chk').forEach((chk) => { chk.checked = false; });
          onContractMemberChange();
          document.getElementById('contractStartDate').value = getTodayDateStr();
          onContractPackageChange();
          applyRolePermissionsToContractForm();
          document.getElementById('contractSubmitBtn').innerText = 'Kích hoạt hợp đồng';
          openModal('contractModal');
        }
        window.openAddContractModal = openAddContractModal;

        function openEditContractById(id) {
          const c = CT_STATE.contracts.find((item) => item.id === id);
          if (!c) return;
          hideContractError();
          const noteEl = document.getElementById('contractPkgFallbackNote');
          if (noteEl) { noteEl.style.display = 'none'; noteEl.innerText = ''; }
          document.getElementById('contractModalTitle').innerText = 'Cập nhật / Gia hạn hợp đồng ' + c.code;
          document.getElementById('contractIdField').value = c.id;
          document.getElementById('contractCode').value = c.code;
          document.getElementById('contractMemberSelect').value = c.memberId;
          document.getElementById('contractMemberName').value = c.memberName;
          const pkgSel = document.getElementById('contractPackageSelect');
          if (pkgSel && c.packageId) {
            if (!Array.from(pkgSel.options).some((o) => o.value === c.packageId)) {
              const legacyOpt = document.createElement('option');
              legacyOpt.value = c.packageId;
              legacyOpt.text = (c.packageName || 'Gói cũ') + ' — ' + fmtVnd(c.price);
              legacyOpt.setAttribute('data-name', c.packageName || 'Gói cũ');
              legacyOpt.setAttribute('data-price', String(Number(c.price || 0)));
              legacyOpt.setAttribute('data-type', c.type || 'membership');
              legacyOpt.setAttribute('data-days', String(Number(c.totalDays || 30)));
              pkgSel.appendChild(legacyOpt);
            }
            pkgSel.value = c.packageId;
          }
          document.getElementById('contractType').value = c.type;
          document.getElementById('contractPrice').value = formatMoneyInputVal(c.price);
          document.getElementById('contractPaid').value = formatMoneyInputVal(c.paidAmount);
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
          const rawPriceStr = document.getElementById('contractPrice').value.trim();
          const numPrice = parseMoneyField(rawPriceStr);
          const numPaid = parseMoneyField(document.getElementById('contractPaid').value);
          const startDate = document.getElementById('contractStartDate').value.trim();
          const endDate = document.getElementById('contractEndDate').value.trim();
          const status = document.getElementById('contractStatus').value;
          const branch = document.getElementById('contractBranch').value;
          const paymentMethod = document.getElementById('contractPaymentMethod').value;
          const addonPackageIds = id ? [] : Array.from(document.querySelectorAll('.modular-addon-chk:checked')).map((c) => c.value);

          if (!code || !memberId || !packageName || rawPriceStr === '') {
            showContractError('Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
            return;
          }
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
            container.innerHTML = '<div style="padding: 18px; border: 1px solid #E2E8F0; border-radius: 10px; color: #475569; font-size: 13.5px;">Hợp đồng hiện tại là gói Huấn luyện cá nhân. Vui lòng chuyển sang mục <b>Dịch vụ đi kèm</b> để gắn hoặc trừ lượt dịch vụ.</div>';
            const btnU = document.getElementById('btnConfirmUpgradeSubmit');
            if (btnU) btnU.disabled = true;
            return;
          }

          if (higherPkgs.length === 0) {
            container.innerHTML = '<div style="padding: 18px; border: 1px solid #E2E8F0; border-radius: 10px; color: #0F172A; font-size: 13.5px;">Hội viên đang sở hữu hạng thẻ cao nhất hệ thống (<b>' + esc(c.packageName) + '</b>). Bạn có thể chuyển sang mục <b>Dịch vụ đi kèm</b>.</div>';
            const btnU = document.getElementById('btnConfirmUpgradeSubmit');
            if (btnU) btnU.disabled = true;
            return;
          }

          const btnU = document.getElementById('btnConfirmUpgradeSubmit');
          if (btnU) btnU.disabled = false;

          const isMidTerm = remainingDays > 5;
          const modeLabel = isMidTerm
            ? 'Nâng hạng giữa kỳ · Tự động khấu trừ tiền ngày còn lại (làm tròn nghìn đồng)'
            : 'Gia hạn nâng hạng · Gói hiện tại còn từ 5 ngày trở xuống';

          container.innerHTML = '' +
            '<div style="border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px 14px; background: #F8FAFC; margin-bottom: 14px;">' +
              '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; font-size: 12.5px;">' +
                '<div><div style="color:#64748B;">Hạng thẻ hiện tại</div><b style="color:#0088FF;">' + esc(c.packageName) + '</b></div>' +
                '<div><div style="color:#64748B;">Thời gian còn lại</div><b style="font-variant-numeric: tabular-nums; color:#0F172A;">' + remainingDays + ' / ' + totalDays + ' ngày</b></div>' +
                '<div><div style="color:#64748B;">Đã thanh toán</div><b style="font-variant-numeric: tabular-nums; color:#0F172A;">' + esc(fmtVnd(c.paidAmount || c.price)) + '</b></div>' +
              '</div>' +
              '<div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed #CBD5E1; font-size: 12px; font-weight: 700; color: #0088FF;">' + esc(modeLabel) + '</div>' +
            '</div>' +

            '<div class="form-grid-2">' +
              '<div class="form-group">' +
                '<label class="form-label">Chọn gói nâng hạng mới<span class="req">*</span></label>' +
                '<select id="upgTargetPkgSelect" class="form-select" onchange="recalculateUpgradeBreakdown()">' +
                  higherPkgs.map((p) => '<option value="' + esc(p.id) + '" data-price="' + Number(p.price || 0) + '" data-days="' + Number(p.durationDays || 30) + '">' + esc(p.name) + ' - ' + esc(fmtVnd(p.price)) + '</option>').join('') +
                '</select>' +
              '</div>' +
              '<div class="form-group">' +
                '<label class="form-label">Phương thức thanh toán</label>' +
                '<select id="upgPaymentMethod" class="form-select">' +
                  '<option value="Tiền mặt">Tiền mặt tại quầy</option>' +
                  '<option value="Chuyển khoản">Chuyển khoản VietQR / Thẻ</option>' +
                '</select>' +
              '</div>' +
            '</div>' +

            (!isMidTerm ? (
              '<div class="form-group">' +
                '<label class="form-label">Thời điểm kích hoạt gói mới</label>' +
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
          const rawNewPrice = Number(opt.getAttribute('data-price') || 0);
          const newPrice = Math.round(rawNewPrice / 1000) * 1000;
          const oldPaid = Number(c.paidAmount || c.price || 0);
          const totalDays = Math.max(1, Number(c.totalDays || 30));
          const remainingDays = Math.max(0, Number(c.remainingDays || 0));
          const isMidTerm = remainingDays > 5;

          const rawCredit = (oldPaid * remainingDays) / totalDays;
          const creditAmt = isMidTerm ? (Math.round(rawCredit / 1000) * 1000) : 0;
          const netPayable = Math.max(0, newPrice - creditAmt);

          const creditNote = isMidTerm
            ? 'còn ' + remainingDays + '/' + totalDays + ' ngày'
            : 'còn ' + remainingDays + ' ngày, không khấu trừ lẻ';

          wrap.innerHTML = '' +
            '<div style="border: 1px solid #E2E8F0; border-radius: 10px; overflow: hidden; background: #FFFFFF;">' +
              '<table style="width: 100%; border-collapse: collapse; font-size: 13.5px;">' +
                '<tbody>' +
                  '<tr>' +
                    '<td style="padding: 11px 16px; border-bottom: 1px solid #E2E8F0; color: #334155; font-weight: 500;">Giá gói mới</td>' +
                    '<td style="padding: 11px 16px; border-bottom: 1px solid #E2E8F0; text-align: right; font-weight: 700; color: #0F172A; font-variant-numeric: tabular-nums;">' + esc(fmtVnd(newPrice)) + '</td>' +
                  '</tr>' +
                  '<tr>' +
                    '<td style="padding: 11px 16px; border-bottom: 1px solid #E2E8F0; color: #334155; font-weight: 500;">Khấu trừ gói cũ <span style="font-size: 12px; color: #64748B;">(' + esc(creditNote) + ')</span></td>' +
                    '<td style="padding: 11px 16px; border-bottom: 1px solid #E2E8F0; text-align: right; font-weight: 700; color: #15803D; font-variant-numeric: tabular-nums;">- ' + esc(fmtVnd(creditAmt)) + '</td>' +
                  '</tr>' +
                  '<tr style="background: #EBF5FF;">' +
                    '<td style="padding: 13px 16px; font-weight: 800; color: #0F172A;">Khách cần đóng thêm</td>' +
                    '<td style="padding: 13px 16px; text-align: right; font-size: 17px; font-weight: 800; color: #0088FF; font-variant-numeric: tabular-nums;">' + esc(fmtVnd(netPayable)) + '</td>' +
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
            ? '<div style="padding: 12px 14px; border: 1px dashed #CBD5E1; border-radius: 8px; color: #64748B; font-size: 12.5px;">Hội viên chưa đăng ký dịch vụ đi kèm nào.</div>'
            : memberAddons.map((ad) => {
                const isCredits = ad.unitType === 'CREDITS';
                const rem = isCredits ? Math.max(0, Number(ad.totalCredits) - Number(ad.usedCredits)) : 0;
                const canUse = isCredits && ad.status === 'ACTIVE' && rem > 0;
                const statusTxt = ad.status === 'ACTIVE' ? (isCredits ? ('Còn ' + rem + '/' + ad.totalCredits + ' lượt') : ('Hết hạn ' + ad.endDate)) : (ad.status === 'USED_UP' ? 'Đã dùng hết' : 'Hết hạn');
                return '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: 1px solid #E2E8F0; border-radius: 8px; background: #FFFFFF; margin-bottom: 8px;">' +
                  '<div>' +
                    '<div style="font-weight: 700; color: #0F172A; font-size: 13px;">' + esc(ad.addonName) + '</div>' +
                    '<div style="font-size: 12px; color: #475569; margin-top: 2px; font-variant-numeric: tabular-nums;">' + esc(statusTxt) + ' · HSD: ' + esc(ad.endDate) + '</div>' +
                  '</div>' +
                  (isCredits
                    ? '<button type="button" data-addon-id="' + ad.id + '" onclick="useOneCreditInModal(this.getAttribute(&quot;data-addon-id&quot;))" ' + (canUse ? '' : 'disabled') + ' style="padding: 6px 12px; border-radius: 7px; border: 1px solid ' + (canUse ? '#0088FF' : '#E2E8F0') + '; background: ' + (canUse ? '#0088FF' : '#F8FAFC') + '; color: ' + (canUse ? '#FFFFFF' : '#94A3B8') + '; font-size: 12px; font-weight: 700; cursor: ' + (canUse ? 'pointer' : 'not-allowed') + '; white-space: nowrap;">' + (canUse ? 'Dùng 1 lượt' : 'Đã hết lượt') + '</button>'
                    : '<span style="font-size: 12px; color: #15803D; font-weight: 600;">Theo ngày</span>') +
                '</div>';
              }).join('');

          container.innerHTML = '' +
            '<div style="margin-bottom: 16px;">' +
              '<div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">Dịch vụ đi kèm đang sử dụng của ' + esc(c.memberName) + '</div>' +
              '<div id="modalMemberAddonsList">' + existingRowsHtml + '</div>' +
            '</div>' +
            '<div style="border-top: 1px solid #E2E8F0; padding-top: 14px;">' +
              '<div style="font-size: 13px; font-weight: 700; color: #0088FF; margin-bottom: 8px;">Đăng ký thêm dịch vụ đi kèm mới</div>' +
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
                    '<option value="Tiền mặt">Tiền mặt tại quầy</option>' +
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
            showUpgradeError('Vui lòng chọn ít nhất 1 dịch vụ đi kèm.');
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

        // Đây là code để nhận tham số từ modal Quyền lợi thẻ thành viên (/project/contracts?action=create&tier=...&months=...) và mở sẵn form tạo hợp đồng đúng gói
        // Cách code hoạt động: Đọc query action/tier/months, mở modal tạo hợp đồng, chọn gói MEMBERSHIP cùng hạng thẻ có kỳ hạn gần nhất và báo toast tiếng Việt nếu không có gói khớp đúng kỳ hạn, sau đó xóa query khỏi thanh địa chỉ
        try {
          const qs = new URLSearchParams(window.location.search);
          if (qs.get('action') === 'create') {
            const slugMap = { standard: 1, lady: 2, vip: 3, private: 4 };
            const wantTier = slugMap[qs.get('tier')] || 0;
            const wantMonths = Number(qs.get('months')) || 0;
            openAddContractModal();
            const selPkg = document.getElementById('contractPackageSelect');
            if (selPkg && wantTier) {
              const targetDays = wantMonths === 12 ? 365 : wantMonths * 30;
              const tierOpts = Array.from(selPkg.options).filter((o) => o.getAttribute('data-category') === 'MEMBERSHIP' && Number(o.getAttribute('data-tier')) === wantTier);
              if (tierOpts.length === 0) {
                showToast('Không tìm thấy gói thuộc hạng thẻ này trong hệ thống. Vui lòng chọn gói gần nhất.', 'error');
              } else {
                tierOpts.sort((x, y) => Math.abs(Number(x.getAttribute('data-days')) - targetDays) - Math.abs(Number(y.getAttribute('data-days')) - targetDays));
                const best = tierOpts[0];
                selPkg.value = best.value;
                onContractPackageChange();
                if (wantMonths && Math.abs(Number(best.getAttribute('data-days')) - targetDays) > 10) {
                  const noteEl = document.getElementById('contractPkgFallbackNote');
                  const fallbackMsg = 'Kỳ hạn ' + wantMonths + ' tháng chưa mở bán sẵn, đã chọn gói gần nhất cùng hạng thẻ: ' + best.getAttribute('data-name') + '.';
                  if (noteEl) {
                    noteEl.innerText = fallbackMsg;
                    noteEl.style.display = 'block';
                  }
                  showToast(fallbackMsg, 'error');
                }
              }
            }
            window.history.replaceState(null, '', '/project/contracts');
          }
        } catch (qsErr) {
          console.warn('Không thể áp dụng tham số tạo hợp đồng:', qsErr);
        }

        renderContractRows();
      })();
    </script>
  `;
}

// Đây là code để kết xuất giao diện Quản lý Hợp đồng & Công nợ (/project/contracts) vào Master Layout
// Cách code hoạt động: Truyền danh sách hợp đồng, số điện thoại hội viên và gói tập vào bảng tinh gọn có 1 thanh phân trang duy nhất, nút Nâng hạng / DV và Modal Nâng hạng 3 dòng làm tròn nghìn đồng
function renderContractPage(contracts = [], users = [], packages = [], branches = [], currentUser = null, memberAddons = []) {
  const userRole = (currentUser && currentUser.role) || 'SUPER_ADMIN';
  const isStaff = userRole.startsWith('STAFF_');
  const isManager = userRole === 'BRANCH_MANAGER';
  const isAdmin = userRole === 'SUPER_ADMIN';
  const canEditContract = isAdmin || isManager;
  const memberPhones = {};
  (users || []).forEach((u) => {
    if (u && u.id) memberPhones[u.id] = u.phoneNumber || '';
  });

  // Đây là code để cấu hình CSS chống tràn ngang bảng #contractTable khi mở rộng Sidebar (260px) và cắt chữ gọn bằng ellipsis
  // Cách code hoạt động: Dùng table-layout: fixed với 4 cột định sẵn độ rộng và 2 cột Khách hàng / Gói đăng ký co giãn theo calc()
  const content = `
    <style>
      .admin-content-area, .admin-main { background-color: #F5F6F8 !important; }
      .ct-table-container { width: 100%; overflow-x: auto; }
      #contractTable { width: 100%; table-layout: fixed; }
      #contractTable th,
      #contractTable td { padding: 11px 8px; vertical-align: middle; }
      #contractTable th:first-child,
      #contractTable td:first-child { padding-left: 16px; }
      #contractTable th:last-child,
      #contractTable td:last-child { padding-right: 16px; }
      #contractTable .col-ct-customer { width: calc((100% - 552px) * 0.48); }
      #contractTable .col-ct-pkg { width: calc((100% - 552px) * 0.52); }
      #contractTable .col-ct-time { width: 164px; }
      #contractTable .col-ct-money { width: 148px; }
      #contractTable .col-ct-status { width: 116px; }
      #contractTable .col-ct-actions { width: 124px; text-align: right; }
      .ct-cell-ellipsis {
        display: block;
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      @media (max-width: 1150px) {
        #contractTable { min-width: 920px; }
      }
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

      <div class="table-container ct-table-container">
        <table class="data-table" id="contractTable" data-custom-pagination="true">
          <thead>
            <tr>
              <th class="col-ct-customer">Khách hàng</th>
              <th class="col-ct-pkg">Gói đăng ký</th>
              <th class="col-ct-time">Thời hạn hiệu lực</th>
              <th class="col-ct-money">Tổng tiền &amp; Công nợ</th>
              <th class="col-ct-status">Trạng thái</th>
              <th class="col-ct-actions" style="text-align: right; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody id="contractTbody"></tbody>
        </table>
      </div>

      <div id="contractCustomPagination" class="pagination-bar"></div>
    </div>
  `;

  // Đây là code để kết xuất trang Hợp đồng & Công nợ (/project/contracts) với tiêu đề rút gọn
  // Cách code hoạt động: Truyền title 'Hợp đồng & Công nợ' vào renderLayout, lược bỏ subtitle
  return renderLayout({
    title: 'Hợp đồng & Công nợ',
    activeNav: 'contracts',
    content,
    modals: renderContractModals(users, packages, branches),
    scripts: buildContractClientScripts({ contracts, packages, memberAddons, memberPhones, isStaff, canEditContract, isAdmin }),
    currentUser
  });
}

module.exports = {
  renderContractPage
};
