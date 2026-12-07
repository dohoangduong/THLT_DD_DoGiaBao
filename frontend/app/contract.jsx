import React, { useEffect } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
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
export default function ContractScreen() {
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
  // 2. Cách code hoạt động: Tự động cập nhật màu sắc Dark/Light và dịch thuật ngữ đồng bộ với trang Trang chủ và Tài khoản
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    mockDb,
    userProfile,
    unreadNotificationCount
  } = useApp();

  // Đây là code để lấy danh sách hợp đồng thực tế của hội viên đang đăng nhập từ MySQL qua AppContext
  // Cách code hoạt động: Lọc chính xác mockDb.contracts theo mã hội viên đang đăng nhập để hiển thị trọn vẹn hợp đồng đã mua tại quầy (chỉ giữ hợp đồng mẫu cho tài khoản demo WTDCC00197642)
  const memberContracts = React.useMemo(() => {
    const targetId = userProfile?.id || userProfile?.memberId || '';
    const allContracts = Array.isArray(mockDb?.contracts) ? mockDb.contracts : [];
    const mine = targetId ? allContracts.filter(c => c.memberId === targetId) : [];
    if (mine.length > 0) return mine;
    if (!targetId || targetId === 'WTDCC00197642') {
      return [{
        id: 'c1',
        code: 'WTKM-05102026-5092',
        type: 'membership',
        packageName: 'Gói 1 tháng',
        startDate: '05/10/2026',
        endDate: '05/11/2026',
        branch: 'Gays Station 342 Tô Ký Tân Chánh Hiệp\nQuận 12',
        remainingDays: 11,
        status: 'active'
      }];
    }
    return [];
  }, [mockDb?.contracts, userProfile?.id, userProfile?.memberId]);

  // 1. Đây là code để xác định tab đang kích hoạt (active) trên thanh Bottom Navigation Bar
  // 2. Cách code hoạt động: Sử dụng pathname từ usePathname(), tại màn hình /contract bắt buộc tab thứ 2 'contract' (Hợp đồng) luôn sáng xanh #0088FF, 4 tab còn lại màu xám dịu Inactive, loại bỏ hoàn toàn việc thay đổi state nội bộ gây lệch tab
  const pathname = usePathname();
  const activeTab = 'contract';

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
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: colors.screenBg
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} translucent backgroundColor="transparent" /><ScreenTransitionWrapper type="tab"><View style={[styles.headerBar, {
        borderBottomColor: isDarkMode ? '#1E293B' : '#E2E8F0'
      }]}><TouchableOpacity style={styles.backButton} onPress={handleGoBack} activeOpacity={0.7}><Ionicons name="chevron-back" size={24} color={colors.textPrimary} /></TouchableOpacity><Text style={[styles.headerTitle, {
          color: colors.textPrimary
        }]}>{t('contractTitle')}</Text><View style={styles.headerRightSpacer} /></View><ScrollView style={[styles.scrollView, {
        backgroundColor: colors.screenBg
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>{memberContracts.length === 0 ? <View style={[styles.mainCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder,
          alignItems: 'center',
          paddingVertical: 28
        }]}><Text style={{ color: colors.textSecondary, fontSize: 14, fontWeight: '500' }}>Bạn chưa có hợp đồng gói tập nào đang hiệu lực.</Text></View> : memberContracts.map((contract, idx) => {
        const isService = contract.type === 'service' || contract.type === 'DICH_VU';
        const isPending = contract.status === 'pending_payment';
        const remVal = isService ? (contract.remainingSessions ?? 0) : (contract.remainingDays ?? 0);
        const remUnit = isService ? (currentLang === 'en' ? 'sessions' : 'buổi') : (currentLang === 'en' ? 'days' : 'ngày');
        const statusText = isPending ? (currentLang === 'en' ? 'PENDING PAYMENT' : 'CHỜ THANH TOÁN') : t('activatedBadge');
        return <View key={contract.id || `cnt-${idx}`} style={{ marginBottom: 16 }}><View style={styles.categoryTitleWrapper}><Text style={[styles.categoryTitleText, {
              color: colors.textPrimary
            }]}>{isService ? t('serviceContract') : t('membershipContract')}</Text></View><ScalePressable activeOpacity={0.85} activeScale={0.97} onPress={() => router.push({ pathname: '/contract-detail', params: { id: contract.id || contract.code } })} style={[styles.mainCard, {
            backgroundColor: colors.cardBg,
            borderColor: colors.cardBorder
          }]}><View style={styles.cardHeaderRow}><View style={styles.cardHeaderLeft}><View style={styles.userIconCircle}><Ionicons name={isService ? 'barbell' : 'person'} size={20} color="#0088FF" /></View><View style={styles.packageTitleColumn}><Text style={[styles.packageNameText, {
                    color: colors.textPrimary
                  }]}>{contract.packageName || t('contractPackageName')}</Text><Text style={styles.contractCodeText}>{contract.code || t('contractCode')}</Text></View></View><View style={[styles.statusBadgePill, {
                backgroundColor: isPending ? '#FEF3C7' : colors.badgeActivatedBg,
                borderColor: isPending ? '#F59E0B' : colors.badgeActivatedBorder
              }]}><Text style={[styles.statusBadgePillText, {
                  color: isPending ? '#B45309' : colors.badgeActivatedText
                }]}>{statusText}</Text></View></View><View style={[styles.innerDetailBox, {
              backgroundColor: colors.innerCardBg,
              borderColor: colors.innerCardBorder
            }]}><View style={styles.detailRow}><Text style={[styles.detailLabel, {
                  color: colors.textSecondary
                }]}>{t('startDate')}</Text><Text style={[styles.detailValue, {
                  color: colors.textPrimary
                }]}>{contract.startDate || '05/10/2026'}</Text></View><View style={styles.detailRow}><Text style={[styles.detailLabel, {
                  color: colors.textSecondary
                }]}>{t('expiryDate')}</Text><Text style={[styles.detailValue, {
                  color: colors.textPrimary
                }]}>{contract.endDate || '05/11/2026'}</Text></View><View style={styles.detailRowBranch}><Text style={[styles.detailLabel, {
                  color: colors.textSecondary
                }]}>{t('branchLabel')}</Text><Text style={[styles.branchValueText, {
                  color: colors.textPrimary
                }]}>{contract.branch || t('branchNameFull')}</Text></View><View style={[styles.dividerLine, {
                backgroundColor: colors.dividerLine
              }]} /><View style={styles.remainingRow}><View style={styles.remainingLeftGroup}><Ionicons name="time-outline" size={19} color="#0088FF" /><Text style={[styles.remainingLabelText, {
                    color: colors.textSecondary
                  }]}>{t('remainingLabel')}</Text></View><Text style={[styles.remainingDaysValue, {
                  color: colors.textPrimary
                }]}>{`${remVal} ${remUnit}`}</Text></View></View></ScalePressable></View>;
      })}<View style={{
          height: 120
        }} /></ScrollView><View style={[styles.bottomBarMask, {
        backgroundColor: isDarkMode ? colors.screenBg : '#F5F6F8'
      }]} pointerEvents="none" /><View style={styles.floatingNavWrapper}><View style={[styles.floatingNavBar, {
          backgroundColor: colors.navBg,
          borderColor: colors.navBorder
        }]}><ScalePressable style={styles.navItem} onPress={() => router.replace('/home')} activeOpacity={0.7}><View style={styles.navIconContainer}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.navLogoImage, activeTab === 'home' ? isDarkMode ? styles.navLogoImageActiveDark : styles.navLogoImageActiveLight : isDarkMode ? styles.navLogoImageInactiveDark : styles.navLogoImageInactiveLight]} resizeMode="contain" /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'home' && styles.navItemTextActive]}>{t('navHome')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => {}} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'contract' ? 'document-text' : 'document-text-outline'} size={23} color={activeTab === 'contract' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'contract' && styles.navItemTextActive]}>{t('navContract')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/workout')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'workout' ? 'watch' : 'watch-outline'} size={23} color={activeTab === 'workout' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'workout' && styles.navItemTextActive]}>{t('navWorkout')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/notifications')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'notifications' ? 'notifications' : 'notifications-outline'} size={23} color={activeTab === 'notifications' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} />{unreadNotificationCount > 0 ? <View style={styles.navBadge}><Text style={styles.navBadgeText}>{unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}</Text></View> : null}</View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'notifications' && styles.navItemTextActive]}>{t('navNotifications')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/account')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'account' ? 'person' : 'person-outline'} size={23} color={activeTab === 'account' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'account' && styles.navItemTextActive]}>{t('navAccount')}</Text></ScalePressable></View></View></ScreenTransitionWrapper></SafeAreaView>;
}
const styles = StyleSheet.create({
  // 1. Đây là style cho vùng an toàn toàn màn hình (SafeAreaView)
  // 2. Cách code hoạt động: flex: 1 bao phủ toàn bộ diện tích hiển thị; sử dụng paddingTop: 56 trên môi trường Web để tạo khoảng đệm an toàn chuẩn xác, giúp thanh Header và chữ "Hợp đồng" nằm hoàn toàn bên dưới cụm camera Dynamic Island của iPhone Simulator
  safeArea: {
    flex: 1,
    paddingTop: Platform.select({
      web: 56,
      android: StatusBar.currentHeight || 0,
      default: 0
    })
  },
  // 1. Đây là style cho thanh tiêu đề trên cùng (Header Bar)
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  //    paddingHorizontal: 16px, height: 54px giúp căn giữa tiêu đề và nút quay lại thẳng hàng hoàn hảo
  headerBar: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  // 1. Đây là style cho nút mũi tên quay lại bên trái
  // 2. Cách code hoạt động: width: 40px, height: 40px, justifyContent: 'center' tạo diện tích chạm thoải mái
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  // 1. Đây là style cho tiêu đề chính "Hợp đồng" ở thanh Header
  // 2. Cách code hoạt động: fontSize: 18px, font-weight: 600 (SemiBold), fontFamily: FONT_SEMIBOLD, letterSpacing: 0.2px
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center',
    letterSpacing: 0.2
  },
  // 1. Đây là style cho khối giả lập cân bằng bên phải Header
  // 2. Cách code hoạt động: width: 40px giữ vai trò đối trọng với nút quay lại bên trái để tiêu đề ở giữa tuyệt đối
  headerRightSpacer: {
    width: 40
  },
  // 1. Đây là style cho vùng cuộn nội dung (ScrollView)
  // 2. Cách code hoạt động: flex: 1 chiếm toàn bộ không gian bên dưới Header
  scrollView: {
    flex: 1
  },
  // 1. Đây là style cho nội dung bên trong vùng cuộn
  // 2. Cách code hoạt động: paddingHorizontal: 16px tạo lề 2 bên đều đặn, paddingTop: 14px, paddingBottom: 110px chống che khuất bởi thanh menu
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 110
  },
  // 1. Đây là style cho khung chứa tiêu đề danh mục "Hợp đồng hội viên"
  // 2. Cách code hoạt động: marginBottom: 14px tạo khoảng cách thông thoáng với thẻ chi tiết bên dưới
  categoryTitleWrapper: {
    marginBottom: 14
  },
  // 1. Đây là style cho dòng chữ tiêu đề danh mục "Hợp đồng hội viên"
  // 2. Cách code hoạt động: fontSize: 18px, font-weight: 700 (Bold), fontFamily: FONT_BOLD, letterSpacing: 0.2px
  categoryTitleText: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    letterSpacing: 0.2
  },
  // 1. Đây là style cho Khung thẻ chính ngoài cùng (Outer Card)
  // 2. Cách code hoạt động: borderRadius: 20 bo góc lớn hiện đại, padding: 16px, borderWidth: 1 viền mảnh,
  //    kết hợp đổ bóng đa tầng mềm mại (box-shadow / elevation) tạo độ nổi khối sang trọng trên nền màn hình
  mainCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.06), 0 2px 6px rgba(0, 0, 0, 0.04)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 4
        },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3
      }
    })
  },
  // 1. Đây là style cho hàng đầu thẻ (Card Header Row)
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' chia cụm tên gói và huy hiệu sang 2 phía
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  // 1. Đây là style cho cụm bên trái hàng đầu thẻ
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center' đặt icon người cạnh cột chữ tên gói
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  // 1. Đây là style cho khung tròn icon hình người màu xanh dương
  // 2. Cách code hoạt động: width: 32px, height: 32px, justifyContent: 'center', alignItems: 'center', marginRight: 10px
  userIconCircle: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  // 1. Đây là style cho cột chứa tên gói tập và mã hợp đồng
  // 2. Cách code hoạt động: flexDirection: 'column', flex: 1
  packageTitleColumn: {
    flexDirection: 'column',
    flex: 1
  },
  // 1. Đây là style cho tên gói tập (Gói 1 tháng)
  // 2. Cách code hoạt động: fontSize: 17px, font-weight: 700 (Bold), fontFamily: FONT_BOLD, letterSpacing: 0.2px
  packageNameText: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    letterSpacing: 0.2
  },
  // 1. Đây là style cho mã hợp đồng ("WTKM-05102026-5092")
  // 2. Cách code hoạt động: fontSize: 13.5px, font-weight: 500, fontFamily: FONT_MEDIUM, màu xanh dương #0088FF, marginTop: 2px
  contractCodeText: {
    fontSize: 13.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#0088FF',
    marginTop: 2,
    letterSpacing: 0.1
  },
  // 1. Đây là style cho huy hiệu trạng thái hình viên thuốc bo tròn (Badge ĐÃ KÍCH HOẠT)
  // 2. Cách code hoạt động: borderRadius: 20, paddingHorizontal: 10px, paddingVertical: 5px, borderWidth: 1 viền mảnh
  statusBadgePill: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // 1. Đây là style cho chữ bên trong huy hiệu ĐÃ KÍCH HOẠT
  // 2. Cách code hoạt động: fontSize: 11px, font-weight: 700 (Bold), fontFamily: FONT_BOLD, chữ in hoa, letterSpacing: 0.3px
  statusBadgePillText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    letterSpacing: 0.3
  },
  // 1. Đây là style cho Khối xám thông tin chi tiết bên trong thẻ (Inner Gray Box)
  // 2. Cách code hoạt động: marginTop: 14px, borderRadius: 12px bo góc mềm mại, padding: 14px, borderWidth: 1 viền siêu mảnh
  innerDetailBox: {
    marginTop: 14,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1
  },
  // 1. Đây là style cho từng hàng thông tin Ngày bắt đầu / Ngày hết hạn
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12px
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  // 1. Đây là style cho hàng thông tin Chi nhánh phòng tập
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' để canh trên với dòng đầu địa chỉ
  detailRowBranch: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4
  },
  // 1. Đây là style cho nhãn bên trái ("Ngày bắt đầu", "Ngày hết hạn", "Chi nhánh")
  // 2. Cách code hoạt động: fontSize: 14px, font-weight: 400 (Regular), fontFamily: FONT_REGULAR, letterSpacing: 0.1px, flexShrink: 0 giữ kích thước nhãn cố định không bị co méo
  detailLabel: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    letterSpacing: 0.1,
    flexShrink: 0
  },
  // 1. Đây là style cho giá trị ngày bên phải ("05/10/2026", "05/11/2026")
  // 2. Cách code hoạt động: fontSize: 14.5px, font-weight: 600 (SemiBold), fontFamily: FONT_SEMIBOLD, letterSpacing: 0.2px
  detailValue: {
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    letterSpacing: 0.2
  },
  // 1. Đây là style cho giá trị địa chỉ chi nhánh bên phải
  // 2. Cách code hoạt động: Sử dụng flex: 1 kết hợp marginLeft: 16 và fontSize: 13.5px để tối ưu tối đa không gian chiều ngang,
  //    đảm bảo địa chỉ chỉ hiển thị gọn gàng trong đúng 2 dòng (Dòng 1: "Gays Station 342 Tô Ký Tân Chánh Hiệp", Dòng 2: "Quận 12"), không bị rớt lẻ chữ "Hiệp"
  branchValueText: {
    flex: 1,
    marginLeft: 16,
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'right',
    lineHeight: 19,
    letterSpacing: 0.1
  },
  // 1. Đây là style cho đường kẻ ngang phân cách mảnh (Divider Line)
  // 2. Cách code hoạt động: height: 1px, marginVertical: 12px tạo khoảng ngắt trang nhã giữa địa chỉ và thời gian còn lại
  dividerLine: {
    height: 1,
    marginVertical: 12
  },
  // 1. Đây là style cho hàng thời gian còn lại ở đáy khối chi tiết
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'
  remainingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  // 1. Đây là style cho cụm bên trái gồm icon đồng hồ và chữ "Còn lại:"
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center'
  remainingLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  // 1. Đây là style cho chữ "Còn lại:" bên cạnh icon đồng hồ
  // 2. Cách code hoạt động: fontSize: 14px, font-weight: 400, fontFamily: FONT_REGULAR, marginLeft: 6px
  remainingLabelText: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    marginLeft: 6
  },
  // 1. Đây là style cho giá trị số ngày còn lại ("14 ngày")
  // 2. Cách code hoạt động: fontSize: 16px, font-weight: 700 (Bold), fontFamily: FONT_BOLD, letterSpacing: 0.2px
  remainingDaysValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    letterSpacing: 0.2
  },
  // ==========================================
  // STYLES CHO THANH MENU ĐIỀU HƯỚNG NỔI (FLOATING BOTTOM NAV BAR)
  // ==========================================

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
  // 1. Đây là style cho lớp bao bọc căn giữa thanh menu điều hướng nổi (Floating Nav Wrapper)
  // 2. Cách code hoạt động: position: 'absolute' và bottom: 18px ghim thanh menu cố định ở đáy màn hình, left: 0, right: 0 và alignItems: 'center' giúp thanh menu tự động cân đối ở giữa màn hình một cách sang trọng, zIndex: 100 để nổi lên trên lớp nền che đáy
  floatingNavWrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 18,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 100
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
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.06)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 8
        },
        shadowOpacity: 0.12,
        shadowRadius: 18,
        elevation: 10
      }
    })
  },
  // 1. Đây là style cho từng mục nút bấm trong thanh menu
  // 2. Cách code hoạt động: flex: 1 chia đều 5 cột cân đối, alignItems: 'center' canh giữa icon và chữ theo trục dọc
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2
  },
  // 1. Đây là style cho khung chứa icon hoặc logo của từng mục menu
  // 2. Cách code hoạt động: height: 26px, width: 36px cố định, căn giữa icon; position: relative để định vị badge; hoàn toàn trong suốt không có nền màu theo phong cách Minimalist & Luxury iOS
  navIconContainer: {
    height: 26,
    width: 36,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: 'transparent'
  },
  // 1. Đây là style cơ bản cho logo GAYS STATION trong mục "Trang chủ"
  // 2. Cách code hoạt động: Đặt kích thước width: 25px, height: 25px cân đối hoàn hảo trong ô chứa icon 26x36px
  navLogoImage: {
    width: 25,
    height: 25
  },
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Active (khi tab Trang chủ được chọn) - Chế độ Sáng
  // 2. Cách code hoạt động: Sử dụng ảnh tách nền Logo_Transparent.png kết hợp mixBlendMode: 'multiply' để tiệp hoàn toàn vào nền trắng
  navLogoImageActiveLight: {
    ...Platform.select({
      web: {
        mixBlendMode: 'multiply'
      },
      default: {}
    })
  },
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Active (khi tab Trang chủ được chọn) - Chế độ Tối (Dark Mode)
  // 2. Cách code hoạt động: Hiển thị nguyên bản chữ GS xanh và mũi tên cam rực rỡ trên nền tối, thêm hiệu ứng drop-shadow ánh xanh để nổi bật sắc nét
  navLogoImageActiveDark: {
    ...Platform.select({
      web: {
        filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.45))'
      },
      default: {}
    })
  },
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Inactive (khi tab Trang chủ không được chọn) - Chế độ Sáng
  // 2. Cách code hoạt động: Sử dụng filter: 'grayscale(100%) opacity(0.72) contrast(1.1)' để nâng độ rõ nét và tương phản của logo xám khi không active lên khoảng 0.72, đồng bộ hài hòa với các icon nét mảnh #64748B
  navLogoImageInactiveLight: {
    ...Platform.select({
      web: {
        filter: 'grayscale(100%) opacity(0.72) contrast(1.1)',
        mixBlendMode: 'multiply'
      },
      default: {
        opacity: 0.72
      }
    })
  },
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Inactive (khi tab Trang chủ không được chọn) - Chế độ Tối (Dark Mode)
  // 2. Cách code hoạt động: Chuyển logo sang màu xám với filter: 'grayscale(100%) opacity(0.7) brightness(1.3)' giúp logo hiển thị rõ ràng sắc nét trên nền tối mà không bị mờ nhạt
  navLogoImageInactiveDark: {
    ...Platform.select({
      web: {
        filter: 'grayscale(100%) opacity(0.7) brightness(1.3)'
      },
      default: {
        opacity: 0.7
      }
    })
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
    borderColor: '#FFFFFF'
  },
  // 1. Đây là style cho số lượng thông báo bên trong Badge ("11")
  // 2. Cách code hoạt động: color: '#FFFFFF', fontSize: 9.5px, fontWeight: '700', fontFamily: FONT_BOLD, canh giữa hoàn hảo
  navBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center',
    lineHeight: 12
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
    letterSpacing: 0.1
  },
  // 1. Đây là style cho chữ tên mục menu (Trạng thái Active)
  // 2. Cách code hoạt động: Đổi màu chữ sang xanh dương rực rỡ (#0088FF), font-weight: 600 (fontFamily: FONT_SEMIBOLD)
  //    nổi bật tinh tế, sang trọng trên mặt phẳng của thanh menu mà không cần nền màu
  navItemTextActive: {
    color: '#0088FF',
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  }
});
