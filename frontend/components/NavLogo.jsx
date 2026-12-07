import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

// 1. Đây là code để hiển thị logo "VAS - WAYS STATION" chuẩn Vector / SVG sắc nét theo phong cách tối giản và sang trọng
// 2. Cách code hoạt động: Vẽ 3 chữ "VAS" bằng các đường nét vector SVG in nghiêng nhẹ (skewX: -9deg), nét dày dặn nối liền khối hiện đại.
//    Ở trung tâm chữ A có hình tam giác màu cam (#FF6B00) nổi bật, bên dưới là dòng chữ "WAYS STATION" thanh thoát cân đối.
//    - Trạng thái Active (khi chọn Trang chủ): Logo mang màu xanh dương (#0088FF) và tam giác cam (#FF6B00).
//    - Trạng thái Inactive (khi chọn tab khác): Logo đồng bộ chuyển sang màu xám trung tính (#64748B) dịu mắt, hòa hợp tuyệt đối với phong cách Minimalist & Luxury iOS.
export default function NavLogo({ active = false }) {
  const brandColor = active ? '#0088FF' : '#64748B';
  const accentColor = active ? '#FF6B00' : '#64748B';

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webWrapper}>
        <svg
          width="36"
          height="22"
          viewBox="0 0 76 38"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: 'visible', display: 'block' }}
        >
          <g transform="skewX(-9) translate(5, 0)">
            {/* Chữ V: Nét dày in nghiêng thể thao, mạnh mẽ */}
            <path
              d="M 5 6 L 13.5 6 L 18.5 19.5 L 23.5 6 L 31 6 L 22.5 25 L 14.5 25 Z"
              fill={brandColor}
            />

            {/* Chữ A: Cấu trúc khối liền mạch */}
            <path
              d="M 27 25 L 35.5 6 L 43.5 6 L 52 25 L 44.5 25 L 42.5 20 L 33.5 20 L 31.5 25 Z M 35.2 16 L 40.8 16 L 38 9.5 Z"
              fill={brandColor}
            />

            {/* Điểm nhấn tam giác nhỏ màu cam ở giữa chữ A */}
            <polygon
              points="38,10 40.5,15 35.5,15"
              fill={accentColor}
            />

            {/* Chữ S: Đường cong bo góc hiện đại */}
            <path
              d="M 50.5 8.2 C 53.5 6 57.5 5.5 61.5 7 L 60 11.2 C 57.5 10 55 10.2 54 11.2 C 53 12.2 53.5 13.2 55 13.8 L 57.5 15.2 C 61.2 17.2 62.2 20.2 60.2 23 C 57.8 26 52.2 26.2 47.5 24.2 L 49 20 C 52 21.5 55.2 21.8 56.2 20.5 C 57.2 19.5 56.8 18.5 54.8 17.5 L 52.2 16.2 C 49 14.5 48 11.2 50.5 8.2 Z"
              fill={brandColor}
            />
          </g>

          {/* Dòng chữ GAYS STATION nhỏ gọn, tinh tế bên dưới */}
          <text
            x="38"
            y="34.5"
            textAnchor="middle"
            fontFamily="'Plus Jakarta Sans', -apple-system, sans-serif"
            fontWeight="800"
            fontSize="6.8"
            fill={brandColor}
            letterSpacing="1.4"
          >
            GAYS STATION
          </text>
        </svg>
      </View>
    );
  }

  // Fallback chuẩn cho môi trường Mobile Native
  return (
    <View style={styles.mobileContainer}>
      <View style={styles.rowVAS}>
        <Text style={[styles.textVAS, { color: brandColor }]}>G</Text>
        <View style={styles.letterAWrapper}>
          <Text style={[styles.textVAS, { color: brandColor }]}>S</Text>
          <View style={[styles.dotOrange, { backgroundColor: accentColor }]} />
        </View>
      </View>
      <Text style={[styles.textSub, { color: brandColor }]}>GAYS STATION</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  webWrapper: {
    width: 36,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  mobileContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 24,
    backgroundColor: 'transparent',
  },
  rowVAS: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textVAS: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
    fontStyle: 'italic',
    lineHeight: 15,
  },
  letterAWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOrange: {
    position: 'absolute',
    top: 5,
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  textSub: {
    fontSize: 5.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    lineHeight: 7,
    marginTop: 0.5,
  },
});
