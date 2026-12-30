# Security & Privacy Governance — Dishari Bangla Pro (v9.0.0)

## 1. Security Controls (OWASP ASVS Alignment)
- **Content Security Policy:** `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';`
- **Zero Inline Scripts / Event Handlers:** Verified automatically by `Test02HTMLAndDOMIntegrity.test_zero_inline_event_handlers_csp_ready`.
- **XSS Prevention:** Plain text uses `esc()`, inline question underlines use `renderSafeInlineText()`, and rich textbook notes use `sanitizeHtml()` allowlist filtering.
- **Supply Chain Hygiene:** Zero runtime npm dependencies; zero external JavaScript CDNs; only optional Google Fonts (`Hind Siliguri`) with local system font fallback offline.

## 2. Privacy by Design
- **Data Minimization:** The application collects **zero Personally Identifiable Information (PII)**—no name, phone number, email, Aadhaar, login password, or IP tracking is collected or transmitted to any server.
- **Local-First Storage:** Study progress, bookmarks, and mock history reside exclusively in the user's browser `localStorage`.
- **User Controls:** Users can export their full JSON backup (`exportProgressBtn`), restore a backup (`importProgressInput`), remove custom uploaded packs (`clearCustomPacksBtn`), or erase all local progress (`resetProgressBtn`) at any time.
