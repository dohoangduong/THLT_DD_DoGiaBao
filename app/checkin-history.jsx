import React, { useState, useMemo } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import { useApp } from "../context/AppContext";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ với toàn hệ thống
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

// 1. Đây là code để định nghĩa dữ liệu 6 lượt check-in thực tế trong tháng 10/2026
// 2. Cách code hoạt động: Chứa danh sách các thẻ check-in được sắp xếp thời gian từ mới nhất đến cũ nhất;
//    bao gồm ngày giờ check-in, tên chi nhánh Gays Station và tên gói tập in hoa chuẩn thiết kế
const CHECKIN_DATABASE = {
  '10/2026': [{
    id: 'ck-1',
    datetime: '22/10/2026 19:33',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    packageVi: 'GÓI 1 THÁNG',
    packageEn: '1 MONTH PACKAGE'
  }, {
    id: 'ck-2',
    datetime: '14/10/2026 18:47',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    packageVi: 'GÓI 1 THÁNG',
    packageEn: '1 MONTH PACKAGE'
  }, {
    id: 'ck-3',
    datetime: '13/10/2026 19:44',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    packageVi: 'GÓI 1 THÁNG',
    packageEn: '1 MONTH PACKAGE'
  }, {
    id: 'ck-4',
    datetime: '12/10/2026 18:45',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    packageVi: 'GÓI 1 THÁNG',
    packageEn: '1 MONTH PACKAGE'
  }, {
    id: 'ck-5',
    datetime: '12/10/2026 18:33',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    packageVi: 'GÓI 1 THÁNG',
    packageEn: '1 MONTH PACKAGE'
  }, {
    id: 'ck-6',
    datetime: '05/10/2026 18:01',
    branchVi: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
    branchEn: 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
    packageVi: 'GÓI 1 THÁNG',
    packageEn: '1 MONTH PACKAGE'
  }]
};
export default function CheckinHistoryScreen() {
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    mockDb
  } = useApp();

  // 1. Đây là code để nạp phông chữ Plus Jakarta Sans bất đồng bộ
  // 2. Cách code hoạt động: Sử dụng hook useFonts từ Expo Google Fonts; khi font đã tải xong màn hình sẽ render chuẩn typography
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code để quản lý trạng thái Tháng và Năm đang được chọn để lọc lịch sử check-in
  // 2. Cách code hoạt động: Mặc định khởi tạo tại tháng 10 năm 2026 ({ month: 10, year: 2026 });
  //    khi người dùng bấm nút < hoặc >, state này sẽ cập nhật tháng lùi/tiến tương ứng
  const [selectedDate, setSelectedDate] = useState({
    month: 10,
    year: 2026
  });

  // 1. Đây là code để kiểm tra xem tháng đang xem có phải là tháng hiện tại (10/2026) hay không
  // 2. Cách code hoạt động: So sánh month === 10 && year === 2026; nếu là true thì vô hiệu hóa nút tiến > (hiển thị màu xám #9CA3AF)
  //    vì không thể xem lịch sử của tháng trong tương lai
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

  // Đây là code lấy danh sách check-in vào phòng thực tế từ MySQL theo tháng đang chọn
  // Cách code hoạt động: Lọc mockDb.checkins (loại trừ dịch vụ PT) theo monthKey; giữ CHECKIN_DATABASE khi đang nạp
  const currentCheckinList = useMemo(() => {
    const dbCheckins = Array.isArray(mockDb?.checkins) ? mockDb.checkins : [];
    const memberOnly = dbCheckins.filter(c => !['SERVICE', 'DICH_VU', 'PT'].includes(String(c.type || '').toUpperCase()));
    if (dbCheckins.length > 0) {
      return memberOnly.filter(c => String(c.date || c.datetime || '').includes(monthKey)).map(c => ({
        id: c.id,
        datetime: c.datetime || `${c.date || ''} ${c.time || ''}`.trim(),
        branchVi: c.branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
        branchEn: c.branch || 'Gays Station 342 To Ky Tan Chanh Hiep District 12',
        packageVi: String(c.packageName || 'GÓI 1 THÁNG').toUpperCase(),
        packageEn: c.packageName || '1 MONTH PACKAGE'
      }));
    }
    return CHECKIN_DATABASE[monthKey] || [];
  }, [mockDb, monthKey]);

  // 1. Đây là code để tính tổng số lượt check-in của tháng đang chọn
  // 2. Cách code hoạt động: Lấy độ dài mảng currentCheckinList.length; tự động cập nhật ngay khi người dùng chuyển đổi tháng
  const totalCheckinsCount = currentCheckinList.length;

  // 1. Đây là code để xử lý hành động quay lại trang trước một cách an toàn
  // 2. Cách code hoạt động: Kiểm tra router.canGoBack(); nếu có lịch sử điều hướng thì gọi router.back(); nếu không thì chuyển hướng về trang chủ /home
  const handleSafeGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  // Màu nền màn hình đồng bộ Light/Dark Mode
  const screenBgColor = isDarkMode ? '#121212' : '#F5F6F8';
  const cardBgColor = isDarkMode ? '#1E1E1E' : '#FFFFFF';
  const textTitleColor = isDarkMode ? '#F8FAFC' : '#111827';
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
      }]}>{t('checkinHistoryTitle')}</Text></View><View style={styles.statsAndFilterRow}><Text style={[styles.statsLabel, {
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
        }} style={[styles.monthNavButton, isCurrentMonth && styles.monthNavButtonDisabled]}><Ionicons name="chevron-forward" size={18} color={isCurrentMonth ? '#9CA3AF' : '#0088FF'} /></TouchableOpacity></View></View><ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>{currentCheckinList.length > 0 ? currentCheckinList.map(item => <View key={item.id} style={[styles.checkinCard, {
        backgroundColor: cardBgColor
      }]}><View style={styles.cardHeaderRow}><Ionicons name="calendar-outline" size={20} color="#0088FF" style={styles.calendarIcon} /><Text style={[styles.dateTimeText, {
            color: textTitleColor
          }]}>{item.datetime}</Text></View><Text style={styles.branchNameText}>{currentLang === 'en' ? item.branchEn : item.branchVi}</Text><Text style={[styles.packageNameText, {
          color: isDarkMode ? '#CBD5E1' : '#1F2937'
        }]}>{currentLang === 'en' ? item.packageEn : item.packageVi}</Text></View>) : <View style={styles.emptyContainer}><Ionicons name="alert-circle-outline" size={52} color="#C5C8CE" /><Text style={styles.emptyText}>{t('noCheckinYet')}</Text></View>}</ScrollView></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code StyleSheet định nghĩa toàn bộ giao diện màn hình Lịch sử vào phòng
// 2. Cách code hoạt động: Sử dụng các thuộc tính CSS chuẩn React Native (tuyệt đối không dùng shorthand 'background'),
//    tích hợp đổ bóng nổi khối cao cấp và cỡ chữ chuẩn thiết kế mẫu
const styles = StyleSheet.create({
  // 1. Đây là style cho thẻ SafeAreaView bao ngoài toàn màn hình
  // 2. Cách code hoạt động: flex: 1 phủ kín màn hình
  safeArea: {
    flex: 1
  },
  // 1. Đây là style cho thanh Header cố định trên cùng
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingTop: 56 (tránh Dynamic Island), paddingBottom: 12, paddingHorizontal: 16
  fixedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 56,
    paddingBottom: 12,
    paddingHorizontal: 16,
    position: 'relative'
  },
  // 1. Đây là style cho nút mũi tên quay lại (<)
  // 2. Cách code hoạt động: position: 'absolute', left: 16, bottom: 12 để luôn nằm bên trái thẳng hàng tiêu đề chính giữa
  backButton: {
    position: 'absolute',
    left: 16,
    bottom: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là style cho tiêu đề màn hình chính giữa
  // 2. Cách code hoạt động: fontSize: 18px, fontWeight: '600', fontFamily: FONT_SEMIBOLD thanh thoát
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center'
  },
  // 1. Đây là style cho hàng Thống kê tổng lượt check-in và bộ điều hướng Tháng
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginVertical: 14
  statsAndFilterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginVertical: 14
  },
  // 1. Đây là style cho dòng chữ "Tổng số lượt checkin: X"
  // 2. Cách code hoạt động: fontSize: 16px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  statsLabel: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Đây là style cho cụm điều hướng Tháng / Năm bên phải
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center' gồm 2 nút mũi tên và chuỗi tháng
  monthNavigator: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho từng nút mũi tên lùi / tiến tháng
  // 2. Cách code hoạt động: paddingHorizontal: 4, justifyContent: 'center', alignItems: 'center'
  monthNavButton: {
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là style khi nút tiến tháng bị vô hiệu hóa
  // 2. Cách code hoạt động: opacity: 0.6 khi ở tháng hiện tại 10/2026
  monthNavButtonDisabled: {
    opacity: 0.6
  },
  // 1. Đây là style cho chuỗi Tháng/Năm ở giữa bộ điều hướng
  // 2. Cách code hoạt động: fontSize: 15.5px, fontWeight: '600', fontFamily: FONT_SEMIBOLD, marginHorizontal: 12
  monthText: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginHorizontal: 12
  },
  // 1. Đây là style cho ScrollView cuộn danh sách thẻ
  // 2. Cách code hoạt động: flex: 1 để cuộn nội dung độc lập
  scrollView: {
    flex: 1
  },
  // 1. Đây là style cho khung chứa nội dung ScrollView
  // 2. Cách code hoạt động: paddingHorizontal: 16, paddingBottom: 40 chừa khoảng cách an toàn dưới đáy
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40
  },
  // 1. Đây là style cho từng thẻ check-in trắng bo góc
  // 2. Cách code hoạt động: borderRadius: 16, padding: 16, marginBottom: 14, đổ bóng mềm mại shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4
  checkinCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)'
      }
    })
  },
  // 1. Đây là style cho Dòng 1 trong thẻ check-in: Icon lịch và Ngày & Giờ
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center'
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho icon lịch màu xanh dương
  // 2. Cách code hoạt động: marginRight: 10px để tách biệt với dòng chữ ngày giờ
  calendarIcon: {
    marginRight: 10
  },
  // 1. Đây là style cho chuỗi Ngày & Giờ check-in
  // 2. Cách code hoạt động: fontSize: 15.5px, fontWeight: '600', fontFamily: FONT_SEMIBOLD nổi bật
  dateTimeText: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Đây là style cho Dòng 2: Tên chi nhánh phòng tập
  // 2. Cách code hoạt động: marginTop: 8, fontSize: 14.5px, fontWeight: '400', fontFamily: FONT_REGULAR, màu xanh dương #0088FF
  branchNameText: {
    marginTop: 8,
    fontSize: 14.5,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    color: '#0088FF'
  },
  // 1. Đây là style cho Dòng 3: Tên gói tập in hoa
  // 2. Cách code hoạt động: marginTop: 4, fontSize: 14px, fontWeight: '400', fontFamily: FONT_REGULAR, màu xám đen #1F2937
  packageNameText: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '400',
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là style cho khối trạng thái trống (Empty State)
  // 2. Cách code hoạt động: alignItems: 'center', justifyContent: 'center', marginTop: 70 khi tháng không có lượt check-in
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 70
  },
  // 1. Đây là style cho dòng chữ "Chưa có checkin nào!" trong Empty State
  // 2. Cách code hoạt động: marginTop: 12, fontSize: 15px, fontWeight: '400', fontFamily: FONT_REGULAR, color: '#8E8E93'
  emptyText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    color: '#8E8E93'
  }
});
