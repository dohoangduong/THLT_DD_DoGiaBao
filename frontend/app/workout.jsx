import React, { useState } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import ScalePressable from "../components/ScalePressable";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { useApp } from "../context/AppContext";
import { router } from "expo-router";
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

// 1. Đây là code danh sách 9 buổi tập luyện chi tiết của tháng 10/2026
// 2. Cách code hoạt động: Sắp xếp theo trình tự thời gian từ mới nhất đến cũ nhất chuẩn xác 100% theo dữ liệu thực tế
const OCT_2026_HISTORY = [{
  id: 'hist-1',
  date: '29/10/2026',
  time: '19:37',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-2',
  date: '24/10/2026',
  time: '20:30',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-3',
  date: '24/10/2026',
  time: '20:28',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-4',
  date: '22/10/2026',
  time: '19:33',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-5',
  date: '14/10/2026',
  time: '18:47',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-6',
  date: '13/10/2026',
  time: '19:44',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-7',
  date: '12/10/2026',
  time: '18:45',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-8',
  date: '12/10/2026',
  time: '18:33',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: 'hist-9',
  date: '05/10/2026',
  time: '18:01',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
}];

// 1. Đây là danh sách 7 ngày đã đi tập luyện trong tháng 10/2026
// 2. Cách code hoạt động: Dùng để kiểm tra và tô màu xanh dương đậm #0088FF cho các ngày có đi tập
const OCT_2026_WORKED_DAYS = [5, 12, 13, 14, 22, 24, 29];

/**
 * =========================================================================
 * COMPONENT MÀN HÌNH TẬP LUYỆN (WorkoutScreen)
 * =========================================================================
 * GHI CHÚ TEST CASE (TRƯỜNG HỢP KIỂM THỬ) BẮT BUỘC:
 * (TC01) Hiển thị mặc định tháng 10/2026:
 *        - Ô "Không tập luyện" hiện 24, ô "Đã tập luyện" hiện 7;
 *        - Tô màu xanh đậm #0088FF đúng 7 ngày (5, 12, 13, 14, 22, 24, 29);
 *        - Hiển thị đủ 9 thẻ lịch sử bên dưới với đầy đủ ngày, giờ, chi nhánh Gays Station.
 * (TC02) Bấm nút < lùi về 09/2026, 08/2026, 07/2026, 06/2026... đến 10/2025:
 *        - Lịch tự động tính lại đúng các ngày đệm của tháng trước (màu xám) và tổng số ngày trong tháng:
 *          Tháng 9: 1 ô đệm (31), ô Không tập luyện hiện 30, Đã tập luyện hiện 0;
 *          Tháng 8: 5 ô đệm (27, 28, 29, 30, 31), ô Không tập luyện hiện 31, Đã tập luyện hiện 0;
 *          Tháng 7: 2 ô đệm (29, 30), ô Không tập luyện hiện 31, Đã tập luyện hiện 0;
 *          Tháng 6: 0 ô đệm (bắt đầu đúng Thứ 2), ô Không tập luyện hiện 30, Đã tập luyện hiện 0;
 *        - Danh sách lịch sử bên dưới hiển thị thông báo "Chưa có checkin nào!" kèm icon alert-circle-outline.
 * (TC03) Kiểm soát nút mũi tên tháng:
 *        - Khi đang ở tháng 10/2026, mũi tên > chuyển sang màu xám nhạt #D1D5DB và bị khóa (disabled={true});
 *        - Khi lùi về các tháng trước (09/2026...), cả 2 mũi tên < và > đều sáng màu xanh dương #0088FF để bấm tiến/lùi mượt mà.
 * (TC04) Chuyển đổi mượt mà giữa Light/Dark Mode và ngôn ngữ VI/EN mà không bị lỗi layout:
 *        - Thứ trong tuần chuyển đổi T2-CN sang Mon-Sun;
 *        - Nhãn "Tập luyện tháng này", "Không tập luyện", "Đã tập luyện", "Lịch sử tập luyện" chuyển đổi chính xác;
 *        - Không có letterSpacing âm và không sử dụng background shorthand.
 * =========================================================================
 */
