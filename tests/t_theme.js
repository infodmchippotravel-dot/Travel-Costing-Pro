// Build 89: each person's own "Theme colour" (account menu), kept after refresh / reopening, never the old colour for a moment
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
const hue=s=>{const m=/rgba?\((\d+), (\d+), (\d+)/.exec(s||'');if(!m)return -1;let r=m[1]/255,g=m[2]/255,bb=m[3]/255,mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),d=mx-mn,h=0;if(!d)return -2;h=mx===r?(g-bb)/d+(g<bb?6:0):mx===g?(bb-r)/d+2:(r-g)/d+4;return Math.round(h*60);};
const firstLook=`(()=>{window.__first=null;new MutationObserver(function(ms,o){var t=document.querySelector('header.topbar');if(t&&!window.__first){var s=getComputedStyle(t);window.__first={bg:s.backgroundImage+' '+s.backgroundColor,dark:document.body&&document.body.classList.contains('dark'),theme:document.documentElement.getAttribute('data-hx-theme')};o.disconnect();}}).observe(document,{childList:true,subtree:true});})()`;
const A=await L.admin(b,{viewport:{width:1366,height:900}});const p=A.p;await p.addInitScript(firstLook);
const topHue=()=>p.evaluate(()=>{const s=getComputedStyle(document.querySelector('header.topbar'));return s.backgroundImage+' '+s.backgroundColor;});
ok(hue(await topHue())>=146&&hue(await topHue())<=190,'starts Hippo green');
await p.click('#acctBtn');await p.waitForTimeout(300);ok(await p.isVisible('#acctColor'),'account menu has "Theme colour"');
await p.click('#acctColor');await p.waitForTimeout(300);ok(await p.isVisible('#themeDlg .td-card'),'the colour window opens');
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-c')==='#174c3c'),'focus on the chosen colour (Hippo Green)');
await p.click('#themeDlg .td-opt[data-c="#1d4e89"]');await p.waitForTimeout(200);
let h=hue(await topHue());ok(h>=200&&h<=225,'Ocean Blue is on at once (menu bar hue '+h+')');
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('travelColorTheme')).by['admin:main']==='#1d4e89'),'saved for the admin');
await p.click('#themeDone');await p.waitForTimeout(200);ok(await p.isHidden('#themeDlg'),'Done closes the window');
// refresh: blue from the very first moment the page shows anything
await p.reload();await p.waitForTimeout(2500);
let f=await p.evaluate(()=>window.__first);h=hue(f&&f.bg);ok(h>=200&&h<=225,'refresh: the menu bar is blue when it first appears (hue '+h+')');
h=hue(await topHue());ok(h>=200&&h<=225,'refresh: still blue after loading');
// open the website again (new tab, same computer)
const p2=await A.ctx.newPage();await p2.addInitScript(firstLook);await p2.goto(L.U+'/index.html');await p2.waitForTimeout(2500);
f=await p2.evaluate(()=>window.__first);h=hue(f&&f.bg);ok(h>=200&&h<=225,'website opened again: blue from the first moment (hue '+h+')');await p2.close();
// dark mode also from the first moment
await p.evaluate(()=>toggleTheme());await p.reload();await p.waitForTimeout(2500);
f=await p.evaluate(()=>window.__first);ok(f&&f.dark===true,'refresh in Dark mode: dark from the first moment');
h=hue(f&&f.bg);ok(h>=200&&h<=225||h===-2,'dark + blue together (hue '+h+')');
await p.evaluate(()=>toggleTheme());
// printing keeps the Hippo colours
await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));h=hue(await topHue());ok(h>=146&&h<=190,'while printing: Hippo green (hue '+h+')');
await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));h=hue(await topHue());ok(h>=200&&h<=225,'after printing: blue again');
// your own colour
await p.click('#acctBtn');await p.click('#acctColor');await p.waitForTimeout(200);
await p.evaluate(()=>{const i=document.getElementById('themeOwn');i.value='#8a2be2';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(600);   /* the menu bar fades to a new colour in .25s */
h=hue(await topHue());ok(h>=260&&h<=290,'own colour (violet) is on (hue '+h+')');ok(await p.evaluate(()=>document.querySelector('#themeDlg .td-own').classList.contains('is-on')),'"Your own colour" is marked');
await p.keyboard.press('Escape');await p.waitForTimeout(200);ok(await p.isHidden('#themeDlg'),'Escape closes the window');
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='acctBtn'),'focus back on the account button');
await p.evaluate(()=>hxTheme.choose('#1d4e89'));
// logout → login screen keeps the colour; another person has their own
await p.evaluate(()=>logoutUser());await p.waitForTimeout(1200);h=hue(await topHue());ok(h>=200&&h<=225,'login screen after logout: the same colour');
const U=await L.fresh(b);await L.signup(U,'Rahul Sharma','98290 11111');
h=hue(await U.p.evaluate(()=>{const s=getComputedStyle(document.querySelector('header.topbar'));return s.backgroundImage+' '+s.backgroundColor;}));ok(h>=146&&h<=190,'another computer, new user: Hippo green');
await U.p.evaluate(()=>hxTheme.choose('#7a1f3d'));await U.p.reload();await U.p.waitForTimeout(2000);
h=hue(await U.p.evaluate(()=>{const s=getComputedStyle(document.querySelector('header.topbar'));return s.backgroundImage+' '+s.backgroundColor;}));ok(h>=320||h<=10,'user keeps Maroon after refresh (hue '+h+')');
// two people on one computer: each keeps their own
await L.adminLogin(p);await p.waitForTimeout(1200);h=hue(await topHue());ok(h>=200&&h<=225,'admin logs in again: blue');
await p.evaluate(()=>logoutUser());await p.waitForTimeout(800);await L.login(A,'Rahul Sharma','98290 11111');await p.waitForTimeout(800);
h=hue(await topHue());ok(h>=146&&h<=190,'Rahul on the admin computer: his own (Hippo green), not the admin blue (hue '+h+')');
// phone menu
const P=await L.admin(b,{...L.devices['iPhone 13']});await P.p.click('#menuToggle');await P.p.waitForTimeout(800);
ok(await P.p.isVisible('#colorBtn'),'phone menu has "Theme colour"');await P.p.click('#colorBtn');await P.p.waitForTimeout(400);
ok(await P.p.isVisible('#themeDlg .td-card'),'phone: the colour window opens');
await P.p.click('#themeDlg .td-opt[data-c="#0f5c63"]');await P.p.click('#themeDone');await P.p.reload();await P.p.waitForTimeout(2000);
ok(await P.p.evaluate(()=>document.documentElement.getAttribute('data-hx-theme'))==='#0f5c63','phone: Teal stays after refresh');
// every theme keeps the brightness of the Hippo colour it replaces -> text stays as clear as in the original design
{const bad=await A.p.evaluate(()=>{const lum=h=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const n=[1,3,5].map(i=>parseInt(h.substr(i,2),16));return .2126*f(n[0])+.7152*f(n[1])+.0722*f(n[2])};
 const before=localStorage.getItem('travelColorTheme'),out=[];
 for(const t of hxTheme.presets().map(x=>x[0]).slice(1).concat(['#ff00aa','#ffd400'])){hxTheme.choose(t);
  for(const g of ['#174c3c','#27bf91','#0c3f30','#1f8a68','#0b1512','#12211c','#c6a76b','#d8c49a','#ebd9ac','#7a5a22','#f3ecdd']){const m=hxTheme.map(g);const a=lum(g),b=lum(m);if(m===g||Math.abs(a-b)>Math.max(.004,a*.04))out.push(t+':'+g+'->'+m);}}
 try{before==null?localStorage.removeItem('travelColorTheme'):localStorage.setItem('travelColorTheme',before);hxTheme.refresh();}catch(e){}return out;});
 ok(!bad.length,'every theme keeps the same brightness as Hippo green (text contrast unchanged) '+bad.slice(0,4).join(' '));}
