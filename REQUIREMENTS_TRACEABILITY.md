# Requirements Traceability Matrix (RTM)

| Req ID | Requirement Description | Implementation Location | Automated Test | Status |
|---|---|---|---|---|
| **REQ-01** | 11 integrated content packs with 1,750 unique bilingual Qs & 0 duplicates | `data/manifest.json`, `data/pack1..11*.json` | `Test01DataIntegrity.test_unique_questions_zero_duplicates` | Implemented and verified |
| **REQ-02** | All 15 WBPRMS Panchayat mocks exact 85 Qs, 90 min, -0.25 negative | `data/pack1,2,6..11*.json`, `app.js` | `Test01DataIntegrity.test_all_15_panchayat_mocks_exact_85_marks` | Implemented and verified |
| **REQ-03** | Offline `file://` bundle parity with HTTP `manifest.json` | `data/packs_bundle.js`, `app.js:loadAllPacks` | `Test01DataIntegrity.test_offline_bundle_parity_with_json_packs` | Implemented and verified |
| **REQ-04** | Stored/DOM XSS prevention on rich notes & custom pack imports | `app.js:sanitizeHtml`, `index.html` (CSP) | `Test03SecurityControls.test_dom_sanitizer_and_rich_html_hardening` | Implemented and verified |
| **REQ-05** | Safe inline `<u>` & `<code>` rendering in Sentence Improvement Qs | `app.js:renderSafeInlineText` | `Test03SecurityControls.test_safe_inline_question_renderer` | Implemented and verified |
| **REQ-06** | Prototype pollution & schema validation on JSON imports | `app.js:stripUnsafeKeys`, `validatePackSchema` | `Test03SecurityControls.test_prototype_pollution_and_schema_validation_guards` | Implemented and verified |
| **REQ-07** | Full Backup Export + Restore Import + v2 State Migration | `app.js:migrateUserState`, `importProgressInput` | `Test06JSStructureAndMigrationContract` | Implemented and verified |
| **REQ-08** | PWA Service Worker, Web Manifest & SVG icons for offline mode | `sw.js`, `manifest.webmanifest`, `assets/*.svg` | `Test05PWAAndOfflineReadiness` | Implemented and verified |
| **REQ-09** | WCAG 2.2 AA skip-link, `:focus-visible`, ARIA landmarks, reduced motion | `index.html`, `styles.css`, `app.js` | `Test04AccessibilityAndResponsiveCSS` | Implemented and verified |
| **REQ-10** | Live browser E2E testing across real Android/iOS/Desktop browsers | Browser runtime | *Blocked (no headless browser/Node in sandbox)* | Implemented but not E2E browser-tested |
