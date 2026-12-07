import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform, Modal, FlatList } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { useApp, getGenderDisplay, GENDER_OPTIONS } from "../context/AppContext";
import ScreenTransitionWrapper from "../components/ScreenTransitionWrapper";
import { router } from "expo-router";
import { compressImageFileToBase64, compressDataUriToBase64 } from "../utils/imageCompressor";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Giao diện, Ngôn ngữ và Hàm cập nhật hồ sơ hội viên
// 2. Cách code hoạt động: Cho phép truy cập userProfile, updateUserProfile, isDarkMode, currentLang, colors, t, GENDER_OPTIONS và getGenderDisplay từ AppContext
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

// 1. Đây là code định nghĩa danh sách 12 chi nhánh Gays Station chính hãng
// 2. Cách code hoạt động: Cung cấp danh sách tên chi nhánh và địa chỉ chi tiết cho Bottom Sheet lựa chọn chi nhánh
const BRANCH_LIST = [{
  id: '1',
  name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12',
  address: '342 Tô Ký Tân Chánh Hiệp Quận 12'
}, {
  id: '2',
  name: 'Gays Station 9 Phan Huy Ôn Bình Thạnh',
  address: '9 Phan Huy Ôn, Bình Thạnh'
}, {
  id: '3',
  name: 'Gays Station 262 Đường Quảng Hàm Gò Vấp',
  address: '262 Dương Quảng Hàm, Gò Vấp'
}, {
  id: '4',
  name: 'Gays Station 58 Kênh Tân Hóa Tân Phú',
  address: '58 Kênh Tân Hóa, P.Phú Trung, Q.Tân Phú, TP.HCM'
}, {
  id: '5',
  name: 'Gays Station 56 Dân Chủ Thủ Đức',
  address: '56 Dân Chủ, Bình Thọ, Thủ Đức, TP.HCM'
}, {
  id: '6',
  name: 'Gays Station 66 Lê Lợi Gò Vấp',
  address: '66 Lê Lợi, Gò Vấp'
}, {
  id: '7',
  name: 'Gays Station 64 Hoàng Hoa Thám Bình Thạnh',
  address: '64 Hoàng Hoa Thám, Bình Thạnh'
}, {
  id: '8',
  name: 'Gays Station 770 Quang Trung Gò Vấp',
  address: '770 Quang Trung, Gò Vấp'
}, {
  id: '9',
  name: 'Gays Station 70 Nguyễn Văn Lượng Gò Vấp',
  address: '70 Nguyễn Văn Lượng Gò Vấp'
}, {
  id: '10',
  name: 'Gays Station 86 Nguyễn Quý Anh',
  address: '86 Nguyễn Quý Anh, Tân Sơn Nhì, Tân Phú'
}, {
  id: '11',
  name: 'Gays Station 111 Nguyễn Thị Kiểu',
  address: '111 Nguyễn Thị Kiểu, Thới An, Quận 12'
}, {
  id: '12',
  name: 'Gays Station 69 đường số 25 Tân Quy',
  address: '69 đường số 25 Tân Quy, Quận 7'
}];

// Danh sách các tháng
const MONTHS_LIST_VI = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
const MONTHS_LIST_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// 1. Đây là code chuẩn hóa mã giới tính ban đầu từ Context
// 2. Cách code hoạt động: Quy đổi các giá trị cũ ('Nữ', 'Nam', 'Khác') thành key chuẩn ('female', 'male', 'other')
const normalizeGenderKey = rawGender => {
  const norm = String(rawGender || '').toLowerCase().trim();
  if (norm === 'male' || norm === 'nam') return 'male';
  if (norm === 'other' || norm === 'khác' || norm === 'khac') return 'other';
  return 'female';
};

