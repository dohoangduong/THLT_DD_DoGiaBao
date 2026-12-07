import React, { useState, useCallback, useEffect, useMemo } from "react";
import { StyleSheet, Text, View, TouchableOpacity, TouchableWithoutFeedback, ScrollView, TextInput, Modal, ActivityIndicator, Platform, StatusBar } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useApp } from "../context/AppContext";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cung cấp isDarkMode, currentLang, colors và hàm dịch t() để đồng bộ toàn bộ app
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans
// 2. Cách code hoạt động: Tải các bộ font Regular, Medium, SemiBold từ thư viện Expo Google Fonts
// 1. Error Message (Thông báo lỗi):
//    - Khi bấm vào nút "Đã đầy" ở lớp Zumba: "Lớp học đã đủ số lượng học viên (20/20), không thể đăng ký thêm!" (hiển thị Banner/Toast màu đỏ #EF4444 ngay trong màn hình, tuyệt đối không dùng window.alert làm tràn khung điện thoại)
//    - Khi không tìm thấy lớp học phù hợp với từ khóa: "Không tìm thấy lớp học phù hợp" (EN: "No matching classes found")
// 2. Test Case (Trường hợp kiểm thử):
//    - (TC01) Kiểm tra trang /community-classes: Hiển thị đúng chữ "HLV: " (VI) / "Coach: " (EN), hoàn toàn không còn chữ coachLabel:; thêm userSelect: 'none' không bị bôi xanh thẻ khi click chuột; bấm nút "Đã đầy" ở lớp Zumba hiển thị Banner thông báo lỗi màu đỏ (#EF4444) ngay trong màn hình; bấm "Đăng ký" ở lớp hợp lệ sẽ tăng sĩ số +1, chuyển nút sang "Đã đăng ký" và đồng bộ sang /joined-classes; hiển thị hợp đồng đang hoạt động "GÓI 1 THÁNG - WTKM-05102026-5092" (Còn 11 ngày).
// Khóa lưu trữ danh sách lớp đã đăng ký trong localStorage để đồng bộ giữa /community-classes và /joined-classes
const STORAGE_JOINED_CLASSES = 'gs_gym_joined_classes';

// Dữ liệu lớp đã đăng ký ban đầu làm mốc kiểm thử
const INITIAL_DEFAULT_JOINED = [{
  id: 'jc-1',
  classId: 'cls-4',
  name: 'Core & Stretching Phục Hồi',
  nameEn: 'Core & Stretching Recovery',
  dateText: 'T7, 24/10/2026',
  timeText: '08:30 - 09:30',
  instructor: 'Phạm Quốc Bảo',
  room: 'Studio 1',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  status: 'registered'
}, {
  id: 'jc-2',
  classId: 'cls-5',
  name: 'Body Combat & Cardio',
  nameEn: 'Body Combat & Cardio',
  dateText: 'CN, 25/10/2026',
  timeText: '17:30 - 18:30',
  instructor: 'Lê Hoàng Nam',
  room: 'Studio 2',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  status: 'registered'
}];

// 1. Đây là code để định cấu hình các font family linh hoạt cho từng nền tảng (Web & Mobile)
// 2. Cách code hoạt động: Sử dụng Platform.select để trên Web ưu tiên font 'Plus Jakarta Sans', 'Inter' và trên Mobile kết nối tên font đã đăng ký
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

// 1. Đây là code để khởi tạo danh sách 16 chi nhánh câu lạc bộ Gays Station
// 2. Cách code hoạt động: Cung cấp danh sách đối tượng gồm id, tên chi nhánh, số điện thoại hotline và địa chỉ chi tiết theo chuẩn thương hiệu Gays Station
const BRANCHES_DATA = [{
  id: '1',
  name: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  phone: '0889555559',
  address: '9 Phan Huy Ôn, Bình Thạnh'
}, {
  id: '2',
  name: 'Gays Station 262 Đường Quảng Hàm Gò Vấp',
  phone: '0889555559',
  address: '262 Dương Quảng Hàm, Gò Vấp'
}, {
  id: '3',
  name: 'Gays Station 58 Kênh Tân Hóa Tân Phú',
  phone: '0889555559',
  address: '58 Kênh Tân Hóa, P. Phú Trung, Q. Tân Phú, TP. HCM'
}, {
  id: '4',
  name: 'Gays Station 56 Dân Chủ Thủ Đức',
  phone: '0889555559',
  address: '56 Dân Chủ, Bình Thọ, Thủ Đức, TP.HCM'
}, {
  id: '5',
  name: 'Gays Station 66 Lê Lợi Gò Vấp',
  phone: '0889555559',
  address: '66 Lê Lợi, Gò Vấp'
}, {
  id: '6',
  name: 'Gays Station 64 Hoàng Hoa Thám Bình Thạnh',
  phone: '0889555559',
  address: '64 Hoàng Hoa Thám, Bình Thạnh'
}, {
  id: '7',
  name: 'Gays Station 135 Hiệp Bình Hiệp Bình Chánh Thủ Đức',
  phone: '0889555559',
  address: '135-137 Hiệp Bình Hiệp Bình Chánh Thủ Đức'
}, {
  id: '8',
  name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  phone: '0889555559',
  address: '342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: '9',
  name: 'Gays Station 121B Đông Hưng Thuận Quận 12',
  phone: '0889555559',
  address: '121B Đông Hưng Thuận Quận 12'
}, {
  id: '10',
  name: 'Gays Station 01 Thái Thị Nhạn P10 QTB',
  phone: '0889555559',
  address: '01 Thái Thị Nhạn P10 QTB'
}, {
  id: '11',
  name: 'Gays Station 165 Ung Văn Khiêm P25 Bình Thạnh',
  phone: '0889555559',
  address: '165 Ung Văn Khiêm P25 Bình Thạnh'
}, {
  id: '12',
  name: 'Gays Station 69 đường số 25 Tân Quy',
  phone: '0889555559',
  address: '69 đường số 25 Tân Quy, Quận 7'
}, {
  id: '13',
  name: 'Gays Station 58 Đồng Nai Quận 10',
  phone: '0889555559',
  address: '58 Đồng Nai, Cư xá Bắc Hải Phường 15 Quận 10'
}, {
  id: '14',
  name: 'Gays Station 45B Đông Hồ Quận Tân Bình',
  phone: '0889555559',
  address: '45B Đông Hồ, Phường 8, Tân Bình'
}, {
  id: '15',
  name: 'Gays Station 361 QL13 Hiệp Bình Phước Thủ Đức',
  phone: '0889555559',
  address: '361, QL13, Hiệp Bình Phước, Thủ Đức'
}, {
  id: '16',
  name: 'Gays Station 202B Hoàng Văn Thụ, Phú Nhuận',
  phone: '0889555559',
  address: '202B Hoàng Văn Thụ, Phú Nhuận'
}];

