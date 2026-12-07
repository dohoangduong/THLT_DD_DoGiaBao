// 1. Đây là code để tính toán các chỉ số tài chính và vận hành đồng bộ theo ca trực (Shift Metrics Helper)
// 2. Cách code hoạt động: Nhận db, shift ('morning' | 'afternoon' | 'evening' | 'all') và branchCode, tính toán doanh thu thực thu, tiền mặt, ngân hàng, công nợ, số lượng lớp học để đồng bộ 100% giữa Dashboard và Sổ quỹ
// Test case: TC02 - Kế toán khớp 100% từng đồng trên toàn hệ thống
// Test case: TC05 - Dashboard không nhảy số & Biểu đồ 3D sắc nét không chồng chữ

function getShiftMetrics(db, shiftKey = 'morning', branchCode = null) {
  const transactions = db.transactions || [];
  const contracts = db.contracts || [];
  const classes = db.classes || [];
  const users = db.users || [];

  const filteredTx = transactions.filter(t => {
    const matchShift = (shiftKey === 'all') || (t.shift === shiftKey);
    const matchBranch = !branchCode || branchCode === 'all' || (t.branchCode === branchCode);
    return matchShift && matchBranch;
  });

  const cashRevenue = filteredTx
    .filter(t => t.paymentMethod === 'Tiền mặt')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const bankRevenue = filteredTx
    .filter(t => t.paymentMethod === 'Chuyển khoản')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const totalRevenue = cashRevenue + bankRevenue;

  // Tiền mặt đầu ca định mức
  const openingCash = shiftKey === 'evening' ? 2000000 : (shiftKey === 'afternoon' ? 3500000 : 2000000);
  const expectedEndingCash = openingCash + cashRevenue;

  // Nhóm doanh thu động theo gói tập phục vụ Biểu đồ Tròn 3D
  const packageTotals = {};
  filteredTx.forEach(t => {
    const pkg = (t.packageName || 'Gói tập').trim();
    packageTotals[pkg] = (packageTotals[pkg] || 0) + (Number(t.amount) || 0);
  });

  // Sắp xếp giảm dần theo doanh thu để gói có tỷ trọng lớn nhất đứng đầu (được highlight đẹp mắt)
  const sortedPackages = Object.entries(packageTotals).sort((a, b) => b[1] - a[1]);
  const pieColors = ['#0088FF', '#38BDF8', '#0284C7', '#0369A1', '#94A3B8', '#64748B'];
  const pieData = sortedPackages.map(([name, y], idx) => ({
    name,
    y,
    color: pieColors[idx % pieColors.length],
    sliced: idx === 0,
    selected: idx === 0
  }));

  // Lọc lớp học đang hoạt động theo lịch từng buổi (class_schedules) hoặc ca mặc định
  const normalizedShiftKey = shiftKey === 'night' ? 'evening' : shiftKey;
  const shiftClasses = classes.filter(cls => {
    if (cls.isActive === false) return false;
    if (shiftKey === 'all') return true;
    if (Array.isArray(cls.schedules) && cls.schedules.length > 0) {
      return cls.schedules.some(sc => {
        const scShift = sc.shift === 'night' ? 'evening' : sc.shift;
        return sc.isActive !== false && scShift === normalizedShiftKey;
      });
    }
    if ((cls.shift === 'night' ? 'evening' : cls.shift) === normalizedShiftKey) return true;
    const time = (cls.schedule || cls.timeSlot || '');
    if (shiftKey === 'morning') return time.includes('06:') || time.includes('07:') || time.includes('08:') || time.includes('09:') || time.includes('10:') || time.includes('11:') || time.includes('12:') || time.includes('13:');
    if (shiftKey === 'afternoon') return time.includes('14:') || time.includes('15:') || time.includes('16:') || time.includes('17:') || time.includes('18:') || time.includes('19:') || time.includes('20:') || time.includes('21:');
    if (shiftKey === 'evening' || shiftKey === 'night') return time.includes('22:') || time.includes('23:') || time.includes('00:') || time.includes('01:') || time.includes('05:');
    return false;
  }).map(cls => {
    const enrolled = Number(cls.enrolled ?? cls.currentSlots ?? cls.currentStudents ?? cls.booked ?? 0);
    const max = Number(cls.capacity ?? cls.maxSlots ?? cls.maxStudents ?? 20);
    const val = max > 0 ? Math.round((enrolled / max) * 100) : 0;
    return {
      ...cls,
      enrolled,
      max,
      val
    };
  });

  // Hợp đồng nợ & đang hiệu lực
  const debtContracts = contracts.filter(c => (Number(c.remainingDebt) || 0) > 0 && String(c.status || '').toUpperCase() !== 'CANCELLED' && String(c.status || '').toUpperCase() !== 'UPGRADED');
  const totalDebt = debtContracts.reduce((sum, c) => sum + (Number(c.remainingDebt) || 0), 0);
  const activeContracts = contracts.filter(c => String(c.status || '').toUpperCase() === 'ACTIVE').length;
  const totalMembers = users.length; // Thống nhất 100% giữa SSR và Client JS

  return {
    shift: shiftKey,
    totalRevenue,
    cashRevenue,
    bankRevenue,
    openingCash,
    expectedEndingCash,
    transactionCount: filteredTx.length,
    shiftClasses,
    debtContracts,
    totalDebt,
    activeContracts,
    totalMembers,
    pieData,
    filteredTx
  };
}

