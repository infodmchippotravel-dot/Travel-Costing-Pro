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
| Each later build's own checks (costing form, dates, tickets, own rates, lists, printing / PDF / Word, theme colours, festival wishes, keyboard, accessibility, phone accounts, clock, nothing shakes, first paint …) — counted with `check_count` in `run.sh` | `t_*.js` named in `run.sh` |
| iPhone engine (WebKit, iPhone 13 / iPad settings, needs the https server `https_serve.py`) | `t_iphone.js` + the WebKit lines in `run.sh` |
| 136 full-page screenshots compared with the older version | `shots.js` + `cmp.js` (look at `tests/out/diffs`) |

Expected screenshot differences: the version number in the footer and About page, the time stamp on the PDF page,
the time-of-day greeting on Home, moving festival decorations on festival days, and sometimes a 1px shift or text-edge
pixels on the Help / Services / Settings pages.

On a festival day a few checks depend on the date; run them with `FX_TIME=<a normal day>` to compare (see `lib.js`).
Some cloud computers cannot draw WebKit with the graphics card, so `lib.js` always uses software drawing for WebKit
(slower; set GALLIUM_DRIVER yourself to change it). A few WebKit checks can time out then: compare with the live version
before blaming a change.

Other scripts: `perf.js` (speed of the live site), `live_*.js` (quick checks of the live site; Firebase is still the stand-in),
`t_axehome.js`, `t_cut.js`, `t_chat.js`, `t_tours.js`, `t_rt.js` (single checks, not in `run.sh`).

## Not covered

A real iPhone / iPad / Android phone (only WebKit, Safari's engine, on Linux), Firefox (can be run by hand with `BR=firefox`
after installing it), the real Firebase rules, and the real admin password (it is never put in a test).
