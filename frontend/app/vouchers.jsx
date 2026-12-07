import React, { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useApp } from "../context/AppContext";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối), Ngôn ngữ (VI/EN) và Quản lý voucher toàn cục từ AppContext
// 2. Cách code hoạt động: Cung cấp isDarkMode, currentLang, colors, selectedVoucher, setSelectedVoucher và hàm dịch t() đồng bộ xuyên suốt ứng dụng
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans cao cấp
// 2. Cách code hoạt động: Tải các bộ font Regular (400), Medium (500), SemiBold (600), Bold (700) từ thư viện Expo Google Fonts
// 1. Error Message (Thông báo lỗi):
//    - Khi không có voucher nào khả dụng: "Không có voucher nào khả dụng" (EN: "No vouchers available")
// 2. Test Case (Trường hợp kiểm thử):
//    - (TC02) Tại /vouchers, bấm "Dùng ngay" ở mã GS50K -> Lưu selectedVoucher vào Context, hiện thông báo nội bộ trong khung app và khi vào mua Gói 1 tháng (320.000), màn hình Xác nhận đơn hàng tự động áp dụng mã GS50K, hiển thị Giảm giá: -50.000 và Cần thanh toán: 270.000; tuyệt đối không dùng window.alert gây tràn màn hình.
// Khóa lưu trữ mã giảm giá được chọn trong localStorage
const STORAGE_SELECTED_VOUCHER = 'gs_gym_selected_voucher';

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

