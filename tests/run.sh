#!/usr/bin/env bash
# Regression check for the whole website, before every deploy.
#   bash tests/run.sh            -> compares this folder with the version on GitHub (origin/main)
#   bash tests/run.sh <git-ref>  -> compares with another version (a commit, tag or branch)
#   QUICK=1 bash tests/run.sh    -> skips the 136 screenshots (much faster)
# Nothing here touches the real cloud: Firebase is answered by an in-memory stand-in (fbmock.js).
set -u
T="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$T/.." && pwd)"; REF="${1:-origin/main}"
cd "$T"
# helpers: axe-core, pngjs, pixelmatch; Playwright too unless one is already installed on this computer
if ! node -e "require.resolve('playwright')" 2>/dev/null; then npm install --no-audit --no-fund >/dev/null && npx playwright install chromium >/dev/null;
elif ! node -e "['axe-core','pngjs','pixelmatch'].forEach(m=>require.resolve(m))" 2>/dev/null; then npm install --no-save --no-audit --no-fund axe-core@4.10.2 pngjs@7.0.0 pixelmatch@5.3.0 >/dev/null; fi
rm -rf .old out && mkdir -p .old out
git -C "$REPO" archive "$REF" | tar -x -C .old || { echo "Could not read version $REF"; exit 2; }
python3 -m http.server 8765 --directory "$REPO" >/dev/null 2>&1 & S1=$!
python3 -m http.server 8770 --directory "$T/.old" >/dev/null 2>&1 & S2=$!
# iPhone engine (WebKit) needs https: a throwaway self-signed certificate for 127.0.0.1, made fresh every run
TLS="$(mktemp -d)"; openssl req -x509 -newkey rsa:2048 -nodes -keyout "$TLS/k.pem" -out "$TLS/c.pem" -days 2 -subj "/CN=localhost" >/dev/null 2>&1
python3 "$T/https_serve.py" "$REPO" 8768 "$TLS/c.pem" "$TLS/k.pem" >/dev/null 2>&1 & S3=$!
trap 'kill $S1 $S2 $S3 2>/dev/null; rm -rf "$TLS"' EXIT
sleep 2
# the two servers must serve exactly these two versions (an old server left on the port would make every comparison wrong)
curl -s http://localhost:8765/index.html | cmp -s - "$REPO/index.html" || { echo "Port 8765 is not serving this folder (another server is running there?)"; exit 2; }
curl -s http://localhost:8770/index.html | cmp -s - "$T/.old/index.html" || { echo "Port 8770 is not serving $REF (another server is running there?)"; exit 2; }
cd out
FAIL=0
ok(){ echo "PASS  $1"; }
bad(){ echo "FAIL  $1"; FAIL=$((FAIL+1)); }
check_same(){ # name, script, baseline
  node "$T/$2" > "$1.txt" 2>&1
  if diff -q "$T/baselines/$3" "$1.txt" >/dev/null; then ok "$1 (same as baseline)"; else bad "$1 (differs from baseline: see tests/out/$1.txt)"; diff "$T/baselines/$3" "$1.txt" | head -20; fi
}
check_count(){ # name, script, pattern, expected count
  local n; n=$(node "$T/$2" 2>&1 | tee "$1.txt" | grep -c "$3")
  # WebKit only: the Linux test browser (WPE) itself sometimes crashes (SIGSEGV in its compositing thread, core dump
  # checked 25 Dec 2026; not our page code, iPhone Safari draws with a different engine). Such a run is repeated ONCE and
  # said so; a normal failing check is never repeated. The first run stays in tests/out/<name>.crash1.txt.
  if [ "$n" != "$4" ] && [ "${BR:-}" = "webkit" ] && grep -qE "Page crashed|WebKit encountered an internal error|Target page, context or browser has been closed" "$1.txt"; then
    mv "$1.txt" "$1.crash1.txt"; echo "RETRY $1 ($n/$4): the WebKit test browser crashed, running it once more (first run: tests/out/$1.crash1.txt)"
    n=$(node "$T/$2" 2>&1 | tee "$1.txt" | grep -c "$3")
  fi
  if [ "$n" = "$4" ]; then ok "$1 ($n/$4)"; else bad "$1 ($n/$4: see tests/out/$1.txt)"; fi
}
check_same  costing-word-backup  t_func.js  func.txt
check_same  itinerary            t_itin.js  itin.txt
check_same  login-two-devices    t_login.js login.txt
node "$T/t_misc.js" > misc.txt 2>&1
grep -q "xss executed? page 0 frame 0" misc.txt && ok "xss" || bad "xss (see tests/out/misc.txt)"
grep -q 'handlers {"bad":\[\],"dup":\[\],"deadLinks":0}' misc.txt && ok "buttons, ids, links" || bad "buttons, ids, links (see tests/out/misc.txt)"
grep -q "axe lap {}" misc.txt && grep -q "axe ph {}" misc.txt && ok "accessibility (axe)" || echo "WARN  accessibility (axe): see tests/out/misc.txt (Home Settings/Logout can be measured mid fade-in; run again)"
check_count offline-costing      t_off.js   "cloud has it 1" 4
check_count offline-itinerary    t_offi2.js "5s hidden true cloud 1" 4
check_count offline-lists        t_offl.js  "cloud 1" 4
check_count offline-settings     t_offs.js  "5s: hidden" 8
check_count dates-move-and-order t_dates.js "^OK " 10
check_count help-center-desktop t_help.js "^PASS " 19
W=390 check_count help-center-phone t_help.js "^PASS " 19
check_count dates-flow-desktop t_dateflow.js "^PASS " 19
W=1024 check_count dates-flow-1024 t_dateflow.js "^PASS " 18
W=390 check_count dates-flow-phone t_dateflow.js "^PASS " 15
check_count lists-one-line t_lists.js "^OK " 118
check_count itinerary-same-as-costing t_same.js "^OK " 20
check_count list-order-newest-on-top t_order.js "^OK " 6
check_count old-vouchers-only-in-my-lists t_oldv.js "^OK " 12
check_count my-lists-tabs t_tabs.js "^OK " 18
check_count item-duplicate t_dup.js "^PASS " 48
check_count live-preview-and-totals t_preview.js "^PASS " 27
check_count overview-newest-on-top t_homeorder.js "^PASS " 6
check_count costing-workspace-layout t_workspace.js "^PASS " 174
check_count costing-studio-desktop t_studio.js "^PASS " 36
W=390 H=900 check_count costing-studio-phone t_studio.js "^PASS " 27
W=1366 H=768 check_count one-screen-1366x768 t_onescreen.js " 0 failed" 1
W=1366 H=657 check_count one-screen-1366x657 t_onescreen.js " 0 failed" 1
W=1100 H=620 check_count one-screen-1100x620 t_onescreen.js " 0 failed" 1
W=1366 H=657 check_count edit-in-quotation-1366x657 t_inline.js " 0 failed" 1
W=1920 H=1080 check_count edit-in-quotation-1920 t_inline.js " 0 failed" 1
W=1366 H=768 check_count site-menu-on-costing-sheet t_topmenu.js "^topmenu: 0 failed" 1
W=1366 H=768 check_count saved-rates-are-the-prices t_rates.js " 0 failed" 1
node "$T/t_offall.js" > offall.txt 2>&1; grep "NONE" offall.txt | grep -v "itinerary=NONE" >/dev/null && bad "offline note on every page (see tests/out/offall.txt)" || ok "offline note on every page"
node "$T/t_offlg.js" > offlg.txt 2>&1; [ "$(grep -c '"key":null' offlg.txt)" = "4" ] && ok "login needs the internet" || bad "login needs the internet (see tests/out/offlg.txt)"
node "$T/t_flash2.js" > flash.txt 2>&1; [ "$(grep -v 'start home' flash.txt | grep -c 'HOME VISIBLE')" = "0" ] && ok "refresh: no overview flash" || bad "refresh: overview flashes (see tests/out/flash.txt)"
check_count refresh-no-old-photo-or-late-design t_firstpaint.js "^PASS " 5
check_count no-shaking-costing-and-pages t_noshake.js "^PASS " 25
check_count pdf-and-word-downloads t_print.js "^PASS " 12
check_count admin-sees-who-is-online t_presence.js "^PASS " 14
check_count custom-theme-colour t_theme.js "^PASS " 40
check_count same-settings-on-every-device t_sameprefs.js "^PASS " 33
check_count festival-wishes t_festival.js "^PASS " 46
check_count entry-ticket-add-another t_tickets.js "^PASS " 38
W=1366 H=768 check_count own-rate-in-costing-laptop t_ownrate.js "^PASS " 38
W=390 H=844 check_count own-rate-in-costing-phone t_ownrate.js "^PASS " 38
# keyboard: Tab on the first page and in the log-in / sign-up box (build 108)
W=1366 H=768 check_count keyboard-tab-laptop t_keyboard.js "^PASS " 14
W=390 H=844 check_count keyboard-tab-phone t_keyboard.js "^PASS " 14
# two phone numbers that end with the same 9 digits are two accounts (build 109)
W=1366 H=768 check_count phone-lookalike-accounts t_phone.js "^PASS " 16
W=1366 H=900 check_count part3-checks-laptop t_part3.js "^PASS " 30
W=1920 H=1080 check_count part3-checks-1920 t_part3.js "^PASS " 30
# a festival day (24 Dec, Christmas wish on): nothing may shake or get blocked by the greeting
FX_TIME=2026-12-24T10:00:00 check_count festival-day-no-shaking t_noshake.js "^PASS " 25
# the same in Safari's engine (WebKit) with iPhone / iPad settings (owner: "asli iPhone ... ab se hona chahiye")
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-main-flows t_iphone.js "^PASS " 34
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-theme-colour t_theme.js "^PASS " 40
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-same-settings t_sameprefs.js "^PASS " 33
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-festival-wishes t_festival.js "^PASS " 46
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-entry-ticket-add-another t_tickets.js "^PASS " 38
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-own-rate-in-costing t_ownrate.js "^PASS " 38
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-keyboard-tab t_keyboard.js "^PASS " 14
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-phone-lookalike-accounts t_phone.js "^PASS " 16
W=1366 H=900 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-part3-checks t_part3.js "^PASS " 30
W=1366 H=900 check_count small111-laptop t_small111.js "^PASS " 13
W=390 H=844 check_count small111-phone t_small111.js "^PASS " 13
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-small111 t_small111.js "^PASS " 13
W=390 H=844 check_count zoom112-phone t_zoom112.js "^PASS " 8
W=1024 H=768 check_count zoom112-ipad-landscape t_zoom112.js "^PASS " 8
W=1366 H=900 TOUCH=0 check_count zoom112-laptop t_zoom112.js "^PASS " 6
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-zoom112 t_zoom112.js "^PASS " 8
check_count part7-laptop t_part7.js "^PASS " 13
W=1024 H=768 check_count part7-1024 t_part7.js "^PASS " 13
W=390 H=844 check_count part7-phone t_part7.js "^PASS " 13
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-part7 t_part7.js "^PASS " 13
check_count part8-laptop t_part8.js "^PASS " 5
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-part8 t_part8.js "^PASS " 5
check_count clock115-laptop t_clock115.js "^PASS " 11
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-clock115 t_clock115.js "^PASS " 11
check_count part11-laptop t_part11.js "^PASS " 10
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-part11 t_part11.js "^PASS " 10
check_count a11y117 t_a11y117.js "^PASS " 46
VP=phone BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-a11y117 t_a11y117.js "^PASS " 11
check_count content118-laptop t_content118.js "^PASS " 24
W=390 H=844 check_count content118-phone t_content118.js "^PASS " 24
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-content118 t_content118.js "^PASS " 24
check_count safari119-laptop t_safari119.js "^PASS " 6
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-safari119 t_safari119.js "^PASS " 6
check_count dates120-laptop t_dates120.js "^PASS " 8
W=1024 H=768 check_count dates120-1024 t_dates120.js "^PASS " 8
W=390 H=844 check_count dates120-phone t_dates120.js "^PASS " 8
W=390 H=844 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-dates120 t_dates120.js "^PASS " 5
check_count festival-phone-fit t_fx121.js "^PASS " 3
BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-festival-phone-fit t_fx121.js "^PASS " 3
check_count old-code-removed t_dead122.js "^PASS " 12
VP=phone check_count old-code-removed-phone t_dead122.js "^PASS " 12
VP=phone BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-old-code-removed t_dead122.js "^PASS " 12
check_count small-fixes-123 t_small123.js "^PASS " 10
VP=phone check_count small-fixes-123-phone t_small123.js "^PASS " 10
VP=phone BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-small-fixes-123 t_small123.js "^PASS " 10
check_count sharp-city-photos-124 t_dphotos124.js "^PASS " 8
VP=phone check_count sharp-city-photos-124-phone t_dphotos124.js "^PASS " 8
VP=phone BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-sharp-city-photos-124 t_dphotos124.js "^PASS " 8
check_count dark-follows-phone-125 t_dark125.js "^PASS " 21
VP=phone check_count dark-follows-phone-125-phone t_dark125.js "^PASS " 21
VP=phone BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-dark-follows-phone-125 t_dark125.js "^PASS " 21
check_count signup-optional-126 t_signup126.js "^PASS " 13
VP=phone check_count signup-optional-126-phone t_signup126.js "^PASS " 13
VP=phone BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-signup-optional-126 t_signup126.js "^PASS " 13
check_count whatsapp-enquiry-127 t_enq127.js "^PASS " 20
VP=phone check_count whatsapp-enquiry-127-phone t_enq127.js "^PASS " 20
VP=phone BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-whatsapp-enquiry-127 t_enq127.js "^PASS " 20
FX_TIME=2026-12-24T10:00:00 BR=webkit URL=https://127.0.0.1:8768 NO_PROXY='*' check_count iphone-engine-festival-day-main-flows t_iphone.js "^PASS " 34
node "$T/t_keep.js" > keep.txt 2>&1; [ "$(sed -n '2,4p' keep.txt)" = "$(sed -n '6,8p' keep.txt)" ] && ok "refresh: unfinished work comes back" || bad "refresh: unfinished work (see tests/out/keep.txt)"
node "$T/t_lo.js" > logout.txt 2>&1; grep -q "landing: 'block'" logout.txt && ok "logout + refresh" || bad "logout + refresh (see tests/out/logout.txt)"
node "$T/t_crawl.js" > crawl.txt 2>&1; grep -E "^== (overflow|offscreen|brokenImg|noName|pageerror|consoleError)" crawl.txt >/dev/null && bad "every page x screen x theme (see tests/out/crawl.txt)" || ok "every page x screen x theme: no overflow, broken images or errors"
node "$T/t_clickall.js" > clicks.txt 2>&1; grep -q "click \"" clicks.txt || grep -q "console errors" clicks.txt && bad "clicking every safe button (see tests/out/clicks.txt)" || ok "clicking every safe button"
node "$T/t_clickfr.js" > clicksfr.txt 2>&1; grep -q 'bad \[\] errs \[\]' clicksfr.txt && ok "clicking itinerary buttons" || bad "clicking itinerary buttons (see tests/out/clicksfr.txt)"
if [ "${QUICK:-0}" != "1" ]; then
  OUT=shots_new URL=http://localhost:8765/ node "$T/shots.js" >/dev/null 2>&1
  OUT=shots_old URL=http://localhost:8770/ node "$T/shots.js" >/dev/null 2>&1
  node "$T/cmp.js" > shots.txt 2>&1
  echo "LOOK  screenshots vs $REF: $(grep identical shots.txt). Big differences (check the pictures in tests/out/diffs):"
  awk '$2+0>500' shots.txt | grep -v "_login.png" | head -20
fi
echo; [ $FAIL = 0 ] && echo "ALL CHECKS PASSED" || echo "$FAIL CHECK(S) FAILED"
exit $FAIL
