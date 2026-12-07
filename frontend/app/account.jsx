import React, { useEffect } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from "react-native";
import ScalePressable from "../components/ScalePressable";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { usePathname, router } from "expo-router";
import { useApp } from "../context/AppContext";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, toggleTheme, currentLang, toggleLang, colors và hàm dịch t()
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
export default function AccountScreen() {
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

  // ==========================================
  // KHAI BÁO CÁC BIẾN TRẠNG THÁI (STATE)
  // ==========================================

  // 1. Đây là code để xác định tab đang kích hoạt (active) trên thanh Bottom Navigation Bar
  // 2. Cách code hoạt động: Sử dụng pathname từ usePathname(), tại màn hình /account bắt buộc tab thứ 5 'account' (Tài khoản) luôn sáng xanh #0088FF, 4 tab còn lại màu xám dịu Inactive, loại bỏ hoàn toàn việc thay đổi state nội bộ gây lệch tab
  const pathname = usePathname();
  const activeTab = 'account';

  // 1. Đây là code để kết nối trạng thái Giao diện (Sáng/Tối), Ngôn ngữ (VI/EN), Hồ sơ hội viên và hàm logout từ AppContext
  // 2. Cách code hoạt động: Đồng bộ 2 chiều với localStorage, cho phép hiển thị tức thì ảnh đại diện, tên, số điện thoại, điểm số và quản lý phiên đăng xuất
  const {
    isDarkMode,
    toggleTheme,
    currentLang,
    toggleLang,
    colors,
    t,
    userProfile,
    unreadNotificationCount,
    logout
  } = useApp();

  // 1. Đây là code để xử lý sự kiện bấm nút Đăng xuất
  // 2. Cách code hoạt động: Gọi hàm logout() từ AppContext để xóa phiên đăng nhập (isLoggedIn = false) và dùng router.replace('/login') đưa người dùng về lại màn hình Đăng nhập
  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  // 1. Đây là code để xử lý sự kiện bấm nút Xóa tài khoản
  // 2. Cách code hoạt động: Gọi hàm logout() để xóa phiên đăng nhập và điều hướng người dùng về lại màn hình /login
  const handleDeleteAccount = () => {
    logout();
    router.replace('/login');
  };
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: colors.screenBg
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.screenBg} /><ScreenTransitionWrapper type="tab"><ScrollView style={[styles.scrollView, {
        backgroundColor: colors.screenBg
      }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><TouchableOpacity style={[styles.profileCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder
        }]} activeOpacity={0.8} onPress={() => router.push('/account-detail')}><View style={[styles.avatarCircle, {
            backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
            borderColor: isDarkMode ? '#334155' : '#E5E7EB'
          }]}>{userProfile?.avatar || userProfile?.avatarUri ? <Image source={{
              uri: userProfile.avatar || userProfile.avatarUri
            }} style={styles.avatarUserImage} resizeMode="cover" /> : <Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.avatarLogoImage, isDarkMode && {
              filter: 'drop-shadow(0 2px 8px rgba(0, 136, 255, 0.45))'
            }]} resizeMode="contain" />}</View><View style={styles.profileInfoColumn}><Text style={[styles.profileNameText, {
              color: colors.textPrimary
            }]}>{userProfile?.fullName || t('memberName')}</Text><Text style={[styles.profilePhoneText, {
              color: isDarkMode ? '#94A3B8' : '#4B5563'
            }]}>{userProfile?.phoneNumber || '0355670212'}</Text><Text style={[styles.profilePointsText, {
              color: isDarkMode ? '#94A3B8' : '#4B5563'
            }]}>{currentLang === 'en' ? `Points: ${userProfile?.points ?? 4}` : `Điểm: ${userProfile?.points ?? 4}`}</Text></View></TouchableOpacity><View style={[styles.actionCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder
        }]}><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/booking')}><View style={styles.actionLeftGroup}><Ionicons name="calendar-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('booking')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/community-classes')}><View style={styles.actionLeftGroup}><Ionicons name="layers-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('communityClasses')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/joined-classes')}><View style={styles.actionLeftGroup}><Ionicons name="book-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('joinedClasses')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/vouchers')}><View style={styles.actionLeftGroup}><Ionicons name="ticket-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('vouchers')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/checkin-history')}><View style={styles.actionLeftGroup}><Ionicons name="bookmark-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('memberCheckinHistory')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/service-history')}><View style={styles.actionLeftGroup}><Ionicons name="accessibility-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('serviceCheckinHistory')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity></View><View style={[styles.actionCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder
        }]}><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/account-detail')}><View style={styles.actionLeftGroup}><Ionicons name="person-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('account')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={() => router.push('/change-password')}><View style={styles.actionLeftGroup}><Ionicons name="lock-closed-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('changePassword')}</Text></View><Ionicons name="chevron-forward" size={19} color="#0088FF" /></TouchableOpacity><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><View style={styles.actionRow}><View style={styles.actionLeftGroup}><Ionicons name="sparkles-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('appearance')}</Text></View><TouchableOpacity style={[styles.togglePillTrack, {
              backgroundColor: isDarkMode ? '#334155' : '#CBD5E1'
            }]} onPress={toggleTheme} activeOpacity={0.85}><View style={[styles.toggleThumb, {
                transform: [{
                  translateX: isDarkMode ? 34 : 0
                }]
              }]} /><View style={styles.toggleSlotsRow}><View style={styles.toggleSlot}><Ionicons name="sunny" size={16} color={!isDarkMode ? '#0088FF' : '#94A3B8'} /></View><View style={styles.toggleSlot}><Ionicons name="moon" size={15} color={isDarkMode ? '#0088FF' : '#475569'} /></View></View></TouchableOpacity></View><View style={[styles.dividerLine, {
            backgroundColor: colors.divider
          }]} /><View style={styles.actionRow}><View style={styles.actionLeftGroup}><Ionicons name="language-outline" size={22} color="#0088FF" style={styles.actionIcon} /><Text style={[styles.actionLabel, {
                color: colors.textPrimary
              }]}>{t('language')}</Text></View><TouchableOpacity style={[styles.togglePillTrack, {
              backgroundColor: isDarkMode ? '#334155' : '#CBD5E1'
            }]} onPress={toggleLang} activeOpacity={0.85}><View style={[styles.toggleThumb, {
                transform: [{
                  translateX: currentLang === 'vi' ? 34 : 0
                }]
              }]} /><View style={styles.toggleSlotsRow}><View style={styles.toggleSlot}><Text style={[styles.toggleLangText, {
                    color: currentLang === 'en' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#334155'
                  }]}>EN</Text></View><View style={styles.toggleSlot}><Text style={[styles.toggleLangText, {
                    color: currentLang === 'vi' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#334155'
                  }]}>VI</Text></View></View></TouchableOpacity></View></View><View style={[styles.authButtonsCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder
        }]}><TouchableOpacity style={styles.authButtonHalf} onPress={handleLogout} activeOpacity={0.7}><Text style={[styles.authButtonText, {
              color: colors.textPrimary
            }]}>{t('logout')}</Text></TouchableOpacity><View style={[styles.authVerticalDivider, {
            backgroundColor: colors.divider
          }]} /><TouchableOpacity style={styles.authButtonHalf} onPress={handleDeleteAccount} activeOpacity={0.7}><Text style={[styles.authButtonText, {
              color: colors.textPrimary
            }]}>{t('deleteAccount')}</Text></TouchableOpacity></View><Text style={[styles.versionText, {
          color: colors.textMuted
        }]}>{t('appVersion')}</Text><View style={{
          height: 120
        }} /></ScrollView><View style={[styles.bottomBarMask, {
        backgroundColor: isDarkMode ? colors.screenBg : '#F5F6F8'
      }]} pointerEvents="none" /><View style={styles.floatingNavWrapper}><View style={[styles.floatingNavBar, {
          backgroundColor: colors.navBg,
          borderColor: colors.navBorder
        }]}><ScalePressable style={styles.navItem} onPress={() => router.replace('/home')} activeOpacity={0.7}><View style={styles.navIconContainer}><Image source={require("../assets/images/Logo_Transparent.png")} style={[styles.navLogoImage, activeTab === 'home' ? isDarkMode ? styles.navLogoImageActiveDark : styles.navLogoImageActiveLight : isDarkMode ? styles.navLogoImageInactiveDark : styles.navLogoImageInactiveLight]} resizeMode="contain" /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'home' && styles.navItemTextActive]}>{t('navHome')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/contract')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'contract' ? 'document-text' : 'document-text-outline'} size={23} color={activeTab === 'contract' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'contract' && styles.navItemTextActive]}>{t('navContract')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/workout')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'workout' ? 'watch' : 'watch-outline'} size={23} color={activeTab === 'workout' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'workout' && styles.navItemTextActive]}>{t('navWorkout')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => router.push('/notifications')} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'notifications' ? 'notifications' : 'notifications-outline'} size={23} color={activeTab === 'notifications' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} />{unreadNotificationCount > 0 ? <View style={styles.navBadge}><Text style={styles.navBadgeText}>{unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}</Text></View> : null}</View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'notifications' && styles.navItemTextActive]}>{t('navNotifications')}</Text></ScalePressable><ScalePressable style={styles.navItem} onPress={() => {}} activeOpacity={0.7}><View style={styles.navIconContainer}><Ionicons name={activeTab === 'account' ? 'person' : 'person-outline'} size={23} color={activeTab === 'account' ? '#0088FF' : isDarkMode ? '#94A3B8' : '#64748B'} /></View><Text style={[styles.navItemText, {
              color: isDarkMode ? '#94A3B8' : '#64748B'
            }, activeTab === 'account' && styles.navItemTextActive]}>{t('navAccount')}</Text></ScalePressable></View></View></ScreenTransitionWrapper></SafeAreaView>;
}

