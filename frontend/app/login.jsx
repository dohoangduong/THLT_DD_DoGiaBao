import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, Platform, ActivityIndicator } from "react-native";
import { useApp } from "../context/AppContext";
import { router, Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// 1. Đây là code để nạp hook useApp kết nối trạng thái Ngôn ngữ toàn cục từ AppContext
// 2. Cách code hoạt động: Giúp đồng bộ trạng thái EN / VI giữa /login, /register, /home và /account
// --- BỘ TỪ ĐIỂN ĐA NGÔN NGỮ ---
const translations = {
  VI: {
    title: "ĐĂNG NHẬP",
    phonePlaceholder: "Số điện thoại hoặc Email",
    passwordPlaceholder: "Mật khẩu",
    loginBtn: "Đăng nhập",
    infoText1: "Nếu bạn quên mật khẩu, vui lòng liên hệ số tổng đài ",
    infoText2: " và nhấn phím 1 để được hỗ trợ cấp lại mật khẩu.",
    registerText: "Đăng ký tài khoản?",
    alertMsg: "Đăng nhập với số điện thoại:\n"
  },
  EN: {
    title: "LOGIN",
    phonePlaceholder: "Phone number or Email",
    passwordPlaceholder: "Password",
    loginBtn: "Login",
    infoText1: "If you forgot your password, please contact the hotline ",
    infoText2: " and press 1 to reset your password.",
    registerText: "Register an account?",
    alertMsg: "Login with phone number:\n"
  }
};
export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  // State quản lý việc ẩn/hiện mật khẩu
  const [showPassword, setShowPassword] = useState(false);

  // Đây là code để đặt lại ô nhập liệu về rỗng hoàn toàn khi mở màn hình Đăng nhập
  // Cách code hoạt động: Xóa sạch mọi giá trị lưu tạm hoặc tự điền cũ từ trình duyệt mỗi lần component LoginScreen khởi tạo
  useEffect(() => {
    setPhone('');
    setPassword('');
    setErrorMessage('');
  }, []);

  // 1. Đây là code khai báo biến trạng thái lưu trữ thông báo lỗi xác thực
  // 2. Cách code hoạt động: Khi người dùng bỏ trống hoặc nhập sai tài khoản/mật khẩu, errorMessage được gán chuỗi cảnh báo để hiển thị khung đỏ trên form
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Đây là code để kết nối trạng thái Ngôn ngữ, Xác thực và cập nhật Hồ sơ từ AppContext
  // 2. Cách code hoạt động: Sử dụng currentLang, setCurrentLang, login, setUserProfile từ useApp() để kiểm tra đăng nhập chuẩn xác
  const {
    currentLang,
    setCurrentLang,
    mockDb,
    setUserProfile,
    login
  } = useApp();
  const langUpper = (currentLang || 'vi').toUpperCase();
  const t = translations[langUpper] || translations.VI;

  // 1. Đây là code để khai báo biến trạng thái (State) quản lý màn hình chờ khi đăng nhập
  // 2. Cách code hoạt động: Mặc định là false. Khi đăng nhập thành công, chuyển thành true để hiển thị màn hình chờ nền xanh dương trong 1.2 giây
  const [isLoading, setIsLoading] = useState(false);

  // 1. Error Message:
  //    - Khi bỏ trống tài khoản hoặc mật khẩu: "Vui lòng nhập đầy đủ số điện thoại/email và mật khẩu" (EN: "Please enter both phone/email and password")
  //    - Khi nhập số điện thoại/email chưa có trong danh sách tài khoản: "Tài khoản không tồn tại trong hệ thống. Vui lòng đăng ký!" (EN: "Account does not exist. Please register!")
  //    - Khi tài khoản có tồn tại nhưng nhập sai mật khẩu: "Mật khẩu không chính xác. Vui lòng thử lại!" (EN: "Incorrect password. Please try again!")
  // 2. Test Case:
  //    - (TC01) Khi mở ứng dụng mà chưa đăng nhập (isLoggedIn === false): Màn hình chờ (app/index.jsx) chỉ hiện "Đang khởi tạo..." rồi bắt buộc điều hướng về /login, tuyệt đối không được nhảy thẳng vào /home.
  //    - (TC02) Nhập một số điện thoại/email bất kỳ chưa đăng ký và bấm Đăng nhập -> Chặn lại và hiển thị Error Message "Tài khoản không tồn tại trong hệ thống. Vui lòng đăng ký!".
  //    - (TC03) Nhập đúng số điện thoại đã có nhưng sai mật khẩu -> Chặn lại và hiển thị Error Message "Mật khẩu không chính xác. Vui lòng thử lại!".
  //    - (TC04) Đăng ký tài khoản mới ở /register -> Tài khoản mới được lưu vào mảng registeredUsers (và localStorage), sau đó dùng đúng tài khoản + mật khẩu vừa tạo đăng nhập ở /login -> Đăng nhập thành công vào /home.
  //    - (TC05) Đăng nhập bằng tài khoản hội viên mẫu ngầm có sẵn (0355670212 / mật khẩu mặc định 123456) -> Đăng nhập thành công vào /home mà không hiển thị lộ thông tin tài khoản hay mật khẩu trên màn hình người dùng.
  //    - (TC06) Kiểm tra bảo mật giao diện: Màn hình /login tuyệt đối không chứa bất kỳ khung hay dòng text nào để lộ tài khoản/mật khẩu test; nút "Đăng ký tài khoản?" là thành phần cuối cùng ở đáy thẻ trắng.
  // Đây là code để hiển thị / xử lý hàm đăng nhập hội viên gọi API sang Backend cổng 3000
  // Cách code hoạt động: Kiểm tra rỗng, gửi SĐT hoặc Email cùng mật khẩu sang POST http://localhost:3000/api/user/login và hiển thị chính xác thông báo lỗi tiếng Việt từ máy chủ
  const handleLogin = async () => {
    setErrorMessage('');
    const cleanAccount = phone.trim();

    if (!cleanAccount || !password.trim()) {
      setErrorMessage(langUpper === 'EN' ? 'Please enter both phone/email and password' : 'Vui lòng nhập đầy đủ số điện thoại hoặc email và mật khẩu');
      return;
    }

    setIsLoading(true);
    const result = await login(cleanAccount, password);
    if (!result || !result.success) {
      setIsLoading(false);
      if (result?.message) {
        setErrorMessage(result.message);
      } else if (result?.errorType === 'NOT_FOUND') {
        setErrorMessage(langUpper === 'EN' ? 'Account does not exist. Please register!' : 'Không tìm thấy tài khoản với số điện thoại hoặc email này.');
      } else if (result?.errorType === 'WRONG_PASSWORD') {
        setErrorMessage(langUpper === 'EN' ? 'Incorrect password. Please try again!' : 'Mật khẩu không chính xác. Vui lòng kiểm tra lại.');
      } else {
        setErrorMessage(langUpper === 'EN' ? 'Cannot connect to Backend server (port 3000).' : 'Không thể kết nối tới máy chủ Backend (cổng 3000).');
      }
      return;
    }

    setTimeout(() => {
      setIsLoading(false);
      router.replace('/home');
    }, 350);
  };
  return <View style={styles.background}><View style={styles.card}><View style={styles.headerRow}><View style={styles.logoContainer}><Image source={require("../assets/images/Logo.png")} style={styles.logoImage} resizeMode="contain" /></View><View style={styles.langToggle}><TouchableOpacity style={langUpper === 'EN' ? styles.langActive : styles.langInactive} onPress={() => setCurrentLang('en')}><Text style={langUpper === 'EN' ? styles.langTextActive : styles.langTextInactive}>EN</Text></TouchableOpacity><TouchableOpacity style={langUpper === 'VI' ? styles.langActive : styles.langInactive} onPress={() => setCurrentLang('vi')}><Text style={langUpper === 'VI' ? styles.langTextActive : styles.langTextInactive}>VI</Text></TouchableOpacity></View></View><Text style={styles.title}>{t.title}</Text>{errorMessage ? <View style={styles.errorContainer}><Ionicons name="alert-circle" size={18} color="#EF4444" style={styles.errorIcon} /><Text style={styles.errorText}>{errorMessage}</Text></View> : null}<TextInput style={styles.input} placeholder={t.phonePlaceholder} placeholderTextColor="#666" keyboardType="default" autoCapitalize="none" autoCorrect={false} autoComplete="off" textContentType="none" importantForAutofill="no" returnKeyType="next" onSubmitEditing={handleLogin} onChangeText={val => {
        setPhone(val);
        if (errorMessage) setErrorMessage('');
      }} value={phone} /><View style={styles.passwordContainer}><TextInput style={styles.inputPassword} placeholder={t.passwordPlaceholder} placeholderTextColor="#666" secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="password" importantForAutofill="no" returnKeyType="done" onSubmitEditing={handleLogin} onChangeText={val => {
          setPassword(val);
          if (errorMessage) setErrorMessage('');
        }} value={password} /><TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}><Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#0088FF" /></TouchableOpacity></View><TouchableOpacity style={styles.loginButton} onPress={handleLogin}><Text style={styles.loginButtonText}>{t.loginBtn}</Text></TouchableOpacity><View style={styles.infoRow}><Ionicons name="information-circle-outline" size={18} color="#0088FF" style={styles.infoIcon} /><Text style={styles.infoText}>{t.infoText1}<Text style={styles.highlightText}>0889 555 559</Text>{t.infoText2}</Text></View><Link href="/register" asChild><TouchableOpacity><Text style={styles.registerText}>{t.registerText}</Text></TouchableOpacity></Link></View>{isLoading && <View style={styles.loadingOverlay}><Image source={require("../assets/images/Logo_White.png")} style={styles.loadingLogo} resizeMode="contain" /><ActivityIndicator size="small" color="#FFFFFF" style={styles.loadingOverlaySpinner} /><Text style={styles.loadingOverlayText}>Đang đăng nhập...</Text></View>}</View>;
}
const styles = StyleSheet.create({
  // 1. Đây là style cho màn hình nền Đăng nhập
  // 2. Cách code hoạt động: flex: 1, căn giữa nội dung; thêm paddingTop: 56 trên Web để form và logo không bị dính sát vào cụm tai thỏ/Dynamic Island của thiết bị
  background: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
    // Nền màu xám nhạt
    paddingTop: Platform.select({
      web: 56,
      default: 0
    })
  },
  card: {
    backgroundColor: '#FFFFFF',
    width: '90%',
    maxWidth: 420,
    padding: 25,
    borderRadius: 20,
    // Hiệu ứng đổ bóng mượt mà
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 30
  },
  logoContainer: {
    alignItems: 'flex-start'
  },
  logoImage: {
    width: 110,
    height: 80
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: '#EAEAEA',
    // Nền màu xám cho toàn bộ khung
    borderRadius: 20,
    padding: 3 // Thêm padding để khối trắng bên trong không bị dính viền
  },
  langActive: {
    backgroundColor: '#FFFFFF',
    // Khối đang chọn sẽ có màu trắng (sáng lên)
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 15,
    // Hiệu ứng đổ bóng nhẹ giúp khối trắng nổi bật lên như một nút gạt
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2
  },
  langInactive: {
    backgroundColor: 'transparent',
    // Khối không chọn sẽ trong suốt để lộ nền xám
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 15
  },
  langTextActive: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333'
  },
  langTextInactive: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#888'
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0088FF',
    textAlign: 'center',
    marginBottom: 20
  },
  // 1. Đây là style cho khung thông báo lỗi màu đỏ khi xác thực không thành công
  // 2. Cách code hoạt động: Sử dụng nền đỏ nhạt (#FEF2F2), viền đỏ chuẩn (#EF4444), bo góc 8px, padding 10px để hiển thị thông báo lỗi nổi bật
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
  input: {
    height: 50,
    borderColor: '#D3D3D3',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 15,
    backgroundColor: '#fff'
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#D3D3D3',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 25,
    backgroundColor: '#fff'
  },
  inputPassword: {
    flex: 1,
    height: 50,
    paddingHorizontal: 15,
    fontSize: 15
  },
  eyeIcon: {
    padding: 15
  },
  loginButton: {
    backgroundColor: '#1E90FF',
    // Xanh dương sáng
    height: 50,
    borderRadius: 25,
    // Bo tròn dạng viên thuốc
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingHorizontal: 5
  },
  infoIcon: {
    marginTop: 2,
    marginRight: 8
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#333',
    lineHeight: 18
  },
  highlightText: {
    color: '#0088FF',
    fontWeight: 'bold'
  },
  registerText: {
    textAlign: 'center',
    color: '#0088FF',
    fontSize: 14,
    fontWeight: '500'
  },
  // 1. Đây là style cho lớp phủ màn hình chờ toàn màn hình khi người dùng bấm Đăng nhập
  // 2. Cách code hoạt động: position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 với backgroundColor: '#128EE8' và zIndex: 999 để phủ kín toàn màn hình, căn giữa logo và vòng xoay loading
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#128EE8',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999
  },
  // 1. Đây là style cho Logo trắng trên màn hình chờ đăng nhập
  // 2. Cách code hoạt động: Chiều rộng 200px, chiều cao 100px sắc nét, nổi bật chữ GS và mũi tên cam
  loadingLogo: {
    width: 200,
    height: 100
  },
  // 1. Đây là style cho vòng xoay loading trên màn hình chờ đăng nhập
  // 2. Cách code hoạt động: marginTop: 24px để tạo khoảng cách thoáng đạt 24px so với logo
  loadingOverlaySpinner: {
    marginTop: 24
  },
  // 1. Đây là style cho dòng chữ thông báo trên màn hình chờ đăng nhập
  // 2. Cách code hoạt động: Chữ trắng tinh #FFFFFF, kích thước 13px, khoảng cách trên 12px
  loadingOverlayText: {
    marginTop: 12,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.5
  }
});
