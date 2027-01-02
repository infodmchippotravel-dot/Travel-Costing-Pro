# Hippo Travel – Travel Costing Pro: rules to remember

Read this before every change. The owner should not have to repeat these.

## Talk
- Reply in **Hinglish** (simple Hindi in Latin letters + English words).
- "live hone ke baad bata dena" = implement → test → full regression → deploy → check the LIVE site → then report.
- Say honestly what was NOT tested (for example a real iPhone). No fake results, never "100% safe".
- iPhone: every change is tested in Safari's engine (WebKit, iPhone 13 + iPad settings: `BR=webkit`, `tests/t_iphone.js`, in
  run.sh) before AND after deploy. Report it as "iPhone engine (WebKit) test". A real iPhone in the hand is still not possible
  from the cloud computer: say so, but do not leave the WebKit test out (owner, 20 Dec 2026).

## Owner's standing rules
1. Do not change existing design or functionality unless asked.
2. Never delete or change existing data (costings, itineraries, rates, users).
3. Never deploy a security feature that is not properly tested. No fake protection.
4. Back up before big changes (copy `src/index.html` first).
5. No secrets, API keys, passwords or customer data in the repo or in chat.
6. Fixing one thing must not break anything else. Check whole flows (real clicks), not only the screen.
7. Ask before critical changes. Never force-push or rewrite git history without a clear "haan".
8. Never remove countries, nationality lists or country-code lists.
9. The old flying-plane design must never come back.
10. Photos: only from the owner's own site hippotravel.in (or licensed). Never the same photo twice on the site.

## Code and deploy
- Edit **`src/index.html`** only. The website file `index.html` is MADE by `node tools/build-index.js`.
- The build also moves every `<style>` to the top of `<body>`. Keep it that way: a style further down the page
  is read late, so on refresh the page first showed the OLD design and OLD photos for a moment
  (owner complaint, Dec 2026: "purana photo bar bar aata hai", "Overview thik se open nahi hota").
  `tests/t_firstpaint.js` fails if this comes back.
- Every deploy: bump `SITE_BUILD='YYYY-MM-DD-NN'` in `src/index.html`, write the same in `assets/version.json`,
  run the build, commit as `git -c user.name="Hippo Travel P.V.T"` with NO AI/co-author lines,
  push the work branch, then `main` (GitHub Pages serves `main`), wait for `assets/version.json` on the live site,
  then check the live site.
- Before deploy: quick tests (`tests/t_misc.js`, `t_dates.js`, …) then the full regression
  `QUICK= bash tests/run.sh origin/main` (≈1 hour) must say **ALL CHECKS PASSED**.
  Its screenshot differences must be explained (only the parts that were meant to change).

## Photos (the owner notices every time)
- Retired photos that must NEVER show again: `hero-thailand-*` (old Home top), `home-krabi-*` (old Overview top),
  `h-nang-yuan-fresh-*` (blurry close crop of the small 742 px Home photo).
- Home top = girl in the yellow dress at Koh Nang Yuan, the OWNER'S OWN wide photo (19 Dec 2026), Real-ESRGAN copies
  `assets/img/hp/h-nang-yuan-v2-1200/1800/2600.webp` (old `h-nang-yuan-fresh-*` removed, `t_firstpaint` fails if asked), ONE photo across
  the whole top, a soft green shade only behind the words. No separate green box next to the photo.
- Overview top = couple on a Krabi beach (`b-contact*`). Login = Khao Sok lake (`b-khao-sok*`).
- "Fresh" photo = sharp and bright. The best source on hippotravel.in is small (742 px), so use an AI-upscaled
  copy and do not stretch it far beyond its size. Upscale with Real-ESRGAN (`RealESRGAN_x4plus.pth`, via `spandrel`)
  from the original JPEG, NOT with the OpenCV EDSR model (EDSR made it look like a blurry painting). Always look at screenshots at 1366, 1920, 1024 and phone width.
- After any photo or design change, also test a REFRESH on a slow phone network (first frames), not only the
  final screen.

## How not to forget anything
- This file is the memory. Read it at the start of every session, and UPDATE it in the same commit whenever
  the owner gives a new rule, a task is started or finished, or a mistake is found.
- Every owner request goes into "Kaam ki list" below at once, and leaves it only after it is LIVE and checked.
- Before saying "done": check every point of the owner's message, one by one, against "Kaam ki list".
- Before every deploy, go through the checklist below.

### Deploy checklist
- [ ] Every point of the owner's last messages is done (not only the first one).
- [ ] Owner's standing rules above: nothing else changed, no data touched, no retired photo back.
- [ ] Screenshots at 1366, 1920, 1024 and phone looked at (photos sharp, no separate boxes, text readable).
- [ ] Refresh tested on a slow phone network (first frames): no old design, no old photo.
- [ ] Nothing shakes: `tests/t_noshake.js` 23 PASS (typing, choosing a service, closing windows, opening pages,
      Entry Ticket + With Transfer search boxes).
- [ ] Quick tests + full regression ALL CHECKS PASSED, screenshot differences explained.
- [ ] After deploy: live `version.json` shows the new build, live site checked, owner told in Hinglish.

## Kaam ki list (pending work)
- Build 127 LIVE (2 Jan 2027, owner "Haan live karo"; regression stopped at the 2 h limit after logout + refresh, crawl / clickall / clickfr run by hand: PASS; fails = known: costing-word-backup, WebKit theme 4/40 (live 126 also 4/40, re-run 24/40 = machine "stable" wait), WebKit part3 29/30, a11y117 phone 9/11, small-fixes-123 8/10 (re-run 10); whatsapp-enquiry-127 laptop 20, phone 20, WebKit 20; screenshots 6 of 136 identical, rest only version / known Services + phone settings text-edge pixels; live index.html + itinerary.html = built files; live Chrome t_enq127 laptop 20 + phone 20, t_noshake 25, t_firstpaint 5, t_keyboard 14, t_signup126 13; live WebKit phone t_enq127 20, t_iphone 34) (owner "Landing par WhatsApp enquiry button dalo" = audit Part 22 Phase 3): logged-out first page,
  new card right after "Our tour packages" (class ld-enq, same dark green .ld-cta style as "Ready to start?"): "Planning a Thailand
  trip?" + "WhatsApp enquiry" (white button, WhatsApp icon, https://wa.me/916350606267 with a ready message "Hello Hippo Travel, I would
  like to ask about a Thailand trip.", new tab, rel noopener) + "Call +91 63506 06267" (tel:). Number = the first company phone, the same
  one the Help page WhatsApp link uses. Nothing else on the landing moved (hero, buttons, festival wish unchanged). Test tests/t_enq127.js
  20 (laptop, phone, WebKit phone; light + dark; click answered by the test because wa.me is blocked in the cloud; live 126 fails).
  WebKit on this machine opens the new tab 14-18 s after the click (software drawing) -> the test waits 30 s. Quick tests: t_keyboard 14
  (+ phone 14), t_noshake 25, t_firstpaint 5, t_a11y117 46, t_theme 40, t_festival 46, t_fx121 3, t_content118 24, t_small111 13,
  t_small123 10, t_dphotos124 8. Backup: scratchpad bak_src_v126_before127.html.
- Build 126 LIVE (2 Jan 2027, owner "Haan live karo"; regression stopped at the 2 h limit after clickfr (all checks before it ran), screenshots by hand: 8 of 136 identical, rest only footer / About version 125 -> 126; fails = known: costing-word-backup, WebKit theme 24/40, WebKit a11y117 phone 10/11; signup-optional-126 laptop 13, phone 13, WebKit 13; live index.html + itinerary.html = built files; live Chrome t_signup126 laptop 13 + phone 13, t_noshake 25, t_firstpaint 5, t_keyboard 14, t_sameprefs 33; live WebKit phone t_signup126 13, t_iphone 34) (owner "Ab agla phase shuru karo" -> chose "Sign-up: DOB + gender optional" = audit Part 22
  Phase 3): sign-up box: Date of birth and Gender say "(optional)", no * / aria-required; gender first option "Not given". signup():
  empty date / gender allowed (saved as ""); a date that IS typed is still checked (whole date, not future, 18+, <= 100). Landing
  step 1 text says they are optional. NOT changed: existing accounts and their saved dob / gender; the old extra-info step
  (submitExtraInfo, old admin / e-mail path); "Welcome back" backup offer still needs the SAME name + dob + gender as the deleted
  account (so a person who skips them gets the offer only if they also skipped them before). Test tests/t_signup126.js 13 (laptop,
  phone, WebKit phone; live 125 fails 6). Quick tests: t_keyboard 14, t_sameprefs 33, t_firstpaint 5, t_noshake 25, t_phone 16,
  t_content118 24, t_login same as before. Backup: scratchpad bak_src_v125_before126.html.
- Build 125 LIVE (2 Jan 2027, owner "Haan live karo"; regression stopped at the 2 h limit after clickfr (all checks before it ran), screenshots by hand: 6 of 136 identical, rest only footer / About version 124 -> 125, PDF time stamp, known Services 1920 + phone dark help text-edge pixels; fails = known: costing-word-backup, WebKit theme 24/40, WebKit a11y117 phone 9/11 (live 124 also 9/11: trips row arrow keys + axe rates phone contrast flake), WebKit small-fixes-123 8/10 under load (re-run 10); dark-follows-phone-125 laptop 21, phone 21, WebKit 21; festival-day WebKit main flows 34; live index.html + itinerary.html = built files; live Chrome t_dark125 laptop 21 + phone 21, t_noshake 25, t_firstpaint 5, t_sameprefs 33; live WebKit phone t_dark125 21, t_iphone 34) (owner "Dark mode phone setting se karo" = audit Part 22 Phase 3): dark mode follows the phone /
  computer setting (prefers-color-scheme) until the person presses Dark / Light. localStorage travelTheme = "dark" / "light" (own choice)
  or "auto" / empty (follow). Pressing the button to the SAME as the phone goes back to "auto" (no new button). Old saved "light" was only
  the default -> read once as "auto" (marker hxThemeAuto125); old "dark" stays dark. Live switch (matchMedia change) + re-check when the
  person comes back (visibilitychange / focus / pageshow); the switch is drawn in one frame (transitions off). Prefs sync (build 90): d = 1
  dark, "l" light, "a" / 0 (before 125) = follow. Backup export theme "auto" + themeV125. itinerary.html (frame) follows too (hxItDark).
  Logged-out first page + log-in box in dark = the existing dark design (screenshots looked at, phone + laptop). Test tests/t_dark125.js 21
  (laptop, phone, WebKit phone; live 124 fails 12). NOTE: the WebKit test browser sends NO "change" event for an emulated colour
  scheme (Chrome does, real Safari does), so in WebKit the test uses the come-back check. Quick tests: t_sameprefs 33 (+ WebKit 33),
  t_theme 40, t_firstpaint 5, t_noshake 25, t_a11y117 46, t_keyboard 14, WebKit t_iphone 34. Backups: scratchpad
  bak_src_v124_before125.html, bak_itin_v124_before125.html.
