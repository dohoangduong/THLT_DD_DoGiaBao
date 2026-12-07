import React, { useState, useRef, useEffect, useMemo } from "react";
import { StyleSheet, Text, View, TouchableOpacity, TouchableWithoutFeedback, ScrollView, TextInput, Image, Dimensions, Platform, StatusBar, Animated, Modal } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import ScalePressable from "../components/ScalePressable";
import { useApp } from "../context/AppContext";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để import các hook cốt lõi từ thư viện React (bao gồm cả useMemo)
// 2. Cách code hoạt động: Cung cấp useState, useEffect, useRef, useMemo, useCallback để quản lý trạng thái và tối ưu hiệu năng lọc danh sách mà không gây lỗi ReferenceError
// 1. Đây là code để nạp ngữ cảnh ứng dụng (AppContext)
// 2. Cách code hoạt động: Cung cấp chế độ Sáng/Tối (isDarkMode), ngôn ngữ (currentLang), bảng màu (colors) và hàm dịch song ngữ t()
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
// 1. Đây là code để nạp các bộ phông chữ Google Fonts Plus Jakarta Sans
// 2. Cách code hoạt động: Tải các biến thể Regular, Medium, SemiBold từ thư viện Expo
// 1. Đây là code để định cấu hình font family dự phòng mượt mà trên cả Web và Mobile
// 2. Cách code hoạt động: Sử dụng Platform.select để nạp Plus Jakarta Sans / Inter chuẩn xác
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

// 1. Đây là code để khởi tạo danh sách 19 chi nhánh câu lạc bộ Gays Station
// 2. Cách code hoạt động: Chứa danh sách đầy đủ 19 chi nhánh kèm số điện thoại hotline 0889555559 và địa chỉ thực tế tại TP.HCM
const BRANCHES_DATA = [{
  id: '1',
  name: 'Gays Station 395 An Dương Vương Quận 6',
  phone: '0889555559',
  address: '395 An Dương Vương Quận 6'
}, {
  id: '2',
  name: 'Gays Station 135-137 Hiệp Bình Hiệp Bình Chánh Thủ Đức',
  phone: '0889555559',
  address: '135-137 Hiệp Bình Hiệp Bình Chánh Thủ Đức'
}, {
  id: '3',
  name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  phone: '0889555559',
  address: '342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: '4',
  name: 'Gays Station 121B Đông Hưng Thuận Quận 12',
  phone: '0889555559',
  address: '121B Đông Hưng Thuận Quận 12'
}, {
  id: '5',
  name: 'Gays Station 01 Thái Thị Nhạn P10 QTB',
  phone: '0889555559',
  address: '01 Thái Thị Nhạn P10 QTB'
}, {
  id: '6',
  name: 'Gays Station 165 Ung Văn Khiêm P25 Bình Thạnh',
  phone: '0889555559',
  address: '165 Ung Văn Khiêm P25 Bình Thạnh'
}, {
  id: '7',
  name: 'Gays Station 111 Nguyễn Thị Kiểu, Thới An, Quận 12',
  phone: '0889555559',
  address: '111 Nguyễn Thị Kiểu, Thới An, Quận 12'
}, {
  id: '8',
  name: 'Gays Station 69 đường số 25 Tân Quy',
  phone: '0889555559',
  address: '69 đường số 25 Tân Quy, Quận 7'
}, {
  id: '9',
  name: 'Gays Station 58 Đồng Nai Quận 10',
  phone: '0889555559',
  address: '58 Đồng Nai, Cư xá Bắc Hải Phường 15 Quận 10'
}, {
  id: '10',
  name: 'Gays Station 45B Đông Hồ Quận Tân Bình',
  phone: '0889555559',
  address: '45B Đông Hồ, Phường 8, Tân Bình'
}, {
  id: '11',
  name: 'Gays Station 361 QL13 Hiệp Bình Phước Thủ Đức',
  phone: '0889555559',
  address: '361, QL13, Hiệp Bình Phước, Thủ Đức'
}, {
  id: '12',
  name: 'Gays Station 202B Hoàng Văn Thụ, Phú Nhuận',
  phone: '0889555559',
  address: '202B Hoàng Văn Thụ, Phú Nhuận'
}, {
  id: '13',
  name: 'Gays Station C3/3 Phạm Hùng Quận 8',
  phone: '0889555559',
  address: 'C3/3 mặt đường phạm hùng phường bình hưng bình chánh quận 8'
}, {
  id: '14',
  name: 'Gays Station 1468 Lê Đức Thọ, Gò Vấp',
  phone: '0889555559',
  address: '1468 Lê Đức Thọ, Gò Vấp, TP. HCM'
}, {
  id: '15',
  name: 'Gays Station 06 Trương Văn Hải, Quận 9',
  phone: '0889555559',
  address: '06 Trương Văn Hải, Quận 9'
}, {
  id: '16',
  name: 'Gays Station 256 Bạch Đằng, Bình Thạnh',
  phone: '0889555559',
  address: '256 Bạch Đằng, Bình Thạnh'
}, {
  id: '17',
  name: 'Gays Station 12 Hiệp Thành 23, P.Hiệp Thành, Quận 12',
  phone: '0889555559',
  address: '12 đường Hiệp Thành 23, P.Hiệp Thành, Quận 12'
}, {
  id: '18',
  name: 'Gays Station 15 đường số 2, Cư Xá Lữ Gia, Quận 11',
  phone: '0889555559',
  address: '15 đường số 2, Cư Xá Lữ Gia, Quận 11'
}, {
  id: '19',
  name: 'Gays Station 15 Đào Duy Anh, Phường 9',
  phone: '0889555559',
  address: '15 Đào Duy Anh, Phường 9, Phú Nhuận'
}];

// 1. Đây là code để định nghĩa danh mục các gói tập hội viên (Membership Packages)
// 2. Cách code hoạt động: Đồng bộ 100% dữ liệu với trang chủ /home, gồm Gói 1 tháng (320.000) và Gói 3 + 1 tháng (960.000)
const MEMBER_PACKAGES = [{
  id: 'month_1',
  name: 'Gói 1 tháng',
  displayNameEn: '1-Month Plan',
  paramName: 'GÓI 1 THÁNG',
  price: '320.000',
  type: 'HOI_VIEN',
  duration: '1 tháng',
  searchKeywords: ['1 tháng', '1 thang', 'goi 1 thang', 'gói 1 tháng', 'month 1', '1 month', '320', '320.000', '320000']
}, {
  id: 'month_3_plus_1',
  name: 'Gói 3 + 1 tháng',
  displayNameEn: '3 + 1 Month Plan',
  paramName: 'GÓI 3 + 1 THÁNG',
  price: '960.000',
  type: 'HOI_VIEN',
  duration: '4 tháng',
  searchKeywords: ['3 + 1', '3+1', '4 tháng', '4 thang', '3 thang', '3 tháng', 'goi 3 + 1 thang', '960', '960.000', '960000']
}];

