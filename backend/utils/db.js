// Đây là code để quản lý toàn bộ tầng truy vấn và giao dịch MySQL (XAMPP gays_station_db) duy nhất cho hệ thống Node.js
// Cách code hoạt động: Sử dụng mysql2/promise Pool thực hiện SELECT đồng bộ sang định dạng đối tượng chuẩn cho Web Quản trị (/project/*), API (/api/*) và App Hội viên (/home), đồng thời bọc mọi thao tác ghi trong BEGIN/COMMIT/ROLLBACK bảo toàn ràng buộc khóa ngoại

const {
  getPool,
  formatMysqlError,
  isMysqlConnectionError,
  hashPasswordDeterministic,
  hashPasswordRandom,
  hashPasswordBcrypt,
  verifyPasswordHash,
  verifyPasswordHashAsync
} = require('../config/mysql');
const {
  toSqlDate,
  toSqlTime,
  toSqlDateTime,
  parseClassSchedules
} = require('../database/seed_mysql');

// Đây là code để format đối tượng Date sang chuỗi ngày Việt Nam dd/mm/yyyy
// Cách code hoạt động: Đệm số 0 cho ngày và tháng thành định dạng 2 chữ số
function formatDateVi(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// Đây là code để format đối tượng Date sang chuỗi giờ hh:mm:ss
// Cách code hoạt động: Lấy giờ, phút, giây dạng 24h có đệm số 0
function formatTime24(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// Đây là code để xác định ca trực hiện tại từ giờ trong ngày
// Cách code hoạt động: 06:00-13:59 -> morning, 14:00-21:59 -> afternoon, còn lại -> evening
function detectShiftFromDate(d = new Date()) {
  const h = d.getHours();
  if (h >= 14 && h < 22) {
    return { shift: 'afternoon', shiftName: 'Ca Chiều (14:00 – 22:00)' };
  }
  if (h >= 22 || h < 6) {
    return { shift: 'evening', shiftName: 'Ca Tối (22:00 – 06:00)' };
  }
  return { shift: 'morning', shiftName: 'Ca Sáng (06:00 – 14:00)' };
}

// Đây là code để chuẩn hóa mã ca trực thống nhất trên toàn hệ thống Sổ quỹ & Giao ca
// Cách code hoạt động: Quy đổi bí danh night về evening và giữ nguyên morning, afternoon, evening, all
function normalizeHandoverShift(shift) {
  const raw = String(shift || 'morning').trim().toLowerCase();
  if (raw === 'night' || raw === 'evening') return 'evening';
  if (raw === 'afternoon') return 'afternoon';
  if (raw === 'all') return 'all';
  return 'morning';
}

// Đây là code để lấy nhãn khung giờ chuẩn cho 3 ca trực đồng bộ với Header
// Cách code hoạt động: Ánh xạ morning/afternoon/evening/all sang tên ca kèm khung giờ cố định
function getStandardShiftName(shift) {
  const norm = normalizeHandoverShift(shift);
  if (norm === 'afternoon') return 'Ca Chiều (14:00 – 22:00)';
  if (norm === 'evening') return 'Ca Tối (22:00 – 06:00)';
  if (norm === 'all') return 'Tất cả ca trực';
  return 'Ca Sáng (06:00 – 14:00)';
}

// Đây là code để chuẩn hóa định dạng ngày dd/mm/yyyy từ nhiều kiểu chuỗi đầu vào
// Cách code hoạt động: Chấp nhận cả dd/mm/yyyy và yyyy-mm-dd, trả về chuỗi dd/mm/yyyy hoặc fallback
function normalizeDateDisplayVi(value, fallback = '24/11/2026') {
  if (!value) return fallback;
  const str = String(value).trim();
  const dmy = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmy) {
    return `${dmy[1].padStart(2, '0')}/${dmy[2].padStart(2, '0')}/${dmy[3]}`;
  }
  const ymd = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (ymd) {
    return `${ymd[3].padStart(2, '0')}/${ymd[2].padStart(2, '0')}/${ymd[1]}`;
  }
  return fallback;
}

// Đây là code để chuẩn hóa thời gian chốt ca về định dạng HH:MM - DD/MM/YYYY
// Cách code hoạt động: Loại bỏ lỗi dư khoảng trắng giữa phút và giây (như 06:24 09 - 24/11/2026) hoặc đảo ngược ngày giờ cũ (23/11/2026 22:05)
function formatHandoverTimestamp(rawTs, fallbackDate = '24/11/2026') {
  const cleanFallback = normalizeDateDisplayVi(fallbackDate, '24/11/2026');
  if (!rawTs) return `00:00 - ${cleanFallback}`;
  const str = String(rawTs).trim();

  const dmyMatch = str.match(/(\d{1,2}\/\d{1,2}\/\d{4})/);
  const ymdMatch = str.match(/(\d{4}-\d{1,2}-\d{1,2})/);
  const datePart = dmyMatch
    ? normalizeDateDisplayVi(dmyMatch[1], cleanFallback)
    : (ymdMatch ? normalizeDateDisplayVi(ymdMatch[1], cleanFallback) : cleanFallback);

  const timeMatch = str.match(/(\d{1,2}):(\d{2})(?:[:\s]\d{2})?/);
  if (timeMatch) {
    const hh = timeMatch[1].padStart(2, '0');
    const mm = timeMatch[2].padStart(2, '0');
    return `${hh}:${mm} - ${datePart}`;
  }
  return `00:00 - ${datePart}`;
}

// Đây là code để chuẩn hóa cách hiển thị tên người giao ca theo văn phong tự nhiên
// Cách code hoạt động: Thay thế các cụm từ máy móc (Đối soát thay / Đề xuất thay) thành Trực thay
function normalizeHandoverStaffName(name) {
  const raw = String(name || '').trim();
  if (!raw) return 'Nhân viên ca';
  return raw
    .replace(/Đối soát thay/gi, 'Trực thay')
    .replace(/Đề xuất thay/gi, 'Trực thay');
}

// Đây là code để chuẩn hóa nhãn trạng thái biên bản giao ca
// Cách code hoạt động: Quy nhất trạng thái đã hoàn tất chốt sổ thành Đã chốt & Giao ca
function normalizeHandoverStatus(status) {
  const raw = String(status || '').trim();
  if (!raw || raw === 'Đã chốt & Bàn giao' || raw === 'Đã chốt & Giao ca') {
    return 'Đã chốt & Giao ca';
  }
  return raw;
}

// Đây là code để cộng hoặc trừ số ngày trên chuỗi ngày SQL yyyy-mm-dd không bị lệch múi giờ
// Cách code hoạt động: Sử dụng Date.UTC theo ngày dương lịch để trả về chuỗi yyyy-mm-dd chính xác
function addDaysToSqlDate(sqlDate, days) {
  const m = String(sqlDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return sqlDate;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + Number(days || 0)));
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

// Đây là code để chuẩn hóa mảng giao dịch hiển thị đồng nhất trên Bảng nhật ký, Modal và Bản in A4
// Cách code hoạt động: Đồng bộ hóa khóa id/code, time, memberName, packageName, description, paymentMethod và amount
function normalizeHandoverTransactions(list = []) {
  if (!Array.isArray(list)) return [];
  return list.map((t) => ({
    id: t.id || t.code || t.transactionCode || '',
    code: t.code || t.id || t.transactionCode || '',
    time: String(t.time || t.transactionTime || '08:00:00').slice(0, 8),
    date: t.date || t.dateDisplay || '',
    branchId: t.branchId || '',
    branchCode: t.branchCode || '',
    branch: t.branch || t.branchName || '',
    shift: normalizeHandoverShift(t.shift),
    shiftName: getStandardShiftName(t.shift),
    member: t.member || t.memberName || 'Hội viên',
    memberName: t.memberName || t.member || 'Hội viên',
    memberCode: t.memberCode || '',
    packageName: t.packageName || 'Gói tập',
    description: t.description || 'Thu phí dịch vụ',
    paymentMethod: t.paymentMethod === 'Chuyển khoản' ? 'Chuyển khoản' : 'Tiền mặt',
    amount: Number(t.amount || 0),
    cashier: t.cashier || t.cashierName || ''
  }));
}

// Đây là code để lọc danh sách giao dịch chính xác theo Chi nhánh, Ngày nghiệp vụ và Ca trực
// Cách code hoạt động: Khớp chặt chẽ branch_id/branch_code (không fallback về CS01), tách riêng giao dịch Ca Tối qua nửa đêm (00:00-05:59 hôm sau thuộc Ca Tối hôm trước)
function filterShiftTransactionsForDate(transactions = [], { branchId = '', branchCode = '', branchName = '', dateDisplay = '', shift = 'morning' } = {}) {
  const normTargetShift = normalizeHandoverShift(shift);
  const targetSqlDate = dateDisplay ? toSqlDate(dateDisplay, '') : '';
  const nextSqlDate = targetSqlDate ? addDaysToSqlDate(targetSqlDate, 1) : '';
  const isAllBranches = !branchCode || branchCode === 'all' || branchId === 'all';

  return (transactions || []).filter((tx) => {
    if (!isAllBranches) {
      if (branchId && tx.branchId) {
        if (tx.branchId !== branchId) return false;
      } else {
        const matchCode = branchCode && tx.branchCode === branchCode;
        const matchName = branchName && tx.branch === branchName;
        if (!matchCode && !matchName) return false;
      }
    }

    const txShift = normalizeHandoverShift(tx.shift);
    if (normTargetShift !== 'all' && txShift !== normTargetShift) {
      return false;
    }

    if (!targetSqlDate) return true;

    const txSqlDate = toSqlDate(tx.date || tx.timestamp, '');
    const txHour = parseInt(String(tx.time || '08:00:00').split(':')[0], 10);

    if (txShift === 'evening') {
      const sameDayEvening = txSqlDate === targetSqlDate && (isNaN(txHour) || txHour >= 18);
      const nextDayAfterMidnight = txSqlDate === nextSqlDate && !isNaN(txHour) && txHour < 6;
      return sameDayEvening || nextDayAfterMidnight;
    }

    return txSqlDate === targetSqlDate;
  });
}

// Đây là code để tự động tính Tiền quỹ đầu ca (1) kế thừa từ biên bản đã chốt liền trước thuộc cùng chi nhánh
// Cách code hoạt động: So sánh theo (ngày, thứ tự ca) nhỏ hơn nghiêm ngặt ca đang xem trong cùng chi nhánh trên MySQL; mặc định 2.000.000 đ nếu chưa có biên bản trước đó
function resolveOpeningCashForShift(handovers = [], { branchId = '', branchCode = '', dateDisplay = '24/11/2026', shift = 'morning' } = {}) {
  if (!branchCode || branchCode === 'all' || branchId === 'all') {
    return { openingCash: 2000000, previousHandover: null };
  }

  const getShiftRank = (s) => {
    const n = normalizeHandoverShift(s);
    if (n === 'morning') return 1;
    if (n === 'afternoon') return 2;
    if (n === 'evening') return 3;
    return 1;
  };

  const targetSqlDate = toSqlDate(dateDisplay || '24/11/2026');
  const targetRank = getShiftRank(shift);

  const sameBranchRecords = (handovers || []).filter((h) => {
    if (branchId && h.branchId) return h.branchId === branchId;
    return h.branchCode === branchCode;
  });

  const priorRecords = sameBranchRecords
    .map((h) => ({
      record: h,
      sqlDate: toSqlDate(h.date, '1970-01-01'),
      rank: getShiftRank(h.shift)
    }))
    .filter((item) => item.sqlDate < targetSqlDate || (item.sqlDate === targetSqlDate && item.rank < targetRank))
    .sort((a, b) => {
      if (a.sqlDate !== b.sqlDate) return b.sqlDate.localeCompare(a.sqlDate);
      if (a.rank !== b.rank) return b.rank - a.rank;
      return String(b.record.createdAt || '').localeCompare(String(a.record.createdAt || ''));
    });

  if (priorRecords.length > 0) {
    const prev = priorRecords[0].record;
    return {
      openingCash: Number(prev.actualEndingCash ?? 2000000),
      previousHandover: prev
    };
  }

  return { openingCash: 2000000, previousHandover: null };
}

// Đây là code để tính số ngày mặc định cho một tên hoặc loại gói tập
// Cách code hoạt động: Dùng để tính ngày hết hạn dự kiến khi tạo hợp đồng từ gói tập
function inferDaysFromPackageName(name, type, fallbackDays) {
  if (fallbackDays) return Number(fallbackDays);
  const lower = String(name || '').toLowerCase();
  if (lower.includes('12 tháng')) return 365;
  if (lower.includes('6 tháng')) return 180;
  if (lower.includes('3 + 1') || lower.includes('3+1') || lower.includes('4 tháng')) return 120;
  if (lower.includes('14 ngày')) return 14;
  if (type === 'service') return 60;
  return 30;
}

// Đây là code để chuẩn hóa cấu trúc quyền lợi JSON (perks_json) và tạo tối đa 3 gạch đầu dòng ngắn gọn phục vụ hiển thị
// Cách code hoạt động: Phân tích perks_json từ MySQL thành 9 trường quyền lợi chuẩn, đồng thời trích xuất danh sách quyền lợi rõ nghĩa không cắt chữ
function parsePerksJson(rawPerksJson, pkgRow = {}) {
  const category = String(pkgRow.category || (pkgRow.type === 'service' ? 'PT' : 'MEMBERSHIP')).toUpperCase();
  const tierLevel = Number(pkgRow.tier_level ?? pkgRow.tierLevel ?? (category === 'MEMBERSHIP' ? 1 : 0));

  let parsed = null;
  if (rawPerksJson && typeof rawPerksJson === 'object') {
    parsed = rawPerksJson;
  } else if (typeof rawPerksJson === 'string' && rawPerksJson.trim()) {
    try {
      parsed = JSON.parse(rawPerksJson);
    } catch (_err) {
      parsed = null;
    }
  }

  const defaults = {
    branch_scope: tierLevel >= 3 ? 'Toàn hệ thống chi nhánh' : (tierLevel === 2 ? 'Toàn bộ khu Lady Zone hệ thống' : '1 chi nhánh đăng ký'),
    access_zones: tierLevel === 4
      ? 'Phòng tập biệt lập giới hạn hội viên & ưu tiên đặt lớp'
      : (tierLevel === 3
          ? 'Toàn bộ khu tập & Studio lớp nhóm'
          : (tierLevel === 2 ? 'Khu tập riêng cho nữ & toàn bộ lớp Yoga / Zumba' : 'Khu máy tiêu chuẩn & khu tạ tự do')),
    towel_free: tierLevel >= 2,
    sauna_access: tierLevel >= 3,
    drink_whey_info: tierLevel === 4 ? 'Miễn phí 10 ly Whey/BCAA mỗi tháng' : 'Nước lọc miễn phí tại quầy',
    locker_type: tierLevel === 4 ? 'Tủ đồ cố định riêng' : (tierLevel === 3 ? 'Tủ đồ VIP khu ưu tiên' : (tierLevel === 2 ? 'Tủ đồ riêng khu vực nữ' : 'Tủ đồ dùng trong ngày')),
    inbody_quota: tierLevel === 4 ? 4 : (tierLevel >= 2 ? 1 : 0),
    guest_pass_quota: tierLevel === 4 ? 4 : (tierLevel === 3 ? 1 : 0),
    freeze_days_max: tierLevel === 4 ? 60 : (tierLevel === 3 ? 30 : (tierLevel === 2 ? 15 : 0)),
    extra_highlights: []
  };

  if (!parsed || typeof parsed !== 'object') {
    return defaults;
  }

  return {
    branch_scope: String(parsed.branch_scope || defaults.branch_scope).trim(),
    access_zones: String(parsed.access_zones || defaults.access_zones).trim(),
    towel_free: Boolean(parsed.towel_free),
    sauna_access: Boolean(parsed.sauna_access),
    drink_whey_info: String(parsed.drink_whey_info || defaults.drink_whey_info).trim(),
    locker_type: String(parsed.locker_type || defaults.locker_type).trim(),
    inbody_quota: Number(parsed.inbody_quota ?? defaults.inbody_quota) || 0,
    guest_pass_quota: Number(parsed.guest_pass_quota ?? defaults.guest_pass_quota) || 0,
    freeze_days_max: Number(parsed.freeze_days_max ?? defaults.freeze_days_max) || 0,
    extra_highlights: Array.isArray(parsed.extra_highlights) ? parsed.extra_highlights.map((x) => String(x || '').trim()).filter(Boolean) : []
  };
}

// Đây là code để chuyển cấu trúc perks_json thành các gạch đầu dòng ngắn gọn, dễ hiểu cho nhân viên tư vấn
// Cách code hoạt động: Sinh danh sách quyền lợi theo từng phân loại MEMBERSHIP / PT / ADDON / COMBO mà không bị cắt chữ đột ngột
function buildStructuredPerksBullets(pkgRow = {}, perksObj = {}) {
  const category = String(pkgRow.category || 'MEMBERSHIP').toUpperCase();
  const unitType = String(pkgRow.unit_type ?? pkgRow.unitType ?? 'DAYS').toUpperCase();
  const totalCredits = Number(pkgRow.total_credits ?? pkgRow.totalCredits ?? 0);
  const bullets = [];

  if (category === 'MEMBERSHIP') {
    if (perksObj.branch_scope) bullets.push(perksObj.branch_scope);
    if (perksObj.access_zones) bullets.push(perksObj.access_zones);
    const amenities = [];
    if (perksObj.sauna_access) amenities.push('Xông hơi khô/ướt');
    if (perksObj.towel_free) amenities.push('Khăn tập miễn phí');
    if (perksObj.inbody_quota > 0) amenities.push(`InBody ${perksObj.inbody_quota} lần/tháng`);
    if (perksObj.guest_pass_quota > 0) amenities.push(`${perksObj.guest_pass_quota} khách mời/tháng`);
    if (perksObj.freeze_days_max > 0) amenities.push(`Bảo lưu ${perksObj.freeze_days_max} ngày`);
    if (amenities.length > 0) {
      bullets.push(amenities.slice(0, 3).join(', '));
    } else if (perksObj.drink_whey_info) {
      bullets.push(perksObj.drink_whey_info);
    }
  } else if (category === 'PT') {
    const ses = Number(pkgRow.session_count ?? pkgRow.sessionCount ?? 0);
    if (ses > 0) bullets.push(`Định mức ${ses} buổi huấn luyện cá nhân`);
    if (Array.isArray(perksObj.extra_highlights) && perksObj.extra_highlights.length > 0) {
      perksObj.extra_highlights.forEach((h) => bullets.push(h));
    }
    if (perksObj.access_zones) bullets.push(perksObj.access_zones);
    if (perksObj.inbody_quota > 0) bullets.push(`Đo chỉ số InBody ${perksObj.inbody_quota} lần`);
  } else if (category === 'ADDON') {
    if (unitType === 'CREDITS' && totalCredits > 0) {
      bullets.push(`Định mức ${totalCredits} lượt sử dụng (trừ từng lượt)`);
    } else {
      const days = Number(pkgRow.duration_days ?? pkgRow.durationDays ?? 30);
      bullets.push(`Sử dụng không giới hạn trong ${days} ngày`);
    }
    if (Array.isArray(perksObj.extra_highlights) && perksObj.extra_highlights.length > 0) {
      perksObj.extra_highlights.forEach((h) => bullets.push(h));
    } else if (perksObj.access_zones) {
      bullets.push(perksObj.access_zones);
    }
    if (perksObj.branch_scope) bullets.push(perksObj.branch_scope);
  } else {
    // COMBO
    if (Array.isArray(perksObj.extra_highlights) && perksObj.extra_highlights.length > 0) {
      perksObj.extra_highlights.forEach((h) => bullets.push(h));
    } else {
      if (perksObj.branch_scope) bullets.push(perksObj.branch_scope);
      if (perksObj.access_zones) bullets.push(perksObj.access_zones);
    }
    if (perksObj.inbody_quota > 0 && bullets.length < 3) {
      bullets.push(`Đo InBody ${perksObj.inbody_quota} lần`);
    }
  }

  const deduped = [...new Set(bullets.filter(Boolean))];
  if (deduped.length === 0 && pkgRow.perks) {
    return String(pkgRow.perks).split(',').map((s) => s.trim()).filter(Boolean);
  }
  return deduped;
}

// Đây là code để ánh xạ mã phân loại và bậc hạng thẻ sang nhãn tiếng Việt chuẩn Clean Light Mode
// Cách code hoạt động: Quy đổi category và tier_level sang tên hiển thị ngắn gọn tự nhiên
function getPackageCategoryLabel(category) {
  const c = String(category || 'MEMBERSHIP').toUpperCase();
  if (c === 'PT') return 'Huấn luyện Cá nhân (PT)';
  if (c === 'ADDON') return 'Dịch vụ & Tiện ích';
  if (c === 'COMBO') return 'Gói Trải nghiệm & Combo';
  return 'Hạng Thẻ Hội Viên';
}

function getPackageTierLabel(tierLevel) {
  const t = Number(tierLevel || 0);
  if (t === 1) return 'Hạng 1 - Standard';
  if (t === 2) return 'Hạng 2 - Lady Zone';
  if (t === 3) return 'Hạng 3 - VIP All-Access';
  if (t === 4) return 'Hạng 4 - Private Centuryon';
  return '';
}

// Đây là code để ánh xạ một bản ghi từ bảng membership_packages sang đối tượng chuẩn dùng chung Admin CMS & API Hội viên
// Cách code hoạt động: Bóc tách category, tierLevel, unitType, totalCredits, perksJson và perksList phục vụ lọc, so sánh 4 hạng thẻ và đăng ký mô-đun
function mapPackageRow(p) {
  const category = String(p.category || (p.type === 'service' ? 'PT' : 'MEMBERSHIP')).toUpperCase();
  const tierLevel = Number(p.tier_level || 0);
  const unitType = String(p.unit_type || (category === 'PT' ? 'SESSIONS' : (category === 'COMBO' ? 'MIXED' : 'DAYS'))).toUpperCase();
  const totalCredits = Number(p.total_credits || 0);
  const perksJson = parsePerksJson(p.perks_json, { ...p, category, tier_level: tierLevel, unit_type: unitType, total_credits: totalCredits });
  const perksList = buildStructuredPerksBullets({ ...p, category, unit_type: unitType, total_credits: totalCredits }, perksJson);

  return {
    id: p.id,
    code: p.code,
    name: p.name,
    type: p.type,
    category,
    categoryLabel: getPackageCategoryLabel(category),
    tierLevel,
    tierLabel: getPackageTierLabel(tierLevel),
    unitType,
    totalCredits,
    price: Number(p.price || 0),
    durationDays: p.duration_days !== null && p.duration_days !== undefined ? Number(p.duration_days) : null,
    sessionCount: p.session_count !== null && p.session_count !== undefined ? Number(p.session_count) : null,
    durationText: p.duration_text,
    timeSlot: p.time_slot || '00:00 - 23:59',
    perks: p.perks || perksList.join(', '),
    perksJson,
    perksList,
    trainingBranchDesc: p.training_branch_desc || '',
    isActive: Boolean(p.is_active)
  };
}

// Đây là code để tính toán số ngày đã sử dụng và số ngày còn lại theo lịch thực tế cho từng hợp đồng
// Cách code hoạt động: Đối chiếu end_date/start_date với ngày hiện tại giúp logic nâng hạng giữa kỳ (> 5 ngày) và gia hạn cuối kỳ (<= 5 ngày) luôn chính xác
function computeContractLifecycle(contractRow, pkgMeta = null) {
  const statusUpper = String(contractRow.status || 'ACTIVE').toUpperCase();
  const startDt = contractRow.start_date ? new Date(contractRow.start_date) : parseDateStrict(contractRow.start_date_display);
  const endDt = contractRow.end_date ? new Date(contractRow.end_date) : parseDateStrict(contractRow.end_date_display);
  const todayMid = new Date();
  todayMid.setHours(0, 0, 0, 0);

  let totalDays = contractRow.total_days !== null && contractRow.total_days !== undefined ? Number(contractRow.total_days) : null;
  if (!totalDays && startDt && endDt) {
    const sMid = new Date(startDt); sMid.setHours(0, 0, 0, 0);
    const eMid = new Date(endDt); eMid.setHours(0, 0, 0, 0);
    totalDays = Math.max(1, Math.round((eMid - sMid) / 86400000));
  }

  let workedDays = Number(contractRow.worked_days || 0);
  let remainingDays = Number(contractRow.remaining_days || 0);

  if (statusUpper === 'UPGRADED' || statusUpper === 'CANCELLED') {
    remainingDays = 0;
  } else if (endDt && totalDays && contractRow.type !== 'service') {
    const eMid = new Date(endDt); eMid.setHours(0, 0, 0, 0);
    const rawRemaining = Math.max(0, Math.round((eMid - todayMid) / 86400000));
    remainingDays = Math.min(totalDays, rawRemaining);
    workedDays = Math.max(0, Math.min(totalDays, totalDays - remainingDays));
  }

  return {
    id: contractRow.id,
    code: contractRow.code,
    memberId: contractRow.member_id,
    memberName: contractRow.member_name,
    packageId: contractRow.package_id || (pkgMeta ? pkgMeta.id : null),
    packageName: contractRow.package_name,
    category: pkgMeta ? pkgMeta.category : (contractRow.type === 'service' ? 'PT' : 'MEMBERSHIP'),
    tierLevel: pkgMeta ? Number(pkgMeta.tierLevel || 0) : (contractRow.type === 'service' ? 0 : 1),
    tierLabel: pkgMeta ? pkgMeta.tierLabel : '',
    perksJson: pkgMeta ? pkgMeta.perksJson : null,
    perksList: pkgMeta ? pkgMeta.perksList : [],
    type: contractRow.type,
    parentContractId: contractRow.parent_contract_id || null,
    upgradeCreditAmount: Number(contractRow.upgrade_credit_amount || 0),
    netPayableAmount: Number(contractRow.net_payable_amount || contractRow.paid_amount || 0),
    upgradedAt: contractRow.upgraded_at ? new Date(contractRow.upgraded_at).toISOString() : null,
    upgradedEndDate: contractRow.upgraded_end_date_display || null,
    price: Number(contractRow.total_price || 0),
    paidAmount: Number(contractRow.paid_amount || 0),
    remainingDebt: Number(contractRow.remaining_debt || 0),
    startDate: contractRow.start_date_display,
    endDate: contractRow.end_date_display,
    totalDays,
    workedDays,
    remainingDays,
    totalSessions: contractRow.total_sessions,
    workedSessions: contractRow.worked_sessions,
    remainingSessions: contractRow.remaining_sessions,
    branchId: contractRow.branch_id,
    branchCode: contractRow.branch_code,
    branch: contractRow.branch_name,
    shift: contractRow.shift,
    status: statusUpper,
    statusCode: statusUpper
  };
}

// Đây là code để thực thi một khối lệnh SQL trong giao dịch MySQL an toàn (BEGIN / COMMIT / ROLLBACK)
// Cách code hoạt động: Mượn 1 connection từ Pool, gọi beginTransaction(), chạy callback async, commit nếu thành công hoặc rollback ngay lập tức nếu có bất kỳ lỗi nào
async function withTransaction(workFn) {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await workFn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => { });
    throw err;
  } finally {
    conn.release();
  }
}

