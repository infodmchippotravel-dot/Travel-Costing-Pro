const L=require('./lib');(async()=>{const b=await L.chromium.launch();
const vis=p=>p.evaluate(()=>[...document.querySelectorAll('.offline-note')].filter(n=>!n.hidden&&n.getBoundingClientRect().height>0).map(n=>(n.closest('.page,#landing,.login-card')||{}).id||n.closest('.login-card')&&'login-card'||'?').join(','));
for(const [vn,o] of [['laptop',{viewport:{width:1366,height:900}}],['phone',{...L.devices['iPhone 13']}]])for(const theme of ['light','dark']){
const tag=vn+'_'+theme;
// 1) logged out: landing + login
let A=await L.fresh(b,o);let p=A.p;await p.evaluate(t=>localStorage.setItem('travelTheme',t),theme);await p.reload();await p.waitForTimeout(1500);
const ph='9835'+(vn==='laptop'?'1':'2')+(theme==='light'?'1':'2')+'4567';
await L.signup(A,'Sunita Verma',ph);
await p.evaluate(()=>{const c=window.confirm;window.confirm=()=>true;try{logoutUser();}finally{window.confirm=c;}});await p.waitForTimeout(1500);
await A.ctx.setOffline(true);await p.waitForTimeout(400);
console.log(tag,'landing offline visible:',await vis(p));await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`oa_${tag}_landing.png`});
await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');if(x)x.click();});await p.waitForTimeout(900);
console.log(tag,'login offline visible:',await vis(p));await p.screenshot({path:`oa_${tag}_login.png`});
await p.fill('#loginUserName','Sunita Verma');await p.fill('#loginUserPhone',ph.slice(-10));
await p.evaluate(()=>{const b=document.querySelector('#loginPanel-email .login-main-btn');b&&b.click();});await p.waitForTimeout(2500);
console.log(tag,'login try offline -> key',await p.evaluate(()=>localStorage.getItem('travelCurrentUserKey')),'| error:',await p.evaluate(()=>document.getElementById('loginError').textContent.trim().slice(0,90)));
await A.ctx.setOffline(false);await p.waitForTimeout(700);console.log(tag,'login back text:',await p.evaluate(()=>{const n=document.querySelector('.login-card .offline-note');return n.hidden?'hidden':n.textContent.trim()}));
await A.ctx.close();
// 2) logged in: every page
A=await L.fresh(b,o);p=A.p;await p.evaluate(t=>localStorage.setItem('travelTheme',t),theme);await p.reload();await p.waitForTimeout(1500);
await L.signup(A,'Sunita Verma','9836'+ph.slice(4));
await A.ctx.setOffline(true);await p.waitForTimeout(400);
const res=[];for(const pg of ['home','dashboard','transfers','services','pdf','itinerary','mylists','settings','help','about']){
  await p.evaluate(x=>showPage(x),pg);await p.waitForTimeout(700);await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);
  const v=await vis(p);const txt=await p.evaluate(x=>{const n=[...document.querySelectorAll('#'+x+' .offline-note')].find(n=>!n.hidden);return n?n.textContent.trim().slice(12,60):'-'},pg);
  const sw=await p.evaluate(()=>document.documentElement.scrollWidth);
  res.push(pg+'='+(v||'NONE')+(v.split(',').length>1?' (MULTI)':'')+' sw'+sw+' "'+txt+'"');await p.screenshot({path:`oa_${tag}_${pg}.png`});}
console.log(tag,'\n  '+res.join('\n  '));
await A.ctx.setOffline(false);await p.waitForTimeout(600);const b1=await vis(p);await p.waitForTimeout(5500);
console.log(tag,'back:',b1,'| after 5s:',await vis(p)||'none','| errs',JSON.stringify(A.errs));await A.ctx.close();}
await b.close();})();
