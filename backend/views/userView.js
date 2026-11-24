// Đây là code để hiển thị / xử lý giao diện Quản lý Hội viên (GET /project/user) kèm Phân quyền Cấp bậc & Ca trực
// Cách code hoạt động: Xác thực quyền hạn currentUser (Nhân viên ca: chỉ xem và tiếp nhận hội viên, khóa nút Sửa/Xóa hiển thị nhãn "Chỉ xem" tinh tế không đóng khung; Quản lý: được thêm và sửa thông tin, khóa nút Xóa vĩnh viễn; Admin: toàn quyền Thêm/Sửa/Xóa), chặn đứng thao tác nhạy cảm ở cả UI lẫn Backend API
// Đây là code để hiển thị / xử lý tìm kiếm và phân trang bảng Hội viên
// Cách code hoạt động: Gắn cờ data-search-hidden cho các dòng không khớp từ khóa tìm kiếm hoặc trạng thái, sau đó gọi initTablePagination để tính toán và chia lại các trang 5 dòng/trang kèm hạt đậu Slime trượt và hiệu ứng Staggered Row Animation
// Test case: TC01 - Nhân viên Ca Sáng/Chiều/Tối (TK 1, 2, 3 với pass là 1): Ẩn/khóa nút Sửa/Xóa, hiển thị chữ "Chỉ xem" xám nhạt tối giản
// Test case: TC02 - Ban Quản lý (TK 4 với pass là 1): Được phép thêm mới và sửa thông tin, nhưng khóa nút Xóa vĩnh viễn hội viên
// Test case: TC03 - Xóa bỏ icon trước tiêu đề bảng Hội viên và chuẩn hóa trạng thái Clean Status Indicator
// Error Message: Chặn thao tác trái quyền: "Tài khoản của bạn không có quyền thực hiện thao tác nhạy cảm này!"

const { renderLayout } = require('./layout');