// 1. Đây là code định nghĩa danh sách các lớp học cộng đồng trong tuần mốc 19/10 - 25/10/2026
// 2. Cách code hoạt động: Chứa 4 lớp học thực tế theo yêu cầu: T2 19/10, T4 21/10, T6 23/10 (sĩ số 20/20 đã đầy), T7 24/10 (đã đăng ký trước)
const BASE_COMMUNITY_CLASSES = [{
  id: 'cls-1',
  dayIndex: 0,
  // Thứ 2 (19/10)
  dayKey: 'T2 19/10',
  nameVi: 'Yoga Cơ Bản & Giãn Cơ',
  nameEn: 'Basic Yoga & Stretching',
  timeText: '18:00 - 19:00',
  instructor: 'Trần Minh Thư',
  room: 'Studio 1',
  baseSlots: 12,
  maxSlots: 20,
  isFull: false
}, {
  id: 'cls-2',
  dayIndex: 2,
  // Thứ 4 (21/10)
  dayKey: 'T4 21/10',
  nameVi: 'HIIT Đốt Mỡ Toàn Thân',
  nameEn: 'Full Body Fat Burn HIIT',
  timeText: '19:15 - 20:15',
  instructor: 'Lê Hoàng Nam',
  room: 'Khu Functional',
  roomEn: 'Functional Zone',
  baseSlots: 18,
  maxSlots: 20,
  isFull: false
}, {
  id: 'cls-3',
  dayIndex: 4,
  // Thứ 6 (23/10)
  dayKey: 'T6 23/10',
  nameVi: 'Zumba Dance Fitness',
  nameEn: 'Zumba Dance Fitness',
  timeText: '18:30 - 19:30',
  instructor: 'Nguyễn Hải Yến',
  room: 'Studio 2',
  baseSlots: 20,
  maxSlots: 20,
  isFull: true // Đã đầy 20/20 học viên
}, {
  id: 'cls-4',
  dayIndex: 5,
  // Thứ 7 (24/10)
  dayKey: 'T7 24/10',
  nameVi: 'Core & Stretching Phục Hồi',
  nameEn: 'Core & Stretching Recovery',
  timeText: '08:30 - 09:30',
  instructor: 'Phạm Quốc Bảo',
  room: 'Studio 1',
  baseSlots: 9,
  maxSlots: 15,
  isFull: false
}];
export default function CommunityClassesScreen() {
  // 1. Đây là code để nạp ngữ cảnh giao diện và ngôn ngữ
  // 2. Cách code hoạt động: Lấy thông tin isDarkMode, currentLang, colors và hàm t() từ AppContext
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    mockDb,
    userProfile,
    enrollCommunityClass,
    selectedBranch: globalSelectedBranch
  } = useApp();

  // 1. Đây là code để tải các phông chữ Plus Jakarta Sans
  // 2. Cách code hoạt động: Sử dụng hook useFonts từ Expo, nếu chưa tải xong vẫn có font mặc định dự phòng
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold
  });

  // 1. Đây là code để quản lý chi nhánh đang được chọn
  // 2. Cách code hoạt động: Khởi tạo đồng bộ với chi nhánh toàn cục trong AppContext
  const [selectedBranch, setSelectedBranch] = useState(globalSelectedBranch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12');

  // 1. Đây là code để quản lý trạng thái ẩn/hiện của Bottom Sheet Chi nhánh
  // 2. Cách code hoạt động: Khi người dùng bấm vào tên chi nhánh ở thẻ Hợp đồng, showBranchModal chuyển thành true để mở Modal cuộn lên từ đáy màn hình
  const [showBranchModal, setShowBranchModal] = useState(false);

  // 1. Đây là code để quản lý từ khóa tìm kiếm chi nhánh trong Bottom Sheet
  // 2. Cách code hoạt động: Lưu trữ nội dung người dùng gõ vào ô tìm kiếm chi nhánh để lọc danh sách theo thời gian thực
  const [branchSearchText, setBranchSearchText] = useState('');

  // 1. Đây là code để quản lý nội dung ô tìm kiếm chính trên màn hình Lớp cộng đồng
  // 2. Cách code hoạt động: Lưu chuỗi người dùng nhập vào thanh tìm kiếm dạng viên thuốc dưới thẻ Chọn hợp đồng
  const [mainSearchText, setMainSearchText] = useState('');

  // 1. Đây là code để quản lý độ dịch chuyển tuần (Week Offset)
  // 2. Cách code hoạt động: 0 tương ứng với tuần mốc (19/10 - 25/10), mỗi lần bấm nút > thì tăng 1 (+7 ngày), bấm nút < thì giảm 1 (-7 ngày)
  const [weekOffset, setWeekOffset] = useState(0);

  // 1. Đây là code để quản lý trạng thái tải dữ liệu khi chuyển tuần
  // 2. Cách code hoạt động: Bật vòng xoay loading ActivityIndicator xanh dương trong 300ms mỗi khi người dùng bấm nút < hoặc > rồi mới hiển thị tuần mới
  const [isWeekLoading, setIsWeekLoading] = useState(false);

  // Đây là code dẫn xuất trực tiếp danh sách lớp đã đăng ký từ cơ sở dữ liệu MySQL
  // Cách code hoạt động: Đọc mockDb.classes để kiểm tra hội viên hiện tại đang ghi danh vào những lớp nào
  const activeMemberId = userProfile?.id || 'm1';
  const joinedClasses = useMemo(() => {
    const dbClasses = Array.isArray(mockDb?.classes) ? mockDb.classes : [];
    if (dbClasses.length > 0) {
      return dbClasses.filter(c => Array.isArray(c.enrolledMembers) && c.enrolledMembers.includes(activeMemberId)).map(c => ({
        id: c.id,
        classId: c.id,
        name: c.name || c.nameVi || '',
        nameEn: c.nameEn || c.name || '',
        status: 'registered'
      }));
    }
    return INITIAL_DEFAULT_JOINED;
  }, [mockDb, activeMemberId]);

  // 1. Đây là code để hiển thị Banner/Toast thông báo nội bộ trong màn hình (thay thế hoàn toàn window.alert)
  // 2. Cách code hoạt động: Hiển thị thanh thông báo nổi bên trong khung app, tự động biến mất sau 3.5 giây
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    type: 'error'
  });
  const showToast = useCallback((message, type = 'error') => {
    setToast({
      visible: true,
      message,
      type
    });
    setTimeout(() => {
      setToast(prev => ({
        ...prev,
        visible: false
      }));
    }, 3500);
  }, []);

  // 1. Đây là code để tính toán danh sách 7 ngày trong tuần và dải hiển thị ngày tháng
  // 2. Cách code hoạt động: Lấy mốc Thứ 2 ngày 19/10/2026, cộng thêm weekOffset * 7 ngày; sau đó lặp qua 7 ngày (Thứ 2 -> Chủ Nhật), ghép thứ ngày theo ngôn ngữ VI/EN
  const {
    weekRangeText,
    daysList
  } = useMemo(() => {
    const baseMonday = new Date(2026, 9, 19);
    const startOfWeek = new Date(baseMonday.getTime() + weekOffset * 7 * 86400000);
    const endOfWeek = new Date(startOfWeek.getTime() + 6 * 86400000);
    const padZero = num => num < 10 ? `0${num}` : `${num}`;
    const startStr = `${padZero(startOfWeek.getDate())}/${padZero(startOfWeek.getMonth() + 1)}`;
    const endStr = `${padZero(endOfWeek.getDate())}/${padZero(endOfWeek.getMonth() + 1)}`;
    const range = `${startStr} - ${endStr}`;
    const weekdaysVi = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const weekdaysEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekdays = currentLang === 'en' ? weekdaysEn : weekdaysVi;
    const days = [];
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(startOfWeek.getTime() + i * 86400000);
      const dateFormatted = `${padZero(dayDate.getDate())}/${padZero(dayDate.getMonth() + 1)}`;
      days.push({
        index: i,
        weekday: weekdays[i],
        date: dateFormatted,
        label: `${weekdays[i]} ${dateFormatted}`,
        fullDateStr: `${weekdays[i]}, ${dateFormatted}/2026`
      });
    }
    return {
      weekRangeText: range,
      daysList: days
    };
  }, [weekOffset, currentLang]);

  // Đây là code để xử lý đăng ký lớp cộng đồng đồng bộ thời gian thực với Backend MySQL
  // Cách code hoạt động: Kiểm tra sĩ số đầy hoặc đã đăng ký, gọi enrollCommunityClass cập nhật vào MySQL và hiện thông báo kết quả
  const handleEnrollClass = async (classItem, dayItem) => {
    if (classItem.isFull || (classItem.currentSlots ?? classItem.baseSlots) >= classItem.maxSlots) {
      const errorMsg = currentLang === 'en' ? 'The class is fully booked (20/20), cannot register more!' : 'Lớp học đã đủ số lượng học viên (20/20), không thể đăng ký thêm!';
      showToast(errorMsg, 'error');
      return;
    }

    const isAlreadyEnrolled = classItem.isEnrolled || joinedClasses.some(jc => jc.classId === classItem.id || jc.name === classItem.nameVi);
    if (isAlreadyEnrolled) {
      return;
    }

    const res = await enrollCommunityClass(classItem.id);
    if (!res || !res.success) {
      showToast(res?.message || (currentLang === 'en' ? 'Unable to enroll in this class!' : 'Không thể đăng ký lớp học!'), 'error');
      return;
    }

    const successMsg = currentLang === 'en' ? `Successfully registered for "${classItem.nameEn}"!` : `Đăng ký lớp "${classItem.nameVi}" thành công!`;
    showToast(successMsg, 'success');
  };

  // Đây là code tính toán danh sách lớp cộng đồng trong tuần kết hợp trạng thái sĩ số thực tế từ MySQL
  // Cách code hoạt động: Hợp nhất BASE_COMMUNITY_CLASSES với mockDb.classes theo ID và bổ sung các lớp mới do Admin tạo
  const enrichedWeekClasses = useMemo(() => {
    if (weekOffset !== 0) {
      return [];
    }
    const dbClasses = Array.isArray(mockDb?.classes) ? mockDb.classes : [];
    const DAY_INDEX_MAP = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };
    const DAY_KEY_MAP = { mon: 'T2 19/10', tue: 'T3 20/10', wed: 'T4 21/10', thu: 'T5 22/10', fri: 'T6 23/10', sat: 'T7 24/10', sun: 'CN 25/10' };
    if (dbClasses.length > 0) {
      const expandedSessions = [];
      dbClasses.filter(d => d.isActive !== false).forEach(d => {
        const baseItem = BASE_COMMUNITY_CLASSES.find(b => String(b.id) === String(d.id));
        const enrolledList = Array.isArray(d.enrolledMembers) ? d.enrolledMembers : [];
        const isEnrolled = enrolledList.includes(activeMemberId);
        const maxSlots = Number(d.maxSlots ?? baseItem?.maxSlots ?? 25);
        const liveSlots = Number(d.currentSlots ?? d.enrolledCount ?? enrolledList.length ?? 0);
        const schedulesArr = Array.isArray(d.schedules) && d.schedules.length > 0 ? d.schedules : [];
        if (schedulesArr.length > 0) {
          schedulesArr.forEach((sc, idx) => {
            const dIdx = DAY_INDEX_MAP[sc.dayOfWeek] ?? 0;
            expandedSessions.push({
              id: d.id,
              scheduleKey: sc.id || `${d.id}-${sc.dayOfWeek}-${idx}`,
              dayIndex: dIdx,
              dayKey: DAY_KEY_MAP[sc.dayOfWeek] || 'T2 19/10',
              nameVi: d.name || baseItem?.nameVi || '',
              nameEn: d.nameEn || baseItem?.nameEn || d.name || '',
              timeText: `${sc.startTime || '06:00'} - ${sc.endTime || '07:00'}`,
              instructor: sc.instructor || d.instructor || '',
              room: sc.room || d.room || 'Studio 01',
              baseSlots: liveSlots,
              maxSlots,
              isFull: Boolean(d.isFull) || liveSlots >= maxSlots,
              isEnrolled,
              currentSlots: Math.min(liveSlots, maxSlots)
            });
          });
        } else {
          expandedSessions.push({
            id: d.id,
            scheduleKey: d.id,
            dayIndex: Number.isFinite(Number(d.dayIndex)) ? Number(d.dayIndex) : (baseItem?.dayIndex ?? 0),
            dayKey: d.dayKey || baseItem?.dayKey || 'T2 19/10',
            nameVi: d.name || baseItem?.nameVi || '',
            nameEn: d.nameEn || baseItem?.nameEn || d.name || '',
            timeText: d.timeText || d.timeSlot || baseItem?.timeText || '18:00 - 19:00',
            instructor: d.instructor || '',
            room: d.room || 'Studio 01',
            baseSlots: liveSlots,
            maxSlots,
            isFull: Boolean(d.isFull) || liveSlots >= maxSlots,
            isEnrolled,
            currentSlots: Math.min(liveSlots, maxSlots)
          });
        }
      });
      return expandedSessions;
    }
    return BASE_COMMUNITY_CLASSES.map(cls => {
      const isEnrolled = joinedClasses.some(jc => jc.classId === cls.id || jc.name === cls.nameVi);
      const currentSlots = isEnrolled && cls.id !== 'cls-4' ? Math.min(cls.baseSlots + 1, cls.maxSlots) : cls.baseSlots;
      return {
        ...cls,
        scheduleKey: cls.id,
        isEnrolled,
        currentSlots
      };
    });
  }, [weekOffset, mockDb, joinedClasses, activeMemberId]);

  // 1. Đây là code để lọc danh sách lớp theo từ khóa tìm kiếm
  // 2. Cách code hoạt động: So sánh mainSearchText với tên lớp tiếng Việt, tiếng Anh hoặc tên huấn luyện viên
  const searchFilterActive = mainSearchText.trim().length > 0;
  const filteredWeekClasses = useMemo(() => {
    if (!searchFilterActive) return enrichedWeekClasses;
    const query = mainSearchText.toLowerCase().trim();
    return enrichedWeekClasses.filter(c => c.nameVi.toLowerCase().includes(query) || c.nameEn.toLowerCase().includes(query) || c.instructor.toLowerCase().includes(query) || c.room.toLowerCase().includes(query));
  }, [enrichedWeekClasses, mainSearchText, searchFilterActive]);

  // 1. Đây là code để xử lý chuyển sang tuần trước đó
  // 2. Cách code hoạt động: Đặt trạng thái isWeekLoading thành true, giảm weekOffset đi 1, sau 300ms tắt loading để tạo hiệu ứng mượt mà
  const handlePrevWeek = () => {
    setIsWeekLoading(true);
    setWeekOffset(prev => prev - 1);
    setTimeout(() => {
      setIsWeekLoading(false);
    }, 300);
  };

  // 1. Đây là code để xử lý chuyển sang tuần tiếp theo
  // 2. Cách code hoạt động: Đặt trạng thái isWeekLoading thành true, tăng weekOffset lên 1, sau 300ms tắt loading để tạo hiệu ứng mượt mà
  const handleNextWeek = () => {
    setIsWeekLoading(true);
    setWeekOffset(prev => prev + 1);
    setTimeout(() => {
      setIsWeekLoading(false);
    }, 300);
  };

  // Đây là code lọc danh sách chi nhánh đồng bộ từ MySQL theo từ khóa tìm kiếm
  // Cách code hoạt động: Đọc mockDb.branches (nếu chưa có thì dùng BRANCHES_DATA) và lọc theo tên, địa chỉ hoặc hotline
  const filteredBranches = useMemo(() => {
    const dbBranches = Array.isArray(mockDb?.branches) ? mockDb.branches : [];
    const sourceBranches = dbBranches.length > 0 ? dbBranches : BRANCHES_DATA;
    if (!branchSearchText.trim()) return sourceBranches;
    const query = branchSearchText.toLowerCase().trim();
    return sourceBranches.filter(b => b.name.toLowerCase().includes(query) || b.address.toLowerCase().includes(query) || (b.phone || '').includes(query));
  }, [branchSearchText, mockDb]);

  // 1. Đây là code để xử lý khi người dùng quay lại màn hình trước
  // 2. Cách code hoạt động: Kiểm tra có thể goBack() không, nếu không thì điều hướng an toàn về màn hình /home
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };
  return <View style={[styles.screenContainer, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F5F6F8'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} /><ScreenTransitionWrapper type="sub">{toast.visible && <View style={[styles.toastContainer, toast.type === 'error' ? styles.toastError : styles.toastSuccess]}><Ionicons name={toast.type === 'error' ? 'alert-circle' : 'checkmark-circle'} size={20} color="#FFFFFF" style={{
          marginRight: 8
        }} /><Text style={styles.toastMessageText} numberOfLines={2}>{toast.message}</Text><TouchableOpacity onPress={() => setToast(prev => ({
          ...prev,
          visible: false
        }))} style={{
          marginLeft: 8,
          padding: 2
        }}><Ionicons name="close" size={18} color="#FFFFFF" /></TouchableOpacity></View>}<View style={[styles.headerContainer, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderBottomColor: isDarkMode ? '#334155' : '#E5E7EB'
      }]}><View style={styles.headerLeftGroup}><TouchableOpacity style={styles.backButton} onPress={handleGoBack} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={isDarkMode ? '#F8FAFC' : '#0F172A'} /></TouchableOpacity><Text style={[styles.headerTitle, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]}>{t('communityClasses')}</Text></View><TouchableOpacity style={[styles.joinedClassesBtn, {
          backgroundColor: isDarkMode ? '#1E3A5F' : '#EBF5FF'
        }]} onPress={() => router.push('/joined-classes')} activeOpacity={0.7}><Ionicons name="school-outline" size={20} color="#0088FF" /></TouchableOpacity></View><ScrollView style={styles.mainScrollView} contentContainerStyle={styles.mainScrollContent} showsVerticalScrollIndicator={false}><View style={[styles.contractCard, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#F1F5F9'
        }]}><View style={styles.contractCardTopRow}><Text style={[styles.contractLabel, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('selectContract')}</Text><TouchableOpacity style={styles.branchSelectButton} onPress={() => setShowBranchModal(true)} activeOpacity={0.7}><Text style={[styles.branchSelectText, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]} numberOfLines={1} ellipsizeMode="tail">{selectedBranch}</Text><Ionicons name="chevron-down" size={16} color={isDarkMode ? '#94A3B8' : '#0F172A'} style={{
                marginLeft: 4
              }} /></TouchableOpacity></View><View style={[styles.activeContractBox, {
            backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
            borderColor: isDarkMode ? '#334155' : '#E2E8F0'
          }]}>
            {(() => {
              const memberContracts = Array.isArray(mockDb?.contracts) ? mockDb.contracts : [];
              const activeContract = memberContracts.find(c => c.type === 'HOI_VIEN') || memberContracts[0] || {};
              const cPkg = String(activeContract.packageName || 'GÓI 1 THÁNG').toUpperCase();
              const cCode = activeContract.code || 'WTKM-05102026-5092';
              const cStart = activeContract.startDate || '05/10/2026';
              const cEnd = activeContract.endDate || '05/11/2026';
              const cRem = activeContract.remainingDays ?? 11;
              return (
                <>
                  <View style={styles.activeContractHeaderRow}>
                    <Text style={styles.activeContractName} numberOfLines={1}>{`${cPkg} - ${cCode}`}</Text>
                    <View style={styles.activeContractBadge}>
                      <Text style={styles.activeContractBadgeText}>{currentLang === 'en' ? 'Active' : 'Đang hoạt động'}</Text>
                    </View>
                  </View>
                  <Text style={[styles.activeContractValidity, {
                    color: isDarkMode ? '#94A3B8' : '#4B5563'
                  }]}>{currentLang === 'en' ? `Valid: ${cStart} - ${cEnd} (${cRem} days left)` : `Hạn dùng: ${cStart} - ${cEnd} (Còn ${cRem} ngày)`}</Text>
                </>
              );
            })()}
          </View></View><View style={[styles.searchPillContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#F1F5F9'
        }]}><Ionicons name="search-outline" size={20} color="#0088FF" style={{
            marginRight: 10
          }} /><TextInput style={[styles.searchPillInput, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]} placeholder={t('enterSearchContent')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={mainSearchText} onChangeText={setMainSearchText} />{mainSearchText.length > 0 && <TouchableOpacity onPress={() => setMainSearchText('')} activeOpacity={0.7}><Ionicons name="close-circle" size={18} color={isDarkMode ? '#64748B' : '#94A3B8'} /></TouchableOpacity>}</View><View style={styles.weekNavigatorRow}><TouchableOpacity style={[styles.weekNavBtn, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            borderColor: isDarkMode ? '#334155' : '#E5E7EB'
          }]} onPress={handlePrevWeek} activeOpacity={0.7}><Ionicons name="chevron-back" size={20} color={isDarkMode ? '#F8FAFC' : '#1F2937'} /></TouchableOpacity><Text style={[styles.weekRangeTitle, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]}>{weekRangeText}</Text><TouchableOpacity style={[styles.weekNavBtn, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            borderColor: isDarkMode ? '#334155' : '#E5E7EB'
          }]} onPress={handleNextWeek} activeOpacity={0.7}><Ionicons name="chevron-forward" size={20} color={isDarkMode ? '#F8FAFC' : '#1F2937'} /></TouchableOpacity></View>{isWeekLoading ? <View style={styles.weekLoadingContainer}><ActivityIndicator size="small" color="#0088FF" /></View> : searchFilterActive && filteredWeekClasses.length === 0 ? // 1. Error Message / Empty State khi không tìm thấy lớp học phù hợp với từ khóa
        <View style={styles.emptySearchContainer}><Ionicons name="search" size={48} color="#94A3B8" /><Text style={[styles.emptySearchText, {
            color: isDarkMode ? '#94A3B8' : '#64748B'
          }]}>{currentLang === 'en' ? 'No matching classes found' : 'Không tìm thấy lớp học phù hợp'}</Text></View> : <View style={styles.daysListContainer}>{daysList.map(dayItem => {
            // Tìm xem ngày này có lớp học nào không (chỉ có trong tuần 19/10 - 25/10)
            const matchedClasses = weekOffset === 0 ? filteredWeekClasses.filter(c => c.dayIndex === dayItem.index) : [];
            return <View key={dayItem.index} style={[styles.dayRowItem, {
              borderBottomColor: isDarkMode ? '#1E293B' : '#F1F5F9'
            }]}><View style={styles.dayColLeft}><Text style={[styles.dayColLeftText, {
                  color: isDarkMode ? '#F8FAFC' : '#1F2937'
                }]}>{dayItem.label}</Text></View><View style={styles.dayColRight}>{matchedClasses.length > 0 ? matchedClasses.map(cls => {
                  const isEnrolled = cls.isEnrolled;
                  const isFull = cls.isFull && !isEnrolled;
                  return <View key={cls.scheduleKey || cls.id} style={[styles.classCardItem, {
                    backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                    borderColor: isDarkMode ? '#334155' : '#E2E8F0'
                  }]}><Text style={[styles.classNameText, {
                      color: isDarkMode ? '#F8FAFC' : '#0F172A'
                    }]}>{currentLang === 'en' ? cls.nameEn : cls.nameVi}</Text><View style={styles.classMetaRow}><View style={styles.metaBadge}><Ionicons name="time-outline" size={13} color="#0088FF" /><Text style={styles.metaBadgeText}>{cls.timeText}</Text></View><View style={[styles.metaBadge, {
                        marginLeft: 8
                      }]}><Ionicons name="location-outline" size={13} color="#0088FF" /><Text style={styles.metaBadgeText}>{cls.room}</Text></View></View><View style={styles.classCoachAndSlotRow}><Text style={[styles.coachNameText, {
                        color: isDarkMode ? '#CBD5E1' : '#475569'
                      }]}>{currentLang === 'en' ? 'Coach: ' : 'HLV: '}<Text style={{
                          fontWeight: '600'
                        }}>{cls.instructor}</Text></Text><Text style={[styles.slotCountText, isFull ? styles.slotCountTextFull : null]}>{cls.currentSlots}/{cls.maxSlots}{" "}{currentLang === 'en' ? 'members' : 'học viên'}</Text></View><TouchableOpacity style={[styles.enrollActionBtn, isEnrolled ? styles.btnEnrolled : isFull ? styles.btnFull : styles.btnCanEnroll]} onPress={() => handleEnrollClass(cls, dayItem)} activeOpacity={isEnrolled ? 1 : 0.7}><Text style={[styles.enrollActionBtnText, isEnrolled ? styles.textEnrolled : isFull ? styles.textFull : styles.textCanEnroll]}>{isEnrolled ? currentLang === 'en' ? 'Registered' : 'Đã đăng ký' : isFull ? currentLang === 'en' ? 'Full' : 'Đã đầy' : currentLang === 'en' ? 'Register' : 'Đăng ký'}</Text></TouchableOpacity></View>;
                }) : // Không có lớp học trong ngày này
                <Text style={[styles.dayColRightText, {
                  color: isDarkMode ? '#94A3B8' : '#64748B'
                }]}>{t('noClassesYet')}</Text>}</View></View>;
          })}</View>}</ScrollView><Modal visible={showBranchModal} transparent animationType="slide" onRequestClose={() => setShowBranchModal(false)}><TouchableWithoutFeedback onPress={() => setShowBranchModal(false)}><View style={styles.modalBackdrop}><TouchableWithoutFeedback onPress={e => e.stopPropagation()}><View style={[styles.bottomSheetContainer, {
                backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
              }]}><View style={styles.sheetHandleBar} /><Text style={[styles.sheetTitle, {
                  color: isDarkMode ? '#F8FAFC' : '#0F172A'
                }]}>{t('branchesTitle')}</Text><View style={[styles.sheetSearchBox, {
                  backgroundColor: isDarkMode ? '#0F172A' : '#F9FAFB',
                  borderColor: isDarkMode ? '#334155' : '#E5E7EB'
                }]}><Ionicons name="search-outline" size={18} color="#0088FF" style={{
                    marginRight: 8
                  }} /><TextInput style={[styles.sheetSearchInput, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]} placeholder={t('enterSearchContent')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={branchSearchText} onChangeText={setBranchSearchText} />{branchSearchText.length > 0 && <TouchableOpacity onPress={() => setBranchSearchText('')} activeOpacity={0.7}><Ionicons name="close-circle" size={18} color={isDarkMode ? '#64748B' : '#94A3B8'} /></TouchableOpacity>}</View><ScrollView style={styles.sheetBranchScrollView} contentContainerStyle={styles.sheetBranchScrollContent} showsVerticalScrollIndicator={false}>{filteredBranches.map(item => {
                    const isSelected = item.name === selectedBranch;
                    return <TouchableOpacity key={item.id} style={[styles.branchItemRow, {
                      borderBottomColor: isDarkMode ? '#334155' : '#F1F5F9',
                      backgroundColor: isSelected ? isDarkMode ? '#0F2942' : '#EFF6FF' : 'transparent'
                    }]} onPress={() => {
                      setSelectedBranch(item.name);
                      setShowBranchModal(false);
                    }} activeOpacity={0.7}><Ionicons name="location-outline" size={22} color={isSelected ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#1F2937'} style={styles.branchItemIcon} /><View style={styles.branchItemDetails}><Text style={[styles.branchItemName, {
                          color: isSelected ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A'
                        }]}>{item.name}</Text><Text style={[styles.branchItemPhone, {
                          color: isSelected ? '#0088FF' : isDarkMode ? '#94A3B8' : '#4B5563'
                        }]}>{t('branchPhoneNumber')}{" "}{item.phone}</Text><Text style={[styles.branchItemAddress, {
                          color: isSelected ? '#0088FF' : isDarkMode ? '#94A3B8' : '#4B5563'
                        }]}>{item.address}</Text></View></TouchableOpacity>;
                  })}</ScrollView></View></TouchableWithoutFeedback></View></TouchableWithoutFeedback></Modal></ScreenTransitionWrapper></View>;
}

