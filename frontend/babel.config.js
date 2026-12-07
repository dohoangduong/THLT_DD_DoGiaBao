// Đây là code để cấu hình trình biên dịch Babel cho React Native / Expo Router trong frontend/
// Cách code hoạt động: Kích hoạt bộ nhớ đệm và sử dụng preset chuẩn babel-preset-expo để biên dịch JSX/ESNext

module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
