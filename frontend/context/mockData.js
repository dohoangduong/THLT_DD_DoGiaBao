// 1. Đây là code định nghĩa Cơ sở dữ liệu mẫu toàn cục (Centralized Mock Database) cho Gays Station
// 2. Cách code hoạt động: Cung cấp đầy đủ 10 bảng dữ liệu chuẩn hóa, lấy hội viên "NGUYỄN NGỌC LIÊN" làm trung tâm, đồng bộ 2 chiều với các màn hình App qua React Context và localStorage
// ==========================================
// 1. DANH SÁCH HỘI VIÊN (MEMBERS)
// ==========================================
export const INITIAL_MEMBERS = [{
  id: 'WTDCC00197642',
  memberId: 'WTDCC00197642',
  oldMemberId: 'HV-005092',
  fullName: 'NGUYỄN NGỌC LIÊN',
  role: 'member',
  phoneNumber: '0355670212',
  secondaryPhone: '0889555569',
  email: 'nguyenngoclien@gmail.com',
  gender: 'female',
  birthDate: '15/08/2000',
  idCard: '079300012345',
  height: '165',
  weight: '52',
  address: '342 Tô Ký, Quận 12, TP.HCM',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  points: 320,
  password: '123456',
  status: 'active',
  // 'active' | 'blocked'
  avatar: null,
  avatarUri: null,
  dependents: 'Chưa có người phụ thuộc',
  isPrimary: true
}, {
  id: 'HV-001001',
  memberId: 'HV-001001',
  fullName: 'Trần Văn Nam',
  phoneNumber: '0901234567',
  email: 'nam.tran@gmail.com',
  gender: 'male',
  birthDate: '12/03/1998',
  idCard: '079200011111',
  height: '175',
  weight: '70',
  address: 'Bình Thạnh, TP.HCM',
  branch: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  points: 150,
  password: '123456',
  status: 'active',
  avatarUri: null,
  dependents: '1 con nhỏ',
  isPrimary: false
}, {
  id: 'HV-001002',
  memberId: 'HV-001002',
  fullName: 'Lê Thị Mai',
  phoneNumber: '0912345678',
  email: 'mai.le@gmail.com',
  gender: 'female',
  birthDate: '25/11/2001',
  idCard: '079300022222',
  height: '160',
  weight: '48',
  address: 'Gò Vấp, TP.HCM',
  branch: 'Gays Station 262 Đường Quảng Hàm Gò Vấp',
  points: 240,
  password: '123456',
  status: 'active',
  avatarUri: null,
  dependents: 'Chưa có người phụ thuộc',
  isPrimary: false
}, {
  id: 'HV-001003',
  memberId: 'HV-001003',
  fullName: 'Phạm Hoàng Long',
  phoneNumber: '0987654321',
  email: 'long.pham@gmail.com',
  gender: 'male',
  birthDate: '08/07/1995',
  idCard: '079199533333',
  height: '180',
  weight: '82',
  address: 'Tân Phú, TP.HCM',
  branch: 'Gays Station 58 Kênh Tân Hóa Tân Phú',
  points: 80,
  password: '123456',
  status: 'active',
  avatarUri: null,
  dependents: 'Chưa có người phụ thuộc',
  isPrimary: false
}, {
  id: 'HV-001004',
  memberId: 'HV-001004',
  fullName: 'Đặng Thu Thảo',
  phoneNumber: '0934567890',
  email: 'thao.dang@gmail.com',
  gender: 'female',
  birthDate: '19/04/2002',
  idCard: '079300044444',
  height: '168',
  weight: '50',
  address: 'Thủ Đức, TP.HCM',
  branch: 'Gays Station 56 Dân Chủ Thủ Đức',
  points: 410,
  password: '123456',
  status: 'active',
  avatarUri: null,
  dependents: 'Chưa có người phụ thuộc',
  isPrimary: false
}, {
  id: 'HV-001005',
  memberId: 'HV-001005',
  fullName: 'Vũ Minh Tuấn',
  phoneNumber: '0978901234',
  email: 'tuan.vu@gmail.com',
  gender: 'male',
  birthDate: '30/09/1997',
  idCard: '079199755555',
  height: '172',
  weight: '68',
  address: 'Quận 7, TP.HCM',
  branch: 'Gays Station 69 đường số 25 Tân Quy',
  points: 20,
  password: '123456',
  status: 'blocked',
  avatarUri: null,
  dependents: 'Chưa có người phụ thuộc',
  isPrimary: false
}];

