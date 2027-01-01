// Build 92 (owner, 20 Dec 2026: "ye test Q nhi kte ho ab se hona chahiye ... asli iPhone"): the main flows in Safari's
// engine (WebKit), with the iPhone 13 and iPad Mini screen, touch and phone browser settings. Run with BR=webkit and an
// https address (WebKit follows the page's upgrade-insecure-requests), e.g. tests/run.sh starts one on port 8767.
// This is the iPhone's engine on Linux, not a real iPhone: iOS-only things (home-screen app, Safari's own toolbars,
// a real finger, the phone's own fonts) are still not tested here.
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
const eng=b.browserType().name();ok(eng==='webkit','runs in Safari\'s engine (WebKit '+b.version()+')');
const hue=s=>{const m=/rgba?\((\d+), (\d+), (\d+)/.exec(s||'');if(!m)return -1;let r=m[1]/255,g=m[2]/255,bb=m[3]/255,mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),d=mx-mn,h=0;if(!d)return -2;h=mx===r?(g-bb)/d+(g<bb?6:0):mx===g?(bb-r)/d+2:(r-g)/d+4;return Math.round(h*60);};
const firstLook=`(()=>{window.__first=null;new MutationObserver(function(ms,o){var t=document.querySelector('header.topbar');if(t&&!window.__first){var s=getComputedStyle(t);window.__first={bg:s.backgroundColor,dark:document.body&&document.body.classList.contains('dark')};o.disconnect();}}).observe(document,{childList:true,subtree:true});})()`;
const wide=p=>p.evaluate(()=>{const w=document.documentElement.clientWidth;return Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-w;});
const brokenImgs=p=>p.evaluate(()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&i.complete&&!i.naturalWidth;}).map(i=>i.src.slice(-40)));
const n=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''))||0;

/* ---------- iPhone 13 ---------- */
const D=await L.fresh(b,{...L.devices['iPhone 13']});const p=D.p;const T='iPhone: ';
ok(await wide(p)<=1,T+'opening page fits the screen (no sideways scroll)');
const su=await L.signup(D,'Rohan Mehta','9811122233');ok(!!su.key&&!su.err,T+'sign up works '+JSON.stringify(su));
ok(await p.evaluate(()=>!document.body.classList.contains('app-locked')&&document.querySelector('.page.active')!==null),T+'the website opens after sign up');
for(const pg of ['home','dashboard','itinerary','mylists','settings','help','about']){
  await p.evaluate(pg=>showPage(pg),pg);await p.waitForTimeout(900);
  const act=await p.evaluate(()=>{const a=document.querySelector('.page.active');return a?a.id:'';});
  const w=await wide(p),bi=await brokenImgs(p);
  ok(act&&w<=1&&!bi.length,T+'page "'+pg+'" opens, fits the screen, no broken photo ('+act+', extra width '+w+(bi.length?', broken '+bi.join(' '):'')+')');
}
/* a costing, made with real taps in the item form */
await p.evaluate(()=>{showPage('dashboard');if(window.resetNewEntry)resetNewEntry();});await p.waitForTimeout(600);
await p.fill('#personName','Mehta Family');await p.fill('#travelDate','2027-03-01');await p.dispatchEvent('#travelDate','change');
await p.fill('#dashAdults','2');await p.dispatchEvent('#dashAdults','input');await p.waitForTimeout(300);
await p.evaluate(()=>window.hxDayPlan&&hxDayPlan.open(null));await p.waitForTimeout(500);
await p.tap('.efc[data-cat=ctransfer]').catch(()=>p.click('.efc[data-cat=ctransfer]'));await p.waitForTimeout(400);
await p.fill('#efName','Airport - Hotel');await p.dispatchEvent('#efName','input');await p.fill('#efA','2');await p.fill('#efRA','400');await p.fill('#efC','0');await p.fill('#efRC','0');
const n0=await p.evaluate(()=>services.length);await p.tap('#efAdd').catch(()=>p.click('#efAdd'));await p.waitForTimeout(900);
ok(await p.evaluate(()=>services.length)===n0+1,T+'an item is added with a tap (Airport - Hotel, 2 x 400)');
await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();window.hxDayPlan&&hxDayPlan.close();});await p.waitForTimeout(300);
await p.fill('#sheetMargin','0').catch(()=>{});await p.dispatchEvent('#sheetMargin','input').catch(()=>{});await p.waitForTimeout(400);
ok(n(await p.textContent('#sheetFinal'))===800,T+'the total is right: 800 ('+(await p.textContent('#sheetFinal')).trim()+')');
/* build 105: ✎ Edit in the quotation takes you to the box in the Costing editor (no small window) */
await p.tap('#cwTabPv').catch(()=>p.click('#cwTabPv'));await p.waitForTimeout(600);
await p.locator('#livePreview [data-lp-ed="dest"]').scrollIntoViewIfNeeded();await p.tap('#livePreview [data-lp-ed="dest"]').catch(()=>p.click('#livePreview [data-lp-ed="dest"]'));await p.waitForTimeout(700);
ok(await p.evaluate(()=>{const a=document.activeElement,e=document.getElementById('lpEd'),r=a&&a.getBoundingClientRect();return !!a&&a.id==='sheetDestination'&&(!e||e.hidden)&&!document.getElementById('dashboard').classList.contains('cw-prev')&&r.top>=0&&r.bottom<=innerHeight;}),T+'✎ Edit destination: the Costing editor opens with the cursor in Destination, on screen');
await p.tap('#cwTabPv').catch(()=>p.click('#cwTabPv'));await p.waitForTimeout(600);
await p.locator('#livePreview tr[data-lp-i] [data-lp-item]').first().scrollIntoViewIfNeeded();await p.locator('#livePreview tr[data-lp-i] [data-lp-item]').first().tap().catch(()=>p.locator('#livePreview tr[data-lp-i] [data-lp-item]').first().click());await p.waitForTimeout(900);
ok(/Save change/.test(await p.textContent('#efAdd'))&&await p.evaluate(()=>{const e=document.getElementById('lpEd');return !e||e.hidden;}),T+'✎ Edit on the item: it opens in the form, ready to change');
await p.evaluate(()=>{const c=document.getElementById('efCancel');if(c&&!c.hidden)c.click();window.hxDayPlan&&hxDayPlan.close();});await p.waitForTimeout(400);
await p.evaluate(()=>showPage('pdf'));await p.waitForTimeout(900);
ok(await p.evaluate(()=>{const a=document.querySelector('.page.active');return a&&a.id==='pdf'&&/800/.test(a.innerText);}),T+'Print / PDF page opens with the total opens with the total');
await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(700);
await p.locator('#sheetSaveBtn, #saveCurrentCostingBtn, button:has-text("Save Complete Costing")').filter({visible:true}).first().tap().catch(async()=>{await p.locator('#sheetSaveBtn, #saveCurrentCostingBtn, button:has-text("Save Complete Costing")').filter({visible:true}).first().click();});
await p.waitForTimeout(1500);
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('travelSavedCostings')||'[]').some(r=>r.name==='Mehta Family')),T+'the costing is saved');
await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(900);
ok(/Mehta Family/.test(await p.evaluate(()=>document.querySelector('.page.active').innerText)),T+'the saved costing shows in My Costing & Itinerary');
/* theme colour from the phone menu, kept after a refresh from the very first moment */
await p.evaluate(()=>showPage('home'));await p.waitForTimeout(600);
await p.tap('#menuToggle').catch(()=>p.click('#menuToggle'));await p.waitForTimeout(500);
ok(await p.isVisible('#colorBtn'),T+'phone menu has "Theme colour"');
await p.tap('#colorBtn').catch(()=>p.click('#colorBtn'));await p.waitForTimeout(500);
const card=await p.evaluate(()=>{const c=document.querySelector('#themeDlg .td-card');if(!c)return null;const r=c.getBoundingClientRect();return {l:r.left,r:r.right,w:innerWidth};});
ok(card&&card.l>=0&&card.r<=card.w+0.5,T+'the colour window fits the screen '+JSON.stringify(card));
/* tap with force: on a software-drawing test machine the festival animation never looks "stable" to Playwright and a normal tap
   waits forever. So first check that nothing covers the button (what a finger would hit at its middle IS the button), then tap. */
