import React, { useState } from "react";
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform, Alert } from "react-native";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { useApp } from "../context/AppContext";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện (Sáng/Tối) và Ngôn ngữ (VI/EN) từ AppContext
// 2. Cách code hoạt động: Cho phép truy cập isDarkMode, currentLang, colors và hàm dịch t() cho toàn màn hình Đổi mật khẩu
// 1. Đây là code để nạp các phông chữ Plus Jakarta Sans cao cấp
// 2. Cách code hoạt động: Nhập các trọng số phông từ gói @expo-google-fonts/plus-jakarta-sans
// 1. Đây là code để cấu hình font family cho từng nền tảng
// 2. Cách code hoạt động: Tương thích trên cả Web và Mobile Native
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

// 1. Đây là code component Màn hình Đổi mật khẩu (/change-password)
// 2. Cách code hoạt động: Cung cấp biểu mẫu 3 ô nhập mật khẩu với cơ chế ẩn/hiện độc lập, kiểm tra hợp lệ nghiêm ngặt và đồng bộ thông báo kết quả
export default function ChangePasswordScreen() {
  // Nạp font chữ
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code kết nối Context toàn cục
  // 2. Cách code hoạt động: Nhận isDarkMode, currentLang, colors và hàm dịch thuật t() từ AppContext
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    changeMemberPassword
  } = useApp();

  // ==========================================
  // KHAI BÁO CÁC BIẾN TRẠNG THÁI (STATE)
  // ==========================================

  // 1. Đây là code quản lý giá trị của 3 ô nhập mật khẩu
  // 2. Cách code hoạt động: Lưu trữ chuỗi ký tự mật khẩu cũ, mật khẩu mới và mật khẩu xác nhận
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 1. Đây là code quản lý trạng thái ẩn/hiện mật khẩu riêng biệt cho từng ô nhập
  // 2. Cách code hoạt động: Mặc định cả 3 đều là false (chế độ ẩn secureTextEntry); người dùng nhấn icon mắt ở ô nào thì chỉ toggle đúng ô đó
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // 1. Đây là code quản lý thông báo lỗi (Error Message)
  // 2. Cách code hoạt động: Lưu trữ chuỗi thông báo lỗi hiển thị bằng chữ màu đỏ khi bấm "Đổi mật khẩu" mà form không hợp lệ
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Đây là code quản lý trường bị lỗi để highlight viền đỏ
  // 2. Cách code hoạt động: Đánh dấu ô nhập nào đang bị lỗi ('old', 'new', 'confirm', 'all', hoặc '')
  const [errorField, setErrorField] = useState('');

  // ==========================================
  // CÁC HÀM XỬ LÝ (HANDLERS)
  // ==========================================

  // 1. Đây là code để xử lý sự kiện quay lại màn hình trước
  // 2. Cách code hoạt động: Nếu có lịch sử điều hướng thì gọi router.back(), nếu không thì quay về an toàn tại /account
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/account');
    }
  };

  /**
   * =========================================================================
   * HÀM XỬ LÝ ĐỔI MẬT KHẨU (handleChangePassword)
   * =========================================================================
   * GHI CHÚ TEST CASE (TRƯỜNG HỢP KIỂM THỬ) BẮT BUỘC:
   * (TC01) Để trống cả 3 ô và bấm "Đổi mật khẩu" -> Hiển thị Error Message yêu cầu nhập đủ thông tin.
   *        - Nếu oldPassword hoặc newPassword hoặc confirmPassword để trống:
   *          Hiển thị thông báo đỏ "Vui lòng nhập đầy đủ thông tin mật khẩu"
   *          (EN: "Please fill in all password fields").
   * (TC02) Nhập "Mật khẩu mới" dưới 6 ký tự -> Hiển thị Error Message báo độ dài tối thiểu.
   *        - Nếu newPassword.length < 6:
   *          Hiển thị thông báo đỏ "Mật khẩu mới phải có ít nhất 6 ký tự"
   *          (EN: "New password must be at least 6 characters").
   * (TC03) Nhập "Nhập lại mật khẩu mới" khác với "Mật khẩu mới" -> Hiển thị Error Message báo không khớp.
   *        - Nếu newPassword !== confirmPassword:
   *          Hiển thị thông báo đỏ "Mật khẩu nhập lại không khớp"
   *          (EN: "Confirm password does not match").
   *        - Nếu newPassword === oldPassword:
   *          Hiển thị thông báo đỏ "Mật khẩu mới không được trùng với mật khẩu cũ"
   *          (EN: "New password cannot be the same as old password").
   * (TC04) Bấm vào icon con mắt ở từng ô -> Bật/tắt chế độ ẩn/hiện chữ (secureTextEntry) độc lập cho đúng ô đó.
   *        - Bấm icon ô Mật khẩu cũ: chỉ chuyển đổi showOldPass.
   *        - Bấm icon ô Mật khẩu mới: chỉ chuyển đổi showNewPass.
   *        - Bấm icon ô Nhập lại mật khẩu mới: chỉ chuyển đổi showConfirmPass.
   * (TC05) Nhập hợp lệ cả 3 ô -> Thông báo đổi mật khẩu thành công, xóa trắng form và quay về /account.
   *        - Sau khi kiểm tra đạt tất cả điều kiện, thông báo thành công và tự động điều hướng quay lại /account.
   * =========================================================================
   */
  const handleChangePassword = async () => {
    // 1. Kiểm tra để trống 1 trong 3 ô (TC01)
    if (!oldPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setErrorMessage(t('errFillAllPasswords') || 'Vui lòng nhập đầy đủ thông tin mật khẩu');
      setErrorField('all');
      return;
    }

    // 2. Kiểm tra mật khẩu mới dưới 6 ký tự (TC02)
    if (newPassword.length < 6) {
      setErrorMessage(t('errPasswordMinLength') || 'Mật khẩu mới phải có ít nhất 6 ký tự');
      setErrorField('new');
      return;
    }

    // 3. Kiểm tra mật khẩu mới trùng mật khẩu cũ
    if (newPassword === oldPassword) {
      setErrorMessage(t('errPasswordSameAsOld') || 'Mật khẩu mới không được trùng với mật khẩu cũ');
      setErrorField('new');
      return;
    }

    // 4. Kiểm tra mật khẩu xác nhận không khớp (TC03)
    if (newPassword !== confirmPassword) {
      setErrorMessage(t('errPasswordMismatch') || 'Mật khẩu nhập lại không khớp');
      setErrorField('confirm');
      return;
    }

    // Xóa bỏ mọi thông báo lỗi khi thông tin hợp lệ
    setErrorMessage('');
    setErrorField('');

    // Đây là code để gửi yêu cầu đổi mật khẩu thực tế xuống Backend MySQL qua AppContext
    // Cách code hoạt động: Gọi changeMemberPassword bất đồng bộ; nếu mật khẩu cũ sai hoặc có lỗi trả về thông báo cụ thể trên giao diện
    const res = await changeMemberPassword({ oldPassword, newPassword, confirmPassword });
    if (!res || !res.success) {
      setErrorMessage(res?.message || (currentLang === 'en' ? 'Unable to update password' : 'Không thể cập nhật mật khẩu'));
      setErrorField('old');
      return;
    }

    // Thông báo thành công và điều hướng về /account (TC05)
    const successMsg = t('changePasswordSuccess') || 'Đổi mật khẩu thành công!';
    if (Platform.OS === 'web') {
      alert(successMsg);
      // Xóa trắng form
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      handleGoBack();
    } else {
      Alert.alert(currentLang === 'en' ? 'Success' : 'Thành công', successMsg, [{
        text: 'OK',
        onPress: () => {
          setOldPassword('');
          setNewPassword('');
          setConfirmPassword('');
          handleGoBack();
        }
      }]);
    }
  };
  return <SafeAreaView style={[styles.safeArea, {
    backgroundColor: isDarkMode ? '#0B1120' : '#F5F6F8'
  }]}><StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.screenBg} /><ScreenTransitionWrapper type="sub"><View style={[styles.fixedHeader, {
      backgroundColor: colors.cardBg,
      borderBottomColor: colors.divider
    }]}><TouchableOpacity style={styles.backButton} onPress={handleGoBack} activeOpacity={0.7} hitSlop={{
        top: 12,
        bottom: 12,
        left: 12,
        right: 12
      }}><Ionicons name="chevron-back" size={24} color={isDarkMode ? '#FFFFFF' : '#111827'} /></TouchableOpacity><Text style={[styles.headerTitle, {
        color: isDarkMode ? '#FFFFFF' : '#111827'
      }]}>{t('changePasswordTitle') || 'Đổi mật khẩu'}</Text></View><ScrollView style={[styles.scrollView, {
      backgroundColor: isDarkMode ? '#0B1120' : '#F5F6F8'
    }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"><View style={[styles.cardContainer, {
        backgroundColor: isDarkMode ? '#1E222B' : '#FFFFFF',
        borderColor: isDarkMode ? '#2C3038' : '#F1F5F9'
      }]}><View style={[styles.inputRow, {
          backgroundColor: isDarkMode ? '#14171F' : '#FFFFFF',
          borderColor: errorField === 'old' || errorField === 'all' && !oldPassword.trim() ? '#EF4444' : isDarkMode ? '#2C3038' : '#E5E7EB'
        }]}><TextInput value={oldPassword} onChangeText={val => {
            setOldPassword(val);
            if (errorMessage) setErrorMessage('');
          }} placeholder={t('oldPasswordPlaceholder') || 'Mật khẩu cũ'} placeholderTextColor="#6B7280" secureTextEntry={!showOldPass} style={[styles.textInputInner, {
            color: colors.textPrimary
          }]} autoCapitalize="none" /><TouchableOpacity style={styles.eyeButton} activeOpacity={0.7} onPress={() => setShowOldPass(prev => !prev)} hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10
          }}><Ionicons name={showOldPass ? 'eye-outline' : 'eye-off-outline'} size={20} color="#0088FF" /></TouchableOpacity></View><View style={[styles.inputRow, {
          backgroundColor: isDarkMode ? '#14171F' : '#FFFFFF',
          borderColor: errorField === 'new' || errorField === 'all' && !newPassword.trim() ? '#EF4444' : isDarkMode ? '#2C3038' : '#E5E7EB'
        }]}><TextInput value={newPassword} onChangeText={val => {
            setNewPassword(val);
            if (errorMessage) setErrorMessage('');
          }} placeholder={t('newPasswordPlaceholder') || 'Mật khẩu mới'} placeholderTextColor="#6B7280" secureTextEntry={!showNewPass} style={[styles.textInputInner, {
            color: colors.textPrimary
          }]} autoCapitalize="none" /><TouchableOpacity style={styles.eyeButton} activeOpacity={0.7} onPress={() => setShowNewPass(prev => !prev)} hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10
          }}><Ionicons name={showNewPass ? 'eye-outline' : 'eye-off-outline'} size={20} color="#0088FF" /></TouchableOpacity></View><View style={[styles.inputRow, {
          backgroundColor: isDarkMode ? '#14171F' : '#FFFFFF',
          borderColor: errorField === 'confirm' || errorField === 'all' && !confirmPassword.trim() ? '#EF4444' : isDarkMode ? '#2C3038' : '#E5E7EB'
        }]}><TextInput value={confirmPassword} onChangeText={val => {
            setConfirmPassword(val);
            if (errorMessage) setErrorMessage('');
          }} placeholder={t('confirmPasswordPlaceholder') || 'Nhập lại mật khẩu mới'} placeholderTextColor="#6B7280" secureTextEntry={!showConfirmPass} style={[styles.textInputInner, {
            color: colors.textPrimary
          }]} autoCapitalize="none" /><TouchableOpacity style={styles.eyeButton} activeOpacity={0.7} onPress={() => setShowConfirmPass(prev => !prev)} hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10
          }}><Ionicons name={showConfirmPass ? 'eye-outline' : 'eye-off-outline'} size={20} color="#0088FF" /></TouchableOpacity></View>{!!errorMessage && <View style={styles.errorContainer}><Ionicons name="alert-circle-outline" size={16} color="#EF4444" style={styles.errorIcon} /><Text style={styles.errorText}>{errorMessage}</Text></View>}<TouchableOpacity style={styles.changePasswordButton} activeOpacity={0.85} onPress={handleChangePassword}><Text style={styles.changePasswordButtonText}>{t('changePasswordBtn') || 'Đổi mật khẩu'}</Text></TouchableOpacity></View></ScrollView></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code định nghĩa bảng kiểu dáng StyleSheet cho Màn hình Đổi mật khẩu