function renderUserPage(users = [], branches = [], currentUser = null) {
  const userRole = (currentUser && currentUser.role) || 'SUPER_ADMIN';
  const isStaff = userRole.startsWith('STAFF_');
  const isManager = userRole === 'BRANCH_MANAGER';
  const isAdmin = userRole === 'SUPER_ADMIN';
  const content = `
    <div class="data-panel">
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

          <button class="btn-primary" onclick="openAddUserModal()">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Tiếp nhận hội viên mới
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table" id="userTable">
          <thead>
            <tr>
              <th>Hội viên & Mã thẻ</th>
              <th>Liên lạc</th>
              <th>Cơ sở tập luyện</th>
              <th>Điểm</th>
              <th>Trạng thái</th>
              <th style="text-align: right; width: 90px; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => `
              <tr data-id="${u.id}" data-name="${u.fullName.toLowerCase()}" data-phone="${u.phoneNumber}" data-email="${u.email.toLowerCase()}" data-code="${u.memberId.toLowerCase()}" data-status="${u.status}">
                <td>
                  <div style="font-weight: 700; color: var(--text-main);">${u.fullName}</div>
                  <div style="font-size: 11px; color: var(--text-dim); font-family: var(--font-sans); font-variant-numeric: tabular-nums;">${u.memberId}</div>
                </td>
                <td>
                  <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 600; font-size: 12px;">${u.phoneNumber}</div>
                  <div style="font-size: 11px; color: var(--text-dim);">${u.email}</div>
                </td>
                <td style="font-size: 12px; max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${u.branch}">${u.branch}</td>
                <td style="font-weight: 700; color: #D97706; font-family: var(--font-sans); font-variant-numeric: tabular-nums;">${u.points || 0} điểm</td>
                <td>
                  <span class="badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}">
                    <span class="badge-dot"></span>
                    ${u.status === 'active' ? 'Đang hoạt động' : 'Tạm khóa'}
                  </span>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  ${isStaff ? `
                    <span style="color: #94A3B8; font-size: 12.5px; font-weight: 500; font-style: italic;" title="Tài khoản nhân viên trực ca — Chỉ xem thông tin">
                      Chỉ xem
                    </span>
                  ` : `
                    <div class="btn-action-group">
                      <button class="btn-icon edit" title="Chỉnh sửa thông tin hồ sơ" onclick='openEditUserModal(${JSON.stringify(u)})'>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      ${u.role !== 'admin' ? `
                        <button class="btn-icon lock" title="${u.status === 'active' ? 'Tạm khóa thẻ' : 'Mở khóa thẻ'}" onclick="toggleLockUser('${u.id}', '${u.fullName}', '${u.status}')">
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                          </svg>
                        </button>
                        ${isAdmin ? `
                          <button class="btn-icon delete" title="Xóa hồ sơ hội viên" onclick="deleteUserPrompt('${u.id}', '${u.fullName}')">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                          </button>
                        ` : `
                          <button class="btn-icon" style="opacity: 0.35; cursor: not-allowed;" title="Chỉ Admin mới có quyền xóa hội viên" onclick="showToast('Tài khoản của bạn không có quyền thực hiện thao tác này.', 'error')">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                          </button>
                        `}
                      ` : ''}
                    </div>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="pagination-bar" id="userPaginationBar"></div>
    </div>
  `;

  // MODAL FORM COMPACT HIỂN THỊ TRỌN VẸN 100%, ZERO VERTICAL SCROLLBAR (TC01)
  const modals = `
    <div id="userModal" class="modal-overlay">
      <div class="modal-card">
        <div class="modal-header">
          <h3 id="userModalTitle">Tiếp nhận hội viên mới</h3>
          <button class="modal-close-btn" onclick="closeUserModal()">&times;</button>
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
                <label class="form-label">Hộp thư điện tử (Email)<span class="req">*</span></label>
                <input type="email" id="userEmail" class="form-input" placeholder="name@domain.com" required>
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
                  ${branches.map(b => `<option value="${b.name}">${b.name}</option>`).join('')}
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
  `;

  // CLIENT SCRIPTS
  const scripts = `
    <script>
      let userPaginationActive = true;

      
      function filterUserTable() {
        const query = document.getElementById('userSearchInput').value.toLowerCase().trim();
        const status = document.getElementById('userStatusFilter').value;
        const rows = document.querySelectorAll('#userTable tbody tr:not(.empty-spacer-row)');

        rows.forEach(row => {
          const name = (row.getAttribute('data-name') || '').toLowerCase();
          const phone = (row.getAttribute('data-phone') || '').toLowerCase();
          const email = (row.getAttribute('data-email') || '').toLowerCase();
          const code = (row.getAttribute('data-code') || '').toLowerCase();
          const rowStatus = row.getAttribute('data-status');

          const matchText = !query || name.includes(query) || phone.includes(query) || email.includes(query) || code.includes(query);
          const matchStatus = status === 'all' || rowStatus === status;

          row.setAttribute('data-search-hidden', (matchText && matchStatus) ? 'false' : 'true');
        });

        initTablePagination('#userTable', 5, 'hội viên');
      }

      function showFormError(msg) {
        const banner = document.getElementById('userFormErrorBanner');
        const text = document.getElementById('userFormErrorText');
        text.innerText = msg;
        banner.style.display = 'flex';
        showToast(msg, 'error');
      }

      function hideFormError() {
        document.getElementById('userFormErrorBanner').style.display = 'none';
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

      function openEditUserModal(user) {
        hideFormError();
        document.getElementById('userModalTitle').innerText = 'Cập nhật thông tin hội viên';
        document.getElementById('userIdField').value = user.id;
        document.getElementById('userFullName').value = user.fullName;
        document.getElementById('userPhone').value = user.phoneNumber;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userGender').value = user.gender || 'female';
        document.getElementById('userBranch').value = user.branch;
        document.getElementById('userBirthDate').value = user.birthDate || '';
        document.getElementById('userIdCard').value = user.idCard || '';
        document.getElementById('userHeight').value = user.height || 165;
        document.getElementById('userWeight').value = user.weight || 52;
        document.getElementById('userAddress').value = user.address || '';
        document.getElementById('userSubmitBtn').innerText = 'Lưu thay đổi';
        openModal('userModal');
      }

      function closeUserModal() {
        closeModal('userModal');
      }

      async function handleUserFormSubmit(e) {
        e.preventDefault();
        hideFormError();

        const id = document.getElementById('userIdField').value;
        const fullName = document.getElementById('userFullName').value.trim();
        const phoneNumber = document.getElementById('userPhone').value.trim();
        const email = document.getElementById('userEmail').value.trim();
        const branch = document.getElementById('userBranch').value;
        const gender = document.getElementById('userGender').value;
        const birthDate = document.getElementById('userBirthDate').value.trim();
        const idCard = document.getElementById('userIdCard').value.trim();
        const height = document.getElementById('userHeight').value;
        const weight = document.getElementById('userWeight').value;
        const address = document.getElementById('userAddress').value.trim();

        if (!fullName || !phoneNumber || !email || !branch) {
          showFormError('Vui lòng nhập đầy đủ các thông tin bắt buộc (*)');
          return;
        }

        if (phoneNumber.length < 10 || !/^\\d+$/.test(phoneNumber)) {
          showFormError('Số điện thoại không đúng định dạng, vui lòng kiểm tra lại');
          return;
        }

        const payload = { fullName, phoneNumber, email, branch, gender, birthDate, idCard, height, weight, address };
        const url = id ? '/api/users/' + id : '/api/users';
        const method = id ? 'PUT' : 'POST';

        try {
          const res = await fetch(url, {
            method: method,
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
          setTimeout(() => location.reload(), 700);
        } catch (err) {
          showFormError('Lỗi kết nối dịch vụ: ' + err.message);
        }
      }

      async function toggleLockUser(id, name, currentStatus) {
        try {
          const res = await fetch('/api/users/' + id + '/toggle-lock', { method: 'POST' });
          const result = await res.json();
          if (result.success) {
            showToast(result.message, 'success');
            setTimeout(() => location.reload(), 600);
          } else {
            showToast(result.message, 'error');
          }
        } catch (err) {
          showToast('Lỗi khi đổi trạng thái thẻ: ' + err.message, 'error');
        }
      }

      function deleteUserPrompt(id, name) {
        openConfirmModal(
          'Xác nhận xóa hồ sơ hội viên',
          'Bạn có chắc chắn muốn xóa hội viên ' + name + ' khỏi hệ thống? Thao tác này không thể hoàn tác.',
          async () => {
            try {
              const res = await fetch('/api/users/' + id, { method: 'DELETE' });
              const result = await res.json();
              if (result.success) {
                showToast(result.message, 'success');
                setTimeout(() => location.reload(), 600);
              } else {
                showToast(result.message, 'error');
              }
            } catch (err) {
              showToast('Lỗi khi xóa hồ sơ hội viên: ' + err.message, 'error');
            }
          }
        );
      }

      if (typeof initTablePagination === 'function') {
        initTablePagination('#userTable', 5, 'hội viên');
      }
      document.addEventListener('DOMContentLoaded', () => {
        if (typeof initTablePagination === 'function') {
          initTablePagination('#userTable', 5, 'hội viên');
        }
      });
    </script>
  `;

  return renderLayout({
    title: 'Quản lý Hội viên',
    activeNav: 'users',
    breadcrumb: 'Hội viên',
    content: content,
    modals: modals,
    scripts: scripts,
    currentUser: currentUser
  });
}

module.exports = {
  renderUserPage
};
