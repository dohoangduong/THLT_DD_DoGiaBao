// Đây là code để quản lý cấu hình kết nối MySQL (XAMPP), băm mật khẩu scrypt an toàn và chuẩn hóa thông báo lỗi kết nối
// Cách code hoạt động: Đọc tùy chọn từ tệp .env ở thư mục gốc hoặc backend/, kết nối 127.0.0.1:3306 user root không mật khẩu tới CSDL gays_station_db qua thư viện mysql2/promise, phát hiện lỗi kết nối MySQL và trả về thông điệp chuẩn mà không làm sập tiến trình Node.js

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const MYSQL_OFFLINE_MESSAGE = 'Không thể kết nối Cơ sở dữ liệu MySQL trên XAMPP. Vui lòng bật MySQL ở cổng 3306 và thử lại.';

let mysql = null;
try {
  mysql = require('mysql2/promise');
} catch (err) {
  mysql = null;
}

// Đây là code để nạp biến môi trường từ tệp .env nếu tồn tại ở thư mục gốc hoặc backend/
// Cách code hoạt động: Kiểm tra lần lượt ../.env và ../../.env, phân tích từng dòng KEY=VALUE và gán vào process.env nếu chưa được thiết lập
function loadEnvFileIfExists() {
  const candidates = [
    path.join(__dirname, '../../.env'),
    path.join(__dirname, '../.env')
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    try {
      const raw = fs.readFileSync(envPath, 'utf8');
      const lines = raw.split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const value = trimmed.slice(eqIdx + 1).trim();
        if (key && process.env[key] === undefined) {
          process.env[key] = value;
        }
      }
    } catch (err) {
      console.warn(`[WARN] Khong the doc tep .env tai ${envPath}: ${err.message}`);
    }
  }
}

loadEnvFileIfExists();

const MYSQL_CONFIG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD !== undefined ? process.env.MYSQL_PASSWORD : '',
  database: process.env.MYSQL_DATABASE || 'gays_station_db',
  charset: 'utf8mb4',
  connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
  decimalNumbers: true,
  waitForConnections: true,
  queueLimit: 0,
  multipleStatements: false
};

let poolInstance = null;

// Đây là code để kiểm tra một lỗi có phải là lỗi kết nối tới dịch vụ MySQL trên XAMPP hay không
// Cách code hoạt động: Kiểm tra mã lỗi mạng hoặc quyền truy cập MySQL (ECONNREFUSED, ETIMEDOUT, ENOTFOUND, ER_ACCESS_DENIED_ERROR, ER_BAD_DB_ERROR)
function isMysqlConnectionError(err) {
  if (!err) return false;
  const code = String(err.code || '');
  return [
    'ECONNREFUSED',
    'ETIMEDOUT',
    'ENOTFOUND',
    'EHOSTUNREACH',
    'PROTOCOL_CONNECTION_LOST',
    'ER_ACCESS_DENIED_ERROR',
    'ER_DBACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
    'MYSQL_CONNECTION_ERROR'
  ].includes(code);
}

// Đây là code để băm mật khẩu xác định theo từng tài khoản bằng thuật toán scrypt
// Cách code hoạt động: Sinh chuỗi salt cố định từ accountKey qua SHA-256 để việc chạy seed lại nhiều lần luôn tạo cùng một mã hash nhất quán mà vẫn đảm bảo an toàn mật mã học
function hashPasswordDeterministic(plainPassword, accountKey) {
  const secret = String(plainPassword === undefined || plainPassword === null ? '' : plainPassword);
  const key = String(accountKey || 'default');
  const salt = crypto
    .createHash('sha256')
    .update('gays_station_salt:' + key)
    .digest('hex')
    .slice(0, 32);
  const derivedKey = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `scrypt$${salt}$${derivedKey}`;
}

// Đây là code để băm mật khẩu với salt ngẫu nhiên 16 byte bằng scrypt khi hội viên tự kích hoạt tài khoản App
// Cách code hoạt động: Tạo salt ngẫu nhiên từ crypto.randomBytes(16) để đảm bảo mỗi lần đặt mật khẩu đều sinh chuỗi scrypt$<salt>$<hash> duy nhất
function hashPasswordRandom(plainPassword) {
  const secret = String(plainPassword === undefined || plainPassword === null ? '' : plainPassword);
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `scrypt$${salt}$${derivedKey}`;
}

