import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Modal, Platform } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { useApp } from "../context/AppContext";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() đồng bộ với toàn hệ thống ứng dụng
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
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
export default function ContractDetailScreen() {
  // 1. Đây là code để nạp phông chữ Plus Jakarta Sans bất đồng bộ
  // 2. Cách code hoạt động: Sử dụng hook useFonts từ Expo Google Fonts; khi font đã tải xong màn hình sẽ render chuẩn typography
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
  // 2. Cách code hoạt động: Tự động cập nhật màu sắc Dark/Light và dịch thuật ngữ đồng bộ với toàn hệ thống ứng dụng
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    mockDb,
    userProfile
  } = useApp();
  const params = useLocalSearchParams();

  // Đây là code để lấy thông tin hợp đồng và hội viên trực tiếp từ MySQL theo mã hoặc ID truyền vào
  // Cách code hoạt động: Tìm kiếm hợp đồng khớp params.id hoặc params.code trong mockDb.contracts; định dạng lại đơn giá dấu chấm
  const formatPriceDot = val => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return '320.000';
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };
  const contractsList = Array.isArray(mockDb?.contracts) ? mockDb.contracts : [];
  const activeContract = contractsList.find(c => (params?.id && String(c.id) === String(params.id)) || (params?.code && c.code === params.code)) || contractsList[0] || {};
  const memberCode = userProfile?.memberCode || 'WTDCC00197642';
  const memberFullName = (userProfile?.name || 'NGUYỄN NGỌC LIÊN').toUpperCase();
  const memberPhone = userProfile?.phone || '0355670212';
  const contractCode = activeContract.code || 'WTKM-05102026-5092';
  const isPtContract = activeContract.type === 'DICH_VU';
  const packageNameDisplay = currentLang === 'en'
    ? (String(activeContract.packageName || '').toLowerCase().includes('1 tháng') ? '1 Month Package' : (activeContract.packageName || '1 Month Package'))
    : (activeContract.packageName || 'Gói 1 tháng');
  const branchDisplay = activeContract.branch || (currentLang === 'en' ? 'Gays Station 342 To Ky Tan Chanh Hiep District 12' : 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12');
  const unitPriceText = formatPriceDot(activeContract.price);
  const totalAmountText = formatPriceDot(activeContract.totalAmount ?? activeContract.price);
  const durationLabel = isPtContract
    ? `${activeContract.totalSessions || activeContract.durationDays || 3} ${currentLang === 'en' ? 'sessions' : 'buổi'}`
    : `${activeContract.durationDays || 31} ${currentLang === 'en' ? 'days' : 'ngày'}`;
  const startDateText = activeContract.startDate || '05/10/2026';
  const endDateText = activeContract.endDate || '05/11/2026';
  const workedDaysVal = activeContract.workedDays ?? (isPtContract ? 1 : 8);
  const remainingDaysVal = activeContract.remainingDays ?? (isPtContract ? 2 : 11);
  const workedText = `${workedDaysVal} ${currentLang === 'en' ? (isPtContract ? 'sessions' : 'days') : (isPtContract ? 'buổi' : 'ngày')}`;
  const remainingText = `${remainingDaysVal} ${currentLang === 'en' ? (isPtContract ? 'sessions' : 'days') : (isPtContract ? 'buổi' : 'ngày')}`;

  // 1. Đây là code để quản lý trạng thái ẩn/hiện Modal xem bản điều khoản hợp đồng điện tử
  // 2. Cách code hoạt động: Khi người dùng bấm vào nút 'Xem hợp đồng' (View Contract), state showContractModal sẽ chuyển sang true để mở hộp thoại pop-up
  const [showContractModal, setShowContractModal] = useState(false);

  // 1. Đây là code để xử lý điều hướng an toàn khi người dùng bấm vào nút quay lại (<)
  // 2. Cách code hoạt động: Kiểm tra router.canGoBack(); nếu có lịch sử điều hướng thì gọi router.back(); nếu không thì chuyển hướng về /home
  const handleSafeGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  // 1. Đây là code để xử lý điều hướng khi người dùng bấm vào nút 'Gia hạn' trên Header
  // 2. Cách code hoạt động: Điều hướng người dùng sang màn hình Tìm kiếm gói tập (/search) giống hệt hành vi trong video
  const handleRenewPress = () => {
    router.push('/search');
  };

  // 1. Đây là code để thiết lập màu nền và màu chữ thích ứng linh hoạt theo Theme Sáng / Tối
  // 2. Cách code hoạt động: Light Mode dùng nền xám sáng #F5F6F8 và thẻ trắng #FFFFFF; Dark Mode dùng nền #121212 và thẻ xám đen #1E1E1E
  const screenBgColor = isDarkMode ? '#121212' : '#F5F6F8';
  const cardBgColor = isDarkMode ? '#1E1E1E' : '#FFFFFF';
  const cardBorderColor = isDarkMode ? '#2E3542' : '#F0F2F5';
  const textTitleColor = isDarkMode ? '#F8FAFC' : '#111827';
  const labelColor = isDarkMode ? '#94A3B8' : '#4B5563';
  const dividerBgColor = isDarkMode ? '#2D3748' : '#F3F4F6';
  const greenHighlightColor = '#16A34A';
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: screenBgColor
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent /><ScreenTransitionWrapper type="sub"><View style={[styles.fixedHeader, {
        backgroundColor: screenBgColor
      }]}><View style={styles.headerLeftGroup}><TouchableOpacity onPress={handleSafeGoBack} activeOpacity={0.7} hitSlop={{
            top: 14,
            bottom: 14,
            left: 14,
            right: 14
          }} style={styles.backButton}><Ionicons name="chevron-back" size={24} color={textTitleColor} /></TouchableOpacity><Text style={[styles.headerTitleText, {
            color: textTitleColor
          }]}>{currentLang === 'en' ? 'Contract' : 'Hợp đồng'}</Text></View><TouchableOpacity onPress={handleRenewPress} activeOpacity={0.75} style={[styles.renewButton, {
          backgroundColor: isDarkMode ? '#262626' : '#FFFFFF',
          borderColor: isDarkMode ? '#525252' : '#9CA3AF'
        }]}><Text style={[styles.renewButtonText, {
            color: isDarkMode ? '#FFFFFF' : '#111827'
          }]}>{currentLang === 'en' ? 'Renew' : 'Gia hạn'}</Text></TouchableOpacity></View><ScrollView style={[styles.scrollView, {
        backgroundColor: screenBgColor
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><View style={[styles.cardContainer, {
          backgroundColor: cardBgColor,
          borderColor: cardBorderColor
        }]}><View style={styles.cardHeaderRow}><Ionicons name="person-circle-outline" size={24} color="#0088FF" style={styles.cardHeaderIcon} /><Text style={[styles.cardHeaderTitle, {
              color: textTitleColor
            }]}>{currentLang === 'en' ? 'Member Information' : 'Thông tin hội viên'}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Member ID' : 'Mã hội viên'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{memberCode}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Full Name' : 'Họ và tên'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{memberFullName}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Phone Number' : 'Số điện thoại'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{memberPhone}</Text></View></View><View style={[styles.cardContainer, styles.cardSpacingTop, {
          backgroundColor: cardBgColor,
          borderColor: cardBorderColor
        }]}><View style={styles.cardHeaderRow}><Ionicons name="document-text-outline" size={22} color="#0088FF" style={styles.cardHeaderIcon} /><Text style={[styles.cardHeaderTitle, {
              color: textTitleColor
            }]}>{currentLang === 'en' ? 'Contract Information' : 'Thông tin hợp đồng'}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Online Contract' : 'Hợp đồng trực tuyến'}</Text><TouchableOpacity activeOpacity={0.75} onPress={() => setShowContractModal(true)} style={[styles.viewContractPill, {
              borderColor: isDarkMode ? '#6B7280' : '#6B7280',
              backgroundColor: isDarkMode ? '#2A2D35' : '#FFFFFF'
            }]}><Text style={[styles.viewContractPillText, {
                color: textTitleColor
              }]}>{currentLang === 'en' ? 'View Contract' : 'Xem hợp đồng'}</Text></TouchableOpacity></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Contract Code' : 'Mã hợp đồng'}</Text><Text style={[styles.infoValue, {
              color: greenHighlightColor
            }]}>{contractCode}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Package' : 'Gói tập'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{packageNameDisplay}</Text></View><View style={styles.infoRowAddress}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Training Branch' : 'Chi nhánh tập luyện'}</Text><Text style={[styles.infoValueAddress, {
              color: greenHighlightColor
            }]} numberOfLines={2}>{branchDisplay}</Text></View><View style={styles.infoRowAddress}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Purchase Branch' : 'Chi nhánh mua gói'}</Text><Text style={[styles.infoValueAddress, {
              color: greenHighlightColor
            }]} numberOfLines={2}>{branchDisplay}</Text></View><View style={[styles.dividerLine, {
            backgroundColor: dividerBgColor
          }]} /><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Unit Price' : 'Đơn giá'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{unitPriceText}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Days/Sessions' : 'Số ngày/buổi'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{durationLabel}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Total Amount' : 'Tổng tiền'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{totalAmountText}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Status' : 'Trạng thái'}</Text><Text style={[styles.infoValue, {
              color: greenHighlightColor
            }]}>{currentLang === 'en' ? 'Activated' : 'Đã kích hoạt'}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Activated At' : 'Kích hoạt lúc'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{startDateText}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Start Date' : 'Ngày bắt đầu'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{startDateText}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Expiry Date' : 'Ngày hết hạn'}</Text><Text style={[styles.infoValue, {
              color: greenHighlightColor
            }]}>{endDateText}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Worked Out' : 'Đã tập'}</Text><Text style={[styles.infoValue, {
              color: textTitleColor
            }]}>{workedText}</Text></View><View style={styles.infoRow}><Text style={[styles.infoLabel, {
              color: labelColor
            }]}>{currentLang === 'en' ? 'Remaining Days' : 'Số ngày còn lại'}</Text><Text style={[styles.infoValue, {
              color: greenHighlightColor
            }]}>{remainingText}</Text></View></View></ScrollView><Modal visible={showContractModal} transparent animationType="fade" onRequestClose={() => setShowContractModal(false)}><View style={styles.modalOverlay}><View style={[styles.modalCard, {
            backgroundColor: cardBgColor,
            borderColor: cardBorderColor
          }]}><View style={styles.modalHeaderRow}><View style={styles.modalTitleGroup}><Ionicons name="shield-checkmark-outline" size={22} color="#0088FF" style={{
                  marginRight: 8
                }} /><Text style={[styles.modalTitleText, {
                  color: textTitleColor
                }]}>{currentLang === 'en' ? 'Electronic Contract Terms' : 'Điều khoản Hợp đồng Điện tử'}</Text></View><TouchableOpacity onPress={() => setShowContractModal(false)} activeOpacity={0.7} hitSlop={{
                top: 10,
                bottom: 10,
                left: 10,
                right: 10
              }}><Ionicons name="close" size={22} color={labelColor} /></TouchableOpacity></View><ScrollView style={styles.modalBodyScroll} showsVerticalScrollIndicator={false}><Text style={[styles.modalContractCodeText, {
                color: greenHighlightColor
              }]}>{currentLang === 'en' ? `Contract Code: ${contractCode}` : `Số HĐ: ${contractCode}`}</Text><Text style={[styles.modalParagraph, {
                color: textTitleColor
              }]}>{currentLang === 'en' ? `1. Parties: Gays Station Fitness Center and Member ${memberFullName} (ID: ${memberCode}).` : `1. Các bên ký kết: Trung tâm Thể hình Gays Station và Hội viên ${memberFullName} (Mã: ${memberCode}).`}</Text><Text style={[styles.modalParagraph, {
                color: textTitleColor
              }]}>{currentLang === 'en' ? `2. Service Package: ${packageNameDisplay} (${durationLabel}). Valid from ${startDateText} to ${endDateText} at branch ${branchDisplay}.` : `2. Gói dịch vụ: ${packageNameDisplay} (${durationLabel}). Thời hạn sử dụng từ ngày ${startDateText} đến hết ngày ${endDateText} tại chi nhánh ${branchDisplay}.`}</Text><Text style={[styles.modalParagraph, {
                color: textTitleColor
              }]}>{currentLang === 'en' ? '3. Member Rights & Responsibilities: Member is entitled to full gym amenities, locker facilities and coaching guidance during operating hours. Members agree to follow safety rules and club etiquette.' : '3. Quyền và nghĩa vụ: Hội viên được sử dụng toàn bộ trang thiết bị tập luyện, tủ đồ cá nhân và nhận sự hướng dẫn từ ban huấn luyện trong khung giờ mở cửa. Hội viên cam kết tuân thủ nội quy an toàn và văn hóa phòng tập.'}</Text><Text style={[styles.modalParagraph, {
                color: textTitleColor
              }]}>{currentLang === 'en' ? '4. Electronic Signature Confirmation: This contract is electronically signed and holds legal validity within the Gays Station management system.' : '4. Xác nhận điện tử: Hợp đồng được ký điện tử và lưu trữ bảo mật có giá trị chứng thực trên toàn hệ thống phòng tập Gays Station.'}</Text></ScrollView><TouchableOpacity onPress={() => setShowContractModal(false)} activeOpacity={0.8} style={styles.modalCloseButton}><Text style={styles.modalCloseButtonText}>{currentLang === 'en' ? 'Close' : 'Đóng'}</Text></TouchableOpacity></View></View></Modal></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code để định nghĩa toàn bộ Stylesheet cho màn hình Chi tiết Hợp đồng
