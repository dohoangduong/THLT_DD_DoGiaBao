import React from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { useApp } from "../context/AppContext";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện, Ngôn ngữ và Hồ sơ hội viên
// 2. Cách code hoạt động: Truy cập các biến isDarkMode, currentLang, colors, t và userProfile từ React Context
// 1. Đây là code để nạp Wrapper chuyển cảnh mượt mà 60FPS cho màn hình con
// 2. Cách code hoạt động: Khởi tạo opacity 0 -> 1 và translateX 24 -> 0 trong 220ms chuẩn iOS
// 1. Đây là code để nạp các phông chữ Plus Jakarta Sans cao cấp
// 2. Cách code hoạt động: Nhập các trọng số phông từ gói @expo-google-fonts/plus-jakarta-sans
// 1. Đây là code để cấu hình font family cho từng nền tảng
// 2. Cách code hoạt động: Ưu tiên Plus Jakarta Sans và fallback tương thích cao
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

// 1. Đây là code component Màn hình Chi tiết Tài khoản (/account-detail)
// 2. Cách code hoạt động: Hiển thị đầy đủ thông tin hội viên, thông tin liên hệ, chi nhánh và chỉ số cơ thể đồng bộ từ Context; cung cấp nút điều hướng sang màn hình Cập nhật thông tin (/update-profile)
export default function AccountDetailScreen() {
  // 1. Đây là code để nạp font chữ Plus Jakarta Sans
  // 2. Cách code hoạt động: useFonts tải bất đồng bộ các phông chữ
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code để lấy trạng thái giao diện, ngôn ngữ, hồ sơ người dùng và hàm dịch giới tính từ Context
  // 2. Cách code hoạt động: Tự động cập nhật khi người dùng chỉnh sửa hồ sơ tại /update-profile và tự động dịch Giới tính (Nữ <-> Female) theo currentLang
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    userProfile,
    getGenderDisplay
  } = useApp();

  // 1. Đây là code xử lý sự kiện bấm nút quay lại
  // 2. Cách code hoạt động: Điều hướng người dùng trở về màn hình Menu Tài khoản (/account)
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/account');
    }
  };

  // 1. Đây là code xử lý sự kiện bấm nút Cập nhật thông tin
  // 2. Cách code hoạt động: Chuyển hướng sang màn hình /update-profile để chỉnh sửa thông tin cá nhân
  const handleGoToUpdate = () => {
    router.push('/update-profile');
  };
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: colors.screenBg
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.screenBg} /><ScreenTransitionWrapper type="sub"><View style={[styles.fixedHeader, {
        backgroundColor: colors.cardBg,
        borderBottomColor: colors.divider
      }]}><TouchableOpacity style={styles.backButton} onPress={handleGoBack} activeOpacity={0.7} hitSlop={{
          top: 12,
          bottom: 12,
          left: 12,
          right: 12
        }}><Ionicons name="chevron-back" size={24} color={colors.textPrimary} /></TouchableOpacity><Text style={[styles.headerTitle, {
          color: colors.textPrimary
        }]}>{t('accountDetailTitle') || 'Tài khoản'}</Text><View style={styles.headerRightPlaceholder} /></View><ScrollView style={[styles.scrollView, {
        backgroundColor: colors.screenBg
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><View style={styles.profileBannerRow}><View style={styles.profileAvatarColumn}><View style={[styles.largeAvatarCircle, {
              backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
              borderColor: isDarkMode ? '#334155' : '#E5E7EB'
            }]}>{userProfile?.avatar || userProfile?.avatarUri ? <Image source={{
                uri: userProfile.avatar || userProfile.avatarUri
              }} style={styles.largeAvatarImage} resizeMode="cover" /> : <Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.largeAvatarLogo, isDarkMode && {
                filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.45))'
              }]} resizeMode="contain" />}</View><TouchableOpacity style={styles.updatePillBtn} activeOpacity={0.8} onPress={handleGoToUpdate}><Ionicons name="create-outline" size={14} color="#FFFFFF" style={styles.updatePillIcon} /><Text style={styles.updatePillText}>{t('updateInfoBtn') || 'Cập nhật thông tin'}</Text></TouchableOpacity></View><View style={styles.profileMetaColumn}><Text style={[styles.profileMetaName, {
              color: colors.textPrimary
            }]}>{userProfile?.fullName || 'NGUYỄN NGỌC LIÊN'}</Text><View style={styles.phoneRow}><Ionicons name="call-outline" size={16} color="#0088FF" style={styles.phoneIcon} /><Text style={[styles.phoneText, {
                color: colors.textPrimary
              }]}>{(currentLang === 'en' ? 'Phone number: ' : 'Số điện thoại: ') + (userProfile?.phoneNumber || '0355670212')}</Text></View></View></View><View style={[styles.detailCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder
        }]}><View style={styles.twoColumnRow}><View style={styles.halfColumn}><View style={styles.labelGroup}><Ionicons name="information-circle-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('memberIdLabel') || 'Mã hội viên'}</Text></View><Text style={[styles.fieldValue, {
                color: colors.textPrimary
              }]}>{userProfile?.memberId || 'WTDCC00197642'}</Text></View><View style={styles.halfColumn}><View style={styles.labelGroup}><Ionicons name="call-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('phoneNumberLabel') || 'Số điện thoại'}</Text></View><Text style={[styles.fieldValue, {
                color: colors.textPrimary
              }]}>{userProfile?.phoneNumber || '0355670212'}</Text></View></View><View style={styles.fullWidthRow}><View style={styles.labelGroup}><Ionicons name="mail-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('emailLabel') || 'Email'}</Text></View><Text style={[styles.fieldValue, {
              color: userProfile?.email ? colors.textPrimary : '#94A3B8'
            }]}>{userProfile?.email || t('noInformation') || 'Chưa có thông tin'}</Text></View><View style={styles.fullWidthRow}><View style={styles.labelGroup}><Ionicons name="location-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('addressLabel') || 'Địa chỉ'}</Text></View><Text style={[styles.fieldValue, {
              color: userProfile?.address ? colors.textPrimary : '#94A3B8'
            }]}>{userProfile?.address || t('noInformation') || 'Chưa có thông tin'}</Text></View><View style={styles.fullWidthRow}><View style={styles.labelGroup}><Ionicons name="business-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('branchLabel') || 'Chi nhánh'}</Text></View><Text style={[styles.fieldValue, {
              color: colors.textPrimary
            }]}>{userProfile?.branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12'}</Text></View></View><View style={[styles.detailCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder,
          marginTop: 14,
          marginBottom: 40
        }]}><View style={styles.twoColumnRow}><View style={styles.halfColumn}><View style={styles.labelGroup}><Ionicons name="person-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('genderLabel') || 'Giới tính'}</Text></View><Text style={[styles.fieldValue, {
                color: colors.textPrimary
              }]}>{getGenderDisplay(userProfile?.gender, currentLang)}</Text></View><View style={styles.halfColumn}><View style={styles.labelGroup}><Ionicons name="calendar-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('birthDateLabel') || 'Ngày sinh'}</Text></View><Text style={[styles.fieldValue, {
                color: userProfile?.birthDate ? colors.textPrimary : '#94A3B8'
              }]}>{userProfile?.birthDate || t('noInformation') || 'Chưa có thông tin'}</Text></View></View><View style={[styles.twoColumnRow, {
            marginTop: 16
          }]}><View style={styles.halfColumn}><View style={styles.labelGroup}><Ionicons name="swap-vertical-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('heightLabel') || 'Chiều cao (cm)'}</Text></View><Text style={[styles.fieldValue, {
                color: colors.textPrimary
              }]}>{userProfile?.height ?? '0'}</Text></View><View style={styles.halfColumn}><View style={styles.labelGroup}><Ionicons name="barbell-outline" size={18} color="#0088FF" style={styles.fieldIcon} /><Text style={styles.fieldLabel}>{t('weightLabel') || 'Cân nặng (kg)'}</Text></View><Text style={[styles.fieldValue, {
                color: colors.textPrimary
              }]}>{userProfile?.weight ?? '0'}</Text></View></View></View></ScrollView></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code định nghĩa bảng kiểu dáng StyleSheet cho Màn hình Chi tiết Tài khoản
