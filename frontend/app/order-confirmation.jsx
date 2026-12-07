import React, { useMemo, useCallback, useState, useEffect } from "react";
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform, Modal } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";
import { useLocalSearchParams, router } from "expo-router";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện, Ngôn ngữ và Quản lý voucher toàn cục từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors, selectedVoucher, setSelectedVoucher, globalVouchers và hàm dịch t()
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
// 1. Đây là code để nạp các biến thể phông chữ Google Fonts Plus Jakarta Sans
// 2. Cách code hoạt động: Tải các bộ font Regular, Medium, SemiBold, Bold từ thư viện Expo Google Fonts
// 1. Error Message (Thông báo lỗi):
//    - Khi người dùng chọn mã giảm giá không đủ điều kiện cho gói tập đang mua (ví dụ chọn mã GS3PLUS1 khi đang mua Gói 1 tháng, hoặc chọn mã GSPT200K khi đang mua Gói Hội Viên): "Mã giảm giá này chỉ áp dụng cho [tên gói tương ứng]!" (hiển thị Error Message màu đỏ #EF4444 ngay trong khung app, tuyệt đối không dùng window.alert làm tràn màn hình)
// 2. Test Case (Trường hợp kiểm thử):
//    - (TC02) Khi đã bấm "Dùng ngay" ở mã GS50K bên /vouchers, vào mua Gói 1 tháng (320.000) màn hình Xác nhận đơn hàng tự động áp dụng mã GS50K, hiển thị ô giảm giá "GS50K - Giảm 50.000đ", Giảm giá: -50.000 và Cần thanh toán: 270.000.
//    - (TC03) Bấm ô "Chọn mã giảm giá" -> Bottom Sheet hiển thị đầy đủ 3 mã (GS50K, GS3PLUS1, GSPT200K) kèm nút "⊗ Không áp dụng mã khuyến mãi" có dấu tích ✓ màu xanh bên phải mục đang chọn.
//    - (TC04) Trong Bottom Sheet, thử chọn mã không hợp lệ với gói đang mua -> Hiển thị Error Message màu đỏ báo điều kiện áp dụng; nếu bấm "Không áp dụng mã khuyến mãi" -> Giảm giá quay về 0 và Cần thanh toán quay về 320.000.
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
// 2. Cách code hoạt động: Sử dụng component <Ionicons name="diamond-outline" size={14} color="#0088FF" /> thay thế cho react-native-svg
function DiamondVectorIcon() {
  return <Ionicons name="diamond-outline" size={14} color="#0088FF" style={{
    marginRight: 6
  }} />;
}

// 1. Đây là code để khởi tạo danh sách 8 chi nhánh Gays Station theo thiết kế

