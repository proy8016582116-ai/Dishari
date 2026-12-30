# Cross-Platform Compatibility & Accessibility Matrix

## 1. Target Platforms & Breakpoints
| Platform / Viewport | CSS Breakpoint | Expected Layout Behavior | Verification Status |
|---|---|---|---|
| **Mobile Portrait (360px–640px)** | `@media (max-width: 640px)` | Single-column cards, slide-out left drawer, compact topbar, touch-friendly CBT controls. | CSS rules verified; live device testing recommended before Play Store TWA wrap |
| **Tablet (641px–1024px)** | `@media (max-width: 1024px)` | Adaptive 2-column grids, collapsible drawer, full question palette. | CSS rules verified |
| **Desktop / Laptop (1025px+)** | Default grid layout | Multi-column KPI dashboard, side-by-side Notes TOC + Reader, split CBT screen + palette. | CSS rules verified |
| **Print / PDF Export** | `@media print` | Hides topbar/drawer/buttons (`.no-print`), formats study chapters and scorecards cleanly. | CSS rules verified |

## 2. Network & Hosting Modes
| Mode | Data Source | PWA Service Worker | Status |
|---|---|---|---|
| **HTTPS Host (GitHub Pages / Netlify)** | `data/manifest.json` + individual packs | Active (`sw.js` precaches shell + offline bundle) | Ready for deployment |
| **Local Offline (`file://` double-click)** | `data/packs_bundle.js` fallback | Bypassed automatically by protocol check | Verified parity |
| **Offline After First HTTPS Visit** | `sw.js` Cache Storage (`pb-pro-v9.0.0`) | Serves app shell + cached data seamlessly | Implemented |
