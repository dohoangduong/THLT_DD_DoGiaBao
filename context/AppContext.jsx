import React, { createContext, useState, useEffect, useContext, useMemo, useCallback, useRef } from "react";
import { Platform } from "react-native";
import { INITIAL_MOCK_DATABASE } from "./mockData";
// 1. Đây là code để định nghĩa kho từ điển song ngữ Tiếng Việt (VI) và Tiếng Anh (EN)
// 2. Cách code hoạt động: Chứa danh sách cặp từ khóa - giá trị tương ứng cho toàn bộ các nhãn trên màn hình Tài khoản, Trang chủ và Thanh điều hướng
export const DICTIONARY = {
  vi: {
    // Thanh điều hướng (Bottom Navigation)
    navHome: 'Trang chủ',
    navContract: 'Hợp đồng',
    navWorkout: 'Tập luyện',
    navNotifications: 'Thông báo',
    navAccount: 'Tài khoản',
    // Màn hình Tài khoản (Account Screen)
    points: 'Điểm: 4',
    booking: 'Đặt lịch',
    communityClasses: 'Lớp cộng đồng',
    joinedClasses: 'Lớp đã tham gia',
    vouchers: 'Phiếu giảm giá',
    memberCheckinHistory: 'Lịch sử checkin member',
    serviceCheckinHistory: 'Lịch sử checkin dịch vụ',
    account: 'Tài khoản',
    changePassword: 'Đổi mật khẩu',
    appearance: 'Giao diện',
    language: 'Ngôn ngữ',
    logout: 'Đăng xuất',
    deleteAccount: 'Xóa tài khoản',
    memberName: 'NGUYỄN NGỌC LIÊN',
    appVersion: 'GaysStation Gym v1.2.12',
    // Nhánh Tài khoản & Cập nhật hồ sơ (Account Branch)
    accountDetailTitle: 'Tài khoản',
    updateProfileTitle: 'Cập nhật thông tin',
    updateInfoBtn: 'Cập nhật thông tin',
    saveBtn: 'Lưu',
    memberIdLabel: 'Mã hội viên',
    customerNameLabel: 'Tên khách hàng',
    phoneNumberLabel: 'Số điện thoại',
    emailLabel: 'Email',
    emailHelperText: '* Email này sẽ được dùng để nhận thông tin, khi chúng tôi khôi phục mật khẩu của bạn hoặc các thông tin quan trọng khác!',
    birthDateLabel: 'Ngày sinh',
    heightLabel: 'Chiều cao (cm)',
    weightLabel: 'Cân nặng (kg)',
    genderLabel: 'Giới tính',
    addressLabel: 'Địa chỉ',
    dependentsLabel: 'Người phụ thuộc',
    branchLabel: 'Chi nhánh',
    tapToChangeAvatar: 'Nhấn để thay đổi ảnh đại diện',
    noInformation: 'Chưa có thông tin',
    noDependents: 'Chưa có người phụ thuộc',
    genderMale: 'Nam',
    genderFemale: 'Nữ',
    genderOther: 'Khác',
    errRequiredName: 'Vui lòng nhập tên khách hàng',
    errRequiredPhone: 'Vui lòng nhập số điện thoại',
    errInvalidPhone: 'Số điện thoại không hợp lệ (10 chữ số)',
    errRequiredEmail: 'Vui lòng nhập email',
    errInvalidEmail: 'Email không đúng định dạng (ví dụ: example@domain.com)',
    errRequiredBranch: 'Vui lòng chọn chi nhánh',
    errNegativeHeight: 'Chiều cao không được là số âm',
    errNegativeWeight: 'Cân nặng không được là số âm',
    // Màn hình Đổi mật khẩu (Change Password)
    changePasswordTitle: 'Đổi mật khẩu',
    oldPasswordPlaceholder: 'Mật khẩu cũ',
    newPasswordPlaceholder: 'Mật khẩu mới',
    confirmPasswordPlaceholder: 'Nhập lại mật khẩu mới',
    changePasswordBtn: 'Đổi mật khẩu',
    errFillAllPasswords: 'Vui lòng nhập đầy đủ thông tin mật khẩu',
    errPasswordMinLength: 'Mật khẩu mới phải có ít nhất 6 ký tự',
    errPasswordSameAsOld: 'Mật khẩu mới không được trùng với mật khẩu cũ',
    errPasswordMismatch: 'Mật khẩu nhập lại không khớp',
    changePasswordSuccess: 'Đổi mật khẩu thành công!',
    // Màn hình Trang chủ (Home Screen)
    searchPlaceholder: 'Theo dõi tập luyện',
    searchPlaceholderAlt: 'Ngày hôm nay của bạn thế nào!',
    contractBadge: 'Hợp đồng hội viên',
    packageBadge: 'GÓI 1 THÁNG',
    activatedBadge: 'ĐÃ KÍCH HOẠT',
    workouts: 'Đã tập',
    daysLeft: 'Số ngày còn lại',
    expiryDate: 'Ngày hết hạn',
    utilities: 'Tiện ích',
    branchDefault: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quậ...',
    personalSchedule: 'Lịch hẹn\ncá nhân',
    serviceSchedule: 'Lịch\ndịch vụ',
    renewalHistory: 'Lịch sử\ngia hạn',
    communityClassUtility: 'Lớp\ncộng đồng',
    joinedClassUtility: 'Lớp đã\ntham gia',
    roomCheckinUtility: 'Lịch sử\nvào phòng',
    serviceHistoryUtility: 'Lịch sử\ndịch vụ',
    discountCodeUtility: 'Mã\ngiảm giá',
    memberPackages: 'Gói Hội Viên',
    servicePackages: 'Gói Dịch Vụ',
    packageMonth: 'Gói 1 tháng',
    packageMonthPlus: 'Gói 3 + 1 tháng',
    selectContractType: 'Chọn loại hợp đồng',
    serviceContract: 'Hợp đồng dịch vụ',
    packagePt3Sessions: 'GÓI PT 3 BUỔI',
    sessionsLeft: 'Số buổi còn lại',
    packagePt3Label: 'Gói PT 3 buổi',
    packagePt12Label: 'Gói PT 12 buổi',
    // Luồng Mua gói & Xác nhận đơn hàng (Package Details & Order Confirmation)
    packageDetailsTitle: 'Chi tiết gói tập',
    orderConfirmationTitle: 'Xác nhận đơn hàng',
    buyNow: 'MUA NGAY',
    payNow: 'THANH TOÁN NGAY',
    totalAmount: 'Tổng tiền',
    amountToPay: 'Cần thanh toán',
    memberPackageBadgeText: 'Gói Hội Viên',
    servicePackageBadgeText: 'Gói Dịch Vụ',
    durationDaysMonths: 'Số ngày/tháng',
    sessionCountLabel: 'Số buổi',
    timeSlotLabel: 'Thời gian',
    timeSlotValue: '00:00 - 23:59',
    trainingBranchTitle: 'Chi nhánh tập luyện',
    trainingBranchDesc: 'Tập được tại tất cả các chi nhánh của câu lạc bộ/phòng tập.',
    purchaseBranchLabel: 'Chi nhánh mua gói',
    purchaseBranchNote: '* Các hợp đồng và công nợ của bạn sẽ được tìm thấy tại chi nhánh này.',
    discountVoucherLabel: 'Phiếu giảm giá',
    selectDiscountCode: 'Chọn mã giảm giá',
    noDiscountApplied: 'Không áp dụng mã khuyến mãi',
    paymentMethodLabel: 'Phương thức thanh toán',
    selectPaymentMethod: 'Chọn phương thức thanh toán',
    payAtGym: 'Thanh toán tại phòng tập',
    bankTransferQR: 'Chuyển khoản QR',
    searchBranchPlaceholder: 'Nhập nội dung tìm kiếm...',
    phonePrefix: 'Số điện thoại:',
    payAtGymWarning1: '* Bạn cần đến chi nhánh ',
    payAtGymWarning2: ' để thanh toán hợp đồng, nếu không hợp đồng sẽ bị hủy trong vòng 5 phút.',
    totalPaymentTitle: 'Tổng thanh toán',
    subtotalLabel: 'Tạm tính',
    discountLabel: 'Giảm giá',
    orderSuccessTitle: 'Đặt mua thành công!',
    orderSuccessMsg: 'Hợp đồng của bạn đã được ghi nhận. Vui lòng kiểm tra chi tiết trong mục Hợp đồng.',
    closeBtn: 'Đóng',
    goToContracts: 'Xem Hợp đồng',
    // Màn hình Hợp đồng (Contract Screen)
    contractTitle: 'Hợp đồng',
    membershipContract: 'Hợp đồng hội viên',
    contractPackageName: 'Gói 1 tháng',
    contractCode: 'WTKM-05102026-5092',
    startDate: 'Ngày bắt đầu',
    branchLabel: 'Chi nhánh',
    branchNameFull: 'Gays Station 342 Tô Ký Tân Chánh Hiệp\nQuận 12',
    // 1. Đây là code để hiển thị thông tin hợp đồng cơ bản và số ngày còn lại
    // 2. Cách code hoạt động: Khai báo các nhãn hiển thị cho màn hình Hợp đồng và Chi tiết hợp đồng, cập nhật số ngày còn lại là 11 ngày
    remainingLabel: 'Còn lại:',
    remainingDays: '11 ngày',
    // 1. Đây là code để khai báo từ điển ngôn ngữ tiếng Việt cho màn hình Chi tiết hợp đồng (/contract-detail)
    // 2. Cách code hoạt động: Cung cấp đầy đủ các chuỗi ký tự hiển thị từ Header, Thẻ thông tin hội viên, Thẻ thông tin hợp đồng cho tới hộp thoại Điều khoản
    renewBtn: 'Gia hạn',
    memberInfoTitle: 'Thông tin hội viên',
    contractInfoTitle: 'Thông tin hợp đồng',
    memberIdLabel: 'Mã hội viên',
    fullNameLabel: 'Họ và tên',
    phoneNumberLabel: 'Số điện thoại',
    onlineContractLabel: 'Hợp đồng trực tuyến',
    viewContractBtn: 'Xem hợp đồng',
    packageLabel: 'Gói tập',
    trainingBranchLabel: 'Chi nhánh tập luyện',
    purchaseBranchLabel: 'Chi nhánh mua gói',
    unitPriceLabel: 'Đơn giá',
    daysSessionsLabel: 'Số ngày/buổi',
    totalAmountLabel: 'Tổng tiền',
    statusLabel: 'Trạng thái',
    activatedAtLabel: 'Kích hoạt lúc',
    expiryDateLabel: 'Ngày hết hạn',
    workedOutLabel: 'Đã tập',
    remainingDaysLabel: 'Số ngày còn lại',
    electronicTermsTitle: 'Điều khoản Hợp đồng Điện tử',
    electronicTermsDesc: 'Hợp đồng hội viên được ký kết giữa Trung tâm Thể hình Gays Station và Hội viên. Hội viên cam kết tuân thủ các quy định chung về văn hóa phòng tập, an toàn trang thiết bị, thời gian hoạt động và chính sách bảo lưu theo quy chế hiện hành của câu lạc bộ.',
    // Màn hình Tập luyện (Workout Screen)
    workoutTitle: 'Tập luyện',
    workoutsThisMonth: 'Tập luyện tháng này',
    noWorkout: 'Không tập luyện',
    workedOut: 'Đã tập luyện',
    workoutHistory: 'Lịch sử tập luyện',
    branchWorkoutLocation: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    monthOctYear: '10/2026',
    weekdayMon: 'T2',
    weekdayTue: 'T3',
    weekdayWed: 'T4',
    weekdayThu: 'T5',
    weekdayFri: 'T6',
    weekdaySat: 'T7',
    weekdaySun: 'CN',
    // Màn hình Thông báo (Notifications Screen)
    notificationsTitle: 'Thông báo',
    readAll: 'Đọc tất cả',
    searchNotificationsPlaceholder: 'Tìm kiếm thông báo ...',
    tabSystem: 'Hệ thống',
    tabClub: 'Câu lạc bộ/Phòng tập',
    seeMore: 'Xem thêm ⌄',
    seeLess: 'Thu gọn ⌃',
    // Màn hình Đặt lịch (Booking Screen)
    bookingHeaderTitle: 'Đặt lịch',
    appointmentScheduleTab: 'Lịch hẹn',
    serviceScheduleTab: 'Lịch dịch vụ',
    eventsTab: 'Sự kiện',
    historyTab: 'Lịch sử',
    noEventsYet: 'Chưa có sự kiện',
    historyCompletedCancelledDesc: 'Các lịch hẹn đã hoàn thành và đã hủy trong tháng này.',
    noHistoryYet: 'Chưa có lịch sử',
    selectYearTitle: 'Chọn năm',
    branchTitle: 'Chi nhánh',
    bookAppointmentTitle: 'Đặt lịch hẹn',
    bookingDateLabel: 'Ngày đặt:',
    appointmentNameLabel: 'Đặt lịch',
    appointmentNamePlaceholder: 'Nhập tên lịch hẹn...',
    startTimeLabel: 'Giờ bắt đầu',
    contentLabel: 'Nội dung',
    contentPlaceholder: 'Nhập nội dung chi tiết...',
    todayButtonPrefix: 'Ngày ',
    cancelBtn: 'Hủy',
    saveBtn: 'Lưu',
    // Luồng Lịch sử gia hạn & Chi tiết công nợ
    renewalHistoryTitle: 'Lịch sử gia hạn',
    debtDetailsTitle: 'Chi tiết công nợ',
    filterLast3Months: '3 tháng gần nhất',
    filterMemberContract: 'Hợp đồng hội viên',
    filterServiceContract: 'Hợp đồng dịch vụ',
    filterDebtOnly: 'Hợp đồng còn nợ',
    noDataAvailable: 'Không có dữ liệu',
    activeStatus: 'Đang hoạt động',
    viewMoreBtn: 'Xem thêm',
    customFilterTitle: 'Tùy chỉnh',
    selectContractTypeTitle: 'Chọn loại hợp đồng',
    startDateLabel: 'Ngày bắt đầu',
    endDateLabel: 'Ngày hết hạn',
    confirmBtn: 'Xác nhận',
    daysSessionsLabel: 'Số ngày/buổi',
    daysWorkoutsLabel: 'Đã tập',
    purchaseDateLabel: 'Ngày mua',
    expiryDateLabel: 'Ngày hết hạn',
    totalPaymentLabel: 'Tổng thanh toán',
    paidAmountLabel: 'Đã thanh toán',
    remainingDebtLabel: 'Còn lại',
    paymentHistoryRound1: 'Lần thanh toán: 1',
    paymentMethodType: 'Phương thức thanh toán',
    paymentMethodCash: 'Tiền mặt',
    paymentDateTimeVal: '05/10/2026 18:01',
    // Màn hình Đăng ký (Register Screen)
    registerTitle: 'ĐĂNG KÝ',
    registerBranch: 'Chi nhánh đăng ký',
    defaultBranch: 'GAYS STATION DEMO',
    branchHelper: 'Thông tin của bạn sẽ được tìm thấy tại chi nhánh này!',
    customerName: 'Tên khách hàng',
    customerNamePlaceholder: 'Tên Hội Viên',
    phoneNumber: 'Số điện thoại',
    phoneNumberPlaceholder: 'Điện Thoại',
    email: 'Email',
    emailPlaceholder: 'Email',
    emailHelper: 'Email này sẽ được dùng để nhận thông tin, khi chúng tôi khôi phục mật khẩu của bạn hoặc các thông tin quan trọng khác!',
    gender: 'Giới tính',
    selectGender: 'Chọn giới tính',
    genderMale: 'Nam',
    genderFemale: 'Nữ',
    genderOther: 'Khác',
    password: 'Mật khẩu',
    passwordPlaceholder: 'Mật khẩu',
    confirmPassword: 'Xác nhận mật khẩu',
    // Màn hình Lớp cộng đồng & Lớp đã tham gia
    selectContract: 'Chọn hợp đồng',
    enterSearchContent: 'Nhập nội dung tìm kiếm...',
    noData: 'Không có dữ liệu',
    noClassesYet: 'Chưa có lớp',
    historyPill: 'Lịch sử',
    branchesTitle: 'Chi nhánh',
    branchPhoneNumber: 'Số điện thoại:',
    coachLabel: 'HLV',
    // Màn hình Lịch sử vào phòng (Check-in History) & Check in dịch vụ
    checkinHistoryTitle: 'Lịch sử vào phòng',
    serviceCheckinTitle: 'Check in dịch vụ',
    totalCheckinsPrefix: 'Tổng số lượt checkin:  ',
    noCheckinYet: 'Chưa có checkin nào!',
    packageOneMonthUpper: 'GÓI 1 THÁNG',
    branchCheckinLocation: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    // Màn hình Phiếu giảm giá (Vouchers Screen)
    vouchersTitle: 'Phiếu giảm giá',
    noVouchersAvailable: 'Không có voucher nào khả dụng',
    useNow: 'Dùng ngay'
  },
  en: {
    // Thanh điều hướng (Bottom Navigation)
    navHome: 'Home',
    navContract: 'Contracts',
    navWorkout: 'Workout',
    navNotifications: 'Notifications',
    navAccount: 'Account',
    // Màn hình Tài khoản (Account Screen)
    points: 'Points: 4',
    booking: 'Booking',
    communityClasses: 'Community Classes',
    joinedClasses: 'Joined Classes',
    vouchers: 'Vouchers',
    memberCheckinHistory: 'Member Check-in History',
    serviceCheckinHistory: 'Service Check-in History',
    account: 'Account',
    changePassword: 'Change Password',
    appearance: 'Appearance',
    language: 'Language',
    logout: 'Log out',
    deleteAccount: 'Delete Account',
    memberName: 'NGUYEN NGOC LIEN',
    appVersion: 'GaysStation Gym v1.2.12',
    // Nhánh Tài khoản & Cập nhật hồ sơ (Account Branch EN)
    accountDetailTitle: 'Account',
    updateProfileTitle: 'Update Information',
    updateInfoBtn: 'Update Info',
    saveBtn: 'Save',
    memberIdLabel: 'Member ID',
    customerNameLabel: 'Customer Name',
    phoneNumberLabel: 'Phone Number',
    emailLabel: 'Email',
    emailHelperText: '* This email will be used to receive information when recovering your password or other important updates!',
    birthDateLabel: 'Date of Birth',
    heightLabel: 'Height (cm)',
    weightLabel: 'Weight (kg)',
    genderLabel: 'Gender',
    addressLabel: 'Address',
    dependentsLabel: 'Dependents',
    branchLabel: 'Branch',
    tapToChangeAvatar: 'Tap to change avatar',
    noInformation: 'No information',
    noDependents: 'No dependents',
    genderMale: 'Male',
    genderFemale: 'Female',
    genderOther: 'Other',
    errRequiredName: 'Please enter customer name',
    errRequiredPhone: 'Please enter phone number',
    errInvalidPhone: 'Invalid phone number (10 digits)',
    errRequiredEmail: 'Please enter email',
    errInvalidEmail: 'Invalid email format (e.g. example@domain.com)',
    errRequiredBranch: 'Please select branch',
    errNegativeHeight: 'Height cannot be negative',
    errNegativeWeight: 'Weight cannot be negative',
    // Màn hình Đổi mật khẩu (Change Password EN)
    changePasswordTitle: 'Change Password',
    oldPasswordPlaceholder: 'Old password',
    newPasswordPlaceholder: 'New password',
    confirmPasswordPlaceholder: 'Confirm new password',
    changePasswordBtn: 'Change Password',
    errFillAllPasswords: 'Please fill in all password fields',
    errPasswordMinLength: 'New password must be at least 6 characters',
    errPasswordSameAsOld: 'New password cannot be the same as old password',
    errPasswordMismatch: 'Confirm password does not match',
    changePasswordSuccess: 'Password changed successfully!',
    // Màn hình Trang chủ (Home Screen)
    searchPlaceholder: 'Workout Tracking',
    searchPlaceholderAlt: 'How is your day today!',
    contractBadge: 'Member Contract',
    packageBadge: '1 MONTH PACKAGE',
    activatedBadge: 'ACTIVATED',
    workouts: 'Workouts',
    daysLeft: 'Days Left',
    expiryDate: 'Expiry Date',
    utilities: 'Utilities',
    branchDefault: 'Gays Station 342 To Ky Tan Chanh Hiep Dist...',
    personalSchedule: 'Personal\nSchedule',
    serviceSchedule: 'Service\nSchedule',
    renewalHistory: 'Renewal\nHistory',
    communityClassUtility: 'Community\nClasses',
    joinedClassUtility: 'Joined\nClasses',
    roomCheckinUtility: 'Check-in\nHistory',
    serviceHistoryUtility: 'Service\nHistory',
    discountCodeUtility: 'Vouchers',
    memberPackages: 'Member Packages',
    servicePackages: 'Service Packages',
    packageMonth: '1-Month Plan',
    packageMonthPlus: '3 + 1 Month Plan',
    selectContractType: 'Select Contract Type',
    serviceContract: 'Service Contract',
    packagePt3Sessions: '3 PT SESSIONS PACKAGE',
    sessionsLeft: 'Sessions Left',
    packagePt3Label: '3 PT Sessions Plan',
    packagePt12Label: '12 PT Sessions Plan',
    // Luồng Mua gói & Xác nhận đơn hàng (Package Details & Order Confirmation)
    packageDetailsTitle: 'Package Details',
    orderConfirmationTitle: 'Order Confirmation',
    buyNow: 'BUY NOW',
    payNow: 'PAY NOW',
    totalAmount: 'Total Amount',
    amountToPay: 'Amount to Pay',
    memberPackageBadgeText: 'Member Package',
    servicePackageBadgeText: 'Service Package',
    durationDaysMonths: 'Duration',
    sessionCountLabel: 'Sessions',
    timeSlotLabel: 'Time',
    timeSlotValue: '00:00 - 23:59',
    trainingBranchTitle: 'Training Branch',
    trainingBranchDesc: 'Accessible at all club/gym branches.',
    purchaseBranchLabel: 'Purchase Branch',
    purchaseBranchNote: '* Your contracts and liabilities will be found at this branch.',
    discountVoucherLabel: 'Discount Voucher',
    selectDiscountCode: 'Select Discount Code',
    noDiscountApplied: 'No promotional code applied',
    paymentMethodLabel: 'Payment Method',
    selectPaymentMethod: 'Select Payment Method',
    payAtGym: 'Pay at Gym',
    bankTransferQR: 'QR Bank Transfer',
    searchBranchPlaceholder: 'Enter search text...',
    phonePrefix: 'Phone number:',
    payAtGymWarning1: '* You need to go to branch ',
    payAtGymWarning2: ' to pay for the contract, otherwise the contract will be cancelled within 5 minutes.',
    totalPaymentTitle: 'Total Payment',
    subtotalLabel: 'Subtotal',
    discountLabel: 'Discount',
    orderSuccessTitle: 'Order Successful!',
    orderSuccessMsg: 'Your contract has been recorded. Please check details in Contracts section.',
    closeBtn: 'Close',
    goToContracts: 'View Contracts',
    // Màn hình Hợp đồng (Contract Screen)
    contractTitle: 'Contracts',
    membershipContract: 'Member Contract',
    contractPackageName: '1 Month Package',
    contractCode: 'WTKM-05102026-5092',
    startDate: 'Start Date',
    branchLabel: 'Branch',
    branchNameFull: 'Gays Station 342 To Ky Tan Chanh Hiep\nDistrict 12',
    // 1. Đây là code để hiển thị thông tin hợp đồng cơ bản tiếng Anh và số ngày còn lại
    // 2. Cách code hoạt động: Khai báo các nhãn hiển thị tiếng Anh cho màn hình Hợp đồng và Chi tiết hợp đồng, cập nhật số ngày còn lại là 11 days
    remainingLabel: 'Remaining:',
    remainingDays: '11 days',
    // 1. Đây là code để khai báo từ điển ngôn ngữ tiếng Anh cho màn hình Chi tiết hợp đồng (/contract-detail)
    // 2. Cách code hoạt động: Cung cấp bản dịch tiếng Anh cho Header, Thẻ thông tin hội viên, Thẻ thông tin hợp đồng và Modal điều khoản
    renewBtn: 'Renew',
    memberInfoTitle: 'Member Information',
    contractInfoTitle: 'Contract Information',
    memberIdLabel: 'Member ID',
    fullNameLabel: 'Full Name',
    phoneNumberLabel: 'Phone Number',
    onlineContractLabel: 'Online Contract',
    viewContractBtn: 'View Contract',
    packageLabel: 'Package',
    trainingBranchLabel: 'Training Branch',
    purchaseBranchLabel: 'Purchase Branch',
    unitPriceLabel: 'Unit Price',
    daysSessionsLabel: 'Days/Sessions',
    totalAmountLabel: 'Total Amount',
    statusLabel: 'Status',
    activatedAtLabel: 'Activated At',
    expiryDateLabel: 'Expiry Date',
    workedOutLabel: 'Worked Out',
    remainingDaysLabel: 'Remaining Days',
    electronicTermsTitle: 'Electronic Contract Terms',
    electronicTermsDesc: 'Member contract entered into between Gays Station Fitness Center and Member. The member agrees to abide by general regulations on gym safety, operating hours, and reservation rights under current club policies.',
    // Màn hình Tập luyện (Workout Screen)
    workoutTitle: 'Workout',
    workoutsThisMonth: 'Workout this month',
    noWorkout: 'Rest days',
    workedOut: 'Workout days',
    workoutHistory: 'Workout History',
    branchWorkoutLocation: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    monthOctYear: '10/2026',
    weekdayMon: 'Mon',
    weekdayTue: 'Tue',
    weekdayWed: 'Wed',
    weekdayThu: 'Thu',
    weekdayFri: 'Fri',
    weekdaySat: 'Sat',
    weekdaySun: 'Sun',
    // Màn hình Thông báo (Notifications Screen)
    notificationsTitle: 'Notifications',
    readAll: 'Read all',
    searchNotificationsPlaceholder: 'Search notifications ...',
    tabSystem: 'System',
    tabClub: 'Club/Gym',
    seeMore: 'See more ⌄',
    seeLess: 'See less ⌃',
    noNotificationsFound: 'No notifications found',
    // Màn hình Đặt lịch (Booking Screen)
    bookingHeaderTitle: 'Booking',
    appointmentScheduleTab: 'Appointments',
    serviceScheduleTab: 'Service Schedule',
    eventsTab: 'Events',
    historyTab: 'History',
    noEventsYet: 'No events yet',
    historyCompletedCancelledDesc: 'Completed and cancelled appointments in this month.',
    noHistoryYet: 'No history yet',
    selectYearTitle: 'Select Year',
    branchTitle: 'Branch',
    bookAppointmentTitle: 'Book Appointment',
    bookingDateLabel: 'Booking Date:',
    appointmentNameLabel: 'Appointment',
    appointmentNamePlaceholder: 'Enter appointment title...',
    startTimeLabel: 'Start Time',
    contentLabel: 'Content',
    contentPlaceholder: 'Enter detailed content...',
    todayButtonPrefix: 'Day ',
    cancelBtn: 'Cancel',
    saveBtn: 'Save',
    // Luồng Lịch sử gia hạn & Chi tiết công nợ
    renewalHistoryTitle: 'Renewal History',
    debtDetailsTitle: 'Debt Details',
    filterLast3Months: 'Last 3 months',
    filterMemberContract: 'Member contract',
    filterServiceContract: 'Service contract',
    filterDebtOnly: 'Contracts with debt',
    noDataAvailable: 'No data available',
    activeStatus: 'Active',
    viewMoreBtn: 'View more',
    customFilterTitle: 'Custom',
    selectContractTypeTitle: 'Select Contract Type',
    startDateLabel: 'Start date',
    endDateLabel: 'End date',
    confirmBtn: 'Confirm',
    daysSessionsLabel: 'Days/Sessions',
    daysWorkoutsLabel: 'Workouts',
    purchaseDateLabel: 'Purchase date',
    expiryDateLabel: 'Expiry date',
    totalPaymentLabel: 'Total payment',
    paidAmountLabel: 'Paid amount',
    remainingDebtLabel: 'Remaining',
    paymentHistoryRound1: 'Payment round: 1',
    paymentMethodType: 'Payment method',
    paymentMethodCash: 'Cash',
    paymentDateTimeVal: '05/10/2026 18:01',
    // Màn hình Đăng ký (Register Screen)
    registerTitle: 'REGISTER',
    registerBranch: 'Registration Branch',
    defaultBranch: 'GAYS STATION DEMO',
    branchHelper: 'Your information will be found at this branch!',
    customerName: 'Customer Name',
    customerNamePlaceholder: 'Member Name',
    phoneNumber: 'Phone Number',
    phoneNumberPlaceholder: 'Phone',
    email: 'Email',
    emailPlaceholder: 'Email',
    emailHelper: 'This email will be used to receive information when recovering your password or other important updates!',
    gender: 'Gender',
    selectGender: 'Select gender',
    genderMale: 'Male',
    genderFemale: 'Female',
    genderOther: 'Other',
    password: 'Password',
    passwordPlaceholder: 'Password',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: 'Confirm password',
    registerBtn: 'Register',
    alreadyHaveAccount: 'Already have an account? Login',
    processingRegister: 'Processing registration...',
    // Community Classes & Joined Classes Screen
    selectContract: 'Select Contract',
    enterSearchContent: 'Enter search content...',
    noData: 'No data',
    noClassesYet: 'No classes yet',
    historyPill: 'History',
    branchesTitle: 'Branches',
    branchPhoneNumber: 'Phone:',
    coachLabel: 'Coach',
    // Màn hình Lịch sử vào phòng (Check-in History) & Check in dịch vụ
    checkinHistoryTitle: 'Check-in History',
    serviceCheckinTitle: 'Service Check-in',
    totalCheckinsPrefix: 'Total check-ins:  ',
    noCheckinYet: 'No check-ins yet!',
    packageOneMonthUpper: '1 MONTH PACKAGE',
    branchCheckinLocation: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    // Màn hình Phiếu giảm giá (Vouchers Screen)
    vouchersTitle: 'Vouchers',
    noVouchersAvailable: 'No vouchers available',
    useNow: 'Use Now'
  }
};