const BRANCHES_DATA = [{
  id: '1',
  name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  address: '342 Tô Ký Tân Chánh Hiệp Quận 12',
  phone: '0889555569'
}, {
  id: '2',
  name: 'Gays Station 121B Đông Hưng Thuận Quận 12',
  address: '121B Đông Hưng Thuận Quận 12',
  phone: '0889555569'
}, {
  id: '3',
  name: 'Gays Station 01 Thái Thị Nhạn P10 QTB',
  address: '01 Thái Thị Nhạn P10 QTB',
  phone: '0889555569'
}, {
  id: '4',
  name: 'Gays Station 165 Ung Văn Khiêm P25 Bình Thạnh',
  address: '165 Ung Văn Khiêm P25 Bình Thạnh',
  phone: '0889555569'
}, {
  id: '5',
  name: 'Gays Station 135-137 Hiệp Bình Hiệp Bình Chánh Thủ Đức',
  address: '135-137 Hiệp Bình Hiệp Bình Chánh Thủ Đức',
  phone: '0889555569'
}, {
  id: '6',
  name: 'Gays Station 395 An Dương Vương Quận 6',
  address: '395 An Dương Vương Quận 6',
  phone: '0889555569'
}, {
  id: '7',
  name: 'Gays Station 6 Phan Huy Ôn Bình Thạnh',
  address: '6 Phan Huy Ôn, Bình Thạnh',
  phone: '0889555569'
}, {
  id: '8',
  name: 'Gays Station 262 Đường Quảng Hàm Gò Vấp',
  address: '262 Đường Quảng Hàm, Gò Vấp',
  phone: '0889555569'
}];
export default function OrderConfirmationScreen() {
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    selectedVoucher,
    setSelectedVoucher,
    globalVouchers,
    mockDb,
    selectedBranch: globalSelectedBranch,
    createMemberOrder
  } = useApp();
  const params = useLocalSearchParams();
  const [isPayingOrder, setIsPayingOrder] = useState(false);

  // Đây là code để đồng bộ gói tập được chọn với dữ liệu MySQL mới nhất
  // Cách code hoạt động: Tìm gói tương ứng trong mockDb.packages theo id hoặc tên để luôn lấy đúng giá từ CSDL
  const livePackage = useMemo(() => {
    const pkgs = Array.isArray(mockDb?.packages) ? mockDb.packages : [];
    const targetId = params.id ? String(params.id) : '';
    const targetName = String(params.name || '').trim().toUpperCase();
    return pkgs.find(p => (targetId && String(p.id) === targetId) || (targetName && String(p.name || '').trim().toUpperCase() === targetName)) || null;
  }, [mockDb, params.id, params.name]);

  const packageId = livePackage?.id || params.id || 'pkg-1';
  const packageName = (livePackage?.name || params.name || 'GÓI 1 THÁNG').toUpperCase();
  const packagePrice = useMemo(() => {
    if (livePackage && Number(livePackage.price) > 0) {
      return Number(livePackage.price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    return params.price || '320.000';
  }, [livePackage, params.price]);
  const packageType = livePackage?.type || params.type || 'HOI_VIEN';

  // Đây là code để chuyển đổi chuỗi giá tiền sang dạng số nguyên
  // Cách code hoạt động: Loại bỏ ký tự không phải số từ packagePrice và parse thành số nguyên phục vụ tính giảm giá
  const basePriceNumber = useMemo(() => {
    const digits = String(packagePrice || '').replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 320000;
  }, [packagePrice]);

  // Hàm định dạng số tiền sang chuỗi có dấu chấm phân cách hàng nghìn (ví dụ: 270000 -> "270.000")
  const formatCurrency = num => {
    return num.toLocaleString('vi-VN').replace(/,/g, '.');
  };

  // 1. Đây là code để kiểm tra điều kiện áp dụng voucher cho gói tập hiện tại và tính số tiền giảm
  // 2. Cách code hoạt động:
  //    - GS50K: Áp dụng cho Gói Hội Viên từ 1 tháng trở lên -> giảm 50.000đ
  //    - GS3PLUS1: Áp dụng cho Gói 3 + 1 tháng -> giảm 10% tối đa 100.000đ (960.000 * 10% = 96.000đ)
  //    - GSPT200K: Áp dụng cho Gói Dịch Vụ PT 12 buổi -> giảm 200.000đ
  const checkVoucherEligibility = useCallback(v => {
    if (!v) return {
      eligible: false,
      discount: 0,
      errorMsg: ''
    };
    const pkgLower = String(packageName || '').toLowerCase();
    const isGoi1Thang = pkgLower.includes('1 tháng') && !pkgLower.includes('3 + 1') && !pkgLower.includes('3+1');
    const isGoi3Plus1 = pkgLower.includes('3 + 1') || pkgLower.includes('3+1');
    const isGoiPt12 = pkgLower.includes('12') || pkgLower.includes('pt 12');
    const isMemberPkg = packageType === 'HOI_VIEN' || isGoi1Thang || isGoi3Plus1;
    if (v.code === 'GS50K') {
      if (isMemberPkg) {
        return {
          eligible: true,
          discount: 50000,
          errorMsg: ''
        };
      }
      return {
        eligible: false,
        discount: 0,
        errorMsg: currentLang === 'en' ? 'This voucher only applies to Member Packages from 1 month!' : 'Mã giảm giá này chỉ áp dụng cho Gói Hội Viên từ 1 tháng trở lên!'
      };
    }
    if (v.code === 'GS3PLUS1') {
      if (isGoi3Plus1) {
        const discount = Math.min(Math.round(basePriceNumber * 0.1), 100000);
        return {
          eligible: true,
          discount,
          errorMsg: ''
        };
      }
      return {
        eligible: false,
        discount: 0,
        errorMsg: currentLang === 'en' ? 'This voucher only applies to Gói 3 + 1 tháng!' : 'Mã giảm giá này chỉ áp dụng cho Gói 3 + 1 tháng!'
      };
    }
    if (v.code === 'GSPT200K') {
      if (isGoiPt12) {
        return {
          eligible: true,
          discount: 200000,
          errorMsg: ''
        };
      }
      return {
        eligible: false,
        discount: 0,
        errorMsg: currentLang === 'en' ? 'This voucher only applies to 12-session PT Service Package!' : 'Mã giảm giá này chỉ áp dụng cho Gói Dịch Vụ PT 12 buổi!'
      };
    }
    return {
      eligible: false,
      discount: 0,
      errorMsg: ''
    };
  }, [packageName, packageType, basePriceNumber, currentLang]);

  // 1. Đây là code quản lý voucher đang được áp dụng cho đơn hàng hiện tại
  // 2. Cách code hoạt động: Tự động kiểm tra selectedVoucher từ Context (người dùng bấm Dùng ngay ở trang /vouchers); nếu đủ điều kiện thì tự động áp dụng ngay
  const [appliedVoucher, setAppliedVoucher] = useState(() => {
    if (selectedVoucher) {
      const {
        eligible
      } = checkVoucherEligibility(selectedVoucher);
      if (eligible) return selectedVoucher;
    }
    return null;
  });

  // Đồng bộ khi selectedVoucher từ Context thay đổi
  useEffect(() => {
    if (selectedVoucher) {
      const {
        eligible
      } = checkVoucherEligibility(selectedVoucher);
      if (eligible) {
        setAppliedVoucher(selectedVoucher);
      }
    }
  }, [selectedVoucher, checkVoucherEligibility]);

  // Tính số tiền giảm giá và số tiền cần thanh toán theo thời gian thực
  const discountAmount = useMemo(() => {
    if (!appliedVoucher) return 0;
    const {
      eligible,
      discount
    } = checkVoucherEligibility(appliedVoucher);
    return eligible ? discount : 0;
  }, [appliedVoucher, checkVoucherEligibility]);
  const finalAmountToPay = useMemo(() => {
    return Math.max(0, basePriceNumber - discountAmount);
  }, [basePriceNumber, discountAmount]);

  // 1. Đây là code để quản lý chi nhánh đang được chọn mua gói
  const [selectedBranch, setSelectedBranch] = useState(globalSelectedBranch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12');

  // 1. Đây là code để quản lý phương thức thanh toán đang chọn
  const [paymentMethod, setPaymentMethod] = useState('Thanh toán tại phòng tập');

  // 1. Đây là code để quản lý từ khóa tìm kiếm chi nhánh trong Bottom Sheet 1
  const [branchSearchKeyword, setBranchSearchKeyword] = useState('');

  // 1. Đây là code để quản lý trạng thái ẩn/hiện của 3 Bottom Sheet và Modal thông báo thành công
  const [showBranchSheet, setShowBranchSheet] = useState(false);
  const [showDiscountSheet, setShowDiscountSheet] = useState(false);
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // 1. Đây là code quản lý thông báo lỗi (Error Message) nội bộ trong màn hình
  const [toastMessage, setToastMessage] = useState('');
  const [sheetErrorMsg, setSheetErrorMsg] = useState('');
  const triggerToast = msg => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // Danh sách 3 voucher chuẩn từ Context hoặc hằng số
  const vouchersList = globalVouchers || [];

  // Lọc chi nhánh theo từ khóa tìm kiếm
  const effectiveBranchesList = useMemo(() => {
    const dbBranches = Array.isArray(mockDb?.branches) ? mockDb.branches : [];
    return dbBranches.length > 0 ? dbBranches : BRANCHES_DATA;
  }, [mockDb]);
  const filteredBranches = effectiveBranchesList.filter(b => b.name.toLowerCase().includes(branchSearchKeyword.toLowerCase()) || b.address.toLowerCase().includes(branchSearchKeyword.toLowerCase()));

  // Đây là code để gửi yêu cầu tạo đơn hàng và kích hoạt hợp đồng thực tế xuống Backend MySQL
  // Cách code hoạt động: Chống nhấn đúp khi đang xử lý, gọi createMemberOrder truyền thông tin gói, chi nhánh, voucher và phương thức thanh toán
  const handlePayNow = async () => {
    if (isPayingOrder) return;
    setIsPayingOrder(true);
    try {
      const res = await createMemberOrder({
        packageId,
        packageName,
        branch: selectedBranch,
        voucherCode: appliedVoucher?.code || '',
        paymentMethod
      });
      if (res && res.success) {
        if (setSelectedVoucher) setSelectedVoucher(null);
        setShowSuccessModal(true);
      } else {
        triggerToast(res?.message || (currentLang === 'en' ? 'Unable to process order payment!' : 'Không thể xử lý thanh toán đơn hàng!'));
      }
    } finally {
      setIsPayingOrder(false);
    }
  };
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F8FAFC'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#0B1120' : '#FFFFFF'} /><ScreenTransitionWrapper type="sub">{toastMessage ? <View style={styles.toastErrorBanner}><Ionicons name="alert-circle" size={20} color="#FFFFFF" style={{
          marginRight: 8
        }} /><Text style={styles.toastErrorText} numberOfLines={2}>{toastMessage}</Text><TouchableOpacity onPress={() => setToastMessage('')} style={{
          marginLeft: 8
        }}><Ionicons name="close" size={18} color="#FFFFFF" /></TouchableOpacity></View> : null}<View style={[styles.headerBar, {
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
        }]}>{t('orderConfirmationTitle')}</Text><View style={styles.headerRightSpacer} /></View><ScrollView style={[styles.scrollView, {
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
              }]}><DiamondVectorIcon /><Text style={styles.packageTypeBadgeText}>{packageType === 'HOI_VIEN' ? t('memberPackageBadgeText') : t('servicePackageBadgeText')}</Text></View></View></View></View><View style={[styles.cardContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0'
        }]}><Text style={[styles.settingItemLabel, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A'
          }]}>{t('purchaseBranchLabel')}</Text><TouchableOpacity style={[styles.selectorBox, {
            backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
            borderColor: isDarkMode ? '#334155' : '#E2E8F0'
          }]} activeOpacity={0.7} onPress={() => setShowBranchSheet(true)}><Ionicons name="navigate-outline" size={18} color="#0088FF" style={{
              marginRight: 10
            }} /><Text style={[styles.selectorBoxText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]} numberOfLines={1}>{selectedBranch}</Text><Ionicons name="chevron-forward" size={18} color="#94A3B8" style={{
              marginLeft: 6
            }} /></TouchableOpacity><Text style={[styles.settingItemNote, {
            color: isDarkMode ? '#94A3B8' : '#64748B'
          }]}><Text style={{
              color: '#EF4444'
            }}>{"* "}</Text>{t('purchaseBranchNote').replace('* ', '')}</Text><Text style={[styles.settingItemLabel, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A',
            marginTop: 16
          }]}>{t('discountVoucherLabel')}</Text><TouchableOpacity style={[styles.selectorBox, {
            backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
            borderColor: isDarkMode ? '#334155' : '#E2E8F0'
          }, appliedVoucher && {
            borderColor: '#93C5FD',
            backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF'
          }]} activeOpacity={0.7} onPress={() => {
            setSheetErrorMsg('');
            setShowDiscountSheet(true);
          }}><Ionicons name="pricetag-outline" size={18} color="#0088FF" style={{
              marginRight: 10
            }} /><Text style={[styles.selectorBoxText, appliedVoucher ? {
              color: '#0088FF',
              fontWeight: '600'
            } : {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]} numberOfLines={1}>{appliedVoucher ? `${appliedVoucher.code} - ${appliedVoucher.titleVi}` : t('selectDiscountCode')}</Text><Ionicons name="chevron-forward" size={18} color="#94A3B8" style={{
              marginLeft: 6
            }} /></TouchableOpacity><Text style={[styles.settingItemLabel, {
            color: isDarkMode ? '#F8FAFC' : '#0F172A',
            marginTop: 16
          }]}>{t('paymentMethodLabel')}</Text><TouchableOpacity style={[styles.selectorBox, {
            backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
            borderColor: isDarkMode ? '#334155' : '#E2E8F0'
          }]} activeOpacity={0.7} onPress={() => setShowPaymentSheet(true)}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.smallLogoIcon, isDarkMode && {
              filter: 'drop-shadow(0 1px 4px rgba(0, 136, 255, 0.35))'
            }]} resizeMode="contain" /><Text style={[styles.selectorBoxText, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{paymentMethod === 'Thanh toán tại phòng tập' ? t('payAtGym') : t('bankTransferQR')}</Text><Ionicons name="chevron-forward" size={18} color="#94A3B8" style={{
              marginLeft: 6
            }} /></TouchableOpacity>{paymentMethod === 'Thanh toán tại phòng tập' && <Text style={[styles.settingItemNote, {
            color: isDarkMode ? '#94A3B8' : '#64748B'
          }]}><Text style={{
              color: '#EF4444'
            }}>{"* "}</Text>{t('payAtGymWarning1').replace('* ', '')}<Text style={{
              color: '#0088FF',
              fontWeight: '700',
              fontFamily: FONT_BOLD
            }}>{selectedBranch}</Text>{t('payAtGymWarning2').includes('5') ? <>{' để thanh toán hợp đồng, nếu không hợp đồng sẽ bị hủy trong vòng '}<Text style={{
                color: '#0088FF',
                fontWeight: '700',
                fontFamily: FONT_BOLD
              }}>5</Text>{' phút.'}</> : t('payAtGymWarning2')}</Text>}</View><View style={[styles.cardContainer, {
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          borderColor: isDarkMode ? '#334155' : '#E2E8F0'
        }]}><View style={styles.cardHeaderTitleRow}><Ionicons name="receipt-outline" size={20} color="#0088FF" style={{
              marginRight: 8
            }} /><Text style={[styles.cardSectionTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('totalPaymentTitle')}</Text></View><View style={[styles.cardDivider, {
            backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
          }]} /><View style={styles.paymentSummaryRow}><Text style={[styles.paymentSummaryLabel, {
              color: isDarkMode ? '#94A3B8' : '#475569'
            }]}>{t('subtotalLabel')}</Text><Text style={[styles.paymentSummaryValue, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{formatCurrency(basePriceNumber)}</Text></View><View style={styles.paymentSummaryRow}><Text style={[styles.paymentSummaryLabel, {
              color: isDarkMode ? '#94A3B8' : '#475569'
            }]}>{t('discountLabel')}</Text><Text style={[styles.paymentSummaryValue, {
              color: '#16A34A',
              fontWeight: '600'
            }]}>{discountAmount > 0 ? `-${formatCurrency(discountAmount)}` : '0'}</Text></View><View style={[styles.cardDivider, {
            backgroundColor: isDarkMode ? '#334155' : '#F1F5F9'
          }]} /><View style={styles.paymentSummaryRow}><Text style={[styles.paymentSummaryLabelBold, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('amountToPay')}</Text><Text style={[styles.paymentSummaryValueHighlight, {
              color: '#0088FF'
            }]}>{formatCurrency(finalAmountToPay)}</Text></View></View><View style={{
          height: 110
        }} /></ScrollView><View style={[styles.floatingBottomCard, {
        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
        borderColor: isDarkMode ? '#334155' : 'rgba(0, 0, 0, 0.05)'
      }]}><View style={styles.bottomPriceCol}><Text style={[styles.bottomPriceLabel, {
            color: isDarkMode ? '#94A3B8' : '#0F172A'
          }]}>{t('amountToPay')}</Text><Text style={styles.bottomPriceValue}>{formatCurrency(finalAmountToPay)}</Text></View><TouchableOpacity style={[styles.floatingActionBtn, isPayingOrder && { opacity: 0.7 }]} activeOpacity={0.8} disabled={isPayingOrder} onPress={handlePayNow}><Text style={styles.floatingActionBtnText}>{t('payNow')}</Text></TouchableOpacity></View><Modal visible={showBranchSheet} transparent animationType="slide" onRequestClose={() => setShowBranchSheet(false)}><View style={styles.modalOverlay}><TouchableOpacity style={styles.modalBackdropDismiss} activeOpacity={1} onPress={() => setShowBranchSheet(false)} /><View style={[styles.bottomSheetContainerLarge, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
          }]}><View style={styles.dragIndicator} /><Text style={[styles.bottomSheetTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('purchaseBranchLabel')}</Text><View style={[styles.searchBoxContainer, {
              backgroundColor: isDarkMode ? '#0F172A' : '#F1F5F9',
              borderColor: isDarkMode ? '#334155' : '#E2E8F0'
            }]}><Ionicons name="search-outline" size={18} color={isDarkMode ? '#94A3B8' : '#64748B'} style={{
                marginRight: 8
              }} /><TextInput style={[styles.searchBoxInput, {
                color: isDarkMode ? '#F8FAFC' : '#0F172A'
              }]} placeholder={t('searchBranchPlaceholder')} placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'} value={branchSearchKeyword} onChangeText={setBranchSearchKeyword} />{branchSearchKeyword.length > 0 && <TouchableOpacity onPress={() => setBranchSearchKeyword('')}><Ionicons name="close-circle" size={18} color="#94A3B8" /></TouchableOpacity>}</View><ScrollView style={styles.branchesListScroll} showsVerticalScrollIndicator={false}>{filteredBranches.map(item => {
                const isSelected = selectedBranch.trim() === item.name.trim();
                return <TouchableOpacity key={item.id} style={[styles.branchListItem, {
                  borderBottomColor: isDarkMode ? '#334155' : '#F1F5F9'
                }, isSelected && {
                  backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF'
                }]} activeOpacity={0.7} onPress={() => {
                  setSelectedBranch(item.name);
                  setShowBranchSheet(false);
                }}><Ionicons name="location-outline" size={22} color={isSelected ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} style={{
                    marginRight: 12,
                    marginTop: 2
                  }} /><View style={styles.branchItemTextCol}><Text style={[styles.branchItemName, {
                      color: isSelected ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A'
                    }]}>{item.name}</Text><Text style={[styles.branchItemPhone, {
                      color: isSelected ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'
                    }]}>{t('phonePrefix')}{" "}{item.phone}</Text><Text style={[styles.branchItemAddress, {
                      color: isSelected ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'
                    }]}>{item.address}</Text></View></TouchableOpacity>;
              })}</ScrollView></View></View></Modal><Modal visible={showDiscountSheet} transparent animationType="slide" onRequestClose={() => setShowDiscountSheet(false)}><View style={styles.modalOverlay}><TouchableOpacity style={styles.modalBackdropDismiss} activeOpacity={1} onPress={() => setShowDiscountSheet(false)} /><View style={[styles.bottomSheetContainerLarge, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
          }]}><View style={styles.dragIndicator} /><Text style={[styles.bottomSheetTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('selectDiscountCode')}</Text>{sheetErrorMsg ? <View style={styles.sheetErrorBanner}><Ionicons name="alert-circle" size={18} color="#FFFFFF" style={{
                marginRight: 6
              }} /><Text style={styles.sheetErrorText} numberOfLines={2}>{sheetErrorMsg}</Text></View> : null}<TouchableOpacity style={[styles.noDiscountRow, {
              borderBottomColor: isDarkMode ? '#334155' : '#F1F5F9'
            }, appliedVoucher === null && {
              backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF'
            }]} activeOpacity={0.7} onPress={() => {
              setAppliedVoucher(null);
              if (setSelectedVoucher) setSelectedVoucher(null);
              setSheetErrorMsg('');
              setShowDiscountSheet(false);
            }}><View style={styles.noDiscountLeftGroup}><Ionicons name="close-circle-outline" size={22} color="#0088FF" style={{
                  marginRight: 10
                }} /><Text style={[styles.discountOptionText, appliedVoucher === null && {
                  fontWeight: '700'
                }]}>{t('noDiscountApplied')}</Text></View>{appliedVoucher === null && <Ionicons name="checkmark-circle" size={22} color="#0088FF" />}</TouchableOpacity><ScrollView style={styles.vouchersSheetScroll} showsVerticalScrollIndicator={false}>{vouchersList.map(voucher => {
                const isSelected = appliedVoucher?.code === voucher.code;
                const {
                  eligible,
                  errorMsg
                } = checkVoucherEligibility(voucher);
                return <TouchableOpacity key={voucher.id} style={[styles.sheetVoucherCard, {
                  backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
                  borderColor: isSelected ? '#0088FF' : isDarkMode ? '#334155' : '#E2E8F0'
                }, isSelected && {
                  backgroundColor: isDarkMode ? '#0F2942' : '#EFF6FF'
                }]} activeOpacity={0.7} onPress={() => {
                  if (!eligible) {
                    setSheetErrorMsg(errorMsg);
                    triggerToast(errorMsg);
                    return;
                  }
                  setAppliedVoucher(voucher);
                  if (setSelectedVoucher) setSelectedVoucher(voucher);
                  setSheetErrorMsg('');
                  setShowDiscountSheet(false);
                }}><View style={styles.sheetVoucherContentRow}><View style={[styles.sheetVoucherIconBox, {
                      backgroundColor: isDarkMode ? '#1E3A5F' : '#EBF5FF'
                    }]}><Ionicons name="pricetag-outline" size={24} color="#0088FF" /></View><View style={styles.sheetVoucherTextCol}><View style={styles.sheetVoucherTopRow}><View style={styles.sheetVoucherCodeBadge}><Text style={styles.sheetVoucherCodeText}>{voucher.code}</Text></View><Text style={[styles.sheetVoucherTitle, {
                          color: isDarkMode ? '#F8FAFC' : '#0F172A'
                        }]}>{voucher.titleVi}</Text></View><Text style={[styles.sheetVoucherDesc, {
                        color: isDarkMode ? '#94A3B8' : '#64748B'
                      }]}>{voucher.descVi}</Text>{!eligible ? <Text style={styles.ineligibleWarningText}>{voucher.applicableNoteVi}</Text> : null}<Text style={[styles.sheetVoucherExpiry, {
                        color: isDarkMode ? '#64748B' : '#94A3B8'
                      }]}>{voucher.expiryVi}</Text></View><View style={styles.sheetVoucherCheckCol}>{isSelected ? <Ionicons name="checkmark-circle" size={24} color="#0088FF" /> : <Ionicons name="ellipse-outline" size={20} color={isDarkMode ? '#475569' : '#CBD5E1'} />}</View></View></TouchableOpacity>;
              })}</ScrollView></View></View></Modal><Modal visible={showPaymentSheet} transparent animationType="slide" onRequestClose={() => setShowPaymentSheet(false)}><View style={styles.modalOverlay}><TouchableOpacity style={styles.modalBackdropDismiss} activeOpacity={1} onPress={() => setShowPaymentSheet(false)} /><View style={[styles.bottomSheetContainerMedium, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
          }]}><View style={styles.dragIndicator} /><Text style={[styles.bottomSheetTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('selectPaymentMethod')}</Text><TouchableOpacity style={styles.paymentOptionRow} activeOpacity={0.7} onPress={() => {
              setPaymentMethod('Thanh toán tại phòng tập');
              setShowPaymentSheet(false);
            }}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.smallLogoIcon, isDarkMode && {
                filter: 'drop-shadow(0 1px 4px rgba(0, 136, 255, 0.35))'
              }]} resizeMode="contain" /><Text style={[styles.paymentOptionText, {
                color: paymentMethod === 'Thanh toán tại phòng tập' ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A'
              }, paymentMethod === 'Thanh toán tại phòng tập' && {
                fontWeight: '700',
                fontFamily: FONT_BOLD
              }]}>{t('payAtGym')}</Text></TouchableOpacity><TouchableOpacity style={styles.paymentOptionRow} activeOpacity={0.7} onPress={() => {
              setPaymentMethod('Chuyển khoản QR');
              setShowPaymentSheet(false);
            }}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.smallLogoIcon, isDarkMode && {
                filter: 'drop-shadow(0 1px 4px rgba(0, 136, 255, 0.35))'
              }]} resizeMode="contain" /><Text style={[styles.paymentOptionText, {
                color: paymentMethod === 'Chuyển khoản QR' ? '#0088FF' : isDarkMode ? '#F8FAFC' : '#0F172A'
              }, paymentMethod === 'Chuyển khoản QR' && {
                fontWeight: '700',
                fontFamily: FONT_BOLD
              }]}>{t('bankTransferQR')}</Text></TouchableOpacity></View></View></Modal><Modal visible={showSuccessModal} transparent animationType="fade" onRequestClose={() => setShowSuccessModal(false)}><View style={styles.successModalOverlay}><View style={[styles.successModalBox, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF'
          }]}><View style={styles.successIconCircle}><Ionicons name="checkmark-sharp" size={32} color="#FFFFFF" /></View><Text style={[styles.successModalTitle, {
              color: isDarkMode ? '#F8FAFC' : '#0F172A'
            }]}>{t('orderSuccessTitle')}</Text><Text style={[styles.successModalMessage, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }]}>{t('orderSuccessMsg')}</Text><View style={styles.successButtonsRow}><TouchableOpacity style={[styles.successBtnOutline, {
                borderColor: '#0088FF'
              }]} activeOpacity={0.7} onPress={() => {
                setShowSuccessModal(false);
                router.push('/home');
              }}><Text style={styles.successBtnOutlineText}>{t('navHome')}</Text></TouchableOpacity><TouchableOpacity style={styles.successBtnSolid} activeOpacity={0.8} onPress={() => {
                setShowSuccessModal(false);
                router.push('/contract');
              }}><Text style={styles.successBtnSolidText}>{t('goToContracts')}</Text></TouchableOpacity></View></View></View></Modal></ScreenTransitionWrapper></SafeAreaView>;
}