// 1. Đây là code component Màn hình Cập nhật thông tin (/update-profile)
// 2. Cách code hoạt động: Quản lý biểu mẫu gồm 11 trường thông tin cá nhân, chọn ảnh từ thư viện (Web + Mobile), bộ cuộn ngày sinh 3 cột và Bottom Sheet chọn chi nhánh; xác thực hợp lệ và đồng bộ ngay vào Context toàn cục
export default function UpdateProfileScreen() {
  // Nạp font chữ
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular: PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium: PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold: PlusJakartaSans_700Bold
  });

  // 1. Đây là code kết nối Context toàn cục
  // 2. Cách code hoạt động: Nhận userProfile hiện tại và hàm updateUserProfile để cập nhật dữ liệu vào Context & localStorage
  const {
    isDarkMode,
    currentLang,
    colors,
    t,
    userProfile,
    updateUserProfile,
    mockDb
  } = useApp();

  // ==========================================
  // KHAI BÁO CÁC BIẾN TRẠNG THÁI (STATE) CỦA FORM
  // ==========================================

  // 1. Đây là code quản lý ảnh đại diện đã chọn
  // 2. Cách code hoạt động: Khởi tạo từ userProfile.avatar hoặc userProfile.avatarUri (chuỗi Base64) và tự động đồng bộ khi state Context thay đổi
  const [avatarUri, setAvatarUri] = useState(userProfile?.avatar || userProfile?.avatarUri || null);
  useEffect(() => {
    if (userProfile?.avatar || userProfile?.avatarUri) {
      setAvatarUri(userProfile.avatar || userProfile.avatarUri);
    }
  }, [userProfile?.avatar, userProfile?.avatarUri]);

  // 1. Đây là code quản lý 11 trường thông tin của Form
  // 2. Cách code hoạt động: Khởi tạo giá trị từ userProfile hiện tại hoặc giá trị mặc định
  const [memberId] = useState(userProfile?.memberId || 'WTDCC00197642');
  const [fullName, setFullName] = useState(userProfile?.fullName || 'NGUYỄN NGỌC LIÊN');
  const [phoneNumber, setPhoneNumber] = useState(userProfile?.phoneNumber || '0355670212');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [birthDate, setBirthDate] = useState(userProfile?.birthDate || '');
  const [height, setHeight] = useState(userProfile?.height ? String(userProfile.height) : '0');
  const [weight, setWeight] = useState(userProfile?.weight ? String(userProfile.weight) : '0');
  const [gender, setGender] = useState(normalizeGenderKey(userProfile?.gender));
  const [address, setAddress] = useState(userProfile?.address || '');
  const [dependents] = useState(userProfile?.dependents || 'Chưa có người phụ thuộc');
  const [branch, setBranch] = useState(userProfile?.branch || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12');

  // 1. Đây là code quản lý thông báo lỗi (Error Messages) cho từng trường
  // 2. Cách code hoạt động: Lưu trữ chuỗi thông báo lỗi khi xác thực không đạt yêu cầu
  const [errors, setErrors] = useState({});

  // 1. Đây là code quản lý trạng thái ẩn/hiện bộ cuộn ngày sinh 3 cột
  // 2. Cách code hoạt động: Bật/tắt khung cuộn chọn ngày bánh xe 3 cột ngay dưới ô Ngày sinh
  const [showDatePicker, setShowDatePicker] = useState(false);

  // 1. Đây là code phân tách ngày, tháng, năm cho bộ cuộn 3 cột
  // 2. Cách code hoạt động: Nếu đã có ngày sinh dạng DD/MM/YYYY thì tách ra, nếu chưa có thì mặc định ngày 21, tháng 9, năm 2000
  const parseDateParts = dStr => {
    if (dStr && dStr.includes('/')) {
      const parts = dStr.split('/');
      if (parts.length === 3) {
        return {
          d: parseInt(parts[0], 10) || 21,
          m: parseInt(parts[1], 10) || 9,
          y: parseInt(parts[2], 10) || 2000
        };
      }
    }
    return {
      d: 21,
      m: 9,
      y: 2000
    };
  };
  const initialParts = parseDateParts(birthDate);
  const [selectedDay, setSelectedDay] = useState(initialParts.d);
  const [selectedMonth, setSelectedMonth] = useState(initialParts.m);
  const [selectedYear, setSelectedYear] = useState(initialParts.y);

  // 1. Đây là code quản lý Bottom Sheet chọn chi nhánh và Menu chọn giới tính
  // 2. Cách code hoạt động: Điều khiển hiển thị Modal Bottom Sheet chi nhánh và Dropdown giới tính
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);

  // ==========================================
  // CÁC HÀM XỬ LÝ (HANDLERS)
  // ==========================================

  // 1. Đây là code để xử lý sự kiện quay lại màn hình trước
  // 2. Cách code hoạt động: Điều hướng người dùng quay lại /account-detail
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/account-detail');
    }
  };

  // 1. Đây là code xử lý chọn và nén ảnh đại diện sang chuỗi Base64 vĩnh viễn (Canvas & FileReader)
  // 2. Cách code hoạt động: Sử dụng FileReader để đọc file từ máy tính và thẻ HTML5 Canvas để resize ảnh tối đa 300x300px
  //    chất lượng jpeg 0.8, tạo ra chuỗi 'data:image/jpeg;base64,...' tồn tại vĩnh viễn. Tuyệt đối không dùng URL.createObjectURL (blob:...)
  //    để đảm bảo ảnh không bị mất sau khi người dùng Refresh / F5 trình duyệt.
  const handlePickAvatar = async () => {
    // Xử lý trực tiếp cho môi trường Web browser
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      try {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';
        document.body.appendChild(input);
        input.onchange = e => {
          const file = e.target.files?.[0];
          if (file) {
            compressImageFileToBase64(file, base64 => {
              if (base64) {
                setAvatarUri(base64);
              }
            }, 300, 0.8);
          }
          try {
            document.body.removeChild(input);
          } catch (_) {}
        };
        input.click();
        return;
      } catch (err) {
        console.warn('Web file input fallback error:', err);
      }
    }

    // Xử lý cho môi trường Native Mobile (iOS / Android)
    try {
      const {
        status
      } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alert(currentLang === 'en' ? 'Permission to access gallery is required!' : 'Cần cấp quyền truy cập thư viện ảnh!');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        if (asset.base64) {
          const base64Str = `data:image/jpeg;base64,${asset.base64}`;
          setAvatarUri(base64Str);
        } else if (asset.uri) {
          compressDataUriToBase64(asset.uri, compressed => {
            setAvatarUri(compressed || asset.uri);
          }, 300, 0.8);
        }
      }
    } catch (error) {
      console.warn('ImagePicker launch error:', error);
    }
  };

  // 1. Đây là code xử lý cập nhật ngày sinh từ bộ cuộn 3 cột
  // 2. Cách code hoạt động: Định dạng ngày, tháng, năm thành chuỗi DD/MM/YYYY chuẩn hóa và cập nhật vào state birthDate
  const handleUpdateDateWheel = (newD, newM, newY) => {
    setSelectedDay(newD);
    setSelectedMonth(newM);
    setSelectedYear(newY);
    const dd = String(newD).padStart(2, '0');
    const mm = String(newM).padStart(2, '0');
    const yyyy = String(newY);
    setBirthDate(`${dd}/${mm}/${yyyy}`);
  };

  /**
   * =========================================================================
   * HÀM XỬ LÝ LƯU THÔNG TIN HỒ SƠ (handleSaveProfile)
   * =========================================================================
   * GHI CHÚ TEST CASE (TRƯỜNG HỢP KIỂM THỬ) BẮT BUỘC:
   * (TC01) Lưu thành công khi nhập hợp lệ và đồng bộ ngay sang /account-detail & /account:
   *        - Nhập đầy đủ Tên, SĐT hợp lệ (10 chữ số), Email đúng chuẩn RFC, Chi nhánh chọn từ danh sách,
   *          chiều cao/cân nặng không âm. Sau khi bấm Lưu, dữ liệu cập nhật ngay lập tức vào Context
   *          và localStorage, router chuyển hướng về /account-detail hiển thị đầy đủ thông tin mới.
   * (TC02) Báo lỗi khi để trống Email hoặc Tên khách hàng:
   *        - Nếu để trống Tên khách hàng: Hiển thị lỗi "Vui lòng nhập tên khách hàng" dưới ô Tên.
   *        - Nếu để trống Email: Hiển thị lỗi "Vui lòng nhập email" dưới ô Email.
   *        - Nếu sai định dạng Email: Hiển thị lỗi "Email không đúng định dạng...".
   *        - Nếu SĐT để trống hoặc sai định dạng: Hiển thị lỗi tương ứng.
   *        - Nếu Chi nhánh chưa chọn: Hiển thị lỗi "Vui lòng chọn chi nhánh".
   *        - Nếu Chiều cao hoặc Cân nặng là số âm (< 0): Hiển thị lỗi không được là số âm.
   * (TC03) Chọn ngày sinh từ bộ cuộn 3 cột và cập nhật đúng định dạng DD/MM/YYYY:
   *        - Người dùng mở bộ chọn 3 cột bánh xe (1960 -> 2026), chọn Ngày (ví dụ 21),
   *          Tháng (ví dụ Tháng 9 / September), Năm (ví dụ 2000); ô Ngày sinh lập tức
   *          hiển thị "21/09/2000" và được lưu chuẩn hóa.
   * (TC04) Chọn ảnh đại diện mới từ thư viện ảnh thiết bị:
   *        - Bấm vào khung vuông avatar hoặc dòng chữ bên dưới, mở bộ chọn file ảnh (Web file picker / Mobile gallery),
   *          chọn ảnh mới từ máy; ảnh hiển thị ngay trên avatar khung vuông và lưu đồng bộ sang 2 màn hình kia.
   * =========================================================================
   */
  const handleSaveProfile = async () => {
    const newErrors = {};

    // 1. Kiểm tra Tên khách hàng *
    if (!fullName || !fullName.trim()) {
      newErrors.fullName = t('errRequiredName') || 'Vui lòng nhập tên khách hàng';
    }

    // 2. Kiểm tra Số điện thoại *
    if (!phoneNumber || !phoneNumber.trim()) {
      newErrors.phoneNumber = t('errRequiredPhone') || 'Vui lòng nhập số điện thoại';
    } else {
      const phoneDigits = phoneNumber.replace(/[\s.-]/g, '');
      if (!/^\d{9,11}$/.test(phoneDigits)) {
        newErrors.phoneNumber = t('errInvalidPhone') || 'Số điện thoại không hợp lệ (10 chữ số)';
      }
    }

    // 3. Kiểm tra Email *
    if (!email || !email.trim()) {
      newErrors.email = t('errRequiredEmail') || 'Vui lòng nhập email';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        newErrors.email = t('errInvalidEmail') || 'Email không đúng định dạng (ví dụ: example@domain.com)';
      }
    }

    // 4. Kiểm tra Chi nhánh *
    if (!branch || !branch.trim()) {
      newErrors.branch = t('errRequiredBranch') || 'Vui lòng chọn chi nhánh';
    }

    // 5. Kiểm tra Chiều cao (không âm)
    if (height && parseFloat(height) < 0) {
      newErrors.height = t('errNegativeHeight') || 'Chiều cao không được là số âm';
    }

    // 6. Kiểm tra Cân nặng (không âm)
    if (weight && parseFloat(weight) < 0) {
      newErrors.weight = t('errNegativeWeight') || 'Cân nặng không được là số âm';
    }

    // Nếu có lỗi thì cập nhật state errors và dừng lại
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Xóa lỗi cũ nếu kiểm tra thành công
    setErrors({});

    // Đây là code cập nhật thông tin hồ sơ và lưu trực tiếp lên cơ sở dữ liệu MySQL qua AppContext
    // Cách code hoạt động: Gửi payload hồ sơ tới PUT /api/member/profile và kiểm tra kết quả trả về trước khi đóng màn hình
    const saveRes = await updateUserProfile({
      memberId,
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email.trim(),
      birthDate: birthDate ? birthDate.trim() : '',
      height: height ? height.trim() : '0',
      weight: weight ? weight.trim() : '0',
      gender,
      address: address ? address.trim() : '',
      dependents,
      branch,
      avatar: avatarUri,
      avatarUri
    });

    if (saveRes && saveRes.success === false) {
      setErrors({ submit: saveRes.message || (currentLang === 'en' ? 'Unable to update profile' : 'Không thể cập nhật thông tin') });
      return;
    }

    // Quay lại màn hình /account-detail
    handleGoBack();
  };

  // Mảng ngày 1-31
  const daysArray = Array.from({
    length: 31
  }, (_, i) => i + 1);
  // Mảng tháng 1-12
  const monthsArray = Array.from({
    length: 12
  }, (_, i) => i + 1);
  // Mảng năm 1960-2026 (67 năm)
  const yearsArray = Array.from({
    length: 2026 - 1960 + 1
  }, (_, i) => 1960 + i);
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
      }]}>{t('updateProfileTitle') || 'Cập nhật thông tin'}</Text><View style={styles.headerRightPlaceholder} /></View><ScrollView style={[styles.scrollView, {
      backgroundColor: colors.screenBg
    }]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}><View style={[styles.formCard, {
        backgroundColor: colors.cardBg,
        borderColor: colors.cardBorder
      }]}><TouchableOpacity style={styles.avatarSection} activeOpacity={0.7} onPress={handlePickAvatar}><View style={[styles.avatarSquareBox, {
            backgroundColor: isDarkMode ? '#1E293B' : '#EBF5FF',
            borderColor: isDarkMode ? '#334155' : '#BFDBFE'
          }]}>{avatarUri ? <Image source={{
              uri: avatarUri
            }} style={styles.avatarSquareImage} resizeMode="cover" /> : <Ionicons name="person" size={54} color="#0088FF" />}</View><Text style={[styles.changeAvatarText, {
            color: isDarkMode ? '#94A3B8' : '#374151'
          }]}>{t('tapToChangeAvatar') || 'Nhấn để thay đổi ảnh đại diện'}</Text></TouchableOpacity><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('memberIdLabel') || 'Mã hội viên'}{" "}<Text style={styles.requiredStar}>*</Text></Text><View style={[styles.inputBox, styles.readOnlyInput, {
            backgroundColor: isDarkMode ? '#0F172A' : '#F9FAFB',
            borderColor: colors.cardBorder
          }]}><TextInput value={memberId} editable={false} style={[styles.inputInner, {
              color: isDarkMode ? '#94A3B8' : '#6B7280'
            }]} /></View></View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('customerNameLabel') || 'Tên khách hàng'}{" "}<Text style={styles.requiredStar}>*</Text></Text><View style={[styles.inputBox, errors.fullName && styles.inputErrorBorder, {
            backgroundColor: colors.inputBg,
            borderColor: errors.fullName ? '#EF4444' : colors.inputBorder
          }]}><TextInput value={fullName} onChangeText={val => {
              setFullName(val);
              if (errors.fullName) setErrors(prev => ({
                ...prev,
                fullName: null
              }));
            }} onFocus={() => setShowDatePicker(false)} placeholder={t('customerNameLabel') || 'Tên khách hàng'} placeholderTextColor="#94A3B8" style={[styles.inputInner, {
              color: colors.textPrimary
            }]} /></View>{errors.fullName && <Text style={styles.errorMessageText}>{errors.fullName}</Text>}</View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('phoneNumberLabel') || 'Số điện thoại'}{" "}<Text style={styles.requiredStar}>*</Text></Text><View style={[styles.inputBox, errors.phoneNumber && styles.inputErrorBorder, {
            backgroundColor: colors.inputBg,
            borderColor: errors.phoneNumber ? '#EF4444' : colors.inputBorder
          }]}><TextInput value={phoneNumber} onChangeText={val => {
              setPhoneNumber(val);
              if (errors.phoneNumber) setErrors(prev => ({
                ...prev,
                phoneNumber: null
              }));
            }} onFocus={() => setShowDatePicker(false)} keyboardType="phone-pad" placeholder={t('phoneNumberLabel') || 'Số điện thoại'} placeholderTextColor="#94A3B8" style={[styles.inputInner, {
              color: colors.textPrimary
            }]} /></View>{errors.phoneNumber && <Text style={styles.errorMessageText}>{errors.phoneNumber}</Text>}</View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('emailLabel') || 'Email'}{" "}<Text style={styles.requiredStar}>*</Text></Text><View style={[styles.inputBox, errors.email && styles.inputErrorBorder, {
            backgroundColor: colors.inputBg,
            borderColor: errors.email ? '#EF4444' : colors.inputBorder
          }]}><TextInput value={email} onChangeText={val => {
              setEmail(val);
              if (errors.email) setErrors(prev => ({
                ...prev,
                email: null
              }));
            }} onFocus={() => setShowDatePicker(false)} keyboardType="email-address" autoCapitalize="none" placeholder={t('emailLabel') || 'Email'} placeholderTextColor="#94A3B8" style={[styles.inputInner, {
              color: colors.textPrimary
            }]} /></View>{errors.email && <Text style={styles.errorMessageText}>{errors.email}</Text>}<Text style={[styles.emailHelperNote, {
            color: isDarkMode ? '#94A3B8' : '#374151'
          }]}><Text style={styles.requiredStar}>{"* "}</Text>{t('emailHelperText') || 'Email này sẽ được dùng để nhận thông tin, khi chúng tôi khôi phục mật khẩu của bạn hoặc các thông tin quan trọng khác!'}</Text></View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('birthDateLabel') || 'Ngày sinh'}</Text><TouchableOpacity style={[styles.inputBox, styles.selectInputBox, {
            backgroundColor: colors.inputBg,
            borderColor: colors.inputBorder
          }]} activeOpacity={0.7} onPress={() => setShowDatePicker(prev => !prev)}><Text style={[styles.selectValueText, {
              color: birthDate ? colors.textPrimary : '#94A3B8'
            }]}>{birthDate || 'DD/MM/YYYY'}</Text><Ionicons name="calendar-outline" size={19} color="#0088FF" /></TouchableOpacity>{showDatePicker && <View style={[styles.wheelContainer, {
            backgroundColor: isDarkMode ? '#1E293B' : '#FAFAFA',
            borderColor: isDarkMode ? '#334155' : '#E5E7EB'
          }]}><View style={[styles.wheelHighlightBar, {
              backgroundColor: isDarkMode ? '#2C3038' : '#F3F4F6'
            }]} pointerEvents="none" /><View style={styles.wheelColumnsRow}><View style={styles.wheelColumn}><ScrollView style={styles.wheelScroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.wheelScrollContent}>{daysArray.map(dayNum => {
                    const isSel = dayNum === selectedDay;
                    return <TouchableOpacity key={`d-${dayNum}`} style={styles.wheelItem} onPress={() => handleUpdateDateWheel(dayNum, selectedMonth, selectedYear)}><Text style={[styles.wheelItemText, {
                        color: isSel ? '#0088FF' : isDarkMode ? '#94A3B8' : '#4B5563'
                      }, isSel && styles.wheelItemTextActive]}>{String(dayNum).padStart(2, '0')}</Text></TouchableOpacity>;
                  })}</ScrollView></View><View style={styles.wheelColumn}><ScrollView style={styles.wheelScroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.wheelScrollContent}>{monthsArray.map(mNum => {
                    const isSel = mNum === selectedMonth;
                    const label = currentLang === 'en' ? MONTHS_LIST_EN[mNum - 1] : MONTHS_LIST_VI[mNum - 1];
                    return <TouchableOpacity key={`m-${mNum}`} style={styles.wheelItem} onPress={() => handleUpdateDateWheel(selectedDay, mNum, selectedYear)}><Text style={[styles.wheelItemText, {
                        color: isSel ? '#0088FF' : isDarkMode ? '#94A3B8' : '#4B5563'
                      }, isSel && styles.wheelItemTextActive]} numberOfLines={1}>{label}</Text></TouchableOpacity>;
                  })}</ScrollView></View><View style={styles.wheelColumn}><ScrollView style={styles.wheelScroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.wheelScrollContent}>{yearsArray.map(yNum => {
                    const isSel = yNum === selectedYear;
                    return <TouchableOpacity key={`y-${yNum}`} style={styles.wheelItem} onPress={() => handleUpdateDateWheel(selectedDay, selectedMonth, yNum)}><Text style={[styles.wheelItemText, {
                        color: isSel ? '#0088FF' : isDarkMode ? '#94A3B8' : '#4B5563'
                      }, isSel && styles.wheelItemTextActive]}>{yNum}</Text></TouchableOpacity>;
                  })}</ScrollView></View></View></View>}</View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('heightLabel') || 'Chiều cao (cm)'}</Text><View style={[styles.inputBox, errors.height && styles.inputErrorBorder, {
            backgroundColor: colors.inputBg,
            borderColor: errors.height ? '#EF4444' : colors.inputBorder
          }]}><TextInput value={height} onChangeText={val => {
              setHeight(val);
              if (errors.height) setErrors(prev => ({
                ...prev,
                height: null
              }));
            }} onFocus={() => {
              setShowDatePicker(false);
              if (height === '0') setHeight('');
            }} onBlur={() => {
              if (!height || !height.trim()) setHeight('0');
            }} keyboardType="numeric" placeholder="0" placeholderTextColor="#94A3B8" style={[styles.inputInner, {
              color: colors.textPrimary
            }]} /></View>{errors.height && <Text style={styles.errorMessageText}>{errors.height}</Text>}</View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('weightLabel') || 'Cân nặng (kg)'}</Text><View style={[styles.inputBox, errors.weight && styles.inputErrorBorder, {
            backgroundColor: colors.inputBg,
            borderColor: errors.weight ? '#EF4444' : colors.inputBorder
          }]}><TextInput value={weight} onChangeText={val => {
              setWeight(val);
              if (errors.weight) setErrors(prev => ({
                ...prev,
                weight: null
              }));
            }} onFocus={() => {
              setShowDatePicker(false);
              if (weight === '0') setWeight('');
            }} onBlur={() => {
              if (!weight || !weight.trim()) setWeight('0');
            }} keyboardType="numeric" placeholder="0" placeholderTextColor="#94A3B8" style={[styles.inputInner, {
              color: colors.textPrimary
            }]} /></View>{errors.weight && <Text style={styles.errorMessageText}>{errors.weight}</Text>}</View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('genderLabel') || 'Giới tính'}</Text><TouchableOpacity style={[styles.inputBox, styles.selectInputBox, {
            backgroundColor: colors.inputBg,
            borderColor: colors.inputBorder
          }]} activeOpacity={0.7} onPress={() => {
            setShowDatePicker(false);
            setShowGenderModal(true);
          }}><Text style={[styles.selectValueText, {
              color: colors.textPrimary
            }]}>{getGenderDisplay(gender, currentLang)}</Text><Ionicons name="chevron-down" size={18} color="#0088FF" /></TouchableOpacity></View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('addressLabel') || 'Địa chỉ'}</Text><View style={[styles.inputBox, {
            backgroundColor: colors.inputBg,
            borderColor: colors.inputBorder
          }]}><TextInput value={address} onChangeText={setAddress} onFocus={() => setShowDatePicker(false)} placeholder={t('addressLabel') || 'Địa chỉ'} placeholderTextColor="#94A3B8" style={[styles.inputInner, {
              color: colors.textPrimary
            }]} /></View></View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('dependentsLabel') || 'Người phụ thuộc'}</Text><View style={[styles.inputBox, styles.readOnlyInput, {
            backgroundColor: isDarkMode ? '#0F172A' : '#F3F4F6',
            borderColor: colors.cardBorder
          }]}><TextInput value={t('noDependents') || 'Chưa có người phụ thuộc'} editable={false} style={[styles.inputInner, {
              color: '#6B7280'
            }]} /></View></View><View style={styles.formGroup}><Text style={[styles.fieldLabelText, {
            color: colors.textPrimary
          }]}>{t('branchLabel') || 'Chi nhánh'}{" "}<Text style={styles.requiredStar}>*</Text></Text><TouchableOpacity style={[styles.branchSelectBox, errors.branch && styles.inputErrorBorder, {
            backgroundColor: colors.inputBg,
            borderColor: errors.branch ? '#EF4444' : colors.inputBorder
          }]} activeOpacity={0.7} onPress={() => {
            setShowDatePicker(false);
            setShowBranchModal(true);
          }}><Text style={[styles.branchSelectText, {
              color: colors.textPrimary
            }]} numberOfLines={2}>{branch}</Text><Ionicons name="chevron-down" size={20} color="#0088FF" style={styles.branchSelectChevron} /></TouchableOpacity>{errors.branch && <Text style={styles.errorMessageText}>{errors.branch}</Text>}</View>{errors.submit && <Text style={[styles.errorMessageText, { marginBottom: 8 }]}>{errors.submit}</Text>}<TouchableOpacity style={styles.saveButton} activeOpacity={0.85} onPress={handleSaveProfile}><Text style={styles.saveButtonText}>{t('saveBtn') || 'Lưu'}</Text></TouchableOpacity></View></ScrollView><Modal visible={showBranchModal} transparent animationType="slide" onRequestClose={() => setShowBranchModal(false)}><TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowBranchModal(false)}><TouchableOpacity style={[styles.bottomSheetContainer, {
          backgroundColor: colors.cardBg
        }]} activeOpacity={1}><View style={[styles.sheetHandleBar, {
            backgroundColor: isDarkMode ? '#475569' : '#D1D5DB'
          }]} /><Text style={[styles.sheetTitle, {
            color: colors.textPrimary
          }]}>{t('branchLabel') || 'Chi nhánh'}</Text><FlatList data={Array.isArray(mockDb?.branches) && mockDb.branches.length > 0 ? mockDb.branches : BRANCH_LIST} keyExtractor={item => item.id} showsVerticalScrollIndicator={false} contentContainerStyle={styles.branchListContent} renderItem={({
            item
          }) => {
            const isSelected = branch === item.name;
            return <TouchableOpacity style={[styles.branchListItem, isSelected && styles.branchListItemSelected]} activeOpacity={0.7} onPress={() => {
              setBranch(item.name);
              if (errors.branch) setErrors(prev => ({
                ...prev,
                branch: null
              }));
              setShowBranchModal(false);
            }}><View style={styles.branchItemTextGroup}><Text style={[styles.branchItemName, {
                  color: isSelected ? '#FFFFFF' : colors.textPrimary
                }]}>{item.name}</Text><Text style={[styles.branchItemAddress, {
                  color: isSelected ? 'rgba(255, 255, 255, 0.85)' : isDarkMode ? '#94A3B8' : '#6B7280'
                }]}>{item.address}</Text></View>{isSelected && <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" style={styles.checkIcon} />}</TouchableOpacity>;
          }} /></TouchableOpacity></TouchableOpacity></Modal><Modal visible={showGenderModal} transparent animationType="fade" onRequestClose={() => setShowGenderModal(false)}><TouchableOpacity style={styles.modalBackdropCenter} activeOpacity={1} onPress={() => setShowGenderModal(false)}><View style={[styles.genderModalCard, {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder
        }]}><Text style={[styles.genderModalTitle, {
            color: colors.textPrimary
          }]}>{t('genderLabel') || 'Giới tính'}</Text>{GENDER_OPTIONS.map(gOpt => {
            const isSelected = gender === gOpt.key;
            const label = currentLang === 'en' ? gOpt.en : gOpt.vi;
            return <TouchableOpacity key={gOpt.key} style={[styles.genderOptionRow, isSelected && {
              backgroundColor: isDarkMode ? '#1E3A8A' : '#EFF6FF'
            }]} onPress={() => {
              setGender(gOpt.key);
              setShowGenderModal(false);
            }} activeOpacity={0.7}><Text style={[styles.genderOptionText, {
                color: isSelected ? '#0088FF' : colors.textPrimary
              }, isSelected && {
                fontWeight: '600'
              }]}>{label}</Text>{isSelected && <Ionicons name="checkmark" size={18} color="#0088FF" />}</TouchableOpacity>;
          })}</View></TouchableOpacity></Modal></ScreenTransitionWrapper></SafeAreaView>;
}

