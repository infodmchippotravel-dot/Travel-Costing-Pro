const L=require('./lib');(async()=>{const b=await L.chromium.launch();const o={viewport:{width:1366,height:900}};
// account made on device 1 (online); then same device logout + offline login

const A=await L.fresh(b,o);await L.signup(A,'Sunita Verma','9837114567');await A.ctx.close();
// device 2 offline: login with that account
const B=await L.fresh(b,o);await B.ctx.route(/googleapis\.com/,r=>r.abort('internetdisconnected'));await B.ctx.setOffline(true);await B.p.waitForTimeout(300);
const r=await L.login(B,'Sunita Verma','9837114567').catch(e=>'ERR '+e.message.slice(0,80));
console.log('new device offline login ->',JSON.stringify(r),await B.p.evaluate(()=>localStorage.getItem('travelCurrentUserKey')));
await B.ctx.close();
// signup offline
const C=await L.fresh(b,o);await C.ctx.route(/googleapis\.com/,r=>r.abort('internetdisconnected'));await C.ctx.setOffline(true);await C.p.waitForTimeout(300);
console.log('signup offline ->',JSON.stringify(await L.signup(C,'Ramesh Gupta','9837224567')));await C.ctx.close();
// admin login offline
const D=await L.fresh(b,o);await D.ctx.route(/googleapis\.com/,r=>r.abort('internetdisconnected'));await D.ctx.setOffline(true);
const ad=await L.adminLogin(D.p).catch(e=>'ERR '+e.message.slice(0,80));console.log('admin offline ->',JSON.stringify(ad),await D.p.evaluate(()=>(document.getElementById('loginError')||{}).textContent));
await b.close();})();
(async()=>{const b=await L.chromium.launch();const A=await L.fresh(b,{viewport:{width:1366,height:900}});const p=A.p;await L.signup(A,'Sunita Verma','9837334567');
await p.evaluate(()=>{const c=window.confirm;window.confirm=()=>true;try{logoutUser();}finally{window.confirm=c;}});await p.waitForTimeout(1200);
await A.ctx.route(/googleapis\.com/,r=>r.abort('internetdisconnected'));await A.ctx.setOffline(true);
console.log('same device offline login ->',JSON.stringify(await L.login(A,'Sunita Verma','9837334567').catch(e=>'ERR '+e.message.slice(0,80))));await b.close();})();
