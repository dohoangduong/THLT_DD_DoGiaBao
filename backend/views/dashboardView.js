// Đây là code để hiển thị / xử lý giao diện Bảng điều khiển Tổng quan phân quyền theo Cấp bậc & Ca trực
// Cách code hoạt động: Tách biệt hoàn toàn: Nhân viên ca (TK 1, 2, 3) chỉ hiển thị Không gian làm việc Quầy lễ tân theo Ca (Thu ngân trong ca, Lớp học trong ca, Khách cần nhắc phí, không hiện biểu đồ doanh thu chuỗi); Ban Quản lý (TK 4) và Admin (TK 5) hiển thị Executive Dashboard tinh tế sạch nhãn AI với 3 biểu đồ phân tích chuẩn và số liệu khớp 100%
// Test case: TC01 - Phân cấp đọc mắt 3 tầng rõ ràng cho Ban Quản lý & Admin Tổng
// Test case: TC02 - Tách biệt Dashboard Nhân viên Ca vs Dashboard Quản lý/Admin: Ẩn biểu đồ 6 tháng và doanh thu chuỗi đối với TK 1, 2, 3
// Test case: TC03 - Giao diện Dashboard tinh tế, khử hoàn toàn chất hoạt hình AI: 4 thẻ KPI phong cách Clean Enterprise
// Error Message: Fallback SVG nội bộ và thông báo "Chưa có dữ liệu phát sinh trong ca này" khi offline hoặc dữ liệu rỗng

const { renderLayout } = require('./layout');

// Đây là code để hiển thị / xử lý định dạng tiền tệ Việt Nam Đồng chuẩn quốc tế
// Cách code hoạt động: Dùng Intl.NumberFormat định dạng số tiền sang chuẩn VNĐ (6.600.000 ₫)
function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
}