// Build 91 (owner: "sab ka change hona chaiye ... do ya teen color ka"): every theme has two real colours; the gold parts
// ("+ New Costing", the big "A", Search, step numbers) take the theme's second colour; warnings keep their amber
{const r=await A.p.evaluate(async()=>{const before=localStorage.getItem('travelColorTheme');const wait=()=>new Promise(r=>setTimeout(r,450));
 const w=document.createElement('span');w.className='sd-pill is-warn';w.textContent='x';document.body.appendChild(w);
 const look=()=>({av:getComputedStyle(document.getElementById('acctAvatar')).backgroundColor,nw:getComputedStyle(document.getElementById('hdrNewBtn')).backgroundColor,
   top:getComputedStyle(document.querySelector('header.topbar')).backgroundColor,warn:getComputedStyle(w).color+' '+getComputedStyle(w).backgroundColor});
 hxTheme.choose('#174c3c');await wait();const base=look();const out={base,n:hxTheme.presets().length,two:0,same:[],warn:[]};
 for(const pr of hxTheme.presets().slice(1)){hxTheme.choose(pr[0]);await wait();const l=look();
   if(l.av!==base.av&&l.nw!==base.nw&&l.top!==base.top)out.two++;else out.same.push(pr[1]);
   if(l.warn!==base.warn)out.warn.push(pr[1]);}
 w.remove();try{before==null?localStorage.removeItem('travelColorTheme'):localStorage.setItem('travelColorTheme',before);hxTheme.refresh();}catch(e){}return out;});
 ok(r.n>=16,'at least 16 ready themes ('+r.n+')');
 ok(r.base.av==='rgb(198, 167, 107)'&&r.base.nw==='rgb(216, 196, 154)','Hippo Green & Gold: the gold is exactly the original');
 ok(r.two===r.n-1,'every other theme also changes "+ New Costing" and the big "A" '+r.same.join(', '));
 ok(!r.warn.length,'warning notes keep their amber in every theme '+r.warn.join(', '));
 const d=await A.p.evaluate(()=>{openThemeColour();const o=[...document.querySelectorAll('#themeDlg .td-opt .td-dot')].map(x=>{const i=x.querySelector('i');return [x.style.background,i&&i.style.background];});
   const pv=document.querySelector('#themeDlg .td-prev .tp-new'),top=document.querySelector('#themeDlg .td-card').scrollTop;document.getElementById('themeDone').click();return {o,pv:!!pv,top};});
 ok(d.o.length===r.n&&d.o.every(x=>x[0]&&x[1]&&x[0]!==x[1]),'the colour window shows both colours of each theme');
 ok(d.pv&&d.top===0,'the window opens at the top with a small picture of the website');}
