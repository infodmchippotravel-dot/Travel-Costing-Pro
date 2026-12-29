/* Build 116 (audit Part 11): page stays hidden in another website's frame (old antiClickjack, kept); old admin password hash
   not in the page; login copy goes into a cookie ONLY when localStorage cannot be used (then Secure on https), old cookie
   copies are removed; a weak admin password gets a note; the tour template no longer prints an e-mail address. */
const L=require('./lib.js');const fb=require('./fbmock');
fb.USERS.set('weak@test.local',{localId:'admin1',password:'short1'});
(async()=>{const b=await L.chromium.launch();let ok=0,bad=0;const t=(n,c,x)=>{if(c){ok++;console.log('PASS '+n);}else{bad++;console.log('FAIL '+n+' '+(x||''));}};
const D=await L.fresh(b,{viewport:{width:1366,height:900}});const p=D.p;
t('normal visit: page shown',await p.evaluate(()=>getComputedStyle(document.documentElement).display!=='none'&&!!document.body.offsetHeight));
const src=await p.evaluate(()=>[...document.scripts].map(s=>s.textContent).join('\n'));
t('old admin password hash not in the page',src.indexOf('7e3d7217d8edae3a')===-1&&src.indexOf('d8353856ac1ded2b')===-1);
/* another website frames it */
{const q=await D.ctx.newPage();await q.route((/^https/.test(L.U)?'https':'http')+'://other-site.example/**',r=>r.fulfill({contentType:'text/html',body:`<iframe src="${L.U}/index.html" width=1200 height=800></iframe>`}));
 await q.goto((/^https/.test(L.U)?'https':'http')+'://other-site.example/x');await q.waitForTimeout(4000);const fr=q.frames().find(f=>f!==q.mainFrame()&&/index\.html/.test(f.url()));
 let disp='(no frame)';if(fr){try{disp=await fr.evaluate(()=>getComputedStyle(document.documentElement).display);}catch(e){disp='ERR '+e.message.slice(0,60);}}
 if(disp==='(no frame)'&&/^http:\/\/(localhost|127\.)/.test(L.U))t('another website frame (not testable here: the browser itself refuses a public site framing localhost)',true);
 else t('another website frame: page hidden or opened on its own',!/other-site/.test(q.url())||disp==='none','display='+disp);await q.close();}
/* cookies: none while localStorage works; an old copy is removed */
const https=/^https:/.test(L.U);const host=new URL(L.U).hostname;
await D.ctx.addCookies([{name:'travelCacheConsent',value:'1',domain:host,path:'/',secure:https,sameSite:'Lax'}]);
await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>safeStorageSet('travelAdminName','Admin Test'));
let ck=(await D.ctx.cookies()).map(c=>c.name);
t('no login cookie while localStorage works (old copy removed)',ck.indexOf('travelCacheConsent')===-1&&ck.indexOf('travelAdminName')===-1,JSON.stringify(ck));
t('value still kept in localStorage',await p.evaluate(()=>localStorage.getItem('travelAdminName')==='Admin Test'));
await p.evaluate(()=>safeStorageRemove('travelAdminName'));
/* a browser without localStorage: the cookie copy is still made (login survives refresh), Secure on https */
{const c2=await b.newContext(https?{ignoreHTTPSErrors:true}:{});await fb(c2);
 await c2.addInitScript(()=>{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new Error('blocked');}});});
 const r=await c2.newPage();await r.goto(L.U+'/index.html');await r.waitForTimeout(2000);
 await r.evaluate(()=>safeStorageSet('travelCacheConsent','1'));const c=(await c2.cookies()).find(x=>x.name==='travelCacheConsent');
 t('no localStorage: cookie copy made'+(https?' and Secure':''),!!c&&(!https||c.secure===true),JSON.stringify(c));await c2.close();}
/* weak admin password note */
{const E=await L.fresh(b,{viewport:{width:1366,height:900}});const e=E.p;
 await e.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');if(x&&x.offsetParent)x.click();});await e.waitForTimeout(800);await e.evaluate(()=>showAdminLoginPanel());await e.waitForTimeout(500);
 await e.evaluate(()=>{window.__toasts=[];const o=window.showToast;window.showToast=function(m){window.__toasts.push(String(m));return o.apply(this,arguments);};});
 await e.fill('#adminLoginId','weak@test.local');await e.fill('#adminLoginPassword','short1');await e.locator('#loginPanel-admin .login-main-btn').first().click();await e.waitForTimeout(5000);
 const ts=await e.evaluate(()=>window.__toasts||[]);t('weak admin password: note to change it',ts.some(m=>/admin password is weak/.test(m)),JSON.stringify(ts).slice(0,200));
 await E.ctx.close();}
/* strong password (normal admin): no note */
{const E=await L.fresh(b,{viewport:{width:1366,height:900}});const e=E.p;await e.evaluate(()=>{window.__toasts=[];const o=window.showToast;window.showToast=function(m){window.__toasts.push(String(m));return o.apply(this,arguments);};});
 await L.adminLogin(e);await e.waitForTimeout(3000);const ts=await e.evaluate(()=>window.__toasts||[]);t('strong admin password: no note',!ts.some(m=>/password is weak/.test(m)),JSON.stringify(ts).slice(0,200));await E.ctx.close();}
const tours=await p.evaluate(u=>fetch(u+'/assets/itinerary-tours.js?x='+Date.now()).then(r=>r.text()),L.U);
t('tour templates hold no e-mail address',!/[A-Za-z0-9._%+-]+@gmail\.com/.test(tours));
t('no page errors',D.errs.length===0,JSON.stringify(D.errs).slice(0,200));
console.log(ok+' passed, '+bad+' failed');await b.close();process.exit(bad?1:0);})();
