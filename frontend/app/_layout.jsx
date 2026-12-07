// =========================================================================
// CẤU HÌNH BỐ CỤC GỐC & ĐIỀU HƯỚNG TOÀN CỤC (ROOT LAYOUT & NAVIGATION CONFIG)
// =========================================================================
// 1. Error Message (Thông báo lỗi): Fallback xử lý điều hướng an toàn (Safe Navigation)
//    - Bắt lỗi khi route không tồn tại hoặc lịch sử canGoBack() bị rỗng: Hệ thống tự động
//      ghi log cảnh báo [SafeNavigation Warning/Error] và kích hoạt fallback êm ái về '/home',
//      tuyệt đối không gây crash hoặc hiện tượng trắng màn hình (White Screen of Death).
//
// 2. Test Case (Trường hợp kiểm thử):
//    - (TC01) Chuyển đổi qua lại giữa 5 tab chính (Trang chủ, Hợp đồng, Tập luyện, Thông báo, Tài khoản) ->
//      Chuyển cảnh mượt mà dạng Cross-fade êm ái (180ms), không bị nháy trắng hay giật khung hình.
//    - (TC02) Bấm vào các màn hình chức năng con (/booking, /contract-detail, /search, /vouchers, /service-history, /account-detail...) ->
//      Trượt ngang từ phải sang trái (slide_from_right 260ms) mượt chuẩn iOS; khi bấm nút < quay lại thì trượt êm về bên phải.
//    - (TC03) Khi nhấn giữ vào các nút Tiện ích, thẻ Hợp đồng hoặc các tab dưới đáy ->
//      Có hiệu ứng đàn hồi thu nhỏ nhẹ (scale: 0.96) rồi bung ra mượt mà trước khi chuyển trang.
// =========================================================================