// 1. Đây là code để định nghĩa bảng mã màu chuẩn cho chế độ Sáng (Light Mode) và Tối (Dark Mode)
// 2. Cách code hoạt động: Cung cấp đầy đủ các mã màu cho nền trang, thẻ nội dung, chữ chính/phụ, đường kẻ phân cách và thanh menu
export const THEME_COLORS = {
  light: {
    screenBg: '#F2F4F7',
    cardBg: '#FFFFFF',
    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    divider: '#F1F5F9',
    cardBorder: '#F1F5F9',
    navBg: '#FFFFFF',
    navBorder: 'rgba(255, 255, 255, 0.95)',
    navShadow: '0 12px 32px rgba(15, 23, 42, 0.08)',
    toggleTrack: '#CBD5E1',
    toggleTrackDark: '#334155',
    toggleTextInactive: '#334155',
    toggleIconMoonInactive: '#475569',
    cardShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
    avatarBorder: '#E2E8F0',
    authCardBg: '#FFFFFF',
    authBorder: '#E5E7EB',
    authText: '#0F172A',
    versionText: '#94A3B8',
    inputBg: '#FFFFFF',
    inputBorder: '#E2E8F0',
    statBoxBg: '#F8FAFC',
    statBoxBorder: '#F1F5F9',
    innerCardBg: '#F2F4F7',
    innerCardBorder: '#E4E7EC',
    dividerLine: '#E4E7EC',
    badgeActivatedBg: '#E6F4EA',
    badgeActivatedBorder: '#81C995',
    badgeActivatedText: '#1E8E3E'
  },
  dark: {
    screenBg: '#0B1120',
    cardBg: '#1E293B',
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    divider: '#334155',
    cardBorder: '#334155',
    navBg: '#1E293B',
    navBorder: '#334155',
    navShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
    toggleTrack: '#334155',
    toggleTrackDark: '#334155',
    toggleTextInactive: '#94A3B8',
    toggleIconMoonInactive: '#0088FF',
    cardShadow: '0 4px 16px rgba(0, 0, 0, 0.35)',
    avatarBorder: '#334155',
    authCardBg: '#1E293B',
    authBorder: '#334155',
    authText: '#F8FAFC',
    versionText: '#64748B',
    inputBg: '#1E293B',
    inputBorder: '#334155',
    statBoxBg: '#0F172A',
    statBoxBorder: '#334155',
    innerCardBg: '#2C2C2E',
    innerCardBorder: '#3A3A3C',
    dividerLine: '#3A3A3C',
    badgeActivatedBg: 'rgba(30, 142, 62, 0.22)',
    badgeActivatedBorder: '#2E7D32',
    badgeActivatedText: '#81C995'
  }
};
const STORAGE_THEME_KEY = 'gs_gym_theme_is_dark';
const STORAGE_LANG_KEY = 'gs_gym_lang';
const STORAGE_BRANCH_KEY = 'gs_gym_selected_branch';
const STORAGE_PROFILE_KEY = 'gs_gym_user_profile';
const STORAGE_MOCK_DB_KEY = 'gs_gym_mock_db';
const STORAGE_IS_LOGGED_IN = 'gs_gym_is_logged_in';
const STORAGE_REGISTERED_USERS = 'gs_gym_registered_users';
const STORAGE_SELECTED_VOUCHER_KEY = 'gs_gym_selected_voucher_obj';
const DEFAULT_BRANCH = 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12';