- Build 124 LIVE (2 Jan 2027, owner "Haan live karo"; regression all passed except the known fails (costing-word-backup, machine WebKit theme 24/40,
  a11y117 phone 10/11) and WebKit small-fixes-123 8/10 under load (re-run 10 x2, live 123 10); stopped at the 2 h limit after clickfr,
  screenshots by hand: 6 of 136 identical, rest only footer / About version and known Services text-edge pixels; live index.html = built
  file, old d-<city>.webp 404; live Chrome t_dphotos124 laptop 8 + phone 8, t_noshake 25, t_firstpaint 5; live WebKit phone t_dphotos124 8,
  t_iphone 34) (owner "Landing photos sharp" = audit Part 21 #11): the 7 city cards of the logged-out first
  page (Bangkok, Phuket, Pattaya, Krabi, Koh Samui, Chiang Mai, Chiang Rai) were 337x506 (hippotravel.in has them only at 337 px).
  Real-ESRGAN (RealESRGAN_x4plus, spandrel) 4x from the hippotravel.in originals, then down to 674x1012 webp q80 ->
  assets/img/hp/d-<city>-674.webp (61-117 KB each, were 21-36 KB; lazy, below the fold). Phuket: hippotravel.in now shows a
  DIFFERENT photo there (Phuket Old Town = already used as t-phuket-old-town), so our own boat copy d-phuket.webp was the source.
  Old 7 d-<city>.webp removed (named nowhere else). Shown: laptop open card 389 px (1.6x+ now), phone 231 px x 3 = 693 px needed
  (674 = 97%, was 49%). Crop / card size unchanged (screenshots). Test tests/t_dphotos124.js 8 (laptop, phone, WebKit phone; live
  123 fails 4). WebKit loads a lazy photo only while it is on screen -> the test waits per card. Backups: scratchpad
  bak_src_v123_before124.html, bak_dphotos_v123.tar.
- Audit Part 22 DONE (2 Jan 2027, read-only, roadmap in 8 phases given in chat, nothing changed; live build 123). Order: Phase 1
  security (Firestore rules copied from the console + tested in the emulator, sign-up approval = owner choice, CSP / tokens =
  limits told); Phase 2 backend (user read cost: composite index owner+updatedAt, automatic backup PITR/export, Custom Transfer for
  users #8 = owner question, COST-001 duplicates shown with owner name for admin, old shared-data.json); Phase 3 UI/UX (landing
  enquiry / WhatsApp, DOB + gender optional, dark mode follows phone, Part 18 features one by one); Phase 4 type / spacing tokens
  (preview first); Phase 5 mobile (landing d-*.webp Real-ESRGAN copies, Add Custom 28px optional); Phase 6 speed (no safe gain left
  without a big rewrite); Phase 7 SEO ok (noindex) + real screen-reader test + festival dates 2031 before end 2030; Phase 8 QA (full
  regression + WebKit every deploy, real iPhone by owner). Waiting for the owner to choose a phase / fix.
- Build 123 LIVE (1 Jan 2027, owner "Haan live karo"; live index.html = the built file; live Chrome t_small123 laptop 10 + phone
  10, t_noshake 25, t_firstpaint 5, t_theme 40, t_keyboard 14; live WebKit phone t_small123 10, t_iphone 34) (owner "Pehle kuch fix karo" -> chose only "Chhote safe fix" = audit
  Part 21 #9, #10, #13): 1) while the Theme window is open the round chat button (#chatbotFab) and "Back to top" (.sfx-top) are
  hidden (CSS body:has(#themeDlg:not([hidden])), next to #themeDlg[hidden]); on phones the chat button sat 7px over "Done"
  (z-index 9500 over the window's 4000); it comes back when the window closes. 2) photo-credit links .hx-credits a padding 0 ->
  4px 0 (tap height 16 -> 24px, text does not move: screenshots equal). 3) the 3 cache meta tags (Cache-Control / Pragma /
  Expires) removed (browsers ignore them; GitHub Pages sends its own headers). Test tests/t_small123.js 10 (laptop, phone, WebKit
  phone; live 122 fails 5; it reads URL with the same default as lib.js). Quick tests: t_noshake 25, t_firstpaint 5, t_theme 40,
  t_keyboard 14, t_a11y117 46, t_part7 13, t_help 19, t_small111 13, t_dead122 12, t_sameprefs 33. Regression (New Year festival
  day): stopped at the 2 h limit before the festival-day WebKit main flows; rest run by hand: keep, logout, crawl, clickall,
  clickfr PASS; small-fixes-123 10 / phone 10 / WebKit 10; festival-day WebKit main flows 28/34 once (admin login button "stable"
  wait), then 34 x2 on 123 and 34 x2 on 122. Fails = known: costing-word-backup, festival-day part7-phone + WebKit part7 / part3,
  machine WebKit theme 24/40, clock115 0/11, a11y117 phone 10/11. WebKit main flows now 34/34 (t_iphone fix of Part 20). Screenshots
  6 of 136 identical, the rest only footer / About version 122 -> 123, PDF time stamp and known 1px text-edge shifts.
  Backup: scratchpad bak_src_v122_before123.html.
- Audit Part 21 DONE (1 Jan 2027, read-only, exact fix list of 24 issues given in chat, nothing changed). Measured on LIVE build 122:
  photo-credit links 16px tall (.hx-credits a padding 0!important, line ~25968); Add Custom Transfer 28px on iPad sheet (line ~24704,
  passes WCAG 2.2 AA 24px); phone Theme window: chat button (#chatbotFab z-index 9500) sits 7px over "Done" (#themeDlg z-index 4000,
  line ~27147); landing d-*.webp 337px natural, shown ~231px at 3x (needs ~700px). Old Part 6 notes now OK: footer links 40px tall,
  margin box 34px, no 10px labels on iPad 1024x1366; sound switch 22px but its label "Play sounds" is the tap area (not a bug).
  Part 22 (roadmap) still to do.
- Part 20 clean-up LIVE (1 Jan 2027, owner "Haan main par daalo"; live: removed photos answer 404, live index.html same, first page
  1366 / 390 / 1920 + user pages asked 56 photos, 0 failed, 0 page errors; live Chrome t_firstpaint 5, t_noshake 25; live WebKit
  t_iphone 34) (owner "Pehle kuch fix karo" -> chose only "Unused photos +
  test"): 26 photo files that no file of the repo names (checked by name, by exact path for b-1 / b-2 / h-nang-yuan, and no code
  builds image names) removed: hp/b-1, hp/b-2, hp/h-nang-yuan, hp/b-khao-sok-1200, hp/g-yellow-dress, hp/t-doi-inthanon,
  th-dest-bangkok/krabi/pattaya/phuket, th-*-800 (cruise, grand-palace, maya-bay, pattaya, phuket, railay-boat, safari, show, tiger,
  wat-arun, yacht), th-*-v2 (cruise, safari, show, tiger, yacht); 2.2 MB; the landing keeps th-*-600. Backup: scratchpad
  bak_unused_photos_v122/photos.tar (+ git history). index.html / src / itinerary.html / 404.html NOT changed (no build number).
  Checked: whole logged-out first page at 1366 / 390 / 1920 asked 55 photos, 0 failed; user + admin pages at 4 sizes 0 failed;
  t_firstpaint PASS. tests/t_iphone.js: the theme taps waited forever for "stable" on software-drawing machines -> new check
  "not covered" (what a finger hits in the middle of Ocean Blue / Done IS that button, after scrolling it to the middle), then a
  force tap with 10 s timeout; 34 checks (run.sh both lines 32 -> 34). WebKit 34/34 on New Year (148 s), Christmas (140 s), a normal
  day (94 s). Seen while checking (not changed): the round chat button sits a little over the right edge of the Theme window's
  "Done" on a phone (Done's middle is free). Backup: scratchpad bak_t_iphone_v122.js.
- Audit Part 20 DONE (1 Jan 2027, read-only, final report A-V given in chat, nothing changed): score 72/100 (own judgement, equal
  weight of 10 areas: flows 9, stability 9, responsive 9, a11y 8.5, content 8, design consistency 7, data 6.5, security 6, speed 5,
  code upkeep 4.5). Fresh checks on LIVE build 122 (New Year festival day): logged-out first page 320/390/768/1024/1366/1920 = 0 page
  errors, nothing outside the screen; t_crawl (user + admin, 5 sizes, light + dark, 11 pages + itinerary frame) = no overflow /
  off-screen / broken image / nameless button / page error / console error; its "textCut" 88 = only visually-hidden labels (1px wide:
  search labels, "Costing No.", "Create Itinerary", "Voucher No.") and "smallTap" 6 = hidden file inputs (label is the visible part)
  -> not bugs; t_clickall page errors 0; tools npm audit 0. Code build 122: 27,638 lines, built 2,028 KB (gzip 552 KB), 124 styles,
  112 scripts, 5,417 !important, 385 empty catch, 30 showPage wrappers, 23 esc copies, 109 inline handlers, CSP 'unsafe-inline'.
  Open (not fixed, owner not asked): Firestore rules not in repo / not testable; name + phone login + open sign-up (owner choice);
  slow first visit on slow phones (LCP ~6 s, Part 12); user read cost every 5 min; no automatic backup; Custom Transfer / Custom
  Service still usable by users (Part 17 question unanswered); 26 unused photos; Part 18 missing features. Parts 21 + 22 still to do.
- Build 122 LIVE (1 Jan 2027, owner "Haan live karo"; live index.html = the built file; live Chrome t_dead122 12 (laptop + phone),
  t_part11 10, t_noshake 25, t_firstpaint 5, t_rates 28, t_keyboard 14; live WebKit phone t_dead122 12, t_part11 10) (owner "Purana code bhi hatao", asked "koi problem to nhi hoga na website pr"): the old code
  that never ran removed from src: adminPublishLogin (GitHub copy of the admin password) + adminSetPasswordAfterOtp; Settings
  GitHub token box (inside the hidden old admin-credentials card) + its save message; EmailJS "Forgot password?" OTP (empty
  EMAILJS_CONFIG, admin e-mail box, send / code / save steps + their markup, fp-old rule); shared-data GitHub write path (token,
  b64, why, REPO / BRANCH); CSP no longer allows api.emailjs.com + api.github.com. KEPT: "Forgot password?" opens the panel and
  "Back" (small script), the Firebase reset link, cloud sharing of Saved Rates, the old local admin-credentials code (card is
  hidden; not asked), localStorage cleanup of travelGhToken. Found while doing it: one status line still called token() ->
  replaced by canCloud() (same result, token was always empty). Test tests/t_dead122.js 12 (laptop, phone, WebKit phone; live
  121 fails 3 = only the removed-code checks). Quick tests: t_part11 10, t_rates 28, t_keyboard 14, t_a11y117 46, t_noshake 25,
  t_firstpaint 5, t_part7 13, t_sameprefs 33. Backup: scratchpad bak_src_v121_before_deadcode.html.
  Regression (1 Jan, New Year festival day): stopped at the 2 h limit after WebKit festival-day main flows; the rest (keep, logout,
  crawl, clickall, clickfr, 136 screenshots) run by hand: PASS. New checks old-code-removed 12 (laptop, phone, WebKit). Fails = the
  same as build 121 / live 120 (costing-word-backup, festival-day part7-phone + WebKit part7 / part3, machine WebKit main flows 20/32,
  theme 24/40, clock115 0/11, a11y117 phone 10/11). Screenshots 6 of 136 identical; the rest only the footer / About version
  121 -> 122, Services text-edge pixels (same words) and the PDF time stamp.
- Part 19 clean-up DONE (1 Jan 2027, owner "Pehle kuch fix karo" -> chose only "Galat comments + README"): src/index.html two
  wrong comments corrected (first-frame script: no "cache buster redirect"; voice: Piper Kristin + Indus Inaya, 65 / 180 MB);
  index.html built again = byte for byte the same as before (comments are removed by the build), so NO deploy, no build number.
  tests/README.md brought up to date (no moving plane, later-build checks, WebKit + https, FX_TIME, software drawing, not covered).
  NOT done (owner did not choose): removing the old code (GitHub / EmailJS), the 26 unused photos, the t_iphone theme tap.
  Backup: scratchpad bak_src_v121_before_comments.html.
- Audit Part 19 DONE (1 Jan 2027, read-only, reported in chat, nothing changed): file by file, build 121. index.html = exact build
  of src (checked by building a copy); tools npm audit 0. Findings with lines (src/index.html): 21-23 cache metas do nothing
  (browsers ignore http-equiv Cache-Control); 27-34 comment "stale-cache buster ... redirecting" sits above other code (the real
  update check is 95-110, no redirect on every load); 24 CSP still allows api.emailjs.com + api.github.com only for old code;
  14803-14806 adminPublishLogin returns at once, code after it never runs; 14809 GitHub token box (hidden in Settings, checked
  in the test cloud); 14890-15000 EmailJS admin "forgot password" code with empty EMAILJS_CONFIG (real reset = Firebase
  sendOobCode, 16923); 15900-15915 GitHub write path for shared data (only when the cloud is not connected); 19921 comment says
  Kokoro-82M ~105 MB, files are Piper Kristin ~65 MB + Indus Hindi; 48 showPage wrappers (first 9148), 5,418 !important, 363 empty
  catch, 24 esc copies (all safe; 24792 skips ' but only used in "" attributes), 24 setInterval, 69 MutationObserver, hx1-ie 73 /
  lpEd 18 refs (partly used). itinerary.html: frame guard 41-45 OK, pdf.js isEvalSupported false (810, 1459) OK, 276 !important,
  29 empty catch. 404.html fine (own navy design, fonts fall back). assets: 26 image files never used (b-1, b-2, th-*-800/-v2,
  th-dest-*, h-nang-yuan, g-yellow-dress, t-doi-inthanon, b-khao-sok-1200; never downloaded, only repo size); shared-data.json old
  copy (16 transfers, prices are in the cloud). ai-worker: not deployed, KV commented (README says required), ALLOWED_ORIGIN split
  written 3x (53, 240, 246). tests: README old (mentions the moving plane on login, says no Firefox/Safari, table lists only old
  tests); 9 scripts not in run.sh (t_axehome, t_chat, t_cut, t_rt, t_tours, live_*, perf); t_iphone theme tap (line 61) waits for
  "stable" forever on software-drawing machines (fixed in the test 1 Jan 2027). Not opened line by line: the whole 27,853-line src and 3,210-line itinerary
  (searched + read parts), voice model / pdf.js vendor files (binary / minified, licences present), 99 images one by one.
- Audit Part 18 DONE (1 Jan 2027, read-only, reported in chat, nothing changed): missing features, live build 121, checked in
  src + live URLs. Missing (with value): no web app manifest / service worker (404: "Add to Home Screen" is only a bookmark, the
  site cannot open without internet; iPhone icon is a data: URL, not checked on a real iPhone); no quotation status (Draft/Sent/
  Confirmed); no exchange rate (currency not converted); no hotel saved rates; no admin report (costings per user / month); no
  client list; no CSV/Excel export (only JSON backup, PDF, Word); no history of who changed a saved rate; no share button
  (navigator.share / WhatsApp with the PDF; only the company WhatsApp link); dark mode does not follow the phone setting
  (prefers-color-scheme 0); no enterkeyhint on phone boxes; no admin 2-step login, no e-mail check for new accounts, no admin
  approval for sign-ups, block list + limits only in the browser, Firestore rules not in the repo; no security headers
  (GitHub Pages cannot send them; CSP meta + antiClickjack exist); SEO: no robots.txt / sitemap / canonical / structured data
  (correct for a noindex team tool, nothing to add); speed: one 2 MB page (Step 3 rewrite tried, not worth it). Already there
  (not missing): Undo after delete, idle lock 5 min, Copy costing, search + sort + filter in My Lists, list "more" buttons,
  offline notes for a page already open, reduced motion, inputmode / autocomplete, lazy images, password reset (admin), 404 page.
  NOT proposed (owner said no): PDF business parts (bank/UPI, cancellation, GST), user password / OTP login.
- Build 121 LIVE (1 Jan 2027, owner "Haan live karo"; live Chrome t_fx121 3, t_festival 46, t_noshake 25, t_firstpaint 5, t_keyboard 14; live WebKit t_fx121 3, t_dates120 5, t_festival 46; live phone 390 + 320 screenshots looked at; owner "Haan bug theek karo" = the audit Part 17 bug): festival days, phone, logged-out first
  page cut on the right. Style fxNarrow121css (before part3fix110css, only <= 900px): #landing hero grid column minmax(0,1fr), the
  wish max-width 100% (so fit() in festive94 makes the title letters smaller), signature may wrap. Normal days and laptops
  unchanged (1366 heading width same). Test tests/t_fx121.js 3 (all 11 festivals at 320 + 390, laptop same; live 120 fails 2).
  Backup: scratchpad bak_src_v120_before121.html. TEST MACHINE (new cloud computer, 1 Jan 2027): WebKit crashed on EVERY page,
  even about:blank (crash dump: vcvtph2psx = AVX512-FP16 instruction from Mesa llvmpipe, this CPU has no avx512fp16) -> tests/lib.js
  sets GALLIUM_DRIVER=softpipe + WEBKIT_SKIA_ENABLE_CPU_RENDERING=1 for BR=webkit. Then WebKit runs (normal day ~60 fps) but on
  festival days only ~1 fps, and Playwright's "stable" wait on the Theme window buttons never ends (also on build 120, normal day
  too) -> compare WebKit results of 121 with live 120.
  Regression (1 Jan, New Year = festival day): stopped at the 2 h limit after "every page x screen x theme" (WebKit slow); the rest
  (clickall, clickfr, 136 screenshots) run by hand: PASS. Chrome: all passed except costing-word-backup (known) and part7-phone
  (New Year artefact; passes with FX_TIME normal day). WebKit fails = the machine: main flows 20/32 (x2), theme 24/40, clock115
  0/11, a11y117 phone 10/11, part3 29/30 (date typing), part7 12/13 -> live 120 gives the same numbers in WebKit. New tests pass:
  t_fx121 Chrome 3 + WebKit 3, t_dates120 WebKit 5. Screenshots: only the phone first page (the fix: text no longer cut, wish fits),
  footer / About version 120 -> 121, PDF time stamp, text-edge pixels.
- Audit Part 17 DONE (31 Dec 2026, read-only, reported in chat, nothing changed): business & conversion, live build 120, Chrome
  (+ WebKit for the phone check), test cloud. Purpose clear (H1 + "Hippo Travel Group's own website for our team"), contact
  complete (address + map, 2 phones, e-mail, hippotravel.in, Instagram) on the first page footer, sign-up 5 boxes -> Home in ~4 s,
  no page errors, footer year automatic (ldYear). FOUND BUG: on festival days the logged-out first page is WIDER than a phone:
  the New Year wish (and other long wishes) makes the grid column of .ld-wrap 451 px (390 screen: 358 px) -> H1, intro text,
  "Log in" button and the wish are cut on the right (no sideways scroll, overflow hidden, so scrollWidth tests missed it).
  At 390: New Year, Republic Day, Independence Day, Rakhi, Janmashtami, Ganesh; at 320: every festival. Normal days fine.
  Notes: a normal user can still add any name + price with "+ Add Custom Transfer / Custom Service" (owner build 107 said users
  should only cost saved rates; asked him); anyone can sign up and use the site at once (no admin approval; block list exists);
  the landing shows client-style sections (tours, packages, trip types, 80 cards, 44 not clickable) but its only actions are
  Sign up / Log in (no enquiry / WhatsApp for a client who lands there); hanging festival sign covers headings while scrolling
  (pointer-events none); sign-up asks date of birth + gender (not needed for a costing). Not tested: real phones, real users,
  analytics (none on the site), the stranger price view (probe did not finish).
- Costing item dates = Build 120 LIVE (31 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (known since 110), the 3 New Year festival-day artefacts and WebKit t_phone 14/16 (reload timeout at start; re-run 16 x2); screenshot diffs only the known Services text-edge pixels; live Chrome t_dates120 1366/1024/390 8, t_dateflow, t_dates 10, t_noshake 25, t_firstpaint 5, t_tickets 38; live WebKit t_dates120 5, t_iphone 32 in 2 of 4 runs, the other 2 = 31 with only the WebKit console note "runQuery due to access control checks" (a test-cloud read cancelled during a reload; seen also on build 118 in audit Part 16, not caused by 120, not shown to users); owner: "kb se bol raha hu ... date Autometic ... jb tak change nhi kre tb tak change na ho"
  -> asked, answer: "jese hi travel date dale ge to wese hi ek ek kr ke sab servish ek date me oder me aajye ek line se ... jb tak date
  change na kre tb tak change na ho ... alg alg date me aa jaye ... koi error nhi"). Found (build 119, test cloud): Nights empty -> every
  new service got the travel date (all on one day); more services than nights -> they piled up on the day BEFORE the last day; a date
  typed in the item form went back to the travel date when another service button was clicked. Build 120 (src, the "smart date"
  script of the Add form: trip().open, nextFree, tile click keeps a typed date, resetNewEntry resets): Nights empty -> 1, 2, 3 ...
  (no last day yet); with nights the services go day by day up to the LAST day (was one day before), never past it; your own typed
  date stays when another service button is clicked, until Add (then the next day again) or a new costing. Hotels, Edit, departure
  with nights, travel date moving all dates: unchanged. Test tests/t_dates120.js 8 (1366, 1024, phone; WebKit 5: it cannot type a
  date); live 119 fails it. Backup: scratchpad bak_src_v119_before120.html.
- Build 119 LIVE (31 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (known since 110), the 3 New Year
  festival-day artefacts (part7 phone + WebKit, WebKit part3) and WebKit festival-day main flows 11/32 (timeout; re-run 32 x2); 1 WebKit
  crash auto RETRY; screenshot diffs only the known tablet dark settings flake + falling festival lights) (owner "Part 16 fix karo"): the one audit Part 16 finding. The 3 rules with user-select:none
  (body.app-locked main/.sitefooter, .pdf-plain-switch, .cd-day span) also get -webkit-user-select:none, so Safari before 27.3
  stops the text selection too. Nothing else changed (Chrome / Firefox already read the plain form). Test tests/t_safari119.js 6
  (Chrome + WebKit laptop + Firefox; WebKit on live 118 fails 4). Backup: scratchpad bak_src_v118_before119.html.
- Audit Part 16 DONE (31 Dec 2026, read-only, reported in chat, nothing changed): browser compatibility, live build 118, test cloud.
  Firefox 1366 (installed in scratchpad pwff): t_part3 30, t_tickets 38, t_phone 16, t_lists 118, t_noshake 25, t_help 19,
  t_content118 24, t_keyboard 14, t_part7 13, t_a11y117 46, t_theme 40, t_small111 13, itinerary = baseline. WebKit 1366 (Mac Safari
  engine): same tests pass except the known test-browser limits: part3 "Same thing" (WPE cannot type a date; passes in Chrome +
  Firefox) and WPE "Page crashed" (noshake 1 of 3 runs, a11y117 laptop 3 of 3 runs; same crash type as 25 Dec, inside WPE);
  itinerary = baseline. Support data from @mdn/browser-compat-data 8.1.14 (scratchpad only). Lowest browsers for the full design:
  Chrome/Edge 111, Safari/iPhone 16.2 (color-mix, @container), Firefox 121 (:has, 49 rules); older ones get a plainer look in
  places, the page code itself (no optional chaining, no lookbehind regex) reads on Safari ~13+; requestIdleCallback and
  SpeechRecognition are guarded; backdrop-filter / mask / background-clip:text have their -webkit- twin. ONE verified finding:
  user-select:none without -webkit- (3 rules: body.app-locked main/.sitefooter, .pdf-plain-switch, .cd-day span) does nothing in
  Safari before 27.3 (WebKit 26.6 computes "text"). Notes: log-in laptop heights use only dvh (Chrome < 108 / Safari < 15.4 fall
  back to their other rules). Not tested: real Safari / iPhone / iPad, Edge + Samsung Internet (same engine as Chrome), old
  browser versions, printing / PDF in Safari + Firefox (Playwright prints only in Chromium).
- Build 118 LIVE (30 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (known since 110), the 3 New Year festival-day artefacts (part7 phone + WebKit, WebKit part3; part7 phone 13 with FX_TIME) and 1 WebKit reload timeout at start (t_iphone re-run 32 x2); 2 WebKit crash auto RETRY; it FOUND that 3 tour titles with a fixed spelling became the same as another tour and the itinerary list showed 277 of 280 -> those 3 titles kept as they were ("Noong Nooch Village + Lunch + Show", "Chao Pharya Dinner Cruise", "Nong Noch Village"), itinerary same as baseline again; screenshot diffs only the changed texts (landing, home empty line, My Lists line), Home greeting time of day, footer version) (owner "Part 15 fix karo"): audit Part 15 content fixes. Done in src: Transfers page (old,
  no menu button any more) + Saved Rates transfer caption say "price per vehicle (Car, SUV, Van)", per vehicle is no longer called
  "old" for transfers (SIC/Private keep "old per-vehicle", that IS old there); landing: "Sign up" (no "It's Free"), headings in
  sentence case, "Everything our team needs", Costing Sheet card "hotel prices are typed in"; log-in side "Transfers, tickets, meals
  and tours" (no hotels); sign-up hint no longer the same sentence twice; Services hidden price labels follow the kind (no "ticket"
  for transfers), "Not in the list?" hidden while the list is empty, empty-state lines; "* Required" (was "* Must fill"); messages
  that point to the menu say "My Costing & Itinerary" (Drafts toasts, chat button, home empty line); My Lists line "Newest first
  (highest number on top)"; Help "Help centre"; Settings: user subtitle "Your profile and sounds" (script content118, admin keeps the
  full line), user login type "User login (name + phone)", phone "+91 98290 77777"; PDF: no "Prepared by Admin" (shared admin
  account; users keep their name), "Valid until". assets/itinerary-tours.js (built-in list, 280 tours kept): 3 client names removed,
  173 times to 12-hour + small am/pm ("17:30 Pm" -> "05:30 pm"), spellings (Nong Nooch, Chao Phraya, Half Day, Dinner, Station, Mall,
  Buddha, Greet, sunglasses, SIC, Wat Phra Kaew / Pho, "excluded, at"). NOT changed (told the owner): "Check out Hotel" + "Kids"
  (his voucher style, printed on vouchers), duplicate tour titles / Bali tour / empty cities (his data), PDF layout (QUOTATION twice,
  address top + bottom = design), gallery captions + Tiger Park photo (photos), My Lists "Costings" counters (design), costing
  "Price / person" before a transfer is chosen (true for old per-person transfers). The owner's OWN tour list (if he edited it in
  Saved Rates -> Tours, kept in the cloud shared data) is not changed by the built-in file: names there must be removed by him.
  Test tests/t_content118.js 24 (laptop, phone, WebKit phone; build 117 fails). t_keyboard: "stuck" now compares the element, not
  the name (header + landing both "Sign up"). Backups: scratchpad bak_src_v117_before118.html, bak_tours_v117_before118.js.
- Audit Part 15 DONE (30 Dec 2026, read-only, reported in chat, nothing changed): content, live build 117, Chrome, test cloud (admin +
  a user), normal day (FX_TIME) + today's New Year wish. Text collected from landing, log-in/sign-up box, 11 pages, every costing
  form, Saved Rates 5 tabs, chat quick answers, assets/itinerary-tours.js (280 built-in tours); spell check (pyspellchecker in scratchpad
  only). Website text itself: no spelling mistakes. Findings (owner has NOT asked to fix): 1) WRONG info: Transfers page + Saved Rates
  Transfer table say "one flat rate per person, adults and children pay the same" but transfers are priced Car/SUV/Van per vehicle
  (build 107); Transfers page also says "with adult and child prices"; login side + landing say hotels come from the saved rates (hotels
  have no saved rates); Services SIC/Private hint says "Price per adult ticket"; costing Transfer form shows "Price / person" until a
  transfer is chosen. 2) Built-in tours (printed on client vouchers): 2 templates contain real client names (public file); 2 carry the
  voucher emergency line; 112 lines like "17:30 Pm" (24-hour time + pm), Am/am/AM mixed, "Check out Hotel", "Sic", "sunglass",
  "excluded.at", Nong Nooch spelt 5 ways, Chao Phraya 4 ways, "Haf Day", "Dinne", "Railway Stat", "Maill", "Big Budha", "Meet & Gre et",
  duplicate titles (Departure x5, Day at Leisure x5 ...), 1 Bali tour, 2 tours without city, "Arrival in Pattaya + ..." starting with
  "Breakfast at hotel. Check out Hotel." 3) Names: the same page is "My Costing & Itinerary" (menu) / "My Costings" (help, home) /
  "My Saved Costings" (card) / "Client Records"; the PDF button is "Print / PDF", "Print / Download PDF", "Download PDF"; Children vs
  Kids (itinerary); "Login type: Phone" (Settings) vs "Name + phone" (Home); user phone shown 9829077777 unformatted in Settings.
  4) PDF: "Prepared by Admin" when the admin makes it; "QUOTATION" twice; "Valid Till"; address printed top + bottom. 5) Repeated /
  confusing: sign-up says "fill in your details once" twice; My Lists shows Costings 0 three times + "Newest on top: 9, 8, 7 … 1";
  Services "No saved SIC transfers yet" twice + "Tap one of the 3 options" while one is already chosen; "* Must fill"; user Settings
  subtitle promises "company details and backups" (user sees only profile + sounds). 6) Style: headings mix Title Case
  ("Thailand Destinations We Cover", "Popular Tours & Experiences") and sentence case; "HELP CENTER" (US) on an otherwise UK-spelt
  site; landing "Sign up — It's Free" + "Everything a travel agent needs" on the team's own tool; gallery captions repeat ("Krabi" x4,
  "Railay, Krabi" x3); Tiger Park card (Pattaya) uses a Chiang Mai photo (credits say so). Good: chat visa answer is hedged ("rules
  change, check the embassy"), wish date right (Fri 1 Jan), no lorem/test text, all CTAs present. Not checked: Hindi texts, every chat
  answer, every toast, the owner's own edited tour list (kept in his browser), real vouchers / PDFs of real clients.
- Build 117 LIVE (30 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (known since 110) and 3 FESTIVAL-DAY test artefacts, same on build 116, pass with FX_TIME on a normal day: part7 phone + WebKit (New Year wish makes the Home photo taller, the search card is below the fold and its scroll-in animation (sfx, translate 56px) has not run; after scrolling the gap is 18px) and WebKit part3 "Same thing" (WebKit cannot type the date, the 2nd line went to the next day); screenshot diffs only Services 1920 text-edge pixels): owner "Part 14 fix karo". Audit Part 14 findings fixed: audit Part 14 findings. Done in src (style a11y117css + script
  a11y117 before part3fix110css; hp-acc markup): 1) dark mode selected tab / chip text on the gold #174C3C -> #123F31 (4.28 ->
  5.13:1; Rates tab, My Lists jump, Settings side item, service pills, sd-pill, lpb seg/print, list-more hover) + the locked
  website "Login ➜" button (same pair, light too, found while fixing); themes recolour it like every brand green (blue theme
  checked); light-mode tabs unchanged (white on green). The audit said "phone light" too: wrong, that test ran with dark synced.
  2) "Back to top" is inert while invisible (page top / over footer); if it had the cursor, the cursor goes to the page.
  3) Settings file buttons: NOT a bug (the ring is on the label, .file-btn:focus-within, since long; test checks it).
  4) landing: website top bar is inert while the first page / log-in box covers it (one banner); role=list/listitem removed
  from the destination cards (figure). 5) parts that scroll by themselves get tabindex=0 only while they really scroll
  (log-in photo side on short laptops, phone trips row + tour-packages row, named regions) + focus ring. axe 0 problems on
  every checked page. Test tests/t_a11y117.js 46 (+ VP=phone WebKit 11). Backup: scratchpad bak_src_v116_before117_a11y.html.
