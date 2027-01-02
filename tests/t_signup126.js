// Build 126 (audit Part 22 Phase 3): sign-up without date of birth and gender (both optional now).
// A date that IS typed is still checked (18+, not in the future). VP=phone for the phone run, BR=webkit for the iPhone engine.
const L=require('./lib');(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
const phone=process.env.VP==='phone';const T=phone?'phone: ':'laptop: ';
const o=phone?{...L.devices['iPhone 13']}:{viewport:{width:1366,height:900}};
const num=()=>'98'+Math.floor(Math.random()*9e7+1e7);
async function openSu(p){await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="signup"]');if(x&&x.offsetParent)x.click();else{const t=document.getElementById('toSignup');if(t)t.click();}});await p.waitForTimeout(900);
 if(!await p.isVisible('#suName')){await p.evaluate(()=>{const t=document.getElementById('toSignup');if(t)t.click();});await p.waitForTimeout(600);}}
async function su(p,name,ph,dob,g){await p.fill('#suName',name);await p.fill('#suPhone',ph);await p.fill('#suDob',dob||'');await p.selectOption('#suGender',g||'');
 await p.evaluate(()=>document.getElementById('suBtn').click());await p.waitForTimeout(2600);
 const w=await p.$('#welcomeScreen button, .welcome-go, [data-welcome-close]');if(w&&await w.isVisible().catch(()=>false))await w.click().catch(()=>{});await p.waitForTimeout(500);
 return p.evaluate(()=>({key:localStorage.getItem('travelCurrentUserKey')||'',err:[...document.querySelectorAll('#loginError,#loginPanel-signup [role=alert]')].map(e=>e.textContent.trim()).filter(Boolean).join(' | ').slice(0,160),
  u:(function(){try{var k=localStorage.getItem('travelCurrentUserKey');var us=JSON.parse(localStorage.getItem('travelLoginUsers')||'{}');return k&&us[k]?{dob:us[k].dob||'',gender:us[k].gender||''}:null;}catch(e){return null;}})()}));}

/* 1) the form says optional, nothing marks the two boxes as required */
const A=await L.fresh(b,o);const p=A.p;await openSu(p);
const lab=await p.evaluate(()=>({d:document.querySelector('label[for=suDob]').textContent.trim(),g:document.querySelector('label[for=suGender]').textContent.trim(),
 rq:['suDob','suGender'].some(i=>document.getElementById(i).hasAttribute('aria-required')||document.getElementById(i).required),
 star:!!document.querySelector('label[for=suDob] .req,label[for=suGender] .req'),nameStar:!!document.querySelector('label[for=suName] .req')}));
ok(/optional/i.test(lab.d)&&/optional/i.test(lab.g),T+'labels say optional ('+lab.d+' / '+lab.g+')');
ok(!lab.rq&&!lab.star,T+'date of birth + gender not marked required');
ok(lab.nameStar,T+'name still marked required');
/* 2) a typed date is still checked */
let r=await su(p,'Kiran Mehta',num(),'2015-05-05','');
ok(!r.key&&/18/.test(r.err),T+'under 18 is refused ('+r.err+')');
r=await su(p,'Kiran Mehta',num(),'2099-01-01','');
ok(!r.key&&/future/i.test(r.err),T+'date in the future is refused ('+r.err+')');
/* 3) empty date of birth + gender: account made, logged in */
const ph1=num();r=await su(p,'Kiran Mehta',ph1,'','');
ok(!!r.key&&r.key!=='admin:main',T+'sign-up without date of birth + gender works (key '+r.key+')');
ok(r.u&&r.u.dob===''&&r.u.gender==='',T+'nothing invented for date of birth / gender '+JSON.stringify(r.u));
ok(await p.evaluate(()=>!document.body.classList.contains('app-locked')),T+'website open after sign-up');
/* pages that show the profile still open */
await p.evaluate(()=>{showPage('settings');});await p.waitForTimeout(700);await p.evaluate(()=>{showPage('home');});await p.waitForTimeout(500);
/* 4) log out and log in again with name + phone */
await p.evaluate(()=>logoutUser());await p.waitForTimeout(1500);
const li=await L.login(A,'Kiran Mehta',ph1);
ok(li.key===r.key,T+'log in again with name + phone ('+li.key+') '+li.err);
ok(!await p.isVisible('#loginExtraInfo').catch(()=>false),T+'no extra "date of birth / gender" step after log in');
ok(A.errs.length===0,T+'no page errors '+JSON.stringify(A.errs.slice(0,2)));
await A.ctx.close();
/* 5) with date of birth + gender: stored as before */
const B=await L.fresh(b,o);await openSu(B.p);r=await su(B.p,'Sunita Rao',num(),'1990-01-01','Female');
ok(!!r.key&&r.u&&r.u.dob==='1990-01-01'&&r.u.gender==='Female',T+'sign-up with date of birth + gender keeps them '+JSON.stringify(r.u));
ok(B.errs.length===0,T+'no page errors (2) '+JSON.stringify(B.errs.slice(0,2)));
await B.ctx.close();await b.close();console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);})();