// 1. Đây là code định nghĩa danh sách 3 phiếu giảm giá chuẩn toàn cục của hệ thống Gays Station
// 2. Cách code hoạt động: Chứa đầy đủ thông tin mã code, mức giảm, điều kiện áp dụng cho từng loại gói tập và hạn dùng
export const GLOBAL_VOUCHERS = [{
  id: 'vc-1',
  code: 'GS50K',
  titleVi: 'Giảm 50.000đ',
  titleEn: '50,000đ OFF',
  descVi: 'Áp dụng cho Gói Hội Viên từ 1 tháng trở lên',
  descEn: 'Applicable for Member Packages from 1 month',
  expiryVi: 'HSD: 30/11/2026',
  expiryEn: 'Exp: 30/11/2026',
  discountAmount: 50000,
  discountType: 'fixed',
  targetPackageName: 'Gói Hội Viên từ 1 tháng trở lên',
  applicableNoteVi: 'Áp dụng khi mua Gói Hội Viên từ 1 tháng trở lên'
}, {
  id: 'vc-2',
  code: 'GS3PLUS1',
  titleVi: 'Giảm 10% (Tối đa 100.000đ)',
  titleEn: '10% OFF (Max 100,000đ)',
  descVi: 'Ưu đãi đặc biệt dành cho Gói 3 + 1 tháng tại mọi chi nhánh',
  descEn: 'Special offer for 3 + 1 Month Package at all branches',
  expiryVi: 'HSD: 31/12/2026',
  expiryEn: 'Exp: 31/12/2026',
  discountPercent: 10,
  maxDiscount: 100000,
  discountType: 'percent',
  targetPackageName: 'Gói 3 + 1 tháng',
  applicableNoteVi: 'Chỉ áp dụng cho Gói 3 + 1 tháng'
}, {
  id: 'vc-3',
  code: 'GSPT200K',
  titleVi: 'Giảm 200.000đ Gói PT',
  titleEn: '200,000đ OFF PT Package',
  descVi: 'Áp dụng khi đăng ký Gói Dịch Vụ PT 12 buổi',
  descEn: 'Applicable when registering for 12-session PT Service Package',
  expiryVi: 'HSD: 15/12/2026',
  expiryEn: 'Exp: 15/12/2026',
  discountAmount: 200000,
  discountType: 'fixed',
  targetPackageName: 'Gói Dịch Vụ PT 12 buổi',
  applicableNoteVi: 'Chỉ áp dụng cho Gói Dịch Vụ PT 12 buổi'
}];