// ==========================================
// 2. DANH SÁCH HỢP ĐỒNG & CÔNG NỢ (CONTRACTS)
// ==========================================
export const INITIAL_CONTRACTS = [{
  id: 'c1',
  code: 'WTKM-05102026-5092',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  type: 'membership',
  // 'membership' | 'service'
  packageName: 'GÓI 1 THÁNG',
  price: 320000,
  paidAmount: 320000,
  remainingDebt: 0,
  startDate: '05/10/2026',
  endDate: '05/11/2026',
  totalDays: 31,
  workedDays: 7,
  remainingDays: 13,
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  status: 'active',
  // 'active' | 'expired' | 'pending_payment'
  paymentHistory: [{
    round: 1,
    date: '05/10/2026 18:01',
    amount: 320000,
    method: 'Tiền mặt'
  }]
}, {
  id: 'c2',
  code: 'PTKM-10102026-1024',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  type: 'service',
  packageName: 'GÓI PT 3 BUỔI',
  price: 900000,
  paidAmount: 900000,
  remainingDebt: 0,
  startDate: '10/10/2026',
  endDate: '05/11/2026',
  totalSessions: 3,
  workedSessions: 1,
  remainingSessions: 2,
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  status: 'active',
  paymentHistory: [{
    round: 1,
    date: '10/10/2026 09:30',
    amount: 900000,
    method: 'Chuyển khoản QR'
  }]
}, {
  id: 'c3',
  code: 'WTKM-01102026-8888',
  memberId: 'HV-001001',
  memberName: 'Trần Văn Nam',
  type: 'membership',
  packageName: 'GÓI 3 + 1 THÁNG',
  price: 960000,
  paidAmount: 500000,
  remainingDebt: 460000,
  startDate: '01/10/2026',
  endDate: '01/02/2027',
  totalDays: 120,
  workedDays: 12,
  remainingDays: 88,
  branch: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  status: 'active',
  paymentHistory: [{
    round: 1,
    date: '01/10/2026 10:15',
    amount: 500000,
    method: 'Tiền mặt'
  }]
}, {
  id: 'c4',
  code: 'PTKM-15092026-2222',
  memberId: 'HV-001002',
  memberName: 'Lê Thị Mai',
  type: 'service',
  packageName: 'GÓI PT 12 BUỔI',
  price: 3200000,
  paidAmount: 3200000,
  remainingDebt: 0,
  startDate: '15/09/2026',
  endDate: '15/12/2026',
  totalSessions: 12,
  workedSessions: 5,
  remainingSessions: 7,
  branch: 'Gays Station 262 Đường Quảng Hàm Gò Vấp',
  status: 'active',
  paymentHistory: [{
    round: 1,
    date: '15/09/2026 14:00',
    amount: 3200000,
    method: 'Chuyển khoản QR'
  }]
}, {
  id: 'c5',
  code: 'WTKM-01082026-3333',
  memberId: 'HV-001003',
  memberName: 'Phạm Hoàng Long',
  type: 'membership',
  packageName: 'GÓI 1 THÁNG',
  price: 320000,
  paidAmount: 320000,
  remainingDebt: 0,
  startDate: '01/08/2026',
  endDate: '01/09/2026',
  totalDays: 31,
  workedDays: 15,
  remainingDays: 0,
  branch: 'Gays Station 58 Kênh Tân Hóa Tân Phú',
  status: 'expired',
  paymentHistory: [{
    round: 1,
    date: '01/08/2026 08:30',
    amount: 320000,
    method: 'Tiền mặt'
  }]
}, {
  id: 'c6',
  code: 'WTKM-02112026-9999',
  memberId: 'HV-001004',
  memberName: 'Đặng Thu Thảo',
  type: 'membership',
  packageName: 'GÓI 6 THÁNG',
  price: 1800000,
  paidAmount: 0,
  remainingDebt: 1800000,
  startDate: '02/11/2026',
  endDate: '02/05/2027',
  totalDays: 180,
  workedDays: 0,
  remainingDays: 180,
  branch: 'Gays Station 56 Dân Chủ Thủ Đức',
  status: 'pending_payment',
  paymentHistory: []
}];

