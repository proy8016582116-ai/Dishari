# Threat Model (STRIDE) & Security Issue Register — Dishari Bangla Pro (v9.0.0)

## 1. Assets & Trust Boundaries
- **Assets:** User study progress (`localStorage` key `pb_pro_v6_state`), custom imported JSON packs (`pb_pro_v6_custom_packs`), and integrity of educational exam content.
- **Trust Boundary 1 (Bundled Content -> Browser DOM):** First-party content packs shipped inside `data/`.
- **Trust Boundary 2 (User-Uploaded JSON File -> `localStorage` -> DOM):** Untrusted external JSON packs or backup files uploaded via `packFileInput` or `importProgressInput`.

## 2. STRIDE Analysis
| Threat | Scenario | Mitigation Implemented | Status |
|---|---|---|---|
| **Tampering / XSS (S/T)** | Malicious external JSON pack injects `<script>` or `<img onerror=...>` into `note.content` or `modelAnswer`. | `sanitizeHtml()` DOMParser allowlist applied on all rich-HTML render paths + strict CSP `script-src 'self'` + zero inline event handlers. | Mitigated & Verified |
| **Tampering / Prototype Pollution (T)** | Imported JSON contains `__proto__`, `constructor`, or `prototype` keys. | Recursive `stripUnsafeKeys()` strips dangerous keys before state merge or storage. | Mitigated & Verified |
| **Denial of Service (D)** | Oversized JSON file exhausts browser `localStorage` quota (~5 MB). | `MAX_IMPORT_BYTES = 2 MB` check on import + `try/catch` quota warning in `saveUserState()` + `clearCustomPacksBtn` recovery control. | Mitigated & Verified |
| **Information Disclosure (I)** | Referrer leakage or external telemetry tracking user exam activity. | Zero third-party analytics/trackers, `<meta name="referrer" content="no-referrer">`, all user progress stays strictly local. | Mitigated & Verified |

## 3. Security Issue Register (Audit History)
- **SEC-01 (CRITICAL — Resolved in v9.0.0):** Unsanitized `note.content` and `d.modelAnswer` inserted via `.innerHTML` could allow Stored XSS via custom JSON pack import. *Fix:* Implemented `sanitizeHtml()` DOM allowlist sanitizer and enforced it on both render sites.
- **SEC-02 (HIGH — Resolved in v9.0.0):** Missing Content Security Policy (`CSP`), missing import schema validation, and prototype pollution risk on `JSON.parse()`. *Fix:* Added strict CSP meta tag, `stripUnsafeKeys()`, `validatePackSchema()`, `validateBackupSchema()`, and 2 MB upload cap.
- **SEC-03 (LOW — Accepted Risk):** `style-src 'self' 'unsafe-inline'` is currently permitted in CSP due to existing inline `style="..."` layout attributes in `index.html`/`app.js`. *Mitigation:* `script-src 'self'` strictly blocks all inline JavaScript execution; refactoring inline styles to CSS utility classes is logged for v8.1.
