// Đây là code để hiển thị / xử lý giao diện Quản lý Gói tập (GET /project/packages) kèm Phân quyền Cấp bậc & Ca trực
// Cách code hoạt động: Gộp mã gói dưới tên gói giúp bảng vừa khít 100% không cuộn ngang, modal compact không cần cuộn dọc, tích hợp phân trang kèm Hạt đậu Slime trượt 60FPS, Staggered Row Animation và phân quyền truy cập theo currentUser
// Đây là code để hiển thị / xử lý tìm kiếm và phân trang bảng Gói tập
// Cách code hoạt động: Gắn cờ data-search-hidden cho các dòng không khớp từ khóa tìm kiếm hoặc phân loại, sau đó gọi initTablePagination để phân trang 5 dòng/trang kèm hạt đậu Slime trượt
// Test case: TC01 - Zero Horizontal Scrollbar: Bảng hiển thị vừa vặn, modal không bị lẹm đầu
// Test case: TC02 - Phân trang 5 dòng/trang kèm Hạt đậu Slime trượt co giãn 60FPS và chống giật sập khung bảng
// Test case: TC03 - Xóa bỏ icon trước tiêu đề bảng Gói tập và chuẩn hóa trạng thái Clean Status Indicator

const { renderLayout } = require('./layout');

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
}