- Audit Part 14 DONE (30 Dec 2026, read-only, reported in chat, nothing changed): accessibility, live build 116, Chrome, test cloud
  (admin). axe-core 4.14 (WCAG 2.0/2.1/2.2 A+AA + best practice; installed in scratchpad only) on landing, log-in box and 7 pages,
  laptop light + dark and phone. Clean: all 7 admin pages laptop light; labels on every box, button names, alt texts, lang, no
  tabindex > 0, skip link "Skip to main content", 1 main, focus ring on every Tab stop, nav click moves focus to the page H1,
  log-in empty -> role=alert "Please enter your name." + aria-invalid + focus on the box, closed chat is inert, 30
  reduced-motion rules. Findings (owner has NOT asked to fix): 1) selected tab/chip = green text #174C3C on gold #C6A76B = 4.28:1
  (needs 4.5:1) on phone (light) and laptop dark: My Lists "Costings" jump, Saved Rates active tab, Settings active side item;
  2) "Back to top" button takes Tab focus while invisible (opacity 0 at page top) on Home / My Lists / Rates; 3) Settings: the two
  hidden file inputs (Restore Backup, Upload old vouchers) take Tab focus without a visible ring (the visible part is the label);
  4) landing: 2 header (banner) landmarks without names, 7 items with role=listitem on an element that does not allow it;
  5) scroll boxes without keyboard focus: log-in photo side (.lg-side, laptop) and the phone landing trips row (.hx-exp-grid).
  First quick Tab scan showed many "hidden/off-screen" stops = fade/scroll animation timing (700 ms wait: gone). Not tested:
  real screen readers (NVDA / VoiceOver / TalkBack), WebKit/Firefox keyboard, 200% zoom text-only, the costing form errors,
  Create Itinerary frame.
- Audit Part 13 DONE (30 Dec 2026, read-only, reported in chat, nothing changed): SEO, live build 116. The site is HIDDEN from search
  engines on purpose: index.html, itinerary.html, 404.html and the public copy src/index.html all have <meta name="robots"
  content="noindex, nofollow"> (right for a private team tool; Google traffic belongs on hippotravel.in, not checked here).
  Good: title "Hippo Travel – Costing & Itinerary" (35 chars), description 108 chars, lang="en", viewport, theme-color, full
  Open Graph + Twitter card (og-image.jpg 1200x630 real size, answers 200) so WhatsApp/Facebook previews work, 404.html gives a
  real 404 + noindex, all visible images have alt (2 decorative alt=""), no link without text, all target=_blank links have rel.
  Notes (not errors for a noindex site): no robots.txt / sitemap.xml (404; do NOT add "Disallow", Google must be able to read the
  noindex), no canonical, no structured data; one page address for everything (pages do not change the URL or the title);
  logged-out first page has 2 visible H1 ("Thailand Travel Costing ..." + the Home "Good morning" H1 behind it) and the chat
  heading H2 comes before the H1; src/index.html is a second public copy (also noindex). dup_*.png in the repo folder are local
  only (.git/info/exclude, live 404). Not checked: whether Google already lists the site (no Google search from the cloud),
  links to instagram / google maps (not reachable from the cloud; Part 7).
- Speed Step 3 Phase A TRIED on copies only, NOT done (30 Dec 2026, owner "Step 3 Phase A karo"). Prototype on copies of build
  116 (slow 4G + 4x CPU, phone, 2 rounds): all style moved to ONE file loaded async (best case for the first page) -> much WORSE:
  splash gone 7.5 s (was 3.1), Google FCP 7.4-7.7 s (was 4.4), page ready 10.5 s (was 6.0) (the style file competes with the page
  and the boot code); the same file loaded normally (blocking) -> dark first paint 1.8 s (was 0.26), splash gone 2.8 s (0.3 s
  better), FCP same 4.4 s. Real critical-CSS split would also need: theme recolour of a late sheet, style ids used by code, cascade
  order checks. Gain <= 0.3 s for a big risk -> stopped, src/index.html unchanged (build 116).
