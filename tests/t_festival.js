// Build 94: festival wishes on every page, from 2 days before the festival until the day is over (owner, 21 Dec 2026).
// Runs on fixed days with Playwright's clock (FX_TIME, see lib.js). BR=webkit runs it in the iPhone engine.
const L=require('./lib');let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
const at=async(t,fn,o)=>{process.env.FX_TIME=t;try{return await fn(o);}finally{delete process.env.FX_TIME;}};
const look=p=>p.evaluate(()=>{const c=document.querySelector('.fx-card'),b=document.querySelector('header.topbar .fx-badge');const r=c&&!c.hidden&&c.classList.contains('is-on')?c.getBoundingClientRect():null;
  return {on:!!r,r:r&&{l:r.left,t:r.top,ri:r.right,b:r.bottom},title:c&&c.querySelector('b')&&c.querySelector('b').textContent,when:c&&c.querySelector('.fx-when')&&c.querySelector('.fx-when').textContent,
    more:c?[...c.querySelectorAll('.fx-more')].map(x=>x.textContent):[],badge:!!(b&&b.offsetWidth),badgeLabel:b&&b.getAttribute('aria-label'),W:innerWidth,H:innerHeight,sw:document.documentElement.scrollWidth};});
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
  const l=await look(p);ok(!l.on&&!l.badge,'on a normal day: no greeting card, no badge');
  ok(!A.errs.length,'no page errors (normal day) '+A.errs.join(' | '));await A.ctx.close();});
/* 23 Dec: Christmas wish, laptop */
await at('2026-12-23T10:00:00',async()=>{const A=await L.admin(b,LAP);const p=A.p;await p.reload();await p.waitForTimeout(2600);   /* the logging-in clicks fold the card: open the website again */
  let l=await look(p);ok(l.on&&l.title==='Merry Christmas'&&/25 Dec/.test(l.when||''),'23 Dec: "Merry Christmas" card with "On Fri, 25 Dec" ('+l.title+', '+l.when+')');
  ok(l.badge&&/Merry Christmas/.test(l.badgeLabel||''),'the Christmas badge is on the logo');
  ok(l.r&&l.r.l>=0&&l.r.ri<=l.W&&l.r.b<=l.H&&l.r.t>=70,'the card is fully on the screen, below the menu bar');
  ok(l.sw<=l.W,'the page does not get wider');
  /* starting to work anywhere else folds it into the badge (never stays in front of a button) */
  await p.evaluate(()=>{showPage('dashboard');});await p.waitForTimeout(300);await p.evaluate(()=>hxFestive.check());await p.waitForTimeout(700);
  ok((await look(p)).on,'opened again on the costing sheet');
  await p.click('#personName');await p.waitForTimeout(600);l=await look(p);ok(!l.on&&l.badge,'a click on the page folds the card into the logo badge');
  /* every page keeps the badge and stays the same width */
  /* in a new tab: the WebKit test browser sometimes crashes after very many quick page changes in one tab (also on build 93,
     without any greeting), which is not what this check is about */
  const bad=[];const pp=await A.ctx.newPage();await pp.goto(L.U+'/index.html');await pp.waitForTimeout(2600);
  for(const pg of ['home','dashboard','itinerary','mylists','rates','help','settings']){
    const ex=await pp.evaluate(id=>{if(!document.getElementById(id))return false;showPage(id);return true;},pg);if(!ex)continue;await pp.waitForTimeout(700);
    const x=await look(pp);if(!x.badge||x.sw>x.W)bad.push(pg);}
  await pp.close();
  ok(!bad.length,'every page shows the festival badge on the logo '+bad.join(','));
  /* costing sheet: the card sits on the right (over the preview), above nothing fixed */
  await p.evaluate(()=>{showPage('dashboard');hxFestive.check();});await p.waitForTimeout(900);l=await look(p);
  ok(l.on&&l.r.ri>l.W*0.6,'costing sheet: the card is on the right, not over the totals');
  /* close: folds into the badge, remembered for today, badge opens it again */
  await p.click('.fx-card .fx-x');await p.waitForTimeout(600);l=await look(p);ok(!l.on&&l.badge,'× closes the card, the badge stays');
  ok(await p.evaluate(()=>document.activeElement&&document.activeElement.classList.contains('fx-badge')),'after closing, focus goes to the badge');
  await p.reload();await p.waitForTimeout(2500);l=await look(p);ok(!l.on&&l.badge,'refresh on the same day: no card again (closed), badge still there');
  await p.click('header.topbar .fx-badge');await p.waitForTimeout(700);l=await look(p);ok(l.on&&l.title==='Merry Christmas','pressing the badge opens the wish again');
  await p.waitForTimeout(12800);l=await look(p);ok(!l.on&&l.badge,'the card folds away by itself after 12 seconds');
  /* print: no greeting on paper */
  await p.click('header.topbar .fx-badge');await p.waitForTimeout(500);await p.emulateMedia({media:'print'});
  const pr=await p.evaluate(()=>[getComputedStyle(document.querySelector('.fx-card')).display,getComputedStyle(document.querySelector('.fx-badge')).display]);
  ok(pr[0]==='none'&&pr[1]==='none','print / PDF: the card and badge are not printed');await p.emulateMedia({media:'screen'});
  /* theme: the brand title follows the theme, the festival band keeps its own colours */
  const th=await p.evaluate(async()=>{const c=document.querySelector('.fx-card');const t0=getComputedStyle(c.querySelector('b')).color,b0=getComputedStyle(c,'::before').backgroundImage;
    hxTheme.choose('#1d4e89');await new Promise(r=>setTimeout(r,500));const t1=getComputedStyle(c.querySelector('b')).color,b1=getComputedStyle(c,'::before').backgroundImage;hxTheme.choose('#174c3c');return {t0,t1,same:b0===b1};});
  ok(th.t0===th.t1&&th.same,'theme colour: the greeting card keeps the festival\'s own colours (gold title, gold frame) in every theme ('+th.t0+' -> '+th.t1+')');
  ok(!A.errs.length,'no page errors (Christmas, laptop) '+A.errs.join(' | '));await A.ctx.close();});
