const {chromium,devices}=require('playwright');const fb=require('./fbmock');
const U=process.env.URL||'http://localhost:8765';
async function fresh(b,o){const ctx=await b.newContext(o||{viewport:{width:1366,height:900}});await ctx.route(/fonts\.googleapis|gstatic|translate\.google|accounts\.google/,r=>r.abort());await fb(ctx);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));const dl=[];p.on('dialog',d=>{dl.push(d.type()+': '+d.message().slice(0,90));d.accept()});
 await p.goto(U+'/index.html');await p.waitForTimeout(400);await p.evaluate(()=>localStorage.setItem('travelCacheConsent','1'));await p.reload();await p.waitForTimeout(1500);return {p,errs,dl,ctx};}
fb.USERS.set('admin@test.local',{localId:'admin1',password:'TestPass123'});
async function adminLogin(p){
 if(!await p.isVisible('#adminLoginPassword')){await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');if(x&&x.offsetParent)x.click();});await p.waitForTimeout(800);await p.evaluate(()=>showAdminLoginPanel());await p.waitForTimeout(500);}
 await p.fill('#adminLoginId','admin@test.local');await p.fill('#adminLoginPassword','TestPass123');
 await p.locator('#loginPanel-admin .login-main-btn').first().click();await p.waitForTimeout(2500);
 if(await p.isVisible('#loginExtraInfo').catch(()=>false)){await p.fill('#extraPhone','9829000000').catch(()=>{});await p.fill('#extraCountry','India').catch(()=>{});await p.fill('#extraDob','1985-01-01').catch(()=>{});await p.selectOption('#extraGender',{index:1}).catch(()=>{});await p.click('#loginExtraInfo button.green').catch(()=>{});await p.waitForTimeout(1500);}
 const w=await p.$('#welcomeScreen button, .welcome-go, [data-welcome-close]');if(w&&await w.isVisible().catch(()=>false))await w.click().catch(()=>{});await p.waitForTimeout(800);
 return p.evaluate(()=>({key:localStorage.getItem('travelCurrentUserKey'),err:(document.getElementById('loginError')||{textContent:''}).textContent.trim().slice(0,140),locked:document.body.classList.contains('app-locked')}));}
async function admin(b,o){const D=await fresh(b,o);D.login=await adminLogin(D.p);return D;}
async function login(D,name,phone){const p=D.p;if(!await p.isVisible('#loginUserName')){await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');if(x)x.click();});await p.waitForTimeout(900);}await p.fill('#loginUserName',name);await p.fill('#loginUserPhone',phone);await p.click('#loginPanel-email .login-main-btn');await p.waitForTimeout(1800);
 if(await p.isVisible('#loginExtraInfo').catch(()=>false)){await p.fill('#extraPhone',phone).catch(()=>{});await p.fill('#extraCountry','India').catch(()=>{});await p.fill('#extraDob','1990-01-01').catch(()=>{});await p.selectOption('#extraGender','Male').catch(()=>{});await p.click('#loginExtraInfo button.green').catch(()=>{});await p.waitForTimeout(1500);}
 const w=await p.$('#welcomeScreen button, .welcome-go, [data-welcome-close]');if(w&&await w.isVisible().catch(()=>false))await w.click().catch(()=>{});
 await p.waitForTimeout(800);return p.evaluate(()=>({key:localStorage.getItem('travelCurrentUserKey'),err:(document.getElementById('loginError')||{textContent:''}).textContent.trim().slice(0,120)}));}
async function newCosting(p,name){await p.evaluate(n=>{showPage('dashboard');if(window.resetNewEntry)resetNewEntry();const f=document.getElementById('personName');f.value=n;f.dispatchEvent(new Event('input',{bubbles:true}));const d=document.getElementById('travelDate');d.value='2026-12-20';d.dispatchEvent(new Event('input',{bubbles:true}));},name);await p.waitForTimeout(300);await p.locator('#sheetSaveBtn, #saveCurrentCostingBtn, button:has-text("Save Complete Costing")').filter({visible:true}).first().click();await p.waitForTimeout(1500);}
const sync=async p=>{for(let i=0;i<3;i++){await p.evaluate(()=>window.cloudSync&&cloudSync());await p.waitForTimeout(1500);}};
const names=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('travelSavedCostings')||'[]').map(r=>r.name).sort().join(', ')||'(nothing)');
async function signup(D,name,phone){const p=D.p;await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="signup"]');if(x&&x.offsetParent)x.click();else{const t=document.getElementById('toSignup');if(t)t.click();}});await p.waitForTimeout(900);
 if(!await p.isVisible('#suName')){await p.evaluate(()=>{const t=document.getElementById('toSignup');if(t)t.click();});await p.waitForTimeout(600);}
 await p.fill('#suName',name);await p.fill('#suPhone',phone);await p.fill('#suDob','1990-01-01');await p.selectOption('#suGender',{index:1});await p.click('#suBtn');await p.waitForTimeout(2200);
 const w=await p.$('#welcomeScreen button, .welcome-go, [data-welcome-close]');if(w&&await w.isVisible().catch(()=>false))await w.click().catch(()=>{});await p.waitForTimeout(600);
 return p.evaluate(()=>({key:localStorage.getItem('travelCurrentUserKey'),err:[...document.querySelectorAll('#loginError,#loginPanel-signup .field-error,#loginPanel-signup [role=alert]')].map(e=>e.textContent.trim()).filter(Boolean).join(' | ').slice(0,140)}));}
module.exports={adminLogin,signup,chromium,devices,U,fresh,admin,login,newCosting,sync,names};