// 2. Cách code hoạt động: Sử dụng các thuộc tính kiểu dáng tương thích 100% chuẩn React Native, tuân thủ quy tắc paddingTop: 56px tránh camera Dynamic Island và không dùng shorthand background
const styles = StyleSheet.create({
  // 1. Đây là style cho SafeAreaView toàn trang
  // 2. Cách code hoạt động: flex: 1, chiếm trọn màn hình
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F4F7'
  },
  // 1. Đây là style cho Header cố định trên cùng
  // 2. Cách code hoạt động: paddingTop: 56px tránh Dynamic Island, flexDirection: 'row' căn đều nút back và tiêu đề
  fixedHeader: {
    paddingTop: Platform.select({
      web: 56,
      android: StatusBar.currentHeight || 56,
      default: 56
    }),
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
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
  // 1. Đây là style cho nút quay về hình mũi tên
  // 2. Cách code hoạt động: width: 36px, height: 36px, canh giữa icon chevron-back
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  // 1. Đây là style cho tiêu đề màn hình ở chính giữa
  // 2. Cách code hoạt động: fontSize: 18px, fontWeight: '600', căn giữa
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center'
  },
  // 1. Đây là style cho khoảng đệm bên phải để cân bằng với nút back
  // 2. Cách code hoạt động: width: 36px giữ tiêu đề nằm chính xác ở tâm
  headerRightPlaceholder: {
    width: 36
  },
  // 1. Đây là style cho ScrollView cuộn trang
  // 2. Cách code hoạt động: flex: 1 chiếm toàn màn hình
  scrollView: {
    flex: 1,
    backgroundColor: '#F2F4F7'
  },
  // 1. Đây là style cho nội dung bên trong ScrollView
  // 2. Cách code hoạt động: paddingTop: 10px, paddingBottom: 36px
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 36
  },
  // 1. Đây là style cho hàng Banner hồ sơ người dùng
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16px, marginTop: 10px, marginBottom: 16px
  profileBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 16
  },
  // 1. Đây là style cho cột trái chứa Avatar và nút Cập nhật
  // 2. Cách code hoạt động: alignItems: 'center' căn giữa nút pill bên dưới vòng tròn avatar
  profileAvatarColumn: {
    alignItems: 'center'
  },
  // 1. Đây là style cho khung tròn avatar lớn 92x92
  // 2. Cách code hoạt động: width: 92, height: 92, borderRadius: 46, viền xám nhạt #E5E7EB, nền trắng
  largeAvatarCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  // 1. Đây là style cho ảnh đại diện thật của người dùng trong avatar lớn
  // 2. Cách code hoạt động: width: 92, height: 92, borderRadius: 46
  largeAvatarImage: {
    width: 92,
    height: 92,
    borderRadius: 46
  },
  // 1. Đây là style cho logo GS GAYS STATION trong avatar lớn khi chưa có ảnh
  // 2. Cách code hoạt động: width: 64, height: 64, resizeMode: 'contain'
  largeAvatarLogo: {
    width: 64,
    height: 64
  },
  // 1. Đây là style cho nút hình viên thuốc "Cập nhật thông tin"
  // 2. Cách code hoạt động: backgroundColor: '#2196F3', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5, marginTop: 8
  updatePillBtn: {
    backgroundColor: '#2196F3',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  // 1. Đây là style cho icon bút trong nút viên thuốc
  // 2. Cách code hoạt động: marginRight: 4px tạo khoảng cách với chữ
  updatePillIcon: {
    marginRight: 4
  },
  // 1. Đây là style cho chữ "Cập nhật thông tin" trong nút viên thuốc
  // 2. Cách code hoạt động: color: '#FFFFFF', fontSize: 12px, fontWeight: '500'
  updatePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM
  },
  // 1. Đây là style cho cột thông tin hội viên bên phải
  // 2. Cách code hoạt động: flex: 1, marginLeft: 18px
  profileMetaColumn: {
    flex: 1,
    marginLeft: 18,
    justifyContent: 'center'
  },
  // 1. Đây là style cho họ tên hội viên
  // 2. Cách code hoạt động: fontSize: 18px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  profileMetaName: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827'
  },
  // 1. Đây là style cho dòng số điện thoại
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', marginTop: 10px
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10
  },
  // 1. Đây là style cho icon điện thoại có sóng
  // 2. Cách code hoạt động: marginRight: 6px
  phoneIcon: {
    marginRight: 6
  },
  // 1. Đây là style cho chữ số điện thoại
  // 2. Cách code hoạt động: fontSize: 14px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  phoneText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827'
  },
  // 1. Đây là style cho các Thẻ thông tin chi tiết (Card 1 & Card 2)
  // 2. Cách code hoạt động: backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, đổ bóng nhẹ
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 2
        },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3
      }
    })
  },
  // 1. Đây là style cho hàng chia 2 cột ngang
  // 2. Cách code hoạt động: flexDirection: 'row', justifyContent: 'space-between'
  twoColumnRow: {
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  // 1. Đây là style cho mỗi nửa cột trong hàng chia 2 cột
  // 2. Cách code hoạt động: flex: 1 chia đều không gian
  halfColumn: {
    flex: 1
  },
  // 1. Đây là style cho cụm icon và nhãn trường thông tin
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', marginBottom: 4px
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  // 1. Đây là style cho icon màu xanh dương của từng trường
  // 2. Cách code hoạt động: marginRight: 6px tạo lề với nhãn
  fieldIcon: {
    marginRight: 6
  },
  // 1. Đây là style cho nhãn tên trường thông tin
  // 2. Cách code hoạt động: fontSize: 13px, color: '#6B7280'
  fieldLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là style cho giá trị của trường thông tin
  // 2. Cách code hoạt động: fontSize: 15px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  fieldValue: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827'
  },
  // 1. Đây là style cho dòng thông tin chiếm trọn chiều ngang
  // 2. Cách code hoạt động: marginTop: 16px tạo khoảng cách đều đặn giữa các dòng
  fullWidthRow: {
    marginTop: 16
  }
});
