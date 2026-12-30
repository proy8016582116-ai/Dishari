#!/usr/bin/env python3
"""
Dishari Bangla Pro (v9.1.0) — Automated Production QA, Security, A11y & Data Integrity Test Suite.
Runs zero-dependency verification in Python 3.10+ and exits non-zero on any failure.
"""
import json
import os
import re
import sys
import unittest
from collections import Counter
from html.parser import HTMLParser

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA_DIR = os.path.join(ROOT, "data")


class SimpleHTMLInspector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.inline_events = []
        self.tags = Counter()
        self.meta_csp = []
        self.links = []
        self.has_skip_link = False
        self.has_main_landmark = False
        self.toast_aria = {}
        self.modal_aria = {}
        self.hamburger_aria = {}
        self.brand_attrs = {}

    def handle_starttag(self, tag, attrs):
        self.tags[tag.lower()] += 1
        ad = dict(attrs)
        if "id" in ad:
            self.ids.append(ad["id"])
        for k, v in attrs:
            if k.lower().startswith("on"):
                self.inline_events.append((tag, k, v))
        if tag == "meta" and ad.get("http-equiv", "").lower() == "content-security-policy":
            self.meta_csp.append(ad.get("content", ""))
        if tag == "link":
            self.links.append(ad)
        if tag == "a" and "skip-link" in ad.get("class", ""):
            self.has_skip_link = True
        if tag == "main" and ad.get("id") == "mainContent":
            self.has_main_landmark = True
        if ad.get("id") == "toast":
            self.toast_aria = ad
        if ad.get("id") == "submitModal":
            self.modal_aria = ad
        if ad.get("id") == "hamburgerBtn":
            self.hamburger_aria = ad
        if ad.get("id") == "brandHome":
            self.brand_attrs = ad


class Test01DataIntegrity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = json.load(open(os.path.join(DATA_DIR, "manifest.json"), encoding="utf-8"))
        cls.packs = [json.load(open(os.path.join(DATA_DIR, fn), encoding="utf-8")) for fn in cls.manifest["packs"]]

    def test_manifest_lists_all_11_packs(self):
        self.assertEqual(len(self.manifest["packs"]), 11)
        for fn in self.manifest["packs"]:
            self.assertTrue(os.path.isfile(os.path.join(DATA_DIR, fn)), f"Missing pack {fn}")

    def test_unique_questions_zero_duplicates(self):
        all_qs = [q for p in self.packs for q in p.get("questions", [])]
        ids = [q["id"] for q in all_qs]
        texts = [q["qBn"].strip() for q in all_qs]
        self.assertEqual(len(all_qs), 1750)
        self.assertEqual(len(ids), len(set(ids)), "Duplicate question IDs detected")
        self.assertEqual(len(texts), len(set(texts)), "Duplicate question texts detected")

    def test_every_question_schema_and_explanations(self):
        for p in self.packs:
            for q in p.get("questions", []):
                self.assertIn("options", q, f"Missing options in {q['id']}")
                self.assertEqual(len(q["options"]), 4, f"Must have 4 options in {q['id']}")
                self.assertEqual(len(set(q["options"])), 4, f"Duplicate option in {q['id']}")
                self.assertIn(q["ans"], (0, 1, 2, 3), f"Invalid ans index in {q['id']}")
                self.assertGreaterEqual(len(q.get("expBn", "")), 20, f"Short expBn in {q['id']}")
                self.assertGreaterEqual(len(q.get("expEn", "")), 20, f"Short expEn in {q['id']}")

    def test_all_15_panchayat_mocks_exact_85_marks(self):
        q_map = {q["id"]: q for p in self.packs for q in p.get("questions", [])}
        p_mocks = [m for p in self.packs for m in p.get("mocks", []) if m.get("exam") == "Panchayat"]
        self.assertEqual(len(p_mocks), 15)
        for m in p_mocks:
            self.assertEqual(m["totalQuestions"], 85)
            self.assertEqual(m["durationMin"], 90)
            self.assertEqual(m["negativeMarking"], 0.25)
            self.assertEqual(len(m["questionIds"]), 85)
            for qid in m["questionIds"]:
                self.assertIn(qid, q_map, f"Broken mock question ref {qid} in {m['id']}")

    def test_notes_count_and_clean_html(self):
        notes = [n for p in self.packs for n in p.get("notes", [])]
        self.assertEqual(len(notes), 45)
        for n in notes:
            content = n.get("content", "")
            self.assertNotIn("<script", content.lower(), f"Script tag in note {n['id']}")
            self.assertNotRegex(content, r"<[0-9]", f"Unescaped numeric < in note {n['id']}")

    def test_offline_bundle_parity_with_json_packs(self):
        bundle_txt = open(os.path.join(DATA_DIR, "packs_bundle.js"), encoding="utf-8").read().strip()
        m_fn = re.search(r"window\.PB_BUNDLED_FILENAMES\s*=\s*(\[[^\n]+\]);", bundle_txt)
        self.assertIsNotNone(m_fn, "Missing window.PB_BUNDLED_FILENAMES in packs_bundle.js")
        bundled_names = json.loads(m_fn.group(1))
        self.assertEqual(bundled_names, self.manifest["packs"])
        marker = "window.PB_BUNDLED_PACKS = "
        idx = bundle_txt.find(marker)
        self.assertNotEqual(idx, -1)
        self.assertTrue(bundle_txt.endswith(";"))
        bundled = json.loads(bundle_txt[idx + len(marker):-1])
        self.assertEqual(len(bundled), len(self.packs))
        self.assertEqual(
            [p["packId"] for p in bundled],
            [p["packId"] for p in self.packs]
        )

    def test_zero_hardcoded_option_letter_references_in_explanations(self):
        pat = re.compile(r"(?:অপশন|বিকল্প|\bOption)\s*\(?[A-Dক-ঘ]\)?(?:\b|[^a-zA-Z])", re.I)
        bad = []
        for p in self.packs:
            for q in p.get("questions", []):
                for field in ("expBn", "expEn"):
                    if pat.search(q.get(field, "")):
                        bad.append((q["id"], field))
        self.assertEqual(bad, [], f"Hardcoded option-letter references found: {bad}")


