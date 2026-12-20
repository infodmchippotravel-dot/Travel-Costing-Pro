// Build 88: the admin sees who is online / offline (About → Website users)
const L=require('./lib');const FB=require('./fbmock');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
const U=await L.fresh(b);const s=await L.signup(U,'Rahul Sharma','98290 11111');ok(!!s.key,'user signed up '+JSON.stringify(s));
const V=await L.fresh(b,{...L.devices['iPhone 13']});const s2=await L.signup(V,'Priya Verma','98290 22222');ok(!!s2.key,'second user signed up');
await L.sync(U.p);await L.sync(V.p);await U.p.waitForTimeout(8000);
const pres=()=>[...FB.DOCS.values()].filter(d=>(d.fields.kind||{}).stringValue==='presence');
ok(pres().length>=2,'online notes in the cloud: '+pres().length);
ok(pres().every(d=>/^presence\|online\|/.test(d.fields.data.stringValue)),'notes say online');
// the user's own lists do not get a strange record
ok(await U.p.evaluate(()=>JSON.parse(localStorage.getItem('travelDraftCostings')||'[]').every(r=>r&&typeof r==='object'&&r.id!=null)),'user drafts list has no presence record');
// second user goes away: logs out
await V.p.evaluate(()=>logoutUser());await V.p.waitForTimeout(1500);
const A=await L.admin(b);await L.sync(A.p);await A.p.waitForTimeout(1500);
await A.p.evaluate(()=>showPage('about'));await A.p.waitForTimeout(2500);
const rows=await A.p.evaluate(()=>[...document.querySelectorAll('#aboutUsersList .saved-card')].map(c=>({t:c.querySelector('.saved-title').textContent,p:(c.querySelector('.wu-pres')||{}).textContent||''})));
console.log(JSON.stringify(rows));
const r1=rows.find(r=>/Rahul/.test(r.t)),r2=rows.find(r=>/Priya/.test(r.t));
ok(r1&&r1.p==='Online now','Rahul shows Online now');
ok(r2&&/^Offline/.test(r2.p),'Priya (logged out) shows Offline: '+(r2&&r2.p));
const cnt=await A.p.evaluate(()=>(document.getElementById('wuOnlineCount')||{}).textContent||'');ok(/1 online now/.test(cnt),'top count: '+cnt);
ok(await A.p.evaluate(()=>!JSON.parse(localStorage.getItem('travelDraftCostings')||'[]').some(r=>r&&String(r.data||'').indexOf('presence')>=0)),'admin drafts have no presence record');
// Rahul closes the page → "offline" note (pagehide; the test tool cannot catch requests of a page that is already gone)
await U.p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await U.p.waitForTimeout(1200);
await A.p.evaluate(()=>wuPresenceRefresh());await A.p.waitForTimeout(1500);
const pr=async n=>A.p.evaluate(n=>{const c=[...document.querySelectorAll('#aboutUsersList .saved-card')].find(c=>c.textContent.indexOf(n)>=0);return c&&(c.querySelector('.wu-pres')||{}).textContent;},n);
let p1=await pr('Rahul');ok(/^Offline/.test(p1||''),'Rahul after closing the page: '+p1);
// a browser that stops without saying goodbye (battery, internet gone): its last note is older than 5 minutes → offline
for(const d of FB.DOCS.values())if((d.fields.kind||{}).stringValue==='presence'&&/Rahul/.test(d.fields.ownerName.stringValue)){d.fields.data.stringValue='presence|online|1';d.updateTime=new Date(Date.now()-6*60000).toISOString();}
await A.p.evaluate(()=>wuPresenceRefresh());await A.p.waitForTimeout(1500);
p1=await pr('Rahul');ok(/^Offline · last seen 6 min ago/.test(p1||''),'no note for 6 minutes → '+p1);
// he comes back to the page: online again at once
await U.p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await U.p.waitForTimeout(2500);
await A.p.evaluate(()=>wuPresenceRefresh());await A.p.waitForTimeout(1500);
p1=await pr('Rahul');ok(p1==='Online now','Rahul back on the page: '+p1);
for(const [w,h,dk] of [[1366,900,0],[1366,900,1],[390,844,0]]){await A.p.setViewportSize({width:w,height:h});await A.p.evaluate(d=>document.body.classList.toggle('dark',!!d),dk);await A.p.waitForTimeout(400);
 const card=await A.p.$('#aboutAdminView .card');if(card){await card.scrollIntoViewIfNeeded();await A.p.waitForTimeout(1800);}if(card)await card.screenshot({path:'out/presence_'+w+(dk?'d':'')+'.png'});}
await A.p.evaluate(()=>document.body.classList.remove('dark'));
// a user (not admin) never sees the online list
const W=await L.fresh(b);await L.login(W,'Priya Verma','98290 22222');await W.p.evaluate(()=>showPage('about'));await W.p.waitForTimeout(800);
ok(await W.p.evaluate(()=>!document.querySelector('.wu-pres')&&!document.getElementById('wuOnlineCount')),'a normal user sees no online list');
const errs=[...U.errs||[],...V.errs||[],...A.errs||[],...W.errs||[]].filter(e=>!/favicon|net::ERR/.test(e));ok(errs.length===0,'no page errors '+JSON.stringify(errs).slice(0,300));
console.log('t_presence: '+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})();
