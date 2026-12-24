// Build 94/95: festival wishes on every page, from 2 days before the festival until the day is over (owner, 21-22 Dec 2026).
// Build 95: merged into the website (no card): top-bar decoration + name plate on every page, the wish inside the Home /
// landing photo heading, colours follow the theme colour.
// Runs on fixed days with Playwright's clock (FX_TIME, see lib.js). BR=webkit runs it in the iPhone engine.
const L=require('./lib');let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
const at=async(t,fn,o)=>{process.env.FX_TIME=t;try{return await fn(o);}finally{delete process.env.FX_TIME;}};
const look=(p,bar)=>p.evaluate(bar=>{const hb=document.querySelector(bar||'header.topbar'),pl=hb&&hb.querySelector('.fx-plate'),hg=hb&&hb.querySelector('.fx-hang'),
    vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';},
    h=[...document.querySelectorAll('.fx-hero')].find(vis),b=hb&&hb.querySelector('.fx-badge'),pr=pl&&pl.getBoundingClientRect();
  return {plate:vis(pl),plateText:pl&&pl.querySelector('.fx-pt').textContent,pr:pr&&{l:pr.left,r:pr.right,t:pr.top,b:pr.bottom},hang:vis(hg),
    hero:!!h,title:h&&h.querySelector('b').textContent,when:h&&h.querySelector('.fx-when')&&h.querySelector('.fx-when').textContent,more:h?[...h.querySelectorAll('.fx-more')].map(x=>x.textContent):[],
    badge:vis(b),any:document.querySelectorAll('.fx-hd,.fx-hang,.fx-plate,.fx-hero,.fx-badge,.fx-card,.fx-head').length,
    noClick:[...document.querySelectorAll('.fx-hd,.fx-hang,.fx-plate,.fx-hero,.fx-badge')].every(e=>e.classList.contains('fx-hero')||getComputedStyle(e).pointerEvents==='none'),
    W:innerWidth,H:innerHeight,sw:document.documentElement.scrollWidth};},bar);
/* is the middle of each element still the element itself (nothing of the festival in front of it)? */
const free=(p,sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>e.offsetWidth&&e.getBoundingClientRect().top<innerHeight&&e.getBoundingClientRect().bottom>0).map(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);
  return !t||e===t||e.contains(t)||!t.closest('.fx-hd,.fx-hang,.fx-plate,.fx-hero,.fx-badge')?'':(e.textContent||e.id||e.tagName).trim().slice(0,24)+' <- '+(t&&t.className||'?');}).filter(Boolean),sel);
