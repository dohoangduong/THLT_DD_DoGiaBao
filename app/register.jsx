import React, { useState } from "react";
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, ScrollView, Platform } from "react-native";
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
    processingMsg: 'Đang xử lý đăng ký...'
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
    processingMsg: 'Processing registration...'
  }
};
export default function RegisterScreen() {
  // 1. Đây là code để kết nối trạng thái Ngôn ngữ và hàm đăng ký tài khoản từ AppContext
  // 2. Cách code hoạt động: Sử dụng currentLang, setCurrentLang và registerUser để thêm tài khoản mới vào registeredUsers và localStorage
  const {
    currentLang,
    setCurrentLang,
    registerUser
  } = useApp();
  const langUpper = (currentLang || 'vi').toUpperCase();
  const tr = registerTranslations[langUpper] || registerTranslations.VI;

  // 1. Đây là code để khai báo biến trạng thái lưu thông báo lỗi trên form đăng ký
  // 2. Cách code hoạt động: Hiển thị khung đỏ cảnh báo khi thiếu thông tin hoặc số điện thoại / email bị trùng
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Đây là code để khai báo các biến trạng thái (State) lưu dữ liệu nhập form
  // 2. Cách code hoạt động: Quản lý họ tên, số điện thoại, email, mật khẩu và chi nhánh/giới tính của người đăng ký
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 1. Đây là code để khai báo trạng thái quản lý chọn Chi nhánh
  // 2. Cách code hoạt động: Mặc định là 'GAYS STATION DEMO' (có dấu cách đồng bộ), showBranchDropdown điều khiển đóng/mở danh sách xổ xuống
  const [selectedBranch, setSelectedBranch] = useState('GAYS STATION DEMO');
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const branchList = ['GAYS STATION DEMO', 'GAYS STATION QUẬN 12', 'GAYS STATION TÂN BÌNH'];

  // 1. Đây là code để khai báo trạng thái quản lý chọn Giới tính
  // 2. Cách code hoạt động: Lưu key giới tính đang chọn ('nam' | 'nu' | 'khac') và showGenderDropdown điều khiển đóng/mở danh sách xổ xuống
  const [selectedGenderKey, setSelectedGenderKey] = useState('');
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);

  // Trạng thái ẩn/hiện cho 2 ô mật khẩu riêng biệt
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 1. Error Message:
  //    - Khi bỏ trống trường bắt buộc: "Vui lòng điền đầy đủ các thông tin bắt buộc (*)"
  //    - Khi mật khẩu dưới 6 ký tự: "Mật khẩu phải có ít nhất 6 ký tự"
  //    - Khi xác nhận mật khẩu không khớp: "Mật khẩu xác nhận không khớp"
  //    - Khi số điện thoại/email đã tồn tại: "Số điện thoại hoặc email này đã được đăng ký trong hệ thống!"
  // 2. Test Case:
  //    - (TC04) Đăng ký tài khoản mới ở /register -> Tài khoản mới được lưu vào mảng registeredUsers (và localStorage), sau đó dùng đúng tài khoản + mật khẩu vừa tạo đăng nhập ở /login -> Đăng nhập thành công vào /home.
  // 1. Đây là code để xử lý sự kiện bấm nút Đăng ký hội viên mới
  // 2. Cách code hoạt động: Kiểm tra tính hợp lệ của các trường bắt buộc, gọi hàm registerUser từ AppContext để lưu vào registeredUsers và localStorage, sau đó chuyển hướng về trang /login
  const handleRegister = () => {
    setErrorMessage('');
    if (!name.trim()) {
      const msg = langUpper === 'EN' ? 'Please enter customer name' : 'Vui lòng nhập tên khách hàng';
      setErrorMessage(msg);
      return;
    }
    if (!phone.trim()) {
      const msg = langUpper === 'EN' ? 'Please enter phone number' : 'Vui lòng nhập số điện thoại';
      setErrorMessage(msg);
      return;
    }
    if (!email.trim()) {
      const msg = langUpper === 'EN' ? 'Please enter email' : 'Vui lòng nhập email';
      setErrorMessage(msg);
      return;
    }
    if (!password.trim() || password.length < 6) {
      const msg = langUpper === 'EN' ? 'Password must be at least 6 characters' : 'Mật khẩu phải có ít nhất 6 ký tự';
      setErrorMessage(msg);
      return;
    }
    if (password !== confirmPassword) {
      const msg = langUpper === 'EN' ? 'Confirm password does not match' : 'Mật khẩu xác nhận không khớp';
      setErrorMessage(msg);
      return;
    }
    const result = registerUser({
      fullName: name.trim(),
      phoneNumber: phone.trim(),
      email: email.trim(),
      password: password.trim(),
      branch: selectedBranch,
      gender: selectedGenderKey || 'other'
    });
    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }
    const successMsg = langUpper === 'EN' ? 'Registration successful! Please login with your new account.' : 'Đăng ký tài khoản thành công! Vui lòng đăng nhập với tài khoản vừa tạo.';
    alert(successMsg);
    router.replace('/login');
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
    // 2. Cách code hoạt động: Sử dụng flex: 1 và backgroundColor: '#FFFFFF' làm container chứa thanh đệm cố định và vùng cuộn ScrollView
    <View style={styles.screenWrapper}><View style={styles.safeTopBar} /><ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}><View style={styles.header}><View style={styles.langToggleWrapper}><View style={styles.langToggle}><TouchableOpacity style={langUpper === 'EN' ? styles.langActive : styles.langInactive} onPress={() => setCurrentLang('en')}><Text style={langUpper === 'EN' ? styles.langTextActive : styles.langTextInactive}>EN</Text></TouchableOpacity><TouchableOpacity style={langUpper === 'VI' ? styles.langActive : styles.langInactive} onPress={() => setCurrentLang('vi')}><Text style={langUpper === 'VI' ? styles.langTextActive : styles.langTextInactive}>VI</Text></TouchableOpacity></View></View><Image source={require("../img/Logo.png")} style={styles.logoImage} resizeMode="contain" /><Text style={styles.title}>{tr.title}</Text></View>{errorMessage ? <View style={styles.errorContainer}><Ionicons name="alert-circle" size={18} color="#EF4444" style={styles.errorIcon} /><Text style={styles.errorText}>{errorMessage}</Text></View> : null}<View style={styles.inputGroup}><Text style={styles.label}>{tr.branchLabel}{" "}<Text style={styles.required}>*</Text></Text><TouchableOpacity style={styles.dropdownBox} activeOpacity={0.7} onPress={() => {
            setShowBranchDropdown(!showBranchDropdown);
            setShowGenderDropdown(false);
          }}><Text style={styles.dropdownText}>{selectedBranch}</Text><Ionicons name={showBranchDropdown ? 'chevron-up-outline' : 'chevron-down-outline'} size={20} color="#0088FF" /></TouchableOpacity>{showBranchDropdown && <View style={styles.dropdownList}>{branchList.map((branch, idx) => {
              const isSelected = selectedBranch === branch;
              const isLast = idx === branchList.length - 1;
              return <TouchableOpacity key={branch} style={[styles.dropdownOption, isLast && {
                borderBottomWidth: 0
              }, isSelected && styles.dropdownOptionActive]} activeOpacity={0.7} onPress={() => {
                setSelectedBranch(branch);
                setShowBranchDropdown(false);
              }}><Text style={[styles.dropdownOptionText, isSelected && styles.dropdownOptionActiveText]}>{branch}</Text>{isSelected && <Ionicons name="checkmark" size={18} color="#0088FF" />}</TouchableOpacity>;
            })}</View>}<Text style={styles.helperText}><Text style={styles.required}>{tr.branchHelper}</Text></Text></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.customerName}{" "}<Text style={styles.required}>*</Text></Text><TextInput style={styles.input} placeholder={tr.customerNamePlaceholder} placeholderTextColor="#888" onChangeText={val => {
            setName(val);
            if (errorMessage) setErrorMessage('');
          }} value={name} /></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.phone}{" "}<Text style={styles.required}>*</Text></Text><TextInput style={styles.input} placeholder={tr.phonePlaceholder} placeholderTextColor="#888" keyboardType="phone-pad" onChangeText={val => {
            setPhone(val);
            if (errorMessage) setErrorMessage('');
          }} value={phone} /></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.email}{" "}<Text style={styles.required}>*</Text></Text><TextInput style={styles.input} placeholder={tr.emailPlaceholder} placeholderTextColor="#888" keyboardType="email-address" onChangeText={val => {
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
            }}><Text style={[styles.dropdownOptionText, selectedGenderKey === 'khac' && styles.dropdownOptionActiveText]}>{tr.genderOther}</Text>{selectedGenderKey === 'khac' && <Ionicons name="checkmark" size={18} color="#0088FF" />}</TouchableOpacity></View>}</View><View style={styles.inputGroup}><Text style={styles.label}>{tr.password}{" "}<Text style={styles.required}>*</Text></Text><View style={styles.passwordContainer}><TextInput style={styles.inputPassword} placeholder={tr.passwordPlaceholder} placeholderTextColor="#888" secureTextEntry={!showPassword} onChangeText={val => {
              setPassword(val);
              if (errorMessage) setErrorMessage('');
            }} value={password} /><TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}><Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#0088FF" /></TouchableOpacity></View></View><View style={styles.inputGroup}><Text style={styles.label}>{tr.confirmPassword}{" "}<Text style={styles.required}>*</Text></Text><View style={styles.passwordContainer}><TextInput style={styles.inputPassword} placeholder={tr.confirmPasswordPlaceholder} placeholderTextColor="#888" secureTextEntry={!showConfirmPassword} onChangeText={val => {
              setConfirmPassword(val);
              if (errorMessage) setErrorMessage('');
            }} value={confirmPassword} /><TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirmPassword(!showConfirmPassword)}><Ionicons name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#0088FF" /></TouchableOpacity></View></View><TouchableOpacity style={styles.registerButton} onPress={handleRegister} activeOpacity={0.8}><Text style={styles.registerButtonText}>{tr.registerBtn}</Text></TouchableOpacity><Link href="/login" asChild><TouchableOpacity style={styles.loginLink} activeOpacity={0.7}><Text style={styles.loginLinkText}>{tr.alreadyHaveAccount}</Text></TouchableOpacity></Link><View style={{
          height: 24
        }} /></ScrollView></View>
  );
}

// 1. Đây là code định nghĩa bảng kiểu dáng StyleSheet cho màn hình Đăng ký
// 2. Cách code hoạt động: Sử dụng các thuộc tính React Native chuẩn, tuyệt đối không dùng background viết tắt
const styles = StyleSheet.create({
  // 1. Đây là style cho khung bao ngoài cùng toàn màn hình của trang Đăng ký
  // 2. Cách code hoạt động: flex: 1, backgroundColor: '#FFFFFF' làm khung chứa cho thanh đệm cố định và ScrollView
  screenWrapper: {
    flex: 1,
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
  // 2. Cách code hoạt động: flex: 1, backgroundColor: '#FFFFFF'
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  // 1. Đây là style cho vùng đệm nội dung cuộn bên trong ScrollView
  // 2. Cách code hoạt động: paddingTop: 56 đẩy phần đầu xuống dưới thanh đệm 54px, paddingBottom: 48 giúp các nút và liên kết ở đáy cách xa thanh Home Indicator màu đen, không bị đè lên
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
