// Đây là code để khởi tạo và chạy máy chủ hợp nhất App Hội viên (/home), Web Quản trị (/project/*) & RESTful JSON API (/api/*) bằng duy nhất Node.js + Express (cổng 3000) kết nối CSDL MySQL XAMPP
// Cách code hoạt động: Thiết lập middleware CORS, giải mã JSON/URL-encoded, cookie parser, phục vụ thư viện Highcharts 3D nội bộ, ảnh thương hiệu, video Live stream (/api/media/bg-stream) và bản build Web App Hội viên (public/member-app) kèm SPA fallback để bấm F5 ở mọi màn hình hội viên không lỗi 404

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { MYSQL_OFFLINE_MESSAGE, closePool } = require('./config/mysql');
const { ensureMysqlReadyAndSeeded } = require('./database/seed_mysql');
const apiRoutes = require('./routes/api');
const webRoutes = require('./routes/web');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const memberAppDir = path.join(__dirname, 'public/member-app');
const memberIndexHtml = path.join(memberAppDir, 'index.html');

// Đây là code để cấu hình CORS chuẩn cho phép App Hội viên (cổng 8081), Web Quản trị (cổng 3000) và thiết bị LAN gọi API hai chiều kèm cookie/Authorization
// Cách code hoạt động: Kiểm tra Origin nằm trong danh sách cho phép (localhost:8081, 127.0.0.1:8081, localhost:3000, dải IP mạng nội bộ LAN), bật credentials: true và xử lý đầy đủ preflight OPTIONS
const ALLOWED_EXACT_ORIGINS = new Set([
  'http://localhost:8081',
  'http://127.0.0.1:8081',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:19006',
  'http://127.0.0.1:19006'
]);
const LAN_ORIGIN_REGEX = /^https?:\/\/(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d+)?$/i;
const corsOptions = {
  origin(origin, callback) {
    if (!origin || ALLOWED_EXACT_ORIGINS.has(origin) || LAN_ORIGIN_REGEX.test(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With', 'X-Member-Id']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/assets/images', express.static(path.join(__dirname, 'public/assets/images')));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'public')));

// Đây là code để phục vụ tài nguyên tĩnh của App Hội viên React Native Web đã xuất bản tại backend/public/member-app
// Cách code hoạt động: Gắn thư mục _expo, assets và tệp tĩnh khác với index: false để đường dẫn gốc / vẫn chuyển hướng sang /home theo quy định
app.use('/_expo', express.static(path.join(memberAppDir, '_expo')));
app.use('/assets', express.static(path.join(memberAppDir, 'assets')));
app.use(express.static(memberAppDir, { index: false }));

// Đây là code để phục vụ thư viện Highcharts 3D cục bộ từ backend/node_modules/highcharts
// Cách code hoạt động: Nạp trực tiếp từ backend/node_modules/highcharts (dự phòng thư mục gốc hoặc frontend) để 3 biểu đồ 3D trên /project hiển thị ổn định không phụ thuộc CDN
const backendHighchartsDir = path.join(__dirname, 'node_modules/highcharts');
const rootHighchartsDir = path.join(__dirname, '../node_modules/highcharts');
app.use('/vendor/highcharts', express.static(fs.existsSync(backendHighchartsDir) ? backendHighchartsDir : rootHighchartsDir));

// 1. Đây là code để phân tích Cookie từ header yêu cầu (Cookie Parser Middleware)
// 2. Cách code hoạt động: Tách các chuỗi cookie từ req.headers.cookie và gán vào req.cookies để phục vụ việc xác thực phiên làm việc gs_auth
app.use((req, res, next) => {
  const cookieHeader = req.headers.cookie;
  req.cookies = {};
  if (cookieHeader) {
    cookieHeader.split(';').forEach(c => {
      const parts = c.split('=');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const val = decodeURIComponent(parts.slice(1).join('=').trim());
        req.cookies[key] = val;
      }
    });
  }
  next();
});