// Đây là code để băm và kiểm tra mật khẩu hỗ trợ chuẩn bcryptjs, scrypt cũ và tương thích ngược plain text trong MySQL
// Cách code hoạt động: hashPasswordBcrypt sinh chuỗi bcrypt 10 vòng; verifyPasswordHashAsync/verifyPasswordHash tự động nhận diện prefix $2a$/$2b$/$2y$ (bcrypt), scrypt$ (seed cũ) hoặc chuỗi thường để đăng nhập mượt mà mọi tài khoản
async function hashPasswordBcrypt(plainPassword) {
  const secret = String(plainPassword === undefined || plainPassword === null ? '' : plainPassword);
  return bcrypt.hash(secret, 10);
}

function verifyPasswordHash(plainPassword, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const secret = String(plainPassword === undefined || plainPassword === null ? '' : plainPassword);
  const trimmedHash = storedHash.trim();
  if (!trimmedHash) return false;
  if (/^\$2[aby]\$/.test(trimmedHash)) {
    try {
      return bcrypt.compareSync(secret, trimmedHash);
    } catch (_err) {
      return false;
    }
  }
  const parts = trimmedHash.split('$');
  if (parts.length === 3 && parts[0] === 'scrypt') {
    const [, salt, originalHex] = parts;
    if (!salt || !originalHex) return false;
    try {
      const derivedBuf = crypto.scryptSync(secret, salt, 64);
      const originalBuf = Buffer.from(originalHex, 'hex');
      if (derivedBuf.length !== originalBuf.length) return false;
      return crypto.timingSafeEqual(derivedBuf, originalBuf);
    } catch (_err) {
      return false;
    }
  }
  return secret === trimmedHash;
}

async function verifyPasswordHashAsync(plainPassword, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const secret = String(plainPassword === undefined || plainPassword === null ? '' : plainPassword);
  const trimmedHash = storedHash.trim();
  if (!trimmedHash) return false;
  if (/^\$2[aby]\$/.test(trimmedHash)) {
    try {
      return await bcrypt.compare(secret, trimmedHash);
    } catch (_err) {
      return false;
    }
  }
  return verifyPasswordHash(secret, trimmedHash);
}

// Đây là code để chuẩn hóa thông báo lỗi MySQL thành thông điệp tiếng Việt rõ mã lỗi và hướng dẫn khắc phục trên XAMPP
// Cách code hoạt động: Phân tích err.code như ECONNREFUSED, ER_ACCESS_DENIED_ERROR, ER_NO_REFERENCED_ROW_2, ER_DUP_ENTRY để trả về thông báo chuẩn không làm sập máy chủ
function formatMysqlError(error, customConfig) {
  const cfg = { ...MYSQL_CONFIG, ...(customConfig || {}) };
  const code = (error && error.code) ? String(error.code) : 'MYSQL_ERROR';
  const rawMessage = (error && error.message) ? error.message : 'Loi khong xac dinh tu MySQL';

  if (
    code === 'ECONNREFUSED' ||
    code === 'ETIMEDOUT' ||
    code === 'ENOTFOUND' ||
    code === 'EHOSTUNREACH' ||
    code === 'PROTOCOL_CONNECTION_LOST' ||
    code === 'ER_BAD_DB_ERROR' ||
    code === 'MYSQL_CONNECTION_ERROR'
  ) {
    return MYSQL_OFFLINE_MESSAGE;
  }

  if (code === 'ER_ACCESS_DENIED_ERROR' || code === 'ER_DBACCESS_DENIED_ERROR') {
    return MYSQL_OFFLINE_MESSAGE;
  }

  if (code === 'ER_NO_REFERENCED_ROW_2' || code === 'ER_NO_REFERENCED_ROW') {
    return `Vi pham rang buoc khoa ngoai MySQL (ban ghi tham chieu khong ton tai): ${code} - ${rawMessage}`;
  }

  if (code === 'ER_ROW_IS_REFERENCED_2' || code === 'ER_ROW_IS_REFERENCED') {
    return `Khong the xoa hoac sua vi du lieu dang duoc tham chieu tu bang khac trong MySQL: ${code} - ${rawMessage}`;
  }

  if (code === 'ER_DUP_ENTRY') {
    return `Gia tri khoa chinh hoac ma dinh danh da ton tai trong MySQL: ${code} - ${rawMessage}`;
  }

  return `Loi MySQL (${code}): ${rawMessage}`;
}

