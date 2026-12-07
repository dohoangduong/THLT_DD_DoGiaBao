import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useApp } from "../context/AppContext";
// =========================================================================
// MÀN HÌNH XỬ LÝ ROUTE KHÔNG TỒN TẠI (NOT FOUND ROUTE FALLBACK)
// =========================================================================
// 1. Error Message (Thông báo lỗi): Fallback xử lý điều hướng an toàn (Safe Navigation)
//    - Tự động bắt lỗi khi người dùng truy cập một route không hợp lệ
//    - Ghi log cảnh báo [SafeNavigation Warning] và tự động điều hướng an toàn về '/home'
//    - Đảm bảo 100% không bao giờ xảy ra lỗi sập app hoặc trắng xóa màn hình
// =========================================================================
// Đây là code để hiển thị / xử lý màn hình Fallback tự động khi route không tồn tại (+not-found)
// Cách code hoạt động: useEffect tự động ghi log cảnh báo an toàn và gọi router.replace('/home') sau 100ms;
// đồng thời cung cấp nút bấm "Trở về Trang chủ" dự phòng nếu người dùng muốn thao tác ngay lập tức.
export default function NotFoundScreen() {
  const router = useRouter();
  const {
    isDarkMode,
    t
  } = useApp();
  useEffect(() => {
    console.warn('[SafeNavigation Warning] Phát hiện route không tồn tại trong hệ thống. Tự động fallback về /home.');
    const timer = setTimeout(() => {
      try {
        router.replace('/home');
      } catch (err) {
        console.error('[SafeNavigation Error] Không thể chuyển hướng về /home:', err);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [router]);
  return <View style={[styles.container, {
    backgroundColor: isDarkMode ? '#121212' : '#F5F6F8'
  }]}><Text style={[styles.title, {
      color: isDarkMode ? '#F8FAFC' : '#0F172A'
    }]}>Đang chuyển về Trang chủ...</Text><TouchableOpacity style={styles.btn} onPress={() => router.replace('/home')} activeOpacity={0.8}><Text style={styles.btnText}>Trở về Trang chủ</Text></TouchableOpacity></View>;
}

// Đây là code định nghĩa bảng kiểu dáng StyleSheet cho NotFoundScreen
// Cách code hoạt động: Căn giữa nội dung toàn màn hình với nền đồng bộ theme
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16
  },
  btn: {
    backgroundColor: '#0088FF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '600'
  }
});