// 1. Đây là code định nghĩa bảng kiểu dáng StyleSheet cho Màn hình Cập nhật thông tin
// 2. Cách code hoạt động: Tuân thủ quy tắc paddingTop: 56px tránh camera Dynamic Island, không sử dụng thuộc tính viết tắt background và tích hợp outlineStyle: 'none' cho TextInput
const styles = StyleSheet.create({
  // 1. Đây là style cho SafeAreaView toàn trang
  // 2. Cách code hoạt động: flex: 1 chiếm toàn không gian
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F4F7'
  },
  // 1. Đây là style cho Header cố định trên cùng
  // 2. Cách code hoạt động: paddingTop: 56px tránh camera Dynamic Island, căn đều nút back và tiêu đề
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
  // 1. Đây là style cho nút mũi tên quay về
  // 2. Cách code hoạt động: width: 36px, height: 36px, căn giữa icon
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  // 1. Đây là style cho tiêu đề Header
  // 2. Cách code hoạt động: fontSize: 18px, fontWeight: '600'
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center'
  },
  // 1. Đây là style cho khoảng đệm bên phải để cân bằng với nút back
  // 2. Cách code hoạt động: width: 36px
  headerRightPlaceholder: {
    width: 36
  },
  // 1. Đây là style cho ScrollView cuộn trang
  // 2. Cách code hoạt động: flex: 1
  scrollView: {
    flex: 1,
    backgroundColor: '#F2F4F7'
  },
  // 1. Đây là style cho nội dung cuộn bên trong ScrollView
  // 2. Cách code hoạt động: paddingTop: 14px, paddingBottom: 36px
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 36
  },
  // 1. Đây là style cho Khung Form trắng bo góc
  // 2. Cách code hoạt động: borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 36, đổ bóng nhẹ
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 36,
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
  // 1. Đây là style cho Khu vực chọn ảnh đại diện bọc ngoài
  // 2. Cách code hoạt động: alignItems: 'center' căn giữa khung ảnh và dòng chữ bên dưới
  avatarSection: {
    alignItems: 'center',
    marginBottom: 16
  },
  // 1. Đây là style cho khung vuông chọn ảnh đại diện
  // 2. Cách code hoạt động: width: 88, height: 88, borderRadius: 12, backgroundColor: '#EBF5FF', căn giữa icon person
  avatarSquareBox: {
    width: 88,
    height: 88,
    borderRadius: 12,
    backgroundColor: '#EBF5FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    overflow: 'hidden'
  },
  // 1. Đây là style cho ảnh đại diện đã chọn trong khung vuông
  // 2. Cách code hoạt động: width: 88, height: 88, borderRadius: 12 lấp đầy khung
  avatarSquareImage: {
    width: 88,
    height: 88,
    borderRadius: 12
  },
  // 1. Đây là style cho dòng chữ "Nhấn để thay đổi ảnh đại diện"
  // 2. Cách code hoạt động: marginTop: 8px, marginBottom: 4px, fontSize: 13.5px, color: '#374151'
  changeAvatarText: {
    marginTop: 8,
    marginBottom: 4,
    fontSize: 13.5,
    fontFamily: FONT_MEDIUM,
    color: '#374151',
    textAlign: 'center'
  },
  // 1. Đây là style cho từng nhóm trường thông tin (Form Group)
  // 2. Cách code hoạt động: marginBottom: 14px tạo khoảng cách thoáng giữa các trường
  formGroup: {
    marginBottom: 14
  },
  // 1. Đây là style cho nhãn tên trường thông tin
  // 2. Cách code hoạt động: fontSize: 13.5px, fontWeight: '500', marginBottom: 6px
  fieldLabelText: {
    fontSize: 13.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    marginBottom: 6
  },
  // 1. Đây là style cho dấu sao bắt buộc màu đỏ
  // 2. Cách code hoạt động: color: '#EF4444'
  requiredStar: {
    color: '#EF4444',
    fontWeight: '700'
  },
  // 1. Đây là style cho khung nhập liệu (Input Box)
  // 2. Cách code hoạt động: height: 46px, borderRadius: 8px, borderWidth: 1px, borderColor: '#E5E7EB', paddingHorizontal: 14px, justifyContent: 'center'
  inputBox: {
    height: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    justifyContent: 'center'
  },
  // 1. Đây là style cho TextInput bên trong khung nhập
  // 2. Cách code hoạt động: flex: 1, fontSize: 14.5px, tích hợp outlineStyle: 'none' để không bị viền xanh trên Web
  inputInner: {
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
  // 1. Đây là style cho ô chỉ đọc (Read Only)
  // 2. Cách code hoạt động: backgroundColor: '#F9FAFB'
  readOnlyInput: {
    backgroundColor: '#F9FAFB'
  },
  // 1. Đây là style cho ô chọn kiểu select (Ngày sinh / Giới tính)
  // 2. Cách code hoạt động: flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
  selectInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  // 1. Đây là style cho chữ hiển thị giá trị đang chọn trong ô select
  // 2. Cách code hoạt động: fontSize: 14.5px
  selectValueText: {
    fontSize: 14.5,
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là style cho ô chọn Chi nhánh (cao ~58px)
  // 2. Cách code hoạt động: minHeight: 56px, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
  branchSelectBox: {
    minHeight: 56,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  // 1. Đây là style cho chữ tên chi nhánh trong ô chọn
  // 2. Cách code hoạt động: flex: 1, fontSize: 14.5px, fontWeight: '500', marginRight: 8
  branchSelectText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '500',
    fontFamily: FONT_MEDIUM,
    marginRight: 8,
    lineHeight: 20
  },
  // 1. Đây là style cho icon mũi tên trong ô chọn chi nhánh
  branchSelectChevron: {
    flexShrink: 0
  },
  // 1. Đây là style cho dòng chú thích bên dưới Email
  // 2. Cách code hoạt động: fontSize: 12px, lineHeight: 17px, marginTop: 6px, color: '#374151'
  emailHelperNote: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
    color: '#374151',
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là style cho viền đỏ báo lỗi khi form không hợp lệ
  // 2. Cách code hoạt động: borderColor: '#EF4444', borderWidth: 1.5px
  inputErrorBorder: {
    borderColor: '#EF4444',
    borderWidth: 1.5
  },
  // 1. Đây là style cho thông báo lỗi Error Message
  // 2. Cách code hoạt động: color: '#EF4444', fontSize: 12px, marginTop: 4px
  errorMessageText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    fontFamily: FONT_MEDIUM
  },
  // 1. Đây là style cho Khung cuộn chọn ngày sinh bánh xe 3 cột (Wheel Picker)
  // 2. Cách code hoạt động: height: 160px, borderRadius: 12, borderWidth: 1, marginTop: 8px, position: 'relative', overflow: 'hidden'
  wheelContainer: {
    height: 160,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 8,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center'
  },
  // 1. Đây là style cho thanh ngang highlight xám nhạt ở chính giữa bộ cuộn ngày sinh
  // 2. Cách code hoạt động: position: 'absolute', top: 61px, left: 8px, right: 8px, height: 38px, borderRadius: 8px, backgroundColor: '#F3F4F6'
  wheelHighlightBar: {
    position: 'absolute',
    top: 61,
    left: 8,
    right: 8,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F3F4F6'
  },
  // 1. Đây là style cho hàng chứa 3 cột ngày, tháng, năm
  // 2. Cách code hoạt động: flexDirection: 'row', flex: 1, zIndex: 2
  wheelColumnsRow: {
    flexDirection: 'row',
    flex: 1,
    zIndex: 2
  },
  // 1. Đây là style cho từng cột trong bộ cuộn
  // 2. Cách code hoạt động: flex: 1, alignItems: 'center'
  wheelColumn: {
    flex: 1,
    alignItems: 'center'
  },
  // 1. Đây là style cho vùng cuộn ScrollView của từng cột
  // 2. Cách code hoạt động: width: '100%'
  wheelScroll: {
    width: '100%'
  },
  // 1. Đây là style cho nội dung cuộn bên trong từng cột
  // 2. Cách code hoạt động: paddingVertical: 61px để mục đầu tiên và cuối cùng có thể cuộn đúng vị trí thanh highlight ở chính giữa
  wheelScrollContent: {
    paddingVertical: 61,
    alignItems: 'center'
  },
  // 1. Đây là style cho từng mục trong cột cuộn
  // 2. Cách code hoạt động: height: 38px, justifyContent: 'center', alignItems: 'center', width: '100%'
  wheelItem: {
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 4
  },
  // 1. Đây là style cho chữ số trong từng mục cuộn
  // 2. Cách code hoạt động: fontSize: 14.5px, fontFamily: FONT_MEDIUM
  wheelItemText: {
    fontSize: 14.5,
    fontFamily: FONT_MEDIUM,
    color: '#4B5563'
  },
  // 1. Đây là style cho chữ số khi đang được chọn
  // 2. Cách code hoạt động: color: '#0088FF', fontWeight: '700', fontSize: 15.5px
  wheelItemTextActive: {
    color: '#0088FF',
    fontWeight: '700',
    fontFamily: FONT_BOLD,
    fontSize: 15.5
  },
  // 1. Đây là style cho nút Lưu lớn màu xanh dương ở chân form
  // 2. Cách code hoạt động: backgroundColor: '#0088FF', height: 48px, borderRadius: 10px, marginTop: 22px, justifyContent: 'center', alignItems: 'center'
  saveButton: {
    backgroundColor: '#0088FF',
    height: 48,
    borderRadius: 10,
    marginTop: 22,
    justifyContent: 'center',
    alignItems: 'center',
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
  // 1. Đây là style cho chữ "Lưu" trong nút Lưu
  // 2. Cách code hoạt động: color: '#FFFFFF', fontWeight: '600', fontSize: 16px
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    fontSize: 16
  },
  // 1. Đây là style cho lớp nền tối mờ Backdrop của Modal (sát đáy cho Bottom Sheet)
  // 2. Cách code hoạt động: flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end'
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  // 1. Đây là style cho lớp nền tối mờ Backdrop căn giữa cho Modal Giới tính
  // 2. Cách code hoạt động: flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center'
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 1. Đây là style cho Bottom Sheet chọn chi nhánh nằm sát mép dưới màn hình
  // 2. Cách code hoạt động: borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '75%', paddingHorizontal: 16, paddingBottom: 28, paddingTop: 12
  bottomSheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '75%',
    paddingHorizontal: 16,
    paddingBottom: 28,
    paddingTop: 12
  },
  // 1. Đây là style cho thanh gạch ngang nhỏ kéo ở đỉnh Bottom Sheet 40x4px
  // 2. Cách code hoạt động: width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12
  sheetHandleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12
  },
  // 1. Đây là style cho tiêu đề Bottom Sheet
  // 2. Cách code hoạt động: fontSize: 18px, fontWeight: '600', textAlign: 'center', marginBottom: 14px
  sheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center',
    marginBottom: 14
  },
  // 1. Đây là style cho danh sách FlatList các chi nhánh
  branchListContent: {
    paddingBottom: 16
  },
  // 1. Đây là style cho từng dòng chi nhánh trong Bottom Sheet (danh sách phẳng, thoáng đãng)
  // 2. Cách code hoạt động: paddingVertical: 12px, paddingHorizontal: 14px, borderRadius: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
  branchListItem: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  // 1. Đây là style cho dòng chi nhánh khi đang được chọn
  // 2. Cách code hoạt động: backgroundColor: '#0088FF'
  branchListItemSelected: {
    backgroundColor: '#0088FF'
  },
  // 1. Đây là style cho cụm tên và địa chỉ chi nhánh
  branchItemTextGroup: {
    flex: 1,
    marginRight: 8
  },
  // 1. Đây là style cho dòng 1: Tên chi nhánh
  // 2. Cách code hoạt động: fontSize: 15.5px, fontWeight: '600', marginBottom: 3px
  branchItemName: {
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    marginBottom: 3
  },
  // 1. Đây là style cho dòng 2: Địa chỉ chi tiết chi nhánh
  // 2. Cách code hoạt động: fontSize: 13px, color: '#6B7280'
  branchItemAddress: {
    fontSize: 13,
    fontFamily: FONT_REGULAR
  },
  // 1. Đây là style cho icon checkmark khi chi nhánh được chọn
  checkIcon: {
    marginLeft: 6
  },
  // 1. Đây là style cho Modal chọn Giới tính
  // 2. Cách code hoạt động: borderRadius: 16, padding: 18, marginHorizontal: 24, width: '85%', borderWidth: 1
  genderModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 24,
    width: '85%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  // 1. Đây là style cho tiêu đề modal giới tính
  genderModalTitle: {
    fontSize: 17,
    fontWeight: '600',
    fontFamily: FONT_SEMIBOLD,
    textAlign: 'center',
    marginBottom: 14
  },
  // 1. Đây là style cho từng dòng chọn giới tính
  genderOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 6
  },
  // 1. Đây là style cho chữ giới tính
  genderOptionText: {
    fontSize: 15,
    fontFamily: FONT_MEDIUM
  }
});
