import React, { useState, useEffect, useMemo, useRef } from "react";
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, ScrollView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../context/AppContext";
import { router, Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Ngôn ngữ và Giao diện từ AppContext
// 2. Cách code hoạt động: Giúp đồng bộ trạng thái EN / VI giữa /login, /register, /home, /account thông qua React Context và localStorage
// 1. Đây là code định nghĩa kho từ điển song ngữ dành riêng cho màn hình Đăng ký
// 2. Cách code hoạt động: Chứa danh sách đầy đủ các nhãn, placeholder, thông báo hướng dẫn bằng cả 2 ngôn ngữ VI và EN
const registerTranslations = {
  VI: {
    title: 'ĐĂNG KÝ',
    branchLabel: 'Chi nhánh đăng ký',
    defaultBranch: 'GAYS STATION DEMO',
    branchHelper: '* Thông tin của bạn sẽ được tìm thấy tại chi nhánh này!',
    customerName: 'Tên khách hàng',
    customerNamePlaceholder: 'Tên Hội Viên',
    phone: 'Số điện thoại',
    phonePlaceholder: 'Điện Thoại',
    email: 'Email',
    emailPlaceholder: 'Email',
    emailHelper: '* Email này sẽ được dùng để nhận thông tin, khi chúng tôi khôi phục mật khẩu của bạn hoặc các thông tin quan trọng khác!',
    gender: 'Giới tính',
    genderPlaceholder: 'Chọn giới tính',
    genderMale: 'Nam',
    genderFemale: 'Nữ',
    genderOther: 'Khác',
    password: 'Mật khẩu',
    passwordPlaceholder: 'Mật khẩu',
    confirmPassword: 'Xác nhận mật khẩu',
    confirmPasswordPlaceholder: 'Xác nhận mật khẩu',
    registerBtn: 'Đăng ký',
    alreadyHaveAccount: 'Đã có tài khoản? Đăng nhập',
    processingMsg: 'Đang xử lý kích hoạt...'
  },
  EN: {
    title: 'REGISTER',
    branchLabel: 'Registration Branch',
    defaultBranch: 'GAYS STATION DEMO',
    branchHelper: '* Your information will be found at this branch!',
    customerName: 'Customer Name',
    customerNamePlaceholder: 'Member Name',
    phone: 'Phone Number',
    phonePlaceholder: 'Phone',
    email: 'Email',
    emailPlaceholder: 'Email',
    emailHelper: '* This email will be used to receive information when recovering your password or other important updates!',
    gender: 'Gender',
    genderPlaceholder: 'Select gender',
    genderMale: 'Male',
    genderFemale: 'Female',
    genderOther: 'Other',
    password: 'Password',
    passwordPlaceholder: 'Password',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: 'Confirm password',
    registerBtn: 'Register',
    alreadyHaveAccount: 'Already have an account? Login',
    processingMsg: 'Activating account...'
  }
};
export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const redirectTimerRef = useRef(null);
  const userInteractedFieldsRef = useRef(new Set());

  // 1. Đây là code để kết nối trạng thái Ngôn ngữ và hàm kích hoạt tài khoản App từ AppContext
  // 2. Cách code hoạt động: Sử dụng currentLang, setCurrentLang, mockDb.branches và registerUser để kích hoạt tài khoản trên MySQL
  const {
    currentLang,
    setCurrentLang,
    registerUser,
    mockDb
  } = useApp();
  const langUpper = (currentLang || 'vi').toUpperCase();
  const tr = registerTranslations[langUpper] || registerTranslations.VI;

  // 1. Đây là code để khai báo trạng thái thông báo lỗi và thành công nội tuyến trên form Đăng ký
  // 2. Cách code hoạt động: Hiển thị khung thông báo ngay trên form thay thế hộp thoại alert chặn luồng khi thiếu dữ liệu, sai chi nhánh hoặc kích hoạt thành công
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Đây là code để khởi tạo các state nhập liệu rỗng sạch hoàn toàn khi mở màn hình Đăng ký
  // 2. Cách code hoạt động: Luôn giữ '' cho Họ tên, SĐT, Email, Mật khẩu và Xác nhận mật khẩu để chặn triệt để việc tự điền thông tin cũ
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Đây là code để chuẩn hóa danh sách chi nhánh thực tế đồng bộ từ bảng branches MySQL
  // Cách code hoạt động: Nạp đối tượng { id, code, name } từ mockDb.branches (giữ fallback chuẩn nếu chưa kịp tải bootstrap) để truyền chính xác branchId và tên chi nhánh lên API
  const branchOptions = useMemo(() => {
    if (Array.isArray(mockDb?.branches) && mockDb.branches.length > 0) {
      return mockDb.branches
        .filter((b) => b && (b.name || b.id))
        .map((b) => ({
          id: b.id || '',
          code: b.code || b.shortCode || '',
          name: b.name || b.id
        }));
    }
    return [
      { id: 'branch-1', code: 'Q12', name: 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12' },
      { id: 'branch-2', code: 'GV', name: 'Gays Station Quang Trung Gò Vấp' },
      { id: 'branch-3', code: 'TB', name: 'Gays Station Tân Bình' }
    ];
  }, [mockDb?.branches]);

  const [selectedBranchId, setSelectedBranchId] = useState(branchOptions[0]?.id || 'branch-1');
  const [selectedBranch, setSelectedBranch] = useState(branchOptions[0]?.name || 'Gays Station 342 Tô Ký Tân Chánh Hiệp Quận 12');
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);

  // Đây là code để đồng bộ chi nhánh đang chọn khi mockDb.branches từ MySQL nạp xong
  // Cách code hoạt động: Cập nhật lại branchId và tên chuẩn nếu danh sách từ MySQL vừa tải về mà giá trị mặc định chưa khớp
  useEffect(() => {
    if (branchOptions.length === 0) return;
    const matched = branchOptions.find(
      (b) => b.id === selectedBranchId || b.name === selectedBranch
    );
    if (matched) {
      if (matched.id !== selectedBranchId) setSelectedBranchId(matched.id);
      if (matched.name !== selectedBranch) setSelectedBranch(matched.name);
    } else {
      setSelectedBranchId(branchOptions[0].id);
      setSelectedBranch(branchOptions[0].name);
    }
  }, [branchOptions, selectedBranchId, selectedBranch]);

  // 1. Đây là code để khai báo trạng thái quản lý chọn Giới tính
  // 2. Cách code hoạt động: Lưu key giới tính đang chọn ('nam' | 'nu' | 'khac') và showGenderDropdown điều khiển đóng/mở danh sách xổ xuống
  const [selectedGenderKey, setSelectedGenderKey] = useState('');
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);

  // Trạng thái ẩn/hiện cho 2 ô mật khẩu riêng biệt
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Đây là code để chặn triệt để trình duyệt (Chrome) tự động điền thông tin quản trị (/project/login) vào form Đăng ký App trên Web
  // Cách code hoạt động: Xóa rỗng state nhạy cảm khi mở màn hình, gắn thuộc tính autocomplete="off"/"new-password", đổi thuộc tính name riêng biệt không trùng login, tạm khóa readOnly ngắn lúc khởi tạo để ngăn Chrome Password Manager tiêm giá trị ngầm và tự mở khóa ngay khi người dùng chạm hoặc lấy nét ô nhập
  useEffect(() => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    userInteractedFieldsRef.current.clear();

    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return undefined;
    }

    const fieldConfigs = [
      { id: 'gs_member_reg_name', autoComplete: 'off', isSecret: false },
      { id: 'gs_member_reg_phone', autoComplete: 'off', isSecret: false },
      { id: 'gs_member_reg_email', autoComplete: 'off', isSecret: true, clearState: () => setEmail('') },
      { id: 'gs_member_reg_pwd', autoComplete: 'new-password', isSecret: true, clearState: () => setPassword('') },
      { id: 'gs_member_reg_confirm_pwd', autoComplete: 'new-password', isSecret: true, clearState: () => setConfirmPassword('') }
    ];

    const cleanups = [];
    const applyProtection = () => {
      fieldConfigs.forEach((cfg) => {
        const el = document.getElementById(cfg.id);
        if (!el) return;
        el.setAttribute('autocomplete', cfg.autoComplete);
        el.setAttribute('name', cfg.id);
        el.setAttribute('data-lpignore', 'true');
        el.setAttribute('data-form-type', 'other');
        el.setAttribute('aria-autocomplete', 'none');

        const markAndUnlock = () => {
          userInteractedFieldsRef.current.add(cfg.id);
          if (el.readOnly) {
            el.readOnly = false;
          }
        };

        if (!userInteractedFieldsRef.current.has(cfg.id)) {
          el.readOnly = true;
          if (cfg.isSecret && el.value) {
            el.value = '';
            if (cfg.clearState) cfg.clearState();
          }
        }

        const events = ['pointerdown', 'mousedown', 'touchstart', 'focus', 'keydown'];
        events.forEach((evtName) => el.addEventListener(evtName, markAndUnlock));
        cleanups.push(() => {
          events.forEach((evtName) => el.removeEventListener(evtName, markAndUnlock));
        });
      });
    };

    applyProtection();
    const unlockTimer = setTimeout(() => {
      fieldConfigs.forEach((cfg) => {
        const el = document.getElementById(cfg.id);
        if (!el) return;
        if (!userInteractedFieldsRef.current.has(cfg.id) && cfg.isSecret && el.value) {
          el.value = '';
          if (cfg.clearState) cfg.clearState();
        }
        el.readOnly = false;
      });
    }, 160);

    const sweepTimer = setTimeout(() => {
      fieldConfigs.forEach((cfg) => {
        const el = document.getElementById(cfg.id);
        if (!el) return;
        if (!userInteractedFieldsRef.current.has(cfg.id) && cfg.isSecret && el.value) {
          el.value = '';
          if (cfg.clearState) cfg.clearState();
        }
      });
    }, 450);

    return () => {
      clearTimeout(unlockTimer);
      clearTimeout(sweepTimer);
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  // Đây là code để xử lý sự kiện bấm nút Đăng ký kích hoạt tài khoản App từ hồ sơ hội viên tại quầy
  // Cách code hoạt động: Kiểm tra SĐT/Email/Mật khẩu hợp lệ, ánh xạ giới tính chuẩn và gọi POST /api/user/register qua registerUser, hiển thị lỗi hoặc thông báo thành công nội tuyến trước khi chuyển về /login
  const handleRegister = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanPassword = password;
    const cleanConfirm = confirmPassword;

    if (!cleanPhone) {
      setErrorMessage(langUpper === 'EN' ? 'Please enter phone number' : 'Vui lòng nhập số điện thoại');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage(langUpper === 'EN' ? 'Invalid email format' : 'Email không đúng định dạng (ví dụ: example@domain.com)');
      return;
    }
    if (cleanPassword.length > 0 && cleanPassword.length < 6) {
      setErrorMessage(langUpper === 'EN' ? 'Password must be at least 6 characters' : 'Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    if (cleanPassword.length >= 6 && cleanPassword !== cleanConfirm) {
      setErrorMessage(langUpper === 'EN' ? 'Confirm password does not match' : 'Mật khẩu xác nhận không khớp!');
      return;
    }

    const genderApiMap = { nam: 'male', nu: 'female', khac: 'other' };
    setIsSubmitting(true);
    const result = await registerUser({
      fullName: name.trim(),
      phoneNumber: cleanPhone,
      email: cleanEmail,
      password: cleanPassword,
      confirmPassword: cleanConfirm,
      branchId: selectedBranchId,
      branch: selectedBranch,
      gender: genderApiMap[selectedGenderKey] || ''
    });
    setIsSubmitting(false);

    if (!result || !result.success) {
      setErrorMessage(result?.message || (langUpper === 'EN' ? 'Account activation failed' : 'Kích hoạt tài khoản App thất bại'));
      return;
    }

    const okMsg = result.message || (
      langUpper === 'EN'
        ? 'App account activated successfully! Please login with your created password.'
        : 'Kích hoạt tài khoản App thành công! Vui lòng đăng nhập bằng mật khẩu vừa tạo.'
    );
    setSuccessMessage(okMsg);
    redirectTimerRef.current = setTimeout(() => {
      router.replace('/login');
    }, 900);
  };

  // 1. Đây là code để xác định nhãn giới tính hiển thị dựa trên ngôn ngữ đang chọn
  // 2. Cách code hoạt động: Ánh xạ key đã chọn ('nam' | 'nu' | 'khac') sang từ ngữ tương ứng của ngôn ngữ hiện tại
  const getGenderDisplayText = () => {
    if (selectedGenderKey === 'nam') return tr.genderMale;
    if (selectedGenderKey === 'nu') return tr.genderFemale;
    if (selectedGenderKey === 'khac') return tr.genderOther;
    return tr.genderPlaceholder;
  };
  return (// 1. Đây là code để hiển thị khung bao toàn màn hình của trang Đăng ký
    // 2. Cách code hoạt động: Sử dụng flex: 1, minHeight: 0 và backgroundColor: '#FFFFFF' làm container chứa thanh đệm cố định và vùng cuộn ScrollView thoáng qua thanh Home Indicator đáy màn hình
    <View style={styles.screenWrapper}><View style={styles.safeTopBar} /><ScrollView style={styles.container} contentContainerStyle={[styles.contentContainer, {
        paddingBottom: Math.max(44, (insets?.bottom || 0) + 40)
      }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"><View style={styles.header}><View style={styles.langToggleWrapper}><View style={styles.langToggle}><TouchableOpacity style={langUpper === 'EN' ? styles.langActive : styles.langInactive} onPress={() => setCurrentLang('en')}><Text style={langUpper === 'EN' ? styles.langTextActive : styles.langTextInactive}>EN</Text></TouchableOpacity><TouchableOpacity style={langUpper === 'VI' ? styles.langActive : styles.langInactive} onPress={() => setCurrentLang('vi')}><Text style={langUpper === 'VI' ? styles.langTextActive : styles.langTextInactive}>VI</Text></TouchableOpacity></View></View><Image source={require("../assets/images/Logo.png")} style={styles.logoImage} resizeMode="contain" /><Text style={styles.title}>{tr.title}</Text></View>{errorMessage ? <View style={styles.errorContainer}><Ionicons name="alert-circle" size={18} color="#EF4444" style={styles.errorIcon} /><Text style={styles.errorText}>{errorMessage}</Text></View> : null}{successMessage ? <View style={styles.successContainer}><Ionicons name="checkmark-circle" size={18} color="#16A34A" style={styles.errorIcon} /><Text style={styles.successText}>{successMessage}</Text></View> : null}<View style={styles.inputGroup}><Text style={styles.label}>{tr.branchLabel}{" "}<Text style={styles.required}>*</Text></Text><TouchableOpacity style={styles.dropdownBox} activeOpacity={0.7} onPress={() => {
            setShowBranchDropdown(!showBranchDropdown);
            setShowGenderDropdown(false);
          }}><Text style={styles.dropdownText}>{selectedBranch}</Text><Ionicons name={showBranchDropdown ? 'chevron-up-outline' : 'chevron-down-outline'} size={20} color="#0088FF" /></TouchableOpacity>{showBranchDropdown && <View style={styles.dropdownList}>{branchOptions.map((opt, idx) => {
              const isSelected = selectedBranchId === opt.id || selectedBranch === opt.name;
              const isLast = idx === branchOptions.length - 1;
              return <TouchableOpacity key={opt.id || opt.name} style={[styles.dropdownOption, isLast && {
                borderBottomWidth: 0
              }, isSelected && styles.dropdownOptionActive]} activeOpacity={0.7} onPress={() => {
                setSelectedBranchId(opt.id);
                setSelectedBranch(opt.name);
                setShowBranchDropdown(false);
                if (errorMessage) setErrorMessage('');
              }}><Text style={[styles.dropdownOptionText, isSelected && styles.dropdownOptionActiveText]}>{opt.name}</Text>{isSelected && <Ionicons name="checkmark" size={18} color="#0088FF" />}</TouchableOpacity>;
            })}</View>}<Text style={styles.helperText}><Text style={styles.required}>{tr.branchHelper}</Text></Text></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.customerName}</Text><TextInput nativeID="gs_member_reg_name" style={styles.input} placeholder={tr.customerNamePlaceholder} placeholderTextColor="#888" autoComplete="off" autoCorrect={false} importantForAutofill="no" textContentType="none" onChangeText={val => {
            userInteractedFieldsRef.current.add('gs_member_reg_name');
            setName(val);
            if (errorMessage) setErrorMessage('');
          }} value={name} /></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.phone}{" "}<Text style={styles.required}>*</Text></Text><TextInput nativeID="gs_member_reg_phone" style={styles.input} placeholder={tr.phonePlaceholder} placeholderTextColor="#888" keyboardType="phone-pad" autoComplete="off" autoCorrect={false} importantForAutofill="no" textContentType="none" onChangeText={val => {
            userInteractedFieldsRef.current.add('gs_member_reg_phone');
            setPhone(val);
            if (errorMessage) setErrorMessage('');
          }} value={phone} /></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.email}</Text><TextInput nativeID="gs_member_reg_email" style={styles.input} placeholder={tr.emailPlaceholder} placeholderTextColor="#888" keyboardType="email-address" autoCapitalize="none" autoComplete="off" autoCorrect={false} importantForAutofill="no" textContentType="none" onChangeText={val => {
            userInteractedFieldsRef.current.add('gs_member_reg_email');
            setEmail(val);
            if (errorMessage) setErrorMessage('');
          }} value={email} /><Text style={styles.helperText}><Text style={styles.required}>{tr.emailHelper}</Text></Text></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.gender}</Text><TouchableOpacity style={styles.dropdownBox} activeOpacity={0.7} onPress={() => {
            setShowGenderDropdown(!showGenderDropdown);
            setShowBranchDropdown(false);
          }}><Text style={selectedGenderKey ? styles.dropdownText : styles.placeholderText}>{getGenderDisplayText()}</Text><Ionicons name={showGenderDropdown ? 'chevron-up-outline' : 'chevron-down-outline'} size={20} color="#0088FF" /></TouchableOpacity>{showGenderDropdown && <View style={styles.dropdownList}><TouchableOpacity style={[styles.dropdownOption, selectedGenderKey === 'nam' && styles.dropdownOptionActive]} activeOpacity={0.7} onPress={() => {
              setSelectedGenderKey('nam');
              setShowGenderDropdown(false);
            }}><Text style={[styles.dropdownOptionText, selectedGenderKey === 'nam' && styles.dropdownOptionActiveText]}>{tr.genderMale}</Text>{selectedGenderKey === 'nam' && <Ionicons name="checkmark" size={18} color="#0088FF" />}</TouchableOpacity><TouchableOpacity style={[styles.dropdownOption, selectedGenderKey === 'nu' && styles.dropdownOptionActive]} activeOpacity={0.7} onPress={() => {
              setSelectedGenderKey('nu');
              setShowGenderDropdown(false);
            }}><Text style={[styles.dropdownOptionText, selectedGenderKey === 'nu' && styles.dropdownOptionActiveText]}>{tr.genderFemale}</Text>{selectedGenderKey === 'nu' && <Ionicons name="checkmark" size={18} color="#0088FF" />}</TouchableOpacity><TouchableOpacity style={[styles.dropdownOption, {
              borderBottomWidth: 0
            }, selectedGenderKey === 'khac' && styles.dropdownOptionActive]} activeOpacity={0.7} onPress={() => {
              setSelectedGenderKey('khac');
              setShowGenderDropdown(false);
            }}><Text style={[styles.dropdownOptionText, selectedGenderKey === 'khac' && styles.dropdownOptionActiveText]}>{tr.genderOther}</Text>{selectedGenderKey === 'khac' && <Ionicons name="checkmark" size={18} color="#0088FF" />}</TouchableOpacity></View>}</View><View style={styles.inputGroup}><Text style={styles.label}>{tr.password}{" "}<Text style={styles.required}>*</Text></Text><View style={styles.passwordContainer}><TextInput nativeID="gs_member_reg_pwd" style={styles.inputPassword} placeholder={tr.passwordPlaceholder} placeholderTextColor="#888" secureTextEntry={!showPassword} autoComplete="new-password" autoCorrect={false} autoCapitalize="none" importantForAutofill="no" textContentType="newPassword" onChangeText={val => {
              userInteractedFieldsRef.current.add('gs_member_reg_pwd');
              setPassword(val);
              if (errorMessage) setErrorMessage('');
            }} value={password} /><TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}><Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#0088FF" /></TouchableOpacity></View></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.confirmPassword}{" "}<Text style={styles.required}>*</Text></Text><View style={styles.passwordContainer}><TextInput nativeID="gs_member_reg_confirm_pwd" style={styles.inputPassword} placeholder={tr.confirmPasswordPlaceholder} placeholderTextColor="#888" secureTextEntry={!showConfirmPassword} autoComplete="new-password" autoCorrect={false} autoCapitalize="none" importantForAutofill="no" textContentType="newPassword" onChangeText={val => {
              userInteractedFieldsRef.current.add('gs_member_reg_confirm_pwd');
              setConfirmPassword(val);
              if (errorMessage) setErrorMessage('');
            }} value={confirmPassword} /><TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirmPassword(!showConfirmPassword)}><Ionicons name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#0088FF" /></TouchableOpacity></View></View><TouchableOpacity style={[styles.registerButton, isSubmitting && { opacity: 0.7 }]} onPress={handleRegister} disabled={isSubmitting} activeOpacity={0.8}><Text style={styles.registerButtonText}>{isSubmitting ? tr.processingMsg : tr.registerBtn}</Text></TouchableOpacity><Link href="/login" asChild><TouchableOpacity style={styles.loginLink} activeOpacity={0.7}><Text style={styles.loginLinkText}>{tr.alreadyHaveAccount}</Text></TouchableOpacity></Link><View style={{
          height: 32
        }} /></ScrollView></View>
  );
}