- Speed Step 3 PLAN given (30 Dec 2026, owner "Step 3 ka plan do"), nothing changed. Measured locally (copies of build 116, same
  gzip server, slow 4G + 4x CPU, phone): page 541 KB gzip = code 346 + style 141 + markup 50. First paint (dark) 0.26 s, splash
  logo 1.1 s, splash gone / first page visible ~3.0 s (hideSplash runs when the parser reaches it, ~34% into the file), Google FCP
  4.3 s, whole file downloaded 5.3 s. Copy WITHOUT style: FCP 0.36 s -> the 141 KB style at the top of <body> holds the first paint.
  Copy with ALL code moved to one deferred file: FCP same, LCP WORSE (6.8-7.3 s: the first page needs the boot code). Repeat
  visits use the browser copy (etag / 304). Recommendation told to the owner: Step 3 = big rewrite with risk; gain only on a
  FIRST visit on a slow phone.
- Speed Step 2 TRIED, NOT LIVE, all undone (30 Dec 2026, owner "Step 2 shuru karo": Costing Sheet click faster). Measured locally
  (admin, 1366, CPU 4x slower, trace): FIRST open of the sheet ~900 ms, later opens ~380 ms (1x CPU: ~160 / ~95 ms). The layout
  code all() runs only 2x per open (swap at once + soon 70 ms); the time is the browser restyling the whole page (~120-140 ms per
  full restyle at 4x, 6,500 CSS rules / 5,416 !important) + the first-ever layout of the sheet + focus. Tried: swap() via
  requestAnimationFrame (one pass per frame) -> later opens got SLOWER (~380 -> ~450 ms), undone. No safe gain found without a
  CSS clean-up (design risk, owner rule 1). src/index.html unchanged (build 116). On a normal laptop 160 ms is under Google's
  "good" limit (200 ms).
- Speed Step 1 TRIED, NOT LIVE, all undone (30 Dec 2026, owner "Speed fix plan do" -> "Step 1 shuru karo"): 1) preload of the
  first page's top photo (h-nang-yuan-v2-*, same file as the styles pick) when logged out; 2) Overview photo (b-contact) asked
  only after load. Measured A/B on this computer (same gzip server, slow 4G + 4x CPU, 3 rounds): 2) made Google's LCP much WORSE
  on phones (4.4 s -> 7.5-8.6 s: the Overview header painted UNDER the first page is the LCP element there) -> removed; 1) photo
  bytes ~0.7 s earlier, but phone LCP same and laptop LCP 0.4-0.6 s WORSE (the photo takes bandwidth from the 545 KB page, page
  ready later; with or without fetchpriority high). Not deployed, src/index.html unchanged (still build 116). Real bottleneck
  = the size of index.html (plan Step 3).
- Audit Part 12 DONE (29 Dec 2026, read-only, reported in chat, nothing changed): speed, measured on the LIVE site (build 116),
  Chrome headless from the cloud (scripts in scratchpad a12/). Server: GitHub Pages (Fastly), TTFB ~0.11-0.3 s, gzip for html/js
  (no brotli), cache-control max-age=600 for EVERY file (GitHub Pages fixed, cannot be changed; repeat visit within 10 min = 0 KB).
  Page = ONE index.html 2.0 MB (gzip 549 KB): ~700 KB inline CSS + ~1.13 MB inline JS, 5,000-8,800 DOM elements; no lazy JS.
  Landing (logged out) 1366 fast: FCP/LCP ~0.95 s, CLS 0.0002, 17 requests, 1.47 MB (hero h-nang-yuan-v2-1800 373 KB = LCP; also
  b-contact-1200 66 KB for the logged-in Home + b-1/2/3-1200 lazy). Slow 4G + 4x slower CPU: phone (Pixel 5) FCP 4.6 s, LCP 6.0 s
  (Google "poor" > 4 s), CLS 0.04, long tasks 1.2 s; desktop LCP 6.1 s. Bottleneck: the 549 KB page itself (~2.8 s on slow 4G) +
  the 373 KB hero photo downloading at the same time + parsing 1.8 MB inline code. Clicks (INP, admin, test cloud): Costing Sheet
  160 ms (1x) / 576 ms (4x CPU, "poor" > 500) / 200 ms phone; other pages 16-144 ms; typing 32-72 ms. Costing Sheet click cost =
  style recalc ~130 ms + layout reads (size/fitQ) — big CSS. No layout shift without input. 26 image files in assets/img are not
  named anywhere (th-*-800/-v2, hp/b-1, b-2, h-nang-yuan, ...): never downloaded, no speed effect. Not tested: real phones,
  Lighthouse, WebKit/Safari timings, real Firebase network, users far from the CDN.
- Build 116 LIVE (29 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (0-items question, known since 110), 1 WebKit browser crash auto RETRY 46/46; screenshot diffs only Home greeting time of day, footer version, known 1px tablet settings shift; live Chrome t_part11 10, t_sameprefs 33, t_phone 16, t_noshake 25, t_firstpaint 5, t_clock115 11; live WebKit t_part11 10, t_iphone 32): owner "Part 11 fix karo" + "sab kamiyan thik kro" (audit Part 11 = security, reported in chat). Done: the old built-in admin password hash/salt removed from the code (admin login is Firebase since earlier builds; isDefaultPass returns false); the login copy goes into a cookie ONLY when localStorage cannot be used (then Secure on https), old cookie copies are removed while localStorage holds the value; after an admin login with a password under the website rule (8+, letters + numbers) a note asks to change it in Settings; an e-mail address that was pasted by mistake into one tour template's "bring" list (assets/itinerary-tours.js) removed (saved vouchers unchanged). Found while fixing: index.html already hides itself inside another website's frame (antiClickjack, old) — the audit had counted buttons, not checked it was hidden; nothing added. NOT changed (told the owner): 'unsafe-inline' in the CSP (~350 inline handlers + 81 inline scripts = big rewrite), login tokens in localStorage (moving them would log people out on refresh), Firebase password policy + Firestore rules (Firebase console), name + phone login (owner, build 108). Test tests/t_part11.js 10 (Chrome + WebKit; live 115 fails 5). The old admin password is still in git history: owner told not to use it again. Backup: scratchpad bak_src_v115_before116.html.
- Build 115 LIVE (29 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (0-items question, known since 110) and WebKit t_phone 5/16 (reload hiccup: cookie note covered Save; re-run 16 x3), 1 WebKit browser crash auto RETRY 38/38; screenshot diffs only footer/About version, PDF time stamp, Services text-edge pixels; live Chrome t_clock115 11, t_sameprefs 33, t_presence 14, t_phone 16, t_noshake 25, t_firstpaint 5, t_part3 30; live WebKit t_clock115 11, t_iphone 32): owner "Part 10 fix karo". Done: finding 1 (wrong device clock). Every cloud
  answer carries the cloud's time (updateTime / readTime); api() learns the difference to this device (learn(), localStorage
  travelCloudSkew) and every updatedAt is written as window.hxSrvNow() (13 places); the admin's "last look" marker too; before the
  first upload of a page one small runQuery (limit 1, at most 1 read) teaches the clock (clockFirst). Admin computers make ONE full
  look after this build (travelCloudDlFix115) so records missed before 115 come in (costs one full read of all records once).
  Test tests/t_clock115.js 11 (device 2 h behind + 3 h ahead, later change, old missed record, no copies; Chrome + WebKit; live 114
  fails 6). NOT changed (told the owner): 2) COST-001 for two users is the existing design "each person has their own serial"
  (renumber(), comment in src) — changing it would change existing numbers; 3) read cost: incremental download for users needs a
  composite index (owner + updatedAt) made in the Firebase console; 4) backups / PITR and 5) rules are Firebase console settings;
  6) deleted data kept on purpose. Backup: scratchpad bak_src_v114_before115.html.
- Audit Part 10 DONE (29 Dec 2026, read-only, reported in chat, nothing changed): database. No access to the real Firestore (not
  probed: production data); checked from the code + the test cloud (tests/fbmock.js). Model: Firestore collections costings /
  drafts / vouchers (+ drafts kind profile / prefs / presence, shared/main = Saved Rates etc.); doc id <uid>_<device>_<local id>;
  fields owner, ownerKey, ownerName, data (whole record as ONE JSON string), updatedAt (client clock), deleted, kind. No tables /
  foreign keys (NoSQL); queries need only Firestore's automatic one-field indexes. In the browser everything is in localStorage
  (~5 MB per site; "This browser is full" message exists). Records > 880,000 chars stay local; data: photos > 150 KB not sent.
  Delete = soft (deleted:true, data kept as the admin's backup; never removed). Findings (owner has NOT asked to fix):
  1) CONFIRMED in the test cloud: admin's later downloads ask only "updatedAt >= last look - 5 min" and updatedAt is the WRITING
  device's own clock → a phone/laptop whose clock is 2 h behind: its new costing never reached the admin computer that had
  already looked (a fresh admin computer got it); marker travelCloudDl is reset only on admin reconnect. Fix idea: server time
  (commit with REQUEST_TIME transform) or compare updateTime. 2) CONFIRMED: two users both get COST-001 (number counted per
  browser) → the admin has several quotations with the same number. 3) Read cost: a user downloads ALL own records every 5 min
  while the tab is open (no "since"), e.g. 300 records x 12/h x 8 h = ~29k reads a day per person (Firestore free plan 50k/day).
  4) Backup: only the admin's manual JSON download + soft delete; no automatic backup / export (Firestore backups or PITR are
  console settings, unknown). 5) Validation / permissions: only in the browser + Firestore rules (rules not in the repo).
  6) "Delete my account" / deleted costings stay in the cloud (on purpose for the admin) — note for privacy requests.
  Not tested: real Firestore, its rules, indexes, real data size, real duplicates.
- Part 9 fixes DONE (29 Dec 2026, owner "Part 9 fix karo"): only ai-worker changed (NOT deployed anywhere, the website files
  index.html / src / itinerary.html are untouched, no build number change, no site regression needed). worker.js: no LIMITS KV →
  AI and voice refuse with 503 "daily limits are not set up" (ALLOW_NO_LIMITS="1" only for an own-computer test); limit per
  internet address (CF-Connecting-IP: IP_DAILY_LIMIT 200 questions, TTS_IP_DAILY_CHARS 25000) because anyone can make new
  logins; refused logins get only "Please log in to the website again." (reason goes to the Cloudflare log via note(), never
  the token or the text); voice key checked before counting; unknown Google key id → key list loaded once more (rotation,
  at most once a minute). README + wrangler.toml say the KV is REQUIRED. Tests 24 → 32 (all pass in a scratch copy with npm ci;
  old code fails check 8). NOT fixed (told the owner): exact counting needs a Durable Object (bigger change); name + phone
  cloud login stays (owner's choice, build 108); Firestore rules / server-side block need the owner's Firebase console.
  Backup: scratchpad bak_worker_v114/.
- Audit Part 9 DONE (29 Dec 2026, read-only, reported in chat, nothing changed): backend code. There is NO own server live: GitHub Pages
  (static files) + Firebase (Auth via identitytoolkit/securetoken REST, Firestore REST from the browser). ai-worker (Cloudflare
  Worker: /  = AI chat, /tts = voice) is in the repo but NOT deployed (HIPPO_AI_URL / HIPPO_TTS_URL empty). Worker checked in a
  scratch copy: npm ci, npm audit 0, its 24 tests pass (fake Google keys + fake Claude), SDK 1.14.0 has the system-role message
  and fallbacks it uses; AI answers are escaped in the chat (aiHtml uses esc). Findings (owner has NOT asked to fix):
  1) wrangler.toml KV LIMITS is commented out → if deployed like this there are NO daily limits (countToday returns ok);
  2) "only logged-in people" = any Firebase e-mail account, and anyone can make one with the public apiKey (signUp) → per-person
  limit can be bypassed by new accounts, only the global limit holds; Origin check only stops browsers; 3) KV counting is
  read-then-write (parallel requests slip past, documented "approximate"); 4) 401 answers send the token error text (detail);
  5) chars counted before checking the voice key. Site/Firebase: user cloud login = e-mail + password made from name + phone
  (sha256 of known text) → whoever knows a user's name + phone can open that cloud account (same as the website login the
  owner chose to keep, build 108 "nhi bano"); admin role in the page is a localStorage key, real admin power = admin Firebase
  e-mail + Firestore rules; block list and "admin only" checks run in the browser, so they hold against a cloud user ONLY if the
  Firestore rules also say so (rules not in the repo, not testable here); refresh tokens kept in localStorage (no cookies, no
  sessions on a server); no server logs (Firebase console has usage). Not tested: real Firestore rules, real Firebase, real worker.
- Build 114 LIVE (29 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (0-items question, known since 110); screenshot diffs only footer/About version, PDF time stamp, known 1px tablet settings shift; live Chrome t_part8 1366 5 + 390 5, t_noshake 25, t_firstpaint 5, t_part7 13, t_part3 30, t_print 12; live WebKit t_part8 5, t_iphone 32): owner "Part 8 fix karo". Done (safe ones): 1) the 5 esc() copies that did not escape ' (festival wish, Word .docx writer, voice list, client summary + one more) now escape it like the other 18 (&#39;; the .docx stays valid XML, checked with a parser); 2) build tool terser 5.36.0 -> 5.51.4 (npm audit 0; index.html only loses extra brackets around functions, 4 KB smaller, same code). Test tests/t_part8.js 5 (laptop + WebKit phone). NOT done, told the owner why (big rewrites, risk > gain, need his clear "haan"): merging the 30 showPage wrappers, removing !important / patch style blocks, filling the 394 empty catch, removing dead hx1-ie / lpEd code (partly still used: hx1-ie-on marks the item line being edited), lazy-loading unused JS. src/index.html stays public (GitHub Pages serves every file of main; it holds no secrets). Backups: scratchpad bak_src_v113_before114.html, a8/package*.json.
- Audit Part 8 DONE (29 Dec 2026, read-only, reported in chat, nothing changed): frontend code. Files: src/index.html 2.2 MB / 27,751 lines (120 <style> 758 KB, 111 inline scripts 1.37 MB, no framework, no npm in the page), itinerary.html 344 KB, 404.html, assets/itinerary-tours.js, pdf.js 3.11.174 (used with isEvalSupported:false = CVE-2024-4367 blocked), voice models 242 MB in assets/voice. Runtime (Chrome, test cloud, admin, 11 pages x 4 sizes x 5 rounds): 0 page errors, 0 duplicate ids, no memory/listener/DOM growth, idle CPU ~0.1 s per 10 s, 19 timers always on (250 ms .. 5 min, most skip when the tab is hidden), 138 MutationObservers (4 watch the whole body), broken localStorage values (8 keys) do not break the page, a costing named <img onerror> did not run. Console: only 404s of cloud notes that do not exist yet (normal) + blocked fonts in tests. Findings (owner has NOT asked to fix yet): showPage wrapped 30x (+confirm/calculate 10x, resetNewEntry/logout/finishLogin 8x) = fragile chain; 5,416 !important + 25 "fix" style blocks layered on each other; 394 empty catch {} (errors hidden); esc() written 23x in 9 versions (some do not escape '); ~1.1 MB of 2 MB JS never ran in the test round; ~half of the 6,500 CSS rules never matched (many are for windows/print/festival, not proof of dead); dead code kept: hx1-ie (95 refs) + lpEd (25) since build 105; src/index.html is also served publicly (2.3 MB copy); tools/terser 5.36 has a moderate advisory (source-map leak, build only, no source maps made); ai-worker npm audit 0. Firebase web apiKey in the page is normal (public by design, protection = Firestore rules). Not tested: real slow phones (CPU), real Firebase, Safari/Firefox for this part.
- Build 113 LIVE (28 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (0-items question, known since 110) and WebKit t_tickets (test-browser crash twice, re-run 3x: 1 crash, 38, 38); screenshot diffs only footer version, PDF time stamp, About page shorter (9 credit lines gone), Services/dashboard 1920 text-edge pixels; live Chrome t_part7 1366 13 + 390 13, t_noshake 25, t_firstpaint 5, t_part3 30; live WebKit t_part7 13, t_iphone 32): owner "Part 7 fix karo" (all 5 audit Part 7 findings). 1) Overview search: the
  action cards (.big-actions, margin-top -72px over the photo) sat on the results' last line → while results are shown the cards
  get margin-top 18px (no search: unchanged -72px). 2) Search heading counts ALL matches; > 6 → "See all N in My Lists →" (opens
  My Lists with the same search; for costings the travel-date filter is set back to All dates). 3) Restore Backup: a .json with
  none of the backup parts → "This is not a Travel Pro backup file … Nothing was changed." (no confirm, no reload); real backups
  unchanged. 4) Help chat closed by × / Esc / button → cursor back on the opener or a visible chat button (the round button is
  hidden while the chat is open, so the old code found nothing). 5) Photo credits: 9 lines removed for photos never shown
  (Wat Arun night + day, Grand Palace, Maya Bay, Railay boat, Banana Beach, Ko Chang infinity pool (hidden log-in figure, display
  none at 320..2560), 2 clouds); kept: hippotravel.in cards, Safari, Tiger, Cruise, Cabaret, Yacht (shown on the landing page).
  Code: style part7fix113css + script part7fix113 (before part3fix110css), home search script (csAll/vsAll, data-hs-all),
  importBackup wrapper (build 113 check). Test tests/t_part7.js 13 (1366, 1920, 1024, 390, WebKit 390 + 1024; live 112 fails it).
  Backup: scratchpad bak_src_v112_before113.html.
