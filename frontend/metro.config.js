// Đây là code để cấu hình Metro Bundler chuẩn cho dự án Expo SDK 57 trong frontend/
// Cách code hoạt động: Nạp cấu hình mặc định từ expo/metro-config gắn với thư mục gốc frontend/ để đóng gói JS và tài nguyên tĩnh cổng 8081

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

module.exports = config;