// 1. Đây là code danh sách các tùy chọn Giới tính chuẩn hóa
// 2. Cách code hoạt động: Cung cấp mã chuẩn key ('female', 'male', 'other') kèm bản dịch tương ứng cho VI và EN
export const GENDER_OPTIONS = [{
  key: 'female',
  vi: 'Nữ',
  en: 'Female'
}, {
  key: 'male',
  vi: 'Nam',
  en: 'Male'
}, {
  key: 'other',
  vi: 'Khác',
  en: 'Other'
}];

// 1. Đây là code hàm chuyển đổi mã giới tính sang chuỗi hiển thị theo ngôn ngữ
// 2. Cách code hoạt động: Tự động dịch mã giới tính ('female'/'male'/'other') hoặc chuỗi cũ ('Nữ'/'Nam'/'Khác') thành 'Female'/'Male'/'Other' khi chọn EN và 'Nữ'/'Nam'/'Khác' khi chọn VI
export const getGenderDisplay = (genderValue, lang = 'vi') => {
  const norm = String(genderValue || '').toLowerCase().trim();
  if (norm === 'female' || norm === 'nữ' || norm === 'nu') {
    return lang === 'en' ? 'Female' : 'Nữ';
  }
  if (norm === 'male' || norm === 'nam') {
    return lang === 'en' ? 'Male' : 'Nam';
  }
  if (norm === 'other' || norm === 'khác' || norm === 'khac') {
    return lang === 'en' ? 'Other' : 'Khác';
  }
  return lang === 'en' ? 'Female' : 'Nữ';
};

// 1. Đây là code để định nghĩa dữ liệu tài khoản hội viên mẫu có sẵn của hệ thống
// 2. Cách code hoạt động: Khởi tạo đầy đủ thông tin mẫu: SĐT "0355670212" (hoặc email "nguyenngoclien@gmail.com"), Mật khẩu "123456", Họ tên "NGUYỄN NGỌC LIÊN", Mã hội viên "WTDCC00197642"
export const DEFAULT_SAMPLE_USER = {
  id: 'WTDCC00197642',
  memberId: 'WTDCC00197642',
  fullName: 'NGUYỄN NGỌC LIÊN',
  role: 'member',
  phoneNumber: '0355670212',
  email: 'nguyenngoclien@gmail.com',
  birthDate: '15/08/2000',
  idCard: '079300012345',
  height: '165',
  weight: '52',
  gender: 'female',
  address: '342 Tô Ký, Quận 12, TP.HCM',
  dependents: 'Chưa có người phụ thuộc',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  avatar: null,
  avatarUri: null,
  points: 320,
  password: '123456',
  status: 'active'
};

// 1. Đây là code để định nghĩa dữ liệu hồ sơ hội viên mặc định ban đầu
// 2. Cách code hoạt động: Khởi tạo toàn bộ các trường thông tin cá nhân của hội viên chính NGUYỄN NGỌC LIÊN từ DEFAULT_SAMPLE_USER
export const DEFAULT_USER_PROFILE = {
  ...DEFAULT_SAMPLE_USER
};

// Đây là code để chuẩn hóa đối tượng mã giảm giá từ Cơ sở dữ liệu MySQL sang cấu trúc hiển thị song ngữ của App Hội viên
// Cách code hoạt động: Ánh xạ loại giảm giá (percent/amount/fixed), hạn sử dụng, điều kiện đơn tối thiểu và tiêu đề song ngữ từ bảng vouchers MySQL
export function mapVoucherFromMysql(v) {
  if (!v) return null;
  const isPercent = v.discountType === 'percent';
  const rawVal = Number(v.discountValue ?? v.discountAmount ?? v.discountPercent ?? 0);
  const minOrd = Number(v.minOrderAmount || 0);
  const formattedVal = rawVal.toLocaleString('vi-VN');
  const formattedMin = minOrd.toLocaleString('vi-VN');
  const exp = v.expiryDate || '31/12/2026';
  const maxDisc = v.code === 'GS3PLUS1' ? 100000 : Number(v.maxDiscount || 0);
  return {
    ...v,
    discountType: isPercent ? 'percent' : 'fixed',
    discountAmount: isPercent ? 0 : rawVal,
    discountPercent: isPercent ? rawVal : 0,
    maxDiscount: maxDisc,
    minOrderAmount: minOrd,
    expiryDate: exp,
    remainingQuantity: v.remainingQuantity !== undefined ? Number(v.remainingQuantity) : 50,
    titleVi: v.titleVi || v.title || (isPercent ? `Giảm ${rawVal}%${maxDisc ? ` (Tối đa ${maxDisc.toLocaleString('vi-VN')}đ)` : ''}` : `Giảm ${formattedVal}đ`),
    titleEn: v.titleEn || (isPercent ? `${rawVal}% OFF${maxDisc ? ` (Max ${maxDisc.toLocaleString('en-US')}đ)` : ''}` : `${rawVal.toLocaleString('en-US')}đ OFF`),
    descVi: v.descVi || v.description || (minOrd > 0 ? `Áp dụng cho đơn từ ${formattedMin}đ` : 'Áp dụng cho các gói tập tại Gays Station'),
    descEn: v.descEn || v.description || (minOrd > 0 ? `Applicable for orders from ${minOrd.toLocaleString('en-US')}đ` : 'Applicable for packages at Gays Station'),
    expiryVi: v.expiryVi || `HSD: ${exp}`,
    expiryEn: v.expiryEn || `Exp: ${exp}`,
    applicableNoteVi: v.applicableNoteVi || v.description || (minOrd > 0 ? `Áp dụng cho đơn hàng từ ${formattedMin}đ` : 'Áp dụng theo quy định của hệ thống')
  };
}

// Tạo React Context cho toàn bộ ứng dụng
const AppContext = createContext();