// 2. Cách code hoạt động: Sử dụng StyleSheet.create với thuộc tính backgroundColor chuẩn, 
//    áp dụng fontWeight: '600' cho tiêu đề và giá trị, fontWeight: '400' cho nhãn xám #4B5563, bo góc 18px và đổ bóng nổi khối
const styles = StyleSheet.create({
  // 1. Đây là code để định dạng khung SafeAreaView toàn màn hình
  // 2. Cách code hoạt động: flex: 1 giúp chiếm trọn diện tích hiển thị trên điện thoại
  safeArea: {
    flex: 1
  },
  // 1. Đây là code để định dạng thanh Header cố định trên cùng
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', paddingTop: 56 chống Dynamic Island trên iPhone 14 Pro Max
  fixedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 12
  },
  // 1. Đây là code để định dạng cụm bên trái của Header (Nút quay lại + Tiêu đề Hợp đồng)
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', gap: 8 giúp nút < và chữ 'Hợp đồng' đứng sát nhau hài hòa
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  // 1. Đây là code để định dạng nút mũi tên quay lại (<)
  // 2. Cách code hoạt động: Canh giữa icon, vùng bấm thoải mái
  backButton: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2
  },
  // 1. Đây là code để định dạng tiêu đề trang 'Hợp đồng' (Contract)
  // 2. Cách code hoạt động: Cỡ chữ 18px, fontWeight: '600' (Semi-Bold) theo đúng quy chuẩn thiết kế
  headerTitleText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Đây là code để định dạng nút 'Gia hạn' hình viên thuốc bên phải Header
  // 2. Cách code hoạt động: paddingHorizontal: 14, paddingVertical: 6, borderRadius: 18, borderWidth: 1, borderColor: '#9CA3AF'
  renewButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là code để định dạng chữ 'Gia hạn' bên trong nút viên thuốc
  // 2. Cách code hoạt động: Cỡ chữ 13.5px, fontWeight: '500' (Medium), màu chữ tương phản rõ nét
  renewButtonText: {
    fontSize: 13.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Đây là code để định dạng khung cuộn ScrollView
  // 2. Cách code hoạt động: flex: 1 cho phép cuộn toàn bộ nội dung hai thẻ thông tin
  scrollView: {
    flex: 1
  },
  // 1. Đây là code để định dạng nội dung bên trong ScrollView
  // 2. Cách code hoạt động: paddingHorizontal: 16, paddingBottom: 40 tạo khoảng đệm lề thoáng đãng
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    paddingTop: 8
  },
  // 1. Đây là code để định dạng khung thẻ trắng đổ bóng nổi khối
  // 2. Cách code hoạt động: borderRadius: 18, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4
  cardContainer: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4
  },
  // 1. Đây là code để tạo khoảng cách phía trên thẻ thứ 2
  // 2. Cách code hoạt động: marginTop: 16 tách rời Thẻ 1 và Thẻ 2
  cardSpacingTop: {
    marginTop: 16
  },
  // 1. Đây là code để định dạng hàng tiêu đề của mỗi thẻ
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', marginBottom: 14 tạo bố cục chuẩn
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14
  },
  // 1. Đây là code để định dạng icon ở đầu tiêu đề mỗi thẻ
  // 2. Cách code hoạt động: marginRight: 8 tạo khoảng cách giữa icon và tiêu đề
  cardHeaderIcon: {
    marginRight: 8
  },
  // 1. Đây là code để định dạng chữ tiêu đề thẻ ('Thông tin hội viên', 'Thông tin hợp đồng')
  // 2. Cách code hoạt động: Cỡ chữ 16.5px, fontWeight: '600' (Semi-Bold) sắc nét
  cardHeaderTitle: {
    fontSize: 16.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  },
  // 1. Đây là code để định dạng mỗi hàng thông tin trong thẻ
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7
  },
  // 1. Đây là code để định dạng hàng thông tin địa chỉ chi nhánh dài 2 dòng
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: 7
  infoRowAddress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 7
  },
  // 1. Đây là code để định dạng nhãn bên trái mỗi dòng thông tin
  // 2. Cách code hoạt động: fontWeight: '400' (Regular), màu xám #4B5563, cỡ chữ 14.5px
  infoLabel: {
    fontSize: 14.5,
    fontWeight: '400',
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là code để định dạng giá trị bên phải mỗi dòng thông tin
  // 2. Cách code hoạt động: fontWeight: '600' (Semi-Bold), cỡ chữ 14.5px
  infoValue: {
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'right'
  },
  // 1. Đây là code để định dạng địa chỉ chi nhánh tập luyện và mua gói (căn phải, tối đa 2 dòng)
  // 2. Cách code hoạt động: flex: 1, marginLeft: 16, textAlign: 'right', fontWeight: '600', lineHeight: 20
  infoValueAddress: {
    flex: 1,
    marginLeft: 16,
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'right',
    lineHeight: 20
  },
  // 1. Đây là code để định dạng nút viên thuốc 'Xem hợp đồng'
  // 2. Cách code hoạt động: borderWidth: 1, borderColor: '#6B7280', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4
  viewContractPill: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là code để định dạng chữ 'Xem hợp đồng' bên trong nút viên thuốc
  // 2. Cách code hoạt động: Cỡ chữ 13px, fontWeight: '500'
  viewContractPillText: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Đây là code để định dạng đường kẻ ngang phân cách mảnh trong Thẻ 2
  // 2. Cách code hoạt động: height: 1, marginVertical: 8 tạo đường phân tách tinh tế
  dividerLine: {
    height: 1,
    marginVertical: 8
  },
  // 1. Đây là code để định dạng lớp phủ nền tối mờ của Modal
  // 2. Cách code hoạt động: position absolute che kín màn hình với nền rgba(0,0,0,0.55), căn giữa hộp thoại
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20
  },
  // 1. Đây là code để định dạng khung hộp thoại Modal điều khoản
  // 2. Cách code hoạt động: Bo góc 20px, padding 20px, chiều rộng tối đa 420px, có đổ bóng nổi bật
  modalCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8
  },
  // 1. Đây là code để định dạng hàng tiêu đề của Modal
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  // 1. Đây là code để định dạng cụm icon và tiêu đề của Modal
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', flex: 1
  modalTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  // 1. Đây là code để định dạng chữ tiêu đề Modal
  // 2. Cách code hoạt động: Cỡ chữ 16.5px, fontWeight: '600' (Semi-Bold)
  modalTitleText: {
    fontSize: 16.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    flex: 1
  },
  // 1. Đây là code để định dạng vùng cuộn văn bản điều khoản trong Modal
  // 2. Cách code hoạt động: Giới hạn chiều cao cuộn, margin dưới 16px
  modalBodyScroll: {
    maxHeight: 320,
    marginBottom: 16
  },
  // 1. Đây là code để định dạng mã hợp đồng nổi bật trong Modal
  // 2. Cách code hoạt động: Màu xanh lá cây, fontWeight: '600', marginBottom: 12
  modalContractCodeText: {
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 12
  },
  // 1. Đây là code để định dạng từng đoạn văn bản điều khoản trong Modal
  // 2. Cách code hoạt động: Cỡ chữ 13.5px, lineHeight: 20, marginBottom: 10
  modalParagraph: {
    fontSize: 13.5,
    lineHeight: 20,
    marginBottom: 10,
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là code để định dạng nút 'Đóng' ở đáy Modal
  // 2. Cách code hoạt động: Nền màu xanh dương #0088FF, bo góc 14px, paddingVertical: 12, căn giữa hoàn hảo
  modalCloseButton: {
    backgroundColor: '#0088FF',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // 1. Đây là code để định dạng chữ 'Đóng' bên trong nút đóng Modal
  // 2. Cách code hoạt động: Chữ trắng tinh #FFFFFF, fontWeight: '600', cỡ 15px
  modalCloseButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  }
});
