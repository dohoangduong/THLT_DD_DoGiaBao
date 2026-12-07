import React, { useRef, useEffect } from "react";
import { Animated, Easing, Platform, StyleSheet } from "react-native";

// Đây là code để xử lý hiệu ứng chuyển cảnh mượt mà sử dụng gia tốc phần cứng cho màn hình
// Cách code hoạt động: Chạy song song opacity và transform (translateY 4->0 trong 190ms cho 5 tab chính, translateX 20->0 trong 220ms cho màn hình con) với đường cong Easing.bezier(0.22, 1, 0.36, 1)
export default function ScreenTransitionWrapper({
  children,
  type = 'sub',
  style
}) {
  const isTab = type === 'tab';
  const fadeAnim = useRef(new Animated.Value(isTab ? 0.88 : 0)).current;
  const slideAnim = useRef(new Animated.Value(isTab ? 4 : 20)).current;

  // Đây là code để kích hoạt hiệu ứng chuyển cảnh khi màn hình được nạp (mount)
  // Cách code hoạt động: Khởi chạy Animated.parallel chỉ tác động thuộc tính GPU (transform và opacity) với duration 190ms/220ms
  useEffect(() => {
    const duration = isTab ? 190 : 220;
    const smoothCurve = Easing.bezier(0.22, 1, 0.36, 1);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration,
        easing: smoothCurve,
        useNativeDriver: Platform.OS !== 'web'
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration,
        easing: smoothCurve,
        useNativeDriver: Platform.OS !== 'web'
      })
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [isTab ? { translateY: slideAnim } : { translateX: slideAnim }]
        },
        Platform.OS === 'web' && { willChange: 'transform, opacity' },
        style
      ]}
    >
      {children}
    </Animated.View>
  );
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