- Build 112 LIVE (28 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (0-items question, known since 110), 1 WebKit browser crash auto RETRY 38/38; screenshot diffs only footer/About version, PDF time stamp, 1px tablet dark settings flake; live Chrome t_zoom112 390 8 + 1024x768 8 + laptop 6, t_noshake 25, t_firstpaint 5, t_part3 30; live WebKit t_zoom112 8, t_iphone 32): owner "iPhone zoom fix karo" (audit Part 6 finding 1). On touch screens only
  (`@media (hover:none) and (pointer:coarse)`: iPhone, iPad, Android phones) every type-in box (input / select / textarea, not tick
  boxes) gets 16px letters, so iPhone Safari does not zoom when a box is tapped. Was 15px (phone) / 14px (tablet) in costing Client &
  trip + margin / advance, 13-14px in the iPad-landscape costing forms, 15px voucher notes, 14-15px inside Create Itinerary on iPad
  landscape. Style iosZoom112css in src (before part3fix110css) AND in itinerary.html <head> (its own file). The rule uses
  html:not(#hx112a#hx112b#hx112c) only to be stronger than the costing's "#dashboard ... !important" font rules. Laptops / mouse:
  unchanged (test checks). No box was bigger than 16px on touch, so nothing got smaller. Box sizes and layout unchanged (form
  heights equal at 390/320/844x390/1024x768/1024x1366). Test tests/t_zoom112.js (phone, iPad landscape, laptop, WebKit phone;
  build 111 fails it). The zoom itself cannot be seen in the test browsers: real iPhone NOT tested. Backups: scratchpad
  bak_src_v111_before112.html, bak_itin_v111_before112.html.
- Audit Part 7 DONE (28 Dec 2026, read-only, reported in chat, nothing changed): every feature tried with real clicks (Chrome 1366,
  + 1920 / 1024x768 / 390 for Home search), test cloud only, the reset e-mail request faked (no real mail). Working: menu, 28 links
  (Wikimedia + hippotravel.in answer 200; Instagram / Google Maps not reachable from the cloud), search in My Lists / Help / Saved Rates
  (4 tabs) / Home (Open opens the costing), My Lists sort + travel-date filter, toasts (go after ~6 s), Theme window + chat close with
  Esc, chat answers, PDF-voucher upload messages, backup download + broken-file message, admin password change checks, forgot password
  (same answer for any e-mail), sign-up checks, + the 80 regression checks. Not on the site: payment, checkout, contact form (phone /
  WhatsApp / e-mail links instead), pages of results, user passwords (name + phone login). Findings (owner has NOT asked to fix yet):
  1) Home search results: the LAST line ("No itinerary found." or the last result) is hidden behind the 4 action cards (Create New
  Costing ...) at 1366, 1920, 1024, 390; 2) Home search shows at most 6 costings / 6 itineraries and the heading then says "(6)" even
  when 9 match, no "show all"; 3) Restore Backup takes ANY .json (e.g. {"hello":1}): "0 new ... restored successfully" + reload
  instead of "not a backup file" (nothing lost, checked); 4) chat x close: the cursor does not go back to the chat button;
  5) Photo credits still list 7 photos that are no longer shown (Wat Arun night/day, Grand Palace, Maya Bay, Railay boat, 2 clouds). → all fixed in build 113.
  Not tested: real reset e-mail, AI chat server, voice, real iPhone.
- Audit Part 6 DONE (28 Dec 2026, read-only, reported in chat, nothing changed): responsive, Chrome 13 sizes (320x568 .. 2560x1440, phone landscape 844x390, iPad 768/1024 portrait, 1024x768), admin pages + landing + log-in box + phone menu + Theme window. No sideways scroll, no page errors, phone menu reachable everywhere (landscape: the menu scrolls), Theme window Done always on screen. Findings (owner has NOT asked to fix yet): 1) costing "Client & trip" boxes (12) are 15px on phone / 14px on tablet + voucher notes 15px → iPhone Safari zooms in when they are tapped (rule "16px stops iOS zoom" exists at line ~1138 but later rules override it; zoom itself NOT tested, cloud has no real iPhone); 2) landing destination photos d-*.webp are only 337px wide → soft on phones/iPads (need 500-770px; fix would be Real-ESRGAN copies); home photo b-contact-720 on phones and b-1-1200 on iPad portrait a little under size; 3) touch sizes on phone/tablet: footer links 20px tall, photo-credit links 16px, sound switch 22px, Edit pens 24x22 + Add Custom 28px on iPad 1024x1366, margin box 31px; 4) iPad 1024x1366 quotation labels 10px; PDF preview text 9px on phones (it is a scaled A4 page).
- Audit Part 5 DONE (28 Dec 2026, read-only, reported in chat, nothing changed): page layout (original audit list PART 5). Chrome 9 sizes (320..2560) x 11 pages (admin) + landing + log-in box; WebKit 1366 + 390. No sideways scroll anywhere, no page errors, no real overlap. Things that LOOK like problems in a scan but are on purpose: chat button half tucked at the right edge at page top/end (fab-tuck), Back to top hidden over the footer (sfx-dodge), sections fade out after scrolling past (sfx), the 1024x768 costing form scrolls inside its own column (lr-main), shine on Sign up buttons. Small notes only: photo-credit links 16px tall on phones; CSS has 33 z-index values (up to 2147483100), 24 fixed + 12 sticky rules, 45 max-widths (hard to look after, not a visible bug).
- PDF business parts (bank/UPI, cancellation, inclusions/exclusions, GST/TCS): owner said NO on 28 Dec 2026 ("Kuch nhi dalo samje na"). Do NOT add them and do not propose them again unless the owner asks.
- Build 111 LIVE (28 Dec 2026, owner "Haan live karo"; regression all passed except costing-word-backup (differs only by the 0-items question, known since 110); screenshot diffs only footer phone + version, per person "Adult 0 THB", PDF header phone, landing / About text; live Chrome t_small111 1366 13 + 390 13, t_help 19, t_part3 30, t_noshake 25, t_firstpaint 5, t_lists 118; live WebKit t_small111 13, t_iphone 32): owner "Chhote fix pehle" (the small fixes from audit Part 4). Done in src:
  Help → Costing: "Where are my saved costings?" names 📋 Copy, Sort, Travel date; new questions "How do I make a new costing like
  an old one?" (Copy) and "The item I need is not in the list" (ask the admin to add it in Saved Rates); card now "6 questions".
  Per person (money2) written like the totals (hxMoney: "Adult 0 THB", 1,500, 0.30; was always .00), also in the PDF per-person
  boxes. Phone written one way: +91 63506 06267 (About card, chat answers, default companyPhone); the footer shows a SAVED old
  value 0XXXXXXXXXX as +91 XXXXX XXXXX (hxPhoneShow, display only, saved company details not changed). Found while checking: the
  footer said "Version: 15 Dec 2026 (68)" (fixed text since build 68) → now made from SITE_BUILD. Landing text + About card
  said "platform that helps travel agents", "Who we are" said "our own tool" → owner: "Apna tool wala" → both now say it is
  Hippo Travel Group's own website / own tool for its team (same length, landing still 4 lines). Test tests/t_small111.js 13
  (laptop, phone, WebKit phone; build 110 fails it). Backup: scratchpad bak_src_v110_before111.html.
- Audit Part 4 DONE (28 Dec 2026, read-only, reported in chat, nothing changed): content, browsers, business, missing features,
  score, roadmap. Firefox can be tested: install it into the scratchpad only
  (`PLAYWRIGHT_BROWSERS_PATH=<scratch>/pwff node <playwright>/cli.js install firefox`, then BR=firefox URL=http://localhost:8765,
  NOT .../index.html: lib.js adds it). Firefox 1366: t_part3 30, t_tickets 38, t_phone 16, t_lists 118, t_noshake 25, t_help 19,
  t_dates 10 (only when the test clicks the "mm" part of the date box; a click in the middle puts Firefox's typing in the year);
  t_print cannot run (Playwright makes PDFs only in Chromium). Findings for the owner (NOT asked to fix yet): Help page does not
  explain 📋 Copy / Sort / Travel date filter / "ask the admin to add it"; per person always 2 decimals (money2: "Adult 0.00 THB")
  while totals use hxMoney; phone written "063506 06267" and "+91 91166 06780"; landing says "platform for travel agents",
  About says "our own tool"; missing business parts: GST/TCS line, quote valid-till, Terms/cancellation/Exclusions on PDF,
  bank/UPI details + payment list, status Draft/Sent/Confirmed, exchange rate, Hotel saved rates, admin reports, client list,
  WhatsApp share, install as app. Old iPhones that cannot get iOS 16 (6s/7/SE 1st) do not know @container / color-mix (not tested).
- Build 110 LIVE (28 Dec 2026, owner "Haan live karo"; regression: all passed except 2 WebKit page-reload timeouts at test start (t_sameprefs, t_tickets; re-runs 33 x3, 38 x4) + costing-word-backup differs only by the new 0-items question; screenshot diffs only known Services / tablet dark settings / PDF time stamp; live Chrome t_part3 1366 30 + 1920 30, t_lists 118, t_noshake 25, t_firstpaint 5; live WebKit t_part3 30 (29 once when 7 tests ran at the same time), t_iphone 32): owner "Part 3 baaki fix karo" (the other audit Part 3 findings). Done (style +
  script part3fix110 at the end of src, script money110 in <head>): notes that never block the work: past travel date, currency not a
  3-letter code, currency changed while items exist ("prices are not converted" — no real conversion: there is no exchange-rate
  source, and saved rates are in their own currency), same item twice on the SAME date (different dates = normal, e.g. two airport
  transfers), hotels' nights > trip nights; number boxes say when a typed number is changed ("Qty: 0 was changed to 1"; only for the
  person's own typing); Save with 0 items asks first (OK still saves the client details: PDF/Word already needed items); money with
  paise always 2 decimals (hxMoney: 0.3 → 0.30, whole amounts unchanged); currency box offers a list of codes (datalist) and writes
  capitals. My Lists: "📋 Copy" on every costing row (opens it as a NEW costing with a new number, the saved one is not touched;
  buttons a little closer together on >= 1220px so the row stays ONE line in the same 520px; phone: Print / Word / Copy / Delete in
  one line), Sort (newest / travel date / name / total) + Travel date filter (upcoming / past / this month / next month / none).
  Dead code removed: old chatbotKB list (wrong text, replaced long ago by window.chatbotMatch), retired photo CSS urls + the 6 files
  hero-thailand-* / home-krabi-* (they were never downloaded any more). NOT changed (limits, told to the owner): assets/shared-data.json
  stays public (GitHub Pages cannot hide a file; moving it into Firebase needs rules that cannot be tested here); Firestore rules are
  not in the repo (only the owner can copy them from the Firebase console). Test tests/t_part3.js 30 (Chrome 1366 + 1920, WebKit);
  t_lists expects the Copy button. Backup: scratchpad bak_src_v109_before110.html.
- Build 109 LIVE (27 Dec 2026; regression ALL CHECKS PASSED, no RETRY; screenshot diffs only the known Services text-edge pixels; live Chrome t_phone laptop 16 + phone 16, t_keyboard 14, t_noshake 25, t_firstpaint 5; live WebKit t_phone 16, t_iphone 32): audit Part 3 (functions + code, read-only) reported in chat; owner: "Phone bug pehle".
  Bug: a user account was found from the LAST 9 digits of the phone only (regKey / credsFor / samePhone), so 98290 77777 and
  88290 77777 were ONE account: the same name + the other number opened the first person's costings, a different person with
  that number could not sign up ("already exists"), and his own "Delete my account" could mark the first person deleted.
  Done (cloudAccount in src): existing accounts keep their record (nothing in the cloud is changed or moved); the FULL number saved
  in the profile decides whether it is this person (samePerson: both numbers complete and different → not this person); then the
  number gets its own record `phone:<full number>` (regKeyFull). Sign-up / log-in / old name-based accounts / selfDelete use it.
  A normal new number still gets the old kind of record. NOT changed: the admin block list still matches the last 9 digits
  (blocking one number also blocks its look-alike; changing it would unblock people already blocked); numbers shorter than
  10 digits (some foreign) behave as before. Test `tests/t_phone.js` 16 (Chrome laptop + phone, WebKit phone; live build 108
  fails it). Not tested on the real Firebase (only the test cloud). Backup: scratchpad bak_src_v108_before109.html.
  Audit Part 3 other findings (owner has NOT asked to fix yet): past travel date taken silently; currency is free text (THB→INR
  does not convert, no warning); hotel nights > trip nights no warning; same item twice no hint; costing with 0 items saves;
  money shown with 1 decimal ("0.3"); qty 0 → 1 silently; no "copy whole costing"; My Lists has search only (no date filter /
  sort); dead code (old chatbotKB with wrong "Google / email" text, retired-photo CSS rules + files, not downloaded);
  assets/shared-data.json (16 transfer rates + company details) is public; Firestore rules not in the repo. Audit Part 4
  (content, browsers, business, missing features, score, roadmap) still to do.
- Build 108 LIVE (27 Dec 2026; regression ALL CHECKS PASSED, no RETRY; screenshot diffs only the known Services text-edge pixels; live Chrome t_keyboard laptop 14 + phone 14, t_noshake 25, t_firstpaint 5; live WebKit t_keyboard 14, t_iphone 32): owner asked for an A-Z audit; Part 1 (security, speed, SEO, a11y scan) and Part 2
  (design / text / spacing / layout / mobile, 6 sizes x 11 pages x user/admin) reported in chat, nothing changed by the audit.
  Owner: "nhi bano" to the user-login (password / OTP) plan → NOT doing it; the name + phone login stays as it is (only in the report).
  Owner then "Pehle yeh theek karo" (Part 2 findings). Fixed only the two real bugs: 1) first page (logged out): Tab got stuck on the
  4th button "Log in" (the next link, a photo credit inside the closed "Photo credits" box, cannot take the cursor → the trap looped);
  now the trap skips what cannot be focused, includes the "Photo credits" summary + destination cards, and goes on. 2) log-in /
  sign-up box: Tab went out to the website menu behind it (typed text landed there); now Tab / Shift+Tab stay inside the box (only
  while nobody is logged in). Not changed (design, needs owner OK with preview): the 50 font sizes / 11 button corner sizes / 9 input
  heights, small Edit pills, COST chip line on phone, H1 counts. Checked, no change needed: the phone chat button tucks aside while
  scrolling (fab-tuck); Space Grotesk is used on purpose (footer headings, Home cards, PDF details), it is not a leftover font.
  Test `tests/t_keyboard.js` 14 (laptop, phone, WebKit phone; build 107 fails 8). Backup: scratchpad bak_src_v107_before108.html.
