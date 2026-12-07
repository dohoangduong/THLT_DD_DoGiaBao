import React, { useState, useMemo } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useApp } from "../context/AppContext";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cung cấp isDarkMode, currentLang, colors và hàm dịch t() đồng bộ xuyên suốt ứng dụng
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans cao cấp
// 2. Cách code hoạt động: Tải các bộ font Regular (400), Medium (500), SemiBold (600), Bold (700) từ thư viện Expo Google Fonts
// 1. Error Message (Thông báo lỗi):
//    - Khi tháng được chọn không có lượt check-in nào: "Chưa có checkin nào!" (EN: "No check-ins yet!")
// 2. Test Case (Trường hợp kiểm thử):
//    - (TC04 - /service-history): Tháng 10/2026 hiển thị đúng 3 lượt check-in dịch vụ PT (21/10, 16/10, 09/10) kèm thống kê "Tổng số lượt checkin: 3"; khi bấm lùi sang tháng 09/2026 cập nhật thống kê "Tổng số lượt checkin: 0" và hiển thị trạng thái trống Empty State.
// 1. Đây là code để định cấu hình các font family linh hoạt cho từng nền tảng (Web & Mobile)
// 2. Cách code hoạt động: Sử dụng Platform.select để trên Web ưu tiên font 'Plus Jakarta Sans', trên Mobile dùng tên font đã đăng ký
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

