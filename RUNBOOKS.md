# Operational Runbooks — Deployment, Backup, Rollback & Incident Response

## 1. Static Production Deployment (GitHub Pages / Netlify / Cloudflare Pages)
1. Run `python3 tests/run_suite.py` locally and confirm all tests pass (`OK`).
2. Push the contents of `dishari-bangla-pro/` to the repository `main` branch.
3. Confirm `.github/workflows/ci.yml` passes in GitHub Actions.
4. Enable GitHub Pages (Source: `main` branch, root `/` or `/docs`). HTTPS is provisioned automatically, enabling Service Worker (`sw.js`) registration and PWA installability.

## 2. Cache Busting & Safe Content Updates
1. When adding a new `data/pack12_*.json` file:
   - Register the filename in `data/manifest.json`.
   - Rebuild `data/packs_bundle.js` from all packs listed in `data/manifest.json`.
   - Increment `CACHE_VERSION` in `sw.js` (e.g., `pb-pro-v9.0.0`) so returning PWA clients purge stale caches cleanly on `activate`.
   - Run `python3 tests/run_suite.py`.

## 3. User Backup & Restore Verification Procedure
1. Open **প্যাক ও ব্যাকআপ (Packs & Backup)** view.
2. Click **💾 প্রোগ্রেস ব্যাকআপ এক্সপোর্ট** to save `dishari_bangla_progress_backup.json`.
3. To verify restore on another browser or after clearing storage, click **📂 ব্যাকআপ রিস্টোর**, select the saved JSON file, confirm the prompt, and verify KPI counters & mock history restore accurately.

## 4. Incident Response & Rollback
- **Broken Release / Bad Content Pack:** Revert the last commit via `git revert <commit-sha>` and bump `CACHE_VERSION` in `sw.js` so clients fetch the reverted assets immediately.
- **Corrupted Custom User Pack:** Instruct user to open **প্যাক ও ব্যাকআপ** and click **🧹 কাস্টম প্যাক মুছুন** (removes `pb_pro_v6_custom_packs` while keeping all 11 core packs and user progress intact).
- **Client Runtime Exception:** The global error boundary (`#globalErrorBanner`) alerts the user safely without losing `localStorage` data and provides a one-click reload button.