// ==========================================
// 3. DANH SÁCH CHECK-IN & TẬP LUYỆN (CHECKINS)
// ==========================================
export const INITIAL_CHECKINS = [{
  id: 'chk-1',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '29/10/2026',
  time: '19:37',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-2',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '24/10/2026',
  time: '20:30',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-3',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '24/10/2026',
  time: '20:28',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-4',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '22/10/2026',
  time: '19:33',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-5',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '14/10/2026',
  time: '18:47',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-6',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '13/10/2026',
  time: '19:44',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-7',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '12/10/2026',
  time: '18:45',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-8',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '12/10/2026',
  time: '18:33',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-9',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '10/10/2026',
  time: '10:00',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'service'
}, {
  id: 'chk-10',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  date: '05/10/2026',
  time: '18:01',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  type: 'member'
}, {
  id: 'chk-11',
  memberId: 'HV-001001',
  memberName: 'Trần Văn Nam',
  date: '28/10/2026',
  time: '18:30',
  branch: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  type: 'member'
}, {
  id: 'chk-12',
  memberId: 'HV-001002',
  memberName: 'Lê Thị Mai',
  date: '27/10/2026',
  time: '17:45',
  branch: 'Gays Station 262 Đường Quảng Hàm Gò Vấp',
  type: 'service'
}];

// ==========================================
// 4. DANH MỤC GÓI TẬP (PACKAGES)
// ==========================================
export const INITIAL_PACKAGES = [
// Gói Hội Viên
{
  id: 'pkg-1',
  type: 'member',
  name: 'Gói 1 tháng',
  price: 320000,
  durationText: '1 tháng (30 ngày)',
  durationDays: 30,
  timeSlot: '00:00 - 23:59',
  trainingBranchDesc: 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.',
  isActive: true
}, {
  id: 'pkg-2',
  type: 'member',
  name: 'Gói 3 + 1 tháng',
  price: 960000,
  durationText: '4 tháng (120 ngày)',
  durationDays: 120,
  timeSlot: '00:00 - 23:59',
  trainingBranchDesc: 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.',
  isActive: true
}, {
  id: 'pkg-3',
  type: 'member',
  name: 'Gói 6 tháng',
  price: 1800000,
  durationText: '6 tháng (180 ngày)',
  durationDays: 180,
  timeSlot: '00:00 - 23:59',
  trainingBranchDesc: 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.',
  isActive: true
}, {
  id: 'pkg-4',
  type: 'member',
  name: 'Gói 12 tháng',
  price: 3200000,
  durationText: '12 tháng (365 ngày)',
  durationDays: 365,
  timeSlot: '00:00 - 23:59',
  trainingBranchDesc: 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.',
  isActive: true
},
// Gói Dịch Vụ (PT)
{
  id: 'pkg-5',
  type: 'service',
  name: 'Gói PT 3 buổi',
  price: 900000,
  durationText: '3 buổi huấn luyện cá nhân 1:1',
  sessionCount: 3,
  timeSlot: 'Linh hoạt theo lịch hẹn',
  trainingBranchDesc: 'Áp dụng với HLV chuyên nghiệp tại chi nhánh đăng ký.',
  isActive: true
}, {
  id: 'pkg-6',
  type: 'service',
  name: 'Gói PT 12 buổi',
  price: 3200000,
  durationText: '12 buổi huấn luyện cá nhân 1:1',
  sessionCount: 12,
  timeSlot: 'Linh hoạt theo lịch hẹn',
  trainingBranchDesc: 'Áp dụng với HLV chuyên nghiệp tại chi nhánh đăng ký.',
  isActive: true
}, {
  id: 'pkg-7',
  type: 'service',
  name: 'Gói PT 24 buổi',
  price: 6000000,
  durationText: '24 buổi huấn luyện cá nhân 1:1',
  sessionCount: 24,
  timeSlot: 'Linh hoạt theo lịch hẹn',
  trainingBranchDesc: 'Áp dụng với HLV chuyên nghiệp tại chi nhánh đăng ký.',
  isActive: true
}];

