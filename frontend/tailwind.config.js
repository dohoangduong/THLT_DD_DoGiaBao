// Đây là code để cấu hình Tailwind CSS cho toàn bộ mã nguồn App Hội viên trong frontend/
// Cách code hoạt động: Chỉ định đường dẫn quét class trong app/, components/ và App.js để biên dịch giao diện nhất quán theo Clean Light Mode

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './App.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
