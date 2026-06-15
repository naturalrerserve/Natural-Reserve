/* ======================================================
   PROTECTION SCRIPT — Natural Reserve
   Dilarang menyalin, menduplikasi, atau mendistribusikan
   ====================================================== */
(function() {
  'use strict';

  /* 1. Disable klik kanan */
  document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    return false;
  });

  /* 2. Disable text selection via CSS */
  const noSelectStyle = document.createElement('style');
  noSelectStyle.textContent = `
    * {
      -webkit-user-select: none !important;
      -moz-user-select: none !important;
      -ms-user-select: none !important;
      user-select: none !important;
    }
    input, textarea, [contenteditable="true"] {
      -webkit-user-select: text !important;
      -moz-user-select: text !important;
      -ms-user-select: text !important;
      user-select: text !important;
    }
  `;
  document.head.appendChild(noSelectStyle);

  /* 3. Disable keyboard shortcuts berbahaya */
  document.addEventListener('keydown', function(e) {
    const key = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;

    // Blokir: Ctrl+C, Ctrl+X, Ctrl+U, Ctrl+S, Ctrl+A, Ctrl+P
    if (ctrl && ['c','x','u','s','a','p'].includes(key)) {
      e.preventDefault();
      return false;
    }

    // Blokir F12 (DevTools)
    if (key === 'f12') {
      e.preventDefault();
      return false;
    }

    // Blokir Ctrl+Shift+I (DevTools)
    if (ctrl && e.shiftKey && key === 'i') {
      e.preventDefault();
      return false;
    }

    // Blokir Ctrl+Shift+J (Console)
    if (ctrl && e.shiftKey && key === 'j') {
      e.preventDefault();
      return false;
    }

    // Blokir Ctrl+Shift+C (Inspector)
    if (ctrl && e.shiftKey && key === 'c') {
      e.preventDefault();
      return false;
    }
  });

  /* 4. Disable drag & drop konten */
  document.addEventListener('dragstart', function(e) {
    e.preventDefault();
    return false;
  });

  /* 5. Disable Print Screen & print */
  window.addEventListener('beforeprint', function(e) {
    e.stopImmediatePropagation();
    window.location.reload();
  });

  /* 6. Deteksi DevTools terbuka (via ukuran window) */
  (function detectDevTools() {
    const threshold = 160;
    let devtoolsOpen = false;
    setInterval(function() {
      const widthDiff  = window.outerWidth  - window.innerWidth  > threshold;
      const heightDiff = window.outerHeight - window.innerHeight > threshold;
      if ((widthDiff || heightDiff) && !devtoolsOpen) {
        devtoolsOpen = true;
        document.body.innerHTML = `
          <div style="
            display:flex; align-items:center; justify-content:center;
            min-height:100vh; background:#051a26;
            font-family:\'DM Sans\',sans-serif; text-align:center; padding:24px;
          ">
            <div>
              <div style="font-size:56px; margin-bottom:16px;">🔒</div>
              <h2 style="color:#5eead4; font-size:22px; margin-bottom:12px;">Akses Ditolak</h2>
              <p style="color:#94a3b8; font-size:14px; max-width:320px; line-height:1.6;">
                Halaman ini dilindungi. Tutup Developer Tools untuk melanjutkan.
              </p>
              <button onclick="window.location.reload()" style="
                margin-top:24px; padding:10px 24px;
                background:#0d9488; border:none; border-radius:8px;
                color:#fff; font-size:14px; cursor:pointer;
              ">Muat Ulang Halaman</button>
            </div>
          </div>`;
      } else if (!(widthDiff || heightDiff)) {
        devtoolsOpen = false;
      }
    }, 1000);
  })();

  /* 7. Disable copy event */
  document.addEventListener('copy',  function(e) { e.preventDefault(); });
  document.addEventListener('cut',   function(e) { e.preventDefault(); });
  document.addEventListener('paste', function(e) {
    // Izinkan paste hanya di input & textarea
    if (!['INPUT','TEXTAREA'].includes(e.target.tagName)) {
      e.preventDefault();
    }
  });

  /* 8. Watermark tidak terlihat di halaman */
  const watermark = document.createElement('div');
  watermark.style.cssText = `
    position:fixed; pointer-events:none; z-index:99999;
    top:0; left:0; width:100%; height:100%;
    background: repeating-linear-gradient(
      -45deg,
      transparent, transparent 120px,
      rgba(13,148,136,0.015) 120px, rgba(13,148,136,0.015) 121px
    );
  `;
  document.body.appendChild(watermark);

})();