// ==========================================
// 5. DANH SÁCH 16 CHI NHÁNH (BRANCHES)
// ==========================================
export const INITIAL_BRANCHES = [{
  id: 'br-1',
  name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  address: '342 Tô Ký, Tân Chánh Hiệp, Quận 12, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-2',
  name: 'Gays Station 121B Đông Hưng Thuận Quận 12',
  address: '121B Đông Hưng Thuận 02, Đông Hưng Thuận, Quận 12, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-3',
  name: 'Gays Station 01 Thái Thị Nhạn Tân Bình',
  address: '01 Thái Thị Nhạn, Phường 10, Tân Bình, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-4',
  name: 'Gays Station 165 Ung Văn Khiêm Bình Thạnh',
  address: '165 Ung Văn Khiêm, Phường 25, Bình Thạnh, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-5',
  name: 'Gays Station 135-137 Hiệp Bình Thủ Đức',
  address: '135-137 Hiệp Bình, Hiệp Bình Chánh, Thủ Đức, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-6',
  name: 'Gays Station 395 An Dương Vương Quận 6',
  address: '395 An Dương Vương, Phường 10, Quận 6, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-7',
  name: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  address: '9 Phan Huy Ôn, Phường 19, Bình Thạnh, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-8',
  name: 'Gays Station 262 Đường Quảng Hàm Gò Vấp',
  address: '262 Dương Quảng Hàm, Phường 5, Gò Vấp, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-9',
  name: 'Gays Station 58 Kênh Tân Hóa Tân Phú',
  address: '58 Kênh Tân Hóa, P.Phú Trung, Q.Tân Phú, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-10',
  name: 'Gays Station 56 Dân Chủ Thủ Đức',
  address: '56 Dân Chủ, Bình Thọ, Thủ Đức, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-11',
  name: 'Gays Station 66 Lê Lợi Gò Vấp',
  address: '66 Lê Lợi, Phường 4, Gò Vấp, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-12',
  name: 'Gays Station 64 Hoàng Hoa Thám Bình Thạnh',
  address: '64 Hoàng Hoa Thám, Phường 7, Bình Thạnh, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-13',
  name: 'Gays Station 770 Quang Trung Gò Vấp',
  address: '770 Quang Trung, Phường 8, Gò Vấp, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-14',
  name: 'Gays Station 70 Nguyễn Văn Lượng Gò Vấp',
  address: '70 Nguyễn Văn Lượng, Phường 17, Gò Vấp, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-15',
  name: 'Gays Station 86 Nguyễn Quý Anh Tân Phú',
  address: '86 Nguyễn Quý Anh, Tân Sơn Nhì, Tân Phú, TP.HCM',
  phone: '0889555569',
  isActive: true
}, {
  id: 'br-16',
  name: 'Gays Station 111 Nguyễn Thị Kiểu Quận 12',
  address: '111 Nguyễn Thị Kiểu, Thới An, Quận 12, TP.HCM',
  phone: '0889555569',
  isActive: true
}];

// ==========================================
// 6. DANH SÁCH ĐẶT LỊCH (BOOKINGS)
// ==========================================
export const INITIAL_BOOKINGS = [{
  id: 'bk-1',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  type: 'personal',
  // 'personal' | 'service'
  title: 'Tập ngực & tay sau cá nhân',
  date: '28/10/2026',
  startTime: '18:00',
  notes: 'Tập cùng bạn, yêu cầu giá tạ tự do',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  status: 'approved' // 'pending' | 'approved' | 'completed' | 'cancelled'
}, {
  id: 'bk-2',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  type: 'service',
  title: 'Buổi 2 PT kèm 1:1 Siết cơ bụng',
  date: '30/10/2026',
  startTime: '19:00',
  notes: 'HLV Tuấn Anh hướng dẫn máy kéo cáp',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  status: 'approved'
}, {
  id: 'bk-3',
  memberId: 'HV-005092',
  memberName: 'NGUYỄN NGỌC LIÊN',
  type: 'personal',
  title: 'Kiểm tra chỉ số InBody định kỳ',
  date: '15/10/2026',
  startTime: '09:00',
  notes: 'Đo mỡ và cơ bắp sau 1 tuần tập luyện',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  status: 'completed'
}, {
  id: 'bk-4',
  memberId: 'HV-001001',
  memberName: 'Trần Văn Nam',
  type: 'personal',
  title: 'Cardio chạy bộ phục hồi',
  date: '02/11/2026',
  startTime: '07:30',
  notes: 'Khởi động nhẹ nhàng',
  branch: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  status: 'pending'
}];

