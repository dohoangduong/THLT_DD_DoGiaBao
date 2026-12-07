// Đây là code để hiển thị họa tiết nền Inline SVG mũi tên nhận diện thương hiệu Gays Station bên dưới form đăng nhập
// Cách code hoạt động: Mô phỏng đúng góc vát chéo 51 độ và đầu mũi tên sắc gọn của logo GS bằng dải chuyển sắc #EBF5FF về #FFFFFF, viền song song #0088FF mảnh 1.5px và mảng vát phụ mờ ở góc dưới trái
function renderBrandArrowMotifSvg() {
  return `<div class="login-brand-motif" aria-hidden="true">
    <svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gsHeroArrowFill" x1="748" y1="58" x2="495" y2="395" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#EBF5FF" stop-opacity="0.96" />
          <stop offset="45%" stop-color="#0088FF" stop-opacity="0.065" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="gsHeroSlipstream" x1="790" y1="15" x2="540" y2="335" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0088FF" stop-opacity="0.05" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="gsArrowStrokePrimary" x1="772" y1="28" x2="555" y2="365" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0088FF" stop-opacity="0.17" />
          <stop offset="68%" stop-color="#0088FF" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#0088FF" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="gsArrowStrokeSecondary" x1="732" y1="16" x2="508" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0088FF" stop-opacity="0.13" />
          <stop offset="100%" stop-color="#0088FF" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="gsCornerAccentFill" x1="0" y1="1000" x2="170" y2="790" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0088FF" stop-opacity="0.055" />
          <stop offset="60%" stop-color="#EBF5FF" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="gsCornerAccentStroke" x1="20" y1="960" x2="166" y2="774" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0088FF" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#0088FF" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="M640 0 L800 0 L800 190 L575 462 L520 462 Z" fill="url(#gsHeroSlipstream)" />
      <path d="M552 102 L748 58 L737 240 L682 195 L544 362 Q516 396 484 404 Q542 374 542 322 L542 220 L604 145 Z" fill="url(#gsHeroArrowFill)" />
      <path d="M532 82 L772 28 L759 252 M704 208 L568 372" stroke="url(#gsArrowStrokePrimary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter" stroke-miterlimit="6" />
      <path d="M510 64 L732 14 M726 276 L618 406" stroke="url(#gsArrowStrokeSecondary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter" stroke-miterlimit="6" />
      <path d="M58 818 L148 798 L143 882 L118 862 L24 976 L-16 1008 L-16 942 L54 858 L82 838 Z" fill="url(#gsCornerAccentFill)" />
      <path d="M42 802 L166 774 L160 872" stroke="url(#gsCornerAccentStroke)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter" stroke-miterlimit="6" />
    </svg>
  </div>`;
}