export default function WorkoutScreen() {
  // 1. Đây là code để kích hoạt tải phông chữ Plus Jakarta Sans trong React Native
  // 2. Cách code hoạt động: useFonts tải bất đồng bộ các tệp font; khi hoàn tất, biến fontsLoaded sẽ chuyển thành true
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
  // 2. Cách code hoạt động: Tự động cập nhật màu sắc Dark/Light và dịch thuật ngữ đồng bộ với toàn bộ ứng dụng
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    mockDb,
    unreadNotificationCount
  } = useApp();

  // 1. Đây là code khai báo State quản lý tháng và năm đang được chọn xem lịch
  // 2. Cách code hoạt động: Mặc định tháng 10, năm 2026; cho phép người dùng bấm mũi tên tiến lùi tháng
  const [selectedMonth, setSelectedMonth] = useState(10);
  const [selectedYear, setSelectedYear] = useState(2026);

  // Tab active của Bottom Navigation Bar
  const activeTab = 'workout';

  // 1. Đây là code kiểm tra tháng hiện tại có phải là tháng tối đa (10/2026) hay không
  // 2. Cách code hoạt động: Khi đang ở 10/2026, khóa nút mũi tên tiến (>) bằng disabled={true} và tô màu xám nhạt #D1D5DB
  const isAtMaxMonth = selectedYear === 2026 && selectedMonth === 10;

  // 1. Đây là code xử lý sự kiện khi bấm nút mũi tên lùi tháng (<)
  // 2. Cách code hoạt động: Giảm selectedMonth đi 1; nếu đang là tháng 1 thì lùi về tháng 12 của năm trước
  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(prev => prev - 1);
    } else {
      setSelectedMonth(prev => prev - 1);
    }
  };

  // 1. Đây là code xử lý sự kiện khi bấm nút mũi tên tiến tháng (>)
  // 2. Cách code hoạt động: Nếu chưa đạt tháng 10/2026 thì tăng selectedMonth lên 1; nếu là tháng 12 thì chuyển sang tháng 1 năm sau
  const handleNextMonth = () => {
    if (isAtMaxMonth) return;
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(prev => prev + 1);
    } else {
      setSelectedMonth(prev => prev + 1);
    }
  };

  // 1. Đây là code để xử lý an toàn cho nút mũi tên quay lại (<)
  // 2. Cách code hoạt động: Kiểm tra router.canGoBack() trước khi lùi trang, nếu không có lịch sử điều hướng thì an toàn chuyển về /home
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  // Đây là code lọc danh sách check-in tập luyện theo tháng/năm từ dữ liệu MySQL
  // Cách code hoạt động: Đọc mockDb.checkins (loại trừ dịch vụ PT), tách ngày/tháng/năm và tính tập hợp ngày đã tập thực tế
  const dbAllCheckins = Array.isArray(mockDb?.checkins) ? mockDb.checkins : [];
  const memberCheckinsOnly = dbAllCheckins.filter(c => !['SERVICE', 'DICH_VU', 'PT'].includes(String(c.type || '').toUpperCase()));
  const monthPrefix = `${String(selectedMonth).padStart(2, '0')}/${selectedYear}`;
  const isOct2026 = selectedYear === 2026 && selectedMonth === 10;
  const monthHistoryList = dbAllCheckins.length > 0
    ? memberCheckinsOnly.filter(c => String(c.date || c.datetime || '').includes(monthPrefix)).map(c => {
        const dtStr = String(c.date || c.datetime || '').trim();
        const [dPart, tPart] = dtStr.includes(' ') ? dtStr.split(' ') : [dtStr, c.time || '18:00'];
        return {
          id: c.id,
          date: dPart,
          time: c.time || tPart || '18:00',
          branch: c.branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'
        };
      })
    : (isOct2026 ? OCT_2026_HISTORY : []);
  const workedDaysSet = new Set(
    dbAllCheckins.length > 0
      ? monthHistoryList.map(item => parseInt(String(item.date || '').split('/')[0], 10)).filter(n => !Number.isNaN(n))
      : (isOct2026 ? OCT_2026_WORKED_DAYS : [])
  );

  // 1. Đây là code thuật toán tính toán lịch động cho bất kỳ tháng/năm nào
  // 2. Cách code hoạt động: Tính số ngày tháng hiện tại/tháng trước, xác định ngày đầu tuần và tô màu các ngày đã tập
  const daysInCurrentMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const daysInPrevMonth = new Date(selectedYear, selectedMonth - 1, 0).getDate();
  const firstDayOfWeek = (new Date(selectedYear, selectedMonth - 1, 1).getDay() + 6) % 7;

  // Các ngày đệm tháng trước (Leading Days)
  const leadingDays = [];
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    leadingDays.push({
      key: `prev-${daysInPrevMonth - i}`,
      day: daysInPrevMonth - i,
      isPrevMonth: true
    });
  }

  // Các ngày trong tháng hiện tại
  const currentMonthDays = [];
  for (let d = 1; d <= daysInCurrentMonth; d++) {
    const isWorked = workedDaysSet.has(d);
    currentMonthDays.push({
      key: `cur-${d}`,
      day: d,
      isWorked
    });
  }

  // Gộp tất cả các ô ngày lại và chia thành từng hàng 7 ô
  const allCells = [...leadingDays, ...currentMonthDays];
  const calendarRows = [];
  for (let i = 0; i < allCells.length; i += 7) {
    const row = allCells.slice(i, i + 7);
    while (row.length < 7) {
      row.push({
        key: `empty-${row.length}`,
        isEmpty: true
      });
    }
    calendarRows.push(row);
  }

  // 1. Đây là code tính toán số lượng ngày Không tập luyện và Đã tập luyện thực tế
  // 2. Cách code hoạt động: Đếm số ngày duy nhất đã check-in từ workedDaysSet và phần còn lại trong tháng
  const workoutCount = workedDaysSet.size;
  const restCount = Math.max(0, daysInCurrentMonth - workoutCount);

  // Chuỗi hiển thị tháng/năm dạng MM/YYYY
  const monthYearDisplay = `${String(selectedMonth).padStart(2, '0')}/${selectedYear}`;

  // Tiêu đề các thứ trong tuần
  const weekdayTitles = currentLang === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F5F6F8'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.screenBg} /><ScreenTransitionWrapper type="tab"><View style={[styles.fixedHeader, {
        backgroundColor: isDarkMode ? '#1E222B' : '#FFFFFF',
        borderBottomColor: colors.divider
      }]}><TouchableOpacity style={styles.backButton} onPress={handleGoBack} activeOpacity={0.7} hitSlop={{
          top: 12,
          bottom: 12,
          left: 12,
          right: 12
        }}><Ionicons name="chevron-back" size={24} color={isDarkMode ? '#FFFFFF' : '#111827'} /></TouchableOpacity><Text style={[styles.headerTitle, {
          color: isDarkMode ? '#FFFFFF' : '#111827'
        }]}>{t('workoutTitle') || 'Tập luyện'}</Text></View><ScrollView style={[styles.scrollView, {
        backgroundColor: isDarkMode ? '#0B1120' : '#F5F6F8'
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><View style={[styles.calendarCard, {
          backgroundColor: isDarkMode ? '#1E222B' : '#FFFFFF',
          borderColor: isDarkMode ? '#2C3038' : '#F1F5F9'
        }]}><View style={styles.cardHeaderRow}><View style={styles.cardHeaderLeftGroup}><Ionicons name="bar-chart-outline" size={20} color="#0088FF" style={styles.chartIcon} /><Text style={[styles.cardHeaderTitleText, {
                color: isDarkMode ? '#FFFFFF' : '#111827'
              }]}>{t('workoutsThisMonth') || 'Tập luyện tháng này'}</Text></View><View style={styles.monthSelectorGroup}><TouchableOpacity style={styles.monthArrowButton} activeOpacity={0.7} onPress={handlePrevMonth} hitSlop={{
                top: 8,
                bottom: 8,
                left: 8,
                right: 8
              }}><Ionicons name="chevron-back" size={20} color="#0088FF" /></TouchableOpacity><Text style={[styles.monthSelectorText, {
                color: isDarkMode ? '#FFFFFF' : '#111827'
              }]}>{monthYearDisplay}</Text><TouchableOpacity style={styles.monthArrowButton} activeOpacity={0.7} onPress={handleNextMonth} disabled={isAtMaxMonth} hitSlop={{
                top: 8,
                bottom: 8,
                left: 8,
                right: 8
              }}><Ionicons name="chevron-forward" size={20} color={isAtMaxMonth ? '#D1D5DB' : '#0088FF'} /></TouchableOpacity></View></View><View style={styles.statsSummaryContainer}><View style={styles.statBoxRest}><Text style={styles.statLabelText}>{t('noWorkout') || 'Không tập luyện'}</Text><Text style={styles.statCountText}>{restCount}</Text></View><View style={styles.statBoxWorkedOut}><Text style={styles.statLabelTextWorked}>{t('workedOut') || 'Đã tập luyện'}</Text><Text style={styles.statCountTextWorked}>{workoutCount}</Text></View></View><View style={styles.weekdaysRow}>{weekdayTitles.map((title, idx) => <View key={`weekday-${idx}`} style={styles.weekdayCol}><Text style={[styles.weekdayText, {
                color: isDarkMode ? '#94A3B8' : '#374151'
              }]}>{title}</Text></View>)}</View><View style={styles.calendarGrid}>{calendarRows.map((row, rowIdx) => <View key={`cal-row-${rowIdx}`} style={styles.calendarRow}>{row.map(cell => {
                // Ô trống cuối lưới
                if (cell.isEmpty) {
                  return <View key={cell.key} style={styles.calendarCellEmpty} />;
                }

                // Ô ngày của tháng trước (Leading Days)
                if (cell.isPrevMonth) {
                  return <View key={cell.key} style={[styles.calendarCellPrevMonth, {
                    backgroundColor: isDarkMode ? '#2C3038' : '#F3F4F6'
                  }]}><Text style={[styles.calendarDayTextPrevMonth, {
                      color: isDarkMode ? '#64748B' : '#9CA3AF'
                    }]}>{cell.day}</Text></View>;
                }

                // Ô ngày ĐÃ TẬP LUYỆN (Nền xanh dương đậm #0088FF)
                if (cell.isWorked) {
                  return <View key={cell.key} style={styles.calendarCellWorkedOut}><Text style={styles.calendarDayTextWorkedOut}>{cell.day}</Text></View>;
                }

                // Ô ngày KHÔNG TẬP LUYỆN (Nền xanh dương nhạt #DDF0FF)
                return <View key={cell.key} style={[styles.calendarCellRest, {
                  backgroundColor: isDarkMode ? '#1E3A5F' : '#DDF0FF'
                }]}><Text style={[styles.calendarDayTextRest, {
                    color: isDarkMode ? '#F8FAFC' : '#111827'
                  }]}>{cell.day}</Text></View>;
              })}</View>)}</View></View><Text style={[styles.historySectionTitleText, {
          color: isDarkMode ? '#FFFFFF' : '#111827'
        }]}>{t('workoutHistory') || 'Lịch sử tập luyện'}</Text>{monthHistoryList.length > 0 ? <View style={styles.historyListContainer}>{monthHistoryList.map(item => <View key={item.id} style={[styles.historyCard, {
            backgroundColor: isDarkMode ? '#1E222B' : '#FFFFFF',
            borderColor: isDarkMode ? '#2C3038' : '#F1F5F9'
          }]}><View style={styles.historyRow}><Ionicons name="calendar-outline" size={16} color="#0088FF" style={styles.historyRowIcon} /><Text style={[styles.historyRowText, {
                color: isDarkMode ? '#F1F5F9' : '#1F2937'
              }]}>{item.date}</Text></View><View style={styles.historyRow}><Ionicons name="time-outline" size={16} color="#0088FF" style={styles.historyRowIcon} /><Text style={[styles.historyRowText, {
                color: isDarkMode ? '#F1F5F9' : '#1F2937'
              }]}>{item.time}</Text></View><View style={styles.historyRow}><Ionicons name="location-outline" size={16} color="#0088FF" style={styles.historyRowIcon} /><Text style={[styles.historyRowText, {
                color: isDarkMode ? '#F1F5F9' : '#1F2937'
              }]}>{item.branch}</Text></View></View>)}</View> : /* Trạng thái không có dữ liệu tập luyện cho tháng được chọn */<View style={styles.emptyContainer}><Ionicons name="alert-circle-outline" size={48} color={isDarkMode ? '#64748B' : '#C5C8CE'} /><Text style={styles.emptyText}>{t('noCheckinYet') || 'Chưa có checkin nào!'}</Text></View>}</ScrollView><View style={[styles.bottomBarMask, {
        backgroundColor: isDarkMode ? '#0B1120' : '#F5F6F8'
      }]} pointerEvents="none" /><View style={styles.floatingNavWrapper}><View style={[styles.floatingNavBar, {
          backgroundColor: colors.navBg,
          borderColor: colors.navBorder
        }]}><ScalePressable style={styles.navItem} onPress={() => router.replace('/home')} activeOpacity={0.7}><View style={styles.navIconContainer}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.navLogoImage, activeTab === 'home' ? isDarkMode ? styles.navLogoImageActiveDark : styles.navLogoImageActiveLight : isDarkMode ? styles.navLogoImageInactiveDark : styles.navLogoImageInactiveLight]} resizeMode="contain" /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{t('navHome')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/contract')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name="document-text-outline" size={23} color={isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{t('navContract')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => {}} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name="watch" size={23} color="#0088FF" /></View><Text style={[styles.navItemText, styles.navItemTextActive]}>{t('navWorkout')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/notifications')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name="notifications-outline" size={23} color={isDarkMode ? '#94A3B8' : '#64748B'} />{unreadNotificationCount > 0 && <View style={styles.navBadge}><Text style={styles.navBadgeText}>{unreadNotificationCount}</Text></View>}</View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{t('navNotifications')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/account')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name="person-outline" size={23} color={isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{t('navAccount')}</Text></ScalePressable></View></View></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code định nghĩa bảng kiểu dáng StyleSheet cho Màn hình Tập luyện
// 2. Cách code hoạt động: Tuân thủ quy tắc paddingTop: 56px tránh camera Dynamic Island, không sử dụng thuộc tính viết tắt background và tích hợp layout 60FPS chuẩn xác
const styles = StyleSheet.create({
  // 1. Style cho SafeAreaView toàn trang
  // 2. Cách code hoạt động: flex: 1 chiếm trọn không gian hiển thị
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F6F8'
  },
  // 1. Style cho Header cố định trên cùng
  // 2. Cách code hoạt động: paddingTop: 56px tránh Dynamic Island, paddingHorizontal: 16px, paddingBottom: 12px, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'
  fixedHeader: {
    paddingTop: Platform.select({
      web: 56,
      android: StatusBar.currentHeight || 56,
      default: 56
    }),
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    position: 'relative',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 1
        },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 2
      }
    })
  },
  // 1. Style cho nút mũi tên quay lại bên trái Header
  // 2. Cách code hoạt động: position: 'absolute', left: 16px, bottom: 12px, width: 36, height: 36
  backButton: {
    position: 'absolute',
    left: 16,
    bottom: 12,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start',
    zIndex: 10
  },
  // 1. Style cho tiêu đề Header
  // 2. Cách code hoạt động: fontSize: 18px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center'
  },
  // 1. Style cho ScrollView cuộn trang
  // 2. Cách code hoạt động: flex: 1
  scrollView: {
    flex: 1,
    backgroundColor: '#F5F6F8'
  },
  // 1. Style cho nội dung cuộn bên trong ScrollView
  // 2. Cách code hoạt động: paddingBottom: 110px tránh thanh menu đáy che mất thẻ cuối cùng
  scrollContent: {
    paddingBottom: 110
  },
  // 1. Style cho Thẻ Lịch "Tập luyện tháng này" (Card Container)
  // 2. Cách code hoạt động: borderRadius: 20, padding: 16, marginHorizontal: 16, marginTop: 14, đổ bóng nổi khối mềm mại
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 3
        },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 4
      }
    })
  },
  // 1. Style cho hàng tiêu đề trên cùng của thẻ Lịch
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  // 1. Style cho cụm bên trái tiêu đề thẻ
  cardHeaderLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Style cho icon biểu đồ cột màu xanh
  chartIcon: {
    marginRight: 8
  },
  // 1. Style cho chữ "Tập luyện tháng này"
  // 2. Cách code hoạt động: fontSize: 15.5px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  cardHeaderTitleText: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho cụm bộ chọn tháng bên phải (< MM/YYYY >)
  monthSelectorGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Style cho nút bấm mũi tên chuyển tháng
  monthArrowButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Style cho chữ tháng/năm ở giữa (ví dụ: 10/2026)
  // 2. Cách code hoạt động: fontSize: 15.5px, fontWeight: '600', fontFamily: FONT_SEMIBOLD, marginHorizontal: 8
  monthSelectorText: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginHorizontal: 8
  },
  // 1. Style cho khung chứa 2 ô thống kê tổng quan nằm ngang
  // 2. Cách code hoạt động: flexDirection: 'row', gap: 12, marginBottom: 16
  statsSummaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16
  },
  // 1. Style cho ô "Không tập luyện" (nền xanh dương rất nhạt #DDF0FF)
  // 2. Cách code hoạt động: flex: 1, backgroundColor: '#DDF0FF', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14
  statBoxRest: {
    flex: 1,
    backgroundColor: '#DDF0FF',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14
  },
  // 1. Style cho chữ nhãn "Không tập luyện"
  // 2. Cách code hoạt động: fontSize: 13px, fontWeight: '500', color: '#111827'
  statLabelText: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#111827'
  },
  // 1. Style cho số đếm lớn trong ô Không tập luyện (ví dụ: 24)
  // 2. Cách code hoạt động: fontSize: 22px, fontWeight: '600', color: '#111827', marginTop: 4
  statCountText: {
    fontSize: 22,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827',
    marginTop: 4
  },
  // 1. Style cho ô "Đã tập luyện" (nền xanh dương đậm #0088FF)
  // 2. Cách code hoạt động: flex: 1, backgroundColor: '#0088FF', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14
  statBoxWorkedOut: {
    flex: 1,
    backgroundColor: '#0088FF',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14
  },
  // 1. Style cho nhãn "Đã tập luyện"
  // 2. Cách code hoạt động: fontSize: 13px, fontWeight: '500', color: '#111827'
  statLabelTextWorked: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#111827'
  },
  // 1. Style cho số đếm lớn trong ô Đã tập luyện (ví dụ: 7)
  // 2. Cách code hoạt động: fontSize: 22px, fontWeight: '600', color: '#111827', marginTop: 4
  statCountTextWorked: {
    fontSize: 22,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827',
    marginTop: 4
  },
  // 1. Style cho hàng tiêu đề thứ trong tuần (T2 đến CN)
  // 2. Cách code hoạt động: flexDirection: 'row', gap: 4, marginBottom: 8
  weekdaysRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 8
  },
  // 1. Style cho từng cột thứ
  weekdayCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // 1. Style cho chữ thứ
  // 2. Cách code hoạt động: fontSize: 13px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  weekdayText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Style cho khung chứa lưới lịch
  calendarGrid: {
    width: '100%'
  },
  // 1. Style cho từng hàng ô ngày trong lưới
  // 2. Cách code hoạt động: flexDirection: 'row', gap: 4, marginVertical: 3
  calendarRow: {
    flexDirection: 'row',
    gap: 4,
    marginVertical: 3
  },
  // 1. Style cho ô ngày của tháng trước (Leading Days)
  // 2. Cách code hoạt động: flex: 1, height: 40, borderRadius: 6, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center'
  calendarCellPrevMonth: {
    flex: 1,
    height: 40,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Style cho chữ số ngày của tháng trước
  calendarDayTextPrevMonth: {
    fontSize: 13,
    fontFamily: FONT_REGULAR,
    color: '#9CA3AF'
  },
  // 1. Style cho ô ngày ĐÃ TẬP LUYỆN
  // 2. Cách code hoạt động: flex: 1, height: 40, borderRadius: 6, backgroundColor: '#0088FF', justifyContent: 'center', alignItems: 'center'
  calendarCellWorkedOut: {
    flex: 1,
    height: 40,
    borderRadius: 6,
    backgroundColor: '#0088FF',
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Style cho chữ số ngày ĐÃ TẬP LUYỆN
  // 2. Cách code hoạt động: fontSize: 13.5px, fontWeight: '600', color: '#111827'
  calendarDayTextWorkedOut: {
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827'
  },
  // 1. Style cho ô ngày KHÔNG TẬP LUYỆN
  // 2. Cách code hoạt động: flex: 1, height: 40, borderRadius: 6, backgroundColor: '#DDF0FF', justifyContent: 'center', alignItems: 'center'
  calendarCellRest: {
    flex: 1,
    height: 40,
    borderRadius: 6,
    backgroundColor: '#DDF0FF',
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Style cho chữ số ngày KHÔNG TẬP LUYỆN
  // 2. Cách code hoạt động: fontSize: 13.5px, fontWeight: '600', color: '#111827'
  calendarDayTextRest: {
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827'
  },
  // 1. Style cho ô trống ở cuối lưới
  calendarCellEmpty: {
    flex: 1,
    height: 40,
    backgroundColor: 'transparent'
  },
  // 1. Style cho tiêu đề mục "Lịch sử tập luyện"
  // 2. Cách code hoạt động: fontSize: 16.5px, fontWeight: '600', fontFamily: FONT_SEMIBOLD, marginHorizontal: 16, marginTop: 18, marginBottom: 12
  historySectionTitleText: {
    fontSize: 16.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 12
  },
  // 1. Style cho danh sách các thẻ lịch sử
  historyListContainer: {
    width: '100%'
  },
  // 1. Style cho từng thẻ lịch sử tập luyện (Card trắng)
  // 2. Cách code hoạt động: borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, marginHorizontal: 16, marginBottom: 12, đổ bóng nhẹ
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 2
        },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 3
      }
    })
  },
  // 1. Style cho từng dòng thông tin bên trong thẻ lịch sử
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', marginTop: 4 (cho dòng 2, 3)
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  // 1. Style cho icon màu xanh bên trái dòng thông tin
  historyRowIcon: {
    marginRight: 8
  },
  // 1. Style cho chữ thông tin (ngày, giờ, chi nhánh)
  // 2. Cách code hoạt động: fontSize: 14px, fontWeight: '400', fontFamily: FONT_REGULAR, color: '#1F2937'
  historyRowText: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    flex: 1
  },
  // 1. Style cho khối thông báo rỗng khi tháng không có dữ liệu
  // 2. Cách code hoạt động: alignItems: 'center', marginTop: 32, marginBottom: 40
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    marginBottom: 40,
    paddingHorizontal: 16
  },
  // 1. Style cho dòng chữ thông báo rỗng "Chưa có checkin nào!"
  // 2. Cách code hoạt động: fontSize: 14.5px, color: '#8E8E93', marginTop: 10
  emptyText: {
    fontSize: 14.5,
    color: '#8E8E93',
    fontFamily: FONT_REGULAR,
    marginTop: 10
  },
  // 1. Style cho lớp nền che đáy (Bottom Mask)
  // 2. Cách code hoạt động: position: 'absolute', bottom: 0, left: 0, right: 0, height: 45, zIndex: 90
  bottomBarMask: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 45,
    zIndex: 90
  },
  // 1. Style cho lớp bọc ngoài thanh menu điều hướng nổi (Floating Bottom Nav Wrapper)
  // 2. Cách code hoạt động: position: 'absolute', bottom: 18, left: 16, right: 16, zIndex: 100
  floatingNavWrapper: {
    position: 'absolute',
    bottom: 18,
    left: 16,
    right: 16,
    zIndex: 100
  },
  // 1. Style cho thanh menu nổi (Pill Bar)
  // 2. Cách code hoạt động: height: 64, borderRadius: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', đổ bóng nổi mềm mại
  floatingNavBar: {
    height: 64,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 12px 32px rgba(15, 23, 42, 0.08)'
      },
      default: {
        shadowColor: '#0F172A',
        shadowOffset: {
          width: 0,
          height: 8
        },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8
      }
    })
  },
  // 1. Style cho từng mục điều hướng trong thanh menu
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%'
  },
  // 1. Style cho khung chứa icon điều hướng
  navIconContainer: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  // 1. Style cho ảnh logo GS trong tab Trang chủ
  navLogoImage: {
    width: 24,
    height: 24
  },
  navLogoImageActiveLight: {},
  navLogoImageActiveDark: {},
  navLogoImageInactiveLight: {
    opacity: 0.5
  },
  navLogoImageInactiveDark: {
    opacity: 0.5
  },
  // 1. Style cho nhãn chữ dưới icon
  navItemText: {
    fontSize: 10.5,
    fontFamily: FONT_MEDIUM,
    marginTop: 3
  },
  // 1. Style cho nhãn chữ khi tab đang ACTIVE (màu #0088FF)
  navItemTextActive: {
    color: '#0088FF',
    fontFamily: FONT_BOLD,
    fontWeight: '700'
  },
  // 1. Style cho huy hiệu đỏ số 11 trên icon thông báo
  navBadge: {
    position: 'absolute',
    top: -3,
    right: -7,
    backgroundColor: '#EF4444',
    borderRadius: 9,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3
  },
  // 1. Style cho chữ số 11 màu trắng trong huy hiệu
  navBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  }
});
