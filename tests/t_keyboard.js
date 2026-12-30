// Keyboard (Tab) on the first page and in the log-in / sign-up box (build 108, found by the audit).
// 1) First page (logged out): Tab must reach everything, also the links after "Log in" (destinations,
//    "Photo credits", footer phone / e-mail / Instagram), and come back to the top. Before, it got stuck on "Log in".
// 2) Log-in and sign-up box: Tab and Shift+Tab stay inside the box; typing never lands in the website behind it.
// 3) After logging in, Tab works normally in the website (nothing is trapped).
// Prints "PASS ..." lines; run.sh counts them.
const L=require('./lib');
const W=+(process.env.W||1366),H=+(process.env.H||768),PHONE=W<700;
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
(async()=>{
 const b=await L.chromium.launch();
 const D=await L.fresh(b,PHONE?{viewport:{width:W,height:H},isMobile:true,hasTouch:true}:{viewport:{width:W,height:H}});const p=D.p;
 const act=()=>p.evaluate(()=>{const e=document.activeElement;return {t:(e.id||e.textContent.trim()||e.tagName).slice(0,24),k:[...document.querySelectorAll('*')].indexOf(e),/* build 118: k tells two buttons with the same name apart (header + landing "Sign up") */inGate:document.getElementById('loginGate').contains(e),body:e===document.body};});
 // 1) first page
 const seen=[],seenK=[];for(let i=0;i<60;i++){await p.keyboard.press('Tab');const a=await act();seen.push(a.t);seenK.push(a.k);}
 const uniq=[...new Set(seen)];
 let stuck=0;for(let i=1;i<seenK.length;i++)if(seenK[i]===seenK[i-1])stuck++;
 ok(uniq.length>=15,'first page: Tab reaches many places ('+uniq.length+' different)');
 ok(stuck===0,'first page: Tab never stays on the same place (repeats '+stuck+')');
 ok(uniq.includes('Photo credits'),'first page: Tab reaches "Photo credits"');
 ok(uniq.some(t=>/hippotravel\.in|@hippotravels_|info@/.test(t)),'first page: Tab reaches the footer links');
 ok(seen.slice(20).includes(seen[0]),'first page: Tab comes back to the top');
 const sh=[];for(let i=0;i<6;i++){await p.keyboard.press('Shift+Tab');sh.push((await act()).t);}
 ok(new Set(sh).size>=5,'first page: Shift+Tab goes back ('+sh.join(' | ')+')');
 // 2) log-in box
 await p.evaluate(()=>{document.activeElement&&document.activeElement.blur();document.querySelector('[data-ld-open="login"]').click();});await p.waitForTimeout(900);
 const lg=[];let out=0;for(let i=0;i<20;i++){await p.keyboard.press('Tab');const a=await act();lg.push(a.t);if(!a.inGate)out++;}
 ok(out===0,'log-in box: Tab stays inside the box (outside '+out+' of 20)');
 ok(lg.includes('loginUserName')&&lg.includes('loginUserPhone'),'log-in box: Tab reaches name and phone');
 out=0;for(let i=0;i<10;i++){await p.keyboard.press('Shift+Tab');if(!(await act()).inGate)out++;}
 ok(out===0,'log-in box: Shift+Tab stays inside the box');
 await p.evaluate(()=>{const t=document.getElementById('toSignup');t&&t.click();});await p.waitForTimeout(800);
 const su=[];out=0;for(let i=0;i<20;i++){await p.keyboard.press('Tab');const a=await act();su.push(a.t);if(!a.inGate)out++;}
 ok(out===0,'sign-up box: Tab stays inside the box (outside '+out+' of 20)');
 ok(['suName','suPhone','suDob','suGender','suBtn'].every(x=>su.includes(x)),'sign-up box: Tab reaches every field and the button');
 // 3) after log-in: Tab is free in the website
 const r=await L.signup(D,'Ravi Kumar','9829066'+String(W).slice(0,3));
 ok(!!r.key,'signed up ('+r.key+')');
 await p.evaluate(()=>{showPage('dashboard');document.activeElement&&document.activeElement.blur();});await p.waitForTimeout(800);
 const ws=[];for(let i=0;i<12;i++){await p.keyboard.press('Tab');ws.push((await act()).t);}
 ok(new Set(ws).size>=8,'logged in: Tab moves through the costing page ('+new Set(ws).size+' places)');
 ok(D.errs.length===0,'no page errors '+JSON.stringify(D.errs).slice(0,200));
 console.log(pass+' passed, '+fail+' failed');
 await b.close();
})();
