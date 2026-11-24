import React, { useState, useCallback, useEffect, useMemo } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Platform, StatusBar, Alert } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useApp } from "../context/AppContext";
import { useLocalSearchParams, router } from "expo-router";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cung cấp isDarkMode, currentLang, colors và hàm t() để hỗ trợ đa ngôn ngữ và chuyển đổi chủ đề màu sắc
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans
// 2. Cách code hoạt động: Tải các bộ font Regular, Medium, SemiBold từ thư viện Expo Google Fonts
// 1. Error Message (Thông báo lỗi):
//    - Khi không tìm thấy lớp học trong danh sách tham gia hoặc lịch sử: "Không tìm thấy lớp học phù hợp" (EN: "No matching classes found") hoặc "Không có dữ liệu" (EN: "No data")
// 2. Test Case (Trường hợp kiểm thử):
//    - (TC02 - /joined-classes): Hiển thị danh sách lớp đã tham gia (Core & Stretching Phục Hồi, Body Combat & Cardio...) với thẻ thông tin bo góc 16px, tag "Đã đăng ký", nút "Hủy lớp" xóa khỏi danh sách và đồng bộ ngược về /community-classes; chuyển chế độ "Lịch sử" hiển thị 3 lớp đã hoàn thành kèm tag "Đã hoàn thành"; bộ lọc tìm kiếm hoạt động chính xác ở cả 2 chế độ.
// Khóa lưu trữ danh sách lớp đã đăng ký trong localStorage
const STORAGE_JOINED_CLASSES = 'gs_gym_joined_classes';

// Dữ liệu mẫu lớp đã đăng ký ban đầu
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