(async()=>{const b=await L.chromium.launch();
const LAP={viewport:{width:1366,height:768}},PH={...L.devices['iPhone 13']};
/* the list: only the famous ones */
await at('2026-12-21T10:00:00',async()=>{const A=await L.admin(b,LAP);const p=A.p;await p.waitForTimeout(1500);
  const d=await p.evaluate(()=>{const keys=hxFestive.list.map(f=>f[0]);const miss=[];
    /* every moon festival has a date in every year 2027-2030 */
    hxFestive.list.forEach(f=>{if(f[5].some(r=>/^\d\d-\d\d$/.test(r)))return;for(let y=2027;y<=2030;y++)if(!f[5].some(r=>r.startsWith(y+'-')))miss.push(f[0]+' '+y);});
    const has=(day,k)=>hxFestive.active(day).some(a=>a.f[0]===k);
    return {keys,miss,
      today:hxFestive.active('2026-12-21').length,
      xmas:[has('2026-12-22','christmas'),has('2026-12-23','christmas'),has('2026-12-25','christmas'),has('2026-12-26','christmas')],
      ny:[has('2026-12-29','newyear'),has('2026-12-30','newyear'),has('2027-01-01','newyear'),has('2027-01-02','newyear')],
      diwali:[has('2027-10-26','diwali'),has('2027-10-27','diwali'),has('2027-10-31','diwali'),has('2027-11-01','diwali')],
      holi:[has('2027-03-19','holi'),has('2027-03-20','holi'),has('2027-03-23','holi'),has('2027-03-24','holi')],
      aug:[has('2028-08-13','independence'),has('2028-08-15','independence'),has('2028-08-16','independence')]};});
  ok(d.keys.join()==='newyear,republic,eid,holi,independence,rakhi,janmashtami,ganesh,dussehra,diwali,christmas','only the famous festivals ('+d.keys.length+')');
  ok(!d.miss.length,'every moon festival has its date for 2027-2030 '+d.miss.join(', '));
  ok(d.today===0,'21 Dec 2026: no festival');
  ok(d.xmas.join()==='false,true,true,false','Christmas: from 23 Dec (2 days before) to 25 Dec, gone on 26 Dec');
  ok(d.ny.join()==='false,true,true,false','New Year: 30 Dec to 1 Jan');
  ok(d.diwali.join()==='false,true,true,false','Diwali 2027: from 27 Oct (2 days before 29 Oct) to Bhai Dooj 31 Oct');
  ok(d.holi.join()==='false,true,true,false','Holi 2027: from 20 Mar, both possible days (22/23 Mar) covered');
  ok(d.aug.join()==='true,true,false','15 August every year (2028 too)');
  const l=await look(p);ok(!l.any,'on a normal day: no festival decoration, no wish, no badge');
  ok(!A.errs.length,'no page errors (normal day) '+A.errs.join(' | '));await A.ctx.close();});
/* 23 Dec: Christmas, laptop */
await at('2026-12-23T10:00:00',async()=>{const A=await L.admin(b,LAP);const p=A.p;await p.evaluate(()=>showPage('home'));await p.waitForTimeout(1500);
  let l=await look(p);ok(l.hero&&l.title==='Merry Christmas'&&/25 Dec/.test(l.when||''),'23 Dec, Home: the wish "Merry Christmas" with "On Fri, 25 Dec" inside the photo heading ('+l.title+', '+l.when+')');
  ok(l.plate&&l.hang&&l.plateText==='Merry Christmas','the top bar has the Christmas lights and the "Merry Christmas" name plate');
  ok(l.badge,'the Christmas sign is on the logo');
  const te=await p.evaluate(()=>{const c=document.querySelector('header.topbar .fx-hd canvas');if(!c)return 'no canvas';const s=getComputedStyle(c);return ((s.maskImage||s.webkitMaskImage||'').match(/gradient/g)||[]).length>=2?'ok':'no soft edge';});
  ok(te==='ok','the moving lights in the top bar fade out at its edges (no white line under the green bar, owner screenshot) '+te);
  ok(!(await p.$('.fx-card')),'no floating card any more (owner: "card jese nhi rhe")');
  ok(l.noClick,'the decoration and the plate cannot catch a click');
  /* the effects really move (owner: "effect chle ga bhi na"): the pictures of the moving lights change */
  const mv=await p.evaluate(async()=>{const s=()=>[...document.querySelectorAll('header.topbar .fx-hd canvas,#home .fx-hero canvas')].map(c=>c.toDataURL());const a=s();await new Promise(r=>setTimeout(r,700));const c=s();
    const sw=[...document.querySelectorAll('header.topbar .fx-bulb')].slice(0,3).map(e=>getComputedStyle(e).animationName);return {n:a.length,diff:a.map((x,i)=>x!==c[i]),sw};});
  ok(mv.n===2&&mv.diff[0],'the snow in the top bar is moving');
  ok(mv.diff[1]&&mv.sw.every(x=>x==='fxTw'),'the snow behind the Home wish is moving, the lights twinkle');
  ok(l.sw<=l.W&&l.pr.l>=0&&l.pr.r<=l.W,'the page does not get wider, the plate fits');
  const fr=await free(p,'header.topbar a, header.topbar button, #home .dash-head-text~* button, #home input');ok(!fr.length,'every button of the top bar and Home can still be clicked '+fr.join(' | '));
  /* every page: same top bar with the plate. In a new tab: the WebKit test browser sometimes crashes after very many quick
     page changes in one tab (also on build 93, without any festival), which is not what this check is about */
  const bad=[];const pp=await A.ctx.newPage();await pp.goto(L.U+'/index.html');await pp.waitForTimeout(2200);
  for(const pg of ['home','dashboard','itinerary','mylists','rates','help','settings']){
    const ex=await pp.evaluate(id=>{if(!document.getElementById(id))return false;showPage(id);return true;},pg);if(!ex)continue;await pp.waitForTimeout(700);
    const x=await look(pp);if(!x.plate||!x.hang||!x.badge||x.sw>x.W)bad.push(pg);}
  await pp.close();
  ok(!bad.length,'every page shows the lights, the name plate and the logo sign '+bad.join(','));
  /* costing sheet: its own top line stays usable */
  await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(1200);
  const fs=await free(p,'body.on-sheet #dashboard button, #dashboard input');ok(!fs.length,'costing sheet: no button or box is covered '+fs.join(' | '));
  /* theme colour: the festival backgrounds follow it (owner: "jis thr se website ka color hai ushi thr se uska bhi color rhe") */
  const th=await p.evaluate(async()=>{showPage('home');await new Promise(r=>setTimeout(r,300));const g=()=>[getComputedStyle(document.querySelector('header.topbar .fx-plate')).backgroundImage,getComputedStyle(document.querySelector('#home .fx-hero b')).backgroundImage,getComputedStyle(document.querySelector('#home .fx-hero b')).backgroundImage];
    const a=g();hxTheme.choose('#1d4e89');await new Promise(r=>setTimeout(r,600));const c=g();hxTheme.choose('#174c3c');await new Promise(r=>setTimeout(r,600));const d=g();return {a,c,d};});
  ok(th.a[0]!==th.c[0]&&th.a[1]!==th.c[1],'theme colour: the plate and the Home wish title take the theme colour');
  /* build 99 (owner: "ye design aacha wala dalo ... sab se jada to yhi bekar"): the wish is no box any more, but a drawn
     festival picture + a script title + a gold ornament line + a script signature */
  const nb=await p.evaluate(()=>{const h=document.querySelector('#home .fx-hero'),cs=getComputedStyle(h),a=h.querySelector('.fx-art svg');
    return {bg:cs.backgroundImage==='none'&&/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor),bd:parseFloat(cs.borderTopWidth)||0,art:!!a&&a.getBoundingClientRect().height>60&&a.querySelectorAll('path,circle,rect').length>10,
      flour:!!h.querySelector('.fx-flour')&&!h.querySelector('.fx-swag'),head:!document.querySelector('.fx-head')&&getComputedStyle(document.querySelector('#homeTitle')).webkitTextFillColor!=='rgba(0, 0, 0, 0)',sign:(()=>{const pl=document.querySelector('header.topbar .fx-plate');return pl.querySelectorAll('.fx-cd').length===2&&!!pl.querySelector('.fx-pi svg')&&/fxSign/.test(getComputedStyle(pl).animationName)&&document.querySelectorAll('header.topbar .fx-hang path.fx-gf.fx-bulb').length>=4;})(),sig:getComputedStyle(h.querySelector('i')).fontFamily.indexOf('Great Vibes')>=0,
      tw:[...h.querySelectorAll('.fx-art .fx-bulb')].length>5&&getComputedStyle(h.querySelector('.fx-art .fx-star')).animationName==='fxPulse'};});
  ok(nb.bg&&!nb.bd&&nb.art&&nb.flour&&nb.sig&&nb.tw&&nb.head&&nb.sign,'the Home wish: no box, no garland over it (owner: hatao), drawn Christmas tree, gold line, script signature; the Home heading stays as it was; the top bar: pine garland with lights + a sign on two gold cords '+JSON.stringify(nb));
  ok(th.a[2]!==th.c[2],'theme colour: the gold script title takes the theme\'s second colour');
  ok(th.a.join()===th.d.join(),'back to Hippo green: the festival colours are the Hippo ones again');
  /* print: nothing of it on paper */
  await p.emulateMedia({media:'print'});const pr=await p.evaluate(()=>[...document.querySelectorAll('.fx-hd,.fx-hang,.fx-plate,.fx-hero,.fx-badge')].every(e=>getComputedStyle(e).display==='none'));
  ok(pr,'print / PDF: no festival decoration on paper');await p.emulateMedia({media:'screen'});
  /* the lock screen (owner: "Screen Lock pr Q nhi aatha") */
  await p.evaluate(()=>{const e=document.getElementById('idleLock');e.classList.add('show');e.setAttribute('aria-hidden','false');});await p.waitForTimeout(1500);
  const lk=await p.evaluate(()=>{const c=document.querySelector('#idleLock .lk-card'),h=c&&c.querySelector('.fx-hero'),r=c&&c.getBoundingClientRect(),q=h&&h.querySelector('.fx-hx').getBoundingClientRect();
    return {title:h&&h.querySelector('b').textContent,inside:!!(q&&q.left>=r.left&&q.right<=r.right+1),hang:!!document.querySelector('#idleLock .fx-hang'),
      sub:!!c.querySelector('.idle-lock-sub')&&c.querySelector('.idle-lock-sub').getBoundingClientRect().height>0};});
  ok(lk.title==='Merry Christmas'&&lk.inside&&lk.hang&&lk.sub,'lock screen: gold stars on top, the "Merry Christmas" wish inside the card, "Move the Mouse" still there '+JSON.stringify(lk));
  await p.mouse.move(30,30);await p.mouse.move(60,60);await p.waitForTimeout(600);
  ok(!A.errs.length,'no page errors (Christmas, laptop) '+A.errs.join(' | '));await A.ctx.close();});
/* 23 Dec, logged out: landing page */
await at('2026-12-23T10:00:00',async()=>{const ctx=await b.newContext(Object.assign({viewport:{width:1366,height:768}},/^https/.test(L.U)?{ignoreHTTPSErrors:true}:{}));
  await ctx.clock.install({time:new Date(process.env.FX_TIME)});await ctx.clock.resume();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await ctx.addInitScript(()=>{window.addEventListener('load',()=>{window.__fxAtLoad=!!document.querySelector('.fx-hang');},true);});
  await p.goto(L.U+'/index.html');await p.waitForTimeout(2200);
  ok(await p.evaluate(()=>window.__fxAtLoad),'the decoration is already there when the page has loaded (not late, owner: "late se Q aata hai")');
  const l=await look(p,'#loginGate .ld-top');ok(l.hero&&l.title==='Merry Christmas','logged out (landing page): the wish is inside the big photo heading');
  ok(l.plate&&l.hang&&l.badge,'landing page: lights, name plate and logo sign in its top bar');
  const me=await p.evaluate(()=>{const c=document.querySelector('#loginGate .fx-hero canvas');if(!c)return 'no canvas';const s=getComputedStyle(c),m=s.maskImage||s.webkitMaskImage||'';return /gradient/.test(m)&&(m.match(/gradient/g)||[]).length>=2?'ok':'mask: '+m.slice(0,60);});
  ok(me==='ok','the snow behind the wish fades out at its edges (no straight white line in front of the photo) '+me);
  const fr=await free(p,'#loginGate .ld-top button, #loginGate .ld-hero button');ok(!fr.length,'landing: "Sign up" / "Log in" are free '+fr.join(' | '));
  /* the log-in screen (owner: "Lock screen pr bhi aaye ga na") */
  await p.click('#loginGate .ld-top [data-ld-open="login"]');await p.waitForTimeout(1500);
  const lg=await p.evaluate(()=>{const s=document.querySelector('#loginGate .lg-side'),v=e=>e&&e.getBoundingClientRect().height>0;return {hero:v(s&&s.querySelector('.fx-hero')),hang:v(s&&s.querySelector('.fx-hang')),title:s&&s.querySelector('.fx-hero b')&&s.querySelector('.fx-hero b').textContent};});
  const fl=await free(p,'#loginGate .login-card input, #loginGate .login-card button');
  ok(lg.hero&&lg.hang&&lg.title==='Merry Christmas'&&!fl.length,'log-in screen: lights and the "Merry Christmas" wish on the photo side, the form stays free '+fl.join(' | '));
  ok(!errs.length,'no page errors (landing) '+errs.join(' | '));await ctx.close();});
/* 23 Dec, logged out, phone */
await at('2026-12-23T10:00:00',async()=>{const ctx=await b.newContext(Object.assign({...PH},/^https/.test(L.U)?{ignoreHTTPSErrors:true}:{}));
  await ctx.clock.install({time:new Date(process.env.FX_TIME)});await ctx.clock.resume();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(L.U+'/index.html');await p.waitForTimeout(2200);
  const l=await look(p,'#loginGate .ld-top');ok(l.hero&&l.plate&&l.pr.l>=0&&l.pr.r<=l.W&&l.sw<=l.W,'landing (phone): wish and plate fit the screen');
  const fr=await free(p,'#loginGate .ld-top button, #loginGate .ld-hero button');ok(!fr.length,'landing (phone): buttons are free '+fr.join(' | '));
  ok(!errs.length,'no page errors (landing phone) '+errs.join(' | '));await ctx.close();});
/* phone, 15 Aug 2027, dark mode: two festivals at once */
await at('2027-08-15T10:00:00',async()=>{const A=await L.admin(b,PH);const p=A.p;await p.evaluate(()=>{document.body.classList.add('dark');showPage('home');});await p.waitForTimeout(1500);
  const l=await look(p);ok(l.hero&&l.title==='Happy Independence Day'&&!l.when,'15 Aug (phone): "Happy Independence Day" on the day itself (no date line)');
  ok(l.more.some(x=>/Raksha Bandhan/.test(x)),'Raksha Bandhan (17 Aug 2027) is also wished');
  ok(l.plate&&l.pr.l>=0&&l.pr.r<=l.W&&l.sw<=l.W,'phone: the name plate fits, the page does not get wider');
  await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(1200);const fs=await free(p,'#dashboard button:not([hidden])');
  ok(!fs.length,'phone costing sheet: no button covered '+fs.join(' | '));
  ok(!A.errs.length,'no page errors (phone) '+A.errs.join(' | '));await A.ctx.close();});
/* less motion asked: no moving lights */
await at('2026-12-24T10:00:00',async()=>{const A=await L.admin(b,{...LAP,reducedMotion:'reduce'});const p=A.p;await p.waitForTimeout(1500);
  const m=await p.evaluate(()=>[...document.querySelectorAll('.fx-hd canvas,.fx-hero canvas')].every(c=>getComputedStyle(c).display==='none'));
  ok(m&&(await look(p)).plate,'"less motion" on the device: the decoration stays, nothing moves');await A.ctx.close();});
/* 26 Dec: gone again */
await at('2026-12-26T10:00:00',async()=>{const A=await L.admin(b,PH);await A.p.waitForTimeout(1500);const l=await look(A.p);ok(!l.any,'26 Dec: the Christmas decoration and wish are gone');await A.ctx.close();});
console.log('t_festival: '+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})();
