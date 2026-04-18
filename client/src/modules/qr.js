window.QRModule = (() => {
  let _ready = false;
  let _lanUrl = null;

  function _load() {
    return new Promise(resolve => {
      if (_ready) { resolve(); return; }
      // Remove any old QRCode script to force fresh load
      const old = document.querySelector('script[data-qr]');
      if (old) old.remove();
      const s = document.createElement('script');
      s.setAttribute('data-qr', '1');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
      s.onload = () => { _ready = true; resolve(); };
      s.onerror = () => resolve();
      document.head.appendChild(s);
    });
  }

  async function _getBase() {
    if (_lanUrl) return _lanUrl;
    try {
      const r = await fetch('/api/server-info');
      const d = await r.json();
      _lanUrl = d.lanUrl || location.origin;
    } catch { _lanUrl = location.origin; }
    return _lanUrl;
  }

  async function generate(roomId) {
    await _load();
    const url = (await _getBase()) + '?room=' + roomId;

    const wrap = document.getElementById('qr-canvas-wrap');

    // ── Complete teardown: remove ALL children AND destroy QRCode instance ──
    wrap.innerHTML = '';
    // qrcodejs attaches _oQRCode to the element — clear it
    delete wrap._oQRCode;
    // Also clear the window.QRCode constructor's internal cache if any
    if (window.QRCode && window.QRCode._htOption) {
      try { delete window.QRCode._htOption; } catch(_) {}
    }

    if (window.QRCode) {
      // Create in a fresh inner div so qrcodejs has a clean target
      const inner = document.createElement('div');
      wrap.appendChild(inner);

      new window.QRCode(inner, {
        text:  url,
        width: 180, height: 180,
        colorDark:  '#1a2810',
        colorLight: '#FBE8CE',
        correctLevel: window.QRCode.CorrectLevel.M  // M is less dense = more reliable scan
      });

      // qrcodejs ALWAYS creates both canvas AND img. Hide the img — it's
      // lower quality and causes the "double QR" appearance.
      // Use MutationObserver to catch it even if it appears after a delay.
      const mo = new MutationObserver(() => {
        inner.querySelectorAll('img').forEach(img => {
          img.style.cssText = 'display:none!important';
        });
      });
      mo.observe(inner, { childList: true, subtree: true });
      // Also apply immediately for already-present img
      inner.querySelectorAll('img').forEach(img => {
        img.style.cssText = 'display:none!important';
      });
      setTimeout(() => {
        mo.disconnect();
        inner.querySelectorAll('img').forEach(img => {
          img.style.cssText = 'display:none!important';
        });
      }, 500);
    } else {
      wrap.innerHTML = '<code style="font-size:.65rem;word-break:break-all;padding:.5rem;display:block;color:var(--t3)">' + url + '</code>';
    }

    const txt = document.getElementById('room-id-text');
    if (txt) txt.textContent = url;

    const sec = document.getElementById('qr-section');
    if (sec) sec.classList.remove('hidden');

    const cpBtn = document.getElementById('btn-copy-room');
    if (cpBtn) {
      cpBtn.onclick = () => {
        navigator.clipboard.writeText(url)
          .then(() => UI.toast('Link copied!'))
          .catch(() => UI.toast('Copy failed', 'error'));
      };
    }

    return url;
  }

  function getRoomFromUrl() {
    return new URLSearchParams(location.search).get('room') || null;
  }

  return { generate, getRoomFromUrl };
})();