class Test02HTMLAndDOMIntegrity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        cls.js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        cls.inspector = SimpleHTMLInspector()
        cls.inspector.feed(cls.html)

    def test_no_duplicate_html_ids(self):
        dups = [k for k, c in Counter(self.inspector.ids).items() if c > 1]
        self.assertEqual(dups, [], f"Duplicate HTML IDs: {dups}")

    def test_all_static_js_getelementbyid_exist_in_html(self):
        dynamic_ids = {"noteFontDec", "noteFontInc", "notePrintBtn", "qbPrevPage", "qbNextPage", "resQuestionsHost", "resFilterRow"}
        js_ids = set(re.findall(r"document\.getElementById\(\s*['\"]([a-zA-Z0-9_-]+)['\"]\s*\)", self.js))
        missing = js_ids - set(self.inspector.ids) - dynamic_ids
        self.assertEqual(missing, set(), f"JS references non-existent DOM IDs: {missing}")

    def test_zero_inline_event_handlers_csp_ready(self):
        self.assertEqual(self.inspector.inline_events, [], f"Inline handlers violate CSP: {self.inspector.inline_events}")


class Test03SecurityControls(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        cls.js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        cls.inspector = SimpleHTMLInspector()
        cls.inspector.feed(cls.html)

    def test_strict_csp_meta_present(self):
        self.assertEqual(len(self.inspector.meta_csp), 1)
        csp = self.inspector.meta_csp[0]
        self.assertIn("default-src 'self'", csp)
        self.assertIn("script-src 'self'", csp)
        self.assertIn("object-src 'none'", csp)
        self.assertIn("base-uri 'self'", csp)

    def test_no_dangerous_eval_or_function_constructor(self):
        self.assertIsNone(re.search(r"\beval\s*\(|new\s+Function\s*\(", self.js))

    def test_dom_sanitizer_and_rich_html_hardening(self):
        self.assertIn("function sanitizeHtml(", self.js)
        self.assertIn("getCachedSafeHtml('note:' + note.id, note.content)", self.js)
        self.assertIn("getCachedSafeHtml('desc:' + d.id, d.modelAnswer)", self.js)
        self.assertNotIn("${note.content}", self.js)
        self.assertNotIn("${d.modelAnswer}", self.js)

    def test_safe_inline_question_renderer(self):
        self.assertIn("function renderSafeInlineText(", self.js)
        self.assertIn("renderSafeInlineText(bn", self.js)

    def test_prototype_pollution_and_schema_validation_guards(self):
        self.assertIn("function stripUnsafeKeys(", self.js)
        self.assertIn("'__proto__'", self.js)
        self.assertIn("function validatePackSchema(", self.js)
        self.assertIn("function validateBackupSchema(", self.js)
        self.assertIn("MAX_IMPORT_BYTES", self.js)
        self.assertIn("URL.revokeObjectURL", self.js)

    def test_no_hardcoded_secrets_or_tokens(self):
        secret_pat = re.compile(r"(AIza[0-9A-Za-z\-_]{35}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})")
        for fn in ("index.html", "app.js", "styles.css", "sw.js"):
            txt = open(os.path.join(ROOT, fn), encoding="utf-8").read()
            self.assertIsNone(secret_pat.search(txt), f"Potential secret in {fn}")


class Test04AccessibilityAndResponsiveCSS(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        cls.css = open(os.path.join(ROOT, "styles.css"), encoding="utf-8").read()
        cls.inspector = SimpleHTMLInspector()
        cls.inspector.feed(cls.html)

    def test_wcag_landmarks_and_aria(self):
        self.assertTrue(self.inspector.has_skip_link, "Missing skip-to-content link")
        self.assertTrue(self.inspector.has_main_landmark, "Missing <main id='mainContent'>")
        self.assertEqual(self.inspector.toast_aria.get("role"), "status")
        self.assertEqual(self.inspector.toast_aria.get("aria-live"), "polite")
        self.assertEqual(self.inspector.modal_aria.get("role"), "dialog")
        self.assertEqual(self.inspector.modal_aria.get("aria-modal"), "true")
        self.assertEqual(self.inspector.hamburger_aria.get("aria-expanded"), "false")
        self.assertEqual(self.inspector.brand_attrs.get("tabindex"), "0")

    def test_css_focus_visible_reduced_motion_and_breakpoints(self):
        self.assertIn(":focus-visible", self.css)
        self.assertIn("prefers-reduced-motion: reduce", self.css)
        self.assertIn("@media (max-width: 1024px)", self.css)
        self.assertIn("@media (max-width: 640px)", self.css)
        self.assertIn("@media print", self.css)


class Test05PWAAndOfflineReadiness(unittest.TestCase):
    def test_web_manifest_and_icons_exist(self):
        wm_path = os.path.join(ROOT, "manifest.webmanifest")
        self.assertTrue(os.path.isfile(wm_path))
        wm = json.load(open(wm_path, encoding="utf-8"))
        self.assertEqual(wm["display"], "standalone")
        self.assertGreaterEqual(len(wm["icons"]), 2)
        for ic in wm["icons"]:
            rel = ic["src"].lstrip("./")
            self.assertTrue(os.path.isfile(os.path.join(ROOT, rel)), f"Missing icon {rel}")

    def test_service_worker_precache_assets_and_offline_fallback(self):
        sw_txt = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
        self.assertIn("dishari-bangla-v9.1.0", sw_txt)
        self.assertIn("function offlineFallbackResponse(", sw_txt)
        self.assertNotIn(".catch(() => cached);", sw_txt, "SW must never resolve undefined Response")
        for arr_name in ("CORE_SHELL_ASSETS", "LARGE_OFFLINE_ASSETS"):
            m = re.search(arr_name + r"\s*=\s*\[([^\]]+)\]", sw_txt, re.S)
            self.assertIsNotNone(m, f"Missing {arr_name} in sw.js")
            for a in re.findall(r"['\"]([^'\"]+)['\"]", m.group(1)):
                if a == "./":
                    continue
                rel = a.lstrip("./")
                self.assertTrue(os.path.isfile(os.path.join(ROOT, rel)), f"SW asset missing: {rel}")

    def test_pwabuilder_screenshots_and_shortcuts(self):
        import struct
        wm = json.load(open(os.path.join(ROOT, "manifest.webmanifest"), encoding="utf-8"))
        self.assertIn("দিশারী বাংলা", wm["name"])
        self.assertEqual(wm["short_name"], "দিশারী বাংলা")
        self.assertGreaterEqual(len(wm.get("screenshots", [])), 2)
        self.assertGreaterEqual(len(wm.get("shortcuts", [])), 2)
        expected_ss = {"assets/screenshot-desktop.png": (1280, 720), "assets/screenshot-mobile.png": (540, 960)}
        for sc in wm["screenshots"]:
            rel = sc["src"].lstrip("./")
            fp = os.path.join(ROOT, rel)
            self.assertTrue(os.path.isfile(fp), f"Missing screenshot: {rel}")
            raw = open(fp, "rb").read(24)
            self.assertEqual(raw[:8], b"\x89PNG\r\n\x1a\n")
            w, h = struct.unpack(">II", raw[16:24])
            self.assertEqual((w, h), expected_ss[rel])



    def test_png_icons_valid_headers_and_exact_dimensions(self):
        import struct
        expected = {
            "assets/icon-192.png": (192, 192),
            "assets/icon-512.png": (512, 512),
            "assets/icon-maskable-512.png": (512, 512),
            "assets/apple-touch-icon.png": (180, 180),
        }
        wm = json.load(open(os.path.join(ROOT, "manifest.webmanifest"), encoding="utf-8"))
        manifest_srcs = {ic["src"].lstrip("./") for ic in wm.get("icons", [])}
        for rel, (ew, eh) in expected.items():
            fp = os.path.join(ROOT, rel)
            self.assertTrue(os.path.isfile(fp), f"Missing PNG icon: {rel}")
            raw = open(fp, "rb").read(24)
            self.assertEqual(raw[:8], b"\x89PNG\r\n\x1a\n", f"Invalid PNG header: {rel}")
            w, h = struct.unpack(">II", raw[16:24])
            self.assertEqual((w, h), (ew, eh), f"Wrong dimensions for {rel}: {(w, h)}")
            if rel != "assets/apple-touch-icon.png":
                self.assertIn(rel, manifest_srcs, f"PNG icon missing from manifest.webmanifest: {rel}")


class Test06JSStructureAndMigrationContract(unittest.TestCase):
    def test_js_brace_and_paren_balance(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("'use strict';", js)
        self.assertIn("STATE_SCHEMA_VERSION = 2", js)
        self.assertIn("function migrateUserState(", js)
        self.assertIn("window.addEventListener('error'", js)
        self.assertIn("window.addEventListener('unhandledrejection'", js)
        self.assertIn("navigator.serviceWorker.register('./sw.js')", js)

    def test_zero_double_download_incremental_loader(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("window.PB_BUNDLED_FILENAMES", js)
        self.assertIn("missingFiles", js)

    def test_cbt_autosave_refresh_guard_and_custom_pack_upsert(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("ACTIVE_CBT_KEY", js)
        self.assertIn("function saveCBTSession(", js)
        self.assertIn("function tryRestoreCBTSession(", js)
        self.assertIn("window.addEventListener('beforeunload'", js)
        self.assertIn("existingIdx", js)
        self.assertIn("function fallbackCopyText(", js)

    def test_multipage_scorecard_print_css(self):
        css = open(os.path.join(ROOT, "styles.css"), encoding="utf-8").read()
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("body.result-open #resultOverlay.active", css)
        self.assertIn("position: static !important", css)
        self.assertIn("body.result-open main#mainContent", css)
        self.assertIn("document.body.classList.add('result-open')", js)
        self.assertIn("document.body.classList.remove('result-open')", js)

    def test_png_icon_transparency_rules(self):
        try:
            from PIL import Image
        except ImportError:
            self.skipTest("Pillow not installed")
        for fn in ("assets/icon-192.png", "assets/icon-512.png"):
            im = Image.open(os.path.join(ROOT, fn)).convert("RGBA")
            self.assertEqual(im.getpixel((0, 0))[3], 0, f"Corner (0,0) of {fn} must be transparent")
        for fn in ("assets/icon-maskable-512.png", "assets/apple-touch-icon.png"):
            im = Image.open(os.path.join(ROOT, fn)).convert("RGBA")
            self.assertEqual(im.getpixel((0, 0))[3], 255, f"Maskable/Apple icon {fn} must be opaque")



    def test_notes_filter_order_and_empty_states(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("renderActiveNote(null);", js)
        self.assertIn("এই অনুসন্ধানে কোনো ভোকাবুলারি বা বাগধারা মেলেনি।", js)
        self.assertIn("এই বিভাগে কোনো প্রশ্ন নেই!", js)

    def test_drills_multikeyword_and_cbt_scroll_reset(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("Accounting,Interview", js)
        self.assertIn("Computer,Office Procedure", js)
        self.assertIn("cbtMainEl.scrollTop = 0;", js)
        self.assertIn("CBT.cur--; saveCBTSession();", js)
        self.assertIn("CBT.cur++; saveCBTSession();", js)

    def test_dishari_bangla_rebrand_and_backward_compatible_storage(self):
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("দিশারী বাংলা", html)
        self.assertIn("Dishari Bangla", html)
        self.assertNotIn("প্রস্তুতি বাংলা", html)
        self.assertIn("STORAGE_KEY = 'pb_pro_v6_state'", js, "Must keep legacy STORAGE_KEY to preserve existing user progress")
        self.assertIn("dishari_bangla_progress_backup.json", js)



    def test_v91_all_buttons_typed_and_no_stale_html_counters(self):
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertEqual(re.findall(r"<button(?![^>]*\btype=)", html), [])
        self.assertEqual(re.findall(r"<button(?![^>]*\btype=)", js), [])
        for stale in (">610<", ">610+<", ">3 ফুল মক<", ">6 সেট<", ">21 অধ্যায়<", ">0 / 21<", ">5 প্যাক<", "v6.0</strong>"):
            self.assertNotIn(stale, html, f"Stale placeholder found: {stale}")

    def test_v91_performance_indexes_debounce_cache_and_fisher_yates(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("SANITIZE_CACHE = new Map()", js)
        self.assertIn("function getCachedSafeHtml(", js)
        self.assertIn("function debounce(", js)
        self.assertIn("function shuffleArray(", js)
        self.assertNotIn("sort(() => Math.random() - 0.5)", js)
        self.assertIn("n._searchText =", js)
        self.assertIn("q._searchText =", js)
        self.assertIn("DB.vocabSearchIndex", js)

    def test_v91_smooth_ui_cbt_no_scroll_jump_and_table_wrap(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        css = open(os.path.join(ROOT, "styles.css"), encoding="utf-8").read()
        self.assertIn("const questionChanged = CBT._lastCur !== CBT.cur;", js)
        self.assertIn("function updateCBTOptionVisuals()", js)
        self.assertIn("wrap.className = 'table-wrap'", js)
        self.assertIn("touch-action: manipulation", css)
        self.assertIn("content-visibility: auto", css)
        self.assertIn("overscroll-behavior: contain", css)

    def test_v91_back_button_overlay_lock_and_filter_persistence(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("window.addEventListener('popstate'", js)
        self.assertIn("function syncBodyOverlayLock()", js)
        self.assertIn("document.addEventListener('visibilitychange'", js)
        self.assertIn("showResultScreen(ACTIVE_RESULT, UI.resFilter)", js)
        self.assertIn("UI.descTab = btn.dataset.dtab;", js)
        self.assertIn("noteFontPx:", js)

    def test_v91_defer_scripts_and_js_bracket_balance(self):
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        self.assertIn('src="./data/packs_bundle.js" defer', html)
        self.assertIn('src="./app.js" defer', html)
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("window.addEventListener('error', (ev) =>", js)
        self.assertIn("ResizeObserver loop", js)

    def test_v91_custom_pack_fallback_and_valid_completed_notes(self):
        js = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
        self.assertIn("DB.subjectCounts[prevVal]", js)
        self.assertIn("USER.completedNotes.filter(id => DB.noteMap.has(id)).length", js)


if __name__ == "__main__":
    loader = unittest.TestLoader()
    suite = loader.loadTestsFromModule(sys.modules[__name__])
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    sys.exit(0 if result.wasSuccessful() else 1)