// Đây là code để tạo thông báo lỗi nghiệp vụ có gắn tên trường dữ liệu (field) và mã HTTP
// Cách code hoạt động: Gắn statusCode và field vào Error để lớp API trả về JSON thống nhất
function createFieldError(statusCode, field, message, code = 'VALIDATION_ERROR') {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.field = field || null;
  err.code = code;
  return err;
}

// Đây là code để chuẩn hóa lỗi MySQL phát sinh trong thao tác CRUD thành lỗi phản hồi cho người dùng
// Cách code hoạt động: Phân biệt lỗi kết nối XAMPP (503), lỗi khóa ngoại ER_NO_REFERENCED_ROW / ER_ROW_IS_REFERENCED (400), trùng mã ER_DUP_ENTRY (400)
function normalizeRepoError(err, fallbackField = null) {
  if (err && err.statusCode) return err;
  if (isMysqlConnectionError(err)) {
    const wrapped = new Error(formatMysqlError(err));
    wrapped.statusCode = 503;
    wrapped.code = err.code || 'MYSQL_CONNECTION_ERROR';
    return wrapped;
  }
  const code = String(err?.code || '');
  if (code === 'ER_NO_REFERENCED_ROW_2' || code === 'ER_NO_REFERENCED_ROW') {
    return createFieldError(
      400,
      fallbackField || 'referenceId',
      'Dữ liệu tham chiếu không tồn tại trong Cơ sở dữ liệu MySQL (đã hoàn tác giao dịch an toàn).',
      code
    );
  }
  if (code === 'ER_ROW_IS_REFERENCED_2' || code === 'ER_ROW_IS_REFERENCED') {
    return createFieldError(
      400,
      fallbackField || 'id',
      'Không thể xóa bản ghi vì đang được tham chiếu ở bảng khác trong MySQL (đã hoàn tác giao dịch an toàn).',
      code
    );
  }
  if (code === 'ER_DUP_ENTRY') {
    return createFieldError(
      400,
      fallbackField || 'code',
      'Mã định danh hoặc số điện thoại này đã tồn tại trong Cơ sở dữ liệu MySQL!',
      code
    );
  }
  return err;
}

// Đây là code để chuẩn hóa số điện thoại hội viên về dạng chuỗi số chuẩn 0xxxxxxxxx không dấu cách
// Cách code hoạt động: Loại bỏ khoảng trắng, dấu chấm, dấu gạch nối, dấu ngoặc và chuyển tiền tố +84/84 (từ 11 số trở lên) sang đầu 0
function normalizeMemberPhone(rawPhone) {
  let digits = String(rawPhone === undefined || rawPhone === null ? '' : rawPhone)
    .trim()
    .replace(/[\s.\-()]/g, '');
  if (digits.startsWith('+84')) {
    digits = '0' + digits.slice(3);
  } else if (digits.startsWith('84') && digits.length >= 11) {
    digits = '0' + digits.slice(2);
  }
  return digits;
}

const SQL_NORMALIZED_PHONE_EXPR = "REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone_number, ' ', ''), '.', ''), '-', ''), '(', ''), ')', '')";
const SQL_NORMALIZED_SECONDARY_PHONE_EXPR = "REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(COALESCE(secondary_phone, ''), ' ', ''), '.', ''), '-', ''), '(', ''), ')', '')";

// Đây là code để tạo danh sách biến thể số điện thoại phục vụ so khớp chính xác trong MySQL
// Cách code hoạt động: Tạo mảng [0xxxxxxxxx, +84xxxxxxxxx] từ số đã chuẩn hóa để truy vấn IN (?, ?) không phân biệt cách nhập
function buildPhoneMatchCandidates(cleanPhone) {
  const norm = normalizeMemberPhone(cleanPhone);
  const alt = norm.startsWith('0') ? '+84' + norm.slice(1) : norm;
  return [norm, alt];
}

// Đây là code để kiểm tra định dạng Email tùy chọn cho hồ sơ hội viên tại quầy và kích hoạt App
// Cách code hoạt động: Cho phép rỗng khi tạo tại quầy, nếu có nhập thì kiểm tra đúng cú pháp email tiêu chuẩn
function validateOptionalEmail(rawEmail) {
  const cleanEmail = String(rawEmail === undefined || rawEmail === null ? '' : rawEmail).trim();
  if (!cleanEmail) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw createFieldError(400, 'email', 'Email không đúng định dạng (ví dụ: example@domain.com)', 'INVALID_EMAIL');
  }
  return cleanEmail;
}

// Đây là code để ánh xạ một bản ghi từ bảng members MySQL sang đối tượng chuẩn của API và Admin CMS
// Cách code hoạt động: Chuẩn hóa trường hasAppAccount, appActivatedAt và không bao giờ trả password_hash ra ngoài API
function mapMemberRow(u) {
  return {
    id: u.id,
    memberId: u.member_code,
    sourceMemberId: u.source_member_id,
    oldMemberId: u.old_member_id,
    fullName: u.full_name,
    role: u.role,
    phoneNumber: u.phone_number,
    secondaryPhone: u.secondary_phone || '',
    email: u.email || '',
    gender: u.gender,
    birthDate: u.birth_date_display || '01/01/2000',
    idCard: u.id_card || '',
    height: u.height_cm,
    weight: u.weight_kg !== null ? Number(u.weight_kg) : 52,
    address: u.address || '',
    branchId: u.branch_id,
    branch: u.branch_name,
    points: Number(u.points || 0),
    hasAppAccount: Number(u.has_app_account) === 1 && Boolean(u.password_hash && String(u.password_hash).trim()),
    appActivatedAt: u.app_activated_at ? new Date(u.app_activated_at).toISOString() : null,
    status: u.status,
    joinedDate: u.joined_date_display || '05/10/2026',
    dependents: u.dependents || 'Chưa có người phụ thuộc',
    isPrimary: Boolean(u.is_primary)
  };
}

// Đây là code để tìm chính xác chi nhánh được hội viên chọn trong bảng branches (không fallback về chi nhánh mặc định)
// Cách code hoạt động: Đối chiếu trực tiếp theo id, code, short_code hoặc tên chi nhánh chuẩn hóa không phân biệt hoa thường
async function resolveSelectedBranchStrict(conn, branchIdOrCode, branchName) {
  const candidates = [branchIdOrCode, branchName]
    .map((v) => (v === undefined || v === null ? '' : String(v).trim()))
    .filter(Boolean);

  for (const cand of candidates) {
    const [rows] = await conn.query(
      `SELECT id, code, short_code, name
       FROM branches
       WHERE id = ? OR code = ? OR short_code = ? OR LOWER(TRIM(name)) = LOWER(TRIM(?))
       LIMIT 1`,
      [cand, cand, cand, cand]
    );
    if (rows.length > 0) return rows[0];
  }
  return null;
}

// Đây là code để tìm chi nhánh trong bảng branches theo tên, mã hoặc short_code
// Cách code hoạt động: Dùng trong các giao dịch tạo hội viên, hợp đồng, lớp học, lịch hẹn để gắn branch_id hợp lệ
async function resolveBranchRow(conn, branchNameOrCode, branchCodeHint) {
  const cleanName = branchNameOrCode ? String(branchNameOrCode).trim() : '';
  const cleanCode = branchCodeHint ? String(branchCodeHint).trim() : '';
  if (cleanName) {
    const [byName] = await conn.query(
      'SELECT id, code, short_code, name, address, phone, manager FROM branches WHERE name = ? OR id = ? OR code = ? LIMIT 1',
      [cleanName, cleanName, cleanName]
    );
    if (byName.length > 0) return byName[0];
  }
  if (cleanCode) {
    const [byCode] = await conn.query(
      'SELECT id, code, short_code, name, address, phone, manager FROM branches WHERE short_code = ? OR code = ? LIMIT 1',
      [cleanCode, cleanCode]
    );
    if (byCode.length > 0) return byCode[0];
  }
  const [fallback] = await conn.query(
    'SELECT id, code, short_code, name, address, phone, manager FROM branches ORDER BY is_headquarters DESC, id ASC LIMIT 1'
  );
  if (fallback.length === 0) {
    throw createFieldError(400, 'branch', 'Hệ thống chưa có dữ liệu chi nhánh nào trong MySQL.');
  }
  return fallback[0];
}

// Đây là code để tải toàn bộ ảnh chụp dữ liệu thời gian thực từ 14 bảng MySQL của gays_station_db
// Cách code hoạt động: Chạy các câu SELECT song song qua Promise.all và ánh xạ về cùng cấu trúc đối tượng cho Admin CMS và App Hội viên
async function loadDbSnapshot() {
  try {
    const pool = getPool();
    const [
      [branchRows],
      [staffRows],
      [pkgRows],
      [memberRows],
      [contractRows],
      [addonRows],
      [addonLogRows],
      [classRows],
      [scheduleRows],
      [enrollRows],
      [voucherRows],
      [notifRows],
      [bookingRows],
      [checkinRows],
      [txRows],
      [handoverRows]
    ] = await Promise.all([
      pool.query('SELECT * FROM branches ORDER BY is_headquarters DESC, short_code ASC, id ASC'),
      pool.query('SELECT * FROM staff_accounts ORDER BY quick_login_code ASC'),
      pool.query("SELECT * FROM membership_packages ORDER BY FIELD(category, 'MEMBERSHIP', 'PT', 'COMBO', 'ADDON'), tier_level ASC, COALESCE(duration_days, 9999) ASC, price ASC, id ASC"),
      pool.query('SELECT * FROM members ORDER BY is_primary DESC, joined_date DESC, id ASC'),
      pool.query('SELECT * FROM contracts ORDER BY start_date DESC, created_at DESC, id DESC'),
      pool.query('SELECT * FROM member_addons ORDER BY created_at DESC, id DESC'),
      pool.query('SELECT * FROM addon_usage_logs ORDER BY used_at DESC, id DESC LIMIT 500'),
      pool.query('SELECT * FROM classes ORDER BY id ASC'),
      pool.query('SELECT * FROM class_schedules ORDER BY class_id ASC, id ASC'),
      pool.query('SELECT * FROM class_enrollments'),
      pool.query('SELECT * FROM vouchers ORDER BY id ASC'),
      pool.query('SELECT * FROM notifications ORDER BY notified_at DESC, created_at DESC, id ASC'),
      pool.query('SELECT * FROM bookings ORDER BY booking_date DESC, start_time DESC, id ASC'),
      pool.query('SELECT * FROM checkins ORDER BY checkin_date DESC, checkin_time DESC, id ASC'),
      pool.query('SELECT * FROM cash_transactions ORDER BY occurred_at DESC, id ASC'),
      pool.query('SELECT * FROM handover_records ORDER BY recorded_at DESC, handover_date DESC, id DESC')
    ]);

    const branchAddressById = new Map();
    for (const b of branchRows) {
      branchAddressById.set(b.id, b.address || b.name);
    }

    const mappedPackages = pkgRows.map(mapPackageRow);
    const pkgById = new Map();
    const pkgByName = new Map();
    for (const p of mappedPackages) {
      pkgById.set(p.id, p);
      pkgByName.set(String(p.name || '').trim().toLowerCase(), p);
    }

    const mappedContracts = contractRows.map((c) => {
      const pkgMeta = pkgById.get(c.package_id) || pkgByName.get(String(c.package_name || '').trim().toLowerCase()) || null;
      return computeContractLifecycle(c, pkgMeta);
    });

    const addonLogsByAddonId = new Map();
    for (const lg of addonLogRows) {
      if (!addonLogsByAddonId.has(lg.member_addon_id)) addonLogsByAddonId.set(lg.member_addon_id, []);
      addonLogsByAddonId.get(lg.member_addon_id).push({
        id: lg.id,
        memberAddonId: lg.member_addon_id,
        memberId: lg.member_id,
        branchCode: lg.branch_code,
        usedByStaff: lg.used_by_staff,
        note: lg.note || '',
        usedAt: lg.used_at ? formatHandoverTimestamp(`${formatTime24(new Date(lg.used_at))} - ${formatDateVi(new Date(lg.used_at))}`) : ''
      });
    }

    const todayMid = new Date();
    todayMid.setHours(0, 0, 0, 0);
    const mappedMemberAddons = addonRows.map((a) => {
      const startDt = a.start_date ? new Date(a.start_date) : todayMid;
      const endDt = a.end_date ? new Date(a.end_date) : todayMid;
      const eMid = new Date(endDt);
      eMid.setHours(0, 0, 0, 0);
      const totalCredits = Number(a.total_credits || 0);
      const usedCredits = Number(a.used_credits || 0);
      const remainingCredits = a.unit_type === 'CREDITS' ? Math.max(0, totalCredits - usedCredits) : null;
      let statusUpper = String(a.status || 'ACTIVE').toUpperCase();
      if (statusUpper === 'ACTIVE' && eMid < todayMid) {
        statusUpper = 'EXPIRED';
      } else if (a.unit_type === 'CREDITS' && usedCredits >= totalCredits && totalCredits > 0) {
        statusUpper = 'USED_UP';
      }
      return {
        id: a.id,
        memberId: a.member_id,
        contractId: a.contract_id || null,
        packageId: a.package_id || null,
        addonName: a.addon_name,
        branchCode: a.branch_code || 'CS01',
        unitType: String(a.unit_type || 'CREDITS').toUpperCase(),
        startDate: formatDateVi(startDt),
        endDate: formatDateVi(endDt),
        totalCredits,
        usedCredits,
        remainingCredits,
        pricePaid: Number(a.price_paid || 0),
        status: statusUpper,
        logs: addonLogsByAddonId.get(a.id) || []
      };
    });

    const addonsByMemberId = new Map();
    for (const ad of mappedMemberAddons) {
      if (!addonsByMemberId.has(ad.memberId)) addonsByMemberId.set(ad.memberId, []);
      addonsByMemberId.get(ad.memberId).push(ad);
    }

    const activeMembershipByMemberId = new Map();
    for (const ct of mappedContracts) {
      if (ct.status !== 'ACTIVE' || ct.type === 'service') continue;
      const prev = activeMembershipByMemberId.get(ct.memberId);
      if (!prev || Number(ct.tierLevel || 0) > Number(prev.tierLevel || 0) || (Number(ct.tierLevel || 0) === Number(prev.tierLevel || 0) && Number(ct.remainingDays || 0) > Number(prev.remainingDays || 0))) {
        activeMembershipByMemberId.set(ct.memberId, ct);
      }
    }

    const mappedUsers = memberRows.map((u) => {
      const base = mapMemberRow(u);
      const memContract = activeMembershipByMemberId.get(base.id) || null;
      return {
        ...base,
        currentMembership: memContract
          ? {
              contractId: memContract.id,
              contractCode: memContract.code,
              packageId: memContract.packageId,
              packageName: memContract.packageName,
              tierLevel: memContract.tierLevel,
              tierLabel: memContract.tierLabel,
              endDate: memContract.endDate,
              remainingDays: memContract.remainingDays,
              perksJson: memContract.perksJson,
              perksList: memContract.perksList
            }
          : null,
        memberAddons: addonsByMemberId.get(base.id) || []
      };
    });

    const enrolledByClass = new Map();
    for (const er of enrollRows) {
      if (!enrolledByClass.has(er.class_id)) enrolledByClass.set(er.class_id, []);
      enrolledByClass.get(er.class_id).push(er.member_id);
    }

    const dayOrderMap = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7 };
    const schedulesByClass = new Map();
    for (const sc of scheduleRows) {
      if (!schedulesByClass.has(sc.class_id)) schedulesByClass.set(sc.class_id, []);
      schedulesByClass.get(sc.class_id).push({
        id: sc.id,
        classId: sc.class_id,
        branchId: sc.branch_id,
        dayOfWeek: sc.day_of_week,
        dayLabel: sc.day_label,
        startTime: String(sc.start_time || '').slice(0, 5),
        endTime: String(sc.end_time || '').slice(0, 5),
        shift: sc.shift,
        room: sc.room,
        instructor: sc.instructor,
        isActive: Boolean(sc.is_active)
      });
    }
    for (const arr of schedulesByClass.values()) {
      arr.sort((a, b) => ((dayOrderMap[a.dayOfWeek] || 9) - (dayOrderMap[b.dayOfWeek] || 9)) || a.startTime.localeCompare(b.startTime));
    }

    return {
      branchCount: branchRows.length,
      branches: branchRows.map((b) => ({
        id: b.id,
        code: b.code,
        shortCode: b.short_code,
        name: b.name,
        address: b.address,
        phone: b.phone,
        manager: b.manager,
        isHeadquarters: Boolean(b.is_headquarters),
        isActive: Boolean(b.is_active)
      })),
      staffAccounts: staffRows.map((s) => ({
        id: s.id,
        username: s.username,
        quickLoginCode: s.quick_login_code,
        aliases: (() => {
          try { return JSON.parse(s.aliases_json || '[]'); } catch { return []; }
        })(),
        fullName: s.full_name,
        role: s.role,
        roleLabel: s.role_label,
        allowedShifts: String(s.allowed_shifts || 'morning').split(','),
        branchId: s.branch_id,
        branch: s.branch_scope_label,
        avatarText: s.avatar_text
      })),
      users: mappedUsers,
      packages: mappedPackages,
      contracts: mappedContracts,
      memberAddons: mappedMemberAddons,
      addonUsageLogs: addonLogRows,
      classes: classRows.map((c) => {
        // Đây là code để lấy danh sách buổi học thực tế trực tiếp từ bảng class_schedules trong MySQL cho từng lớp học
        // Cách code hoạt động: Đọc trực tiếp mảng schedulesByClass theo class_id mà không tự sinh buổi học giả từ chuỗi mô tả
        const clsSchedules = schedulesByClass.get(c.id) || [];
        const currentSlotsNum = Number(c.current_slots || 0);
        const maxSlotsNum = Number(c.max_slots || 25);
        return {
          id: c.id,
          code: c.code,
          name: c.name,
          instructor: c.instructor,
          room: c.room,
          schedule: c.schedule_summary,
          timeSlot: c.time_slot,
          timeText: c.time_slot,
          shift: c.shift,
          branchId: c.branch_id,
          branch: c.branch_name,
          currentSlots: currentSlotsNum,
          enrolledCount: currentSlotsNum,
          maxSlots: maxSlotsNum,
          isFull: currentSlotsNum >= maxSlotsNum,
          enrolledMembers: enrolledByClass.get(c.id) || [],
          schedules: clsSchedules,
          isActive: Boolean(c.is_active)
        };
      }),
      vouchers: voucherRows.map((v) => ({
        id: v.id,
        code: v.code,
        title: v.title,
        discountType: v.discount_type,
        discountValue: Number(v.discount_value || 0),
        minOrderAmount: Number(v.min_order_amount || 0),
        expiryDate: v.expiry_date_display,
        remainingQuantity: Number(v.remaining_quantity || 0),
        description: v.description || '',
        isActive: Boolean(v.is_active)
      })),
      notifications: notifRows.map((n) => ({
        id: n.id,
        category: n.category,
        title: n.title,
        content: n.content,
        target: n.target,
        targetMemberId: n.target_member_id,
        time: n.time_display,
        isRead: Boolean(n.is_read)
      })),
      bookings: bookingRows.map((bk) => ({
        id: bk.id,
        memberId: bk.member_id,
        memberName: bk.member_name,
        branchId: bk.branch_id,
        branch: bk.branch_name,
        type: bk.type,
        title: bk.title,
        date: bk.date_display,
        startTime: String(bk.start_time || '').slice(0, 5),
        notes: bk.notes || '',
        status: bk.status
      })),
      checkins: checkinRows.map((chk) => ({
        id: chk.id,
        memberId: chk.member_id,
        memberName: chk.member_name,
        branchId: chk.branch_id,
        branch: chk.branch_name,
        date: chk.date_display,
        time: String(chk.checkin_time || '').slice(0, 5),
        type: chk.type
      })),
      transactions: txRows.map((t) => ({
        id: t.id,
        code: t.transaction_code,
        timestamp: t.occurred_at ? toSqlDateTime(t.occurred_at instanceof Date ? `${t.occurred_at.toISOString().slice(0, 10)} ${t.occurred_at.toTimeString().slice(0, 8)}` : String(t.occurred_at)) : `${t.transaction_date} ${t.transaction_time}`,
        time: String(t.transaction_time || '').slice(0, 8),
        date: t.date_display,
        branchId: t.branch_id,
        branchCode: t.branch_code,
        branch: t.branch_name,
        shift: normalizeHandoverShift(t.shift),
        shiftName: getStandardShiftName(t.shift),
        member: t.member_name,
        memberName: t.member_name,
        memberCode: t.member_code || t.member_id || '',
        contractId: t.contract_id,
        packageId: t.package_id,
        packageName: t.package_name || 'Gói tập',
        description: t.description,
        paymentMethod: t.payment_method,
        amount: Number(t.amount || 0),
        cashier: t.cashier_name,
        handoverId: t.handover_id || null
      })),
      // Đây là code để ánh xạ danh sách biên bản giao ca từ MySQL sang chuẩn hiển thị thống nhất
      // Cách code hoạt động: Chuẩn hóa ca trực, thời gian chốt HH:MM - DD/MM/YYYY, tên người giao ca và danh sách giao dịch chi tiết kèm địa chỉ chi nhánh
      handovers: handoverRows.map((h) => {
        let parsedSnap = [];
        try {
          parsedSnap = JSON.parse(h.transactions_snapshot || '[]');
        } catch (_err) {
          parsedSnap = [];
        }
        return {
          id: h.id,
          handoverCode: h.handover_code,
          createdAt: h.recorded_at ? new Date(h.recorded_at).toISOString() : new Date().toISOString(),
          timestamp: formatHandoverTimestamp(h.timestamp_display, h.date_display),
          date: h.date_display,
          branchId: h.branch_id,
          branchCode: h.branch_code,
          branch: h.branch_name,
          branchAddress: branchAddressById.get(h.branch_id) || h.branch_name,
          shift: normalizeHandoverShift(h.shift),
          shiftName: getStandardShiftName(h.shift),
          openingCash: Number(h.opening_cash || 0),
          totalCashInShift: Number(h.total_cash_in_shift || 0),
          totalBankInShift: Number(h.total_bank_in_shift || 0),
          expectedEndingCash: Number(h.expected_ending_cash || 0),
          actualEndingCash: Number(h.actual_ending_cash || 0),
          difference: Number(h.difference || 0),
          notes: h.notes || '',
          handoverStaff: normalizeHandoverStaffName(h.handover_staff_name),
          receivingStaff: h.receiving_staff_name,
          status: normalizeHandoverStatus(h.status),
          transactions: normalizeHandoverTransactions(parsedSnap)
        };
      })
    };
  } catch (err) {
    throw normalizeRepoError(err);
  }
}