// 1. Đây là code để định nghĩa danh sách 3 phiếu giảm giá thực tế của hệ thống Gays Station
// 2. Cách code hoạt động: Chứa 3 voucher GS50K, GS3PLUS1 và GSPT200K với đầy đủ thông tin giảm giá, mô tả điều kiện áp dụng và thời hạn sử dụng
const INITIAL_VOUCHERS = [{
  id: 'vc-1',
  code: 'GS50K',
  titleVi: 'Giảm 50.000đ',
  titleEn: '50,000đ OFF',
  descVi: 'Áp dụng khi mua hoặc gia hạn Gói Hội Viên từ 1 tháng trở lên',
  descEn: 'Applicable when purchasing or renewing Member Packages from 1 month',
  expiryVi: 'HSD: 30/11/2026',
  expiryEn: 'Exp: 30/11/2026',
  discountAmount: 50000,
  discountType: 'fixed',
  targetPackageName: 'Gói Hội Viên từ 1 tháng trở lên',
  applicableNoteVi: 'Áp dụng cho Gói Hội Viên từ 1 tháng trở lên'
}, {
  id: 'vc-2',
  code: 'GS3PLUS1',
  titleVi: 'Giảm 10% (Tối đa 100.000đ)',
  titleEn: '10% OFF (Max 100,000đ)',
  descVi: 'Ưu đãi đặc biệt dành cho Gói 3 + 1 tháng tại mọi chi nhánh',
  descEn: 'Special offer for 3 + 1 Month Package at all branches',
  expiryVi: 'HSD: 31/12/2026',
  expiryEn: 'Exp: 31/12/2026',
  discountPercent: 10,
  maxDiscount: 100000,
  discountType: 'percent',
  targetPackageName: 'Gói 3 + 1 tháng',
  applicableNoteVi: 'Chỉ áp dụng cho Gói 3 + 1 tháng'
}, {
  id: 'vc-3',
  code: 'GSPT200K',
  titleVi: 'Giảm 200.000đ Gói PT',
  titleEn: '200,000đ OFF PT Package',
  descVi: 'Áp dụng khi đăng ký Gói Dịch Vụ PT 12 buổi',
  descEn: 'Applicable when registering for 12-session PT Service Package',
  expiryVi: 'HSD: 15/12/2026',
  expiryEn: 'Exp: 15/12/2026',
  discountAmount: 200000,
  discountType: 'fixed',
  targetPackageName: 'Gói Dịch Vụ PT 12 buổi',
  applicableNoteVi: 'Chỉ áp dụng cho Gói Dịch Vụ PT 12 buổi'
}];
export default function VouchersScreen() {
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    setSelectedVoucher,
    globalVouchers
  } = useApp();

  // 1. Đây là code để nạp phông chữ Plus Jakarta Sans bất đồng bộ
  // 2. Cách code hoạt động: Sử dụng hook useFonts từ Expo Google Fonts; khi font tải xong sẽ hiển thị giao diện chuẩn typography
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // Đây là code để hiển thị danh sách mã giảm giá đồng bộ từ MySQL qua AppContext
  // Cách code hoạt động: Lấy mảng globalVouchers (đã chuẩn hóa từ bảng vouchers MySQL) hoặc rỗng để tự động hiển thị Empty State khi hết voucher
  const vouchersList = Array.isArray(globalVouchers) ? globalVouchers : INITIAL_VOUCHERS;

  // 1. Đây là code để hiển thị Toast thông báo nội bộ bên trong khung app (thay thế hoàn toàn window.alert)
  // 2. Cách code hoạt động: Hiển thị thanh thông báo xanh lá bên trong màn hình khi lưu voucher thành công
  const [toast, setToast] = useState({
    visible: false,
    message: ''
  });

  // 1. Đây là code để xử lý hành động quay lại trang trước an toàn
  // 2. Cách code hoạt động: Kiểm tra router.canGoBack(); nếu có lịch sử điều hướng thì gọi router.back(); nếu không thì chuyển hướng về /home
  const handleSafeGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  // 1. Đây là code xử lý khi người dùng nhấn nút "Dùng ngay" trên một voucher
  // 2. Cách code hoạt động: Lưu object voucher vào Context selectedVoucher và localStorage, hiển thị Toast nội bộ trong khung điện thoại rồi tự động điều hướng sang /home để chọn gói tập
  const handleApplyVoucher = voucher => {
    // 1. Lưu object voucher vào Context toàn cục
    if (setSelectedVoucher) {
      setSelectedVoucher(voucher);
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_SELECTED_VOUCHER, voucher.code);
        window.localStorage.setItem('gs_gym_selected_voucher_obj', JSON.stringify(voucher));
      }
    } catch {}
    const successMsg = currentLang === 'en' ? `Saved voucher "${voucher.code}"! Redirecting to packages...` : `Đã lưu mã giảm giá "${voucher.code}"! Đang chuyển đến danh sách gói tập...`;

    // Hiển thị Toast nội bộ bên trong khung app (tuyệt đối không dùng window.alert)
    setToast({
      visible: true,
      message: successMsg
    });

    // Tự động chuyển hướng về /home sau 1.2 giây để người dùng nhìn thấy thông báo rõ ràng
    setTimeout(() => {
      router.push('/home');
    }, 1200);
  };

  // Màu nền màn hình và chữ đồng bộ Light / Dark Mode
  const screenBgColor = isDarkMode ? '#121212' : '#F5F6F8';
  const cardBgColor = isDarkMode ? '#1E1E1E' : '#FFFFFF';
  const textTitleColor = isDarkMode ? '#FFFFFF' : '#111827';
  const leftBoxBg = isDarkMode ? '#1E3A5F' : '#EBF5FF';
  const dashedBorderColor = isDarkMode ? '#334155' : '#CBD5E1';
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: screenBgColor
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent /><ScreenTransitionWrapper type="sub">{toast.visible && <View style={styles.toastContainer}><Ionicons name="checkmark-circle" size={20} color="#FFFFFF" style={{
          marginRight: 8
        }} /><Text style={styles.toastMessageText} numberOfLines={2}>{toast.message}</Text></View>}<View style={[styles.fixedHeader, {
        backgroundColor: screenBgColor
      }]}><TouchableOpacity onPress={handleSafeGoBack} activeOpacity={0.7} hitSlop={{
          top: 14,
          bottom: 14,
          left: 14,
          right: 14
        }} style={styles.backButton}><Ionicons name="chevron-back" size={24} color={textTitleColor} /></TouchableOpacity><Text style={[styles.headerTitle, {
          color: textTitleColor
        }]}>{t('vouchersTitle')}</Text></View><ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>{vouchersList.length > 0 ? vouchersList.map(voucher => <View key={voucher.id} style={[styles.voucherCard, {
          backgroundColor: cardBgColor
        }]}><View style={[styles.voucherLeftBox, {
            backgroundColor: leftBoxBg
          }]}><Ionicons name="gift-outline" size={30} color="#0088FF" /></View><View style={[styles.voucherDashedLine, {
            borderColor: dashedBorderColor
          }]} /><View style={styles.voucherRightContent}><View style={styles.voucherCodeBadge}><Text style={styles.voucherCodeText}>{voucher.code}</Text></View><Text style={[styles.voucherTitle, {
              color: textTitleColor
            }]}>{currentLang === 'en' ? voucher.titleEn : voucher.titleVi}</Text><Text style={[styles.voucherDescText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{currentLang === 'en' ? voucher.descEn : voucher.descVi}</Text><View style={styles.voucherFooterRow}><Text style={[styles.voucherExpiryText, {
                color: isDarkMode ? '#94A3B8' : '#94A3B8'
              }]}>{currentLang === 'en' ? voucher.expiryEn : voucher.expiryVi}</Text><TouchableOpacity activeOpacity={0.8} style={styles.applyButton} onPress={() => handleApplyVoucher(voucher)}><Text style={styles.applyButtonText}>{t('useNow')}</Text></TouchableOpacity></View></View></View>) : /* Trạng thái trống (Empty State) khi không có voucher khả dụng */<View style={styles.emptyContainer}><Ionicons name="alert-circle-outline" size={52} color="#C5C8CE" /><Text style={styles.emptyText}>{t('noVouchersAvailable')}</Text></View>}</ScrollView></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code StyleSheet định nghĩa toàn bộ giao diện màn hình Phiếu giảm giá
// 2. Cách code hoạt động: Sử dụng các thuộc tính CSS chuẩn React Native (tuyệt đối không dùng shorthand 'background'),
//    tích hợp đổ bóng nổi khối cao cấp và bố cục dạng thẻ vé (ticket card) sắc nét, hỗ trợ userSelect: 'none'
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    ...Platform.select({
      web: {
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }
    })
  },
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
    backgroundColor: '#16A34A',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 8
  },
  toastMessageText: {
    flex: 1,
    color: '#FFFFFF',
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 18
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
  scrollView: {
    flex: 1,
    marginTop: 8
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 140
  },
  emptyText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    color: '#8E8E93',
    textAlign: 'center'
  },
  // Thẻ vé voucher bo góc 16px
  voucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 14,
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
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }
    })
  },
  // Hộp chứa icon quà tặng bên trái voucher
  voucherLeftBox: {
    width: 68,
    height: 68,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // Đường nét đứt ngăn giữa 2 phần voucher
  voucherDashedLine: {
    width: 1,
    height: '85%',
    borderStyle: 'dashed',
    borderWidth: 0.8,
    marginHorizontal: 12
  },
  // Phần nội dung bên phải voucher
  voucherRightContent: {
    flex: 1
  },
  // Badge mã voucher
  voucherCodeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4
  },
  voucherCodeText: {
    fontFamily: FONT_BOLD,
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0088FF',
    letterSpacing: 0.5
  },
  voucherTitle: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  voucherDescText: {
    fontSize: 12,
    marginTop: 3,
    fontFamily: FONT_REGULAR,
    lineHeight: 16
  },
  voucherFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  voucherExpiryText: {
    fontSize: 11.5,
    fontFamily: FONT_REGULAR
  },
  applyButton: {
    backgroundColor: '#0088FF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6
  },
  applyButtonText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: FONT_SEMIBOLD
  }
});
