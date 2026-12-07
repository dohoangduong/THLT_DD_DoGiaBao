// ==============================================================================
// 1. Đây là code tiện ích nén ảnh và chuyển đổi ảnh sang chuỗi Base64 vĩnh viễn (Canvas & FileReader)
// 2. Cách code hoạt động: Nhận File từ input file của trình duyệt hoặc chuỗi URI từ ImagePicker,
//    sử dụng FileReader đọc thành DataURL, nạp vào đối tượng HTML Image để tính toán tỉ lệ khung hình,
//    vẽ lên thẻ HTML5 Canvas để resize chiều rộng/cao tối đa 300x300px, và xuất ra chuỗi Base64
//    chuẩn định dạng 'data:image/jpeg;base64,...' với chất lượng 0.8. Tuyệt đối không dùng
//    URL.createObjectURL (blob:...) để đảm bảo ảnh tồn tại vĩnh viễn sau khi Reload / F5 trình duyệt.
// ==============================================================================
export const compressImageFileToBase64 = (file, callback, maxDimension = 300, quality = 0.8) => {
  if (!file) return;

  // Trường hợp môi trường Web có FileReader & Canvas
  if (typeof window !== 'undefined' && typeof FileReader !== 'undefined') {
    const reader = new FileReader();
    reader.onload = event => {
      const rawDataUrl = event.target.result;
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Giữ nguyên tỉ lệ khung hình (Aspect Ratio), khống chế kích thước tối đa 300x300
        if (width > height) {
          if (width > maxDimension) {
            height = Math.round(height * maxDimension / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round(width * maxDimension / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Xuất ra chuỗi Base64 vĩnh viễn gọn nhẹ
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        callback(compressedBase64);
      };
      img.onerror = () => {
        // Fallback giữ nguyên raw Data URL nếu gặp sự cố render canvas
        callback(rawDataUrl);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
    return;
  }

  // Fallback an toàn nếu không có FileReader
  callback(null);
};

// 1. Đây là code nén chuỗi Base64 hoặc Image URI bất kỳ thành Base64 300x300px chất lượng 0.8
// 2. Cách code hoạt động: Nạp URI vào Image tag trên Web, vẽ lên Canvas và trả về chuỗi data:image/jpeg;base64,...
export const compressDataUriToBase64 = (uri, callback, maxDimension = 300, quality = 0.8) => {
  if (!uri) return;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    callback(uri);
    return;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    let width = img.width;
    let height = img.height;
    if (width > height) {
      if (width > maxDimension) {
        height = Math.round(height * maxDimension / width);
        width = maxDimension;
      }
    } else {
      if (height > maxDimension) {
        width = Math.round(width * maxDimension / height);
        height = maxDimension;
      }
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    const compressed = canvas.toDataURL('image/jpeg', quality);
    callback(compressed);
  };
  img.onerror = () => {
    callback(uri);
  };
  img.src = uri;
};
