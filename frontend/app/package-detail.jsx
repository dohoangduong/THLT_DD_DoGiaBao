import React from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import ScalePressable from "../components/ScalePressable";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";
import { useLocalSearchParams, router } from "expo-router";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện và Ngôn ngữ từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ toàn ứng dụng
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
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

// 1. Đây là code để hiển thị icon hình viên kim cương bằng thư viện Ionicons từ @expo/vector-icons
// 2. Cách code hoạt động: Sử dụng component <Ionicons name="diamond-outline" size={14} color="#0088FF" /> thay thế cho react-native-svg, hiển thị ổn định, sắc nét và đồng bộ trên cả nền tảng Web và Mobile mà không cần thư viện ngoài
function DiamondVectorIcon() {
  return <Ionicons name="diamond-outline" size={14} color="#0088FF" style={{
    marginRight: 6
  }} />;
}
export default function PackageDetailScreen() {
  const {
    isDarkMode,
    colors,
    t,
    mockDb,
    selectedBranch
  } = useApp();
  const params = useLocalSearchParams();

  // Đây là code để tra cứu thông tin gói tập thời gian thực từ MySQL (mockDb.packages) khớp với tham số định tuyến
  // Cách code hoạt động: Ánh xạ cả mã ID chuẩn (pkg-1..pkg-7), mã bí danh (month_1, month_3_plus_1, pt_3, pt_12) và tên gói để luôn hiển thị đơn giá và thời hạn mới nhất từ MySQL
  const packageIdParam = params.id || 'month_1';
  const aliasToId = {
    month_1: 'pkg-1',
    month_3_plus_1: 'pkg-2',
    month_6: 'pkg-3',
    month_12: 'pkg-4',
    pt_3: 'pkg-5',
    pt_3_sessions: 'pkg-5',
    pt_12: 'pkg-6',
    pt_12_sessions: 'pkg-6',
    pt_24: 'pkg-7'
  };
  const livePackage = React.useMemo(() => {
    const pkgs = Array.isArray(mockDb?.packages) ? mockDb.packages : [];
    const targetId = aliasToId[packageIdParam] || packageIdParam;
    const paramNameNorm = String(params.name || '').trim().toLowerCase();
    return pkgs.find(p => p.id === targetId || p.code === packageIdParam || (paramNameNorm && p.name && p.name.trim().toLowerCase() === paramNameNorm)) || null;
  }, [mockDb?.packages, packageIdParam, params.name]);

  const packageId = livePackage?.id || packageIdParam;
  const packageName = livePackage ? livePackage.name.toUpperCase() : (params.name || 'GÓI 1 THÁNG');
  const packagePrice = livePackage ? Number(livePackage.price || 0).toLocaleString('vi-VN') : (params.price || '320.000');
  const packageType = livePackage ? (livePackage.type === 'service' ? 'DICH_VU' : 'HOI_VIEN') : (params.type || 'HOI_VIEN');
  const packageDuration = livePackage?.durationText || params.duration || (packageType === 'HOI_VIEN' ? '1 tháng' : '3 buổi');
  const packageTimeSlot = livePackage?.timeSlot || '00:00 - 23:59';
  const packageBranchDesc = livePackage?.trainingBranchDesc || t('trainingBranchDesc');
  const activeBranchDisplay = selectedBranch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12';
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });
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
        }]}>{t('packageDetailsTitle')}</Text><View style={styles.headerRightSpacer} /></View><ScrollView style={[styles.scrollView, {
        backgroundColor: isDarkMode ? '#0B1120' : '#F1F5F9'
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><View style={[styles.cardContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0'
        }]}><View style={styles.packageSummaryTopRow}><View style={[styles.packageLogoBox, {
              backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
              borderColor: isDarkMode ? '#334155' : '#E2E8F0'
            }]}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.packageLogoImage, isDarkMode && {
                filter: 'drop-shadow(0 2px 6px rgba(0, 136, 255, 0.35))'
              }]} resizeMode="contain" /></View><View style={styles.packageDetailsCol}><Text style={[styles.packageNameText, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]}>{packageName}</Text><Text style={styles.packagePriceHighlight}>{packagePrice}</Text><View style={[styles.packageTypeBadge, {
                backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF',
                borderColor: isDarkMode ? '#1E4976' : '#BFDBFE'
              }]}><DiamondVectorIcon /><Text style={styles.packageTypeBadgeText}>{packageType === 'HOI_VIEN' ? t('memberPackageBadgeText') : t('servicePackageBadgeText')}</Text></View></View></View><View style={[styles.cardDivider, {
            backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
          }]} /><View style={styles.branchSelectRow}><Ionicons name="navigate-outline" size={18} color="#0088FF" style={{
              marginRight: 8
            }} /><Text style={[styles.branchNameText, {
              color: isDarkMode ? '#E2E8F0' : '#0F172A'
            }]} numberOfLines={2}>{activeBranchDisplay}</Text><Ionicons name="chevron-forward" size={18} color={isDarkMode ? '#94A3B8' : '#94A3B8'} style={{
              marginLeft: 6
            }} /></View></View><View style={[styles.cardContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0'
        }]}><View style={styles.cardHeaderTitleRow}><Ionicons name="information-circle-outline" size={20} color="#0088FF" style={{
              marginRight: 8
            }} /><Text style={[styles.cardSectionTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('packageDetailsTitle')}</Text></View><View style={[styles.cardDivider, {
            backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
          }]} /><View style={styles.infoRowItem}><View style={styles.infoRowLabelGroup}><Ionicons name="calendar-outline" size={18} color="#0088FF" style={{
                marginRight: 8
              }} /><Text style={[styles.infoRowLabelText, {
                color: isDarkMode ? '#94A3B8' : '#475569'
              }]}>{packageType === 'HOI_VIEN' ? t('durationDaysMonths') : t('sessionCountLabel')}</Text></View><Text style={[styles.infoRowValueText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{packageDuration}</Text></View><View style={styles.infoRowItem}><View style={styles.infoRowLabelGroup}><Ionicons name="time-outline" size={18} color="#0088FF" style={{
                marginRight: 8
              }} /><Text style={[styles.infoRowLabelText, {
                color: isDarkMode ? '#94A3B8' : '#475569'
              }]}>{t('timeSlotLabel')}</Text></View><Text style={[styles.infoRowValueText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{packageTimeSlot}</Text></View><View style={styles.infoRowItem}><View style={styles.infoRowLabelGroup}><Ionicons name="card-outline" size={18} color="#0088FF" style={{
                marginRight: 8
              }} /><Text style={[styles.infoRowLabelText, {
                color: isDarkMode ? '#94A3B8' : '#475569'
              }]}>{t('totalAmount')}</Text></View><Text style={[styles.infoRowValueText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{packagePrice}</Text></View></View><View style={[styles.cardContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0'
        }]}><View style={styles.cardHeaderTitleRow}><Ionicons name="navigate-outline" size={20} color="#0088FF" style={{
              marginRight: 8
            }} /><Text style={[styles.cardSectionTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('trainingBranchTitle')}</Text></View><View style={[styles.cardDivider, {
            backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
          }]} /><Text style={[styles.trainingBranchDescText, {
            color: isDarkMode ? '#CBD5E1' : '#334155'
          }]}>{packageBranchDesc}</Text></View><View style={{
          height: 110
        }} /></ScrollView><View style={[styles.floatingBottomCard, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderColor: isDarkMode ? '#334155' : 'rgba(0, 0, 0, 0.05)'
      }]}><View style={styles.bottomPriceCol}><Text style={[styles.bottomPriceLabel, {
            color: isDarkMode ? '#94A3B8' : '#0F172A'
          }]}>{t('totalAmount')}</Text><Text style={styles.bottomPriceValue}>{packagePrice}</Text></View><ScalePressable style={styles.floatingActionBtn} activeScale={0.97} onPress={() => router.push({
          pathname: '/order-confirmation',
          params: {
            id: packageId,
            name: packageName,
            price: packagePrice,
            type: packageType,
            duration: packageDuration
          }
        })}><Text style={styles.floatingActionBtnText}>{t('buyNow')}</Text></ScalePressable></View></ScreenTransitionWrapper></SafeAreaView>;
}

// ==========================================
// ĐỊNH NGHĨA BẢNG KIỂU DÁNG (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  // 1. Đây là code để định kiểu dáng cho khung an toàn SafeAreaView
  // 2. Cách code hoạt động: flex: 1 bao phủ toàn màn hình; đặt paddingTop: 0 để Header phủ kín lên sát mép đỉnh
  safeArea: {
    flex: 1,
    paddingTop: 0
  },
  // 1. Đây là style cho thanh Header trên cùng
  // 2. Cách code hoạt động: Thiết lập paddingTop: 58 để đẩy nút quay lại (<) và tiêu đề "Chi tiết gói tập" nằm thấp hẳn xuống bên dưới cụm camera Dynamic Island, hiển thị trọn vẹn 100% không bị che lấp; paddingBottom: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1
  headerBar: {
    paddingTop: 58,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1
  },
  // 1. Đây là style cho nút mũi tên quay lại (<)
  // 2. Cách code hoạt động: width/height: 40px, căn giữa icon chevron-back tạo vùng nhấn thoải mái
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  // 1. Đây là style cho chữ tiêu đề "Chi tiết gói tập" ở Header
  // 2. Cách code hoạt động: fontSize: 18, fontWeight: '700', fontFamily: FONT_BOLD, textAlign: 'center'
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center'
  },
  // 1. Đây là style cho khung trống bên phải Header để cân bằng vị trí với nút Back
  // 2. Cách code hoạt động: width: 40px giữ tiêu đề nằm chính giữa màn hình
  headerRightSpacer: {
    width: 40
  },
  // 1. Đây là style cho ScrollView cuộn trang
  // 2. Cách code hoạt động: flex: 1 phủ trọn diện tích hiển thị
  scrollView: {
    flex: 1
  },
  // 1. Đây là style cho nội dung bên trong ScrollView
  // 2. Cách code hoạt động: paddingHorizontal: 16, paddingTop: 14 tạo khoảng cách lề chuẩn mực
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14
  },
  // 1. Đây là style chung cho các khung Card bo tròn trong màn hình
  // 2. Cách code hoạt động: borderRadius: 20, borderWidth: 1, padding: 16, marginBottom: 14; đổ bóng nhẹ nhàng tinh tế
  cardContainer: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },
  // 1. Đây là style cho hàng trên của thẻ tóm tắt gói
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center' sắp xếp khung logo cạnh cụm thông tin
  packageSummaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho khung vuông chứa Logo GS
  // 2. Cách code hoạt động: width: 76, height: 76, borderRadius: 16, borderWidth: 1, justifyContent: 'center', alignItems: 'center'
  packageLogoBox: {
    width: 76,
    height: 76,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8
  },
  // 1. Đây là style cho ảnh Logo GS bên trong khung vuông
  // 2. Cách code hoạt động: width: '100%', height: '100%', resizeMode: 'contain' hiển thị sắc nét logo trong suốt
  packageLogoImage: {
    width: '100%',
    height: '100%'
  },
  // 1. Đây là style cho cột thông tin bên phải Logo
  // 2. Cách code hoạt động: flex: 1, marginLeft: 14, justifyContent: 'center' chứa tên, giá và badge
  packageDetailsCol: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center'
  },
  // 1. Đây là style cho tên gói tập in hoa đậm
  // 2. Cách code hoạt động: fontSize: 17, fontWeight: '700', fontFamily: FONT_BOLD, marginBottom: 4
  packageNameText: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 4
  },
  // 1. Đây là style cho số tiền nổi bật màu xanh dương
  // 2. Cách code hoạt động: color: '#0088FF', fontSize: 20, fontWeight: '700', fontFamily: FONT_BOLD, marginBottom: 6
  packagePriceHighlight: {
    color: '#0088FF',
    fontSize: 20,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 6
  },
  // 1. Đây là style cho Badge loại gói (Icon kim cương Ionicons + Gói Hội Viên / Gói Dịch Vụ)
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center' đặt icon kim cương cạnh chữ, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 1
  packageTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1
  },
  // 1. Đây là style cho chữ bên trong Badge loại gói
  // 2. Cách code hoạt động: color: '#0088FF', fontSize: 12, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  packageTypeBadgeText: {
    color: '#0088FF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Đây là style cho đường kẻ ngang mảnh phân cách các phần trong Card
  // 2. Cách code hoạt động: height: 1, marginVertical: 14
  cardDivider: {
    height: 1,
    marginVertical: 14
  },
  // 1. Đây là style cho dòng hiển thị chi nhánh được đề xuất
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center'
  branchSelectRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho chữ tên chi nhánh
  // 2. Cách code hoạt động: flex: 1, fontSize: 14, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  branchNameText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Đây là style cho hàng tiêu đề của Card
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center'
  cardHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho chữ tiêu đề từng mục trong Card
  // 2. Cách code hoạt động: fontSize: 16, fontWeight: '700', fontFamily: FONT_BOLD
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Đây là style cho từng dòng thuộc tính chi tiết gói tập
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8
  infoRowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8
  },
  // 1. Đây là style cho nhóm nhãn bên trái (icon + text)
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center'
  infoRowLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho nhãn thuộc tính
  // 2. Cách code hoạt động: fontSize: 14.5, fontWeight: '500', fontFamily: FONT_MEDIUM
  infoRowLabelText: {
    fontSize: 14.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Đây là style cho giá trị thuộc tính in đậm bên phải
  // 2. Cách code hoạt động: fontSize: 15, fontWeight: '700', fontFamily: FONT_BOLD
  infoRowValueText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Đây là style cho mô tả chi nhánh tập luyện
  // 2. Cách code hoạt động: fontSize: 14.5, lineHeight: 22, fontWeight: '400', fontFamily: FONT_REGULAR
  trainingBranchDescText: {
    fontSize: 14.5,
    lineHeight: 22,
    fontWeight: '400',
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là style cho thanh dưới đáy dạng Thẻ nổi bo góc (Floating Popup Card)
  // 2. Cách code hoạt động: position: 'absolute', bottom: 20, left: 16, right: 16 tách rời khỏi lề màn hình tạo thẻ nổi;
  //    borderRadius: 20, paddingVertical: 14, paddingHorizontal: 20;
  //    hiệu ứng đổ bóng nổi khối rõ nét: shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 8;
  //    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 99
  floatingBottomCard: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 8
    },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    zIndex: 99
  },
  // 1. Đây là style cho cột hiển thị tổng tiền ở bên trái Thẻ nổi
  // 2. Cách code hoạt động: justifyContent: 'center'
  bottomPriceCol: {
    justifyContent: 'center'
  },
  // 1. Đây là style cho nhãn "Tổng tiền" ở Thẻ nổi
  // 2. Cách code hoạt động: fontSize: 13, fontWeight: '600', fontFamily: FONT_SEMIBOLD, marginBottom: 2
  bottomPriceLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 2
  },
  // 1. Đây là style cho số tiền màu xanh ở Thẻ nổi
  // 2. Cách code hoạt động: color: '#0088FF', fontSize: 20, fontWeight: '700', fontFamily: FONT_BOLD
  bottomPriceValue: {
    color: '#0088FF',
    fontSize: 20,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  // 1. Đây là style cho nút bấm "MUA NGAY" dạng viên thuốc bo tròn trên Thẻ nổi
  // 2. Cách code hoạt động: backgroundColor: '#0088FF' màu xanh dương tươi, borderRadius: 999 dạng viên thuốc, paddingHorizontal: 28, paddingVertical: 12, justifyContent: 'center', alignItems: 'center';
  //    đổ bóng xanh dịu mắt: shadowColor: '#0088FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 8, elevation: 5
  floatingActionBtn: {
    backgroundColor: '#0088FF',
    borderRadius: 999,
    paddingHorizontal: 28,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0088FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 5
  },
  // 1. Đây là style cho chữ "MUA NGAY" bên trong nút bấm
  // 2. Cách code hoạt động: color: '#FFFFFF', fontSize: 14.5, fontWeight: '700', fontFamily: FONT_BOLD, letterSpacing: 0.5
  floatingActionBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    letterSpacing: 0.5
  }
});
