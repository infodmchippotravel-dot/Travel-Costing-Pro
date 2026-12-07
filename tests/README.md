# Website tests (regression check)

These tests open the website in a real browser (Chromium) and check that everything that worked before still works.
Run them **before every deploy**. They never touch the real cloud: Firebase is answered by an in-memory stand-in
(`fbmock.js`), so no real accounts or records are made. The admin e-mail and password in `lib.js`
(`admin@test.local` / `TestPass123`) exist only inside that stand-in.

## Run

```
bash tests/run.sh            # compare with the version on GitHub (origin/main)
bash tests/run.sh f57a6ad    # compare with another version
QUICK=1 bash tests/run.sh    # without the 136 screenshots (much faster)
```

Needs Node.js 18+, Python 3 and Git. The first run installs the helpers (`npm install` in this folder).
Results go to `tests/out/` (not committed). The last line says `ALL CHECKS PASSED` or how many failed.

## What is checked

| Check | Script |
|---|---|
| Make / edit / delete a costing, Word file, backup and restore, number boxes, login checks | `t_func.js` (same result as `baselines/func.txt`) |
| Itinerary: add day, tour window, pick a tour, save, reload (laptop + phone) | `t_itin.js` (`baselines/itin.txt`) |
| Same account on two devices | `t_login.js` (`baselines/login.txt`) |
| XSS, broken buttons / duplicate ids / dead links, accessibility (axe), 404 page | `t_misc.js` |
| No-internet note on every page, saving offline, sending to the cloud when it is back | `t_off*.js` |
| Refresh: the open page comes back with no overview flash; unfinished work comes back; logout | `t_flash2.js`, `t_keep.js`, `t_lo.js` |
| Every page × 5 screen sizes × light/dark × user/admin: no overflow, broken images, unnamed buttons, errors | `t_crawl.js` |
| Clicking every safe button (not delete / logout / restore …) gives no error | `t_clickall.js`, `t_clickfr.js` |
| 136 full-page screenshots compared with the older version | `shots.js` + `cmp.js` (look at `tests/out/diffs`) |

Expected screenshot differences: the version number in the footer, the About page, the moving plane on the login page,
and sometimes a 1px shift on the Help / Services pages.

Other scripts: `perf.js` (speed of the live site), `live_*.js` (quick checks of the live site; Firebase is still the stand-in),
`t_axehome.js`, `t_cut.js`, `t_chat.js`, `t_tours.js`, `t_rt.js` (single checks).

## Not covered

Real Firefox / Safari, the real Firebase rules, and the real admin password (it is never put in a test).