// Dữ liệu mẫu 3 lớp trong quá khứ đã hoàn thành ở chế độ Lịch sử
const HISTORY_CLASSES_DATA = [{
  id: 'hc-1',
  name: 'Yoga Cơ Bản & Giãn Cơ',
  nameEn: 'Basic Yoga & Stretching',
  datetime: '16/10/2026 | 18:00 - 19:00',
  instructor: 'Trần Minh Thư',
  room: 'Studio 1',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  attendance: 'Điểm danh: Đúng giờ',
  attendanceEn: 'Attendance: On time',
  status: 'completed'
}, {
  id: 'hc-2',
  name: 'Zumba Dance Fitness',
  nameEn: 'Zumba Dance Fitness',
  datetime: '12/10/2026 | 18:30 - 19:30',
  instructor: 'Nguyễn Hải Yến',
  room: 'Studio 2',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  attendance: 'Điểm danh: Đúng giờ',
  attendanceEn: 'Attendance: On time',
  status: 'completed'
}, {
  id: 'hc-3',
  name: 'HIIT Đốt Mỡ Toàn Thân',
  nameEn: 'Full Body Fat Burn HIIT',
  datetime: '07/10/2026 | 19:15 - 20:15',
  instructor: 'Lê Hoàng Nam',
  room: 'Khu Functional',
  branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  attendance: 'Điểm danh: Đúng giờ',
  attendanceEn: 'Attendance: On time',
  status: 'completed'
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
export default function JoinedClassesScreen() {
  // 1. Đây là code để nạp ngữ cảnh giao diện và ngôn ngữ
  // 2. Cách code hoạt động: Lấy isDarkMode, currentLang, colors và hàm t() từ AppContext
  const {
    isDarkMode,
    currentLang,
    colors,
    t
  } = useApp();

  // 1. Đây là code để nhận tham số đường dẫn (URL params) nếu có
  // 2. Cách code hoạt động: Cho phép điều hướng trực tiếp vào chế độ 'history' nếu truyền query param ?view=history
  const params = useLocalSearchParams();

  // 1. Đây là code để tải các phông chữ Plus Jakarta Sans
  // 2. Cách code hoạt động: Sử dụng hook useFonts từ Expo, nếu chưa tải xong vẫn có font mặc định dự phòng
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold
  });

  // 1. Đây là code để quản lý chế độ hiển thị giữa 'Lớp đã tham gia' và 'Lịch sử'
  // 2. Cách code hoạt động: 'joined' là giao diện danh sách lớp đã tham gia có nút Lịch sử ở góc phải; 'history' là giao diện lịch sử với tiêu đề căn giữa
  const [viewMode, setViewMode] = useState(params.view === 'history' ? 'history' : 'joined');

  // 1. Đây là code để quản lý nội dung ô tìm kiếm
  // 2. Cách code hoạt động: Lưu chuỗi người dùng gõ vào thanh tìm kiếm dạng viên thuốc
  const [searchText, setSearchText] = useState('');

  // 1. Đây là code để quản lý danh sách lớp đã đăng ký
  // 2. Cách code hoạt động: Khởi tạo từ localStorage, nếu chưa có thì gán INITIAL_DEFAULT_JOINED
  const [joinedClasses, setJoinedClasses] = useState([]);

  // 1. Đây là code nạp dữ liệu từ localStorage và lắng nghe thay đổi
  // 2. Cách code hoạt động: Đọc STORAGE_JOINED_CLASSES, cập nhật vào state; nếu có tab khác thay đổi sẽ tự động đồng bộ lại
  const loadJoinedClasses = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_JOINED_CLASSES);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setJoinedClasses(parsed);
            return;
          }
        }
        window.localStorage.setItem(STORAGE_JOINED_CLASSES, JSON.stringify(INITIAL_DEFAULT_JOINED));
        setJoinedClasses(INITIAL_DEFAULT_JOINED);
      } else {
        setJoinedClasses(INITIAL_DEFAULT_JOINED);
      }
    } catch {
      setJoinedClasses(INITIAL_DEFAULT_JOINED);
    }
  }, []);
  useEffect(() => {
    loadJoinedClasses();
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', loadJoinedClasses);
      return () => {
        window.removeEventListener('storage', loadJoinedClasses);
      };
    }
  }, [loadJoinedClasses]);

  // 1. Đây là code để xử lý hủy đăng ký lớp học
  // 2. Cách code hoạt động: Loại bỏ lớp học theo id khỏi danh sách joinedClasses, lưu lại vào localStorage để đồng bộ ngược về màn hình /community-classes
  const handleCancelClass = classItem => {
    const confirmCancel = () => {
      const updated = joinedClasses.filter(item => item.id !== classItem.id);
      setJoinedClasses(updated);
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(STORAGE_JOINED_CLASSES, JSON.stringify(updated));
        }
      } catch {}
      const msg = currentLang === 'en' ? `Canceled registration for "${classItem.nameEn || classItem.name}"` : `Đã hủy lớp "${classItem.name}" thành công!`;
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert(currentLang === 'en' ? 'Canceled' : 'Đã hủy', msg);
      }
    };
    if (Platform.OS === 'web') {
      const proceed = window.confirm(currentLang === 'en' ? `Are you sure you want to cancel "${classItem.nameEn || classItem.name}"?` : `Bạn có chắc chắn muốn hủy đăng ký lớp "${classItem.name}"?`);
      if (proceed) {
        confirmCancel();
      }
    } else {
      Alert.alert(currentLang === 'en' ? 'Cancel Class' : 'Hủy lớp học', currentLang === 'en' ? `Are you sure you want to cancel "${classItem.nameEn || classItem.name}"?` : `Bạn có chắc chắn muốn hủy đăng ký lớp "${classItem.name}"?`, [{
        text: currentLang === 'en' ? 'No' : 'Không',
        style: 'cancel'
      }, {
        text: currentLang === 'en' ? 'Yes, Cancel' : 'Đồng ý hủy',
        style: 'destructive',
        onPress: confirmCancel
      }]);
    }
  };

  // 1. Đây là code để lọc danh sách lớp đã tham gia theo từ khóa tìm kiếm
  // 2. Cách code hoạt động: So sánh chuỗi tìm kiếm với tên lớp, tên HLV hoặc tên phòng
  const filteredJoinedClasses = useMemo(() => {
    if (!searchText.trim()) return joinedClasses;
    const q = searchText.toLowerCase().trim();
    return joinedClasses.filter(c => c.name && c.name.toLowerCase().includes(q) || c.nameEn && c.nameEn.toLowerCase().includes(q) || c.instructor && c.instructor.toLowerCase().includes(q) || c.room && c.room.toLowerCase().includes(q));
  }, [joinedClasses, searchText]);

  // 1. Đây là code để lọc danh sách lịch sử theo từ khóa tìm kiếm
  // 2. Cách code hoạt động: So sánh chuỗi tìm kiếm với tên lớp, tên HLV trong HISTORY_CLASSES_DATA
  const filteredHistoryClasses = useMemo(() => {
    if (!searchText.trim()) return HISTORY_CLASSES_DATA;
    const q = searchText.toLowerCase().trim();
    return HISTORY_CLASSES_DATA.filter(c => c.name && c.name.toLowerCase().includes(q) || c.nameEn && c.nameEn.toLowerCase().includes(q) || c.instructor && c.instructor.toLowerCase().includes(q));
  }, [searchText]);

  // 1. Đây là code để xử lý khi người dùng nhấn nút quay lại (<)
  // 2. Cách code hoạt động: Nếu đang ở chế độ 'history', bấm quay lại sẽ chuyển về chế độ 'joined'; nếu đang ở chế độ 'joined', bấm quay lại sẽ trở về màn hình trước đó hoặc /community-classes
  const handleBackPress = () => {
    if (viewMode === 'history') {
      setViewMode('joined');
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/community-classes');
      }
    }
  };
  const cardBgColor = isDarkMode ? '#1E293B' : '#FFFFFF';
  const cardBorderColor = isDarkMode ? '#334155' : '#F1F5F9';
  const textTitleColor = isDarkMode ? '#F8FAFC' : '#0F172A';
  return <View style={[styles.screenContainer, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F5F6F8'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} /><ScreenTransitionWrapper type="sub"><View style={[styles.headerContainer, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderBottomColor: isDarkMode ? '#334155' : '#E5E7EB'
      }]}>{viewMode === 'joined' ? // Header cho giao diện 'Lớp đã tham gia'
        <View style={styles.headerRowJoined}><View style={styles.headerLeftGroup}><TouchableOpacity style={styles.backButton} onPress={handleBackPress} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={textTitleColor} /></TouchableOpacity><Text style={[styles.headerTitle, {
              color: textTitleColor
            }]}>{t('joinedClasses')}</Text></View><TouchableOpacity style={[styles.historyPillBtn, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            borderColor: '#0088FF'
          }]} onPress={() => setViewMode('history')} activeOpacity={0.7}><Text style={[styles.historyPillText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('historyPill')}</Text><Ionicons name="time-outline" size={16} color="#0088FF" style={styles.historyPillIcon} /></TouchableOpacity></View> : // Header cho giao diện 'Lịch sử' (Tiêu đề căn giữa)
        <View style={styles.headerRowHistory}><TouchableOpacity style={styles.backButton} onPress={handleBackPress} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={textTitleColor} /></TouchableOpacity><Text style={[styles.headerTitleCentered, {
            color: textTitleColor
          }]}>{t('historyPill')}</Text><View style={styles.headerRightSpacer} /></View>}</View><View style={[styles.searchPillContainer, {
        backgroundColor: cardBgColor,
        borderColor: cardBorderColor
      }]}><Ionicons name="search-outline" size={20} color="#0088FF" style={{
          marginRight: 10
        }} /><TextInput style={[styles.searchPillInput, {
          color: textTitleColor
        }]} placeholder={t('enterSearchContent')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={searchText} onChangeText={setSearchText} />{searchText.length > 0 && <TouchableOpacity onPress={() => setSearchText('')} activeOpacity={0.7}><Ionicons name="close-circle" size={18} color={isDarkMode ? '#64748B' : '#94A3B8'} /></TouchableOpacity>}</View><ScrollView style={styles.mainScrollView} contentContainerStyle={styles.mainScrollContent} showsVerticalScrollIndicator={false}>{viewMode === 'joined' ?
        // Chế độ 1: Lớp đã tham gia
        filteredJoinedClasses.length > 0 ? filteredJoinedClasses.map(item => <View key={item.id} style={[styles.classCard, {
          backgroundColor: cardBgColor,
          borderColor: cardBorderColor
        }]}><View style={styles.cardHeaderRow}><Text style={[styles.cardClassTitle, {
              color: textTitleColor
            }]} numberOfLines={1}>{currentLang === 'en' ? item.nameEn || item.name : item.name}</Text><View style={styles.registeredBadge}><Text style={styles.registeredBadgeText}>{currentLang === 'en' ? 'Registered' : 'Đã đăng ký'}</Text></View></View><View style={styles.cardInfoRow}><Ionicons name="calendar-outline" size={16} color="#0088FF" style={styles.cardIcon} /><Text style={[styles.cardInfoText, {
              color: isDarkMode ? '#CBD5E1' : '#334155'
            }]}>{item.dateText}{" | "}{item.timeText}</Text></View><View style={styles.cardInfoRow}><Ionicons name="person-outline" size={16} color="#0088FF" style={styles.cardIcon} /><Text style={[styles.cardInfoText, {
              color: isDarkMode ? '#CBD5E1' : '#334155'
            }]}>{currentLang === 'en' ? 'Coach: ' : 'HLV: '}{item.instructor}{" - "}{item.room}</Text></View><View style={styles.cardInfoRow}><Ionicons name="location-outline" size={16} color="#0088FF" style={styles.cardIcon} /><Text style={[styles.cardInfoText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]} numberOfLines={1}>{item.branch}</Text></View><View style={styles.cardActionRow}><TouchableOpacity style={styles.cancelClassBtn} onPress={() => handleCancelClass(item)} activeOpacity={0.7}><Ionicons name="close-circle-outline" size={15} color="#EF4444" style={{
                marginRight: 4
              }} /><Text style={styles.cancelClassBtnText}>{currentLang === 'en' ? 'Cancel class' : 'Hủy lớp'}</Text></TouchableOpacity></View></View>) : // Trạng thái trống cho chế độ Lớp đã tham gia
        <View style={styles.emptyContainer}><Ionicons name="school-outline" size={56} color="#CBD5E1" /><Text style={[styles.emptyText, {
            color: isDarkMode ? '#94A3B8' : '#64748B'
          }]}>{searchText.trim() ? currentLang === 'en' ? 'No matching classes found' : 'Không tìm thấy lớp học phù hợp' : t('noData')}</Text></View> :
        // Chế độ 2: Lịch sử lớp đã hoàn thành
        filteredHistoryClasses.length > 0 ? filteredHistoryClasses.map(item => <View key={item.id} style={[styles.classCard, {
          backgroundColor: cardBgColor,
          borderColor: cardBorderColor
        }]}><View style={styles.cardHeaderRow}><Text style={[styles.cardClassTitle, {
              color: textTitleColor
            }]} numberOfLines={1}>{currentLang === 'en' ? item.nameEn || item.name : item.name}</Text><View style={styles.completedBadge}><Text style={styles.completedBadgeText}>{currentLang === 'en' ? 'Completed' : 'Đã hoàn thành'}</Text></View></View><View style={styles.cardInfoRow}><Ionicons name="time-outline" size={16} color="#0088FF" style={styles.cardIcon} /><Text style={[styles.cardInfoText, {
              color: isDarkMode ? '#CBD5E1' : '#334155'
            }]}>{item.datetime}</Text></View><View style={styles.cardInfoRow}><Ionicons name="person-outline" size={16} color="#0088FF" style={styles.cardIcon} /><Text style={[styles.cardInfoText, {
              color: isDarkMode ? '#CBD5E1' : '#334155'
            }]}>{currentLang === 'en' ? 'Coach: ' : 'HLV: '}{item.instructor}{" - "}{item.room}</Text></View><View style={styles.cardInfoRow}><Ionicons name="checkmark-circle-outline" size={16} color="#16A34A" style={styles.cardIcon} /><Text style={[styles.cardInfoText, {
              color: '#16A34A',
              fontWeight: '500'
            }]}>{currentLang === 'en' ? item.attendanceEn : item.attendance}</Text></View></View>) : // Trạng thái trống cho chế độ Lịch sử
        <View style={styles.emptyContainer}><Ionicons name="time-outline" size={56} color="#CBD5E1" /><Text style={[styles.emptyText, {
            color: isDarkMode ? '#94A3B8' : '#64748B'
          }]}>{searchText.trim() ? currentLang === 'en' ? 'No matching classes found' : 'Không tìm thấy lớp học phù hợp' : t('noData')}</Text></View>}</ScrollView></ScreenTransitionWrapper></View>;
}

