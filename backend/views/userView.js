// Đây là code để hiển thị / xử lý giao diện Quản lý Hội viên (/project/user và /project/members) kèm Hồ sơ Hạng thẻ, Nâng hạng & Trừ lượt Dịch vụ Add-on
// Cách code hoạt động: Hiển thị danh sách hội viên theo chuẩn Clean Light Mode (không dùng badge nền màu pastel), phân quyền Quản lý/Nhân viên ca theo RBAC, đồng thời mở Modal Dịch vụ & Nâng hạng cho phép tư vấn nâng cấp thẻ và bấm "Dùng 1 lượt" dịch vụ Add-on trừ lượt trực tiếp xuống MySQL

const { renderLayout } = require('./layout');

// Đây là code để mã hóa dữ liệu JSON an toàn khi nhúng vào script phía trình duyệt
// Cách code hoạt động: Thoát ký tự < và ký tự phân tách dòng Unicode tránh lỗi cú pháp JS
function safeJsonEmbed(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// Đây là code để định dạng đơn vị tiền tệ VNĐ phục vụ tính tiền nâng hạng và mua Add-on trong hồ sơ hội viên
// Cách code hoạt động: Dùng Intl.NumberFormat vi-VN với chữ số tabular-nums
function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
}

// Đây là code để thoát ký tự HTML đặc biệt khi kết xuất chuỗi từ MySQL
// Cách code hoạt động: Quy đổi &, <, >, ", ' sang thực thể HTML an toàn
function escapeAttr(val) {
  return String(val === undefined || val === null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Đây là code để hiển thị các khung Modal của trang Quản lý Hội viên (Form tiếp nhận/cập nhật hội viên & Modal Hồ sơ Thẻ, Nâng hạng, Trừ lượt Add-on)
// Cách code hoạt động: Dùng bố cục Flexbox cột max-height 90vh cố định header/footer để bảng dịch vụ và lịch sử quét lượt luôn cuộn mượt
function renderUserModals(branches = []) {
  return `
    <!-- Modal Thêm / Sửa Hồ sơ Hội viên -->
    <div id="userModal" class="modal-overlay" onclick="if(event.target === this) closeUserModal()">
      <div class="modal-card">
        <div class="modal-header">
          <h3 id="userModalTitle">Tiếp nhận hội viên mới</h3>
          <button type="button" class="modal-close-btn" onclick="closeUserModal()">&times;</button>
        </div>
        <div class="modal-body">
          <div id="userFormErrorBanner" class="form-error-banner">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="userFormErrorText"></span>
          </div>

          <form id="userForm" onsubmit="handleUserFormSubmit(event)">
            <input type="hidden" id="userIdField" value="">

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Họ và tên hội viên<span class="req">*</span></label>
                <input type="text" id="userFullName" class="form-input" placeholder="Ví dụ: Trần Văn Nam" required>
              </div>
              <div class="form-group">
                <label class="form-label">Số điện thoại liên lạc<span class="req">*</span></label>
                <input type="text" id="userPhone" class="form-input" placeholder="Ví dụ: 0901234567" required>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Hộp thư điện tử (Email)</label>
                <input type="email" id="userEmail" class="form-input" placeholder="name@domain.com (không bắt buộc)">
              </div>
              <div class="form-group">
                <label class="form-label">Giới tính</label>
                <select id="userGender" class="form-select">
                  <option value="female">Nữ</option>
                  <option value="male">Nam</option>
                  <option value="other">Khác</option>
                </select>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Cơ sở đăng ký<span class="req">*</span></label>
                <select id="userBranch" class="form-select" required>
                  ${branches.map((b) => `<option value="${escapeAttr(b.name)}">${escapeAttr(b.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Số CCCD / Định danh</label>
                <input type="text" id="userIdCard" class="form-input" placeholder="079...">
              </div>
            </div>

            <div class="form-grid-3">
              <div class="form-group">
                <label class="form-label">Ngày sinh</label>
                <input type="text" id="userBirthDate" class="form-input" placeholder="DD/MM/YYYY" value="15/08/2000">
              </div>
              <div class="form-group">
                <label class="form-label">Chiều cao (cm)</label>
                <input type="number" id="userHeight" class="form-input" value="165">
              </div>
              <div class="form-group">
                <label class="form-label">Cân nặng (kg)</label>
                <input type="number" id="userWeight" class="form-input" value="52">
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label">Địa chỉ liên hệ</label>
              <input type="text" id="userAddress" class="form-input" placeholder="Số nhà, tên đường, quận/huyện...">
            </div>

            <div class="modal-footer" style="padding: 12px 0 0; background: transparent; border-top: 1px solid var(--border-color); margin-top: 12px;">
              <button type="button" class="btn-secondary" onclick="closeUserModal()">Đóng cửa sổ</button>
              <button type="submit" class="btn-primary" id="userSubmitBtn">Lưu hồ sơ hội viên</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Hồ sơ Hạng thẻ, Nâng hạng & Check-in Dịch vụ Add-on -->
    <div id="memberServicesModal" class="modal-overlay" onclick="if(event.target === this) closeMemberServicesModal()">
      <div class="modal-card" style="max-width: 820px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;">
        <div class="modal-header" style="flex-shrink: 0; border-bottom: 1px solid #E2E8F0; background: #FFFFFF;">
          <div>
            <h3 id="memSvcModalTitle" style="margin: 0; font-size: 16px; font-weight: 700; color: #0F172A;">Hồ sơ Thẻ &amp; Dịch vụ Cộng thêm</h3>
            <div id="memSvcModalSub" style="font-size: 12.5px; color: #64748B; margin-top: 2px;"></div>
          </div>
          <button type="button" class="modal-close-btn" onclick="closeMemberServicesModal()">&times;</button>
        </div>
        <div class="modal-body" id="memSvcModalBody" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 22px; background: #FFFFFF;"></div>
        <div class="modal-footer" style="flex-shrink: 0; padding: 12px 22px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn-secondary" onclick="closeMemberServicesModal()">Đóng</button>
        </div>
      </div>
    </div>
  `;
}

// Đây là code để sinh script tương tác cho trang Quản lý Hội viên (/project/user & /project/members)
// Cách code hoạt động: Điều phối tìm kiếm/lọc/phân trang, CRUD hồ sơ theo RBAC và cung cấp luồng Nâng hạng thẻ + Gắn thêm Add-on + Bấm "Dùng 1 lượt" trừ credit tức thì vào MySQL
function buildUserClientScripts({ users = [], contracts = [], packages = [], memberAddons = [] }) {
  return `
    <script>
      (function() {
        const USER_VIEW_STATE = {
          users: ${safeJsonEmbed(users)},
          contracts: ${safeJsonEmbed(contracts)},
          packages: ${safeJsonEmbed(packages)},
          memberAddons: ${safeJsonEmbed(memberAddons)}
        };
        let activeMemberForSvc = null;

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

        function filterUserTable() {
          const query = document.getElementById('userSearchInput').value.toLowerCase().trim();
          const status = document.getElementById('userStatusFilter').value;
          const rows = document.querySelectorAll('#userTable tbody tr:not(.empty-spacer-row)');

          rows.forEach((row) => {
            const name = (row.getAttribute('data-name') || '').toLowerCase();
            const phone = (row.getAttribute('data-phone') || '').toLowerCase();
            const email = (row.getAttribute('data-email') || '').toLowerCase();
            const code = (row.getAttribute('data-code') || '').toLowerCase();
            const rowStatus = row.getAttribute('data-status');

            const matchText = !query || name.includes(query) || phone.includes(query) || email.includes(query) || code.includes(query);
            const matchStatus = status === 'all' || rowStatus === status;

            row.setAttribute('data-search-hidden', (matchText && matchStatus) ? 'false' : 'true');
          });

          if (typeof initTablePagination === 'function') {
            initTablePagination('#userTable', 5, 'hội viên');
          }
        }
        window.filterUserTable = filterUserTable;

        function showFormError(msg) {
          const banner = document.getElementById('userFormErrorBanner');
          const text = document.getElementById('userFormErrorText');
          if (text) text.innerText = msg;
          if (banner) banner.style.display = 'flex';
          showToast(msg, 'error');
        }

        function hideFormError() {
          const banner = document.getElementById('userFormErrorBanner');
          if (banner) banner.style.display = 'none';
        }

        function openAddUserModal() {
          hideFormError();
          document.getElementById('userModalTitle').innerText = 'Tiếp nhận hội viên mới';
          document.getElementById('userIdField').value = '';
          document.getElementById('userFullName').value = '';
          document.getElementById('userPhone').value = '';
          document.getElementById('userEmail').value = '';
          document.getElementById('userGender').value = 'female';
          document.getElementById('userBirthDate').value = '01/01/2000';
          document.getElementById('userIdCard').value = '';
          document.getElementById('userHeight').value = '165';
          document.getElementById('userWeight').value = '52';
          document.getElementById('userAddress').value = 'TP. Hồ Chí Minh';
          document.getElementById('userSubmitBtn').innerText = 'Lưu hồ sơ hội viên';
          openModal('userModal');
        }
        window.openAddUserModal = openAddUserModal;

        function openEditUserById(userId) {
          const user = USER_VIEW_STATE.users.find((u) => u.id === userId);
          if (!user) return;
          hideFormError();
          document.getElementById('userModalTitle').innerText = 'Cập nhật thông tin hội viên';
          document.getElementById('userIdField').value = user.id;
          document.getElementById('userFullName').value = user.fullName || '';
          document.getElementById('userPhone').value = user.phoneNumber || '';
          document.getElementById('userEmail').value = user.email || '';
          document.getElementById('userGender').value = user.gender || 'female';
          document.getElementById('userBranch').value = user.branch || '';
          document.getElementById('userBirthDate').value = user.birthDate || '';
          document.getElementById('userIdCard').value = user.idCard || '';
          document.getElementById('userHeight').value = user.height || 165;
          document.getElementById('userWeight').value = user.weight || 52;
          document.getElementById('userAddress').value = user.address || '';
          document.getElementById('userSubmitBtn').innerText = 'Lưu thay đổi';
          openModal('userModal');
        }
        window.openEditUserById = openEditUserById;

        function closeUserModal() {
          closeModal('userModal');
        }
        window.closeUserModal = closeUserModal;

        async function handleUserFormSubmit(e) {
          e.preventDefault();
          hideFormError();

          const id = document.getElementById('userIdField').value;
          const fullName = document.getElementById('userFullName').value.trim();
          const rawPhone = document.getElementById('userPhone').value.trim();
          const phoneNumber = rawPhone.replace(/[\\s.\\-()]/g, '').replace(/^\\+84/, '0');
          const email = document.getElementById('userEmail').value.trim();
          const branch = document.getElementById('userBranch').value;
          const gender = document.getElementById('userGender').value;
          const birthDate = document.getElementById('userBirthDate').value.trim();
          const idCard = document.getElementById('userIdCard').value.trim();
          const height = document.getElementById('userHeight').value;
          const weight = document.getElementById('userWeight').value;
          const address = document.getElementById('userAddress').value.trim();

          if (!fullName || !phoneNumber || !branch) {
            showFormError('Vui lòng nhập đầy đủ họ tên, số điện thoại và chi nhánh (*)');
            return;
          }
          if (phoneNumber.length < 10 || phoneNumber.length > 11 || !/^\\d+$/.test(phoneNumber)) {
            showFormError('Số điện thoại không đúng định dạng (cần 10 đến 11 chữ số)');
            return;
          }
          if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
            showFormError('Email không đúng định dạng (ví dụ: name@domain.com)');
            return;
          }

          const payload = { fullName, phoneNumber, email, branch, gender, birthDate, idCard, height, weight, address };
          const url = id ? '/api/users/' + encodeURIComponent(id) : '/api/users';
          const method = id ? 'PUT' : 'POST';

          try {
            const res = await fetch(url, {
              method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            const result = await res.json();
            if (!result.success) {
              showFormError(result.message);
              return;
            }
            showToast(result.message, 'success');
            closeUserModal();
            setTimeout(() => location.reload(), 600);
          } catch (err) {
            showFormError('Lỗi kết nối dịch vụ: ' + err.message);
          }
        }
        window.handleUserFormSubmit = handleUserFormSubmit;

        async function toggleLockUser(id) {
          try {
            const res = await fetch('/api/users/' + encodeURIComponent(id) + '/toggle-lock', { method: 'POST' });
            const result = await res.json();
            if (result.success) {
              showToast(result.message, 'success');
              setTimeout(() => location.reload(), 550);
            } else {
              showToast(result.message, 'error');
            }
          } catch (err) {
            showToast('Lỗi khi đổi trạng thái thẻ: ' + err.message, 'error');
          }
        }
        window.toggleLockUser = toggleLockUser;

        function deleteUserPrompt(id, name) {
          openConfirmModal(
            'Xác nhận xóa hồ sơ hội viên',
            'Bạn có chắc chắn muốn xóa hội viên ' + name + ' khỏi hệ thống? Thao tác này không thể hoàn tác.',
            async () => {
              try {
                const res = await fetch('/api/users/' + encodeURIComponent(id), { method: 'DELETE' });
                const result = await res.json();
                if (result.success) {
                  showToast(result.message, 'success');
                  setTimeout(() => location.reload(), 550);
                } else {
                  showToast(result.message, 'error');
                }
              } catch (err) {
                showToast('Lỗi khi xóa hồ sơ hội viên: ' + err.message, 'error');
              }
            }
          );
        }
        window.deleteUserPrompt = deleteUserPrompt;

        function renderMemberServicesModalBody(member) {
          const body = document.getElementById('memSvcModalBody');
          if (!body || !member) return;

          const activeMemContracts = (USER_VIEW_STATE.contracts || []).filter(
            (c) => c.memberId === member.id && c.status === 'ACTIVE' && c.type !== 'service'
          ).sort((a, b) => (Number(b.tierLevel || 0) - Number(a.tierLevel || 0)) || (Number(b.remainingDays || 0) - Number(a.remainingDays || 0)));

          const activeCard = activeMemContracts[0] || null;
          const memberAddons = (USER_VIEW_STATE.memberAddons || []).filter((a) => a.memberId === member.id);
          const addonPackages = (USER_VIEW_STATE.packages || []).filter((p) => p.isActive && p.category === 'ADDON');

          let membershipBlock = '';
          if (!activeCard) {
            membershipBlock = '<div style="padding: 12px 14px; border: 1px dashed #CBD5E1; border-radius: 10px; color: #64748B; font-size: 13px; margin-bottom: 16px;">Hội viên hiện chưa có hợp đồng Thẻ Hội Viên đang hiệu lực. Bạn có thể tạo hợp đồng mới tại trang <a href="/project/contracts" style="color: #0088FF; font-weight: 600;">Hợp đồng &amp; Công nợ</a>.</div>';
          } else {
            const perksItems = Array.isArray(activeCard.perksList) && activeCard.perksList.length > 0
              ? activeCard.perksList.map((pk) => '<li>' + esc(pk) + '</li>').join('')
              : '<li>Quyền lợi tiêu chuẩn theo gói đăng ký</li>';
            const higherPkgs = (USER_VIEW_STATE.packages || []).filter(
              (p) => p.isActive && p.category === 'MEMBERSHIP' && Number(p.tierLevel || 0) > Number(activeCard.tierLevel || 1)
            );
            const remDays = Number(activeCard.remainingDays || 0);
            const totDays = Math.max(1, Number(activeCard.totalDays || 30));
            const isMidTerm = remDays > 5;

            membershipBlock = '' +
              '<div style="border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; background: #F8FAFC; margin-bottom: 16px;">' +
                '<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">' +
                  '<div>' +
                    '<div style="font-size: 11.5px; color: #64748B; font-weight: 600;">Hạng thẻ đang hiệu lực</div>' +
                    '<div style="font-size: 16px; font-weight: 800; color: #0088FF; margin-top: 2px;">' + esc(activeCard.packageName) + (activeCard.tierLabel ? ' (' + esc(activeCard.tierLabel) + ')' : '') + '</div>' +
                    '<div style="font-size: 12.5px; color: #334155; margin-top: 3px; font-variant-numeric: tabular-nums;">Mã HĐ: <b>' + esc(activeCard.code) + '</b> &bull; Còn <b>' + remDays + '</b> / ' + totDays + ' ngày (HSD: ' + esc(activeCard.endDate) + ')</div>' +
                    '<ul style="margin: 8px 0 0; padding-left: 18px; font-size: 12.5px; color: #334155; line-height: 1.5;">' + perksItems + '</ul>' +
                  '</div>' +
                  (higherPkgs.length > 0 ? '<button type="button" onclick="toggleMemberInlineUpgrade()" style="padding: 8px 12px; background: #FFFFFF; border: 1px solid #0088FF; border-radius: 8px; color: #0088FF; font-size: 12.5px; font-weight: 700; cursor: pointer; white-space: nowrap;">Nâng hạng thẻ</button>' : '') +
                '</div>' +
                (higherPkgs.length > 0 ? (
                  '<div id="memInlineUpgradeBox" style="display: none; margin-top: 12px; padding-top: 12px; border-top: 1px solid #CBD5E1;">' +
                    '<div style="font-size: 12.5px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">' + (isMidTerm ? 'Nâng hạng giữa kỳ (Khấu trừ ngày còn lại)' : 'Gia hạn nâng hạng cuối kỳ (<= 5 ngày)') + '</div>' +
                    '<div class="form-grid-2" style="margin-bottom: 8px;">' +
                      '<select id="memUpgTargetSelect" class="form-select" data-cid="' + esc(activeCard.id) + '" onchange="updateMemberInlineUpgradePreview()">' +
                        higherPkgs.map((hp) => '<option value="' + esc(hp.id) + '" data-price="' + Number(hp.price || 0) + '">' + esc(hp.name) + ' (Cấp ' + hp.tierLevel + ') - ' + esc(fmtVnd(hp.price)) + '</option>').join('') +
                      '</select>' +
                      '<select id="memUpgPayMethod" class="form-select">' +
                        '<option value="Chuyển khoản">Chuyển khoản VietQR</option>' +
                        '<option value="Tiền mặt">Tiền mặt (Két tiền mặt)</option>' +
                      '</select>' +
                    '</div>' +
                    '<div id="memUpgCalcPreview" style="padding: 9px 12px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; font-size: 12.5px; margin-bottom: 8px;"></div>' +
                    '<div style="display: flex; justify-content: flex-end; gap: 8px;">' +
                      '<button type="button" onclick="toggleMemberInlineUpgrade()" style="padding: 6px 12px; border: 1px solid #E2E8F0; background: #FFFFFF; border-radius: 7px; font-size: 12px; font-weight: 600; color: #475569; cursor: pointer;">Đóng</button>' +
                      '<button type="button" onclick="submitMemberInlineUpgrade()" style="padding: 6px 14px; border: none; background: #0088FF; border-radius: 7px; font-size: 12px; font-weight: 700; color: #FFFFFF; cursor: pointer;">Xác nhận Nâng hạng</button>' +
                    '</div>' +
                  '</div>'
                ) : '') +
              '</div>';
          }

          const addonsListHtml = memberAddons.length === 0
            ? '<div style="padding: 12px 14px; border: 1px dashed #CBD5E1; border-radius: 8px; color: #64748B; font-size: 12.5px;">Hội viên chưa có dịch vụ cộng thêm nào.</div>'
            : memberAddons.map((ad) => {
                const isCredits = ad.unitType === 'CREDITS';
                const rem = isCredits ? Math.max(0, Number(ad.totalCredits) - Number(ad.usedCredits)) : 0;
                const canUse = isCredits && ad.status === 'ACTIVE' && rem > 0;
                const statusBadge = ad.status === 'ACTIVE'
                  ? '<span style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; color:#0F172A;"><span style="width:6px; height:6px; border-radius:50%; background:#16A34A;"></span>' + (isCredits ? ('Còn ' + rem + '/' + ad.totalCredits + ' lượt') : ('Đang dùng - HSD ' + ad.endDate)) + '</span>'
                  : '<span style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; color:#64748B;"><span style="width:6px; height:6px; border-radius:50%; background:#94A3B8;"></span>' + (ad.status === 'USED_UP' ? 'Đã dùng hết (' + ad.usedCredits + '/' + ad.totalCredits + ')' : 'Hết hạn (' + ad.endDate + ')') + '</span>';

                const recentLogsHtml = Array.isArray(ad.logs) && ad.logs.length > 0
                  ? '<div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #E2E8F0; font-size: 11.5px; color: #64748B;">Lịch sử gần nhất: ' + ad.logs.slice(0, 2).map((l) => esc(l.usedAt) + ' (' + esc(l.usedByStaff) + ')').join(' | ') + '</div>'
                  : '';

                return '<div style="border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px 14px; background: #FFFFFF; margin-bottom: 10px;">' +
                  '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px;">' +
                    '<div>' +
                      '<div style="font-weight: 700; color: #0F172A; font-size: 13.5px;">' + esc(ad.addonName) + '</div>' +
                      '<div style="display: flex; align-items: center; gap: 12px; margin-top: 3px; font-variant-numeric: tabular-nums;">' + statusBadge + '<span style="font-size: 11.5px; color: #64748B;">Hạn dùng: ' + esc(ad.endDate) + '</span></div>' +
                    '</div>' +
                    (isCredits
                      ? '<button type="button" data-addon-id="' + ad.id + '" onclick="useOneAddonCreditFromMemberModal(this.getAttribute(&quot;data-addon-id&quot;))" ' + (canUse ? '' : 'disabled') + ' style="padding: 7px 14px; border-radius: 8px; border: 1px solid ' + (canUse ? '#0088FF' : '#E2E8F0') + '; background: ' + (canUse ? '#0088FF' : '#F8FAFC') + '; color: ' + (canUse ? '#FFFFFF' : '#94A3B8') + '; font-size: 12.5px; font-weight: 700; cursor: ' + (canUse ? 'pointer' : 'not-allowed') + '; white-space: nowrap;">' + (canUse ? 'Dùng 1 lượt' : 'Đã dùng hết') + '</button>'
                      : '') +
                  '</div>' +
                  recentLogsHtml +
                '</div>';
              }).join('');

          const buyAddonHtml = '' +
            '<div style="border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; background: #F8FAFC; margin-top: 16px;">' +
              '<div style="font-size: 13px; font-weight: 700; color: #0088FF; margin-bottom: 8px;">Mua thêm Dịch vụ Cộng thêm (Add-on) tại quầy</div>' +
              '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px;">' +
                addonPackages.map((p) => '' +
                  '<label style="display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; cursor: pointer; font-size: 12.5px;">' +
                    '<input type="checkbox" class="usr-addon-buy-chk" value="' + esc(p.id) + '" data-price="' + Number(p.price || 0) + '" onchange="updateUserAddonBuyTotal()" style="margin-top: 2px; width: 15px; height: 15px; accent-color: #0088FF;">' +
                    '<span><b style="color:#0F172A; display:block;">' + esc(p.name) + '</b><span style="font-size:11.5px; color:#0088FF; font-weight:700; font-variant-numeric: tabular-nums;">' + esc(fmtVnd(p.price)) + '</span></span>' +
                  '</label>'
                ).join('') +
              '</div>' +
              '<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">' +
                '<div style="display: flex; align-items: center; gap: 8px;">' +
                  '<select id="usrAddonPayMethod" class="form-select" style="width: auto; min-width: 170px;">' +
                    '<option value="Tiền mặt">Tiền mặt (Két tiền mặt)</option>' +
                    '<option value="Chuyển khoản">Chuyển khoản VietQR</option>' +
                  '</select>' +
                  '<span id="usrAddonTotalText" style="font-size: 13px; font-weight: 700; color: #0F172A; font-variant-numeric: tabular-nums;">Thành tiền: 0 ₫</span>' +
                '</div>' +
                '<button type="button" onclick="purchaseAddonsForMember()" style="height: 36px; padding: 0 14px; background: #0088FF; color: #FFFFFF; border: none; border-radius: 8px; font-size: 12.5px; font-weight: 700; cursor: pointer;">Thanh toán &amp; Gắn Add-on</button>' +
              '</div>' +
            '</div>';

          body.innerHTML = '' +
            membershipBlock +
            '<div style="font-size: 13.5px; font-weight: 700; color: #0F172A; margin-bottom: 8px;">Danh sách Dịch vụ Cộng thêm &amp; Trừ lượt quầy (' + memberAddons.length + ')</div>' +
            addonsListHtml +
            buyAddonHtml;
        }

        function toggleMemberInlineUpgrade() {
          const box = document.getElementById('memInlineUpgradeBox');
          if (!box) return;
          const willShow = box.style.display === 'none';
          box.style.display = willShow ? 'block' : 'none';
          if (willShow) updateMemberInlineUpgradePreview();
        }
        window.toggleMemberInlineUpgrade = toggleMemberInlineUpgrade;

        function updateMemberInlineUpgradePreview() {
          const sel = document.getElementById('memUpgTargetSelect');
          const preview = document.getElementById('memUpgCalcPreview');
          if (!sel || !preview || !activeMemberForSvc) return;
          const cid = sel.getAttribute('data-cid');
          const card = (USER_VIEW_STATE.contracts || []).find((c) => c.id === cid);
          if (!card) return;
          const opt = sel.options[sel.selectedIndex];
          const newPrice = Number(opt?.getAttribute('data-price') || 0);
          const remDays = Number(card.remainingDays || 0);
          const totDays = Math.max(1, Number(card.totalDays || 30));
          const oldPaid = Number(card.paidAmount || card.price || 0);
          const creditAmt = remDays > 5 ? Math.round((oldPaid * remDays) / totDays) : 0;
          const netPay = Math.max(0, newPrice - creditAmt);
          preview.innerHTML = 'Giá gói mới: <b style="font-variant-numeric:tabular-nums;">' + esc(fmtVnd(newPrice)) + '</b> &bull; Khấu trừ gói cũ (' + (remDays > 5 ? (remDays + '/' + totDays + ' ngày') : 'Cuối kỳ 0 đ') + '): <b style="color:#15803D; font-variant-numeric:tabular-nums;">' + esc(fmtVnd(creditAmt)) + '</b> &bull; Cần đóng bù: <b style="color:#0088FF; font-variant-numeric:tabular-nums;">' + esc(fmtVnd(netPay)) + '</b>';
        }
        window.updateMemberInlineUpgradePreview = updateMemberInlineUpgradePreview;

        async function submitMemberInlineUpgrade() {
          const sel = document.getElementById('memUpgTargetSelect');
          if (!sel || !sel.value) return;
          const cid = sel.getAttribute('data-cid');
          const payMethod = document.getElementById('memUpgPayMethod')?.value || 'Chuyển khoản';
          try {
            const res = await fetch('/api/contracts/' + encodeURIComponent(cid) + '/upgrade', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ targetPackageId: sel.value, paymentMethod: payMethod, shift: getActiveHeaderShift() })
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showToast(result.message || 'Không thể nâng hạng hợp đồng!', 'error');
              return;
            }
            showToast(result.message, 'success');
            closeMemberServicesModal();
            setTimeout(() => location.reload(), 600);
          } catch (err) {
            showToast('Lỗi kết nối máy chủ khi nâng hạng: ' + err.message, 'error');
          }
        }
        window.submitMemberInlineUpgrade = submitMemberInlineUpgrade;

        function updateUserAddonBuyTotal() {
          let sum = 0;
          document.querySelectorAll('.usr-addon-buy-chk:checked').forEach((chk) => {
            sum += Number(chk.getAttribute('data-price') || 0);
          });
          const el = document.getElementById('usrAddonTotalText');
          if (el) el.innerText = 'Thành tiền: ' + fmtVnd(sum);
        }
        window.updateUserAddonBuyTotal = updateUserAddonBuyTotal;

        function openMemberServicesModalById(userId) {
          const member = USER_VIEW_STATE.users.find((u) => u.id === userId);
          if (!member) return;
          activeMemberForSvc = member;
          document.getElementById('memSvcModalTitle').innerText = 'Thẻ & Dịch vụ - ' + member.fullName;
          document.getElementById('memSvcModalSub').innerText = member.memberId + ' • ' + (member.branch || 'Gays Station');
          renderMemberServicesModalBody(member);
          openModal('memberServicesModal');
        }
        window.openMemberServicesModalById = openMemberServicesModalById;

        function closeMemberServicesModal() {
          closeModal('memberServicesModal');
          activeMemberForSvc = null;
        }
        window.closeMemberServicesModal = closeMemberServicesModal;

        function useOneAddonCreditFromMemberModal(addonId) {
          const ad = (USER_VIEW_STATE.memberAddons || []).find((x) => String(x.id) === String(addonId));
          if (!ad) return;
          const doDeduct = async () => {
            try {
              const res = await fetch('/api/member-addons/' + encodeURIComponent(addonId) + '/use', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ branchCode: ad.branchCode || 'CS01' })
              });
              const result = await res.json();
              if (!res.ok || !result.success) {
                showToast(result.message || 'Không thể trừ lượt dịch vụ!', 'error');
                return;
              }
              USER_VIEW_STATE.memberAddons = (USER_VIEW_STATE.memberAddons || []).map((item) => {
                if (String(item.id) === String(addonId)) {
                  const nextLogs = result.data.log ? [result.data.log, ...(item.logs || [])] : (item.logs || []);
                  return {
                    ...item,
                    usedCredits: result.data.usedCredits,
                    remainingCredits: result.data.remainingCredits,
                    status: result.data.status,
                    logs: nextLogs
                  };
                }
                return item;
              });
              if (activeMemberForSvc) {
                renderMemberServicesModalBody(activeMemberForSvc);
              }
              const summaryEl = document.getElementById('usrAddonCell-' + ad.memberId);
              if (summaryEl) {
                const memAds = USER_VIEW_STATE.memberAddons.filter((x) => x.memberId === ad.memberId && x.status === 'ACTIVE');
                const remCreds = memAds.reduce((s, x) => s + (x.unitType === 'CREDITS' ? Number(x.remainingCredits || 0) : 0), 0);
                summaryEl.innerText = memAds.length > 0
                  ? (memAds.length + ' DV đang mở' + (remCreds > 0 ? ' (' + remCreds + ' lượt)' : ''))
                  : 'Chưa có Add-on';
              }
              showToast(result.message, 'success');
            } catch (err) {
              showToast('Lỗi kết nối máy chủ: ' + err.message, 'error');
            }
          };

          if (typeof openConfirmModal === 'function') {
            openConfirmModal(
              'Xác nhận trừ 1 lượt dịch vụ',
              'Xác nhận hội viên sử dụng 1 lượt "' + ad.addonName + '"? Hệ thống sẽ lưu nhật ký quầy vào MySQL.',
              doDeduct
            );
          } else {
            doDeduct();
          }
        }
        window.useOneAddonCreditFromMemberModal = useOneAddonCreditFromMemberModal;

        async function purchaseAddonsForMember() {
          if (!activeMemberForSvc) return;
          const ids = Array.from(document.querySelectorAll('.usr-addon-buy-chk:checked')).map((c) => c.value);
          if (ids.length === 0) {
            showToast('Vui lòng tích chọn ít nhất 1 dịch vụ Add-on cần mua thêm!', 'error');
            return;
          }
          try {
            const res = await fetch('/api/member-addons', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                memberId: activeMemberForSvc.id,
                addonPackageIds: ids,
                branch: activeMemberForSvc.branch,
                paymentMethod: document.getElementById('usrAddonPayMethod')?.value || 'Tiền mặt',
                shift: getActiveHeaderShift()
              })
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
              showToast(result.message || 'Không thể thanh toán dịch vụ Add-on!', 'error');
              return;
            }
            USER_VIEW_STATE.memberAddons = [...(result.data.addons || []), ...(USER_VIEW_STATE.memberAddons || [])];
            renderMemberServicesModalBody(activeMemberForSvc);
            showToast(result.message, 'success');
          } catch (err) {
            showToast('Lỗi kết nối máy chủ: ' + err.message, 'error');
          }
        }
        window.purchaseAddonsForMember = purchaseAddonsForMember;

        if (typeof initTablePagination === 'function') {
          initTablePagination('#userTable', 5, 'hội viên');
        }
        document.addEventListener('DOMContentLoaded', () => {
          if (typeof initTablePagination === 'function') {
            initTablePagination('#userTable', 5, 'hội viên');
          }
        });
      })();
    </script>
  `;
}

// Đây là code để kết xuất giao diện Quản lý Hội viên (/project/user và /project/members) vào Master Layout
// Cách code hoạt động: Tiếp nhận users, branches, currentUser và tùy chọn contracts/packages/memberAddons để hiển thị bảng hội viên không badge pastel kèm Modal kiểm tra thẻ & trừ lượt Add-on
function renderUserPage(users = [], branches = [], currentUser = null, extra = {}) {
  const userRole = (currentUser && currentUser.role) || 'SUPER_ADMIN';
  const isStaff = userRole.startsWith('STAFF_');
  const isAdmin = userRole === 'SUPER_ADMIN';
  const contracts = Array.isArray(extra.contracts) ? extra.contracts : [];
  const packages = Array.isArray(extra.packages) ? extra.packages : [];
  const memberAddons = Array.isArray(extra.memberAddons) ? extra.memberAddons : [];

  // Đây là code để định nghĩa CSS Clean Light Mode cho bảng #userTable, chống tràn ngang khi mở Sidebar (260px) và căn thẳng hàng dọc 4 nút thao tác
  // Cách code hoạt động: Dùng table-layout: fixed với độ rộng tính toán khớp 100% khung thẻ, cắt chữ gọn bằng text-overflow: ellipsis kèm title tooltip, và cố định kích thước cụm nút .user-action-group
  const statusStyles = `
    <style>
      .admin-content-area, .admin-main { background-color: #F5F6F8 !important; }
      .user-table-container {
        width: 100%;
        overflow-x: auto;
      }
      #userTable {
        width: 100%;
        table-layout: fixed;
      }
      #userTable th,
      #userTable td {
        padding: 10px 8px;
      }
      #userTable th:first-child,
      #userTable td:first-child {
        padding-left: 14px;
      }
      #userTable th:last-child,
      #userTable td:last-child {
        padding-right: 14px;
      }
      #userTable .col-member { width: calc((100% - 464px) * 0.26); }
      #userTable .col-contact { width: calc((100% - 464px) * 0.28); }
      #userTable .col-package { width: calc((100% - 464px) * 0.24); }
      #userTable .col-branch { width: calc((100% - 464px) * 0.22); }
      #userTable .col-app { width: 108px; }
      #userTable .col-status { width: 112px; }
      #userTable .col-actions { width: 244px; text-align: right; }
      .user-cell-ellipsis {
        display: block;
        max-width: 100%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .user-action-group {
        display: inline-flex;
        align-items: center;
        justify-content: flex-end;
        gap: 5px;
        white-space: nowrap;
      }
      .btn-member-svc {
        background: #EBF5FF;
        border: 1px solid #BAE6FD;
        border-radius: 6px;
        padding: 5px 8px;
        font-size: 11.5px;
        font-weight: 700;
        color: #0088FF;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        line-height: 1.25;
        transition: background-color 0.16s ease, border-color 0.16s ease;
      }
      .btn-member-svc:hover {
        background: #DBEAFE;
        border-color: #93C5FD;
      }
      #userTable .btn-icon {
        width: 28px;
        height: 28px;
        flex-shrink: 0;
      }
      #userTable .btn-icon.is-disabled,
      #userTable .btn-icon:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        pointer-events: auto;
      }
      #userTable .btn-icon.is-disabled:hover,
      #userTable .btn-icon:disabled:hover {
        background: #F8FAFC;
        color: var(--text-dim);
        border-color: var(--border-color);
        transform: none;
      }
      .user-status-plain {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 500;
        color: var(--text-main);
        white-space: nowrap;
      }
      .user-status-plain.is-activated { color: #15803D; }
      .user-status-plain.is-unactivated { color: #64748B; }
      .user-status-plain.is-blocked { color: #DC2626; }
      .user-status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        flex-shrink: 0;
        display: inline-block;
      }
      @media (max-width: 1200px) {
        #userTable {
          min-width: 980px;
        }
      }
    </style>
  `;

  const content = `
    ${statusStyles}
    <div class="data-panel" style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px;">
      <div class="panel-header">
        <div class="panel-title">
          Danh sách Hội viên (${users.length})
        </div>

        <div class="panel-actions">
          <div class="search-box">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="userSearchInput" placeholder="Tìm tên, SĐT, mã thẻ..." oninput="filterUserTable()">
          </div>

          <select id="userStatusFilter" class="filter-select" onchange="filterUserTable()">
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="blocked">Đang tạm khóa</option>
          </select>

          <button type="button" class="btn-primary" onclick="openAddUserModal()">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Tiếp nhận hội viên mới
          </button>
        </div>
      </div>

      <div class="table-container user-table-container">
        <table class="data-table" id="userTable">
          <thead>
            <tr>
              <th class="col-member">Hội viên &amp; Mã thẻ</th>
              <th class="col-contact">Liên lạc</th>
              <th class="col-package">Hạng thẻ &amp; Add-on</th>
              <th class="col-branch">Cơ sở tập luyện</th>
              <th class="col-app">Tài khoản App</th>
              <th class="col-status">Trạng thái</th>
              <th class="col-actions" style="white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${users.map((u) => {
              const safeEmail = u.email || '';
              const isActivated = Boolean(u.hasAppAccount);
              const curMem = u.currentMembership || null;
              const uAddons = (Array.isArray(u.memberAddons) ? u.memberAddons : memberAddons.filter((a) => a.memberId === u.id))
                .filter((a) => a.status === 'ACTIVE');
              const remCreds = uAddons.reduce((s, a) => s + (a.unitType === 'CREDITS' ? Number(a.remainingCredits ?? (a.totalCredits - a.usedCredits)) : 0), 0);
              const addonLine = uAddons.length > 0
                ? `${uAddons.length} DV đang mở${remCreds > 0 ? ` (${remCreds} lượt)` : ''}`
                : 'Chưa có Add-on';
              const pkgLabel = curMem ? curMem.packageName : 'Chưa kích hoạt thẻ';
              const emailLabel = safeEmail || 'Chưa cập nhật Email';
              // Đây là biến xác định tài khoản Quản trị Master được bảo vệ (giữ nguyên đủ 4 nút nhưng vô hiệu hóa Khóa/Xóa kèm tooltip tiếng Việt)
              const isProtectedMaster = (u.id === 'WTDCC00197642' || u.role === 'admin');

              return `
              <tr data-id="${escapeAttr(u.id)}" data-name="${escapeAttr((u.fullName || '').toLowerCase())}" data-phone="${escapeAttr(u.phoneNumber || '')}" data-email="${escapeAttr(safeEmail.toLowerCase())}" data-code="${escapeAttr((u.memberId || '').toLowerCase())}" data-status="${escapeAttr(u.status)}" data-app-activated="${isActivated ? '1' : '0'}">
                <td class="col-member">
                  <div class="user-cell-ellipsis" style="font-weight: 700; color: var(--text-main);" title="${escapeAttr(u.fullName)}">${escapeAttr(u.fullName)}</div>
                  <div class="user-cell-ellipsis" style="font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums;" title="${escapeAttr(u.memberId)}">${escapeAttr(u.memberId)}</div>
                </td>
                <td class="col-contact">
                  <div class="user-cell-ellipsis" style="font-variant-numeric: tabular-nums; font-weight: 600; font-size: 12px;" title="${escapeAttr(u.phoneNumber)}">${escapeAttr(u.phoneNumber)}</div>
                  <div class="user-cell-ellipsis" style="font-size: 11px; color: var(--text-dim);" title="${escapeAttr(emailLabel)}">${escapeAttr(emailLabel)}</div>
                </td>
                <td class="col-package">
                  <div class="user-cell-ellipsis" style="font-size: 12px; font-weight: 700; color: ${curMem ? '#0088FF' : '#64748B'};" title="${escapeAttr(pkgLabel)}">${escapeAttr(pkgLabel)}</div>
                  <div id="usrAddonCell-${escapeAttr(u.id)}" class="user-cell-ellipsis" style="font-size: 11px; color: #475569; font-variant-numeric: tabular-nums;" title="${escapeAttr(addonLine)}">${escapeAttr(addonLine)}</div>
                </td>
                <td class="col-branch" style="font-size: 12px;">
                  <div class="user-cell-ellipsis" title="${escapeAttr(u.branch)}">${escapeAttr(u.branch)}</div>
                </td>
                <td class="col-app">
                  <span class="user-status-plain ${isActivated ? 'is-activated' : 'is-unactivated'}">
                    <span class="user-status-dot" style="background: ${isActivated ? '#16A34A' : '#94A3B8'};"></span>
                    ${isActivated ? 'Đã kích hoạt' : 'Chưa kích hoạt'}
                  </span>
                </td>
                <td class="col-status">
                  <span class="user-status-plain ${u.status === 'active' ? '' : 'is-blocked'}">
                    <span class="user-status-dot" style="background: ${u.status === 'active' ? '#16A34A' : '#EF4444'};"></span>
                    ${u.status === 'active' ? 'Đang hoạt động' : 'Tạm khóa'}
                  </span>
                </td>
                <td class="col-actions" style="white-space: nowrap;">
                  <div class="user-action-group">
                    <button type="button" class="btn-member-svc" data-uid="${escapeAttr(u.id)}" onclick="openMemberServicesModalById(this.getAttribute(&quot;data-uid&quot;))">
                      Dịch vụ &amp; Nâng hạng
                    </button>
                    ${isStaff ? '' : `
                      <button type="button" class="btn-icon edit" title="Chỉnh sửa thông tin hồ sơ" data-uid="${escapeAttr(u.id)}" onclick="openEditUserById(this.getAttribute(&quot;data-uid&quot;))">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button type="button" class="btn-icon lock ${isProtectedMaster ? 'is-disabled' : ''}" ${isProtectedMaster ? 'disabled aria-disabled="true"' : ''} title="${isProtectedMaster ? 'Không thể khóa tài khoản Quản trị viên Master' : (u.status === 'active' ? 'Tạm khóa thẻ' : 'Mở khóa thẻ')}" data-uid="${escapeAttr(u.id)}" ${isProtectedMaster ? '' : 'onclick="toggleLockUser(this.getAttribute(&quot;data-uid&quot;))"'}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                      </button>
                      ${isAdmin ? `
                        <button type="button" class="btn-icon delete ${isProtectedMaster ? 'is-disabled' : ''}" ${isProtectedMaster ? 'disabled aria-disabled="true"' : ''} title="${isProtectedMaster ? 'Không thể xóa tài khoản Quản trị viên Master' : 'Xóa hồ sơ hội viên'}" ${isProtectedMaster ? '' : `onclick="deleteUserPrompt(&quot;${escapeAttr(u.id)}&quot;, &quot;${escapeAttr(u.fullName)}&quot;)"`}>
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      ` : ''}
                    `}
                  </div>
                </td>
              </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <div class="pagination-bar" id="userPaginationBar"></div>
    </div>
  `;

  return renderLayout({
    title: 'Quản lý Hội viên',
    activeNav: 'users',
    breadcrumb: 'Hội viên & Dịch vụ tại quầy',
    subtitle: 'Tra cứu hồ sơ, hạng thẻ đang hiệu lực, trừ lượt Add-on và tư vấn nâng hạng trực tiếp',
    content,
    modals: renderUserModals(branches),
    scripts: buildUserClientScripts({ users, contracts, packages, memberAddons }),
    currentUser
  });
}

module.exports = {
  renderUserPage
};