/* Build 93: the Create Itinerary page (its own file in a frame) takes the theme too: step circles 1, 2 …, buttons */
const I=await L.admin(b,{viewport:{width:1366,height:900}});
const fr=()=>I.p.frames().find(x=>/itinerary\.html/.test(x.url()));
const circ=()=>fr().evaluate(()=>{const n=document.querySelector('#c-client .sec-h .n'),y=document.querySelector('.hl-btn');const s=getComputedStyle(n);return {bg:s.backgroundColor,c:s.color,y:y?getComputedStyle(y).backgroundColor:''};});
await I.p.evaluate(()=>hxTheme.choose('#174c3c'));await I.p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await I.p.waitForTimeout(3500);
const c0=await circ();ok(c0.bg==='rgb(23, 76, 60)'&&c0.c==='rgb(198, 167, 107)','itinerary: Hippo theme keeps the original green circle with gold number');
await I.p.evaluate(()=>hxTheme.choose('#1d4e89'));await I.p.waitForTimeout(600);
let c1=await circ();h=hue(c1.bg);ok(h>=200&&h<=225&&c1.c!==c0.c,'itinerary: Ocean Blue recolours the "1" circle and its number (hue '+h+', '+c1.c+')');
ok(c1.y==='rgb(254, 240, 138)','itinerary: the Yellow highlighter stays yellow');
await fr().evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await I.p.waitForTimeout(300);
let c2=await circ();await fr().evaluate(()=>window.dispatchEvent(new Event('afterprint')));await I.p.waitForTimeout(300);
let c3=await circ();ok(c2.bg==='rgb(23, 76, 60)'&&hue(c3.bg)>=200&&hue(c3.bg)<=225,'itinerary voucher prints in Hippo colours, blue again after');
await I.p.reload();await I.p.waitForTimeout(2500);await I.p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await I.p.waitForTimeout(3500);
c1=await circ();h=hue(c1.bg);ok(h>=200&&h<=225,'itinerary after refresh: blue from the start (hue '+h+')');
await I.p.evaluate(()=>hxTheme.choose('#174c3c'));await I.p.waitForTimeout(600);c1=await circ();ok(c1.bg===c0.bg&&c1.c===c0.c,'back to Hippo: the itinerary is exactly the original again');
const errs=[...A.errs,...U.errs,...P.errs,...I.errs].filter(e=>!/favicon|net::ERR/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs).slice(0,300));
console.log('t_theme: '+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})();
