/**
 * Leo Web Studio — Accessibility Widget (Atelier Stone Gallery Edition — Option A + Production Upgrades)
 * Supports Vanilla HTML, Astro (including ClientRouter / View Transitions), React & Next.js.
 * Brand footer links to https://leowebstudio.com
 */
(function (globalScope) {
  'use strict';

  var STORAGE_KEY = 'leo_a11y_prefs_v1';
  var STYLE_TAG_ID = 'leo-a11y-host-styles';
  var GUIDE_ID = 'leo-a11y-guide-bar';
  var TAG_NAME = 'leo-a11y-widget';
  var BRAND_URL = 'https://leowebstudio.com';
  var CURRENT_SCRIPT = typeof document !== 'undefined' ? document.currentScript : null;
  var SCRIPT_POSITION = CURRENT_SCRIPT ? CURRENT_SCRIPT.getAttribute('data-position') : null;
  var SCRIPT_HIDE_CREDIT = CURRENT_SCRIPT
    ? CURRENT_SCRIPT.hasAttribute('data-hide-credit') && CURRENT_SCRIPT.getAttribute('data-hide-credit') !== 'false'
    : false;

  var DEFAULT_STATE = {
    dock: 'left',       // 'left' | 'right'
    cursor: 0,          // 0: off, 1: large white, 2: large black, 3: reading guide
    contrast: 0,        // 0: off, 1: high contrast, 2: invert, 3: soft warm contrast
    textSize: 0,        // 0: off, 1..4: +10%..+40%
    desaturate: false,
    highlightLinks: false,
    legibleFonts: false,
    textSpacing: 0,     // 0: off, 1..3: WCAG 1.4.12 spacing steps
    pauseAnimations: false
  };

  var PROFILES = {
    vision: { textSize: 2, contrast: 1, cursor: 1 },
    reading: { legibleFonts: true, textSpacing: 1, highlightLinks: true },
    calm: { pauseAnimations: true, contrast: 3 }
  };

  var SPEECH_RATES = [1.0, 1.25, 1.5, 0.85];

  function buildCursorUri(fill, stroke) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">' +
      '<path d="M6 4 L6 36 L14.5 27.5 L20.5 39.5 L26 36.8 L20 24.8 L32 24.8 Z" ' +
      'fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '</svg>';
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '") 4 4, auto';
  }

  function buildPointerUri(fill, stroke) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">' +
      '<path d="M15 5 C16.9 5 18.5 6.6 18.5 8.5 L18.5 18.5 L21 17.5 C22.5 17 24 17.6 24.7 18.8 ' +
      'L26.8 18.1 C28.3 17.6 29.8 18.3 30.5 19.6 L32.2 19.1 C33.9 18.6 35.5 19.8 35.5 21.6 ' +
      'L35.5 29.5 C35.5 35.5 31 39.5 24.5 39.5 C19.5 39.5 16 36.8 13.5 32.5 L8.8 25.2 ' +
      'C7.8 23.6 8.4 21.5 10 20.7 C11.4 20 13.1 20.5 14 21.8 L15 23.2 L15 8.5 C15 6.6 16.6 5 18.5 5 Z" ' +
      'fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '</svg>';
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '") 15 4, pointer';
  }

  var CURSOR_WHITE_DEFAULT = buildCursorUri('#FFFFFF', '#111110');
  var CURSOR_WHITE_POINTER = buildPointerUri('#FFFFFF', '#111110');
  var CURSOR_BLACK_DEFAULT = buildCursorUri('#111110', '#FFFFFF');
  var CURSOR_BLACK_POINTER = buildPointerUri('#111110', '#FFFFFF');

  var ICONS = {
    cursor:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M7.5 4.5L18.5 12.5L13 14L15.8 19.6L13.4 20.7L10.6 15.1L6.6 18.6V4.5Z" fill="currentColor"/>' +
      '<circle cx="7.5" cy="4.5" r="1.8" fill="#8B7355"/>' +
      '</svg>',
    contrast:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<rect x="4" y="4" width="10.5" height="10.5" rx="2.5" stroke="#8B7355" stroke-width="1.8"/>' +
      '<rect x="9.5" y="9.5" width="10.5" height="10.5" rx="2.5" fill="currentColor"/>' +
      '</svg>',
    biggerText:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="10.5" cy="10.5" r="6" stroke="currentColor" stroke-width="1.9"/>' +
      '<path d="M15 15L19.8 19.8" stroke="#8B7355" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M10.5 7.8V13.2M7.8 10.5H13.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>',
    desaturate:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.8"/>' +
      '<path d="M12 4.5A7.5 7.5 0 0 1 12 19.5V4.5Z" fill="currentColor"/>' +
      '<path d="M12 4.5A7.5 7.5 0 0 0 12 19.5V4.5Z" fill="#8B7355" fill-opacity="0.35"/>' +
      '</svg>',
    highlightLinks:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M10 14L14 10" stroke="#8B7355" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M13 16.2L11.2 18C9.7 19.5 7.3 19.5 5.8 18C4.3 16.5 4.3 14.1 5.8 12.6L7.9 10.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M11 7.8L12.8 6C14.3 4.5 16.7 4.5 18.2 6C19.7 7.5 19.7 9.9 18.2 11.4L16.1 13.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>',
    legibleFonts:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 5L7 17.5H9.4L10.5 14.5H13.5L14.6 17.5H17L12 5ZM11.2 12.5L12 10L12.8 12.5H11.2Z" fill="currentColor"/>' +
      '<path d="M6.5 19.8H17.5" stroke="#8B7355" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2.5 2.5"/>' +
      '</svg>',
    textSpacing:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M5 6.5H19" stroke="#8B7355" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M5 17.5H19" stroke="#8B7355" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M8.5 9.5L6.2 12L8.5 14.5M15.5 9.5L17.8 12L15.5 14.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    pauseAnimations:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8" stroke="#8B7355" stroke-width="1.8"/>' +
      '<rect x="8.8" y="8.2" width="2.4" height="7.6" rx="1" fill="currentColor"/>' +
      '<rect x="12.8" y="8.2" width="2.4" height="7.6" rx="1" fill="currentColor"/>' +
      '</svg>',
    readPage:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="2" fill="currentColor"/>' +
      '<path d="M8.6 8.6A4.8 4.8 0 0 0 8.6 15.4M15.4 8.6A4.8 4.8 0 0 1 15.4 15.4" stroke="#8B7355" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M6 6A8.5 8.5 0 0 0 6 18M18 6A8.5 8.5 0 0 1 18 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>',
    headerBadge:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="6.2" r="1.9" fill="currentColor"/>' +
      '<path d="M5.8 9.8H18.2M12 9.8V15M12 15L9 20.2M12 15L15 20.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    dockSwap:
      '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<path d="M3 5.5H13M10.5 3L13 5.5L10.5 8M13 10.5H3M5.5 8L3 10.5L5.5 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    triggerA11y:
      '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true">' +
      '<circle cx="14" cy="7.2" r="2.3" fill="currentColor"/>' +
      '<path d="M6.5 11.4H21.5M14 11.4V17.6M14 17.6L10.3 23.8M14 17.6L17.7 23.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    closeIcon:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>' +
      '</svg>',
    leoMark:
      '<svg viewBox="36 40 128 120" fill="none" aria-hidden="true">' +
      '<path class="leo-l3" d="M56.5 60 V151.5 H158" stroke="#8B7355" stroke-opacity="0.35" stroke-width="5.5" stroke-linecap="square" stroke-linejoin="miter"/>' +
      '<path class="leo-l2" d="M50 53 V144.5 H151" stroke="#8B7355" stroke-opacity="0.7" stroke-width="6.5" stroke-linecap="square" stroke-linejoin="miter"/>' +
      '<path class="leo-l1" d="M43 45 V137.5 H145" stroke="#111110" stroke-width="8" stroke-linecap="square" stroke-linejoin="miter"/>' +
      '</svg>'
  };

  function getHostStylesCss() {
    return (
      /* Contrast Modes on body only so <html> and <leo-a11y-widget> remain fixed & un-filtered */
      'html[data-leo-a11y-contrast="1"] body { filter: contrast(1.32) saturate(1.1); }\n' +
      'html[data-leo-a11y-contrast="2"] body { filter: invert(1) hue-rotate(180deg); background-color: #ffffff; }\n' +
      'html[data-leo-a11y-contrast="2"] body img, html[data-leo-a11y-contrast="2"] body video, html[data-leo-a11y-contrast="2"] body picture, html[data-leo-a11y-contrast="2"] body canvas, html[data-leo-a11y-contrast="2"] body [data-leo-a11y-preserve-media] { filter: invert(1) hue-rotate(180deg); }\n' +
      'html[data-leo-a11y-contrast="3"] body { filter: contrast(0.92) sepia(0.16) brightness(0.96); }\n' +

      /* Desaturate */
      'html[data-leo-a11y-desaturate="true"] body { filter: grayscale(1); }\n' +
      'html[data-leo-a11y-desaturate="true"][data-leo-a11y-contrast="1"] body { filter: grayscale(1) contrast(1.32); }\n' +
      'html[data-leo-a11y-desaturate="true"][data-leo-a11y-contrast="2"] body { filter: grayscale(1) invert(1) hue-rotate(180deg); }\n' +
      'html[data-leo-a11y-desaturate="true"][data-leo-a11y-contrast="3"] body { filter: grayscale(1) contrast(0.92) sepia(0.16) brightness(0.96); }\n' +

      /* Cursor modes (1: white XL, 2: black XL) */
      'html[data-leo-a11y-cursor="1"] body, html[data-leo-a11y-cursor="1"] body * { cursor: ' + CURSOR_WHITE_DEFAULT + ' !important; }\n' +
      'html[data-leo-a11y-cursor="1"] body a, html[data-leo-a11y-cursor="1"] body a *, html[data-leo-a11y-cursor="1"] body button, html[data-leo-a11y-cursor="1"] body [role="button"], html[data-leo-a11y-cursor="1"] body input[type="submit"], html[data-leo-a11y-cursor="1"] body select { cursor: ' + CURSOR_WHITE_POINTER + ' !important; }\n' +
      'html[data-leo-a11y-cursor="2"] body, html[data-leo-a11y-cursor="2"] body * { cursor: ' + CURSOR_BLACK_DEFAULT + ' !important; }\n' +
      'html[data-leo-a11y-cursor="2"] body a, html[data-leo-a11y-cursor="2"] body a *, html[data-leo-a11y-cursor="2"] body button, html[data-leo-a11y-cursor="2"] body [role="button"], html[data-leo-a11y-cursor="2"] body input[type="submit"], html[data-leo-a11y-cursor="2"] body select { cursor: ' + CURSOR_BLACK_POINTER + ' !important; }\n' +

      /* Reading Guide Bar (cursor mode 3) */
      '#' + GUIDE_ID + ' {\n' +
      '  position: fixed;\n' +
      '  left: 0;\n' +
      '  right: 0;\n' +
      '  top: 40vh;\n' +
      '  height: 36px;\n' +
      '  transform: translateY(-50%);\n' +
      '  pointer-events: none;\n' +
      '  z-index: 2147483645;\n' +
      '  border-top: 2px solid #8B7355;\n' +
      '  border-bottom: 2px solid #111110;\n' +
      '  background: rgba(139, 115, 85, 0.08);\n' +
      '  box-shadow: 0 0 0 9999px rgba(10, 10, 10, 0.06);\n' +
      '  display: none;\n' +
      '}\n' +
      'html[data-leo-a11y-cursor="3"] #' + GUIDE_ID + ' { display: block; }\n' +

      /* Highlight Links */
      'html[data-leo-a11y-links="true"] body a[href], html[data-leo-a11y-links="true"] body [role="link"] {\n' +
      '  outline: 2px solid #111110 !important;\n' +
      '  outline-offset: 2px !important;\n' +
      '  background-color: #FDE047 !important;\n' +
      '  color: #111110 !important;\n' +
      '  text-decoration: underline !important;\n' +
      '  text-decoration-thickness: 2px !important;\n' +
      '  text-underline-offset: 3px !important;\n' +
      '  border-radius: 3px !important;\n' +
      '}\n' +
      'html[data-leo-a11y-links="true"] body a[href] *, html[data-leo-a11y-links="true"] body [role="link"] * {\n' +
      '  color: #111110 !important;\n' +
      '}\n' +

      /* Legible Fonts */
      'html[data-leo-a11y-legible="true"] body, html[data-leo-a11y-legible="true"] body *:not(code):not(pre):not(kbd):not(samp) {\n' +
      '  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;\n' +
      '  font-style: normal !important;\n' +
      '}\n' +

      /* Text Spacing (WCAG 2.1 SC 1.4.12) */
      'html[data-leo-a11y-spacing="1"] body :where(p, li, dd, dt, blockquote, td, th, h1, h2, h3, h4, h5, h6, a, span) { line-height: 1.65 !important; letter-spacing: 0.04em !important; word-spacing: 0.08em !important; }\n' +
      'html[data-leo-a11y-spacing="2"] body :where(p, li, dd, dt, blockquote, td, th, h1, h2, h3, h4, h5, h6, a, span) { line-height: 1.85 !important; letter-spacing: 0.08em !important; word-spacing: 0.14em !important; }\n' +
      'html[data-leo-a11y-spacing="3"] body :where(p, li, dd, dt, blockquote, td, th, h1, h2, h3, h4, h5, h6, a, span) { line-height: 2.05 !important; letter-spacing: 0.12em !important; word-spacing: 0.2em !important; }\n' +

      /* Pause Animations (WCAG 2.1 SC 2.2.2) */
      'html[data-leo-a11y-pause="true"] body, html[data-leo-a11y-pause="true"] body * {\n' +
      '  animation-play-state: paused !important;\n' +
      '  animation-duration: 0.001ms !important;\n' +
      '  transition-duration: 0.001ms !important;\n' +
      '  scroll-behavior: auto !important;\n' +
      '}\n' +

      /* Read Page Active Cue & Highlight */
      'html[data-leo-a11y-reading="true"] body :where(h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption) {\n' +
      '  cursor: pointer;\n' +
      '}\n' +
      'html[data-leo-a11y-reading="true"] body :where(h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption):hover {\n' +
      '  outline: 1.5px dashed rgba(139, 115, 85, 0.7);\n' +
      '  outline-offset: 4px;\n' +
      '}\n' +
      '.leo-a11y-speaking-target {\n' +
      '  outline: 2px solid #8B7355 !important;\n' +
      '  outline-offset: 5px !important;\n' +
      '  background-color: rgba(139, 115, 85, 0.1) !important;\n' +
      '  border-radius: 6px !important;\n' +
      '}\n'
    );
  }

  function ensureHostStyles() {
    if (typeof document === 'undefined') return;
    var existing = document.getElementById(STYLE_TAG_ID);
    if (!existing) {
      var style = document.createElement('style');
      style.id = STYLE_TAG_ID;
      style.textContent = getHostStylesCss();
      (document.head || document.documentElement).appendChild(style);
    }
  }

  function ensureGuideBar() {
    if (typeof document === 'undefined') return null;
    var bar = document.getElementById(GUIDE_ID);
    if (!bar) {
      bar = document.createElement('div');
      bar.id = GUIDE_ID;
      bar.setAttribute('aria-hidden', 'true');
      document.documentElement.appendChild(bar);
    }
    return bar;
  }

  function readStoredState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_STATE);
      var parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_STATE, parsed);
    } catch (_err) {
      return Object.assign({}, DEFAULT_STATE);
    }
  }

  function writeStoredState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore private browsing / storage quota failures
    }
  }

  function applyTextScaleToBody(level) {
    if (typeof document === 'undefined' || !document.body) return;
    var factor = level > 0 ? 1 + level * 0.1 : 1;
    var targets = document.body.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, a, blockquote, figcaption, td, th, label, button');
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (el.closest(TAG_NAME)) continue;
      if (level === 0) {
        if (el.hasAttribute('data-leo-a11y-orig-fs')) {
          var prevInline = el.getAttribute('data-leo-a11y-orig-inline-fs') || '';
          if (prevInline) {
            el.style.fontSize = prevInline;
          } else {
            el.style.removeProperty('font-size');
          }
          el.removeAttribute('data-leo-a11y-orig-fs');
          el.removeAttribute('data-leo-a11y-orig-inline-fs');
        }
        continue;
      }
      if (!el.hasAttribute('data-leo-a11y-orig-fs')) {
        var computed = window.getComputedStyle(el).fontSize;
        var basePx = parseFloat(computed);
        if (!basePx || isNaN(basePx)) continue;
        el.setAttribute('data-leo-a11y-orig-fs', String(basePx));
        el.setAttribute('data-leo-a11y-orig-inline-fs', el.style.fontSize || '');
      }
      var orig = parseFloat(el.getAttribute('data-leo-a11y-orig-fs'));
      if (orig > 0) {
        el.style.setProperty('font-size', (orig * factor).toFixed(2) + 'px', 'important');
      }
    }
  }

  function applyStateToDocument(state) {
    if (typeof document === 'undefined') return;
    ensureHostStyles();
    if (state.cursor === 3) ensureGuideBar();
    var root = document.documentElement;

    function toggleAttr(name, val, truthy) {
      if (truthy) {
        root.setAttribute(name, String(val));
      } else {
        root.removeAttribute(name);
      }
    }

    toggleAttr('data-leo-a11y-cursor', state.cursor, state.cursor > 0);
    toggleAttr('data-leo-a11y-contrast', state.contrast, state.contrast > 0);
    toggleAttr('data-leo-a11y-text', state.textSize, state.textSize > 0);
    toggleAttr('data-leo-a11y-desaturate', 'true', !!state.desaturate);
    toggleAttr('data-leo-a11y-links', 'true', !!state.highlightLinks);
    toggleAttr('data-leo-a11y-legible', 'true', !!state.legibleFonts);
    toggleAttr('data-leo-a11y-spacing', state.textSpacing, state.textSpacing > 0);
    toggleAttr('data-leo-a11y-pause', 'true', !!state.pauseAnimations);

    applyTextScaleToBody(state.textSize);

    var videos = document.querySelectorAll('video');
    for (var i = 0; i < videos.length; i++) {
      var video = videos[i];
      if (state.pauseAnimations) {
        if (!video.paused) {
          video.setAttribute('data-leo-a11y-was-playing', 'true');
          video.pause();
        }
      } else if (video.getAttribute('data-leo-a11y-was-playing') === 'true') {
        video.removeAttribute('data-leo-a11y-was-playing');
        try {
          var playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {});
          }
        } catch (_e) {}
      }
    }
  }

  // the site's own skin, laid over the base styles below
  var ATELIER_SKIN = "\n/* ---------- Atelier skin (Leo Web Studio site): one layer over the base styles ---------- */\n.leo-fab {\n  border: 1px solid rgba(255, 255, 255, 0.24);\n  box-shadow: 0 0 0 1px rgba(17, 17, 16, 0.06), 0 18px 36px -14px rgba(17, 17, 16, 0.5);\n  transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 320ms ease, background-color 180ms ease;\n}\n.leo-fab:hover { transform: translateY(-2px); box-shadow: 0 0 0 1px rgba(17, 17, 16, 0.06), 0 22px 40px -14px rgba(17, 17, 16, 0.55); }\n.leo-fab.is-dodging { transform: translateY(-76px); }\n.leo-fab:focus-visible { outline: 2.5px solid #6B563E; outline-offset: 3px; box-shadow: 0 0 0 3px #FFFFFF, 0 18px 36px -14px rgba(17, 17, 16, 0.5); }\n.leo-fab svg { width: 23px; height: 23px; }\n.leo-panel {\n  background: rgba(251, 251, 250, 0.93);\n  -webkit-backdrop-filter: blur(24px) saturate(1.15);\n  backdrop-filter: blur(24px) saturate(1.15);\n  border: 1px solid rgba(17, 17, 16, 0.08);\n  border-radius: 24px;\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.7), 0 40px 80px -36px rgba(30, 34, 40, 0.45), 0 12px 28px -16px rgba(30, 34, 40, 0.18);\n  transform: translateY(12px) scale(0.96);\n  filter: blur(6px);\n  transition: opacity 300ms cubic-bezier(0.16, 1, 0.3, 1), transform 460ms cubic-bezier(0.16, 1, 0.3, 1), filter 360ms cubic-bezier(0.16, 1, 0.3, 1), visibility 300ms;\n}\n.leo-panel.is-open { transform: translateY(0) scale(1); filter: blur(0); }\n.leo-header { background: transparent; padding: 16px 14px 14px 18px; border-bottom: 1px solid rgba(17, 17, 16, 0.07); }\n.leo-header-left { gap: 10px; }\n.leo-header-emblem { width: 30px; height: 30px; border-radius: 999px; border: 0; background: #111110; color: #F5F5F4; }\n.leo-header-emblem svg { width: 15px; height: 15px; }\n.leo-title {\n  font-family: \"Hanken Grotesk Variable\", \"Hanken Grotesk\", \"Instrument Sans Variable\", system-ui, sans-serif;\n  font-size: 17px; font-weight: 500; letter-spacing: -0.02em;\n}\n.leo-shortcut-pill { background: rgba(17, 17, 16, 0.05); border: 0; border-radius: 999px; padding: 2px 8px; font-size: 11px; }\n.leo-icon-pill, .leo-reset-btn { background: transparent; border-color: rgba(17, 17, 16, 0.12); border-radius: 999px; }\n.leo-icon-pill { width: 32px; height: 32px; color: #111110; }\n.leo-reset-btn { min-height: 32px; padding: 6px 12px; }\n.leo-icon-pill:hover, .leo-reset-btn:hover { background: rgba(17, 17, 16, 0.05); border-color: rgba(17, 17, 16, 0.12); }\n.leo-body { padding: 14px 16px 14px; gap: 12px; }\n.leo-section-label { font-size: 12px; font-weight: 450; letter-spacing: 0; text-transform: none; color: #5F5E5A; }\n.leo-profile-btn { background: rgba(255, 255, 255, 0.6); border: 1px solid rgba(17, 17, 16, 0.1); border-radius: 999px; min-height: 34px; font-size: 12.5px; color: #2B2A28; }\n.leo-profile-btn:hover { background: #FFFFFF; border-color: rgba(17, 17, 16, 0.18); }\n.leo-profile-btn.is-active { box-shadow: none; }\n.leo-profile-btn.is-active .leo-profile-dot { background: #F5F5F4; }\n.leo-stepper-card { background: rgba(255, 255, 255, 0.7); border: 0; border-radius: 16px; box-shadow: inset 0 0 0 1px rgba(17, 17, 16, 0.07); padding: 11px 12px 12px; }\n.leo-stepper-card.is-active { box-shadow: inset 0 0 0 1.5px #111110; }\n.leo-stepper-title-btn { font-size: 13px; font-weight: 500; border-radius: 8px; }\n.leo-stepper-title-btn:focus-visible { outline: 2px solid #6B563E; outline-offset: 3px; }\n.leo-stepper-badge { background: rgba(17, 17, 16, 0.05); font-weight: 500; font-size: 11px; }\n.leo-stepper-card.is-active .leo-stepper-badge { background: rgba(139, 115, 85, 0.14); color: #6B563E; }\n.leo-seg-track { background: rgba(17, 17, 16, 0.04); border: 0; border-radius: 999px; }\n.leo-seg-btn { border-radius: 999px; min-height: 28px; font-size: 11.5px; }\n.leo-seg-btn.is-selected { box-shadow: none; }\n.leo-grid { gap: 6px; }\n.leo-card {\n  background: rgba(255, 255, 255, 0.6); border: 0; border-radius: 14px; min-height: 56px;\n  box-shadow: inset 0 0 0 1px rgba(17, 17, 16, 0.06); padding: 10px 11px; gap: 10px;\n}\n.leo-card:hover { background: #FFFFFF; box-shadow: inset 0 0 0 1px rgba(17, 17, 16, 0.12); transform: none; }\n.leo-card:active { transform: none; background: rgba(17, 17, 16, 0.03); }\n.leo-card.is-active { background: #FFFFFF; border: 0; box-shadow: inset 0 0 0 1.5px #111110; }\n.leo-card-icon { width: 28px; height: 28px; border-radius: 999px; background: transparent; }\n.leo-card-icon svg { width: 17px; height: 17px; }\n.leo-card-label { font-size: 12.5px; color: #111110; }\n.leo-card.is-active .leo-card-label { font-weight: 550; }\n.leo-card-sub, .leo-step-text { font-size: 11px; font-weight: 450; line-height: 1.2; }\n.leo-bars { display: none; }\n.leo-step-text { display: inline-flex; align-items: center; gap: 5px; }\n.leo-step-text::before { content: \"\"; width: 6px; height: 6px; border-radius: 999px; background: #B4B3AF; flex-shrink: 0; }\n.leo-card.is-active .leo-card-sub, .leo-card.is-active .leo-step-text { color: #6B563E; font-weight: 500; }\n.leo-card.is-active .leo-step-text::before { background: #8B7355; }\n.leo-footer { background: transparent; border-top: 1px solid rgba(17, 17, 16, 0.07); padding: 10px 16px 12px; }\n.leo-wcag-tag { font-size: 11px; font-weight: 450; letter-spacing: 0; text-transform: none; }\n@media (max-width: 440px) {\n  .leo-fab { width: 46px; height: 46px; }\n  .leo-fab svg { width: 21px; height: 21px; }\n  .leo-panel { border-radius: 22px; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .leo-panel, .leo-panel.is-open { transform: none; filter: none; transition: opacity 120ms linear, visibility 120ms; }\n  .leo-fab, .leo-fab:hover { transition: none; transform: none; }\n  .leo-fab.is-dodging { transition: none; transform: translateY(-76px); }\n}\n";

  function buildWidgetStyles() {
    return (
      ':host {\n' +
      '  all: initial;\n' +
      '  position: fixed;\n' +
      '  bottom: 24px;\n' +
      '  left: 24px;\n' +
      '  right: auto;\n' +
      '  z-index: 2147483647;\n' +
      '  font-family: "Instrument Sans Variable", "Instrument Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;\n' +
      '  color: #111110;\n' +
      '  -webkit-font-smoothing: antialiased;\n' +
      '  -moz-osx-font-smoothing: grayscale;\n' +
      '}\n' +
      ':host([data-dock="right"]) {\n' +
      '  left: auto;\n' +
      '  right: 24px;\n' +
      '}\n' +
      '*, *::before, *::after { box-sizing: border-box; }\n' +
      '.leo-wrap { position: relative; display: flex; flex-direction: column; align-items: flex-start; }\n' +
      ':host([data-dock="right"]) .leo-wrap { align-items: flex-end; }\n' +

      /* Floating Launcher Button */
      '.leo-fab {\n' +
      '  position: relative;\n' +
      '  width: 52px;\n' +
      '  height: 52px;\n' +
      '  border-radius: 9999px;\n' +
      '  border: 1px solid rgba(139, 115, 85, 0.35);\n' +
      '  background: #111110;\n' +
      '  color: #FFFFFF;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: center;\n' +
      '  cursor: pointer;\n' +
      '  padding: 0;\n' +
      '  box-shadow: 0 14px 32px -6px rgba(10, 10, 10, 0.36), 0 4px 10px -2px rgba(10, 10, 10, 0.16);\n' +
      '  transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease, box-shadow 220ms ease;\n' +
      '}\n' +
      '.leo-fab:hover {\n' +
      '  transform: translateY(-2px) scale(1.03);\n' +
      '  box-shadow: 0 18px 36px -6px rgba(10, 10, 10, 0.44), 0 6px 14px -2px rgba(10, 10, 10, 0.2);\n' +
      '}\n' +
      '.leo-fab:active { transform: scale(0.95); }\n' +
      '.leo-fab.is-dodging { transform: translateY(-76px); }\n' +
      '.leo-fab:focus-visible { outline: 2.5px solid #6B563E; outline-offset: 3px; box-shadow: 0 0 0 3px #FFFFFF, 0 14px 32px -6px rgba(10, 10, 10, 0.36); }\n' +
      '.leo-fab svg { width: 24px; height: 24px; transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1); }\n' +
      '.leo-fab-badge {\n' +
      '  position: absolute;\n' +
      '  top: 2px;\n' +
      '  right: 2px;\n' +
      '  width: 12px;\n' +
      '  height: 12px;\n' +
      '  border-radius: 9999px;\n' +
      '  background: #8B7355;\n' +
      '  border: 2px solid #FFFFFF;\n' +
      '  opacity: 0;\n' +
      '  transform: scale(0.5);\n' +
      '  transition: opacity 180ms ease, transform 220ms cubic-bezier(0.16, 1, 0.3, 1);\n' +
      '  pointer-events: none;\n' +
      '}\n' +
      '.leo-fab-badge.is-visible { opacity: 1; transform: scale(1); }\n' +

      /* Atelier Warm Stone Floating Panel */
      '.leo-panel {\n' +
      '  position: absolute;\n' +
      '  bottom: 66px;\n' +
      '  left: 0;\n' +
      '  right: auto;\n' +
      '  width: 372px;\n' +
      '  max-width: calc(100vw - 32px);\n' +
      '  max-height: calc(100vh - 96px);\n' +
      '  display: flex;\n' +
      '  flex-direction: column;\n' +
      '  background: #F5F5F4;\n' +
      '  border-radius: 22px;\n' +
      '  border: 1px solid rgba(10, 10, 10, 0.09);\n' +
      '  box-shadow: 0 28px 64px -14px rgba(10, 10, 10, 0.22), 0 8px 20px -4px rgba(10, 10, 10, 0.08);\n' +
      '  overflow: hidden;\n' +
      '  transform-origin: bottom left;\n' +
      '  opacity: 0;\n' +
      '  transform: translateY(10px) scale(0.96);\n' +
      '  pointer-events: none;\n' +
      '  visibility: hidden;\n' +
      '  transition: opacity 220ms cubic-bezier(0.16, 1, 0.3, 1), transform 260ms cubic-bezier(0.16, 1, 0.3, 1), visibility 220ms;\n' +
      '}\n' +
      ':host([data-dock="right"]) .leo-panel {\n' +
      '  left: auto;\n' +
      '  right: 0;\n' +
      '  transform-origin: bottom right;\n' +
      '}\n' +
      '.leo-panel.is-open {\n' +
      '  opacity: 1;\n' +
      '  transform: translateY(0) scale(1);\n' +
      '  pointer-events: auto;\n' +
      '  visibility: visible;\n' +
      '}\n' +

      /* Unified Header with Dock Swap & Reset */
      '.leo-header {\n' +
      '  background: #F5F5F4;\n' +
      '  padding: 12px 15px 10px;\n' +
      '  display: flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  gap: 8px;\n' +
      '  flex-shrink: 0;\n' +
      '  border-bottom: 1px solid #E4E4E2;\n' +
      '}\n' +
      '.leo-header-left {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: 7px;\n' +
      '  min-width: 0;\n' +
      '}\n' +
      '.leo-header-emblem {\n' +
      '  width: 24px;\n' +
      '  height: 24px;\n' +
      '  border-radius: 7px;\n' +
      '  border: 1px solid rgba(139, 115, 85, 0.45);\n' +
      '  background: rgba(139, 115, 85, 0.08);\n' +
      '  color: #111110;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: center;\n' +
      '  flex-shrink: 0;\n' +
      '}\n' +
      '.leo-header-emblem svg { width: 15px; height: 15px; }\n' +
      '.leo-title {\n' +
      '  margin: 0;\n' +
      '  font-size: 13.5px;\n' +
      '  font-weight: 650;\n' +
      '  letter-spacing: -0.015em;\n' +
      '  color: #111110;\n' +
      '}\n' +
      '.leo-shortcut-pill {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  padding: 2px 6px;\n' +
      '  border-radius: 6px;\n' +
      '  font-size: 10px;\n' +
      '  font-weight: 500;\n' +
      '  letter-spacing: 0.02em;\n' +
      '  color: #5F5E5A;\n' +
      '  background: #E8E8E6;\n' +
      '  border: 1px solid #DCDCDA;\n' +
      '}\n' +
      '.leo-header-actions {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: 6px;\n' +
      '  flex-shrink: 0;\n' +
      '}\n' +
      '.leo-icon-pill {\n' +
      '  appearance: none;\n' +
      '  width: 28px;\n' +
      '  height: 28px;\n' +
      '  border-radius: 9999px;\n' +
      '  background: #FFFFFF;\n' +
      '  border: 1px solid #DCDCDA;\n' +
      '  color: #52514D;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: center;\n' +
      '  cursor: pointer;\n' +
      '  padding: 0;\n' +
      '  transition: all 150ms ease;\n' +
      '}\n' +
      '.leo-icon-pill:hover { color: #111110; border-color: #6B563E; background: #FAFAF9; }\n' +
      '.leo-icon-pill:focus-visible { outline: 2px solid #6B563E; outline-offset: 2px; }\n' +
      '.leo-icon-pill svg { width: 13px; height: 13px; }\n' +

      '.leo-reset-btn {\n' +
      '  appearance: none;\n' +
      '  background: #FFFFFF;\n' +
      '  border: 1px solid #DCDCDA;\n' +
      '  border-radius: 9999px;\n' +
      '  min-height: 28px;\n' +
      '  padding: 5px 11px;\n' +
      '  font-family: inherit;\n' +
      '  font-size: 11px;\n' +
      '  font-weight: 500;\n' +
      '  color: #52514D;\n' +
      '  cursor: pointer;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: 5px;\n' +
      '  transition: all 150ms ease;\n' +
      '}\n' +
      '.leo-reset-btn:hover { color: #111110; border-color: #6B563E; background: #FAFAF9; }\n' +
      '.leo-reset-btn.has-active { border-color: #111110; color: #111110; font-weight: 600; }\n' +
      '.leo-reset-btn:focus-visible { outline: 2px solid #6B563E; outline-offset: 2px; }\n' +
      '.leo-reset-btn svg { width: 11px; height: 11px; }\n' +

      /* Panel Content Body */
      '.leo-body {\n' +
      '  padding: 11px 14px 12px;\n' +
      '  display: flex;\n' +
      '  flex-direction: column;\n' +
      '  gap: 9px;\n' +
      '  overflow-y: auto;\n' +
      '  scrollbar-width: thin;\n' +
      '  scrollbar-color: #D4D4D2 transparent;\n' +
      '}\n' +

      /* Layer 1: Quick Profiles */
      '.leo-section-meta {\n' +
      '  display: flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  margin-bottom: 5px;\n' +
      '}\n' +
      '.leo-section-label {\n' +
      '  font-size: 9.5px;\n' +
      '  font-weight: 600;\n' +
      '  letter-spacing: 0.08em;\n' +
      '  text-transform: uppercase;\n' +
      '  color: #5F5E5A;\n' +
      '}\n' +
      '.leo-profiles {\n' +
      '  display: grid;\n' +
      '  grid-template-columns: repeat(3, minmax(0, 1fr));\n' +
      '  gap: 6px;\n' +
      '}\n' +
      '.leo-profile-btn {\n' +
      '  appearance: none;\n' +
      '  background: #EAEAE8;\n' +
      '  border: 1px solid #DEDEDC;\n' +
      '  border-radius: 10px;\n' +
      '  min-height: 32px;\n' +
      '  padding: 6px 8px;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: center;\n' +
      '  gap: 6px;\n' +
      '  font-family: inherit;\n' +
      '  font-size: 11.5px;\n' +
      '  font-weight: 500;\n' +
      '  color: #3B3A37;\n' +
      '  cursor: pointer;\n' +
      '  transition: all 160ms cubic-bezier(0.16, 1, 0.3, 1);\n' +
      '}\n' +
      '.leo-profile-btn:hover { background: #FFFFFF; border-color: #B4B3AF; color: #111110; }\n' +
      '.leo-profile-btn:focus-visible { outline: 2px solid #6B563E; outline-offset: 2px; }\n' +
      '.leo-profile-dot {\n' +
      '  width: 6px;\n' +
      '  height: 6px;\n' +
      '  border-radius: 9999px;\n' +
      '  background: #8B7355;\n' +
      '  opacity: 0.6;\n' +
      '  transition: transform 160ms ease, opacity 160ms ease, background-color 160ms ease;\n' +
      '}\n' +
      '.leo-profile-btn.is-active {\n' +
      '  background: #111110;\n' +
      '  border-color: #111110;\n' +
      '  color: #FFFFFF;\n' +
      '  box-shadow: 0 4px 12px -4px rgba(10, 10, 10, 0.35);\n' +
      '}\n' +
      '.leo-profile-btn.is-active .leo-profile-dot {\n' +
      '  background: #C4A981;\n' +
      '  opacity: 1;\n' +
      '  transform: scale(1.15);\n' +
      '}\n' +

      /* Layer 2: Horizontal Segmented Stepper for Bigger Text */
      '.leo-stepper-card {\n' +
      '  background: #FFFFFF;\n' +
      '  border: 1px solid #E4E4E2;\n' +
      '  border-radius: 14px;\n' +
      '  padding: 9px 11px 10px;\n' +
      '  box-shadow: 0 1px 2px rgba(10, 10, 10, 0.025);\n' +
      '  transition: border-color 160ms ease;\n' +
      '}\n' +
      '.leo-stepper-card.is-active { border-color: #111110; }\n' +
      '.leo-stepper-top {\n' +
      '  display: flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  margin-bottom: 7px;\n' +
      '}\n' +
      '.leo-stepper-title-btn {\n' +
      '  appearance: none;\n' +
      '  border: 0;\n' +
      '  background: transparent;\n' +
      '  min-height: 26px;\n' +
      '  padding: 2px 4px;\n' +
      '  margin: -2px -4px;\n' +
      '  border-radius: 6px;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: 7px;\n' +
      '  font-family: inherit;\n' +
      '  font-size: 12px;\n' +
      '  font-weight: 600;\n' +
      '  color: #111110;\n' +
      '  cursor: pointer;\n' +
      '}\n' +
      '.leo-stepper-title-btn:focus-visible { outline: 2px solid #6B563E; outline-offset: 2px; }\n' +
      '.leo-stepper-title-btn svg { width: 16px; height: 16px; color: #111110; }\n' +
      '.leo-stepper-badge {\n' +
      '  font-size: 10.5px;\n' +
      '  font-weight: 600;\n' +
      '  color: #5F5E5A;\n' +
      '  padding: 2px 7px;\n' +
      '  border-radius: 9999px;\n' +
      '  background: #F5F5F4;\n' +
      '}\n' +
      '.leo-stepper-card.is-active .leo-stepper-badge {\n' +
      '  background: rgba(139, 115, 85, 0.14);\n' +
      '  color: #6B573C;\n' +
      '}\n' +
      '.leo-seg-track {\n' +
      '  display: grid;\n' +
      '  grid-template-columns: repeat(5, minmax(0, 1fr));\n' +
      '  gap: 4px;\n' +
      '  padding: 3px;\n' +
      '  background: #F5F5F4;\n' +
      '  border-radius: 10px;\n' +
      '  border: 1px solid #E8E8E6;\n' +
      '}\n' +
      '.leo-seg-btn {\n' +
      '  appearance: none;\n' +
      '  border: 0;\n' +
      '  background: transparent;\n' +
      '  border-radius: 7px;\n' +
      '  min-height: 28px;\n' +
      '  padding: 5px 2px;\n' +
      '  font-family: inherit;\n' +
      '  font-size: 10.8px;\n' +
      '  font-weight: 500;\n' +
      '  color: #5F5E5A;\n' +
      '  cursor: pointer;\n' +
      '  transition: all 150ms cubic-bezier(0.16, 1, 0.3, 1);\n' +
      '}\n' +
      '.leo-seg-btn:hover { color: #111110; background: rgba(255, 255, 255, 0.7); }\n' +
      '.leo-seg-btn:focus-visible { outline: 2px solid #6B563E; outline-offset: 1px; }\n' +
      '.leo-seg-btn.is-selected {\n' +
      '  background: #111110;\n' +
      '  color: #FFFFFF;\n' +
      '  font-weight: 600;\n' +
      '  box-shadow: 0 2px 6px rgba(10, 10, 10, 0.18);\n' +
      '}\n' +

      /* Layer 3: Horizontal Two-Column Precision Tiles */
      '.leo-grid {\n' +
      '  display: grid;\n' +
      '  grid-template-columns: repeat(2, minmax(0, 1fr));\n' +
      '  gap: 8px;\n' +
      '}\n' +
      '.leo-card {\n' +
      '  position: relative;\n' +
      '  appearance: none;\n' +
      '  -webkit-appearance: none;\n' +
      '  background: #FFFFFF;\n' +
      '  border: 1px solid #E4E4E2;\n' +
      '  border-radius: 13px;\n' +
      '  padding: 9px 10px;\n' +
      '  min-height: 58px;\n' +
      '  display: flex;\n' +
      '  flex-direction: row;\n' +
      '  align-items: center;\n' +
      '  justify-content: flex-start;\n' +
      '  gap: 9px;\n' +
      '  cursor: pointer;\n' +
      '  color: #111110;\n' +
      '  text-align: left;\n' +
      '  box-shadow: 0 1px 2px rgba(10, 10, 10, 0.025);\n' +
      '  transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1), border-color 160ms ease, background-color 160ms ease, box-shadow 180ms ease;\n' +
      '}\n' +
      '.leo-card:hover {\n' +
      '  border-color: #B4B3AF;\n' +
      '  box-shadow: 0 6px 14px -6px rgba(10, 10, 10, 0.1);\n' +
      '  transform: translateY(-1px);\n' +
      '}\n' +
      '.leo-card:active { transform: scale(0.98); }\n' +
      '.leo-card:focus-visible { outline: 2px solid #6B563E; outline-offset: 2px; }\n' +
      '.leo-card.is-active {\n' +
      '  background: #FFFFFF;\n' +
      '  border: 1.5px solid #111110;\n' +
      '  box-shadow: 0 8px 18px -8px rgba(10, 10, 10, 0.14);\n' +
      '}\n' +

      '.leo-card-icon {\n' +
      '  width: 32px;\n' +
      '  height: 32px;\n' +
      '  border-radius: 9px;\n' +
      '  background: #F5F5F4;\n' +
      '  color: #111110;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: center;\n' +
      '  flex-shrink: 0;\n' +
      '  transition: background-color 180ms ease, color 180ms ease;\n' +
      '}\n' +
      '.leo-card.is-active .leo-card-icon {\n' +
      '  background: #111110;\n' +
      '  color: #FFFFFF;\n' +
      '}\n' +
      '.leo-card-icon svg { width: 18px; height: 18px; }\n' +

      '.leo-card-info {\n' +
      '  display: flex;\n' +
      '  flex-direction: column;\n' +
      '  align-items: flex-start;\n' +
      '  min-width: 0;\n' +
      '  flex: 1;\n' +
      '  gap: 3px;\n' +
      '}\n' +
      '.leo-card-label {\n' +
      '  font-size: 11.7px;\n' +
      '  font-weight: 500;\n' +
      '  line-height: 1.15;\n' +
      '  color: #27272A;\n' +
      '  letter-spacing: -0.01em;\n' +
      '  white-space: nowrap;\n' +
      '  overflow: hidden;\n' +
      '  text-overflow: ellipsis;\n' +
      '  max-width: 100%;\n' +
      '}\n' +
      '.leo-card.is-active .leo-card-label { font-weight: 650; color: #111110; }\n' +
      '.leo-meta-row {\n' +
      '  display: flex;\n' +
      '  align-items: center;\n' +
      '  gap: 5px;\n' +
      '  max-width: 100%;\n' +
      '}\n' +
      '.leo-card-sub, .leo-step-text {\n' +
      '  font-size: 9.6px;\n' +
      '  font-weight: 500;\n' +
      '  color: #5F5E5A;\n' +
      '  line-height: 1.1;\n' +
      '  white-space: nowrap;\n' +
      '  overflow: hidden;\n' +
      '  text-overflow: ellipsis;\n' +
      '  max-width: 100%;\n' +
      '}\n' +
      '.leo-card.is-active .leo-card-sub,\n' +
      '.leo-card.is-active .leo-step-text {\n' +
      '  color: #6B563E;\n' +
      '  font-weight: 600;\n' +
      '}\n' +

      /* Segmented Bronze/Obsidian Micro Progress Bars + Step Label */
      '.leo-bars {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: 2.5px;\n' +
      '  flex-shrink: 0;\n' +
      '}\n' +
      '.leo-bar {\n' +
      '  width: 11px;\n' +
      '  height: 3px;\n' +
      '  border-radius: 9999px;\n' +
      '  background: #E1E1DF;\n' +
      '  transition: background-color 160ms ease;\n' +
      '}\n' +
      '.leo-bar.is-filled { background: #8B7355; }\n' +
      '.leo-card.is-active .leo-bar.is-filled:last-of-type { background: #111110; }\n' +

      /* Audio Waveform Animation inside Read Page Tile */
      '.leo-wave {\n' +
      '  display: none;\n' +
      '  align-items: flex-end;\n' +
      '  justify-content: center;\n' +
      '  gap: 2.5px;\n' +
      '  height: 14px;\n' +
      '}\n' +
      '.leo-wave-bar {\n' +
      '  width: 2.5px;\n' +
      '  border-radius: 2px;\n' +
      '  background: #C4A981;\n' +
      '  animation: leoWaveBounce 0.9s ease-in-out infinite;\n' +
      '}\n' +
      '.leo-wave-bar:nth-child(1) { height: 6px; animation-delay: 0ms; }\n' +
      '.leo-wave-bar:nth-child(2) { height: 13px; animation-delay: 160ms; }\n' +
      '.leo-wave-bar:nth-child(3) { height: 9px; animation-delay: 320ms; }\n' +
      '.leo-wave-bar:nth-child(4) { height: 11px; animation-delay: 110ms; }\n' +
      '@keyframes leoWaveBounce {\n' +
      '  0%, 100% { transform: scaleY(0.45); }\n' +
      '  50% { transform: scaleY(1); }\n' +
      '}\n' +
      '.leo-card[data-action="readPage"].is-active .leo-read-svg { display: none; }\n' +
      '.leo-card[data-action="readPage"].is-active .leo-wave { display: inline-flex; }\n' +

      /* Mini Speech Player Bar (visible only when Read Page is active) */
      '.leo-tts-bar {\n' +
      '  display: none;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  gap: 8px;\n' +
      '  background: #111110;\n' +
      '  color: #FFFFFF;\n' +
      '  border-radius: 12px;\n' +
      '  padding: 7px 10px;\n' +
      '  border: 1px solid rgba(196, 169, 129, 0.35);\n' +
      '}\n' +
      '.leo-tts-bar.is-visible { display: flex; }\n' +
      '.leo-tts-status {\n' +
      '  font-size: 10.5px;\n' +
      '  font-weight: 500;\n' +
      '  color: #E4E4E2;\n' +
      '  white-space: nowrap;\n' +
      '  overflow: hidden;\n' +
      '  text-overflow: ellipsis;\n' +
      '}\n' +
      '.leo-tts-controls {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: 4px;\n' +
      '  flex-shrink: 0;\n' +
      '}\n' +
      '.leo-tts-btn {\n' +
      '  appearance: none;\n' +
      '  border: 1px solid rgba(255, 255, 255, 0.18);\n' +
      '  background: rgba(255, 255, 255, 0.08);\n' +
      '  color: #FFFFFF;\n' +
      '  border-radius: 7px;\n' +
      '  min-width: 28px;\n' +
      '  min-height: 28px;\n' +
      '  padding: 4px 8px;\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: center;\n' +
      '  font-family: inherit;\n' +
      '  font-size: 11px;\n' +
      '  font-weight: 600;\n' +
      '  cursor: pointer;\n' +
      '  transition: background-color 140ms ease, border-color 140ms ease;\n' +
      '}\n' +
      '.leo-tts-btn:hover { background: rgba(196, 169, 129, 0.25); border-color: #C4A981; }\n' +
      '.leo-tts-btn:focus-visible { outline: 2px solid #F5D0A9; outline-offset: 2px; }\n' +
      '.leo-tts-btn.is-stop { color: #F5D0A9; }\n' +

      /* Layer 4: Architectural Brand Plaque Footer */
      '.leo-footer {\n' +
      '  background: #EEEEEC;\n' +
      '  border-top: 1px solid #E2E2E0;\n' +
      '  padding: 9px 15px;\n' +
      '  display: flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  gap: 8px;\n' +
      '  flex-shrink: 0;\n' +
      '}\n' +
      '.leo-wcag-tag {\n' +
      '  font-size: 9.5px;\n' +
      '  font-weight: 600;\n' +
      '  letter-spacing: 0.06em;\n' +
      '  color: #5F5E5A;\n' +
      '  text-transform: uppercase;\n' +
      '}\n' +
      '.leo-brand-link {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: 5px;\n' +
      '  min-height: 26px;\n' +
      '  text-decoration: none;\n' +
      '  color: #52514D;\n' +
      '  padding: 4px 6px;\n' +
      '  margin-right: -6px;\n' +
      '  border-radius: 7px;\n' +
      '  transition: background-color 150ms ease, color 150ms ease;\n' +
      '}\n' +
      '.leo-brand-link:hover { background: rgba(255, 255, 255, 0.72); color: #111110; }\n' +
      '.leo-brand-link:focus-visible { outline: 2px solid #6B563E; outline-offset: 2px; }\n' +
      '.leo-brand-prefix { font-size: 10px; font-weight: 400; color: #5F5E5A; white-space: nowrap; }\n' +
      '.leo-brand-lockup { display: inline-flex; align-items: center; gap: 5px; }\n' +
      '.leo-brand-mark { width: 15px; height: 14px; display: block; flex-shrink: 0; }\n' +
      '.leo-brand-mark path { transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1); }\n' +
      '.leo-brand-link:hover .leo-l2 { transform: translate(1.5px, 1.5px); }\n' +
      '.leo-brand-link:hover .leo-l3 { transform: translate(3px, 3px); }\n' +
      '.leo-brand-name {\n' +
      '  font-size: 10px;\n' +
      '  font-weight: 700;\n' +
      '  letter-spacing: 0.08em;\n' +
      '  color: #111110;\n' +
      '  white-space: nowrap;\n' +
      '}\n' +
      '.leo-brand-arrow { font-size: 10px; color: #6B563E; font-weight: 600; }\n' +

      '.leo-sr-only {\n' +
      '  position: absolute;\n' +
      '  width: 1px;\n' +
      '  height: 1px;\n' +
      '  padding: 0;\n' +
      '  margin: -1px;\n' +
      '  overflow: hidden;\n' +
      '  clip: rect(0, 0, 0, 0);\n' +
      '  white-space: nowrap;\n' +
      '  border: 0;\n' +
      '}\n' +

      '@media (max-width: 440px) {\n' +
      '  :host { bottom: 12px; left: 12px; right: auto; }\n' +
      '  :host([data-dock="right"]) { left: auto; right: 12px; }\n' +
      '  .leo-fab { width: 44px; height: 44px; }\n' +
      '  .leo-fab svg { width: 20px; height: 20px; }\n' +
      '  .leo-panel { width: calc(100vw - 28px); bottom: 60px; max-height: calc(100vh - 86px); }\n' +
      '}\n' +
      '@media (prefers-reduced-motion: reduce) {\n' +
      '  .leo-wave-bar { animation: none; }\n' +
      '  .leo-fab, .leo-panel, .leo-card, .leo-profile-btn, .leo-seg-btn { transition: none; }\n' +
      '}\n' +
      ATELIER_SKIN
    );
  }

  function createResetSvg() {
    return (
      '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<path d="M3.2 8A4.8 4.8 0 1 0 4.6 4.6L3.2 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M3.2 2.8V6H6.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function countActiveSettings(state, isReading) {
    var count = 0;
    if (state.cursor > 0) count++;
    if (state.contrast > 0) count++;
    if (state.textSize > 0) count++;
    if (state.desaturate) count++;
    if (state.highlightLinks) count++;
    if (state.legibleFonts) count++;
    if (state.textSpacing > 0) count++;
    if (state.pauseAnimations) count++;
    if (isReading) count++;
    return count;
  }

  function isProfileActive(state, profileName) {
    var preset = PROFILES[profileName];
    if (!preset) return false;
    var keys = Object.keys(preset);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (state[k] !== preset[k]) return false;
    }
    return true;
  }

  var CURSOR_LABELS = ['Off', 'White XL', 'Black XL', 'Guide'];
  var CONTRAST_LABELS = ['Off', 'High', 'Invert', 'Soft'];
  var TEXT_LABELS = ['Default', '+10%', '+20%', '+30%', '+40%'];
  var SPACING_LABELS = ['Off', 'Relaxed', 'Wide', 'Max'];

  function defineLeoWidget() {
    if (typeof window === 'undefined' || typeof customElements === 'undefined') return;
    if (customElements.get(TAG_NAME)) return;

    class LeoAccessibilityWidget extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._state = readStoredState();
        if (this.getAttribute('position') === 'right' && !window.localStorage.getItem(STORAGE_KEY)) {
          this._state.dock = 'right';
        }
        this._isOpen = false;
        this._isReading = false;
        this._isPausedSpeech = false;
        this._speechRateIdx = 0;
        this._speechQueue = [];
        this._speechIdx = 0;
        this._speakingEl = null;
        this._mutationObserver = null;
        this._scaleDebounceTimer = null;

        this._onKeyDown = this._handleKeyDown.bind(this);
        this._onOutsidePointerDown = this._handleOutsidePointerDown.bind(this);
        this._onDocClickForSpeech = this._handleDocumentClickForSpeech.bind(this);
        this._onGuideMove = this._handleGuideMove.bind(this);
        this._onPageRehydrate = this._handlePageRehydrate.bind(this);
        this._onDocFocusIn = this._handleDocumentFocusIn.bind(this);
        this._onDocFocusOut = this._handleDocumentFocusOut.bind(this);
      }

      connectedCallback() {
        this._render();
        this._syncDockAttr();
        this._syncUI();
        applyStateToDocument(this._state);
        this._syncMutationObserver();
        this._syncGuideListener();

        window.addEventListener('keydown', this._onKeyDown);
        document.addEventListener('pointerdown', this._onOutsidePointerDown, true);
        document.addEventListener('focusin', this._onDocFocusIn, true);
        document.addEventListener('focusout', this._onDocFocusOut, true);
        document.addEventListener('astro:after-swap', this._onPageRehydrate);
        document.addEventListener('astro:page-load', this._onPageRehydrate);
      }

      disconnectedCallback() {
        window.removeEventListener('keydown', this._onKeyDown);
        document.removeEventListener('pointerdown', this._onOutsidePointerDown, true);
        document.removeEventListener('focusin', this._onDocFocusIn, true);
        document.removeEventListener('focusout', this._onDocFocusOut, true);
        document.removeEventListener('mousemove', this._onGuideMove);
        document.removeEventListener('touchmove', this._onGuideMove);
        document.removeEventListener('astro:after-swap', this._onPageRehydrate);
        document.removeEventListener('astro:page-load', this._onPageRehydrate);
        if (this._mutationObserver) this._mutationObserver.disconnect();
        this._stopReading();
      }

      _handlePageRehydrate() {
        applyStateToDocument(this._state);
        this._syncMutationObserver();
        this._syncGuideListener();
      }

      _syncDockAttr() {
        if (this._state.dock === 'right') {
          this.setAttribute('data-dock', 'right');
        } else {
          this.removeAttribute('data-dock');
        }
      }

      _syncGuideListener() {
        document.removeEventListener('mousemove', this._onGuideMove);
        document.removeEventListener('touchmove', this._onGuideMove);
        if (this._state.cursor === 3) {
          ensureGuideBar();
          document.addEventListener('mousemove', this._onGuideMove, { passive: true });
          document.addEventListener('touchmove', this._onGuideMove, { passive: true });
        }
      }

      _handleGuideMove(e) {
        var bar = document.getElementById(GUIDE_ID);
        if (!bar) return;
        var y = e.clientY;
        if (typeof y !== 'number' && e.touches && e.touches[0]) {
          y = e.touches[0].clientY;
        }
        if (typeof y === 'number') {
          bar.style.top = y + 'px';
        }
      }

      _syncMutationObserver() {
        if (typeof MutationObserver === 'undefined' || !document.body) return;
        if (this._state.textSize > 0) {
          if (!this._mutationObserver) {
            var self = this;
            this._mutationObserver = new MutationObserver(function () {
              if (self._scaleDebounceTimer) clearTimeout(self._scaleDebounceTimer);
              self._scaleDebounceTimer = setTimeout(function () {
                if (self._state.textSize > 0) {
                  applyTextScaleToBody(self._state.textSize);
                }
              }, 80);
            });
          }
          this._mutationObserver.disconnect();
          this._mutationObserver.observe(document.body, { childList: true, subtree: true });
        } else if (this._mutationObserver) {
          this._mutationObserver.disconnect();
        }
      }

      _handleOutsidePointerDown(e) {
        if (!this._isOpen) return;
        if (e.target === this || (e.composedPath && e.composedPath().indexOf(this) !== -1)) {
          return;
        }
        // When Read Page is active and user clicks a readable paragraph, let click-to-read work without closing awkwardly
        if (this._isReading && e.target && e.target.closest && e.target.closest('h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption')) {
          return;
        }
        this.closePanel(false);
      }

      _handleKeyDown(e) {
        if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'a' || e.key === 'A')) {
          e.preventDefault();
          this.togglePanel();
          return;
        }
        if (e.key === 'Escape' && this._isOpen) {
          e.preventDefault();
          this.closePanel(true);
        }
      }

      togglePanel() {
        if (this._isOpen) {
          this.closePanel(true);
        } else {
          this.openPanel();
        }
      }

      openPanel() {
        this._isOpen = true;
        this._syncPanelOpenState();
        var firstBtn = this.shadowRoot.querySelector('.leo-profile-btn');
        if (firstBtn) {
          setTimeout(function () { firstBtn.focus(); }, 40);
        }
      }

      closePanel(restoreFocus) {
        this._isOpen = false;
        this._syncPanelOpenState();
        if (restoreFocus) {
          var fab = this.shadowRoot.getElementById('leo-fab');
          if (fab) fab.focus();
        }
      }

      _handleDocumentFocusIn(e) {
        var fab = this.shadowRoot && this.shadowRoot.getElementById('leo-fab');
        if (!fab) return;
        if (this._isOpen || e.target === this || (e.composedPath && e.composedPath().indexOf(this) !== -1)) {
          fab.classList.remove('is-dodging');
          return;
        }
        var target = e.target;
        if (!target || typeof target.getBoundingClientRect !== 'function') {
          fab.classList.remove('is-dodging');
          return;
        }
        var wasDodging = fab.classList.contains('is-dodging');
        if (wasDodging) fab.classList.remove('is-dodging');
        var fabRect = fab.getBoundingClientRect();
        var tRect = target.getBoundingClientRect();
        var overlaps =
          tRect.width > 0 &&
          tRect.height > 0 &&
          tRect.left < fabRect.right + 6 &&
          tRect.right > fabRect.left - 6 &&
          tRect.top < fabRect.bottom + 6 &&
          tRect.bottom > fabRect.top - 6;
        fab.classList.toggle('is-dodging', overlaps);
      }

      _handleDocumentFocusOut() {
        var fab = this.shadowRoot && this.shadowRoot.getElementById('leo-fab');
        if (!fab) return;
        var self = this;
        setTimeout(function () {
          if (!document.activeElement || document.activeElement === document.body) {
            fab.classList.remove('is-dodging');
          } else if (document.activeElement === self) {
            fab.classList.remove('is-dodging');
          }
        }, 0);
      }

      _syncPanelOpenState() {
        var panel = this.shadowRoot.getElementById('leo-panel');
        var fab = this.shadowRoot.getElementById('leo-fab');
        var fabIcon = this.shadowRoot.getElementById('leo-fab-icon');
        if (!panel || !fab || !fabIcon) return;

        panel.classList.toggle('is-open', this._isOpen);
        panel.setAttribute('aria-hidden', this._isOpen ? 'false' : 'true');
        panel.inert = !this._isOpen;
        if (this._isOpen) {
          panel.removeAttribute('inert');
          fab.classList.remove('is-dodging');
        } else {
          panel.setAttribute('inert', '');
        }
        fab.setAttribute('aria-expanded', this._isOpen ? 'true' : 'false');
        fab.setAttribute(
          'aria-label',
          this._isOpen ? 'Close Accessibility Menu (Alt + A)' : 'Open Accessibility Menu (Alt + A)'
        );
        fabIcon.innerHTML = this._isOpen ? ICONS.closeIcon : ICONS.triggerA11y;
        try {
          window.dispatchEvent(new CustomEvent('leo-a11y:state', { detail: { open: this._isOpen } }));
        } catch (e) {}
      }

      _announce(message) {
        var live = this.shadowRoot.getElementById('leo-live');
        if (live) {
          live.textContent = '';
          setTimeout(function () { live.textContent = message; }, 20);
        }
      }

      _commitState(announcement) {
        writeStoredState(this._state);
        applyStateToDocument(this._state);
        this._syncMutationObserver();
        this._syncGuideListener();
        this._syncDockAttr();
        this._syncUI();
        if (announcement) this._announce(announcement);
      }

      _toggleDock() {
        this._state.dock = this._state.dock === 'left' ? 'right' : 'left';
        this._commitState('Widget moved to bottom ' + this._state.dock);
      }

      _toggleProfile(profileName) {
        var preset = PROFILES[profileName];
        if (!preset) return;
        var currentlyMatched = isProfileActive(this._state, profileName);
        var keys = Object.keys(preset);
        if (currentlyMatched) {
          for (var i = 0; i < keys.length; i++) {
            var key = keys[i];
            this._state[key] = DEFAULT_STATE[key];
          }
          this._commitState(profileName + ' profile disabled');
        } else {
          for (var j = 0; j < keys.length; j++) {
            var k = keys[j];
            this._state[k] = preset[k];
          }
          this._commitState(profileName + ' profile enabled');
        }
      }

      _setTextStep(step) {
        var parsed = parseInt(step, 10);
        if (isNaN(parsed) || parsed < 0 || parsed > 4) return;
        this._state.textSize = parsed;
        this._commitState(
          parsed === 0 ? 'Default text size restored' : 'Text size set to ' + TEXT_LABELS[parsed]
        );
      }

      _handleFeatureAction(action) {
        switch (action) {
          case 'cursor':
            this._state.cursor = (this._state.cursor + 1) % 4;
            this._commitState('Cursor & Guide set to ' + CURSOR_LABELS[this._state.cursor]);
            break;
          case 'contrast':
            this._state.contrast = (this._state.contrast + 1) % 4;
            this._commitState('Contrast set to ' + CONTRAST_LABELS[this._state.contrast]);
            break;
          case 'biggerText':
            this._state.textSize = (this._state.textSize + 1) % 5;
            this._commitState('Text size set to ' + TEXT_LABELS[this._state.textSize]);
            break;
          case 'desaturate':
            this._state.desaturate = !this._state.desaturate;
            this._commitState(
              this._state.desaturate ? 'Grayscale mode enabled' : 'Grayscale mode disabled'
            );
            break;
          case 'highlightLinks':
            this._state.highlightLinks = !this._state.highlightLinks;
            this._commitState(
              this._state.highlightLinks ? 'Links highlighted' : 'Link highlights removed'
            );
            break;
          case 'legibleFonts':
            this._state.legibleFonts = !this._state.legibleFonts;
            this._commitState(
              this._state.legibleFonts ? 'Legible fonts enabled' : 'Original fonts restored'
            );
            break;
          case 'textSpacing':
            this._state.textSpacing = (this._state.textSpacing + 1) % 4;
            this._commitState('Text spacing set to ' + SPACING_LABELS[this._state.textSpacing]);
            break;
          case 'pauseAnimations':
            this._state.pauseAnimations = !this._state.pauseAnimations;
            this._commitState(
              this._state.pauseAnimations ? 'Animations paused' : 'Animations resumed'
            );
            break;
          case 'readPage':
            this._toggleReadPage();
            break;
          default:
            break;
        }
      }

      _resetAll() {
        var keepDock = this._state.dock;
        this._state = Object.assign({}, DEFAULT_STATE, { dock: keepDock });
        this._stopReading();
        this._commitState('All accessibility settings reset');
      }

      /* Web Speech API: Read Page + Mini Player Controls + Click-to-Read */
      _buildSpeechQueue() {
        var root = document.querySelector('main') || document.body;
        if (!root) return [];
        var nodes = root.querySelectorAll('h1, h2, h3, p, blockquote');
        var list = [];
        for (var i = 0; i < nodes.length; i++) {
          var node = nodes[i];
          if (node.closest(TAG_NAME)) continue;
          var txt = (node.innerText || node.textContent || '').trim();
          if (txt.length > 2) list.push({ el: node, text: txt });
          if (list.length >= 24) break;
        }
        return list;
      }

      _toggleReadPage() {
        if (this._isReading) {
          this._stopReading();
          this._announce('Page reading stopped');
          return;
        }
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          this._announce('Speech synthesis is not supported in this browser');
          var readSub = this.shadowRoot.getElementById('leo-read-sub');
          if (readSub) readSub.textContent = 'Unavailable';
          return;
        }

        this._isReading = true;
        this._isPausedSpeech = false;
        this._speechQueue = this._buildSpeechQueue();
        this._speechIdx = 0;

        document.documentElement.setAttribute('data-leo-a11y-reading', 'true');
        document.addEventListener('click', this._onDocClickForSpeech, true);
        this._syncUI();
        this._announce('Page reading started. Use player controls or click any paragraph.');
        this._speakAtIndex(0);
      }

      _speakAtIndex(idx) {
        if (!this._isReading || !('speechSynthesis' in window)) return;
        if (!this._speechQueue.length || idx < 0 || idx >= this._speechQueue.length) {
          this._stopReading();
          return;
        }
        this._speechIdx = idx;
        this._isPausedSpeech = false;
        window.speechSynthesis.cancel();

        var item = this._speechQueue[idx];
        if (this._speakingEl) {
          this._speakingEl.classList.remove('leo-a11y-speaking-target');
        }
        this._speakingEl = item.el;
        item.el.classList.add('leo-a11y-speaking-target');

        var self = this;
        var utter = new SpeechSynthesisUtterance(item.text);
        utter.lang = document.documentElement.lang || 'en-US';
        utter.rate = SPEECH_RATES[this._speechRateIdx] || 1.0;
        utter.onend = function () {
          if (item.el) item.el.classList.remove('leo-a11y-speaking-target');
          if (self._isReading && !self._isPausedSpeech && self._speechIdx === idx) {
            self._speakAtIndex(idx + 1);
          }
        };
        utter.onerror = function () {
          if (item.el) item.el.classList.remove('leo-a11y-speaking-target');
        };
        window.speechSynthesis.speak(utter);
        this._syncUI();
      }

      _handleTtsCommand(cmd) {
        if (!this._isReading || !('speechSynthesis' in window)) return;
        switch (cmd) {
          case 'prev':
            this._speakAtIndex(Math.max(0, this._speechIdx - 1));
            break;
          case 'next':
            this._speakAtIndex(Math.min(this._speechQueue.length - 1, this._speechIdx + 1));
            break;
          case 'toggle':
            if (this._isPausedSpeech) {
              this._isPausedSpeech = false;
              try { window.speechSynthesis.resume(); } catch (_e) {}
              if (!window.speechSynthesis.speaking) {
                this._speakAtIndex(this._speechIdx);
              }
            } else {
              this._isPausedSpeech = true;
              try { window.speechSynthesis.pause(); } catch (_e) {}
            }
            this._syncUI();
            break;
          case 'rate':
            this._speechRateIdx = (this._speechRateIdx + 1) % SPEECH_RATES.length;
            this._speakAtIndex(this._speechIdx);
            break;
          case 'stop':
            this._stopReading();
            break;
          default:
            break;
        }
      }

      _stopReading() {
        this._isReading = false;
        this._isPausedSpeech = false;
        if (typeof document !== 'undefined') {
          document.documentElement.removeAttribute('data-leo-a11y-reading');
          document.removeEventListener('click', this._onDocClickForSpeech, true);
        }
        if (this._speakingEl) {
          this._speakingEl.classList.remove('leo-a11y-speaking-target');
          this._speakingEl = null;
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (_e) {}
        }
        if (this.shadowRoot) this._syncUI();
      }

      _handleDocumentClickForSpeech(event) {
        if (!this._isReading) return;
        if (event.target === this || (event.composedPath && event.composedPath().indexOf(this) !== -1)) {
          return;
        }
        var target = event.target.closest('h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption');
        if (!target) return;
        var text = (target.innerText || target.textContent || '').trim();
        if (!text) return;
        if (event.target.closest('a[href], button')) return;

        event.preventDefault();
        this._speakSingleElement(target, text);
      }

      _speakSingleElement(el, text) {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        if (this._speakingEl) {
          this._speakingEl.classList.remove('leo-a11y-speaking-target');
        }
        this._speakingEl = el;
        el.classList.add('leo-a11y-speaking-target');

        var self = this;
        var utter = new SpeechSynthesisUtterance(text);
        utter.lang = document.documentElement.lang || 'en-US';
        utter.rate = SPEECH_RATES[this._speechRateIdx] || 1.0;
        utter.onend = function () {
          if (self._speakingEl === el) {
            el.classList.remove('leo-a11y-speaking-target');
            self._speakingEl = null;
          }
        };
        utter.onerror = function () {
          if (self._speakingEl === el) {
            el.classList.remove('leo-a11y-speaking-target');
            self._speakingEl = null;
          }
        };
        window.speechSynthesis.speak(utter);
      }

      _render() {
        var resetSvg = createResetSvg();

        this.shadowRoot.innerHTML =
          '<style>' + buildWidgetStyles() + '</style>' +
          '<div class="leo-wrap">' +
          '  <section id="leo-panel" class="leo-panel" role="dialog" aria-modal="false" aria-labelledby="leo-dialog-title" aria-hidden="true" inert>' +

          /* Unified Warm Stone Header */
          '    <header class="leo-header">' +
          '      <div class="leo-header-left">' +
          '        <span class="leo-header-emblem">' + ICONS.headerBadge + '</span>' +
          '        <h2 id="leo-dialog-title" class="leo-title">Accessibility</h2>' +
          '        <span class="leo-shortcut-pill" aria-label="Shortcut Alt plus A">Alt + A</span>' +
          '      </div>' +
          '      <div class="leo-header-actions">' +
          '        <button type="button" id="leo-dock-btn" class="leo-icon-pill" title="Switch left / right corner" aria-label="Switch widget position between bottom-left and bottom-right">' +
                     ICONS.dockSwap +
          '        </button>' +
          '        <button type="button" id="leo-reset" class="leo-reset-btn">' +
                     resetSvg +
          '          <span id="leo-reset-label">Reset</span>' +
          '        </button>' +
          '      </div>' +
          '    </header>' +

          '    <div class="leo-body">' +

          /* Layer 1: Quick Profiles */
          '      <div>' +
          '        <div class="leo-section-meta">' +
          '          <span class="leo-section-label">Quick profiles</span>' +
          '        </div>' +
          '        <div class="leo-profiles" role="group" aria-label="Accessibility Quick Profiles">' +
          '          <button type="button" class="leo-profile-btn" data-profile="vision" aria-pressed="false">' +
          '            <span class="leo-profile-dot" aria-hidden="true"></span><span>Vision</span>' +
          '          </button>' +
          '          <button type="button" class="leo-profile-btn" data-profile="reading" aria-pressed="false">' +
          '            <span class="leo-profile-dot" aria-hidden="true"></span><span>Reading</span>' +
          '          </button>' +
          '          <button type="button" class="leo-profile-btn" data-profile="calm" aria-pressed="false">' +
          '            <span class="leo-profile-dot" aria-hidden="true"></span><span>Calm</span>' +
          '          </button>' +
          '        </div>' +
          '      </div>' +

          /* Layer 2: Horizontal Segmented Stepper for Bigger Text */
          '      <div id="leo-text-stepper" class="leo-stepper-card">' +
          '        <div class="leo-stepper-top">' +
          '          <button type="button" class="leo-stepper-title-btn" data-action="biggerText" aria-pressed="false">' +
                       ICONS.biggerText +
          '            <span>Bigger Text</span>' +
          '          </button>' +
          '          <span id="leo-text-badge" class="leo-stepper-badge">Default</span>' +
          '        </div>' +
          '        <div class="leo-seg-track" role="group" aria-label="Text Size Scale">' +
          '          <button type="button" class="leo-seg-btn is-selected" data-text-step="0" aria-pressed="true">100%</button>' +
          '          <button type="button" class="leo-seg-btn" data-text-step="1" aria-pressed="false">+10%</button>' +
          '          <button type="button" class="leo-seg-btn" data-text-step="2" aria-pressed="false">+20%</button>' +
          '          <button type="button" class="leo-seg-btn" data-text-step="3" aria-pressed="false">+30%</button>' +
          '          <button type="button" class="leo-seg-btn" data-text-step="4" aria-pressed="false">+40%</button>' +
          '        </div>' +
          '      </div>' +

          /* Layer 3: Horizontal Two-Column Precision Tiles (8 tiles = 4x2) */
          '      <div class="leo-grid">' +

          /* 1. Contrast + */
          '        <button type="button" class="leo-card" data-action="contrast" aria-pressed="false">' +
          '          <span class="leo-card-icon">' + ICONS.contrast + '</span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Contrast +</span>' +
          '            <span class="leo-meta-row">' +
          '              <span class="leo-bars" data-bars-for="contrast" aria-hidden="true"><span class="leo-bar"></span><span class="leo-bar"></span><span class="leo-bar"></span></span>' +
          '              <span id="leo-contrast-step" class="leo-step-text">Off</span>' +
          '            </span>' +
          '          </span>' +
          '        </button>' +

          /* 2. Cursor & Reading Guide */
          '        <button type="button" class="leo-card" data-action="cursor" aria-pressed="false">' +
          '          <span class="leo-card-icon">' + ICONS.cursor + '</span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Cursor &amp; Guide</span>' +
          '            <span class="leo-meta-row">' +
          '              <span class="leo-bars" data-bars-for="cursor" aria-hidden="true"><span class="leo-bar"></span><span class="leo-bar"></span><span class="leo-bar"></span></span>' +
          '              <span id="leo-cursor-step" class="leo-step-text">Off</span>' +
          '            </span>' +
          '          </span>' +
          '        </button>' +

          /* 3. Text Spacing */
          '        <button type="button" class="leo-card" data-action="textSpacing" aria-pressed="false">' +
          '          <span class="leo-card-icon">' + ICONS.textSpacing + '</span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Text Spacing</span>' +
          '            <span class="leo-meta-row">' +
          '              <span class="leo-bars" data-bars-for="textSpacing" aria-hidden="true"><span class="leo-bar"></span><span class="leo-bar"></span><span class="leo-bar"></span></span>' +
          '              <span id="leo-spacing-step" class="leo-step-text">Off</span>' +
          '            </span>' +
          '          </span>' +
          '        </button>' +

          /* 4. Legible Fonts */
          '        <button type="button" class="leo-card" data-action="legibleFonts" aria-pressed="false">' +
          '          <span class="leo-card-icon">' + ICONS.legibleFonts + '</span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Legible Fonts</span>' +
          '            <span id="leo-legible-sub" class="leo-card-sub">Sans-serif</span>' +
          '          </span>' +
          '        </button>' +

          /* 5. Highlight Links */
          '        <button type="button" class="leo-card" data-action="highlightLinks" aria-pressed="false">' +
          '          <span class="leo-card-icon">' + ICONS.highlightLinks + '</span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Highlight Links</span>' +
          '            <span id="leo-links-sub" class="leo-card-sub">Mark anchors</span>' +
          '          </span>' +
          '        </button>' +

          /* 6. Desaturate */
          '        <button type="button" class="leo-card" data-action="desaturate" aria-pressed="false">' +
          '          <span class="leo-card-icon">' + ICONS.desaturate + '</span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Desaturate</span>' +
          '            <span id="leo-desat-sub" class="leo-card-sub">Grayscale</span>' +
          '          </span>' +
          '        </button>' +

          /* 7. Pause Animations */
          '        <button type="button" class="leo-card" data-action="pauseAnimations" aria-pressed="false">' +
          '          <span class="leo-card-icon">' + ICONS.pauseAnimations + '</span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Pause Motion</span>' +
          '            <span id="leo-pause-sub" class="leo-card-sub">Freeze motion</span>' +
          '          </span>' +
          '        </button>' +

          /* 8. Read Page */
          '        <button type="button" class="leo-card" data-action="readPage" aria-pressed="false">' +
          '          <span class="leo-card-icon">' +
          '            <span class="leo-read-svg">' + ICONS.readPage + '</span>' +
          '            <span class="leo-wave" aria-hidden="true">' +
          '              <span class="leo-wave-bar"></span>' +
          '              <span class="leo-wave-bar"></span>' +
          '              <span class="leo-wave-bar"></span>' +
          '              <span class="leo-wave-bar"></span>' +
          '            </span>' +
          '          </span>' +
          '          <span class="leo-card-info">' +
          '            <span class="leo-card-label">Read Page</span>' +
          '            <span id="leo-read-sub" class="leo-card-sub">Listen to text</span>' +
          '          </span>' +
          '        </button>' +

          '      </div>' +

          /* Mini Speech Player Bar (shown when Read Page is active) */
          '      <div id="leo-tts-bar" class="leo-tts-bar" role="region" aria-label="Speech Playback Controls">' +
          '        <span id="leo-tts-status" class="leo-tts-status">Reading 1 / 1</span>' +
          '        <div class="leo-tts-controls">' +
          '          <button type="button" class="leo-tts-btn" data-tts-cmd="prev" aria-label="Previous paragraph">&lsaquo;</button>' +
          '          <button type="button" id="leo-tts-toggle" class="leo-tts-btn" data-tts-cmd="toggle">Pause</button>' +
          '          <button type="button" class="leo-tts-btn" data-tts-cmd="next" aria-label="Next paragraph">&rsaquo;</button>' +
          '          <button type="button" id="leo-tts-rate" class="leo-tts-btn" data-tts-cmd="rate">1.0x</button>' +
          '          <button type="button" class="leo-tts-btn is-stop" data-tts-cmd="stop">Stop</button>' +
          '        </div>' +
          '      </div>' +

          '    </div>' +

          /* Layer 4: Architectural Brand Plaque Footer */
          '    <footer class="leo-footer">' +
          '      <span class="leo-wcag-tag">Accessibility tools</span>' +
          (this.hasAttribute('hide-credit') ? '' :
          '      <a class="leo-brand-link" href="' + BRAND_URL + '" target="_blank" rel="noopener noreferrer" aria-label="Built by Leo Web Studio (opens in a new tab)">' +
          '        <span class="leo-brand-prefix">Built by</span>' +
          '        <span class="leo-brand-lockup">' +
          '          <span class="leo-brand-mark">' + ICONS.leoMark + '</span>' +
          '          <span class="leo-brand-name">LEO WEB STUDIO</span>' +
          '        </span>' +
          '        <span class="leo-brand-arrow" aria-hidden="true">&#8599;</span>' +
          '      </a>') +
          '    </footer>' +
          '    <div id="leo-live" class="leo-sr-only" aria-live="polite" aria-atomic="true"></div>' +
          '  </section>' +

          /* Bottom Trigger Button */
          '  <button type="button" id="leo-fab" class="leo-fab" aria-expanded="false" aria-controls="leo-panel" aria-label="Open Accessibility Menu (Alt + A)">' +
          '    <span id="leo-fab-icon">' + ICONS.triggerA11y + '</span>' +
          '    <span id="leo-fab-badge" class="leo-fab-badge" aria-hidden="true"></span>' +
          '  </button>' +
          '</div>';

        var self = this;
        this.shadowRoot.getElementById('leo-fab').addEventListener('click', function () {
          self.togglePanel();
        });
        this.shadowRoot.getElementById('leo-dock-btn').addEventListener('click', function () {
          self._toggleDock();
        });
        this.shadowRoot.getElementById('leo-reset').addEventListener('click', function () {
          self._resetAll();
        });

        var profileBtns = this.shadowRoot.querySelectorAll('[data-profile]');
        for (var p = 0; p < profileBtns.length; p++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              self._toggleProfile(btn.getAttribute('data-profile'));
            });
          })(profileBtns[p]);
        }

        var segBtns = this.shadowRoot.querySelectorAll('[data-text-step]');
        for (var t = 0; t < segBtns.length; t++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              self._setTextStep(btn.getAttribute('data-text-step'));
            });
          })(segBtns[t]);
        }

        var cards = this.shadowRoot.querySelectorAll('[data-action]');
        for (var i = 0; i < cards.length; i++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              self._handleFeatureAction(btn.getAttribute('data-action'));
            });
          })(cards[i]);
        }

        var ttsBtns = this.shadowRoot.querySelectorAll('[data-tts-cmd]');
        for (var k = 0; k < ttsBtns.length; k++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              self._handleTtsCommand(btn.getAttribute('data-tts-cmd'));
            });
          })(ttsBtns[k]);
        }
      }

      _syncUI() {
        if (!this.shadowRoot) return;
        var s = this._state;
        var activeMap = {
          cursor: s.cursor > 0,
          contrast: s.contrast > 0,
          biggerText: s.textSize > 0,
          desaturate: !!s.desaturate,
          highlightLinks: !!s.highlightLinks,
          legibleFonts: !!s.legibleFonts,
          textSpacing: s.textSpacing > 0,
          pauseAnimations: !!s.pauseAnimations,
          readPage: !!this._isReading
        };

        var cards = this.shadowRoot.querySelectorAll('[data-action]');
        for (var i = 0; i < cards.length; i++) {
          var card = cards[i];
          var key = card.getAttribute('data-action');
          var isOn = !!activeMap[key];
          card.classList.toggle('is-active', isOn);
          card.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        }

        // Sync Quick Profiles
        var profileBtns = this.shadowRoot.querySelectorAll('[data-profile]');
        for (var p = 0; p < profileBtns.length; p++) {
          var pBtn = profileBtns[p];
          var pName = pBtn.getAttribute('data-profile');
          var matched = isProfileActive(s, pName);
          pBtn.classList.toggle('is-active', matched);
          pBtn.setAttribute('aria-pressed', matched ? 'true' : 'false');
        }

        // Sync Bigger Text Stepper
        var stepperCard = this.shadowRoot.getElementById('leo-text-stepper');
        var textBadge = this.shadowRoot.getElementById('leo-text-badge');
        if (stepperCard) stepperCard.classList.toggle('is-active', s.textSize > 0);
        if (textBadge) textBadge.textContent = TEXT_LABELS[s.textSize] || 'Default';
        var segBtns = this.shadowRoot.querySelectorAll('[data-text-step]');
        for (var t = 0; t < segBtns.length; t++) {
          var seg = segBtns[t];
          var selected = parseInt(seg.getAttribute('data-text-step'), 10) === s.textSize;
          seg.classList.toggle('is-selected', selected);
          seg.setAttribute('aria-pressed', selected ? 'true' : 'false');
        }

        // Sync Segmented Micro Bars + Step Labels
        this._updateBars('cursor', s.cursor);
        this._updateBars('contrast', s.contrast);
        this._updateBars('textSpacing', s.textSpacing);

        var contrastStep = this.shadowRoot.getElementById('leo-contrast-step');
        if (contrastStep) contrastStep.textContent = CONTRAST_LABELS[s.contrast] || 'Off';

        var cursorStep = this.shadowRoot.getElementById('leo-cursor-step');
        if (cursorStep) cursorStep.textContent = CURSOR_LABELS[s.cursor] || 'Off';

        var spacingStep = this.shadowRoot.getElementById('leo-spacing-step');
        if (spacingStep) spacingStep.textContent = SPACING_LABELS[s.textSpacing] || 'Off';

        // Sync Dynamic Micro Subtitles
        var legibleSub = this.shadowRoot.getElementById('leo-legible-sub');
        if (legibleSub) legibleSub.textContent = s.legibleFonts ? 'Active' : 'Sans-serif';

        var linksSub = this.shadowRoot.getElementById('leo-links-sub');
        if (linksSub) linksSub.textContent = s.highlightLinks ? 'Active' : 'Mark anchors';

        var desatSub = this.shadowRoot.getElementById('leo-desat-sub');
        if (desatSub) desatSub.textContent = s.desaturate ? 'Active' : 'Grayscale';

        var pauseSub = this.shadowRoot.getElementById('leo-pause-sub');
        if (pauseSub) pauseSub.textContent = s.pauseAnimations ? 'Paused' : 'Freeze motion';

        var readSub = this.shadowRoot.getElementById('leo-read-sub');
        if (readSub) {
          readSub.textContent = this._isReading
            ? (this._isPausedSpeech ? 'Paused' : 'Speaking')
            : 'Listen to text';
        }

        // Sync Mini Speech Player Bar
        var ttsBar = this.shadowRoot.getElementById('leo-tts-bar');
        var ttsStatus = this.shadowRoot.getElementById('leo-tts-status');
        var ttsToggle = this.shadowRoot.getElementById('leo-tts-toggle');
        var ttsRate = this.shadowRoot.getElementById('leo-tts-rate');
        if (ttsBar) ttsBar.classList.toggle('is-visible', this._isReading);
        if (ttsStatus && this._isReading) {
          var total = this._speechQueue.length || 1;
          var cur = Math.min(this._speechIdx + 1, total);
          ttsStatus.textContent = this._isPausedSpeech
            ? 'Paused (' + cur + '/' + total + ')'
            : 'Reading ' + cur + ' / ' + total;
        }
        if (ttsToggle) ttsToggle.textContent = this._isPausedSpeech ? 'Play' : 'Pause';
        if (ttsRate) ttsRate.textContent = (SPEECH_RATES[this._speechRateIdx] || 1.0) + 'x';

        // Sync Reset counter & Launcher Badge
        var activeCount = countActiveSettings(s, this._isReading);
        var resetBtn = this.shadowRoot.getElementById('leo-reset');
        var resetLabel = this.shadowRoot.getElementById('leo-reset-label');
        if (resetBtn && resetLabel) {
          resetBtn.classList.toggle('has-active', activeCount > 0);
          resetLabel.textContent = activeCount > 0 ? 'Reset (' + activeCount + ')' : 'Reset';
        }

        var badge = this.shadowRoot.getElementById('leo-fab-badge');
        if (badge) {
          badge.classList.toggle('is-visible', activeCount > 0);
        }
      }

      _updateBars(key, activeCount) {
        var container = this.shadowRoot.querySelector('[data-bars-for="' + key + '"]');
        if (!container) return;
        var bars = container.querySelectorAll('.leo-bar');
        for (var i = 0; i < bars.length; i++) {
          bars[i].classList.toggle('is-filled', i < activeCount);
        }
      }
    }

    customElements.define(TAG_NAME, LeoAccessibilityWidget);
  }

  function mountLeoAccessibilityWidget() {
    if (typeof document === 'undefined') return null;
    defineLeoWidget();
    ensureHostStyles();
    applyStateToDocument(readStoredState());

    var root = document.documentElement;
    var existing = document.querySelector(TAG_NAME);
    if (!existing) {
      existing = document.createElement(TAG_NAME);
      if (SCRIPT_POSITION === 'right' || SCRIPT_POSITION === 'left') {
        existing.setAttribute('position', SCRIPT_POSITION);
      }
      if (SCRIPT_HIDE_CREDIT) {
        existing.setAttribute('hide-credit', '');
      }
      root.appendChild(existing);
    }
    return existing;
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    var init = function () {
      mountLeoAccessibilityWidget();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      init();
    }
    document.addEventListener('astro:after-swap', init);
    document.addEventListener('astro:page-load', init);
  }

  var api = {
    mount: mountLeoAccessibilityWidget,
    define: defineLeoWidget,
    tagName: TAG_NAME,
    storageKey: STORAGE_KEY
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (globalScope) {
    globalScope.LeoAccessibilityWidget = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
