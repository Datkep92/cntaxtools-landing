# CNTaxTools landing workspace

## Repository / deploy
- This workspace is Datkep92/cntaxtools-landing, branch master. Work here, not in a temporary clone. Change repository state only through Apelin git tools.
- Static HTML/CSS/JS: no compiler, npm, Theos, SDK or package build required. GitHub Pages deploys master at https://datkep92.github.io/cntaxtools-landing/.
- Root index.html, assets/css/style.css, assets/js/main.js and assets/js/admin.js provide the landing UI. phan-loai-hoa-don/index.html is the separate built organizer tool. It has a strict inline CSP; do not load the landing stylesheet globally into it.
- download/index.html is the single ad landing for the two old download URLs; download-setup/index.html only forwards to it (staff code preserved), so old links keep working. Both share assets/css/style.css (the landing components live there: .hero, .feats, .dl-plan, .dl-flow, .dl-faq, .dl-foot) and keep every install link on the shared latest-download.js loader plus the ?staff= referral code; the noindex/shared-loader expectations in tests/release-downloads.test.cjs apply to both. The homepage reuses the same hero and feature-list components.
- Bump the stylesheet/script query version in index.html after changes to avoid stale browser cache.
- After each finished change: commit locally. **Do not push.** The published site is what the user reviews; nothing goes to master until the user explicitly asks for it (they said this on 06/12/2026 after a redesign reached the live site before they saw it).

## Run / test
- Serve locally: `python3 -m http.server 8765 --bind 127.0.0.1` from the root.
- Open http://127.0.0.1:8765/tests/layout.html in Safari. It uses real WebKit iframe viewports at 320, 375, 390, 768, 1024, 1280, 1440 and 1920px, testing header hit regions, overflow, mobile menu open/scroll/close, admin modal focus/ESC/backdrop and admin SVG sizes. It is noindex and must not enter sitemap.
- Also test the main page directly with dedicated UI tools: Safari portrait, tap hamburger, scroll menu to the admin card, close menu, inspect the admin section. Capture actual screenshots, not only HTTP results.
- For the organizer header, also open http://127.0.0.1:8765/tests/organizer-header.html. It checks nine widths (320–1920px), header overflow/hit regions, menu open/ESC/outside close, and XML/PDF tab switching. The organizer site header uses isolated inline .shdr/.snav styles and a disclosure menu below 1024px; keep its business scripts and CSP unchanged.
- For the PDF companion guidance, open http://127.0.0.1:8765/tests/organizer-companion.html. It tests nine widths, expanded guidance overflow, connection panel controls, simulated status notifications, version warning placement and standalone parsing of a sample XML. Simulated bridge states are UI tests, not a working PDF download. CNTaxTools 1.8.3 has no compatible web PDF bridge; state clearly that a supporting release will come later, while XML/ZIP sorting works independently with outside data and without adding MST to the Windows app.
- Desktop iframe layout tests are NOT a physical Windows/macOS or Chrome test; state this distinction in reports.
- The local server may not be free on 8765 (another project can hold it). Start it detached on a spare port from the root, e.g. double-fork `ThreadingHTTPServer(('127.0.0.1', 8770), ...)`, and give the user the port actually answering; a `nohup ... &` inside shell_run dies with the call.

## Homepage interface layer (2026 redesign)
- The homepage look lives in assets/css/home26.css, loaded in index.html after assets/css/style.css and scoped under `body.nx26`; style.css stays untouched because download/ and gioi-thieu/ share it. Keep tests/release-downloads.test.cjs green: the exact `?v=20261202-v1918g` strings for latest-download.js, main.js and admin.js, one `<h1>`, and every top-level .exe link on v1.9.18.
- 3D is NOT on the page. assets/js/hero3d.js (scenario A, invoice trays) and assets/js/three.min.js (608 KB, r149 UMD) sit in the repo unreferenced; index.html loads neither and does not load home26.css, so the live page keeps the original style.css look until the user approves. Do not wire them in without the user saying so, and do not push before they have seen a real screenshot.
- Before building any 3D or animated background, show options with previews first: tests/hero-options.html holds four static scenario mockups (A invoice trays, B card wall, C single sheet, D no 3D). The user picked A on 06/12/2026; the scene is being tuned on the local server only, and its preview page (tests/hero-a-preview.html) is a placeholder while unpublished.
- Reduced motion and no-WebGL both fall back to the static screenshot, which must stay good on its own.

## Confirmed identity / contacts
- Facebook admin display name: Nguyễn Đạt. linhnhaxac.vn is a URL slug, not the person's name.
- Zalo number shown and linked: 0932155035 (https://zalo.me/0932155035). The user replaced the older display number on 14/12/2026.
- Mobile admin info belongs at the bottom of the menu; desktop uses an accessible person-icon modal. Do not add another admin button to the narrow mobile header.