// ==========================================
// ĐỊNH NGHĨA BẢNG KIỂU DÁNG (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: 0,
    ...Platform.select({
      web: {
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }
    })
  },
  // Toast thông báo lỗi màu đỏ nổi bên trong khung app
  toastErrorBanner: {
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
    backgroundColor: '#EF4444',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 8
  },
  toastErrorText: {
    flex: 1,
    color: '#FFFFFF',
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 18
  },
  headerBar: {
    paddingTop: 58,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center'
  },
  headerRightSpacer: {
    width: 40
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14
  },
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
  packageSummaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  packageLogoBox: {
    width: 76,
    height: 76,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8
  },
  packageLogoImage: {
    width: '100%',
    height: '100%'
  },
  packageDetailsCol: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center'
  },
  packageNameText: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 4
  },
  packagePriceHighlight: {
    color: '#0088FF',
    fontSize: 20,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 6
  },
  packageTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1
  },
  packageTypeBadgeText: {
    color: '#0088FF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  settingItemLabel: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 8
  },
  selectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1
  },
  selectorBoxText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  smallLogoIcon: {
    width: 28,
    height: 28,
    marginRight: 10
  },
  settingItemNote: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    marginTop: 6,
    paddingHorizontal: 2
  },
  cardHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  cardDivider: {
    height: 1,
    marginVertical: 14
  },
  paymentSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6
  },
  paymentSummaryLabel: {
    fontSize: 14.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  paymentSummaryLabelBold: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  paymentSummaryValue: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  paymentSummaryValueHighlight: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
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
  bottomPriceCol: {
    justifyContent: 'center'
  },
  bottomPriceLabel: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 2
  },
  bottomPriceValue: {
    color: '#0088FF',
    fontSize: 20,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  floatingActionBtn: {
    backgroundColor: '#0088FF',
    borderRadius: 999,
    paddingHorizontal: 24,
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
  floatingActionBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    letterSpacing: 0.5
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  modalBackdropDismiss: {
    flex: 1
  },
  bottomSheetContainerLarge: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    maxHeight: '80%',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: -4
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 25
  },
  bottomSheetContainerMedium: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: -4
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 25
  },
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0088FF',
    alignSelf: 'center',
    marginBottom: 16
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center',
    marginBottom: 16
  },
  searchBoxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14
  },
  searchBoxInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONT_REGULAR,
    paddingVertical: 2
  },
  branchesListScroll: {
    maxHeight: 360
  },
  branchListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderRadius: 12
  },
  branchItemTextCol: {
    flex: 1
  },
  branchItemName: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    marginBottom: 3
  },
  branchItemPhone: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    marginBottom: 2
  },
  branchItemAddress: {
    fontSize: 12.5,
    fontWeight: '400',
    fontFamily: FONT_REGULAR
  },
  // Banner thông báo lỗi trong Bottom Sheet
  sheetErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 14
  },
  sheetErrorText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  noDiscountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderRadius: 10,
    marginBottom: 8
  },
  noDiscountLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  discountOptionText: {
    color: '#0088FF',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  vouchersSheetScroll: {
    maxHeight: 360
  },
  // Thẻ voucher bên trong Bottom Sheet
  sheetVoucherCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    marginBottom: 10
  },
  sheetVoucherContentRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  sheetVoucherIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  sheetVoucherTextCol: {
    flex: 1
  },
  sheetVoucherTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap'
  },
  sheetVoucherCodeBadge: {
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 8
  },
  sheetVoucherCodeText: {
    color: '#0088FF',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  sheetVoucherTitle: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  sheetVoucherDesc: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FONT_REGULAR,
    marginBottom: 3
  },
  ineligibleWarningText: {
    fontSize: 11.5,
    color: '#EF4444',
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginTop: 2,
    marginBottom: 3
  },
  sheetVoucherExpiry: {
    fontSize: 11,
    fontFamily: FONT_REGULAR
  },
  sheetVoucherCheckCol: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  paymentOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 10
  },
  paymentOptionText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24
  },
  successModalBox: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 10
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 20
  },
  successIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16
  },
  successModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    textAlign: 'center',
    marginBottom: 8
  },
  successModalMessage: {
    fontSize: 14.5,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20
  },
  successButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12
  },
  successBtnOutline: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center'
  },
  successBtnOutlineText: {
    color: '#0088FF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  },
  successBtnSolid: {
    flex: 1,
    backgroundColor: '#0088FF',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  successBtnSolidText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONT_BOLD
  }
});