// ==========================================
// 7. LỚP HỌC CỘNG ĐỒNG (CLASSES)
// ==========================================
export const INITIAL_CLASSES = [{
  id: 'cls-1',
  name: 'Yoga Vinyasa Năng Lượng Sáng',
  instructor: 'Master Hạnh Nguyễn',
  schedule: 'Thứ 2, 4, 6 (06:00 - 07:00)',
  timeSlot: '06:00 - 07:00',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  maxSlots: 25,
  enrolledMembers: ['HV-005092', 'HV-001002', 'HV-001004'],
  isActive: true
}, {
  id: 'cls-2',
  name: 'Zumba Dance Đốt Mỡ Siêu Tốc',
  instructor: 'HLV Minh Hằng',
  schedule: 'Thứ 3, 5, 7 (18:30 - 19:30)',
  timeSlot: '18:30 - 19:30',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  maxSlots: 30,
  enrolledMembers: ['HV-005092', 'HV-001001'],
  isActive: true
}, {
  id: 'cls-3',
  name: 'Boxing Combat Cường Độ Cao',
  instructor: 'HLV Quốc Cường',
  schedule: 'Thứ 2, 4, 6 (19:00 - 20:00)',
  timeSlot: '19:00 - 20:00',
  branch: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  maxSlots: 20,
  enrolledMembers: ['HV-001003', 'HV-001005'],
  isActive: true
}, {
  id: 'cls-4',
  name: 'RPM Spinning Đạp Xe Âm Nhạc',
  instructor: 'HLV Tuấn Trần',
  schedule: 'Thứ 7, CN (17:00 - 18:00)',
  timeSlot: '17:00 - 18:00',
  branch: 'Gays Station 56 Dân Chủ Thủ Đức',
  maxSlots: 20,
  enrolledMembers: ['HV-001004'],
  isActive: true
}];

// ==========================================
// 8. DANH SÁCH MÃ GIẢM GIÁ (VOUCHERS)
// ==========================================
export const INITIAL_VOUCHERS = [{
  id: 'vch-1',
  code: 'GS50K',
  title: 'Giảm 50.000đ Gói Tập Bất Kỳ',
  discountType: 'amount',
  // 'amount' | 'percent'
  discountValue: 50000,
  minOrderAmount: 300000,
  expiryDate: '31/12/2026',
  description: 'Áp dụng cho mọi hợp đồng hội viên và PT tại Gays Station.',
  isActive: true
}, {
  id: 'vch-2',
  code: 'GS100K',
  title: 'Giảm 100.000đ Gói Tập Từ 800K',
  discountType: 'amount',
  discountValue: 100000,
  minOrderAmount: 800000,
  expiryDate: '15/11/2026',
  description: 'Áp dụng khi thanh toán Gói 3 + 1 tháng hoặc Gói PT.',
  isActive: true
}, {
  id: 'vch-3',
  code: 'GAYSVIP20',
  title: 'Ưu Đãi VIP 20% Dành Riêng Hội Viên',
  discountType: 'percent',
  discountValue: 20,
  minOrderAmount: 500000,
  expiryDate: '30/11/2026',
  description: 'Giảm tối đa 300.000đ cho khách hàng thân thiết.',
  isActive: true
}, {
  id: 'vch-4',
  code: 'NEWYEAR15',
  title: 'Đón Năm Mới Giảm 15%',
  discountType: 'percent',
  discountValue: 15,
  minOrderAmount: 400000,
  expiryDate: '01/01/2027',
  description: 'Áp dụng khi gia hạn hợp đồng từ 3 tháng trở lên.',
  isActive: true
}];

