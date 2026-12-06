# Accessibility Widget (`<leo-a11y-widget>`)

[![License: MIT](https://img.shields.io/badge/License-MIT-stone.svg)](./LICENSE)
[![Gzipped Size](https://img.shields.io/badge/gzipped-13.5%20KB-brightgreen.svg)](#file-sizes)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-blue.svg)](#features)

A lightweight, **zero-dependency Web Component (`13.5 KB` gzipped)** that adds persistent visitor display and reading controls to any website—built for **Vanilla HTML, Astro (including View Transitions), React, and Next.js**.

- **Interactive Demo & Docs:** [leowebstudio.com/tools/accessibility-widget](https://leowebstudio.com/tools/accessibility-widget) (press `Alt + A` or click the bottom-left button)
- **LLM / AI Quick Reference:** [`llms.txt`](./llms.txt)

---

## Honest Accessibility Stance

**No overlay or widget makes a website ADA or WCAG compliant on its own.**

Real accessibility begins at the code level: semantic HTML headings, valid ARIA attributes, sufficient color contrast, visible focus rings, and complete keyboard navigation. This widget is built as an **honest, free, MIT-licensed companion layer** on top of accessible markup—giving visitors with low vision, dyslexia, light sensitivity, or motion sensitivity persistent display controls without paying $49–$199/month for bloated third-party overlays.

---

## Comparison: Open-Source Widget vs. Paid Overlays

| Criteria | `@leowebstudio/accessibility-widget` | Paid Third-Party Overlays (e.g. AccessiBe, UserWay) |
| :--- | :--- | :--- |
| **Cost** | **$0 (MIT Open Source)** | $49–$199+/month recurring subscription |
| **JavaScript Size** | **13.5 KB gzipped** (+ 0.3 KB anti-FOUC preload) | 100 KB–300 KB+ external script bundles |
| **Dependencies & Tracking** | **Zero** — local `localStorage` only, no cookies or telemetry | External cloud calls, vendor analytics & scripts |
| **Style Isolation** | **Shadow DOM** — never clashes with Tailwind or custom CSS | Often injects global DOM mutations |
| **Framework Support** | Vanilla HTML, Astro (`ClientRouter`), React, Next.js | Generic script injection (frequent SPA/hydration quirks) |
| **Strict CSP Compatible** | **Yes** (no inline scripts required) | Often requires relaxed CSP rules |
| **White-Label Option** | **Yes** (`data-hide-credit="true"` or `hide-credit`) | Paid tier required to remove branding |
| **ADA Compliance Claims** | Honest companion tool; pair with semantic WCAG 2.2 AA code | Often marketed as one-line legal compliance |

---

## Features

- **3 one-click presets**:
  - **Vision**: larger text (+20%), high contrast, large cursor
  - **Reading**: legible sans-serif fonts, WCAG 1.4.12 text spacing, highlighted links
  - **Calm**: paused animations & video playback, soft warm contrast
- **Granular visitor controls**:
  - **Text size**: 4 incremental steps (+10% to +40%)
  - **Contrast modes**: High contrast, Invert, Soft warm contrast
  - **Text spacing**: 3 WCAG 1.4.12 spacing steps
  - **Legible fonts**, **Highlight links**, and **Desaturate**
  - **Pause animations**: freezes CSS animations/transitions and pauses HTML5 `<video>`
  - **Cursor & reading guide**: large white cursor, large black cursor, or horizontal reading guide bar
  - **Read page (TTS)**: built-in Web Speech API reader with previous/next paragraph controls and 4 speeds (`0.85x`–`1.5x`)
- **Keyboard & screen-reader ready**: `Alt + A` shortcut, `Escape` to close, ARIA live announcements, left/right dock toggle.
- **Anti-FOUC preload**: optional `337 B` gzipped preload script restores preferences before first paint.

---

## Quick Start

### 1. Drop-in via CDN (Vanilla HTML)

```html
<head>
  <!-- Optional: restores saved preferences before first paint (337 B gzipped) -->
  <script src="https://cdn.jsdelivr.net/gh/leowebstudio/accessibility-widget@v1.0.0/dist/a11y-preload.min.js"></script>
</head>
<body>
  <!-- Your page content -->

  <!-- Accessibility Widget (13.5 KB gzipped) -->
  <script
    src="https://cdn.jsdelivr.net/gh/leowebstudio/accessibility-widget@v1.0.0/dist/a11y-widget.min.js"
    defer
  ></script>
</body>
```

### 2. Self-Hosted (Recommended for Production)

Copy `dist/a11y-widget.min.js` and `dist/a11y-preload.min.js` into your project's `public/widgets/` folder:

```html
<!-- In <head> -->
<script src="/widgets/a11y-preload.min.js"></script>

<!-- Before </body> -->
<script src="/widgets/a11y-widget.min.js" defer></script>
```

### 3. Astro (with ClientRouter / View Transitions)

In your base layout (`src/layouts/Layout.astro`):

```astro
<head>
  <script is:inline src="/widgets/a11y-preload.min.js"></script>
</head>
<body>
  <slot />
  <script is:inline src="/widgets/a11y-widget.min.js" defer></script>
</body>
```

Both scripts listen for `astro:after-swap` and `astro:page-load` so saved preferences persist across view transitions without flickering.

### 4. React / Next.js (App Router)

```tsx
import Script from 'next/script';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script src="/widgets/a11y-preload.min.js" strategy="beforeInteractive" />
        <Script src="/widgets/a11y-widget.min.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
```

---

## Configuration

### Script Tag Attributes

```html
<script
  src="/widgets/a11y-widget.min.js"
  data-position="right"
  data-hide-credit="true"
  defer
></script>
```

| Attribute | Values | Default | Description |
| :--- | :--- | :--- | :--- |
| `data-position` | `"left"` \| `"right"` | `"left"` | Initial corner dock position (visitors can still switch sides inside the panel). |
| `data-hide-credit` | `"true"` \| `"false"` | `"false"` | Hides the optional `Built by Leo Web Studio` footer link for full white-label usage. |

### Custom Element Attributes

If you mount the Web Component directly in markup:

```html
<leo-a11y-widget position="right" hide-credit></leo-a11y-widget>
```

### JavaScript API & Events

The widget exposes `window.LeoAccessibilityWidget` and dispatches a `leo-a11y:state` custom event whenever the panel opens or closes (ideal for coordinating with a corner chat widget so the two never overlap):

```js
window.addEventListener('leo-a11y:state', (event) => {
  console.log('Accessibility panel open:', event.detail.open);
});
```

---

## Frequently Asked Questions

### Is this a free open-source alternative to AccessiBe or UserWay?
Yes, for **visitor display controls** (font scaling, contrast, WCAG 1.4.12 spacing, motion pause, reading guide, and text-to-speech). Unlike paid overlays, it costs $0 under the MIT license, weighs 13.5 KB gzipped, sends zero telemetry, and makes no misleading legal compliance claims.

### Does adding this widget make a site ADA or WCAG 2.2 AA compliant?
No. No JavaScript overlay can fix missing form labels, broken heading hierarchy, uncaptioned videos, or inaccessible third-party iframes. Use this panel as an optional user-preference layer **on top of** semantic, WCAG-aligned HTML.

### Does it hurt Core Web Vitals (LCP, INP, CLS)?
No. The main widget loads with `defer` (~13.5 KB gzipped) inside a Shadow DOM and does not shift layout (`CLS = 0`). The optional `337 B` preload script runs synchronously in `<head>` solely to restore saved `data-leo-a11y-*` attributes from `localStorage` before first paint.

### Can I remove the footer credit on client websites?
Yes. Add `data-hide-credit="true"` to the `<script>` tag (or `hide-credit` on `<leo-a11y-widget>`). No paid tier or license key is required.

---

## File Sizes

| File | Raw | Gzipped |
| :--- | ---: | ---: |
| `dist/a11y-widget.min.js` | 61.3 KB | **13.5 KB** |
| `dist/a11y-preload.min.js` | 0.7 KB | **0.3 KB** |

## Local Development

Open `demo/index.html` through any local static server (e.g. `npx serve .`), visit `/demo/`, and press `Alt + A`.

```bash
npm install
npm run build
```

---

## License

MIT License — free for personal and commercial projects. See [LICENSE](./LICENSE).

Built and maintained by **[Leo Web Studio](https://leowebstudio.com)** — custom hand-coded websites for med spas, cosmetic dental practices, and remodeling contractors.