// Đây là code để kiểm tra thư viện mysql2 đã được cài đặt qua npm hay chưa
// Cách code hoạt động: Ném lỗi hướng dẫn chạy npm install ở thư mục gốc nếu chưa nạp được module mysql2/promise
function assertMysqlDriver() {
  if (!mysql) {
    throw new Error('Chua cai dat package mysql2. Vui long chay "npm install" tai thu muc goc du an.');
  }
}

// Đây là code để mở một kết nối MySQL đơn lẻ ở mức máy chủ (phục vụ khởi tạo database hoặc chạy seed)
// Cách code hoạt động: Hợp nhất cấu hình mặc định và overrideConfig, hỗ trợ bật multipleStatements khi chạy tệp init_mysql.sql
async function createServerConnection(overrideConfig) {
  assertMysqlDriver();
  const cfg = { ...MYSQL_CONFIG, ...(overrideConfig || {}) };
  const connOptions = {
    host: cfg.host,
    port: Number(cfg.port),
    user: cfg.user,
    password: cfg.password,
    charset: cfg.charset || 'utf8mb4',
    decimalNumbers: true,
    connectTimeout: Number(cfg.connectTimeout || 5000),
    multipleStatements: Boolean(cfg.multipleStatements)
  };
  if (cfg.database !== null && cfg.database !== undefined && cfg.database !== '') {
    connOptions.database = cfg.database;
  }

  try {
    return await mysql.createConnection(connOptions);
  } catch (err) {
    const formatted = formatMysqlError(err, cfg);
    const wrapped = new Error(formatted);
    wrapped.code = err.code || 'MYSQL_CONNECTION_ERROR';
    wrapped.originalError = err;
    throw wrapped;
  }
}

// Đây là code để lấy hoặc khởi tạo Connection Pool dùng chung cho truy vấn MySQL thời gian thực
// Cách code hoạt động: Sử dụng mẫu Singleton giữ một poolInstance duy nhất trỏ tới gays_station_db
function getPool() {
  assertMysqlDriver();
  if (!poolInstance) {
    poolInstance = mysql.createPool({
      host: MYSQL_CONFIG.host,
      port: MYSQL_CONFIG.port,
      user: MYSQL_CONFIG.user,
      password: MYSQL_CONFIG.password,
      database: MYSQL_CONFIG.database,
      charset: MYSQL_CONFIG.charset,
      connectionLimit: MYSQL_CONFIG.connectionLimit,
      decimalNumbers: true,
      waitForConnections: MYSQL_CONFIG.waitForConnections,
      queueLimit: MYSQL_CONFIG.queueLimit
    });
  }
  return poolInstance;
}

// Đây là code để đóng Connection Pool gọn gàng khi kết thúc script hoặc tắt ứng dụng
// Cách code hoạt động: Gọi poolInstance.end() và đặt lại biến tham chiếu về null
async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}

// Đây là code để kiểm tra nhanh khả năng kết nối tới MySQL XAMPP
// Cách code hoạt động: Mở kết nối thử, chạy truy vấn SELECT VERSION(), trả về đối tượng { ok, version, host, port, database } hoặc { ok: false, code, message }
async function testMysqlConnection(overrideConfig) {
  const cfg = { ...MYSQL_CONFIG, ...(overrideConfig || {}) };
  let conn = null;
  try {
    conn = await createServerConnection({ ...cfg, database: null });
    const [rows] = await conn.query('SELECT VERSION() AS version');
    return {
      ok: true,
      version: rows && rows[0] ? rows[0].version : 'unknown',
      host: cfg.host,
      port: cfg.port,
      database: cfg.database
    };
  } catch (err) {
    return {
      ok: false,
      code: err.code || 'MYSQL_CONNECTION_ERROR',
      message: err.message
    };
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
}

module.exports = {
  MYSQL_CONFIG,
  MYSQL_OFFLINE_MESSAGE,
  isMysqlConnectionError,
  createServerConnection,
  getPool,
  closePool,
  testMysqlConnection,
  formatMysqlError,
  hashPasswordDeterministic,
  hashPasswordRandom,
  hashPasswordBcrypt,
  verifyPasswordHash,
  verifyPasswordHashAsync
};