// Đây là code để lọc danh sách hội viên trực tiếp từ MySQL phục vụ GET /api/users
// Cách code hoạt động: Nạp snapshot từ MySQL và lọc theo q, status, role
async function listMembers(filters = {}) {
  const db = await loadDbSnapshot();
  let users = db.users;
  const { q, status, role } = filters;
  if (q) {
    const keyword = String(q).toLowerCase().trim();
    users = users.filter((u) =>
      (u.fullName && u.fullName.toLowerCase().includes(keyword)) ||
      (u.phoneNumber && u.phoneNumber.includes(keyword)) ||
      (u.email && u.email.toLowerCase().includes(keyword)) ||
      (u.memberId && u.memberId.toLowerCase().includes(keyword))
    );
  }
  if (status) users = users.filter((u) => u.status === status);
  if (role) users = users.filter((u) => u.role === role);
  return users;
}

// Đây là code để tìm một hội viên duy nhất theo ID hoặc member_code từ MySQL
// Cách code hoạt động: Dùng cho GET /api/users/:id và khôi phục phiên hội viên
async function getMemberById(idOrCode) {
  const db = await loadDbSnapshot();
  return db.users.find((u) => u.id === idOrCode || u.memberId === idOrCode) || null;
}

// Đây là code để thêm mới một hồ sơ hội viên tại quầy vào bảng members trong giao dịch MySQL
// Cách code hoạt động: Kiểm tra SĐT chuẩn hóa không trùng, Email tùy chọn không trùng (nếu có nhập), tạo hồ sơ quầy với password_hash = NULL và has_app_account = 0 để hội viên tự kích hoạt trên App sau
async function createMemberTx(payload) {
  const { fullName, phoneNumber, email, branch, gender, birthDate, idCard, height, weight, address, role, secondaryPhone, dependents } = payload;

  if (!fullName || !String(fullName).trim()) {
    throw createFieldError(400, 'fullName', 'Vui lòng nhập đầy đủ họ tên hội viên (*)');
  }
  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw createFieldError(400, 'phoneNumber', 'Vui lòng nhập số điện thoại (*)');
  }
  const cleanPhone = normalizeMemberPhone(phoneNumber);
  if (cleanPhone.length < 10 || cleanPhone.length > 11 || !/^\d+$/.test(cleanPhone)) {
    throw createFieldError(400, 'phoneNumber', 'Số điện thoại phải gồm 10 đến 11 chữ số hợp lệ!');
  }
  const cleanEmail = validateOptionalEmail(email);
  if (!branch || !String(branch).trim()) {
    throw createFieldError(400, 'branch', 'Vui lòng chọn chi nhánh phòng tập (*)');
  }

  const numHeight = height !== undefined && height !== '' ? Number(height) : 165;
  const numWeight = weight !== undefined && weight !== '' ? Number(weight) : 52;
  if (isNaN(numHeight) || numHeight < 0) {
    throw createFieldError(400, 'height', 'Chiều cao không được là số âm hoặc ký tự không hợp lệ!');
  }
  if (isNaN(numWeight) || numWeight < 0) {
    throw createFieldError(400, 'weight', 'Cân nặng không được là số âm hoặc ký tự không hợp lệ!');
  }

  try {
    return await withTransaction(async (conn) => {
      const [phoneMinis] = await conn.query(
        `SELECT id FROM members WHERE ${SQL_NORMALIZED_PHONE_EXPR} IN (?, ?) LIMIT 1`,
        buildPhoneMatchCandidates(cleanPhone)
      );
      if (phoneMinis.length > 0) {
        throw createFieldError(400, 'phoneNumber', 'Số điện thoại này đã tồn tại trong hệ thống!');
      }

      if (cleanEmail) {
        const [emailMinis] = await conn.query(
          `SELECT id FROM members WHERE email IS NOT NULL AND TRIM(email) <> '' AND LOWER(TRIM(email)) = LOWER(?) LIMIT 1`,
          [cleanEmail]
        );
        if (emailMinis.length > 0) {
          throw createFieldError(400, 'email', 'Email này đã tồn tại trong hệ thống!');
        }
      }

      const br = await resolveBranchRow(conn, branch);
      let newMemberId = 'HV-' + String(Date.now()).slice(-6);
      const [idClash] = await conn.query('SELECT id FROM members WHERE id = ? LIMIT 1', [newMemberId]);
      if (idClash.length > 0) {
        newMemberId = 'HV-' + String(Date.now()).slice(-5) + String(Math.floor(10 + Math.random() * 89));
      }
      const joinedDisplay = formatDateVi(new Date());
      const birthDisplay = (birthDate && String(birthDate).trim()) || '01/01/2000';

      await conn.execute(
        `INSERT INTO members
          (id, member_code, source_member_id, old_member_id, full_name, role, phone_number, secondary_phone, email, gender,
           birth_date, birth_date_display, id_card, height_cm, weight_kg, address, branch_id, branch_name, points,
           password_hash, has_app_account, app_activated_at, status, joined_date, joined_date_display, dependents, is_primary)
         VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 100, NULL, 0, NULL, 'active', ?, ?, ?, 0)`,
        [
          newMemberId,
          newMemberId,
          newMemberId,
          String(fullName).trim(),
          role || 'member',
          cleanPhone,
          secondaryPhone || null,
          cleanEmail,
          gender || 'female',
          toSqlDate(birthDisplay, null),
          birthDisplay,
          idCard || null,
          numHeight,
          numWeight,
          address || 'TP. Hồ Chí Minh',
          br.id,
          br.name,
          toSqlDate(joinedDisplay),
          joinedDisplay,
          dependents || 'Chưa có người phụ thuộc'
        ]
      );

      return {
        id: newMemberId,
        memberId: newMemberId,
        sourceMemberId: newMemberId,
        oldMemberId: null,
        fullName: String(fullName).trim(),
        role: role || 'member',
        phoneNumber: cleanPhone,
        secondaryPhone: secondaryPhone || '',
        email: cleanEmail,
        gender: gender || 'female',
        birthDate: birthDisplay,
        idCard: idCard || '',
        height: numHeight,
        weight: numWeight,
        address: address || 'TP. Hồ Chí Minh',
        branchId: br.id,
        branch: br.name,
        points: 100,
        hasAppAccount: false,
        appActivatedAt: null,
        status: 'active',
        joinedDate: joinedDisplay,
        dependents: dependents || 'Chưa có người phụ thuộc',
        isPrimary: false
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'phoneNumber');
  }
}

// Đây là code để cập nhật hồ sơ hội viên trong bảng members MySQL
// Cách code hoạt động: Kiểm tra các trường bắt buộc, cho phép Email rỗng hoặc chống trùng SĐT/Email với hội viên khác, cập nhật bản ghi trong giao dịch MySQL
async function updateMemberTx(id, payload) {
  const { fullName, phoneNumber, email, branch, gender, birthDate, idCard, height, weight, address, status, role, points, dependents } = payload;

  if (!fullName || !String(fullName).trim()) {
    throw createFieldError(400, 'fullName', 'Vui lòng nhập đầy đủ tên khách hàng (*)');
  }
  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw createFieldError(400, 'phoneNumber', 'Vui lòng nhập số điện thoại (*)');
  }
  const cleanPhone = normalizeMemberPhone(phoneNumber);
  if (cleanPhone.length < 10 || cleanPhone.length > 11 || !/^\d+$/.test(cleanPhone)) {
    throw createFieldError(400, 'phoneNumber', 'Dữ liệu số điện thoại không hợp lệ, vui lòng kiểm tra lại!');
  }
  const cleanEmail = validateOptionalEmail(email);
  if (!branch || !String(branch).trim()) {
    throw createFieldError(400, 'branch', 'Vui lòng chọn chi nhánh (*)');
  }

  try {
    return await withTransaction(async (conn) => {
      const [existingRows] = await conn.query(
        'SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1',
        [id, id]
      );
      if (existingRows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông tin hội viên cần cập nhật!');
      }
      const existing = existingRows[0];

      const [phoneConflict] = await conn.query(
        `SELECT id FROM members WHERE id <> ? AND ${SQL_NORMALIZED_PHONE_EXPR} IN (?, ?) LIMIT 1`,
        [existing.id, ...buildPhoneMatchCandidates(cleanPhone)]
      );
      if (phoneConflict.length > 0) {
        throw createFieldError(400, 'phoneNumber', 'Số điện thoại này đã tồn tại trong hệ thống!');
      }

      if (cleanEmail) {
        const [emailConflict] = await conn.query(
          `SELECT id FROM members WHERE id <> ? AND email IS NOT NULL AND TRIM(email) <> '' AND LOWER(TRIM(email)) = LOWER(?) LIMIT 1`,
          [existing.id, cleanEmail]
        );
        if (emailConflict.length > 0) {
          throw createFieldError(400, 'email', 'Email này đã tồn tại trong hệ thống!');
        }
      }

      const br = await resolveBranchRow(conn, branch);
      const nextBirthDisplay = birthDate !== undefined ? birthDate : existing.birth_date_display;
      const nextHeight = height !== undefined && height !== '' ? Number(height) : existing.height_cm;
      const nextWeight = weight !== undefined && weight !== '' ? Number(weight) : Number(existing.weight_kg || 52);

      if (isNaN(Number(nextHeight)) || Number(nextHeight) < 0) {
        throw createFieldError(400, 'height', 'Chiều cao không được là số âm!');
      }
      if (isNaN(Number(nextWeight)) || Number(nextWeight) < 0) {
        throw createFieldError(400, 'weight', 'Cân nặng không được là số âm!');
      }

      await conn.execute(
        `UPDATE members
         SET full_name = ?, phone_number = ?, email = ?, branch_id = ?, branch_name = ?,
             gender = ?, birth_date = ?, birth_date_display = ?, id_card = ?,
             height_cm = ?, weight_kg = ?, address = ?, status = ?, role = ?, points = ?, dependents = ?
         WHERE id = ?`,
        [
          String(fullName).trim(),
          cleanPhone,
          cleanEmail,
          br.id,
          br.name,
          gender !== undefined ? gender : existing.gender,
          nextBirthDisplay ? toSqlDate(nextBirthDisplay, null) : existing.birth_date,
          nextBirthDisplay,
          idCard !== undefined ? idCard : existing.id_card,
          nextHeight,
          nextWeight,
          address !== undefined ? address : existing.address,
          status !== undefined ? status : existing.status,
          role !== undefined ? role : existing.role,
          points !== undefined ? Number(points) : existing.points,
          dependents !== undefined ? dependents : existing.dependents,
          existing.id
        ]
      );

      const [updatedRows] = await conn.query('SELECT * FROM members WHERE id = ? LIMIT 1', [existing.id]);
      return mapMemberRow(updatedRows[0]);
    });
  } catch (err) {
    throw normalizeRepoError(err, 'phoneNumber');
  }
}

