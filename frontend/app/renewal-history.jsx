import React, { useState, useRef } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform, Modal, TouchableWithoutFeedback } from "react-native";
import { useApp } from "../context/AppContext";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
// 1. Đây là code để nạp React cùng các hook quản lý trạng thái, tham chiếu DOM/ScrollView và hiệu ứng
// 2. Cách code hoạt động: useState lưu trữ trạng thái, useRef điều khiển cuộn 3 cột Wheel Picker, useEffect kích hoạt cuộn khi mở Modal
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện và Ngôn ngữ từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ toàn ứng dụng
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans
// 2. Cách code hoạt động: Tải các bộ font Regular, Medium, SemiBold, Bold từ thư viện Expo Google Fonts
// 1. Đây là code để định cấu hình các font family linh hoạt cho từng nền tảng
// 2. Cách code hoạt động: Trên Web ưu tiên 'Plus Jakarta Sans', trên Mobile dùng tên font đã đăng ký
const FONT_REGULAR = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_400Regular'
});
const FONT_MEDIUM = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_500Medium'
});
const FONT_SEMIBOLD = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_600SemiBold'
});
const FONT_BOLD = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_700Bold'
});
export default function RenewalHistoryScreen() {
  const {
    isDarkMode,
    colors,
    t,
    currentLang,
    mockDb
  } = useApp();

  // 1. Đây là code để nạp phông chữ Plus Jakarta Sans
  // 2. Cách code hoạt động: useFonts tải bất đồng bộ các tệp font
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code để quản lý trạng thái hiển thị của Bottom Sheet Tùy chỉnh (chọn ngày) và Chọn loại hợp đồng
  // 2. Cách code hoạt động: showDateModal điều khiển chọn thời gian, showContractTypeModal điều khiển chọn loại hợp đồng
  const [showDateModal, setShowDateModal] = useState(false);
  const [showContractTypeModal, setShowContractTypeModal] = useState(false);

  // 1. Đây là code để quản lý loại hợp đồng đang được lọc
  // 2. Cách code hoạt động: 'member' cho Hợp đồng hội viên, 'service' cho Hợp đồng dịch vụ
  const [contractType, setContractType] = useState('member');

  // 1. Đây là code để quản lý bộ lọc "Hợp đồng còn nợ"
  // 2. Cách code hoạt động: boolean bật/tắt checkbox; khi bật, vì hợp đồng hiện tại đã trả hết 0đ nên sẽ hiển thị thông báo rỗng "Không có dữ liệu"
  const [filterDebtOnly, setFilterDebtOnly] = useState(false);

  // 1. Đây là code để lưu trữ chuỗi khoảng thời gian đã lọc hiển thị lên nút bộ lọc
  // 2. Cách code hoạt động: Khi người dùng bấm "Xác nhận", chuỗi ngày (ví dụ '03/02/2026 - 23/10/2026') sẽ được lưu tại đây để hiển thị lên nút bộ lọc
  const [appliedDateRange, setAppliedDateRange] = useState(null);

  // 1. Đây là code để quản lý khoảng thời gian lọc trong Bottom Sheet Tùy chỉnh
  // 2. Cách code hoạt động: startDate lưu ngày bắt đầu, endDate lưu ngày kết thúc
  const [startDate, setStartDate] = useState('__/__/____');
  const [endDate, setEndDate] = useState('23/10/2026');

  // 1. Đây là code để kiểm tra trạng thái rỗng của Ngày bắt đầu và Ngày hết hạn
  // 2. Cách code hoạt động: Xác định ô ngày chưa được chọn nếu bằng '__/__/____' hoặc rỗng để điều khiển hiển thị nút X, placeholder và làm mờ nút Xác nhận
  const isStartEmpty = !startDate || startDate === '__/__/____';
  const isEndEmpty = !endDate || endDate === '__/__/____';
  const isConfirmDisabled = isStartEmpty || isEndEmpty;

  // 1. Đây là code để quản lý thông báo cảnh báo khi người dùng chưa chọn đủ ngày
  // 2. Cách code hoạt động: Lưu chuỗi cảnh báo màu đỏ khi người dùng bấm Xác nhận mà 1 trong 2 ô ngày còn trống
  const [dateWarningMessage, setDateWarningMessage] = useState('');

  // 1. Đây là code để quản lý trường ngày nào đang được tương tác với bộ chọn Wheel Picker
  // 2. Cách code hoạt động: 'start' chọn ngày bắt đầu, 'end' chọn ngày hết hạn, điều khiển viền xanh và đồng bộ 2 chiều với 3 cột
  const [activeField, setActiveField] = useState('start');

  // Dữ liệu Wheel Picker ngày, tháng, năm đang được chọn
  const [pickerDay, setPickerDay] = useState(3);
  const [pickerMonth, setPickerMonth] = useState(2);
  const [pickerYear, setPickerYear] = useState(2026);

  // 1. Đây là code để tạo ref quản lý cuộn cho 3 cột Wheel Picker
  // 2. Cách code hoạt động: Cho phép điều khiển scrollTo để tự động cuộn đến ngày, tháng, năm đang được chọn
  const dayScrollRef = useRef(null);
  const monthScrollRef = useRef(null);
  const yearScrollRef = useRef(null);

  // Mảng danh sách các tháng (1..12), năm (2023..2029)
  const MONTHS = [{
    num: 1,
    nameVi: 'Tháng 1',
    nameEn: 'January'
  }, {
    num: 2,
    nameVi: 'Tháng 2',
    nameEn: 'February'
  }, {
    num: 3,
    nameVi: 'Tháng 3',
    nameEn: 'March'
  }, {
    num: 4,
    nameVi: 'Tháng 4',
    nameEn: 'April'
  }, {
    num: 5,
    nameVi: 'Tháng 5',
    nameEn: 'May'
  }, {
    num: 6,
    nameVi: 'Tháng 6',
    nameEn: 'June'
  }, {
    num: 7,
    nameVi: 'Tháng 7',
    nameEn: 'July'
  }, {
    num: 8,
    nameVi: 'Tháng 8',
    nameEn: 'August'
  }, {
    num: 9,
    nameVi: 'Tháng 9',
    nameEn: 'September'
  }, {
    num: 10,
    nameVi: 'Tháng 10',
    nameEn: 'October'
  }, {
    num: 11,
    nameVi: 'Tháng 11',
    nameEn: 'November'
  }, {
    num: 12,
    nameVi: 'Tháng 12',
    nameEn: 'December'
  }];
  const YEARS = [2023, 2024, 2025, 2026, 2027, 2028, 2029];

  // 1. Đây là code để tính số ngày tối đa hợp lệ trong tháng theo Tháng và Năm đang chọn
  // 2. Cách code hoạt động: new Date(pickerYear, pickerMonth, 0).getDate() trả về 28 (hoặc 29 năm nhuận) cho Tháng 2, 30 cho Tháng 4/6/9/11 và 31 cho các tháng còn lại
  const maxDaysInMonth = new Date(pickerYear, pickerMonth, 0).getDate();
  const currentDaysList = Array.from({
    length: maxDaysInMonth
  }, (_, i) => i + 1);

  // 1. Đây là code để tự động cuộn 3 cột Wheel Picker đến vị trí ngày/tháng/năm đang được chọn
  // 2. Cách code hoạt động: Tính toán tọa độ cuộn dựa trên chiều cao cố định mỗi dòng (40px + 4px margin = 44px) và gọi scrollTo với animated: true
  const scrollToDate = (d, m, y) => {
    const ITEM_TOTAL_HEIGHT = 44;
    setTimeout(() => {
      try {
        if (dayScrollRef.current) {
          dayScrollRef.current.scrollTo({
            y: Math.max(0, (d - 1) * ITEM_TOTAL_HEIGHT - 50),
            animated: true
          });
        }
        if (monthScrollRef.current) {
          monthScrollRef.current.scrollTo({
            y: Math.max(0, (m - 1) * ITEM_TOTAL_HEIGHT - 50),
            animated: true
          });
        }
        const yearIndex = YEARS.indexOf(y);
        if (yearScrollRef.current && yearIndex >= 0) {
          yearScrollRef.current.scrollTo({
            y: Math.max(0, yearIndex * ITEM_TOTAL_HEIGHT - 50),
            animated: true
          });
        }
      } catch (err) {
        // Tránh lỗi nếu ref chưa sẵn sàng
      }
    }, 80);
  };

  // 1. Đây là code để xử lý chuyển đổi chuỗi ngày DD/MM/YYYY sang đối tượng Date
  // 2. Cách code hoạt động: Tách chuỗi theo dấu '/', tạo Date(year, month - 1, day) đặt giờ 00:00:00 để so sánh và lọc danh sách hợp đồng theo đúng khoảng thời gian đã chọn
  const parseDateString = dateStr => {
    if (!dateStr || typeof dateStr !== 'string' || dateStr.includes('_')) return null;
    const parts = dateStr.trim().split('/');
    if (parts.length !== 3) return null;
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    return new Date(year, month, day, 0, 0, 0, 0);
  };

  // 1. Đây là code để xử lý khi người dùng bấm chọn Ngày bắt đầu hoặc Ngày hết hạn
  // 2. Cách code hoạt động: Chuyển viền xanh sang ô được bấm, đồng bộ 2 chiều dữ liệu ngày tháng năm sang 3 cột bên dưới nếu ô đã có ngày hợp lệ
  const handleSelectField = field => {
    setActiveField(field);
    setDateWarningMessage('');
    const targetDateStr = field === 'start' ? startDate : endDate;
    const isValid = targetDateStr && /^\d{2}\/\d{2}\/\d{4}$/.test(targetDateStr);
    if (isValid) {
      const parts = targetDateStr.split('/');
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const y = parseInt(parts[2], 10);
      const maxDays = new Date(y, m, 0).getDate();
      const validD = Math.min(Math.max(1, d), maxDays);
      setPickerDay(validD);
      setPickerMonth(m);
      setPickerYear(y);
      scrollToDate(validD, m, y);
    } else {
      // Ô đang trống: Giữ nguyên vị trí picker hiện tại để người dùng bấm chọn số
      scrollToDate(pickerDay, pickerMonth, pickerYear);
    }
  };

  // 1. Đây là code để xử lý nút X xóa nhanh ngày đã chọn trên từng ô
  // 2. Cách code hoạt động: Đưa giá trị ngày về lại chuỗi trống '__/__/____' và chuyển focus viền xanh dương vào ô vừa xóa để người dùng chọn lại
  const handleClearDateField = field => {
    if (field === 'start') {
      setStartDate('__/__/____');
      setActiveField('start');
    } else {
      setEndDate('__/__/____');
      setActiveField('end');
    }
    setDateWarningMessage('');
  };

  // 1. Đây là code để xử lý khi người dùng bấm chọn một Ngày trong cột Ngày
  // 2. Cách code hoạt động: Cập nhật pickerDay, định dạng DD/MM/YYYY cập nhật lên ô active; nếu Ngày bắt đầu lớn hơn Ngày hết hạn thì tự động cập nhật Ngày hết hạn bằng Ngày bắt đầu để không bị lỗi khoảng ngày
  const handleSelectDay = d => {
    setDateWarningMessage('');
    const maxDays = new Date(pickerYear, pickerMonth, 0).getDate();
    const validDay = Math.min(d, maxDays);
    setPickerDay(validDay);
    const formatted = `${String(validDay).padStart(2, '0')}/${String(pickerMonth).padStart(2, '0')}/${pickerYear}`;
    if (activeField === 'start') {
      setStartDate(formatted);
      const startObj = parseDateString(formatted);
      const endObj = parseDateString(endDate);
      if (startObj && endObj && startObj > endObj) {
        setEndDate(formatted);
      }
    } else {
      setEndDate(formatted);
      const endObj = parseDateString(formatted);
      const startObj = parseDateString(startDate);
      if (startObj && endObj && endObj < startObj) {
        setStartDate(formatted);
      }
    }
  };

  // 1. Đây là code để xử lý khi người dùng bấm chọn một Tháng trong cột Tháng
  // 2. Cách code hoạt động: Tự động tính số ngày tối đa hợp lệ bằng new Date(pickerYear, m, 0).getDate(), cập nhật trực tiếp chuỗi DD/MM/YYYY; nếu Ngày bắt đầu lớn hơn Ngày hết hạn thì tự động cập nhật Ngày hết hạn bằng Ngày bắt đầu
  const handleSelectMonth = m => {
    setDateWarningMessage('');
    const maxDays = new Date(pickerYear, m, 0).getDate();
    const validDay = Math.min(pickerDay, maxDays);
    setPickerDay(validDay);
    setPickerMonth(m);
    const formatted = `${String(validDay).padStart(2, '0')}/${String(m).padStart(2, '0')}/${pickerYear}`;
    if (activeField === 'start') {
      setStartDate(formatted);
      const startObj = parseDateString(formatted);
      const endObj = parseDateString(endDate);
      if (startObj && endObj && startObj > endObj) {
        setEndDate(formatted);
      }
    } else {
      setEndDate(formatted);
      const endObj = parseDateString(formatted);
      const startObj = parseDateString(startDate);
      if (startObj && endObj && endObj < startObj) {
        setStartDate(formatted);
      }
    }
    if (validDay !== pickerDay && dayScrollRef.current) {
      dayScrollRef.current.scrollTo({
        y: Math.max(0, (validDay - 1) * 44 - 50),
        animated: true
      });
    }
  };

  // 1. Đây là code để xử lý khi người dùng bấm chọn một Năm trong cột Năm
  // 2. Cách code hoạt động: Cập nhật pickerYear, kiểm tra lại số ngày tối đa, cập nhật trực tiếp chuỗi DD/MM/YYYY; nếu Ngày bắt đầu lớn hơn Ngày hết hạn thì tự động cập nhật Ngày hết hạn bằng Ngày bắt đầu
  const handleSelectYear = y => {
    setDateWarningMessage('');
    const maxDays = new Date(y, pickerMonth, 0).getDate();
    const validDay = Math.min(pickerDay, maxDays);
    setPickerDay(validDay);
    setPickerYear(y);
    const formatted = `${String(validDay).padStart(2, '0')}/${String(pickerMonth).padStart(2, '0')}/${y}`;
    if (activeField === 'start') {
      setStartDate(formatted);
      const startObj = parseDateString(formatted);
      const endObj = parseDateString(endDate);
      if (startObj && endObj && startObj > endObj) {
        setEndDate(formatted);
      }
    } else {
      setEndDate(formatted);
      const endObj = parseDateString(formatted);
      const startObj = parseDateString(startDate);
      if (startObj && endObj && endObj < startObj) {
        setStartDate(formatted);
      }
    }
    if (validDay !== pickerDay && dayScrollRef.current) {
      dayScrollRef.current.scrollTo({
        y: Math.max(0, (validDay - 1) * 44 - 50),
        animated: true
      });
    }
  };

  // 1. Đây là code để xử lý khi mở Bottom Sheet Modal chọn ngày
  // 2. Cách code hoạt động: Mở modal và kiểm tra nếu Ngày bắt đầu đang trống ('__/__/____') thì ưu tiên đặt focus (viền xanh) vào ô Ngày bắt đầu trước tiên, đồng thời cuộn 3 cột tới vị trí ngày đang chọn
  const handleOpenDateModal = () => {
    setShowDateModal(true);
    setDateWarningMessage('');

    // Nếu Ngày bắt đầu đang trống thì mặc định ưu tiên đặt focus vào Ngày bắt đầu
    let targetField = 'start';
    if (!startDate || startDate === '__/__/____') {
      targetField = 'start';
    } else {
      targetField = activeField;
    }
    setActiveField(targetField);
    const targetDateStr = targetField === 'start' ? startDate : endDate;
    if (targetDateStr && /^\d{2}\/\d{2}\/\d{4}$/.test(targetDateStr)) {
      const parts = targetDateStr.split('/');
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const y = parseInt(parts[2], 10);
      const maxDays = new Date(y, m, 0).getDate();
      const validD = Math.min(Math.max(1, d), maxDays);
      setPickerDay(validD);
      setPickerMonth(m);
      setPickerYear(y);
      scrollToDate(validD, m, y);
    } else {
      scrollToDate(pickerDay, pickerMonth, pickerYear);
    }
  };

  // 1. Đây là code để xử lý khi nhấn nút "Xác nhận" trong Modal Tùy chỉnh
  // 2. Cách code hoạt động: Kiểm tra nếu chưa chọn đủ 2 ngày thì hiển thị dòng cảnh báo màu đỏ; nếu đã chọn đủ thì lưu khoảng ngày dạng 'DD/MM/YYYY - DD/MM/YYYY', đóng Modal và áp dụng lọc dữ liệu
  const handleConfirmDate = () => {
    if (isStartEmpty || isEndEmpty) {
      setDateWarningMessage(currentLang === 'en' ? 'Please select both start date and expiry date' : 'Vui lòng chọn đầy đủ Ngày bắt đầu và Ngày hết hạn');
      return;
    }
    setDateWarningMessage('');
    let finalStart = startDate;
    let finalEnd = endDate;

    // Đảm bảo không xảy ra lỗi Ngày bắt đầu nằm sau Ngày kết thúc
    const startObj = parseDateString(finalStart);
    const endObj = parseDateString(finalEnd);
    if (startObj && endObj && startObj > endObj) {
      finalEnd = finalStart;
      setEndDate(finalEnd);
    }
    setAppliedDateRange(`${finalStart} - ${finalEnd}`);
    setShowDateModal(false);
  };

  // 1. Đây là code để xử lý nút "Đặt lại" trong Modal Tùy chỉnh
  // 2. Cách code hoạt động: Xóa sạch cả Ngày bắt đầu và Ngày hết hạn về '__/__/____', đưa bộ lọc ngoài màn hình chính về mặc định '3 tháng gần nhất' (appliedDateRange = null), reset activeField về 'start' và đóng Modal
  const handleResetDateFilter = () => {
    setStartDate('__/__/____');
    setEndDate('__/__/____');
    setActiveField('start');
    setAppliedDateRange(null);
    setDateWarningMessage('');
    setShowDateModal(false);
  };

  // Đây là code để đồng bộ danh sách hợp đồng gia hạn thực tế từ MySQL
  // Cách code hoạt động: Đọc mockDb.contracts, chuyển đổi về dạng hiển thị cho màn hình Gia hạn hợp đồng và lọc theo loại/nợ/ngày
  const formatVndDot = val => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return '320.000';
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };
  const dbContracts = Array.isArray(mockDb?.contracts) ? mockDb.contracts : [];
  const ALL_CONTRACTS = dbContracts.length > 0 ? dbContracts.map(c => ({
    id: c.id,
    type: c.type === 'DICH_VU' ? 'service' : 'member',
    packageName: String(c.packageName || 'GÓI 1 THÁNG').toUpperCase(),
    code: c.code || 'WTKM-05102026-5092',
    price: formatVndDot(c.price),
    branch: c.branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    durationLabel: c.type === 'DICH_VU' ? `${c.totalSessions || c.durationDays || 3} buổi` : `${c.durationDays || 31} ngày`,
    usedLabel: `${c.workedDays ?? 0} ${c.type === 'DICH_VU' ? 'buổi' : 'ngày'}`,
    purchaseDate: c.startDate || '05/10/2026',
    expiryDate: c.endDate || '05/11/2026',
    hasDebt: Number(c.remainingDebt || 0) > 0
  })) : [{
    id: 'member-1',
    type: 'member',
    packageName: 'GÓI 1 THÁNG',
    code: 'WTKM-05102026-5092',
    price: '320.000',
    branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    durationLabel: '31 ngày',
    usedLabel: '6 ngày',
    purchaseDate: '05/10/2026',
    expiryDate: '05/11/2026',
    hasDebt: false
  }, {
    id: 'service-1',
    type: 'service',
    packageName: 'GÓI PT 3 BUỔI',
    code: 'PTKM-05102026-8821',
    price: '1.500.000',
    branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    durationLabel: '3 buổi',
    usedLabel: '1 buổi',
    purchaseDate: '05/10/2026',
    expiryDate: '05/11/2026',
    hasDebt: false
  }];

  // 1. Đây là code để xử lý lọc danh sách hợp đồng theo khoảng thời gian và loại hợp đồng
  // 2. Cách code hoạt động: Chuyển chuỗi DD/MM/YYYY sang đối tượng Date để so sánh và lọc danh sách hợp đồng theo đúng khoảng thời gian đã chọn [startDate, endDate], nếu không nằm trong khoảng sẽ trả về danh sách rỗng
  const filteredContracts = ALL_CONTRACTS.filter(contract => {
    // Lọc theo loại hợp đồng (member hoặc service)
    if (contract.type !== contractType) return false;

    // Lọc theo hợp đồng còn nợ
    if (filterDebtOnly && !contract.hasDebt) return false;

    // Lọc theo khoảng thời gian đã chọn
    if (appliedDateRange) {
      const parts = appliedDateRange.split(' - ');
      if (parts.length === 2) {
        const filterStart = parseDateString(parts[0]);
        const filterEnd = parseDateString(parts[1]);
        const purchaseDate = parseDateString(contract.purchaseDate);
        if (filterStart && purchaseDate && purchaseDate < filterStart) {
          return false;
        }
        if (filterEnd && purchaseDate) {
          const endOfDay = new Date(filterEnd.getTime());
          endOfDay.setHours(23, 59, 59, 999);
          if (purchaseDate > endOfDay) {
            return false;
          }
        }
      }
    }
    return true;
  });

  // Dữ liệu hợp đồng dựa theo loại hợp đồng đang chọn
  const isMember = contractType === 'member';
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F8FAFC'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#0B1120' : '#FFFFFF'} /><ScreenTransitionWrapper type="sub"><View style={[styles.headerBar, {
      backgroundColor: isDarkMode ? '#0B1120' : '#FFFFFF',
      borderBottomColor: isDarkMode ? '#1E293B' : '#E2E8F0'
    }]}><TouchableOpacity style={styles.backButton} onPress={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.push('/home');
        }
      }} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={isDarkMode ? '#F8FAFC' : '#0F172A'} /></TouchableOpacity><Text style={[styles.headerTitle, {
        color: isDarkMode ? '#F8FAFC' : '#0F172A'
      }]}>{t('renewalHistoryTitle')}</Text><View style={styles.headerRightSpacer} /></View><ScrollView style={[styles.scrollView, {
      backgroundColor: isDarkMode ? '#0B1120' : '#F1F5F9'
    }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><View style={styles.filterSection}><View style={styles.filterRow1}><TouchableOpacity style={[styles.filterBtn, appliedDateRange ? styles.filterBtnTimeExpanded : styles.filterBtnDefault, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            borderColor: isDarkMode ? '#334155' : '#CBD5E1'
          }]} onPress={handleOpenDateModal} activeOpacity={0.7}><Ionicons name="calendar-outline" size={15} color="#0088FF" style={{
              marginRight: 5
            }} /><Text style={[styles.filterBtnText, appliedDateRange && styles.filterBtnTimeText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]} numberOfLines={1}>{appliedDateRange ? appliedDateRange : t('filterLast3Months')}</Text><Ionicons name="chevron-down" size={13} color={isDarkMode ? '#94A3B8' : '#64748B'} style={{
              marginLeft: 4
            }} /></TouchableOpacity><TouchableOpacity style={[styles.filterBtn, appliedDateRange ? styles.filterBtnContractCompact : styles.filterBtnDefault, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            borderColor: isDarkMode ? '#334155' : '#CBD5E1'
          }]} onPress={() => setShowContractTypeModal(true)} activeOpacity={0.7}><Ionicons name="pricetag-outline" size={15} color="#0088FF" style={{
              marginRight: 5
            }} /><Text style={[styles.filterBtnText, appliedDateRange && styles.filterBtnContractText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]} numberOfLines={1}>{isMember ? t('filterMemberContract') : t('filterServiceContract')}</Text><Ionicons name="chevron-down" size={13} color={isDarkMode ? '#94A3B8' : '#64748B'} style={{
              marginLeft: 4
            }} /></TouchableOpacity></View><View style={styles.filterRow2}><TouchableOpacity style={[styles.checkboxFilterBtn, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            borderColor: isDarkMode ? '#334155' : '#CBD5E1'
          }]} onPress={() => setFilterDebtOnly(!filterDebtOnly)} activeOpacity={0.7}><View style={[styles.checkboxSquare, filterDebtOnly && styles.checkboxSquareActive, {
              borderColor: filterDebtOnly ? '#0088FF' : isDarkMode ? '#64748B' : '#94A3B8'
            }]}>{filterDebtOnly && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}</View><Text style={[styles.checkboxLabel, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('filterDebtOnly')}</Text></TouchableOpacity></View></View>{filteredContracts.length === 0 ? <View style={[styles.emptyContainer, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderColor: isDarkMode ? '#334155' : '#E2E8F0'
      }]}><Ionicons name="document-text-outline" size={48} color={isDarkMode ? '#64748B' : '#94A3B8'} style={{
          marginBottom: 10
        }} /><Text style={[styles.emptyText, {
          color: isDarkMode ? '#94A3B8' : '#64748B'
        }]}>{filterDebtOnly ? t('noDataAvailable') : currentLang === 'en' ? 'No contracts found in this time range' : 'Không có hợp đồng nào trong khoảng thời gian này'}</Text></View> : filteredContracts.map(contract => <View key={contract.id} style={[styles.contractCard, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderColor: isDarkMode ? '#334155' : '#E2E8F0'
      }]}><View style={styles.contractTopRow}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.logoImage, isDarkMode && {
            filter: 'drop-shadow(0 1px 4px rgba(0, 136, 255, 0.4))'
          }]} resizeMode="contain" /><View style={styles.activeBadge}><Text style={styles.activeBadgeText}>{t('activeStatus')}</Text></View></View><Text style={[styles.packageNameText, {
          color: isDarkMode ? '#F8FAFC' : '#0F172A'
        }]}>{contract.packageName}</Text><View style={styles.codeAndPriceRow}><Text style={styles.contractCodeText}>{contract.code}</Text><Text style={[styles.packagePriceText, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]}>{contract.price}</Text></View><Text style={[styles.branchText, {
          color: isDarkMode ? '#94A3B8' : '#64748B'
        }]}>{contract.branch}</Text><View style={[styles.specGridBox, {
          borderColor: isDarkMode ? '#334155' : '#F1F5F9'
        }]}><View style={styles.specRow}><View style={styles.specCol}><View style={styles.specLabelRow}><Ionicons name="card-outline" size={14} color="#0088FF" style={{
                  marginRight: 5
                }} /><Text style={[styles.specLabelText, {
                  color: isDarkMode ? '#94A3B8' : '#475569'
                }]}>{t('daysSessionsLabel')}</Text></View><Text style={[styles.specValueText, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{contract.durationLabel}</Text></View><View style={styles.specCol}><View style={styles.specLabelRow}><Ionicons name="barbell-outline" size={14} color="#0088FF" style={{
                  marginRight: 5
                }} /><Text style={[styles.specLabelText, {
                  color: isDarkMode ? '#94A3B8' : '#475569'
                }]}>{t('daysWorkoutsLabel')}</Text></View><Text style={[styles.specValueText, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{contract.usedLabel}</Text></View></View><View style={[styles.specRow, {
            marginTop: 12
          }]}><View style={styles.specCol}><View style={styles.specLabelRow}><Ionicons name="calendar-outline" size={14} color="#0088FF" style={{
                  marginRight: 5
                }} /><Text style={[styles.specLabelText, {
                  color: isDarkMode ? '#94A3B8' : '#475569'
                }]}>{t('purchaseDateLabel')}</Text></View><Text style={[styles.specValueText, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{contract.purchaseDate}</Text></View><View style={styles.specCol}><View style={styles.specLabelRow}><Ionicons name="calendar-outline" size={14} color="#0088FF" style={{
                  marginRight: 5
                }} /><Text style={[styles.specLabelText, {
                  color: isDarkMode ? '#94A3B8' : '#475569'
                }]}>{t('expiryDateLabel')}</Text></View><Text style={[styles.specValueText, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{contract.expiryDate}</Text></View></View></View><TouchableOpacity style={styles.viewMoreRow} onPress={() => router.push('/debt-detail')} activeOpacity={0.7}><Text style={styles.viewMoreText}>{`${t('viewMoreBtn')} >`}</Text></TouchableOpacity></View>)}<View style={{
        height: 40
      }} /></ScrollView><Modal visible={showDateModal} transparent animationType="slide" onRequestClose={() => setShowDateModal(false)}><TouchableWithoutFeedback onPress={() => setShowDateModal(false)}><View style={styles.modalBackdrop}><TouchableWithoutFeedback onPress={e => e.stopPropagation()}><View style={[styles.bottomSheetContainer, {
              backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
            }]}><View style={styles.sheetHandleBar} /><Text style={[styles.sheetTitle, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{t('customFilterTitle')}</Text><TouchableOpacity style={[styles.dateInputBox, activeField === 'start' && styles.dateInputBoxActive, {
                backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                borderColor: activeField === 'start' ? '#0088FF' : isDarkMode ? '#334155' : '#CBD5E1'
              }]} onPress={() => handleSelectField('start')} activeOpacity={0.8}><View style={styles.dateInputTextCol}><Text style={[styles.dateInputLabel, {
                    color: isDarkMode ? '#94A3B8' : '#64748B'
                  }]}>{t('startDateLabel')}</Text><Text style={[styles.dateInputValue, isStartEmpty && styles.dateInputValuePlaceholder, {
                    color: isStartEmpty ? isDarkMode ? '#64748B' : '#9CA3AF' : isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{startDate}</Text></View><View style={styles.dateInputRightRow}>{!isStartEmpty && <TouchableOpacity style={[styles.clearDateBtn, {
                    backgroundColor: isDarkMode ? '#334155' : '#E5E7EB'
                  }]} onPress={e => {
                    e.stopPropagation();
                    handleClearDateField('start');
                  }} hitSlop={{
                    top: 8,
                    bottom: 8,
                    left: 8,
                    right: 8
                  }} activeOpacity={0.7}><Ionicons name="close" size={13} color={isDarkMode ? '#CBD5E1' : '#4B5563'} /></TouchableOpacity>}<Ionicons name="calendar-outline" size={20} color="#0088FF" /></View></TouchableOpacity><TouchableOpacity style={[styles.dateInputBox, activeField === 'end' && styles.dateInputBoxActive, {
                backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                borderColor: activeField === 'end' ? '#0088FF' : isDarkMode ? '#334155' : '#CBD5E1',
                marginTop: 10
              }]} onPress={() => handleSelectField('end')} activeOpacity={0.8}><View style={styles.dateInputTextCol}><Text style={[styles.dateInputLabel, {
                    color: isDarkMode ? '#94A3B8' : '#64748B'
                  }]}>{t('endDateLabel')}</Text><Text style={[styles.dateInputValue, isEndEmpty && styles.dateInputValuePlaceholder, {
                    color: isEndEmpty ? isDarkMode ? '#64748B' : '#9CA3AF' : isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{endDate}</Text></View><View style={styles.dateInputRightRow}>{!isEndEmpty && <TouchableOpacity style={[styles.clearDateBtn, {
                    backgroundColor: isDarkMode ? '#334155' : '#E5E7EB'
                  }]} onPress={e => {
                    e.stopPropagation();
                    handleClearDateField('end');
                  }} hitSlop={{
                    top: 8,
                    bottom: 8,
                    left: 8,
                    right: 8
                  }} activeOpacity={0.7}><Ionicons name="close" size={13} color={isDarkMode ? '#CBD5E1' : '#4B5563'} /></TouchableOpacity>}<Ionicons name="calendar-outline" size={20} color="#0088FF" /></View></TouchableOpacity>{dateWarningMessage ? <View style={styles.warningBox}><Ionicons name="alert-circle-outline" size={15} color="#EF4444" style={{
                  marginRight: 5
                }} /><Text style={styles.warningText}>{dateWarningMessage}</Text></View> : null}<View style={[styles.wheelPickerContainer, {
                backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
                borderColor: isDarkMode ? '#334155' : '#E2E8F0'
              }]}><View style={styles.wheelCol}><ScrollView ref={dayScrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.wheelColScroll}>{currentDaysList.map(d => {
                      const isSelected = d === pickerDay;
                      return <TouchableOpacity key={d} style={[styles.wheelItem, isSelected && styles.wheelItemSelected]} onPress={() => handleSelectDay(d)} activeOpacity={0.7}><Text style={[styles.wheelItemText, isSelected ? styles.wheelItemTextActive : {
                          color: isDarkMode ? '#94A3B8' : '#64748B'
                        }]}>{d}</Text></TouchableOpacity>;
                    })}</ScrollView></View><View style={[styles.wheelCol, {
                  flex: 1.4
                }]}><ScrollView ref={monthScrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.wheelColScroll}>{MONTHS.map(m => {
                      const isSelected = m.num === pickerMonth;
                      const label = currentLang === 'en' ? m.nameEn : m.nameVi;
                      return <TouchableOpacity key={m.num} style={[styles.wheelItem, isSelected && styles.wheelItemSelected]} onPress={() => handleSelectMonth(m.num)} activeOpacity={0.7}><Text style={[styles.wheelItemText, isSelected ? styles.wheelItemTextActive : {
                          color: isDarkMode ? '#94A3B8' : '#64748B'
                        }]}>{label}</Text></TouchableOpacity>;
                    })}</ScrollView></View><View style={styles.wheelCol}><ScrollView ref={yearScrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.wheelColScroll}>{YEARS.map(y => {
                      const isSelected = y === pickerYear;
                      return <TouchableOpacity key={y} style={[styles.wheelItem, isSelected && styles.wheelItemSelected]} onPress={() => handleSelectYear(y)} activeOpacity={0.7}><Text style={[styles.wheelItemText, isSelected ? styles.wheelItemTextActive : {
                          color: isDarkMode ? '#94A3B8' : '#64748B'
                        }]}>{y}</Text></TouchableOpacity>;
                    })}</ScrollView></View></View><View style={styles.modalActionButtonsRow}><TouchableOpacity style={[styles.resetBtnModal, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#F3F4F6',
                  borderColor: isDarkMode ? '#334155' : '#E5E7EB'
                }]} onPress={handleResetDateFilter} activeOpacity={0.7}><Text style={[styles.resetBtnModalText, {
                    color: isDarkMode ? '#CBD5E1' : '#4B5563'
                  }]}>{currentLang === 'en' ? 'Reset' : 'Đặt lại'}</Text></TouchableOpacity><TouchableOpacity style={[styles.confirmBtnHalf, isConfirmDisabled && {
                  opacity: 0.5
                }]} onPress={handleConfirmDate} activeOpacity={0.8}><Text style={styles.confirmBtnHalfText}>{t('confirmBtn')}</Text></TouchableOpacity></View></View></TouchableWithoutFeedback></View></TouchableWithoutFeedback></Modal><Modal visible={showContractTypeModal} transparent animationType="slide" onRequestClose={() => setShowContractTypeModal(false)}><TouchableWithoutFeedback onPress={() => setShowContractTypeModal(false)}><View style={styles.modalBackdrop}><TouchableWithoutFeedback onPress={e => e.stopPropagation()}><View style={[styles.bottomSheetContainer, {
              backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
              paddingBottom: 40
            }]}><View style={styles.sheetHandleBar} /><Text style={[styles.sheetTitle, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{t('selectContractTypeTitle')}</Text><TouchableOpacity style={[styles.contractTypeRow, isMember && {
                backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF'
              }]} onPress={() => {
                setContractType('member');
                setShowContractTypeModal(false);
              }} activeOpacity={0.7}><Ionicons name="people" size={22} color={isMember ? '#0088FF' : isDarkMode ? '#CBD5E1' : '#0F172A'} style={{
                  marginRight: 12
                }} /><Text style={[styles.contractTypeRowText, {
                  color: isMember ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A',
                  fontWeight: isMember ? '700' : '500'
                }]}>{t('filterMemberContract')}</Text></TouchableOpacity><TouchableOpacity style={[styles.contractTypeRow, !isMember && {
                backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF'
              }]} onPress={() => {
                setContractType('service');
                setShowContractTypeModal(false);
              }} activeOpacity={0.7}><MaterialCommunityIcons name="dumbbell" size={22} color={!isMember ? '#0088FF' : isDarkMode ? '#CBD5E1' : '#0F172A'} style={{
                  marginRight: 12
                }} /><Text style={[styles.contractTypeRowText, {
                  color: !isMember ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A',
                  fontWeight: !isMember ? '700' : '500'
                }]}>{t('filterServiceContract')}</Text></TouchableOpacity></View></TouchableWithoutFeedback></View></TouchableWithoutFeedback></Modal></ScreenTransitionWrapper></SafeAreaView>;
}

// ==========================================
// ĐỊNH NGHĨA BẢNG KIỂU DÁNG (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  // 1. Style cho SafeAreaView bao phủ trọn màn hình
  safeArea: {
    flex: 1,
    paddingTop: 0
  },
  // 1. Style cho thanh Header trên cùng
  // 2. Cách code hoạt động: paddingTop: 58 giúp đẩy nút Back và tiêu đề nằm trọn vẹn dưới Dynamic Island
  headerBar: {
    paddingTop: 58,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1
  },
  // 1. Style cho nút quay lại (<)
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  // 1. Style cho chữ tiêu đề Header
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center'
  },
  // 1. Style cho khoảng trống bên phải Header để tiêu đề căn giữa
  headerRightSpacer: {
    width: 40
  },
  // 1. Style cho ScrollView nội dung cuộn
  scrollView: {
    flex: 1
  },
  // 1. Style cho nội dung bên trong ScrollView
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12
  },
  // 1. Style cho khu vực các nút bộ lọc dưới Header
  filterSection: {
    marginBottom: 14
  },
  // 1. Style cho Hàng 1 của bộ lọc gồm 2 nút thời gian & loại hợp đồng
  filterRow1: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10
  },
  // 1. Style cho từng nút hộp chọn trong Hàng 1
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1
  },
  // 1. Style cho nút bộ lọc mặc định khi chưa chọn khoảng ngày dài
  filterBtnDefault: {
    flex: 1
  },
  // 1. Style cho nút bộ lọc thời gian khi hiển thị khoảng ngày dài (co giãn đủ chỗ cho 23 ký tự)
  filterBtnTimeExpanded: {
    flex: 1.45,
    paddingHorizontal: 6
  },
  // 1. Style cho nút bộ lọc loại hợp đồng khi nút thời gian mở rộng
  filterBtnContractCompact: {
    flex: 0.95,
    paddingHorizontal: 6
  },
  // 1. Style cho chữ bên trong nút hộp chọn
  filterBtnText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho chữ khoảng ngày dài trên nút bộ lọc thời gian
  filterBtnTimeText: {
    fontSize: 12.2,
    letterSpacing: -0.2
  },
  // 1. Style cho chữ loại hợp đồng khi nút thời gian mở rộng
  filterBtnContractText: {
    fontSize: 12.2
  },
  // 1. Style cho Hàng 2 của bộ lọc (Nút checkbox)
  filterRow2: {
    flexDirection: 'row'
  },
  // 1. Style cho nút bộ lọc checkbox "Hợp đồng còn nợ"
  checkboxFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1
  },
  // 1. Style cho ô vuông checkbox
  checkboxSquare: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8
  },
  // 1. Style cho ô vuông checkbox khi được kích hoạt
  checkboxSquareActive: {
    backgroundColor: '#0088FF'
  },
  // 1. Style cho chữ nhãn checkbox
  checkboxLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho thẻ hợp đồng gia hạn chính
  contractCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },
  // 1. Style cho hàng trên cùng của thẻ hợp đồng (Logo GS + Badge Đang hoạt động)
  contractTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  // 1. Style cho ảnh logo GS GAYS STATION ở góc trên bên trái thẻ
  // 2. Cách code hoạt động: width: 68, height: 36, resizeMode: 'contain' giúp hiển thị to rõ, sắc nét và cân đối với badge "Đang hoạt động"
  logoImage: {
    width: 68,
    height: 36
  },
  // 1. Style cho huy hiệu "Đang hoạt động" bo tròn
  activeBadge: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999
  },
  // 1. Style cho chữ bên trong huy hiệu "Đang hoạt động"
  activeBadgeText: {
    color: '#16A34A',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho tên gói tập in hoa thanh thoát SemiBold
  packageNameText: {
    fontSize: 16.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 4
  },
  // 1. Style cho hàng hiển thị Mã hợp đồng và Giá tiền
  codeAndPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  // 1. Style cho mã hợp đồng màu xanh dương đậm SemiBold
  contractCodeText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0088FF',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho giá tiền màu đen SemiBold
  packagePriceText: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho dòng địa chỉ chi nhánh
  branchText: {
    fontSize: 13,
    fontFamily: FONT_REGULAR,
    marginBottom: 12
  },
  // 1. Style cho khu vực 4 thông số ngăn cách bằng 2 đường kẻ ngang mảnh
  // 2. Cách code hoạt động: Bỏ màu nền xám và bo góc riêng, thay bằng nền trong suốt với borderTopWidth: 1 và borderBottomWidth: 1 kẻ ngang thanh lịch
  specGridBox: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 14,
    marginVertical: 10
  },
  // 1. Style cho hàng thông số
  specRow: {
    flexDirection: 'row'
  },
  // 1. Style cho từng cột thông số (gồm nhãn và giá trị)
  specCol: {
    flex: 1
  },
  // 1. Style cho hàng nhãn có icon phía trước
  specLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3
  },
  // 1. Style cho chữ nhãn thông số
  specLabelText: {
    fontSize: 13,
    fontFamily: FONT_MEDIUM
  },
  // 1. Style cho chữ giá trị thông số SemiBold thanh thoát
  specValueText: {
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho hàng nút "Xem thêm >" căn phải
  viewMoreRow: {
    alignSelf: 'flex-end',
    paddingVertical: 4
  },
  // 1. Style cho chữ "Xem thêm >"
  viewMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0088FF',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho trạng thái không có dữ liệu
  emptyContainer: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20
  },
  // 1. Style cho chữ thông báo rỗng
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: FONT_REGULAR
  },
  // ==========================================
  // STYLES CHO BOTTOM SHEET & WHEEL PICKER
  // ==========================================
  // 1. Style cho lớp nền mờ tối của Bottom Sheet
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  // 1. Style cho khung Bottom Sheet bo góc tròn
  bottomSheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32
  },
  // 1. Style cho vạch ngang màu xanh ở đỉnh Bottom Sheet
  sheetHandleBar: {
    width: 44,
    height: 4,
    backgroundColor: '#0088FF',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14
  },
  // 1. Style cho tiêu đề của Bottom Sheet
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center',
    marginBottom: 16
  },
  // 1. Style cho từng ô nhập ngày (Ngày bắt đầu / Ngày hết hạn)
  dateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1
  },
  // 1. Style cho ô nhập ngày đang được chọn tương tác
  dateInputBoxActive: {
    borderWidth: 1.5
  },
  // 1. Style cho cột chữ bên trái ô ngày
  dateInputTextCol: {
    justifyContent: 'center'
  },
  // 1. Style cho nhãn nhỏ trên ô ngày
  dateInputLabel: {
    fontSize: 11,
    fontFamily: FONT_REGULAR,
    marginBottom: 2
  },
  // 1. Style cho giá trị ngày DD/MM/YYYY
  dateInputValue: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho chuỗi chờ khi ô ngày đang trống (tách rời các dấu gạch dưới rõ ràng)
  dateInputValuePlaceholder: {
    letterSpacing: 2.5,
    fontSize: 14.5
  },
  // 1. Style cho hàng icon bên phải ô nhập ngày (gồm nút X xóa và icon lịch)
  dateInputRightRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Style cho nút X xóa nhanh ngày đã chọn
  clearDateBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8
  },
  // 1. Style cho khung cảnh báo khi chưa chọn đủ ngày
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 4
  },
  // 1. Style cho chữ cảnh báo màu đỏ
  warningText: {
    fontSize: 12.5,
    color: '#EF4444',
    fontFamily: FONT_MEDIUM
  },
  // 1. Style cho khung chứa 3 cột Wheel Picker
  wheelPickerContainer: {
    flexDirection: 'row',
    height: 160,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 4
  },
  // 1. Style cho từng cột cuộn của Wheel Picker
  wheelCol: {
    flex: 1
  },
  // 1. Style cho nội dung cuộn bên trong từng cột đồng bộ paddingVertical: 8
  wheelColScroll: {
    alignItems: 'center',
    paddingVertical: 8
  },
  // 1. Style cho từng mục chọn trong Wheel Picker với chiều cao cố định để 3 cột thẳng tắp
  // 2. Cách code hoạt động: Cố định height: 40, marginVertical: 2, justifyContent: 'center' cho cả 3 cột Ngày - Tháng - Năm để ô xanh dương nằm thẳng hàng ngang tuyệt đối
  wheelItem: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2,
    borderRadius: 8,
    width: '90%',
    paddingHorizontal: 8
  },
  // 1. Style cho mục đang chọn trong Wheel Picker
  wheelItemSelected: {
    backgroundColor: '#0088FF'
  },
  // 1. Style cho chữ của mục chọn
  wheelItemText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Style cho chữ của mục đang chọn
  wheelItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho hàng 2 nút hành động dưới đáy Modal (Đặt lại & Xác nhận)
  modalActionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16
  },
  // 1. Style cho nút Đặt lại (Reset) trong Modal
  resetBtnModal: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1
  },
  // 1. Style cho chữ nút Đặt lại
  resetBtnModalText: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho nút Xác nhận chia đôi hàng
  confirmBtnHalf: {
    flex: 1.4,
    backgroundColor: '#0088FF',
    height: 48,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Style cho chữ nút Xác nhận chia đôi
  confirmBtnHalfText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho từng dòng chọn loại hợp đồng
  contractTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 4
  },
  // 1. Style cho chữ loại hợp đồng
  contractTypeRowText: {
    fontSize: 15,
    fontFamily: FONT_SEMIBOLD
  }
});