function renderPackagePage(packages = [], currentUser = null) {
  const content = `
    <div class="data-panel">
      <div class="panel-header">
        <div class="panel-title">
          Danh mục Gói tập Phòng Gym (${packages.length})
        </div>

        <div class="panel-actions">
          <div class="search-box">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="pkgSearchInput" placeholder="Tìm tên gói, mã gói..." oninput="filterPackageTable()">
          </div>

          <select id="pkgTypeFilter" class="filter-select" onchange="filterPackageTable()">
            <option value="all">Tất cả phân loại</option>
            <option value="membership">Gói Hội Viên</option>
            <option value="service">Dịch Vụ Kèm HLV</option>
          </select>

          <button class="btn-primary" onclick="openAddPackageModal()">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Thêm gói tập mới
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table" id="packageTable">
          <thead>
            <tr>
              <th>Tên gói & Mã gói</th>
              <th>Phân loại</th>
              <th>Thời hạn / Số buổi</th>
              <th>Giá niêm yết</th>
              <th>Quyền lợi đi kèm</th>
              <th>Trạng thái</th>
              <th style="text-align: right; width: 90px; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${packages.map(p => `
              <tr data-id="${p.id}" data-name="${p.name.toLowerCase()}" data-code="${p.code.toLowerCase()}" data-type="${p.type}">
                <td>
                  <div style="font-weight: 700; color: var(--text-main);">${p.name}</div>
                  <div style="font-size: 11px; color: var(--text-dim); font-family: var(--font-sans); font-variant-numeric: tabular-nums;">${p.code}</div>
                </td>
                <td>
                  <span style="color: #334155; font-weight: 600; font-size: 12px;">
                    ${p.type === 'membership' ? 'Gói Hội Viên' : 'Dịch Vụ HLV'}
                  </span>
                </td>
                <td style="font-size: 12px; color: #334155; font-weight: 500;">${p.durationText}</td>
                <td style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 800; color: #0088FF; font-size: 13px;">${formatCurrency(p.price)}</td>
                <td style="font-size: 12px; max-width: 260px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text-muted);" title="${p.perks}">${p.perks}</td>
                <td>
                  <span class="badge ${p.isActive ? 'badge-success' : 'badge-danger'}">
                    <span class="badge-dot"></span>
                    ${p.isActive ? 'Đang mở bán' : 'Tạm dừng bán'}
                  </span>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  <div class="btn-action-group">
                    <button class="btn-icon edit" title="Chỉnh sửa thông tin gói" onclick='openEditPackageModal(${JSON.stringify(p)})'>
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                    </button>
                    <button class="btn-icon delete" title="Xóa gói tập" onclick="deletePackagePrompt('${p.id}', '${p.name}')">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="pagination-bar" id="pkgPaginationBar"></div>
    </div>
  `;

  // MODAL FORM COMPACT (TC01)
  const modals = `
    <div id="pkgModal" class="modal-overlay">
      <div class="modal-card">
        <div class="modal-header">
          <h3 id="pkgModalTitle">Thêm mới gói tập</h3>
          <button class="modal-close-btn" onclick="closePackageModal()">&times;</button>
        </div>
        <div class="modal-body">
          <div id="pkgFormErrorBanner" class="form-error-banner">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="pkgFormErrorText"></span>
          </div>

          <form id="pkgForm" onsubmit="handlePkgFormSubmit(event)">
            <input type="hidden" id="pkgIdField" value="">

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Mã định danh gói<span class="req">*</span></label>
                <input type="text" id="pkgCode" class="form-input" placeholder="Ví dụ: PKG-MB-03M" required>
              </div>
              <div class="form-group">
                <label class="form-label">Phân loại gói tập</label>
                <select id="pkgType" class="form-select" onchange="togglePkgTypeFields()">
                  <option value="membership">Gói Hội Viên</option>
                  <option value="service">Dịch Vụ Kèm HLV</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Tên gói tập hiển thị<span class="req">*</span></label>
              <input type="text" id="pkgName" class="form-input" placeholder="Ví dụ: Gói 3 + 1 tháng" required>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Giá niêm yết (VNĐ)<span class="req">*</span></label>
                <input type="number" id="pkgPrice" class="form-input" placeholder="Ví dụ: 960000" min="1000" required>
              </div>
              <div class="form-group" id="pkgDurationGroup">
                <label class="form-label">Thời hạn gói (ngày)</label>
                <input type="number" id="pkgDurationDays" class="form-input" value="30">
              </div>
              <div class="form-group" id="pkgSessionGroup" style="display: none;">
                <label class="form-label">Số buổi kèm HLV</label>
                <input type="number" id="pkgSessionCount" class="form-input" value="3">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Mô tả thời hạn ngắn</label>
              <input type="text" id="pkgDurationText" class="form-input" placeholder="Ví dụ: 1 tháng (30 ngày)">
            </div>

            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label">Quyền lợi và đặc quyền</label>
              <textarea id="pkgPerks" class="form-textarea" placeholder="Tập tại tất cả chi nhánh, tủ đồ cá nhân, phòng xông hơi..."></textarea>
            </div>

            <div class="modal-footer" style="padding: 12px 0 0; background: transparent; border-top: 1px solid var(--border-color); margin-top: 12px;">
              <button type="button" class="btn-secondary" onclick="closePackageModal()">Đóng cửa sổ</button>
              <button type="submit" class="btn-primary" id="pkgSubmitBtn">Lưu thông tin gói</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  const scripts = `
    <script>
      
      function filterPackageTable() {
        const query = document.getElementById('pkgSearchInput').value.toLowerCase().trim();
        const type = document.getElementById('pkgTypeFilter').value;
        const rows = document.querySelectorAll('#packageTable tbody tr');

        rows.forEach(row => {
          const name = (row.getAttribute('data-name') || '').toLowerCase();
          const code = (row.getAttribute('data-code') || '').toLowerCase();
          const rowType = row.getAttribute('data-type');

          const matchText = !query || name.includes(query) || code.includes(query);
          const matchType = type === 'all' || rowType === type;

          row.setAttribute('data-search-hidden', (matchText && matchType) ? 'false' : 'true');
        });

        initTablePagination('#packageTable', 5, 'gói tập');
      }

      function togglePkgTypeFields() {
        const type = document.getElementById('pkgType').value;
        const durGroup = document.getElementById('pkgDurationGroup');
        const sesGroup = document.getElementById('pkgSessionGroup');
        if (type === 'service') {
          durGroup.style.display = 'none';
          sesGroup.style.display = 'block';
        } else {
          durGroup.style.display = 'block';
          sesGroup.style.display = 'none';
        }
      }

      function showPkgError(msg) {
        document.getElementById('pkgFormErrorText').innerText = msg;
        document.getElementById('pkgFormErrorBanner').style.display = 'flex';
        showToast(msg, 'error');
      }

      function hidePkgError() {
        document.getElementById('pkgFormErrorBanner').style.display = 'none';
      }

      function openAddPackageModal() {
        hidePkgError();
        document.getElementById('pkgModalTitle').innerText = 'Thêm mới gói tập';
        document.getElementById('pkgIdField').value = '';
        document.getElementById('pkgCode').value = '';
        document.getElementById('pkgName').value = '';
        document.getElementById('pkgType').value = 'membership';
        document.getElementById('pkgPrice').value = '';
        document.getElementById('pkgDurationDays').value = '30';
        document.getElementById('pkgSessionCount').value = '3';
        document.getElementById('pkgDurationText').value = '1 tháng (30 ngày)';
        document.getElementById('pkgPerks').value = 'Tập tại tất cả chi nhánh, tủ đồ cá nhân, phòng xông hơi nóng lạnh';
        togglePkgTypeFields();
        document.getElementById('pkgSubmitBtn').innerText = 'Lưu gói tập';
        openModal('pkgModal');
      }

      function openEditPackageModal(pkg) {
        hidePkgError();
        document.getElementById('pkgModalTitle').innerText = 'Cập nhật gói tập';
        document.getElementById('pkgIdField').value = pkg.id;
        document.getElementById('pkgCode').value = pkg.code;
        document.getElementById('pkgName').value = pkg.name;
        document.getElementById('pkgType').value = pkg.type;
        document.getElementById('pkgPrice').value = pkg.price;
        document.getElementById('pkgDurationDays').value = pkg.durationDays || 30;
        document.getElementById('pkgSessionCount').value = pkg.sessionCount || 3;
        document.getElementById('pkgDurationText').value = pkg.durationText || '';
        document.getElementById('pkgPerks').value = pkg.perks || '';
        togglePkgTypeFields();
        document.getElementById('pkgSubmitBtn').innerText = 'Lưu thay đổi';
        openModal('pkgModal');
      }

      function closePackageModal() {
        closeModal('pkgModal');
      }

      async function handlePkgFormSubmit(e) {
        e.preventDefault();
        hidePkgError();

        const id = document.getElementById('pkgIdField').value;
        const code = document.getElementById('pkgCode').value.trim();
        const name = document.getElementById('pkgName').value.trim();
        const type = document.getElementById('pkgType').value;
        const price = document.getElementById('pkgPrice').value;
        const durationDays = document.getElementById('pkgDurationDays').value;
        const sessionCount = document.getElementById('pkgSessionCount').value;
        const durationText = document.getElementById('pkgDurationText').value.trim();
        const perks = document.getElementById('pkgPerks').value.trim();

        if (!code || !name || price === '') {
          showPkgError('Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
          return;
        }

        const numPrice = Number(price);
        if (isNaN(numPrice) || numPrice <= 0) {
          showPkgError('Giá tiền không hợp lệ, vui lòng kiểm tra lại');
          return;
        }

        const payload = { code, name, type, price: numPrice, durationDays, sessionCount, durationText, perks };
        const url = id ? '/api/packages/' + id : '/api/packages';
        const method = id ? 'PUT' : 'POST';

        try {
          const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const result = await res.json();

          if (!result.success) {
            showPkgError(result.message);
            return;
          }

          showToast(result.message, 'success');
          closePackageModal();
          setTimeout(() => location.reload(), 700);
        } catch (err) {
          showPkgError('Lỗi kết nối máy chủ: ' + err.message);
        }
      }

      function deletePackagePrompt(id, name) {
        openConfirmModal(
          'Xác nhận xóa gói tập',
          'Bạn có chắc chắn muốn xóa gói tập ' + name + ' khỏi danh mục? Thao tác này không thể hoàn tác.',
          async () => {
            try {
              const res = await fetch('/api/packages/' + id, { method: 'DELETE' });
              const result = await res.json();
              if (result.success) {
                showToast(result.message, 'success');
                setTimeout(() => location.reload(), 600);
              } else {
                showToast(result.message, 'error');
              }
            } catch (err) {
              showToast('Lỗi khi xóa gói tập: ' + err.message, 'error');
            }
          }
        );
      }

      if (typeof initTablePagination === 'function') {
        initTablePagination('#packageTable', 5, 'gói tập');
      }
      document.addEventListener('DOMContentLoaded', () => {
        if (typeof initTablePagination === 'function') {
          initTablePagination('#packageTable', 5, 'gói tập');
        }
      });
    </script>
  `;

  return renderLayout({
    title: 'Quản lý Gói tập',
    activeNav: 'packages',
    breadcrumb: 'Gói tập',
    content: content,
    modals: modals,
    scripts: scripts,
    currentUser: currentUser
  });
}

module.exports = {
  renderPackagePage
};
