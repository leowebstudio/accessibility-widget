(function () {
  var STORAGE_KEY = 'leo_a11y_prefs_v1';
  function syncAttrs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      var root = document.documentElement;
      if (s.cursor > 0) root.setAttribute('data-leo-a11y-cursor', String(s.cursor));
      if (s.contrast > 0) root.setAttribute('data-leo-a11y-contrast', String(s.contrast));
      if (s.textSize > 0) root.setAttribute('data-leo-a11y-text', String(s.textSize));
      if (s.desaturate) root.setAttribute('data-leo-a11y-desaturate', 'true');
      if (s.highlightLinks) root.setAttribute('data-leo-a11y-links', 'true');
      if (s.legibleFonts) root.setAttribute('data-leo-a11y-legible', 'true');
      if (s.textSpacing > 0) root.setAttribute('data-leo-a11y-spacing', String(s.textSpacing));
      if (s.pauseAnimations) root.setAttribute('data-leo-a11y-pause', 'true');
    } catch (_e) {}
  }
  syncAttrs();
  document.addEventListener('astro:after-swap', syncAttrs);
})();