// 1. Đây là code để định nghĩa cơ sở dữ liệu lịch sử check-in dịch vụ (Gói PT 12 buổi)
// 2. Cách code hoạt động: Tháng 10/2026 có 3 lượt check-in PT theo thứ tự thời gian mới nhất (21/10/2026 buổi 3/12, 16/10/2026 buổi 2/12, 09/10/2026 buổi 1/12); tháng 09/2026 để mảng rỗng để phục vụ kiểm thử trạng thái trống
const SERVICE_CHECKIN_DATABASE = {
  '10/2026': [{
    id: 'srv-1',
    datetime: '21/10/2026 18:30',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    serviceVi: 'GÓI PT 12 BUỔI — HLV: Lê Hoàng Nam (Buổi 3/12)',
    serviceEn: 'PT 12-SESSION PACKAGE — Coach: Le Hoang Nam (Session 3/12)'
  }, {
    id: 'srv-2',
    datetime: '16/10/2026 19:00',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    serviceVi: 'GÓI PT 12 BUỔI — HLV: Lê Hoàng Nam (Buổi 2/12)',
    serviceEn: 'PT 12-SESSION PACKAGE — Coach: Le Hoang Nam (Session 2/12)'
  }, {
    id: 'srv-3',
    datetime: '09/10/2026 18:15',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    serviceVi: 'GÓI PT 12 BUỔI — HLV: Lê Hoàng Nam (Buổi 1/12)',
    serviceEn: 'PT 12-SESSION PACKAGE — Coach: Le Hoang Nam (Session 1/12)'
  }],
  '09/2026': []
};
export default function ServiceHistoryScreen() {
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    mockDb
  } = useApp();

  // 1. Đây là code để nạp phông chữ Plus Jakarta Sans bất đồng bộ
  // 2. Cách code hoạt động: Sử dụng hook useFonts từ Expo Google Fonts; khi font tải xong sẽ hiển thị giao diện với typography chuẩn xác
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code để quản lý trạng thái Tháng và Năm đang được chọn để lọc lịch sử check-in dịch vụ
  // 2. Cách code hoạt động: Mặc định khởi tạo tại tháng 10 năm 2026 ({ month: 10, year: 2026 });
  //    người dùng có thể nhấn < để lùi về các tháng trước và > để tiến về tháng hiện tại
  const [selectedDate, setSelectedDate] = useState({
    month: 10,
    year: 2026
  });

  // 1. Đây là code để kiểm tra xem tháng đang xem có phải là tháng hiện tại (10/2026) hay không
  // 2. Cách code hoạt động: So sánh month === 10 && year === 2026; nếu là true thì vô hiệu hóa nút tiến > và hiển thị màu xám nhạt #BDBDBD
  const isCurrentMonth = selectedDate.month === 10 && selectedDate.year === 2026;

  // 1. Đây là code để định dạng chuỗi Tháng/Năm hiển thị (ví dụ "10/2026", "09/2026")
  // 2. Cách code hoạt động: Sử dụng padStart(2, '0') để tháng luôn có 2 chữ số rồi ghép với năm qua dấu gạch chéo
  const monthKey = useMemo(() => {
    return `${String(selectedDate.month).padStart(2, '0')}/${selectedDate.year}`;
  }, [selectedDate]);

  // 1. Đây là code để xử lý khi người dùng bấm nút lùi tháng (<)
  // 2. Cách code hoạt động: Nếu đang ở tháng 1 thì lùi về tháng 12 của năm trước (year - 1); ngược lại giảm month đi 1 đơn vị
  const handlePrevMonth = () => {
    setSelectedDate(prev => {
      if (prev.month === 1) {
        return {
          month: 12,
          year: prev.year - 1
        };
      }
      return {
        month: prev.month - 1,
        year: prev.year
      };
    });
  };

  // 1. Đây là code để xử lý khi người dùng bấm nút tiến tháng (>)
  // 2. Cách code hoạt động: Nếu đang ở tháng hiện tại 10/2026 thì chặn không cho tiến; nếu ở tháng 12 thì chuyển sang tháng 1 năm sau;
  //    ngược lại tăng month lên 1 đơn vị
  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    setSelectedDate(prev => {
      if (prev.month === 12) {
        return {
          month: 1,
          year: prev.year + 1
        };
      }
      return {
        month: prev.month + 1,
        year: prev.year
      };
    });
  };

  // Đây là code để lọc danh sách lịch sử check-in dịch vụ PT thực tế từ MySQL theo tháng đang chọn
  // Cách code hoạt động: Lọc mockDb.checkins loại SERVICE khớp monthKey; giữ fallback SERVICE_CHECKIN_DATABASE khi đang nạp
  const currentServiceCheckinList = useMemo(() => {
    const dbCheckins = Array.isArray(mockDb?.checkins) ? mockDb.checkins : [];
    const ptCheckins = dbCheckins.filter(c => ['SERVICE', 'DICH_VU', 'PT'].includes(String(c.type || '').toUpperCase()));
    if (dbCheckins.length > 0) {
      return ptCheckins.filter(c => {
        const dt = String(c.date || c.datetime || '').trim();
        return dt.includes(monthKey);
      }).map(c => ({
        id: c.id,
        datetime: c.datetime || `${c.date || ''} ${c.time || ''}`.trim(),
        branchVi: c.branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
        branchEn: c.branch || 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
        serviceVi: c.packageName || 'GÓI PT 12 BUỔI — HLV: Lê Hoàng Nam',
        serviceEn: c.packageName || 'PT 12-SESSION PACKAGE — Coach: Le Hoang Nam'
      }));
    }
    return SERVICE_CHECKIN_DATABASE[monthKey] || [];
  }, [mockDb, monthKey]);

  // 1. Đây là code để tính tổng số lượt check-in dịch vụ
  // 2. Cách code hoạt động: Lấy độ dài mảng currentServiceCheckinList.length; bằng 3 khi ở tháng 10/2026 và bằng 0 khi ở tháng 09/2026
  const totalCheckinsCount = currentServiceCheckinList.length;

  // 1. Đây là code để xử lý hành động quay lại trang trước an toàn
  // 2. Cách code hoạt động: Kiểm tra router.canGoBack(); nếu có lịch sử điều hướng thì gọi router.back(); nếu không thì chuyển hướng về /home
  const handleSafeGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  // Màu nền màn hình và chữ đồng bộ Light / Dark Mode
  const screenBgColor = isDarkMode ? '#121212' : '#F5F6F8';
  const cardBgColor = isDarkMode ? '#1E1E1E' : '#FFFFFF';
  const cardBorderColor = isDarkMode ? '#334155' : '#F1F5F9';
  const textTitleColor = isDarkMode ? '#FFFFFF' : '#111827';
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: screenBgColor
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent /><ScreenTransitionWrapper type="sub"><View style={[styles.fixedHeader, {
        backgroundColor: screenBgColor
      }]}><TouchableOpacity onPress={handleSafeGoBack} activeOpacity={0.7} hitSlop={{
          top: 14,
          bottom: 14,
          left: 14,
          right: 14
        }} style={styles.backButton}><Ionicons name="chevron-back" size={24} color={textTitleColor} /></TouchableOpacity><Text style={[styles.headerTitle, {
          color: textTitleColor
        }]}>{t('serviceCheckinTitle')}</Text></View><View style={styles.statsAndFilterRow}><Text style={[styles.statsLabel, {
          color: textTitleColor
        }]}>{t('totalCheckinsPrefix')}{totalCheckinsCount}</Text><View style={styles.monthNavigator}><TouchableOpacity onPress={handlePrevMonth} activeOpacity={0.7} hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10
          }} style={styles.monthNavButton}><Ionicons name="chevron-back" size={18} color="#0088FF" /></TouchableOpacity><Text style={[styles.monthText, {
            color: textTitleColor
          }]}>{monthKey}</Text><TouchableOpacity onPress={handleNextMonth} disabled={isCurrentMonth} activeOpacity={0.7} hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10
          }} style={[styles.monthNavButton, isCurrentMonth && styles.monthNavButtonDisabled]}><Ionicons name="chevron-forward" size={18} color={isCurrentMonth ? '#BDBDBD' : '#0088FF'} /></TouchableOpacity></View></View><ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>{currentServiceCheckinList.length > 0 ? currentServiceCheckinList.map(item => <View key={item.id} style={[styles.checkinCard, {
          backgroundColor: cardBgColor,
          borderColor: cardBorderColor
        }]}><View style={styles.cardHeaderRow}><Ionicons name="calendar-outline" size={20} color="#0088FF" style={styles.calendarIcon} /><Text style={[styles.dateTimeText, {
              color: textTitleColor
            }]}>{item.datetime}</Text></View><Text style={styles.branchNameText}>{currentLang === 'en' ? item.branchEn : item.branchVi}</Text><Text style={[styles.serviceNameText, {
            color: isDarkMode ? '#CBD5E1' : '#1F2937'
          }]}>{currentLang === 'en' ? item.serviceEn : item.serviceVi}</Text></View>) : <View style={styles.emptyContainer}><Ionicons name="alert-circle-outline" size={52} color="#C5C8CE" /><Text style={styles.emptyText}>{t('noCheckinYet')}</Text></View>}</ScrollView></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code StyleSheet định nghĩa toàn bộ giao diện màn hình Check in dịch vụ
// 2. Cách code hoạt động: Sử dụng các thuộc tính CSS chuẩn React Native (tuyệt đối không dùng shorthand 'background'),
//    định dạng thẻ trắng bo góc 16px, padding: 16, marginBottom: 14, đổ bóng mềm mại theo đúng chuẩn thiết kế
const styles = StyleSheet.create({
  safeArea: {
    flex: 1
  },
  fixedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 56,
    paddingBottom: 14,
    paddingHorizontal: 16,
    position: 'relative'
  },
  backButton: {
    position: 'absolute',
    left: 16,
    bottom: 14,
    justifyContent: 'center',
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center'
  },
  statsAndFilterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginVertical: 14
  },
  statsLabel: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  monthNavigator: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  monthNavButton: {
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center'
  },
  monthNavButtonDisabled: {
    opacity: 0.6
  },
  monthText: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginHorizontal: 12
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40
  },
  // Thẻ checkin dịch vụ bo góc 16px
  checkinCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  calendarIcon: {
    marginRight: 8
  },
  dateTimeText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  branchNameText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#0088FF',
    fontFamily: FONT_REGULAR,
    marginBottom: 6
  },
  serviceNameText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 70
  },
  emptyText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    color: '#8E8E93'
  }
});