// 1. Đây là code để định nghĩa danh mục các gói dịch vụ PT (Service Packages)
// 2. Cách code hoạt động: Đồng bộ 100% dữ liệu với trang chủ /home, gồm Gói PT 3 buổi (900.000) và Gói PT 12 buổi (3.200.000)
const SERVICE_PACKAGES = [{
  id: 'pt_3',
  name: 'Gói PT 3 buổi',
  displayNameEn: '3 PT Sessions Plan',
  paramName: 'GÓI PT 3 BUỔI',
  price: '900.000',
  type: 'DICH_VU',
  duration: '3 buổi',
  searchKeywords: ['pt', 'pt 3', '3 buổi', '3 buoi', 'pt 3 buổi', 'goi pt', '900', '900.000', '900000', '3']
}, {
  id: 'pt_12',
  name: 'Gói PT 12 buổi',
  displayNameEn: '12 PT Sessions Plan',
  paramName: 'GÓI PT 12 BUỔI',
  price: '3.200.000',
  type: 'DICH_VU',
  duration: '12 buổi',
  searchKeywords: ['pt', 'pt 12', '12 buổi', '12 buoi', 'pt 12 buổi', 'goi pt', '3.200', '3.200.000', '3200000', '12']
}];

// 1. Đây là code hàm loại bỏ dấu tiếng Việt để tìm kiếm không dấu
// 2. Cách code hoạt động: Chuyển các ký tự có dấu tiếng Việt sang chữ cái không dấu tương ứng giúp người dùng gõ có dấu hay không dấu đều tìm ra gói
const removeVietnameseTones = str => {
  if (!str) return '';
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A');
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E');
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I');
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O');
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U');
  str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y');
  str = str.replace(/Đ/g, 'D');
  return str.toLowerCase();
};