// ==========================================
// 9. DANH SÁCH THÔNG BÁO (NOTIFICATIONS)
// ==========================================
export const INITIAL_NOTIFICATIONS = [{
  id: 'notif-1',
  category: 'system',
  // 'system' | 'club'
  title: 'Kích hoạt hợp đồng hội viên thành công',
  content: 'Hợp đồng WTKM-05102026-5092 gói 1 tháng của bạn đã được kích hoạt thành công tại chi nhánh 342 Tô Ký.',
  time: '05/10/2026 18:02',
  isRead: false
}, {
  id: 'notif-2',
  category: 'system',
  title: 'Xác nhận thanh toán học phí PT 3 buổi',
  content: 'Đã nhận số tiền 900.000đ cho hợp đồng PTKM-10102026-1024 qua Chuyển khoản QR.',
  time: '10/10/2026 09:31',
  isRead: false
}, {
  id: 'notif-3',
  category: 'system',
  title: 'Cập nhật chỉ số cơ thể InBody',
  content: 'Chỉ số đo ngày 15/10 của bạn đã được cập nhật vào hồ sơ. Cân nặng: 52kg, Tỷ lệ mỡ: 21%.',
  time: '15/10/2026 09:15',
  isRead: false
}, {
  id: 'notif-4',
  category: 'system',
  title: 'Nhận ngay 100 điểm thưởng tích lũy',
  content: 'Chúc mừng bạn đã hoàn thành 5 buổi tập trong tháng và được thưởng 100 điểm hội viên.',
  time: '20/10/2026 21:00',
  isRead: false
}, {
  id: 'notif-5',
  category: 'system',
  title: 'Nhắc nhở hạn sử dụng hợp đồng',
  content: 'Gói tập 1 tháng của bạn còn 13 ngày nữa sẽ hết hạn (05/11/2026). Hãy gia hạn sớm để nhận ưu đãi.',
  time: '23/10/2026 08:00',
  isRead: false
}, {
  id: 'notif-6',
  category: 'system',
  title: 'Bảo mật tài khoản: Đổi mật khẩu định kỳ',
  content: 'Nhằm bảo vệ dữ liệu hồ sơ cá nhân, hãy thường xuyên cập nhật mật khẩu mới tại mục Tài khoản.',
  time: '25/10/2026 14:00',
  isRead: false
}, {
  id: 'notif-7',
  category: 'club',
  title: 'Khai trương phòng xông hơi thảo dược mới',
  content: 'Chi nhánh 342 Tô Ký chính thức đưa vào vận hành khu xông hơi đá muối Himalaya miễn phí cho hội viên.',
  time: '12/10/2026 10:00',
  isRead: false
}, {
  id: 'notif-8',
  category: 'club',
  title: 'Lịch bảo trì thiết bị tạ tự do ngày 16/10',
  content: 'Khu vực máy tập tạ sẽ được bảo dưỡng định kỳ từ 12:00 đến 14:00 ngày 16/10/2026.',
  time: '14/10/2026 17:00',
  isRead: false
}, {
  id: 'notif-9',
  category: 'club',
  title: 'Sự kiện Gays Station Challenge tháng 10',
  content: 'Thử thách Plank 3 phút nhận ngay bình nước cao cấp GS và 500 điểm tích lũy.',
  time: '18/10/2026 08:30',
  isRead: false
}, {
  id: 'notif-10',
  category: 'club',
  title: 'Mở thêm lớp Yoga Vinyasa khung giờ vàng',
  content: 'Do nhu cầu cao, chi nhánh Tô Ký mở thêm lớp Yoga Vinyasa lúc 18h30 các ngày 3-5-7.',
  time: '21/10/2026 15:00',
  isRead: false
}, {
  id: 'notif-11',
  category: 'club',
  title: 'Chương trình Mini Game Halloween bốc thăm trúng quà',
  content: 'Tham gia tập luyện ngày 31/10 để nhận kẹo dinh dưỡng protein và cơ hội bốc thăm gói tập 1 năm.',
  time: '26/10/2026 11:00',
  isRead: false
}];

// ==========================================
// 10. DANH SÁCH BANNER & SLOGAN TRANG CHỦ
// ==========================================
export const INITIAL_BANNERS = [{
  id: 'bnr-1',
  title: 'Gays Station Fitness & Luxury',
  subtitle: 'Nâng tầm vóc dáng chuẩn Fitness đỉnh cao',
  imageUri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200',
  isActive: true
}, {
  id: 'bnr-2',
  title: 'Gói Hội Viên Ưu Đãi 3+1 Tháng',
  subtitle: 'Đăng ký ngay hôm nay để nhận thêm 1 tháng tập miễn phí',
  imageUri: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200',
  isActive: true
}];

// Dữ liệu Mock Database mặc định tổng hợp
export const INITIAL_MOCK_DATABASE = {
  members: INITIAL_MEMBERS,
  contracts: INITIAL_CONTRACTS,
  checkins: INITIAL_CHECKINS,
  packages: INITIAL_PACKAGES,
  branches: INITIAL_BRANCHES,
  bookings: INITIAL_BOOKINGS,
  classes: INITIAL_CLASSES,
  vouchers: INITIAL_VOUCHERS,
  notifications: INITIAL_NOTIFICATIONS,
  banners: INITIAL_BANNERS
};