// Đây là code để hiển thị và xử lý màn hình Đăng nhập Web Quản trị (/project/login) bố cục chia đôi toàn màn hình 100vw x 100vh
// Cách code hoạt động: Nửa trái vẽ Live Video lên thẻ canvas chống nút tải IDM kèm Logo_White.png hòa trộn screen; nửa phải đặt họa tiết nền SVG mũi tên GS (z-index: 0) chìm dưới form đăng nhập và dòng bản quyền (z-index: 1)
function renderLoginPage(errorMessage = '') {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Gays Station | Đăng nhập Hệ thống Quản trị</title>
  <link rel="icon" type="image/png" href="/img/Logo_Transparent.png?v=2" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #0088FF;
      --primary-hover: #0070D6;
      --text-main: #0F172A;
      --text-muted: #64748B;
      --danger: #DC2626;
      --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      margin: 0;
      padding: 0;
      font-family: var(--font-sans);
      background-color: #FFFFFF;
      color: var(--text-main);
      -webkit-font-smoothing: antialiased;
    }

    .login-split-screen {
      width: 100vw;
      height: 100vh;
      display: grid;
      grid-template-columns: 1.22fr 1fr;
      overflow: hidden;
      margin: 0;
      padding: 0;
      background: #FFFFFF;
    }

    .login-media-panel {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #0B192C;
    }

    .live-bg-canvas {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
      animation: liveCameraMotion 28s ease-in-out infinite alternate;
    }

    @keyframes liveCameraMotion {
      0% {
        transform: scale(1.02) translate(0, 0);
      }
      50% {
        transform: scale(1.06) translate(-1%, -0.5%);
      }
      100% {
        transform: scale(1.03) translate(1%, 0.5%);
      }
    }

    .live-bg-video {
      position: fixed !important;
      width: 1px !important;
      height: 1px !important;
      opacity: 0 !important;
      pointer-events: none !important;
      top: -9999px;
      left: -9999px;
    }

    .media-scrim {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: linear-gradient(160deg, rgba(11, 25, 44, 0.22) 0%, rgba(0, 72, 148, 0.12) 48%, rgba(9, 17, 30, 0.38) 100%);
    }

    .media-watermark-logo {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 2;
      width: 320px;
      max-width: 58%;
      height: auto;
      object-fit: contain;
      pointer-events: none;
      user-select: none;
      opacity: 0.34;
      mix-blend-mode: screen;
      filter: drop-shadow(0 0 36px rgba(0, 136, 255, 0.28));
      animation: watermarkBreathe 6s ease-in-out infinite alternate;
    }

    @keyframes watermarkBreathe {
      0% {
        opacity: 0.28;
        filter: drop-shadow(0 0 24px rgba(0, 136, 255, 0.2));
      }
      100% {
        opacity: 0.42;
        filter: drop-shadow(0 0 44px rgba(0, 136, 255, 0.38));
      }
    }

    .media-corner-bottom {
      position: absolute;
      bottom: 32px;
      left: 36px;
      right: 36px;
      z-index: 3;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      padding-top: 16px;
      pointer-events: none;
      user-select: none;
    }

    .media-footer-title {
      font-size: 13px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.88);
      letter-spacing: 0.02em;
    }

    .media-footer-sub {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.58);
      margin-top: 2px;
    }

    .login-form-panel {
      background: #FFFFFF;
      height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px;
      position: relative;
      overflow: hidden;
      border-left: 1px solid #F1F5F9;
      box-sizing: border-box;
    }

    .login-brand-motif {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
      user-select: none;
      z-index: 0;
    }

    .login-brand-motif svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .login-form-wrapper {
      width: 100%;
      max-width: 360px;
      position: relative;
      z-index: 1;
    }

    .login-form-header {
      text-align: left;
      margin-bottom: 28px;
    }

    .login-form-title {
      font-size: 26px;
      font-weight: 700;
      color: #0F172A;
      letter-spacing: -0.02em;
      margin-bottom: 8px;
      line-height: 1.25;
    }

    .login-form-sub {
      font-size: 13.5px;
      color: #64748B;
      font-weight: 400;
      line-height: 1.5;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #334155;
      margin-bottom: 6px;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 14px;
      color: #64748B;
      pointer-events: none;
      width: 17px;
      height: 17px;
    }

    .form-input {
      width: 100%;
      height: 46px;
      padding: 0 14px 0 40px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      font-size: 14px;
      color: #0F172A;
      font-family: inherit;
      transition: all 0.2s ease;
      box-sizing: border-box;
    }

    .form-input::placeholder {
      color: #94A3B8;
      font-size: 13.5px;
    }

    .form-input:focus {
      outline: none;
      background: #FFFFFF;
      border-color: #0088FF;
      box-shadow: 0 0 0 3px rgba(0, 136, 255, 0.12);
    }

    .form-input.input-error-border {
      border-color: #DC2626 !important;
      box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.12) !important;
      background: #FFF !important;
    }

    .input-shake {
      animation: shakeSoft 280ms ease-in-out;
    }

    @keyframes shakeSoft {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-3.5px); }
      40%, 80% { transform: translateX(3.5px); }
    }

    .toggle-pass-btn {
      position: absolute;
      right: 12px;
      background: transparent;
      border: none;
      cursor: pointer;
      color: #64748B;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      border-radius: 6px;
      transition: color 0.15s ease;
    }

    .toggle-pass-btn:hover {
      color: #0F172A;
    }

    .toggle-pass-btn svg {
      width: 18px;
      height: 18px;
    }

    .login-inline-error, .error-banner {
      position: relative;
      z-index: 2;
      min-height: 20px;
      margin-top: 8px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--danger);
      display: flex;
      align-items: center;
      line-height: 1.4;
      transition: opacity 0.2s ease;
    }

    .btn-submit {
      width: 100%;
      height: 46px;
      background: #0088FF;
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      color: #FFFFFF;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(0, 136, 255, 0.25);
      transition: all 0.2s ease;
      margin-top: 20px;
    }

    .btn-submit:hover {
      background: #0070D6;
      box-shadow: 0 6px 18px rgba(0, 136, 255, 0.35);
    }

    .btn-submit:active {
      transform: scale(0.99);
    }

    .login-footer-copy {
      position: absolute;
      bottom: 24px;
      z-index: 1;
      font-size: 12px;
      color: #94A3B8;
      text-align: center;
      width: 100%;
      left: 0;
      pointer-events: none;
    }

    @media (max-width: 900px) {
      .login-split-screen {
        grid-template-columns: 1fr;
      }
      .login-media-panel {
        display: none;
      }
      .login-form-panel {
        padding: 32px 24px;
        border-left: none;
      }
    }
  </style>
