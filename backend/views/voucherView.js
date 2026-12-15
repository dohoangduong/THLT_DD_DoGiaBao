// Đây là code để hiển thị / xử lý giao diện Quản lý Mã ưu đãi & Khuyến mãi (GET /project/vouchers) kèm Phân quyền Cấp bậc & Ca trực
// Cách code hoạt động: Tối ưu bảng vừa khít 100% chiều ngang không sinh thanh cuộn ngang, gộp cột thông minh, tích hợp thanh phân trang 5 dòng/trang kèm hạt đậu Slime trượt mượt mà 60FPS, Staggered Row Animation và phân quyền theo currentUser
// Test case: TC01 - Bảng hiển thị 100% độ rộng không có thanh cuộn ngang; Modal mở ra hiển thị đầy đủ ngay từ trường đầu tiên, không có thanh cuộn dọc
// Test case: TC02 - Thanh phân trang 5 dòng/trang tích hợp hạt đậu Slime trượt mượt mà 60FPS và chống giật sập khung bảng
// Test case: TC03 - Xóa bỏ icon trước tiêu đề bảng Mã ưu đãi, chuẩn hóa trạng thái Clean Status Indicator

const { renderLayout } = require('./layout');

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
}

function renderVoucherPage(vouchers = [], currentUser = null) {
  const content = `
    <div class="data-panel">
      <div class="panel-header">
        <div class="panel-title">
          Danh sách Mã giảm giá & Phiếu ưu đãi (${vouchers.length})
        </div>

        <div class="panel-actions">
          <button class="btn-primary" onclick="openAddVoucherModal()">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Tạo mã ưu đãi mới
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table" id="voucherTable">
          <thead>
            <tr>
              <th style="min-width: 220px;">Chương trình & Mã ưu đãi</th>
              <th style="min-width: 180px;">Mức giảm & Điều kiện</th>
              <th style="min-width: 150px;">Số lượng & Hạn dùng</th>
              <th style="min-width: 120px;">Trạng thái</th>
              <th style="text-align: right; width: 100px; white-space: nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${vouchers.map(v => `
              <tr>
                <td>
                  <strong>${v.title}</strong>
                  <div style="margin-top: 3px;">
                    <span class="code-text" style="font-size: 11px;">${v.code}</span>
                  </div>
                </td>
                <td>
                  <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 800; color: #0088FF; font-size: 14px;">
                    ${v.discountType === 'percent' ? v.discountValue + '%' : formatCurrency(v.discountValue)}
                  </div>
                  <div style="font-size: 11px; color: var(--text-dim); margin-top: 2px;">
                    ${v.discountType === 'percent' ? 'Giảm theo %' : 'Giảm trực tiếp'} &bull; Đơn từ ${formatCurrency(v.minOrderAmount)}
                  </div>
                </td>
                <td>
                  <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #15803D; font-size: 13px;">${v.remainingQuantity} lượt</div>
                  <div style="font-size: 11px; color: var(--text-dim); font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin-top: 2px;">HSD: ${v.expiryDate}</div>
                </td>
                <td>
                  <span class="badge ${v.isActive ? 'badge-success' : 'badge-danger'}">
                    <span class="badge-dot"></span>
                    ${v.isActive ? 'Đang áp dụng' : 'Tạm dừng áp dụng'}
                  </span>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                  <div class="btn-action-group" style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; white-space: nowrap;">
                    <button class="btn-icon edit" title="Chỉnh sửa thông tin mã" onclick='openEditVoucherModal(${JSON.stringify(v)})'>
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                    </button>
                    <button class="btn-icon delete" title="Xóa mã ưu đãi" onclick="deleteVoucherPrompt('${v.id}', '${v.code}')">
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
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

      <div class="pagination-bar" id="voucherPaginationBar"></div>
    </div>
  `;

  // MODAL FORM THÊM / SỬA VOUCHER COMPACT, ZERO VERTICAL SCROLLBAR (TC01)
  const modals = `
    <div id="voucherModal" class="modal-overlay">
      <div class="modal-card">
        <div class="modal-header">
          <h3 id="voucherModalTitle">Tạo mã ưu đãi mới</h3>
          <button class="modal-close-btn" onclick="closeVoucherModal()">&times;</button>
        </div>
        <div class="modal-body">
          <div id="voucherFormErrorBanner" class="form-error-banner">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="voucherFormErrorText"></span>
          </div>

          <form id="voucherForm" onsubmit="handleVoucherFormSubmit(event)">
            <input type="hidden" id="voucherIdField" value="">

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Mã ưu đãi (viết hoa)<span class="req">*</span></label>
                <input type="text" id="voucherCode" class="form-input" placeholder="GS50K..." required>
              </div>
              <div class="form-group">
                <label class="form-label">Hình thức giảm giá</label>
                <select id="voucherDiscountType" class="form-select">
                  <option value="amount">Giảm tiền trực tiếp (VNĐ)</option>
                  <option value="percent">Giảm theo tỷ lệ phần trăm (%)</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Tiêu đề chương trình<span class="req">*</span></label>
              <input type="text" id="voucherTitle" class="form-input" placeholder="Ví dụ: Giảm 50.000đ cho gói tập bất kỳ" required>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Mức giảm<span class="req">*</span></label>
                <input type="number" id="voucherDiscountValue" class="form-input" placeholder="50000" min="1" required>
              </div>
              <div class="form-group">
                <label class="form-label">Giá trị đơn tối thiểu (VNĐ)</label>
                <input type="number" id="voucherMinOrder" class="form-input" value="300000" min="0">
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Hạn sử dụng</label>
                <input type="text" id="voucherExpiry" class="form-input" value="31/12/2026">
              </div>
              <div class="form-group">
                <label class="form-label">Số lượt phát hành</label>
                <input type="number" id="voucherQuantity" class="form-input" value="50" min="1">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Điều kiện áp dụng</label>
              <input type="text" id="voucherDesc" class="form-input" placeholder="Áp dụng cho mọi hợp đồng tại Gays Station.">
            </div>

            <div class="modal-footer" style="padding: 14px 0 0; background: transparent; border-top: 1px solid var(--border-color); margin-top: 8px;">
              <button type="button" class="btn-secondary" onclick="closeVoucherModal()">Đóng cửa sổ</button>
              <button type="submit" class="btn-primary" id="voucherSubmitBtn">Lưu mã ưu đãi</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  const scripts = `
    <script>
      function showVoucherError(msg) {
        document.getElementById('voucherFormErrorText').innerText = msg;
        document.getElementById('voucherFormErrorBanner').style.display = 'flex';
        showToast(msg, 'error');
      }

      function hideVoucherError() {
        document.getElementById('voucherFormErrorBanner').style.display = 'none';
      }

      function openAddVoucherModal() {
        hideVoucherError();
        document.getElementById('voucherModalTitle').innerText = 'Tạo mã ưu đãi mới';
        document.getElementById('voucherIdField').value = '';
        document.getElementById('voucherCode').value = '';
        document.getElementById('voucherTitle').value = '';
        document.getElementById('voucherDiscountType').value = 'amount';
        document.getElementById('voucherDiscountValue').value = '50000';
        document.getElementById('voucherMinOrder').value = '300000';
        document.getElementById('voucherExpiry').value = '31/12/2026';
        document.getElementById('voucherQuantity').value = '50';
        document.getElementById('voucherDesc').value = 'Áp dụng cho mọi hợp đồng tại Gays Station.';
        document.getElementById('voucherSubmitBtn').innerText = 'Lưu mã ưu đãi';
        openModal('voucherModal');
      }

      function openEditVoucherModal(v) {
        hideVoucherError();
        document.getElementById('voucherModalTitle').innerText = 'Cập nhật mã ưu đãi';
        document.getElementById('voucherIdField').value = v.id;
        document.getElementById('voucherCode').value = v.code;
        document.getElementById('voucherTitle').value = v.title;
        document.getElementById('voucherDiscountType').value = v.discountType;
        document.getElementById('voucherDiscountValue').value = v.discountValue;
        document.getElementById('voucherMinOrder').value = v.minOrderAmount || 0;
        document.getElementById('voucherExpiry').value = v.expiryDate;
        document.getElementById('voucherQuantity').value = v.remainingQuantity || 50;
        document.getElementById('voucherDesc').value = v.description || '';
        document.getElementById('voucherSubmitBtn').innerText = 'Lưu thay đổi';
        openModal('voucherModal');
      }

      function closeVoucherModal() {
        closeModal('voucherModal');
      }

      async function handleVoucherFormSubmit(e) {
        e.preventDefault();
        hideVoucherError();

        const id = document.getElementById('voucherIdField').value;
        const code = document.getElementById('voucherCode').value.trim();
        const title = document.getElementById('voucherTitle').value.trim();
        const discountType = document.getElementById('voucherDiscountType').value;
        const discountValue = document.getElementById('voucherDiscountValue').value;
        const minOrderAmount = document.getElementById('voucherMinOrder').value;
        const expiryDate = document.getElementById('voucherExpiry').value.trim();
        const remainingQuantity = document.getElementById('voucherQuantity').value;
        const description = document.getElementById('voucherDesc').value.trim();

        if (!code || !title || discountValue === '') {
          showVoucherError('Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
          return;
        }

        const numVal = Number(discountValue);
        if (isNaN(numVal) || numVal <= 0) {
          showVoucherError('Mức giảm không hợp lệ, vui lòng kiểm tra lại');
          return;
        }

        const payload = { code, title, discountType, discountValue: numVal, minOrderAmount, expiryDate, remainingQuantity, description };
        const url = id ? '/api/vouchers/' + id : '/api/vouchers';
        const method = id ? 'PUT' : 'POST';

        try {
          const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const result = await res.json();

          if (!result.success) {
            showVoucherError(result.message);
            return;
          }

          showToast(result.message, 'success');
          closeVoucherModal();
          setTimeout(() => location.reload(), 700);
        } catch (err) {
          showVoucherError('Lỗi kết nối máy chủ: ' + err.message);
        }
      }

      function deleteVoucherPrompt(id, code) {
        openConfirmModal(
          'Xác nhận xóa mã ưu đãi',
          'Bạn có chắc chắn muốn xóa mã ưu đãi ' + code + ' khỏi hệ thống? Thao tác này không thể hoàn tác.',
          async () => {
            try {
              const res = await fetch('/api/vouchers/' + id, { method: 'DELETE' });
              const result = await res.json();
              if (result.success) {
                showToast(result.message, 'success');
                setTimeout(() => location.reload(), 600);
              } else {
                showToast(result.message, 'error');
              }
            } catch (err) {
              showToast('Lỗi khi xóa mã ưu đãi: ' + err.message, 'error');
            }
          }
        );
      }

      if (typeof initTablePagination === 'function') {
        initTablePagination('#voucherTable', 5, 'mã ưu đãi');
      }
      document.addEventListener('DOMContentLoaded', () => {
        if (typeof initTablePagination === 'function') {
          initTablePagination('#voucherTable', 5, 'mã ưu đãi');
        }
      });
    </script>
  `;

  // Đây là code để kết xuất trang Ưu đãi (/project/vouchers) với tiêu đề rút gọn đồng bộ Sidebar
  // Cách code hoạt động: Truyền title 'Ưu đãi' vào renderLayout
  return renderLayout({
    title: 'Ưu đãi',
    activeNav: 'vouchers',
    breadcrumb: 'Mã ưu đãi',
    content: content,
    modals: modals,
    scripts: scripts,
    currentUser: currentUser
  });
}

module.exports = {
  renderVoucherPage
};