- Build 107 LIVE (27 Dec 2026, owner "Haan live karo", after live: "ok aacha hai"; owner checked on the REAL Firebase: admin saved a rate from the costing, it showed in Saved Rates on another device; 2nd regression ALL CHECKS PASSED (2 WebKit test-browser crashes, auto RETRY
  46/46 + 38/38); screenshot diffs only the known Services text-edge pixels + tablet dark settings flake; live Chrome t_ownrate
  laptop 38 + phone 38, t_tickets 38, t_noshake 25, t_firstpaint 5, t_onescreen 1100x620 146; live WebKit t_ownrate 38, t_iphone 32): owner asked about the admin
  saving a rate from the costing: "jish thr se save rate wale page me ... usko thik kro" → (misread as Adult+Child for Transfer,
  refused: "transfer me jis thr se hai ushi thr se bano", removed) → "transfer me car van suv ka rate lgta hai" → "jese hi jish chiz
  ka rate save krna hoga to uska dialogue box opne ho rate save kr le or fir wo band ho jaye admin me" → "wo dialogue box same to
  same save rate jesa hona chaiye ... transfer ka alg or sic ka alg or ticket ka alg" → "user ko kuch nhi hona chaiye jb tak admin
  ne rate save nhi kiya hai wo us ka costing nhi kr skta hai ... type on wala hata do user me se".
  Done: ADMIN picks a name that is not in the list ("✏️ Add “…” — save its rate" or "Type my own") in Transfer / SIC / Entry Ticket /
  Meal (also the ticket of Transfer → With Ticket and "+ Add another ticket") → a window = the Saved Rates form of that kind ("Add a
  new transfer": name + Car / SUV / Van price; "Add a new SIC transfer": name + Adult * + Child * + Closed on; "Add a new entry
  ticket": name + Adult * + Child + Closed on; "Add a new meal"; same help texts, stars, messages; Save / Cancel always visible on
  phone). Save → written in the same records (+ travelClosedDays via window.hxSetClosedDays), shared, window closes, the item is
  CHOSEN (transfer: then "how many Car/SUV/Van"). Cancel / × / Esc → nothing saved, nothing chosen. A name already saved → just
  chosen. Real modal: Esc works and the cursor cannot leave the window. The build 106 tick box is gone. Custom Service / Custom
  Transfer (admin only) keep their tickets "only for this costing" (no window). With Transfer of Meal / Ticket (one price for the
  whole transfer) stays typed for the admin (no Saved Rates record of that kind).
  USERS: NO "Type my own" / "Add …" anywhere in the costing (also not in With Ticket, "+ Add another ticket", With Transfer — these
  were there even before build 106); typing an unknown name says "Nothing found — please ask the admin to add it in Saved Rates."
  An OLD typed transfer line (one price per person) is edited the old way (ppOld), the new Car/SUV/Van boxes only for new
  ones (the first regression found it at 1100x620: "Save change" pushed off screen). Old costings with a user's own line (build 106) are not changed; Edit of such a line keeps the saved item if it exists.
  Saved Rates page itself NOT changed. Hotel / Other have no Saved Rates → unchanged. Code: rdOpen/rdSave (costing form script),
  CSS .rd-*. Tests: t_ownrate 38 (admin window + user has nothing), t_tickets 38, t_inline / t_noshake updated for the window.
  Backup: scratchpad bak_src_v106_before107b.html.
- Build 106 LIVE (27 Dec 2026, owner "ok aacha hai"; regression all passed except WebKit t_tickets: the known WPE test-browser crash at the
  very start (Saved Rates tab), crash + retry; re-runs 36/36 x4; alternating probe build 105 vs 106: 2/12 vs 1/12 crashes = not
  caused by 106; screenshot diffs only the PDF time stamp): owner: "koi Admin ... costing kr raha hai ... us ka rate save nhi hai to wo whi se hi
  type kr rate ko save kr skta hai ... costing bhi thik se ho jaye ... agr koi user costing kr tha na to uska rate na save bs wo ushi
  costing ke liye rate le ... khi pr koi error nhi aana chaiye". Done: in the costing search lists (Transfer, SIC, Private, Entry
  Ticket, Meal; also the ticket of "With Ticket" and "+ Add another ticket") a name that is not in the list shows
  "✏️ Use “name” — type the price" (click or Enter): the name goes in the name box, the cursor in the price. "Type my own" is now
  for users too (before: admin only). Admin: a ticked box "💾 Also save this rate in Saved Rates" → on Add to Costing the rate is
  written in the same records as the Saved Rates page (ticket {adult,child}; SIC/private/meal {category,adult,child}; transfer
  {name,adult,child} = one price per person) and shared to every device by the shared-data script; a name already saved is never
  changed (toast says so); an item that is refused (no price) saves nothing. User: note "Your own price — used only for this
  costing", nothing saved. Typed lines are ownPrice (users see their own price; saved-rate prices stay hidden as before).
  The transfer of a Meal / Entry Ticket "With Transfer" (one price for the whole transfer) also takes "Use “…”", but only for
  that costing (Saved Rates transfers are per person or per vehicle, so it is not saved).
  Not done: Custom Transfer / Custom Service / Hotel / Other have no Saved Rates record of that kind → unchanged.
  Test `tests/t_ownrate.js` 43 (laptop, phone, WebKit phone; build 105 fails it), t_noshake 25 (+2). Also fixed the old hint
  "✏️ Edit opens right here" (1024 Costing details) → "opens it in the form". Backup: scratchpad bak_src_v105_before106.html.
- Build 105 LIVE (26 Dec 2026; regression ALL CHECKS PASSED (2 WebKit test-browser crashes, auto RETRY 36/36 + 32/32); screenshot diffs
  only the quotation letters + ✎ buttons (dashboard) and PDF headings (Playfair), plus known Services / tablet settings pixels): owner screenshot of the Live quotation: "edar ka bhi font style aacha kro or edit
  wala bhi aacha kro ... jese hi hum edit ka butten daye to wo waha pr hi le kr chle jae or hum edit kr de". Done (laptop one-screen,
  hx1): ✎ Edit on a detail (client, phone, destination, date, nights, travellers, currency, margin) or a click on it puts the cursor
  in that field on the LEFT and lights it up (if a big form window is open, Client & trip opens over it, Done closes); ✎ Edit on an
  item opens it in the form on the left ("✏️ Change item no. X" strip, 💾 Save change / Cancel), its quotation line stays marked.
  The old in-quotation edit boxes (hx1-ie, since build ~50) are no longer opened (code kept, unused).
  Owner then: "haa or iska look aacha kr do ki kishi ko kuch problumen na ho" → phones / tablets the same: ✎ / a tap on a detail
  switches to the Costing editor, cursor in that box (focus inside the tap so the phone keyboard opens), box scrolled to the middle;
  items open in the form (phone: the day-plan sheet); ✏️ in Costing details (1024) too (hxStudio.openItem/openField → goItem/
  goField). The small edit window (lpEd) is not opened any more. The box glows gold (data-lp-go 1 → 2 → gone, ~2.8 s; a plain
  ring with reduced motion). Edit buttons: "✎ Edit" pill; only the pencil where a detail cell is < 140px (container query, 1024 /
  1100 / phone) and on tablet / phone item lines, so nothing overlaps (checked: no Edit button covered at 1024, 768, 1100, 1366, 390).
  Hint text above the quotation says what Edit does. t_iphone 32 (+2 checks, run.sh counts raised), t_studio phone 27 + 1024.
  Letters: quotation + PDF headings / costing no. / totals in Playfair Display, the rest Inter (both already loaded; Space Grotesk
  was the old quotation font); ✎ buttons are pills with a pencil icon + "Edit". Tests rewritten for the new edit: t_inline 35,
  t_studio 36 / phone 27, t_dateflow 19/18/15, t_onescreen. NOTE: the WebKit test browser cannot type into a date box (WPE), so
  t_inline stays Chrome-only. Backup: scratchpad bak_src_v104_before105.html.
- Build 104 LIVE (26 Dec 2026; regression ALL CHECKS PASSED (1 WebKit t_tickets browser crash, auto RETRY 36/36); screenshot diffs
  only the Home greeting time of day + Services text-edge pixels): owner: "Entry ticket me Add another ticket wala close butten nhi kaam kr raha hai".
  Found (live 103, 4 of 6 laptop sizes, e.g. 1536x730, 1280x720): "+ Add another ticket" made the form grow into the big window
  (hx1-pop, Client & trip hidden); its "Close" went back to the last small form = Entry Ticket itself → check() opened the window
  again at once, so Close looked dead. Done: "+ Add another ticket" / "✕ Remove" keep the form in place (hold, like Route / With
  Ticket; the left column scrolls, reveal() keeps "Add to Costing" visible), and Close on the same kind of item stays small (hold)
  instead of re-opening. t_onescreen: new check (Entry Ticket + 1/2/3 more tickets: no window or Close really closes; ✕ Remove works;
  build 103 fails it). NOTE: t_onescreen takes W= H= (not VP=). Backup: scratchpad bak_src_v103_before104.html.