// Đây là code để khóa hoặc mở khóa trạng thái hội viên trong MySQL
// Cách code hoạt động: Bảo vệ tài khoản Quản trị Master NGUYỄN NGỌC LIÊN không bị khóa, đảo ngược active <-> blocked
async function toggleLockMemberTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông tin hội viên!');
      }
      const user = rows[0];
      if (user.id === 'WTDCC00197642' || user.role === 'admin') {
        throw createFieldError(403, 'id', 'Không thể khóa tài khoản Quản trị viên Master NGUYỄN NGỌC LIÊN!');
      }
      const nextStatus = user.status === 'active' ? 'blocked' : 'active';
      await conn.execute('UPDATE members SET status = ? WHERE id = ?', [nextStatus, user.id]);
      return {
        id: user.id,
        memberId: user.member_code,
        fullName: user.full_name,
        status: nextStatus
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để xóa hội viên khỏi bảng members trong giao dịch MySQL
// Cách code hoạt động: Chặn xóa Admin Master, thực hiện DELETE trong transaction và rollback nếu hội viên còn hợp đồng tham chiếu
async function deleteMemberTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông tin hội viên cần xóa!');
      }
      const user = rows[0];
      if (user.id === 'WTDCC00197642' || user.role === 'admin') {
        throw createFieldError(403, 'id', 'Không thể xóa tài khoản Quản trị viên Master NGUYỄN NGỌC LIÊN!');
      }
      await conn.execute('DELETE FROM members WHERE id = ?', [user.id]);
      return {
        id: user.id,
        memberId: user.member_code,
        fullName: user.full_name
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để hội viên tự kích hoạt tài khoản đăng nhập App dựa trên hồ sơ đã tạo tại quầy lễ tân
// Cách code hoạt động: Kiểm tra chặt (chi nhánh + SĐT) trong bảng members MySQL, xử lý đủ 4 kịch bản A/B/C/D, chỉ UPDATE thêm password_hash ngẫu nhiên và bật has_app_account = 1 (không INSERT trùng hồ sơ)
async function activateMemberAppAccountTx(payload) {
  const { phoneNumber, email, branch, branchId, branchCode, password, confirmPassword, gender } = payload || {};

  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw createFieldError(400, 'phoneNumber', 'Vui lòng nhập số điện thoại đã đăng ký tại quầy (*)', 'MISSING_PHONE');
  }
  const cleanPhone = normalizeMemberPhone(phoneNumber);
  if (cleanPhone.length < 10 || cleanPhone.length > 11 || !/^\d+$/.test(cleanPhone)) {
    throw createFieldError(400, 'phoneNumber', 'Số điện thoại không hợp lệ! Vui lòng nhập đủ 10 đến 11 chữ số.', 'INVALID_PHONE');
  }

  const branchInput = (branchId || branchCode || branch || '').toString().trim();
  if (!branchInput) {
    throw createFieldError(400, 'branch', 'Vui lòng chọn chi nhánh phòng tập bạn đã đăng ký (*)', 'MISSING_BRANCH');
  }

  const cleanEmail = validateOptionalEmail(email);

  const hasPasswordInput = password !== undefined && password !== null && String(password) !== '';
  if (hasPasswordInput) {
    if (String(password).length < 6) {
      throw createFieldError(400, 'password', 'Mật khẩu phải có ít nhất 6 ký tự!', 'WEAK_PASSWORD');
    }
    if (confirmPassword !== undefined && String(password) !== String(confirmPassword)) {
      throw createFieldError(400, 'confirmPassword', 'Mật khẩu xác nhận không khớp!', 'PASSWORD_MISMATCH');
    }
  }

  const genderMap = {
    nam: 'male',
    male: 'male',
    nu: 'female',
    female: 'female',
    khac: 'other',
    other: 'other'
  };
  const normalizedGender = gender ? (genderMap[String(gender).trim().toLowerCase()] || '') : '';

  try {
    return await withTransaction(async (conn) => {
      const targetBranch = await resolveSelectedBranchStrict(conn, branchId || branchCode, branch);
      if (!targetBranch) {
        throw createFieldError(404, 'branch', 'Chi nhánh đã chọn không tồn tại trong hệ thống.', 'BRANCH_NOT_FOUND');
      }

      const [phoneRows] = await conn.query(
        `SELECT * FROM members WHERE (${SQL_NORMALIZED_PHONE_EXPR} IN (?, ?) OR ${SQL_NORMALIZED_SECONDARY_PHONE_EXPR} IN (?, ?)) LIMIT 5`,
        [...buildPhoneMatchCandidates(cleanPhone), ...buildPhoneMatchCandidates(cleanPhone)]
      );

      if (phoneRows.length === 0) {
        throw createFieldError(
          404,
          'phoneNumber',
          'Thông tin của bạn chưa có trên hệ thống chi nhánh này. Vui lòng đăng ký hội viên tại quầy lễ tân trước khi tạo tài khoản App.',
          'MEMBER_NOT_REGISTERED_AT_COUNTER'
        );
      }

      const targetBranchNameLower = String(targetBranch.name || '').trim().toLowerCase();
      const matchedMember = phoneRows.find(
        (r) => r.branch_id === targetBranch.id || String(r.branch_name || '').trim().toLowerCase() === targetBranchNameLower
      );

      if (!matchedMember) {
        throw createFieldError(
          404,
          'branch',
          'Không tìm thấy hồ sơ hội viên với số điện thoại này tại chi nhánh đã chọn. Vui lòng chọn đúng chi nhánh bạn đã đăng ký tại quầy.',
          'BRANCH_MISMATCH'
        );
      }

      if (matchedMember.status === 'blocked') {
        throw createFieldError(
          403,
          'phoneNumber',
          'Hồ sơ hội viên của bạn hiện đang bị khóa. Vui lòng liên hệ quầy lễ tân để được hỗ trợ.',
          'MEMBER_BLOCKED'
        );
      }

      const alreadyActivated =
        Number(matchedMember.has_app_account) === 1 &&
        Boolean(matchedMember.password_hash && String(matchedMember.password_hash).trim());
      if (alreadyActivated) {
        throw createFieldError(
          409,
          'phoneNumber',
          'Tài khoản App của bạn đã được kích hoạt trước đó. Vui lòng chuyển sang Đăng nhập hoặc dùng chức năng Quên mật khẩu.',
          'APP_ACCOUNT_ALREADY_ACTIVATED'
        );
      }

      if (!hasPasswordInput) {
        throw createFieldError(400, 'password', 'Vui lòng nhập mật khẩu cho tài khoản App (*)', 'MISSING_PASSWORD');
      }

      if (cleanEmail) {
        const [emailConflicts] = await conn.query(
          `SELECT id FROM members
           WHERE id <> ?
             AND has_app_account = 1
             AND password_hash IS NOT NULL
             AND TRIM(password_hash) <> ''
             AND email IS NOT NULL
             AND TRIM(email) <> ''
             AND LOWER(TRIM(email)) = LOWER(?)
           LIMIT 1`,
          [matchedMember.id, cleanEmail]
        );
        if (emailConflicts.length > 0) {
          throw createFieldError(
            409,
            'email',
            'Email này đã được sử dụng cho một tài khoản App khác. Vui lòng dùng Email khác!',
            'EMAIL_IN_USE'
          );
        }
      }

      const passwordHash = await hashPasswordBcrypt(password);
      const finalEmail = cleanEmail || (matchedMember.email ? String(matchedMember.email).trim() : '');
      const finalGender = normalizedGender || matchedMember.gender;

      const [updateResult] = await conn.execute(
        `UPDATE members
         SET password_hash = ?,
             has_app_account = 1,
             app_activated_at = NOW(),
             email = ?,
             gender = ?,
             updated_at = NOW()
         WHERE id = ? AND has_app_account = 0`,
        [passwordHash, finalEmail, finalGender, matchedMember.id]
      );

      if (!updateResult || updateResult.affectedRows !== 1) {
        throw createFieldError(
          409,
          'phoneNumber',
          'Tài khoản App của bạn đã được kích hoạt trước đó. Vui lòng chuyển sang Đăng nhập hoặc dùng chức năng Quên mật khẩu.',
          'APP_ACCOUNT_ALREADY_ACTIVATED'
        );
      }

      const [[activatedRow]] = await conn.query('SELECT * FROM members WHERE id = ? LIMIT 1', [matchedMember.id]);
      const [[contractCountRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM contracts WHERE member_id = ?', [matchedMember.id]);
      const [[checkinCountRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM checkins WHERE member_id = ?', [matchedMember.id]);
      const [[enrollCountRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM class_enrollments WHERE member_id = ?', [matchedMember.id]);

      const mapped = mapMemberRow(activatedRow);
      mapped.linkedSummary = {
        contractCount: Number(contractCountRow?.cnt || 0),
        checkinCount: Number(checkinCountRow?.cnt || 0),
        enrolledClassCount: Number(enrollCountRow?.cnt || 0)
      };
      return mapped;
    });
  } catch (err) {
    throw normalizeRepoError(err, 'phoneNumber');
  }
}

// Đây là code để xác thực đăng nhập hội viên qua MySQL (SĐT chính/phụ hoặc Email và mật khẩu bcryptjs/scrypt)
// Cách code hoạt động: Tìm hồ sơ theo SĐT chuẩn hóa hoặc Email, trả rõ mã HTTP 404 (không tồn tại), 403 (tạm khóa hoặc chưa kích hoạt App), 401 (sai mật khẩu), và trả về đầy đủ thông tin kèm gói tập/Add-on từ MySQL
async function authenticateMemberTx(accountOrPhone, password) {
  const cleanAccount = accountOrPhone ? String(accountOrPhone).trim() : '';
  const rawPassword = password !== undefined && password !== null ? String(password) : '';
  const trimmedPassword = rawPassword.trim();
  if (!cleanAccount || !trimmedPassword) {
    throw createFieldError(400, 'phoneNumber', 'Vui lòng nhập đầy đủ số điện thoại hoặc email và mật khẩu.', 'MISSING_CREDENTIALS');
  }
  try {
    const pool = getPool();
    let rows = [];
    if (cleanAccount.includes('@')) {
      [rows] = await pool.query(
        `SELECT * FROM members
         WHERE email IS NOT NULL AND TRIM(email) <> '' AND LOWER(TRIM(email)) = LOWER(?)
         ORDER BY has_app_account DESC, is_primary DESC
         LIMIT 1`,
        [cleanAccount]
      );
    } else {
      const normPhone = normalizeMemberPhone(cleanAccount);
      const candidates = buildPhoneMatchCandidates(normPhone);
      [rows] = await pool.query(
        `SELECT * FROM members
         WHERE (${SQL_NORMALIZED_PHONE_EXPR} IN (?, ?) OR ${SQL_NORMALIZED_SECONDARY_PHONE_EXPR} IN (?, ?))
         ORDER BY has_app_account DESC, is_primary DESC
         LIMIT 1`,
        [...candidates, ...candidates]
      );
    }

    if (rows.length === 0) {
      throw createFieldError(404, 'phoneNumber', 'Không tìm thấy tài khoản với số điện thoại hoặc email này.', 'MEMBER_NOT_FOUND');
    }

    const u = rows[0];
    const statusLower = String(u.status || '').trim().toLowerCase();
    if (statusLower === 'blocked' || statusLower === 'locked' || statusLower === 'tạm khóa' || statusLower === 'tam khoa') {
      throw createFieldError(403, 'phoneNumber', 'Tài khoản hội viên của bạn hiện đang bị tạm khóa. Vui lòng liên hệ quầy lễ tân.', 'MEMBER_LOCKED');
    }

    const isActivated = Number(u.has_app_account) === 1 && Boolean(u.password_hash && String(u.password_hash).trim());
    if (!isActivated) {
      throw createFieldError(
        403,
        'phoneNumber',
        'Hồ sơ hội viên của bạn chưa kích hoạt tài khoản App. Vui lòng chọn Đăng ký tài khoản để tự đặt mật khẩu.',
        'APP_ACCOUNT_NOT_ACTIVATED'
      );
    }

    const passwordMatched =
      (await verifyPasswordHashAsync(rawPassword, u.password_hash)) ||
      (trimmedPassword !== rawPassword && (await verifyPasswordHashAsync(trimmedPassword, u.password_hash)));
    if (!passwordMatched) {
      throw createFieldError(401, 'password', 'Mật khẩu không chính xác. Vui lòng kiểm tra lại.', 'INVALID_PASSWORD');
    }

    return (await getMemberById(u.id)) || mapMemberRow(u);
  } catch (err) {
    throw normalizeRepoError(err, 'phoneNumber');
  }
}

// Đây là code để đổi mật khẩu hội viên trong MySQL
// Cách code hoạt động: Kiểm tra mật khẩu cũ bằng verifyPasswordHashAsync, ràng buộc >= 6 ký tự, không trùng mật khẩu cũ và cập nhật hash bcrypt mới
async function changeMemberPasswordTx(memberId, oldPassword, newPassword, confirmPassword) {
  if (!oldPassword || !newPassword || !confirmPassword) {
    throw createFieldError(400, 'oldPassword', 'Vui lòng nhập đầy đủ thông tin mật khẩu!');
  }
  if (String(newPassword).length < 6) {
    throw createFieldError(400, 'newPassword', 'Mật khẩu mới phải có ít nhất 6 ký tự!');
  }
  if (newPassword === oldPassword) {
    throw createFieldError(400, 'newPassword', 'Mật khẩu mới không được trùng với mật khẩu cũ!');
  }
  if (newPassword !== confirmPassword) {
    throw createFieldError(400, 'confirmPassword', 'Mật khẩu nhập lại không khớp!');
  }
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT id, password_hash FROM members WHERE id = ? LIMIT 1', [memberId]);
      if (rows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy tài khoản hội viên!');
      }
      const oldOk = await verifyPasswordHashAsync(oldPassword, rows[0].password_hash);
      if (!oldOk) {
        throw createFieldError(400, 'oldPassword', 'Mật khẩu hiện tại không chính xác!');
      }
      const nextHash = await hashPasswordBcrypt(newPassword);
      await conn.execute('UPDATE members SET password_hash = ?, updated_at = NOW() WHERE id = ?', [nextHash, rows[0].id]);
      return { success: true };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'oldPassword');
  }
}

// Đây là code để kiểm tra hợp lệ, thêm mới, cập nhật, bật/tắt trạng thái và xóa gói tập/dịch vụ trong bảng membership_packages MySQL
// Cách code hoạt động: Phân tách rõ 4 phân loại (MEMBERSHIP, PT, ADDON, COMBO), xác thực chặt chẽ tên, mã, giá > 0, số buổi/ngày/lượt > 0, chuyển hóa cấu trúc perks_json và cập nhật trong giao dịch MySQL
function validateAndNormalizePackageInput(payload = {}) {
  const name = String(payload.name || '').trim();
  const code = String(payload.code || '').trim().toUpperCase();
  const rawCategory = String(payload.category || (payload.type === 'service' ? 'PT' : 'MEMBERSHIP')).trim().toUpperCase();
  const allowedCategories = ['MEMBERSHIP', 'PT', 'ADDON', 'COMBO'];
  const category = allowedCategories.includes(rawCategory) ? rawCategory : 'MEMBERSHIP';

  if (!name) {
    throw createFieldError(400, 'name', 'Vui lòng nhập tên gói tập hiển thị (*)!', 'MISSING_NAME');
  }
  if (!code) {
    throw createFieldError(400, 'code', 'Vui lòng nhập mã định danh gói tập (*)!', 'MISSING_CODE');
  }

  const numPrice = Number(payload.price);
  if (payload.price === undefined || payload.price === null || payload.price === '' || isNaN(numPrice) || numPrice <= 0) {
    throw createFieldError(400, 'price', 'Giá niêm yết của gói tập phải lớn hơn 0 đ!', 'INVALID_PRICE');
  }

  let tierLevel = Number(payload.tierLevel ?? payload.tier_level ?? 0);
  if (category === 'MEMBERSHIP') {
    if (isNaN(tierLevel) || tierLevel < 1 || tierLevel > 4) {
      tierLevel = 1;
    }
  } else {
    tierLevel = 0;
  }

  let unitType = String(payload.unitType ?? payload.unit_type ?? '').trim().toUpperCase();
  if (category === 'MEMBERSHIP') {
    unitType = 'DAYS';
  } else if (category === 'PT') {
    unitType = 'SESSIONS';
  } else if (category === 'COMBO') {
    unitType = 'MIXED';
  } else if (unitType !== 'DAYS' && unitType !== 'CREDITS') {
    unitType = 'CREDITS';
  }

  const durDaysRaw = payload.durationDays !== undefined && payload.durationDays !== null && payload.durationDays !== '' ? Number(payload.durationDays) : null;
  const sesCountRaw = payload.sessionCount !== undefined && payload.sessionCount !== null && payload.sessionCount !== '' ? Number(payload.sessionCount) : null;
  const credRaw = payload.totalCredits !== undefined && payload.totalCredits !== null && payload.totalCredits !== '' ? Number(payload.totalCredits) : 0;

  if ((category === 'MEMBERSHIP' || (category === 'ADDON' && unitType === 'DAYS')) && (!durDaysRaw || isNaN(durDaysRaw) || durDaysRaw <= 0)) {
    throw createFieldError(400, 'durationDays', 'Thời hạn sử dụng của gói phải lớn hơn 0 ngày!', 'INVALID_DURATION_DAYS');
  }
  if (category === 'PT' && (!sesCountRaw || isNaN(sesCountRaw) || sesCountRaw <= 0)) {
    throw createFieldError(400, 'sessionCount', 'Gói Huấn luyện Cá nhân (PT) phải có số buổi tập lớn hơn 0!', 'INVALID_SESSIONS');
  }
  if (category === 'ADDON' && unitType === 'CREDITS' && (!credRaw || isNaN(credRaw) || credRaw <= 0)) {
    throw createFieldError(400, 'totalCredits', 'Gói dịch vụ theo lượt phải có số lượt sử dụng lớn hơn 0.', 'INVALID_CREDITS');
  }

  const finalDurationDays = category === 'PT'
    ? (durDaysRaw && durDaysRaw > 0 ? durDaysRaw : 90)
    : (category === 'ADDON' && unitType === 'CREDITS'
        ? (durDaysRaw && durDaysRaw > 0 ? durDaysRaw : 90)
        : (durDaysRaw && durDaysRaw > 0 ? durDaysRaw : 30));
  const finalSessionCount = (category === 'PT' || category === 'COMBO')
    ? (sesCountRaw && sesCountRaw > 0 ? sesCountRaw : (category === 'PT' ? 3 : null))
    : null;
  const finalTotalCredits = (category === 'ADDON' && unitType === 'CREDITS') || category === 'COMBO'
    ? Math.max(0, Math.round(credRaw || 0))
    : 0;

  const legacyType = (category === 'PT' || category === 'ADDON') ? 'service' : 'membership';
  const perksObj = parsePerksJson(payload.perksJson ?? payload.perks_json, {
    category,
    tier_level: tierLevel,
    unit_type: unitType,
    total_credits: finalTotalCredits
  });
  const perksList = buildStructuredPerksBullets({
    category,
    unit_type: unitType,
    total_credits: finalTotalCredits,
    duration_days: finalDurationDays,
    session_count: finalSessionCount
  }, perksObj);

  const customPerksText = String(payload.perks || '').trim();
  const finalPerksText = customPerksText || perksList.join(', ');
  const customDurText = String(payload.durationText || '').trim();
  const autoDurText = category === 'PT'
    ? `${finalSessionCount} buổi PT 1:1`
    : (category === 'ADDON' && unitType === 'CREDITS'
        ? `${finalTotalCredits} lượt (HSD ${finalDurationDays} ngày)`
        : (category === 'COMBO'
            ? `${finalDurationDays} ngày${finalSessionCount ? ` + ${finalSessionCount} buổi PT` : ''}${finalTotalCredits ? ` + ${finalTotalCredits} lượt DV` : ''}`
            : `${finalDurationDays} ngày`));

  return {
    name,
    code,
    legacyType,
    category,
    tierLevel,
    unitType,
    totalCredits: finalTotalCredits,
    price: Math.round(numPrice),
    durationDays: finalDurationDays,
    sessionCount: finalSessionCount,
    durationText: customDurText || autoDurText,
    timeSlot: String(payload.timeSlot || ((category === 'PT' || category === 'ADDON') ? 'Linh hoạt theo lịch hẹn' : '00:00 - 23:59')).trim(),
    perks: finalPerksText,
    perksJsonStr: JSON.stringify(perksObj),
    trainingBranchDesc: String(payload.trainingBranchDesc || perksObj.branch_scope || 'Áp dụng tại hệ thống Gays Station').trim(),
    isActive: payload.isActive === undefined ? 1 : (payload.isActive ? 1 : 0)
  };
}

async function createPackageTx(payload) {
  const norm = validateAndNormalizePackageInput(payload);
  try {
    return await withTransaction(async (conn) => {
      const [dup] = await conn.query(
        'SELECT id FROM membership_packages WHERE UPPER(code) = ? OR LOWER(name) = LOWER(?) LIMIT 1',
        [norm.code, norm.name]
      );
      if (dup.length > 0) {
        throw createFieldError(400, 'code', 'Mã định danh hoặc tên gói tập này đã tồn tại trong Cơ sở dữ liệu MySQL!');
      }
      const id = 'pkg-' + Date.now();
      await conn.execute(
        `INSERT INTO membership_packages
          (id, code, name, type, category, tier_level, unit_type, total_credits, price, duration_days, session_count, duration_text, time_slot, perks, perks_json, training_branch_desc, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          norm.code,
          norm.name,
          norm.legacyType,
          norm.category,
          norm.tierLevel,
          norm.unitType,
          norm.totalCredits,
          norm.price,
          norm.durationDays,
          norm.sessionCount,
          norm.durationText,
          norm.timeSlot,
          norm.perks,
          norm.perksJsonStr,
          norm.trainingBranchDesc,
          norm.isActive
        ]
      );
      const [insertedRows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      return mapPackageRow(insertedRows[0]);
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function updatePackageTx(id, payload) {
  const norm = validateAndNormalizePackageInput(payload);
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy gói tập cần cập nhật trong Cơ sở dữ liệu MySQL!');
      }
      const [dup] = await conn.query(
        'SELECT id FROM membership_packages WHERE id <> ? AND (UPPER(code) = ? OR LOWER(name) = LOWER(?)) LIMIT 1',
        [id, norm.code, norm.name]
      );
      if (dup.length > 0) {
        throw createFieldError(400, 'code', 'Mã định danh hoặc tên gói tập này đã tồn tại trong Cơ sở dữ liệu MySQL!');
      }
      await conn.execute(
        `UPDATE membership_packages
         SET code = ?, name = ?, type = ?, category = ?, tier_level = ?, unit_type = ?, total_credits = ?,
             price = ?, duration_days = ?, session_count = ?, duration_text = ?, time_slot = ?,
             perks = ?, perks_json = ?, training_branch_desc = ?, is_active = ?
         WHERE id = ?`,
        [
          norm.code,
          norm.name,
          norm.legacyType,
          norm.category,
          norm.tierLevel,
          norm.unitType,
          norm.totalCredits,
          norm.price,
          norm.durationDays,
          norm.sessionCount,
          norm.durationText,
          norm.timeSlot,
          norm.perks,
          norm.perksJsonStr,
          norm.trainingBranchDesc,
          payload.isActive !== undefined ? (payload.isActive ? 1 : 0) : rows[0].is_active,
          id
        ]
      );
      const [updatedRows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      return mapPackageRow(updatedRows[0]);
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function togglePackageStatusTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy gói tập cần cập nhật trạng thái!');
      }
      const nextActive = rows[0].is_active ? 0 : 1;
      await conn.execute('UPDATE membership_packages SET is_active = ? WHERE id = ?', [nextActive, id]);
      const [updatedRows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      return mapPackageRow(updatedRows[0]);
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

async function deletePackageTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM membership_packages WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy gói tập cần xóa!');
      }
      await conn.execute('DELETE FROM membership_packages WHERE id = ?', [id]);
      return { id, name: rows[0].name, code: rows[0].code };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để kiểm tra hợp lệ ngày tháng dd/mm/yyyy
// Cách code hoạt động: Đảm bảo startDate và endDate hợp lệ và ngày kết thúc phải lớn hơn ngày bắt đầu
function parseDateStrict(str) {
  if (!str) return null;
  const parts = String(str).trim().split('/');
  if (parts.length !== 3) return null;
  const d = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const y = parseInt(parts[2], 10);
  if (isNaN(d) || isNaN(m) || isNaN(y) || d < 1 || d > 31 || m < 1 || m > 12 || y < 2000) return null;
  return new Date(y, m - 1, d);
}

// Đây là code để tạo hợp đồng mới kiểu mô-đun (gói chính + tùy chọn kèm PT/Add-on) và đồng bộ tự động vào cash_transactions & member_addons
// Cách code hoạt động: Kiểm tra hợp lệ giá trị/ngày, lưu hợp đồng chính vào contracts, lưu từng Add-on mua kèm (hoặc Whey/lượt đi kèm Combo) vào member_addons, tạo hợp đồng PT đi kèm nếu có và ghi đúng tổng tiền thực thu hôm nay vào cash_transactions phục vụ /project/handover
async function createContractTx(payload, currentUser) {
  const {
    code,
    memberId,
    memberName,
    packageId,
    packageName,
    type,
    price,
    paidAmount,
    startDate,
    endDate,
    branch,
    paymentMethod,
    addonPackageIds
  } = payload;

  if (!code || !memberId || (!packageName && !packageId)) {
    throw createFieldError(400, 'code', 'Vui lòng nhập đầy đủ mã hợp đồng, hội viên và gói tập chính (*)');
  }

  const startDisp = startDate || formatDateVi(new Date());
  const dStart = parseDateStrict(startDisp);
  if (!dStart) {
    throw createFieldError(400, 'startDate', 'Định dạng ngày bắt đầu không hợp lệ, vui lòng nhập dạng dd/mm/yyyy!');
  }

  try {
    return await withTransaction(async (conn) => {
      const cleanCode = String(code).trim().toUpperCase();
      const [dupRows] = await conn.query('SELECT id FROM contracts WHERE UPPER(code) = ? LIMIT 1', [cleanCode]);
      if (dupRows.length > 0) {
        throw createFieldError(400, 'code', 'Mã hợp đồng này đã tồn tại trong Cơ sở dữ liệu MySQL, vui lòng nhập mã khác!');
      }

      const [memberRows] = await conn.query('SELECT id, member_code, full_name FROM members WHERE id = ? OR member_code = ? LIMIT 1', [String(memberId).trim(), String(memberId).trim()]);
      if (memberRows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy hồ sơ hội viên trong Cơ sở dữ liệu MySQL!');
      }
      const resolvedMember = memberRows[0];
      const finalMemberName = String(memberName || resolvedMember.full_name).trim();

      const br = await resolveBranchRow(conn, branch || resolvedMember.branch_name, payload.branchCode);
      const [pkgRows] = await conn.query(
        'SELECT * FROM membership_packages WHERE id = ? OR code = ? OR LOWER(name) = LOWER(?) LIMIT 1',
        [String(packageId || '').trim(), String(packageId || '').trim(), String(packageName || '').trim()]
      );
      const pkg = pkgRows[0] || null;
      const finalPkgName = String((pkg && pkg.name) || packageName || '').trim();
      const pkgCategory = String((pkg && pkg.category) || (type === 'service' ? 'PT' : 'MEMBERSHIP')).toUpperCase();
      const finalType = (pkg && pkg.type) || type || ((pkgCategory === 'PT' || pkgCategory === 'ADDON') ? 'service' : 'membership');

      const numMainPrice = price !== undefined && price !== '' ? Number(price) : Number((pkg && pkg.price) || 0);
      if (isNaN(numMainPrice) || numMainPrice <= 0) {
        throw createFieldError(400, 'price', 'Giá trị gói chính phải lớn hơn 0 đ!');
      }

      const totalDays = finalType === 'membership'
        ? inferDaysFromPackageName(finalPkgName, finalType, pkg && pkg.duration_days)
        : (pkg && pkg.duration_days ? Number(pkg.duration_days) : 60);
      const computedEndDt = new Date(dStart.getTime() + totalDays * 86400000);
      const endDisp = endDate || formatDateVi(computedEndDt);
      const dEnd = parseDateStrict(endDisp);
      if (!dEnd) {
        throw createFieldError(400, 'endDate', 'Định dạng ngày hết hạn không hợp lệ, vui lòng nhập dạng dd/mm/yyyy!');
      }
      if (dEnd <= dStart) {
        throw createFieldError(400, 'endDate', 'Ngày hết hạn hiệu lực phải sau ngày bắt đầu hiệu lực!');
      }

      const rawPaid = paidAmount !== undefined && paidAmount !== '' ? Number(paidAmount) : numMainPrice;
      if (isNaN(rawPaid) || rawPaid < 0) {
        throw createFieldError(400, 'paidAmount', 'Số tiền đã thanh toán không hợp lệ!');
      }
      if (rawPaid > numMainPrice) {
        throw createFieldError(400, 'paidAmount', 'Số tiền đã thanh toán gói chính không được lớn hơn tổng giá trị gói chính!');
      }

      const selectedIds = Array.isArray(addonPackageIds)
        ? [...new Set(addonPackageIds.map((x) => String(x || '').trim()).filter(Boolean))].filter((idVal) => !pkg || idVal !== pkg.id)
        : [];
      let bundledAddons = [];
      if (selectedIds.length > 0) {
        const placeholders = selectedIds.map(() => '?').join(',');
        const [addonPkgRows] = await conn.query(
          `SELECT * FROM membership_packages WHERE id IN (${placeholders}) AND is_active = 1`,
          selectedIds
        );
        bundledAddons = addonPkgRows;
      }

      const remainingDebt = Math.max(0, numMainPrice - rawPaid);
      const finalStatus = remainingDebt > 0 ? 'PENDING_PAYMENT' : String(payload.status || 'ACTIVE').toUpperCase();
      const now = new Date();
      const shiftInfo = detectShiftFromDate(now);
      const contractShift = normalizeHandoverShift(payload.shift || shiftInfo.shift);
      const contractShiftName = getStandardShiftName(contractShift);
      const contractId = 'c' + now.getTime();
      const totalSessions = (pkgCategory === 'PT' || pkgCategory === 'COMBO' || finalType === 'service')
        ? ((pkg && pkg.session_count) || 12)
        : null;

      await conn.execute(
        `INSERT INTO contracts
          (id, code, member_id, member_name, package_id, package_name, type, net_payable_amount, branch_id, branch_code, branch_name, shift,
           total_price, paid_amount, remaining_debt, start_date, end_date, start_date_display, end_date_display,
           total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, ?, ?)`,
        [
          contractId,
          cleanCode,
          resolvedMember.id,
          finalMemberName,
          pkg ? pkg.id : null,
          finalPkgName,
          finalType,
          rawPaid,
          br.id,
          br.short_code || 'CS01',
          br.name,
          contractShift,
          numMainPrice,
          rawPaid,
          remainingDebt,
          toSqlDate(startDisp),
          toSqlDate(endDisp),
          startDisp,
          endDisp,
          finalType === 'membership' ? totalDays : null,
          finalType === 'membership' ? totalDays : 0,
          totalSessions,
          totalSessions || 0,
          finalStatus
        ]
      );

      // Nếu gói chính là COMBO có kèm lượt tiện ích (ví dụ Combo Tăng Cơ + 15 ly Whey) -> tự động tạo member_addons đi kèm
      const createdAddons = [];
      const createdBundledContracts = [];
      let bundledCollectedTotal = 0;

      if (pkg && pkgCategory === 'COMBO' && Number(pkg.total_credits || 0) > 0) {
        const comboEnd = new Date(dStart.getTime() + (Number(pkg.duration_days) || 180) * 86400000);
        const comboAddonName = `${pkg.total_credits} ly Whey Isolate / BCAA (Kèm ${pkg.name})`;
        const [insComboRes] = await conn.execute(
          `INSERT INTO member_addons
            (member_id, contract_id, package_id, addon_name, branch_code, unit_type, start_date, end_date, total_credits, used_credits, price_paid, status)
           VALUES (?, ?, ?, ?, ?, 'CREDITS', ?, ?, ?, 0, 0, 'ACTIVE')`,
          [resolvedMember.id, contractId, pkg.id, comboAddonName, br.short_code || 'CS01', toSqlDate(startDisp), fmtYmdLocal(comboEnd), Number(pkg.total_credits)]
        );
        createdAddons.push({ id: insComboRes.insertId, addonName: comboAddonName, totalCredits: Number(pkg.total_credits), pricePaid: 0 });
      }

      for (let idx = 0; idx < bundledAddons.length; idx++) {
        const sub = bundledAddons[idx];
        const subCat = String(sub.category || (sub.type === 'service' ? 'PT' : 'ADDON')).toUpperCase();
        const subPrice = Math.round(Number(sub.price || 0));
        bundledCollectedTotal += subPrice;

        if (subCat === 'PT') {
          const ptId = `c${now.getTime()}pt${idx + 1}`;
          const ptCode = `PT-${cleanCode.slice(-8)}-${idx + 1}`;
          const ptDays = Number(sub.duration_days || 90);
          const ptEnd = new Date(dStart.getTime() + ptDays * 86400000);
          const ptSessions = Number(sub.session_count || 12);
          await conn.execute(
            `INSERT INTO contracts
              (id, code, member_id, member_name, package_id, package_name, type, parent_contract_id, net_payable_amount, branch_id, branch_code, branch_name, shift,
               total_price, paid_amount, remaining_debt, start_date, end_date, start_date_display, end_date_display,
               total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
             VALUES (?, ?, ?, ?, ?, ?, 'service', ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, NULL, 0, 0, ?, 0, ?, 'ACTIVE')`,
            [
              ptId,
              ptCode,
              resolvedMember.id,
              finalMemberName,
              sub.id,
              sub.name,
              contractId,
              subPrice,
              br.id,
              br.short_code || 'CS01',
              br.name,
              contractShift,
              subPrice,
              subPrice,
              toSqlDate(startDisp),
              fmtYmdLocal(ptEnd),
              startDisp,
              formatDateVi(ptEnd),
              ptSessions,
              ptSessions
            ]
          );
          createdBundledContracts.push({ id: ptId, code: ptCode, packageName: sub.name, price: subPrice });
        } else {
          const adUnit = String(sub.unit_type || 'CREDITS').toUpperCase();
          const adDays = Number(sub.duration_days || (adUnit === 'CREDITS' ? 90 : 30));
          const adEnd = new Date(dStart.getTime() + adDays * 86400000);
          const adCredits = adUnit === 'CREDITS' ? Number(sub.total_credits || 1) : 0;
          const [insAd] = await conn.execute(
            `INSERT INTO member_addons
              (member_id, contract_id, package_id, addon_name, branch_code, unit_type, start_date, end_date, total_credits, used_credits, price_paid, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'ACTIVE')`,
            [
              resolvedMember.id,
              contractId,
              sub.id,
              sub.name,
              br.short_code || 'CS01',
              adUnit,
              toSqlDate(startDisp),
              fmtYmdLocal(adEnd),
              adCredits,
              subPrice
            ]
          );
          createdAddons.push({ id: insAd.insertId, addonName: sub.name, unitType: adUnit, totalCredits: adCredits, pricePaid: subPrice });
        }
      }

      const totalCollectedNow = rawPaid + bundledCollectedTotal;
      let txCode = null;
      if (totalCollectedNow > 0) {
        txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
        const dateDisp = formatDateVi(now);
        const timeStr = formatTime24(now);
        const sqlDate = toSqlDate(dateDisp);
        const cashierName = (currentUser && currentUser.fullName) || 'Lê Minh Khôi';
        const method = paymentMethod === 'Tiền mặt' ? 'Tiền mặt' : 'Chuyển khoản';
        const bundleCount = bundledAddons.length;
        const pkgLabelForTx = bundleCount > 0 ? `${finalPkgName} (+${bundleCount} DV kèm)` : finalPkgName;
        const descTx = bundleCount > 0
          ? `Đăng ký HĐ ${cleanCode} (${finalPkgName}) kèm ${bundledAddons.map((a) => a.name).join(', ')}`
          : `Đăng ký mới hợp đồng ${cleanCode} (${finalPkgName})`;

        await conn.execute(
          `INSERT INTO cash_transactions
            (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
             branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
             contract_id, package_id, package_name, description, payment_method, amount, cashier_account_id, cashier_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            txCode,
            txCode,
            sqlDate,
            timeStr,
            `${sqlDate} ${timeStr}`,
            dateDisp,
            br.id,
            br.short_code || 'CS01',
            br.name,
            contractShift,
            contractShiftName,
            resolvedMember.id,
            resolvedMember.member_code || resolvedMember.id,
            finalMemberName,
            contractId,
            pkg ? pkg.id : null,
            pkgLabelForTx.slice(0, 145),
            descTx.slice(0, 490),
            method,
            totalCollectedNow,
            (currentUser && currentUser.id) || null,
            cashierName
          ]
        );
      }

      return {
        id: contractId,
        code: cleanCode,
        memberId: resolvedMember.id,
        memberName: finalMemberName,
        type: finalType,
        packageName: finalPkgName,
        price: numMainPrice,
        paidAmount: rawPaid,
        bundledCollectedTotal,
        totalCollectedNow,
        remainingDebt,
        startDate: startDisp,
        endDate: endDisp,
        branch: br.name,
        branchCode: br.short_code || 'CS01',
        status: finalStatus,
        createdAddons,
        createdBundledContracts,
        transactionCode: txCode
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'memberId');
  }
}

// Đây là code hỗ trợ định dạng yyyy-mm-dd theo giờ địa phương để lưu cột DATE cho member_addons và contracts nâng hạng
// Cách code hoạt động: Đệm 2 chữ số cho tháng và ngày không bị lệch UTC
function fmtYmdLocal(dt) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

// Đây là code để cập nhật thông tin hợp đồng và công nợ trong MySQL
// Cách code hoạt động: Ràng buộc đã thanh toán <= tổng giá trị, ngày hết hạn > ngày bắt đầu và cập nhật trong giao dịch MySQL
async function updateContractTx(id, payload) {
  const { packageName, price, paidAmount, startDate, endDate, status, branch } = payload;
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM contracts WHERE id = ? OR code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy hợp đồng cần cập nhật!');
      }
      const existing = rows[0];
      const numPrice = price !== undefined ? Number(price) : Number(existing.total_price);
      const numPaid = paidAmount !== undefined ? Number(paidAmount) : Number(existing.paid_amount);

      if (isNaN(numPrice) || numPrice < 0 || isNaN(numPaid) || numPaid < 0) {
        throw createFieldError(400, 'price', 'Số tiền hợp đồng không hợp lệ!');
      }
      if (numPaid > numPrice) {
        throw createFieldError(400, 'paidAmount', 'Số tiền đã thanh toán không được lớn hơn tổng giá trị hợp đồng!');
      }

      const checkStart = startDate || existing.start_date_display;
      const checkEnd = endDate || existing.end_date_display;
      const dS = parseDateStrict(checkStart);
      const dE = parseDateStrict(checkEnd);
      if (dS && dE && dE <= dS) {
        throw createFieldError(400, 'endDate', 'Ngày hết hạn hiệu lực phải sau ngày bắt đầu hiệu lực!');
      }

      const remainingDebt = Math.max(0, numPrice - numPaid);
      let finalStatus = String(status || existing.status || 'ACTIVE').toUpperCase();
      if (remainingDebt > 0) {
        finalStatus = 'PENDING_PAYMENT';
      } else if (remainingDebt === 0 && finalStatus === 'PENDING_PAYMENT') {
        finalStatus = 'ACTIVE';
      }

      const br = branch ? await resolveBranchRow(conn, branch) : { id: existing.branch_id, name: existing.branch_name };
      const finalPkgName = packageName || existing.package_name;

      await conn.execute(
        `UPDATE contracts
         SET package_name = ?, total_price = ?, paid_amount = ?, remaining_debt = ?,
             start_date = ?, end_date = ?, start_date_display = ?, end_date_display = ?,
             status = ?, branch_id = ?, branch_name = ?
         WHERE id = ?`,
        [
          finalPkgName,
          numPrice,
          numPaid,
          remainingDebt,
          toSqlDate(checkStart),
          toSqlDate(checkEnd),
          checkStart,
          checkEnd,
          finalStatus,
          br.id,
          br.name,
          existing.id
        ]
      );

      return {
        id: existing.id,
        code: existing.code,
        packageName: finalPkgName,
        price: numPrice,
        paidAmount: numPaid,
        remainingDebt,
        startDate: checkStart,
        endDate: checkEnd,
        status: finalStatus,
        branch: br.name
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'price');
  }
}

async function deleteContractTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM contracts WHERE id = ? OR code = ? LIMIT 1', [id, id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy hợp đồng cần xóa!');
      }
      await conn.execute('DELETE FROM contracts WHERE id = ?', [rows[0].id]);
      return { id: rows[0].id, code: rows[0].code };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để thanh toán công nợ hợp đồng từ giao diện Hội viên trong giao dịch MySQL
// Cách code hoạt động: Kiểm tra số tiền thanh toán hợp lệ (<= remaining_debt), cập nhật contracts và ghi nhận cash_transactions đồng bộ
async function payContractDebtTx(contractId, amountInput, paymentMethod, currentMember) {
  const numPay = Number(amountInput);
  if (isNaN(numPay) || numPay <= 0) {
    throw createFieldError(400, 'amount', 'Số tiền thanh toán phải lớn hơn 0!');
  }
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM contracts WHERE id = ? OR code = ? LIMIT 1 FOR UPDATE', [contractId, contractId]);
      if (rows.length === 0) {
        throw createFieldError(404, 'contractId', 'Không tìm thấy hợp đồng cần thanh toán!');
      }
      const c = rows[0];
      const currentDebt = Number(c.remaining_debt || 0);
      if (currentDebt <= 0) {
        throw createFieldError(400, 'amount', 'Hợp đồng này đã thanh toán đầy đủ công nợ!');
      }
      if (numPay > currentDebt) {
        throw createFieldError(400, 'amount', 'Số tiền thanh toán không được vượt quá công nợ còn lại!');
      }

      const nextPaid = Number(c.paid_amount || 0) + numPay;
      const nextDebt = Math.max(0, currentDebt - numPay);
      const nextStatus = nextDebt === 0 ? 'ACTIVE' : 'PENDING_PAYMENT';

      await conn.execute(
        'UPDATE contracts SET paid_amount = ?, remaining_debt = ?, status = ? WHERE id = ?',
        [nextPaid, nextDebt, nextStatus, c.id]
      );

      const now = new Date();
      const shiftInfo = detectShiftFromDate(now);
      const txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
      const dateDisp = formatDateVi(now);
      const timeStr = formatTime24(now);
      const sqlDate = toSqlDate(dateDisp);
      const method = paymentMethod === 'Tiền mặt' ? 'Tiền mặt' : 'Chuyển khoản';

      await conn.execute(
        `INSERT INTO cash_transactions
          (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
           branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
           contract_id, package_id, package_name, description, payment_method, amount, cashier_name)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          txCode,
          txCode,
          sqlDate,
          timeStr,
          `${sqlDate} ${timeStr}`,
          dateDisp,
          c.branch_id,
          c.branch_code || 'CS01',
          c.branch_name,
          shiftInfo.shift,
          shiftInfo.shiftName,
          c.member_id,
          c.member_id,
          currentMember ? currentMember.fullName : c.member_name,
          c.id,
          c.package_id,
          c.package_name,
          `Thu nợ hợp đồng ${c.code} (${c.package_name})`,
          method,
          numPay,
          'Quầy lễ tân / Cổng Hội viên'
        ]
      );

      return {
        contractId: c.id,
        code: c.code,
        paidAmount: nextPaid,
        remainingDebt: nextDebt,
        status: nextStatus,
        transactionCode: txCode
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'amount');
  }
}

// Đây là code để xử lý đặt mua gói tập trực tiếp từ App Hội viên trong 1 giao dịch MySQL thống nhất
// Cách code hoạt động: Ánh xạ mã gói tập (bao gồm cả mã bí danh trên giao diện), kiểm tra mã giảm giá (nếu có), trừ lượt voucher, tạo hợp đồng mới, ghi sổ quỹ nếu thanh toán QR và gửi thông báo cho hội viên
async function createMemberOrderTx({ memberId, packageId, packageName, branchName, voucherCode, paymentMethod }) {
  if (!memberId) {
    throw createFieldError(401, 'memberId', 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }
  if (!packageId && !packageName) {
    throw createFieldError(400, 'packageId', 'Vui lòng chọn gói tập cần đăng ký!');
  }

  const aliasToPackageId = {
    month_1: 'pkg-1',
    month_3_plus_1: 'pkg-2',
    month_6: 'pkg-3',
    month_12: 'pkg-4',
    pt_3_sessions: 'pkg-5',
    pt_12_sessions: 'pkg-6',
    pt_24_sessions: 'pkg-7'
  };
  const cleanPkgKey = packageId ? String(packageId).trim() : '';
  const mappedPkgId = aliasToPackageId[cleanPkgKey] || cleanPkgKey;

  try {
    return await withTransaction(async (conn) => {
      const [mRows] = await conn.query('SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1', [memberId, memberId]);
      if (mRows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy hồ sơ hội viên trong hệ thống!');
      }
      const member = mRows[0];

      let [pRows] = await conn.query(
        'SELECT * FROM membership_packages WHERE (id = ? OR code = ? OR LOWER(name) = LOWER(?)) AND is_active = 1 LIMIT 1',
        [mappedPkgId, cleanPkgKey, String(packageName || cleanPkgKey).trim()]
      );
      if (pRows.length === 0) {
        throw createFieldError(404, 'packageId', 'Gói tập này hiện không khả dụng!');
      }
      const pkg = pRows[0];

      const br = await resolveBranchRow(conn, branchName || member.branch_name);
      const originalPrice = Number(pkg.price || 0);
      let discount = 0;

      if (voucherCode && String(voucherCode).trim() !== '') {
        const cleanVCode = String(voucherCode).trim().toUpperCase();
        const [vRows] = await conn.query('SELECT * FROM vouchers WHERE UPPER(code) = ? AND is_active = 1 LIMIT 1 FOR UPDATE', [cleanVCode]);
        if (vRows.length === 0) {
          throw createFieldError(400, 'voucherCode', 'Mã giảm giá không tồn tại hoặc đã ngừng áp dụng!');
        }
        const v = vRows[0];
        if (Number(v.remaining_quantity || 0) <= 0) {
          throw createFieldError(400, 'voucherCode', 'Mã giảm giá này đã hết lượt sử dụng!');
        }
        if (originalPrice < Number(v.min_order_amount || 0)) {
          throw createFieldError(400, 'voucherCode', `Đơn hàng tối thiểu phải từ ${new Intl.NumberFormat('vi-VN').format(v.min_order_amount)} đ mới áp dụng được mã này!`);
        }
        discount = v.discount_type === 'percent'
          ? Math.round((originalPrice * Number(v.discount_value || 0)) / 100)
          : Number(v.discount_value || 0);
        if (cleanVCode === 'GS3PLUS1' && discount > 100000) {
          discount = 100000;
        }
        discount = Math.min(originalPrice, Math.max(0, discount));

        await conn.execute('UPDATE vouchers SET remaining_quantity = GREATEST(0, remaining_quantity - 1) WHERE id = ?', [v.id]);
      }

      const finalAmount = Math.max(0, originalPrice - discount);
      const normMethod = String(paymentMethod || '').toLowerCase().trim();
      const isCashAtGym = paymentMethod === 'Tiền mặt' || normMethod === 'pay_at_gym' || normMethod === 'cash';
      const paidAmount = isCashAtGym ? 0 : finalAmount;
      const remainingDebt = isCashAtGym ? finalAmount : 0;
      const status = isCashAtGym ? 'PENDING_PAYMENT' : 'ACTIVE';

      const now = new Date();
      const totalDays = inferDaysFromPackageName(pkg.name, pkg.type, pkg.duration_days);
      const endDt = new Date(now.getTime() + totalDays * 86400000);
      const startDisp = formatDateVi(now);
      const endDisp = formatDateVi(endDt);
      const prefix = pkg.type === 'service' ? 'PTKM' : 'WTKM';
      const codeSuffix = String(now.getTime()).slice(-4);
      const contractCode = `${prefix}-${startDisp.replace(/\//g, '')}-${codeSuffix}`;
      const contractId = 'c' + now.getTime();
      const shiftInfo = detectShiftFromDate(now);
      const totalSessions = pkg.type === 'service' ? (pkg.session_count || 3) : null;

      await conn.execute(
        `INSERT INTO contracts
          (id, code, member_id, member_name, package_id, package_name, type, net_payable_amount, branch_id, branch_code, branch_name, shift,
           total_price, paid_amount, remaining_debt, start_date, end_date, start_date_display, end_date_display,
           total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, ?, ?)`,
        [
          contractId,
          contractCode,
          member.id,
          member.full_name,
          pkg.id,
          pkg.name,
          pkg.type,
          paidAmount,
          br.id,
          br.short_code || 'CS01',
          br.name,
          shiftInfo.shift,
          finalAmount,
          paidAmount,
          remainingDebt,
          toSqlDate(startDisp),
          toSqlDate(endDisp),
          startDisp,
          endDisp,
          pkg.type === 'membership' ? totalDays : null,
          pkg.type === 'membership' ? totalDays : 0,
          totalSessions,
          totalSessions || 0,
          status
        ]
      );

      if (String(pkg.category || '').toUpperCase() === 'ADDON') {
        const adUnit = String(pkg.unit_type || 'CREDITS').toUpperCase();
        const adCredits = adUnit === 'CREDITS' ? Number(pkg.total_credits || 1) : 0;
        await conn.execute(
          `INSERT INTO member_addons
            (member_id, contract_id, package_id, addon_name, branch_code, unit_type, start_date, end_date, total_credits, used_credits, price_paid, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'ACTIVE')`,
          [member.id, contractId, pkg.id, pkg.name, br.short_code || 'CS01', adUnit, toSqlDate(startDisp), toSqlDate(endDisp), adCredits, paidAmount]
        );
      }

      if (paidAmount > 0) {
        const txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
        const dateDisp = formatDateVi(now);
        const timeStr = formatTime24(now);
        const sqlDate = toSqlDate(dateDisp);
        await conn.execute(
          `INSERT INTO cash_transactions
            (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
             branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
             contract_id, package_id, package_name, description, payment_method, amount, cashier_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Chuyển khoản', ?, 'Cổng Hội viên Online')`,
          [
            txCode,
            txCode,
            sqlDate,
            timeStr,
            `${sqlDate} ${timeStr}`,
            dateDisp,
            br.id,
            br.short_code || 'CS01',
            br.name,
            shiftInfo.shift,
            shiftInfo.shiftName,
            member.id,
            member.member_code,
            member.full_name,
            contractId,
            pkg.id,
            pkg.name,
            `Hội viên mua gói ${pkg.name} (${contractCode})`
          ]
        );
      }

      const notifId = 'notif-' + now.getTime();
      const notifTime = `${formatDateVi(now)} ${formatTime24(now).slice(0, 5)}`;
      await conn.execute(
        `INSERT INTO notifications (id, category, title, content, target, target_member_id, time_display, notified_at, is_read)
         VALUES (?, 'system', ?, ?, ?, ?, ?, ?, 0)`,
        [
          notifId,
          isCashAtGym ? 'Đặt mua gói tập chờ thanh toán' : 'Kích hoạt gói tập thành công',
          `Hợp đồng ${contractCode} (${pkg.name}) tại ${br.name} trị giá ${new Intl.NumberFormat('vi-VN').format(finalAmount)} đ.`,
          member.full_name,
          member.id,
          notifTime,
          toSqlDateTime(notifTime)
        ]
      );

      return {
        id: contractId,
        code: contractCode,
        packageName: pkg.name,
        originalPrice,
        discount,
        finalAmount,
        paidAmount,
        remainingDebt,
        status,
        branch: br.name
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'packageId');
  }
}

// Đây là code để thêm, sửa và xóa mã ưu đãi trong bảng vouchers MySQL
// Cách code hoạt động: Ràng buộc discountValue > 0, chống trùng code và thực thi trong transaction
async function createVoucherTx(payload) {
  const { code, title, discountType, discountValue, minOrderAmount, expiryDate, remainingQuantity, description } = payload;
  if (!code || !title || discountValue === undefined) {
    throw createFieldError(400, 'code', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  const numDiscount = Number(discountValue);
  if (isNaN(numDiscount) || numDiscount <= 0) {
    throw createFieldError(400, 'discountValue', 'Dữ liệu số không hợp lệ, vui lòng kiểm tra lại!');
  }
  try {
    return await withTransaction(async (conn) => {
      const cleanCode = String(code).trim().toUpperCase();
      const [dup] = await conn.query('SELECT id FROM vouchers WHERE UPPER(code) = ? LIMIT 1', [cleanCode]);
      if (dup.length > 0) {
        throw createFieldError(400, 'code', 'Mã định danh này đã tồn tại, vui lòng nhập mã khác!');
      }
      const id = 'vch-' + Date.now();
      const expDisp = expiryDate || '31/12/2026';
      const qty = remainingQuantity ? Number(remainingQuantity) : 50;
      const minOrd = Number(minOrderAmount) || 0;
      const desc = description || 'Áp dụng cho mọi hợp đồng tại Gays Station.';
      const dType = discountType === 'percent' ? 'percent' : 'amount';

      await conn.execute(
        `INSERT INTO vouchers
          (id, code, title, discount_type, discount_value, min_order_amount, expiry_date, expiry_date_display, remaining_quantity, description, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [id, cleanCode, String(title).trim(), dType, numDiscount, minOrd, toSqlDate(expDisp, '2026-12-31'), expDisp, qty, desc]
      );
      return {
        id,
        code: cleanCode,
        title: String(title).trim(),
        discountType: dType,
        discountValue: numDiscount,
        minOrderAmount: minOrd,
        expiryDate: expDisp,
        remainingQuantity: qty,
        description: desc,
        isActive: true
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function updateVoucherTx(id, payload) {
  const { code, title, discountType, discountValue, minOrderAmount, expiryDate, remainingQuantity, description, isActive } = payload;
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM vouchers WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy mã giảm giá cần cập nhật!');
      }
      const existing = rows[0];
      const cleanCode = code ? String(code).trim().toUpperCase() : existing.code;
      const expDisp = expiryDate || existing.expiry_date_display;
      await conn.execute(
        `UPDATE vouchers
         SET code = ?, title = ?, discount_type = ?, discount_value = ?, min_order_amount = ?,
             expiry_date = ?, expiry_date_display = ?, remaining_quantity = ?, description = ?, is_active = ?
         WHERE id = ?`,
        [
          cleanCode,
          title ? String(title).trim() : existing.title,
          discountType || existing.discount_type,
          discountValue !== undefined ? Number(discountValue) : existing.discount_value,
          minOrderAmount !== undefined ? Number(minOrderAmount) : existing.min_order_amount,
          toSqlDate(expDisp, '2026-12-31'),
          expDisp,
          remainingQuantity !== undefined ? Number(remainingQuantity) : existing.remaining_quantity,
          description !== undefined ? description : existing.description,
          isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
          id
        ]
      );
      return { id, code: cleanCode };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'code');
  }
}

async function deleteVoucherTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM vouchers WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy mã giảm giá cần xóa!');
      }
      await conn.execute('DELETE FROM vouchers WHERE id = ?', [id]);
      return { id, code: rows[0].code };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

const DAY_META = {
  mon: { order: 1, label: 'Thứ 2', short: '2' },
  tue: { order: 2, label: 'Thứ 3', short: '3' },
  wed: { order: 3, label: 'Thứ 4', short: '4' },
  thu: { order: 4, label: 'Thứ 5', short: '5' },
  fri: { order: 5, label: 'Thứ 6', short: '6' },
  sat: { order: 6, label: 'Thứ 7', short: '7' },
  sun: { order: 7, label: 'Chủ nhật', short: 'CN' }
};

// Đây là code để chuẩn hóa chuỗi giờ HH:MM và quy đổi sang số phút trong ngày
// Cách code hoạt động: Kiểm tra định dạng H:MM hoặc HH:MM hợp lệ (từ 00:00 đến 24:00) để phục vụ so sánh trùng lịch và xác định ca trực
function normalizeTimeHHMM(str) {
  const m = String(str || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  if (h < 0 || h > 24 || min < 0 || min >= 60 || (h === 24 && min > 0)) return null;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

function timeStrToMinutes(hhmm) {
  const norm = normalizeTimeHHMM(hhmm);
  if (!norm) return null;
  const [h, m] = norm.split(':').map(Number);
  return h * 60 + m;
}

function detectShiftFromTimeStr(hhmm) {
  const mins = timeStrToMinutes(hhmm);
  if (mins === null) return 'morning';
  const h = Math.floor(mins / 60);
  if (h >= 14 && h < 22) return 'afternoon';
  if (h >= 22 || h < 6) return 'evening';
  return 'morning';
}

// Đây là code để tổng hợp chuỗi mô tả lịch học tuần từ danh sách từng buổi trong class_schedules
// Cách code hoạt động: Sắp xếp buổi theo Thứ 2 -> Chủ nhật, gom nhóm các ngày có cùng khung giờ (ví dụ Thứ 2, 6 (06:00 - 07:00) • Thứ 5 (15:00 - 16:00)) để đồng bộ bảng Danh sách, Dashboard và App Hội viên
function buildScheduleSummaryFromSessions(sessions = []) {
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return {
      scheduleSummary: 'Chưa có lịch cụ thể',
      primaryTimeSlot: '06:00 - 07:00',
      primaryShift: 'morning'
    };
  }
  const sorted = [...sessions].sort((a, b) => {
    const da = DAY_META[a.dayOfWeek]?.order || 9;
    const db = DAY_META[b.dayOfWeek]?.order || 9;
    if (da !== db) return da - db;
    return String(a.startTime).localeCompare(String(b.startTime));
  });

  const bucketMap = new Map();
  for (const s of sorted) {
    const start = String(s.startTime).slice(0, 5);
    const end = String(s.endTime).slice(0, 5);
    const key = `${start} - ${end}`;
    if (!bucketMap.has(key)) bucketMap.set(key, { key, start, days: [] });
    const entry = bucketMap.get(key);
    if (!entry.days.includes(s.dayOfWeek)) entry.days.push(s.dayOfWeek);
  }

  const buckets = Array.from(bucketMap.values());
  const formattedBuckets = buckets.map((b) => {
    const orderedDays = [...b.days].sort((a, bDay) => (DAY_META[a]?.order || 9) - (DAY_META[bDay]?.order || 9));
    let dayPart = '';
    if (orderedDays.length === 1 && orderedDays[0] === 'sun') {
      dayPart = 'Chủ nhật';
    } else {
      const shorts = orderedDays.map((d) => DAY_META[d]?.short || d);
      dayPart = 'Thứ ' + shorts.join(', ');
    }
    return `${dayPart} (${b.key})`;
  });

  let scheduleSummary = formattedBuckets.join(' • ');
  if (scheduleSummary.length > 148) {
    scheduleSummary = scheduleSummary.replace(/Thứ /g, 'T').slice(0, 148);
  }
  return {
    scheduleSummary,
    primaryTimeSlot: buckets[0].key,
    primaryShift: detectShiftFromTimeStr(buckets[0].start)
  };
}

// Đây là code để phân giải dữ liệu các buổi học từ payload JSON hoặc chuỗi lịch tuần
// Cách code hoạt động: Ưu tiên đọc mảng sessions [{ dayOfWeek, startTime, endTime }], sau đó hỗ trợ mảng days hoặc chuỗi schedule truyền thống, kiểm tra giờ kết thúc > giờ bắt đầu và chống trùng giờ trong cùng một lớp
function resolveClassSessionsInput(payload, fallbackScheduleStr, fallbackTimeSlot, existingRows = []) {
  let rawList = [];
  if (Array.isArray(payload.sessions) && payload.sessions.length > 0) {
    rawList = payload.sessions.map((s) => ({
      dayOfWeek: String(s.dayOfWeek || '').trim().toLowerCase(),
      startTime: normalizeTimeHHMM(s.startTime),
      endTime: normalizeTimeHHMM(s.endTime)
    }));
  } else if (Array.isArray(payload.days) && payload.days.length > 0) {
    const sTime = normalizeTimeHHMM(payload.startTime || '06:00');
    const eTime = normalizeTimeHHMM(payload.endTime || '07:00');
    rawList = payload.days.map((d) => ({
      dayOfWeek: String(d || '').trim().toLowerCase(),
      startTime: sTime,
      endTime: eTime
    }));
  } else if (payload.schedule !== undefined && String(payload.schedule).trim() !== '' && String(payload.schedule).trim() !== String(fallbackScheduleStr || '').trim()) {
    const segments = String(payload.schedule).split(/[•;]/).map((x) => x.trim()).filter(Boolean);
    for (const seg of segments) {
      const timeMatch = seg.match(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/);
      const segTime = timeMatch ? `${timeMatch[1]} - ${timeMatch[2]}` : (payload.timeSlot || fallbackTimeSlot || '06:00 - 07:00');
      const parsed = parseClassSchedules({
        id: 'tmp',
        schedule: seg,
        timeSlot: segTime,
        shift: 'morning',
        room: payload.room || 'Studio 01',
        instructor: payload.instructor || ''
      }, 'br-1');
      for (const sc of parsed) {
        rawList.push({
          dayOfWeek: sc.dayOfWeek,
          startTime: normalizeTimeHHMM(String(sc.startTime).slice(0, 5)),
          endTime: normalizeTimeHHMM(String(sc.endTime).slice(0, 5))
        });
      }
    }
  } else if (Array.isArray(existingRows) && existingRows.length > 0) {
    rawList = existingRows.map((sc) => ({
      dayOfWeek: sc.day_of_week || sc.dayOfWeek,
      startTime: normalizeTimeHHMM(String(sc.start_time || sc.startTime).slice(0, 5)),
      endTime: normalizeTimeHHMM(String(sc.end_time || sc.endTime).slice(0, 5))
    }));
  } else if (payload.schedule && String(payload.schedule).trim()) {
    const parsed = parseClassSchedules({
      id: 'tmp',
      schedule: String(payload.schedule).trim(),
      timeSlot: payload.timeSlot || fallbackTimeSlot || '06:00 - 07:00',
      shift: 'morning',
      room: payload.room || 'Studio 01',
      instructor: payload.instructor || ''
    }, 'br-1');
    rawList = parsed.map((sc) => ({
      dayOfWeek: sc.dayOfWeek,
      startTime: normalizeTimeHHMM(String(sc.startTime).slice(0, 5)),
      endTime: normalizeTimeHHMM(String(sc.endTime).slice(0, 5))
    }));
  }

  if (rawList.length === 0) {
    throw createFieldError(400, 'sessions', 'Vui lòng chọn ít nhất một buổi học trong tuần.');
  }

  const normalized = [];
  for (const item of rawList) {
    if (!DAY_META[item.dayOfWeek]) {
      throw createFieldError(400, 'sessions', 'Thứ học trong tuần không hợp lệ.');
    }
    const startMin = timeStrToMinutes(item.startTime);
    const endMin = timeStrToMinutes(item.endTime);
    if (startMin === null || endMin === null) {
      throw createFieldError(400, 'endTime', 'Khung giờ bắt đầu hoặc kết thúc không hợp lệ.');
    }
    if (endMin <= startMin) {
      throw createFieldError(400, 'endTime', 'Giờ kết thúc phải lớn hơn giờ bắt đầu.');
    }
    if (endMin - startMin < 30) {
      throw createFieldError(400, 'endTime', 'Thời lượng mỗi buổi học tối thiểu là 30 phút.');
    }
    const overlapSelf = normalized.find((other) => other.dayOfWeek === item.dayOfWeek && startMin < other.endMin && endMin > other.startMin);
    if (overlapSelf) {
      throw createFieldError(400, 'sessions', `Lịch các buổi học trong cùng một lớp bị trùng giờ vào ${DAY_META[item.dayOfWeek].label}.`);
    }
    normalized.push({
      dayOfWeek: item.dayOfWeek,
      dayLabel: DAY_META[item.dayOfWeek].label,
      startTime: item.startTime,
      endTime: item.endTime,
      startMin,
      endMin,
      shift: detectShiftFromTimeStr(item.startTime)
    });
  }
  return normalized;
}

// Đây là code để kiểm tra chống trùng lịch Phòng tập (cùng Chi nhánh) và trùng lịch Huấn luyện viên trong MySQL
// Cách code hoạt động: Truy vấn tất cả buổi học đang hoạt động vào cùng thứ trong class_schedules, đối chiếu giao khoảng thời gian [startMin, endMin) và trả lỗi HTTP 409 kèm thông báo chi tiết nếu phát hiện xung đột
async function validateScheduleConflicts(conn, { branchId, branchName, dayOfWeek, startTime, endTime, room, instructor, excludeScheduleIds = [], excludeClassId = null }) {
  const startMin = timeStrToMinutes(startTime);
  const endMin = timeStrToMinutes(endTime);
  if (!DAY_META[dayOfWeek] || startMin === null || endMin === null) {
    throw createFieldError(400, 'endTime', 'Thông tin thứ hoặc khung giờ không hợp lệ.');
  }
  if (endMin <= startMin) {
    throw createFieldError(400, 'endTime', 'Giờ kết thúc phải lớn hơn giờ bắt đầu.');
  }
  if (endMin - startMin < 30) {
    throw createFieldError(400, 'endTime', 'Thời lượng buổi học tối thiểu là 30 phút.');
  }

  const [rows] = await conn.query(
    `SELECT cs.*, c.name AS class_name, COALESCE(b.name, c.branch_name) AS full_branch_name
     FROM class_schedules cs
     JOIN classes c ON c.id = cs.class_id
     LEFT JOIN branches b ON b.id = cs.branch_id
     WHERE cs.day_of_week = ? AND cs.is_active = 1 AND c.is_active = 1`,
    [dayOfWeek]
  );

  const cleanRoom = String(room || '').trim();
  const cleanBranch = String(branchName || '').trim();
  const cleanInstructor = String(instructor || '').trim();
  const excludeSet = new Set(excludeScheduleIds.map(String));

  for (const cs of rows) {
    if (excludeSet.has(String(cs.id))) continue;
    if (excludeClassId && String(cs.class_id) === String(excludeClassId)) continue;

    const existStart = String(cs.start_time || '').slice(0, 5);
    const existEnd = String(cs.end_time || '').slice(0, 5);
    const existStartMin = timeStrToMinutes(existStart);
    const existEndMin = timeStrToMinutes(existEnd);
    if (existStartMin === null || existEndMin === null) continue;

    if (startMin < existEndMin && endMin > existStartMin) {
      if (
        String(cs.branch_id) === String(branchId) &&
        cleanRoom &&
        String(cs.room || '').trim().toLowerCase() === cleanRoom.toLowerCase()
      ) {
        throw createFieldError(
          409,
          'room',
          `Không thể dời lịch: ${cleanRoom} tại ${cs.full_branch_name || cleanBranch} đã có lớp ${cs.class_name} trong khung giờ ${existStart} - ${existEnd}.`,
          'ROOM_CONFLICT'
        );
      }
      if (
        cleanInstructor &&
        String(cs.instructor || '').trim().toLowerCase() === cleanInstructor.toLowerCase()
      ) {
        throw createFieldError(
          409,
          'instructor',
          `Không thể dời lịch: ${cleanInstructor} đã có lịch dạy lớp ${cs.class_name} trong khung giờ này.`,
          'INSTRUCTOR_CONFLICT'
        );
      }
    }
  }
}

// Đây là code để quản lý lớp học cộng đồng (classes) và từng buổi học (class_schedules) trong MySQL
// Cách code hoạt động: Kiểm tra dữ liệu từng trường, chống trùng phòng/HLV, ghi đồng thời classes và class_schedules trong cùng 1 transaction BEGIN/COMMIT
async function createClassTx(payload) {
  const { name, instructor, room, schedule, timeSlot, branch, maxSlots, isActive } = payload;
  if (!name || !String(name).trim()) {
    throw createFieldError(400, 'name', 'Vui lòng nhập tên lớp học.');
  }
  if (!instructor || !String(instructor).trim()) {
    throw createFieldError(400, 'instructor', 'Vui lòng nhập hoặc chọn Huấn luyện viên phụ trách.');
  }
  if (!room || !String(room).trim()) {
    throw createFieldError(400, 'room', 'Vui lòng nhập hoặc chọn phòng tập / Studio.');
  }
  const numSlots = Number(maxSlots);
  if (isNaN(numSlots) || numSlots <= 0) {
    throw createFieldError(400, 'maxSlots', 'Sĩ số tối đa phải lớn hơn 0.');
  }

  const sessions = resolveClassSessionsInput(payload, schedule, timeSlot, []);
  const { scheduleSummary, primaryTimeSlot, primaryShift } = buildScheduleSummaryFromSessions(sessions);
  const nextIsActive = isActive === false || isActive === 0 ? 0 : 1;

  try {
    return await withTransaction(async (conn) => {
      const br = await resolveBranchRow(conn, branch);
      const cleanName = String(name).trim();
      const cleanInstructor = String(instructor).trim();
      const cleanRoom = String(room).trim();

      if (nextIsActive === 1) {
        for (const sc of sessions) {
          await validateScheduleConflicts(conn, {
            branchId: br.id,
            branchName: br.name,
            dayOfWeek: sc.dayOfWeek,
            startTime: sc.startTime,
            endTime: sc.endTime,
            room: cleanRoom,
            instructor: cleanInstructor
          });
        }
      }

      const id = 'cls-' + Date.now();
      const code = 'CLS-' + String(Date.now()).slice(-4);

      await conn.execute(
        `INSERT INTO classes
          (id, code, name, instructor, room, schedule_summary, time_slot, shift, branch_id, branch_name, current_slots, max_slots, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
        [id, code, cleanName, cleanInstructor, cleanRoom, scheduleSummary, primaryTimeSlot, primaryShift, br.id, br.name, numSlots, nextIsActive]
      );

      const createdSchedules = [];
      for (let idx = 0; idx < sessions.length; idx++) {
        const sc = sessions[idx];
        const schedId = `sched-${id}-${sc.dayOfWeek}-${idx + 1}`;
        await conn.execute(
          `INSERT INTO class_schedules (id, class_id, branch_id, day_of_week, day_label, start_time, end_time, shift, room, instructor, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [schedId, id, br.id, sc.dayOfWeek, sc.dayLabel, `${sc.startTime}:00`, `${sc.endTime}:00`, sc.shift, cleanRoom, cleanInstructor, nextIsActive]
        );
        createdSchedules.push({
          id: schedId,
          classId: id,
          branchId: br.id,
          dayOfWeek: sc.dayOfWeek,
          dayLabel: sc.dayLabel,
          startTime: sc.startTime,
          endTime: sc.endTime,
          shift: sc.shift,
          room: cleanRoom,
          instructor: cleanInstructor,
          isActive: Boolean(nextIsActive)
        });
      }

      return {
        id,
        code,
        name: cleanName,
        instructor: cleanInstructor,
        room: cleanRoom,
        schedule: scheduleSummary,
        timeSlot: primaryTimeSlot,
        timeText: primaryTimeSlot,
        shift: primaryShift,
        branchId: br.id,
        branch: br.name,
        currentSlots: 0,
        enrolledCount: 0,
        maxSlots: numSlots,
        isFull: false,
        enrolledMembers: [],
        schedules: createdSchedules,
        isActive: Boolean(nextIsActive)
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'name');
  }
}

// Đây là code để đọc chi tiết một lớp học cộng đồng kèm toàn bộ các buổi học từ MySQL phục vụ GET /api/classes/:id
// Cách code hoạt động: Truy vấn bảng classes, class_schedules và class_enrollments rồi trả về cấu trúc lớp học đồng nhất
async function getClassById(idOrCode) {
  try {
    const pool = getPool();
    const cleanId = String(idOrCode || '').trim();
    if (!cleanId) {
      throw createFieldError(400, 'id', 'Mã lớp học không hợp lệ.');
    }
    const [clsRows] = await pool.query(
      'SELECT * FROM classes WHERE id = ? OR code = ? LIMIT 1',
      [cleanId, cleanId]
    );
    if (clsRows.length === 0) {
      throw createFieldError(404, 'id', 'Không tìm thấy lớp học này trong Cơ sở dữ liệu MySQL!');
    }
    const c = clsRows[0];
    const [[schedRows], [enrollRows]] = await Promise.all([
      pool.query('SELECT * FROM class_schedules WHERE class_id = ? ORDER BY id ASC', [c.id]),
      pool.query('SELECT member_id FROM class_enrollments WHERE class_id = ?', [c.id])
    ]);
    const dayOrderMap = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7 };
    const schedules = schedRows.map((sc) => ({
      id: sc.id,
      classId: sc.class_id,
      branchId: sc.branch_id,
      dayOfWeek: sc.day_of_week,
      dayLabel: sc.day_label,
      startTime: String(sc.start_time || '').slice(0, 5),
      endTime: String(sc.end_time || '').slice(0, 5),
      shift: sc.shift,
      room: sc.room,
      instructor: sc.instructor,
      isActive: Boolean(sc.is_active)
    })).sort((a, b) => ((dayOrderMap[a.dayOfWeek] || 9) - (dayOrderMap[b.dayOfWeek] || 9)) || a.startTime.localeCompare(b.startTime));

    const currentSlotsNum = Number(c.current_slots || 0);
    const maxSlotsNum = Number(c.max_slots || 25);
    return {
      id: c.id,
      code: c.code,
      name: c.name,
      instructor: c.instructor,
      room: c.room,
      schedule: c.schedule_summary,
      timeSlot: c.time_slot,
      timeText: c.time_slot,
      shift: c.shift,
      branchId: c.branch_id,
      branch: c.branch_name,
      currentSlots: currentSlotsNum,
      enrolledCount: currentSlotsNum,
      maxSlots: maxSlotsNum,
      isFull: currentSlotsNum >= maxSlotsNum,
      enrolledMembers: enrollRows.map((e) => e.member_id),
      schedules,
      isActive: Boolean(c.is_active)
    };
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

async function updateClassTx(id, payload) {
  const { name, instructor, room, schedule, timeSlot, branch, maxSlots, isActive } = payload;
  if (name !== undefined && !String(name).trim()) {
    throw createFieldError(400, 'name', 'Vui lòng nhập tên lớp học.');
  }
  if (instructor !== undefined && !String(instructor).trim()) {
    throw createFieldError(400, 'instructor', 'Vui lòng nhập hoặc chọn Huấn luyện viên phụ trách.');
  }
  if (room !== undefined && !String(room).trim()) {
    throw createFieldError(400, 'room', 'Vui lòng nhập hoặc chọn phòng tập / Studio.');
  }
  if (maxSlots !== undefined && (isNaN(Number(maxSlots)) || Number(maxSlots) <= 0)) {
    throw createFieldError(400, 'maxSlots', 'Sĩ số tối đa phải lớn hơn 0.');
  }

  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1 FOR UPDATE', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lớp học cần cập nhật!');
      }
      const existing = rows[0];
      const [existingSchedRows] = await conn.query(
        'SELECT * FROM class_schedules WHERE class_id = ? ORDER BY id ASC',
        [id]
      );

      const br = branch ? await resolveBranchRow(conn, branch) : { id: existing.branch_id, name: existing.branch_name };
      const finalName = name !== undefined ? String(name).trim() : existing.name;
      const finalInstructor = instructor !== undefined ? String(instructor).trim() : existing.instructor;
      const finalRoom = room !== undefined ? String(room).trim() : existing.room;
      const finalMaxSlots = maxSlots !== undefined ? Number(maxSlots) : Number(existing.max_slots);
      const nextIsActive = isActive !== undefined ? (isActive ? 1 : 0) : Number(existing.is_active);

      const sessions = resolveClassSessionsInput(
        { ...payload, instructor: finalInstructor, room: finalRoom },
        existing.schedule_summary,
        existing.time_slot,
        existingSchedRows
      );
      const { scheduleSummary, primaryTimeSlot, primaryShift } = buildScheduleSummaryFromSessions(sessions);

      if (nextIsActive === 1) {
        for (const sc of sessions) {
          await validateScheduleConflicts(conn, {
            branchId: br.id,
            branchName: br.name,
            dayOfWeek: sc.dayOfWeek,
            startTime: sc.startTime,
            endTime: sc.endTime,
            room: finalRoom,
            instructor: finalInstructor,
            excludeClassId: id
          });
        }
      }

      await conn.execute(
        `UPDATE classes
         SET name = ?, instructor = ?, room = ?, schedule_summary = ?, time_slot = ?, shift = ?, branch_id = ?, branch_name = ?, max_slots = ?, is_active = ?
         WHERE id = ?`,
        [finalName, finalInstructor, finalRoom, scheduleSummary, primaryTimeSlot, primaryShift, br.id, br.name, finalMaxSlots, nextIsActive, id]
      );

      await conn.execute('DELETE FROM class_schedules WHERE class_id = ?', [id]);
      const updatedSchedules = [];
      for (let idx = 0; idx < sessions.length; idx++) {
        const sc = sessions[idx];
        const schedId = `sched-${id}-${sc.dayOfWeek}-${idx + 1}`;
        await conn.execute(
          `INSERT INTO class_schedules (id, class_id, branch_id, day_of_week, day_label, start_time, end_time, shift, room, instructor, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [schedId, id, br.id, sc.dayOfWeek, sc.dayLabel, `${sc.startTime}:00`, `${sc.endTime}:00`, sc.shift, finalRoom, finalInstructor, nextIsActive]
        );
        updatedSchedules.push({
          id: schedId,
          classId: id,
          branchId: br.id,
          dayOfWeek: sc.dayOfWeek,
          dayLabel: sc.dayLabel,
          startTime: sc.startTime,
          endTime: sc.endTime,
          shift: sc.shift,
          room: finalRoom,
          instructor: finalInstructor,
          isActive: Boolean(nextIsActive)
        });
      }

      const [enrollRows] = await conn.query('SELECT member_id FROM class_enrollments WHERE class_id = ?', [id]);
      return {
        id,
        code: existing.code,
        name: finalName,
        instructor: finalInstructor,
        room: finalRoom,
        schedule: scheduleSummary,
        timeSlot: primaryTimeSlot,
        timeText: primaryTimeSlot,
        shift: primaryShift,
        branchId: br.id,
        branch: br.name,
        currentSlots: Number(existing.current_slots || 0),
        enrolledCount: Number(existing.current_slots || 0),
        maxSlots: finalMaxSlots,
        isFull: Number(existing.current_slots || 0) >= finalMaxSlots,
        enrolledMembers: enrollRows.map((e) => e.member_id),
        schedules: updatedSchedules,
        isActive: Boolean(nextIsActive)
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'name');
  }
}

// Đây là code để dời Thứ / Khung giờ hoặc đổi thời lượng 1 buổi học trong bảng class_schedules
// Cách code hoạt động: Khóa hàng trong transaction, kiểm tra chống trùng cùng lớp & trùng phòng/HLV, cập nhật class_schedules và tự động tổng hợp lại schedule_summary của lớp cha
async function moveOrResizeClassScheduleTx(classId, scheduleId, payload) {
  const dayOfWeek = String(payload?.dayOfWeek || '').trim().toLowerCase();
  const startTime = normalizeTimeHHMM(payload?.startTime);
  const endTime = normalizeTimeHHMM(payload?.endTime);

  if (!DAY_META[dayOfWeek]) {
    throw createFieldError(400, 'dayOfWeek', 'Thứ mục tiêu không hợp lệ.');
  }
  const startMin = timeStrToMinutes(startTime);
  const endMin = timeStrToMinutes(endTime);
  if (startMin === null || endMin === null) {
    throw createFieldError(400, 'endTime', 'Khung giờ bắt đầu hoặc kết thúc không hợp lệ.');
  }
  if (endMin <= startMin) {
    throw createFieldError(400, 'endTime', 'Giờ kết thúc phải lớn hơn giờ bắt đầu.');
  }
  if (endMin - startMin < 30) {
    throw createFieldError(400, 'endTime', 'Thời lượng buổi học tối thiểu là 30 phút.');
  }

  try {
    return await withTransaction(async (conn) => {
      const [clsRows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1 FOR UPDATE', [classId]);
      if (clsRows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lớp học cần dời lịch!');
      }
      const cls = clsRows[0];

      const [schedRows] = await conn.query(
        'SELECT * FROM class_schedules WHERE id = ? AND class_id = ? LIMIT 1 FOR UPDATE',
        [scheduleId, classId]
      );
      if (schedRows.length === 0) {
        throw createFieldError(404, 'scheduleId', 'Không tìm thấy buổi học này trong lịch tuần!');
      }
      const targetSched = schedRows[0];

      const [otherOwnRows] = await conn.query(
        'SELECT * FROM class_schedules WHERE class_id = ? AND id <> ? AND day_of_week = ?',
        [classId, scheduleId, dayOfWeek]
      );
      for (const own of otherOwnRows) {
        const ownStartMin = timeStrToMinutes(String(own.start_time || '').slice(0, 5));
        const ownEndMin = timeStrToMinutes(String(own.end_time || '').slice(0, 5));
        if (ownStartMin !== null && ownEndMin !== null && startMin < ownEndMin && endMin > ownStartMin) {
          throw createFieldError(
            409,
            'sessions',
            `Lớp ${cls.name} đã có một buổi học khác vào ${DAY_META[dayOfWeek].label} (${String(own.start_time).slice(0, 5)} - ${String(own.end_time).slice(0, 5)}).`
          );
        }
      }

      const activeRoom = targetSched.room || cls.room;
      const activeInstructor = targetSched.instructor || cls.instructor;
      if (Number(cls.is_active) === 1 && Number(targetSched.is_active) === 1) {
        await validateScheduleConflicts(conn, {
          branchId: cls.branch_id,
          branchName: cls.branch_name,
          dayOfWeek,
          startTime,
          endTime,
          room: activeRoom,
          instructor: activeInstructor,
          excludeScheduleIds: [scheduleId]
        });
      }

      const nextShift = detectShiftFromTimeStr(startTime);
      await conn.execute(
        `UPDATE class_schedules
         SET day_of_week = ?, day_label = ?, start_time = ?, end_time = ?, shift = ?
         WHERE id = ? AND class_id = ?`,
        [dayOfWeek, DAY_META[dayOfWeek].label, `${startTime}:00`, `${endTime}:00`, nextShift, scheduleId, classId]
      );

      const [allSchedRows] = await conn.query('SELECT * FROM class_schedules WHERE class_id = ?', [classId]);
      const mappedSessions = allSchedRows.map((sc) => ({
        id: sc.id,
        classId: sc.class_id,
        branchId: sc.branch_id,
        dayOfWeek: sc.day_of_week,
        dayLabel: sc.day_label,
        startTime: String(sc.start_time || '').slice(0, 5),
        endTime: String(sc.end_time || '').slice(0, 5),
        shift: sc.shift,
        room: sc.room,
        instructor: sc.instructor,
        isActive: Boolean(sc.is_active)
      }));
      mappedSessions.sort((a, b) => ((DAY_META[a.dayOfWeek]?.order || 9) - (DAY_META[b.dayOfWeek]?.order || 9)) || a.startTime.localeCompare(b.startTime));

      const { scheduleSummary, primaryTimeSlot, primaryShift } = buildScheduleSummaryFromSessions(mappedSessions);
      await conn.execute(
        'UPDATE classes SET schedule_summary = ?, time_slot = ?, shift = ? WHERE id = ?',
        [scheduleSummary, primaryTimeSlot, primaryShift, classId]
      );

      return {
        classId,
        scheduleId,
        schedule: scheduleSummary,
        timeSlot: primaryTimeSlot,
        shift: primaryShift,
        schedules: mappedSessions
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'dayOfWeek');
  }
}

// Đây là code để xóa riêng 1 buổi học trong tuần (hoặc xóa cả lớp nếu chỉ còn 1 buổi duy nhất)
// Cách code hoạt động: Đếm số buổi trong class_schedules của lớp; nếu <= 1 thì xóa bản ghi lớp cha, ngược lại xóa buổi chỉ định và tổng hợp lại schedule_summary
async function deleteClassScheduleSessionTx(classId, scheduleId) {
  try {
    return await withTransaction(async (conn) => {
      const [clsRows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1 FOR UPDATE', [classId]);
      if (clsRows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lớp học này!');
      }
      const cls = clsRows[0];
      const [allScheds] = await conn.query('SELECT * FROM class_schedules WHERE class_id = ?', [classId]);
      const target = allScheds.find((s) => String(s.id) === String(scheduleId));
      if (!target) {
        throw createFieldError(404, 'scheduleId', 'Không tìm thấy buổi học cần xóa!');
      }

      if (allScheds.length <= 1) {
        await conn.execute('DELETE FROM classes WHERE id = ?', [classId]);
        return { deletedClass: true, classId, name: cls.name };
      }

      await conn.execute('DELETE FROM class_schedules WHERE id = ? AND class_id = ?', [scheduleId, classId]);
      const remaining = allScheds
        .filter((s) => String(s.id) !== String(scheduleId))
        .map((sc) => ({
          id: sc.id,
          classId: sc.class_id,
          branchId: sc.branch_id,
          dayOfWeek: sc.day_of_week,
          dayLabel: sc.day_label,
          startTime: String(sc.start_time || '').slice(0, 5),
          endTime: String(sc.end_time || '').slice(0, 5),
          shift: sc.shift,
          room: sc.room,
          instructor: sc.instructor,
          isActive: Boolean(sc.is_active)
        }));
      remaining.sort((a, b) => ((DAY_META[a.dayOfWeek]?.order || 9) - (DAY_META[b.dayOfWeek]?.order || 9)) || a.startTime.localeCompare(b.startTime));

      const { scheduleSummary, primaryTimeSlot, primaryShift } = buildScheduleSummaryFromSessions(remaining);
      await conn.execute(
        'UPDATE classes SET schedule_summary = ?, time_slot = ?, shift = ? WHERE id = ?',
        [scheduleSummary, primaryTimeSlot, primaryShift, classId]
      );

      return {
        deletedClass: false,
        classId,
        scheduleId,
        data: {
          id: classId,
          schedule: scheduleSummary,
          timeSlot: primaryTimeSlot,
          shift: primaryShift,
          schedules: remaining
        }
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'scheduleId');
  }
}

async function deleteClassTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lớp học cần xóa!');
      }
      await conn.execute('DELETE FROM classes WHERE id = ?', [id]);
      return { id, name: rows[0].name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để đăng ký hoặc hủy tham gia lớp học cộng đồng cho hội viên trong MySQL
// Cách code hoạt động: Khóa dòng lớp học FOR UPDATE kiểm tra sức chứa, chèn vào class_enrollments và tăng current_slots +1
async function enrollMemberInClassTx(classId, memberId) {
  if (!memberId) {
    throw createFieldError(401, 'memberId', 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }
  try {
    return await withTransaction(async (conn) => {
      const [clsRows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1 FOR UPDATE', [classId]);
      if (clsRows.length === 0) {
        throw createFieldError(404, 'classId', 'Không tìm thấy lớp học này!');
      }
      const cls = clsRows[0];

      const [existingEnroll] = await conn.query(
        'SELECT 1 FROM class_enrollments WHERE class_id = ? AND member_id = ? LIMIT 1',
        [classId, memberId]
      );
      if (existingEnroll.length > 0) {
        throw createFieldError(400, 'classId', `Bạn đã đăng ký lớp "${cls.name}" trước đó rồi!`);
      }

      if (Number(cls.current_slots) >= Number(cls.max_slots)) {
        throw createFieldError(400, 'classId', `Lớp học "${cls.name}" đã đủ số lượng học viên (${cls.current_slots}/${cls.max_slots}), không thể đăng ký thêm!`);
      }

      await conn.execute('INSERT INTO class_enrollments (class_id, member_id) VALUES (?, ?)', [classId, memberId]);
      const nextSlots = Number(cls.current_slots) + 1;
      await conn.execute('UPDATE classes SET current_slots = ? WHERE id = ?', [nextSlots, classId]);

      return { classId, name: cls.name, currentSlots: nextSlots, maxSlots: cls.max_slots };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'classId');
  }
}

// Đây là code để hủy đăng ký lớp học cộng đồng cho hội viên trong MySQL
// Cách code hoạt động: Xóa bản ghi trong class_enrollments bên trong giao dịch FOR UPDATE và cập nhật lại sĩ số current_slots
async function unenrollMemberFromClassTx(classId, memberId) {
  if (!memberId) {
    throw createFieldError(401, 'memberId', 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }
  try {
    return await withTransaction(async (conn) => {
      const [clsRows] = await conn.query('SELECT * FROM classes WHERE id = ? LIMIT 1 FOR UPDATE', [classId]);
      if (clsRows.length === 0) {
        throw createFieldError(404, 'classId', 'Không tìm thấy lớp học này!');
      }
      const cls = clsRows[0];
      await conn.execute('DELETE FROM class_enrollments WHERE class_id = ? AND member_id = ?', [classId, memberId]);
      const [[cntRow]] = await conn.query('SELECT COUNT(*) AS cnt FROM class_enrollments WHERE class_id = ?', [classId]);
      const nextSlots = Number(cntRow?.cnt || 0);
      await conn.execute('UPDATE classes SET current_slots = ? WHERE id = ?', [nextSlots, classId]);
      return { classId, name: cls.name, currentSlots: nextSlots, maxSlots: cls.max_slots };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'classId');
  }
}

// Đây là code để cập nhật hoặc xóa chi nhánh phòng tập trong MySQL
// Cách code hoạt động: Cập nhật bảng branches hoặc xóa an toàn (báo lỗi tiếng Việt nếu chi nhánh đang có hợp đồng/hội viên ràng buộc)
async function updateBranchTx(idOrCode, payload) {
  const { name, address, phone, manager } = payload;
  if (!name || !address || !phone) {
    throw createFieldError(400, 'name', 'Vui lòng nhập đầy đủ Tên chi nhánh, Địa chỉ và Hotline!');
  }
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM branches WHERE id = ? OR code = ? LIMIT 1', [idOrCode, idOrCode]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy chi nhánh phòng tập này!');
      }
      const b = rows[0];
      await conn.execute(
        'UPDATE branches SET name = ?, address = ?, phone = ?, manager = ? WHERE id = ?',
        [String(name).trim(), String(address).trim(), String(phone).trim(), manager ? String(manager).trim() : b.manager, b.id]
      );
      return { id: b.id, code: b.code, name: String(name).trim(), address: String(address).trim(), phone: String(phone).trim(), manager: manager ? String(manager).trim() : b.manager };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'name');
  }
}

async function deleteBranchTx(idOrCode) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM branches WHERE id = ? OR code = ? LIMIT 1', [idOrCode, idOrCode]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy chi nhánh phòng tập này!');
      }
      await conn.execute('DELETE FROM branches WHERE id = ?', [rows[0].id]);
      return { id: rows[0].id, name: rows[0].name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để phát, xóa hoặc đánh dấu đã đọc thông báo trong bảng notifications MySQL
// Cách code hoạt động: Lưu thông báo mới kèm thời gian thực và đồng bộ trực tiếp tới trang Quản trị lẫn trang Hội viên /notifications
async function createNotificationTx(payload) {
  const { title, content, category, target } = payload;
  if (!title || !content) {
    throw createFieldError(400, 'title', 'Vui lòng nhập đầy đủ các trường thông tin bắt buộc (*)');
  }
  try {
    return await withTransaction(async (conn) => {
      const now = new Date();
      const id = 'notif-' + now.getTime();
      const timeDisp = `${formatDateVi(now)} ${formatTime24(now).slice(0, 5)}`;
      const cat = category === 'club' ? 'club' : 'system';
      const targetStr = target || 'Toàn hệ thống';

      await conn.execute(
        `INSERT INTO notifications (id, category, title, content, target, time_display, notified_at, is_read)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [id, cat, String(title).trim(), String(content).trim(), targetStr, timeDisp, toSqlDateTime(timeDisp)]
      );
      return { id, category: cat, title: String(title).trim(), content: String(content).trim(), target: targetStr, time: timeDisp, isRead: false };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'title');
  }
}

async function deleteNotificationTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM notifications WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy thông báo này!');
      }
      await conn.execute('DELETE FROM notifications WHERE id = ?', [id]);
      return { id };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

async function markAllNotificationsReadTx() {
  try {
    const pool = getPool();
    await pool.execute('UPDATE notifications SET is_read = 1');
    return { success: true };
  } catch (err) {
    throw normalizeRepoError(err);
  }
}

// Đây là code để tạo, duyệt và hủy lịch hẹn (bookings) trong MySQL
// Cách code hoạt động: Ràng buộc tiêu đề, ngày hẹn và giờ hẹn hợp lệ; đồng bộ 2 chiều giữa màn hình Hội viên /booking và Quản trị /project/classes
async function createBookingTx(payload) {
  const { memberId, memberName, branch, type, title, date, startTime, notes } = payload;
  if (!title || !String(title).trim()) {
    throw createFieldError(400, 'title', 'Vui lòng nhập tên lịch hẹn (*)')
  }
  const dateDisp = date || formatDateVi(new Date());
  if (!parseDateStrict(dateDisp)) {
    throw createFieldError(400, 'date', 'Ngày đặt lịch không hợp lệ (định dạng dd/mm/yyyy)!');
  }
  const cleanTime = startTime || '08:00';
  if (!/^\d{1,2}:\d{2}(:\d{2})?$/.test(String(cleanTime).trim())) {
    throw createFieldError(400, 'startTime', 'Giờ bắt đầu không hợp lệ (ví dụ: 08:00)!');
  }

  try {
    return await withTransaction(async (conn) => {
      const br = await resolveBranchRow(conn, branch);
      const id = 'bk-' + Date.now();
      const targetMemberId = memberId || 'WTDCC00197642';
      let resolvedName = memberName;
      if (!resolvedName) {
        const [mRows] = await conn.query('SELECT full_name FROM members WHERE id = ? LIMIT 1', [targetMemberId]);
        resolvedName = mRows[0]?.full_name || 'NGUYỄN NGỌC LIÊN';
      }
      await conn.execute(
        `INSERT INTO bookings (id, member_id, member_name, branch_id, branch_name, type, title, booking_date, date_display, start_time, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          id,
          targetMemberId,
          resolvedName,
          br.id,
          br.name,
          type === 'service' ? 'service' : 'personal',
          String(title).trim(),
          toSqlDate(dateDisp),
          dateDisp,
          toSqlTime(cleanTime),
          notes ? String(notes).trim() : null
        ]
      );
      return {
        id,
        memberId: targetMemberId,
        memberName: resolvedName,
        branch: br.name,
        type: type === 'service' ? 'service' : 'personal',
        title: String(title).trim(),
        date: dateDisp,
        startTime: String(cleanTime).slice(0, 5),
        notes: notes || '',
        status: 'pending'
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'memberId');
  }
}

async function updateBookingStatusTx(id, status) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lịch hẹn!');
      }
      const allowed = ['pending', 'approved', 'completed', 'cancelled'];
      const nextStatus = allowed.includes(status) ? status : 'approved';
      await conn.execute('UPDATE bookings SET status = ? WHERE id = ?', [nextStatus, id]);
      return { id, status: nextStatus, memberName: rows[0].member_name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

async function deleteBookingTx(id) {
  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [id]);
      if (rows.length === 0) {
        throw createFieldError(404, 'id', 'Không tìm thấy lịch hẹn cần xóa!');
      }
      await conn.execute('DELETE FROM bookings WHERE id = ?', [id]);
      return { id, memberName: rows[0].member_name };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để ghi nhận lượt điểm danh mới vào bảng checkins MySQL
// Cách code hoạt động: Lưu ngày, giờ, chi nhánh và loại điểm danh cho hội viên hiện tại
async function createCheckinTx({ memberId, branch, type }) {
  try {
    return await withTransaction(async (conn) => {
      const targetId = memberId || 'WTDCC00197642';
      const [mRows] = await conn.query('SELECT id, full_name, branch_name FROM members WHERE id = ? LIMIT 1', [targetId]);
      if (mRows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy thông tin hội viên!');
      }
      const member = mRows[0];
      const br = await resolveBranchRow(conn, branch || member.branch_name);
      const now = new Date();
      const id = 'chk-' + now.getTime();
      const dateDisp = formatDateVi(now);
      const timeDisp = formatTime24(now).slice(0, 5);
      const finalType = type === 'service' ? 'service' : 'member';

      await conn.execute(
        `INSERT INTO checkins (id, member_id, member_name, branch_id, branch_name, checkin_date, date_display, checkin_time, type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, member.id, member.full_name, br.id, br.name, toSqlDate(dateDisp), dateDisp, toSqlTime(timeDisp), finalType]
      );
      await conn.execute('UPDATE members SET points = points + 10 WHERE id = ?', [member.id]);

      return { id, memberId: member.id, memberName: member.full_name, branch: br.name, date: dateDisp, time: timeDisp, type: finalType };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'memberId');
  }
}

// Đây là code để truy vấn chi tiết một biên bản giao ca kèm danh sách giao dịch chi tiết trực tiếp từ MySQL
// Cách code hoạt động: Tìm bản ghi trong handover_records theo id hoặc handover_code, lấy giao dịch gắn handover_id hoặc lọc đúng chi nhánh + ngày + ca từ cash_transactions (fallback sang transactions_snapshot đã lưu) để đảm bảo Mục I và Mục II khớp 100%
async function getHandoverDetailById(idOrCode) {
  try {
    const pool = getPool();
    const cleanKey = String(idOrCode || '').trim();
    if (!cleanKey) {
      throw createFieldError(400, 'id', 'Mã biên bản không hợp lệ.');
    }

    const [rows] = await pool.query(
      `SELECT h.*, b.address AS branch_address, b.short_code AS branch_short_code
       FROM handover_records h
       LEFT JOIN branches b ON b.id = h.branch_id
       WHERE h.id = ? OR h.handover_code = ?
       LIMIT 1`,
      [cleanKey, cleanKey]
    );
    if (rows.length === 0) {
      throw createFieldError(404, 'id', 'Không tìm thấy biên bản giao ca này trong Cơ sở dữ liệu MySQL!');
    }

    const h = rows[0];
    const normShift = normalizeHandoverShift(h.shift);
    const branchShort = h.branch_short_code || h.branch_code || 'CS01';

    const [txRows] = await pool.query(
      'SELECT * FROM cash_transactions WHERE branch_id = ? ORDER BY occurred_at ASC, id ASC',
      [h.branch_id]
    );

    const mappedBranchTx = txRows.map((t) => ({
      id: t.id,
      code: t.transaction_code,
      time: String(t.transaction_time || '').slice(0, 8),
      date: t.date_display,
      branchId: t.branch_id,
      branchCode: t.branch_code,
      branch: t.branch_name,
      shift: normalizeHandoverShift(t.shift),
      shiftName: getStandardShiftName(t.shift),
      member: t.member_name,
      memberName: t.member_name,
      memberCode: t.member_code || t.member_id || '',
      packageName: t.package_name || 'Gói tập',
      description: t.description,
      paymentMethod: t.payment_method,
      amount: Number(t.amount || 0),
      cashier: t.cashier_name,
      handoverId: t.handover_id || null
    }));

    let detailTx = mappedBranchTx.filter((t) => t.handoverId === h.id);
    if (detailTx.length === 0) {
      detailTx = filterShiftTransactionsForDate(mappedBranchTx, {
        branchId: h.branch_id,
        branchCode: branchShort,
        branchName: h.branch_name,
        dateDisplay: h.date_display,
        shift: normShift
      });
    }
    if (detailTx.length === 0 && h.transactions_snapshot) {
      try {
        const snap = JSON.parse(h.transactions_snapshot || '[]');
        if (Array.isArray(snap) && snap.length > 0) {
          detailTx = snap;
        }
      } catch (_err) {
        detailTx = [];
      }
    }

    const normalizedTxs = normalizeHandoverTransactions(detailTx);
    const openingCash = Number(h.opening_cash || 0);
    const totalCashInShift = Number(h.total_cash_in_shift || 0);
    const totalBankInShift = Number(h.total_bank_in_shift || 0);
    const expectedEndingCash = Number(h.expected_ending_cash || (openingCash + totalCashInShift));
    const actualEndingCash = Number(h.actual_ending_cash || 0);
    const difference = Number(h.difference ?? (actualEndingCash - expectedEndingCash));

    return {
      id: h.id,
      handoverCode: h.handover_code,
      createdAt: h.recorded_at ? new Date(h.recorded_at).toISOString() : new Date().toISOString(),
      timestamp: formatHandoverTimestamp(h.timestamp_display, h.date_display),
      date: h.date_display,
      branchId: h.branch_id,
      branchCode: branchShort,
      branch: h.branch_name,
      branchAddress: h.branch_address || h.branch_name,
      shift: normShift,
      shiftName: getStandardShiftName(normShift),
      openingCash,
      totalCashInShift,
      totalBankInShift,
      totalRevenue: totalCashInShift + totalBankInShift,
      expectedEndingCash,
      actualEndingCash,
      difference,
      cashTxCount: normalizedTxs.filter((t) => t.paymentMethod === 'Tiền mặt').length,
      bankTxCount: normalizedTxs.filter((t) => t.paymentMethod === 'Chuyển khoản').length,
      notes: h.notes || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.',
      handoverStaff: normalizeHandoverStaffName(h.handover_staff_name),
      receivingStaff: h.receiving_staff_name,
      status: normalizeHandoverStatus(h.status),
      transactions: normalizedTxs
    };
  } catch (err) {
    throw normalizeRepoError(err, 'id');
  }
}

// Đây là code để lập biên bản giao ca & chốt sổ quỹ an toàn trong bảng handover_records MySQL
// Cách code hoạt động: Kiểm tra hợp lệ tiền thực kiểm/người nhận, khóa chống chốt trùng cùng chi nhánh+ngày+ca (FOR UPDATE), tự tính đối soát từ dữ liệu MySQL thực tế, lưu snapshot và liên kết handover_id cho cash_transactions
async function createHandoverTx(payload) {
  const {
    branch,
    branchCode,
    shift,
    date,
    actualEndingCash,
    notes,
    handoverStaff,
    receivingStaff
  } = payload;

  const finalShift = normalizeHandoverShift(shift || 'morning');
  if (
    finalShift === 'all' ||
    String(branchCode || '').trim().toLowerCase() === 'all' ||
    String(branch || '').trim().toLowerCase() === 'all'
  ) {
    throw createFieldError(400, 'branch', 'Vui lòng chọn một chi nhánh và một ca trực cụ thể trước khi xác nhận chốt sổ!');
  }

  if (actualEndingCash === undefined || actualEndingCash === null || String(actualEndingCash).trim() === '') {
    throw createFieldError(400, 'actualEndingCash', 'Vui lòng nhập số tiền mặt thực kiểm trong két cuối ca!');
  }

  const parsedActualCash = Number(actualEndingCash);
  if (isNaN(parsedActualCash) || parsedActualCash < 0) {
    throw createFieldError(400, 'actualEndingCash', 'Số tiền thực kiểm trong két không hợp lệ (không được nhập số âm)!');
  }

  if (!receivingStaff || !String(receivingStaff).trim()) {
    throw createFieldError(400, 'receivingStaff', 'Vui lòng chọn nhân viên nhận ca kế tiếp!');
  }

  const cleanReceiver = String(receivingStaff).trim();
  const cleanGiver = normalizeHandoverStaffName(handoverStaff || 'Nhân viên giao ca');
  const isSameStaffOrShift =
    cleanReceiver === cleanGiver ||
    (finalShift === 'morning' && cleanReceiver.includes('Lê Minh Khôi')) ||
    (finalShift === 'afternoon' && cleanReceiver.includes('Phạm Thu Hà')) ||
    (finalShift === 'evening' && cleanReceiver.includes('Đặng Quốc Bảo'));

  if (isSameStaffOrShift) {
    throw createFieldError(400, 'receivingStaff', 'Không thể bàn giao cho chính nhân viên hoặc cùng ca trực hiện tại!');
  }

  try {
    return await withTransaction(async (conn) => {
      const br = await resolveBranchRow(conn, branch, branchCode);
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const dateDisp = normalizeDateDisplayVi(date, formatDateVi(now));
      const handoverDate = toSqlDate(dateDisp);
      const brShort = br.short_code || branchCode || 'CS01';

      const [dupRows] = await conn.query(
        `SELECT id, handover_code FROM handover_records
         WHERE branch_id = ? AND handover_date = ? AND (shift = ? OR (? = 'evening' AND shift = 'night'))
         LIMIT 1 FOR UPDATE`,
        [br.id, handoverDate, finalShift, finalShift]
      );
      if (dupRows.length > 0) {
        throw createFieldError(
          409,
          'shift',
          `Ca trực này đã được chốt sổ và giao ca trước đó (Mã biên bản: ${dupRows[0].handover_code}), không thể chốt trùng lặp!`
        );
      }

      const [priorRows] = await conn.query(
        'SELECT id, handover_code, date_display, shift, actual_ending_cash, recorded_at FROM handover_records WHERE branch_id = ?',
        [br.id]
      );
      const mappedPrior = priorRows.map((r) => ({
        id: r.id,
        handoverCode: r.handover_code,
        date: r.date_display,
        branchId: br.id,
        branchCode: brShort,
        shift: normalizeHandoverShift(r.shift),
        actualEndingCash: Number(r.actual_ending_cash || 0),
        createdAt: r.recorded_at ? new Date(r.recorded_at).toISOString() : ''
      }));
      const { openingCash: resolvedOpeningCash } = resolveOpeningCashForShift(mappedPrior, {
        branchId: br.id,
        branchCode: brShort,
        dateDisplay: dateDisp,
        shift: finalShift
      });

      const [txRows] = await conn.query(
        'SELECT * FROM cash_transactions WHERE branch_id = ? ORDER BY occurred_at ASC, id ASC',
        [br.id]
      );
      const mappedBranchTx = txRows.map((t) => ({
        id: t.id,
        code: t.transaction_code,
        time: String(t.transaction_time || '').slice(0, 8),
        date: t.date_display,
        branchId: t.branch_id,
        branchCode: t.branch_code,
        branch: t.branch_name,
        shift: normalizeHandoverShift(t.shift),
        shiftName: getStandardShiftName(t.shift),
        member: t.member_name,
        memberName: t.member_name,
        memberCode: t.member_code || t.member_id || '',
        packageName: t.package_name || 'Gói tập',
        description: t.description,
        paymentMethod: t.payment_method,
        amount: Number(t.amount || 0),
        cashier: t.cashier_name
      }));

      const snapshotTx = normalizeHandoverTransactions(
        filterShiftTransactionsForDate(mappedBranchTx, {
          branchId: br.id,
          branchCode: brShort,
          branchName: br.name,
          dateDisplay: dateDisp,
          shift: finalShift
        })
      );

      const totalCashInShift = snapshotTx
        .filter((t) => t.paymentMethod === 'Tiền mặt')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      const totalBankInShift = snapshotTx
        .filter((t) => t.paymentMethod === 'Chuyển khoản')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      const expectedEndingCash = resolvedOpeningCash + totalCashInShift;
      const diff = parsedActualCash - expectedEndingCash;

      if (diff !== 0 && (!notes || !String(notes).trim())) {
        throw createFieldError(
          400,
          'notes',
          'Số tiền thực kiểm bị chênh lệch so với sổ sách! Vui lòng nhập lý do chênh lệch / ghi chú bàn giao.'
        );
      }

      const ymdCompact = handoverDate.replace(/-/g, '');
      const shiftTag = finalShift === 'morning' ? 'CA1' : (finalShift === 'afternoon' ? 'CA2' : 'CA3');
      let handoverCode = `BB-${ymdCompact}-${brShort}-${shiftTag}`;
      const [codeDup] = await conn.query('SELECT id FROM handover_records WHERE handover_code = ? LIMIT 1', [handoverCode]);
      if (codeDup.length > 0) {
        handoverCode = `${handoverCode}-${Math.floor(100 + Math.random() * 900)}`;
      }

      const id = 'ho_' + now.getTime();
      const timeDisplay = `${pad(now.getHours())}:${pad(now.getMinutes())} - ${formatDateVi(now)}`;
      const recordedAtSql = `${toSqlDate(formatDateVi(now))} ${formatTime24(now)}`;
      const finalShiftName = getStandardShiftName(finalShift);
      const finalNotes = (notes || '').trim() || 'Bàn giao đầy đủ quỹ két và trang thiết bị bàn lễ tân.';

      const [staffRows] = await conn.query('SELECT id, full_name FROM staff_accounts');
      const findStaffId = (nameStr) => {
        if (!nameStr) return null;
        const found = staffRows.find((s) => String(nameStr).includes(s.full_name));
        return found ? found.id : null;
      };

      await conn.execute(
        `INSERT INTO handover_records
          (id, handover_code, handover_date, date_display, timestamp_display, branch_id, branch_code, branch_name,
           shift, shift_name, opening_cash, total_cash_in_shift, total_bank_in_shift, expected_ending_cash,
           actual_ending_cash, difference, notes, handover_staff_id, handover_staff_name,
           receiving_staff_id, receiving_staff_name, status, transactions_snapshot, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Đã chốt & Giao ca', ?, ?)`,
        [
          id,
          handoverCode,
          handoverDate,
          dateDisp,
          timeDisplay,
          br.id,
          brShort,
          br.name,
          finalShift,
          finalShiftName,
          resolvedOpeningCash,
          totalCashInShift,
          totalBankInShift,
          expectedEndingCash,
          parsedActualCash,
          diff,
          finalNotes,
          findStaffId(cleanGiver),
          cleanGiver,
          findStaffId(cleanReceiver),
          cleanReceiver,
          JSON.stringify(snapshotTx),
          recordedAtSql
        ]
      );

      if (snapshotTx.length > 0) {
        const txIds = snapshotTx.map((t) => t.id).filter(Boolean);
        if (txIds.length > 0) {
          const placeholders = txIds.map(() => '?').join(',');
          await conn.execute(
            `UPDATE cash_transactions SET handover_id = ? WHERE id IN (${placeholders})`,
            [id, ...txIds]
          );
        }
      }

      return {
        id,
        handoverCode,
        createdAt: now.toISOString(),
        timestamp: timeDisplay,
        date: dateDisp,
        branchId: br.id,
        branch: br.name,
        branchAddress: br.address || br.name,
        branchCode: brShort,
        shift: finalShift,
        shiftName: finalShiftName,
        openingCash: resolvedOpeningCash,
        totalCashInShift,
        totalBankInShift,
        totalRevenue: totalCashInShift + totalBankInShift,
        expectedEndingCash,
        actualEndingCash: parsedActualCash,
        difference: diff,
        notes: finalNotes,
        handoverStaff: cleanGiver,
        receivingStaff: cleanReceiver,
        status: 'Đã chốt & Giao ca',
        transactions: snapshotTx
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'receivingStaff');
  }
}

// Đây là code để xử lý làm tròn số tiền khấu trừ và tiền đóng thêm về bội số 1.000 đồng
// Cách code hoạt động: Dùng công thức Math.round(giaTri / 1000) * 1000 để đảm bảo mọi khoản khấu trừ, chênh lệch và phiếu thu sổ quỹ đều chẵn nghìn đồng
function roundToThousandVnd(amount) {
  const num = Number(amount) || 0;
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num / 1000) * 1000;
}

// Đây là code để xử lý nâng hạng thẻ hội viên an toàn sổ sách trong giao dịch MySQL
// Cách code hoạt động: Khóa hợp đồng gốc FOR UPDATE, kiểm tra hạng gói đích cao hơn gói hiện tại, áp dụng nâng hạng giữa kỳ (> 5 ngày: khấu trừ theo ngày còn lại đã làm tròn 1.000 đ) hoặc gia hạn nâng hạng (<= 5 ngày), cập nhật hợp đồng cũ sang đã nâng hạng, tạo hợp đồng mới và ghi đúng số tiền đóng thêm vào cash_transactions
async function upgradeContractTierTx(contractId, payload = {}, currentUser = null) {
  const targetPackageId = String(payload.targetPackageId || payload.packageId || '').trim();
  const requestedMode = String(payload.mode || 'AUTO').trim().toUpperCase();
  const startOption = String(payload.startOption || 'TODAY').trim().toUpperCase();
  const paymentMethod = payload.paymentMethod === 'Tiền mặt' ? 'Tiền mặt' : 'Chuyển khoản';

  if (!targetPackageId) {
    throw createFieldError(400, 'targetPackageId', 'Vui lòng chọn gói hạng thẻ muốn nâng cấp!');
  }

  try {
    return await withTransaction(async (conn) => {
      const [ctRows] = await conn.query('SELECT * FROM contracts WHERE id = ? OR code = ? LIMIT 1 FOR UPDATE', [contractId, contractId]);
      if (ctRows.length === 0) {
        throw createFieldError(404, 'contractId', 'Không tìm thấy hợp đồng gốc cần nâng hạng!');
      }
      const oldContract = ctRows[0];
      const oldStatusUpper = String(oldContract.status || 'ACTIVE').toUpperCase();

      if (oldStatusUpper === 'UPGRADED') {
        throw createFieldError(400, 'contractId', 'Hợp đồng này đã được nâng hạng trước đó, không thể thực hiện nâng hạng lại!');
      }
      if (oldStatusUpper === 'CANCELLED') {
        throw createFieldError(400, 'contractId', 'Hợp đồng đã bị hủy, không thể thực hiện nâng hạng!');
      }
      if (oldStatusUpper === 'PENDING_PAYMENT' && Number(oldContract.remaining_debt || 0) > 0) {
        throw createFieldError(400, 'contractId', 'Hợp đồng hiện còn công nợ chưa thanh toán đủ, vui lòng thanh toán hết công nợ trước khi nâng hạng!');
      }
      if (oldContract.type === 'service') {
        throw createFieldError(400, 'contractId', 'Chỉ áp dụng nâng cấp bậc hạng đối với Hợp đồng Thẻ Hội Viên!');
      }

      const [oldPkgRows] = await conn.query(
        'SELECT * FROM membership_packages WHERE id = ? OR LOWER(name) = LOWER(?) LIMIT 1',
        [oldContract.package_id || '', oldContract.package_name || '']
      );
      const oldPkg = oldPkgRows[0] || null;
      const oldTier = Number((oldPkg && oldPkg.tier_level) || 1);

      const [newPkgRows] = await conn.query(
        'SELECT * FROM membership_packages WHERE (id = ? OR code = ?) AND is_active = 1 LIMIT 1',
        [targetPackageId, targetPackageId]
      );
      if (newPkgRows.length === 0) {
        throw createFieldError(404, 'targetPackageId', 'Không tìm thấy gói hạng thẻ đích hoặc gói đã ngưng mở bán!');
      }
      const newPkg = newPkgRows[0];
      const newCategory = String(newPkg.category || '').toUpperCase();
      const newTier = Number(newPkg.tier_level || 0);

      if (newCategory !== 'MEMBERSHIP') {
        throw createFieldError(400, 'targetPackageId', 'Chỉ được phép nâng hạng lên các gói thuộc nhóm Hạng Thẻ Hội Viên!');
      }
      if (newTier <= oldTier) {
        throw createFieldError(
          400,
          'targetPackageId',
          `Vui lòng chọn gói nâng hạng có cấp bậc cao hơn hạng thẻ hiện tại (hiện tại là Cấp ${oldTier}).`
        );
      }

      const todayMid = new Date();
      todayMid.setHours(0, 0, 0, 0);
      const startDt = oldContract.start_date ? new Date(oldContract.start_date) : parseDateStrict(oldContract.start_date_display);
      const endDt = oldContract.end_date ? new Date(oldContract.end_date) : parseDateStrict(oldContract.end_date_display);
      const endMid = endDt ? new Date(endDt) : new Date(todayMid.getTime());
      endMid.setHours(0, 0, 0, 0);

      const totalDays = Math.max(
        1,
        Number(oldContract.total_days || (startDt && endDt ? Math.round((endMid - new Date(startDt).setHours(0, 0, 0, 0)) / 86400000) : inferDaysFromPackageName(oldContract.package_name, 'membership')))
      );
      const remainingDays = (oldStatusUpper === 'EXPIRED' || endMid < todayMid)
        ? 0
        : Math.min(totalDays, Math.max(0, Math.round((endMid - todayMid) / 86400000)));
      const workedDays = Math.max(0, Math.min(totalDays, totalDays - remainingDays));

      if (requestedMode === 'MID_TERM') {
        if (oldStatusUpper === 'EXPIRED' || remainingDays <= 0) {
          throw createFieldError(
            400,
            'mode',
            'Hợp đồng gốc đã hết hạn hoặc không còn ngày sử dụng (0 ngày còn lại), không thể nâng hạng khấu trừ giữa kỳ!'
          );
        }
        if (remainingDays <= 5) {
          throw createFieldError(
            400,
            'mode',
            `Hợp đồng chỉ còn ${remainingDays} ngày sử dụng (từ 5 ngày trở xuống), chỉ được áp dụng chế độ Gia hạn nâng hạng cuối kỳ!`
          );
        }
      }

      const effectiveMode = (oldStatusUpper === 'ACTIVE' && remainingDays > 5) ? 'MID_TERM' : 'RENEW_END';
      const oldPaid = Number(oldContract.paid_amount || oldContract.total_price || 0);
      const newPrice = roundToThousandVnd(newPkg.price || 0);

      let upgradeCreditAmount = 0;
      let netPayableAmount = newPrice;
      let newStartDt = new Date(todayMid.getTime());

      if (effectiveMode === 'MID_TERM') {
        const rawRemainingValue = (oldPaid * remainingDays) / totalDays;
        upgradeCreditAmount = roundToThousandVnd(rawRemainingValue);
        netPayableAmount = Math.max(0, newPrice - upgradeCreditAmount);
      } else {
        upgradeCreditAmount = 0;
        netPayableAmount = newPrice;
        if (startOption === 'AFTER_OLD_END' && endMid >= todayMid) {
          newStartDt = new Date(endMid.getTime() + 86400000);
        }
      }

      const newDurationDays = Math.max(1, Number(newPkg.duration_days || 30));
      const newEndDt = new Date(newStartDt.getTime() + newDurationDays * 86400000);
      const now = new Date();
      const todayDisp = formatDateVi(now);
      const newStartDisp = formatDateVi(newStartDt);
      const newEndDisp = formatDateVi(newEndDt);

      const br = payload.branch
        ? await resolveBranchRow(conn, payload.branch, payload.branchCode)
        : { id: oldContract.branch_id, short_code: oldContract.branch_code || 'CS01', name: oldContract.branch_name };
      const brShort = br.short_code || 'CS01';

      // 1. Giữ nguyên toàn bộ lịch sử tài chính hợp đồng cũ, chỉ chuyển trạng thái sang UPGRADED
      await conn.execute(
        `UPDATE contracts
         SET status = 'UPGRADED',
             worked_days = ?,
             remaining_days = 0,
             upgraded_at = NOW(),
             upgraded_end_date_display = ?
         WHERE id = ?`,
        [workedDays, todayDisp, oldContract.id]
      );

      // 2. Tạo bản ghi hợp đồng mới gắn parent_contract_id, upgrade_credit_amount và net_payable_amount
      const shiftInfo = detectShiftFromDate(now);
      const activeShift = normalizeHandoverShift(payload.shift || shiftInfo.shift);
      const activeShiftName = getStandardShiftName(activeShift);
      const newContractId = 'c_upg_' + now.getTime();
      const newCode = `UPG-${brShort}-${todayDisp.replace(/\//g, '').slice(0, 4)}-${String(now.getTime()).slice(-4)}`;

      await conn.execute(
        `INSERT INTO contracts
          (id, code, member_id, member_name, package_id, package_name, type, parent_contract_id,
           upgrade_credit_amount, net_payable_amount, branch_id, branch_code, branch_name, shift,
           total_price, paid_amount, remaining_debt, start_date, end_date, start_date_display, end_date_display,
           total_days, worked_days, remaining_days, total_sessions, worked_sessions, remaining_sessions, status)
         VALUES (?, ?, ?, ?, ?, ?, 'membership', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, 0, ?, NULL, 0, 0, 'ACTIVE')`,
        [
          newContractId,
          newCode,
          oldContract.member_id,
          oldContract.member_name,
          newPkg.id,
          newPkg.name,
          oldContract.id,
          upgradeCreditAmount,
          netPayableAmount,
          br.id,
          brShort,
          br.name,
          activeShift,
          newPrice,
          netPayableAmount,
          fmtYmdLocal(newStartDt),
          fmtYmdLocal(newEndDt),
          newStartDisp,
          newEndDisp,
          newDurationDays,
          newDurationDays
        ]
      );

      // Chuyển các member_addons đang ACTIVE gắn theo hợp đồng cũ sang gắn hợp đồng mới để hội viên tiếp tục sử dụng bình thường
      await conn.execute(
        "UPDATE member_addons SET contract_id = ? WHERE contract_id = ? AND status = 'ACTIVE'",
        [newContractId, oldContract.id]
      ).catch(() => {});

      // 3. Chỉ ghi nhận đúng số tiền chênh lệch thực thu (netPayableAmount) vào Sổ quỹ chi nhánh & ca trực hiện tại
      let txCode = null;
      if (netPayableAmount > 0) {
        txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
        const dateDisp = formatDateVi(now);
        const timeStr = formatTime24(now);
        const sqlDate = toSqlDate(dateDisp);
        const cashierName = (currentUser && currentUser.fullName) || 'Lê Minh Khôi';

        await conn.execute(
          `INSERT INTO cash_transactions
            (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
             branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
             contract_id, package_id, package_name, description, payment_method, amount, cashier_account_id, cashier_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            txCode,
            txCode,
            sqlDate,
            timeStr,
            `${sqlDate} ${timeStr}`,
            dateDisp,
            br.id,
            brShort,
            br.name,
            activeShift,
            activeShiftName,
            oldContract.member_id,
            oldContract.member_id,
            oldContract.member_name,
            newContractId,
            newPkg.id,
            newPkg.name,
            `Nâng hạng thẻ ${oldContract.package_name} -> ${newPkg.name} (${newCode}, khấu trừ ${new Intl.NumberFormat('vi-VN').format(upgradeCreditAmount)} đ)`,
            paymentMethod,
            netPayableAmount,
            (currentUser && currentUser.id) || null,
            cashierName
          ]
        );
      }

      const notifId = 'notif-upg-' + now.getTime();
      const notifTime = `${todayDisp} ${formatTime24(now).slice(0, 5)}`;
      await conn.execute(
        `INSERT INTO notifications (id, category, title, content, target, target_member_id, time_display, notified_at, is_read)
         VALUES (?, 'system', ?, ?, ?, ?, ?, ?, 0)`,
        [
          notifId,
          'Nâng hạng thẻ hội viên thành công',
          `Thẻ của bạn đã được nâng hạng từ ${oldContract.package_name} lên ${newPkg.name} (${newCode}). Hiệu lực tới ${newEndDisp}.`,
          oldContract.member_name,
          oldContract.member_id,
          notifTime,
          toSqlDateTime(notifTime)
        ]
      ).catch(() => {});

      return {
        mode: effectiveMode,
        oldContractId: oldContract.id,
        oldContractCode: oldContract.code,
        oldStatus: 'UPGRADED',
        newContractId,
        newContractCode: newCode,
        targetPackageName: newPkg.name,
        targetTierLevel: newTier,
        newPrice,
        remainingDays,
        totalDays,
        upgradeCreditAmount,
        netPayableAmount,
        startDate: newStartDisp,
        endDate: newEndDisp,
        branch: br.name,
        branchCode: brShort,
        shift: activeShift,
        transactionCode: txCode
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'targetPackageId');
  }
}

// Đây là code để mua thêm dịch vụ cộng thêm (Add-on) gắn vào hội viên đang tập và đồng bộ phiếu thu sang Sổ quỹ
// Cách code hoạt động: Xác thực danh sách gói ADDON được chọn, thêm bản ghi mới vào member_addons và ghi cash_transactions đúng tổng tiền thực thu cho /project/handover
async function purchaseMemberAddonsTx(payload = {}, currentUser = null) {
  const memberId = String(payload.memberId || '').trim();
  const contractId = payload.contractId ? String(payload.contractId).trim() : null;
  const addonIds = Array.isArray(payload.addonPackageIds) ? [...new Set(payload.addonPackageIds.map((x) => String(x || '').trim()).filter(Boolean))] : [];
  const paymentMethod = payload.paymentMethod === 'Tiền mặt' ? 'Tiền mặt' : 'Chuyển khoản';

  if (!memberId) {
    throw createFieldError(400, 'memberId', 'Vui lòng chọn hội viên cần gắn dịch vụ cộng thêm!');
  }
  if (addonIds.length === 0) {
    throw createFieldError(400, 'addonPackageIds', 'Vui lòng chọn ít nhất 1 dịch vụ cộng thêm (Add-on)!');
  }

  try {
    return await withTransaction(async (conn) => {
      const [mRows] = await conn.query('SELECT * FROM members WHERE id = ? OR member_code = ? LIMIT 1', [memberId, memberId]);
      if (mRows.length === 0) {
        throw createFieldError(404, 'memberId', 'Không tìm thấy hồ sơ hội viên trong Cơ sở dữ liệu MySQL!');
      }
      const member = mRows[0];

      const placeholders = addonIds.map(() => '?').join(',');
      const [pkgRows] = await conn.query(
        `SELECT * FROM membership_packages WHERE id IN (${placeholders}) AND is_active = 1`,
        addonIds
      );
      if (pkgRows.length === 0) {
        throw createFieldError(404, 'addonPackageIds', 'Không tìm thấy dịch vụ cộng thêm hợp lệ hoặc dịch vụ đã ngưng mở bán!');
      }

      const br = await resolveBranchRow(conn, payload.branch || member.branch_name, payload.branchCode);
      const brShort = br.short_code || 'CS01';
      const now = new Date();
      const todayMid = new Date(now);
      todayMid.setHours(0, 0, 0, 0);
      const shiftInfo = detectShiftFromDate(now);
      const activeShift = normalizeHandoverShift(payload.shift || shiftInfo.shift);
      const activeShiftName = getStandardShiftName(activeShift);

      let totalPaid = 0;
      const insertedAddons = [];

      for (const sub of pkgRows) {
        const adUnit = String(sub.unit_type || 'CREDITS').toUpperCase();
        const adDays = Number(sub.duration_days || (adUnit === 'CREDITS' ? 90 : 30));
        const adEnd = new Date(todayMid.getTime() + adDays * 86400000);
        const adCredits = adUnit === 'CREDITS' ? Number(sub.total_credits || 1) : 0;
        const adPrice = Math.round(Number(sub.price || 0));
        totalPaid += adPrice;

        const [ins] = await conn.execute(
          `INSERT INTO member_addons
            (member_id, contract_id, package_id, addon_name, branch_code, unit_type, start_date, end_date, total_credits, used_credits, price_paid, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'ACTIVE')`,
          [
            member.id,
            contractId || null,
            sub.id,
            sub.name,
            brShort,
            adUnit,
            fmtYmdLocal(todayMid),
            fmtYmdLocal(adEnd),
            adCredits,
            adPrice
          ]
        );
        insertedAddons.push({
          id: ins.insertId,
          memberId: member.id,
          contractId: contractId || null,
          packageId: sub.id,
          addonName: sub.name,
          unitType: adUnit,
          totalCredits: adCredits,
          usedCredits: 0,
          remainingCredits: adUnit === 'CREDITS' ? adCredits : null,
          pricePaid: adPrice,
          startDate: formatDateVi(todayMid),
          endDate: formatDateVi(adEnd),
          status: 'ACTIVE'
        });
      }

      let txCode = null;
      if (totalPaid > 0) {
        txCode = 'GD-' + Math.floor(100000 + Math.random() * 900000);
        const dateDisp = formatDateVi(now);
        const timeStr = formatTime24(now);
        const sqlDate = toSqlDate(dateDisp);
        const cashierName = (currentUser && currentUser.fullName) || 'Lê Minh Khôi';
        const firstPkg = pkgRows[0];

        await conn.execute(
          `INSERT INTO cash_transactions
            (id, transaction_code, transaction_date, transaction_time, occurred_at, date_display,
             branch_id, branch_code, branch_name, shift, shift_name, member_id, member_code, member_name,
             contract_id, package_id, package_name, description, payment_method, amount, cashier_account_id, cashier_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            txCode,
            txCode,
            sqlDate,
            timeStr,
            `${sqlDate} ${timeStr}`,
            dateDisp,
            br.id,
            brShort,
            br.name,
            activeShift,
            activeShiftName,
            member.id,
            member.member_code || member.id,
            member.full_name,
            contractId || null,
            firstPkg ? firstPkg.id : null,
            pkgRows.length === 1 ? firstPkg.name : `${pkgRows.length} dịch vụ Add-on`,
            `Mua thêm dịch vụ Add-on cho ${member.full_name}: ${pkgRows.map((p) => p.name).join(', ')}`.slice(0, 490),
            paymentMethod,
            totalPaid,
            (currentUser && currentUser.id) || null,
            cashierName
          ]
        );
      }

      return {
        memberId: member.id,
        memberName: member.full_name,
        totalPaid,
        addons: insertedAddons,
        transactionCode: txCode
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'addonPackageIds');
  }
}

// Đây là code để xử lý trừ 1 lượt sử dụng dịch vụ cộng thêm (Whey/BCAA, Xông hơi, Giãn cơ) tại quầy và ghi lịch sử sử dụng
// Cách code hoạt động: Khóa dòng member_addons FOR UPDATE, kiểm tra còn hạn & chưa hết lượt (used_credits < total_credits), tăng used_credits + 1, tự động chuyển USED_UP nếu hết lượt và lưu addon_usage_logs
async function useMemberAddonCreditTx(addonId, payload = {}, currentUser = null) {
  const idNum = Number(addonId);
  if (!idNum || isNaN(idNum)) {
    throw createFieldError(400, 'addonId', 'Mã dịch vụ cộng thêm không hợp lệ!');
  }

  try {
    return await withTransaction(async (conn) => {
      const [rows] = await conn.query('SELECT * FROM member_addons WHERE id = ? LIMIT 1 FOR UPDATE', [idNum]);
      if (rows.length === 0) {
        throw createFieldError(404, 'addonId', 'Không tìm thấy dịch vụ cộng thêm này của hội viên!');
      }
      const addon = rows[0];
      const unitType = String(addon.unit_type || 'CREDITS').toUpperCase();
      const statusUpper = String(addon.status || 'ACTIVE').toUpperCase();
      const endDt = addon.end_date ? new Date(addon.end_date) : new Date();
      endDt.setHours(0, 0, 0, 0);
      const todayMid = new Date();
      todayMid.setHours(0, 0, 0, 0);

      if (unitType !== 'CREDITS') {
        throw createFieldError(400, 'addonId', 'Dịch vụ này áp dụng theo thời hạn ngày, không thực hiện trừ theo từng lượt!');
      }
      if (statusUpper === 'EXPIRED' || endDt < todayMid) {
        await conn.execute("UPDATE member_addons SET status = 'EXPIRED' WHERE id = ?", [addon.id]);
        throw createFieldError(400, 'addonId', `Dịch vụ "${addon.addon_name}" đã hết hạn sử dụng (${formatDateVi(endDt)}), không thể trừ lượt!`);
      }

      const totalCredits = Number(addon.total_credits || 0);
      const usedCredits = Number(addon.used_credits || 0);
      if (statusUpper === 'USED_UP' || usedCredits >= totalCredits) {
        if (statusUpper !== 'USED_UP') {
          await conn.execute("UPDATE member_addons SET status = 'USED_UP' WHERE id = ?", [addon.id]);
        }
        throw createFieldError(400, 'addonId', `Dịch vụ "${addon.addon_name}" đã dùng hết lượt (${usedCredits}/${totalCredits}), không thể trừ thêm!`);
      }

      const nextUsed = usedCredits + 1;
      const nextStatus = nextUsed >= totalCredits ? 'USED_UP' : 'ACTIVE';
      const remainingCredits = Math.max(0, totalCredits - nextUsed);
      const staffName = (currentUser && currentUser.fullName) || String(payload.staffName || 'Nhân viên quầy lễ tân').trim();
      const branchCode = String(payload.branchCode || addon.branch_code || 'CS01').trim();
      const note = String(payload.note || `Sử dụng 1 lượt ${addon.addon_name}`).trim().slice(0, 250);

      await conn.execute(
        'UPDATE member_addons SET used_credits = ?, status = ? WHERE id = ?',
        [nextUsed, nextStatus, addon.id]
      );

      const [logRes] = await conn.execute(
        `INSERT INTO addon_usage_logs (member_addon_id, member_id, branch_code, used_by_staff, note, used_at)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [addon.id, addon.member_id, branchCode, staffName, note]
      );

      return {
        id: addon.id,
        memberId: addon.member_id,
        addonName: addon.addon_name,
        totalCredits,
        usedCredits: nextUsed,
        remainingCredits,
        status: nextStatus,
        log: {
          id: logRes.insertId,
          memberAddonId: addon.id,
          memberId: addon.member_id,
          branchCode,
          usedByStaff: staffName,
          note,
          usedAt: formatHandoverTimestamp(`${formatTime24(new Date())} - ${formatDateVi(new Date())}`)
        }
      };
    });
  } catch (err) {
    throw normalizeRepoError(err, 'addonId');
  }
}

// Đây là code để lấy danh sách dịch vụ cộng thêm (member_addons) theo hội viên hoặc hợp đồng từ MySQL
// Cách code hoạt động: Đọc từ loadDbSnapshot() để kế thừa logs và trạng thái thời gian thực
async function listMemberAddons(filters = {}) {
  const db = await loadDbSnapshot();
  let list = db.memberAddons || [];
  if (filters.memberId) {
    list = list.filter((a) => a.memberId === filters.memberId);
  }
  if (filters.contractId) {
    list = list.filter((a) => a.contractId === filters.contractId);
  }
  return list;
}

module.exports = {
  loadDbSnapshot,
  listMembers,
  getMemberById,
  createMemberTx,
  updateMemberTx,
  toggleLockMemberTx,
  deleteMemberTx,
  authenticateMemberTx,
  activateMemberAppAccountTx,
  changeMemberPasswordTx,
  createPackageTx,
  updatePackageTx,
  togglePackageStatusTx,
  deletePackageTx,
  createContractTx,
  updateContractTx,
  deleteContractTx,
  upgradeContractTierTx,
  purchaseMemberAddonsTx,
  useMemberAddonCreditTx,
  listMemberAddons,
  payContractDebtTx,
  createMemberOrderTx,
  createVoucherTx,
  updateVoucherTx,
  deleteVoucherTx,
  createClassTx,
  getClassById,
  updateClassTx,
  moveOrResizeClassScheduleTx,
  deleteClassScheduleSessionTx,
  deleteClassTx,
  buildScheduleSummaryFromSessions,
  enrollMemberInClassTx,
  unenrollMemberFromClassTx,
  updateBranchTx,
  deleteBranchTx,
  createNotificationTx,
  deleteNotificationTx,
  markAllNotificationsReadTx,
  createBookingTx,
  updateBookingStatusTx,
  deleteBookingTx,
  createCheckinTx,
  getHandoverDetailById,
  createHandoverTx,
  normalizeHandoverShift,
  getStandardShiftName,
  normalizeDateDisplayVi,
  formatHandoverTimestamp,
  normalizeHandoverStaffName,
  normalizeHandoverStatus,
  normalizeHandoverTransactions,
  filterShiftTransactionsForDate,
  resolveOpeningCashForShift,
  withTransaction,
  createFieldError,
  normalizeRepoError,
  formatDateVi,
  formatTime24,
  detectShiftFromDate
};