// 1. Đây là code hàm kiểm tra mức độ khớp của gói tập với từ khóa tìm kiếm
// 2. Cách code hoạt động: Đối chiếu từ khóa với tên gói, tên tiếng Anh, giá tiền (có chấm và không chấm) và danh sách từ khóa phụ
const checkPackageMatch = (pkg, qRaw) => {
  if (!qRaw) return true;
  const qClean = qRaw.trim().toLowerCase();
  const qNoTone = removeVietnameseTones(qClean);
  const nameNoTone = removeVietnameseTones(pkg.name);
  const paramNameNoTone = removeVietnameseTones(pkg.paramName);
  const priceClean = pkg.price.replace(/\./g, '');
  const priceFormatted = pkg.price;
  if (pkg.name.toLowerCase().includes(qClean) || nameNoTone.includes(qNoTone)) return true;
  if (pkg.displayNameEn.toLowerCase().includes(qClean)) return true;
  if (paramNameNoTone.includes(qNoTone)) return true;
  if (priceFormatted.includes(qClean) || priceClean.includes(qClean)) return true;
  if (pkg.searchKeywords.some(kw => {
    const kwClean = kw.toLowerCase();
    const kwNoTone = removeVietnameseTones(kwClean);
    return kwClean.includes(qClean) || kwNoTone.includes(qNoTone);
  })) {
    return true;
  }
  return false;
};
export default function SearchScreen() {
  // 1. Đây là code để nạp ngữ cảnh giao diện, ngôn ngữ và chi nhánh dùng chung từ AppContext
  // 2. Cách code hoạt động: Cung cấp isDarkMode, currentLang, colors, t, selectedBranch và setSelectedBranch đồng bộ 100% với trang chủ /home
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    selectedBranch,
    setSelectedBranch,
    mockDb
  } = useApp();

  // Đây là code để hợp nhất danh mục gói tập và chi nhánh từ MySQL vào màn hình Tìm kiếm
  // Cách code hoạt động: Đồng bộ đơn giá và tên gói mới nhất từ mockDb.packages vào MEMBER_PACKAGES / SERVICE_PACKAGES
  const formatPriceDot = val => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return null;
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };
  const liveMemberPackages = useMemo(() => {
    const dbPkgs = Array.isArray(mockDb?.packages) ? mockDb.packages : [];
    const baseMatched = MEMBER_PACKAGES.map(pkg => {
      const match = dbPkgs.find(d => String(d.id) === String(pkg.id) || (pkg.id === 'month_1' && String(d.id) === 'pkg-1') || (pkg.id === 'month_3_plus_1' && String(d.id) === 'pkg-2') || String(d.name || '').trim().toLowerCase() === pkg.name.toLowerCase());
      const livePrice = formatPriceDot(match?.price) || pkg.price;
      return {
        ...pkg,
        id: match?.id || pkg.id,
        name: match?.name || pkg.name,
        paramName: String(match?.name || pkg.paramName).toUpperCase(),
        price: livePrice,
        duration: match?.durationDays ? `${Math.round(match.durationDays / 30) || 1} tháng` : pkg.duration,
        searchKeywords: [...pkg.searchKeywords, livePrice, livePrice.replace(/\./g, '')]
      };
    });
    const extraPkgs = dbPkgs.filter(d => d.type === 'HOI_VIEN' && !baseMatched.some(b => String(b.id) === String(d.id))).map(d => {
      const pStr = formatPriceDot(d.price) || '320.000';
      return {
        id: d.id,
        name: d.name,
        displayNameEn: d.name,
        paramName: String(d.name || '').toUpperCase(),
        price: pStr,
        type: 'HOI_VIEN',
        duration: d.durationDays ? `${d.durationDays} ngày` : '1 tháng',
        searchKeywords: [d.name, pStr, pStr.replace(/\./g, '')]
      };
    });
    return [...baseMatched, ...extraPkgs];
  }, [mockDb]);
  const liveServicePackages = useMemo(() => {
    const dbPkgs = Array.isArray(mockDb?.packages) ? mockDb.packages : [];
    const baseMatched = SERVICE_PACKAGES.map(pkg => {
      const match = dbPkgs.find(d => String(d.id) === String(pkg.id) || (pkg.id === 'pt_3' && String(d.id) === 'pkg-3') || (pkg.id === 'pt_12' && String(d.id) === 'pkg-4') || String(d.name || '').trim().toLowerCase() === pkg.name.toLowerCase());
      const livePrice = formatPriceDot(match?.price) || pkg.price;
      return {
        ...pkg,
        id: match?.id || pkg.id,
        name: match?.name || pkg.name,
        paramName: String(match?.name || pkg.paramName).toUpperCase(),
        price: livePrice,
        duration: match?.sessions ? `${match.sessions} buổi` : pkg.duration,
        searchKeywords: [...pkg.searchKeywords, livePrice, livePrice.replace(/\./g, '')]
      };
    });
    const extraPkgs = dbPkgs.filter(d => d.type === 'DICH_VU' && !baseMatched.some(b => String(b.id) === String(d.id))).map(d => {
      const pStr = formatPriceDot(d.price) || '900.000';
      return {
        id: d.id,
        name: d.name,
        displayNameEn: d.name,
        paramName: String(d.name || '').toUpperCase(),
        price: pStr,
        type: 'DICH_VU',
        duration: d.sessions ? `${d.sessions} buổi` : '3 buổi',
        searchKeywords: [d.name, pStr, pStr.replace(/\./g, '')]
      };
    });
    return [...baseMatched, ...extraPkgs];
  }, [mockDb]);
  const liveBranchesData = useMemo(() => {
    const dbBranches = Array.isArray(mockDb?.branches) ? mockDb.branches : [];
    return dbBranches.length > 0 ? dbBranches : BRANCHES_DATA;
  }, [mockDb]);

  // 1. Đây là code để tải các biến thể phông chữ Plus Jakarta Sans
  // 2. Cách code hoạt động: Sử dụng hook useFonts từ thư viện Expo Google Fonts
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold
  });

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý từ khóa tìm kiếm chính
  // 2. Cách code hoạt động: Lưu chuỗi người dùng nhập vào ô tìm kiếm ở thanh Header trên cùng
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý tab đang chọn (Gói Hội Viên / Gói Dịch Vụ)
  // 2. Cách code hoạt động: 'HOI_VIEN' là Tab 1 (Gói Hội Viên), 'DICH_VU' là Tab 2 (Gói Dịch Vụ)
  const [activeTab, setActiveTab] = useState('HOI_VIEN');

  // 1. Đây là code để khai báo biến trạng thái (State) ẩn/hiện Bottom Sheet chọn Chi nhánh
  // 2. Cách code hoạt động: Khi người dùng bấm vào tên chi nhánh ở hàng "Tiện ích", showBranchModal chuyển thành true để mở Modal
  const [showBranchModal, setShowBranchModal] = useState(false);

  // 1. Đây là code để khai báo biến trạng thái (State) tìm kiếm chi nhánh trong Bottom Sheet
  // 2. Cách code hoạt động: Lưu trữ nội dung người dùng gõ vào ô tìm kiếm chi nhánh để lọc kết quả theo thời gian thực
  const [branchSearchText, setBranchSearchText] = useState('');

  // ==========================================
  // KHAI BÁO CÁC BIẾN & HIỆU ỨNG CUỘN SLIME 60FPS
  // ==========================================

  // 1. Đây là code để tham chiếu tới ScrollView ngang của khối Tiện ích
  // 2. Cách code hoạt động: Gắn ref={utilityScrollRef} để điều khiển cuộn mượt mà không gây re-render
  const utilityScrollRef = useRef(null);

  // 1. Đây là code để tham chiếu tới thẻ View bao ngoài hàng Tiện ích
  // 2. Cách code hoạt động: Gắn ref={wrapperRef} để đăng ký bắt sự kiện pointerdown ở giai đoạn Capture (capture: true) trên Web
  const wrapperRef = useRef(null);

  // 1. Đây là code để lưu trữ chiều rộng thực tế của khung chứa Tiện ích
  // 2. Cách code hoạt động: Nhận giá trị width từ sự kiện onLayout; dùng để tính toán kích thước buttonWidth = (effectiveW - 4 * GAP) / 5 đảm bảo vừa khít 5 nút
  const [containerWidth, setContainerWidth] = useState(0);

  // 1. Đây là code tối ưu kéo chuột 60FPS: Lưu trữ toàn bộ tọa độ kéo trong useRef và Animated.Value (Tuyệt đối KHÔNG gọi useState trong lúc kéo)
  // 2. Cách code hoạt động:
  //    - scrollXAnim: Quản lý giá trị Animated.Value(0) điều khiển giọt Slime trực tiếp qua requestAnimationFrame và Animated.spring;
  //    - currentScrollX: Lưu vị trí cuộn x thực tế dạng số nguyên, không gây re-render component;
  //    - velocityRef, lastMouseXRef, lastMoveTimeRef: Theo dõi vận tốc kéo chuột để tạo hiệu ứng quán tính trượt nhẹ (momentum glide);
  //    - rafIdRef & momentumRafRef: Điều phối các khung hình render mượt mà 60fps mà không làm nghẽn trình duyệt.
  const scrollXAnim = useRef(new Animated.Value(0)).current;
  const currentScrollX = useRef(0);
  const startScrollX = useRef(0);
  const startMouseX = useRef(0);
  const lastMouseXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const deltaXRef = useRef(0);
  const isDraggingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const targetScrollXRef = useRef(0);
  const rafIdRef = useRef(null);
  const momentumRafRef = useRef(null);

  // 1. Đây là code để tính toán kích thước chiều rộng động cho 5 ô tiện ích đầu và khoảng cách trượt sang 3 ô tiếp theo
  // 2. Cách code hoạt động: GAP cố định là 8px; buttonWidth = (effectiveW - 32) / 5; slideDistance = 3 * (buttonWidth + GAP) là khoảng trượt chính xác
  const GAP = 8;
  const fallbackW = Dimensions.get('window').width - 32;
  const effectiveW = containerWidth > 0 ? containerWidth : fallbackW;
  const buttonWidth = (effectiveW - 4 * GAP) / 5;
  const slideDistance = 3 * (buttonWidth + GAP);
  const slideDistanceRef = useRef(slideDistance);
  slideDistanceRef.current = slideDistance;

  // 1. Đây là code cấu hình "Hiệu ứng Slime" (Liquid / Gooey Stretch Effect) cho giọt nước màu xanh dương (#0088FF)
  // 2. Cách code hoạt động:
  //    - Kết nối trực tiếp với scrollXAnim qua các hàm interpolate:
  //      + Chiều rộng (width): inputRange: [0, maxScrollX * 0.5, maxScrollX] -> outputRange: [12, 24, 12] (dãn dài gấp đôi khi trườn ở giữa);
  //      + Vị trí ngang (translateX): inputRange: [0, maxScrollX * 0.5, maxScrollX] -> outputRange: [0, 4, 20] (dịch chuyển đồng bộ trong rãnh 32px);
  //      + Độ ép dọc (scaleY): inputRange: [0, maxScrollX * 0.5, maxScrollX] -> outputRange: [1, 0.85, 1] (hơi ép dẹp 0.85 tạo cảm giác chất lỏng đàn hồi).
  const maxScrollX = slideDistance > 0 ? slideDistance : 200;
  const slimeWidth = scrollXAnim.interpolate({
    inputRange: [0, maxScrollX * 0.5, maxScrollX],
    outputRange: [12, 24, 12],
    extrapolate: 'clamp'
  });
  const slimeTranslateX = scrollXAnim.interpolate({
    inputRange: [0, maxScrollX * 0.5, maxScrollX],
    outputRange: [0, 4, 20],
    extrapolate: 'clamp'
  });
  const slimeScaleY = scrollXAnim.interpolate({
    inputRange: [0, maxScrollX * 0.5, maxScrollX],
    outputRange: [1, 0.85, 1],
    extrapolate: 'clamp'
  });

  // 1. Đây là code để thực hiện cuộn ngang đồng bộ và kích hoạt hiệu ứng đàn hồi Animated.spring cho giọt Slime
  // 2. Cách code hoạt động:
  //    - Cập nhật currentScrollX.current = targetX lưu vị trí cuộn hiện tại trong useRef mà không gây re-render component;
  //    - Kích hoạt Animated.spring với cấu hình stiffness: 180, damping: 18, mass: 0.6, useNativeDriver: false;
  //    - Đồng thời cuộn ScrollView và gán trực tiếp node.scrollLeft = targetX trên Web.
  const scrollToX = (targetX, animated = false) => {
    currentScrollX.current = targetX;
    Animated.spring(scrollXAnim, {
      toValue: targetX,
      stiffness: 180,
      damping: 18,
      mass: 0.6,
      useNativeDriver: false
    }).start();
    if (utilityScrollRef.current) {
      if (typeof utilityScrollRef.current.scrollTo === 'function') {
        utilityScrollRef.current.scrollTo({
          x: targetX,
          animated
        });
      }
      const node = typeof utilityScrollRef.current.getScrollableNode === 'function' ? utilityScrollRef.current.getScrollableNode() : utilityScrollRef.current;
      if (node && node.scrollLeft !== undefined) {
        node.scrollLeft = targetX;
      }
    }
  };

  // 1. Đây là code để chuyển đổi dứt khoát giữa Trang 1 (nút 1->5) và Trang 2 (nút 4->8)
  // 2. Cách code hoạt động: Nhận index 0 (trang đầu) hoặc 1 (trang sau); gọi scrollToX kích hoạt hiệu ứng đàn hồi Animated.spring
  const goToPage = pageIndex => {
    const targetX = pageIndex === 0 ? 0 : slideDistanceRef.current;
    scrollToX(targetX, false);
  };

  // 1. Đây là code để xử lý sự kiện lăn chuột hoặc vuốt Trackpad trên khung Tiện ích
  // 2. Cách code hoạt động: Bắt sự kiện onWheel; nếu vuốt sang phải (delta > 15) thì chuyển sang Trang 2; vuốt sang trái (delta < -15) thì chuyển về Trang 1
  const handleWheel = e => {
    const deltaX = e.nativeEvent?.deltaX ?? e.deltaX ?? 0;
    const deltaY = e.nativeEvent?.deltaY ?? e.deltaY ?? 0;
    const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
    if (delta > 15) {
      goToPage(1);
    } else if (delta < -15) {
      goToPage(0);
    }
  };

  // 1. Đây là code tối ưu kéo chuột 60FPS không gây re-render và tạo quán tính trượt nhẹ (momentum glide)
  // 2. Cách code hoạt động: Đăng ký các sự kiện chuột ở cấp Capture, dùng requestAnimationFrame cuộn tức thì mà không gọi setState
  useEffect(() => {
    if (Platform.OS === 'web') {
      const el = wrapperRef.current?.nodeType ? wrapperRef.current : wrapperRef.current?.element || wrapperRef.current;
      if (!el || typeof el.addEventListener !== 'function') return;
      const onPointerDown = e => {
        const button = e.button ?? e.nativeEvent?.button;
        if (button !== undefined && button !== 0) return;
        if (momentumRafRef.current) {
          cancelAnimationFrame(momentumRafRef.current);
          momentumRafRef.current = null;
        }
        if (rafIdRef.current) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        const clientX = e.clientX ?? e.pageX ?? 0;
        startMouseX.current = clientX;
        startScrollX.current = currentScrollX.current;
        lastMouseXRef.current = clientX;
        lastMoveTimeRef.current = performance.now();
        velocityRef.current = 0;
        deltaXRef.current = 0;
        isDraggingRef.current = true;
        hasMovedRef.current = false;
        if (el) el.style.cursor = 'grabbing';
        if (typeof window !== 'undefined' && window.getSelection) {
          try {
            window.getSelection()?.removeAllRanges();
          } catch (err) {}
        }
      };
      const onMouseDown = e => {
        const button = e.button ?? e.nativeEvent?.button;
        if (button === 0) {
          e.preventDefault?.();
          if (typeof window !== 'undefined' && window.getSelection) {
            try {
              window.getSelection()?.removeAllRanges();
            } catch (err) {}
          }
        }
      };
      const onPointerMove = e => {
        const buttons = e.nativeEvent?.buttons ?? e.buttons;
        if (!isDraggingRef.current) return;
        if (buttons !== 1) {
          onPointerUp();
          return;
        }
        const clientX = e.clientX ?? e.pageX ?? 0;
        const deltaX = startMouseX.current - clientX;
        deltaXRef.current = deltaX;
        const now = performance.now();
        const dt = now - lastMoveTimeRef.current;
        if (dt > 8) {
          const vx = (lastMouseXRef.current - clientX) / dt;
          velocityRef.current = vx * 0.7 + velocityRef.current * 0.3;
          lastMouseXRef.current = clientX;
          lastMoveTimeRef.current = now;
        }
        if (Math.abs(deltaX) > 4) {
          e.preventDefault?.();
          hasMovedRef.current = true;
          const maxScrollX = slideDistanceRef.current || 200;
          const nextScrollX = Math.max(0, Math.min(maxScrollX, startScrollX.current + deltaX));
          targetScrollXRef.current = nextScrollX;
          if (!rafIdRef.current) {
            rafIdRef.current = requestAnimationFrame(() => {
              rafIdRef.current = null;
              scrollToX(targetScrollXRef.current, false);
            });
          }
        }
      };
      const onPointerUp = () => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        if (el) el.style.cursor = 'grab';
        if (rafIdRef.current) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        if (hasMovedRef.current && Math.abs(velocityRef.current) > 0.12) {
          const maxScrollX = slideDistanceRef.current || 200;
          let vx = velocityRef.current * 260;
          vx = Math.max(-1000, Math.min(1000, vx));
          let lastT = performance.now();
          const momentumStep = () => {
            const now = performance.now();
            const deltaSec = Math.min((now - lastT) / 1000, 0.05);
            lastT = now;
            vx *= Math.pow(0.88, deltaSec * 60);
            const nextX = currentScrollX.current + vx * deltaSec;
            const clampedX = Math.max(0, Math.min(maxScrollX, nextX));
            scrollToX(clampedX, false);
            if (Math.abs(vx) > 12 && clampedX > 0 && clampedX < maxScrollX) {
              momentumRafRef.current = requestAnimationFrame(momentumStep);
            } else {
              momentumRafRef.current = null;
            }
          };
          if (momentumRafRef.current) cancelAnimationFrame(momentumRafRef.current);
          momentumRafRef.current = requestAnimationFrame(momentumStep);
        }
        if (hasMovedRef.current) {
          setTimeout(() => {
            hasMovedRef.current = false;
            deltaXRef.current = 0;
            velocityRef.current = 0;
          }, 200);
        }
      };
      const onWheelNative = e => {
        const deltaX = e.deltaX ?? 0;
        const deltaY = e.deltaY ?? 0;
        const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
        if (delta > 15) {
          goToPage(1);
        } else if (delta < -15) {
          goToPage(0);
        }
      };
      const preventDrag = e => e.preventDefault?.();
      el.addEventListener('pointerdown', onPointerDown, {
        capture: true
      });
      el.addEventListener('mousedown', onMouseDown, {
        capture: true
      });
      el.addEventListener('dragstart', preventDrag, {
        capture: true
      });
      window.addEventListener('pointermove', onPointerMove, {
        capture: true
      });
      window.addEventListener('mousemove', onPointerMove, {
        capture: true
      });
      window.addEventListener('pointerup', onPointerUp, {
        capture: true
      });
      window.addEventListener('mouseup', onPointerUp, {
        capture: true
      });
      window.addEventListener('pointercancel', onPointerUp, {
        capture: true
      });
      window.addEventListener('touchend', onPointerUp, {
        capture: true
      });
      window.addEventListener('blur', onPointerUp);
      document.addEventListener('mouseleave', onPointerUp);
      document.addEventListener('mouseup', onPointerUp, {
        capture: true
      });
      el.addEventListener('wheel', onWheelNative, {
        passive: true
      });
      return () => {
        if (momentumRafRef.current) cancelAnimationFrame(momentumRafRef.current);
        if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
        el.removeEventListener('pointerdown', onPointerDown, {
          capture: true
        });
        el.removeEventListener('mousedown', onMouseDown, {
          capture: true
        });
        el.removeEventListener('dragstart', preventDrag, {
          capture: true
        });
        window.removeEventListener('pointermove', onPointerMove, {
          capture: true
        });
        window.removeEventListener('mousemove', onPointerMove, {
          capture: true
        });
        window.removeEventListener('pointerup', onPointerUp, {
          capture: true
        });
        window.removeEventListener('mouseup', onPointerUp, {
          capture: true
        });
        window.removeEventListener('pointercancel', onPointerUp, {
          capture: true
        });
        window.removeEventListener('touchend', onPointerUp, {
          capture: true
        });
        window.removeEventListener('blur', onPointerUp);
        document.removeEventListener('mouseleave', onPointerUp);
        document.removeEventListener('mouseup', onPointerUp, {
          capture: true
        });
        el.removeEventListener('wheel', onWheelNative);
      };
    }
  }, [containerWidth]);

  // 1. Đây là code để xử lý sự kiện cuộn ngang (onScroll) của thanh Tiện ích
  // 2. Cách code hoạt động: Cập nhật offsetX và kích hoạt Animated.spring giọt Slime đàn hồi
  const handleUtilityScroll = event => {
    const offsetX = event.nativeEvent.contentOffset.x;
    currentScrollX.current = offsetX;
    Animated.spring(scrollXAnim, {
      toValue: offsetX,
      stiffness: 180,
      damping: 18,
      mass: 0.6,
      useNativeDriver: false
    }).start();
  };

  // 1. Đây là code để xử lý khi người dùng bấm vào nút tiện ích
  // 2. Cách code hoạt động: Kiểm tra hasMovedRef; nếu vừa kéo trượt (>5px) thì chặn không kích hoạt chuyển trang; nếu click nhẹ (<5px) thì thực thi hành động
  const handleUtilityPress = callback => {
    if (hasMovedRef.current) return;
    callback();
  };

  // ==========================================
  // XỬ LÝ LỌC TÌM KIẾM THEO THỜI GIAN THỰC
  // ==========================================

  // 1. Đây là code để lọc danh sách gói tập hội viên theo từ khóa tìm kiếm (Real-time Filter)
  // 2. Cách code hoạt động: Áp dụng hàm checkPackageMatch kiểm tra tên gói, giá tiền và từ khóa có dấu/không dấu
  const filteredMemberPackages = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return liveMemberPackages;
    return liveMemberPackages.filter(pkg => checkPackageMatch(pkg, q));
  }, [searchQuery, liveMemberPackages]);

  // 1. Đây là code để lọc danh sách gói dịch vụ PT theo từ khóa tìm kiếm (Real-time Filter)
  // 2. Cách code hoạt động: Áp dụng hàm checkPackageMatch kiểm tra gói PT đồng bộ từ MySQL
  const filteredServicePackages = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return liveServicePackages;
    return liveServicePackages.filter(pkg => checkPackageMatch(pkg, q));
  }, [searchQuery, liveServicePackages]);

  // 1. Đây là code tự động chuyển đổi Tab thông minh khi từ khóa chỉ khớp với gói của Tab bên kia
  // 2. Cách code hoạt động: Tự động chuyển đổi sang Tab có kết quả khớp khi Tab hiện tại rỗng
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;
    const memberMatches = liveMemberPackages.filter(p => checkPackageMatch(p, q)).length;
    const serviceMatches = liveServicePackages.filter(p => checkPackageMatch(p, q)).length;
    if (activeTab === 'HOI_VIEN' && memberMatches === 0 && serviceMatches > 0) {
      setActiveTab('DICH_VU');
    } else if (activeTab === 'DICH_VU' && serviceMatches === 0 && memberMatches > 0) {
      setActiveTab('HOI_VIEN');
    }
  }, [searchQuery, liveMemberPackages, liveServicePackages]);

  // 1. Đây là code để lọc danh sách chi nhánh trong Bottom Sheet
  // 2. Cách code hoạt động: Lấy branchSearchText đối chiếu với danh sách chi nhánh MySQL
  const filteredBranches = useMemo(() => {
    const q = branchSearchText.trim().toLowerCase();
    if (!q) return liveBranchesData;
    return liveBranchesData.filter(b => b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q) || (b.phone || '').includes(q));
  }, [branchSearchText, liveBranchesData]);

  // 1. Đây là code để xử lý khi bấm nút quay lại (<)
  // 2. Cách code hoạt động: Kiểm tra router.canGoBack(); nếu có lịch sử trang thì router.back(), nếu không thì router.replace('/home') để trở về trang chủ an toàn
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };
  return (// 1. Đây là code để hiển thị khung nền bao trọn màn hình Tìm kiếm (/search)
    // 2. Cách code hoạt động: Sử dụng flex: 1 kết hợp backgroundColor linh hoạt giữa xám sáng #F5F6F8 (Light Mode) và xám than tối #0F172A (Dark Mode)
    <View style={[styles.mainScreenContainer, {
      backgroundColor: isDarkMode ? '#0F172A' : '#F5F6F8'
    }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} /><ScreenTransitionWrapper type="sub"><View style={[styles.fixedHeaderContainer, {
          backgroundColor: isDarkMode ? '#0F172A' : '#F5F6F8'
        }]}><TouchableOpacity onPress={handleGoBack} activeOpacity={0.7} style={styles.backButton}><Ionicons name="chevron-back" size={24} color={isDarkMode ? '#F8FAFC' : '#0F172A'} /></TouchableOpacity><View style={[styles.searchPillBox, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            borderColor: isDarkMode ? '#334155' : '#E2E8F0'
          }]}><Ionicons name="search" size={20} color="#0088FF" style={styles.searchIconLeft} /><TextInput style={[styles.headerSearchInput, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]} autoFocus={false} value={searchQuery} onChangeText={setSearchQuery} placeholder={t('enterSearchContent')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} />{searchQuery.length > 0 && <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7} style={styles.clearSearchBtn}><Ionicons name="close-circle" size={18} color="#94A3B8" /></TouchableOpacity>}</View></View><ScrollView style={styles.contentScrollView} contentContainerStyle={styles.contentScrollInner} showsVerticalScrollIndicator={false}><View style={styles.utilityHeaderRow}><Text style={[styles.utilityTitleText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('utilities')}</Text><TouchableOpacity style={[styles.branchSelectorBtn, {
              backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
              borderColor: isDarkMode ? '#334155' : '#E2E8F0'
            }]} activeOpacity={0.7} onPress={() => setShowBranchModal(true)}><Text style={[styles.branchSelectorText, {
                color: isDarkMode ? '#CBD5E1' : '#0F172A'
              }]} numberOfLines={1}>{selectedBranch}</Text><Ionicons name="chevron-down" size={15} color={isDarkMode ? '#94A3B8' : '#0F172A'} style={{
                marginLeft: 4
              }} /></TouchableOpacity></View><View ref={wrapperRef} onLayout={e => {
            const w = e.nativeEvent.layout.width;
            if (w > 0 && Math.abs(w - containerWidth) > 1) {
              setContainerWidth(w);
            }
          }} onWheel={handleWheel} style={[styles.utilitiesWrapper, Platform.OS === 'web' && {
            cursor: 'grab'
          }]}><ScrollView ref={utilityScrollRef} horizontal showsHorizontalScrollIndicator={false} scrollEventThrottle={16} onScroll={handleUtilityScroll} style={styles.utilitiesScrollView} contentContainerStyle={styles.utilitiesScrollContent}><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: GAP
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push({
                pathname: '/booking',
                params: {
                  tab: 'appointment'
                }
              }))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="calendar-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('personalSchedule')}</Text></TouchableOpacity><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: GAP
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push({
                pathname: '/booking',
                params: {
                  tab: 'service'
                }
              }))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="calendar-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('serviceSchedule')}</Text></TouchableOpacity><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: GAP
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push('/renewal-history'))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="newspaper-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('renewalHistory')}</Text></TouchableOpacity><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: GAP
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push('/community-classes'))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="layers-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('communityClassUtility')}</Text></TouchableOpacity><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: GAP
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push('/joined-classes'))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="people-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('joinedClassUtility')}</Text></TouchableOpacity><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: GAP
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push('/checkin-history'))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="bookmark-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('roomCheckinUtility')}</Text></TouchableOpacity><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: GAP
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push('/service-history'))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="body-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('serviceHistoryUtility')}</Text></TouchableOpacity><TouchableOpacity style={[styles.utilityItemDynamic, {
                width: buttonWidth,
                marginRight: 0
              }]} activeOpacity={0.7} draggable={false} onPress={() => handleUtilityPress(() => router.push('/vouchers'))}><View style={[styles.utilityIconBox, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                  borderColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} draggable={false}><Ionicons name="ticket-outline" size={26} color="#0088FF" /></View><Text numberOfLines={2} selectable={false} style={[styles.utilityItemText, {
                  width: buttonWidth + 8,
                  marginHorizontal: -4,
                  color: isDarkMode ? '#CBD5E1' : '#64748B'
                }]}>{t('discountCodeUtility')}</Text></TouchableOpacity></ScrollView></View><View style={styles.indicatorContainer}><TouchableOpacity activeOpacity={0.8} hitSlop={{
              top: 12,
              bottom: 12,
              left: 16,
              right: 16
            }} onPress={e => {
              const clickX = e.nativeEvent?.locationX ?? 0;
              if (clickX > 16) {
                goToPage(1);
              } else {
                goToPage(0);
              }
            }} style={[styles.indicatorTrack, {
              backgroundColor: isDarkMode ? '#334155' : '#E2E8F0'
            }]}><Animated.View style={[styles.indicatorSlime, {
                width: slimeWidth,
                transform: [{
                  translateX: slimeTranslateX
                }, {
                  scaleY: slimeScaleY
                }]
              }]} /></TouchableOpacity></View><View style={styles.tabsRow}><TouchableOpacity style={styles.tabButton} onPress={() => setActiveTab('HOI_VIEN')} activeOpacity={0.7}><Text style={[styles.tabButtonText, {
                color: activeTab === 'HOI_VIEN' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#0F172A'
              }]}>{t('memberPackages')}</Text>{activeTab === 'HOI_VIEN' && <View style={styles.tabActiveUnderline} />}</TouchableOpacity><TouchableOpacity style={styles.tabButton} onPress={() => setActiveTab('DICH_VU')} activeOpacity={0.7}><Text style={[styles.tabButtonText, {
                color: activeTab === 'DICH_VU' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#0F172A'
              }]}>{t('servicePackages')}</Text>{activeTab === 'DICH_VU' && <View style={styles.tabActiveUnderline} />}</TouchableOpacity></View><View style={styles.packageContentContainer}>{activeTab === 'HOI_VIEN' ? filteredMemberPackages.length > 0 ? <View style={styles.packageCardsGrid}>{filteredMemberPackages.map(pkg => <ScalePressable key={pkg.id} style={[styles.packageCardItem, {
                backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                borderColor: isDarkMode ? '#334155' : '#F1F5F9'
              }]} activeOpacity={0.85} activeScale={0.97} onPress={() => router.push({
                pathname: '/package-detail',
                params: {
                  id: pkg.id,
                  name: pkg.paramName,
                  price: pkg.price,
                  type: pkg.type,
                  duration: pkg.duration
                }
              })}><View style={styles.packageCardLogoBox}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.packageCardLogoImage, isDarkMode && {
                    filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.35))'
                  }]} resizeMode="contain" /></View><View style={[styles.cardDividerLine, {
                  backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} /><View style={styles.packageCardInfoBox}><Text style={[styles.packageCardName, {
                    color: isDarkMode ? '#CBD5E1' : '#0F172A'
                  }]} numberOfLines={1}>{pkg.name}</Text><Text style={[styles.packageCardPrice, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{pkg.price}</Text></View></ScalePressable>)}</View> : /* Trạng thái không tìm thấy gói tập hội viên */<View style={styles.emptyStateBox}><Text style={[styles.emptyStateText, {
                color: isDarkMode ? '#94A3B8' : '#4B5563'
              }]}>{t('noData')}</Text></View> : (/* Tab Gói Dịch Vụ: Hiển thị danh sách các gói PT được đồng bộ từ trang chủ /home */
            filteredServicePackages.length > 0 ? <View style={styles.packageCardsGrid}>{filteredServicePackages.map(pkg => <ScalePressable key={pkg.id} style={[styles.packageCardItem, {
                backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                borderColor: isDarkMode ? '#334155' : '#F1F5F9'
              }]} activeOpacity={0.85} activeScale={0.97} onPress={() => router.push({
                pathname: '/package-detail',
                params: {
                  id: pkg.id,
                  name: pkg.paramName,
                  price: pkg.price,
                  type: pkg.type,
                  duration: pkg.duration
                }
              })}><View style={styles.packageCardLogoBox}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.packageCardLogoImage, isDarkMode && {
                    filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.35))'
                  }]} resizeMode="contain" /></View><View style={[styles.cardDividerLine, {
                  backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
                }]} /><View style={styles.packageCardInfoBox}><Text style={[styles.packageCardName, {
                    color: isDarkMode ? '#CBD5E1' : '#0F172A'
                  }]} numberOfLines={1}>{pkg.name}</Text><Text style={[styles.packageCardPrice, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{pkg.price}</Text></View></ScalePressable>)}</View> : /* Trạng thái không tìm thấy gói dịch vụ */<View style={styles.emptyStateBox}><Text style={[styles.emptyStateText, {
                color: isDarkMode ? '#94A3B8' : '#4B5563'
              }]}>{t('noData')}</Text></View>)}</View></ScrollView><Modal visible={showBranchModal} transparent animationType="slide" onRequestClose={() => setShowBranchModal(false)}><TouchableWithoutFeedback onPress={() => setShowBranchModal(false)}><View style={styles.modalBackdrop}><TouchableWithoutFeedback onPress={e => e.stopPropagation()}><View style={[styles.bottomSheetContainer, {
                  backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
                }]}><View style={styles.sheetHandleBar} /><Text style={[styles.sheetTitle, {
                    color: isDarkMode ? '#F8FAFC' : '#0F172A'
                  }]}>{t('branchesTitle')}</Text><View style={[styles.sheetSearchBox, {
                    backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
                    borderColor: isDarkMode ? '#334155' : '#E2E8F0'
                  }]}><Ionicons name="search" size={18} color="#0088FF" style={{
                      marginRight: 8
                    }} /><TextInput style={[styles.sheetSearchInput, {
                      color: isDarkMode ? '#F8FAFC' : '#0F172A'
                    }]} placeholder={t('enterSearchContent')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={branchSearchText} onChangeText={setBranchSearchText} />{branchSearchText.length > 0 && <TouchableOpacity onPress={() => setBranchSearchText('')} activeOpacity={0.7}><Ionicons name="close-circle" size={16} color="#94A3B8" /></TouchableOpacity>}</View><ScrollView style={styles.sheetBranchScrollView} contentContainerStyle={styles.sheetBranchScrollContent} showsVerticalScrollIndicator>{filteredBranches.map(item => {
                      const isSelected = selectedBranch === item.name;
                      return <TouchableOpacity key={item.id} style={[styles.branchItemRow, {
                        borderBottomColor: isDarkMode ? '#334155' : '#F1F5F9',
                        backgroundColor: isSelected ? isDarkMode ? 'rgba(0, 136, 255, 0.12)' : 'rgba(0, 136, 255, 0.06)' : 'transparent'
                      }]} activeOpacity={0.7} onPress={() => {
                        setSelectedBranch(item.name);
                        setShowBranchModal(false);
                      }}><Ionicons name="location" size={22} color={isSelected ? '#0088FF' : isDarkMode ? '#64748B' : '#94A3B8'} style={styles.branchItemIcon} /><View style={styles.branchItemDetails}><Text style={[styles.branchItemName, {
                            color: isSelected ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A'
                          }]}>{item.name}</Text><Text style={[styles.branchItemPhone, {
                            color: isSelected ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'
                          }]}>{t('branchPhoneNumber')}{" "}{item.phone}</Text><Text style={[styles.branchItemAddress, {
                            color: isSelected ? '#0088FF' : isDarkMode ? '#64748B' : '#94A3B8'
                          }]}>{item.address}</Text></View></TouchableOpacity>;
                    })}</ScrollView></View></TouchableWithoutFeedback></View></TouchableWithoutFeedback></Modal></ScreenTransitionWrapper></View>
  );
}

