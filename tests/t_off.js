const L=require('./lib');const fb=require('./fbmock');(async()=>{const b=await L.chromium.launch();
for(const [vn,o] of [['laptop',{viewport:{width:1366,height:900}}],['phone',{...L.devices['iPhone 13']}]])for(const theme of ['light','dark']){
const A=await L.fresh(b,o);const p=A.p;await p.evaluate(t=>localStorage.setItem('travelTheme',t),theme);await p.reload();await p.waitForTimeout(1500);
console.log(vn,theme,'signup',JSON.stringify(await L.signup(A,'Sunita Verma','9829'+(vn==='laptop'?'1':'2')+(theme==='light'?'1':'2')+'4567')));
await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(800);
const st=()=>p.evaluate(()=>{const n=document.getElementById('offlineNote');const r=n.getBoundingClientRect();return {hidden:n.hidden,shown:r.height>0,text:n.textContent.trim().slice(0,60),sw:document.documentElement.scrollWidth}});
console.log('  online at start',JSON.stringify(await st()));
await A.ctx.setOffline(true);await p.waitForTimeout(500);console.log('  went offline',JSON.stringify(await st()));
await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:`off_${vn}_${theme}.png`});
await L.newCosting(p,'Offline Client '+vn+theme);await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(500);
const cloudBefore=[...fb.DOCS.values()].filter(d=>JSON.stringify(d.fields||{}).includes('Offline Client '+vn+theme)).length;
console.log('  saved offline: local',await p.evaluate(()=>savedCostings.length),'cloud has it',cloudBefore,'| note',JSON.stringify(await st()));
await A.ctx.setOffline(false);await p.waitForTimeout(600);console.log('  back online',JSON.stringify(await st()));
await p.screenshot({path:`back_${vn}_${theme}.png`});
await p.waitForTimeout(6000);const cloudAfter=[...fb.DOCS.values()].filter(d=>JSON.stringify(d.fields||{}).includes('Offline Client '+vn+theme)).length;
console.log('  after 6s',JSON.stringify(await st()),'cloud has it',cloudAfter,'errs',A.errs);await A.ctx.close();}
await b.close();})();