// ==========================================
// ĐỊNH NGHĨA BẢNG KIỂU DÁNG (STYLESHEET)
// ==========================================
const styles = StyleSheet.create({
  // 1. Đây là style cho khung an toàn SafeAreaView
  // 2. Cách code hoạt động: flex: 1, nền màu xám nhạt #F2F4F7 đồng bộ toàn màn hình; thêm paddingTop: 56 trên Web để đẩy thẻ thông tin NGUYỄN NGỌC LIÊN xuống dưới cụm camera Dynamic Island một khoảng thoáng đẹp mắt
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F4F7',
    position: 'relative',
    paddingTop: Platform.select({
      web: 56,
      android: StatusBar.currentHeight || 0,
      default: 0
    })
  },
  // 1. Đây là style cho ScrollView cuộn trang
  // 2. Cách code hoạt động: flex: 1 chiếm toàn bộ không gian
  scrollView: {
    flex: 1,
    backgroundColor: '#F2F4F7'
  },
  // 1. Đây là style cho nội dung cuộn bên trong ScrollView
  // 2. Cách code hoạt động: paddingHorizontal: 16px tạo lề đều 2 bên, paddingTop: 14px, paddingBottom: 110px chống đè menu
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 110
  },
  // 1. Đây là style cho Thẻ thông tin tóm tắt cá nhân (Card trên cùng)
  // 2. Cách code hoạt động: backgroundColor: '#FFFFFF', borderRadius: 16 bo góc chuẩn, 
  //    padding: 16px, flexDirection: 'row', alignItems: 'center' kết nối avatar và text
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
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
  // 1. Đây là style cho khung tròn chứa logo avatar hội viên
  // 2. Cách code hoạt động: width: 68px, height: 68px, borderRadius: 34 tạo vòng tròn hoàn hảo,
  //    viền mảnh xám #E5E7EB, nền trắng và canh giữa tuyệt đối logo hoặc ảnh người dùng bên trong
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  // 1. Đây là style cho ảnh đại diện thật của người dùng
  // 2. Cách code hoạt động: width: 68, height: 68 bo tròn 34 lấp đầy trọn vẹn khung tròn
  avatarUserImage: {
    width: 68,
    height: 68,
    borderRadius: 34
  },
  // 1. Đây là style cho ảnh logo GAYS STATION bên trong vòng tròn avatar
  // 2. Cách code hoạt động: width: 48px, height: 48px, resizeMode: 'contain' giữ tỷ lệ chuẩn 1:1 của logo GS
  avatarLogoImage: {
    width: 48,
    height: 48
  },
  // 1. Đây là style cho cột chứa 3 dòng thông tin bên phải avatar
  // 2. Cách code hoạt động: flex: 1 và marginLeft: 16px tạo khoảng cách thông thoáng
  profileInfoColumn: {
    flex: 1,
    marginLeft: 16
  },
  // 1. Đây là style cho tên hội viên (Dòng 1)
  // 2. Cách code hoạt động: fontSize: 17px, fontWeight: '600', fontFamily: FONT_SEMIBOLD, màu đen than #111827
  profileNameText: {
    fontSize: 17,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#111827'
  },
  // 1. Đây là style cho số điện thoại hội viên (Dòng 2)
  // 2. Cách code hoạt động: fontSize: 14px, fontWeight: '400', fontFamily: FONT_REGULAR, màu xám #4B5563, marginTop: 4px
  profilePhoneText: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    color: '#4B5563',
    marginTop: 4
  },
  // 1. Đây là style cho số điểm hội viên (Dòng 3)
  // 2. Cách code hoạt động: fontSize: 14px, fontWeight: '400', fontFamily: FONT_REGULAR, màu xám #4B5563, marginTop: 2px
  profilePointsText: {
    fontSize: 14,
    fontWeight: '400',
    fontFamily: FONT_REGULAR,
    color: '#4B5563',
    marginTop: 2
  },
  // 1. Đây là style cho Thẻ danh sách chức năng (Khối 2 & Khối 3)
  // 2. Cách code hoạt động: backgroundColor: '#FFFFFF', borderRadius: 16 bo góc mềm, paddingHorizontal: 16px, 
  //    marginTop: 14px, đổ bóng nhẹ và viền mảnh #F1F5F9
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 2
        },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2
      }
    })
  },
  // 1. Đây là style cho từng dòng mục chức năng trong thẻ
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  //    paddingVertical: 14px tạo diện tích bấm thuận tiện
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14
  },
  // 1. Đây là style cho nhóm thành phần bên trái gồm Icon + Chữ
  // 2. Cách code hoạt động: flexDirection: 'row' và alignItems: 'center' thẳng hàng
  actionLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  // 1. Đây là style cho icon màu xanh dương ở bên trái từng dòng
  // 2. Cách code hoạt động: marginRight: 14px tạo khoảng cách chuẩn với văn bản
  actionIcon: {
    marginRight: 14,
    width: 24,
    textAlign: 'center'
  },
  // 1. Đây là style cho chữ tên mục chức năng
  // 2. Cách code hoạt động: fontSize: 15px, fontWeight: '500', fontFamily: FONT_MEDIUM, màu đen xám than #0F172A
  actionLabel: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    color: '#0F172A'
  },
  // 1. Đây là style cho đường kẻ phân cách mảnh giữa các dòng
  // 2. Cách code hoạt động: height: 1px, backgroundColor: '#F8FAFC' tinh tế
  dividerLine: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginLeft: 38
  },
  // 1. Đây là style cho khung bao ngoài của nút gạt dạng viên thuốc (Pill Track)
  // 2. Cách code hoạt động: Kích thước cố định width: 68px, height: 34px, borderRadius: 999px bo tròn viên thuốc,
  //    padding: 3px, position: 'relative', overflow: 'hidden' để viên bi trượt hoàn hảo bên trong
  togglePillTrack: {
    width: 68,
    height: 34,
    borderRadius: 999,
    padding: 3,
    position: 'relative',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  // 1. Đây là style cho viên bi tròn màu trắng (Thumb) trượt bên trong nút gạt
  // 2. Cách code hoạt động: width: 28px, height: 28px, borderRadius: 14 (50%), backgroundColor: '#FFFFFF',
  //    position: 'absolute', top: 3px, left: 3px, zIndex: 1; trên Web thêm transition: transform 0.25s ease
  //    và bóng đổ nhẹ 0 2px 5px rgba(0,0,0,0.2) tạo độ nổi 3D cao cấp.
  toggleThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    position: 'absolute',
    top: 3,
    left: 3,
    zIndex: 1,
    ...Platform.select({
      web: {
        transition: 'transform 0.25s ease, background-color 0.25s ease',
        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 1
        },
        shadowOpacity: 0.2,
        shadowRadius: 2.5,
        elevation: 3
      }
    })
  },
  // 1. Đây là style cho hàng chứa 2 ô cố định Trái & Phải
  // 2. Cách code hoạt động: width: '100%', height: '100%', flexDirection: 'row', justifyContent: 'space-between',
  //    alignItems: 'center', zIndex: 2, pointerEvents: 'none' để người dùng chạm vào toàn bộ nút gạt mượt mà.
  toggleSlotsRow: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
    ...Platform.select({
      web: {
        pointerEvents: 'none'
      },
      default: {}
    })
  },
  // 1. Đây là style cho từng ô cố định bên trong nút gạt (Trái và Phải)
  // 2. Cách code hoạt động: width: 31px, height: 28px, justifyContent: 'center', alignItems: 'center'
  //    cố định vị trí icon hoặc chữ, ngăn chặn hoàn toàn lỗi nhảy vị trí hay đè chồng icon.
  toggleSlot: {
    width: 31,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là style cho chữ ngôn ngữ (EN / VI) bên trong nút gạt
  // 2. Cách code hoạt động: fontSize: 11.5px, fontWeight: '700', fontFamily: FONT_BOLD, letterSpacing: 0.3
  toggleLangText: {
    fontSize: 11.5,
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    letterSpacing: 0.3
  },
  // 1. Đây là style cho Thẻ chứa 2 nút Đăng xuất & Xóa tài khoản (Khối 4)
  // 2. Cách code hoạt động: backgroundColor: '#FFFFFF', borderRadius: 16, height: 50px, flexDirection: 'row', 
  //    alignItems: 'center', marginBottom: 24px, đổ bóng nhẹ
  authButtonsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 26,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 2
        },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2
      }
    })
  },
  // 1. Đây là style cho mỗi nửa nút bấm Đăng xuất / Xóa tài khoản
  // 2. Cách code hoạt động: flex: 1, height: '100%', justifyContent: 'center', alignItems: 'center'
  authButtonHalf: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là style cho chữ trên nút bấm Đăng xuất / Xóa tài khoản
  // 2. Cách code hoạt động: fontSize: 14.5px, fontWeight: '600', fontFamily: FONT_SEMIBOLD, color: '#0F172A'
  authButtonText: {
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    color: '#0F172A'
  },
  // 1. Đây là style cho đường kẻ dọc phân cách ở giữa 2 nút
  // 2. Cách code hoạt động: width: 1px, height: '55%', backgroundColor: '#E5E7EB'
  authVerticalDivider: {
    width: 1,
    height: '55%',
    backgroundColor: '#E5E7EB'
  },
  // 1. Đây là style cho dòng chữ thông tin phiên bản ứng dụng
  // 2. Cách code hoạt động: textAlign: 'center', fontSize: 13px, fontStyle: 'italic', color: '#475569', tăng marginBottom lên 36px để chữ không bị dính sát vào thanh menu nổi ở đáy
  versionText: {
    textAlign: 'center',
    fontSize: 13,
    fontStyle: 'italic',
    fontFamily: FONT_REGULAR,
    color: '#475569',
    marginBottom: 36
  },
  // ==========================================
  // STYLES CHO THANH MENU ĐIỀU HƯỚNG NỔI (BOTTOM NAVIGATION)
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
  // 2. Cách code hoạt động: Đặt kích thước width: 25px, height: 25px cân đối hoàn hảo trong ô chứa icon 26x36px,
  //    đồng bộ chiều cao quang học với các icon kích thước 23 khác trên thanh điều hướng
  navLogoImage: {
    width: 25,
    height: 25
  },
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Active ở Light Mode
  // 2. Cách code hoạt động: Giữ màu sắc gốc sắc nét, hòa trộn vào nền trắng thanh menu
  navLogoImageActiveLight: {
    ...Platform.select({
      web: {
        mixBlendMode: 'multiply'
      },
      default: {}
    })
  },
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Active ở Dark Mode
  // 2. Cách code hoạt động: Tăng sáng và tương phản nhẹ (brightness 1.15, contrast 1.1) kết hợp drop-shadow phát sáng xanh mềm, giúp logo nổi bật rực rỡ trực tiếp trên nền tối #1E293B mà không có viền vuông trắng
  navLogoImageActiveDark: {
    ...Platform.select({
      web: {
        filter: 'brightness(1.15) contrast(1.1) drop-shadow(0 1px 4px rgba(0, 136, 255, 0.45))'
      },
      default: {}
    })
  },
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Inactive ở Light Mode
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
  // 1. Đây là style cho ảnh logo GAYS STATION ở trạng thái Inactive ở Dark Mode
  // 2. Cách code hoạt động: Áp dụng filter: 'grayscale(100%) opacity(0.7) brightness(1.3)' trên ảnh trong suốt, tăng opacity lên 0.7 giúp logo hiển thị rõ ràng sắc nét trên nền tối mà không bị mờ nhạt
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
  //    nền màu đỏ tươi (#EF4444), bo tròn dạng viên thuốc (borderRadius: 10), viền trắng 1.5px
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
  // 2. Cách code hoạt động: color: '#FFFFFF', fontSize: 9.5px, fontWeight: '700', fontFamily: FONT_BOLD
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
  //    nổi bật tinh tế, sang trọng trên mặt phẳng trắng của thanh menu mà không cần nền màu
  navItemTextActive: {
    color: '#0088FF',
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  }
});