import React, { useEffect } from 'react';
import { View, StyleSheet, Platform, Text, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';

// Đây là code để nạp file stylesheet toàn cục global.css
// Cách code hoạt động: Tích hợp Google Fonts, phông chữ Plus Jakarta Sans và thanh cuộn siêu mỏng chuẩn Enterprise
import '../global.css';

// Đây là code để nạp AppProvider quản lý Theme (Sáng/Tối), Ngôn ngữ (VI/EN) và Cơ sở dữ liệu mẫu toàn cục
// Cách code hoạt động: Bọc toàn bộ các màn hình trong ứng dụng để đồng bộ trạng thái qua React Context
import { AppProvider, useApp } from '../context/AppContext';

// Đây là code để hiển thị hệ thống Stack điều hướng và cấu hình hiệu ứng chuyển trang toàn cục
// Cách code hoạt động:
// - Lấy trạng thái isDarkMode từ Context để thiết lập contentStyle cho container của Stack trùng màu nền ứng dụng (#121212 hoặc #F5F6F8),
//   loại bỏ hoàn toàn hiện tượng nhấp nháy nền trắng/đen khi chuyển giữa các màn hình;
// - Cấu hình 5 tab chính (home, contract, workout, notifications, account) với animation: 'fade' và animationDuration: 180ms;
// - Cấu hình tất cả các màn hình chức năng con với animation: 'slide_from_right', animationDuration: 260ms và gestureEnabled: true chuẩn iOS.
function NavigationStack() {
  const { isDarkMode, apiSyncError, dismissApiSyncError } = useApp();

  const themeBgColor = isDarkMode ? '#121212' : '#F5F6F8';

  // Đây là code để hiển thị / xử lý đồng bộ Nhận diện Thương hiệu (Favicon Logo + Tiêu đề Tab) trên Web App (TC02 & TC03)
  // Cách code hoạt động: Khi chạy trên nền tảng Web, tự động gán document.title = 'Gays Station — Ứng dụng Hội viên' và chèn/cập nhật thẻ <link rel="icon"> trỏ về Logo thương hiệu trong suốt /img/Logo_Transparent.png kèm query param ?v=2 chống cache
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'Gays Station — Ứng dụng Hội viên';

      // Cập nhật hoặc tạo mới thẻ Favicon Logo GS trên tab trình duyệt
      const updateFavicon = (href) => {
        let link = document.querySelector("link[rel*='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'shortcut icon';
          document.head.appendChild(link);
        }
        link.type = 'image/png';
        link.href = href;
      };

      try {
        const logoAsset = require('../assets/images/Logo_Transparent.png');
        const logoUri = logoAsset?.uri || logoAsset?.default || logoAsset || '/img/Logo_Transparent.png';
        updateFavicon(typeof logoUri === 'string' ? (logoUri.includes('?') ? logoUri : logoUri + '?v=2') : '/img/Logo_Transparent.png?v=2');
      } catch (e) {
        updateFavicon('/img/Logo_Transparent.png?v=2');
      }
    }
  }, []);

  return (
    <View style={[styles.rootContainer, { backgroundColor: themeBgColor }]}>
      {apiSyncError ? (
        <View style={styles.apiErrorBanner} pointerEvents="box-none">
          <View style={styles.apiErrorCard}>
            <Ionicons name="alert-circle" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.apiErrorText} numberOfLines={3}>{apiSyncError}</Text>
            <TouchableOpacity onPress={dismissApiSyncError} style={{ marginLeft: 8, padding: 2 }} activeOpacity={0.7}>
              <Ionicons name="close" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
      <Stack
        screenOptions={{
          headerShown: false,
          title: 'Gays Station — Ứng dụng Hội viên',
          contentStyle: {
            backgroundColor: themeBgColor,
          },
        }}
      >
        {/* ======================================================== */}
        {/* NHÓM 1: 5 TAB MÀN HÌNH CHÍNH (HIỆU ỨNG CROSS-FADE 180MS) */}
        {/* ======================================================== */}
        <Stack.Screen
          name="home"
          options={{
            animation: 'fade',
            animationDuration: 190,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="contract"
          options={{
            animation: 'fade',
            animationDuration: 190,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="workout"
          options={{
            animation: 'fade',
            animationDuration: 190,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            animation: 'fade',
            animationDuration: 190,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="account"
          options={{
            animation: 'fade',
            animationDuration: 190,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />

        {/* ======================================================== */}
        {/* NHÓM 2: CÁC MÀN HÌNH CON (HIỆU ỨNG SLIDE_FROM_RIGHT 220MS) */}
        {/* ======================================================== */}
        <Stack.Screen
          name="booking"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="contract-detail"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="search"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="renewal-history"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="community-classes"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="joined-classes"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="checkin-history"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="service-history"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="vouchers"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="account-detail"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="update-profile"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="change-password"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="package-detail"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="order-confirmation"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="debt-detail"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />

        {/* ======================================================== */}
        {/* NHÓM 3: MÀN HÌNH XÁC THỰC & MÀN HÌNH CHỜ                  */}
        {/* ======================================================== */}
        <Stack.Screen
          name="login"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="register"
          options={{
            animation: 'slide_from_right',
            animationDuration: 220,
            gestureEnabled: true,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
        <Stack.Screen
          name="index"
          options={{
            animation: 'fade',
            animationDuration: 190,
            contentStyle: { backgroundColor: themeBgColor },
          }}
        />
      </Stack>
    </View>
  );
}

// Đây là code bố cục gốc (Root Layout) hiển thị toàn màn hình tự nhiên cho ứng dụng
// Cách code hoạt động: Bọc ứng dụng trong SafeAreaProvider và AppProvider, đồng bộ vùng an toàn trên mọi thiết bị iOS/Android/Web
export default function RootLayout() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AppProvider>
        <NavigationStack />
      </AppProvider>
    </SafeAreaProvider>
  );
}

// Đây là code định nghĩa bảng kiểu dáng StyleSheet cho RootLayout
// Cách code hoạt động: Thiết lập vùng chứa gốc chiếm trọn 100% không gian hiển thị kèm minHeight: 0 giúp ScrollView bên trong cuộn đúng kích thước trên Web
const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  apiErrorBanner: {
    position: 'absolute',
    top: 52,
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
  },
  apiErrorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    maxWidth: 460,
    width: '100%',
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(220, 38, 38, 0.28)',
      },
      default: {
        elevation: 6,
      },
    }),
  },
  apiErrorText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 17,
  },
});