function buildDynamicShiftSyncData(db) {
  const shifts = ['morning', 'afternoon', 'evening'];
  const banners = {
    morning: 'Đang xem dữ liệu vận hành: Ca Sáng (06:00 – 14:00)',
    afternoon: 'Đang xem dữ liệu vận hành: Ca Chiều (14:00 – 22:00)',
    evening: 'Đang xem dữ liệu vận hành: Ca Tối (22:00 – 06:00)'
  };
  const captions = {
    morning: 'Đã đối soát trong Ca Sáng',
    afternoon: 'Đã đối soát trong Ca Chiều',
    evening: 'Đã đối soát trong Ca Tối'
  };

  const syncData = {};
  shifts.forEach(s => {
    const m = getShiftMetrics(db, s);
    let avgCap = '0%';
    let classCaption = 'Không có lớp học nhóm';
    if (m.shiftClasses.length > 0) {
      const avgNum = Math.round(m.shiftClasses.reduce((sum, c) => sum + c.val, 0) / m.shiftClasses.length);
      avgCap = avgNum + '%';
      classCaption = 'Trung bình ' + m.shiftClasses.length + ' lớp trong ca';
    } else if (s === 'evening') {
      avgCap = '0%';
      classCaption = 'Ca đêm - Bảo trì thiết bị';
    }

    syncData[s] = {
      banner: banners[s],
      revenue: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(m.totalRevenue),
      revenueVal: m.totalRevenue,
      debt: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(m.totalDebt),
      debtVal: m.totalDebt,
      debtCount: m.debtContracts.length + ' hợp đồng cần thu',
      activeContracts: String(m.activeContracts),
      membersText: '/ ' + m.totalMembers + ' HV',
      classCapacity: avgCap,
      classCaption: classCaption,
      caption: captions[s],
      pieData: m.pieData,
      classes: m.shiftClasses.map(c => ({
        name: c.name,
        val: c.val,
        enrolled: c.enrolled,
        max: c.max
      })),
      debts: m.debtContracts.map(c => ({
        name: c.memberName || 'Hội viên',
        code: c.contractCode || c.code || c.id,
        pkg: c.packageName || 'Gói tập',
        debt: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(c.remainingDebt || 0),
        paid: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(c.paidAmount || 0),
        total: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(c.price || 0)
      }))
    };
  });

  syncData.night = syncData.evening;
  return syncData;
}

module.exports = {
  getShiftMetrics,
  buildDynamicShiftSyncData
};
