// 1. Đây là code để import các hook cốt lõi từ thư viện React (bao gồm cả useMemo)
// 2. Cách code hoạt động: Cung cấp useState, useEffect, useRef, useMemo, useCallback để quản lý trạng thái và tối ưu hiệu năng lọc danh sách mà không gây lỗi ReferenceError
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
  Animated,
  Modal,
  Dimensions,
  useWindowDimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện và Ngôn ngữ từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ với trang Tài khoản
import { useApp } from '../context/AppContext';
// 1. Đây là code để nạp thành phần phản hồi chạm nảy đàn hồi (ScalePressable) và Wrapper chuyển cảnh mượt mà 60FPS
// 2. Cách code hoạt động: Co nhỏ scale(0.96) khi bấm và bung lại scale(1.0) khi thả; chuyển cảnh Cross-fade 150ms mượt mà
import ScalePressable from '../components/ScalePressable';
import ScreenTransitionWrapper from '../components/ScreenTransitionWrapper';
import { safeNavigate } from '../utils/navigation';
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans cao cấp
// 2. Cách code hoạt động: Tải các bộ font Regular (400), Medium (500), SemiBold (600), Bold (700) từ thư viện Expo Google Fonts
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold
} from '@expo-google-fonts/plus-jakarta-sans';

// 1. Đây là code để định cấu hình các font family linh hoạt cho từng nền tảng (Web & Mobile)
// 2. Cách code hoạt động: Sử dụng Platform.select để trên nền tảng Web ưu tiên bộ font 'Plus Jakarta Sans' và 'Inter' cao cấp, 
//    đồng thời trên Mobile kết nối trực tiếp với tên phông chữ đã được đăng ký từ Google Fonts.
const FONT_REGULAR = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_400Regular',
});

const FONT_MEDIUM = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_500Medium',
});

const FONT_SEMIBOLD = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_600SemiBold',
});

const FONT_BOLD = Platform.select({
  web: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  default: 'PlusJakartaSans_700Bold',
});