- Build 103 LIVE (26 Dec 2026; regression all passed except 2 WebKit flakes under load: t_theme phone (cookie note covered
  Done after a reload hiccup) and t_tickets (Saved Rates tab "not stable", also on the retry); both re-run 2x each = 40/40 and
  36/36; screenshot diffs only PDF time stamp + known tablet dark help/settings flake): owner screenshot of the costing (Entry Ticket open, on top "Client name missing ·
  1 adult · THB  [Change]"): "upr me change Q aa raha hai us bar bhi aa raha tha ... thik kro na bar bar whi bolna prta hai".
  Cause: on short screens (one-screen costing, hx1) a long form (Entry Ticket with "+ Add another ticket", Meal, Transfer at
  1366x657 ...) folded Client & trip into that one "… Change" line (since build 49/53, also on build 101). Owner said on 13 Dec:
  "ish side wala scroll bhi krna pre to koi dikat nhi". Done: Client & trip is NEVER folded (NOFOLD=true, check() only
  measures the folded height); when the form fits only that way, the left column may scroll (class hx1-lscroll on .lr-main,
  totals box not sticky then, wheel goes on to the page at the end). Forms that did not fit even folded still open as before
  (hx1-pop, e.g. Hotel). t_onescreen updated (left scroll allowed only with hx1-lscroll, new check "never folded").
  Backup: scratchpad bak_src_v102_before103.html.
- Build 102 LIVE (25 Dec 2026; regression ALL CHECKS PASSED (1 WebKit test-browser crash in t_tickets, auto RETRY 36/36);
  screenshot diffs only the costing Add Items area on 1366/1920 dashboard (bigger buttons) + known tablet Help text-edge pixels):
  owner screenshot of the costing service buttons: "ish sab ko tora bara kr do chota lg raha hai" + "Haan live karo".
  Done in src (style at the end of hxOneCss, "Build 102"): the 6 service buttons 36px tall (css), 13.5px
  (13px + less padding below 1366 so they stay on ONE line); Route / Ticket / Type / Meal choices 34px, 14px. Phone unchanged.
  Measured: same number of button lines as before at 1366x657, 1280x720, 1440x900, 1920, 1024, 1093x526; no text cut.
  Quick tests: t_workspace 174, t_dup 48, t_preview 27, t_noshake 23, t_tickets 36, t_onescreen 3 sizes; WebKit t_iphone 30,
  t_tickets 36. Backup: scratchpad bak_src_v101_before102.html.
- Build 101 LIVE (24 Dec 2026; regression ALL CHECKS PASSED, screenshot diffs only snow + known Services text-edge pixels at 1920;
  live Chrome t_festival 46, t_noshake 23, t_firstpaint 5, t_theme 40; live WebKit t_festival 46, t_iphone 30; live Home + lock
  screen screenshots looked at): owner: "Screen Lock pr Q nhi aatha ye" + "Jb bhi website ko Opne krte hai ya
  refesh krte hai to late se Q aata hai" + (screenshot of the top bar) "ish me bhi deko white line aa raha hai". Done: 1) the idle
  lock screen (#idleLock, after 5 min) gets the festival too: gold stars on its top edge, snow over the whole screen, the wish
  inside the card (`.lk-card .fx-hero`, smaller); its snow is not drawn while the lock is hidden. 2) The festival script
  (`festive94`) now sits right after the Home markup (before `#dashboard`) and starts at once (it waited for window load +
  600 ms): fast network 1.1 s -> ~0.6 s, slow phone network ~11.9 s -> ~4.5 s (before Home is visible); after load it puts back
  anything another script replaced (gone()/again()). 3) The top-bar / log-in side / lock light layer (`.fx-hd canvas`) also
  fades out at its edges (the white line under the green bar was its bottom edge on the owner's screen). Checked: all 11
  festivals appear exactly 2 days before (screenshot sheet sent). t_festival 46 (+3; build 100 fails them), WebKit t_festival,
  t_iphone 30 (festival + normal day), noshake 23 both days, firstpaint 5, theme 40, tickets 36. Backup: scratchpad
  bak_src_v100_before101.html.
- Build 100 LIVE (24 Dec 2026; regression all passed except 1 WebKit start-up crash in t_sameprefs (known OPEN crash, re-run 33 x3);
  screenshots 127/136 identical, the rest only falling snow): owner screenshot (couple on the Krabi beach, Overview photo): "ye white
  line Q aa raha hai deko or thik kro aacha se kro". Found: a thin straight line exactly where the snow layer behind the wish
  (`.fx-hero canvas`, 60px wider than the wish) ends, in front of the woman. Not visible in the test browsers (Chrome / WebKit,
  zoom 100/125/150/200%), so most likely the owner's graphics card draws the edge of that layer. Done: the layer fades out at
  all four edges (CSS mask, 48px sides / 18px top-bottom), so there is no straight edge left to show as a line (Home, landing,
  log-in side). t_festival 43 (+1 mask check), WebKit t_festival 43, t_iphone 30, WebKit page loads 0/40 crashes.
  Backup: scratchpad bak_src_v99_before_edgefade.html. Owner confirmed after build 101 (25 Dec 2026): "Line chali gayi" (photo line + top-bar line gone on his screen).
- Build 99 LIVE (24 Dec 2026; regression ALL CHECKS PASSED, screenshot diffs only the top-bar decoration band y60-121 (pine garland -> gold stars, sign 14px lower) + PDF time stamp; live Chrome t_festival 42, t_noshake 23, t_firstpaint 5, t_theme 40, t_print 12, t_tickets 36; live WebKit t_festival 42, t_iphone 30; live screenshots 1366 + phone looked at): owner screenshot of the Home wish box: "ye design aacha wala dalo ... sab se jada to yhi bekar lg
  raha hai ... sab ka thik kro ... sabhi jgh". Done (preview shown, waiting for owner's OK before the regression): the wish
  (Home, landing, log-in photo side) is NO box any more: a drawn festival picture per festival (Christmas tree with twinkling
  lights + glowing star + gifts, New Year fireworks, Diwali diya with a flickering flame, waving tricolour, Eid moon + lantern,
  Holi colour splashes, Rakhi, peacock feather + flute, marigolds, bow + arrow), a bigger gold script title that gleams, a gold
  ornament line, the wish in serif, the signature in script + a thin gold date tag. Top-bar name plate = ribbon with folded
  tails. Gold parts use classes fx-gf/fx-gs so the theme recolours them. t_festival 42 (Chrome + WebKit), festival-day
  t_noshake 23. Backup: scratchpad bak_src_v98_before_fxdesign4.html.
  Owner then "Aur badlav chahiye" (no detail given → made it richer) + "Heading ko bhi aacha kro": a hanging decoration over the
  wish (Christmas: pine garland, swinging baubles, red bows; others: their toran / flags / lanterns, bigger), bigger picture +
  title; the headings (Home "Good morning …", landing title, log-in title) get a white-to-gold shimmer in the letters, gold
  glow and twinkling gold stars (::before/::after, class fx-head, so the greeting rewriting the text keeps them).
  Owner then: "website ka Heading ko thik krna hai ye kya kr diye ho" → asked: he means the GREEN TOP BAR (not "Good morning").
  So: the heading shimmer was taken out again (headings exactly as before); the top bar got a pine garland along its lower edge
  (twinkling lights, small swinging baubles, red bows; other festivals keep their toran / flags / lanterns) and the middle
  sign is a gold-framed board hanging on two gold cords, swinging softly, with the small drawn festival picture.
  WebKit crash check: the known OPEN tab crash happened equally on build 98 and the new design (alternating 6+6: 1 each).
  Owner: "Haan live karo" + (screenshot of the garland over the wish) "ish wale me kya upr me degine de thiye ho ishko hato":
  the garland OVER THE WISH (Home / landing) was removed; the top-bar garland + hanging sign stay. Build 2026-12-24-99.
  Owner then: "or bhi aacha sab Degin nhi hai kya" → 3 top-bar choices shown (pine garland / gold stars / warm fairy lights;
  icicles tried, looked bad on phone). Owner chose "Design 2 Gold Stars": Christmas top bar = gold fringe + gold stars
  hanging on thin cords, swinging + twinkling (`goldStars(W)`, fx-gf/fx-gs so themes recolour it); sign hangs 14px below.
  Other festivals unchanged. Backup: scratchpad bak_src_v99_before_goldstars.html.
  First regression: WebKit start-up crashed more often with SWINGING stars (nested animated <g>: 5/48 page loads vs live 2/48,
  pine 0/48) → stars only twinkle now (no nested animation): 2/48 vs live 2/40. Lesson: no animated SVG group inside another.
- Build 97 LIVE (23 Dec 2026; regression all passed except WebKit t_theme 39/40 (festival-day delay, same on build 96, see OPEN)
  and 1 WebKit start-up hiccup in t_sameprefs (re-run 33 x3); screenshot diffs only text-edge pixels (Services) + PDF time stamp;
  live Chrome t_tickets 36, t_noshake 23, t_dup 48, t_preview 27, t_firstpaint 5, t_festival 41, t_print 12; live WebKit
  t_tickets 36, t_iphone 30).
  Started from: owner: "costing me entry ticket me Add Another ticket Q nhi aata ... ek se jada ticket le ske
  ... phle to ye tha". Found: "+ Add another ticket" (`efTkMore`, rows `.tkx-row`) existed since 27 Nov ONLY under Transfer →
  Enroute → With Ticket, never under the Entry Ticket item (git history checked); the Services page has "+ Add another".
  Done: the Entry Ticket item shows "+ Add another ticket" too (saved ticket or own name + prices, ✕ Remove); each extra ticket
  becomes its OWN ticket line (same date, adults, children), added right after the item (after its transfer when "With
  Transfer"); "Total for this item" counts them; hidden while one line is edited. Transfer flow unchanged.
  Owner then: "har ticket me aa raha hai na" → also Custom Service (SIC/Private) → With Ticket (extra tickets linked to the
  service like its first ticket; Edit shows them again and keeps them). Now in EVERY place with a ticket: Entry Ticket, Transfer +
  Custom Transfer (Enroute → With Ticket), Custom Service → With Ticket; the Services page has its own "+ Add another".
  Test `tests/t_tickets.js` 36 (laptop + phone; build 96 fails). Backup: scratchpad bak_src_v96_before97.html.
- Build 96 LIVE (22 Dec 2026; regression ALL CHECKS PASSED, screenshot diffs only text-edge pixels on Services / tablet Help +
  PDF time stamp; live Chrome t_sameprefs 33, t_theme 40, t_firstpaint 5, t_noshake 23, t_print 12, t_festival 41; live WebKit
  t_sameprefs 33, t_iphone 30, t_festival 41, festival-day t_iphone 30). Also 22 Dec: full live check of build 95 (run.sh with
  URL=live): all passed, 1 WebKit start-up hiccup re-run 3x OK.
  Started from: owner: "Theme me user or Admin sab alg alg lga skte hai na" → two admins on two laptops saw
  the SAME theme ("hum bhi admin hai or wo bhi admin hai") → "admin ko bhi alg alg theme dikhe ... kuch change nhi krna hai
  admin wale me" + admin login must stay exactly as it is. Cause: every admin logs in to the one Admin account (key
  `admin:main`), so build 90 synced one colour to all admins. Done: for `admin:main` the theme COLOUR is not sent to / taken
  from the cloud prefs note (pfGather c='' , pfApply skips the colour) → each admin's laptop/phone keeps its own colour;
  dark mode, sounds etc. still sync as before; users unchanged. Owner then: "Admin ... agl agl Language bhi rkh skta hai na"
  → website language + chat language of `admin:main` also stay per device (not synced). t_sameprefs 33 (+7 two-admin checks;
  build 95 fails 3 of them). Note: the same admin on phone + laptop now chooses the colour on each device once.
- Build 98 LIVE (23 Dec 2026; regression ALL CHECKS PASSED, screenshot diffs only Services text-edge pixels; live Chrome t_theme 40,
  t_sameprefs 33, t_noshake 23, t_firstpaint 5, t_festival 41, t_print 12, t_tickets 36; live WebKit t_theme 40 (festival day +
  normal day), t_sameprefs 33, t_iphone 30 x3 (one earlier run 28 on the slow live network, not repeated)).
  Started from: owner said "Haan theek karo" to: on a FESTIVAL day the theme colour took ~0.4-0.8 s to show
  in WebKit (iPhone engine) after choosing it (same on build 96; WebKit t_theme 39/40 on festival days). Cause: many parts
  fade their background (0.25 s transitions); the moving festival lights made Safari's engine stretch the fade (reduced motion
  = instant). Done: `hxTheme.choose/preview` swap the colour inside `snap()` (style `themeSnap98` = transitions off for two
  frames) → the whole page changes in ONE frame, every day, every browser. WebKit t_theme 40 x3 on the festival day + 40 on a
  normal day, Chrome 40 both days. Backup: scratchpad bak_src_v97_before98.html.
- DONE 25 Dec 2026 (owner: "iPhone crash wala thik kro"): the WebKit test-browser crash (found 22 Dec) was investigated.
  Result: it is a crash INSIDE the Linux test browser (Playwright WPE WebKit 2359), not in our page code: a core dump showed a
  SIGSEGV (bad memory read) deep inside libWPEWebKit, in its own drawing/compositing thread (a recursive layer walk, ~30 levels),
  started from its event loop, not from JavaScript. Not out of memory (page ~0.9 GB of 16 GB, images ~24 MB decoded), not the
  sounds (AudioContext switched off: same crash rate), not one page (happens on Settings, Help, Dashboard, Home, and also on
  build 93 without festival). Rate ~5-10% per 3 page cycles when the computer is busy, ~0% when it runs alone. Real iPhones /
  iPads draw with Apple's own engine (Core Animation), not WPE, so this crash most likely does not happen there (not tested on a
  real device). Website NOT changed. Tests made robust: `tests/run.sh` check_count repeats a WebKit test ONCE only when its
  output shows a browser crash ("Page crashed" / "internal error" / "browser has been closed"), prints RETRY, keeps the first
  run as tests/out/<name>.crash1.txt; a normal failing check is never repeated. `tests/lib.js` fresh(): in WebKit a reload that
  reports "internal error" while the page did load goes on (prints NOTE), otherwise fails as before. If a real customer ever
  reports Safari closing the page, look at it again (e.g. fewer moving layers on Settings/Help).
- Build 95 LIVE (21 Dec 2026; regression: all passed except 1 WebKit tab crash in iphone-engine-main-flows (the known OPEN crash
  above, no festival active that day; the same test then passed 4 of 4 runs); screenshot diffs only Services text-edge pixels +
  the known tablet dark settings flake. Live: Chrome + WebKit t_festival 41, WebKit t_iphone 30 (festival day and normal day),
  t_noshake 23 (both days), t_firstpaint 5, t_theme 40, t_print 12; live screenshots 23 Dec 1366 + phone looked at).
  Started from: found on the live site (not an owner request): on the logged-out landing page (laptop) the
  wish card covered "Sign up — It's Free". Done: when the login/landing view is open (`fx-gate`), the card sits on the right
  (>= 900px) or just under the top bar (phone). t_festival 40 (+ no button/link covered, laptop + phone).
  Owner then (22 Dec, 4 messages): "aacha design ... effect", "ye bhi nhi hai aacha design", "card jese nhi rhe ... website me hi
  marge rhe ... Heading me bhi kuch", "jis thr se website ka color hai ushi thr se uska bhi color rhe ... theme badl liye to
  uska bhi" + "effect chle ga bhi na". FINAL (no card any more): the top bar (every page + landing) gets moving festival
  lights on a canvas behind its text (snow / fireworks / sparks / Holi colours / confetti / stars / petals), a decoration
  hanging from its lower edge drawn for the real width (fairy lights twinkling, marigold toran + mango leaves, tricolour or
  Holi bunting, Eid lanterns; they sway) and a small name plate in the middle ("Merry Christmas from Team Hippo Travel",
  gold script). The wish itself sits INSIDE the Home photo heading (under the date) and on the landing page under the Sign
  up / Log in buttons (so those do not move), and on the log-in screen (owner: "Lock screen pr bhi aaye ga na") on the photo
  side (lights from its top edge, snow, the wish; phone: one short line so the form does not move down). Plus a small sign on the logo. Backgrounds are the website's green + gold
  written as normal colours, so every theme colour recolours them (blue theme = blue plate, coral title). Only the little
  drawings keep festival colours. Nothing of it can be clicked (pointer-events none); not printed; "less motion" = still.
  Script letters: Great Vibes (SIL OFL, assets/fonts, only downloaded on festival days). t_festival 41 (incl. log-in screen, effects
  really move, theme follows, nothing covered). Backups in scratchpad: bak_src_v95_before_design.html,
  bak_src_v95_design2_before.html, bak_src_v95_design3_before.html.
- Build 94 LIVE (21 Dec 2026; regression ALL CHECKS PASSED, live Chrome + WebKit t_festival 36): owner: "25 Dec Christmas, 1 Jan New Year, 26 Jan, 15 Aug ...
  dashara diwali ... 2 din phle hi ... sabhi page pr wish krne lge, aacha se" + "sare ko nhi le lna, jo famous" + "aacha design".
  Done: `festive94` script + `festive94css`: 11 famous festivals only (New Year, Republic Day, Eid ul-Fitr, Holi,
  Independence Day, Raksha Bandhan, Janmashtami, Ganesh Chaturthi, Dussehra, Diwali (to Bhai Dooj), Christmas). From 2 days
  before until the day is over (visitor's own date). A card (festival colour band + icon, theme-coloured title, "On Fri, 25 Dec"
  only for fixed dates) bottom-left (costing sheet: right; always above the cookie note / Save bars), folds after 12 s or ×
  into a badge on the logo on EVERY page (landing too); × remembered for the day (`localStorage hxFestClosed`); not printed.
  Moon festival dates are in the table for 2027-2030 only (web sources, a range where calendars differ by a day):
  ADD 2031 DATES BEFORE THE END OF 2030 (check drikpanchang / govt holiday list). Test `tests/t_festival.js` 36 (FX_TIME clock in lib.js).
- Build 93 LIVE (20 Dec 2026; regression ALL CHECKS PASSED, only text-edge pixels on 1920 Services + known tablet dark settings
  flake; live t_theme 40, t_noshake 23, t_firstpaint 5, t_print 12, t_sameprefs 26, WebKit t_iphone 30, WebKit t_theme 40 in 3 of 4
  runs (1 run had 1 fail on the slow live network, not repeated)): owner: "itinerary page ka deko thik se theme badle pr color nhi badl raha hai ... Client Details
  ke bagl me jo 1 ... 2 ... sab ka color bhi badlna chahiye ... or bhi sabhi jgh pr dekh lo". Done: `hxTheme.attach(document)`
  (in themeBoot89) colours pages that open INSIDE the website; `itinerary.html` calls it from its first body script
  (`themeFrame93`), late styles caught too, the voucher prints in Hippo colours. Also found by a leftover audit (every page,
  1366 + phone, light + dark, 2 themes, logged out too): dark cards' gold border (one rule listed `.card` and `.stat-card`
  together → NOACC now per selector part), My Lists "Costings"/"Next trip" icons (brand colours, `ml-st--` out of NOACC),
  phone login photo shade (browser reads "…, url(x), initial", writing that back is refused → empty layer written as "none").
  Yellow highlighter stays yellow (`hl-btn` in NOACC). 404.html (navy + gold, own design, no login) left as it is.
  t_theme 40 PASS (+6 itinerary checks).
- Build 92 LIVE (20 Dec 2026; regression ALL CHECKS PASSED incl. the 3 new iPhone-engine checks, no big screenshot change;
  live: t_theme 34, t_noshake 23, t_firstpaint 5, t_print 12, WebKit t_iphone 30, t_theme 34, t_sameprefs 26): owner screenshot of the Theme colour window: "ish panel ko aacha se bano" + "ye test Q nhi
  kte ho ab se hona chahiye ... asli iPhone". Done: new window: small live picture of the website (drawn with Hippo colours so
  the theme recolours it like the site), every theme card shows both colours (main block + second-colour pill), "Now: X with Y",
  close ×, 4 per row on big screens / 2 on phones, opens at the top, Done always visible (sticky). iPhone: new
  `tests/t_iphone.js` (30 checks) runs in Safari's engine WebKit with iPhone 13 + iPad Mini settings (sign up, every page fits,
  costing with taps + total + save + PDF page, theme from phone menu, refresh first frame, dark, log out/in); run.sh starts an
  https server (`tests/https_serve.py`, WebKit needs https) and also runs t_theme + t_sameprefs in WebKit.
- Build 91 LIVE (20 Dec 2026; regression ALL CHECKS PASSED, only the known 1px tablet settings shift): owner: "aacha theme dalo ... Jada theme ... sab ka theme nhi blta (+ New Costing, Admin
  ka bada A) ... koi error nhi" + "sab ek jesa hi color nahi ... apna theme do color ka bana hai, aisa hi do ya teen color ka".
  Done: 17 ready themes, each TWO real colours like Hippo Green & Gold (Ocean Blue & Coral, Indigo & Amber, Maroon & Sage,
  Teal & Amber, Charcoal & Aqua …; the first 8 main colours are the build 89 ones so saved choices keep working). The Hippo
  gold family (hue 34-56, e.g. "+ New Costing", avatar "A", Search, step numbers, cream panels) now takes the theme's
  second colour, same luminance (contrast audit 17 themes x light/dark x 7 pages = same as Hippo). Warning / status /
  category ambers keep their colour (selector list NOACC + strong dark amber). Own colour: second colour = its soft opposite.
  Storage unchanged (still one hex per person, synced by build 90). t_theme 33 PASS.
