/* Build 121 (audit Part 17): on festival days the first page (logged out) must fit the phone: heading, intro text, Sign up / Log in
   and the wish stay inside the screen, the wish title is not cut. Every festival at 320 / 390 + a laptop check that nothing changed. */
const L=require('./lib');const PW=require('playwright');let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const BR=process.env.BR||'chromium';
const DAYS=['2027-01-01','2027-01-26','2027-03-10','2027-03-22','2027-08-15','2027-08-17','2027-08-25','2027-09-03','2027-10-09','2027-10-29','2026-12-25'];
(async()=>{const b=await L.chromium.launch();
for(const w of [320,390,1366]){const c=await b.newContext({viewport:{width:w,height:844},isMobile:w<900&&BR!=='firefox',hasTouch:w<900,ignoreHTTPSErrors:true});
 const bad=[];let col1366=[];
 for(const d of (w===1366?['2027-01-01','2027-02-10']:DAYS)){let p=await c.newPage();const ini=async p=>p.addInitScript(t=>{const T=new Date(t).getTime(),D=Date,off=T-D.now();class X extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};window.Date=X;},d+'T10:00:00');await ini(p);
  try{await p.goto(L.U+'/index.html');}catch(e){/* WebKit test browser sometimes crashes on a page open (known, inside WPE): one new try */console.log('NOTE retry '+d+': '+String(e.message).slice(0,40));await p.close().catch(()=>{});p=await c.newPage();await ini(p);await p.goto(L.U+'/index.html');}await p.waitForTimeout(2600);
  const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const hero=document.querySelector('#landing .ld-hero');const f=hero.querySelector('.fx-hero');
   const out=[...hero.querySelectorAll('h1,.ld-lead,.ld-eyebrow,.ld-btn,.fx-hero,.fx-hx,.fx-hero b,.fx-hero span,.fx-sig')].filter(e=>e.offsetParent).filter(e=>{const r=e.getBoundingClientRect();return r.right>W+1||r.left<-1}).map(e=>(e.className||e.tagName).toString().slice(0,14));
   const bt=f&&f.querySelector('b');return {fx:!!f,out,clip:bt?bt.scrollWidth-bt.clientWidth:0,h1:Math.round(hero.querySelector('h1').getBoundingClientRect().width)}});
  if((!r.fx&&d!=='2027-02-10')||r.out.length||r.clip>2)bad.push(d+(r.fx?'':' (no wish)')+' '+r.out.join(',')+(r.clip>2?' title cut '+r.clip:''));
  if(w===1366)col1366.push(r.h1);await p.close();}
 if(w===1366)ok(!bad.length&&col1366[0]===col1366[1],'1366: wish day and normal day: same heading width ('+col1366.join(' / ')+'), nothing outside '+bad.join(' | '));
 else ok(!bad.length,w+': all 11 festivals fit the phone (heading, text, Sign up / Log in, wish) '+bad.join(' | '));
 await c.close();}
console.log(P+' passed, '+F+' failed');await b.close();process.exit(F?1:0);})();
