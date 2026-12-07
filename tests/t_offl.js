const L=require('./lib');const fb=require('./fbmock');(async()=>{const b=await L.chromium.launch();
for(const [vn,o] of [['laptop',{viewport:{width:1366,height:900}}],['phone',{...L.devices['iPhone 13']}]])for(const theme of ['light','dark']){
const A=await L.fresh(b,o);const p=A.p;await p.evaluate(t=>localStorage.setItem('travelTheme',t),theme);await p.reload();await p.waitForTimeout(1500);
const nm='List Client '+vn+theme;
console.log(vn,theme,'signup',JSON.stringify(await L.signup(A,'Sunita Verma','9832'+(vn==='laptop'?'1':'2')+(theme==='light'?'1':'2')+'4567')));
const st=()=>p.evaluate(()=>{const o={};['offlineNote','offlineNoteLists'].forEach(id=>{const n=document.getElementById(id);o[id]=n.hidden?'hidden':(n.getBoundingClientRect().height>0?'SHOWN ':'notvisible ')+n.textContent.trim().slice(0,45)});o.sw=document.documentElement.scrollWidth;return o;});
await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(800);
console.log('  online',JSON.stringify(await st()));
await A.ctx.setOffline(true);await p.waitForTimeout(500);console.log('  offline',JSON.stringify(await st()));
await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:`offl_${vn}_${theme}.png`});
await L.newCosting(p,nm);await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(800);
const listed=await p.evaluate(n=>document.getElementById('mylists').textContent.includes(n),nm);
const inCloud=()=>[...fb.DOCS.values()].filter(d=>JSON.stringify(d.fields||{}).includes(nm)).length;
console.log('  saved offline: in list',listed,'cloud',inCloud());
await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(300);
await A.ctx.setOffline(false);await p.waitForTimeout(600);console.log('  back',JSON.stringify(await st()));
await p.screenshot({path:`backl_${vn}_${theme}.png`});
await p.waitForTimeout(6000);console.log('  after 6s',JSON.stringify(await st()),'cloud',inCloud(),'errs',A.errs);await A.ctx.close();}
await b.close();})();
