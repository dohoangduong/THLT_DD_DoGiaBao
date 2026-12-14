// Đây là code để hiển thị / xử lý toàn bộ trang Quản lý Gói tập & Dịch vụ PT (/project/packages) theo chuẩn Clean Light Mode
// Cách code hoạt động: Đọc 4 nhóm gói tập cùng cấu trúc quyền lợi từ MySQL, tóm tắt quyền lợi gọn 1 dòng trên bảng, phân trang động duy nhất khớp tổng bản ghi và cung cấp modal thêm/sửa 2 cột cố định đầu/chân

const { renderLayout } = require('./layout');

// Đây là code để định dạng đơn vị tiền tệ VNĐ thẳng hàng tabular-nums
// Cách code hoạt động: Sử dụng Intl.NumberFormat vi-VN cho chuỗi tiền tệ hiển thị
function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
}

// Đây là code để mã hóa an toàn dữ liệu JSON khi nhúng vào thẻ script phía trình duyệt
// Cách code hoạt động: Thay thế ký tự < và phân tách dòng Unicode nhằm ngăn lỗi cú pháp script
function safeJsonEmbed(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// Đây là code để thoát ký tự HTML đặc biệt khi kết xuất dữ liệu văn bản từ MySQL
// Cách code hoạt động: Quy đổi &, <, >, ", ' sang thực thể HTML an toàn
function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Đây là code để hiển thị 4 thẻ KPI tổng quan danh mục gói tập & dịch vụ theo thiết kế Clean Light Mode
// Cách code hoạt động: Tính tổng số lượng theo 4 phân loại (MEMBERSHIP, PT, ADDON, COMBO) và số gói đang mở bán
function renderPackageKpiCards(packages = []) {
  const activeCount = packages.filter((p) => p.isActive).length;
  const memCount = packages.filter((p) => p.category === 'MEMBERSHIP').length;
  const ptCount = packages.filter((p) => p.category === 'PT').length;
  const addonComboCount = packages.filter((p) => p.category === 'ADDON' || p.category === 'COMBO').length;

  return `
    <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 18px;" class="pkg-kpi-grid">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 18px;">
        <div style="font-size: 12.5px; color: #64748B; font-weight: 600;">Tổng danh mục gói tập</div>
        <div id="kpiPkgTotal" style="font-size: 24px; font-weight: 800; color: #0F172A; margin-top: 6px; font-variant-numeric: tabular-nums;">${packages.length}</div>
        <div id="kpiPkgActiveSub" style="font-size: 12px; color: #15803D; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums;">${activeCount} gói đang mở bán</div>
      </div>
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 18px;">
        <div style="font-size: 12.5px; color: #64748B; font-weight: 600;">Hạng Thẻ Hội Viên</div>
        <div id="kpiPkgMembership" style="font-size: 24px; font-weight: 800; color: #0088FF; margin-top: 6px; font-variant-numeric: tabular-nums;">${memCount}</div>
        <div style="font-size: 12px; color: #475569; margin-top: 4px;">4 bậc: Standard đến Private</div>
      </div>
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 18px;">
        <div style="font-size: 12.5px; color: #64748B; font-weight: 600;">Huấn Luyện Cá Nhân (PT)</div>
        <div id="kpiPkgPt" style="font-size: 24px; font-weight: 800; color: #0F172A; margin-top: 6px; font-variant-numeric: tabular-nums;">${ptCount}</div>
        <div style="font-size: 12px; color: #475569; margin-top: 4px;">Đào tạo 1:1 &amp; Nhóm 2:1</div>
      </div>
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 18px;">
        <div style="font-size: 12.5px; color: #64748B; font-weight: 600;">Dịch vụ đi kèm &amp; Combo</div>
        <div id="kpiPkgAddonCombo" style="font-size: 24px; font-weight: 800; color: #0F172A; margin-top: 6px; font-variant-numeric: tabular-nums;">${addonComboCount}</div>
        <div style="font-size: 12px; color: #475569; margin-top: 4px;">Khăn, Tủ, Xông hơi, Whey &amp; Combo</div>
      </div>
    </div>
  `;
}

// Đây là code để kết xuất trang Modal So sánh 4 hạng thẻ (Standard, Lady Zone, VIP All-Access, Private Centuryon) và Modal Chi tiết / Thêm-Sửa gói
// Cách code hoạt động: Sử dụng Flexbox cột (max-height: 90vh) để thanh tiêu đề và nút Đóng/Lưu cố định, phần nội dung tự chuyển trường theo phân loại MEMBERSHIP / PT / ADDON / COMBO
function renderPackageModals(canManagePackages) {
  return `
    <!-- Modal So sánh 4 hạng thẻ -->
    <div id="pkgCompareModal" class="modal-overlay" onclick="if(event.target === this) closeCompareModal()">
      <div class="modal-card" style="max-width: 960px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;">
        <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
          <div>
            <h3 style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Bảng So Sánh Quyền Lợi 4 Hạng Thẻ Hội Viên</h3>
            <div style="font-size: 12.5px; color: #64748B; margin-top: 2px;">Đối chiếu quyền lợi tiêu chuẩn để tư vấn và nâng hạng thẻ cho khách hàng</div>
          </div>
          <button type="button" class="modal-close-btn" onclick="closeCompareModal()">&times;</button>
        </div>
        <div class="modal-body" id="pkgCompareBody" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 22px; background: #FFFFFF;"></div>
        <div class="modal-footer" style="flex-shrink: 0; padding: 12px 22px; border-top: 1px solid #E2E8F0; background: #FFFFFF; display: flex; justify-content: flex-end;">
          <button type="button" class="btn-secondary" onclick="closeCompareModal()">Đóng bảng so sánh</button>
        </div>
      </div>
    </div>

    <!-- Modal Xem chi tiết quyền lợi gói -->
    <div id="pkgDetailModal" class="modal-overlay" onclick="if(event.target === this) closePkgDetailModal()">
      <div class="modal-card" style="max-width: 640px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;">
        <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
          <h3 id="pkgDetailTitle" style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Chi tiết quyền lợi gói tập</h3>
          <button type="button" class="modal-close-btn" onclick="closePkgDetailModal()">&times;</button>
        </div>
        <div class="modal-body" id="pkgDetailBody" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 22px; background: #FFFFFF;"></div>
        <div class="modal-footer" style="flex-shrink: 0; padding: 12px 22px; border-top: 1px solid #E2E8F0; background: #FFFFFF; display: flex; justify-content: flex-end; gap: 8px;">
          <button type="button" class="btn-secondary" onclick="closePkgDetailModal()">Đóng</button>
        </div>
      </div>
    </div>

    ${canManagePackages ? `
      <!-- Modal Thêm / Chỉnh sửa gói tập thông minh theo phân loại -->
      <div id="pkgModal" class="modal-overlay" onclick="if(event.target === this) closePackageModal()">
        <div class="modal-card" style="max-width: 760px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;">
          <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
            <h3 id="pkgModalTitle" style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Thêm mới gói tập</h3>
            <button type="button" class="modal-close-btn" onclick="closePackageModal()">&times;</button>
          </div>
          <div class="modal-body" id="pkgFormModalBody" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 22px; background: #FFFFFF;">
            <div id="pkgFormErrorBanner" class="form-error-banner">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span id="pkgFormErrorText"></span>
            </div>

            <form id="pkgForm" onsubmit="handlePkgFormSubmit(event)" novalidate>
              <input type="hidden" id="pkgIdField" value="">

              <div class="form-grid-2">
                <div class="form-group">
                  <label class="form-label">Mã định danh gói<span class="req">*</span></label>
                  <input type="text" id="pkgCode" class="form-input" placeholder="Ví dụ: PKG-VIP-06M" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Phân loại dịch vụ<span class="req">*</span></label>
                  <select id="pkgCategory" class="form-select" onchange="togglePkgCategoryFields()">
                    <option value="MEMBERSHIP">Hạng thẻ hội viên</option>
                    <option value="PT">Huấn luyện cá nhân (PT)</option>
                    <option value="ADDON">Dịch vụ đi kèm</option>
                    <option value="COMBO">Gói trải nghiệm &amp; Combo</option>
                  </select>
                </div>
              </div>

              <div class="form-grid-2">
                <div class="form-group">
                  <label class="form-label">Tên gói hiển thị<span class="req">*</span></label>
                  <input type="text" id="pkgName" class="form-input" placeholder="Ví dụ: VIP All-Access 6 tháng" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Giá niêm yết (VNĐ)<span class="req">*</span></label>
                  <input type="number" id="pkgPrice" class="form-input" placeholder="Ví dụ: 3600000" min="0" required>
                </div>
              </div>

              <!-- Nhóm trường MEMBERSHIP -->
              <div id="pkgGroupMembership" class="form-grid-2" style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">Bậc hạng thẻ (Phân cấp nâng hạng)<span class="req">*</span></label>
                  <select id="pkgTierLevel" class="form-select">
                    <option value="1">Cấp 1 - Standard</option>
                    <option value="2">Cấp 2 - Lady Zone</option>
                    <option value="3">Cấp 3 - VIP All-Access</option>
                    <option value="4">Cấp 4 - Private Centuryon</option>
                  </select>
                </div>
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">Thời hạn thẻ (ngày)<span class="req">*</span></label>
                  <input type="number" id="pkgDurationDaysMember" class="form-input" value="180" min="1">
                </div>
              </div>

              <!-- Nhóm trường PT -->
              <div id="pkgGroupPt" style="display: none; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
                <div class="form-grid-2">
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Số buổi huấn luyện (PT)<span class="req">*</span></label>
                    <input type="number" id="pkgSessionCountPt" class="form-input" value="12" min="1">
                  </div>
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Hạn sử dụng tối đa (ngày)</label>
                    <input type="number" id="pkgDurationDaysPt" class="form-input" value="90" min="1">
                  </div>
                </div>
              </div>

              <!-- Nhóm trường ADDON -->
              <div id="pkgGroupAddon" style="display: none; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Hình thức tính</label>
                    <select id="pkgAddonUnitType" class="form-select" onchange="toggleAddonUnitInputs()">
                      <option value="CREDITS">Tính theo số lượt</option>
                      <option value="DAYS">Tính theo số ngày</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Thời hạn áp dụng (ngày)<span class="req">*</span></label>
                    <input type="number" id="pkgAddonDays" class="form-input" value="90" min="1">
                  </div>
                </div>
                <div class="form-grid-2" id="pkgAddonCreditsWrap">
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Số lượt sử dụng<span class="req">*</span></label>
                    <input type="number" id="pkgAddonCredits" class="form-input" value="15" min="1">
                  </div>
                  <div></div>
                </div>
              </div>

              <!-- Nhóm trường COMBO -->
              <div id="pkgGroupCombo" style="display: none; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Thời hạn thẻ (ngày)<span class="req">*</span></label>
                    <input type="number" id="pkgComboDays" class="form-input" value="14" min="1">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Số buổi PT kèm theo</label>
                    <input type="number" id="pkgComboSessions" class="form-input" value="2" min="0">
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Số lượt dịch vụ đi kèm</label>
                    <input type="number" id="pkgComboCredits" class="form-input" value="0" min="0">
                  </div>
                  <div></div>
                </div>
              </div>

              <!-- Nhóm trường Quyền lợi đi kèm -->
              <div style="border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; margin-bottom: 12px; background: #FFFFFF;">
                <div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 10px;">Quyền lợi đi kèm</div>
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Phạm vi chi nhánh</label>
                    <input type="text" id="perkBranchScope" class="form-input" value="1 chi nhánh đăng ký" placeholder="VD: Toàn hệ thống chi nhánh">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Khu vực truy cập</label>
                    <input type="text" id="perkAccessZones" class="form-input" value="Khu máy tiêu chuẩn" placeholder="VD: Toàn bộ khu tập &amp; Studio lớp nhóm">
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Quầy nước / Whey &amp; BCAA</label>
                    <input type="text" id="perkDrinkInfo" class="form-input" value="Nước lọc miễn phí tại quầy" placeholder="VD: Miễn phí 10 ly Whey/BCAA mỗi tháng">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Loại tủ đồ (Locker)</label>
                    <input type="text" id="perkLockerType" class="form-input" value="Tủ đồ dùng trong ngày" placeholder="VD: Tủ đồ VIP khu ưu tiên">
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Đo InBody / tháng</label>
                    <input type="number" id="perkInbodyQuota" class="form-input" value="0" min="0">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Khách mời / tháng</label>
                    <input type="number" id="perkGuestPass" class="form-input" value="0" min="0">
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label">Bảo lưu tối đa (ngày)</label>
                    <input type="number" id="perkFreezeDays" class="form-input" value="0" min="0">
                  </div>
                  <div style="display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; padding-bottom: 4px;">
                    <label style="display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: #0F172A; font-weight: 600; cursor: pointer;">
                      <input type="checkbox" id="perkTowelFree" style="width: 16px; height: 16px; accent-color: #0088FF;">
                      Miễn phí khăn tập hàng ngày
                    </label>
                    <label style="display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: #0F172A; font-weight: 600; cursor: pointer;">
                      <input type="checkbox" id="perkSaunaAccess" style="width: 16px; height: 16px; accent-color: #0088FF;">
                      Miễn phí xông hơi khô / ướt
                    </label>
                  </div>
                </div>
              </div>

              <div class="form-grid-2">
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">Nhãn thời hạn / định mức ngắn</label>
                  <input type="text" id="pkgDurationText" class="form-input" placeholder="Tự động tạo theo ngày/lượt nếu để trống">
                </div>
                <div class="form-group" style="margin-bottom: 0;">
                  <label class="form-label">Mô tả bổ sung / Giáo án</label>
                  <input type="text" id="pkgPerks" class="form-input" placeholder="Ví dụ: Tặng 1 buổi định hướng HLV 1:1...">
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer" style="flex-shrink: 0; padding: 12px 22px; border-top: 1px solid #E2E8F0; background: #FFFFFF; display: flex; justify-content: flex-end; gap: 10px;">
            <button type="button" class="btn-secondary" onclick="closePackageModal()">Hủy</button>
            <button type="submit" form="pkgForm" class="btn-primary" id="pkgSubmitBtn">Lưu gói tập</button>
          </div>
        </div>
      </div>
    ` : ''}
  `;
}

// Đây là code để sinh toàn bộ script tương tác phía trình duyệt cho trang Quản lý Gói tập (/project/packages)
// Cách code hoạt động: Kết xuất bảng từ dữ liệu PKG_STATE (không tải lại trang khi Thêm/Sửa/Đổi trạng thái/Xóa), lọc đồng thời theo từ khóa, 4 phân loại và 4 bậc hạng thẻ, đồng thời dựng Bảng so sánh 4 hạng thẻ trực tiếp từ cấu hình MySQL
function buildPackageClientScripts(packages = [], canManagePackages = false) {
  return `
    <script>
      (function() {
        let PKG_STATE = ${safeJsonEmbed(packages)};
        const CAN_MANAGE = ${canManagePackages ? 'true' : 'false'};
        let currentPage = 1;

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

        function updateKpiSummary() {
          const totalEl = document.getElementById('kpiPkgTotal');
          const activeEl = document.getElementById('kpiPkgActiveSub');
          const memEl = document.getElementById('kpiPkgMembership');
          const ptEl = document.getElementById('kpiPkgPt');
          const addonEl = document.getElementById('kpiPkgAddonCombo');
          const titleCountEl = document.getElementById('pkgCatalogCountTitle');

          const activeCnt = PKG_STATE.filter((p) => p.isActive).length;
          const memCnt = PKG_STATE.filter((p) => p.category === 'MEMBERSHIP').length;
          const ptCnt = PKG_STATE.filter((p) => p.category === 'PT').length;
          const acCnt = PKG_STATE.filter((p) => p.category === 'ADDON' || p.category === 'COMBO').length;

          if (totalEl) totalEl.innerText = String(PKG_STATE.length);
          if (activeEl) activeEl.innerText = activeCnt + ' gói đang mở bán';
          if (memEl) memEl.innerText = String(memCnt);
          if (ptEl) ptEl.innerText = String(ptCnt);
          if (addonEl) addonEl.innerText = String(acCnt);
          if (titleCountEl) titleCountEl.innerText = 'Danh mục Gói tập & Dịch vụ (' + PKG_STATE.length + ')';
        }

        function getCategoryText(cat) {
          if (cat === 'PT') return 'Huấn luyện cá nhân';
          if (cat === 'ADDON') return 'Dịch vụ đi kèm';
          if (cat === 'COMBO') return 'Trải nghiệm & Combo';
          return 'Hạng thẻ hội viên';
        }

        function summarizePkgPerksOneLine(p) {
          const pj = p.perksJson || {};
          const tags = [];
          if (p.category === 'MEMBERSHIP' || p.category === 'COMBO') {
            const scope = String(pj.branch_scope || '').trim();
            if (/toàn|tất cả|19|16/i.test(scope)) tags.push('Toàn hệ thống');
            else if (scope) tags.push('1 chi nhánh');
            if (/nữ|lady/i.test(String(pj.access_zones || ''))) tags.push('Khu riêng nữ');
            if (pj.sauna_access) tags.push('Xông hơi');
            if (pj.towel_free) tags.push('Khăn miễn phí');
            if (/vip|cố định/i.test(String(pj.locker_type || ''))) tags.push('Tủ đồ VIP');
            if (/whey|bcaa/i.test(String(pj.drink_whey_info || ''))) tags.push('Whey / BCAA');
            if (Number(pj.inbody_quota || 0) > 0) tags.push('InBody ' + pj.inbody_quota + ' lần/tháng');
          }
          if (tags.length === 0) {
            const fallbackList = Array.isArray(p.perksList) && p.perksList.length > 0
              ? p.perksList
              : String(p.perks || '').split(',').map((s) => s.trim()).filter(Boolean);
            fallbackList.slice(0, 3).forEach((item) => tags.push(item));
          }
          if (tags.length === 0) {
            return p.durationText || 'Quyền lợi tiêu chuẩn tại quầy';
          }
          return tags.slice(0, 3).join(' · ');
        }

        function renderPkgRowsAndPaginate() {
          const tbody = document.getElementById('pkgTableBody');
          const q = (document.getElementById('pkgSearchInput')?.value || '').trim().toLowerCase();
          const catFilter = document.getElementById('pkgCategoryFilter')?.value || 'all';
          const tierFilter = document.getElementById('pkgTierFilter')?.value || 'all';
          if (!tbody) return;

          const matched = PKG_STATE.filter((p) => {
            const hay = ((p.name || '') + ' ' + (p.code || '') + ' ' + (p.perks || '') + ' ' + (p.perksList || []).join(' ')).toLowerCase();
            const matchQ = !q || hay.includes(q);
            const matchCat = catFilter === 'all' || p.category === catFilter;
            const matchTier = tierFilter === 'all' || (p.category === 'MEMBERSHIP' && String(p.tierLevel) === String(tierFilter));
            return matchQ && matchCat && matchTier;
          });

          const perPage = 6;
          const totalPages = Math.max(1, Math.ceil(matched.length / perPage));
          if (currentPage > totalPages) currentPage = totalPages;
          const start = (currentPage - 1) * perPage;
          const slice = matched.slice(start, start + perPage);

          if (slice.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 34px 16px; color: #64748B; font-size: 13.5px;">Không tìm thấy gói tập hoặc dịch vụ nào phù hợp với bộ lọc.</td></tr>';
          } else {
            tbody.innerHTML = slice.map((p) => {
              const summaryText = summarizePkgPerksOneLine(p);
              const tierHtml = (p.category === 'MEMBERSHIP' && p.tierLabel)
                ? '<div style="font-size: 11.5px; font-weight: 600; color: #0088FF; margin-top: 2px;">' + esc(p.tierLabel) + '</div>'
                : '';

              const statusHtml = p.isActive
                ? '<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: #0F172A; white-space: nowrap;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #16A34A; display: inline-block;"></span>Đang mở bán</span>'
                : '<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: #64748B; white-space: nowrap;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #94A3B8; display: inline-block;"></span>Ngưng bán</span>';

              // Đây là code để kết xuất 4 nút icon tối giản (Xem chi tiết, Sửa, Tạm ngưng/Mở bán, Xóa) thẳng hàng trong cột Thao tác của bảng Gói tập
              // Cách code hoạt động: Dùng chung hệ thống .action-bar và .icon-btn (30x30px nền trong suốt) kèm tooltip tiếng Việt cho từng nút
              const toggleTitle = p.isActive ? 'Tạm ngưng bán' : 'Mở bán lại';
              const toggleSvg = p.isActive
                ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>'
                : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
              const eyeBtnHtml = '<button type="button" class="icon-btn icon-btn--primary" title="Xem chi tiết gói" aria-label="Xem chi tiết gói" data-pkg-id="' + esc(p.id) + '" onclick="openPkgDetailById(this.getAttribute(&quot;data-pkg-id&quot;))"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>';
              const actionHtml = CAN_MANAGE
                ? '<div class="action-bar">' +
                    eyeBtnHtml +
                    '<button type="button" class="icon-btn" title="Chỉnh sửa gói" aria-label="Chỉnh sửa gói" data-pkg-id="' + esc(p.id) + '" onclick="openEditPackageById(this.getAttribute(&quot;data-pkg-id&quot;))"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>' +
                    '<button type="button" class="icon-btn" title="' + toggleTitle + '" aria-label="' + toggleTitle + '" data-pkg-id="' + esc(p.id) + '" onclick="togglePackageStatusById(this.getAttribute(&quot;data-pkg-id&quot;))">' + toggleSvg + '</button>' +
                    '<button type="button" class="icon-btn icon-btn--danger" title="Xóa gói" aria-label="Xóa gói" data-pkg-id="' + esc(p.id) + '" onclick="deletePackageById(this.getAttribute(&quot;data-pkg-id&quot;))"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>' +
                  '</div>'
                : '<div class="action-bar">' + eyeBtnHtml + '</div>';

              return '<tr data-id="' + esc(p.id) + '">' +
                '<td class="col-pkg-name">' +
                  '<div class="pkg-cell-ellipsis" style="font-weight: 700; color: #0F172A; font-size: 13px;" title="' + esc(p.name) + '">' + esc(p.name) + '</div>' +
                  '<div class="pkg-cell-ellipsis" style="font-size: 11px; color: #64748B; font-variant-numeric: tabular-nums; margin-top: 1px;" title="' + esc(p.code) + '">' + esc(p.code) + '</div>' +
                  tierHtml +
                '</td>' +
                '<td class="col-pkg-cat"><span class="pkg-cell-ellipsis" style="color: #334155; font-weight: 600; font-size: 12px;" title="' + esc(getCategoryText(p.category)) + '">' + esc(getCategoryText(p.category)) + '</span></td>' +
                '<td class="col-pkg-dur" style="font-size: 12px; color: #0F172A; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap;">' + esc(p.durationText) + '</td>' +
                '<td class="col-pkg-price" style="text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; color: #0088FF; font-size: 13px; white-space: nowrap;">' + esc(fmtVnd(p.price)) + '</td>' +
                '<td class="col-pkg-perks">' +
                  '<div class="pkg-cell-ellipsis" title="' + esc(summaryText) + '" style="font-size: 12px; color: #475569;">' + esc(summaryText) + '</div>' +
                '</td>' +
                '<td class="col-pkg-status">' + statusHtml + '</td>' +
                '<td class="col-pkg-actions" style="text-align: right; white-space: nowrap;">' + actionHtml + '</td>' +
              '</tr>';
            }).join('');
          }

          const pgBar = document.getElementById('pkgCustomPagination');
          if (pgBar && typeof window.renderStandardPaginationBar === 'function') {
            window.renderStandardPaginationBar(pgBar, {
              totalItems: matched.length,
              currentPage: currentPage,
              perPage: perPage,
              itemLabel: 'gói tập',
              onPageFnName: 'goPkgPage'
            });
          }
        }

        function onPkgFilterChange() {
          const catFilter = document.getElementById('pkgCategoryFilter')?.value || 'all';
          const tierEl = document.getElementById('pkgTierFilter');
          if (tierEl) {
            if (catFilter !== 'all' && catFilter !== 'MEMBERSHIP') {
              tierEl.value = 'all';
              tierEl.style.display = 'none';
            } else {
              tierEl.style.display = '';
            }
          }
          currentPage = 1;
          renderPkgRowsAndPaginate();
        }
        window.onPkgFilterChange = onPkgFilterChange;

        function goPkgPage(p) {
          currentPage = p || 1;
          renderPkgRowsAndPaginate();
        }
        window.goPkgPage = goPkgPage;

        function openCompareModal() {
          const body = document.getElementById('pkgCompareBody');
          if (!body) return;
          const getRepTierPkg = (lvl) => {
            const list = PKG_STATE.filter((p) => p.category === 'MEMBERSHIP' && Number(p.tierLevel) === lvl);
            if (list.length === 0) return null;
            return list.find((p) => Number(p.durationDays) === 180) || list[list.length - 1];
          };
          const t1 = getRepTierPkg(1);
          const t2 = getRepTierPkg(2);
          const t3 = getRepTierPkg(3);
          const t4 = getRepTierPkg(4);
          const tiers = [
            { title: 'Standard', sub: 'Cấp 1 - Tiêu chuẩn', pkg: t1 },
            { title: 'Lady Zone', sub: 'Cấp 2 - Riêng tư cho nữ', pkg: t2 },
            { title: 'VIP All-Access', sub: 'Cấp 3 - Toàn hệ thống', pkg: t3 },
            { title: 'Private Centuryon', sub: 'Cấp 4 - Độc bản cao cấp', pkg: t4 }
          ];

          const yesNo = (flag) => flag
            ? '<span style="color: #15803D; font-weight: 700;">Miễn phí</span>'
            : '<span style="color: #64748B;">Không bao gồm</span>';

          const rowsSpec = [
            { label: 'Mức giá tham khảo', render: (t) => t.pkg ? ('<b style="color:#0088FF; font-variant-numeric: tabular-nums;">' + fmtVnd(t.pkg.price) + '</b><div style="font-size:11px; color:#64748B;">' + esc(t.pkg.name) + '</div>') : '-' },
            { label: 'Phạm vi chi nhánh', render: (t) => esc(t.pkg?.perksJson?.branch_scope || '-') },
            { label: 'Khu vực tập luyện', render: (t) => esc(t.pkg?.perksJson?.access_zones || '-') },
            { label: 'Khăn tập hàng ngày', render: (t) => yesNo(Boolean(t.pkg?.perksJson?.towel_free)) },
            { label: 'Xông hơi khô / ướt', render: (t) => yesNo(Boolean(t.pkg?.perksJson?.sauna_access)) },
            { label: 'Quầy nước / Whey & BCAA', render: (t) => esc(t.pkg?.perksJson?.drink_whey_info || '-') },
            { label: 'Tủ đồ cá nhân (Locker)', render: (t) => esc(t.pkg?.perksJson?.locker_type || '-') },
            { label: 'Đo chỉ số InBody', render: (t) => { const q = Number(t.pkg?.perksJson?.inbody_quota || 0); return q > 0 ? ('<b>' + q + '</b> lần / tháng') : '<span style="color:#64748B;">Tính phí lẻ</span>'; } },
            { label: 'Lượt dẫn khách mời', render: (t) => { const g = Number(t.pkg?.perksJson?.guest_pass_quota || 0); return g > 0 ? ('<b>' + g + '</b> khách / tháng') : '<span style="color:#64748B;">Không có</span>'; } },
            { label: 'Bảo lưu tối đa', render: (t) => { const f = Number(t.pkg?.perksJson?.freeze_days_max || 0); return f > 0 ? ('<b>' + f + '</b> ngày') : '<span style="color:#64748B;">Không áp dụng</span>'; } }
          ];

          body.innerHTML = '' +
            '<table style="width: 100%; border-collapse: collapse; font-size: 13px; background: #FFFFFF;">' +
              '<thead>' +
                '<tr style="background: #F8FAFC;">' +
                  '<th style="border: 1px solid #E2E8F0; padding: 10px 12px; text-align: left; width: 190px; color: #0F172A;">Tiêu chí quyền lợi</th>' +
                  tiers.map((t, idx) => '<th style="border: 1px solid #E2E8F0; padding: 10px 12px; text-align: center; color: ' + (idx >= 2 ? '#0088FF' : '#0F172A') + '; background: ' + (idx === 2 ? '#EBF5FF' : '#F8FAFC') + ';">' +
                    '<div style="font-size: 14px; font-weight: 800;">' + esc(t.title) + '</div>' +
                    '<div style="font-size: 11px; font-weight: 600; color: #64748B; margin-top: 2px;">' + esc(t.sub) + '</div>' +
                  '</th>').join('') +
                '</tr>' +
              '</thead>' +
              '<tbody>' +
                rowsSpec.map((r) => '<tr>' +
                  '<td style="border: 1px solid #E2E8F0; padding: 9px 12px; font-weight: 600; color: #334155;">' + esc(r.label) + '</td>' +
                  tiers.map((t, idx) => '<td style="border: 1px solid #E2E8F0; padding: 9px 12px; text-align: center; color: #0F172A; background: ' + (idx === 2 ? '#FAFCFF' : '#FFFFFF') + ';">' + r.render(t) + '</td>').join('') +
                '</tr>').join('') +
              '</tbody>' +
            '</table>';

          openModal('pkgCompareModal');
        }
        window.openCompareModal = openCompareModal;

        function closeCompareModal() {
          closeModal('pkgCompareModal');
        }
        window.closeCompareModal = closeCompareModal;

        function openPkgDetailById(id) {
          const p = PKG_STATE.find((item) => item.id === id);
          if (!p) return;
          const titleEl = document.getElementById('pkgDetailTitle');
          const bodyEl = document.getElementById('pkgDetailBody');
          if (!bodyEl) return;
          if (titleEl) titleEl.innerText = p.name + ' (' + p.code + ')';

          const pj = p.perksJson || {};
          bodyEl.innerHTML = '' +
            '<div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border: 1px solid #E2E8F0; border-radius: 10px; background: #F8FAFC; margin-bottom: 14px;">' +
              '<div>' +
                '<div style="font-size: 12px; color: #64748B;">Phân loại &amp; Thời hạn</div>' +
                '<div style="font-size: 14px; font-weight: 700; color: #0F172A; margin-top: 2px;">' + esc(getCategoryText(p.category)) + (p.tierLabel ? ' &bull; ' + esc(p.tierLabel) : '') + '</div>' +
                '<div style="font-size: 12.5px; color: #334155; margin-top: 2px;">' + esc(p.durationText) + '</div>' +
              '</div>' +
              '<div style="text-align: right;">' +
                '<div style="font-size: 12px; color: #64748B;">Giá niêm yết</div>' +
                '<div style="font-size: 20px; font-weight: 800; color: #0088FF; font-variant-numeric: tabular-nums;">' + esc(fmtVnd(p.price)) + '</div>' +
              '</div>' +
            '</div>' +
            '<table style="width: 100%; border-collapse: collapse; font-size: 13px;">' +
              '<tbody>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569; width: 38%;">Phạm vi chi nhánh</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A;">' + esc(pj.branch_scope || p.trainingBranchDesc) + '</td></tr>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569;">Khu vực sử dụng</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A;">' + esc(pj.access_zones || '-') + '</td></tr>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569;">Khăn tập hàng ngày</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A;">' + (pj.towel_free ? 'Miễn phí' : 'Không bao gồm') + '</td></tr>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569;">Xông hơi khô / ướt</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A;">' + (pj.sauna_access ? 'Miễn phí' : 'Không bao gồm') + '</td></tr>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569;">Nước uống / Whey &amp; BCAA</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A;">' + esc(pj.drink_whey_info || '-') + '</td></tr>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569;">Tủ đồ cá nhân</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A;">' + esc(pj.locker_type || '-') + '</td></tr>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569;">Đo InBody / Khách mời / Bảo lưu</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A; font-variant-numeric: tabular-nums;">InBody: ' + (pj.inbody_quota || 0) + ' lần/tháng &bull; Khách mời: ' + (pj.guest_pass_quota || 0) + ' lượt/tháng &bull; Bảo lưu tối đa: ' + (pj.freeze_days_max || 0) + ' ngày</td></tr>' +
                '<tr><td style="border: 1px solid #E2E8F0; padding: 8px 10px; font-weight: 600; color: #475569;">Mô tả bổ sung</td><td style="border: 1px solid #E2E8F0; padding: 8px 10px; color: #0F172A;">' + esc(p.perks || '-') + '</td></tr>' +
              '</tbody>' +
            '</table>';
          openModal('pkgDetailModal');
        }
        window.openPkgDetailById = openPkgDetailById;

        function closePkgDetailModal() {
          closeModal('pkgDetailModal');
        }
        window.closePkgDetailModal = closePkgDetailModal;

        function togglePkgCategoryFields() {
          const cat = document.getElementById('pkgCategory')?.value || 'MEMBERSHIP';
          const grpMem = document.getElementById('pkgGroupMembership');
          const grpPt = document.getElementById('pkgGroupPt');
          const grpAd = document.getElementById('pkgGroupAddon');
          const grpCb = document.getElementById('pkgGroupCombo');
          if (grpMem) grpMem.style.display = cat === 'MEMBERSHIP' ? '' : 'none';
          if (grpPt) grpPt.style.display = cat === 'PT' ? '' : 'none';
          if (grpAd) grpAd.style.display = cat === 'ADDON' ? '' : 'none';
          if (grpCb) grpCb.style.display = cat === 'COMBO' ? '' : 'none';
        }
        window.togglePkgCategoryFields = togglePkgCategoryFields;

        function toggleAddonUnitInputs() {
          const u = document.getElementById('pkgAddonUnitType')?.value || 'CREDITS';
          const wrap = document.getElementById('pkgAddonCreditsWrap');
          if (wrap) wrap.style.display = u === 'CREDITS' ? '' : 'none';
        }
        window.toggleAddonUnitInputs = toggleAddonUnitInputs;

        function showPkgError(msg) {
          const errText = document.getElementById('pkgFormErrorText');
          const errBanner = document.getElementById('pkgFormErrorBanner');
          if (errText) errText.innerText = msg;
          if (errBanner) errBanner.style.display = 'flex';
          showToast(msg, 'error');
        }

        function hidePkgError() {
          const errBanner = document.getElementById('pkgFormErrorBanner');
          if (errBanner) errBanner.style.display = 'none';
        }

        function fillPerksInputs(pj) {
          const obj = pj || {};
          document.getElementById('perkBranchScope').value = obj.branch_scope || '1 chi nhánh đăng ký';
          document.getElementById('perkAccessZones').value = obj.access_zones || 'Khu máy tiêu chuẩn';
          document.getElementById('perkDrinkInfo').value = obj.drink_whey_info || 'Nước lọc miễn phí tại quầy';
          document.getElementById('perkLockerType').value = obj.locker_type || 'Tủ đồ dùng trong ngày';
          document.getElementById('perkInbodyQuota').value = obj.inbody_quota ?? 0;
          document.getElementById('perkGuestPass').value = obj.guest_pass_quota ?? 0;
          document.getElementById('perkFreezeDays').value = obj.freeze_days_max ?? 0;
          document.getElementById('perkTowelFree').checked = Boolean(obj.towel_free);
          document.getElementById('perkSaunaAccess').checked = Boolean(obj.sauna_access);
        }

        function openAddPackageModal() {
          if (!CAN_MANAGE) {
            showToast('Tài khoản nhân viên ca không có quyền thêm, sửa hoặc xóa cấu hình bảng giá gói tập gốc!', 'error');
            return;
          }
          hidePkgError();
          document.getElementById('pkgModalTitle').innerText = 'Thêm mới Gói tập & Dịch vụ';
          document.getElementById('pkgIdField').value = '';
          document.getElementById('pkgCode').value = '';
          document.getElementById('pkgCategory').value = 'MEMBERSHIP';
          document.getElementById('pkgName').value = '';
          document.getElementById('pkgPrice').value = '';
          document.getElementById('pkgTierLevel').value = '1';
          document.getElementById('pkgDurationDaysMember').value = '180';
          document.getElementById('pkgSessionCountPt').value = '12';
          document.getElementById('pkgDurationDaysPt').value = '90';
          document.getElementById('pkgAddonUnitType').value = 'CREDITS';
          document.getElementById('pkgAddonCredits').value = '15';
          document.getElementById('pkgAddonDays').value = '90';
          document.getElementById('pkgComboDays').value = '14';
          document.getElementById('pkgComboSessions').value = '2';
          document.getElementById('pkgComboCredits').value = '0';
          document.getElementById('pkgDurationText').value = '';
          document.getElementById('pkgPerks').value = '';
          fillPerksInputs({});
          togglePkgCategoryFields();
          toggleAddonUnitInputs();
          document.getElementById('pkgSubmitBtn').innerText = 'Lưu vào hệ thống';
          openModal('pkgModal');
        }
        window.openAddPackageModal = openAddPackageModal;

        function openEditPackageById(id) {
          if (!CAN_MANAGE) {
            showToast('Tài khoản nhân viên ca không có quyền thêm, sửa hoặc xóa cấu hình bảng giá gói tập gốc!', 'error');
            return;
          }
          const pkg = PKG_STATE.find((item) => item.id === id);
          if (!pkg) return;
          hidePkgError();
          document.getElementById('pkgModalTitle').innerText = 'Cập nhật: ' + pkg.name;
          document.getElementById('pkgIdField').value = pkg.id;
          document.getElementById('pkgCode').value = pkg.code;
          document.getElementById('pkgCategory').value = pkg.category || 'MEMBERSHIP';
          document.getElementById('pkgName').value = pkg.name;
          document.getElementById('pkgPrice').value = pkg.price;
          document.getElementById('pkgTierLevel').value = String(pkg.tierLevel || 1);
          document.getElementById('pkgDurationDaysMember').value = pkg.durationDays || 30;
          document.getElementById('pkgSessionCountPt').value = pkg.sessionCount || 12;
          document.getElementById('pkgDurationDaysPt').value = pkg.durationDays || 90;
          document.getElementById('pkgAddonUnitType').value = pkg.unitType === 'DAYS' ? 'DAYS' : 'CREDITS';
          document.getElementById('pkgAddonCredits').value = pkg.totalCredits || 15;
          document.getElementById('pkgAddonDays').value = pkg.durationDays || 30;
          document.getElementById('pkgComboDays').value = pkg.durationDays || 14;
          document.getElementById('pkgComboSessions').value = pkg.sessionCount || 0;
          document.getElementById('pkgComboCredits').value = pkg.totalCredits || 0;
          document.getElementById('pkgDurationText').value = pkg.durationText || '';
          document.getElementById('pkgPerks').value = pkg.perks || '';
          fillPerksInputs(pkg.perksJson || {});
          togglePkgCategoryFields();
          toggleAddonUnitInputs();
          document.getElementById('pkgSubmitBtn').innerText = 'Lưu thay đổi';
          openModal('pkgModal');
        }
        window.openEditPackageById = openEditPackageById;

        function closePackageModal() {
          closeModal('pkgModal');
        }
        window.closePackageModal = closePackageModal;

        async function handlePkgFormSubmit(e) {
          e.preventDefault();
          hidePkgError();

          const id = document.getElementById('pkgIdField').value.trim();
          const code = document.getElementById('pkgCode').value.trim();
          const name = document.getElementById('pkgName').value.trim();
          const category = document.getElementById('pkgCategory').value;
          const priceRaw = document.getElementById('pkgPrice').value;
          const numPrice = Number(priceRaw);

          if (!name) {
            showPkgError('Vui lòng nhập tên gói tập.');
            return;
          }
          if (!code) {
            showPkgError('Vui lòng nhập mã gói tập.');
            return;
          }
          if (priceRaw === '' || isNaN(numPrice) || numPrice <= 0) {
            showPkgError('Giá gói tập phải lớn hơn 0 đ.');
            return;
          }

          let tierLevel = 0;
          let unitType = 'DAYS';
          let durationDays = 30;
          let sessionCount = null;
          let totalCredits = 0;

          if (category === 'MEMBERSHIP') {
            tierLevel = Number(document.getElementById('pkgTierLevel').value) || 1;
            unitType = 'DAYS';
            durationDays = Number(document.getElementById('pkgDurationDaysMember').value);
            if (!durationDays || durationDays <= 0) {
              showPkgError('Thời hạn sử dụng của gói phải lớn hơn 0 ngày.');
              return;
            }
          } else if (category === 'PT') {
            unitType = 'SESSIONS';
            sessionCount = Number(document.getElementById('pkgSessionCountPt').value);
            durationDays = Number(document.getElementById('pkgDurationDaysPt').value) || 90;
            if (!sessionCount || sessionCount <= 0) {
              showPkgError('Gói huấn luyện cá nhân phải có số buổi tập lớn hơn 0.');
              return;
            }
          } else if (category === 'ADDON') {
            unitType = document.getElementById('pkgAddonUnitType').value;
            durationDays = Number(document.getElementById('pkgAddonDays').value);
            if (!durationDays || durationDays <= 0) {
              showPkgError('Thời hạn áp dụng dịch vụ đi kèm phải lớn hơn 0 ngày.');
              return;
            }
            if (unitType === 'CREDITS') {
              totalCredits = Number(document.getElementById('pkgAddonCredits').value);
              if (!totalCredits || totalCredits <= 0) {
                showPkgError('Gói dịch vụ theo lượt phải có số lượt sử dụng lớn hơn 0.');
                return;
              }
            }
          } else {
            unitType = 'MIXED';
            durationDays = Number(document.getElementById('pkgComboDays').value) || 14;
            sessionCount = Number(document.getElementById('pkgComboSessions').value) || 0;
            totalCredits = Number(document.getElementById('pkgComboCredits').value) || 0;
          }

          const extraHighlights = [];
          const customPerksText = document.getElementById('pkgPerks').value.trim();
          if (customPerksText) extraHighlights.push(customPerksText);

          const perksJson = {
            branch_scope: document.getElementById('perkBranchScope').value.trim() || '1 chi nhánh đăng ký',
            access_zones: document.getElementById('perkAccessZones').value.trim() || 'Khu máy tiêu chuẩn',
            drink_whey_info: document.getElementById('perkDrinkInfo').value.trim() || 'Nước lọc miễn phí tại quầy',
            locker_type: document.getElementById('perkLockerType').value.trim() || 'Tủ đồ dùng trong ngày',
            inbody_quota: Number(document.getElementById('perkInbodyQuota').value) || 0,
            guest_pass_quota: Number(document.getElementById('perkGuestPass').value) || 0,
            freeze_days_max: Number(document.getElementById('perkFreezeDays').value) || 0,
            towel_free: document.getElementById('perkTowelFree').checked,
            sauna_access: document.getElementById('perkSaunaAccess').checked,
            extra_highlights: extraHighlights
          };

          const payload = {
            code,
            name,
            category,
            tierLevel,
            unitType,
            totalCredits,
            price: numPrice,
            durationDays,
            sessionCount: sessionCount || null,
            durationText: document.getElementById('pkgDurationText').value.trim(),
            perks: customPerksText,
            perksJson
          };

          const url = id ? '/api/packages/' + encodeURIComponent(id) : '/api/packages';
          const method = id ? 'PUT' : 'POST';

          try {
            const res = await fetch(url, {
              method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showPkgError(result.message || 'Không thể lưu thông tin gói tập. Vui lòng kiểm tra lại.');
              return;
            }
            if (id) {
              PKG_STATE = PKG_STATE.map((item) => item.id === id ? result.data : item);
            } else {
              PKG_STATE = [result.data, ...PKG_STATE];
            }
            updateKpiSummary();
            renderPkgRowsAndPaginate();
            showToast(result.message, 'success');
            closePackageModal();
          } catch (err) {
            showPkgError('Lỗi kết nối máy chủ khi lưu gói tập: ' + err.message);
          }
        }
        window.handlePkgFormSubmit = handlePkgFormSubmit;

        async function togglePackageStatusById(id) {
          if (!CAN_MANAGE) {
            showToast('Tài khoản nhân viên ca không có quyền thay đổi trạng thái bảng giá!', 'error');
            return;
          }
          try {
            const res = await fetch('/api/packages/' + encodeURIComponent(id) + '/toggle-status', { method: 'POST' });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showToast(result.message || 'Không thể đổi trạng thái mở bán!', 'error');
              return;
            }
            PKG_STATE = PKG_STATE.map((item) => item.id === id ? result.data : item);
            updateKpiSummary();
            renderPkgRowsAndPaginate();
            showToast(result.message, 'success');
          } catch (err) {
            showToast('Lỗi kết nối máy chủ: ' + err.message, 'error');
          }
        }
        window.togglePackageStatusById = togglePackageStatusById;

        function deletePackageById(id) {
          if (!CAN_MANAGE) {
            showToast('Tài khoản nhân viên ca không có quyền xóa gói tập!', 'error');
            return;
          }
          const pkg = PKG_STATE.find((item) => item.id === id);
          if (!pkg) return;
          openConfirmModal(
            'Xác nhận xóa gói tập',
            'Bạn có chắc chắn muốn xóa gói "' + pkg.name + '" khỏi danh mục? Thao tác này không làm mất dữ liệu hợp đồng cũ đã ký.',
            async () => {
              try {
                const res = await fetch('/api/packages/' + encodeURIComponent(id), { method: 'DELETE' });
                const result = await res.json();
                if (!res.ok || !result.success) {
                  showToast(result.message || 'Không thể xóa gói tập!', 'error');
                  return;
                }
                PKG_STATE = PKG_STATE.filter((item) => item.id !== id);
                updateKpiSummary();
                renderPkgRowsAndPaginate();
                showToast(result.message, 'success');
              } catch (err) {
                showToast('Lỗi khi xóa gói tập: ' + err.message, 'error');
              }
            }
          );
        }
        window.deletePackageById = deletePackageById;

        updateKpiSummary();
        renderPkgRowsAndPaginate();
      })();
    </script>
  `;
}

// Đây là code để kết xuất giao diện trang Quản lý Gói tập & Dịch vụ PT (/project/packages) vào Master Layout
// Cách code hoạt động: Tiếp nhận danh sách packages và currentUser từ router, ghép thẻ KPI, bộ lọc 4 phân loại + 4 bậc thẻ, bảng quyền lợi cấu trúc không pastel và script tương tác cập nhật DOM tức thì
function renderPackagePage(packages = [], currentUser = null) {
  const userRole = (currentUser && currentUser.role) || 'SUPER_ADMIN';
  const canManagePackages = userRole === 'SUPER_ADMIN' || userRole === 'BRANCH_MANAGER';

  const headerActions = `
    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
      <button type="button" id="btnOpenCompareTiers" onclick="openCompareModal()" style="height: 38px; padding: 0 14px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; color: #0F172A; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"></rect>
          <line x1="9" y1="3" x2="9" y2="21"></line>
          <line x1="15" y1="3" x2="15" y2="21"></line>
          <line x1="3" y1="9" x2="21" y2="9"></line>
        </svg>
        Bảng so sánh hạng thẻ
      </button>
      ${canManagePackages ? `
        <button type="button" id="btnAddPackage" class="btn-primary" onclick="openAddPackageModal()">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Thêm gói tập mới
        </button>
      ` : `
        <span style="font-size: 12.5px; color: #64748B; font-weight: 500;">Chế độ tư vấn (Chỉ xem bảng giá gốc)</span>
      `}
    </div>
  `;

  // Đây là code để cấu hình CSS chống che breadcrumb và chống tràn ngang bảng #packageTable khi mở rộng Sidebar (260px)
  // Cách code hoạt động: Thêm khoảng đệm trên cho .admin-main/.breadcrumb-row, dùng table-layout: fixed với 5 cột ngắn cố định và 2 cột văn bản dài co giãn bằng calc() kèm ellipsis
  const content = `
    <style>
      .admin-content-area, .admin-main { background-color: #F5F6F8 !important; }
      .admin-main { padding-top: 28px !important; }
      .breadcrumb-row { margin-top: 4px; padding-top: 2px; }
      .pkg-table-container { width: 100%; overflow-x: auto; }
      #packageTable { width: 100%; table-layout: fixed; }
      #packageTable th,
      #packageTable td { padding: 11px 8px; vertical-align: middle; }
      #packageTable th:first-child,
      #packageTable td:first-child { padding-left: 16px; }
      #packageTable th:last-child,
      #packageTable td:last-child { padding-right: 16px; }
      #packageTable .col-pkg-name { width: calc((100% - 592px) * 0.46); }
      #packageTable .col-pkg-cat { width: 116px; }
      #packageTable .col-pkg-dur { width: 104px; }
      #packageTable .col-pkg-price { width: 110px; }
      #packageTable .col-pkg-perks { width: calc((100% - 592px) * 0.54); }
      #packageTable .col-pkg-status { width: 106px; }
      #packageTable .col-pkg-actions { width: 156px; text-align: right; }
      .pkg-cell-ellipsis {
        display: block;
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      @media (max-width: 1150px) {
        .pkg-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        #packageTable { min-width: 920px; }
      }
    </style>

    ${renderPackageKpiCards(packages)}

    <div class="data-panel" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px;">
      <div class="panel-header" style="flex-wrap: wrap; gap: 10px;">
        <div class="panel-title" id="pkgCatalogCountTitle">
          Danh mục Gói tập &amp; Dịch vụ (${packages.length})
        </div>

        <div class="panel-actions" style="flex-wrap: wrap;">
          <div class="search-box">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="pkgSearchInput" placeholder="Tìm tên gói, mã gói, quyền lợi..." oninput="onPkgFilterChange()">
          </div>

          <select id="pkgCategoryFilter" class="filter-select" onchange="onPkgFilterChange()">
            <option value="all">Tất cả phân loại</option>
            <option value="MEMBERSHIP">Hạng thẻ hội viên</option>
            <option value="PT">Huấn luyện cá nhân (PT)</option>
            <option value="ADDON">Dịch vụ đi kèm</option>
            <option value="COMBO">Gói trải nghiệm &amp; Combo</option>
          </select>

          <select id="pkgTierFilter" class="filter-select" onchange="onPkgFilterChange()">
            <option value="all">Tất cả hạng thẻ</option>
            <option value="1">Cấp 1 - Standard</option>
            <option value="2">Cấp 2 - Lady Zone</option>
            <option value="3">Cấp 3 - VIP All-Access</option>
            <option value="4">Cấp 4 - Private Centuryon</option>
          </select>
        </div>
      </div>

      <div class="table-container pkg-table-container">
        <table class="data-table" id="packageTable" data-custom-pagination="true">
          <thead>
            <tr>
              <th class="col-pkg-name">Tên gói &amp; Mã gói</th>
              <th class="col-pkg-cat">Phân loại</th>
              <th class="col-pkg-dur">Thời hạn / Lượt</th>
              <th class="col-pkg-price" style="text-align: right;">Giá niêm yết</th>
              <th class="col-pkg-perks">Tóm tắt quyền lợi</th>
              <th class="col-pkg-status">Trạng thái</th>
              <th class="col-pkg-actions" style="text-align: right; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody id="pkgTableBody"></tbody>
        </table>
      </div>

      <div id="pkgCustomPagination" class="pagination-bar"></div>
    </div>
  `;

  // Đây là code để kết xuất trang Gói tập & Dịch vụ (/project/packages) với tiêu đề rút gọn, giữ nguyên headerActions
  // Cách code hoạt động: Truyền title 'Gói tập & Dịch vụ' vào renderLayout, lược bỏ subtitle
  return renderLayout({
    title: 'Gói tập & Dịch vụ',
    activeNav: 'packages',
    headerActions,
    content,
    modals: renderPackageModals(canManagePackages),
    scripts: buildPackageClientScripts(packages, canManagePackages),
    currentUser
  });
}

module.exports = {
  renderPackagePage
};
