# Changelog — Dishari Bangla Pro

## [9.1.0] — 2026-12-30 (Interactive Bug Fixes & 60 FPS Performance Polish)
### Bug Fixes (Tabs, Buttons & State)
- **Notes Reader & Mini-Quiz:** Persisted `noteFontPx` (13–22 px) in `localStorage`, switched `A-`/`A+` to zero-rebuild CSS variable update (`--note-fs`), updated mini-quiz clicks in-place on a single card (`#mq-card-<id>`) with `seenIds`/`wrongIds` sync, and ensured `UI.activeNoteId` stays synced with filtered lists.
- **Mobile Table Overflow (45/45 Chapters):** Wrapped every `<table>` in a scrollable `.table-wrap` container inside `sanitizeHtml()` so wide tables never break mobile layout.
- **Custom Mock Subject Fallback & Completed Notes Count:** Prevented blank `cbSubject` value after removing custom packs (falls back to `'ALL'`), and counted only valid existing notes in `completedNotes` KPI counters.
- **Scorecard Filter & Language Switch:** Remembered `UI.resFilter` when toggling language (`বাং+EN`/`বাংলা`/`EN`), split `#resQuestionsHost` for instant filter switching, and persisted `UI.descTab` with `aria-selected` tab semantics.
- **Android Back Button & Overlay Scroll Lock:** Added `history.pushState` / `popstate` support so Back closes the drawer/result overlay or returns to previous tab instead of exiting; locked background scroll with `body.overlay-open`.
- **Unbiased Shuffling, Dynamic Button Safety & Clean Pre-Load HTML:** Replaced biased `.sort(() => Math.random() - 0.5)` with Fisher-Yates `shuffleArray()`, added `type="button"` to all buttons, used `.closest()` for dynamically rendered button clicks, ignored benign `ResizeObserver loop` errors, and replaced stale pre-load counters (`610`, `21`, `3`, `6`, `5`, `v6.0`) in `index.html`.

### Performance & Smoothness
- Precomputed `_searchText` indexes (Notes 272k+ chars, 1,750 Questions, 500 Vocab rows), `DB.noteMap`, `DB.subjectCounts`, `DB.sortedSubjects`, `DB.panchayatMocks`, `DB.panchayatNotes`, and cached `sanitizeHtml()` output via `SANITIZE_CACHE`.
- Added `120ms`/`100ms` search debouncing, cached QBank subject chips, lazy Descriptive/Vocab sub-tab rendering, surgical CBT option/clear updates (eliminating scroll-to-top jump on option click!), `defer` script loading, `visibilitychange` pausing for countdown & ticker, `touch-action: manipulation`, `overscroll-behavior: contain`, `content-visibility: auto`, and GPU-only `translate3d` marquee animations.
- Bumped Service Worker cache to `dishari-bangla-v9.1.0` and expanded automated suite to **36 / 36 passing tests**.

## [9.0.0] — 2026-12-30 (দিশারী বাংলা / Dishari Bangla — Bulletproof PWA & Deep Audit Release)
### Brand Identity
- Rebranded application to **দিশারী বাংলা (Dishari Bangla)** with new vector & HarfBuzz-shaped Bengali PNG launcher icons (`দি · DISHARI PRO`), desktop (`1280×720`) and mobile (`540×960`) PWABuilder screenshots, and PWA app shortcuts (`#panchayat`, `#notes`). Preserved `STORAGE_KEY` (`pb_pro_v6_state`) for 100% lossless migration of existing user progress.

### Critical & Functional Bug Fixes
- **Service Worker Offline Safety (`sw.js`):** Eliminated potential `undefined` Response `TypeError` on offline uncached fetches by adding guaranteed `offlineFallbackResponse()`; separated `CORE_SHELL_ASSETS` from `LARGE_OFFLINE_ASSETS` (`packs_bundle.js`) so slow mobile networks never abort Service Worker installation.
- **Notes TOC Filter & Active Highlight (`renderNotesView`):** Fixed active note resolution order before TOC rendering and ensured empty search queries clear the reader cleanly instead of displaying stale chapters.
- **Panchayat Drills Completeness:** Enabled multi-keyword subject matching (`Accounting,Interview`, `Computer,Office Procedure`) so Accounts/Interview and Computer/RTI drills include all relevant questions.
- **CBT Navigation, Empty States & Progress Sync:** Added `saveCBTSession()` on Prev/Next navigation, auto scroll-to-top (`#cbtMainArea`) on question change, friendly empty states in Scorecard filters & Vocab search, `Escape` closing `#resultOverlay`, bidirectional `seenIds`/`wrongIds` sync in Daily PYQ & QBank, and full session/UI cleanup on Reset.
- **Automated Verification:** Expanded `tests/run_suite.py` to **30 / 30 verified tests**.