// 1. Đây là code định nghĩa bảng kiểu dáng StyleSheet cho màn hình Đăng ký
// 2. Cách code hoạt động: Sử dụng các thuộc tính React Native chuẩn, tuyệt đối không dùng background viết tắt
const styles = StyleSheet.create({
  // 1. Đây là style cho khung bao ngoài cùng toàn màn hình của trang Đăng ký
  // 2. Cách code hoạt động: flex: 1, minHeight: 0, backgroundColor: '#FFFFFF' làm khung chứa cho thanh đệm cố định và ScrollView
  screenWrapper: {
    flex: 1,
    minHeight: 0,
    backgroundColor: '#FFFFFF',
    position: 'relative'
  },
  // 1. Đây là style cho thanh đệm che chắn cụm camera Dynamic Island
  // 2. Cách code hoạt động: Chiều cao cố định 54px, backgroundColor: '#FFFFFF' trùng màu nền màn hình, position: 'absolute', top: 0, left: 0, right: 0 với zIndex: 100 để luôn nằm cố định ở đỉnh màn hình, ngăn nội dung cuộn đè lên camera
  safeTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 54,
    backgroundColor: '#FFFFFF',
    zIndex: 100
  },
  // 1. Đây là style cho khung chứa cuộn của ScrollView
  // 2. Cách code hoạt động: flex: 1, minHeight: 0, backgroundColor: '#FFFFFF'
  container: {
    flex: 1,
    minHeight: 0,
    backgroundColor: '#FFFFFF'
  },
  // 1. Đây là style cho vùng đệm nội dung cuộn bên trong ScrollView
  // 2. Cách code hoạt động: paddingTop: 56 đẩy phần đầu xuống dưới thanh đệm 54px, paddingBottom kết hợp insets.bottom giúp các nút và liên kết ở đáy cách xa thanh Home Indicator
  contentContainer: {
    paddingTop: 56,
    paddingBottom: 48,
    paddingHorizontal: 20,
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center'
  },
  // 1. Đây là style cho khung tiêu đề đầu trang
  // 2. Cách code hoạt động: marginTop: 8 để tiêu đề và logo có khoảng thở thoải mái dưới Dynamic Island, position: 'relative' để căn giữa logo và định vị nút gạt ngôn ngữ ở góc trên bên phải
  header: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
    position: 'relative',
    width: '100%'
  },
  // 1. Đây là style định vị nút gạt ngôn ngữ ở góc trên bên phải
  // 2. Cách code hoạt động: position: 'absolute', top: 0, right: 0 để nút gạt luôn nằm gọn gàng bên góc phải đồng bộ với màn hình Đăng nhập
  langToggleWrapper: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 10
  },
  // 1. Đây là style cho khung gạt chuyển đổi ngôn ngữ
  // 2. Cách code hoạt động: flexDirection: 'row', bo góc 20px, nền xám nhạt #EAEAEA giống hệt màn hình /login
  langToggle: {
    flexDirection: 'row',
    backgroundColor: '#EAEAEA',
    borderRadius: 20,
    padding: 3
  },
  // 1. Đây là style cho tab ngôn ngữ đang kích hoạt
  // 2. Cách code hoạt động: Nền trắng #FFFFFF, bo góc 15px và có đổ bóng nhẹ nổi bật
  langActive: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.15,
    shadowRadius: 1,
    elevation: 2
  },
  // 1. Đây là style cho tab ngôn ngữ không kích hoạt
  // 2. Cách code hoạt động: Nền trong suốt để lộ nền xám
  langInactive: {
    backgroundColor: 'transparent',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 15
  },
  // 1. Đây là style cho chữ của tab ngôn ngữ đang kích hoạt
  // 2. Cách code hoạt động: Chữ đậm màu đen than #333, kích thước 12px
  langTextActive: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333'
  },
  // 1. Đây là style cho chữ của tab ngôn ngữ không kích hoạt
  // 2. Cách code hoạt động: Chữ màu xám #888, kích thước 12px
  langTextInactive: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#888'
  },
  // 1. Đây là style cho ảnh Logo thương hiệu
  // 2. Cách code hoạt động: Kích thước 120 x 70 sắc nét, căn giữa
  logoImage: {
    width: 120,
    height: 70
  },
  // 1. Đây là style cho tiêu đề ĐĂNG KÝ / REGISTER
  // 2. Cách code hoạt động: Chữ xanh #0088FF in hoa, kích thước 22px, in đậm nổi bật
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0088FF',
    marginTop: -5
  },
  // 1. Đây là style cho khung thông báo lỗi màu đỏ trên form Đăng ký
  // 2. Cách code hoạt động: Nền đỏ nhạt (#FEF2F2), viền đỏ (#EF4444), bo góc 8px, padding 10px, marginBottom: 15px
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16
  },
  errorIcon: {
    marginRight: 8
  },
  errorText: {
    flex: 1,
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18
  },
  // 1. Đây là style cho khung thông báo kích hoạt thành công màu xanh lá trên form Đăng ký
  // 2. Cách code hoạt động: Nền xanh nhạt (#F0FDF4), viền #16A34A, bo góc 8px, hiển thị gọn thay cho alert trình duyệt
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#16A34A',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16
  },
  successText: {
    flex: 1,
    color: '#15803D',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18
  },
  // 1. Đây là style cho từng nhóm ô nhập liệu
  // 2. Cách code hoạt động: marginBottom: 15px tạo khoảng cách thông thoáng
  inputGroup: {
    marginBottom: 15
  },
  // 1. Đây là style cho nhãn tiêu đề của ô nhập
  // 2. Cách code hoạt động: Chữ đậm #333, kích thước 14px
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8
  },
  // 1. Đây là style cho dấu sao màu đỏ biểu thị trường bắt buộc
  // 2. Cách code hoạt động: Màu đỏ cảnh báo #EF4444
  required: {
    color: '#EF4444'
  },
  // 1. Đây là style cho khung nhập liệu TextInput
  // 2. Cách code hoạt động: Chiều cao 48px, viền xám nhạt #E0E0E0, bo góc 6px
  input: {
    height: 48,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 15,
    fontSize: 15,
    backgroundColor: '#FFFFFF',
    color: '#333333'
  },
  // 1. Đây là style cho hộp chọn Dropdown
  // 2. Cách code hoạt động: Chiều cao 48px, flexDirection: 'row' căn đều 2 bên giữa nội dung và icon mũi tên
  dropdownBox: {
    height: 48,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  // 1. Đây là style cho chữ trong hộp Dropdown khi đã có giá trị
  // 2. Cách code hoạt động: Màu chữ đen rõ #333, kích thước 15px
  dropdownText: {
    fontSize: 15,
    color: '#333333'
  },
  // 1. Đây là style cho chữ placeholder trong hộp Dropdown
  // 2. Cách code hoạt động: Màu chữ xám #888, kích thước 15px
  placeholderText: {
    fontSize: 15,
    color: '#888888'
  },
  // 1. Đây là style cho danh sách xổ xuống (Dropdown List) trong luồng hiển thị bình thường
  // 2. Cách code hoạt động: Không dùng position: 'absolute' mà hiển thị tự nhiên trong luồng layout, đẩy các thành phần bên dưới xuống mượt mà; bo góc 12px, nền trắng #FFFFFF, viền mảnh #E5E7EB, đổ bóng nhẹ nhàng
  dropdownList: {
    marginTop: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
      }
    })
  },
  // 1. Đây là style cho từng hàng lựa chọn trong danh sách xổ xuống
  // 2. Cách code hoạt động: Chiều cao 48px, paddingHorizontal: 16px, flexDirection: 'row' căn đều giữa tên lựa chọn và dấu tích
  dropdownOption: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6'
  },
  // 1. Đây là style cho mục đang được chọn
  // 2. Cách code hoạt động: Nền màu xanh nhạt #F0F7FF nổi bật mục đã chọn
  dropdownOptionActive: {
    backgroundColor: '#F0F7FF'
  },
  // 1. Đây là style cho chữ của mục chưa chọn
  // 2. Cách code hoạt động: Màu chữ xám đen #374151, kích thước 15px, fontWeight: '400'
  dropdownOptionText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '400'
  },
  // 1. Đây là style cho chữ của mục đang được chọn
  // 2. Cách code hoạt động: Đổi sang màu xanh #0088FF và in đậm fontWeight: '600'
  dropdownOptionActiveText: {
    color: '#0088FF',
    fontWeight: '600'
  },
  // 1. Đây là style cho dòng chú thích đỏ bên dưới ô nhập
  // 2. Cách code hoạt động: Chữ kích thước 12px, khoảng cách trên 5px, độ cao dòng 16px
  helperText: {
    fontSize: 12,
    marginTop: 5,
    lineHeight: 16
  },
  // 1. Đây là style cho khung chứa ô mật khẩu và icon con mắt
  // 2. Cách code hoạt động: flexDirection: 'row' đặt TextInput và nút con mắt nằm thẳng hàng
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 6,
    backgroundColor: '#FFFFFF'
  },
  // 1. Đây là style cho ô nhập mật khẩu bên trong khung
  // 2. Cách code hoạt động: flex: 1 chiếm trọn không gian bên trái, chiều cao 48px
  inputPassword: {
    flex: 1,
    height: 48,
    paddingHorizontal: 15,
    fontSize: 15,
    color: '#333333'
  },
  // 1. Đây là style cho icon con mắt ẩn/hiện mật khẩu
  // 2. Cách code hoạt động: padding: 12px tạo vùng bấm thoải mái cho người dùng
  eyeIcon: {
    padding: 12
  },
  // 1. Đây là style cho nút bấm Đăng ký
  // 2. Cách code hoạt động: Nền xanh dương #1E90FF, bo tròn dạng viên thuốc 25px, chiều cao 50px
  registerButton: {
    backgroundColor: '#1E90FF',
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10
  },
  // 1. Đây là style cho chữ của nút Đăng ký
  // 2. Cách code hoạt động: Chữ trắng tinh #FFFFFF, in đậm, kích thước 16px
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  // 1. Đây là style cho link quay lại Đăng nhập ở đáy trang
  // 2. Cách code hoạt động: Căn giữa, đệm trên dưới 10px
  loginLink: {
    alignItems: 'center',
    paddingVertical: 10
  },
  // 1. Đây là style cho chữ của link quay lại Đăng nhập
  // 2. Cách code hoạt động: Chữ màu xanh #0088FF, kích thước 14px
  loginLinkText: {
    color: '#0088FF',
    fontSize: 14,
    fontWeight: '500'
  }
});
