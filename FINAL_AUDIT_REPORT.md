# Independent Production Software Audit Report — Dishari Bangla Pro (v9.1.0)

**Audit Date:** 2026-12-30  
**Scope:** Full 16-domain review of `dishari-bangla-pro` (`index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `data/pack1..11*.json`, `tests/run_suite.py`, `.github/workflows/ci.yml`, `docs/*`).

## 1. Automated Verification Evidence
- **Test Runner Executed:** `python3 tests/run_suite.py`
- **Actual Result:** **36 / 36 automated tests PASSED** (0 failures, 0 errors).
- **Verified Content Totals:** 11 packs | 45 chapters (272,739+ chars) | 18 full mocks (15/15 WBPRMS Panchayat mocks) | 1,750 unique bilingual questions (0 duplicates).

## 2. Defects Identified & Fixed During Audit
| ID | Severity | Finding | Resolution |
|---|---|---|---|
| **SEC-01** | Critical | Unsanitized `.innerHTML` rendering of `note.content` and `d.modelAnswer` created Stored XSS risk via custom pack import. | Added `sanitizeHtml()` DOMParser allowlist sanitizer; enforced on all rich HTML paths. |
| **SEC-02** | High | Missing CSP header, missing import schema/size validation, and prototype pollution risk on `JSON.parse()`. | Added strict CSP meta tag, `stripUnsafeKeys()`, `validatePackSchema()`, `validateBackupSchema()`, and 2 MB cap. |
| **BUG-01** | Medium | Sentence Improvement questions containing `<u>...</u>` rendered literal tag text because `esc()` escaped them. | Implemented `renderSafeInlineText()` restoring only safe `<u>` and `<code>` after full escaping. |
| **BUG-02** | Medium | Unescaped `<1 mg/L` in `pack2` note HTML (`p2_note_02`). | Replaced with valid HTML entity `&lt;1 mg/L` and rebuilt `packs_bundle.js`. |
| **REL-01** | High | Export backup had no Restore/Import button, no `URL.revokeObjectURL()` cleanup, no state schema version, and no global error boundary. | Added `importProgressInput`, `migrateUserState()` (v2), `URL.revokeObjectURL()`, `clearCustomPacksBtn`, and global error boundary banner. |
| **PWA-01** | High | Missing `sw.js`, `manifest.webmanifest`, SVG icons, and live online/offline status pill. | Added full PWA assets, versioned Service Worker, and live network status indicator. |
| **DATA-01** | High | 22 shuffled questions contained stale hardcoded Option A/B/C/D references inside explanations. | Rewrote all 22 explanations (+ synced miniQuiz) to cite exact answers directly; added automated regex regression test. |
| **PERF-01** | High | HTTPS visits loaded both `packs_bundle.js` (4.07 MB) and all 11 individual JSONs (~4.6 MB). | Added `PB_BUNDLED_FILENAMES` diff check in `loadAllPacks()` to eliminate 11 redundant fetches on HTTPS. |
| **UX-01** | Medium | 85-question scorecard `#resultOverlay` (`position: fixed`) could clip on multi-page print; active CBT lacked refresh protection. | Added `body.result-open` multi-page print CSS, CBT `sessionStorage` auto-save/resume, and `beforeunload` guard. |
| **UX-02** | Low | Custom pack re-upload pushed duplicate entries; `icon-192/512.png` had white outer corners; `copyDesc` lacked non-HTTPS fallback. | Added `packId` upsert + quota check, transparent rounded PNG corners, and `fallbackCopyText()` for `file://`. |
| **A11Y-01** | High | Missing skip-link, `:focus-visible`, `prefers-reduced-motion`, ARIA dialog/live/expanded attributes, and keyboard support on `#brandHome`. | Implemented full WCAG 2.2 AA accessibility controls in HTML, CSS, and JS. |

## 3. Accepted Low Risks & Honest Environment Limitations
1. **No Live Browser E2E Execution in Sandbox:** Node.js/Playwright/Chromium are not installed in this Python-only build sandbox (`node: not found`). All 36 automated static HTML/DOM/JS/CSS/Data/PWA/PNG verification tests ran and passed completely via `tests/run_suite.py`, but interactive browser E2E testing on live Chrome/Firefox/Safari must be run after unzipping or deploying.
2. **CSP `style-src 'unsafe-inline'`:** Retained temporarily for existing inline `style="..."` attributes; `script-src 'self'` strictly prevents script injection.
3. **Deployment Status:** Not deployed to an external server from this sandbox (no network egress/credentials). Production deployment bundle and GitHub Actions CI workflow are packaged and ready to push.

## 4. Production Readiness Verdict
- **Critical / High Open Findings:** 0
- **Status:** **Ready for Static HTTPS / GitHub Pages / PWA Staging Deployment**, subject to live browser smoke-check on target mobile/desktop browsers.
