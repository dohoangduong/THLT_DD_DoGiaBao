import React, { useRef } from "react";
import { Animated, Easing, TouchableOpacity, Platform } from "react-native";
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

// Đây là code để xử lý thành phần phản hồi chạm nảy đàn hồi bằng GPU transform
// Cách code hoạt động: Thu nhỏ nhẹ về scale(0.97) trong 90ms khi chạm vào và bật nảy spring (friction 7, tension 140) khi thả tay
export default function ScalePressable({
  children,
  onPress,
  onPressIn,
  onPressOut,
  style,
  activeScale = 0.97,
  pressInDuration = 90,
  activeOpacity = 0.85,
  disabled = false,
  ...props
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Đây là code để xử lý khi người dùng bắt đầu nhấn vào nút
  // Cách code hoạt động: Co nhỏ phần tử về tỉ lệ activeScale (mặc định 0.97) trong 90ms với đường cong easing mượt
  const handlePressIn = e => {
    Animated.timing(scaleAnim, {
      toValue: activeScale,
      duration: pressInDuration,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: Platform.OS !== 'web'
    }).start();
    if (onPressIn) onPressIn(e);
  };

  // Đây là code để xử lý khi người dùng nhả tay khỏi nút
  // Cách code hoạt động: Kích hoạt Animated.spring bung trở lại scale(1) mượt mà trên GPU
  const handlePressOut = e => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 7,
      tension: 140,
      useNativeDriver: Platform.OS !== 'web'
    }).start();
    if (onPressOut) onPressOut(e);
  };

  return (
    <AnimatedTouchableOpacity
      activeOpacity={activeOpacity}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        {
          transform: [{ scale: scaleAnim }]
        },
        Platform.OS === 'web' && { willChange: 'transform' },
        style
      ]}
      {...props}
    >
      {children}
    </AnimatedTouchableOpacity>
  );
}
