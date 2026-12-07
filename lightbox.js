// Click an article image to zoom it; click anywhere (or press Esc) to close.
(function () {
  var overlay = null;

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.documentElement.style.overflow = '';
  }

  function open(src, alt) {
    close();
    overlay = document.createElement('div');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', alt || 'Enlarged image');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'gap:14px;padding:3vh 3vw;background:rgba(6,6,5,.94);cursor:zoom-out;opacity:0;transition:opacity .18s ease;';
    var img = document.createElement('img');
    img.src = src;
    img.alt = alt || '';
    img.style.cssText = 'max-width:94vw;max-height:84vh;object-fit:contain;border:1px solid #2b2a27;background:#060605;';
    img.onload = function () {
      // let small screenshots enlarge up to 2.5x their size, never past the viewport
      img.style.maxWidth = 'min(94vw,' + Math.round(img.naturalWidth * 2.5) + 'px)';
      img.style.width = '100%';
    };
    overlay.appendChild(img);
    if (alt) {
      var cap = document.createElement('div');
      cap.textContent = alt;
      cap.style.cssText = "max-width:94vw;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#85817a;text-align:center;";
      overlay.appendChild(cap);
    }
    overlay.addEventListener('click', close);
    document.body.appendChild(overlay);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { if (overlay) overlay.style.opacity = '1'; });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-zoom') && !overlay) {
      open(t.currentSrc || t.src, t.alt);
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('hashchange', close);
})();