// 1. Đây là code để định nghĩa bảng kiểu dáng StyleSheet cho màn hình Lớp đã tham gia & Lịch sử
// 2. Cách code hoạt động: Áp dụng phông chữ Plus Jakarta Sans, bo góc thẻ 16px, hiệu ứng đổ bóng mềm mại, nút Hủy lớp viền đỏ thanh lịch
const styles = StyleSheet.create({
  // Style cho khung tổng thể màn hình
  screenContainer: {
    flex: 1,
    ...Platform.select({
      web: {
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }
    })
  },
  // Style cho Header cố định trên cùng có paddingTop 56 tránh Dynamic Island
  headerContainer: {
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1
  },
  // Style cho hàng Header chế độ Lớp đã tham gia
  headerRowJoined: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  // Style cho nhóm bên trái gồm nút < và tiêu đề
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
  // Style cho tiêu đề Lớp đã tham gia
  headerTitle: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 18,
    fontWeight: '600'
  },
  // Style cho nút hình viên thuốc Lịch sử ở góc trên bên phải
  historyPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1
  },
  // Style cho chữ Lịch sử trong nút viên thuốc
  historyPillText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 14,
    fontWeight: '600'
  },
  // Style cho icon đồng hồ xanh dương trong nút viên thuốc
  historyPillIcon: {
    marginLeft: 6
  },
  // Style cho hàng Header chế độ Lịch sử
  headerRowHistory: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  // Style cho tiêu đề Lịch sử căn chính giữa
  headerTitleCentered: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center'
  },
  // Style cho khối đệm bên phải để tiêu đề nằm cân đối chính giữa
  headerRightSpacer: {
    width: 32
  },
  // Style cho thanh tìm kiếm viên thuốc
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
  // Style cho ô nhập TextInput tìm kiếm (outlineStyle: 'none' tương thích Web)
  searchPillInput: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    outlineStyle: 'none'
  },
  // Style cho vùng cuộn nội dung chính
  mainScrollView: {
    flex: 1,
    marginTop: 12
  },
  mainScrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40
  },
  // Thẻ lớp học bo góc 16px
  classCard: {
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  cardClassTitle: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8
  },
  registeredBadge: {
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12
  },
  registeredBadgeText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 11.5,
    fontWeight: '600',
    color: '#0088FF'
  },
  completedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12
  },
  completedBadgeText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 11.5,
    fontWeight: '600',
    color: '#16A34A'
  },
  cardInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },
  cardIcon: {
    marginRight: 8
  },
  cardInfoText: {
    fontFamily: FONT_REGULAR,
    fontSize: 13.5,
    flex: 1
  },
  cardActionRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    alignItems: 'flex-end'
  },
  cancelClassBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2'
  },
  cancelClassBtnText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#EF4444'
  },
  // Style cho vùng chứa thông báo trống
  emptyContainer: {
    marginTop: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20
  },
  // Style cho dòng chữ Không có dữ liệu
  emptyText: {
    marginTop: 14,
    fontFamily: FONT_MEDIUM,
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center'
  }
});