- Build 90 LIVE (20 Dec 2026; regression ALL CHECKS PASSED, only the PDF time stamp + 1px rendering changed; live t_sameprefs 26,
  t_theme 28, t_noshake 23, t_firstpaint 5, t_print 12, t_presence 14 — with the test cloud): owner: "har device par same rang karo, sab kuch same rhe, rang hi nahi, aur abhi tak jo
  sab ho raha hai wo sab kuch ho". Done: one cloud note per person `drafts/<uid>_prefs_<user>` (kind 'prefs', data
  "prefs|<json>", skipped by download + admin backup) + local copy `travelUserPrefs`. Synced: theme colour, dark mode, website
  language, sounds, plain PDF, "How it works" guide, chat language + voice, last currency + phone code. Changes are noticed
  by a small wrapper on localStorage.setItem/removeItem for those keys only; newer (time t) wins; pulled 4s after opening,
  after login (1.5/5/12 s), on coming back after 1 min, every ~3 min. On login the person's own local copy is put on at once.
  Test `tests/t_sameprefs.js` 25 PASS (laptop + phone, two users on one laptop; old build fails 17). Not tested: the real
  Firestore rules (if they refuse, nothing breaks, settings just stay per device); first time after deploy the device that
  syncs first gives its settings to the person's other devices once.
- Build 89 LIVE (20 Dec 2026; regression ALL CHECKS PASSED, only the phone menu (new Theme colour row) + known 1920 dark
  settings 1px flake changed; live t_theme 28, t_firstpaint 5, t_noshake 23, t_print 12; live slow-4G first frame = chosen colour): owner: "custom theme ... jo jis
  tarah rakhna chahta hai ... refresh / website open karne par bhi change nahi hona chaiye ... kuch der ke liye wo theme phir
  apna theme dikhta hai wo bhi nahi hona chaiye". Done: account menu (and phone menu) "Theme colour": 8 colours + own colour,
  saved on this computer per login (`localStorage travelColorTheme` = {by:{userKey:hex}, last:hex}; logged-out screen uses the
  last person's colour). `themeBoot89` (first script in body, after all styles) recolours the brand green in every CSS rule
  BEFORE the page is shown; `themeHead89` in <head> colours the dark page background for the slow-network first frames.
  Dark mode is now also put on there (it used to come late from loadTheme → flash). Print / PDF keep the Hippo green
  (beforeprint restores, transitions off while printing). Test `tests/t_theme.js` 27 PASS (in run.sh). Slow-4G refresh
  checked on phone, phone dark, 1366: first frame already the chosen colour.
  Owner then: "theme professional hona chahiye ... text sab fresh". Done: every new colour keeps the SAME luminance as the
  Hippo colour it replaces (binary search on lightness), so text contrast is exactly the original design's in every theme
  (before: dark mode + blue/indigo/purple made "Add Custom Transfer", Transfer/Direct pills unreadable, contrast 1.7);
  bright accent buttons are muted in non-green themes (no neon red/orange/violet); own colour strength capped (K <= 1.3).
  Contrast audit (all 8 themes x light/dark x 7 pages) = same as Hippo green. t_theme 28 PASS. Not tested: real iPhone, owner's own Chrome;
  the colour is per computer (not shared between devices).
- Build 88 LIVE (20 Dec 2026; regression ALL CHECKS PASSED, only 1px shifts on tablet help/settings; live t_presence 14,
  t_noshake 23, t_firstpaint OK, t_login OK, t_print 12 — all with the test cloud, not the real Firebase): owner: "Admin ko kon sa user online hai kon sa offline hai dikhna chaiye, koi error nahi".
  Done: each logged-in user's browser writes a small note `drafts/<uid>_presence_<device>_<user>` (same fields as the profile
  record, kind 'presence', data = "presence|online|<ms>", NOT JSON so no page ever reads it as a costing; `kind==='presence'` is
  skipped in download + admin backup) every 2 min while the person is active (stops after 30 min idle), "offline" on logout /
  pagehide (keepalive). Admin About → Website users: "Online now" / "Offline · last seen …" per person + "N online now · M
  offline" at the top, re-checked every minute while the list is open. Online = note says online and is < 5 min old by the
  CLOUD's clock (updateTime vs readTime). Test `tests/t_presence.js` 14 PASS (in run.sh). Not tested: the real Firestore rules
  (auto mode did not allow a probe on the live Firebase): if the rules refuse the note, nothing breaks, the list then shows
  "Offline" for everyone → check on the live site with a real user after deploy.
- Build 87 LIVE (20 Dec 2026; regression ALL CHECKS PASSED, only costing cards 8px lower at 1366/1920 + known 1920
  settings flake; live t_noshake 23, t_firstpaint OK, t_onescreen 657/768 0 fail; live opening frames 1366/1920/1024/phone looked at): owner screenshot: "Client & trip" looked broken each time the Costing Sheet
  opened, and the green line stuck to the cards ("chipka hua", wants a little space). Cause: the page opened with a 3D turn
  (`pgSheet`: perspective + rotateY) → text in a 3D layer is drawn broken, and the turned page carried the green line's
  title/buttons away (the line stood empty). Done: style `costOpen87`: flat slide (no 3D) on 1024/phone; on hx1 the page
  does not move, only the cards fade in; gap under the line 8 → 16px when the screen is >= 700px tall (on 1366x657 even
  4px more folded "Client & trip" into one line, so short screens keep 8px). Not tested: real iPhone, owner's own Chrome.
- Build 86 LIVE (19 Dec 2026; regression ALL CHECKS PASSED, only the costing top line at 1366/1920 + the time-of-day
  greeting on Home changed; live t_noshake 23, t_firstpaint OK, t_onescreen 1366x657 131, t_print 12): owner: the Costing
  Sheet top line (title, COST no., Draft chip, Print / PDF, Total, Save Complete Costing) must have the same dark green as the
  Create Itinerary header, with everything kept on it. Done: style `costBarGreen86`: the green is a full-width band painted by
  `body.on-sheet::before` (z 29) under the line; the line itself is transparent and keeps its old place, size and clicks;
  Save = white button with green text. At 1920 the title was cut by `main` (overflow clip) → padding-left on the line, not a
  layout change. 1024 / phone already had the green card. Not tested: real iPhone, owner's own Chrome.
- Build 85 LIVE (19 Dec 2026; regression ALL CHECKS PASSED, only landing screenshots changed + known tablet settings flake;
  live t_firstpaint OK, t_noshake 23, live screenshots 1366/1920/1024/phone looked at): owner sent his own wide yellow-dress photo (1804x872) for the
  Home top: "fresh, phata nahi". Done: Real-ESRGAN 4x → 1200/1800/2600 webp; desktop shows the whole scene (island top to
  the dress, girl right of the words, 114% wide, top 46vw max 820px); phone: soft fade into the green, no hard edge.
  Checked 1366, 1920, 1024, phone + slow-network refresh (no old photo). Not tested: real iPhone.
- Build 84 LIVE (18 Dec 2026, live t_print 12, t_noshake 23, t_lists 118, t_firstpaint OK): owner: 1) downloaded PDF must NOT contain the website footer;
  2) the Word download must be a real Word file (was a web page named .doc → Word said "Web Page");
  3) PDF / Word named Client + Travel date and saved on the website under the same name.
  Done: print hides `.sitefooter` (style `printClean84`), `@page` margin 0 (Chrome prints its date/URL in the margin;
  space now inside the page) → long quotations lose "Page X of Y"; itinerary frame no longer renames the costing PDF;
  `hxHtmlToDocx` makes a real .docx (own zip writer, no library); My Lists row stays ONE line (client + travel date already
  in it); the Print/PDF and Word buttons show "Saves as: Client - date - Costing.pdf/.docx" on hover, search finds the name.
  (A visible extra 📄 line made rows two lines tall → `t_lists` "one row per costing" failed; do not add lines to list rows.) Test: `tests/t_print.js` 12 PASS (old build fails 8). Not tested: real MS Word, real Chrome print
  window, real iPhone.
- Build 83 LIVE (18 Dec 2026): Saved Rates → Entry Ticket Save button green like all tabs (`t_rates` checks it).
  Owner: child price stays brown.
- Build 82 LIVE on 18 Dec 2026: Entry Ticket + "With Transfer" no longer shakes the costing page (search lists
  fit themselves and never scroll the page; choosing Entry Ticket lays out once). `tests/t_noshake.js` 23 PASS on the live site.
- Build 81 (18 Dec 2026): Home top photo sharp again (Real-ESRGAN copies h-nang-yuan-fresh-1200/1600/2200,
  old blurry EDSR copy removed), green shade behind the words a little lighter. Checked on the live site at 1366, 1920, phone.
- Build 80 (17 Dec 2026): costing page and other pages no longer shake, `tests/t_noshake.js` 18 PASS.
- Not tested yet: a real iPhone (only an iPhone-sized browser).

## Galtiyan jo dobara nahi karni (mistakes already made)
- A page can be too wide WITHOUT a sideways scroll (overflow hidden): scrollWidth tests missed the festival phone cut. Check that
  every text / button box stays inside the screen (getBoundingClientRect right <= screen width), on festival days too (FX_TIME).
- On a new cloud machine WebKit crashed on every page: read the crash with gdb first (it was the GL driver using a CPU instruction
  the machine lacks), and compare slow / odd WebKit results with the live build before blaming the change.
- Spelling fixes in the tour list made 3 titles equal to other tours; the itinerary list joins tours with the same city + title
  (pkey), so 3 tours vanished from the picker. After changing data with names / titles, count the unique keys before and after.
- A speed trick that "obviously" helps (preload the top photo, delay a hidden photo) made Google's numbers worse: LCP also
  counts elements painted UNDER an overlay, and a preload takes bandwidth from a big single page. Measure old vs new (A/B, slow
  network, several rounds, look at the LCP element) BEFORE the regression, and drop the change when it does not win.
- An account was found from only part of the phone number (last 9 digits, to ignore +91 / 0) → two real numbers became one
  account. A login key must use the WHOLE identifier; when shortening is needed for old records, check the full value too.
- A focus trap that moves to "the next link" got stuck when that link could not take the cursor (inside a closed <details>).
  A trap must skip what cannot be focused and check that focus really moved. Test Tab with the keyboard, not only clicks.
- The audit first called Space Grotesk a "leftover" font after seeing it in one place. Check where a font is really used
  (computed styles on every page) before calling it unused.
- An unclear owner message ("child ka rate alg ... kaha aa raha hai") was turned into a change of how Transfer is priced.
  Owner refused: "transfer me jis thr se hai ushi thr se bano". When a message is unclear, ask for a screenshot of the exact place
  FIRST, and never change how an existing item works (Transfer = Car · SUV · Van) without the owner asking for that change.
- A new way of pricing (Car/SUV/Van for typed transfers) also changed how OLD lines open in Edit → keep old lines
  editing the old way and test Edit of an old line (build 107).
- A window's "Close" sent the form back to the "last small form", which was the same item → the window re-opened at once.
  After any Close, check that the window is still closed a moment later (t_onescreen does it now for Entry Ticket).
- A space-saving trick (folding Client & trip into a "… Change" line) hid what the owner wants to see. Do not hide
  or fold the owner's main fields to fit one screen; a little scroll in the side column is OK (owner 13 Dec).
- A rare crash was chased for days by changing settings one at a time. Faster: enable core dumps (`ulimit -c unlimited`) and
  read the crashing thread with gdb first; it shows at once whether the crash is in our JavaScript or inside the browser.
- A moving layer (canvas) that ends with a hard edge in front of a photo can show as a thin white line on some
  graphics cards, even when the test browsers look clean → give such layers soft (masked) edges.
- "Aacha design" for a festive / celebration item = rich and celebratory (decoration, script title, movement), MERGED
  into the website (top bar + page heading), in the website's own theme colours, not a floating card or a separate colour
  scheme. Three versions were refused on 22 Dec 2026 (plain card, coloured card, festival-coloured card). Show the owner
  preview screenshots of several cases BEFORE the long regression.
- Theme coloured only the main page, not the Create Itinerary page (its own file in a frame) → every page that opens
  inside the website must call `hxTheme.attach(document)`, and the leftover audit must look inside frames too.
- A colour written back with `style.setProperty` can be refused WITHOUT an error (layered background read as "…, initial").
  After a recolour, check the computed colour on screen, not only that the code ran.
- Theme changed only the green, not the gold → owner: "+ New Costing" and the big "A" did not change. A theme must cover
  EVERY brand colour (main + second), and a second colour must be a really different colour, not a shade of the first.
- A colour swap that kept HSL lightness made blue/purple text much darker (green looks brighter at the same lightness) →
  dark-mode text unreadable. Recolour by keeping LUMINANCE, and run a contrast audit for every theme, light and dark.
- A colour job checked only after the body loaded → on a slow network the <head> background (old green) showed first.
  Check the very first frame with throttling (`<head>` colours too), and switch CSS transitions off while printing.
- PDF showed the website footer (a later `!important` rule forced it visible) → hide it in print with a stronger rule
  (`printClean84`) and test the printed page, not only the screen.
- The itinerary frame's `beforeprint` renamed the costing PDF → a hidden frame must never change the parent title.
- Word download was a web page saved as `.doc` (Word said "Web Page") → make a real `.docx` (`hxHtmlToDocx`).
- An extra line in My Lists rows made them two lines tall → never add lines to list rows; use a tooltip.
- Styles spread through the page → old photos/old design flashed on refresh (fixed in build 79 by the build step).
- Photo put next to a green panel → looked like "two separate boxes". A top photo must fill the whole area.
- A 742 px photo stretched to full width → not "fresh". Upscale with AI first and check at 1920 width.
- Only the final screen was checked → the owner saw problems while the page was loading. Check loading too.
- An old photo file left in the CSS rules → it still downloaded. Remove old photo rules, do not only cover them.
- Home photo upscaled with the wrong AI model (EDSR) → owner kept saying "photo fresh nahi". Compare upscalers side by
  side on a close crop before choosing, and look at the crop, not only the small full screenshot.
- The page shook: layout fixed with a timer (setTimeout) after the change, the same label written by two scripts, entrance
  animations replayed when a window closed, a button sliding into place on every page. Fix the layout in the same frame
  (MutationObserver + requestAnimationFrame), write a text only when it changes, and run `tests/t_noshake.js`.
  Use `hxLabel(button, '💾 Name')` to change a button name that starts with an emoji.
- A dropdown / search list scrolled the PAGE to show itself (window.scrollBy, option.scrollIntoView) while the costing page
  locks its scroll → the page bounced on every key. A list must fit itself (shorter or opening upwards) and scroll only
  inside itself. Never scroll the page from a field's own code.
- A white bar on a white page hid a layout bug (costing line cut at 1920 by `main` overflow clip). After a colour change,
  look at every width again: a new colour can show an old problem.
- To fix that, the costing page was made the line's container (`#dashboard{position:relative}`) and `main` overflow opened →
  the line moved under the menu at 1366x657 and blocked buttons ("Change", zoom). Do not change a containing block or
  overflow for a colour job: paint the colour with a separate band (`body::before`) and leave the layout alone.
- A page that opened with a 3D turn (perspective/rotateY) made its text look broken while opening, and a moving page
  carries absolute children (the green line) away. Pages with fixed bars open flat; check the opening frames, not only the end.
- A new page, window or button that moves the layout must get its own check in `tests/t_noshake.js` in the same
  change (and the count in `tests/run.sh` raised), or the shaking test will not see it.