// ==========================================
// BẢNG MÃ KIỂU DÁNG GIAO DIỆN (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  // 1. Đây là style cho khung nền toàn màn hình Tìm kiếm
  // 2. Cách code hoạt động: flex: 1 bao trọn toàn bộ chiều cao và chiều rộng màn hình thiết bị
  mainScreenContainer: {
    flex: 1
  },
  // 1. Đây là style cho thanh Header cố định trên cùng
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 56 nằm hoàn toàn dưới Dynamic Island, gap: 12
  fixedHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 12,
    gap: 12,
    zIndex: 20
  },
  // 1. Đây là style cho nút mũi tên quay lại (<)
  // 2. Cách code hoạt động: Kích thước 36x36, căn giữa icon mũi tên quay lại 24px
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là style cho khung tìm kiếm hình viên thuốc trên thanh Header
  // 2. Cách code hoạt động: flex: 1, height: 44, borderRadius: 22 bo tròn viên thuốc, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center'
  searchPillBox: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
      },
      default: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 4
        },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4
      }
    })
  },
  // 1. Đây là style cho icon kính lúp bên trái ô tìm kiếm
  // 2. Cách code hoạt động: marginRight: 8px tạo khoảng cách thông thoáng với ô nhập chữ
  searchIconLeft: {
    marginRight: 8
  },
  // 1. Đây là style cho TextInput tìm kiếm trên Header
  // 2. Cách code hoạt động: flex: 1, fontFamily: FONT_REGULAR, fontSize: 14, outlineStyle: 'none' chống viền xanh mặc định trên web
  headerSearchInput: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    outlineStyle: 'none'
  },
  // 1. Đây là style cho nút xóa nhanh từ khóa (✕)
  // 2. Cách code hoạt động: padding: 4px bên phải ô nhập để xóa nhanh nội dung tìm kiếm
  clearSearchBtn: {
    padding: 4,
    marginLeft: 6
  },
  // 1. Đây là style cho ScrollView chứa nội dung chính bên dưới
  // 2. Cách code hoạt động: flex: 1 cuộn dọc mượt mà
  contentScrollView: {
    flex: 1
  },
  // 1. Đây là style cho nội dung cuộn bên trong
  // 2. Cách code hoạt động: paddingBottom: 40 tạo khoảng đệm thoáng đãng ở đáy trang
  contentScrollInner: {
    paddingBottom: 40
  },
  // 1. Đây là style cho hàng tiêu đề Tiện ích và Nút chọn chi nhánh
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 8
  utilityHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8
  },
  // 1. Đây là style cho chữ "Tiện ích"
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 17, fontWeight: '600' thanh lịch
  utilityTitleText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 17,
    fontWeight: '600'
  },
  // 1. Đây là style cho nút chọn chi nhánh bên phải hàng Tiện ích
  // 2. Cách code hoạt động: maxWidth: '65%', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1
  branchSelectorBtn: {
    maxWidth: '65%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1
  },
  // 1. Đây là style cho tên chi nhánh hiển thị trên nút chọn
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 13, fontWeight: '600', numberOfLines={1}
  branchSelectorText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1
  },
  // 1. Đây là style cho khung bao dải 8 nút Tiện ích
  // 2. Cách code hoạt động: marginHorizontal: 16, marginTop: 12, overflow: 'hidden' che giấu hoàn toàn các nút chưa cuộn đến
  utilitiesWrapper: {
    marginHorizontal: 16,
    marginTop: 12,
    overflow: 'hidden'
  },
  // 1. Đây là style cho ScrollView cuộn ngang danh sách tiện ích
  // 2. Cách code hoạt động: flexDirection: 'row'
  utilitiesScrollView: {
    flexDirection: 'row'
  },
  // 1. Đây là style cho nội dung cuộn bên trong của ScrollView tiện ích
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 4
  utilitiesScrollContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4
  },
  // 1. Đây là style cho từng ô nút tiện ích động
  // 2. Cách code hoạt động: alignItems: 'center' căn giữa icon và nhãn chữ
  utilityItemDynamic: {
    alignItems: 'center'
  },
  // 1. Đây là style cho khung tròn/bo góc chứa icon tiện ích
  // 2. Cách code hoạt động: width: 50, height: 50, borderRadius: 16, justifyContent: 'center', alignItems: 'center', đổ bóng nhẹ nhàng
  utilityIconBox: {
    width: 50,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 10px rgba(0, 136, 255, 0.1)'
      },
      default: {
        shadowColor: '#0088FF',
        shadowOffset: {
          width: 0,
          height: 4
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3
      }
    })
  },
  // 1. Đây là style cho nhãn chữ dưới icon tiện ích
  // 2. Cách code hoạt động: fontSize: 11.5, textAlign: 'center', lineHeight: 15, fontFamily: FONT_MEDIUM, fontWeight: '500'
  utilityItemText: {
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 15,
    fontFamily: FONT_MEDIUM,
    fontWeight: '500',
    userSelect: 'none'
  },
  // 1. Đây là style cho khung chứa bộ chỉ báo cuộn rãnh trượt bên dưới hàng Tiện ích
  // 2. Cách code hoạt động: alignSelf: 'center', justifyContent: 'center', alignItems: 'center', marginTop: 8, marginBottom: 16
  indicatorContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16
  },
  // 1. Đây là style cho khung rãnh trượt (Track) của hiệu ứng Slime
  // 2. Cách code hoạt động: width: 32, height: 6, borderRadius: 999 bo tròn, overflow: 'hidden', position: 'relative'
  indicatorTrack: {
    width: 32,
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    position: 'relative'
  },
  // 1. Đây là style cho giọt Slime màu xanh dương (#0088FF)
  // 2. Cách code hoạt động: position: 'absolute', top: 0, left: 0, height: 6, borderRadius: 999, backgroundColor: '#0088FF'
  indicatorSlime: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#0088FF'
  },
  // 1. Đây là style cho hàng chứa 2 Tabs (Gói Hội Viên / Gói Dịch Vụ)
  // 2. Cách code hoạt động: flexDirection: 'row', gap: 24, paddingHorizontal: 16, marginTop: 4
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    paddingHorizontal: 16,
    marginTop: 4
  },
  // 1. Đây là style cho từng nút Tab
  // 2. Cách code hoạt động: paddingVertical: 6, position: 'relative'
  tabButton: {
    paddingVertical: 6,
    position: 'relative'
  },
  // 1. Đây là style cho chữ của Tab
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 16, fontWeight: '600'
  tabButtonText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 16,
    fontWeight: '600'
  },
  // 1. Đây là style cho gạch chân màu xanh dương dày 2.5px của Tab active
  // 2. Cách code hoạt động: height: 2.5, backgroundColor: '#0088FF', borderRadius: 2, marginTop: 4
  tabActiveUnderline: {
    height: 2.5,
    backgroundColor: '#0088FF',
    borderRadius: 2,
    marginTop: 4
  },
  // 1. Đây là style cho khung chứa nội dung thẻ gói tập
  // 2. Cách code hoạt động: paddingHorizontal: 16, marginTop: 14
  packageContentContainer: {
    paddingHorizontal: 16,
    marginTop: 14
  },
  // 1. Đây là style cho lưới 2 thẻ gói tập nằm trên 1 hàng ngang
  // 2. Cách code hoạt động: flexDirection: 'row', gap: 12
  packageCardsGrid: {
    flexDirection: 'row',
    gap: 12
  },
  // 1. Đây là style cho từng thẻ gói tập
  // 2. Cách code hoạt động: flex: 1, borderRadius: 16, padding: 14, borderWidth: 1, đổ bóng sang trọng
  packageCardItem: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
      },
      default: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 4
        },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4
      }
    })
  },
  // 1. Đây là style cho nửa trên thẻ gói chứa logo GAYS STATION
  // 2. Cách code hoạt động: height: 60, justifyContent: 'center', alignItems: 'center'
  packageCardLogoBox: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là style cho ảnh logo Gays Station trong thẻ
  // 2. Cách code hoạt động: width: 90, height: 38
  packageCardLogoImage: {
    width: 90,
    height: 38
  },
  // 1. Đây là style cho đường kẻ phân cách mảnh ngang thẻ gói
  // 2. Cách code hoạt động: height: 1, marginVertical: 8
  cardDividerLine: {
    height: 1,
    marginVertical: 8
  },
  // 1. Đây là style cho nửa dưới thẻ gói chứa tên và giá tiền
  // 2. Cách code hoạt động: alignItems: 'flex-start' căn trái nội dung
  packageCardInfoBox: {
    alignItems: 'flex-start'
  },
  // 1. Đây là style cho tên gói tập
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 15, fontWeight: '600'
  packageCardName: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 15,
    fontWeight: '600'
  },
  // 1. Đây là style cho giá tiền gói tập
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 17, fontWeight: '600', marginTop: 4
  packageCardPrice: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 17,
    fontWeight: '600',
    marginTop: 4
  },
  // 1. Đây là style cho trạng thái rỗng "Không có dữ liệu"
  // 2. Cách code hoạt động: alignItems: 'center', marginTop: 28 căn giữa dòng chữ
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28
  },
  // 1. Đây là style cho chữ "Không có dữ liệu"
  // 2. Cách code hoạt động: fontFamily: FONT_REGULAR, fontSize: 14.5, textAlign: 'center'
  emptyStateText: {
    fontFamily: FONT_REGULAR,
    fontSize: 14.5,
    textAlign: 'center'
  },
  // 1. Đây là style cho lớp nền mờ tối của Bottom Sheet Modal
  // 2. Cách code hoạt động: flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)', justifyContent: 'flex-end'
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end'
  },
  // 1. Đây là style cho khung Bottom Sheet bo góc tròn 24px phía trên
  // 2. Cách code hoạt động: height: '72%', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24
  bottomSheetContainer: {
    height: '72%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 24
  },
  // 1. Đây là style cho thanh gạt màu xanh dương ở đỉnh Bottom Sheet
  // 2. Cách code hoạt động: width: 44, height: 4, borderRadius: 2, backgroundColor: '#0088FF', alignSelf: 'center', marginBottom: 12
  sheetHandleBar: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0088FF',
    alignSelf: 'center',
    marginBottom: 12
  },
  // 1. Đây là style cho tiêu đề "Chi nhánh" căn giữa
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 17, fontWeight: '600', textAlign: 'center', marginBottom: 14
  sheetTitle: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 14
  },
  // 1. Đây là style cho ô tìm kiếm chi nhánh trong Modal
  // 2. Cách code hoạt động: height: 44, borderRadius: 22, borderWidth: 1, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 14
  sheetSearchBox: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14
  },
  // 1. Đây là style cho TextInput tìm kiếm chi nhánh
  // 2. Cách code hoạt động: flex: 1, fontFamily: FONT_REGULAR, fontSize: 14, outlineStyle: 'none'
  sheetSearchInput: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    outlineStyle: 'none'
  },
  // 1. Đây là style cho danh sách cuộn chi nhánh
  // 2. Cách code hoạt động: flex: 1 cuộn dọc mượt mà
  sheetBranchScrollView: {
    flex: 1
  },
  // 1. Đây là style cho nội dung cuộn bên trong danh sách chi nhánh
  // 2. Cách code hoạt động: paddingBottom: 20
  sheetBranchScrollContent: {
    paddingBottom: 20
  },
  // 1. Đây là style cho từng hàng chi nhánh
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, paddingHorizontal: 8, borderRadius: 10, borderBottomWidth: 1
  branchItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderBottomWidth: 1
  },
  // 1. Đây là style cho icon map-pin vị trí bên trái
  // 2. Cách code hoạt động: marginRight: 12, marginTop: 2
  branchItemIcon: {
    marginRight: 12,
    marginTop: 2
  },
  // 1. Đây là style cho cột chứa 3 dòng thông tin chi nhánh
  // 2. Cách code hoạt động: flex: 1
  branchItemDetails: {
    flex: 1
  },
  // 1. Đây là style cho dòng 1: Tên chi nhánh
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 15, fontWeight: '600'
  branchItemName: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 15,
    fontWeight: '600'
  },
  // 1. Đây là style cho dòng 2: Số điện thoại hotline
  // 2. Cách code hoạt động: fontFamily: FONT_REGULAR, fontSize: 13, marginTop: 2
  branchItemPhone: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    marginTop: 2
  },
  // 1. Đây là style cho dòng 3: Địa chỉ chi tiết
  // 2. Cách code hoạt động: fontFamily: FONT_REGULAR, fontSize: 12.5, marginTop: 2
  branchItemAddress: {
    fontFamily: FONT_REGULAR,
    fontSize: 12.5,
    marginTop: 2
  }
});
