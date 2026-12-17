# Hippo Travel – Travel Costing Pro: rules to remember

Read this before every change. The owner should not have to repeat these.

## Talk
- Reply in **Hinglish** (simple Hindi in Latin letters + English words).
- "live hone ke baad bata dena" = implement → test → full regression → deploy → check the LIVE site → then report.
- Say honestly what was NOT tested (for example a real iPhone). No fake results, never "100% safe".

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
- Retired photos that must NEVER show again: `hero-thailand-*` (old Home top), `home-krabi-*` (old Overview top).
- Home top = girl in the yellow dress at Koh Nang Yuan (`assets/img/hp/h-nang-yuan*.webp`), ONE photo across
  the whole top, a soft green shade only behind the words. No separate green box next to the photo.
- Overview top = couple on a Krabi beach (`b-contact*`). Login = Khao Sok lake (`b-khao-sok*`).
- "Fresh" photo = sharp and bright. The best source on hippotravel.in is small (742 px), so use an AI-upscaled
  copy and do not stretch it far beyond its size. Always look at screenshots at 1366, 1920, 1024 and phone width.
- After any photo or design change, also test a REFRESH on a slow phone network (first frames), not only the
  final screen.
