// Build 127 (audit Part 22 Phase 3): WhatsApp enquiry card on the logged-out first page (for clients who land there).
// VP=phone for the phone run, BR=webkit for the iPhone engine.
const L=require('./lib');(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
const phone=process.env.VP==='phone';const T=phone?'phone: ':'laptop: ';
const o=phone?{...L.devices['iPhone 13']}:{viewport:{width:1366,height:900}};
const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]);};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
for(const dark of [false,true]){const D=dark?'dark: ':'light: ';
const A=await L.fresh(b,{...o,colorScheme:dark?'dark':'light'});const p=A.p;
await A.ctx.route(/wa\.me/,r=>r.fulfill({status:200,contentType:'text/html',body:'<title>wa</title>ok'}));
await p.evaluate(()=>{const e=document.querySelector('.ld-enq');if(e)e.scrollIntoView({block:'center'});});await p.waitForTimeout(1800);
const i=await p.evaluate(()=>{const c=document.querySelector('#landing .ld-enq .ld-cta');if(!c)return null;const wa=c.querySelector('a.ld-wa'),tel=c.querySelector('a[href^="tel:"]');
 const box=e=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,h:r.height,w:r.width};};
 const cs=getComputedStyle(wa);
 return {h2:(c.querySelector('h2')||{}).textContent||'',vis:!!c.getClientRects().length&&getComputedStyle(c).visibility!=='hidden',
  href:wa.getAttribute('href'),t:wa.target,rel:wa.rel,txt:wa.textContent.trim(),tel:tel&&tel.getAttribute('href'),telTxt:tel&&tel.textContent.trim(),
  wa:box(wa),te:box(tel),W:innerWidth,in:[...c.querySelectorAll('*')].every(x=>{const r=x.getBoundingClientRect();return r.width===0||(r.left>=-0.5&&r.right<=innerWidth+0.5);}),
  fg:cs.color,bg:cs.backgroundColor};});
ok(i&&i.vis&&/Planning a Thailand trip/.test(i.h2),T+D+'enquiry card on the first page');
if(!i){await A.ctx.close();continue;}
const u=new URL(i.href);
ok(u.origin==='https://wa.me'&&u.pathname==='/916350606267'&&/Thailand trip/.test(u.searchParams.get('text')||''),T+D+'WhatsApp link: company number + ready message ('+i.href.slice(0,60)+')');
ok(i.t==='_blank'&&/noopener/.test(i.rel)&&/WhatsApp enquiry/.test(i.txt),T+D+'opens in a new tab, rel noopener, text "'+i.txt+'"');
ok(i.tel==='tel:+916350606267'&&/63506/.test(i.telTxt),T+D+'Call link '+i.tel);
ok(i.in&&i.wa.h>=44&&i.te.h>=44,T+D+'inside the screen, buttons >= 44px tall ('+i.wa.h+'/'+i.te.h+')');
ok(cr(i.fg,i.bg)>=4.5,T+D+'WhatsApp button text readable (contrast '+cr(i.fg,i.bg).toFixed(2)+')');
/* a click opens WhatsApp in a new tab (wa.me answered by the test) */
const [pop]=await Promise.all([A.ctx.waitForEvent('page',{timeout:30000}).catch(()=>null),p.click('#landing .ld-enq a.ld-wa')]);
ok(pop&&/^https:\/\/wa\.me\/916350606267/.test(pop.url()),T+D+'click opens WhatsApp '+(pop?pop.url().slice(0,40):'(no tab)'));
if(pop)await pop.close();
ok(await p.evaluate(()=>!!document.getElementById('landing').getClientRects().length),T+D+'first page still there after the click');
if(!dark){
 /* keyboard: Tab reaches the WhatsApp button */
 await p.evaluate(()=>{window.scrollTo(0,0);if(document.activeElement)document.activeElement.blur();});let hit=false;
 for(let k=0;k<120&&!hit;k++){await p.keyboard.press('Tab');hit=await p.evaluate(()=>{const a=document.activeElement;return !!(a&&a.matches&&a.matches('#landing .ld-enq a.ld-wa'));});}
 ok(hit,T+D+'Tab reaches the WhatsApp button');
 /* after sign-up the card is gone with the first page */
 await L.signup(A,'Enquiry Tester','98'+Math.floor(Math.random()*9e7+1e7));await p.waitForTimeout(800);
 ok(await p.evaluate(()=>{const c=document.querySelector('.ld-enq');return !c||!c.getClientRects().length||!c.offsetParent;}),T+D+'not shown after log in');
}
ok(A.errs.length===0,T+D+'no page errors '+JSON.stringify(A.errs.slice(0,2)));
await A.ctx.close();}
await b.close();console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);})();
