import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import ScalePressable from "../components/ScalePressable";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { useApp } from "../context/AppContext";
import { usePathname, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ với toàn hệ thống
// 1. Đây là code để nạp thành phần phản hồi chạm nảy đàn hồi (ScalePressable) và Wrapper chuyển cảnh mượt mà 60FPS
// 2. Cách code hoạt động: Co nhỏ scale(0.96) khi nhấn và bung lại scale(1.0) khi thả; chuyển cảnh Cross-fade 150ms mượt mà
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans cao cấp
// 2. Cách code hoạt động: Tải các bộ font Regular (400), Medium (500), SemiBold (600), Bold (700) từ thư viện Expo Google Fonts
// 1. Đây là code để định cấu hình các font family linh hoạt cho từng nền tảng (Web & Mobile)
// 2. Cách code hoạt động: Sử dụng Platform.select để trên nền tảng Web ưu tiên bộ font 'Plus Jakarta Sans' và 'Inter' cao cấp, 
//    đồng thời trên Mobile kết nối trực tiếp với tên phông chữ đã được đăng ký từ Google Fonts.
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

// 1. Đây là code để định nghĩa danh sách dữ liệu thông báo cho Tab 1 ("Hệ thống")
// 2. Cách code hoạt động: Chứa danh sách các thông báo về hợp đồng, nhắc nhở khách hàng, phân nhóm theo ngày tháng chuẩn xác 100%
const SYSTEM_NOTIFICATIONS_DATA = [{
  id: 'sys-1',
  dateGroup: '05-10',
  time: '18:01',
  date: '05-10',
  title: 'Hợp đồng Member tái ký',
  content: 'Bạn đã mua hợp đồng Member số WTKM-05102026-5092 | gói tập Gói 1 tháng với số tiền: 320.000, còn nợ: 0'
}, {
  id: 'sys-2',
  dateGroup: '03-05',
  time: '15:44',
  date: '03-05',
  title: 'Bạn có hợp đồng khách sắp hết hạn',
  content: 'Hợp đồng Member số WTDM-06042026-4909 của bạn tại GaysStation chi nhánh Gays Station 56 Dân Chủ Thủ Đức sẽ HẾT HẠN trong 3 ngày tới'
}, {
  id: 'sys-3',
  dateGroup: '27-04',
  time: '13:46',
  date: '27-04',
  title: 'Thông báo có khách lâu ngày không đến',
  content: 'GaysStation - Khách hàng NGUYỄN NGỌC LIÊN đã lâu ngày không đến, chúng tôi rất nhớ bạn!'
}, {
  id: 'sys-4',
  dateGroup: '20-04',
  time: '13:15',
  date: '20-04',
  title: 'Thông báo có khách lâu ngày không đến',
  content: 'GaysStation - Khách hàng NGUYỄN NGỌC LIÊN đã lâu ngày không đến, chúng tôi rất nhớ bạn!'
}];

// 1. Đây là code để định nghĩa danh sách dữ liệu thông báo cho Tab 2 ("Câu lạc bộ/Phòng tập")
// 2. Cách code hoạt động: Chứa thông báo lịch hoạt động, bảo trì, nghỉ Tết của các chi nhánh Gays Station; các thẻ có hasSeeMore: true mặc định thu gọn 3 dòng (numberOfLines={3}) kèm nút "Xem thêm ⌄", khi bấm sẽ mở rộng toàn bộ nội dung và đổi thành "Thu gọn ^"
const CLUB_NOTIFICATIONS_DATA = [{
  id: 'club-1',
  dateGroup: '04-07',
  time: '14:08',
  date: '04-07',
  title: '[English below] 🚨🚨🚨 THÔNG BÁO LỊCH OFF CHI NHÁNH 45B ĐÔNG HỒ (TÂN BÌNH)',
  content: 'Gays Station mến gửi đến quý khách hàng lịch OFF tại chi nhánh 45B Đông Hồ như sau:\n+ Thời gian Off: Từ 6h sáng ngày 5/7/2026\n+ Thời gian mở lại: 6h sáng ngày 6/7/2026\n\nQuý hội viên vui lòng sắp xếp lịch tập luyện tại các chi nhánh lân cận.',
  hasSeeMore: true
}, {
  id: 'club-2',
  dateGroup: '23-04',
  time: '12:16',
  date: '23-04',
  title: 'Đã mở lại các CN Huỳnh Tấn Phát, Kênh Tân Hóa, Đông Hồ, Hiệp Thành 23, Cư Xá Lữ Gia (RE-OPENED)',
  content: 'Chi nhánh Huỳnh Tấn Phát (Q7), Kênh Tân Hóa (Tân Phú), Đông Hồ (Tân Bình), Hiệp Thành 23 (Q12) đã mở lại, bạn có thể ghé tập luyện. Chi tiết giờ hoạt động xem tại https://diachi.gays.vn. Chi nhánh Quốc Lộ 13, Nguyễn Thị Kiểu và 12 chi nhánh khác đã hoàn tất bảo trì thiết bị và sẵn sàng đón tiếp quý hội viên.',
  hasSeeMore: true
}, {
  id: 'club-3',
  dateGroup: '08-02',
  time: '16:52',
  date: '08-02',
  title: 'Thông báo nghỉ Tết chi nhánh Kênh Tân Hóa, Tân Phú (branches off for Tet only)',
  content: 'Chi nhánh Kênh Tân Hóa (Tân Phú) + Trương Quốc Dung (Phú nhuận) + Đông Hưng Thuận (Q12) nghỉ Tết sớm từ 23h59 ngày 7/2/2026, mời hội viên qua chi nhánh Gym gần nhất tập luyện, thời gian mở lại sẽ cập nhật chi tiết tại link: www.tet.gays.vn (Link for Tet Opening branches here). Kính chúc quý hội viên năm mới an khang thịnh vượng!',
  hasSeeMore: true
}, {
  id: 'club-4',
  dateGroup: '07-02',
  time: '14:42',
  date: '07-02',
  title: 'Thông báo nghỉ Tết sớm chi nhánh Đông Hồ, 123 Ung Văn Khiêm, Nguyễn Thị Kiểu, Quốc Lộ 13 (branches off for Tet only)',
  content: 'Hiện tại đã nghỉ Tết sớm các CN Đông Hồ, 123 Ung Văn Khiêm, Nguyễn Thị Kiểu, Quốc Lộ 13, thời gian mở lại sẽ cập nhật chi tiết tại link: www.tet.gays.vn (Link for Tet Opening branches here)',
  hasSeeMore: false
}];
export default function NotificationsScreen() {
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

  // 1. Đây là code để kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
  // 2. Cách code hoạt động: Tự động cập nhật màu sắc Dark/Light và dịch thuật ngữ đồng bộ với toàn bộ ứng dụng
  const {
    isDarkMode,
    currentLang,
    colors,
    t
  } = useApp();

  // 1. Đây là code để xác định tab đang kích hoạt (active) trên thanh Bottom Navigation Bar
  // 2. Cách code hoạt động: Sử dụng pathname từ usePathname(), tại màn hình /notifications bắt buộc tab thứ 4 'notifications' (Thông báo - icon quả chuông) luôn sáng xanh #0088FF, 4 tab còn lại màu xám dịu Inactive, loại bỏ hoàn toàn việc thay đổi state nội bộ gây lệch tab
  const pathname = usePathname();
  const activeTab = 'notifications';

  // 1. Đây là code khai báo biến trạng thái chuyển đổi 2 Tab thông báo ("Hệ thống" / "Câu lạc bộ/Phòng tập")
  // 2. Cách code hoạt động: Mặc định là 'system' (Hệ thống). Khi người dùng nhấn sang tab nào, state sẽ cập nhật để lọc danh sách tương ứng
  const [activeNotificationTab, setActiveNotificationTab] = useState('system');

  // 1. Đây là code khai báo biến trạng thái lưu từ khóa tìm kiếm
  // 2. Cách code hoạt động: Nhận chuỗi nhập từ ô TextInput để lọc thông báo theo tiêu đề hoặc nội dung
  const [searchKeyword, setSearchKeyword] = useState('');

  // 1. Đây là code khai báo biến trạng thái quản lý các thẻ đang được mở rộng nội dung ("Xem thêm")
  // 2. Cách code hoạt động: Mặc định là object rỗng {} (tất cả các thẻ đều ở trạng thái thu gọn isExpanded = false, chỉ hiển thị tối đa 3 dòng kèm nút "Xem thêm ⌄"). Khi người dùng bấm vào nút, ID của thẻ sẽ được lưu vào expandedCards với giá trị true để mở rộng toàn bộ nội dung và đổi nút thành "Thu gọn ^"
  const [expandedCards, setExpandedCards] = useState({});

  // 1. Đây là code khai báo biến trạng thái đã đọc tất cả thông báo
  // 2. Cách code hoạt động: Khi người dùng bấm nút "Đọc tất cả", trạng thái chuyển thành true
  const [isAllRead, setIsAllRead] = useState(false);

  // 1. Đây là code để xử lý an toàn cho nút mũi tên quay lại (<)
  // 2. Cách code hoạt động: Kiểm tra router.canGoBack() trước khi lùi trang, nếu không có lịch sử điều hướng (như khi tải lại trang web) thì an toàn chuyển về /home bằng router.replace('/home') để không bao giờ bị lỗi và lập tức đồng bộ trạng thái active của thanh menu dưới về tab Trang chủ
  const handleGoBack = () => {
    try {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/home');
      }
    } catch (e) {
      router.replace('/home');
    }
  };

  // 1. Đây là hàm xử lý khi bấm "Đọc tất cả"
  // 2. Cách code hoạt động: Đánh dấu tất cả thông báo đã đọc, cập nhật giao diện
  const handleReadAll = () => {
    setIsAllRead(true);
  };

  // 1. Đây là hàm xử lý mở rộng / thu gọn nội dung của thẻ thông báo
  // 2. Cách code hoạt động: Đảo ngược trạng thái mở rộng của ID thẻ được chọn trong expandedCards. Khi mở rộng sẽ hiện toàn bộ nội dung và nút "Thu gọn ^", khi thu gọn lại sẽ giới hạn 3 dòng (numberOfLines={3}) và hiện nút "Xem thêm ⌄"
  const toggleExpand = id => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // 1. Đây là code để lọc danh sách thông báo theo tab đang chọn và từ khóa tìm kiếm
  // 2. Cách code hoạt động: Lấy dữ liệu theo activeNotificationTab, sau đó lọc theo searchKeyword không phân biệt chữ hoa/thường
  const rawList = activeNotificationTab === 'system' ? SYSTEM_NOTIFICATIONS_DATA : CLUB_NOTIFICATIONS_DATA;
  const filteredList = rawList.filter(item => {
    if (!searchKeyword.trim()) return true;
    const kw = searchKeyword.toLowerCase().trim();
    return item.title.toLowerCase().includes(kw) || item.content && item.content.toLowerCase().includes(kw) || item.dateGroup && item.dateGroup.toLowerCase().includes(kw);
  });
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: isDarkMode ? colors.screenBg : '#F5F6F8'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} translucent backgroundColor="transparent" /><ScreenTransitionWrapper type="tab"><View style={[styles.fixedTopContainer, {
        backgroundColor: isDarkMode ? colors.screenBg : '#F5F6F8'
      }]}><View style={styles.headerRow}><TouchableOpacity style={styles.headerLeftGroup} onPress={handleGoBack} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={isDarkMode ? colors.textPrimary : '#1F2937'} /><Text style={[styles.headerTitleText, {
              color: isDarkMode ? colors.textPrimary : '#1F2937'
            }]}>{t('notificationsTitle')}</Text></TouchableOpacity><TouchableOpacity style={styles.readAllButton} onPress={handleReadAll} activeOpacity={0.7}><Ionicons name="checkmark-done" size={20} color="#0088FF" style={{
              marginRight: 4
            }} /><Text style={styles.readAllButtonText}>{t('readAll')}</Text></TouchableOpacity></View><View style={[styles.searchBoxCard, {
          backgroundColor: isDarkMode ? colors.cardBg : '#FFFFFF',
          borderColor: isDarkMode ? colors.cardBorder : 'rgba(0, 0, 0, 0.04)'
        }]}><TextInput style={[styles.searchInput, {
            color: isDarkMode ? colors.textPrimary : '#1F2937'
          }]} placeholder={t('searchNotificationsPlaceholder')} placeholderTextColor={isDarkMode ? '#64748B' : '#9CA3AF'} value={searchKeyword} onChangeText={setSearchKeyword} clearButtonMode="while-editing" />{searchKeyword.length > 0 && <TouchableOpacity onPress={() => setSearchKeyword('')} style={styles.clearSearchBtn}><Ionicons name="close-circle" size={18} color="#9CA3AF" /></TouchableOpacity>}</View><View style={[styles.segmentedControlWrapper, {
          backgroundColor: isDarkMode ? colors.cardBg : '#FFFFFF',
          borderColor: isDarkMode ? colors.cardBorder : 'rgba(0, 0, 0, 0.04)'
        }]}><TouchableOpacity style={[styles.tabSegmentButton, activeNotificationTab === 'system' && styles.tabSegmentButtonActive, activeNotificationTab === 'system' && {
            backgroundColor: isDarkMode ? 'rgba(0, 136, 255, 0.12)' : '#F0F8FF'
          }]} onPress={() => setActiveNotificationTab('system')} activeOpacity={0.8}><Ionicons name="notifications-outline" size={18} color={activeNotificationTab === 'system' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#1F2937'} style={{
              marginRight: 6
            }} /><Text style={[styles.tabSegmentText, {
              color: activeNotificationTab === 'system' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#1F2937'
            }, activeNotificationTab === 'system' && styles.tabSegmentTextActive]}>{t('tabSystem')}</Text></TouchableOpacity><TouchableOpacity style={[styles.tabSegmentButton, activeNotificationTab === 'club' && styles.tabSegmentButtonActive, activeNotificationTab === 'club' && {
            backgroundColor: isDarkMode ? 'rgba(0, 136, 255, 0.12)' : '#F0F8FF'
          }]} onPress={() => setActiveNotificationTab('club')} activeOpacity={0.8}><Ionicons name="business-outline" size={18} color={activeNotificationTab === 'club' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#1F2937'} style={{
              marginRight: 6
            }} /><Text style={[styles.tabSegmentText, {
              color: activeNotificationTab === 'club' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#1F2937'
            }, activeNotificationTab === 'club' && styles.tabSegmentTextActive]}>{t('tabClub')}</Text></TouchableOpacity></View></View><ScrollView style={[styles.scrollView, {
        backgroundColor: isDarkMode ? colors.screenBg : '#F5F6F8'
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>{filteredList.length === 0 ? <View style={styles.emptyContainer}><Ionicons name="notifications-off-outline" size={48} color={isDarkMode ? '#64748B' : '#9CA3AF'} /><Text style={[styles.emptyText, {
            color: isDarkMode ? '#94A3B8' : '#6B7280'
          }]}>{t('noNotificationsFound')}</Text></View> : filteredList.map(item => {
          const isExpanded = !!expandedCards[item.id];
          return <View key={item.id} style={styles.notificationGroup}><Text style={[styles.dateGroupLabelText, {
              color: isDarkMode ? colors.textPrimary : '#1F2937'
            }]}>{item.dateGroup}</Text><View style={[styles.notificationCard, {
              backgroundColor: isDarkMode ? colors.cardBg : '#FFFFFF',
              borderColor: isDarkMode ? colors.cardBorder : 'rgba(0, 0, 0, 0.04)'
            }]}><View style={styles.cardTopRow}><Image source={require("../img/Logo_Transparent.png")} style={[styles.cardSmallLogo, isDarkMode && {
                  filter: 'drop-shadow(0 1px 3px rgba(0, 136, 255, 0.4))'
                }]} resizeMode="contain" /><Text style={[styles.cardTimeText, {
                  color: isDarkMode ? colors.textPrimary : '#1F2937'
                }]}>{item.time}</Text><Text style={styles.cardDateText}>{item.date}</Text></View><Text style={[styles.cardTitleText, {
                color: isDarkMode ? colors.textPrimary : '#1F2937'
              }]}>{item.title}</Text><Text numberOfLines={item.hasSeeMore && !isExpanded ? 3 : undefined} ellipsizeMode="tail" style={[styles.cardContentText, {
                color: isDarkMode ? '#CBD5E1' : '#374151'
              }]}>{item.content}</Text>{item.hasSeeMore && <TouchableOpacity style={styles.seeMoreButton} onPress={() => toggleExpand(item.id)} activeOpacity={0.7}><Text style={styles.seeMoreButtonText}>{isExpanded ? currentLang === 'vi' ? 'Thu gọn ^' : 'See less ^' : currentLang === 'vi' ? 'Xem thêm ⌄' : 'See more ⌄'}</Text></TouchableOpacity>}</View></View>;
        })}<View style={styles.bottomSpacer} /></ScrollView><View style={[styles.bottomBarMask, {
        backgroundColor: isDarkMode ? colors.screenBg : '#F5F6F8'
      }]} pointerEvents="none" /><View style={styles.floatingNavWrapper}><View style={[styles.floatingNavBar, {
          backgroundColor: colors.navBg,
          borderColor: colors.navBorder
        }]}><ScalePressable style={styles.navItem} onPress={() => router.replace('/home')} activeOpacity={0.7}><View style={styles.navIconContainer}><Image source={require("../img/Logo_Transparent.png")} style={[styles.navLogoImage, activeTab === 'home' ? isDarkMode ? styles.navLogoImageActiveDark : styles.navLogoImageActiveLight : isDarkMode ? styles.navLogoImageInactiveDark : styles.navLogoImageInactiveLight]} resizeMode="contain" /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'home' && styles.navItemTextActive]}>{t('navHome')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/contract')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'contract' ? 'document-text' : 'document-text-outline'} size={23} color={activeTab === 'contract' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'contract' && styles.navItemTextActive]}>{t('navContract')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/workout')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'workout' ? 'watch' : 'watch-outline'} size={23} color={activeTab === 'workout' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'workout' && styles.navItemTextActive]}>{t('navWorkout')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => {}} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'notifications' ? 'notifications' : 'notifications-outline'} size={23} color={activeTab === 'notifications' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'notifications' && styles.navItemTextActive]}>{t('navNotifications')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/account')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'account' ? 'person' : 'person-outline'} size={23} color={activeTab === 'account' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'account' && styles.navItemTextActive]}>{t('navAccount')}</Text></ScalePressable></View></View></ScreenTransitionWrapper></SafeAreaView>;
}
const styles = StyleSheet.create({
  // 1. Đây là style cho vùng an toàn toàn màn hình (SafeAreaView)
  // 2. Cách code hoạt động: flex: 1 chiếm trọn không gian hiển thị của màn hình
  safeArea: {
    flex: 1
  },
  // 1. Đây là style cho khu vực cố định phía trên (Fixed Top Container)
  // 2. Cách code hoạt động: Sử dụng paddingTop: 56 trên môi trường Web để tránh cụm Dynamic Island;
  //    paddingHorizontal: 16px, paddingBottom: 10px giữ cố định hàng Header, Search box và Segmented control
  fixedTopContainer: {
    paddingTop: Platform.select({
      web: 56,
      android: StatusBar.currentHeight || 0,
      default: 0
    }),
    paddingHorizontal: 16,
    paddingBottom: 10,
    zIndex: 10
  },
  // 1. Đây là style cho hàng Header trên cùng
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44px
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  // 1. Đây là style cho cụm nút quay lại và tiêu đề bên trái
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center' đặt nút < liền kề với tiêu đề "Thông báo"
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho tiêu đề "Thông báo"
  // 2. Cách code hoạt động: fontSize: 18px, dùng fontWeight: '600' (SemiBold) với fontFamily: FONT_SEMIBOLD, letterSpacing: -0.2, marginLeft: 4px
  headerTitleText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    letterSpacing: -0.2,
    marginLeft: 4
  },
  // 1. Đây là style cho nút "Đọc tất cả" bên phải
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', paddingVertical: 4px, paddingHorizontal: 6px
  readAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6
  },
  // 1. Đây là style cho chữ "Đọc tất cả"
  // 2. Cách code hoạt động: fontSize: 14px, fontWeight: '500', fontFamily: FONT_MEDIUM, color: '#0088FF'
  readAllButtonText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#0088FF'
  },
  // 1. Đây là style cho khung thẻ ô tìm kiếm (Search Box Card)
  // 2. Cách code hoạt động: height: 48px, borderRadius: 14px, paddingHorizontal: 14px, flexDirection: 'row', alignItems: 'center',
  //    borderWidth: 1 viền mảnh, kết hợp đổ bóng nhẹ (shadowOpacity: 0.08, shadowRadius: 12, elevation: 4) nổi khối trên nền xám #F5F6F8
  searchBoxCard: {
    height: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.03)'
      },
      default: {
        shadowColor: '#000000',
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
  // 1. Đây là style cho ô nhập TextInput tìm kiếm
  // 2. Cách code hoạt động: flex: 1, fontSize: 14.5px, fontFamily: FONT_REGULAR
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    fontFamily: FONT_REGULAR,
    paddingVertical: 0
  },
  // 1. Đây là style cho nút xóa từ khóa tìm kiếm
  // 2. Cách code hoạt động: padding: 4px căn giữa icon close
  clearSearchBtn: {
    padding: 4
  },
  // 1. Đây là style cho khung thanh chuyển đổi 2 Tab (Segmented Control)
  // 2. Cách code hoạt động: borderRadius: 14px, padding: 4px, flexDirection: 'row', gap: 6px, borderWidth: 1 viền mảnh,
  //    đổ bóng nhẹ nổi khối đồng bộ với các thẻ trên màn hình
  segmentedControlWrapper: {
    borderRadius: 14,
    padding: 4,
    flexDirection: 'row',
    gap: 6,
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.03)'
      },
      default: {
        shadowColor: '#000000',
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
  // 1. Đây là style cho từng nút tab trong thanh Segmented Control
  // 2. Cách code hoạt động: flex: 1 chia đều 2 nửa, height: 40px, borderRadius: 10px, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'
  tabSegmentButton: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent'
  },
  // 1. Đây là style cho tab đang chọn (Active)
  // 2. Cách code hoạt động: borderColor: '#0088FF' (viền xanh dương đậm 1.5px), borderRadius: 10px
  tabSegmentButtonActive: {
    borderColor: '#0088FF'
  },
  // 1. Đây là style cho chữ của tab thông thường (Inactive)
  // 2. Cách code hoạt động: fontSize: 13.5px, fontWeight: '500', fontFamily: FONT_MEDIUM
  tabSegmentText: {
    fontSize: 13.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Đây là style cho chữ của tab đang chọn (Active)
  // 2. Cách code hoạt động: fontWeight: '600' (SemiBold), fontFamily: FONT_SEMIBOLD
  tabSegmentTextActive: {
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Đây là style cho vùng cuộn ScrollView
  // 2. Cách code hoạt động: flex: 1 chiếm phần không gian bên dưới cụm cố định
  scrollView: {
    flex: 1
  },
  // 1. Đây là style cho nội dung bên trong ScrollView
  // 2. Cách code hoạt động: paddingHorizontal: 16px, paddingTop: 6px, paddingBottom: 110px tránh thanh menu che khuất
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 110
  },
  // 1. Đây là style cho từng nhóm thông báo theo ngày
  // 2. Cách code hoạt động: marginBottom: 12px
  notificationGroup: {
    marginBottom: 12
  },
  // 1. Đây là style cho nhãn Ngày-Tháng (05-10, 03-05...)
  // 2. Cách code hoạt động: fontSize: 16px, fontWeight: '600' (SemiBold), fontFamily: FONT_SEMIBOLD, marginBottom: 8px, letterSpacing: -0.2
  dateGroupLabelText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 8,
    letterSpacing: -0.2
  },
  // 1. Đây là style cho Thẻ thông báo (Notification Card)
  // 2. Cách code hoạt động: borderRadius: 16px, paddingVertical: 16px, paddingHorizontal: 15px để mở rộng không gian dàn trang nội dung chữ, borderWidth: 1 viền mảnh, kết hợp bộ thuộc tính đổ bóng nổi khối sâu và mềm mại
  notificationCard: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 15,
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.03)'
      },
      default: {
        shadowColor: '#000000',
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
  // 1. Đây là style cho hàng đầu tiên của thẻ thông báo
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center' đặt Logo, Giờ và Ngày thành 1 hàng ngang
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  // 1. Đây là style cho logo GS nhỏ ở đầu thẻ thông báo
  // 2. Cách code hoạt động: width: 34px, height: 20px, marginRight: 8px
  cardSmallLogo: {
    width: 34,
    height: 20,
    marginRight: 8
  },
  // 1. Đây là style cho giờ gửi thông báo ("18:01")
  // 2. Cách code hoạt động: fontSize: 13.5px, fontWeight: '600' (SemiBold), fontFamily: FONT_SEMIBOLD, marginRight: 6px
  cardTimeText: {
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginRight: 6
  },
  // 1. Đây là style cho ngày gửi thông báo ("05-10")
  // 2. Cách code hoạt động: fontSize: 13.5px, fontWeight: '400' (Regular), fontFamily: FONT_REGULAR, color: '#6B7280'
  cardDateText: {
    fontSize: 13.5,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    color: '#6B7280'
  },
  // 1. Đây là style cho tiêu đề thông báo
  // 2. Cách code hoạt động: fontSize: 15.5px, fontWeight: '600' (SemiBold), fontFamily: FONT_SEMIBOLD, marginTop: 8px, marginBottom: 6px, letterSpacing: -0.2
  cardTitleText: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginTop: 8,
    marginBottom: 6,
    letterSpacing: -0.2
  },
  // 1. Đây là style cho nội dung mô tả chi tiết thông báo
  // 2. Cách code hoạt động: Tinh chỉnh fontSize: 13.5px, fontWeight: '400' (Regular), fontFamily: FONT_REGULAR, lineHeight: 19.5px để cụm "còn nợ: 0" của thẻ ngày 05-10 nằm trọn vẹn trên dòng thứ 2, tuyệt đối không bị rớt lẻ loi số 0 xuống dòng thứ 3 giống hệt thiết kế mẫu
  cardContentText: {
    fontSize: 13.5,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    lineHeight: 19.5
  },
  // 1. Đây là style cho nút "Xem thêm ⌄" ở góc dưới bên phải thẻ
  // 2. Cách code hoạt động: alignSelf: 'flex-end', marginTop: 8px, paddingVertical: 2px
  seeMoreButton: {
    alignSelf: 'flex-end',
    marginTop: 8,
    paddingVertical: 2
  },
  // 1. Đây là style cho chữ "Xem thêm ⌄"
  // 2. Cách code hoạt động: fontSize: 13.5px, fontWeight: '500', fontFamily: FONT_MEDIUM, color: '#0088FF'
  seeMoreButtonText: {
    fontSize: 13.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#0088FF'
  },
  // 1. Đây là style cho khung hiển thị khi không có thông báo nào khớp tìm kiếm
  // 2. Cách code hoạt động: alignItems: 'center', justifyContent: 'center', paddingTop: 60px
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60
  },
  // 1. Đây là style cho thông điệp không tìm thấy thông báo
  // 2. Cách code hoạt động: fontSize: 14.5px, fontWeight: '400', fontFamily: FONT_REGULAR, marginTop: 12px
  emptyText: {
    fontSize: 14.5,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    marginTop: 12,
    textAlign: 'center'
  },
  // 1. Đây là style cho khoảng đệm an toàn cuối ScrollView
  // 2. Cách code hoạt động: height: 120px chống che khuất bởi Bottom Navigation Bar
  bottomSpacer: {
    height: 120
  },
  // 1. Đây là style cho lớp nền che đáy (Bottom Bar Mask)
  // 2. Cách code hoạt động: position: 'absolute', bottom: 0, left: 0, right: 0, height: 45, zIndex: 90 để nằm ngay phía sau thanh menu viên thuốc (zIndex: 100) và che khuất nội dung cuộn bên dưới, không để lọt chữ ra khe đáy Home Indicator
  bottomBarMask: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 45,
    zIndex: 90
  },
  // 1. Đây là style cho khung bao ngoài thanh menu nổi (Floating Navigation Wrapper)
  // 2. Cách code hoạt động: position: 'absolute' và bottom: 18px để thanh menu lơ lửng ở đáy màn hình; left: 16px, right: 16px, alignItems: 'center' căn giữa màn hình, zIndex: 100 để nổi lên trên lớp nền che đáy
  floatingNavWrapper: {
    position: 'absolute',
    bottom: 18,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 100
  },
  // 1. Đây là style cho thanh menu nổi hình viên thuốc (Bottom Navigation Bar)
  // 2. Cách code hoạt động: borderRadius: 40px tạo hình viên thuốc bo tròn mềm mại; paddingHorizontal: 12px, paddingVertical: 10px;
  //    borderWidth: 1px viền siêu mảnh kết hợp đổ bóng sang trọng tạo chiều sâu nổi khối
  floatingNavBar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 400,
    borderRadius: 40,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    ...Platform.select({
      web: {
        boxShadow: '0 12px 32px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.08)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 6
        },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8
      }
    })
  },
  // 1. Đây là style cho từng mục tab trên thanh menu
  // 2. Cách code hoạt động: flex: 1, alignItems: 'center', justifyContent: 'center' phân bổ không gian đều cho 5 mục
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2
  },
  // 1. Đây là style cho khung chứa icon của từng mục
  // 2. Cách code hoạt động: width: 28px, height: 28px, backgroundColor hoàn toàn trong suốt, không có bất kỳ khối nền màu gây tù túng
  navIconContainer: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent'
  },
  // 1. Đây là style cho ảnh Logo GS ở tab Trang chủ
  // 2. Cách code hoạt động: width: 28px, height: 28px
  navLogoImage: {
    width: 28,
    height: 28
  },
  // 1. Đây là style cho Logo GS khi Active ở Light Mode
  // 2. Cách code hoạt động: opacity: 1, sử dụng mixBlendMode: 'multiply' để tiệp màu nền trắng của logo vào nền thanh menu
  navLogoImageActiveLight: {
    opacity: 1,
    ...Platform.select({
      web: {
        mixBlendMode: 'multiply'
      },
      default: {}
    })
  },
  // 1. Đây là style cho Logo GS khi Active ở Dark Mode
  // 2. Cách code hoạt động: opacity: 1, sử dụng filter brightness và drop-shadow để logo sáng sắc nét trên nền tối không bị viền trắng
  navLogoImageActiveDark: {
    opacity: 1,
    ...Platform.select({
      web: {
        filter: 'brightness(1.15) contrast(1.1) drop-shadow(0 0 6px rgba(0, 136, 255, 0.5))'
      },
      default: {}
    })
  },
  // 1. Đây là style cho Logo GS khi Inactive ở Light Mode
  // 2. Cách code hoạt động: opacity: 0.72, kết hợp grayscale(1) để hiển thị màu xám dịu thanh lịch khi không chọn
  navLogoImageInactiveLight: {
    opacity: 0.72,
    ...Platform.select({
      web: {
        mixBlendMode: 'multiply',
        filter: 'grayscale(1) opacity(0.72)'
      },
      default: {
        tintColor: '#64748B'
      }
    })
  },
  // 1. Đây là style cho Logo GS khi Inactive ở Dark Mode
  // 2. Cách code hoạt động: opacity: 0.65, kết hợp grayscale(1) và brightness(0.85) để hiển thị màu xám dịu trên nền tối
  navLogoImageInactiveDark: {
    opacity: 0.65,
    ...Platform.select({
      web: {
        filter: 'grayscale(1) brightness(0.85) opacity(0.65)'
      },
      default: {
        tintColor: '#94A3B8'
      }
    })
  },
  // 1. Đây là style cho chữ tiêu đề dưới icon trên thanh menu
  // 2. Cách code hoạt động: fontSize: 11px, marginTop: 4px, font-weight: 500, fontFamily: FONT_MEDIUM
  navItemText: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    textAlign: 'center'
  },
  // 1. Đây là style cho chữ tiêu đề khi mục đang Active
  // 2. Cách code hoạt động: màu xanh dương #0088FF, font-weight: 600 (SemiBold), fontFamily: FONT_SEMIBOLD
  navItemTextActive: {
    color: '#0088FF',
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  }
});
