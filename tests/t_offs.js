const L=require('./lib');(async()=>{const b=await L.chromium.launch();
for(const [vn,o] of [['laptop',{viewport:{width:1366,height:900}}],['phone',{...L.devices['iPhone 13']}]])for(const theme of ['light','dark'])for(const who of ['user','admin']){
let A;if(who==='admin'){A=await L.admin(b,{...o,acceptDownloads:true});}else{A=await L.fresh(b,{...o,acceptDownloads:true});await L.signup(A,'Sunita Verma','9834'+(vn==='laptop'?'1':'2')+(theme==='light'?'1':'2')+'4567');}
const p=A.p;await p.evaluate(t=>{localStorage.setItem('travelTheme',t);document.body.classList.toggle('dark',t==='dark');},theme);
await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(800);
const st=()=>p.evaluate(()=>{const n=document.getElementById('offlineNoteSettings');return (n.hidden?'hidden':(n.getBoundingClientRect().height>0?'SHOWN ':'notvisible ')+n.textContent.trim().slice(0,60))+' sw='+document.documentElement.scrollWidth});
const s0=await st();await A.ctx.setOffline(true);await p.waitForTimeout(500);const s1=await st();
await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:`offs_${vn}_${theme}_${who}.png`});
let dl='none';try{const [d]=await Promise.all([p.waitForEvent('download',{timeout:5000}),p.evaluate(()=>exportBackup())]);dl=d.suggestedFilename();}catch(e){dl='FAIL '+e.message.slice(0,60);}
await A.ctx.setOffline(false);await p.waitForTimeout(600);const s2=await st();await p.waitForTimeout(5500);const s3=await st();
console.log(vn,theme,who,'| online:',s0,'| offline:',s1,'| backup offline:',dl,'| back:',s2,'| 5s:',s3,'| errs',JSON.stringify(A.errs));await A.ctx.close();}
await b.close();})();