// 1. Đây là code component Provider quản lý trạng thái Giao diện (Sáng/Tối), Ngôn ngữ (VI/EN), Chi nhánh phòng tập, Hồ sơ người dùng và Đồng bộ dữ liệu MySQL thời gian thực
// 2. Cách code hoạt động: Đọc/ghi trực tiếp qua API /api/member/* kết nối XAMPP MySQL, lưu bộ đệm dự phòng vào localStorage khi mất kết nối và cung cấp các hàm CRUD thời gian thực cho toàn ứng dụng
export function AppProvider({
  children
}) {
  // Trạng thái Dark Mode (mặc định: false - Sáng)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
      if (saved !== null) return saved === 'true';
    }
    return false;
  });

  // Trạng thái Ngôn ngữ (mặc định: 'vi' - Tiếng Việt)
  const [currentLang, setCurrentLang] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === 'en' || saved === 'vi') return saved;
    }
    return 'vi';
  });

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý chi nhánh đang chọn dùng chung cho /home và /search
  // 2. Cách code hoạt động: Mặc định là 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'; tự động đọc và lưu vào localStorage để đồng bộ giữa các màn hình
  const [selectedBranch, setSelectedBranchState] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_BRANCH_KEY);
      if (saved) return saved;
    }
    return DEFAULT_BRANCH;
  });

  // 1. Đây là code để quản lý trạng thái hồ sơ hội viên (User Profile) và ảnh đại diện Base64 toàn cục
  // 2. Cách code hoạt động: Đọc từ localStorage STORAGE_PROFILE_KEY hoặc mockDb; nạp đúng chuỗi Base64
  //    vào cả userProfile.avatar và userProfile.avatarUri, bảo vệ không bị dữ liệu seed mặc định (avatar: null) ghi đè làm mất ảnh khi F5 / Reload
  const [userProfile, setUserProfile] = useState(() => {
    let savedProfile = null;
    let savedAvatar = null;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY);
        if (raw) {
          savedProfile = JSON.parse(raw);
          if (savedProfile?.avatar || savedProfile?.avatarUri) {
            savedAvatar = savedProfile.avatar || savedProfile.avatarUri;
          }
        }
        if (!savedAvatar) {
          const rawDb = window.localStorage.getItem(STORAGE_MOCK_DB_KEY);
          if (rawDb) {
            const parsedDb = JSON.parse(rawDb);
            const lienInDb = parsedDb?.members?.find(m => m.memberId === 'WTDCC00197642' || m.id === 'WTDCC00197642' || m.memberId === 'HV-005092' || m.id === 'HV-005092');
            if (lienInDb?.avatar || lienInDb?.avatarUri) {
              savedAvatar = lienInDb.avatar || lienInDb.avatarUri;
            }
          }
        }
      } catch (_) {}
    }
    const finalAvatar = savedAvatar || null;
    return {
      ...DEFAULT_USER_PROFILE,
      ...(savedProfile || {}),
      avatar: finalAvatar,
      avatarUri: finalAvatar
    };
  });

  // Trạng thái lỗi đồng bộ API / kết nối MySQL (hiển thị gọn nhẹ không gây crash hoặc trắng màn hình)
  const [apiSyncError, setApiSyncError] = useState(null);
  const apiSyncErrorTimerRef = useRef(null);

  // Đây là code để hiển thị thông báo lỗi mạng hoặc lỗi kết nối MySQL XAMPP gọn nhẹ
  // Cách code hoạt động: Ghi thông báo tiếng Việt vào state apiSyncError và tự động ẩn sau durationMs
  const reportApiSyncError = useCallback((msg, durationMs = 4500) => {
    if (!msg) return;
    setApiSyncError(msg);
    if (apiSyncErrorTimerRef.current) {
      clearTimeout(apiSyncErrorTimerRef.current);
    }
    apiSyncErrorTimerRef.current = setTimeout(() => {
      setApiSyncError(null);
    }, durationMs);
  }, []);

  const dismissApiSyncError = useCallback(() => {
    if (apiSyncErrorTimerRef.current) {
      clearTimeout(apiSyncErrorTimerRef.current);
    }
    setApiSyncError(null);
  }, []);

  // Đây là code để gửi yêu cầu HTTP JSON tới máy chủ Backend (/api/*) có kiểm soát timeout an toàn
  // Cách code hoạt động: Sử dụng AbortController (mặc định 6000ms), xử lý riêng HTTP 503 mất kết nối MySQL XAMPP và lỗi mạng/timeout mà không làm sập ứng dụng
  const fetchApiJson = useCallback(async (url, options = {}, timeoutMs = 6000) => {
    if (typeof fetch === 'undefined') {
      return { ok: false, status: 0, message: 'Môi trường không hỗ trợ fetch.' };
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const response = await fetch(url, {
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        },
        ...options,
        signal: controller ? controller.signal : options.signal
      });
      if (timer) clearTimeout(timer);
      let json = null;
      try {
        json = await response.json();
      } catch (_) {
        json = null;
      }
      if (response.status === 503) {
        const offlineMsg = (json && json.message) || 'Không thể kết nối Cơ sở dữ liệu MySQL trên XAMPP. Vui lòng bật MySQL ở cổng 3306 và thử lại.';
        reportApiSyncError(offlineMsg, 5000);
        return { ok: false, status: 503, message: offlineMsg, field: json?.field, errorCode: json?.errorCode || 'MYSQL_OFFLINE' };
      }
      if (!response.ok || (json && json.success === false)) {
        return {
          ok: false,
          status: response.status,
          message: (json && json.message) || `Yêu cầu không thành công (${response.status}).`,
          field: json?.field,
          errorCode: json?.errorCode,
          data: json?.data
        };
      }
      return { ok: true, status: response.status, message: json?.message, data: json?.data ?? json };
    } catch (err) {
      if (timer) clearTimeout(timer);
      const isTimeout = err && err.name === 'AbortError';
      const netMsg = isTimeout
        ? 'Kết nối tới máy chủ quá thời gian chờ. Đang giữ nguyên dữ liệu hiện tại.'
        : 'Không thể kết nối máy chủ API. Đang hiển thị dữ liệu gần nhất.';
      reportApiSyncError(netMsg, 4000);
      return { ok: false, status: 0, isNetworkError: true, message: netMsg };
    }
  }, [reportApiSyncError]);

  // Đây là code để tự động nạp và đồng bộ toàn bộ dữ liệu thực tế từ MySQL (GET /api/member/bootstrap)
  // Cách code hoạt động: Gọi API /api/member/bootstrap, cập nhật userProfile (giữ nguyên avatar Base64 cục bộ nếu có) và mockDb, đồng thời lưu cache vào localStorage
  const isRefreshingRef = useRef(false);
  const refreshMysqlData = useCallback(async (silent = false) => {
    if (typeof window === 'undefined' || isRefreshingRef.current) return false;
    isRefreshingRef.current = true;
    try {
      const res = await fetchApiJson('/api/member/bootstrap', { method: 'GET' }, 6000);
      if (!res.ok || !res.data) {
        if (silent) {
          // Giữ lại thông báo 503 nếu MySQL offline
        }
        return false;
      }
      const d = res.data;
      if (d.member) {
        setUserProfile(prev => {
          const localAvatar = prev?.avatar || prev?.avatarUri || null;
          const serverAvatar = d.member.avatar || d.member.avatarUri || null;
          const finalAv = serverAvatar || localAvatar || null;
          const nextProfile = {
            ...prev,
            ...d.member,
            id: d.member.id || prev?.id || 'WTDCC00197642',
            memberId: d.member.memberId || d.member.id || prev?.memberId || 'WTDCC00197642',
            height: d.member.height !== undefined && d.member.height !== null ? String(d.member.height) : prev?.height,
            weight: d.member.weight !== undefined && d.member.weight !== null ? String(d.member.weight) : prev?.weight,
            avatar: finalAv,
            avatarUri: finalAv
          };
          if (window.localStorage) {
            window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
          }
          return nextProfile;
        });
      }
      setMockDb(prev => {
        const nextDb = {
          ...prev,
          packages: Array.isArray(d.packages) ? d.packages : prev.packages,
          contracts: Array.isArray(d.contracts) ? d.contracts : prev.contracts,
          classes: Array.isArray(d.classes) ? d.classes : prev.classes,
          vouchers: Array.isArray(d.vouchers) ? d.vouchers : prev.vouchers,
          branches: Array.isArray(d.branches) ? d.branches : prev.branches,
          notifications: Array.isArray(d.notifications) ? d.notifications : prev.notifications,
          bookings: Array.isArray(d.bookings) ? d.bookings : prev.bookings,
          checkins: Array.isArray(d.checkins) ? d.checkins : prev.checkins
        };
        if (window.localStorage) {
          try {
            window.localStorage.setItem(STORAGE_MOCK_DB_KEY, JSON.stringify(nextDb));
          } catch (_) {}
        }
        return nextDb;
      });
      return true;
    } finally {
      isRefreshingRef.current = false;
    }
  }, [fetchApiJson]);

  // 1. Đây là code để cập nhật thông tin hồ sơ hội viên và lưu xuống MySQL qua PUT /api/member/profile
  // 2. Cách code hoạt động: Lưu tức thì bản xem trước (kèm ảnh Base64) vào userProfile và localStorage, sau đó gửi yêu cầu cập nhật lên MySQL và đồng bộ lại dữ liệu mới nhất
  const updateUserProfile = async patch => {
    const avatarVal = patch.avatar !== undefined ? patch.avatar : patch.avatarUri !== undefined ? patch.avatarUri : undefined;
    setUserProfile(prev => {
      const updated = {
        ...prev,
        ...patch
      };
      if (avatarVal !== undefined) {
        updated.avatar = avatarVal;
        updated.avatarUri = avatarVal;
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(updated));
      }
      return updated;
    });
    const targetMemberId = patch.memberId || userProfile.id || userProfile.memberId || 'WTDCC00197642';
    setMockDb(prevDb => {
      const currentMembers = prevDb.members || [];
      const updatedMembers = currentMembers.map(m => {
        if (m.id === targetMemberId || m.memberId === targetMemberId || m.memberId === 'WTDCC00197642' || m.memberId === 'HV-005092') {
          const updatedM = {
            ...m,
            ...patch
          };
          if (avatarVal !== undefined) {
            updatedM.avatar = avatarVal;
            updatedM.avatarUri = avatarVal;
          }
          return updatedM;
        }
        return m;
      });
      const newDb = {
        ...prevDb,
        members: updatedMembers
      };
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          window.localStorage.setItem(STORAGE_MOCK_DB_KEY, JSON.stringify(newDb));
        } catch (_) {}
      }
      return newDb;
    });
    const hasServerFields = ['fullName', 'phoneNumber', 'email', 'birthDate', 'gender', 'address', 'branch', 'height', 'weight'].some(k => patch[k] !== undefined);
    if (!hasServerFields || typeof window === 'undefined') {
      return { success: true };
    }
    const res = await fetchApiJson('/api/member/profile', {
      method: 'PUT',
      body: JSON.stringify({
        fullName: patch.fullName ?? userProfile.fullName,
        phoneNumber: patch.phoneNumber ?? userProfile.phoneNumber,
        email: patch.email ?? userProfile.email,
        birthDate: patch.birthDate ?? userProfile.birthDate,
        gender: patch.gender ?? userProfile.gender,
        address: patch.address ?? userProfile.address,
        branch: patch.branch ?? userProfile.branch,
        height: patch.height !== undefined ? Number(patch.height) : undefined,
        weight: patch.weight !== undefined ? Number(patch.weight) : undefined
      })
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, message: res.message, data: res.data };
    }
    return { success: false, message: res.message, field: res.field, isNetworkError: res.isNetworkError };
  };

  // 1. Đây là code hàm cập nhật chi nhánh đang chọn
  // 2. Cách code hoạt động: Cập nhật state selectedBranch và lưu vào localStorage
  const setSelectedBranch = branchName => {
    setSelectedBranchState(branchName);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_BRANCH_KEY, branchName);
    }
  };

  // 1. Đây là code để quản lý mã giảm giá đang chọn (selectedVoucher) dùng chung cho toàn bộ app
  // 2. Cách code hoạt động: Đọc và lưu trữ đối tượng voucher đang được chọn; tự động đồng bộ vào localStorage với khóa gs_gym_selected_voucher_obj để màn hình Xác nhận đơn hàng tự động nạp
  const [selectedVoucher, setSelectedVoucherState] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem(STORAGE_SELECTED_VOUCHER_KEY);
        if (saved) return JSON.parse(saved);
        const code = window.localStorage.getItem('gs_gym_selected_voucher');
        if (code) {
          return GLOBAL_VOUCHERS.find(v => v.code === code) || null;
        }
      } catch (_) {}
    }
    return null;
  });
  const setSelectedVoucher = voucher => {
    setSelectedVoucherState(voucher);
    if (typeof window !== 'undefined' && window.localStorage) {
      if (voucher) {
        window.localStorage.setItem(STORAGE_SELECTED_VOUCHER_KEY, JSON.stringify(voucher));
        window.localStorage.setItem('gs_gym_selected_voucher', voucher.code);
      } else {
        window.localStorage.removeItem(STORAGE_SELECTED_VOUCHER_KEY);
        window.localStorage.removeItem('gs_gym_selected_voucher');
      }
    }
  };

  // 1. Đây là code quản lý Cơ sở dữ liệu toàn cục (Mock DB nội bộ)
  // 2. Cách code hoạt động: Tải từ localStorage hoặc INITIAL_MOCK_DATABASE và tự động lưu trữ vào localStorage
  const [mockDb, setMockDb] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_MOCK_DB_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return INITIAL_MOCK_DATABASE;
  });

  // 1. Đây là code để lưu mockDb vào localStorage
  // 2. Cách code hoạt động: Cập nhật state mockDb và ghi chuỗi JSON vào localStorage để lưu trữ cục bộ
  const saveMockDb = newDb => {
    setMockDb(newDb);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_MOCK_DB_KEY, JSON.stringify(newDb));
    }
  };

  // 1. Đây là code để khôi phục dữ liệu mẫu gốc ban đầu
  // 2. Cách code hoạt động: Đặt lại mockDb về INITIAL_MOCK_DATABASE và userProfile về DEFAULT_USER_PROFILE, lưu vào localStorage
  const resetMockDb = () => {
    saveMockDb(INITIAL_MOCK_DATABASE);
    setUserProfile(DEFAULT_USER_PROFILE);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(DEFAULT_USER_PROFILE));
    }
  };

  // 1. Đây là code để cập nhật thông tin hội viên trong mockDb
  // 2. Cách code hoạt động: Cập nhật thông tin và avatar Base64 của hội viên trong mockDb.members và lưu localStorage
  const updateMember = (id, data) => {
    const avatarVal = data.avatar !== undefined ? data.avatar : data.avatarUri !== undefined ? data.avatarUri : undefined;
    const nextMembers = mockDb.members.map(m => {
      if (m.id === id || m.memberId === id) {
        const updated = {
          ...m,
          ...data
        };
        if (avatarVal !== undefined) {
          updated.avatar = avatarVal;
          updated.avatarUri = avatarVal;
        }
        return updated;
      }
      return m;
    });
    saveMockDb({
      ...mockDb,
      members: nextMembers
    });
    if (id === 'HV-005092' || id === userProfile.memberId) {
      updateUserProfile(data);
    }
  };

  // 1. Đây là code để thêm hội viên mới vào mockDb
  // 2. Cách code hoạt động: Tạo đối tượng hội viên mới và lưu vào đầu mảng mockDb.members
  const addMember = newMember => {
    const avatarVal = newMember.avatar || newMember.avatarUri || null;
    const memberObj = {
      id: newMember.memberId || `HV-${Date.now().toString().slice(-6)}`,
      memberId: newMember.memberId || `HV-${Date.now().toString().slice(-6)}`,
      status: 'active',
      points: 0,
      avatar: avatarVal,
      avatarUri: avatarVal,
      ...newMember
    };
    saveMockDb({
      ...mockDb,
      members: [memberObj, ...mockDb.members]
    });
  };

  // 1. Đây là code để xóa hội viên khỏi mockDb
  // 2. Cách code hoạt động: Lọc bỏ hội viên có id tương ứng và lưu lại mockDb vào localStorage
  const deleteMember = id => {
    saveMockDb({
      ...mockDb,
      members: mockDb.members.filter(m => m.id !== id && m.memberId !== id)
    });
  };

  // 1. Đây là code để cập nhật hợp đồng
  // 2. Cách code hoạt động: Tìm và ghi đè thuộc tính mới cho hợp đồng trong mockDb.contracts
  const updateContract = (id, data) => {
    saveMockDb({
      ...mockDb,
      contracts: mockDb.contracts.map(c => c.id === id ? {
        ...c,
        ...data
      } : c)
    });
  };

  // 1. Đây là code để thêm hợp đồng mới
  // 2. Cách code hoạt động: Tạo mã hợp đồng mới và lưu vào mảng contracts
  const addContract = newContract => {
    const contractObj = {
      id: `c-${Date.now().toString().slice(-6)}`,
      status: 'active',
      paymentHistory: [],
      ...newContract
    };
    saveMockDb({
      ...mockDb,
      contracts: [contractObj, ...mockDb.contracts]
    });
  };

  // 1. Đây là code để xóa hợp đồng
  // 2. Cách code hoạt động: Loại bỏ hợp đồng theo id và lưu lại vào mockDb
  const deleteContract = id => {
    saveMockDb({
      ...mockDb,
      contracts: mockDb.contracts.filter(c => c.id !== id)
    });
  };

  // 1. Đây là code để ghi nhận đợt thanh toán hợp đồng
  // 2. Cách code hoạt động: Tính toán số tiền đã trả, công nợ còn lại và bổ sung vào lịch sử thanh toán
  const addContractPayment = (contractId, payment) => {
    saveMockDb({
      ...mockDb,
      contracts: mockDb.contracts.map(c => {
        if (c.id !== contractId) return c;
        const newPaid = (c.paidAmount || 0) + Number(payment.amount || 0);
        const newDebt = Math.max(0, (c.price || 0) - newPaid);
        const history = [...(c.paymentHistory || []), {
          round: (c.paymentHistory?.length || 0) + 1,
          date: payment.date || new Date().toLocaleString('vi-VN'),
          amount: Number(payment.amount || 0),
          method: payment.method || 'Tiền mặt'
        }];
        return {
          ...c,
          paidAmount: newPaid,
          remainingDebt: newDebt,
          paymentHistory: history
        };
      })
    });
  };

  // 1. Đây là code để ghi nhận lượt check-in mới của hội viên
  // 2. Cách code hoạt động: Tạo bản ghi check-in mới, tự động tăng số buổi/ngày đã tập trên hợp đồng tương ứng
  const addCheckin = checkin => {
    const chkObj = {
      id: `chk-${Date.now().toString().slice(-6)}`,
      ...checkin
    };
    const nextCheckins = [chkObj, ...mockDb.checkins];
    let nextContracts = mockDb.contracts;
    if (checkin.memberId === 'HV-005092' || checkin.memberName === 'NGUYỄN NGỌC LIÊN') {
      nextContracts = mockDb.contracts.map(c => {
        if (c.memberId === 'HV-005092' && c.status === 'active') {
          if (c.type === 'service' && checkin.type === 'service') {
            return {
              ...c,
              workedSessions: (c.workedSessions || 0) + 1,
              remainingSessions: Math.max(0, (c.remainingSessions || 1) - 1)
            };
          } else if (c.type === 'membership' && checkin.type !== 'service') {
            return {
              ...c,
              workedDays: (c.workedDays || 0) + 1
            };
          }
        }
        return c;
      });
    }
    saveMockDb({
      ...mockDb,
      checkins: nextCheckins,
      contracts: nextContracts
    });
  };

  // 1. Đây là code cập nhật bản ghi check-in
  // 2. Cách code hoạt động: Cập nhật thông tin giờ vào/ra của lượt check-in
  const updateCheckin = (id, data) => {
    saveMockDb({
      ...mockDb,
      checkins: mockDb.checkins.map(chk => chk.id === id ? {
        ...chk,
        ...data
      } : chk)
    });
  };

  // 1. Đây là code xóa lượt check-in
  // 2. Cách code hoạt động: Loại bỏ bản ghi check-in theo id
  const deleteCheckin = id => {
    saveMockDb({
      ...mockDb,
      checkins: mockDb.checkins.filter(chk => chk.id !== id)
    });
  };

  // 1. Đây là code thêm gói tập mới
  // 2. Cách code hoạt động: Thêm gói tập vào mảng mockDb.packages
  const addPackage = newPkg => {
    const pkgObj = {
      id: `pkg-${Date.now().toString().slice(-6)}`,
      isActive: true,
      ...newPkg
    };
    saveMockDb({
      ...mockDb,
      packages: [pkgObj, ...mockDb.packages]
    });
  };

  // 1. Đây là code cập nhật gói tập
  // 2. Cách code hoạt động: Sửa thông tin giá và tên gói tập trong mockDb.packages
  const updatePackage = (id, data) => {
    saveMockDb({
      ...mockDb,
      packages: mockDb.packages.map(p => p.id === id ? {
        ...p,
        ...data
      } : p)
    });
  };

  // 1. Đây là code xóa gói tập
  // 2. Cách code hoạt động: Xóa gói tập khỏi mockDb.packages
  const deletePackage = id => {
    saveMockDb({
      ...mockDb,
      packages: mockDb.packages.filter(p => p.id !== id)
    });
  };

  // 1. Đây là code thêm chi nhánh mới
  // 2. Cách code hoạt động: Thêm chi nhánh vào danh sách branches trong mockDb
  const addBranch = newBranch => {
    const brObj = {
      id: `br-${Date.now().toString().slice(-6)}`,
      isActive: true,
      phone: '0889555569',
      ...newBranch
    };
    saveMockDb({
      ...mockDb,
      branches: [...mockDb.branches, brObj]
    });
  };

  // 1. Đây là code cập nhật thông tin chi nhánh
  // 2. Cách code hoạt động: Sửa tên, địa chỉ hoặc hotline của chi nhánh
  const updateBranch = (id, data) => {
    saveMockDb({
      ...mockDb,
      branches: mockDb.branches.map(b => b.id === id ? {
        ...b,
        ...data
      } : b)
    });
  };

  // 1. Đây là code xóa chi nhánh
  // 2. Cách code hoạt động: Loại bỏ chi nhánh theo id khỏi mockDb.branches
  const deleteBranch = id => {
    saveMockDb({
      ...mockDb,
      branches: mockDb.branches.filter(b => b.id !== id)
    });
  };

  // 1. Đây là code thêm lịch hẹn mới
  // 2. Cách code hoạt động: Thêm yêu cầu đặt lịch hẹn vào mockDb.bookings
  const addBooking = newBooking => {
    const bkObj = {
      id: `bk-${Date.now().toString().slice(-6)}`,
      status: 'pending',
      ...newBooking
    };
    saveMockDb({
      ...mockDb,
      bookings: [bkObj, ...mockDb.bookings]
    });
  };

  // 1. Đây là code cập nhật trạng thái đặt lịch
  // 2. Cách code hoạt động: Cập nhật trạng thái duyệt/hủy của lịch hẹn
  const updateBooking = (id, data) => {
    saveMockDb({
      ...mockDb,
      bookings: mockDb.bookings.map(b => b.id === id ? {
        ...b,
        ...data
      } : b)
    });
  };

  // 1. Đây là code xóa lịch hẹn
  // 2. Cách code hoạt động: Hủy bỏ lịch hẹn theo id
  const deleteBooking = id => {
    saveMockDb({
      ...mockDb,
      bookings: mockDb.bookings.filter(b => b.id !== id)
    });
  };

  // 1. Đây là code thêm lớp học mới
  // 2. Cách code hoạt động: Thêm lớp cộng đồng vào mockDb.classes
  const addClass = newClass => {
    const clsObj = {
      id: `cls-${Date.now().toString().slice(-6)}`,
      isActive: true,
      enrolledMembers: [],
      ...newClass
    };
    saveMockDb({
      ...mockDb,
      classes: [...mockDb.classes, clsObj]
    });
  };

  // 1. Đây là code cập nhật thông tin lớp học
  // 2. Cách code hoạt động: Cập nhật giáo viên hoặc lịch học của lớp
  const updateClass = (id, data) => {
    saveMockDb({
      ...mockDb,
      classes: mockDb.classes.map(c => c.id === id ? {
        ...c,
        ...data
      } : c)
    });
  };

  // 1. Đây là code xóa lớp học
  // 2. Cách code hoạt động: Xóa lớp học theo id khỏi mockDb.classes
  const deleteClass = id => {
    saveMockDb({
      ...mockDb,
      classes: mockDb.classes.filter(c => c.id !== id)
    });
  };

  // 1. Đây là code đăng ký / hủy đăng ký tham gia lớp học
  // 2. Cách code hoạt động: Thêm hoặc bớt memberId trong mảng enrolledMembers của lớp
  const toggleEnrollClass = (classId, memberId = 'HV-005092') => {
    saveMockDb({
      ...mockDb,
      classes: mockDb.classes.map(c => {
        if (c.id !== classId) return c;
        const exists = c.enrolledMembers?.includes(memberId);
        const enrolled = exists ? c.enrolledMembers.filter(m => m !== memberId) : [...(c.enrolledMembers || []), memberId];
        return {
          ...c,
          enrolledMembers: enrolled
        };
      })
    });
  };

  // 1. Đây là code thêm mã giảm giá mới
  // 2. Cách code hoạt động: Thêm voucher vào mockDb.vouchers
  const addVoucher = newVoucher => {
    const vchObj = {
      id: `vch-${Date.now().toString().slice(-6)}`,
      isActive: true,
      ...newVoucher
    };
    saveMockDb({
      ...mockDb,
      vouchers: [vchObj, ...mockDb.vouchers]
    });
  };

  // 1. Đây là code cập nhật voucher
  // 2. Cách code hoạt động: Sửa hạn dùng hoặc giá trị giảm giá của voucher
  const updateVoucher = (id, data) => {
    saveMockDb({
      ...mockDb,
      vouchers: mockDb.vouchers.map(v => v.id === id ? {
        ...v,
        ...data
      } : v)
    });
  };

  // 1. Đây là code xóa voucher
  // 2. Cách code hoạt động: Loại bỏ voucher theo id
  const deleteVoucher = id => {
    saveMockDb({
      ...mockDb,
      vouchers: mockDb.vouchers.filter(v => v.id !== id)
    });
  };

  // 1. Đây là code thêm thông báo mới
  // 2. Cách code hoạt động: Thêm thông báo mới vào mockDb.notifications
  const addNotification = newNotif => {
    const notifObj = {
      id: `notif-${Date.now().toString().slice(-6)}`,
      isRead: false,
      time: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      category: 'system',
      ...newNotif
    };
    saveMockDb({
      ...mockDb,
      notifications: [notifObj, ...mockDb.notifications]
    });
  };

  // 1. Đây là code cập nhật thông báo
  // 2. Cách code hoạt động: Đánh dấu đã đọc hoặc sửa nội dung thông báo
  const updateNotification = (id, data) => {
    saveMockDb({
      ...mockDb,
      notifications: mockDb.notifications.map(n => n.id === id ? {
        ...n,
        ...data
      } : n)
    });
  };

  // 1. Đây là code xóa thông báo
  // 2. Cách code hoạt động: Xóa thông báo theo id khỏi mockDb.notifications
  const deleteNotification = id => {
    saveMockDb({
      ...mockDb,
      notifications: mockDb.notifications.filter(n => n.id !== id)
    });
  };

  // 1. Đây là code đánh dấu tất cả thông báo là đã đọc (tích hợp API MySQL POST /api/member/notifications/read-all)
  // 2. Cách code hoạt động: Cập nhật ngay trạng thái isRead = true trên giao diện rồi đồng bộ xuống MySQL và nạp lại danh sách mới
  const markAllNotificationsRead = async () => {
    saveMockDb({
      ...mockDb,
      notifications: (mockDb.notifications || []).map(n => ({
        ...n,
        isRead: true
      }))
    });
    if (typeof window !== 'undefined') {
      const res = await fetchApiJson('/api/member/notifications/read-all', { method: 'POST', body: JSON.stringify({}) });
      if (res.ok) {
        await refreshMysqlData(true);
      }
    }
  };

  // Đây là code để đặt mua gói tập mới từ màn hình Xác nhận đơn hàng (/order-confirmation)
  // Cách code hoạt động: Gọi POST /api/member/orders để lưu hợp đồng, trừ voucher, ghi cash_transactions và thông báo vào MySQL rồi nạp lại bootstrap
  const createMemberOrder = async ({ packageId, packageName, branch, voucherCode, paymentMethod }) => {
    const res = await fetchApiJson('/api/member/orders', {
      method: 'POST',
      body: JSON.stringify({ packageId, packageName, branch, voucherCode, paymentMethod })
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, data: res.data, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  // Đây là code để thanh toán công nợ hợp đồng từ màn hình Chi tiết công nợ (/debt-detail)
  // Cách code hoạt động: Gọi POST /api/member/contracts/:id/pay-debt để cập nhật số dư nợ và ghi sổ quỹ trên MySQL
  const payContractDebt = async (contractId, amount, paymentMethod = 'Chuyển khoản') => {
    const res = await fetchApiJson(`/api/member/contracts/${encodeURIComponent(contractId)}/pay-debt`, {
      method: 'POST',
      body: JSON.stringify({ amount, paymentMethod })
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, data: res.data, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  // Đây là code để đăng ký hoặc hủy tham gia lớp học cộng đồng đồng bộ 2 chiều với MySQL
  // Cách code hoạt động: Gọi POST /api/member/classes/:id/enroll hoặc /unenroll và nạp lại danh sách lớp học thời gian thực
  const enrollCommunityClass = async classId => {
    const res = await fetchApiJson(`/api/member/classes/${encodeURIComponent(classId)}/enroll`, {
      method: 'POST',
      body: JSON.stringify({})
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, data: res.data, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  const unenrollCommunityClass = async classId => {
    const res = await fetchApiJson(`/api/member/classes/${encodeURIComponent(classId)}/unenroll`, {
      method: 'POST',
      body: JSON.stringify({})
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, data: res.data, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  // Đây là code để đặt mới hoặc hủy lịch hẹn cá nhân / PT trên màn hình Đặt lịch (/booking)
  // Cách code hoạt động: Gọi POST /api/member/bookings hoặc /cancel để đồng bộ tức thì với bảng bookings MySQL
  const createMemberBooking = async payload => {
    const res = await fetchApiJson('/api/member/bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, data: res.data, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  const cancelMemberBooking = async bookingId => {
    const res = await fetchApiJson(`/api/member/bookings/${encodeURIComponent(bookingId)}/cancel`, {
      method: 'POST',
      body: JSON.stringify({})
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, data: res.data, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  // Đây là code để ghi nhận lượt check-in tập luyện mới của hội viên vào MySQL
  // Cách code hoạt động: Gọi POST /api/member/checkins và nạp lại thống kê tập luyện
  const createMemberCheckin = async payload => {
    const res = await fetchApiJson('/api/member/checkins', {
      method: 'POST',
      body: JSON.stringify(payload || {})
    });
    if (res.ok) {
      await refreshMysqlData(true);
      return { success: true, data: res.data, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  // Đây là code để đổi mật khẩu đăng nhập hội viên đồng bộ bảng members MySQL
  // Cách code hoạt động: Gọi POST /api/member/change-password để kiểm tra mật khẩu cũ bằng scrypt và lưu mật khẩu mới
  const changeMemberPassword = async ({ oldPassword, newPassword, confirmPassword }) => {
    const res = await fetchApiJson('/api/member/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword, confirmPassword })
    });
    if (res.ok) {
      return { success: true, message: res.message };
    }
    return { success: false, message: res.message, field: res.field };
  };

  // 1. Đây là code thêm banner trang chủ
  // 2. Cách code hoạt động: Bổ sung slide banner mới vào mockDb.banners
  const addBanner = newBanner => {
    const bannerObj = {
      id: `bnr-${Date.now().toString().slice(-6)}`,
      isActive: true,
      title: 'Khẩu hiệu mới',
      subtitle: 'Nâng tầm vóc dáng chuẩn Fitness',
      imageUri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200',
      ...newBanner
    };
    saveMockDb({
      ...mockDb,
      banners: [...(mockDb.banners || []), bannerObj]
    });
  };

  // 1. Đây là code cập nhật banner trang chủ
  // 2. Cách code hoạt động: Sửa thông tin khẩu hiệu hoặc ảnh của banner
  const updateBanner = (id, data) => {
    saveMockDb({
      ...mockDb,
      banners: (mockDb.banners || []).map(b => b.id === id ? {
        ...b,
        ...data
      } : b)
    });
  };

  // 1. Đây là code xóa banner trang chủ
  // 2. Cách code hoạt động: Xóa slide banner theo id
  const deleteBanner = id => {
    saveMockDb({
      ...mockDb,
      banners: (mockDb.banners || []).filter(b => b.id !== id)
    });
  };

  // ==========================================
  // QUẢN LÝ XÁC THỰC & DANH SÁCH TÀI KHOẢN
  // ==========================================

  // 1. Đây là code để quản lý trạng thái đăng nhập (isLoggedIn) toàn cục
  // 2. Cách code hoạt động: Mặc định là false khi mới mở app lần đầu hoặc sau khi bấm Đăng xuất / Xóa tài khoản; lưu và đọc từ localStorage với khóa gs_gym_is_logged_in
  const [isLoggedIn, setIsLoggedInState] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_IS_LOGGED_IN);
      if (saved !== null) return saved === 'true';
    }
    return false;
  });
  const setIsLoggedIn = status => {
    const val = Boolean(status);
    setIsLoggedInState(val);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_IS_LOGGED_IN, val ? 'true' : 'false');
    }
  };

  // 1. Đây là code để quản lý danh sách tài khoản đã đăng ký (registeredUsers)
  // 2. Cách code hoạt động: Khởi tạo sẵn 1 tài khoản hội viên mẫu duy nhất (SĐT "0355670212" / MK "123456" / "NGUYỄN NGỌC LIÊN" / "WTDCC00197642"),
  //    kết hợp lưu trữ vào localStorage với khóa gs_gym_registered_users để F5 không mất tài khoản mới tạo
  const [registeredUsers, setRegisteredUsersState] = useState(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem(STORAGE_REGISTERED_USERS);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (_) {}
    }
    return [DEFAULT_SAMPLE_USER];
  });
  const saveRegisteredUsers = usersList => {
    setRegisteredUsersState(usersList);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_REGISTERED_USERS, JSON.stringify(usersList));
    }
  };

  // Đây là code để xử lý hàm đăng nhập đối chiếu số điện thoại hoặc Email và mật khẩu trực tiếp trên MySQL
  // Cách code hoạt động: Gọi POST /api/user/login xác thực trên bảng members MySQL; giữ nguyên thông báo lỗi 401/403/404/503 từ backend (chỉ fallback local khi rớt mạng hoàn toàn), đồng bộ lại dữ liệu bootstrap khi thành công
  const login = async (accountInput, passwordInput) => {
    const acc = String(accountInput || '').trim();
    const pwd = String(passwordInput || '').trim();
    if (!acc || !pwd) {
      return {
        success: false,
        errorType: 'EMPTY',
        message: currentLang === 'en' ? 'Please enter both phone/email and password' : 'Vui lòng nhập đầy đủ số điện thoại/email và mật khẩu'
      };
    }

    if (typeof window !== 'undefined') {
      const apiRes = await fetchApiJson('/api/user/login', {
        method: 'POST',
        body: JSON.stringify({ phoneNumber: acc, account: acc, password: pwd })
      });
      if (apiRes.ok && apiRes.data) {
        const loggedUser = apiRes.data;
        setIsLoggedIn(true);
        setUserProfile(prev => {
          const av = prev?.avatar || prev?.avatarUri || loggedUser.avatar || null;
          const nextUser = { ...loggedUser, avatar: av, avatarUri: av };
          if (window.localStorage) {
            window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextUser));
          }
          return nextUser;
        });
        await refreshMysqlData(true);
        return { success: true, user: loggedUser };
      }
      if (!apiRes.isNetworkError) {
        return {
          success: false,
          status: apiRes.status,
          errorCode: apiRes.errorCode,
          errorType: apiRes.field === 'password' ? 'WRONG_PASSWORD' : 'BACKEND_ERROR',
          message: apiRes.message
        };
      }
    }

    const matchedUser = registeredUsers.find(u => {
      const pMatch = u.phoneNumber && u.phoneNumber.trim() === acc;
      const eMatch = u.email && u.email.trim().toLowerCase() === acc.toLowerCase();
      const idMatch = u.memberId && u.memberId.trim() === acc || u.id && u.id.trim() === acc;
      const aliasMatch = u.phoneNumber === '0355670212' && acc === '0889555569';
      return pMatch || eMatch || idMatch || aliasMatch;
    });
    if (!matchedUser) {
      return {
        success: false,
        errorType: 'NOT_FOUND',
        message: currentLang === 'en' ? 'Account does not exist. Please register!' : 'Tài khoản không tồn tại trong hệ thống. Vui lòng đăng ký!'
      };
    }
    if (matchedUser.password !== pwd) {
      return {
        success: false,
        errorType: 'WRONG_PASSWORD',
        message: currentLang === 'en' ? 'Incorrect password. Please try again!' : 'Mật khẩu không chính xác. Vui lòng thử lại!'
      };
    }

    setIsLoggedIn(true);
    setUserProfile(matchedUser);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(matchedUser));
    }
    return {
      success: true,
      user: matchedUser
    };
  };

  // Đây là code để xử lý kích hoạt tài khoản App từ hồ sơ hội viên đã tạo tại quầy trên MySQL
  // Cách code hoạt động: Gọi POST /api/user/register đối chiếu (chi nhánh + SĐT) trực tiếp trên MySQL; tuyệt đối không tạo hồ sơ giả cục bộ nếu thất bại hoặc lỗi mạng
  const registerUser = async userData => {
    const cleanPhone = String(userData.phoneNumber || userData.phone || '').trim();
    const cleanEmail = String(userData.email || '').trim().toLowerCase();
    const cleanPassword = String(userData.password || '');
    const cleanConfirmPassword = userData.confirmPassword !== undefined ? String(userData.confirmPassword) : cleanPassword;
    const cleanName = String(userData.fullName || userData.customerName || userData.name || '').trim();

    if (typeof window !== 'undefined') {
      const apiRes = await fetchApiJson('/api/user/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: cleanName,
          phoneNumber: cleanPhone,
          email: cleanEmail,
          password: cleanPassword,
          confirmPassword: cleanConfirmPassword,
          branchId: userData.branchId || '',
          branch: userData.branch || userData.selectedBranch || '',
          gender: userData.gender || ''
        })
      });
      if (apiRes.ok && apiRes.data) {
        const activatedUser = apiRes.data;
        const filteredUsers = registeredUsers.filter(
          u => u.id !== activatedUser.id && u.memberId !== activatedUser.memberId && u.phoneNumber !== activatedUser.phoneNumber
        );
        saveRegisteredUsers([...filteredUsers, activatedUser]);
        await refreshMysqlData(true);
        return { success: true, user: activatedUser, message: apiRes.message };
      }
      return {
        success: false,
        status: apiRes.status,
        field: apiRes.field,
        errorCode: apiRes.errorCode,
        message: apiRes.message || 'Không thể kết nối máy chủ để kích hoạt tài khoản App.'
      };
    }

    return {
      success: false,
      message: 'Vui lòng kết nối máy chủ MySQL để kích hoạt tài khoản App.'
    };
  };

  // 1. Đây là code để xử lý hàm đăng xuất (logout) đồng bộ phiên MySQL & localStorage
  // 2. Cách code hoạt động: Đặt setIsLoggedIn(false), xóa khóa gs_gym_is_logged_in và gọi POST /api/member/logout xóa cookie phiên
  const logout = () => {
    setIsLoggedIn(false);
    if (typeof window !== 'undefined') {
      if (window.localStorage) {
        window.localStorage.removeItem(STORAGE_IS_LOGGED_IN);
      }
      fetch('/api/member/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    }
  };

  // Lưu trạng thái Theme vào localStorage khi thay đổi
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_THEME_KEY, isDarkMode ? 'true' : 'false');
    }
  }, [isDarkMode]);

  // Lưu trạng thái Ngôn ngữ vào localStorage khi thay đổi
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_LANG_KEY, currentLang);
    }
  }, [currentLang]);

  // Đây là code để tự động kích hoạt đồng bộ dữ liệu thời gian thực từ MySQL khi mở ứng dụng và khi người dùng quay lại tab trình duyệt
  // Cách code hoạt động: Gọi refreshMysqlData() lúc mount, gắn sự kiện window focus / document visibilitychange và dọn dẹp timer lúc unmount
  useEffect(() => {
    refreshMysqlData(false);
    if (typeof window === 'undefined') return;
    let lastSyncTs = Date.now();
    const handleFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (now - lastSyncTs > 1500) {
        lastSyncTs = now;
        refreshMysqlData(true);
      }
    };
    window.addEventListener('focus', handleFocusOrVisible);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleFocusOrVisible);
    }
    return () => {
      window.removeEventListener('focus', handleFocusOrVisible);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleFocusOrVisible);
      }
      if (apiSyncErrorTimerRef.current) {
        clearTimeout(apiSyncErrorTimerRef.current);
      }
    };
  }, [refreshMysqlData]);

  // Danh sách phiếu giảm giá động từ MySQL (bảng vouchers), tự động ánh xạ tiêu đề & mức giảm song ngữ
  const dynamicGlobalVouchers = useMemo(() => {
    if (Array.isArray(mockDb?.vouchers) && mockDb.vouchers.length > 0) {
      return mockDb.vouchers.filter(v => v.isActive !== false).map(mapVoucherFromMysql);
    }
    return GLOBAL_VOUCHERS;
  }, [mockDb?.vouchers]);

  // Tổng số thông báo chưa đọc thực tế từ MySQL (bảng notifications)
  const unreadNotificationCount = useMemo(() => {
    if (!Array.isArray(mockDb?.notifications)) return 0;
    return mockDb.notifications.filter(n => !n.isRead).length;
  }, [mockDb?.notifications]);

  // Lắng nghe sự kiện storage trên Web để đồng bộ tab
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = e => {
      if (e.key === STORAGE_THEME_KEY) {
        setIsDarkMode(e.newValue === 'true');
      }
      if (e.key === STORAGE_LANG_KEY && (e.newValue === 'en' || e.newValue === 'vi')) {
        setCurrentLang(e.newValue);
      }
      if (e.key === STORAGE_BRANCH_KEY && e.newValue) {
        setSelectedBranchState(e.newValue);
      }
      if (e.key === STORAGE_PROFILE_KEY && e.newValue) {
        try {
          setUserProfile(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === STORAGE_IS_LOGGED_IN) {
        setIsLoggedInState(e.newValue === 'true');
      }
      if (e.key === STORAGE_REGISTERED_USERS && e.newValue) {
        try {
          setRegisteredUsersState(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === STORAGE_SELECTED_VOUCHER_KEY) {
        try {
          setSelectedVoucherState(e.newValue ? JSON.parse(e.newValue) : null);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Hàm chuyển đổi giao diện Sáng <-> Tối
  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // 1. Đây là code để thiết lập hàm cập nhật ngôn ngữ chuẩn hóa (vi / en)
  // 2. Cách code hoạt động: Tiếp nhận cả chuỗi chữ hoa hoặc thường ('EN', 'VI', 'en', 'vi'), chuyển thành chữ thường và lưu vào state cùng localStorage
  const handleSetLang = lang => {
    const normalized = typeof lang === 'string' ? lang.toLowerCase() : lang;
    setCurrentLang(normalized === 'en' ? 'en' : 'vi');
  };

  // Hàm chuyển đổi ngôn ngữ VI <-> EN
  const toggleLang = () => setCurrentLang(prev => prev === 'vi' ? 'en' : 'vi');

  // Bảng màu hiện tại dựa trên chế độ sáng/tối
  const colors = isDarkMode ? THEME_COLORS.dark : THEME_COLORS.light;

  // Hàm tra cứu từ điển đa ngôn ngữ t(key)
  const t = key => DICTIONARY[currentLang]?.[key] || DICTIONARY.vi[key] || key;
  return <AppContext.Provider value={{
    isDarkMode,
    setIsDarkMode,
    toggleTheme,
    currentLang,
    setCurrentLang: handleSetLang,
    toggleLang,
    colors,
    t,
    selectedBranch,
    setSelectedBranch,
    userProfile,
    currentUser: userProfile,
    setUserProfile,
    updateUserProfile,
    saveUserProfile: updateUserProfile,
    getGenderDisplay: val => getGenderDisplay(val, currentLang),
    // Centralized Mock Database
    mockDb,
    resetMockDb,
    updateMember,
    addMember,
    deleteMember,
    updateContract,
    addContract,
    deleteContract,
    addContractPayment,
    addCheckin,
    updateCheckin,
    deleteCheckin,
    addPackage,
    updatePackage,
    deletePackage,
    addBranch,
    updateBranch,
    deleteBranch,
    addBooking,
    updateBooking,
    deleteBooking,
    addClass,
    updateClass,
    deleteClass,
    toggleEnrollClass,
    addVoucher,
    updateVoucher,
    deleteVoucher,
    addNotification,
    updateNotification,
    deleteNotification,
    markAllNotificationsRead,
    addBanner,
    updateBanner,
    deleteBanner,
    // Quản lý Phiếu giảm giá toàn cục & Đồng bộ MySQL thời gian thực
    selectedVoucher,
    setSelectedVoucher,
    globalVouchers: dynamicGlobalVouchers,
    unreadNotificationCount,
    apiSyncError,
    dismissApiSyncError,
    refreshMysqlData,
    createMemberOrder,
    payContractDebt,
    enrollCommunityClass,
    unenrollCommunityClass,
    createMemberBooking,
    cancelMemberBooking,
    createMemberCheckin,
    changeMemberPassword,
    // Xác thực & Tài khoản đã đăng ký
    isLoggedIn,
    setIsLoggedIn,
    registeredUsers,
    login,
    registerUser,
    logout
  }}>{children}</AppContext.Provider>;
}

// 1. Đây là custom hook useApp để tiêu thụ Theme, Ngôn ngữ, Hồ sơ người dùng, Mock Database và Xác thực ở bất kỳ màn hình nào
// 2. Cách code hoạt động: Sử dụng useContext(AppContext), trả về đầy đủ các state và hàm CRUD đồng bộ 2 chiều
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    return {
      isDarkMode: false,
      setIsDarkMode: () => {},
      toggleTheme: () => {},
      currentLang: 'vi',
      setCurrentLang: () => {},
      toggleLang: () => {},
      colors: THEME_COLORS.light,
      t: key => DICTIONARY.vi[key] || key,
      selectedBranch: DEFAULT_BRANCH,
      setSelectedBranch: () => {},
      userProfile: DEFAULT_USER_PROFILE,
      currentUser: DEFAULT_USER_PROFILE,
      setUserProfile: () => {},
      updateUserProfile: async () => ({ success: false }),
      saveUserProfile: async () => ({ success: false }),
      getGenderDisplay: val => getGenderDisplay(val, 'vi'),
      mockDb: INITIAL_MOCK_DATABASE,
      resetMockDb: () => {},
      updateMember: () => {},
      addMember: () => {},
      deleteMember: () => {},
      updateContract: () => {},
      addContract: () => {},
      deleteContract: () => {},
      addContractPayment: () => {},
      addCheckin: () => {},
      updateCheckin: () => {},
      deleteCheckin: () => {},
      addPackage: () => {},
      updatePackage: () => {},
      deletePackage: () => {},
      addBranch: () => {},
      updateBranch: () => {},
      deleteBranch: () => {},
      addBooking: () => {},
      updateBooking: () => {},
      deleteBooking: () => {},
      addClass: () => {},
      updateClass: () => {},
      deleteClass: () => {},
      toggleEnrollClass: () => {},
      addVoucher: () => {},
      updateVoucher: () => {},
      deleteVoucher: () => {},
      addNotification: () => {},
      updateNotification: () => {},
      deleteNotification: () => {},
      markAllNotificationsRead: async () => {},
      addBanner: () => {},
      updateBanner: () => {},
      deleteBanner: () => {},
      // Quản lý Phiếu giảm giá toàn cục & Đồng bộ MySQL thời gian thực
      selectedVoucher: null,
      setSelectedVoucher: () => {},
      globalVouchers: GLOBAL_VOUCHERS,
      unreadNotificationCount: 0,
      apiSyncError: null,
      dismissApiSyncError: () => {},
      refreshMysqlData: async () => false,
      createMemberOrder: async () => ({ success: false }),
      payContractDebt: async () => ({ success: false }),
      enrollCommunityClass: async () => ({ success: false }),
      unenrollCommunityClass: async () => ({ success: false }),
      createMemberBooking: async () => ({ success: false }),
      cancelMemberBooking: async () => ({ success: false }),
      createMemberCheckin: async () => ({ success: false }),
      changeMemberPassword: async () => ({ success: false }),
      // Xác thực & Tài khoản đã đăng ký
      isLoggedIn: false,
      setIsLoggedIn: () => {},
      registeredUsers: [DEFAULT_SAMPLE_USER],
      login: async () => ({
        success: false
      }),
      registerUser: async () => ({
        success: false
      }),
      logout: () => {}
    };
  }
  return context;
}