// 2. Cách code hoạt động: Tuân thủ quy tắc paddingTop: 56px tránh camera Dynamic Island, không sử dụng thuộc tính viết tắt background và tích hợp outlineStyle: 'none' cho cả 3 TextInput
const styles = StyleSheet.create({
  // 1. Đây là style cho SafeAreaView toàn trang
  // 2. Cách code hoạt động: flex: 1 chiếm toàn màn hình
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F6F8'
  },
  // 1. Đây là style cho Header cố định trên cùng
  // 2. Cách code hoạt động: paddingTop: 56px tránh Dynamic Island, paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'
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
  // 1. Đây là style cho nút mũi tên quay lại bên trái Header
  // 2. Cách code hoạt động: position: 'absolute', left: 16, bottom: 14, width: 36, height: 36, căn giữa icon 24px
  backButton: {
    position: 'absolute',
    left: 16,
    bottom: 14,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start',
    zIndex: 10
  },
  // 1. Đây là style cho tiêu đề "Đổi mật khẩu" chính giữa Header
  // 2. Cách code hoạt động: fontSize: 18px, fontWeight: '600', fontFamily: FONT_SEMIBOLD, textAlign: 'center'
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center'
  },
  // 1. Đây là style cho ScrollView cuộn trang
  // 2. Cách code hoạt động: flex: 1
  scrollView: {
    flex: 1,
    backgroundColor: '#F5F6F8'
  },
  // 1. Đây là style cho nội dung cuộn bên trong ScrollView
  // 2. Cách code hoạt động: paddingBottom: 40px tạo khoảng thoáng ở cuối
  scrollContent: {
    paddingBottom: 40
  },
  // 1. Đây là style cho Khung Thẻ Form Trắng Nổi Khối (Card Container)
  // 2. Cách code hoạt động: marginHorizontal: 16, marginTop: 12, borderRadius: 18, padding: 18, đổ bóng nổi khối mềm mại trên nền xám sáng
  cardContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 4
        },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4
      }
    })
  },
  // 1. Đây là style cho từng ô nhập mật khẩu nằm ngang
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, marginBottom: 14
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    marginBottom: 14,
    backgroundColor: '#FFFFFF'
  },
  // 1. Đây là style cho TextInput bên trong ô nhập
  // 2. Cách code hoạt động: flex: 1, fontSize: 14.5px, fontFamily: FONT_REGULAR, tích hợp outlineStyle: 'none' để không bị viền xanh trên Web
  textInputInner: {
    flex: 1,
    fontSize: 14.5,
    fontFamily: FONT_REGULAR,
    padding: 0,
    margin: 0,
    ...Platform.select({
      web: {
        outlineStyle: 'none'
      }
    })
  },
  // 1. Đây là style cho nút icon con mắt bên phải ô nhập
  // 2. Cách code hoạt động: width: 32, height: 32, căn giữa icon con mắt màu xanh dương #0088FF
  eyeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6
  },
  // 1. Đây là style cho khối hiển thị thông báo lỗi màu đỏ
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', marginBottom: 12, paddingHorizontal: 2
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 2
  },
  // 1. Đây là style cho icon cảnh báo màu đỏ
  // 2. Cách code hoạt động: marginRight: 6px
  errorIcon: {
    marginRight: 6
  },
  // 1. Đây là style cho dòng chữ thông báo lỗi (Error Message)
  // 2. Cách code hoạt động: color: '#EF4444', fontSize: 13px, fontFamily: FONT_MEDIUM, flex: 1
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    fontFamily: FONT_MEDIUM,
    flex: 1,
    lineHeight: 18
  },
  // 1. Đây là style cho nút bấm "Đổi mật khẩu"
  // 2. Cách code hoạt động: backgroundColor: '#0088FF', height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 6, đổ bóng xanh nổi bật
  changePasswordButton: {
    backgroundColor: '#0088FF',
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 136, 255, 0.28)'
      },
      default: {
        shadowColor: '#0088FF',
        shadowOffset: {
          width: 0,
          height: 3
        },
        shadowOpacity: 0.28,
        shadowRadius: 6,
        elevation: 3
      }
    })
  },
  // 1. Đây là style cho chữ bên trong nút "Đổi mật khẩu"
  // 2. Cách code hoạt động: color: '#FFFFFF', fontSize: 15.5px, fontWeight: '600', fontFamily: FONT_SEMIBOLD
  changePasswordButtonText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD
  }
});
