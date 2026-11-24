import React, { useRef, useEffect } from "react";
import { Animated, Platform, StyleSheet } from "react-native";
// Đây là code để hiển thị / xử lý Wrapper Hiệu ứng Chuyển cảnh Mượt 60FPS toàn cục cho màn hình
// Cách code hoạt động: Sử dụng Animated.Value quản lý opacity và translateX khi màn hình mount vào:
// - Với các màn hình con (type="sub", ví dụ /booking, /contract-detail, /search, /vouchers...):
//   Khởi tạo opacity từ 0 -> 1 và translateX từ 24 -> 0 trong 220ms với độ trơn tru cao cấp, chuẩn hiệu ứng Slide-in của iOS;
// - Với 5 màn hình Tab chính (type="tab", ví dụ /home, /contract, /workout, /notifications, /account):
//   Khởi tạo opacity từ 0.85 -> 1 trong 150ms để mắt người dùng cảm nhận sự chuyển tiếp Cross-fade êm dịu,
//   chấm dứt hoàn toàn hiện tượng cắt hình hay giật khung hình đột ngột trên cả trình duyệt Web (localhost:8081) và thiết bị thật;
// - Tối ưu hóa hiệu năng 60FPS mượt mà bằng useNativeDriver: Platform.OS !== 'web'.
export default function ScreenTransitionWrapper({
  children,
  type = 'sub',
  style
}) {
  const isTab = type === 'tab';
  const fadeAnim = useRef(new Animated.Value(isTab ? 0.85 : 0)).current;
  const slideAnim = useRef(new Animated.Value(isTab ? 0 : 24)).current;

  // Đây là code để kích hoạt hiệu ứng chuyển cảnh khi màn hình được nạp (mount)
  // Cách code hoạt động: Chạy song song hiệu ứng fade và trượt slide ngang mượt mà trong 150ms (tab) hoặc 220ms (màn hình con)
  useEffect(() => {
    Animated.parallel([Animated.timing(fadeAnim, {
      toValue: 1,
      duration: isTab ? 150 : 220,
      useNativeDriver: Platform.OS !== 'web'
    }), Animated.timing(slideAnim, {
      toValue: 0,
      duration: isTab ? 150 : 220,
      useNativeDriver: Platform.OS !== 'web'
    })]).start();
  }, []);
  return <Animated.View style={[styles.container, {
    opacity: fadeAnim,
    transform: [{
      translateX: slideAnim
    }]
  }, style]}>{children}</Animated.View>;
}

// Đây là code định nghĩa bảng kiểu dáng StyleSheet cho ScreenTransitionWrapper
// Cách code hoạt động: Chiếm trọn vẹn 100% không gian hiển thị (flex: 1, width: 100%, height: 100%)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  }
});
