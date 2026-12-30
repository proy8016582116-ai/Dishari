# Architecture & ADRs — Dishari Bangla Pro (v9.0.0)

## 1. System Overview
Dishari Bangla Pro is a zero-backend, offline-first Progressive Web Application (PWA) built for West Bengal government exam aspirants (WB Gram Panchayat WBPRMS, WBCS, WBPSC Clerkship, Primary TET/CTET, and WBP).

### Architectural Layers
1. **Presentation & Accessibility Layer (`index.html`, `styles.css`, `assets/*.svg`)**:
   - Single-page semantic HTML5 shell with `<header>`, `<aside>` slide-out navigation drawer, `<main id="mainContent">`, WCAG 2.2 AA skip-link, ARIA live regions, and high-contrast `:focus-visible` outlines.
   - CSS custom properties supporting Light/Dark themes, responsive breakpoints (`<=1024px`, `<=640px`), print stylesheets, and `@media (prefers-reduced-motion: reduce)`.
2. **Application & CBT Engine (`app.js`)**:
   - Modular IIFE in `'use strict'` mode with separated concerns: State & Schema Migration (`migrateUserState`), Security Sanitization (`esc`, `sanitizeHtml`, `renderSafeInlineText`, `stripUnsafeKeys`, `validatePackSchema`, `validateBackupSchema`), Dual-Mode Content Ingestion (`loadAllPacks`, `ingestPacks`), View Renderers, and Full-Screen CBT Mock Engine (`launchCBT`, `submitCBTExam`).
3. **Offline & Caching Layer (`sw.js`, `manifest.webmanifest`, `data/packs_bundle.js`)**:
   - Service Worker (`pb-pro-v9.0.0`) precaches the app shell and offline bundle; uses network-first with cache fallback for `data/*.json` and cache-first with background refresh for static assets.
   - Dual-mode loader works both on HTTPS static hosts (GitHub Pages/Netlify/Cloudflare Pages via `data/manifest.json`) and directly from local disk (`file://` via `data/packs_bundle.js`).
4. **Content Data Layer (`data/manifest.json`, `data/pack1..11*.json`)**:
   - 11 modular content packs containing 45 chapters (272,700+ characters), 18 full-mark CBT mocks (including all 15 WBPRMS 85-mark Panchayat mocks), 1,750 unique bilingual questions, 12 descriptive models, and 500 vocabulary entries.

## 2. Architecture Decision Records (ADRs)
- **ADR-001 (Zero-Backend Static PWA):** Eliminates server hosting costs, backend database downtime, and PII breach surface. Aspirants in rural Bengal with intermittent 4G connectivity can practise completely offline.
- **ADR-002 (Dual-Mode Loader — `manifest.json` + `packs_bundle.js`):** Supports clean HTTP fetch on GitHub Pages while preserving double-click `file://` usability where browser CORS blocks `fetch()`.
- **ADR-003 (DOM-Allowlist Sanitizer over Raw `innerHTML`):** Custom pack uploads introduce untrusted HTML risk. `DOMParser`-based allowlist sanitization strips active content (`<script>`, `<iframe>`, `on*`, `<svg>`) while preserving educational tables and formatting.
- **ADR-004 (Versioned `localStorage` State with Migration):** Introducing `STATE_SCHEMA_VERSION = 2` and `migrateUserState()` guarantees backward compatibility with v6/v7 user histories without data loss.
- **ADR-005 (Zero-Dependency Python Verification Suite):** Uses Python 3 standard library (`unittest`, `html.parser`, `json`, `re`) so CI gates run identically on GitHub Actions and local developer machines without npm supply-chain exposure.