// Đây là code để phục vụ các tệp hình ảnh thương hiệu tĩnh và favicon từ backend/public/assets/images
// Cách code hoạt động: Ánh xạ cả tuyến đường /img và /assets/images tới backend/public/assets/images và cung cấp trực tiếp Logo_Transparent.png cho /favicon.ico trên tab trình duyệt & biên bản A4
const brandImagesDir = path.join(__dirname, 'public/assets/images');
app.use('/img', express.static(brandImagesDir));
app.get('/favicon.ico', (req, res) => {
  const primaryIcon = path.join(brandImagesDir, 'Logo_Transparent.png');
  const fallbackIcon = path.join(brandImagesDir, 'Logo.png');
  if (fs.existsSync(primaryIcon)) {
    return res.sendFile(primaryIcon);
  }
  return res.sendFile(fallbackIcon);
});

// 1. Đây là code để phục vụ luồng dữ liệu video nền nhị phân an toàn (Binary Video Stream Endpoint)
// 2. Cách code hoạt động: Đọc tệp video gym-live.mp4 và trả về dạng application/octet-stream không mang phần mở rộng .mp4, giúp trình duyệt phát qua Blob URL mà không bị các tiện ích mở rộng bắt link
// Test case: TC04 - Video Login hiển thị rõ khung hình chuyển động & 0 nút tải
app.get('/api/media/bg-stream', (req, res) => {
  const videoPath = path.join(__dirname, 'public/gym-live.mp4');
  if (!fs.existsSync(videoPath)) {
    return res.status(404).send('Not Found');
  }
  const stat = fs.statSync(videoPath);
  res.writeHead(200, {
    'Content-Type': 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': 'public, max-age=86400'
  });
  const stream = fs.createReadStream(videoPath);
  stream.pipe(res);
});

// Đây là code để gắn toàn bộ tuyến đường RESTful JSON API (/api/*) và Web Quản trị (/project/*) kèm chuyển hướng / -> /home và /admin -> /project
// Cách code hoạt động: Kết nối nhóm apiRoutes phục vụ cả Web Admin lẫn App Hội viên, và webRoutes điều phối /project/*, /admin và /
app.use('/api', apiRoutes);
app.use('/', webRoutes);

// Đây là code để xử lý SPA HTML Fallback cho App Hội viên khi tải lại trang (F5) và lỗi 404 chuẩn cho API / Web Quản trị
// Cách code hoạt động: Trả HTTP 404 JSON nếu tiền tố là /api; trả HTTP 404 HTML Light Mode nếu là /project/* sai đường dẫn; còn lại các yêu cầu GET tới tuyến đường App Hội viên (/home, /account, /contract, /workout, /notifications, /login...) sẽ trả HTTP 200 cùng member-app/index.html
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      message: `Địa chỉ yêu cầu không tồn tại trong hệ thống: ${req.method} ${req.path}`
    });
  }

  const lowerPath = req.path.toLowerCase();
  const isStaticAsset = /\.(js|mjs|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|otf|map|mp4|webm|json)$/i.test(lowerPath);
  if (
    !req.path.startsWith('/project') &&
    (req.method === 'GET' || req.method === 'HEAD') &&
    !isStaticAsset &&
    fs.existsSync(memberIndexHtml)
  ) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.status(200).sendFile(memberIndexHtml);
  }

  res.status(404).send(`
    <div style="font-family: 'Plus Jakarta Sans', sans-serif; text-align: center; padding: 60px 20px; background: #F8FAFC; color: #1E293B; min-height: 100vh;">
      <img src="/img/Logo_Transparent.png" alt="Gays Station" style="height: 48px; margin-bottom: 20px;" onerror="this.src='/img/Logo.png'" />
      <h1 style="color: #DC2626; font-size: 28px; font-weight: 800;">404 - Không tìm thấy trang</h1>
      <p style="color: #64748B; margin-top: 10px; font-size: 14px;">Đường dẫn bạn yêu cầu không nằm trong hệ thống Quản lý Chuỗi Phòng tập Gays Station.</p>
      <a href="/home" style="display: inline-block; margin-top: 24px; padding: 12px 24px; background: #0088FF; color: white; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 12px rgba(0, 136, 255, 0.25);">Quay về Trang chủ</a>
    </div>
  `);
});

