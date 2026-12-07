// Đây là code để tự động xuất bản bản Web App Hội viên từ frontend/ vào backend/public/member-app và vận hành hợp nhất trên cổng 3000
// Cách code hoạt động: Chạy npx expo export --platform web --output-dir ../backend/public/member-app tại thư mục frontend/; khi truyền cờ --dev sẽ tự khởi chạy backend/server.js và theo dõi mã nguồn trong frontend/ để build lại tự động

const { spawnSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '../..');
const frontendDir = path.join(rootDir, 'frontend');
const backendDir = path.resolve(__dirname, '..');
const outputDir = path.join(backendDir, 'public/member-app');
const isDev = process.argv.includes('--dev');
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const nodeCmd = process.execPath;

// Đây là code để biên dịch App Hội viên React Native Web từ frontend/ sang thư mục tĩnh backend/public/member-app
// Cách code hoạt động: Thực thi expo export trong thư mục frontend/ và báo trạng thái thành công/thất bại rõ ràng ra màn hình
function buildMemberWeb() {
  console.log('[BUILD] Dang xuat ban App Hoi vien Web tu frontend/ vao backend/public/member-app...');
  const res = spawnSync(npxCmd, ['expo', 'export', '--platform', 'web', '--output-dir', '../backend/public/member-app'], {
    cwd: frontendDir,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (res.status !== 0) {
    console.error('[BUILD ERROR] Xuat ban App Hoi vien Web that bai.');
    return false;
  }
  console.log('[BUILD OK] Da cap nhat ban App Hoi vien Web thanh cong tren cong 3000.');
  return true;
}

if (!isDev) {
  const ok = buildMemberWeb();
  process.exit(ok ? 0 : 1);
}

if (!fs.existsSync(path.join(outputDir, 'index.html'))) {
  if (!buildMemberWeb()) {
    process.exit(1);
  }
}

const serverProc = spawn(nodeCmd, [path.join(backendDir, 'server.js')], {
  cwd: backendDir,
  stdio: 'inherit'
});

serverProc.on('exit', (code) => {
  process.exit(code || 0);
});

const watchDirs = ['app', 'components', 'context', 'services', 'utils'];
let debounceTimer = null;
let building = false;
let pendingRebuild = false;

// Đây là code để tự động build lại giao diện Web App Hội viên khi có chỉnh sửa mã nguồn trong chế độ dev
// Cách code hoạt động: Lắng nghe thay đổi tệp bằng fs.watch có debounce 1200ms và gom hàng đợi chống build chồng chéo
function triggerDebouncedBuild() {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    if (building) {
      pendingRebuild = true;
      return;
    }
    building = true;
    buildMemberWeb();
    building = false;
    if (pendingRebuild) {
      pendingRebuild = false;
      triggerDebouncedBuild();
    }
  }, 1200);
}

for (const dirName of watchDirs) {
  const target = path.join(frontendDir, dirName);
  if (fs.existsSync(target)) {
    try {
      fs.watch(target, { recursive: true }, (_eventType, filename) => {
        if (filename) triggerDebouncedBuild();
      });
    } catch (_err) {
      /* Bo qua neu he thong tep khong ho tro watch de quy */
    }
  }
}

process.on('SIGINT', () => {
  serverProc.kill('SIGINT');
});
process.on('SIGTERM', () => {
  serverProc.kill('SIGTERM');
});
