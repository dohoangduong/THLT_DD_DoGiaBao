import React, { useRef } from "react";
import { Animated, TouchableOpacity, Platform } from "react-native";
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

// Đây là code để hiển thị / xử lý thành phần phản hồi chạm nảy đàn hồi (Spring Scale Feedback)
// Cách code hoạt động: Sử dụng Animated.Value quản lý tỉ lệ co giãn scale của nút;
// - Khi người dùng nhấn vào (onPressIn): Kích hoạt Animated.timing co nhỏ nhẹ về scale(0.96) trong 80ms;
// - Khi người dùng thả tay (onPressOut): Kích hoạt Animated.spring đàn hồi bung trở lại scale(1.0) mượt mà;
// - Tạo cảm giác xúc giác (tactile touch feedback) cao cấp chuẩn iOS trên Bottom Navigation Bar, các nút Tiện ích và thẻ Hợp đồng;
// - Sử dụng useNativeDriver: Platform.OS !== 'web' để đạt hiệu suất 60FPS mượt mà trên cả thiết bị di động và trình duyệt web.
export default function ScalePressable({
  children,
  onPress,
  onPressIn,
  onPressOut,
  style,
  activeScale = 0.96,
  pressInDuration = 80,
  activeOpacity = 0.85,
  disabled = false,
  ...props
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Đây là code để xử lý khi người dùng bắt đầu nhấn vào nút
  // Cách code hoạt động: Co nhỏ phần tử về tỉ lệ activeScale (mặc định 0.96) trong khoảng thời gian pressInDuration (80ms)
  const handlePressIn = e => {
    Animated.timing(scaleAnim, {
      toValue: activeScale,
      duration: pressInDuration,
      useNativeDriver: Platform.OS !== 'web'
    }).start();
    if (onPressIn) onPressIn(e);
  };

  // Đây là code để xử lý khi người dùng nhả tay khỏi nút
  // Cách code hoạt động: Kích hoạt Animated.spring bung ngược lại kích thước ban đầu scale(1) với độ đàn hồi mượt mà
  const handlePressOut = e => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 120,
      useNativeDriver: Platform.OS !== 'web'
    }).start();
    if (onPressOut) onPressOut(e);
  };
  return <AnimatedTouchableOpacity activeOpacity={activeOpacity} onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut} disabled={disabled} style={[{
    transform: [{
      scale: scaleAnim
    }]
  }, style]} {...props}>{children}</AnimatedTouchableOpacity>;
}