// Đây là code để khởi chạy máy chủ hợp nhất duy nhất cổng 3000, tự động kiểm tra MySQL XAMPP và xử lý lỗi chiếm cổng an toàn
// Cách code hoạt động: Lắng nghe sự kiện EADDRINUSE để báo đúng thông điệp chiếm cổng 3000 không in stack trace, gọi ensureMysqlReadyAndSeeded() sau khi listen để tự tạo bảng/nạp mẫu nếu MySQL trống và ghi log rõ nguyên nhân nếu MySQL chưa bật mà không làm crash tiến trình
const server = app.listen(PORT, async () => {
  console.log('================================================================');
  console.log('   GAYS STATION FITNESS - HE THONG HOP NHAT DUY NHAT CONG 3000  ');
  console.log('================================================================');
  console.log(`[OK] May chu san sang tai:       http://localhost:${PORT}`);
  console.log(`[HV] App Hoi vien (Trang chu):   http://localhost:${PORT}/home`);
  console.log(`[HV] Tai khoan & Hop dong HV:    http://localhost:${PORT}/account`);
  console.log(`[QT] Web Quan tri Admin CMS:     http://localhost:${PORT}/project`);
  console.log(`[QT] Hoi vien:                   http://localhost:${PORT}/project/user`);
  console.log(`[QT] Goi tap & Dich vu PT:       http://localhost:${PORT}/project/packages`);
  console.log(`[QT] Hop dong & Cong no:         http://localhost:${PORT}/project/contracts`);
  console.log(`[QT] Lich lop & HLV:             http://localhost:${PORT}/project/classes`);
  console.log(`[QT] Chuong trinh Uu dai:        http://localhost:${PORT}/project/vouchers`);
  console.log(`[QT] Chi nhanh & Thong bao:      http://localhost:${PORT}/project/branches`);
  console.log(`[QT] Giao ca & So quy:           http://localhost:${PORT}/project/handover`);
  console.log('----------------------------------------------------------------');
  console.log(`RESTful JSON API:                http://localhost:${PORT}/api`);
  console.log('CSDL MySQL XAMPP:                127.0.0.1:3306 / gays_station_db');

  try {
    const dbInit = await ensureMysqlReadyAndSeeded();
    if (dbInit.autoSeeded) {
      console.log(`[MYSQL] Da tu dong khoi tao 14 bang va nap du lieu mau vao gays_station_db.`);
    } else {
      console.log(`[MYSQL] Ket noi thanh cong (${dbInit.counts.members} hoi vien, ${dbInit.counts.contracts} hop dong, ${dbInit.counts.membership_packages} goi tap).`);
    }
  } catch (err) {
    console.error(`[MYSQL ERROR] ${err && err.message ? err.message : MYSQL_OFFLINE_MESSAGE}`);
  }
  console.log('================================================================');
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`Cổng ${PORT} đang được sử dụng bởi tiến trình khác, vui lòng đóng tiến trình cũ trước khi khởi động.`);
    process.exit(1);
  }
  console.error('[SERVER ERROR]', err && err.message ? err.message : 'Lỗi không xác định khi khởi động máy chủ');
  process.exit(1);
});

// Đây là code để đóng máy chủ HTTP và nhóm kết nối MySQL an toàn khi nhận tín hiệu dừng tiến trình
// Cách code hoạt động: Gọi server.close() và closePool() trên sự kiện SIGINT/SIGTERM trước khi thoát
async function gracefulShutdown() {
  try {
    await closePool();
  } catch (_err) {
    /* Bo qua loi dong pool khi thoat */
  }
  server.close(() => {
    console.log('[SHUTDOWN] Da tat may chu Gays Station an toan.');
    process.exit(0);
  });
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

module.exports = app;
