# দিশারী বাংলা (Dishari Bangla) — Production PWA Edition (v9.1.0)

An offline-first, bilingual (Bengali + English) CBT mock test and textbook study platform built for West Bengal government recruitment examinations — featuring the complete **15/15 WBPRMS Gram Panchayat (85-Mark) Mock Series**, **45 deep textbook chapters (2,72,700+ characters)**, **1,750 verified unique questions**, **12 descriptive writing models**, and **500 vocabulary entries**.

## Quick Start
- **Offline (Zero Setup):** Unzip the release archive and double-click `index.html` in any modern browser. All 11 packs load instantly via `data/packs_bundle.js`.
- **Local HTTP / PWA Testing:**
  ```bash
  cd dishari-bangla-pro
  python3 -m http.server 8080
  # Open http://localhost:8080
  ```
- **Run Automated Verification Suite:**
  ```bash
  python3 tests/run_suite.py
  ```

## Project Structure
- `index.html`, `styles.css`, `app.js` — Hardened SPA shell, design system, and CBT exam engine
- `sw.js`, `manifest.webmanifest`, `assets/*.png`, `assets/*.svg` — Offline-first PWA Service Worker, web manifest, and vector icons
- `data/manifest.json`, `data/pack1..11*.json`, `data/packs_bundle.js` — 11 verified bilingual content packs
- `tests/run_suite.py` — Automated QA, security, accessibility, PWA, and data-integrity test suite
- `.github/workflows/ci.yml` — Automated CI quality gate for GitHub Actions
- `docs/` — Architecture & ADRs, STRIDE Threat Model, Security & Privacy Governance, Operational Runbooks, Requirements Traceability Matrix, Compatibility Matrix, and Final Audit Report

## Key Features
- **Full-Screen CBT Engine:** Live countdown timer, section switcher, question palette (Answered / Marked / Unanswered), `-0.25` negative marking, printable scorecard, and instant wrong-question re-test.
- **Security & Privacy by Design:** Zero PII collection, strict CSP, DOM-allowlist HTML sanitizer (`sanitizeHtml`), prototype-pollution protection, and validated backup export/restore.
- **WCAG 2.2 AA Accessibility:** Keyboard navigation, skip-link, `:focus-visible`, ARIA landmarks/live regions, dark/light themes, and reduced-motion support.
