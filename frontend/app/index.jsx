import React, { useRef, useEffect } from "react";
import { StyleSheet, View, Image, ActivityIndicator, Animated, StatusBar, Platform, Text } from "react-native";
import { useApp } from "../context/AppContext";
import { router } from "expo-router";
// 1. Đây là code để kết nối hook useApp truy xuất trạng thái xác thực phiên đăng nhập từ AppContext
// 2. Cách code hoạt động: Cho phép kiểm tra trạng thái isLoggedIn và currentUser để quyết định điều hướng vào /home hay /login
// 1. Đây là code để hiển thị màn hình chờ (Splash Screen) toàn màn hình khi người dùng vừa mở ứng dụng
// 2. Cách code hoạt động: Khởi tạo component Splash với nền xanh dương thương hiệu (#128EE8), hiển thị cụm Logo trắng cách điệu kèm mũi tên cam và vòng xoay loading, kiểm tra nghiêm ngặt trạng thái đăng nhập trước khi điều hướng sau 1.2 giây
export default function SplashScreen() {
  // 1. Đây là code để kết nối trạng thái đăng nhập từ AppContext
  // 2. Cách code hoạt động: Lấy biến isLoggedIn và currentUser để phân luồng điều hướng chuẩn xác
  const {
    isLoggedIn,
    currentUser
  } = useApp();

  // 1. Đây là code để khởi tạo các biến Animated quản lý hiệu ứng mờ dần (Fade-in) và phóng to nhẹ (Scale-in)
  // 2. Cách code hoạt động: fadeAnim chạy từ 0 đến 1 trong 800ms để logo hiện dần, scaleAnim từ 0.88 lên 1 tạo độ nảy mượt mà, sang trọng
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.88)).current;

  // 1. Error Message: N/A (Màn hình Splash điều hướng tự động dựa trên trạng thái xác thực)
  // 2. Test Case:
  //    (TC01) Khi mở ứng dụng mà chưa đăng nhập (isLoggedIn === false): Màn hình chờ (app/index.jsx) chỉ hiện "Đang khởi tạo..." rồi bắt buộc điều hướng về /login, tuyệt đối không được nhảy thẳng vào /home.
  useEffect(() => {
    // 1. Đây là code để kích hoạt chuỗi hiệu ứng xuất hiện của Logo
    // 2. Cách code hoạt động: Dùng Animated.parallel để chạy đồng thời hiệu ứng mờ dần và co giãn khi component vừa được render
    Animated.parallel([Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: Platform.OS !== 'web'
    }), Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 40,
      useNativeDriver: Platform.OS !== 'web'
    })]).start();

    // 1. Đây là code để thiết lập bộ đếm thời gian kiểm tra phiên đăng nhập và điều hướng tự động (1200ms)
    // 2. Cách code hoạt động: Chờ 1.2 giây cho trải nghiệm thương hiệu mượt mà; sau đó kiểm tra nghiêm ngặt:
    //    - Nếu isLoggedIn === true và có currentUser hợp lệ: Cho phép điều hướng vào router.replace('/home')
    //    - Nếu isLoggedIn === false: BẮT BUỘC điều hướng về màn hình Đăng nhập router.replace('/login')
    const timer = setTimeout(() => {
      if (isLoggedIn && currentUser) {
        router.replace('/home');
      } else {
        router.replace('/login');
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [isLoggedIn, currentUser]);
  return (// 1. Đây là code để hiển thị khung bao toàn màn hình cho màn hình chờ Splash
    // 2. Cách code hoạt động: flex: 1 và backgroundColor: '#128EE8' tràn kín 100% diện tích màn hình kể cả khu vực Dynamic Island
    <View style={styles.splashContainer}><StatusBar barStyle="light-content" translucent backgroundColor="transparent" /><Animated.View style={[styles.contentWrapper, {
        opacity: fadeAnim,
        transform: [{
          scale: scaleAnim
        }]
      }]}><Image source={require("../assets/images/Logo_White.png")} style={styles.logoImage} resizeMode="contain" /><ActivityIndicator size="small" color="#FFFFFF" style={styles.loadingSpinner} /><Text style={styles.loadingStatusText}>{isLoggedIn ? 'Đang đăng nhập...' : 'Đang khởi tạo...'}</Text><Text style={styles.brandSubtitle}>HEALTH & FITNESS CLUB</Text></Animated.View></View>
  );
}

// 1. Đây là code định nghĩa bảng kiểu dáng StyleSheet cho màn hình Splash
// 2. Cách code hoạt động: Chỉ sử dụng các thuộc tính CSS chuẩn của React Native, tuyệt đối dùng backgroundColor thay vì background viết tắt
const styles = StyleSheet.create({
  // 1. Đây là style cho khung chứa toàn màn hình của Splash Screen
  // 2. Cách code hoạt động: flex: 1, backgroundColor: '#128EE8' phủ màu xanh dương chủ đạo toàn diện tích, căn giữa toàn bộ phần tử theo cả chiều dọc và ngang
  splashContainer: {
    flex: 1,
    backgroundColor: '#128EE8',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%'
  },
  // 1. Đây là style cho khối bọc nội dung căn giữa
  // 2. Cách code hoạt động: Căn giữa logo và spinner, tạo khoảng cách hợp lý
  contentWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20
  },
  // 1. Đây là style cho kích thước hiển thị của Logo trắng trên nền xanh
  // 2. Cách code hoạt động: Chiều rộng 220px, chiều cao 110px đảm bảo tỉ lệ sắc nét, nổi bật rõ ràng cụm chữ GS và mũi tên cam
  logoImage: {
    width: 220,
    height: 110
  },
  // 1. Đây là style cho vòng xoay loading phía dưới logo
  // 2. Cách code hoạt động: marginTop: 24px để tạo khoảng cách thoáng đạt 24px theo đúng yêu cầu thiết kế
  loadingSpinner: {
    marginTop: 24
  },
  // 1. Đây là style cho dòng chữ trạng thái khởi tạo / đăng nhập
  // 2. Cách code hoạt động: Màu trắng #FFFFFF, cỡ chữ 13px, font vừa vặn dễ đọc
  loadingStatusText: {
    marginTop: 12,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.5
  },
  // 1. Đây là style cho dòng chữ phụ đề thương hiệu phía dưới vòng xoay
  // 2. Cách code hoạt động: Chữ trắng in hoa, kích thước 11px, giãn cách chữ 2.5px tạo phong cách hiện đại và thanh lịch
  brandSubtitle: {
    marginTop: 12,
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2.5,
    opacity: 0.85
  }
});
