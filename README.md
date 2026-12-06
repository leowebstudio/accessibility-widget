# Accessibility Widget (`<leo-a11y-widget>`)

A lightweight, zero-dependency Web Component (`~13.5 KB` gzipped) that gives website visitors optional display and reading controls—built for Vanilla HTML, Astro (including View Transitions), React, and Next.js.

**Live demo:** Open [leowebstudio.com](https://leowebstudio.com) and press `Alt + A` (or click the accessibility button in the bottom-left corner).

---

## Honest Accessibility Note

**No overlay or widget makes a website ADA or WCAG compliant on its own.**

Accessibility starts at the markup level: semantic headings, valid ARIA attributes, sufficient color contrast, visible focus indicators, and full keyboard navigation. This widget is designed as a **free, transparent companion layer** on top of accessible code—giving visitors with low vision, dyslexia, light sensitivity, or motion sensitivity quick, persistent display controls without paying $49–$199/month for bloated third-party overlay scripts.

---

## Features

- **Zero dependencies & Shadow DOM isolated** — styles will not clash with Tailwind, Bootstrap, or custom CSS.
- **Zero tracking, zero cookies, zero external requests** — preferences save strictly in `localStorage` (`leo_a11y_prefs_v1`).
- **CSP-friendly** — no inline scripts required.
- **Anti-FOUC preload script** — optional `337 B` gzipped preload script restores preferences before first paint.
- **3 one-click presets** — *Vision* (larger text + high contrast + large cursor), *Reading* (legible fonts + WCAG 1.4.12 spacing + highlighted links), and *Calm* (paused animations + soft warm contrast).
- **Granular visitor controls**:
  - **Text size**: 4 incremental steps (+10% to +40%)
  - **Contrast modes**: High contrast, Invert, Soft warm contrast
  - **Text spacing**: 3 WCAG 1.4.12 spacing steps
  - **Legible fonts** & **Highlight links** & **Desaturate**
  - **Pause animations**: pauses CSS animations/transitions and HTML5 `<video>` playback
  - **Cursor & reading guide**: large white cursor, large black cursor, or horizontal reading guide bar
  - **Read page (TTS)**: built-in Web Speech API reader with previous/next paragraph controls and 4 playback speeds (`0.85x`–`1.5x`)
- **Keyboard & screen-reader ready** — `Alt + A` shortcut, `Escape` to close, ARIA live announcements, left/right dock switcher.
- **Framework-friendly** — works out of the box with static HTML, Astro (`astro:after-swap` / `astro:page-load`), React, and Next.js.

---

## Quick Start

### 1. Drop-in via CDN (Vanilla HTML)

Add the optional anti-FOUC preload script in `<head>` and load the widget with `defer`:

```html
<head>
  <!-- Optional: restores saved preferences before first paint (337 B gzipped) -->
  <script src="https://cdn.jsdelivr.net/gh/leowebstudio/accessibility-widget@main/dist/a11y-preload.min.js"></script>
</head>
<body>
  <!-- Your page content -->

  <!-- Accessibility Widget (~13.5 KB gzipped) -->
  <script
    src="https://cdn.jsdelivr.net/gh/leowebstudio/accessibility-widget@main/dist/a11y-widget.min.js"
    defer
  ></script>
</body>
```

### 2. Self-Hosted (Recommended for Production)

Copy `dist/a11y-widget.min.js` and `dist/a11y-preload.min.js` into your project's `public/` directory (e.g. `/widgets/`):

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

Both scripts automatically listen for `astro:after-swap` and `astro:page-load` so saved settings persist cleanly across client-side navigations.

### 4. React / Next.js

Using `next/script` in `app/layout.tsx`:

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
| `data-hide-credit` | `"true"` \| `"false"` | `"false"` | Hides the optional `Built by Leo Web Studio` link in the panel footer. |

### Custom Element Attributes

If you prefer placing the Web Component explicitly in your HTML:

```html
<leo-a11y-widget position="right" hide-credit></leo-a11y-widget>
```

### JavaScript API & Events

The script exposes `window.LeoAccessibilityWidget` and dispatches a `leo-a11y:state` custom event whenever the panel opens or closes (useful if you want to coordinate with another corner widget such as a chat box):

```js
window.addEventListener('leo-a11y:state', (event) => {
  console.log('Accessibility panel open:', event.detail.open);
});
```

---

## Local Demo & Development

Open `demo/index.html` through any local static server (for example `npx serve .`), then visit `/demo/` and press `Alt + A`.

To rebuild the minified files in `dist/` after editing `src/`:

```bash
npm install
npm run build
```

---

## File Sizes

| File | Raw | Gzipped |
| :--- | ---: | ---: |
| `dist/a11y-widget.min.js` | 61.3 KB | **13.5 KB** |
| `dist/a11y-preload.min.js` | 0.7 KB | **0.3 KB** |

---

## License

MIT License — free for personal and commercial projects. See [LICENSE](./LICENSE).

Built and maintained by **[Leo Web Studio](https://leowebstudio.com)** — an independent web design & development studio building fast, hand-coded websites for med spas, cosmetic dental practices, and remodeling firms.