const hits=p=>p.evaluate(()=>{const c=document.querySelector('.fx-card');if(!c||!c.classList.contains('is-on'))return [];const r=c.getBoundingClientRect(),o=[];
  document.querySelectorAll('#loginGate a,#loginGate button,#loginGate input').forEach(e=>{if(c.contains(e)||!e.offsetWidth)return;const q=e.getBoundingClientRect();
    if(q.right>r.left+1&&q.left<r.right-1&&q.bottom>r.top+1&&q.top<r.bottom-1&&q.bottom>0&&q.top<innerHeight)o.push((e.textContent||e.name||e.tagName).trim().slice(0,30));});return o;});
/* 23 Dec, logged out: landing page */
await at('2026-12-23T10:00:00',async()=>{const ctx=await b.newContext(/^https/.test(L.U)?{viewport:{width:1366,height:768},ignoreHTTPSErrors:true}:{viewport:{width:1366,height:768}});
  await ctx.clock.install({time:new Date(process.env.FX_TIME)});await ctx.clock.resume();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(L.U+'/index.html');await p.waitForTimeout(2600);
  const d=await p.evaluate(()=>{const c=document.querySelector('.fx-card'),cc=document.getElementById('cacheConsent'),bd=document.querySelector('#loginGate .ld-brand .fx-badge');
    const r=c&&c.getBoundingClientRect(),q=cc&&cc.offsetHeight?cc.getBoundingClientRect():null;return {on:!!(c&&!c.hidden&&c.classList.contains('is-on')),vis:c&&getComputedStyle(c).visibility,b:r&&r.bottom,ct:q&&q.top,badge:!!(bd&&bd.offsetWidth)};});
  ok(d.on&&d.vis==='visible','logged out (landing page): the Christmas card shows too');
  ok(d.badge,'landing page: the badge is on the logo');
  ok(d.ct==null||d.b<=d.ct,'the card sits above the "saved on this device" note, not under it');
  ok(!(await hits(p)).length,'landing (laptop): the card covers no button or link (Sign up / Log in stay free) '+(await hits(p)).join(' | '));
  ok(!errs.length,'no page errors (landing) '+errs.join(' | '));await ctx.close();});