const onTop=sel=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();const x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!x&&(x===e||e.contains(x));},sel);
const OPT='#themeDlg .td-opt[data-c="#1d4e89"]';
ok(await onTop(OPT),T+'"Ocean Blue" is not covered');
await p.tap(OPT,{force:true,timeout:10000}).catch(()=>p.click(OPT,{force:true,timeout:10000}));await p.waitForTimeout(300);
ok(await onTop('#themeDone'),T+'"Done" is not covered');
await p.tap('#themeDone',{force:true,timeout:10000}).catch(()=>p.click('#themeDone',{force:true,timeout:10000}));await p.waitForTimeout(300);
let h=hue(await p.evaluate(()=>getComputedStyle(document.querySelector('header.topbar')).backgroundColor));ok(h>=200&&h<=225,T+'Ocean Blue is on (menu bar hue '+h+')');
await p.addInitScript(firstLook);await p.reload();await p.waitForTimeout(2500);
let f=await p.evaluate(()=>window.__first);h=hue(f&&f.bg);ok(h>=200&&h<=225,T+'refresh: blue from the first moment (hue '+h+')');
/* dark mode */
await p.evaluate(()=>toggleTheme());await p.reload();await p.waitForTimeout(2500);f=await p.evaluate(()=>window.__first);
ok(f&&f.dark===true,T+'refresh in Dark mode: dark from the first moment');
await p.evaluate(()=>toggleTheme());
/* log out and in again: own costing comes back */
await p.evaluate(()=>logoutUser());await p.waitForTimeout(1200);
const li=await L.login(D,'Rohan Mehta','9811122233');ok(!!li.key,T+'log in again works');
await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(1200);
ok(/Mehta Family/.test(await p.evaluate(()=>document.querySelector('.page.active').innerText)),T+'after logging in again the costing is still there');
ok(await wide(p)<=1,T+'still no sideways scroll');

/* ---------- iPad ---------- */
const P=await L.admin(b,{...L.devices['iPad Mini']});const q=P.p;
for(const pg of ['home','dashboard','itinerary','mylists','rates']){await q.evaluate(pg=>showPage(pg),pg);await q.waitForTimeout(900);
  const act=await q.evaluate(()=>{const a=document.querySelector('.page.active');return a?a.id:'';}),w=await wide(q);
  ok(act&&w<=1,'iPad: page "'+pg+'" opens and fits the screen ('+act+', extra width '+w+')');}

const errs=[...D.errs,...P.errs].filter(e=>!/favicon|net::ERR|Load failed/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs).slice(0,300));
console.log('t_iphone: '+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})();