</head>
<body>
  <div class="login-split-screen login-portal-container">
    <div class="login-media-panel brand-showcase-panel">
      <canvas class="live-bg-canvas" id="loginBgCanvas" data-id="liveBgCanvas"></canvas>

      <template id="videoElementDef" class="live-bg-video"></template>

      <div class="media-scrim"></div>

      <img src="/img/Logo_White.png" alt="GAYS STATION" class="media-watermark-logo" onerror="this.src='/img/Logo_Transparent.png'" />

      <div class="media-corner-bottom">
        <div class="media-footer-title">GAYS STATION Fitness</div>
        <div class="media-footer-sub">Hệ thống Quản lý Chuỗi Phòng tập</div>
      </div>
    </div>

    <div class="login-form-panel">
      ${renderBrandArrowMotifSvg()}

      <div class="login-form-wrapper">
        <div class="login-form-header">
          <h1 class="login-form-title">Đăng nhập</h1>
          <p class="login-form-sub">Vui lòng đăng nhập bằng tài khoản được cấp.</p>
        </div>

        <form id="loginForm" method="POST" action="/project/login" onsubmit="handleFormSubmit(event)">
          <div class="form-group">
            <label class="form-label" for="username">Tài khoản</label>
            <div class="input-wrapper">
              <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <input type="text" id="username" name="username" class="form-input" placeholder="Nhập tài khoản" autocomplete="off" autofocus />
            </div>
          </div>

          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label" for="password">Mật khẩu</label>
            <div class="input-wrapper">
              <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input type="password" id="password" name="password" class="form-input" placeholder="Nhập mật khẩu" autocomplete="new-password" />
              <button type="button" class="toggle-pass-btn" onclick="togglePasswordVisibility()" title="Ẩn/Hiện mật khẩu">
                <svg id="eyeIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
            </div>
          </div>

          <div class="login-inline-error error-banner" id="errorBanner">
            <span id="errorMessageText">${errorMessage || ''}</span>
          </div>

          <button type="submit" class="btn-submit" id="submitBtn">
            <span>Đăng nhập</span>
          </button>
        </form>
      </div>

      <div class="login-footer-copy">
        &copy; 2026 Gays Station. Dành cho nhân sự nội bộ.
      </div>
    </div>
  </div>

  <script>
    function initVideoCanvasPlayback() {
      const canvas = document.getElementById('loginBgCanvas') || document.getElementById('liveBgCanvas');
      if (!canvas) return;

      const ctx = canvas.getContext('2d');

      const video = document.createElement('video');
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('muted', '');
      video.setAttribute('loop', '');
      video.preload = 'auto';

      fetch('/api/media/bg-stream')
        .then(function(res) {
          if (!res.ok) throw new Error('Stream status: ' + res.status);
          return res.blob();
        })
        .then(function(blob) {
          const blobUrl = URL.createObjectURL(blob);
          video.src = blobUrl;
          video.play().catch(function() {});
        })
        .catch(function(err) {
          console.warn('Fallback direct video stream:', err);
          video.src = '/public/gym-live.mp4';
          video.play().catch(function() {});
        });

      video.addEventListener('ended', function() {
        try {
          video.currentTime = 0;
          video.play().catch(function() {});
        } catch (e) {}
      });
      video.addEventListener('pause', function() {
        if (!video.ended) {
          try { video.play().catch(function() {}); } catch (e) {}
        }
      });

      function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || (window.innerWidth * 0.55);
        const h = rect.height || window.innerHeight;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
      }

      window.addEventListener('resize', resizeCanvas);
      resizeCanvas();

      function drawVideoFrame() {
        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
          const cw = canvas.width;
          const ch = canvas.height;
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          const ratio = Math.max(cw / vw, ch / vh);
          const nw = vw * ratio;
          const nh = vh * ratio;
          const cx = (cw - nw) / 2;
          const cy = (ch - nh) / 2;
          ctx.drawImage(video, cx, cy, nw, nh);
        }
        requestAnimationFrame(drawVideoFrame);
      }
      requestAnimationFrame(drawVideoFrame);

      const attemptPlay = () => {
        video.muted = true;
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(function(err) {
            console.log('Video autoplay interaction:', err);
          });
        }
      };

      video.addEventListener('canplay', attemptPlay);
      video.addEventListener('loadeddata', attemptPlay);
      attemptPlay();

      document.addEventListener('click', function() {
        if (video.paused) attemptPlay();
      }, { once: true });
    }

    document.addEventListener('DOMContentLoaded', function() {
      initVideoCanvasPlayback();

      const userInput = document.getElementById('username');
      const passInput = document.getElementById('password');
      const clearError = () => {
        const text = document.getElementById('errorMessageText');
        if (text) text.innerText = '';
        userInput?.classList.remove('input-error-border', 'input-shake');
        passInput?.classList.remove('input-error-border', 'input-shake');
      };

      userInput?.addEventListener('input', clearError);
      passInput?.addEventListener('input', clearError);
    });

    function togglePasswordVisibility() {
      const passInput = document.getElementById('password');
      const eyeIcon = document.getElementById('eyeIcon');
      if (passInput.type === 'password') {
        passInput.type = 'text';
        eyeIcon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
      } else {
        passInput.type = 'password';
        eyeIcon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
      }
    }

    function showError(msg) {
      const text = document.getElementById('errorMessageText');
      if (text) text.innerText = msg;
      const userInput = document.getElementById('username');
      const passInput = document.getElementById('password');
      if (userInput) userInput.classList.add('input-error-border', 'input-shake');
      if (passInput) passInput.classList.add('input-error-border', 'input-shake');
      setTimeout(() => {
        userInput?.classList.remove('input-shake');
        passInput?.classList.remove('input-shake');
      }, 290);
    }

    function hideError() {
      const text = document.getElementById('errorMessageText');
      if (text) text.innerText = '';
      document.getElementById('username')?.classList.remove('input-error-border', 'input-shake');
      document.getElementById('password')?.classList.remove('input-error-border', 'input-shake');
    }

    async function handleFormSubmit(event) {
      event.preventDefault();
      hideError();

      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();

      if (!username || !password) {
        showError('Vui lòng nhập đầy đủ tài khoản và mật khẩu.');
        return;
      }

      const submitBtn = document.getElementById('submitBtn');
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          showError(result.message || 'Tài khoản hoặc mật khẩu không chính xác.');
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
          return;
        }

        const userJson = JSON.stringify(result.user);
        document.cookie = 'gs_auth=' + encodeURIComponent(userJson) + '; path=/; max-age=604800';

        if (result.user.allowedShifts && result.user.allowedShifts.length > 0) {
          localStorage.setItem('ACTIVE_SHIFT', result.user.allowedShifts[0]);
        }
        localStorage.setItem('CURRENT_USER', userJson);

        window.location.href = '/project';
      } catch (err) {
        showError('Lỗi kết nối máy chủ: ' + err.message);
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
      }
    }
  </script>
</body>
</html>`;
}

module.exports = {
  renderLoginPage
};
