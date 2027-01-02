// Build 125 (owner, 2 Jan 2027: "Dark mode phone setting se karo"): dark mode follows the phone / computer setting
// (prefers-color-scheme) until the person presses Dark / Light; choosing the same as the phone goes back to "follow".
// VP=phone for the phone run.
const L=require('./lib');(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
const phone=process.env.VP==='phone';const T=phone?'phone: ':'laptop: ';
const base=phone?{...L.devices['iPhone 13']}:{viewport:{width:1366,height:900}};
const firstLook=`(()=>{window.__first=null;new MutationObserver(function(ms,o){if(document.body&&document.querySelector('header.topbar')&&!window.__first){window.__first={dark:document.body.classList.contains('dark')};o.disconnect();}}).observe(document,{childList:true,subtree:true});})()`;
const st=p=>p.evaluate(()=>({dark:document.body.classList.contains('dark'),v:localStorage.getItem('travelTheme'),lab:(document.getElementById('themeLabel')||{}).textContent,
  pressed:(document.getElementById('themeBtn')||{getAttribute(){return null}}).getAttribute('aria-pressed'),bg:getComputedStyle(document.body).backgroundColor}));
const press=p=>p.evaluate(()=>toggleTheme());
/* the phone setting changes. The WebKit test browser does not send the "change" event for it (Chrome does, real Safari does), so
   in WebKit the test also says "the person came back to the website" (visibilitychange), the second way the website checks. */
const WK=process.env.BR==='webkit';
const scheme=async(p,c)=>{await p.emulateMedia({colorScheme:c});if(WK)await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));[...document.querySelectorAll('iframe')].forEach(f=>{try{f.contentDocument.dispatchEvent(new Event('visibilitychange'));}catch(e){}});});};
/* 1) nobody logged in, phone in dark mode: dark from the very first moment */
const A=await L.fresh(b,{...base,colorScheme:'dark'});const p=A.p;await A.ctx.addInitScript(firstLook);
await p.reload();await p.waitForTimeout(2500);
let s=await st(p);const f=await p.evaluate(()=>window.__first);
ok(f&&f.dark===true,T+'phone dark: website dark from the first moment');
ok(s.dark&&s.lab==='Light'&&s.pressed==='true',T+'phone dark: website dark, button says Light ('+JSON.stringify(s)+')');
await scheme(p,'light');await p.waitForTimeout(500);s=await st(p);
ok(!s.dark&&s.lab==='Dark'&&s.pressed==='false',T+'phone switches to light: website follows at once');
await scheme(p,'dark');await p.waitForTimeout(500);s=await st(p);
ok(s.dark,T+'phone switches back to dark: website follows');
/* 2) a person: own choice wins over the phone */
await L.signup(A,'Dark Tester','97'+Math.floor(Math.random()*9e7+1e7));await p.waitForTimeout(1500);
s=await st(p);ok(s.dark,T+'after sign-up still follows the phone (dark)');
await press(p);await p.waitForTimeout(300);s=await st(p);
ok(!s.dark&&s.v==='light',T+'pressed Light while the phone is dark: light, saved as own choice ('+s.v+')');
await scheme(p,'light');await p.waitForTimeout(300);await scheme(p,'dark');await p.waitForTimeout(400);
s=await st(p);ok(!s.dark,T+'own Light choice stays when the phone changes');
await p.reload();await p.waitForTimeout(3000);s=await st(p);ok(!s.dark&&s.v==='light',T+'own Light choice stays after refresh');
await press(p);await p.waitForTimeout(300);s=await st(p);
ok(s.dark&&s.v==='auto',T+'pressed Dark = same as the phone: follows the phone again ('+s.v+')');
await scheme(p,'light');await p.waitForTimeout(400);s=await st(p);
ok(!s.dark,T+'then the phone goes light: website follows');
await press(p);await p.waitForTimeout(300);s=await st(p);
ok(s.dark&&s.v==='dark',T+'pressed Dark while the phone is light: dark, own choice');
await p.reload();await p.waitForTimeout(3000);s=await st(p);ok(s.dark,T+'own Dark choice stays after refresh (phone light)');
/* 3) Create Itinerary page (its own file in a frame) follows too */
await press(p);await p.waitForTimeout(300);/* back to auto (phone light) */
await scheme(p,'dark');await p.evaluate(()=>showPage('itinerary'));await p.waitForTimeout(3500);
const fr=()=>p.evaluate(()=>{const i=[...document.querySelectorAll('iframe')].find(x=>/itinerary\.html/.test(x.src||''));try{return i&&i.contentDocument?i.contentDocument.documentElement.classList.contains('theme-dark'):null;}catch(e){return 'x';}});
ok(await fr()===true,T+'Create Itinerary page dark with the phone');
await scheme(p,'light');await p.waitForTimeout(600);
ok(await fr()===false,T+'Create Itinerary page follows the phone to light');
ok(A.errs.length===0,T+'no page errors '+JSON.stringify(A.errs.slice(0,2)));
await A.ctx.close();
/* 4) old saved value: before build 125 "light" was only the default -> now follows the phone; a saved "dark" stays */
const O=await L.fresh(b,{...base,colorScheme:'dark'});
await O.p.evaluate(()=>{localStorage.setItem('travelTheme','light');localStorage.removeItem('hxThemeAuto125');});await O.p.reload();await O.p.waitForTimeout(2500);
s=await st(O.p);ok(s.dark&&s.v==='auto',T+'old saved "light" (the old default) now follows the phone ('+s.v+')');
await scheme(O.p,'light');
await O.p.evaluate(()=>{localStorage.setItem('travelTheme','dark');localStorage.removeItem('hxThemeAuto125');});await O.p.reload();await O.p.waitForTimeout(2500);
s=await st(O.p);ok(s.dark&&s.v==='dark',T+'old saved "dark" stays dark (phone light)');
ok(O.errs.length===0,T+'no page errors (old values)');
await O.ctx.close();
/* 5) same person, two devices (build 90 sync): own choice travels, "follow the phone" travels as follow */
const name='Sync Dark',ph='96'+Math.floor(Math.random()*9e7+1e7);
const D1=await L.fresh(b,{...base,colorScheme:'dark'});await L.signup(D1,name,ph);await D1.p.waitForTimeout(1500);
await press(D1.p);await D1.p.waitForTimeout(4500);/* Light chosen on device 1 while its phone is dark */
const D2=await L.fresh(b,{...base,colorScheme:'dark'});await L.login(D2,name,ph);await D2.p.waitForTimeout(9000);
s=await st(D2.p);ok(!s.dark&&s.v==='light',T+'device 2 (phone dark) gets the own Light choice ('+s.v+')');
await press(D1.p);await D1.p.waitForTimeout(4500);/* back to follow */
await D2.p.reload();await D2.p.waitForTimeout(9000);s=await st(D2.p);
ok(s.dark&&s.v==='auto',T+'back to "follow the phone" travels too: device 2 dark with its phone ('+s.v+')');
ok(D1.errs.length===0&&D2.errs.length===0,T+'no page errors (two devices)');
await D1.ctx.close();await D2.ctx.close();
await b.close();console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);})();
