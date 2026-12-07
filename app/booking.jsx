import React, { useEffect, useState, useRef } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform, Modal, TextInput, TouchableWithoutFeedback, Alert, Animated, Easing } from "react-native";
import ScalePressable from "../components/ScalePressable";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useApp } from "../context/AppContext";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { useLocalSearchParams, router } from "expo-router";
import { safeBack } from "../utils/navigation";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện và Ngôn ngữ từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ toàn ứng dụng
// 1. Đây là code để nạp thành phần phản hồi xúc giác nảy đàn hồi (ScalePressable) và wrapper chuyển cảnh mượt 60FPS
// 2. Cách code hoạt động: Co nhỏ scale(0.96) khi bấm và bung lại scale(1) khi thả; chuyển cảnh slide 220ms mượt mà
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

// 1. Đây là code để khởi tạo danh sách chi nhánh phục vụ việc chọn chi nhánh đặt lịch
// 2. Cách code hoạt động: Mảng chứa danh sách các chi nhánh Gays Station / Ways Station để hiển thị trong Bottom Sheet
const BRANCHES_LIST = [{
  id: '1',
  name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  address: '342 Tô Ký, Tân Chánh Hiệp, Quận 12, TP.HCM'
}, {
  id: '2',
  name: 'Gays Station 121B Đông Hưng Thuận Quận 12',
  address: '121B Đông Hưng Thuận, Quận 12, TP.HCM'
}, {
  id: '3',
  name: 'Gays Station 58 Hậu Giang Phường 6 Quận 6',
  address: '58 Hậu Giang, Phường 6, Quận 6, TP.HCM'
}, {
  id: '4',
  name: 'Gays Station 182 Võ Văn Ngân TP Thủ Đức',
  address: '182 Võ Văn Ngân, TP. Thủ Đức, TP.HCM'
}, {
  id: '5',
  name: 'Gays Station 45 Hoàng Hoa Thám Quận Tân Bình',
  address: '45 Hoàng Hoa Thám, Quận Tân Bình, TP.HCM'
}, {
  id: '6',
  name: 'Gays Station 89 Bạch Đằng Quận Bình Thạnh',
  address: '89 Bạch Đằng, Quận Bình Thạnh, TP.HCM'
}, {
  id: '7',
  name: 'Gays Station 210 Nguyễn Thị Thập Quận 7',
  address: '210 Nguyễn Thị Thập, Quận 7, TP.HCM'
}, {
  id: '8',
  name: 'Gays Station 68 Quang Trung Quận Gò Vấp',
  address: '68 Quang Trung, Quận Gò Vấp, TP.HCM'
}];

// 1. Đây là code để khởi tạo danh sách các năm từ 2016 đến 2029
// 2. Cách code hoạt động: Tạo mảng các số nguyên từ 2016 đến 2029 phục vụ Bottom Sheet Chọn năm
const YEARS_LIST = Array.from({
  length: 14
}, (_, i) => 2016 + i);

// 1. Đây là code để khai báo các hằng số Ngày, Tháng, Năm hiện tại làm mốc mặc định
// 2. Cách code hoạt động: Gán cố định ngày 23/10/2026 để truyền vào useState bên dưới, tránh lỗi ReferenceError khi khởi tạo màn hình Đặt lịch
const TODAY_YEAR = 2026;
const TODAY_MONTH = 10;
const TODAY_DAY = 23;

// 1. Đây là code để khai báo danh sách 24 giờ và các mốc phút phục vụ bộ chọn giờ kéo tay
// 2. Cách code hoạt động: Mảng HOURS_LIST gồm các số từ '00' đến '23', mảng MINUTES_LIST gồm các mốc 5 phút từ '00' đến '55' giúp người dùng cuộn tay chọn nhanh
const HOURS_LIST = Array.from({
  length: 24
}, (_, i) => String(i).padStart(2, '0'));
const MINUTES_LIST = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

