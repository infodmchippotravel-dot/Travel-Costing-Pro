// Build 122: the old GitHub / EmailJS code was removed. Checks that nothing that people use broke:
// admin "Forgot password?" opens the reset panel, the Firebase reset link is asked for (faked here, no real e-mail),
// "Back to admin login" works, Saved Rates status + sharing (test cloud) works, no page errors, no request to GitHub / EmailJS.
// VP=phone for phone size. Run: URL=http://localhost:8765 node tests/t_dead122.js
const L=require('./lib');
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
(async()=>{
  const b=await L.chromium.launch();
  const o=process.env.VP==='phone'?Object.assign({},L.devices['iPhone 13']):undefined;
  const D=await L.fresh(b,o);const p=D.p;const T=process.env.VP==='phone'?'[phone] ':'';
  const errs=[],outside=[];let oob=null;
  p.on('pageerror',e=>errs.push(e.message));
  p.on('request',r=>{if(/api\.github\.com|emailjs/.test(r.url()))outside.push(r.url());});
  await p.route(/identitytoolkit\.googleapis\.com\/v1\/accounts:sendOobCode/,async r=>{oob=JSON.parse(r.request().postData()||'{}');await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({email:oob.email})});});
  ok(await p.evaluate(()=>{const m=document.querySelector('meta[http-equiv="Content-Security-Policy"]').content;return !/emailjs|api\.github\.com/.test(m)&&/identitytoolkit/.test(m)&&/firestore/.test(m);}),T+'CSP no longer allows GitHub / EmailJS, still allows Firebase');
  /* admin login panel -> Forgot password? */
  await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');x&&x.click();});await p.waitForTimeout(800);
  await p.evaluate(()=>showAdminLoginPanel());await p.waitForTimeout(500);
  ok(await p.isVisible('#fpOpen'),T+'"Forgot password?" is shown on the admin login');
  await p.click('#fpOpen');await p.waitForTimeout(600);
  const st=await p.evaluate(()=>({panel:document.getElementById('loginPanel-forgot').classList.contains('active'),mail:!!(document.getElementById('fbResetEmail')&&document.getElementById('fbResetEmail').offsetParent),send:!!(document.getElementById('fbResetSend')&&document.getElementById('fbResetSend').offsetParent),old:!!document.getElementById('fpStep1')||!!document.getElementById('fpSend')}));
  ok(st.panel&&st.mail&&st.send&&!st.old,T+'reset panel opens with the e-mail box + "Send the reset link", old code steps gone '+JSON.stringify(st));
  await p.click('#fbResetSend');await p.waitForTimeout(400);
  ok(/admin e-mail/i.test(await p.textContent('#fpMsg')),T+'empty e-mail: asks for the admin e-mail');
  await p.fill('#fbResetEmail','admin@test.local');await p.click('#fbResetSend');await p.waitForTimeout(1500);
  const m=(await p.textContent('#fpMsg'))||'';
  ok(oob&&oob.requestType==='PASSWORD_RESET'&&oob.email==='admin@test.local'&&/link to choose a new password has been sent/.test(m),T+'reset link asked from Firebase, message shown ('+m.slice(0,60)+')');
  await p.click('#fpBack');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>document.getElementById('loginPanel-admin').classList.contains('active')&&!document.getElementById('loginPanel-forgot').classList.contains('active')),T+'"Back to admin login" goes back');
  /* admin: Settings + Saved Rates status box + share through the test cloud */
  const li=await L.adminLogin(p);ok(li.key==='admin:main',T+'admin logs in');
  await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(1000);
  ok(await p.evaluate(()=>!document.getElementById('ghTokenBox')&&!document.getElementById('adminEmailInput')),T+'Settings: no GitHub token box, no EmailJS e-mail box');
  await p.evaluate(()=>showPage('rates'));await p.waitForTimeout(1200);
  const sh=await p.evaluate(async()=>{try{localStorage.setItem('travelSharedDirty','1');}catch(e){}
    if(typeof window.shareAdminData!=='function')return 'no share';try{await window.shareAdminData(true);return 'ok';}catch(e){return 'err:'+e.message;}});
  ok(sh==='ok',T+'Saved Rates share to the cloud still works ('+sh+')');
  ok(await p.evaluate(()=>{const e=document.getElementById('sdPill-rates');return !!e;}),T+'Saved Rates status box is there');
  ok(errs.length===0,T+'no page errors '+JSON.stringify(errs.slice(0,3)));
  ok(outside.length===0,T+'no request to GitHub / EmailJS '+JSON.stringify(outside.slice(0,2)));
  await b.close();
  console.log((fail?'FAILED '+fail+' of ':'ALL ')+(pass+fail)+(fail?'':' passed'));process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