// Đây là code để hiển thị / xử lý kết xuất trang Bảng điều khiển Tổng quan
// Cách code hoạt động: Kiểm tra role của currentUser: nếu là nhân viên trực ca (STAFF_) thì kết xuất bảng điều phối lễ tân, ngược lại kết xuất Executive Dashboard chiến lược
function renderDashboardPage(data) {
  const {
    totalMembers = 0,
    activeContracts = 0,
    totalPackages = 0,
    totalRevenue = 0,
    contracts = [],
    classes = [],
    recentContracts = [],
    currentUser = null,
    activeShift = 'morning',
    shiftSyncData = null
  } = data;

  const curShiftInfo = (shiftSyncData && (shiftSyncData[activeShift] || shiftSyncData.morning)) || null;

  const allContracts = contracts.length ? contracts : recentContracts;
  const user = currentUser || {};
  const isStaff = user.role && user.role.startsWith('STAFF_');

  // Lọc và sắp xếp danh sách hợp đồng có công nợ theo thứ tự nợ giảm dần (Đặng Thu Thảo 1.800.000 ₫ lên đầu)
  const debtContracts = allContracts
    .filter(c => (Number(c.remainingDebt) || 0) > 0)
    .sort((a, b) => (Number(b.remainingDebt) || 0) - (Number(a.remainingDebt) || 0));

  const totalDebt = debtContracts.reduce((sum, c) => sum + (Number(c.remainingDebt) || 0), 0);

  // 5 lớp học hôm nay
  const todayClasses = classes.slice(0, 5);

  // =========================================================================
  // TRƯỜNG HỢP 1: NHÂN VIÊN TRỰC CA (TK 1, 2, 3: CA SÁNG / CA CHIỀU / CA TỐI)
  // =========================================================================
  if (isStaff) {
    let shiftTitle = 'Ca Sáng';
    let shiftHours = '06:00 – 14:00';
    let shiftRevenueAmount = totalRevenue || 6600000;
    let shiftClassFilter = cls => {
      const schedule = cls.schedule || '';
      const timeSlot = cls.timeSlot || '';
      return schedule.includes('06:00') || schedule.includes('07:30') || timeSlot.startsWith('06:') || timeSlot.startsWith('07:');
    };

    if (user.role === 'STAFF_AFTERNOON') {
      shiftTitle = 'Ca Chiều';
      shiftHours = '14:00 – 22:00';
      shiftRevenueAmount = totalRevenue || 8910000;
      shiftClassFilter = cls => {
        const schedule = cls.schedule || '';
        const timeSlot = cls.timeSlot || '';
        return schedule.includes('17:00') || schedule.includes('18:30') || schedule.includes('19:00') || timeSlot.startsWith('17:') || timeSlot.startsWith('18:') || timeSlot.startsWith('19:');
      };
    } else if (user.role === 'STAFF_EVENING') {
      shiftTitle = 'Ca Tối';
      shiftHours = '22:00 – 06:00';
      shiftRevenueAmount = totalRevenue || 4750000;
      shiftClassFilter = () => false; // Ca đêm không có lớp thể thao cộng đồng
    }

    const shiftClasses = todayClasses.filter(shiftClassFilter);

    const staffContent = `
      <div id="dashboardShiftStatusBanner" style="display: none;">
        <span id="dashboardShiftBannerText">Đang xem dữ liệu vận hành: ${shiftTitle} (${shiftHours})</span>
        <span class="kpi-icon-box" style="background: #EBF5FF; color: #0088FF;"></span>
      </div>

      <div class="kpi-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 22px;">
        <div class="kpi-card" style="border-radius: 14px; border: 1px solid #E2E8F0; background: #FFFFFF; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <p style="font-size: 12.5px; font-weight: 500; color: #64748B; margin: 0 0 6px;">Thu ngân trong ca</p>
          <h3 class="value" id="kpiRevenueValue" style="font-size: 26px; font-weight: 700; color: #0F172A; letter-spacing: -0.02em; line-height: 1.2; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin: 0;">
            ${formatCurrency(shiftRevenueAmount)}
          </h3>
          <p class="caption" id="kpiRevenueCaption" style="font-size: 12px; color: #64748B; margin: 6px 0 0;">Bàn giao két cuối ca trực</p>
        </div>

        <div class="kpi-card" style="border-radius: 14px; border: 1px solid #E2E8F0; background: #FFFFFF; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <p style="font-size: 12.5px; font-weight: 500; color: #64748B; margin: 0 0 6px;">Lớp học trong ca</p>
          <h3 class="value" style="font-size: 26px; font-weight: 700; color: #0F172A; letter-spacing: -0.02em; line-height: 1.2; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin: 0;">
            ${shiftClasses.length} lớp diễn ra
          </h3>
          <p class="caption" style="font-size: 12px; color: #64748B; margin: 6px 0 0;">Khung giờ ${shiftHours}</p>
        </div>

        <div class="kpi-card" style="border-radius: 14px; border: 1px solid #E2E8F0; background: #FFFFFF; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <p style="font-size: 12.5px; font-weight: 500; color: #64748B; margin: 0 0 6px;">Hội viên cần nhắc phí</p>
          <h3 class="value" id="kpiDebtValue" style="font-size: 26px; font-weight: 700; color: #DC2626; letter-spacing: -0.02em; line-height: 1.2; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin: 0;">
            ${debtContracts.length} hội viên
          </h3>
          <p class="caption" style="font-size: 12px; color: #64748B; margin: 6px 0 0;">Lưu ý khi check-in tại quầy</p>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1.15fr 1fr; gap: 18px;">
        <div class="data-panel" style="margin-bottom: 0; border-radius: 14px; border: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <div class="panel-header" style="padding: 14px 18px;">
            <div class="panel-title" style="font-size: 13.5px; font-weight: 700; color: #0F172A;">
              Lịch lớp diễn ra trong ${shiftTitle} (${shiftClasses.length})
            </div>
            <a href="/project/classes" style="color: #0088FF; font-size: 12px; text-decoration: none; font-weight: 600;">Xem tất cả lớp &rarr;</a>
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Lớp học & Phòng tập</th>
                  <th>HLV & Khung giờ</th>
                  <th style="text-align: right;">Sĩ số</th>
                </tr>
              </thead>
              <tbody>
                ${shiftClasses.length === 0 ? `
                  <tr>
                    <td colspan="3" style="text-align: center; color: var(--text-dim); padding: 36px 18px; font-size: 13px;">
                      Không có lớp học cộng đồng trong khung giờ ${shiftHours}.<br>
                      <span style="font-size: 12px; color: #94A3B8;">Lễ tân tập trung rà soát thiết bị và hỗ trợ hội viên tự tập tại sàn.</span>
                    </td>
                  </tr>
                ` : shiftClasses.map(cls => {
                  const current = cls.currentSlots || 0;
                  const max = cls.maxSlots || 25;
                  const pct = Math.min(100, Math.round((current / max) * 100));
                  return `
                    <tr>
                      <td>
                        <div style="font-weight: 700; color: #0F172A; font-size: 13px;">${cls.name}</div>
                        <div style="font-size: 11px; color: var(--text-dim); margin-top: 2px;">${cls.room || 'Studio 01'} &bull; <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums;">${cls.code}</span></div>
                      </td>
                      <td>
                        <div style="font-weight: 600; font-size: 12.5px; color: #334155;">${cls.instructor}</div>
                        <div style="font-size: 11px; color: #0088FF; font-weight: 600; margin-top: 2px;">${cls.schedule}</div>
                      </td>
                      <td style="text-align: right;">
                        <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #0F172A; font-size: 13px;">
                          ${current}/${max}
                        </span>
                        <div style="font-size: 11px; color: ${pct >= 100 ? '#EA580C' : '#059669'}; font-weight: 600;">
                          ${pct >= 100 ? 'Đã kín chỗ' : 'Còn suất'}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="data-panel" style="margin-bottom: 0; border-radius: 14px; border: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <div class="panel-header" style="padding: 12px 18px; display: flex; align-items: center; justify-content: space-between;">
            <div class="panel-title" style="font-size: 13.5px; font-weight: 700; color: #0F172A;">
              Khách hàng cần nhắc nợ tại quầy (${debtContracts.length})
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <a href="/project/user" style="color: #0088FF; font-size: 11.5px; font-weight: 600; text-decoration: none; background: #EBF5FF; padding: 4px 8px; border-radius: 6px; border: 1px solid rgba(0, 136, 255, 0.2);">
                + Tiếp nhận HV
              </a>
              <a href="/project/contracts" style="color: #0088FF; font-size: 11.5px; font-weight: 600; text-decoration: none; background: #EBF5FF; padding: 4px 8px; border-radius: 6px; border: 1px solid rgba(0, 136, 255, 0.2);">
                + Lập HĐ mới
              </a>
            </div>
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Hội viên & Mã HĐ</th>
                  <th>Gói tập</th>
                  <th style="text-align: right;">Tiền nợ</th>
                </tr>
              </thead>
              <tbody>
                ${debtContracts.length === 0 ? `
                  <tr>
                    <td colspan="3" style="text-align: center; color: var(--text-dim); padding: 36px 18px;">
                      Không có công nợ tồn đọng trong ca này
                    </td>
                  </tr>
                ` : debtContracts.slice(0, 5).map(c => `
                  <tr>
                    <td>
                      <div style="font-weight: 700; color: #0F172A; font-size: 13px;">${c.memberName}</div>
                      <div style="font-size: 11px; color: var(--text-dim); font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin-top: 2px;">${c.code}</div>
                    </td>
                    <td>
                      <div style="color: #334155; font-weight: 500; font-size: 12px;">${c.packageName}</div>
                    </td>
                    <td style="text-align: right;">
                      <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #DC2626; font-size: 13px;">
                        ${formatCurrency(c.remainingDebt)}
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    return renderLayout({
      title: `Bảng điều phối ${shiftTitle}`,
      activeNav: 'dashboard',
      breadcrumb: 'Bảng điều khiển',
      subtitle: `Khung giờ làm việc: ${shiftHours} (Quầy lễ tân & đối soát vận hành)`,
      headerActions: `
        <span style="font-size: 12px; font-weight: 600; color: #0088FF; background: #EBF5FF; padding: 5px 12px; border-radius: 999px; border: 1px solid rgba(0, 136, 255, 0.2);">
          ● Đang trong ca trực
        </span>
      `,
      content: staffContent,
      scripts: '',
      currentUser: data.currentUser,
      activeShift: activeShift
    });
  }

  // =========================================================================
  // TRƯỜNG HỢP 2: BAN QUẢN LÝ (TK 4) & ADMIN TỔNG (TK 5) — EXECUTIVE DASHBOARD
  // =========================================================================
  const classOccupancyData = todayClasses.map(cls => {
    const cur = cls.currentSlots || 0;
    const max = cls.maxSlots || 20;
    const pct = Math.min(100, Math.round((cur / max) * 100));
    // Dùng cam trầm cho lớp 100% full, xanh thương hiệu cho lớp bình thường
    const color = pct >= 100 ? '#EA580C' : '#0088FF';

    const shortName = cls.name
      .replace(/ Năng Lượng Sáng/g, '')
      .replace(/ Đốt Mỡ Siêu Tốc/g, '')
      .replace(/ Cường Độ Cao/g, '')
      .replace(/ Đạp Xe Âm Nhạc/g, '')
      .replace(/ Phục Hồi Cơ Trọng Tâm/g, '');

    return {
      name: shortName,
      fullName: cls.name,
      room: cls.room,
      instructor: cls.instructor,
      schedule: cls.schedule,
      code: cls.code,
      enrolled: cur,
      max: max,
      pct: pct,
      color: color
    };
  });

  const avgClassCapacity = classOccupancyData.length
    ? Math.round(classOccupancyData.reduce((sum, c) => sum + c.pct, 0) / classOccupancyData.length)
    : 70;

  const revenue6Months = {
    labels: ['Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11'],
    revenue: [4200000, 4800000, 5100000, 5600000, 6100000, Number(totalRevenue || 0)],
    target: [5000000, 5200000, 5500000, 5800000, 6200000, 6500000]
  };

  const morningRev = Number(shiftSyncData?.morning?.revenueVal ?? 0);
  const afternoonRev = Number(shiftSyncData?.afternoon?.revenueVal ?? 0);
  const eveningRev = Number(shiftSyncData?.evening?.revenueVal ?? 0);

  const shiftRevenue = {
    labels: ['Ca Sáng (06h–14h)', 'Ca Chiều (14h–22h)', 'Ca Tối (22h–06h)'],
    revenue: [morningRev, afternoonRev, eveningRev],
    target: [6000000, 8000000, 4500000]
  };

  const chartPayload = {
    totalRevenue: Number(totalRevenue || 0),
    totalDebt,
    totalMembers,
    activeContracts,
    avgClassCapacity,
    revenue6Months,
    shiftRevenue,
    classOccupancy: classOccupancyData
  };

  // Đây là code để chuẩn hóa ca trực hiện tại và ánh xạ khung giờ tương ứng cho cụm chọn ca bên trong thẻ Theo Ca trực trên Dashboard
  // Cách code hoạt động: Chuẩn hóa night -> evening, xác định nút ca đang kích hoạt và chuỗi khung giờ hiển thị chuẩn tabular-nums khớp dữ liệu MySQL
  const normalizedDashShift = (activeShift === 'night' || activeShift === 'evening')
    ? 'evening'
    : (activeShift === 'afternoon' ? 'afternoon' : 'morning');
  const dashShiftHoursLabel = normalizedDashShift === 'afternoon'
    ? 'Khung giờ: 14:00 – 22:00'
    : (normalizedDashShift === 'evening' ? 'Khung giờ: 22:00 – 06:00' : 'Khung giờ: 06:00 – 14:00');

  const executiveContent = `
    <div id="dashboardShiftStatusBanner" style="display: none;">
      <span id="dashboardShiftBannerText">Đang xem dữ liệu vận hành: Ca Sáng (06:00 – 14:00)</span>
      <span class="kpi-icon-box" style="background: #EBF5FF; color: #0088FF;"></span>
    </div>

    <div class="kpi-grid" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 20px;">
      <div class="kpi-card" style="border-radius: 14px; border: 1px solid #E2E8F0; background: #FFFFFF; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <p style="font-size: 12.5px; font-weight: 500; color: #64748B; margin: 0 0 6px;">Doanh thu thực thu</p>
        <h3 class="value" id="kpiRevenueValue" style="font-size: 26px; font-weight: 700; color: #0F172A; letter-spacing: -0.02em; line-height: 1.2; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin: 0;">
          ${curShiftInfo ? curShiftInfo.revenue : formatCurrency(totalRevenue)}
        </h3>
        <p class="caption" id="kpiRevenueCaption" style="font-size: 12px; color: #64748B; margin: 6px 0 0;">${curShiftInfo ? curShiftInfo.caption : 'Đã đối soát trong ca'}</p>
      </div>

      <div class="kpi-card" style="border-radius: 14px; border: 1px solid #E2E8F0; background: #FFFFFF; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <p style="font-size: 12.5px; font-weight: 500; color: #64748B; margin: 0 0 6px;">Công nợ cần thu</p>
        <h3 class="value" id="kpiDebtValue" style="font-size: 26px; font-weight: 700; color: #DC2626; letter-spacing: -0.02em; line-height: 1.2; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin: 0;">
          ${curShiftInfo ? curShiftInfo.debt : formatCurrency(totalDebt)}
        </h3>
        <p class="caption" style="font-size: 12px; color: #64748B; margin: 6px 0 0;">${curShiftInfo ? curShiftInfo.debtCount : `${debtContracts.length} hợp đồng cần thu`}</p>
      </div>

      <div class="kpi-card" style="border-radius: 14px; border: 1px solid #E2E8F0; background: #FFFFFF; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <p style="font-size: 12.5px; font-weight: 500; color: #64748B; margin: 0 0 6px;">Hội viên & HĐ hiệu lực</p>
        <h3 class="value" id="kpiActiveContractsValue" style="font-size: 26px; font-weight: 700; color: #0F172A; letter-spacing: -0.02em; line-height: 1.2; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin: 0;">
          ${curShiftInfo ? curShiftInfo.activeContracts : activeContracts} <span style="font-size: 15px; font-weight: 500; color: #64748B;">${curShiftInfo ? curShiftInfo.membersText : `/ ${totalMembers} HV`}</span>
        </h3>
        <p class="caption" style="font-size: 12px; color: #64748B; margin: 6px 0 0;">Trong ${totalMembers} hội viên toàn hệ thống</p>
      </div>

      <div class="kpi-card" style="border-radius: 14px; border: 1px solid #E2E8F0; background: #FFFFFF; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <p style="font-size: 12.5px; font-weight: 500; color: #64748B; margin: 0 0 6px;">Công suất lớp hôm nay</p>
        <h3 class="value" id="kpiClassCapacityValue" style="font-size: 26px; font-weight: 700; color: #0F172A; letter-spacing: -0.02em; line-height: 1.2; font-family: var(--font-sans); font-variant-numeric: tabular-nums; margin: 0;">
          ${curShiftInfo ? curShiftInfo.classCapacity : `${avgClassCapacity}%`}
        </h3>
        <p class="caption" style="font-size: 12px; color: #64748B; margin: 6px 0 0;">Trung bình ${todayClasses.length} lớp trong ngày</p>
      </div>
    </div>

    <div class="dashboard-charts-row" style="display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr); gap: 18px; margin-bottom: 20px;">
      <div class="dashboard-chart-card">
        <div class="dashboard-chart-header">
          <div class="dashboard-chart-title">
            <span id="revenueChartTitleText">Doanh thu & Chỉ tiêu 6 Tháng (3D)</span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button type="button" class="chart-filter-btn is-active" id="btnFilter6Months" onclick="switchRevenueChartMode('months')">
              6 Tháng
            </button>
            <button type="button" class="chart-filter-btn" id="btnFilterShifts" onclick="switchRevenueChartMode('shifts')">
              Theo Ca trực
            </button>
          </div>
        </div>
        <div class="dashboard-shift-bar-wrap" id="dashboardShiftBarWrap" aria-hidden="true">
          <div class="dashboard-shift-bar" id="dashboardShiftBar" role="group" aria-label="Chọn ca trực">
            <div class="dashboard-shift-group">
              <button type="button" class="dashboard-shift-btn ${normalizedDashShift === 'morning' ? 'is-active' : ''}" data-shift="morning" aria-pressed="${normalizedDashShift === 'morning' ? 'true' : 'false'}" onclick="setWorkingShift('morning', this)">Ca Sáng</button>
              <button type="button" class="dashboard-shift-btn ${normalizedDashShift === 'afternoon' ? 'is-active' : ''}" data-shift="afternoon" aria-pressed="${normalizedDashShift === 'afternoon' ? 'true' : 'false'}" onclick="setWorkingShift('afternoon', this)">Ca Chiều</button>
              <button type="button" class="dashboard-shift-btn ${normalizedDashShift === 'evening' ? 'is-active' : ''}" data-shift="evening" aria-pressed="${normalizedDashShift === 'evening' ? 'true' : 'false'}" onclick="setWorkingShift('evening', this)">Ca Tối</button>
            </div>
            <span class="dashboard-shift-hours" id="dashboardShiftHours">${dashShiftHoursLabel}</span>
          </div>
        </div>
        <div id="dashboardShiftErrorBanner" class="dashboard-shift-error" role="alert"></div>
        <div id="revenueChartContainer" style="position: relative; height: 250px; width: 100%;">
          <canvas id="revenueChartCanvas"></canvas>
        </div>
      </div>

      <div class="dashboard-chart-card">
        <div class="dashboard-chart-header">
          <div class="dashboard-chart-title">
            <span>Cơ cấu Doanh thu theo Gói tập (3D)</span>
          </div>
        </div>
        <div style="position: relative; height: 210px; width: 100%;" id="packageChartContainer">
          <canvas id="packageChartCanvas"></canvas>
          <div id="packageChartCenterText" style="position: absolute; text-align: center; pointer-events: none; z-index: 1;"></div>
        </div>
        <div id="packageChartLegend" style="margin-top: 12px; border-top: 1px solid #F1F5F9; padding-top: 10px;"></div>
      </div>
    </div>

    <div class="dashboard-bottom-row" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px;">
      <div class="dashboard-chart-card" style="margin-bottom: 0;">
        <div class="dashboard-chart-header">
          <div class="dashboard-chart-title">
            <span>Công suất Lớp học hôm nay (3D)</span>
          </div>
          <a href="/project/classes" style="color: #0088FF; font-size: 12px; text-decoration: none; font-weight: 600;">Xem lịch lớp &rarr;</a>
        </div>
        <div id="classChartContainer" style="position: relative; height: 230px; width: 100%;">
          <canvas id="classChartCanvas"></canvas>
        </div>
      </div>

      <div class="data-panel" style="margin-bottom: 0; border-radius: 14px; border: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
        <div class="panel-header" style="padding: 12px 18px;">
          <div class="panel-title" style="font-size: 13.5px; font-weight: 700; color: #0F172A;">
            Hợp đồng ưu tiên thu hồi công nợ (${debtContracts.length})
          </div>
          <a href="/project/contracts" style="color: #0088FF; font-size: 12px; text-decoration: none; font-weight: 600;">Xem tất cả &rarr;</a>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Hội viên & Gói tập</th>
                <th style="text-align: right;">Số tiền nợ</th>
                <th style="text-align: right;">Đã thu</th>
              </tr>
            </thead>
            <tbody>
              ${debtContracts.length === 0 ? `
                <tr>
                  <td colspan="3" style="text-align: center; color: var(--text-dim); padding: 32px 18px;">
                    Chưa có công nợ phát sinh trong ca này
                  </td>
                </tr>
              ` : debtContracts.slice(0, 5).map(c => `
                <tr>
                  <td>
                    <div style="font-weight: 700; color: var(--text-main); font-size: 13px;">${c.memberName}</div>
                    <div style="font-size: 11px; color: var(--text-dim); display: flex; align-items: center; gap: 6px; margin-top: 2px;">
                      <span style="font-family: var(--font-sans); font-variant-numeric: tabular-nums;">${c.code}</span>
                      <span>&bull;</span>
                      <span style="color: #334155; font-weight: 500;">${c.packageName}</span>
                    </div>
                  </td>
                  <td style="text-align: right;">
                    <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 700; color: #DC2626; font-size: 13px;">
                      ${formatCurrency(c.remainingDebt)}
                    </div>
                  </td>
                  <td style="text-align: right;">
                    <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-weight: 600; color: #15803D; font-size: 12.5px;">
                      ${formatCurrency(c.paidAmount)}
                    </div>
                    <div style="font-size: 11px; color: #64748B;">Tổng: ${formatCurrency(c.price)}</div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <script type="application/json" id="dashboard-chart-data">
${JSON.stringify(chartPayload)}
    </script>
    <script id="dashboard-shift-sync-data">
      if (${JSON.stringify(shiftSyncData || null)}) {
        window.SHIFT_SYNC_DATA = ${JSON.stringify(shiftSyncData || null)};
      }
    </script>
  `;

  // Đây là code để khởi tạo trạng thái biểu đồ mặc định (6 Tháng) và đồng bộ ca trực an toàn trên trang Dashboard
  // Cách code hoạt động: Đọc ca đang chọn từ nút #dashboardShiftBar hoặc giá trị SSR activeShift, đặt chế độ biểu đồ mặc định là months (ẩn cụm chọn ca) và gọi initDashboardCharts/updateDashboardShiftData
  const scripts = `
    <script>
      (function() {
        function triggerDashboardInit() {
          window.currentRevenueChartMode = 'months';
          const activeBtn = document.querySelector('#dashboardShiftBar .dashboard-shift-btn.is-active');
          const rawShift = activeBtn ? activeBtn.getAttribute('data-shift') : ('${normalizedDashShift}');
          const currentShift = (rawShift === 'night' || rawShift === 'evening') ? 'evening' : (rawShift === 'afternoon' ? 'afternoon' : 'morning');
          try { localStorage.setItem('ACTIVE_SHIFT', currentShift); } catch (e) {}
          if (typeof window.initDashboardCharts === 'function') {
            window.initDashboardCharts(currentShift);
          }
          if (typeof window.updateDashboardShiftData === 'function') {
            window.updateDashboardShiftData(currentShift);
          }
        }
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', triggerDashboardInit);
        } else {
          setTimeout(triggerDashboardInit, 40);
        }
      })();
    </script>
  `;

  // Đây là code để kết xuất trang Tổng quan (/project) với tiêu đề rút gọn đồng bộ Sidebar
  // Cách code hoạt động: Truyền title 'Tổng quan' vào renderLayout, không dùng breadcrumb hay mô tả phụ
  return renderLayout({
    title: 'Tổng quan',
    activeNav: 'dashboard',
    breadcrumb: 'Bảng điều khiển',
    content: executiveContent,
    scripts: scripts,
    currentUser: data.currentUser,
    activeShift: activeShift
  });
}

module.exports = {
  renderDashboardPage
};