// 1. Đây là code để tính toán toàn bộ danh sách các ô ngày trong lưới lịch theo tháng và năm
// 2. Cách code hoạt động: Lấy ngày bắt đầu của tháng tính theo thứ 2 (Mon=0..Sun=6), thêm các ngày cuối tháng trước,
//    các ngày trong tháng và các ngày đầu tháng sau để tạo lưới 7 cột hoàn chỉnh.
function generateCalendarGrid(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const startDayOfWeek = (firstDay.getDay() + 6) % 7; // Thứ 2 = 0, Chủ nhật = 6
  const daysInCurrentMonth = new Date(year, month, 0).getDate();
  const daysInPrevMonth = new Date(year, month - 1, 0).getDate();
  const cells = [];

  // Các ngày cuối tháng trước để lấp đầy hàng đầu tiên
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    cells.push({
      day,
      month: prevMonth,
      year: prevYear,
      isCurrentMonth: false
    });
  }

  // Toàn bộ các ngày trong tháng hiện tại
  for (let d = 1; d <= daysInCurrentMonth; d++) {
    cells.push({
      day: d,
      month,
      year,
      isCurrentMonth: true
    });
  }

  // Các ngày đầu tháng sau để lấp đầy các ô còn lại theo bội số của 7 (ít nhất 35 ô)
  const remainingCells = (7 - cells.length % 7) % 7;
  const totalNeeded = cells.length + remainingCells < 35 ? 35 - cells.length : remainingCells;
  for (let d = 1; d <= totalNeeded; d++) {
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    cells.push({
      day: d,
      month: nextMonth,
      year: nextYear,
      isCurrentMonth: false
    });
  }
  return cells;
}
export default function BookingScreen() {
  // 1. Đây là code để kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
  // 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ toàn ứng dụng
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    mockDb,
    userProfile,
    selectedBranch: globalSelectedBranch,
    createMemberBooking,
    cancelMemberBooking
  } = useApp();

  // 1. Đây là code để kích hoạt tải phông chữ Plus Jakarta Sans trong React Native
  // 2. Cách code hoạt động: useFonts tải bất đồng bộ các tệp font; khi hoàn tất, biến fontsLoaded sẽ chuyển thành true
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code để đảm bảo Google Fonts luôn được nạp đầy đủ trên môi trường Web
  // 2. Cách code hoạt động: Tự động chèn thẻ <link> tải phông chữ Plus Jakarta Sans trực tiếp vào document.head khi chạy trên trình duyệt web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const fontLinkId = 'google-fonts-plus-jakarta-sans';
      if (!document.getElementById(fontLinkId)) {
        const link = document.createElement('link');
        link.id = fontLinkId;
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap';
        document.head.appendChild(link);
      }
    }
  }, []);

  // 1. Đây là code để trích xuất tham số tab từ đường dẫn URL
  // 2. Cách code hoạt động: Sử dụng const { tab } = useLocalSearchParams() để lấy giá trị ?tab=service hoặc ?tab=appointment trực tiếp từ URL trình duyệt
  const {
    tab
  } = useLocalSearchParams();
  const currentTab = Array.isArray(tab) ? tab[0] : tab;

  // 1. Đây là code để quản lý tab chính (Lịch hẹn / Lịch dịch vụ)
  // 2. Cách code hoạt động: Khởi tạo giá trị activeMainTab dựa trên tham số tab trên URL ('service' hoặc 'appointment'), mặc định là 'appointment'
  const [activeMainTab, setActiveMainTab] = useState(currentTab === 'service' ? 'service' : 'appointment');

  // 1. Đây là code để đo kích thước khung viên thuốc 2 tab lớn
  // 2. Cách code hoạt động: onLayout cập nhật bề rộng thực tế của khung để vạch trượt viên thuốc lướt chính xác 50%
  const [capsuleWidth, setCapsuleWidth] = useState(0);

  // 1. Đây là code để quản lý hiệu ứng trượt mượt mà của thanh chỉ báo viên thuốc (Animated Pill Indicator)
  // 2. Cách code hoạt động: Khởi tạo Animated.Value bằng 0 (khi activeMainTab là 'appointment') hoặc 1 (khi là 'service');
  //    khi người dùng bấm chuyển tab, Animated.timing chạy trong 200ms với easing làm mượt trượt vạch xanh qua lại
  const tabSlideAnim = useRef(new Animated.Value(currentTab === 'service' ? 1 : 0)).current;

  // 1. Đây là code để kích hoạt hiệu ứng trượt 200ms khi activeMainTab thay đổi
  // 2. Cách code hoạt động: Lắng nghe activeMainTab và kích hoạt Animated.timing đưa tabSlideAnim về 0 hoặc 1 mượt mà 200ms
  useEffect(() => {
    Animated.timing(tabSlideAnim, {
      toValue: activeMainTab === 'service' ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start();
  }, [activeMainTab]);

  // 1. Đây là code để quản lý Năm, Tháng và Ngày đang chọn trên lịch
  // 2. Cách code hoạt động: Mặc định chọn năm 2026, tháng 10 và ngày 23
  const [selectedYear, setSelectedYear] = useState(TODAY_YEAR);
  const [selectedMonth, setSelectedMonth] = useState(TODAY_MONTH);
  const [selectedDay, setSelectedDay] = useState(TODAY_DAY);

  // 1. Đây là code để quản lý chi nhánh đang chọn
  // 2. Cách code hoạt động: Khởi tạo đồng bộ với chi nhánh từ AppContext
  const [selectedBranch, setSelectedBranch] = useState(globalSelectedBranch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12');

  // 1. Đây là code để quản lý tab con trong khung chi tiết (Sự kiện / Lịch sử)
  // 2. Cách code hoạt động: 'events' là tab Sự kiện, 'history' là tab Lịch sử
  const [activeSubTab, setActiveSubTab] = useState('events');

  // 1. Đây là code để quản lý trạng thái ẩn/hiện của 3 Bottom Sheet và Popup
  // 2. Cách code hoạt động: showYearModal điều khiển chọn năm, showBranchModal điều khiển chọn chi nhánh, showAddModal điều khiển đặt lịch hẹn
  const [showYearModal, setShowYearModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // 1. Đây là code để quản lý từ khóa tìm kiếm trong Bottom Sheet Chi nhánh
  // 2. Cách code hoạt động: Lọc danh sách chi nhánh theo từ khóa người dùng nhập vào ô tìm kiếm
  const [branchSearchText, setBranchSearchText] = useState('');

  // 1. Đây là code để quản lý dữ liệu form trong Modal Đặt lịch hẹn
  // 2. Cách code hoạt động: Lưu trữ tên lịch hẹn, giờ bắt đầu và nội dung chi tiết
  const [appointmentTitle, setAppointmentTitle] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('08:00');
  const [appointmentContent, setAppointmentContent] = useState('');

  // 1. Đây là code để quản lý trạng thái hiển thị của bộ chọn giờ cuộn tay (Time Picker)
  // 2. Cách code hoạt động: showTimePicker điều khiển việc xổ ra/đóng lại bảng chọn Giờ và Phút kéo tay dạng ScrollView
  const [showTimePicker, setShowTimePicker] = useState(false);

  // 1. Đây là code để theo dõi trạng thái focus của các ô nhập liệu trên Web
  // 2. Cách code hoạt động: Khi người dùng bấm vào ô nhập tên hoặc nội dung, viền đổi sang màu xanh dương #0088FF và loại bỏ viền đen mặc định của trình duyệt web
  const [isTitleFocused, setIsTitleFocused] = useState(false);
  const [isContentFocused, setIsContentFocused] = useState(false);

  // Đây là code dẫn xuất trực tiếp lịch hẹn cá nhân và lịch dịch vụ từ cơ sở dữ liệu MySQL
  // Cách code hoạt động: Đọc mockDb.bookings (loại trừ lịch đã hủy) và tách thành 2 mảng personalEvents và serviceEvents
  const dbBookingsList = Array.isArray(mockDb?.bookings) ? mockDb.bookings : [];
  const mappedBookings = dbBookingsList.filter(b => b.status !== 'CANCELED').map(b => ({
    id: b.id,
    dateKey: b.date || b.dateKey || '',
    title: b.title || '',
    time: b.startTime || b.time || '08:00',
    content: b.notes || b.content || '',
    type: String(b.type || '').toUpperCase() === 'SERVICE' || String(b.type || '').toLowerCase() === 'service' ? 'service' : 'appointment',
    branch: b.branch || selectedBranch
  }));
  const personalEvents = mappedBookings.filter(ev => ev.type !== 'service');
  const serviceEvents = mappedBookings.filter(ev => ev.type === 'service');

  // Ref cho thanh cuộn ngang 12 tháng
  const monthScrollRef = useRef(null);

  // 1. Đây là code để căn chỉnh vị trí cuộn ngang của thanh 12 tháng
  // 2. Cách code hoạt động: Mỗi nút tháng rộng khoảng 88px + 8px gap = 96px; tính toán vị trí cuộn sao cho nút Tháng 10 (hoặc tháng đang chọn) hiển thị nổi bật, loại bỏ hoàn toàn hiện tượng nút Tháng 8 bị cắt lẹm ở mép trái chỉ lộ mỗi số 8, hai bên là Tháng 9 và Tháng 11 hiển thị đầy đủ, không bị cắt chữ
  const scrollToMonth = (monthNumber, animated = true) => {
    if (monthScrollRef.current) {
      // Đặt vị trí cuộn tới đầu Tháng (monthNumber - 1) - ví dụ Tháng 9 khi chọn Tháng 10 (khoảng 760px), giúp nút Tháng 9 nằm trọn vẹn ở lề trái và Tháng 8 được cuộn ẩn hoàn toàn thay vì bị cắt lẹm mất chữ
      const targetScrollX = Math.max(0, (monthNumber - 2) * 95);
      monthScrollRef.current.scrollTo({
        x: targetScrollX,
        animated
      });
    }
  };

  // 1. Đây là code để cuộn mặc định đến Tháng 10 khi màn hình vừa mở
  // 2. Cách code hoạt động: Gọi hàm scrollToMonth với độ trễ 120ms để đợi layout hoàn tất trên nền tảng Web và Mobile
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToMonth(selectedMonth, false);
    }, 120);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    scrollToMonth(selectedMonth, true);
  }, [selectedMonth]);

  // 1. Đây là code để đồng bộ trạng thái nút tab chính khi tham số URL ?tab= thay đổi
  // 2. Cách code hoạt động: useEffect lắng nghe biến tab từ useLocalSearchParams(); khi URL là /booking?tab=service (nhấn từ nút Lịch dịch vụ ở Trang chủ) thì tự động kích hoạt tab "Lịch dịch vụ" (nút Lịch dịch vụ sáng nền xanh dương #0088FF, chữ trắng; nút Lịch hẹn chuyển về nền trắng, chữ đen), khi là /booking?tab=appointment hoặc không có tham số thì tự động kích hoạt tab "Lịch hẹn" (nút Lịch hẹn sáng nền xanh dương #0088FF, chữ trắng)
  useEffect(() => {
    const tabParam = Array.isArray(tab) ? tab[0] : tab;
    if (tabParam === 'service') {
      setActiveMainTab('service');
    } else {
      setActiveMainTab('appointment');
    }
  }, [tab]);

  // 1. Đây là code để xử lý khi người dùng bấm chuyển đổi giữa nút "Lịch hẹn" và "Lịch dịch vụ"
  // 2. Cách code hoạt động: Cập nhật state activeMainTab và gọi router.setParams({ tab: newTab }) để đồng bộ ngược lại lên tham số ?tab= tương ứng trên thanh địa chỉ URL của trình duyệt
  const handleSwitchMainTab = newTab => {
    setActiveMainTab(newTab);
    router.setParams({
      tab: newTab
    });
  };

  // 1. Đây là code để xử lý khi người dùng bấm nút ngày trên Header
  // 2. Cách code hoạt động: Đưa năm, tháng, ngày về lại đúng ngày hôm nay (23/10/2026) và cuộn thanh chọn tháng ngang về lại Tháng 10
  const handleResetToToday = () => {
    setSelectedYear(TODAY_YEAR);
    setSelectedMonth(TODAY_MONTH);
    setSelectedDay(TODAY_DAY);
    scrollToMonth(TODAY_MONTH, true);
  };

  // 1. Đây là code để xử lý khi người dùng đổi tháng trên thanh cuộn ngang
  // 2. Cách code hoạt động: Cập nhật selectedMonth và tự động chọn ngày 01 của tháng đó
  const handleSelectMonth = monthNumber => {
    setSelectedMonth(monthNumber);
    setSelectedDay(1);
  };

  // 1. Đây là code để xử lý khi người dùng chọn năm từ Bottom Sheet
  // 2. Cách code hoạt động: Cập nhật selectedYear, đặt ngày được chọn thành 01 và đóng Bottom Sheet
  const handleSelectYear = year => {
    setSelectedYear(year);
    setSelectedDay(1);
    setShowYearModal(false);
  };

  // 1. Đây là code để xử lý khi người dùng click vào một ô ngày trên lưới lịch
  // 2. Cách code hoạt động: Cập nhật selectedDay, nếu ngày thuộc tháng khác thì tự động cập nhật cả selectedMonth và selectedYear
  const handleSelectDayCell = cell => {
    if (!cell.isCurrentMonth) {
      setSelectedYear(cell.year);
      setSelectedMonth(cell.month);
    }
    setSelectedDay(cell.day);
  };

  // 1. Đây là code để xử lý lưu lịch hẹn mới từ Modal Đặt lịch hẹn
  // 2. Cách code hoạt động: Kiểm tra tính hợp lệ của tiêu đề, thêm vào danh sách sự kiện và đóng popup
  // Đây là code để tạo lịch hẹn mới và đồng bộ trực tiếp vào MySQL thông qua AppContext
  // Cách code hoạt động: Kiểm tra tiêu đề, gọi createMemberBooking gửi lên /api/member/bookings và đóng modal khi thành công
  const handleSaveAppointment = async () => {
    if (!appointmentTitle.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Vui lòng nhập tên lịch hẹn!');
      } else {
        Alert.alert('Thông báo', 'Vui lòng nhập tên lịch hẹn!');
      }
      return;
    }
    const dateKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    const res = await createMemberBooking({
      memberName: userProfile?.fullName || userProfile?.name || 'Nguyễn Ngọc Liên',
      branch: selectedBranch,
      type: activeMainTab === 'service' ? 'SERVICE' : 'APPOINTMENT',
      title: appointmentTitle.trim(),
      date: dateKey,
      startTime: appointmentTime.trim() || '08:00',
      notes: appointmentContent.trim()
    });
    if (res && !res.success) {
      const msg = res.message || 'Không thể lưu lịch hẹn lên máy chủ!';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Lỗi', msg);
      return;
    }
    setAppointmentTitle('');
    setAppointmentTime('08:00');
    setAppointmentContent('');
    setShowTimePicker(false);
    setShowAddModal(false);
    setActiveSubTab('events');
  };

  // Đây là code để hủy một lịch hẹn đã đặt và cập nhật trạng thái xuống MySQL
  // Cách code hoạt động: Gọi cancelMemberBooking truyền booking id để backend cập nhật bản ghi trong MySQL
  const handleDeleteEvent = async id => {
    const res = await cancelMemberBooking(id);
    if (res && !res.success) {
      const msg = res.message || 'Không thể hủy lịch hẹn!';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Lỗi', msg);
    }
  };

  // Lấy danh sách ô ngày cho tháng và năm hiện tại
  const calendarCells = generateCalendarGrid(selectedYear, selectedMonth);

  // Khóa ngày được định dạng DD/MM/YYYY
  const formattedSelectedDate = `${String(selectedDay).padStart(2, '0')}/${String(selectedMonth).padStart(2, '0')}/${selectedYear}`;
  const currentDateKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;

  // 1. Đây là code để lấy danh sách sự kiện hiển thị cho ngày đang chọn theo tab chính tương ứng
  // 2. Cách code hoạt động: Nếu đang ở tab 'service' thì lấy từ serviceEvents; nếu ở tab 'appointment' thì lấy từ personalEvents theo dateKey của ngày đang chọn
  const dayEvents = activeMainTab === 'service' ? serviceEvents.filter(ev => ev.dateKey === currentDateKey) : personalEvents.filter(ev => ev.dateKey === currentDateKey);

  // Lọc danh sách chi nhánh đồng bộ từ MySQL theo từ khóa tìm kiếm
  const effectiveBranchesList = (Array.isArray(mockDb?.branches) && mockDb.branches.length > 0) ? mockDb.branches : BRANCHES_LIST;
  const filteredBranches = effectiveBranchesList.filter(b => b.name.toLowerCase().includes(branchSearchText.toLowerCase()) || b.address.toLowerCase().includes(branchSearchText.toLowerCase()));

  // Mảng thứ trong tuần
  const WEEKDAYS = currentLang === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F8FAFC'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#0B1120' : '#FFFFFF'} /><ScreenTransitionWrapper type="sub"><View style={[styles.headerBar, {
        backgroundColor: isDarkMode ? '#0B1120' : '#FFFFFF',
        borderBottomColor: isDarkMode ? '#1E293B' : '#E2E8F0'
      }]}><View style={styles.headerLeftGroup}><TouchableOpacity style={styles.backButton} onPress={() => safeBack(router)} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={isDarkMode ? '#F8FAFC' : '#0F172A'} /></TouchableOpacity><Text style={[styles.headerTitle, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]}>{t('bookingHeaderTitle')}</Text></View><View style={styles.headerRightGroup}><TouchableOpacity style={[styles.headerPillBtn, {
            borderColor: isDarkMode ? '#334155' : '#CBD5E1',
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
          }]} onPress={handleResetToToday} activeOpacity={0.7}><Text style={[styles.headerPillText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{`${currentLang === 'en' ? 'Day ' : 'Ngày '}${String(selectedDay).padStart(2, '0')}`}</Text></TouchableOpacity><TouchableOpacity style={[styles.headerPillBtn, {
            borderColor: isDarkMode ? '#334155' : '#CBD5E1',
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
          }]} onPress={() => setShowYearModal(true)} activeOpacity={0.7}><Text style={[styles.headerPillText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A',
              marginRight: 4
            }]}>{selectedYear}</Text><Ionicons name="chevron-down" size={14} color={isDarkMode ? '#F8FAFC' : '#0F172A'} /></TouchableOpacity></View></View><ScrollView style={[styles.scrollView, {
        backgroundColor: isDarkMode ? '#0B1120' : '#F1F5F9'
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><TouchableOpacity style={styles.branchSelectRow} onPress={() => setShowBranchModal(true)} activeOpacity={0.7}><Text style={[styles.branchSelectText, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]} numberOfLines={1}>{selectedBranch}</Text><Ionicons name="chevron-down" size={16} color={isDarkMode ? '#F8FAFC' : '#0F172A'} style={{
            marginLeft: 4
          }} /></TouchableOpacity><View onLayout={e => {
          const w = e.nativeEvent.layout.width;
          if (w > 0 && Math.abs(w - capsuleWidth) > 1) {
            setCapsuleWidth(w);
          }
        }} style={[styles.mainTabsCapsule, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0'
        }]}>{capsuleWidth > 0 && <Animated.View pointerEvents="none" style={[styles.slidingPillIndicator, {
            width: (capsuleWidth - 8) / 2,
            transform: [{
              translateX: tabSlideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, (capsuleWidth - 8) / 2]
              })
            }]
          }]} />}<ScalePressable style={styles.mainTabBtn} onPress={() => handleSwitchMainTab('appointment')} activeOpacity={0.85}><Text style={[styles.mainTabBtnText, activeMainTab === 'appointment' ? styles.mainTabBtnTextActive : {
              color: isDarkMode ? '#CBD5E1' : '#0F172A'
            }]}>{t('appointmentScheduleTab')}</Text></ScalePressable><ScalePressable style={styles.mainTabBtn} onPress={() => handleSwitchMainTab('service')} activeOpacity={0.85}><Text style={[styles.mainTabBtnText, activeMainTab === 'service' ? styles.mainTabBtnTextActive : {
              color: isDarkMode ? '#CBD5E1' : '#0F172A'
            }]}>{t('serviceScheduleTab')}</Text></ScalePressable></View><ScrollView ref={monthScrollRef} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthsScrollContent} style={styles.monthsScrollView}>{Array.from({
            length: 12
          }, (_, i) => i + 1).map(m => {
            const isSelected = m === selectedMonth;
            const monthLabel = currentLang === 'en' ? `Month ${m}` : `Tháng ${m}`;
            return <TouchableOpacity key={m} style={[styles.monthPillBtn, isSelected ? styles.monthPillBtnActive : {
              backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
              borderColor: isDarkMode ? '#334155' : '#E2E8F0'
            }]} onPress={() => handleSelectMonth(m)} activeOpacity={0.7}><Text style={[styles.monthPillText, isSelected ? styles.monthPillTextActive : {
                color: isDarkMode ? '#CBD5E1' : '#0F172A'
              }]}>{monthLabel}</Text></TouchableOpacity>;
          })}</ScrollView><View style={[styles.cardContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0'
        }]}><View style={styles.weekdayRow}>{WEEKDAYS.map((wd, idx) => <View key={idx} style={styles.weekdayCol}><Text style={[styles.weekdayText, {
                color: isDarkMode ? '#CBD5E1' : '#0F172A'
              }]}>{wd}</Text></View>)}</View><View style={styles.daysGrid}>{calendarCells.map((cell, idx) => {
              const isSelectedDay = cell.day === selectedDay && cell.month === selectedMonth && cell.year === selectedYear;
              return <TouchableOpacity key={idx} style={styles.dayCellTouch} onPress={() => handleSelectDayCell(cell)} activeOpacity={0.6}><View style={[styles.dayCellBox, isSelectedDay && styles.dayCellBoxSelected]}><Text style={[styles.dayNumberText, !cell.isCurrentMonth && {
                    color: isDarkMode ? '#475569' : '#94A3B8',
                    fontWeight: '400'
                  }, cell.isCurrentMonth && {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A',
                    fontWeight: isSelectedDay ? '700' : '600'
                  }]}>{cell.day}</Text></View></TouchableOpacity>;
            })}</View></View><View style={[styles.cardContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0',
          marginTop: 14
        }]}><View style={[styles.dateBarRow, {
            backgroundColor: isDarkMode ? '#0F172A' : '#F1F5F9'
          }]}><Text style={[styles.dateBarText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{formattedSelectedDate}</Text>{activeMainTab === 'appointment' && <TouchableOpacity onPress={() => {
              setAppointmentTitle('');
              setAppointmentContent('');
              setAppointmentTime('08:00');
              setShowTimePicker(false);
              setShowAddModal(true);
            }} activeOpacity={0.7} hitSlop={{
              top: 8,
              bottom: 8,
              left: 8,
              right: 8
            }}><Ionicons name="add-circle-outline" size={24} color="#0088FF" /></TouchableOpacity>}</View><View style={[styles.subTabsRow, {
            borderBottomColor: isDarkMode ? '#334155' : '#E2E8F0'
          }]}><TouchableOpacity style={[styles.subTabItem, activeSubTab === 'events' && styles.subTabItemActive]} onPress={() => setActiveSubTab('events')} activeOpacity={0.7}><Text style={[styles.subTabText, activeSubTab === 'events' ? styles.subTabTextActive : {
                color: isDarkMode ? '#94A3B8' : '#64748B'
              }]}>{t('eventsTab')}</Text></TouchableOpacity><TouchableOpacity style={[styles.subTabItem, activeSubTab === 'history' && styles.subTabItemActive]} onPress={() => setActiveSubTab('history')} activeOpacity={0.7}><Text style={[styles.subTabText, activeSubTab === 'history' ? styles.subTabTextActive : {
                color: isDarkMode ? '#94A3B8' : '#64748B'
              }]}>{t('historyTab')}</Text></TouchableOpacity></View><View style={styles.subTabContentArea}>{activeSubTab === 'events' ? dayEvents.length === 0 ?
            /* 
              1. Đây là code để hiển thị thông báo trạng thái trống phân biệt rõ giữa Lịch hẹn và Lịch dịch vụ
              2. Cách code hoạt động: Khi ở tab "Lịch hẹn" (appointment) thì hiển thị đúng là "Chưa có sự kiện" (EN: "No events"), tuyệt đối không hiển thị nhầm thành "Chưa có lịch dịch vụ"; khi ở tab "Lịch dịch vụ" (service) thì hiển thị "Chưa có lịch dịch vụ" (EN: "No service schedule")
            */
            <Text style={[styles.emptyStateItalicText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{activeMainTab === 'service' ? currentLang === 'en' ? 'No service schedule' : 'Chưa có lịch dịch vụ' : currentLang === 'en' ? 'No events' : 'Chưa có sự kiện'}</Text> : <View style={styles.eventsListContainer}>{dayEvents.map(item => <View key={item.id} style={[styles.eventItemCard, {
                backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
                borderColor: isDarkMode ? '#334155' : '#E2E8F0'
              }]}><View style={styles.eventItemHeader}><View style={styles.eventTimeBadge}><Ionicons name="time-outline" size={13} color="#0088FF" style={{
                      marginRight: 4
                    }} /><Text style={styles.eventTimeText}>{item.time}</Text></View><TouchableOpacity onPress={() => handleDeleteEvent(item.id)} activeOpacity={0.7} hitSlop={{
                    top: 6,
                    bottom: 6,
                    left: 6,
                    right: 6
                  }}><Ionicons name="trash-outline" size={16} color="#EF4444" /></TouchableOpacity></View><Text style={[styles.eventTitleText, {
                  color: isDarkMode ? '#F8FAFC' : '#0F172A'
                }]}>{item.title}</Text>{item.content ? <Text style={[styles.eventContentText, {
                  color: isDarkMode ? '#94A3B8' : '#64748B'
                }]}>{item.content}</Text> : null}</View>)}</View> : <View style={styles.historyContainer}><Text style={[styles.historyDescText, {
                color: isDarkMode ? '#94A3B8' : '#64748B'
              }]}>{activeMainTab === 'service' ? currentLang === 'en' ? 'Completed and cancelled service schedules in this month.' : 'Các lịch dịch vụ đã hoàn thành và đã hủy trong tháng này.' : t('historyCompletedCancelledDesc')}</Text><Text style={[styles.emptyStateItalicText, {
                color: isDarkMode ? '#94A3B8' : '#64748B',
                marginTop: 8
              }]}>{t('noHistoryYet')}</Text></View>}</View></View><View style={{
          height: 40
        }} /></ScrollView><Modal visible={showYearModal} transparent animationType="slide" onRequestClose={() => setShowYearModal(false)}><TouchableWithoutFeedback onPress={() => setShowYearModal(false)}><View style={styles.modalBackdrop}><TouchableWithoutFeedback onPress={e => e.stopPropagation()}><View style={[styles.bottomSheetContainer, {
                backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
              }]}><View style={styles.sheetHandleBar} /><Text style={[styles.sheetTitle, {
                  color: isDarkMode ? '#F8FAFC' : '#0F172A'
                }]}>{t('selectYearTitle')}</Text><ScrollView style={styles.yearScrollArea} contentContainerStyle={styles.yearScrollContent} showsVerticalScrollIndicator={false}>{YEARS_LIST.map(year => {
                    const isSelected = year === selectedYear;
                    return <TouchableOpacity key={year} style={[styles.yearItemBtn, isSelected && styles.yearItemBtnActive]} onPress={() => handleSelectYear(year)} activeOpacity={0.7}><Text style={[styles.yearItemText, isSelected ? styles.yearItemTextActive : {
                        color: isDarkMode ? '#CBD5E1' : '#0F172A'
                      }]}>{year}</Text></TouchableOpacity>;
                  })}</ScrollView></View></TouchableWithoutFeedback></View></TouchableWithoutFeedback></Modal><Modal visible={showBranchModal} transparent animationType="slide" onRequestClose={() => setShowBranchModal(false)}><TouchableWithoutFeedback onPress={() => setShowBranchModal(false)}><View style={styles.modalBackdrop}><TouchableWithoutFeedback onPress={e => e.stopPropagation()}><View style={[styles.bottomSheetContainer, {
                backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                maxHeight: 540
              }]}><View style={styles.sheetHandleBar} /><Text style={[styles.sheetTitle, {
                  color: isDarkMode ? '#F8FAFC' : '#0F172A'
                }]}>{t('branchTitle')}</Text><View style={[styles.searchBox, {
                  backgroundColor: isDarkMode ? '#0F172A' : '#F1F5F9',
                  borderColor: isDarkMode ? '#334155' : '#E2E8F0'
                }]}><Ionicons name="search-outline" size={18} color={isDarkMode ? '#94A3B8' : '#64748B'} style={{
                    marginRight: 8
                  }} /><TextInput style={[styles.searchInput, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]} placeholder={t('searchBranchPlaceholder')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={branchSearchText} onChangeText={setBranchSearchText} />{branchSearchText.length > 0 && <TouchableOpacity onPress={() => setBranchSearchText('')} activeOpacity={0.7}><Ionicons name="close-circle" size={18} color={isDarkMode ? '#94A3B8' : '#64748B'} /></TouchableOpacity>}</View><ScrollView style={styles.branchScrollArea} contentContainerStyle={styles.branchScrollContent} showsVerticalScrollIndicator={false}>{filteredBranches.map(item => {
                    const isSelected = item.name === selectedBranch;
                    return <TouchableOpacity key={item.id} style={[styles.branchItemRow, {
                      backgroundColor: isSelected ? isDarkMode ? '#0F2942' : '#EFF6FF' : 'transparent',
                      borderColor: isSelected ? '#0088FF' : isDarkMode ? '#334155' : '#F1F5F9'
                    }]} onPress={() => {
                      setSelectedBranch(item.name);
                      setShowBranchModal(false);
                    }} activeOpacity={0.7}><Ionicons name="location-outline" size={20} color={isSelected ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} style={{
                        marginRight: 10,
                        marginTop: 2
                      }} /><View style={{
                        flex: 1
                      }}><Text style={[styles.branchItemName, {
                          color: isSelected ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A'
                        }]}>{item.name}</Text><Text style={[styles.branchItemAddress, {
                          color: isDarkMode ? '#94A3B8' : '#64748B'
                        }]}>{item.address}</Text></View>{isSelected && <Ionicons name="checkmark-circle" size={20} color="#0088FF" style={{
                        marginLeft: 8
                      }} />}</TouchableOpacity>;
                  })}</ScrollView></View></TouchableWithoutFeedback></View></TouchableWithoutFeedback></Modal><Modal visible={showAddModal} transparent animationType="fade" onRequestClose={() => setShowAddModal(false)}><TouchableWithoutFeedback onPress={() => setShowAddModal(false)}><View style={styles.modalBackdropCenter}><TouchableWithoutFeedback onPress={e => e.stopPropagation()}><View style={[styles.addDialogContainer, {
                backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                borderColor: isDarkMode ? '#334155' : '#E2E8F0'
              }]}><Text style={[styles.addDialogTitle, {
                  color: isDarkMode ? '#F8FAFC' : '#0F172A'
                }]}>{activeMainTab === 'service' ? currentLang === 'en' ? 'Book service' : 'Đặt lịch dịch vụ' : t('bookAppointmentTitle') === 'bookAppointmentTitle' ? currentLang === 'en' ? 'Book appointment' : 'Đặt lịch hẹn' : t('bookAppointmentTitle')}</Text><Text style={styles.addDialogDateSubtitle}>{`${t('bookingDateLabel')} `}<Text style={{
                    color: '#0088FF',
                    fontWeight: '700',
                    fontFamily: FONT_BOLD
                  }}>{formattedSelectedDate}</Text></Text><View style={styles.formFieldGroup}><Text style={[styles.formFieldLabel, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{t('appointmentNameLabel')}{' '}<Text style={{
                      color: '#EF4444'
                    }}>*</Text></Text><TextInput style={[styles.formInputBox, {
                    backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                    borderColor: isTitleFocused ? '#0088FF' : isDarkMode ? '#334155' : '#CBD5E1',
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }, Platform.OS === 'web' && {
                    outlineStyle: 'none'
                  }]} placeholder={t('appointmentNamePlaceholder')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={appointmentTitle} onChangeText={setAppointmentTitle} onFocus={() => {
                    setIsTitleFocused(true);
                    setShowTimePicker(false);
                  }} onBlur={() => setIsTitleFocused(false)} /></View><View style={styles.formFieldGroup}><Text style={[styles.formFieldLabel, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{t('startTimeLabel')}{' '}<Text style={{
                      color: '#EF4444'
                    }}>*</Text></Text><TouchableOpacity style={[styles.timePickerTriggerBtn, {
                    backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                    borderColor: showTimePicker ? '#0088FF' : isDarkMode ? '#334155' : '#CBD5E1'
                  }]} onPress={() => setShowTimePicker(!showTimePicker)} activeOpacity={0.8}><Text style={[styles.timePickerTriggerText, {
                      color: isDarkMode ? '#F8FAFC' : '#0F172A'
                    }]}>{appointmentTime}</Text><Ionicons name="time-outline" size={20} color="#0088FF" /></TouchableOpacity>{showTimePicker && <View style={[styles.timePickerDropdownCard, {
                    backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                    borderColor: isDarkMode ? '#334155' : '#E2E8F0'
                  }]}><View style={[styles.timePickerHeaderRow, {
                      borderBottomColor: isDarkMode ? '#1E293B' : '#F1F5F9'
                    }]}><Text style={[styles.timePickerColHeading, {
                        color: isDarkMode ? '#94A3B8' : '#64748B'
                      }]}>{currentLang === 'en' ? 'HOUR' : 'GIỜ'}</Text><View style={styles.timePickerHeaderDivider} /><Text style={[styles.timePickerColHeading, {
                        color: isDarkMode ? '#94A3B8' : '#64748B'
                      }]}>{currentLang === 'en' ? 'MINUTE' : 'PHÚT'}</Text></View><View style={styles.timePickerColumnsContainer}><ScrollView style={styles.timePickerColumn} contentContainerStyle={{
                        paddingVertical: 8
                      }} showsVerticalScrollIndicator={false} nestedScrollEnabled>{HOURS_LIST.map(hour => {
                          const currentHour = appointmentTime.split(':')[0] || '08';
                          const isSelected = currentHour === hour;
                          return <TouchableOpacity key={`hour-${hour}`} style={[styles.timePickerOptionItem, isSelected && [styles.timePickerOptionItemSelected, {
                            backgroundColor: isDarkMode ? '#1E3A8A' : '#EBF5FF'
                          }]]} onPress={() => {
                            const currentMinute = appointmentTime.split(':')[1] || '00';
                            setAppointmentTime(`${hour}:${currentMinute}`);
                          }} activeOpacity={0.7}><Text style={[styles.timePickerOptionText, isSelected ? styles.timePickerOptionTextSelected : {
                              color: isDarkMode ? '#CBD5E1' : '#334155'
                            }]}>{hour}</Text></TouchableOpacity>;
                        })}</ScrollView><View style={[styles.timePickerDivider, {
                        backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0'
                      }]} /><ScrollView style={styles.timePickerColumn} contentContainerStyle={{
                        paddingVertical: 8
                      }} showsVerticalScrollIndicator={false} nestedScrollEnabled>{MINUTES_LIST.map(min => {
                          const currentMin = appointmentTime.split(':')[1] || '00';
                          const isSelected = currentMin === min;
                          return <TouchableOpacity key={`min-${min}`} style={[styles.timePickerOptionItem, isSelected && [styles.timePickerOptionItemSelected, {
                            backgroundColor: isDarkMode ? '#1E3A8A' : '#EBF5FF'
                          }]]} onPress={() => {
                            const currentHour = appointmentTime.split(':')[0] || '08';
                            setAppointmentTime(`${currentHour}:${min}`);
                          }} activeOpacity={0.7}><Text style={[styles.timePickerOptionText, isSelected ? styles.timePickerOptionTextSelected : {
                              color: isDarkMode ? '#CBD5E1' : '#334155'
                            }]}>{min}</Text></TouchableOpacity>;
                        })}</ScrollView></View></View>}</View><View style={styles.formFieldGroup}><Text style={[styles.formFieldLabel, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{t('contentLabel')}{' '}<Text style={{
                      color: '#EF4444'
                    }}>*</Text></Text><TextInput style={[styles.formTextArea, {
                    backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                    borderColor: isContentFocused ? '#0088FF' : isDarkMode ? '#334155' : '#CBD5E1',
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }, Platform.OS === 'web' && {
                    outlineStyle: 'none'
                  }]} placeholder={t('contentPlaceholder')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={appointmentContent} onChangeText={setAppointmentContent} multiline textAlignVertical="top" onFocus={() => {
                    setIsContentFocused(true);
                    setShowTimePicker(false);
                  }} onBlur={() => setIsContentFocused(false)} /></View><View style={styles.dialogButtonsRow}><TouchableOpacity style={[styles.dialogBtnCancel, {
                    borderColor: isDarkMode ? '#334155' : '#CBD5E1'
                  }]} onPress={() => {
                    setShowTimePicker(false);
                    setShowAddModal(false);
                  }} activeOpacity={0.7}><Text style={[styles.dialogBtnCancelText, {
                      color: isDarkMode ? '#CBD5E1' : '#64748B'
                    }]}>{t('cancelBtn') === 'cancelBtn' ? currentLang === 'en' ? 'Cancel' : 'Hủy' : t('cancelBtn')}</Text></TouchableOpacity><TouchableOpacity style={styles.dialogBtnSave} onPress={handleSaveAppointment} activeOpacity={0.8}><Text style={styles.dialogBtnSaveText}>{t('saveBtn') === 'saveBtn' ? currentLang === 'en' ? 'Save' : 'Lưu' : t('saveBtn')}</Text></TouchableOpacity></View></View></TouchableWithoutFeedback></View></TouchableWithoutFeedback></Modal></ScreenTransitionWrapper></SafeAreaView>;
}

// ==========================================
// ĐỊNH NGHĨA BẢNG KIỂU DÁNG (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  // 1. Style cho SafeAreaView bao phủ toàn màn hình
  safeArea: {
    flex: 1,
    paddingTop: 0
  },
  // 1. Style cho thanh Header trên cùng
  // 2. Cách code hoạt động: paddingTop: 58 giúp đẩy toàn bộ nút quay lại và tiêu đề nằm thấp hẳn xuống dưới Dynamic Island
  headerBar: {
    paddingTop: 58,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1
  },
  // 1. Style cho cụm bên trái Header (Nút quay lại + Tiêu đề Đặt lịch)
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Style cho nút quay lại (<)
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  // 1. Style cho chữ tiêu đề Header
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginLeft: 4
  },
  // 1. Style cho cụm 2 nút bên phải Header (Ngày 23 + 2026 ⌄)
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Style cho từng nút bo góc nhỏ bên phải Header
  headerPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginLeft: 8
  },
  // 1. Style cho chữ bên trong nút nhỏ Header
  headerPillText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho ScrollView nội dung chính
  scrollView: {
    flex: 1
  },
  // 1. Style cho nội dung cuộn bên trong ScrollView
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10
  },
  // 1. Style cho dòng chọn chi nhánh nằm dưới Header
  branchSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10
  },
  // 1. Style cho chữ hiển thị tên chi nhánh
  branchSelectText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    maxWidth: '90%'
  },
  // 1. Style cho khung viên thuốc chứa 2 tab lớn (Lịch hẹn / Lịch dịch vụ)
  mainTabsCapsule: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 4,
    borderWidth: 1,
    marginVertical: 10,
    position: 'relative',
    overflow: 'hidden'
  },
  // 1. Style cho vạch trượt viên thuốc màu xanh di chuyển mượt mà 200ms
  slidingPillIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    backgroundColor: '#0088FF',
    borderRadius: 999,
    zIndex: 0
  },
  // 1. Style cho từng nút tab chính
  mainTabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    zIndex: 1
  },
  // 1. Style cho nút tab chính đang active
  mainTabBtnActive: {
    backgroundColor: 'transparent'
  },
  // 1. Style cho chữ của tab chính
  mainTabBtnText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho chữ của tab chính đang active
  mainTabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho ScrollView thanh chọn 12 tháng
  monthsScrollView: {
    marginVertical: 6
  },
  // 1. Style cho container nội dung 12 tháng cuộn ngang
  // 2. Cách code hoạt động: paddingHorizontal: 16, gap: 8 giúp các nút tháng cách đều nhau và không bị cắt lẹm chữ ở hai mép màn hình
  monthsScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    flexDirection: 'row',
    gap: 8
  },
  // 1. Style cho từng nút tháng
  // 2. Cách code hoạt động: paddingHorizontal: 16, paddingVertical: 7, borderRadius: 8, borderWidth: 1
  monthPillBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Style cho nút tháng đang chọn
  monthPillBtnActive: {
    backgroundColor: '#0088FF',
    borderColor: '#0088FF'
  },
  // 1. Style cho chữ của nút tháng
  monthPillText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho chữ của nút tháng đang chọn
  monthPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style chung cho các khung Card bo tròn trong màn hình với đổ bóng nổi khối
  // 2. Cách code hoạt động: shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 giúp khung Bảng lịch tháng và khung Sự kiện nổi khối rõ ràng, sang trọng và đồng bộ với trang /home và /workout
  cardContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginVertical: 6,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4
  },
  // 1. Style cho hàng 7 thứ trong tuần (T2 - CN)
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8
  },
  // 1. Style cho từng cột thứ trong tuần
  weekdayCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4
  },
  // 1. Style cho chữ của từng thứ trong tuần
  weekdayText: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho khung chứa lưới các ngày
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  // 1. Style cho vùng bấm của mỗi ô ngày
  dayCellTouch: {
    width: '14.28%',
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 2
  },
  // 1. Style cho khung vuông bo góc bên trong mỗi ô ngày
  dayCellBox: {
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10
  },
  // 1. Style cho ô ngày đang được chọn
  dayCellBoxSelected: {
    borderWidth: 1.5,
    borderColor: '#0088FF',
    borderRadius: 10
  },
  // 1. Style cho số ngày trong ô lịch
  dayNumberText: {
    fontSize: 14,
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho thanh xám hiển thị ngày chọn + nút cộng
  dateBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10
  },
  // 1. Style cho chữ hiển thị ngày DD/MM/YYYY
  dateBarText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho hàng 2 tab con (Sự kiện & Lịch sử)
  subTabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginTop: 10
  },
  // 1. Style cho từng mục tab con
  subTabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    position: 'relative'
  },
  // 1. Style cho tab con đang active với đường gạch chân xanh dày 2.5px
  subTabItemActive: {
    borderBottomWidth: 2.5,
    borderBottomColor: '#0088FF'
  },
  // 1. Style cho chữ của tab con
  subTabText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Style cho chữ của tab con đang active
  subTabTextActive: {
    color: '#0088FF',
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho khu vực nội dung bên dưới tab con
  subTabContentArea: {
    paddingVertical: 14
  },
  // 1. Style cho chữ in nghiêng rỗng "Chưa có sự kiện" / "Chưa có lịch sử"
  emptyStateItalicText: {
    fontSize: 13,
    fontStyle: 'italic',
    fontFamily: FONT_REGULAR,
    textAlign: 'left'
  },
  // 1. Style cho danh sách các sự kiện đã tạo
  eventsListContainer: {
    gap: 8
  },
  // 1. Style cho thẻ từng sự kiện
  eventItemCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    marginBottom: 6
  },
  // 1. Style cho hàng đầu của thẻ sự kiện
  eventItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  // 1. Style cho huy hiệu giờ bắt đầu
  eventTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Style cho chữ giờ bắt đầu
  eventTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0088FF',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho tiêu đề sự kiện
  eventTitleText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 2
  },
  // 1. Style cho nội dung sự kiện
  eventContentText: {
    fontSize: 13,
    fontFamily: FONT_REGULAR
  },
  // 1. Style cho khung nội dung Lịch sử
  historyContainer: {
    paddingVertical: 4
  },
  // 1. Style cho dòng mô tả trong tab Lịch sử
  historyDescText: {
    fontSize: 13,
    fontFamily: FONT_REGULAR
  },
  // ==========================================
  // STYLES CHO MODAL & BOTTOM SHEET
  // ==========================================
  // 1. Style cho lớp nền mờ tối của Bottom Sheet
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  // 1. Style cho lớp nền mờ tối căn giữa của Popup
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16
  },
  // 1. Style cho khung Bottom Sheet
  bottomSheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    maxHeight: 460
  },
  // 1. Style cho thanh gạch ngang màu xanh ở đỉnh Bottom Sheet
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
  // 1. Style cho vùng cuộn danh sách năm
  yearScrollArea: {
    maxHeight: 320
  },
  // 1. Style cho nội dung cuộn danh sách năm
  yearScrollContent: {
    paddingVertical: 6
  },
  // 1. Style cho từng dòng năm trong danh sách
  yearItemBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 3
  },
  // 1. Style cho dòng năm đang được chọn (trải rộng nền xanh #0088FF)
  yearItemBtnActive: {
    backgroundColor: '#0088FF'
  },
  // 1. Style cho chữ năm
  yearItemText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho chữ năm đang chọn
  yearItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho ô tìm kiếm trong Bottom Sheet Chi nhánh
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 14
  },
  // 1. Style cho input trong ô tìm kiếm
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONT_REGULAR,
    paddingVertical: 0
  },
  // 1. Style cho vùng cuộn danh sách chi nhánh
  branchScrollArea: {
    maxHeight: 360
  },
  // 1. Style cho nội dung cuộn danh sách chi nhánh
  branchScrollContent: {
    paddingVertical: 4
  },
  // 1. Style cho từng dòng chi nhánh
  branchItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8
  },
  // 1. Style cho tên chi nhánh
  branchItemName: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 2
  },
  // 1. Style cho địa chỉ chi nhánh
  branchItemAddress: {
    fontSize: 12,
    fontFamily: FONT_REGULAR
  },
  // 1. Style cho khung Popup Đặt lịch hẹn
  addDialogContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8
  },
  // 1. Style cho tiêu đề Popup Đặt lịch hẹn
  addDialogTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center',
    marginBottom: 4
  },
  // 1. Style cho dòng ngày đặt của Popup
  addDialogDateSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    textAlign: 'center',
    marginBottom: 18,
    color: '#64748B'
  },
  // 1. Style cho từng nhóm trường nhập liệu
  formFieldGroup: {
    marginBottom: 14
  },
  // 1. Style cho nhãn trường nhập liệu
  formFieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 6
  },
  // 1. Style cho ô input một dòng (Tên lịch hẹn)
  // 2. Cách code hoạt động: Sử dụng outlineStyle: 'none' trên nền tảng Web để loại bỏ hoàn toàn viền đen mặc định của trình duyệt
  formInputBox: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    fontFamily: FONT_REGULAR,
    ...(Platform.OS === 'web' ? {
      outlineStyle: 'none'
    } : {})
  },
  // 1. Style cho nút bấm kích hoạt bộ chọn Giờ bắt đầu
  // 2. Cách code hoạt động: Khung bo góc 10px, hiển thị giờ và icon đồng hồ màu xanh dương #0088FF
  timePickerTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44
  },
  // 1. Style cho chữ hiển thị giờ trong nút trigger
  timePickerTriggerText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho khung xổ chọn Giờ và Phút cuộn kéo tay
  // 2. Cách code hoạt động: Chiều cao khoảng 185px, bo góc 12px, có đổ bóng nổi khối với 2 cột cuộn độc lập cho Giờ và Phút
  timePickerDropdownCard: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5
  },
  // 1. Style cho hàng tiêu đề trên cùng của bộ chọn giờ (GIỜ, PHÚT)
  // 2. Cách code hoạt động: Dàn đều theo chiều ngang không còn nút Xong, chia đều tỷ lệ cho hai tiêu đề GIỜ và PHÚT
  timePickerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1
  },
  // 1. Style cho chữ tiêu đề cột GIỜ / PHÚT
  // 2. Cách code hoạt động: flex: 1 và textAlign: 'center' để căn giữa tuyệt đối thẳng trục dọc với các con số bên dưới
  timePickerColHeading: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textTransform: 'uppercase'
  },
  // 1. Style cho vách ngăn giữa 2 tiêu đề GIỜ và PHÚT
  // 2. Cách code hoạt động: Độ rộng và khoảng lề 6px tương đương vách ngăn 2 cột số bên dưới để giữ độ thẳng hàng tuyệt đối
  timePickerHeaderDivider: {
    width: 1,
    marginHorizontal: 6,
    opacity: 0
  },
  // 1. Style cho vùng chứa 2 cột cuộn song song
  timePickerColumnsContainer: {
    flexDirection: 'row',
    height: 135,
    marginTop: 6
  },
  // 1. Style cho từng cột cuộn
  // 2. Cách code hoạt động: flex: 1 và paddingHorizontal: 6 giúp dải highlight số không bị cấn sát vào viền hoặc vách ngăn
  timePickerColumn: {
    flex: 1,
    paddingHorizontal: 6
  },
  // 1. Style cho đường kẻ phân cách giữa cột Giờ và cột Phút
  timePickerDivider: {
    width: 1,
    marginHorizontal: 6
  },
  // 1. Style cho từng mục giờ/phút trong danh sách cuộn
  timePickerOptionItem: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2
  },
  // 1. Style cho mục giờ/phút đang được chọn
  timePickerOptionItemSelected: {
    backgroundColor: '#EBF5FF'
  },
  // 1. Style cho chữ của từng mục giờ/phút
  timePickerOptionText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Style cho chữ của mục giờ/phút đang chọn
  timePickerOptionTextSelected: {
    color: '#0088FF',
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Style cho ô textarea nhiều dòng (Nội dung)
  // 2. Cách code hoạt động: Sử dụng outlineStyle: 'none' trên Web để loại bỏ viền đen focus thô cứng
  formTextArea: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    height: 90,
    fontSize: 14,
    fontFamily: FONT_REGULAR,
    ...(Platform.OS === 'web' ? {
      outlineStyle: 'none'
    } : {})
  },
  // 1. Style cho hàng nút bấm Hủy & Lưu
  dialogButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  // 1. Style cho nút Hủy
  dialogBtnCancel: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8
  },
  // 1. Style cho chữ nút Hủy
  dialogBtnCancelText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho nút Lưu
  dialogBtnSave: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0088FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8
  },
  // 1. Style cho chữ nút Lưu
  dialogBtnSaveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  }
});