## [8.1.0] — 2026-12-30 (Deep Audit Remediation & Zero-Defect Polish Release)
### Fixed & Improved
- **Content Accuracy (22 Questions Fixed):** Removed all stale hardcoded Option A/B/C/D references from `expBn`/`expEn` explanations across Packs 1–11 (including synced `miniQuiz` in `pack3`) so explanations match shuffled options 100% accurately.
- **Performance (>50% Network Reduction on HTTPS):** Re-architected `loadAllPacks()` to use `window.PB_BUNDLED_PACKS` + `window.PB_BUNDLED_FILENAMES` and fetch only incremental extra packs listed in `manifest.json`, eliminating 11 redundant JSON downloads (~4.6 MB saved per initial HTTPS load).
- **Multi-Page Scorecard Print/PDF Fix:** Added `body.result-open` print rules (`position: static; overflow: visible; break-inside: avoid`) so all 85 questions and explanations print cleanly across pages without truncation.
- **CBT Auto-Save & Refresh Protection:** Added `sessionStorage` auto-save (`pb_pro_v8_active_cbt`), `beforeunload` warning during active CBT exams, and automatic resume prompt on accidental page reload.
- **Custom Pack Upsert & Quota Guard:** Uploading a custom JSON pack with an existing `packId` now replaces the previous copy instead of duplicating `localStorage`, with explicit `QuotaExceededError` feedback.
- **True Transparent PNG Icons & Offline Copy Fallback:** Applied anti-aliased transparent rounded corners to `icon-192.png` and `icon-512.png` (keeping `icon-maskable-512.png` and `apple-touch-icon.png` full-bleed opaque), added `textarea + execCommand` clipboard fallback for `file://` offline usage, bumped `sw.js` to `pb-pro-v9.0.0`, and expanded automated test suite to 26/26 verified checks.

## [8.0.1] — 2026-12-30 (PWABuilder / Android APK Polish Release)
### Added & Updated
- Generated HarfBuzz-shaped Bengali launcher PNG icons (`assets/icon-192.png`, `assets/icon-512.png`, `assets/icon-maskable-512.png`, `assets/apple-touch-icon.png`) for PWABuilder, Android APK/TWA packaging, and iOS Home Screen compatibility.
- Updated `manifest.webmanifest` (`id`, `dir`, `display_override`, PNG `any` + `maskable` entries), `index.html` (`apple-touch-icon` & PNG icon links), and `sw.js` (`pb-pro-v8.0.1`).
- Expanded `tests/run_suite.py` to 21 automated tests verifying PNG binary headers and exact pixel dimensions, and synchronized `docs/FINAL_AUDIT_REPORT.md` to 21 / 21 verified tests.

## [8.0.0] — 2026-12-30 (Production PWA & Security Hardening Release)
### Security
- Added strict Content-Security-Policy (`script-src 'self'`, `object-src 'none'`, `base-uri 'self'`) and `Referrer-Policy: no-referrer`.
- Implemented DOMParser allowlist sanitizer `sanitizeHtml()` protecting `note.content` and `d.modelAnswer` against Stored/DOM XSS.
- Added recursive prototype-pollution sanitizer `stripUnsafeKeys()`, strict JSON schema validators (`validatePackSchema`, `validateBackupSchema`), and 2 MB upload limit.

### Reliability, Data & PWA
- Added production Service Worker (`sw.js` — cache `pb-pro-v9.0.0`), `manifest.webmanifest`, and custom SVG icons (`assets/icon-192.svg`, `icon-512.svg`, `favicon.svg`).
- Added live Online/Offline indicator pill (`#netStatusBadge`) and global runtime error boundary (`#globalErrorBanner`).
- Added `STATE_SCHEMA_VERSION = 2` with lossless `migrateUserState()`, **Restore Backup JSON** (`importProgressInput`), **Clear Custom Packs** (`clearCustomPacksBtn`), and `URL.revokeObjectURL()` cleanup.
- Fixed Sentence Improvement inline `<u>`/`<code>` rendering via `renderSafeInlineText()` and fixed unescaped `<1 mg/L` in `pack2`.

### Accessibility & QA
- Added WCAG 2.2 AA skip-link, `:focus-visible` outlines, `@media (prefers-reduced-motion: reduce)`, ARIA dialog/live/expanded attributes, and keyboard activation on `#brandHome`.
- Added 17-test automated verification suite (`tests/run_suite.py`), GitHub Actions CI workflow (`.github/workflows/ci.yml`), and enterprise documentation (`docs/`).

## [7.0.0] — 2026-12-30
- Completed all 15 WBPRMS Gram Panchayat 85-mark CBT mocks across Packs 1–11 (1,750 unique bilingual questions, 45 textbook chapters).