// 1. Đây là code để khởi tạo danh sách 16 chi nhánh câu lạc bộ Gays Station
// 2. Cách code hoạt động: Chứa danh sách đầy đủ 16 chi nhánh chính thức kèm số điện thoại hotline 0889555569 và địa chỉ thực tế chuẩn hóa
const BRANCHES_DATA = [
  { id: 'br-1', name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12', phone: '0889555569', address: '342 Tô Ký, Tân Chánh Hiệp, Quận 12, TP.HCM' },
  { id: 'br-2', name: 'Gays Station 121B Đông Hưng Thuận Quận 12', phone: '0889555569', address: '121B Đông Hưng Thuận 02, Đông Hưng Thuận, Quận 12, TP.HCM' },
  { id: 'br-3', name: 'Gays Station 01 Thái Thị Nhạn Tân Bình', phone: '0889555569', address: '01 Thái Thị Nhạn, Phường 10, Tân Bình, TP.HCM' },
  { id: 'br-4', name: 'Gays Station 165 Ung Văn Khiêm Bình Thạnh', phone: '0889555569', address: '165 Ung Văn Khiêm, Phường 25, Bình Thạnh, TP.HCM' },
  { id: 'br-5', name: 'Gays Station 135-137 Hiệp Bình Thủ Đức', phone: '0889555569', address: '135-137 Hiệp Bình, Hiệp Bình Chánh, Thủ Đức, TP.HCM' },
  { id: 'br-6', name: 'Gays Station 395 An Dương Vương Quận 6', phone: '0889555569', address: '395 An Dương Vương, Phường 10, Quận 6, TP.HCM' },
  { id: 'br-7', name: 'Gays Station 9 Phan Huy Ôn Bình Thạnh', phone: '0889555569', address: '9 Phan Huy Ôn, Phường 19, Bình Thạnh, TP.HCM' },
  { id: 'br-8', name: 'Gays Station 262 Đường Quảng Hàm Gò Vấp', phone: '0889555569', address: '262 Dương Quảng Hàm, Phường 5, Gò Vấp, TP.HCM' },
  { id: 'br-9', name: 'Gays Station 58 Kênh Tân Hóa Tân Phú', phone: '0889555569', address: '58 Kênh Tân Hóa, P.Phú Trung, Q.Tân Phú, TP.HCM' },
  { id: 'br-10', name: 'Gays Station 56 Dân Chủ Thủ Đức', phone: '0889555569', address: '56 Dân Chủ, Bình Thọ, Thủ Đức, TP.HCM' },
  { id: 'br-11', name: 'Gays Station 66 Lê Lợi Gò Vấp', phone: '0889555569', address: '66 Lê Lợi, Phường 4, Gò Vấp, TP.HCM' },
  { id: 'br-12', name: 'Gays Station 64 Hoàng Hoa Thám Bình Thạnh', phone: '0889555569', address: '64 Hoàng Hoa Thám, Phường 7, Bình Thạnh, TP.HCM' },
  { id: 'br-13', name: 'Gays Station 770 Quang Trung Gò Vấp', phone: '0889555569', address: '770 Quang Trung, Phường 8, Gò Vấp, TP.HCM' },
  { id: 'br-14', name: 'Gays Station 70 Nguyễn Văn Lượng Gò Vấp', phone: '0889555569', address: '70 Nguyễn Văn Lượng, Phường 17, Gò Vấp, TP.HCM' },
  { id: 'br-15', name: 'Gays Station 86 Nguyễn Quý Anh Tân Phú', phone: '0889555569', address: '86 Nguyễn Quý Anh, Tân Sơn Nhì, Tân Phú, TP.HCM' },
  { id: 'br-16', name: 'Gays Station 111 Nguyễn Thị Kiểu Quận 12', phone: '0889555569', address: '111 Nguyễn Thị Kiểu, Thới An, Quận 12, TP.HCM' },
];

export default function HomeScreen() {
  // 1. Đây là code để khai báo hook useApp và các biến giao diện, ngôn ngữ, chi nhánh, dữ liệu cơ sở dữ liệu
  // 2. Cách code hoạt động: Đặt khai báo const { isDarkMode, currentLang, colors, t, selectedBranch, setSelectedBranch, mockDb } = useApp() lên hàng đầu tiên ngay sau khi mở hàm component HomeScreen
  const { isDarkMode, currentLang, colors, t, selectedBranch, setSelectedBranch, mockDb, userProfile, unreadNotificationCount } = useApp();

  // Đây là code để chuẩn hóa và đồng bộ danh sách gói tập, hợp đồng, hạng thẻ và dịch vụ Add-on đang hoạt động từ MySQL
  // Cách code hoạt động: Đọc từ mockDb.packages, mockDb.contracts, userProfile.currentMembership và mockDb.memberAddons; định dạng đơn giá dấu chấm phân cách nghìn
  const formatVndDot = (val, fallback) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return fallback;
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };
  const dbPackagesList = Array.isArray(mockDb?.packages) ? mockDb.packages : [];
  const resolveHomePkg = (ids, kw, fallback, preferredType) => {
    const poolByType = preferredType
      ? dbPackagesList.filter(p => p.type === preferredType || String(p.category || '').toUpperCase() === (preferredType === 'service' ? 'PT' : 'MEMBERSHIP'))
      : dbPackagesList;
    const found =
      poolByType.find(p => ids.includes(String(p.id))) ||
      poolByType.find(p => String(p.name || '').toLowerCase().includes(kw)) ||
      dbPackagesList.find(p => ids.includes(String(p.id)));
    const durationVal = found?.duration || (found?.durationDays ? `${found.durationDays} ngày` : (found?.sessions ? `${found.sessions} buổi` : fallback.duration));
    return {
      id: found?.id || fallback.id,
      name: found?.name || fallback.name,
      price: formatVndDot(found?.price, fallback.price),
      type: found?.type || fallback.type,
      duration: durationVal,
    };
  };
  const pkg1Month = resolveHomePkg(['pkg-1', 'month_1'], '1 tháng', { id: 'month_1', name: 'Gói 1 tháng', price: '320.000', type: 'HOI_VIEN', duration: '1 tháng' }, 'membership');
  const pkg3Plus1 = resolveHomePkg(['pkg-2', 'month_3_plus_1'], '3+1', { id: 'month_3_plus_1', name: 'Gói 3 + 1 tháng', price: '960.000', type: 'HOI_VIEN', duration: '4 tháng' }, 'membership');
  const pkgPt3 = resolveHomePkg(['pkg-5', 'pt_3'], '3 buổi', { id: 'pt_3', name: 'Gói PT 3 buổi', price: '900.000', type: 'DICH_VU', duration: '3 buổi' }, 'service');
  const pkgPt12 = resolveHomePkg(['pkg-6', 'pt_12'], '12 buổi', { id: 'pt_12', name: 'Gói PT 12 buổi', price: '4.200.000', type: 'DICH_VU', duration: '12 buổi' }, 'service');
  const dbContractsList = Array.isArray(mockDb?.contracts) ? mockDb.contracts : [];
  const activeMemberContract = dbContractsList.find(c => c.type === 'HOI_VIEN' || c.type === 'membership') || null;
  const activeServiceContract = dbContractsList.find(c => c.type === 'DICH_VU' || c.type === 'service') || null;
  const activeMemberAddons = (
    Array.isArray(mockDb?.memberAddons) && mockDb.memberAddons.length > 0
      ? mockDb.memberAddons
      : (Array.isArray(userProfile?.memberAddons) ? userProfile.memberAddons : [])
  ).filter(a => a && a.status === 'ACTIVE');
  const activeTierLabel = userProfile?.currentMembership?.tierLabel || activeMemberContract?.tierLabel || '';
  const activeMemberFullName = userProfile?.fullName || activeMemberContract?.memberName || '';

  // 1. Đây là code để kích hoạt tải phông chữ Plus Jakarta Sans trong React Native
  // 2. Cách code hoạt động: useFonts tải bất đồng bộ các tệp font; khi hoàn tất, biến fontsLoaded sẽ chuyển thành true
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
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

  // ==========================================
  // KHAI BÁO CÁC BIẾN TRẠNG THÁI (STATE)
  // ==========================================

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý đóng/mở khối Hợp đồng hội viên
  // 2. Cách code hoạt động: Mặc định là true (mở rộng hiển thị). Khi người dùng nhấn vào nút tiêu đề hoặc icon mũi tên, 
  //    hàm setIsContractExpanded sẽ đảo ngược giá trị (true <-> false) để ẩn hoặc hiện thẻ thông tin gói bên dưới.
  const [isContractExpanded, setIsContractExpanded] = useState(true);

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý loại hợp đồng đang hiển thị ('HOI_VIEN' hoặc 'DICH_VU')
  // 2. Cách code hoạt động: Mặc định là 'HOI_VIEN' (Hợp đồng hội viên). Khi người dùng chọn "Hợp đồng dịch vụ" trong Bottom Sheet, state sẽ chuyển sang 'DICH_VU' để cập nhật dữ liệu thẻ sang gói PT 3 buổi.
  const [contractType, setContractType] = useState('HOI_VIEN');

  // 1. Đây là code để khai báo biến trạng thái (State) ẩn/hiện Bottom Sheet chọn loại hợp đồng
  // 2. Cách code hoạt động: Mặc định là false (ẩn). Khi người dùng bấm vào cụm tiêu đề hợp đồng, hàm setShowContractTypeModal(true) sẽ kích hoạt hiển thị Modal trượt từ đáy màn hình lên, đồng thời đổi mũi tên xoay lên (^).
  const [showContractTypeModal, setShowContractTypeModal] = useState(false);

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý Tab gói đang được chọn (Gói Hội Viên / Gói Dịch Vụ)
  // 2. Cách code hoạt động: Lưu trữ tên tab hiện tại ('HOI_VIEN' hoặc 'DICH_VU'). Khi người dùng bấm vào tab nào, 
  //    state packageTab sẽ cập nhật giá trị tương ứng để kích hoạt kiểu dáng active cho tab đó.
  const [packageTab, setPackageTab] = useState('HOI_VIEN');

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý ẩn/hiện Bottom Sheet chọn Chi nhánh
  // 2. Cách code hoạt động: Khi người dùng bấm vào tên chi nhánh ở hàng Tiện ích, setShowBranchModal(true) mở Modal
  const [showBranchModal, setShowBranchModal] = useState(false);

  // 1. Đây là code để khai báo biến trạng thái (State) tìm kiếm chi nhánh trong Modal
  // 2. Cách code hoạt động: Lưu trữ nội dung người dùng gõ vào ô tìm kiếm chi nhánh trên trang chủ
  const [branchSearchText, setBranchSearchText] = useState('');

  // 1. Đây là code để lấy danh sách đầy đủ 16 chi nhánh từ AppContext (mockDb.branches) hoặc BRANCHES_DATA
  // 2. Cách code hoạt động: Ưu tiên dữ liệu đồng bộ thời gian thực từ MySQL XAMPP và mockDb
  const allBranches = useMemo(() => {
    if (mockDb?.branches && mockDb.branches.length > 0) {
      return mockDb.branches.map((b, idx) => ({
        id: b.id || `br-${idx + 1}`,
        name: b.name,
        phone: b.phone || '0889555569',
        address: b.address || b.name,
      }));
    }
    return BRANCHES_DATA;
  }, [mockDb?.branches]);

  // 1. Đây là code để lọc danh sách chi nhánh trong Modal theo từ khóa tìm kiếm
  // 2. Cách code hoạt động: Đối chiếu từ khóa với tên chi nhánh, địa chỉ hoặc số điện thoại theo thời gian thực
  const filteredBranches = useMemo(() => {
    const q = branchSearchText.trim().toLowerCase();
    if (!q) return allBranches;
    return allBranches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.address && b.address.toLowerCase().includes(q)) ||
        (b.phone && b.phone.includes(q))
    );
  }, [branchSearchText, allBranches]);

  // 1. Đây là code để khai báo biến trạng thái (State) lưu nội dung tìm kiếm
  // 2. Cách code hoạt động: Nhận giá trị nhập vào từ ô tìm kiếm để người dùng có thể gõ nội dung cần tra cứu.
  const [searchKeyword, setSearchKeyword] = useState('');

  // 1. Đây là code để khai báo biến trạng thái (State) luân chuyển placeholder trên thanh tìm kiếm
  // 2. Cách code hoạt động: 0 tương ứng "Theo dõi tập luyện", 1 tương ứng "Ngày hôm nay của bạn thế nào!"
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  // 1. Đây là code để tạo hiệu ứng mờ dần (Fade Animation) khi luân chuyển placeholder
  // 2. Cách code hoạt động: Quản lý độ mờ đục opacity từ 1 -> 0 -> 1 khi chuyển đổi nội dung
  const placeholderOpacityAnim = useRef(new Animated.Value(1)).current;

  // 1. Đây là code để luân chuyển dòng chữ placeholder tự động trên thanh tìm kiếm Trang chủ
  // 2. Cách code hoạt động: Sử dụng setInterval định kỳ 3.5 giây luân phiên giữa 2 nội dung kết hợp Animated.sequence làm mờ và hiện chữ mượt mà
  useEffect(() => {
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(placeholderOpacityAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: Platform.OS !== 'web' ? true : false,
        }),
        Animated.timing(placeholderOpacityAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: Platform.OS !== 'web' ? true : false,
        }),
      ]).start();

      setTimeout(() => {
        setPlaceholderIndex((prev) => (prev === 0 ? 1 : 0));
      }, 250);
    }, 3500);

    return () => clearInterval(interval);
  }, [placeholderOpacityAnim]);

  // 1. Đây là code để lấy nội dung placeholder hiện tại dựa vào ngôn ngữ đang chọn
  // 2. Cách code hoạt động: placeholderIndex = 0 lấy t('searchPlaceholder'), placeholderIndex = 1 lấy t('searchPlaceholderAlt')
  const currentPlaceholder = placeholderIndex === 0 ? t('searchPlaceholder') : t('searchPlaceholderAlt');

  // 1. Đây là code để tham chiếu tới ScrollView ngang của khối Tiện ích
  // 2. Cách code hoạt động: Gắn ref={utilityScrollRef} để điều khiển cuộn scrollTo({ x: ..., animated: false }) khi kéo chuột hoặc bấm nút chỉ báo
  const utilityScrollRef = useRef(null);

  // 1. Đây là code để tham chiếu tới thẻ View bao ngoài hàng Tiện ích
  // 2. Cách code hoạt động: Gắn ref={wrapperRef} để đăng ký bắt sự kiện pointerdown ở giai đoạn Capture (capture: true) trên Web trước khi TouchableOpacity can thiệp
  const wrapperRef = useRef(null);

  // 1. Đây là code để lưu trữ chiều rộng thực tế của khung chứa Tiện ích
  // 2. Cách code hoạt động: Nhận giá trị width từ sự kiện onLayout; dùng để tính toán kích thước buttonWidth = (effectiveW - 4 * GAP) / 5 đảm bảo vừa khít 5 nút, không thừa hay lòi nút thứ 6
  const [containerWidth, setContainerWidth] = useState(0);

  // 1. Đây là code tối ưu kéo chuột 60FPS: Lưu trữ toàn bộ tọa độ kéo trong useRef và Animated.Value (Tuyệt đối KHÔNG gọi useState trong lúc kéo)
  // 2. Cách code hoạt động:
  //    - scrollXAnim: Quản lý giá trị Animated.Value(0) điều khiển giọt Slime trực tiếp qua requestAnimationFrame và Animated.spring;
  //    - currentScrollX: Lưu vị trí cuộn x thực tế dạng số nguyên, không gây re-render component;
  //    - velocityRef, lastMouseXRef, lastMoveTimeRef: Theo dõi vận tốc kéo chuột để tạo hiệu ứng quán tính trượt nhẹ (momentum glide) kiểu iOS;
  //    - rafIdRef & momentumRafRef: Điều phối các khung hình render mượt mà 60fps mà không làm nghẽn trình duyệt.
  const scrollXAnim = useRef(new Animated.Value(0)).current;
  const scrollX = scrollXAnim;
  const currentScrollX = useRef(0);
  const currentScrollXRef = currentScrollX;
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
  // 2. Cách code hoạt động: GAP cố định là 8px; buttonWidth = (effectiveW - 32) / 5. Đúng 5 nút đầu tiên sẽ lấp đầy 100% chiều rộng khung nhìn; nút thứ 6 nằm ngoài mép phải bị overflow: 'hidden' che hoàn toàn; slideDistance = 3 * (buttonWidth + GAP) là khoảng trượt chính xác để hiển thị từ nút 4 đến nút 8
  const GAP = 8;
  const fallbackW = Dimensions.get('window').width - 36;
  const effectiveW = containerWidth > 0 ? containerWidth : fallbackW;
  const buttonWidth = (effectiveW - 4 * GAP) / 5;
  const slideDistance = 3 * (buttonWidth + GAP);
  const slideDistanceRef = useRef(slideDistance);
  slideDistanceRef.current = slideDistance;

  // 1. Đây là code cấu hình "Hiệu ứng Slime" (Liquid / Gooey Stretch Effect) cho giọt nước màu xanh dương (#0088FF)
  // 2. Cách code hoạt động:
  //    - Kết nối trực tiếp với scrollXAnim qua các hàm interpolate:
  //      + Chiều rộng (width): inputRange: [0, maxScrollX * 0.5, maxScrollX] -> outputRange: [12, 24, 12], extrapolate: 'clamp' (ở 2 đầu rộng 12px, khi trườn ở khoảng giữa dãn dài gấp đôi thành 24px);
  //      + Vị trí ngang (translateX): inputRange: [0, maxScrollX * 0.5, maxScrollX] -> outputRange: [0, 4, 20], extrapolate: 'clamp' (đầu trái ở 0px, ở giữa dịch sang translateX = 4px giữ giọt Slime nằm chính giữa rãnh 32px, đầu phải chạm mép translateX = 20px sao cho 20 + 12 = 32px);
  //      + Độ ép dọc (scaleY): inputRange: [0, maxScrollX * 0.5, maxScrollX] -> outputRange: [1, 0.85, 1], extrapolate: 'clamp' (khi kéo dài ở giữa thì hơi ép dẹp chiều cao xuống 0.85 tạo cảm giác chất lỏng Slime đang trườn đi);
  //    - Kết hợp cùng Animated.spring (stiffness: 180, damping: 18, mass: 0.6) tạo độ nảy đàn hồi (jelly bounce) cực kỳ mượt mắt khi dừng kéo hoặc đổi hướng đột ngột.
  const maxScrollX = slideDistance > 0 ? slideDistance : 200;

  const slimeWidth = scrollXAnim.interpolate({
    inputRange: [0, maxScrollX * 0.5, maxScrollX],
    outputRange: [12, 24, 12],
    extrapolate: 'clamp',
  });

  const slimeTranslateX = scrollXAnim.interpolate({
    inputRange: [0, maxScrollX * 0.5, maxScrollX],
    outputRange: [0, 4, 20],
    extrapolate: 'clamp',
  });

  const slimeScaleY = scrollXAnim.interpolate({
    inputRange: [0, maxScrollX * 0.5, maxScrollX],
    outputRange: [1, 0.85, 1],
    extrapolate: 'clamp',
  });

  // 1. Đây là code để thực hiện cuộn ngang đồng bộ và kích hoạt hiệu ứng đàn hồi Animated.spring cho giọt Slime
  // 2. Cách code hoạt động:
  //    - Cập nhật currentScrollX.current = targetX lưu vị trí cuộn hiện tại trong useRef mà không gây re-render component;
  //    - Kích hoạt Animated.spring với cấu hình stiffness: 180, damping: 18, mass: 0.6, useNativeDriver: false để giọt Slime có độ nảy đàn hồi (jelly bounce) tự nhiên khi lướt, đổi hướng hoặc dừng lại;
  //    - Đồng thời gọi utilityScrollRef.current?.scrollTo({ x: targetX, animated: false }) và gán trực tiếp node.scrollLeft = targetX trên Web để cuộn tức thì 60fps.
  const scrollToX = (targetX, animated = false) => {
    currentScrollX.current = targetX;
    Animated.spring(scrollXAnim, {
      toValue: targetX,
      stiffness: 180,
      damping: 18,
      mass: 0.6,
      useNativeDriver: false,
    }).start();
    if (utilityScrollRef.current) {
      if (typeof utilityScrollRef.current.scrollTo === 'function') {
        utilityScrollRef.current.scrollTo({ x: targetX, animated });
      }
      const node = typeof utilityScrollRef.current.getScrollableNode === 'function'
        ? utilityScrollRef.current.getScrollableNode()
        : utilityScrollRef.current;
      if (node && node.scrollLeft !== undefined) {
        node.scrollLeft = targetX;
      }
    }
  };

  // 1. Đây là code để chuyển đổi dứt khoát giữa Trang 1 (nút 1->5) và Trang 2 (nút 4->8)
  // 2. Cách code hoạt động: Nhận index 0 (trang đầu) hoặc 1 (trang sau); nếu là 0 thì cuộn về x = 0; nếu là 1 thì cuộn sang x = slideDistanceRef.current đúng bằng 3 ô nút; gọi scrollToX(targetX, false) kích hoạt hiệu ứng đàn hồi Animated.spring
  const goToPage = (pageIndex) => {
    const targetX = pageIndex === 0 ? 0 : slideDistanceRef.current;
    scrollToX(targetX, false);
  };

  // 1. Đây là code để xử lý sự kiện lăn chuột hoặc vuốt Trackpad trên khung Tiện ích
  // 2. Cách code hoạt động: Bắt sự kiện onWheel; lấy độ lệch deltaX (vuốt ngang trackpad) hoặc deltaY (lăn chuột); nếu cuộn sang phải (delta > 15) thì chuyển sang Trang 2; nếu cuộn sang trái (delta < -15) thì chuyển về Trang 1
  const handleWheel = (e) => {
    const deltaX = e.nativeEvent?.deltaX ?? e.deltaX ?? 0;
    const deltaY = e.nativeEvent?.deltaY ?? e.deltaY ?? 0;
    const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
    if (delta > 15) {
      goToPage(1);
    } else if (delta < -15) {
      goToPage(0);
    }
  };

  // 1. Đây là code tối ưu kéo chuột 60FPS không gây re-render và tạo quán tính trượt nhẹ (momentum glide) kiểu iOS
  // 2. Cách code hoạt động:
  //    - Tuyệt đối KHÔNG gọi useState (không re-render) trong suốt quá trình kéo chuột;
  //    - Bắt sự kiện kéo chuột cấp cha ở giai đoạn Capture (capture: true);
  //    - Dùng requestAnimationFrame để gom và điều phối lệnh cuộn scrollToX, chống nghẽn luồng xử lý của trình duyệt;
  //    - Theo dõi vận tốc kéo chuột (velocityRef); khi người dùng vẩy chuột rồi nhả tay (onPointerUp), kích hoạt vòng lặp quán tính momentum (hệ số ma sát suy giảm 0.88/frame) giúp danh sách lướt êm ái tự nhiên như trên thiết bị iOS;
  //    - Thay đổi trạng thái con trỏ 'grab' / 'grabbing' trực tiếp qua DOM element (el.style.cursor) thay vì dùng React state.
  useEffect(() => {
    if (Platform.OS === 'web') {
      const el = wrapperRef.current?.nodeType
        ? wrapperRef.current
        : (wrapperRef.current?.element || wrapperRef.current);
      if (!el || typeof el.addEventListener !== 'function') return;

      const onPointerDown = (e) => {
        const button = e.button ?? e.nativeEvent?.button;
        if (button !== undefined && button !== 0) return;

        // Hủy quán tính trượt và RAF đang chờ nếu người dùng chạm/nhấn chuột lại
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

        // Xóa sạch mọi vùng bôi xanh văn bản hiện tại của trình duyệt
        if (typeof window !== 'undefined' && window.getSelection) {
          try {
            window.getSelection()?.removeAllRanges();
          } catch (err) { }
        }
      };

      const onMouseDown = (e) => {
        const button = e.button ?? e.nativeEvent?.button;
        if (button === 0) {
          // Ngăn chặn sự kiện bôi xanh (selection highlight) mặc định của trình duyệt ngay khi nhấn giữ chuột
          e.preventDefault?.();
          if (typeof window !== 'undefined' && window.getSelection) {
            try {
              window.getSelection()?.removeAllRanges();
            } catch (err) { }
          }
        }
      };

      const onPointerMove = (e) => {
        const buttons = e.nativeEvent?.buttons ?? e.buttons;
        if (!isDraggingRef.current) return;
        if (buttons !== 1) {
          onPointerUp();
          return;
        }

        const clientX = e.clientX ?? e.pageX ?? 0;
        const deltaX = startMouseX.current - clientX;
        deltaXRef.current = deltaX;

        // Đo vận tốc di chuyển thời gian thực để tạo quán tính vẩy chuột
        const now = performance.now();
        const dt = now - lastMoveTimeRef.current;
        if (dt > 8) {
          const vx = (lastMouseXRef.current - clientX) / dt; // px/ms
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

          // Tối ưu 60FPS mượt mà: Chỉ chạy qua requestAnimationFrame, tuyệt đối không gọi setState
          if (!rafIdRef.current) {
            rafIdRef.current = requestAnimationFrame(() => {
              rafIdRef.current = null;
              scrollToX(targetScrollXRef.current, false);
            });
          }
        }
      };

      // 1. Đây là code xử lý khi người dùng thả chuột (onPointerUp) kèm quán tính trượt nhẹ (momentum glide)
      // 2. Cách code hoạt động:
      //    - Đặt isDraggingRef.current = false và trả lại con trỏ 'grab';
      //    - Nếu người dùng vẩy chuột nhanh (|velocity| > 0.12), kích hoạt requestAnimationFrame momentum với ma sát suy giảm 0.88;
      //    - Khi dừng lại, danh sách giữ nguyên chính xác vị trí thả tay mà không bị nhảy trang hay giật nảy.
      const onPointerUp = () => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;

        if (el) el.style.cursor = 'grab';

        if (rafIdRef.current) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }

        // Quán tính trượt nhẹ (momentum glide) kiểu iOS khi vẩy chuột
        if (hasMovedRef.current && Math.abs(velocityRef.current) > 0.12) {
          const maxScrollX = slideDistanceRef.current || 200;
          let vx = velocityRef.current * 260; // quy đổi vận tốc px/giây
          vx = Math.max(-1000, Math.min(1000, vx)); // giới hạn biên độ quán tính
          let lastT = performance.now();

          const momentumStep = () => {
            const now = performance.now();
            const deltaSec = Math.min((now - lastT) / 1000, 0.05);
            lastT = now;

            // Hệ số ma sát suy giảm 0.88 cho mỗi khung hình 60Hz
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

      const onWheelNative = (e) => {
        const deltaX = e.deltaX ?? 0;
        const deltaY = e.deltaY ?? 0;
        const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
        if (delta > 15) {
          goToPage(1);
        } else if (delta < -15) {
          goToPage(0);
        }
      };

      const preventDrag = (e) => e.preventDefault?.();

      el.addEventListener('pointerdown', onPointerDown, { capture: true });
      el.addEventListener('mousedown', onMouseDown, { capture: true });
      el.addEventListener('dragstart', preventDrag, { capture: true });

      window.addEventListener('pointermove', onPointerMove, { capture: true });
      window.addEventListener('mousemove', onPointerMove, { capture: true });
      window.addEventListener('pointerup', onPointerUp, { capture: true });
      window.addEventListener('mouseup', onPointerUp, { capture: true });
      window.addEventListener('pointercancel', onPointerUp, { capture: true });
      window.addEventListener('touchend', onPointerUp, { capture: true });
      window.addEventListener('blur', onPointerUp);
      document.addEventListener('mouseleave', onPointerUp);
      document.addEventListener('mouseup', onPointerUp, { capture: true });
      el.addEventListener('wheel', onWheelNative, { passive: true });

      return () => {
        if (momentumRafRef.current) cancelAnimationFrame(momentumRafRef.current);
        if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);

        el.removeEventListener('pointerdown', onPointerDown, { capture: true });
        el.removeEventListener('mousedown', onMouseDown, { capture: true });
        el.removeEventListener('dragstart', preventDrag, { capture: true });

        window.removeEventListener('pointermove', onPointerMove, { capture: true });
        window.removeEventListener('mousemove', onPointerMove, { capture: true });
        window.removeEventListener('pointerup', onPointerUp, { capture: true });
        window.removeEventListener('mouseup', onPointerUp, { capture: true });
        window.removeEventListener('pointercancel', onPointerUp, { capture: true });
        window.removeEventListener('touchend', onPointerUp, { capture: true });
        window.removeEventListener('blur', onPointerUp);
        document.removeEventListener('mouseleave', onPointerUp);
        document.removeEventListener('mouseup', onPointerUp, { capture: true });
        el.removeEventListener('wheel', onWheelNative);
      };
    }
  }, [containerWidth]);

  // 1. Đây là code để xử lý sự kiện cuộn ngang (onScroll) của thanh Tiện ích với độ mượt 60fps
  // 2. Cách code hoạt động:
  //    - Luôn cập nhật currentScrollX.current = offsetX;
  //    - Tuyệt đối KHÔNG gọi useState (không re-render) trong suốt quá trình cuộn;
  //    - Kích hoạt Animated.spring(scrollXAnim, ...) đồng bộ giọt Slime đàn hồi theo vị trí cuộn thực tế.
  const handleUtilityScroll = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    currentScrollX.current = offsetX;
    Animated.spring(scrollXAnim, {
      toValue: offsetX,
      stiffness: 180,
      damping: 18,
      mass: 0.6,
      useNativeDriver: false,
    }).start();
  };

  // 1. Đây là code để xử lý khi người dùng nhấn vào nút tiện ích
  // 2. Cách code hoạt động: Kiểm tra cờ hasMovedRef; nếu người dùng vừa thực hiện thao tác kéo trượt (>5px) thì chặn không kích hoạt chuyển trang; nếu chỉ là click nhẹ (<5px) thì thực thi hành động điều hướng bình thường
  const handleUtilityPress = (callback) => {
    if (hasMovedRef.current) return;
    if (callback) callback();
  };

  // 1. Đây là code để xác định tab đang kích hoạt (active) trên thanh Bottom Navigation Bar
  // 2. Cách code hoạt động: Sử dụng pathname từ usePathname(), tại màn hình /home bắt buộc tab thứ 1 'home' (Trang chủ) luôn sáng xanh #0088FF, 4 tab còn lại màu xám dịu Inactive, loại bỏ hoàn toàn việc thay đổi state nội bộ gây lệch tab
  const pathname = usePathname();
  const activeTab = 'home';

  // 1. Đây là code khai báo các biến trạng thái (State), giá trị hoạt ảnh Animated và tham chiếu (Refs) quản lý Carousel 5 Banner
  // 2. Cách code hoạt động:
  //    - bannerAnimX: Animated.Value quản lý trực tiếp tọa độ translateX của dải 5 banner, cho phép kéo 1:1 theo chuột và snap mượt 60FPS;
  //    - currentBannerIndex: Lưu chỉ số slide hiện tại (0 -> 4) để cập nhật trạng thái;
  //    - currentBannerIndexRef: Tham chiếu chỉ số slide phục vụ việc tính toán tức thời trong vòng đời animation;
  //    - bannerWrapperRef: Tham chiếu tới DOM node khung Carousel để đăng ký các bộ lắng nghe sự kiện chuột/chạm;
  //    - bannerContainerWidth & effectiveBannerWidth: Tự động đo kích thước khung màn hình thực tế (khớp khít Phone Simulator / Desktop);
  //    - isBannerDraggingRef: Cờ đánh dấu người dùng đang giữ chuột kéo;
  //    - bannerStartDragXRef & bannerStartDragTimeRef: Lưu vị trí X và thời điểm bắt đầu kéo để tính khoảng cách di chuyển dx và vận tốc velocity;
  //    - bannerBaseOffsetRef: Lưu tọa độ ngang gốc (-currentBannerIndex * bannerWidth) trước khi bắt đầu kéo;
  //    - bannerHasMovedRef: Đánh dấu có di chuyển chuột hay chỉ là click chuột nhẹ để tránh nhầm lẫn khi bấm nút CTA;
  //    - autoPlayTimerRef: Tự động chuyển slide sau mỗi 4500ms, tự động tạm dừng khi giữ chuột và khởi động lại sau khi thả.
  // 1. Error Message (Thông báo lỗi): Kiểm tra giới hạn biên index từ 0 đến 4 và kiểm tra bannerWidth > 0 trước khi tính toán tọa độ cuộn (nếu chiều rộng chưa đo xong hoặc tọa độ ngoài biên thì tự động khóa clamp an toàn và ghi log cảnh báo, tuyệt đối không để banner dừng ở giữa 2 slide).
  // 2. Test Case (Trường hợp kiểm thử):
  //    (TC01 - Live Drag 1:1): Nhấn giữ chuột và kéo sang trái/phải -> Hình ảnh banner trượt bám sát theo con trỏ chuột ngay lập tức (60FPS) với cảm giác đàn hồi tự nhiên.
  //    (TC02 - Auto Snap chống kẹt giữa 2 slide): Khi thả chuột ở bất kỳ vị trí nào, banner BẮT BUỘC phải trượt êm (Animated.spring) về khớp 100% khung hình của 1 slide duy nhất, tuyệt đối không bao giờ bị dừng lưng chừng giữa 2 slide.
  //    (TC03 - Vuốt nhanh & Tự động chạy): Khi hất chuột nhanh (velocity cao) hoặc kéo vượt quá 15% chiều rộng banner thì chuyển sang slide kế tiếp; nếu kéo chưa tới 15% thì đàn hồi mượt về lại slide hiện tại. Khi đang nhấn giữ chuột thì dừng Auto-play, khi thả chuột ra thì khởi động lại bộ đếm 4.5s.
  //    (TC04 - Pagination Dots 60FPS): Dải 5 chấm bên dưới tự động co giãn chiều rộng (width từ 6px -> 20px -> 6px) và đổi độ mờ mượt mà theo từng pixel lướt của banner nhờ interpolate.
  const bannerWrapperRef = useRef(null);
  const bannerAnimX = useRef(new Animated.Value(0)).current;
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const currentBannerIndexRef = useRef(0);
  currentBannerIndexRef.current = currentBannerIndex;

  const [bannerContainerWidth, setBannerContainerWidth] = useState(0);
  const { width: windowWidth } = useWindowDimensions();
  const effectiveBannerWidth = bannerContainerWidth > 0 ? bannerContainerWidth : windowWidth;
  const bannerWidthRef = useRef(effectiveBannerWidth);
  bannerWidthRef.current = effectiveBannerWidth;

  const isBannerDraggingRef = useRef(false);
  const bannerStartDragXRef = useRef(0);
  const bannerStartDragTimeRef = useRef(0);
  const bannerBaseOffsetRef = useRef(0);
  const bannerHasMovedRef = useRef(false);
  const bannerLastMouseXRef = useRef(0);
  const autoPlayTimerRef = useRef(null);

  // 1. Đây là code chuyển slide và kích hoạt hiệu ứng đàn hồi Animated.spring snap về khớp 100% khung hình slide
  // 2. Cách code hoạt động:
  //    - Kiểm tra kiểm soát lỗi Error Message: nếu width <= 0 hoặc ngoài biên 0..4 thì clamp an toàn;
  //    - Chạy Animated.spring với damping: 22, stiffness: 180, mass: 0.8 để dải banner trượt êm ái về tọa độ -clampedIndex * width;
  //    - Cập nhật state currentBannerIndex để đồng bộ.
  const goToBannerIndex = useCallback((targetIndex, animated = true) => {
    const width = bannerWidthRef.current;
    if (width <= 0) {
      console.warn('[Carousel Error Message]: bannerWidth <= 0, chưa thể tính toán tọa độ cuộn.');
      return;
    }
    // 1. Error Message: Giới hạn biên an toàn clamp từ 0 đến 4
    const clampedIndex = Math.max(0, Math.min(Math.round(targetIndex), 4));
    setCurrentBannerIndex(clampedIndex);
    currentBannerIndexRef.current = clampedIndex;
    const targetX = -clampedIndex * width;

    if (animated) {
      Animated.spring(bannerAnimX, {
        toValue: targetX,
        damping: 22,
        stiffness: 180,
        mass: 0.8,
        useNativeDriver: false,
      }).start();
    } else {
      bannerAnimX.setValue(targetX);
    }
  }, [bannerAnimX]);

  // 1. Đây là code bộ đếm tự động chuyển slide (Auto-play 4500ms)
  // 2. Cách code hoạt động: Tự động trượt sang slide tiếp theo sau mỗi 4.5 giây; tự động tạm dừng khi đang giữ chuột và đếm lại sau khi kết thúc tương tác
  const resetAutoPlay = useCallback(() => {
    if (autoPlayTimerRef.current) {
      clearInterval(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    autoPlayTimerRef.current = setInterval(() => {
      if (!isBannerDraggingRef.current && bannerWidthRef.current > 0) {
        const next = (currentBannerIndexRef.current + 1) % 5;
        goToBannerIndex(next, true);
      }
    }, 4500);
  }, [goToBannerIndex]);

  useEffect(() => {
    resetAutoPlay();
    return () => {
      if (autoPlayTimerRef.current) {
        clearInterval(autoPlayTimerRef.current);
      }
    };
  }, [resetAutoPlay]);

  // 1. Đây là code xử lý bắt đầu chạm trên thiết bị cảm ứng (Touch Start)
  // 2. Cách code hoạt động: Tạm dừng Auto-play, ngắt animation đang chạy, lưu vị trí bắt đầu chạm và tọa độ gốc
  const handleBannerTouchStart = (e) => {
    if (autoPlayTimerRef.current) {
      clearInterval(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    bannerAnimX.stopAnimation();
    const touch = e.nativeEvent.touches?.[0];
    if (!touch) return;
    const clientX = touch.pageX || touch.locationX || 0;
    bannerStartDragXRef.current = clientX;
    bannerLastMouseXRef.current = clientX;
    bannerStartDragTimeRef.current = Date.now();
    bannerBaseOffsetRef.current = -currentBannerIndexRef.current * bannerWidthRef.current;
    isBannerDraggingRef.current = true;
    bannerHasMovedRef.current = false;
  };

  // 1. Đây là code xử lý di chuyển ngón tay trên thiết bị cảm ứng (Touch Move)
  // 2. Cách code hoạt động: Tính khoảng cách dx, áp dụng hệ số cản rubber-band 0.35 ở 2 đầu biên và gán bannerAnimX tức thời
  const handleBannerTouchMove = (e) => {
    if (!isBannerDraggingRef.current) return;
    const touch = e.nativeEvent.touches?.[0];
    if (!touch) return;
    const clientX = touch.pageX || touch.locationX || 0;
    const dx = clientX - bannerStartDragXRef.current;
    if (Math.abs(dx) > 3) {
      bannerHasMovedRef.current = true;
    }
    const width = bannerWidthRef.current;
    if (width <= 0) return;
    const maxOffset = -4 * width;
    const minOffset = 0;
    let newX = bannerBaseOffsetRef.current + dx;
    if (newX > minOffset) {
      newX = minOffset + (newX - minOffset) * 0.35;
    } else if (newX < maxOffset) {
      newX = maxOffset + (newX - maxOffset) * 0.35;
    }
    bannerAnimX.setValue(newX);
    bannerLastMouseXRef.current = clientX;
  };

  // 1. Đây là code xử lý kết thúc chạm ngón tay trên thiết bị cảm ứng (Touch End)
  // 2. Cách code hoạt động: Tính toán dx và vận tốc vuốt để kích hoạt Animated.spring snap về slide mục tiêu
  const handleBannerTouchEnd = () => {
    if (!isBannerDraggingRef.current) return;
    isBannerDraggingRef.current = false;
    const clientX = bannerLastMouseXRef.current;
    const dx = clientX - bannerStartDragXRef.current;
    const dt = Math.max(1, Date.now() - bannerStartDragTimeRef.current);
    const velocity = dx / dt;
    const width = bannerWidthRef.current;
    const currentIndex = currentBannerIndexRef.current;
    let targetIndex = currentIndex;
    const threshold = width * 0.15;

    if ((dx < -threshold || velocity < -0.45) && currentIndex < 4) {
      targetIndex = currentIndex + 1;
    } else if ((dx > threshold || velocity > 0.45) && currentIndex > 0) {
      targetIndex = currentIndex - 1;
    }

    goToBannerIndex(targetIndex, true);
    resetAutoPlay();
    setTimeout(() => {
      bannerHasMovedRef.current = false;
    }, 150);
  };

  // 1. Đây là code thiết lập bộ bắt sự kiện kéo chuột 1:1 Live Mouse Drag trên môi trường Web
  // 2. Cách code hoạt động:
  //    - Bắt sự kiện pointerdown trực tiếp trên DOM node của Carousel;
  //    - Bắt pointermove và pointerup trên window toàn cục để đảm bảo không bị dính chuột khi kéo ra ngoài khung;
  //    - Cập nhật bannerAnimX.setValue trực tiếp ở 60FPS không gây re-render component;
  //    - Tích hợp hiệu ứng đàn hồi rubber-band dx * 0.35 ở biên trái slide 0 và biên phải slide 4;
  //    - Khi thả chuột, tính toán vận tốc velocity và khoảng cách dx để Animated.spring snap êm ái về khớp 100% khung hình.
  useEffect(() => {
    if (Platform.OS === 'web') {
      const el = bannerWrapperRef.current?.nodeType
        ? bannerWrapperRef.current
        : (bannerWrapperRef.current?.element || bannerWrapperRef.current);
      if (!el || typeof el.addEventListener !== 'function') return;

      const onPointerDown = (e) => {
        const button = e.button ?? e.nativeEvent?.button;
        if (button !== undefined && button !== 0) return;

        if (autoPlayTimerRef.current) {
          clearInterval(autoPlayTimerRef.current);
          autoPlayTimerRef.current = null;
        }
        bannerAnimX.stopAnimation();

        const clientX = e.clientX ?? e.pageX ?? 0;
        bannerStartDragXRef.current = clientX;
        bannerLastMouseXRef.current = clientX;
        bannerStartDragTimeRef.current = performance.now();
        bannerBaseOffsetRef.current = -currentBannerIndexRef.current * bannerWidthRef.current;
        isBannerDraggingRef.current = true;
        bannerHasMovedRef.current = false;

        if (el) el.style.cursor = 'grabbing';

        if (typeof window !== 'undefined' && window.getSelection) {
          try {
            window.getSelection()?.removeAllRanges();
          } catch (err) { }
        }
      };

      const onMouseDown = (e) => {
        const button = e.button ?? e.nativeEvent?.button;
        if (button === 0) {
          e.preventDefault?.();
        }
      };

      const onPointerMove = (e) => {
        if (!isBannerDraggingRef.current) return;
        const buttons = e.nativeEvent?.buttons ?? e.buttons;
        if (buttons !== 1) {
          onPointerUp();
          return;
        }

        const clientX = e.clientX ?? e.pageX ?? 0;
        const dx = clientX - bannerStartDragXRef.current;
        if (Math.abs(dx) > 3) {
          bannerHasMovedRef.current = true;
          e.preventDefault?.();
        }

        const width = bannerWidthRef.current;
        if (width <= 0) return;
        const maxOffset = -4 * width;
        const minOffset = 0;
        let newX = bannerBaseOffsetRef.current + dx;
        if (newX > minOffset) {
          newX = minOffset + (newX - minOffset) * 0.35;
        } else if (newX < maxOffset) {
          newX = maxOffset + (newX - maxOffset) * 0.35;
        }
        bannerAnimX.setValue(newX);
        bannerLastMouseXRef.current = clientX;
      };

      const onPointerUp = () => {
        if (!isBannerDraggingRef.current) return;
        isBannerDraggingRef.current = false;

        if (el) el.style.cursor = 'grab';

        const clientX = bannerLastMouseXRef.current;
        const dx = clientX - bannerStartDragXRef.current;
        const dt = Math.max(1, performance.now() - bannerStartDragTimeRef.current);
        const velocity = dx / dt;
        const width = bannerWidthRef.current;
        const currentIndex = currentBannerIndexRef.current;
        let targetIndex = currentIndex;
        const threshold = width * 0.15;

        if ((dx < -threshold || velocity < -0.45) && currentIndex < 4) {
          targetIndex = currentIndex + 1;
        } else if ((dx > threshold || velocity > 0.45) && currentIndex > 0) {
          targetIndex = currentIndex - 1;
        } else {
          targetIndex = currentIndex;
        }

        goToBannerIndex(targetIndex, true);
        resetAutoPlay();

        setTimeout(() => {
          bannerHasMovedRef.current = false;
        }, 150);
      };

      const preventDrag = (e) => e.preventDefault?.();

      el.addEventListener('pointerdown', onPointerDown, { capture: true });
      el.addEventListener('mousedown', onMouseDown, { capture: true });
      el.addEventListener('dragstart', preventDrag, { capture: true });

      window.addEventListener('pointermove', onPointerMove, { capture: true });
      window.addEventListener('mousemove', onPointerMove, { capture: true });
      window.addEventListener('pointerup', onPointerUp, { capture: true });
      window.addEventListener('mouseup', onPointerUp, { capture: true });
      window.addEventListener('pointercancel', onPointerUp, { capture: true });
      window.addEventListener('touchend', onPointerUp, { capture: true });
      window.addEventListener('blur', onPointerUp);
      document.addEventListener('mouseleave', onPointerUp);

      return () => {
        el.removeEventListener('pointerdown', onPointerDown, { capture: true });
        el.removeEventListener('mousedown', onMouseDown, { capture: true });
        el.removeEventListener('dragstart', preventDrag, { capture: true });

        window.removeEventListener('pointermove', onPointerMove, { capture: true });
        window.removeEventListener('mousemove', onPointerMove, { capture: true });
        window.removeEventListener('pointerup', onPointerUp, { capture: true });
        window.removeEventListener('mouseup', onPointerUp, { capture: true });
        window.removeEventListener('pointercancel', onPointerUp, { capture: true });
        window.removeEventListener('touchend', onPointerUp, { capture: true });
        window.removeEventListener('blur', onPointerUp);
        document.removeEventListener('mouseleave', onPointerUp);
      };
    }
  }, [goToBannerIndex, resetAutoPlay, bannerAnimX]);

  // 1. Đây là code đo chiều rộng thực tế của khung Banner qua sự kiện onLayout
  // 2. Cách code hoạt động: Lưu kích thước pixel chuẩn vào bannerContainerWidth để mọi slide tự động khớp khít 100% khung nhìn,
  //    đồng thời định vị lại bannerAnimX nếu đang ở slide > 0 khi thay đổi kích thước màn hình
  const handleBannerContainerLayout = (e) => {
    const w = e.nativeEvent?.layout?.width;
    if (w > 0 && Math.abs(w - bannerContainerWidth) > 1) {
      setBannerContainerWidth(w);
      bannerWidthRef.current = w;
      bannerAnimX.setValue(-currentBannerIndexRef.current * w);
    }
  };

  const safeBannerWidth = effectiveBannerWidth > 0 ? effectiveBannerWidth : (windowWidth > 0 ? windowWidth : 390);

  // Đây là code để hiển thị / xử lý dải chấm chỉ báo Slime màu trắng trên Banner
  // Cách code hoạt động: Sử dụng bannerAnimX.interpolate để nội suy chiều rộng width (từ 6px -> 20px -> 6px)
  //    kết hợp nội suy độ mờ opacity (từ 0.45 ở các slide chưa chọn lên 1.0 màu trắng tinh ở slide đang chọn)
  //    trên cùng nền backgroundColor: '#FFFFFF' đạt chuẩn 60FPS mượt mà
  const dotAnimations = useMemo(() => {
    const W = safeBannerWidth;
    return [0, 1, 2, 3, 4].map((i) => {
      const dotWidth = bannerAnimX.interpolate({
        inputRange: [-(i + 1) * W, -i * W, -(i - 1) * W],
        outputRange: [6, 20, 6],
        extrapolate: 'clamp',
      });
      const dotOpacity = bannerAnimX.interpolate({
        inputRange: [-(i + 1) * W, -i * W, -(i - 1) * W],
        outputRange: [0.45, 1, 0.45],
        extrapolate: 'clamp',
      });
      return { width: dotWidth, opacity: dotOpacity };
    });
  }, [bannerAnimX, safeBannerWidth]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} translucent backgroundColor="transparent" />

      {/* 
        // Đây là code bọc toàn bộ màn hình trong ScreenTransitionWrapper (Tab chính)
        // Cách code hoạt động: Khởi tạo opacity từ 0.85 -> 1 trong 150ms để mắt người dùng cảm nhận sự chuyển tiếp Cross-fade êm dịu, không bị giật
      */}
      <ScreenTransitionWrapper type="tab">

        {/* 
        // Đây là code để hiển thị / xử lý vùng cuộn nội dung toàn màn hình (ScrollView) chính của trang chủ
        // Cách code hoạt động: Sử dụng ScrollView với flex: 1 và backgroundColor đồng bộ (#FFFFFF ở Light Mode, #121212 ở Dark Mode);
        //    kết hợp contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]} để khối nội dung trắng bên trong tự động co giãn ôm kín 100% chiều cao màn hình,
        //    loại bỏ paddingBottom ở ngoài ScrollView và chuyển vào trong mainContentSheet giúp nền trắng phủ kín toàn bộ đáy màn hình.
        // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
        // 2. Test Case (Trường hợp kiểm thử):
        //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
        //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
        //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính mà không bị lệch tông màu.
      */}
        <ScrollView
          style={[styles.scrollView, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}
          contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
          showsVerticalScrollIndicator={false}
        >

          {/* ======================================================== */}
          {/* KHU VỰC 1: BANNER CAROUSEL 5 SLIDES & THANH TÌM KIẾM NỔI */}
          {/* ======================================================== */}
          {/* 
          1. Đây là code để hiển thị khung bao quanh hệ thống Banner Carousel 5 mẫu và các thành phần nổi
          2. Cách code hoạt động: Đặt chiều cao chuẩn 260px tạo không gian khoáng đạt, dùng position: 'relative' để định vị tuyệt đối
             thanh tìm kiếm nổi (top: 52px), nội dung banner đồ họa ở giữa (top: 100px) và dải 5 chấm chỉ báo (bottom: 30px);
             tích hợp onLayout để đo chính xác chiều rộng khung nhìn trình duyệt.
        */}
          <View style={styles.bannerContainer} onLayout={handleBannerContainerLayout}>

            {/* 
            // Đây là code để hiển thị / xử lý khung trượt Carousel 5 Banner (1:1 Live Drag & 60FPS Snap)
            // Cách code hoạt động: Thay thế ScrollView ngang bằng View bọc ngoài và Animated.View bên trong trực tiếp điều khiển translateX;
            //    kết hợp 1:1 Live Drag bám sát chuột theo thời gian thực và Animated.spring snap khớp 100% tâm slide khi thả tay;
            //    tuyệt đối không bị kẹt hay dừng lưng chừng giữa 2 slide và không xuất hiện bóng mờ ghost ảnh trên Web.
            // 1. Error Message (Thông báo lỗi): Kiểm tra giới hạn biên index từ 0 đến 4 và kiểm tra bannerWidth > 0 trước khi tính toán tọa độ cuộn (nếu chiều rộng chưa đo xong hoặc tọa độ ngoài biên thì tự động khóa clamp an toàn và ghi log cảnh báo, tuyệt đối không để banner dừng ở giữa 2 slide).
            // 2. Test Case (Trường hợp kiểm thử):
            //    (TC01 - Live Drag 1:1): Nhấn giữ chuột và kéo sang trái/phải -> Hình ảnh banner trượt bám sát theo con trỏ chuột ngay lập tức (60FPS) với cảm giác đàn hồi tự nhiên.
            //    (TC02 - Auto Snap chống kẹt giữa 2 slide): Khi thả chuột ở bất kỳ vị trí nào, banner BẮT BUỘC phải trượt êm (Animated.spring) về khớp 100% khung hình của 1 slide duy nhất, tuyệt đối không bao giờ bị dừng lưng chừng giữa 2 slide.
            //    (TC03 - Vuốt nhanh & Tự động chạy): Khi hất chuột nhanh (velocity cao) hoặc kéo vượt quá 15% chiều rộng banner thì chuyển sang slide kế tiếp; nếu kéo chưa tới 15% thì đàn hồi mượt về lại slide hiện tại. Khi đang nhấn giữ chuột thì dừng Auto-play, khi thả chuột ra thì khởi động lại bộ đếm 4.5s.
            //    (TC04 - Pagination Dots 60FPS): Dải 5 chấm bên dưới tự động co giãn chiều rộng (width từ 6px -> 20px -> 6px) và đổi độ mờ mượt mà theo từng pixel lướt của banner nhờ interpolate.
          */}
            <View
              ref={bannerWrapperRef}
              style={[styles.bannerCarouselWrapper, { width: effectiveBannerWidth }]}
              onTouchStart={handleBannerTouchStart}
              onTouchMove={handleBannerTouchMove}
              onTouchEnd={handleBannerTouchEnd}
            >
              <Animated.View
                style={[
                  styles.bannerTrack,
                  {
                    width: effectiveBannerWidth * 5,
                    transform: [{ translateX: bannerAnimX }],
                  },
                ]}
              >
                {/* SLIDE 1: Không gian máy tập hiện đại (Ảnh phòng gym sắc nét, thoáng đãng) */}
                {/* 
                // Đây là code để hiển thị Slide 1: Banner không gian máy tập hiện đại
                // Cách code hoạt động: Sử dụng ảnh Unsplash độ phân giải cao chụp dàn máy chạy bộ và xe đạp thể thao;
                //    loại bỏ badge chữ đè lên ảnh giúp bố cục thoáng đãng, giữ trọn vẹn vẻ đẹp của phòng tập.
              */}
                <View style={[styles.bannerSlideItem, { width: effectiveBannerWidth }]}>
                  <Image
                    source={{ uri: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1000&auto=format&fit=crop' }}
                    style={styles.bannerImage}
                    resizeMode="cover"
                  />
                  <View style={styles.bannerTopGradient} />
                </View>

                {/* SLIDE 2: Banner đồ họa "QUYỀN LỢI MỌI GÓI" (Tông Cam - Đỏ năng động) */}
                {/* 
                1. Đây là code hiển thị Slide 2: Banner đồ họa "QUYỀN LỢI MỌI GÓI"
                2. Cách code hoạt động: Sử dụng tông màu Cam - Đỏ năng động (#EA580C -> #F97316),
                   tiêu đề lớn in đậm màu trắng "QUYỀN LỢI MỌI GÓI" và lưới 2x2 gồm 4 thẻ quyền lợi nền đen mờ bo góc
                   kèm icon tròn màu cam bên trái, khớp khít bên dưới thanh tìm kiếm nổi.
              */}
                <View style={[styles.bannerSlideItem, styles.bannerOrangeSlide, { width: effectiveBannerWidth }]}>
                  <View style={styles.bannerOrangeDecorCircle1} />
                  <View style={styles.bannerOrangeDecorCircle2} />
                  <View style={styles.bannerOrangeContentContainer}>
                    <Text style={styles.bannerOrangeMainTitle}>QUYỀN LỢI MỌI GÓI</Text>
                    <View style={styles.bannerOrangeGrid}>
                      <View style={styles.bannerOrangeCard}>
                        <View style={styles.bannerOrangeCardIconCircle}>
                          <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                        </View>
                        <Text style={styles.bannerOrangeCardText} numberOfLines={2}>
                          Hội viên được hướng dẫn, sửa form thoải mái
                        </Text>
                      </View>

                      <View style={styles.bannerOrangeCard}>
                        <View style={styles.bannerOrangeCardIconCircle}>
                          <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                        </View>
                        <Text style={styles.bannerOrangeCardText} numberOfLines={2}>
                          Chấm dứt PT freelancer mà không thu thêm phí
                        </Text>
                      </View>

                      <View style={styles.bannerOrangeCard}>
                        <View style={styles.bannerOrangeCardIconCircle}>
                          <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                        </View>
                        <Text style={styles.bannerOrangeCardText} numberOfLines={2}>
                          Ra vào bằng nhận diện FaceID hiện đại
                        </Text>
                      </View>

                      <View style={styles.bannerOrangeCard}>
                        <View style={styles.bannerOrangeCardIconCircle}>
                          <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                        </View>
                        <Text style={styles.bannerOrangeCardText} numberOfLines={2}>
                          Gồm cả Gym, Kick Boxing, máy chạy 24/24
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* SLIDE 3: Khu vực Tạ tự do & Dumbbell (Ảnh tạ đôi chuyên nghiệp, thoáng đãng) */}
                {/* 
                // Đây là code để hiển thị Slide 3: Banner khu vực Tạ tự do & Dumbbell
                // Cách code hoạt động: Sử dụng ảnh dàn tạ đôi chuyên nghiệp trải dài kèm lớp phủ nhẹ;
                //    loại bỏ badge chữ đè lên ảnh giúp không gian thoáng đãng, sắc nét.
              */}
                <View style={[styles.bannerSlideItem, { width: effectiveBannerWidth }]}>
                  <Image
                    source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000&auto=format&fit=crop' }}
                    style={styles.bannerImage}
                    resizeMode="cover"
                  />
                  <View style={styles.bannerTopGradient} />
                </View>

                {/* SLIDE 4: Banner ưu đãi Gói 3 + 1 Tháng (Tông Xanh dương thương hiệu) */}
                {/* 
                1. Đây là code hiển thị Slide 4: Banner đồ họa ưu đãi Gói 3 + 1 Tháng
                2. Cách code hoạt động: Tông màu Xanh dương thương hiệu (#0052D4 -> #0088FF),
                   nổi bật thông điệp "ƯU ĐÃI HỘI VIÊN MỚI: GÓI 3 + 1 THÁNG CHỈ 960.000Đ"
                   kèm hàng huy hiệu quyền lợi và nút bấm "Xem chi tiết gói" nằm gọn gàng bên trong khung banner,
                   tuyệt đối không bị tràn chữ, cắt cụt hay bị che lấp bởi search bar và dải chấm đáy.
              */}
                <View style={[styles.bannerSlideItem, styles.bannerBlueDealSlide, { width: effectiveBannerWidth }]}>
                  <View style={styles.bannerBlueDecorCircle1} />
                  <View style={styles.bannerBlueDecorCircle2} />
                  <View style={styles.bannerBlueContentContainer}>
                    <View style={styles.bannerHotDealTag}>
                      <Ionicons name="flash" size={10} color="#FFFFFF" style={{ marginRight: 3 }} />
                      <Text style={styles.bannerHotDealTagText}>ƯU ĐÃI HỘI VIÊN MỚI</Text>
                    </View>
                    <Text style={styles.bannerBlueDealMainTitle} numberOfLines={1}>
                      {`${pkg3Plus1.name.toUpperCase()} CHỈ ${pkg3Plus1.price}Đ`}
                    </Text>
                    <View style={styles.bannerBlueBadgesRow}>
                      <View style={styles.bannerBlueBadgeItem}>
                        <Ionicons name="location" size={10} color="#38BDF8" style={{ marginRight: 3 }} />
                        <Text style={styles.bannerBlueBadgeText}>Tập 16 chi nhánh</Text>
                      </View>
                      <View style={styles.bannerBlueBadgeItem}>
                        <Ionicons name="gift" size={10} color="#FBBF24" style={{ marginRight: 3 }} />
                        <Text style={styles.bannerBlueBadgeText}>Tặng 1T + Áo GS</Text>
                      </View>
                      <View style={styles.bannerBlueBadgeItem}>
                        <Ionicons name="infinite" size={11} color="#4ADE80" style={{ marginRight: 3 }} />
                        <Text style={styles.bannerBlueBadgeText}>Full tiện ích</Text>
                      </View>
                    </View>
                    {/* Nút bấm CTA xem chi tiết gói */}
                    <ScalePressable
                      activeOpacity={0.85}
                      activeScale={0.97}
                      onPress={() => {
                        if (!bannerHasMovedRef.current) {
                          router.push({
                            pathname: '/package-detail',
                            params: {
                              id: pkg3Plus1.id,
                              name: pkg3Plus1.name.toUpperCase(),
                              price: pkg3Plus1.price,
                              type: 'HOI_VIEN',
                              duration: pkg3Plus1.duration
                            }
                          });
                        }
                      }}
                      style={styles.bannerBlueCtaBtn}
                    >
                      <Text style={styles.bannerBlueCtaText}>Xem chi tiết gói</Text>
                      <Ionicons name="chevron-forward" size={11} color="#0052D4" style={{ marginLeft: 2 }} />
                    </ScalePressable>
                  </View>
                </View>

                {/* SLIDE 5: Lớp học Cộng đồng & PT 1:1 (Ảnh tập luyện năng động) */}
                {/* 
                1. Đây là code hiển thị Slide 5: Banner Lớp học Cộng đồng & PT 1:1
                2. Cách code hoạt động: Sử dụng ảnh phòng tập nhóm năng động cùng thông điệp
                   "Hơn 50+ Lớp Cộng Đồng Yoga, Zumba, Boxing mỗi tuần" kèm icon ngọn lửa rực cháy.
              */}
                <View style={[styles.bannerSlideItem, { width: effectiveBannerWidth }]}>
                  <Image
                    source={{ uri: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop' }}
                    style={styles.bannerImage}
                    resizeMode="cover"
                  />
                  <View style={styles.bannerTopGradient} />
                </View>
              </Animated.View>
            </View>

            {/* 
            1. Đây là code để hiển thị thanh tìm kiếm nổi dạng viên thuốc màu trắng cố định trên Banner
            2. Cách code hoạt động: Dùng position: 'absolute' và top: 52px nằm cố định dưới Safe Area,
               zIndex: 20 nổi trên toàn bộ 5 slide Banner khi lướt ngang,
               bên trái là Logo tròn GS GAYS STATION, ở giữa là placeholder ("Theo dõi tập luyện"),
               bên phải là icon kính lúp màu xanh dương #0088FF; khi bấm vào sẽ điều hướng sang trang /search
          */}
            <View style={styles.searchBarWrapper}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push('/search')}
                style={styles.searchBar}
              >
                {/* Logo tròn GS GAYS STATION bên trái */}
                <View style={styles.searchLogoCircle}>
                  <Image
                    source={require('../assets/images/Logo_Transparent.png')}
                    style={styles.searchLogoImage}
                    resizeMode="contain"
                  />
                </View>

                {/* Dòng chữ khẩu hiệu "Theo dõi tập luyện" ở giữa */}
                <View style={styles.searchPlaceholderContainer} pointerEvents="none">
                  <Text
                    style={styles.searchInputPlaceholder}
                    numberOfLines={1}
                  >
                    {t('searchPlaceholder') || 'Theo dõi tập luyện'}
                  </Text>
                </View>

                {/* Icon kính lúp màu xanh dương #0088FF bên phải */}
                <View style={styles.searchButton}>
                  <Ionicons name="search" size={18} color="#0088FF" />
                </View>
              </TouchableOpacity>
            </View>

            {/* 
            // Đây là code để hiển thị / xử lý dải chấm chỉ báo Slime màu trắng trên Banner
            // Cách code hoạt động: Đặt dải 5 chấm ở chính giữa theo chiều ngang (bottom: 34px);
            //    sử dụng Animated.View với width (6px -> 20px -> 6px) và opacity (0.45 -> 1.0 -> 0.45)
            //    trên nền backgroundColor: '#FFFFFF' tạo hiệu ứng hạt Slime màu trắng tinh co giãn 60FPS;
            //    kết hợp shadow đổ bóng mờ nhẹ giúp chấm trắng luôn nổi bật sắc nét trên mọi nền ảnh.
            // 1. Error Message (Thông báo lỗi): Đảm bảo không dùng thuộc tính viết tắt background (chỉ dùng backgroundColor) để không gây lỗi style crash trên React Native.
            // 2. Test Case (Trường hợp kiểm thử):
            //    (TC01) Hạt Slime đang active trên Banner hiển thị màu trắng tinh (#FFFFFF) có bóng mờ nhẹ (shadow / rgba(0,0,0,0.25)) để luôn nổi bật ngay cả trên nền ảnh phòng tập màu sáng.
            //    (TC02) Các chấm chưa chọn hiển thị màu trắng bán trong suốt (rgba(255, 255, 255, 0.45)), khi lướt Banner qua lại hạt Slime vẫn co giãn chiều rộng mượt 60FPS.
          */}
            <View style={styles.paginationDots} pointerEvents="box-none">
              {[0, 1, 2, 3, 4].map((idx) => (
                <TouchableOpacity
                  key={`banner-dot-${idx}`}
                  activeOpacity={0.7}
                  onPress={() => {
                    goToBannerIndex(idx, true);
                    resetAutoPlay();
                  }}
                  style={styles.dotTouchWrapper}
                >
                  <Animated.View
                    style={[
                      styles.dotBase,
                      {
                        width: dotAnimations[idx].width,
                        opacity: dotAnimations[idx].opacity,
                      },
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>

          </View>


          {/* ======================================================== */}
          {/* KHU VỰC 2: KHỐI NỘI DUNG CHÍNH (NỀN TRẮNG/TỐI BO GÓC)    */}
          {/* ======================================================== */}
          {/* 
          // Đây là code để hiển thị / xử lý khung nội dung chính (mainContentSheet)
          // Cách code hoạt động: Đặt flex: 1 và backgroundColor: isDarkMode ? '#121212' : '#FFFFFF', kết hợp marginTop: -16px đè nhẹ lên đáy banner;
          //    xóa bỏ hoàn toàn marginBottom ở khối trắng và chuyển toàn bộ paddingBottom: 140px vào bên trong khối View màu trắng này;
          //    nhờ đó phần nền trắng (#FFFFFF) sẽ kéo dài xuyên suốt xuống tận đáy màn hình (nằm lót phía dưới thanh Bottom Navigation Bar nổi),
          //    giúp thanh menu nổi bật hẳn lên trên nền trắng đồng nhất không bị che sát vào phần giá tiền của các thẻ gói tập.
          // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi che khuất nội dung (overlap UI) dưới cụm Dynamic Island hoặc dưới thanh Bottom Navigation Bar ở cả Light Mode và Dark Mode.
          // 2. Test Case (Trường hợp kiểm thử):
          //    (TC01) Thanh tìm kiếm cách đáy cụm camera Dynamic Island một khoảng thoáng đều (top: 64px), chiều cao thanh tìm kiếm gọn gàng (height: 44px).
          //    (TC02) Ảnh Banner có chiều cao 260px, hiển thị ảnh phòng tập sạch sẽ (bỏ các badge chữ đè lên giữa ảnh), chấm tròn active có màu xanh dương #0088FF nổi bật và cách mép khung trắng bên dưới 16px.
          //    (TC03) Khi cuộn xuống cuối trang, bên dưới 2 thẻ "Gói 1 tháng (320.000)" và "Gói 3 + 1 tháng (960.000)" có khoảng nền trắng thoáng rộng (paddingBottom: 140) để thanh Bottom Navigation Bar không đè sát vào chữ giá tiền.
        */}
          <View style={[styles.mainContentSheet, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>

            {/* -------------------------------------------------------- */}
            {/* PHẦN 1: HỢP ĐỒNG HỘI VIÊN / DỊCH VỤ                      */}
            {/* -------------------------------------------------------- */}
            {/* 
            1. Đây là code để hiển thị cụm tiêu đề Hợp đồng có thể bấm để mở Bottom Sheet chọn loại hợp đồng
            2. Cách code hoạt động: Sử dụng TouchableOpacity với flexDirection: 'row' và justifyContent: 'space-between';
               khi người dùng click vào sẽ gọi setShowContractTypeModal(true) để hiển thị Bottom Sheet trượt từ dưới đáy lên.
               Icon mũi tên sẽ tự động xoay từ hướng xuống (chevron-down) sang hướng lên (chevron-up) dựa trên biến showContractTypeModal.
               Tiêu đề hiển thị linh hoạt "Hợp đồng hội viên" hoặc "Hợp đồng dịch vụ" theo trạng thái contractType.
          */}
            <TouchableOpacity
              style={styles.sectionHeaderClickable}
              onPress={() => setShowContractTypeModal(true)}
              activeOpacity={0.7}
            >
              <View style={styles.sectionTitleRow}>
                {/* Icon tài liệu màu xanh dương */}
                <Ionicons name="document-text-outline" size={22} color="#007AFF" style={styles.titleIcon} />
                <Text style={[styles.sectionTitleBold, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>
                  {contractType === 'HOI_VIEN' ? t('membershipContract') : t('serviceContract')}
                </Text>
              </View>

              {/* Icon mũi tên xoay từ hướng xuống (⌄) sang hướng lên (^) khi mở Bottom Sheet */}
              <Ionicons
                name={showContractTypeModal ? "chevron-up" : "chevron-down"}
                size={20}
                color={isDarkMode ? '#94A3B8' : '#64748B'}
              />
            </TouchableOpacity>

            {/* 
            1. Đây là code để hiển thị và xử lý sự kiện bấm vào Thẻ thông tin hợp đồng hội viên / dịch vụ kèm hiệu ứng đàn hồi Spring Touch
            2. Cách code hoạt động: Sử dụng ScalePressable (activeOpacity={0.85}, activeScale={0.96}); khi người dùng nhấn giữ thẻ, 
               thẻ co nhẹ về scale(0.96) trong 80ms và bung nảy lại scale(1.0) khi thả tay, sau đó kích hoạt router.push('/contract-detail') mượt mà.
               Đồng thời hiển thị thông số chính xác khớp với video: Đã tập: 8 buổi, Số ngày còn lại: 11 ngày, Ngày hết hạn: 05/11/2026.
          */}
            <ScalePressable
              activeOpacity={0.85}
              activeScale={0.97}
              onPress={() => router.push({
                pathname: '/contract-detail',
                params: { id: (contractType === 'HOI_VIEN' ? activeMemberContract?.id : activeServiceContract?.id) || '' }
              })}
              style={[styles.contractCard, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', borderColor: colors.cardBorder }]}
            >

              {/* Hàng trên: Tên gói bên trái và Badge trạng thái bên phải */}
              <View style={styles.contractCardHeader}>
                <View style={styles.packageNameRow}>
                  {/* Icon đổi giữa nhóm người (Hội viên) và quả tạ tay (Dịch vụ PT) */}
                  <Ionicons
                    name={contractType === 'HOI_VIEN' ? "people" : "barbell"}
                    size={20}
                    color="#007AFF"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={[styles.packageNameText, { color: colors.textPrimary }]}>
                    {(() => {
                      const activeC = contractType === 'HOI_VIEN' ? activeMemberContract : activeServiceContract;
                      if (activeC?.packageName) {
                        if (currentLang === 'en' && String(activeC.packageName).toLowerCase().includes('1 tháng')) {
                          return t('packageBadge');
                        }
                        return String(activeC.packageName).toUpperCase();
                      }
                      return contractType === 'HOI_VIEN' ? t('packageBadge') : t('packagePt3Sessions');
                    })()}
                  </Text>
                </View>

                {/* Badge xanh lá nhạt 'ĐÃ KÍCH HOẠT' */}
                <View style={styles.statusBadge}>
                  <Text style={styles.statusBadgeText}>
                    {t('activatedBadge')}
                  </Text>
                </View>
              </View>

              {/* Hàng dưới: Chia đều làm 3 cột thông tin */}
              <View style={styles.contractStatsRow}>

                {/* Cột 1: Số buổi đã tập (đồng bộ MySQL) */}
                <View style={styles.statColumn}>
                  <View style={styles.statLabelRow}>
                    <Ionicons name="checkmark-done" size={16} color="#007AFF" style={{ marginRight: 4 }} />
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                      {t('workouts')}
                    </Text>
                  </View>
                  <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                    {contractType === 'HOI_VIEN' ? (activeMemberContract?.workedDays ?? 8) : (activeServiceContract?.workedDays ?? 1)}
                  </Text>
                </View>

                {/* Cột 2: Số ngày còn lại hoặc Số buổi còn lại (đồng bộ MySQL) */}
                <View style={styles.statColumn}>
                  <View style={styles.statLabelRow}>
                    <Ionicons
                      name={contractType === 'HOI_VIEN' ? "card-outline" : "fitness-outline"}
                      size={16}
                      color="#007AFF"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                      {contractType === 'HOI_VIEN' ? t('daysLeft') : t('sessionsLeft')}
                    </Text>
                  </View>
                  <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                    {contractType === 'HOI_VIEN' ? (activeMemberContract?.remainingDays ?? 11) : (activeServiceContract?.remainingSessions ?? activeServiceContract?.remainingDays ?? 2)}
                  </Text>
                </View>

                {/* Cột 3: Ngày hết hạn gói (đồng bộ MySQL) */}
                <View style={styles.statColumn}>
                  <View style={styles.statLabelRow}>
                    <Ionicons name="calendar-outline" size={16} color="#007AFF" style={{ marginRight: 4 }} />
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                      {t('expiryDate')}
                    </Text>
                  </View>
                  <Text style={[styles.statValueDate, { color: colors.textPrimary }]}>
                    {(contractType === 'HOI_VIEN' ? activeMemberContract?.endDate : activeServiceContract?.endDate) || '05/11/2026'}
                  </Text>
                </View>

              </View>

              {/* Đây là code để hiển thị tên hội viên, hạng thẻ hiện tại và dịch vụ Add-on còn lượt đồng bộ từ MySQL */}
              {/* Cách code hoạt động: Đọc userProfile.fullName, activeTierLabel và activeMemberAddons từ bootstrap MySQL, hiển thị theo phong cách Clean Light Mode (#FFFFFF / viền #E2E8F0 / nhấn #0088FF) */}
              {(activeMemberFullName || activeTierLabel || activeMemberAddons.length > 0) ? (
                <View style={[styles.memberSyncStrip, { backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#E2E8F0' }]}>
                  <View style={styles.memberSyncTopRow}>
                    <Text style={[styles.memberSyncName, { color: colors.textPrimary }]} numberOfLines={1}>
                      {activeMemberFullName || 'Hội viên Gays Station'}
                    </Text>
                    {activeTierLabel ? (
                      <Text style={styles.memberSyncTier} numberOfLines={1}>
                        {activeTierLabel}
                      </Text>
                    ) : null}
                  </View>
                  {activeMemberAddons.length > 0 ? (
                    <View style={[styles.memberSyncAddonRow, { borderTopColor: isDarkMode ? '#334155' : '#E2E8F0' }]}>
                      <Text style={[styles.memberSyncAddonName, { color: colors.textSecondary }]} numberOfLines={1}>
                        Add-on: {activeMemberAddons[0].addonName}
                      </Text>
                      <Text style={styles.memberSyncAddonCredits}>
                        {activeMemberAddons[0].unitType === 'CREDITS'
                          ? `${activeMemberAddons[0].remainingCredits}/${activeMemberAddons[0].totalCredits} lượt`
                          : `HSD ${activeMemberAddons[0].endDate}`}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}

            </ScalePressable>

            {/* -------------------------------------------------------- */}
            {/* PHẦN 2: TIỆN ÍCH                                         */}
            {/* -------------------------------------------------------- */}
            {/* 
            1. Đây là code để hiển thị tiêu đề Tiện ích và combobox chọn chi nhánh phòng tập
            2. Cách code hoạt động: Sử dụng flexDirection: 'row' và justifyContent: 'space-between'; bên trái là chữ 'Tiện ích' in SemiBold #0F172A,
               bên phải là một TouchableOpacity hiển thị địa chỉ chi nhánh rút gọn kèm icon mũi tên xuống.
          */}
            <View style={styles.utilityHeaderRow}>
              {/* 
              1. Đây là code để hiển thị tiêu đề chính "Tiện ích" (Utilities)
              2. Cách code hoạt động: Đổi màu chữ sang #F8FAFC sáng rõ khi ở Dark Mode và #0F172A ở Light Mode, đảm bảo độ tương phản cao sắc nét trên nền tối
            */}
              <Text style={[styles.sectionTitleBold, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>
                {t('utilities')}
              </Text>

              {/* 
              1. Đây là code để hiển thị khung combobox chọn chi nhánh phòng tập
              2. Cách code hoạt động: Hiển thị tên chi nhánh đang chọn từ Context chung (selectedBranch); khi bấm mở Bottom Sheet Modal chọn chi nhánh
            */}
              <TouchableOpacity
                style={[
                  styles.branchSelector,
                  {
                    backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC',
                    borderColor: isDarkMode ? '#334155' : '#E2E8F0',
                    borderWidth: 1,
                    borderRadius: 8,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => setShowBranchModal(true)}
              >
                <Text
                  style={[styles.branchText, { color: isDarkMode ? '#CBD5E1' : '#475569' }]}
                  numberOfLines={1}
                >
                  {selectedBranch}
                </Text>
                <Ionicons
                  name="chevron-down"
                  size={16}
                  color={isDarkMode ? '#94A3B8' : '#475569'}
                  style={{ marginLeft: 4 }}
                />
              </TouchableOpacity>
            </View>

            {/* 
            1. Đây là code để hiển thị khung cuộn ngang danh sách 8 nút Tiện ích (Horizontal ScrollView có hỗ trợ kéo chuột)
            2. Cách code hoạt động: Sử dụng ref={wrapperRef} kết hợp bắt sự kiện chuột ở giai đoạn Capture (Cơ chế 1), sự kiện lăn chuột onWheel (Cơ chế 2) và onLayout để đo chính xác bề rộng khung chứa;
               tính toán buttonWidth = (effectiveW - 4 * GAP) / 5 đảm bảo vừa khít đúng 5 nút đầu tiên (nút 1 đến 5), kết hợp overflow: 'hidden' che hoàn toàn nút thứ 6 không bị lòi mép;
               khi kéo trượt hoặc bấm vạch chỉ báo (Cơ chế 3) sẽ trượt mượt mà sang 3 nút mới ("Lịch sử vào phòng", "Lịch sử dịch vụ", "Mã giảm giá") cùng nút 4, 5;
               tuyệt đối không dùng PanResponder để tránh xung đột với TouchableOpacity và mất sự kiện nhả chuột.
          */}
            <View
              ref={wrapperRef}
              onLayout={(e) => {
                const w = e.nativeEvent.layout.width;
                if (w > 0 && Math.abs(w - containerWidth) > 1) {
                  setContainerWidth(w);
                }
              }}
              onWheel={handleWheel}
              style={[
                styles.utilitiesWrapper,
                Platform.OS === 'web' && { cursor: 'grab' },
              ]}
            >
              <ScrollView
                ref={utilityScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={handleUtilityScroll}
                style={styles.utilitiesScrollView}
                contentContainerStyle={styles.utilitiesScrollContent}
              >
                {/* Mục 1: Lịch hẹn cá nhân */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: GAP }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push({ pathname: '/booking', params: { tab: 'appointment' } }))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="calendar-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('personalSchedule')}
                  </Text>
                </ScalePressable>

                {/* Mục 2: Lịch dịch vụ */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: GAP }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push({ pathname: '/booking', params: { tab: 'service' } }))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="calendar-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('serviceSchedule')}
                  </Text>
                </ScalePressable>

                {/* Mục 3: Lịch sử gia hạn */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: GAP }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push('/renewal-history'))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="newspaper-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('renewalHistory')}
                  </Text>
                </ScalePressable>

                {/* Mục 4: Lớp cộng đồng */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: GAP }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push('/community-classes'))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="layers-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('communityClassUtility')}
                  </Text>
                </ScalePressable>

                {/* Mục 5: Lớp đã tham gia */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: GAP }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push('/joined-classes'))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="people-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('joinedClassUtility')}
                  </Text>
                </ScalePressable>

                {/* Mục 6: Lịch sử vào phòng (Nút mới bổ sung) */}
                {/* 
                1. Đây là code để hiển thị nút tiện ích Lịch sử vào phòng (Nút 6)
                2. Cách code hoạt động: Kích thước tính toán width: buttonWidth, marginRight: GAP; icon thẻ đánh dấu sách nét mảnh Ionicons name="bookmark-outline" màu xanh dương #0088FF;
                   chống bôi xanh selectable={false}, numberOfLines={2} hiển thị đầy đủ tên nút không bị cắt; khi kéo chuột trên 5px sẽ cuộn danh sách và không kích hoạt click
              */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: GAP }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push('/checkin-history'))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="bookmark-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('roomCheckinUtility')}
                  </Text>
                </ScalePressable>

                {/* Mục 7: Lịch sử dịch vụ (Nút mới bổ sung) */}
                {/* 
                1. Đây là code để hiển thị nút tiện ích Lịch sử dịch vụ (Nút 7)
                2. Cách code hoạt động: Sử dụng đúng icon hình người đứng nét mảnh màu xanh dương Ionicons name="body-outline" đồng bộ thiết kế (thay thế cho accessibility-outline tránh nhìn nhầm thành hình ngôi sao);
                   chiều rộng nới nhẹ width: buttonWidth + 8, numberOfLines={2} hiển thị trọn vẹn 2 dòng chữ "Lịch sử\ndịch vụ" tuyệt đối không bị cắt dấu ba chấm;
                   khi kéo chuột trên 5px sẽ cuộn mượt mà; click nhẹ dưới 5px mới nhận lệnh điều hướng
              */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: GAP }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push('/service-history'))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="body-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('serviceHistoryUtility')}
                  </Text>
                </ScalePressable>

                {/* Mục 8: Mã giảm giá (Nút mới bổ sung) */}
                {/* 
                1. Đây là code để hiển thị nút tiện ích Mã giảm giá (Nút 8)
                2. Cách code hoạt động: Kích thước tính toán width: buttonWidth, marginRight: 0; icon vé voucher giảm giá đặt nghiêng nét mảnh Ionicons name="ticket-outline" màu xanh dương #0088FF;
                   chống bôi xanh selectable={false}, numberOfLines={2} hiển thị trọn vẹn "Mã\ngiảm giá"; khi click nhẹ dưới 5px mới nhận lệnh
              */}
                <ScalePressable
                  style={[styles.utilityItemDynamic, { width: buttonWidth, marginRight: 0 }]}
                  activeOpacity={0.7}
                  draggable={false}
                  onPress={() => handleUtilityPress(() => router.push('/vouchers'))}
                >
                  <View
                    style={[styles.utilityIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    draggable={false}
                  >
                    <Ionicons name="ticket-outline" size={26} color="#0088FF" />
                  </View>
                  <Text
                    numberOfLines={2}
                    selectable={false}
                    style={[styles.utilityItemText, { width: buttonWidth + 8, marginHorizontal: -4, color: isDarkMode ? '#CBD5E1' : '#64748B' }]}
                  >
                    {t('discountCodeUtility')}
                  </Text>
                </ScalePressable>
              </ScrollView>
            </View>

            {/* 
            1. Đây là code để hiển thị bộ chỉ báo cuộn "Hiệu ứng Slime" (Liquid / Gooey Stretch Effect) dưới hàng Tiện ích
            2. Cách code hoạt động:
               - Khung rãnh trượt (Track): width: 32px, height: 6px, borderRadius: 999, backgroundColor: #E2E8F0 (hoặc #334155 ở Dark Mode), padding: 0, overflow: 'hidden';
               - Giọt Slime xanh dương (#0088FF) bên trong: borderRadius: 999, position: 'absolute', top: 0, left: 0, height: 6px, co giãn và biến dạng mượt mà theo slimeWidth, slimeTranslateX và slimeScaleY;
               - Bấm vào nửa trái (clickX <= 16) hoặc nửa phải (clickX > 16) của rãnh trượt để chuyển trang với hiệu ứng giọt Slime phóng đàn hồi Animated.spring.
          */}
            <View style={styles.indicatorContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
                onPress={(e) => {
                  const clickX = e.nativeEvent?.locationX ?? 0;
                  if (clickX > 16) {
                    goToPage(1);
                  } else {
                    goToPage(0);
                  }
                }}
                style={[
                  styles.indicatorTrack,
                  { backgroundColor: isDarkMode ? '#334155' : '#E2E8F0' },
                ]}
              >
                <Animated.View
                  style={[
                    styles.indicatorSlime,
                    {
                      width: slimeWidth,
                      transform: [
                        { translateX: slimeTranslateX },
                        { scaleY: slimeScaleY },
                      ],
                    },
                  ]}
                />
              </TouchableOpacity>
            </View>


            {/* -------------------------------------------------------- */}
            {/* PHẦN 3: GÓI HỘI VIÊN / GÓI DỊCH VỤ                      */}
            {/* -------------------------------------------------------- */}
            {/* 
            1. Đây là code để hiển thị thanh chuyển đổi Tab (Gói Hội Viên và Gói Dịch Vụ)
            2. Cách code hoạt động: Sử dụng 2 nút TouchableOpacity đặt cạnh nhau với font-weight: 600 SemiBold thanh thoát.
               Khi người dùng bấm vào tab nào, state activeTab sẽ đổi giá trị, từ đó render chữ màu xanh dương #007AFF
               kèm đường gạch chân màu xanh (activeUnderline) bên dưới tab được chọn.
          */}
            <View style={styles.tabsRow}>

              {/* Tab 1: Gói Hội Viên */}
              <TouchableOpacity
                style={styles.tabButton}
                onPress={() => setPackageTab('HOI_VIEN')}
                activeOpacity={0.7}
              >
                <Text style={packageTab === 'HOI_VIEN' ? styles.tabTextActive : [styles.tabTextInactive, { color: isDarkMode ? '#94A3B8' : '#64748B' }]}>
                  {t('memberPackages')}
                </Text>
                {packageTab === 'HOI_VIEN' && <View style={styles.tabUnderline} />}
              </TouchableOpacity>

              {/* Tab 2: Gói Dịch Vụ */}
              <TouchableOpacity
                style={styles.tabButton}
                onPress={() => setPackageTab('DICH_VU')}
                activeOpacity={0.7}
              >
                <Text style={packageTab === 'DICH_VU' ? styles.tabTextActive : [styles.tabTextInactive, { color: isDarkMode ? '#94A3B8' : '#64748B' }]}>
                  {t('servicePackages')}
                </Text>
                {packageTab === 'DICH_VU' && <View style={styles.tabUnderline} />}
              </TouchableOpacity>

            </View>

            {/* 
            1. Đây là code để hiển thị lưới danh sách các thẻ gói tập hội viên hoặc gói dịch vụ PT theo tab được chọn
            2. Cách code hoạt động: Dựa vào state packageTab ('HOI_VIEN' hoặc 'DICH_VU'):
               - Khi chọn 'HOI_VIEN': Hiển thị 2 thẻ gói tháng "Gói 1 tháng" (320.000) và "Gói 3 + 1 tháng" (960.000).
               - Khi chọn 'DICH_VU': Hiển thị 2 thẻ dịch vụ PT riêng biệt "Gói PT 3 buổi" (900.000) và "Gói PT 12 buổi" (3.200.000) cùng logo GS GAYS STATION.
               Phân tách độc lập hoàn toàn dữ liệu giữa 2 tab, đảm bảo trải nghiệm trực quan rõ ràng.
          */}
            <View style={styles.packageGridRow}>

              {packageTab === 'HOI_VIEN' ? (
                <>
                  {/* 
                  1. Đây là code để hiển thị Thẻ gói 1: "Gói 1 tháng" đồng bộ đơn giá MySQL và phản hồi chạm mượt
                  2. Cách code hoạt động: Sử dụng ScalePressable activeScale={0.97}, khi nhấn kích hoạt router.push('/package-detail') truyền thông số sống từ MySQL
                */}
                  <ScalePressable
                    style={[styles.packageCard, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    activeOpacity={0.85}
                    activeScale={0.97}
                    onPress={() => router.push({
                      pathname: '/package-detail',
                      params: {
                        id: pkg1Month.id,
                        name: pkg1Month.name.toUpperCase(),
                        price: pkg1Month.price,
                        type: 'HOI_VIEN',
                        duration: pkg1Month.duration,
                      }
                    })}
                  >
                    {/* Logo GAYS STATION ở nửa trên thẻ gói */}
                    <View style={styles.packageLogoContainer}>
                      <Image
                        source={require('../assets/images/Logo_Transparent.png')}
                        style={[
                          styles.packageLogoImage,
                          isDarkMode && { filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.35))' }
                        ]}
                        resizeMode="contain"
                      />
                    </View>

                    {/* Thông tin tên gói và giá tiền ở nửa dưới đồng bộ MySQL */}
                    <View style={styles.packageInfoContainer}>
                      <Text style={[styles.packageNameLabel, { color: isDarkMode ? '#94A3B8' : '#64748B' }]}>
                        {currentLang === 'vi' ? pkg1Month.name : t('packageMonth')}
                      </Text>
                      <Text style={[styles.packagePriceText, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>{pkg1Month.price}</Text>
                    </View>
                  </ScalePressable>

                  {/* 
                  1. Đây là code để hiển thị Thẻ gói 2: "Gói 3 + 1 tháng" đồng bộ đơn giá MySQL thời gian thực
                  2. Cách code hoạt động: Sử dụng ScalePressable activeScale={0.97}, khi click chuyển sang màn hình Chi tiết gói tập với giá mới nhất từ CSDL
                */}
                  <ScalePressable
                    style={[styles.packageCard, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    activeOpacity={0.85}
                    activeScale={0.97}
                    onPress={() => router.push({
                      pathname: '/package-detail',
                      params: {
                        id: pkg3Plus1.id,
                        name: pkg3Plus1.name.toUpperCase(),
                        price: pkg3Plus1.price,
                        type: 'HOI_VIEN',
                        duration: pkg3Plus1.duration,
                      }
                    })}
                  >
                    <View style={styles.packageLogoContainer}>
                      <Image
                        source={require('../assets/images/Logo_Transparent.png')}
                        style={[
                          styles.packageLogoImage,
                          isDarkMode && { filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.35))' }
                        ]}
                        resizeMode="contain"
                      />
                    </View>

                    {/* Thông tin tên gói và giá tiền ở nửa dưới đồng bộ MySQL */}
                    <View style={styles.packageInfoContainer}>
                      <Text style={[styles.packageNameLabel, { color: isDarkMode ? '#94A3B8' : '#64748B' }]}>
                        {currentLang === 'vi' ? pkg3Plus1.name : t('packageMonthPlus')}
                      </Text>
                      <Text style={[styles.packagePriceText, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>{pkg3Plus1.price}</Text>
                    </View>
                  </ScalePressable>
                </>
              ) : (
                <>
                  {/* 
                  1. Đây là code để hiển thị Thẻ dịch vụ PT 1: "Gói PT 3 buổi" đồng bộ đơn giá MySQL
                  2. Cách code hoạt động: Sử dụng ScalePressable activeScale={0.97}, khi click chuyển sang /package-detail với loại DICH_VU
                */}
                  <ScalePressable
                    style={[styles.packageCard, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    activeOpacity={0.85}
                    activeScale={0.97}
                    onPress={() => router.push({
                      pathname: '/package-detail',
                      params: {
                        id: pkgPt3.id,
                        name: pkgPt3.name.toUpperCase(),
                        price: pkgPt3.price,
                        type: 'DICH_VU',
                        duration: pkgPt3.duration,
                      }
                    })}
                  >
                    {/* Logo GS GAYS STATION nhận diện thương hiệu */}
                    <View style={styles.packageLogoContainer}>
                      <Image
                        source={require('../assets/images/Logo_Transparent.png')}
                        style={[
                          styles.packageLogoImage,
                          isDarkMode && { filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.35))' }
                        ]}
                        resizeMode="contain"
                      />
                    </View>

                    {/* Thông tin tên gói dịch vụ PT 3 buổi và đơn giá MySQL */}
                    <View style={styles.packageInfoContainer}>
                      <Text style={[styles.packageNameLabel, { color: isDarkMode ? '#94A3B8' : '#64748B' }]}>
                        {currentLang === 'vi' ? pkgPt3.name : t('packagePt3Label')}
                      </Text>
                      <Text style={[styles.packagePriceText, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>{pkgPt3.price}</Text>
                    </View>
                  </ScalePressable>

                  {/* 
                  1. Đây là code để hiển thị Thẻ dịch vụ PT 2: "Gói PT 12 buổi" đồng bộ đơn giá MySQL
                  2. Cách code hoạt động: Sử dụng ScalePressable activeScale={0.97}, khi click chuyển sang /package-detail với loại DICH_VU
                */}
                  <ScalePressable
                    style={[styles.packageCard, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    activeOpacity={0.85}
                    activeScale={0.97}
                    onPress={() => router.push({
                      pathname: '/package-detail',
                      params: {
                        id: pkgPt12.id,
                        name: pkgPt12.name.toUpperCase(),
                        price: pkgPt12.price,
                        type: 'DICH_VU',
                        duration: pkgPt12.duration,
                      }
                    })}
                  >
                    {/* Logo GS GAYS STATION nhận diện thương hiệu */}
                    <View style={styles.packageLogoContainer}>
                      <Image
                        source={require('../assets/images/Logo_Transparent.png')}
                        style={[
                          styles.packageLogoImage,
                          isDarkMode && { filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.35))' }
                        ]}
                        resizeMode="contain"
                      />
                    </View>

                    {/* Thông tin tên gói dịch vụ PT 12 buổi và đơn giá MySQL */}
                    <View style={styles.packageInfoContainer}>
                      <Text style={[styles.packageNameLabel, { color: isDarkMode ? '#94A3B8' : '#64748B' }]}>
                        {currentLang === 'vi' ? pkgPt12.name : t('packagePt12Label')}
                      </Text>
                      <Text style={[styles.packagePriceText, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>{pkgPt12.price}</Text>
                    </View>
                  </ScalePressable>
                </>
              )}

            </View>

            {/* 
            // Đây là code để hiển thị / xử lý khoảng đệm đáy bên trong khối nội dung chính
            // Cách code hoạt động: Đã loại bỏ thẻ View spacer 100px riêng lẻ; toàn bộ khoảng đệm an toàn được quản lý trực tiếp bằng paddingBottom: 120px của mainContentSheet, đảm bảo nền trắng phủ kín liên tục xuống đáy màn hình lót sau thanh menu.
            // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
            // 2. Test Case (Trường hợp kiểm thử):
            //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
            //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
            //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính (#121212) mà không bị lệch tông màu.
          */}

          </View>

        </ScrollView>

        {/* ======================================================== */}
        {/* KHU VỰC 3: THANH MENU ĐIỀU HƯỚNG NỔI (FLOATING PILL BAR) */}
        {/* ======================================================== */}
        {/* 
        // Đây là code để hiển thị / xử lý lớp nền che đáy khu vực Home Indicator (Bottom Mask)
        // Cách code hoạt động: Đặt View cố định sát đáy (position: 'absolute', bottom: 0, left: 0, right: 0, height: 45) với backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' đồng bộ tuyệt đối với màu nền trắng tinh của nội dung chính, zIndex: 90 lót ngay phía sau thanh menu nổi (zIndex: 100), che khuất nội dung cuộn mà không để lộ vệt xám.
        // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
        // 2. Test Case (Trường hợp kiểm thử):
        //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
        //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
        //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính (#121212) mà không bị lệch tông màu.
      */}
        <View
          style={[
            styles.bottomBarMask,
            { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' },
          ]}
          pointerEvents="none"
        />

        <View style={styles.floatingNavWrapper}>
          <View style={[styles.floatingNavBar, { backgroundColor: colors.navBg, borderColor: colors.navBorder }]}>

            {/* 
            1. Đây là code để hiển thị Mục 1: "Trang chủ" theo phong cách Minimalist & Luxury iOS kèm hiệu ứng Spring Touch
            2. Cách code hoạt động: Sử dụng ScalePressable đàn hồi co nhỏ scale(0.96) khi bấm và bung lại scale(1.0) khi thả;
               Quản lý duy nhất 1 trạng thái activeTab ('home');
               - Nền sau icon hoàn toàn trong suốt trên nền tinh khiết của thanh menu.
               - Sử dụng thẻ <Image> nạp file ảnh Logo_Transparent.png tách nền trong suốt của dự án (GS - GAYS STATION).
               - Khi Active (activeTab === 'home'): hiển thị ảnh nguyên bản sắc nét kèm hiệu ứng drop-shadow ánh xanh ở Dark Mode, chữ in đậm vừa (font-weight: 600) màu xanh #0088FF.
               - Khi Inactive: tự động chuyển sang màu xám dịu bằng filter: 'grayscale(100%) opacity(...)', tuyệt đối không dùng brightness(0) hay đổ màu nền đen.
          */}
            <ScalePressable
              style={styles.navItem}
              onPress={() => { }}
              activeOpacity={0.7}
            >
              <View style={styles.navIconContainer}>
                <Image
                  source={require('../assets/images/Logo_Transparent.png')}
                  style={[
                    styles.navLogoImage,
                    activeTab === 'home'
                      ? (isDarkMode ? styles.navLogoImageActiveDark : styles.navLogoImageActiveLight)
                      : (isDarkMode ? styles.navLogoImageInactiveDark : styles.navLogoImageInactiveLight),
                  ]}
                  resizeMode="contain"
                />
              </View>
              <Text style={[styles.navItemText, { color: isDarkMode ? '#94A3B8' : '#64748B' }, activeTab === 'home' && styles.navItemTextActive]}>
                {t('navHome')}
              </Text>
            </ScalePressable>

            {/* 
            1. Đây là code để hiển thị Mục 2: "Hợp đồng" kèm hiệu ứng Spring Touch
            2. Cách code hoạt động: Sử dụng ScalePressable; khi active hiển thị icon tô đặc (document-text) màu xanh #0088FF và chữ xanh in đậm 600;
               khi không chọn hiển thị icon nét mảnh (document-text-outline) màu xám trung tính và chữ xám dịu mắt;
               khi người dùng bấm vào sẽ điều hướng sang màn hình Hợp đồng (/contract) bằng router.push('/contract').
          */}
            <ScalePressable
              style={styles.navItem}
              onPress={() => router.push('/contract')}
              activeOpacity={0.7}
            >
              <View style={styles.navIconContainer}>
                <Ionicons
                  name={activeTab === 'contract' ? 'document-text' : 'document-text-outline'}
                  size={23}
                  color={activeTab === 'contract' ? '#0088FF' : (isDarkMode ? '#94A3B8' : '#64748B')}
                />
              </View>
              <Text style={[styles.navItemText, { color: isDarkMode ? '#94A3B8' : '#64748B' }, activeTab === 'contract' && styles.navItemTextActive]}>
                {t('navContract')}
              </Text>
            </ScalePressable>

            {/* 
            1. Đây là code để hiển thị Mục 3: "Tập luyện" kèm hiệu ứng Spring Touch
            2. Cách code hoạt động: Sử dụng ScalePressable; khi active hiển thị icon tô đặc (watch) màu xanh #0088FF và chữ xanh in đậm 600;
               khi không chọn hiển thị icon nét mảnh (watch-outline) màu xám trung tính và chữ xám dịu mắt;
               khi bấm vào sẽ điều hướng sang màn hình Tập luyện (/workout) bằng router.push('/workout').
          */}
            <ScalePressable
              style={styles.navItem}
              onPress={() => router.push('/workout')}
              activeOpacity={0.7}
            >
              <View style={styles.navIconContainer}>
                <Ionicons
                  name={activeTab === 'workout' ? 'watch' : 'watch-outline'}
                  size={23}
                  color={activeTab === 'workout' ? '#0088FF' : (isDarkMode ? '#94A3B8' : '#64748B')}
                />
              </View>
              <Text style={[styles.navItemText, { color: isDarkMode ? '#94A3B8' : '#64748B' }, activeTab === 'workout' && styles.navItemTextActive]}>
                {t('navWorkout')}
              </Text>
            </ScalePressable>

            {/* 
            1. Đây là code để hiển thị Mục 4: "Thông báo" (Kèm Badge đỏ số 11) kèm hiệu ứng Spring Touch
            2. Cách code hoạt động: Sử dụng ScalePressable; khi active hiển thị icon tô đặc (notifications) màu xanh #0088FF;
               khi không chọn hiển thị icon nét mảnh (notifications-outline) màu xám trung tính;
               góc trên bên phải gắn một badge hình tròn màu đỏ tươi #EF4444 hiển thị số "11" màu trắng nổi bật.
          */}
            <ScalePressable
              style={styles.navItem}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
            >
              <View style={styles.navIconContainer}>
                <Ionicons
                  name={activeTab === 'notifications' ? 'notifications' : 'notifications-outline'}
                  size={23}
                  color={activeTab === 'notifications' ? '#0088FF' : (isDarkMode ? '#94A3B8' : '#64748B')}
                />
                {/* Badge hình tròn màu đỏ tươi (#EF4444) đếm thông báo chưa đọc thực tế từ MySQL */}
                {unreadNotificationCount > 0 && (
                  <View style={styles.navBadge}>
                    <Text style={styles.navBadgeText}>{unreadNotificationCount}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.navItemText, { color: isDarkMode ? '#94A3B8' : '#64748B' }, activeTab === 'notifications' && styles.navItemTextActive]}>
                {t('navNotifications')}
              </Text>
            </ScalePressable>

            {/* 
            1. Đây là code để hiển thị Mục 5: "Tài khoản" kèm hiệu ứng Spring Touch
            2. Cách code hoạt động: Sử dụng ScalePressable; khi active hiển thị icon tô đặc (person) màu xanh #0088FF;
               khi không chọn hiển thị icon nét mảnh (person-outline) màu xám trung tính;
               khi bấm kích hoạt router.push('/account') để chuyển hướng sang màn hình Tài khoản.
          */}
            <ScalePressable
              style={styles.navItem}
              onPress={() => router.push('/account')}
              activeOpacity={0.7}
            >
              <View style={styles.navIconContainer}>
                <Ionicons
                  name={activeTab === 'account' ? 'person' : 'person-outline'}
                  size={23}
                  color={activeTab === 'account' ? '#0088FF' : (isDarkMode ? '#94A3B8' : '#64748B')}
                />
              </View>
              <Text style={[styles.navItemText, { color: isDarkMode ? '#94A3B8' : '#64748B' }, activeTab === 'account' && styles.navItemTextActive]}>
                {t('navAccount')}
              </Text>
            </ScalePressable>

          </View>
        </View>

        {/* ======================================================== */}
        {/* BOTTOM SHEET: CHỌN LOẠI HỢP ĐỒNG (MODAL TRƯỢT TỪ ĐÁY)    */}
        {/* ======================================================== */}
        {/* 
        1. Đây là code để hiển thị Bottom Sheet trượt từ đáy màn hình lên cho phép chọn loại hợp đồng
        2. Cách code hoạt động: Sử dụng thẻ Modal với animationType="slide" và transparent={true} để che phủ lên toàn bộ giao diện (kể cả thanh menu dưới đáy).
           Lớp phủ nền tối mờ rgba(0, 0, 0, 0.5) cho phép bấm ra ngoài vùng tối để đóng Bottom Sheet.
           Khung nội dung bo tròn 2 góc trên 24px (nền trắng / #1E293B khi ở Dark Mode), thanh gạch ngang nhỏ màu xanh #0088FF ở giữa mép trên,
           kèm 2 dòng lựa chọn "Hợp đồng hội viên" (icon people) và "Hợp đồng dịch vụ" (icon barbell). Khi người dùng bấm chọn một dòng,
           state contractType sẽ cập nhật tương ứng và Bottom Sheet tự động đóng lại.
      */}
        <Modal
          visible={showContractTypeModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowContractTypeModal(false)}
        >
          <View style={styles.modalOverlay}>
            {/* Lớp nền tối mờ phủ phía trên - bấm ra ngoài vùng tối sẽ đóng Bottom Sheet */}
            <TouchableOpacity
              style={styles.modalBackdropDismiss}
              activeOpacity={1}
              onPress={() => setShowContractTypeModal(false)}
            />

            {/* Khung Bottom Sheet trượt từ dưới đáy màn hình lên */}
            <View style={[styles.bottomSheetContainer, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF' }]}>
              {/* Thanh gạch ngang nhỏ (drag indicator) màu xanh dương */}
              <View style={styles.dragIndicator} />

              {/* Dòng tiêu đề "Chọn loại hợp đồng" căn giữa */}
              <Text style={[styles.bottomSheetTitle, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>
                {t('selectContractType')}
              </Text>

              {/* Danh sách 2 dòng lựa chọn xếp dọc */}
              <View style={styles.bottomSheetOptionsList}>

                {/* Dòng 1: Icon 2 người dùng (people) + Chữ "Hợp đồng hội viên" */}
                <TouchableOpacity
                  style={styles.bottomSheetOptionItem}
                  activeOpacity={0.7}
                  onPress={() => {
                    setContractType('HOI_VIEN');
                    setShowContractTypeModal(false);
                  }}
                >
                  <Ionicons
                    name="people"
                    size={24}
                    color={isDarkMode ? '#F8FAFC' : '#0F172A'}
                    style={styles.bottomSheetOptionIcon}
                  />
                  <Text style={[styles.bottomSheetOptionText, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>
                    {t('membershipContract')}
                  </Text>
                </TouchableOpacity>

                {/* Dòng 2: Icon quả tạ tay (dumbbell) + Chữ "Hợp đồng dịch vụ" */}
                <TouchableOpacity
                  style={styles.bottomSheetOptionItem}
                  activeOpacity={0.7}
                  onPress={() => {
                    setContractType('DICH_VU');
                    setShowContractTypeModal(false);
                  }}
                >
                  <Ionicons
                    name="barbell"
                    size={24}
                    color={isDarkMode ? '#F8FAFC' : '#0F172A'}
                    style={styles.bottomSheetOptionIcon}
                  />
                  <Text style={[styles.bottomSheetOptionText, { color: isDarkMode ? '#F8FAFC' : '#0F172A' }]}>
                    {t('serviceContract')}
                  </Text>
                </TouchableOpacity>

              </View>

            </View>
          </View>
        </Modal>

        {/* 
        1. Đây là code để hiển thị Bottom Sheet Modal chọn chi nhánh phòng tập trên trang chủ
        2. Cách code hoạt động: Sử dụng khung bao ngoài phủ toàn màn hình với nền đen mờ rgba(0, 0, 0, 0.45),
           justifyContent: 'flex-end'; bấm ra vùng tối phía trên sẽ kích hoạt đóng modal; khung nội dung bên dưới
           giới hạn maxHeight: '72%', height: 520, bo tròn 2 góc trên 24px, paddingBottom: 28 tránh thanh Home Indicator
           và overflow: 'hidden'; phần Header cố định gồm thanh gạch nắm nhỏ (width: 40, height: 4, borderRadius: 2,
           backgroundColor: '#CBD5E1'), tiêu đề "Chọn chi nhánh" kèm nút đóng (X), và ô tìm kiếm chi nhánh lọc thời gian thực;
           bên dưới là ScrollView chứa 16 chi nhánh có nestedScrollEnabled={true} cuộn mượt mà và bấm chọn ăn ngay tức thì
      */}
        <Modal
          visible={showBranchModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowBranchModal(false)}
        >
          <View style={styles.branchModalOverlay}>
            {/* Lớp nền tối mờ phía trên - bấm ra ngoài để đóng Bottom Sheet */}
            <TouchableOpacity
              style={styles.branchModalBackdropDismiss}
              activeOpacity={1}
              onPress={() => setShowBranchModal(false)}
            />

            {/* Khung nội dung Bottom Sheet bên dưới */}
            <View
              style={[
                styles.branchSheetContainer,
                { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF' },
              ]}
            >
              {/* Header cố định của Bottom Sheet */}
              <View style={styles.branchSheetHeaderFixed}>
                {/* Thanh nắm nhỏ ở giữa */}
                <View style={styles.sheetHandleBar} />

                {/* Tiêu đề "Chọn chi nhánh" kèm nút đóng (X) */}
                <View style={styles.sheetTitleRow}>
                  <Text
                    style={[
                      styles.sheetTitle,
                      { color: isDarkMode ? '#F8FAFC' : '#0F172A' },
                    ]}
                  >
                    {t('branchesTitle') || 'Chọn chi nhánh'}
                  </Text>

                  <TouchableOpacity
                    style={[
                      styles.sheetCloseButton,
                      { backgroundColor: isDarkMode ? '#334155' : '#F1F5F9' },
                    ]}
                    onPress={() => setShowBranchModal(false)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close" size={18} color={isDarkMode ? '#CBD5E1' : '#64748B'} />
                  </TouchableOpacity>
                </View>

                {/* Ô tìm kiếm chi nhánh lọc thời gian thực */}
                <View
                  style={[
                    styles.sheetSearchBox,
                    {
                      backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
                      borderColor: isDarkMode ? '#334155' : '#E2E8F0',
                    },
                  ]}
                >
                  <Ionicons
                    name="search"
                    size={18}
                    color="#0088FF"
                    style={{ marginRight: 8 }}
                  />
                  <TextInput
                    style={[
                      styles.sheetSearchInput,
                      { color: isDarkMode ? '#F8FAFC' : '#0F172A' },
                    ]}
                    placeholder={t('enterSearchContent') || 'Tìm kiếm theo tên chi nhánh, địa chỉ...'}
                    placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'}
                    value={branchSearchText}
                    onChangeText={setBranchSearchText}
                    autoCorrect={false}
                  />
                  {branchSearchText.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setBranchSearchText('')}
                      activeOpacity={0.7}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="close-circle" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Danh sách 16 chi nhánh cuộn dọc mượt mà với chuột và cảm ứng */}
              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
                keyboardShouldPersistTaps="handled"
              >
                {filteredBranches.map((item) => {
                  const isSelected = selectedBranch === item.name;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.branchItemRow,
                        {
                          borderBottomColor: isDarkMode ? '#334155' : '#F1F5F9',
                          backgroundColor: isSelected
                            ? (isDarkMode ? 'rgba(0, 136, 255, 0.16)' : 'rgba(0, 136, 255, 0.08)')
                            : 'transparent',
                        },
                      ]}
                      activeOpacity={0.7}
                      onPress={() => {
                        setSelectedBranch(item.name);
                        setShowBranchModal(false);
                      }}
                    >
                      <Ionicons
                        name="location"
                        size={22}
                        color={isSelected ? '#0088FF' : (isDarkMode ? '#64748B' : '#94A3B8')}
                        style={styles.branchItemIcon}
                      />

                      <View style={styles.branchItemDetails}>
                        <Text
                          style={[
                            styles.branchItemName,
                            { color: isSelected ? '#0088FF' : (isDarkMode ? '#F8FAFC' : '#0F172A') },
                          ]}
                        >
                          {item.name}
                        </Text>
                        <Text
                          style={[
                            styles.branchItemPhone,
                            { color: isSelected ? '#0088FF' : (isDarkMode ? '#94A3B8' : '#64748B') },
                          ]}
                        >
                          {t('branchPhoneNumber') || 'Hotline:'} {item.phone}
                        </Text>
                        <Text
                          style={[
                            styles.branchItemAddress,
                            { color: isSelected ? '#0088FF' : (isDarkMode ? '#64748B' : '#94A3B8') },
                          ]}
                        >
                          {item.address}
                        </Text>
                      </View>

                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#0088FF"
                          style={{ alignSelf: 'center', marginLeft: 8 }}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>

      </ScreenTransitionWrapper>
    </SafeAreaView>
  );
}

// ==========================================
// ĐỊNH NGHĨA BẢNG KIỂU DÁNG (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  // Đây là code để hiển thị / xử lý khung an toàn SafeAreaView ngoài cùng của màn hình Trang chủ
  // Cách code hoạt động: flex: 1 để chiếm toàn bộ màn hình; backgroundColor: '#FFFFFF' ở Light Mode (và #121212 ở Dark Mode) giúp nền dưới đáy đồng nhất, không còn vệt xám; không dùng thuộc tính viết tắt background
  // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
  // 2. Test Case (Trường hợp kiểm thử):
  //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
  //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
  //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính (#121212) mà không bị lệch tông màu.
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    position: 'relative',
    paddingTop: 0,
  },

  // Đây là code để hiển thị / xử lý ScrollView cuộn trang chính
  // Cách code hoạt động: flex: 1 và backgroundColor: '#FFFFFF' giúp vùng cuộn bao phủ toàn bộ diện tích hiển thị với nền trắng sạch sẽ, không dùng background viết tắt
  // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
  // 2. Test Case (Trường hợp kiểm thử):
  //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
  //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
  //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính (#121212) mà không bị lệch tông màu.
  scrollView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  // Đây là code để hiển thị / xử lý nội dung bên trong ScrollView cuộn trang chính
  // Cách code hoạt động: Thiết lập flexGrow: 1 để nội dung luôn giãn kín 100% chiều cao màn hình; đặt paddingBottom: 0 vì toàn bộ khoảng đệm 120px đã được chuyển vào BÊN TRONG khối mainContentSheet
  // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
  // 2. Test Case (Trường hợp kiểm thử):
  //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
  //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
  //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính (#121212) mà không bị lệch tông màu.
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 0,
  },

  // 1. Đây là code để hiển thị khung bao chứa hệ thống Banner Carousel tràn viền Edge-to-Edge
  // 2. Cách code hoạt động: Tăng chiều cao lên 260px đảm bảo đủ không gian cho thanh tìm kiếm nổi ở đỉnh (top: 52px),
  //    tiêu đề và thẻ quyền lợi ở giữa không bị tràn chữ, cùng dải chấm chỉ báo thông thoáng ở đáy (bottom: 30px)
  bannerContainer: {
    width: '100%',
    height: 260,
    position: 'relative',
    backgroundColor: '#0F172A',
    overflow: 'hidden',
  },

  // 1. Đây là style cho khung wrapper bao bọc Carousel 5 Banner
  // 2. Cách code hoạt động: Chiều cao 260px, overflow: 'hidden', chặn bôi đen văn bản khi kéo chuột (userSelect: 'none'), đổi con trỏ chuột sang 'grab' và touchAction: 'pan-y'
  bannerCarouselWrapper: {
    width: '100%',
    height: 260,
    overflow: 'hidden',
    ...Platform.select({
      web: {
        userSelect: 'none',
        cursor: 'grab',
        touchAction: 'pan-y',
      },
    }),
  },

  // 1. Đây là style cho dải bannerTrack chứa 5 slide cuộn ngang
  // 2. Cách code hoạt động: Sắp xếp 5 slide theo hàng ngang (flexDirection: 'row'), chiều cao 260px, điều khiển trực tiếp bằng Animated.View translateX 60FPS
  bannerTrack: {
    flexDirection: 'row',
    height: 260,
  },

  // 1. Đây là style cho từng Slide trong Banner Carousel
  // 2. Cách code hoạt động: Chiều cao 260px, định vị tương đối để làm gốc tọa độ cho các huy hiệu và lớp phủ nội dung bên trong
  bannerSlideItem: {
    height: 260,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#0F172A',
  },

  // 1. Đây là style cho Slide 2: Banner đồ họa "QUYỀN LỢI MỌI GÓI"
  // 2. Cách code hoạt động: Phối màu Cam - Đỏ năng động (#EA580C -> #F97316) với dải chuyển màu Linear Gradient
  bannerOrangeSlide: {
    backgroundColor: '#EA580C',
    ...Platform.select({
      web: {
        backgroundImage: 'linear-gradient(135deg, #C2410C 0%, #EA580C 50%, #FB923C 100%)',
      },
    }),
  },

  // Họa tiết trang trí bo tròn trên Banner Cam
  bannerOrangeDecorCircle1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    pointerEvents: 'none',
  },
  bannerOrangeDecorCircle2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
    pointerEvents: 'none',
  },

  // 1. Đây là style cho vùng chứa nội dung Slide 2: Tựa đề & Lưới 2x2 quyền lợi
  // 2. Cách code hoạt động: Đặt top: 114px (ngay dưới thanh tìm kiếm nổi top: 64px + cao 44px), bottom: 44px (cách dải chấm chỉ báo 10px),
  //    paddingHorizontal: 12px, giúp toàn bộ tiêu đề và 4 thẻ quyền lợi nằm gọn gàng bên trong khung chữ nhật mà không bị tràn hay che lấp
  bannerOrangeContentContainer: {
    position: 'absolute',
    top: 114,
    left: 12,
    right: 12,
    bottom: 44,
    justifyContent: 'center',
  },
  bannerOrangeMainTitle: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    ...Platform.select({
      web: {
        textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  bannerOrangeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bannerOrangeCard: {
    width: '48.5%',
    minHeight: 35,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 3.5,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  bannerOrangeCardIconCircle: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    flexShrink: 0,
  },
  bannerOrangeCardText: {
    color: '#FFFFFF',
    fontSize: 9.2,
    fontWeight: '600',
    lineHeight: 12.2,
    flex: 1,
  },

  // 1. Đây là style cho Slide 4: Banner đồ họa ưu đãi Gói 3 + 1 Tháng
  // 2. Cách code hoạt động: Tông màu Xanh dương thương hiệu (#0052D4 -> #0088FF)
  bannerBlueDealSlide: {
    backgroundColor: '#0052D4',
    ...Platform.select({
      web: {
        backgroundImage: 'linear-gradient(135deg, #0A192F 0%, #0052D4 50%, #0088FF 100%)',
      },
    }),
  },
  bannerBlueDecorCircle1: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    pointerEvents: 'none',
  },
  bannerBlueDecorCircle2: {
    position: 'absolute',
    bottom: -40,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(0, 136, 255, 0.2)',
    pointerEvents: 'none',
  },
  // 1. Đây là style cho vùng chứa nội dung Slide 4: Tag hot deal, tiêu đề, huy hiệu và nút bấm
  // 2. Cách code hoạt động: Đặt top: 114px, bottom: 44px căn giữa theo chiều dọc, không bị dính vào search bar hay dải chấm đáy
  bannerBlueContentContainer: {
    position: 'absolute',
    top: 114,
    left: 12,
    right: 12,
    bottom: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerHotDealTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF7A00',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    marginBottom: 4,
  },
  bannerHotDealTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  bannerBlueDealMainTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 5,
    letterSpacing: 0.4,
    ...Platform.select({
      web: {
        textShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
      },
    }),
  },
  bannerBlueBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginBottom: 5,
  },
  bannerBlueBadgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  bannerBlueBadgeText: {
    color: '#FFFFFF',
    fontSize: 8.8,
    fontWeight: '600',
  },
  // Nút bấm CTA xem chi tiết gói trên Banner 4
  bannerBlueCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 3,
    borderRadius: 999,
    ...Platform.select({
      web: {
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)',
        cursor: 'pointer',
      },
    }),
  },
  bannerBlueCtaText: {
    color: '#0052D4',
    fontSize: 9.5,
    fontWeight: '800',
  },

  // 1. Đây là style cho nhãn huy hiệu (Badge Pill) ở đáy các slide ảnh
  bannerBottomBadgeWrapper: {
    position: 'absolute',
    bottom: 50,
    left: 12,
    right: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  bannerBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(6px)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  bannerBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // 1. Đây là code để hiển thị lớp phủ mờ ở đỉnh ảnh Banner
  // 2. Cách code hoạt động: dùng backgroundColor với mã màu rgba trong suốt thay cho thuộc tính background viết tắt để tương thích hoàn toàn với StyleSheet của React Native, giúp tạo độ sâu dịu mắt cho vùng camera Dynamic Island mà không gây lỗi Invalid style property
  bannerTopGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 95,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },

  // 1. Đây là style cho ảnh Banner phòng tập
  // 2. Cách code hoạt động: Chiều rộng 100% và chiều cao 100% bao phủ kín khung cha; chặn kéo ảnh mặc định của trình duyệt web (userSelect: 'none', pointerEvents: 'none')
  bannerImage: {
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: {
        userSelect: 'none',
        pointerEvents: 'none',
      },
    }),
  },

  // 1. Đây là style cho lớp bao bọc thanh tìm kiếm
  // 2. Cách code hoạt động: position: 'absolute' và top: 64px để ghim thanh tìm kiếm cách an toàn phía dưới cụm camera Dynamic Island, zIndex: 99 và elevation: 99 nổi bật lên trên toàn bộ các slide banner
  searchBarWrapper: {
    position: 'absolute',
    top: 64,
    left: 16,
    right: 16,
    zIndex: 99,
    elevation: 99,
  },

  // 1. Đây là style cho thanh tìm kiếm Search Bar dạng viên thuốc màu trắng nổi trên Banner
  // 2. Cách code hoạt động: width: '100%', height: 44px, borderRadius: 22px tạo bo tròn gọn gàng thanh thoát dạng viên thuốc,
  //    paddingHorizontal: 14px, nền trắng tinh khôi (#FFFFFF), flexDirection: 'row', alignItems: 'center', đổ bóng nổi khối
  searchBar: {
    width: '100%',
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 4,
    zIndex: 99,
    elevation: 99,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.9)',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 18px rgba(0, 0, 0, 0.18)',
        cursor: 'pointer',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 8,
      },
    }),
  },

  // 1. Đây là style cho khung logo tròn trong thanh tìm kiếm
  // 2. Cách code hoạt động: width: 30, height: 30, borderRadius: 15 tạo vòng tròn thanh thoát chứa logo Gays Station
  searchLogoCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },

  // 1. Đây là style cho ảnh logo trong thanh tìm kiếm
  // 2. Cách code hoạt động: Kích thước 24x24 vừa vặn bên trong vòng tròn
  searchLogoImage: {
    width: 24,
    height: 24,
  },

  // 1. Đây là style cho ô nhập liệu tìm kiếm TextInput
  // 2. Cách code hoạt động: flex: 1 giúp ô nhập chiếm trọn không gian trống ở giữa, font chữ Plus Jakarta Sans Regular thanh thoát, màu đen than #0F172A
  searchInput: {
    flex: 1,
    height: 36,
    paddingHorizontal: 10,
    fontSize: 13.5,
    fontFamily: FONT_REGULAR,
    color: '#0F172A',
  },

  // 1. Đây là style cho khung chứa chữ placeholder luân chuyển
  // 2. Cách code hoạt động: flex: 1, height: 36, justifyContent: 'center' để căn giữa dòng chữ theo chiều dọc
  searchPlaceholderContainer: {
    flex: 1,
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },

  // 1. Đây là style cho dòng chữ placeholder tự động luân chuyển
  // 2. Cách code hoạt động: fontSize: 13.5, font chữ Plus Jakarta Sans Regular thanh lịch, không bị ngắt dòng
  searchInputPlaceholder: {
    fontSize: 13.5,
    fontFamily: FONT_REGULAR,
    color: '#0F172A',
    fontWeight: '500',
  },

  // 1. Đây là style cho nút icon kính lúp màu xanh bên phải thanh tìm kiếm
  // 2. Cách code hoạt động: Vòng tròn nền xám xanh nhạt #F1F5F9, kích thước 28x28 chứa icon search xanh dương #0088FF
  searchButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 1. Đây là style cho dãy 5 chấm chỉ báo trang banner (Pagination Dots)
  // 2. Cách code hoạt động: Đặt bottom: 34px và left: 0, right: 0 với justifyContent: 'center' để căn giữa chính xác 100% theo chiều ngang;
  //    cách đường bo cong của thẻ Hợp đồng hội viên 16px (do mainContentSheet có marginTop: -18px, 34 - 18 = 16px),
  //    tuyệt đối không bị dính vào nội dung chữ bên trên và không bị đè bởi đường bo cong hay bóng đổ của thẻ trắng bên dưới.
  paginationDots: {
    position: 'absolute',
    bottom: 34,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 25,
  },

  // 1. Đây là style cho vùng chạm của từng chấm chỉ báo
  // 2. Cách code hoạt động: Tăng diện tích chạm (paddingVertical: 6, paddingHorizontal: 4) giúp người dùng dễ dàng bấm chọn slide trên cả chuột và màn hình cảm ứng
  dotTouchWrapper: {
    paddingVertical: 6,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },

  // Đây là code để hiển thị / xử lý dải chấm chỉ báo Slime màu trắng trên Banner
  // Cách code hoạt động: Chiều cao 6px, borderRadius: 3px (khi chiều rộng giãn từ 6px -> 20px sẽ tự động biến thành viên thuốc mượt mà),
  //    sử dụng backgroundColor: '#FFFFFF' (không dùng background viết tắt tránh crash), kết hợp đổ bóng nhẹ shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 3
  //    giúp hạt Slime màu trắng luôn nổi bật, sắc nét trên cả nền ảnh phòng tập màu sáng
  dotBase: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
        elevation: 3,
      },
    }),
  },

  // 1. Đây là style cho chấm tròn đang active
  // 2. Cách code hoạt động: Dạng viên thuốc thanh mảnh width: 18px, height: 6px, bo góc 3px, màu trắng sáng nổi bật trên nền banner
  dotActive: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 3,
    ...Platform.select({
      web: {
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.4,
        shadowRadius: 2,
      },
    }),
  },

  // 1. Đây là style cho các chấm tròn không active
  // 2. Cách code hoạt động: Dạng chấm nhỏ tròn width: 6px, height: 6px, bo góc 3px, màu trắng rgba(255, 255, 255, 0.5)
  dotInactive: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 3,
  },

  // Đây là code để hiển thị / xử lý khung nội dung chính nền trắng đè lên Banner
  // Cách code hoạt động: Đặt flex: 1 để tự động kéo dài giãn kín chiều cao màn hình; marginTop: -16px đè nhẹ lên ảnh banner;
  //    borderTopLeftRadius: 24, borderTopRightRadius: 24 tạo góc bo tinh tế; không đặt marginBottom;
  //    chuyển toàn bộ paddingBottom: 120 vào bên trong khối để nền trắng phủ kín toàn bộ đáy màn hình lót sau thanh menu nổi;
  //    sử dụng backgroundColor: '#FFFFFF' (không dùng background viết tắt).
  // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
  // 2. Test Case (Trường hợp kiểm thử):
  //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
  //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
  //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính (#121212) mà không bị lệch tông màu.
  // 1. Đây là style cho khung nội dung chính (mainContentSheet)
  // 2. Cách code hoạt động: Đặt flex: 1 và backgroundColor đồng bộ (#FFFFFF ở Light Mode, #121212 ở Dark Mode),
  //    marginTop: -16px đè nhẹ lên ảnh banner; tăng paddingBottom: 140px tạo khoảng thở trắng thoáng rộng phía dưới 2 thẻ gói tập,
  //    giúp thanh Bottom Navigation Bar nổi bật lên mà không đè sát vào phần giá tiền 320.000 và 960.000
  mainContentSheet: {
    flex: 1,
    marginTop: -16,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 140,
    ...Platform.select({
      web: {
        boxShadow: '0 -8px 24px rgba(0, 0, 0, 0.12)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
        elevation: 8,
      },
    }),
  },

  // 1. Đây là style cho tiêu đề mục có thể bấm (Hợp đồng hội viên)
  // 2. Cách code hoạt động: flexDirection: 'row' và justifyContent: 'space-between' tách đều tiêu đề và icon mũi tên sang 2 bên
  sectionHeaderClickable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },

  // 1. Đây là style cho cụm tiêu đề gồm icon và chữ
  // 2. Cách code hoạt động: flexDirection: 'row' và alignItems: 'center' để icon và chữ thẳng hàng
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // 1. Đây là style cho icon trước tiêu đề
  // 2. Cách code hoạt động: marginRight: 8px tạo khoảng cách vừa phải với chữ
  titleIcon: {
    marginRight: 8,
  },

  // 1. Đây là style cho chữ tiêu đề chính ("Hợp đồng hội viên", "Tiện ích")
  // 2. Cách code hoạt động: Dùng độ đậm vừa phải font-weight: 600 (SemiBold), màu đen xám than sang trọng (#0F172A), 
  //    letterSpacing: 0.2px giúp chữ thanh thoát, hiện đại và không bị thô dày
  sectionTitleBold: {
    fontSize: 17,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#0F172A',
    letterSpacing: 0.2,
  },

  // 1. Đây là style cho Thẻ thông tin gói hợp đồng (Khối Hợp đồng hội viên)
  // 2. Cách code hoạt động: Chỉnh nền màu xanh xám thật nhạt (#F8FAFC), thêm viền mảnh tinh tế (1px solid #E2E8F0), 
  //    bo góc 16px và đổ bóng mềm (0 8px 20px -4px rgba(15, 23, 42, 0.06)) tạo chiều sâu dịu nhẹ, cao cấp
  contractCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    marginTop: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      web: {
        boxShadow: '0 8px 20px -4px rgba(15, 23, 42, 0.06)',
      },
      default: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
        elevation: 3,
      },
    }),
  },

  // 1. Đây là style cho hàng trên của Thẻ hợp đồng
  // 2. Cách code hoạt động: flexDirection: 'row' và justifyContent: 'space-between' phân chia tên gói và nhãn kích hoạt
  contractCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  // 1. Đây là style cho khối chứa icon người và tên gói
  // 2. Cách code hoạt động: flexDirection: 'row' xếp icon nhóm người cạnh chữ GÓI 1 THÁNG
  packageNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // 1. Đây là style cho tên gói hợp đồng ("GÓI 1 THÁNG")
  // 2. Cách code hoạt động: Chỉnh về font-weight: 600 (SemiBold), màu đen xám than (#0F172A), 
  //    tăng nhẹ khoảng cách chữ letter-spacing: 0.4px để dòng chữ thanh thoát, tinh tế và cao cấp hơn
  packageNameText: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#0F172A',
    letterSpacing: 0.4,
  },

  // 1. Đây là style cho huy hiệu 'ĐÃ KÍCH HOẠT'
  // 2. Cách code hoạt động: backgroundColor: '#ECFDF5' (xanh ngọc nhạt thanh lịch), borderRadius: 20px bo tròn dạng viên thuốc
  statusBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },

  // 1. Đây là style cho chữ bên trong huy hiệu kích hoạt
  // 2. Cách code hoạt động: color: '#059669' (xanh ngọc đậm sang trọng), fontSize: 11, font-weight: 600, letter-spacing: 0.3px
  statusBadgeText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    letterSpacing: 0.3,
  },

  // 1. Đây là style cho hàng chứa 3 cột chỉ số tập luyện
  // 2. Cách code hoạt động: flexDirection: 'row' phân bổ đều 3 cột ngang bằng
  contractStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  // 1. Đây là style cho từng cột thống kê trong thẻ hợp đồng
  // 2. Cách code hoạt động: flex: 1 chia đều bề rộng làm 3 phần bằng nhau, alignItems: 'center' canh giữa nội dung cột
  statColumn: {
    flex: 1,
    alignItems: 'center',
  },

  // 1. Đây là style cho hàng nhãn gồm icon và chữ
  // 2. Cách code hoạt động: flexDirection: 'row' canh icon và nhãn văn bản thẳng hàng
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  // 1. Đây là style cho chữ nhãn phụ ("Đã tập", "Số ngày còn lại", "Ngày hết hạn")
  // 2. Cách code hoạt động: Dùng font-weight: 500, màu xám dịu (#64748B), fontSize: 12 tạo nét chữ nhẹ nhàng, tinh tế
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#64748B',
    letterSpacing: 0.1,
  },

  // 1. Đây là style cho các thông số số liệu ("5", "14")
  // 2. Cách code hoạt động: Chỉnh về font-weight: 600 (SemiBold), màu đen xám than (#0F172A), 
  //    tăng nhẹ letter-spacing: 0.3px giúp thông số nổi bật sắc nét mà không bị dày thô
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#0F172A',
    letterSpacing: 0.3,
  },

  // 1. Đây là style cho giá trị ngày hết hạn ("05/11/2026")
  // 2. Cách code hoạt động: Chỉnh về font-weight: 600 (SemiBold), màu đen xám than (#0F172A), 
  //    letter-spacing: 0.3px vừa vặn không bị rớt dòng và giữ tính thẩm mỹ cao
  statValueDate: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#0F172A',
    letterSpacing: 0.3,
  },

  // Đây là code định nghĩa style cho dải thông tin hội viên, hạng thẻ và dịch vụ Add-on đồng bộ MySQL trên thẻ Hợp đồng
  // Cách code hoạt động: Sử dụng nền trắng #FFFFFF, viền #E2E8F0, màu nhấn #0088FF và fontVariant tabular-nums theo chuẩn Clean Light Mode
  memberSyncStrip: {
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  memberSyncTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  memberSyncName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: FONT_SEMIBOLD,
    color: '#0F172A',
  },
  memberSyncTier: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: FONT_SEMIBOLD,
    color: '#0088FF',
  },
  memberSyncAddonRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  memberSyncAddonName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#64748B',
  },
  memberSyncAddonCredits: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: FONT_SEMIBOLD,
    color: '#0088FF',
    fontVariant: ['tabular-nums'],
  },

  // 1. Đây là style cho hàng tiêu đề của mục Tiện ích
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between' tách chữ 'Tiện ích' và chi nhánh sang 2 phía
  utilityHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 16,
  },

  // 1. Đây là style cho khung chọn chi nhánh (Combobox)
  // 2. Cách code hoạt động: flexDirection: 'row', maxWidth: '65%' để chữ địa chỉ không tràn sang đè lên tiêu đề 'Tiện ích'
  branchSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '65%',
  },

  // 1. Đây là style cho chữ địa chỉ chi nhánh
  // 2. Cách code hoạt động: fontSize: 12.5, font-weight: 500, màu xám xanh (#475569) dịu mắt
  branchText: {
    fontSize: 12.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#475569',
  },

  // 1. Đây là style cho khung bao chứa ScrollView Tiện ích (hỗ trợ kéo chuột trên Web)
  // 2. Cách code hoạt động: width: '100%', overflow: 'hidden', marginBottom: 14; bổ sung userSelect: 'none' và WebkitUserSelect: 'none' để khi kéo rê chuột không bị bôi đen văn bản hay icon
  utilitiesWrapper: {
    width: '100%',
    overflow: 'hidden',
    marginBottom: 10,
    userSelect: 'none',
    WebkitUserSelect: 'none',
    ...Platform.select({
      web: {
        userSelect: 'none',
        WebkitUserSelect: 'none',
      },
    }),
  },

  // 1. Đây là style cho ScrollView ngang của hàng Tiện ích
  // 2. Cách code hoạt động: width: '100%', overflow: 'hidden' ôm trọn bề ngang vùng hiển thị và che kín các nút vượt ngoài trang, chống bôi xanh chữ khi kéo
  utilitiesScrollView: {
    width: '100%',
    overflow: 'hidden',
    userSelect: 'none',
    WebkitUserSelect: 'none',
  },

  // 1. Đây là style cho nội dung cuộn bên trong ScrollView Tiện ích
  // 2. Cách code hoạt động: paddingHorizontal: 0, flexDirection: 'row', alignItems: 'flex-start' để xếp 8 nút liên tục theo chiều ngang, chống bôi xanh
  utilitiesScrollContent: {
    paddingHorizontal: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    userSelect: 'none',
    WebkitUserSelect: 'none',
  },

  // 1. Đây là style cho từng mục tiện ích có chiều rộng động (Dynamic Item)
  // 2. Cách code hoạt động: alignItems: 'center' căn giữa icon và chữ theo trục dọc trong từng ô nút, chống bôi xanh
  utilityItemDynamic: {
    alignItems: 'center',
    userSelect: 'none',
    WebkitUserSelect: 'none',
  },

  // 1. Đây là style cho các nút vuông trong khối "Tiện ích" (Lịch hẹn cá nhân, Lịch dịch vụ...)
  // 2. Cách code hoạt động: Kích thước 56x56, bo góc mềm mại 16px (border-radius: 16), nền trắng với viền mảnh #F1F5F9; 
  //    áp dụng hiệu ứng shadow đa tầng kết hợp ánh xanh nhẹ (0 10px 20px -5px rgba(0, 136, 255, 0.12), 0 4px 8px -2px rgba(15, 23, 42, 0.06)) 
  //    tạo cảm giác nổi khối như các nút bấm vật lý cao cấp, userSelect: 'none' chống bôi xanh icon
  utilityIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    ...Platform.select({
      web: {
        boxShadow: '0 10px 20px -5px rgba(0, 136, 255, 0.12), 0 4px 8px -2px rgba(15, 23, 42, 0.06)',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      },
      default: {
        shadowColor: '#0088FF',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.14,
        shadowRadius: 10,
        elevation: 4,
      },
    }),
  },

  // 1. Đây là style cho nhãn phụ chữ dưới icon tiện ích
  // 2. Cách code hoạt động: Dùng font-weight: 500, màu xám dịu (#64748B), lineHeight: 15px, fontSize: 11.5 (theo yêu cầu),
  //    letter-spacing: 0.1px tạo cảm giác nhẹ nhàng, dễ đọc và tinh tế; kết hợp userSelect: 'none' chống highlight bôi xanh văn bản khi người dùng kéo rê chuột
  utilityItemText: {
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 15,
    color: '#64748B',
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    letterSpacing: 0.1,
    userSelect: 'none',
    WebkitUserSelect: 'none',
    ...Platform.select({
      web: {
        userSelect: 'none',
        WebkitUserSelect: 'none',
      },
    }),
  },

  // 1. Đây là style cho khung chứa bộ chỉ báo cuộn rãnh trượt bên dưới hàng Tiện ích
  // 2. Cách code hoạt động: alignSelf: 'center', justifyContent: 'center', alignItems: 'center' canh giữa rãnh trượt nằm chính giữa bên dưới hàng Tiện ích
  indicatorContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 16,
  },

  // 1. Đây là style cho khung rãnh trượt (Track) của hiệu ứng Slime
  // 2. Cách code hoạt động: Kích thước width: 32px, height: 6px, borderRadius: 999 bo tròn, backgroundColor: '#E2E8F0' (hoặc #334155 ở Dark Mode), padding: 0, overflow: 'hidden', position: 'relative'
  indicatorTrack: {
    width: 32,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
    padding: 0,
    overflow: 'hidden',
    position: 'relative',
  },

  // 1. Đây là style cho giọt Slime màu xanh dương (#0088FF)
  // 2. Cách code hoạt động: position: 'absolute', top: 0, left: 0, height: 6px, borderRadius: 999, backgroundColor: '#0088FF'
  indicatorSlime: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#0088FF',
  },

  // 1. Đây là style cho hàng chứa 2 Tabs (Gói Hội Viên / Gói Dịch Vụ)
  // 2. Cách code hoạt động: flexDirection: 'row', gap: 24px để 2 tab đứng cạnh nhau với khoảng cách thông thoáng
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 12,
  },

  // 1. Đây là style cho từng nút bấm Tab
  // 2. Cách code hoạt động: paddingVertical: 6px để tạo diện tích bấm thuận tiện
  tabButton: {
    paddingVertical: 6,
    position: 'relative',
  },

  // 1. Đây là style cho tiêu đề Tab đang được chọn (Active)
  // 2. Cách code hoạt động: Chỉnh về font-weight: 600 (SemiBold) vừa phải thay vì dày thô, màu xanh dương #007AFF, letter-spacing: 0.2px
  tabTextActive: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#007AFF',
    letterSpacing: 0.2,
  },

  // 1. Đây là style cho tiêu đề Tab không được chọn (Inactive)
  // 2. Cách code hoạt động: Chỉnh về font-weight: 600 (SemiBold) vừa phải, màu xám dịu thanh lịch (#64748B), letter-spacing: 0.2px
  tabTextInactive: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#64748B',
    letterSpacing: 0.2,
  },

  // 1. Đây là style cho vạch gạch chân màu xanh dương dưới Tab đang active
  // 2. Cách code hoạt động: height: 3px, backgroundColor: '#007AFF', borderRadius: 2, marginTop: 4px
  tabUnderline: {
    height: 3,
    backgroundColor: '#007AFF',
    borderRadius: 2,
    marginTop: 4,
    width: '100%',
  },

  // 1. Đây là style cho hàng lưới chứa 2 thẻ gói tập (Grid row)
  // 2. Cách code hoạt động: flexDirection: 'row', gap: 14px để phân bổ 2 card nằm ngang đều nhau
  packageGridRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 16,
  },

  // 1. Đây là style cho các thẻ trong mục "Gói Hội Viên" (Gói 1 tháng, Gói 3 + 1 tháng)
  // 2. Cách code hoạt động: flex: 1, backgroundColor: '#FFFFFF', nâng cấp bo góc 18px (border-radius: 18), 
  //    viền mảnh tinh tế (1px solid #F1F5F9) và tăng độ đổ bóng rõ nét có chiều sâu 
  //    (box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.1), 0 4px 12px -2px rgba(15, 23, 42, 0.05)) giúp thẻ nổi hẳn lên trên nền trắng
  packageCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.1), 0 4px 12px -2px rgba(15, 23, 42, 0.05)',
      },
      default: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.10,
        shadowRadius: 16,
        elevation: 5,
      },
    }),
  },

  // 1. Đây là style cho khung chứa logo Ways Station ở nửa trên thẻ gói
  // 2. Cách code hoạt động: height: 75, justifyContent: 'center', alignItems: 'center' canh giữa logo tuyệt đối
  packageLogoContainer: {
    height: 75,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  // 1. Đây là style cho ảnh logo trong thẻ gói tập
  // 2. Cách code hoạt động: width: 95, height: 65, resizeMode: 'contain' giữ tỷ lệ chuẩn của logo
  packageLogoImage: {
    width: 95,
    height: 65,
  },

  // 1. Đây là style cho khung thông tin tên và giá tiền ở nửa dưới thẻ gói
  // 2. Cách code hoạt động: alignItems: 'flex-start' canh sát lề trái theo đúng thiết kế mẫu
  packageInfoContainer: {
    alignItems: 'flex-start',
  },

  // 1. Đây là style cho tên gói tập trong mục Gói hội viên (ví dụ: 'Gói 1 tháng', 'Gói 3 + 1 tháng')
  // 2. Cách code hoạt động: Dùng font-weight: 500, màu xám dịu (#64748B), fontSize: 13.5, 
  //    letter-spacing: 0.2px, marginBottom: 4px tạo cảm giác thanh nhã
  packageNameLabel: {
    fontSize: 13.5,
    color: '#64748B',
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    letterSpacing: 0.2,
    marginBottom: 4,
  },

  // 1. Đây là style cho giá tiền của gói tập ("320.000", "960.000")
  // 2. Cách code hoạt động: Chỉnh về font-weight: 600 (SemiBold) thay vì Bold nặng, màu đen xám than (#0F172A), 
  //    fontSize: 18, tăng nhẹ khoảng cách chữ letter-spacing: 0.4px để thông số giá tiền sang trọng, thanh thoát
  packagePriceText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#0F172A',
    letterSpacing: 0.4,
  },

  // ==========================================
  // STYLES CHO THANH MENU ĐIỀU HƯỚNG NỔI (FLOATING BOTTOM NAV BAR)
  // ==========================================

  // Đây là code để hiển thị / xử lý lớp nền che đáy (Bottom Bar Mask)
  // Cách code hoạt động: position: 'absolute', bottom: 0, left: 0, right: 0, height: 45, backgroundColor: '#FFFFFF' đồng bộ nền trắng với nội dung chính (không dùng background viết tắt), zIndex: 90 để nằm ngay phía sau thanh menu viên thuốc (zIndex: 100) và che khuất nội dung cuộn bên dưới mà không để lọt vệt xám ra khe đáy Home Indicator
  // 1. Error Message (Thông báo lỗi): Đảm bảo không phát sinh lỗi hiển thị khoảng trống xám hoặc lỗi thuộc tính style không hợp lệ khi chuyển đổi giữa Light Mode và Dark Mode.
  // 2. Test Case (Trường hợp kiểm thử):
  //    (TC01) Ở chế độ Light Mode, phần nền phía dưới thẻ gói tập ("1-Month Plan", "3 + 1 Month Plan") và phía sau thanh Bottom Navigation Bar phải có màu trắng đồng nhất (#FFFFFF) chạm tới sát mép đáy màn hình, không còn vệt xám.
  //    (TC02) Khi cuộn trang chủ lên/xuống hết cỡ (overscroll/bounce ở đáy), nền phía dưới vẫn giữ màu trắng liền mạch.
  //    (TC03) Khi chuyển sang chế độ Dark Mode, nền tự động đồng bộ theo màu nền tối của thẻ nội dung chính (#121212) mà không bị lệch tông màu.
  bottomBarMask: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 45,
    backgroundColor: '#FFFFFF',
    zIndex: 90,
  },

  // 1. Đây là style cho lớp bao bọc căn giữa thanh menu điều hướng nổi (Floating Nav Wrapper)
  // 2. Cách code hoạt động: position: 'absolute' và bottom: 18px ghim thanh menu cố định ở đáy màn hình, left: 0, right: 0 và alignItems: 'center' giúp thanh menu tự động cân đối ở giữa màn hình một cách sang trọng, zIndex: 100 để nổi lên trên lớp nền che đáy
  floatingNavWrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 18,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 100,
  },

  // 1. Đây là style cho khung thanh menu dạng viên thuốc (Floating Pill Bar)
  // 2. Cách code hoạt động: Nền trắng (#FFFFFF), bo tròn hoàn toàn hai đầu (borderRadius: 40), 
  //    paddingVertical: 10px, paddingHorizontal: 10px; đổ bóng nổi khối đa tầng mềm mại và rõ nét 
  //    (box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.06)) và viền siêu mảnh #F1F5F9
  floatingNavBar: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.06)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 18,
        elevation: 10,
      },
    }),
  },

  // 1. Đây là style cho từng mục nút bấm trong thanh menu
  // 2. Cách code hoạt động: flex: 1 chia đều 5 cột cân đối, alignItems: 'center' canh giữa icon và chữ theo trục dọc
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },

  // 1. Đây là style cho khung chứa icon hoặc logo của từng mục menu
  // 2. Cách code hoạt động: height: 26px, width: 36px cố định, căn giữa icon; position: relative để định vị badge; hoàn toàn trong suốt không có nền màu theo phong cách Minimalist & Luxury iOS
  navIconContainer: {
    height: 26,
    width: 36,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: 'transparent',
  },

  // 1. Đây là style cơ bản cho logo GAYS STATION trong mục "Trang chủ"
  // 2. Cách code hoạt động: Đặt kích thước width: 25px, height: 25px cân đối hoàn hảo trong ô chứa icon 26x36px,
  //    đồng bộ chiều cao quang học với các icon kích thước 23 khác trên thanh điều hướng
  navLogoImage: {
    width: 25,
    height: 25,
  },

  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Active (khi tab Trang chủ được chọn) - Chế độ Sáng
  // 2. Cách code hoạt động: Sử dụng ảnh tách nền Logo_Transparent.png kết hợp mixBlendMode: 'multiply' để tiệp hoàn toàn vào nền trắng
  navLogoImageActiveLight: {
    ...Platform.select({
      web: {
        mixBlendMode: 'multiply',
      },
      default: {},
    }),
  },

  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Active (khi tab Trang chủ được chọn) - Chế độ Tối (Dark Mode)
  // 2. Cách code hoạt động: Hiển thị nguyên bản chữ GS xanh và mũi tên cam rực rỡ trên nền tối, thêm hiệu ứng drop-shadow ánh xanh để nổi bật sắc nét
  navLogoImageActiveDark: {
    ...Platform.select({
      web: {
        filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.45))',
      },
      default: {},
    }),
  },

  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Inactive (khi tab Trang chủ không được chọn) - Chế độ Sáng
  // 2. Cách code hoạt động: Sử dụng filter: 'grayscale(100%) opacity(0.72) contrast(1.1)' để nâng độ rõ nét và tương phản của logo xám khi không active lên khoảng 0.72, đồng bộ hài hòa với các icon nét mảnh #64748B
  navLogoImageInactiveLight: {
    ...Platform.select({
      web: {
        filter: 'grayscale(100%) opacity(0.72) contrast(1.1)',
        mixBlendMode: 'multiply',
      },
      default: {
        opacity: 0.72,
      },
    }),
  },

  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Inactive (khi tab Trang chủ không được chọn) - Chế độ Tối (Dark Mode)
  // 2. Cách code hoạt động: Chuyển logo sang màu xám với filter: 'grayscale(100%) opacity(0.7) brightness(1.3)' giúp logo hiển thị rõ ràng sắc nét trên nền tối mà không bị mờ nhạt
  navLogoImageInactiveDark: {
    ...Platform.select({
      web: {
        filter: 'grayscale(100%) opacity(0.7) brightness(1.3)',
      },
      default: {
        opacity: 0.7,
      },
    }),
  },

  // 1. Đây là style cho huy hiệu Badge thông báo màu đỏ tươi ở mục "Thông báo"
  // 2. Cách code hoạt động: position: 'absolute' và top: -4px, right: -4px đặt badge ở góc trên bên phải icon quả chuông; 
  //    nền màu đỏ tươi (#EF4444), bo tròn dạng viên thuốc (borderRadius: 10), viền trắng 1.5px để tách biệt nổi bật với icon chuông
  navBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },

  // 1. Đây là style cho số lượng thông báo bên trong Badge ("11")
  // 2. Cách code hoạt động: color: '#FFFFFF', fontSize: 9.5px, fontWeight: '700', fontFamily: FONT_BOLD, canh giữa hoàn hảo
  navBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center',
    lineHeight: 12,
  },

  // 1. Đây là style cho chữ tên mục menu (Trạng thái Inactive theo phong cách Minimalist & Luxury iOS)
  // 2. Cách code hoạt động: fontSize: 10.5px, font-weight: 500, fontFamily: FONT_MEDIUM, 
  //    màu xám trung tính dịu mắt (#64748B), marginTop: 3px tạo khoảng cách thanh thoát với icon phía trên
  navItemText: {
    fontSize: 10.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#64748B',
    marginTop: 3,
    letterSpacing: 0.1,
  },

  // 1. Đây là style cho chữ tên mục menu (Trạng thái Active)
  // 2. Cách code hoạt động: Đổi màu chữ sang xanh dương rực rỡ (#0088FF), font-weight: 600 (fontFamily: FONT_SEMIBOLD)
  //    nổi bật tinh tế, sang trọng trên mặt phẳng trắng của thanh menu mà không cần nền màu
  navItemTextActive: {
    color: '#0088FF',
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
  },

  // 1. Đây là code để định kiểu dáng cho lớp phủ mờ toàn màn hình của Bottom Sheet Modal
  // 2. Cách code hoạt động: Sử dụng flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)' tạo lớp phủ nền đen mờ 50% sang trọng, kết hợp justifyContent: 'flex-end' để định vị khung Bottom Sheet nằm sát mép đáy màn hình
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },

  // 1. Đây là code để xử lý vùng chạm mờ phía trên Bottom Sheet
  // 2. Cách code hoạt động: Chiếm toàn bộ phần không gian trống phía trên bằng flex: 1; khi người dùng nhấn vào vùng tối này sẽ kích hoạt đóng Bottom Sheet
  modalBackdropDismiss: {
    flex: 1,
  },

  // 1. Đây là code để định kiểu dáng cho khung chứa Bottom Sheet trượt từ đáy màn hình lên
  // 2. Cách code hoạt động: Bo tròn 2 góc trên bằng borderTopLeftRadius: 24, borderTopRightRadius: 24; đệm padding rộng rãi (paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 40 : 28, paddingHorizontal: 24); kết hợp đổ bóng shadow và elevation: 25 giúp khung nổi đè lên trên tất cả thành phần bao gồm cả thanh điều hướng nổi dưới đáy
  bottomSheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 25,
  },

  // 1. Đây là code để hiển thị thanh gạch ngang nhỏ (drag indicator) ở mép trên Bottom Sheet
  // 2. Cách code hoạt động: Sử dụng width: 40, height: 4, borderRadius: 2 và backgroundColor: '#0088FF' chuẩn màu xanh thương hiệu, nằm chính giữa sát mép trên để gợi ý thao tác kéo vuốt
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0088FF',
    marginBottom: 16,
  },

  // 1. Đây là code để định kiểu dáng cho dòng tiêu đề "Chọn loại hợp đồng"
  // 2. Cách code hoạt động: Sử dụng fontSize: 18, fontWeight: '700', fontFamily: FONT_BOLD, textAlign: 'center', marginBottom: 20 tạo tiêu đề nổi bật và sắc nét
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 20,
    textAlign: 'center',
  },

  // 1. Đây là code để định kiểu dáng cho khối chứa danh sách 2 lựa chọn hợp đồng
  // 2. Cách code hoạt động: width: '100%' chiếm trọn chiều rộng của Bottom Sheet để các dòng lựa chọn xếp dọc thẳng hàng
  bottomSheetOptionsList: {
    width: '100%',
    paddingBottom: 8,
  },

  // 1. Đây là code để định kiểu dáng cho từng dòng lựa chọn loại hợp đồng
  // 2. Cách code hoạt động: Sử dụng flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10 tạo không gian chạm thoải mái và mượt mà cho người dùng
  bottomSheetOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 10,
  },

  // 1. Đây là code để định kiểu dáng cho icon bên trái của mỗi tùy chọn
  // 2. Cách code hoạt động: Cố định marginRight: 16 và width: 28, textAlign: 'center' để biểu tượng nhóm người và quả tạ cân đối thẳng hàng
  bottomSheetOptionIcon: {
    marginRight: 16,
    width: 28,
    textAlign: 'center',
  },

  // 1. Đây là code để định kiểu dáng cho chữ nhãn của mỗi tùy chọn
  // 2. Cách code hoạt động: Sử dụng fontSize: 16, fontWeight: '500', fontFamily: FONT_MEDIUM hiển thị kích thước chữ chuẩn 16px rõ ràng và thanh thoát
  bottomSheetOptionText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
  },

  // 1. Đây là style cho khung bao ngoài (Overlay/Backdrop) của Bottom Sheet Chi nhánh
  // 2. Cách code hoạt động: flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)', justifyContent: 'flex-end' tạo lớp nền mờ đen bao phủ toàn màn hình
  branchModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },

  // 1. Đây là style cho vùng chạm mờ phía trên để đóng Bottom Sheet
  // 2. Cách code hoạt động: Chiếm toàn bộ không gian trống phía trên; khi bấm vào vùng này sẽ đóng Modal
  branchModalBackdropDismiss: {
    flex: 1,
  },

  // 1. Đây là style cho khung nội dung Bottom Sheet Chi nhánh
  // 2. Cách code hoạt động: Giới hạn maxHeight: '72%', height: 520, width: '100%', bo tròn 2 góc trên (borderTopLeftRadius: 24, borderTopRightRadius: 24), paddingBottom: 28 tránh Home Indicator, và overflow: 'hidden'
  branchSheetContainer: {
    maxHeight: '72%',
    height: 520,
    width: '100%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 28,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 25,
  },

  // 1. Đây là style cho Header cố định của Bottom Sheet
  // 2. Cách code hoạt động: Chứa thanh nắm, hàng tiêu đề kèm nút đóng X và ô tìm kiếm chi nhánh lọc realtime
  branchSheetHeaderFixed: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.15)',
  },

  // 1. Đây là style cho thanh gạt nắm màu nhạt ở đỉnh Bottom Sheet
  // 2. Cách code hoạt động: width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 10
  sheetHandleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 10,
  },

  // 1. Đây là style cho hàng tiêu đề kèm nút đóng X
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12
  sheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  // 1. Đây là style cho tiêu đề "Chọn chi nhánh"
  // 2. Cách code hoạt động: fontFamily: FONT_BOLD, fontSize: 18, fontWeight: '700'
  sheetTitle: {
    fontFamily: FONT_BOLD,
    fontSize: 18,
    fontWeight: '700',
  },

  // 1. Đây là style cho nút đóng (X) trên Header Bottom Sheet
  // 2. Cách code hoạt động: Kích thước 30x30, bo tròn 15px, căn giữa icon close
  sheetCloseButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 1. Đây là style cho ô tìm kiếm chi nhánh trong Modal
  // 2. Cách code hoạt động: height: 42, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center'
  sheetSearchBox: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  // 1. Đây là style cho TextInput tìm kiếm chi nhánh
  // 2. Cách code hoạt động: flex: 1, fontFamily: FONT_REGULAR, fontSize: 14, height: '100%', outlineStyle: 'none'
  sheetSearchInput: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    height: '100%',
    padding: 0,
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      },
    }),
  },

  // 1. Đây là style cho danh sách cuộn chi nhánh
  // 2. Cách code hoạt động: flex: 1 cuộn dọc mượt mà
  sheetBranchScrollView: {
    flex: 1,
  },

  // 1. Đây là style cho nội dung cuộn bên trong danh sách chi nhánh
  // 2. Cách code hoạt động: paddingBottom: 20
  sheetBranchScrollContent: {
    paddingBottom: 20,
  },

  // 1. Đây là style cho từng hàng chi nhánh
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, paddingHorizontal: 8, borderRadius: 10, borderBottomWidth: 1
  branchItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderBottomWidth: 1,
  },

  // 1. Đây là style cho icon map-pin vị trí bên trái
  // 2. Cách code hoạt động: marginRight: 12, marginTop: 2
  branchItemIcon: {
    marginRight: 12,
    marginTop: 2,
  },

  // 1. Đây là style cho cột chứa 3 dòng thông tin chi nhánh
  // 2. Cách code hoạt động: flex: 1
  branchItemDetails: {
    flex: 1,
  },

  // 1. Đây là style cho dòng 1: Tên chi nhánh
  // 2. Cách code hoạt động: fontFamily: FONT_SEMIBOLD, fontSize: 15, fontWeight: '600'
  branchItemName: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 15,
    fontWeight: '600',
  },

  // 1. Đây là style cho dòng 2: Số điện thoại hotline
  // 2. Cách code hoạt động: fontFamily: FONT_REGULAR, fontSize: 13, marginTop: 2
  branchItemPhone: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    marginTop: 2,
  },

  // 1. Đây là style cho dòng 3: Địa chỉ chi tiết
  // 2. Cách code hoạt động: fontFamily: FONT_REGULAR, fontSize: 12.5, marginTop: 2
  branchItemAddress: {
    fontFamily: FONT_REGULAR,
    fontSize: 12.5,
    marginTop: 2,
  },
});