// 1. Đây là code để định nghĩa bảng kiểu dáng StyleSheet cho màn hình Lớp cộng đồng
// 2. Cách code hoạt động: Áp dụng userSelect: 'none' tránh bôi xanh chữ khi click chuột trên Web, màu nền chuẩn backgroundColor (không dùng shorthand background), Banner Toast thông báo lỗi hiện đại
const styles = StyleSheet.create({
  // Style cho khung tổng thể màn hình (có userSelect: 'none' tránh bôi xanh trên Web)
  screenContainer: {
    flex: 1,
    ...Platform.select({
      web: {
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }
    })
  },
  // Toast thông báo lỗi / thành công nội bộ
  toastContainer: {
    position: 'absolute',
    top: 108,
    left: 16,
    right: 16,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 8
  },
  toastError: {
    backgroundColor: '#EF4444'
  },
  toastSuccess: {
    backgroundColor: '#16A34A'
  },
  toastMessageText: {
    flex: 1,
    color: '#FFFFFF',
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 18
  },
  // Style cho Header cố định có paddingTop 56 tránh Dynamic Island trên iPhone 14 Pro Max
  headerContainer: {
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1
  },
  // Style cho nhóm bên trái của Header (nút < và tiêu đề)
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  // Style cho nút mũi tên quay lại
  backButton: {
    padding: 4,
    marginRight: 6
  },
  // Style cho tiêu đề Lớp cộng đồng
  headerTitle: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 18,
    fontWeight: '600'
  },
  // Style cho nút hình tròn bên phải dẫn tới màn hình Lớp đã tham gia
  joinedClassesBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#90CAF9',
    justifyContent: 'center',
    alignItems: 'center'
  },
  // Style cho vùng cuộn nội dung chính
  mainScrollView: {
    flex: 1
  },
  mainScrollContent: {
    paddingBottom: 40
  },
  // Style cho thẻ Chọn hợp đồng & Chọn Chi nhánh lớn bo góc 16px
  contractCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  // Style cho hàng trên của thẻ Hợp đồng
  contractCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  // Style cho nhãn Chọn hợp đồng
  contractLabel: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 14.5,
    fontWeight: '600'
  },
  // Style cho nút chọn chi nhánh bên phải
  branchSelectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '65%'
  },
  // Style cho văn bản chi nhánh 1 dòng có rút gọn
  branchSelectText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13.5,
    fontWeight: '600'
  },
  // Style cho thẻ Hợp đồng đang hoạt động
  activeContractBox: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12
  },
  // Hàng tiêu đề hợp đồng và tag Đang hoạt động
  activeContractHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  activeContractName: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 14,
    fontWeight: '600',
    color: '#0088FF',
    flex: 1,
    marginRight: 8
  },
  activeContractBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12
  },
  activeContractBadgeText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 11,
    fontWeight: '600',
    color: '#16A34A'
  },
  activeContractValidity: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    lineHeight: 18
  },
  // Style cho thanh tìm kiếm viên thuốc phía dưới thẻ hợp đồng
  searchPillContainer: {
    marginHorizontal: 16,
    marginTop: 12,
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  searchPillInput: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    outlineStyle: 'none'
  },
  // Style cho hàng bộ điều hướng tuần (< 19/10 - 25/10 >)
  weekNavigatorRow: {
    marginHorizontal: 16,
    marginVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  weekNavBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  weekRangeTitle: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 16,
    fontWeight: '600'
  },
  weekLoadingContainer: {
    height: 280,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptySearchContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20
  },
  emptySearchText: {
    marginTop: 10,
    fontSize: 15,
    fontFamily: FONT_MEDIUM,
    textAlign: 'center'
  },
  daysListContainer: {
    marginHorizontal: 16,
    marginTop: 4
  },
  dayRowItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  dayColLeft: {
    width: 86,
    paddingTop: 4
  },
  dayColLeftText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13.5,
    fontWeight: '600'
  },
  dayColRight: {
    flex: 1,
    paddingLeft: 6
  },
  dayColRightText: {
    fontFamily: FONT_REGULAR,
    fontSize: 13.5,
    fontStyle: 'italic',
    paddingTop: 4
  },
  // Style cho thẻ lớp học bên trong ngày có userSelect: 'none'
  classCardItem: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    ...Platform.select({
      web: {
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }
    })
  },
  classNameText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 14.5,
    fontWeight: '600',
    marginBottom: 6
  },
  classMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  metaBadgeText: {
    fontFamily: FONT_REGULAR,
    fontSize: 12,
    color: '#0088FF',
    marginLeft: 3
  },
  classCoachAndSlotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  coachNameText: {
    fontFamily: FONT_REGULAR,
    fontSize: 12.5
  },
  slotCountText: {
    fontFamily: FONT_MEDIUM,
    fontSize: 12,
    color: '#0088FF',
    fontWeight: '500'
  },
  slotCountTextFull: {
    color: '#EF4444',
    fontWeight: '600'
  },
  enrollActionBtn: {
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnCanEnroll: {
    backgroundColor: '#0088FF'
  },
  btnEnrolled: {
    backgroundColor: '#DCFCE7'
  },
  btnFull: {
    backgroundColor: '#F1F5F9'
  },
  enrollActionBtnText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13,
    fontWeight: '600'
  },
  textCanEnroll: {
    color: '#FFFFFF'
  },
  textEnrolled: {
    color: '#16A34A'
  },
  textFull: {
    color: '#94A3B8'
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end'
  },
  bottomSheetContainer: {
    height: '70%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 24
  },
  sheetHandleBar: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0088FF',
    alignSelf: 'center',
    marginBottom: 12
  },
  sheetTitle: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 14
  },
  sheetSearchBox: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14
  },
  sheetSearchInput: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    outlineStyle: 'none'
  },
  sheetBranchScrollView: {
    flex: 1
  },
  sheetBranchScrollContent: {
    paddingBottom: 20
  },
  branchItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderBottomWidth: 1
  },
  branchItemIcon: {
    marginRight: 12,
    marginTop: 2
  },
  branchItemDetails: {
    flex: 1
  },
  branchItemName: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 15,
    fontWeight: '600'
  },
  branchItemPhone: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    marginTop: 2
  },
  branchItemAddress: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    marginTop: 2
  }
});