/* 23 Dec, logged out, phone: card under the top bar, no button covered */
await at('2026-12-23T10:00:00',async()=>{const ctx=await b.newContext(Object.assign({viewport:{width:390,height:844},isMobile:true,hasTouch:true},/^https/.test(L.U)?{ignoreHTTPSErrors:true}:{}));
  await ctx.clock.install({time:new Date(process.env.FX_TIME)});await ctx.clock.resume();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(L.U+'/index.html');await p.waitForTimeout(2600);
  const d=await p.evaluate(()=>{const c=document.querySelector('.fx-card'),r=c.getBoundingClientRect(),t=document.querySelector('#loginGate .ld-top');const tr=t&&t.getBoundingClientRect();
    return {on:c.classList.contains('is-on'),l:r.left,r:r.right,top:r.top,W:innerWidth,tb:tr?tr.bottom:0};});
  ok(d.on&&d.l>=0&&d.r<=d.W&&d.top>=d.tb-1,'landing (phone): the card shows under the top bar and fits the screen');
  const h=await hits(p);ok(!h.length,'landing (phone): the card covers no button or link '+h.join(' | '));
  ok(!errs.length,'no page errors (landing phone) '+errs.join(' | '));await ctx.close();});
/* phone: above the Save bar, dark mode, two festivals at once */
await at('2027-08-15T10:00:00',async()=>{const A=await L.admin(b,PH);const p=A.p;await p.evaluate(()=>{document.body.classList.add('dark');showPage('dashboard');hxFestive.check();});await p.waitForTimeout(1200);
  const l=await look(p);ok(l.on&&l.title==='Happy Independence Day'&&!l.when,'15 Aug (phone): "Happy Independence Day" on the day itself (no date line)');
  ok(l.more.some(x=>/Raksha Bandhan/.test(x)),'Raksha Bandhan (17 Aug 2027) is also wished in the same card');
  const bar=await p.evaluate(()=>{const c=document.querySelector('.fx-card').getBoundingClientRect();let top=innerHeight;
    for(const e of document.elementsFromPoint(innerWidth-20,innerHeight-6)){let n=e;while(n&&n!==document.body){const ps=getComputedStyle(n).position;if((ps==='fixed'||ps==='sticky')&&!n.classList.contains('fx-card')){const t=n.getBoundingClientRect().top;if(t>innerHeight*.45&&t<top)top=t;break;}n=n.parentElement;}}
    return {cb:c.bottom,top,l:c.left,r:c.right,W:innerWidth,bg:getComputedStyle(document.querySelector('.fx-card')).backgroundImage};});
  ok(bar.cb<=bar.top+1&&bar.l>=0&&bar.r<=bar.W,'phone costing sheet: the card sits above the Total / Save bar and fits the screen');
  ok(/rgb\(22, 58, 47\)|rgb\(15, 44, 35\)/.test(bar.bg)||/linear-gradient/.test(bar.bg)&&!/255, 255, 255/.test(bar.bg),'dark mode: the card is dark');
  ok(!A.errs.length,'no page errors (phone) '+A.errs.join(' | '));await A.ctx.close();});
/* 26 Dec: gone again */
await at('2026-12-26T10:00:00',async()=>{const A=await L.admin(b,PH);await A.p.waitForTimeout(1800);const l=await look(A.p);ok(!l.on&&!l.badge,'26 Dec: the Christmas wish is gone');await A.ctx.close();});
console.log('t_festival: '+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})();
