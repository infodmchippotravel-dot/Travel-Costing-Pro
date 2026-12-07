const L=require('./lib');const fb=require('./fbmock');(async()=>{const b=await L.chromium.launch();
for(const [vn,o] of [['laptop',{viewport:{width:1366,height:900}}],['phone',{...L.devices['iPhone 13']}]])for(const theme of ['light','dark']){
const tag=vn+'_'+theme;const A=await L.fresh(b,o);const p=A.p;await p.evaluate(t=>localStorage.setItem('travelTheme',t),theme);await p.reload();await p.waitForTimeout(1500);
const nm='Iframe Voucher '+tag;await L.signup(A,'Sunita Verma','9840'+(vn==='laptop'?'1':'2')+(theme==='light'?'1':'2')+'4567');
await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
const fst=()=>f.evaluate(()=>{const n=document.getElementById('offlineNote');const r=n.getBoundingClientRect();return {hidden:n.hidden,shown:r.height>0,top:Math.round(r.top),text:n.textContent.trim().slice(0,150),bg:getComputedStyle(n).backgroundColor,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}});
const parentItin=()=>p.evaluate(()=>[...document.querySelectorAll('#itinerary .offline-note')].filter(n=>!n.hidden).length);
console.log(tag,'online',JSON.stringify(await fst()),'parent notes',await parentItin());
await A.ctx.setOffline(true);await p.waitForTimeout(500);console.log(tag,'offline',JSON.stringify(await fst()),'parent notes',await parentItin());
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`oi2_${tag}.png`});
await f.fill('[data-f="client"]',nm);await f.locator('[data-f="client"]').blur();
await f.evaluate(()=>document.querySelector('[data-act="save"]').click());await p.waitForTimeout(1500);
const inCloud=()=>[...fb.DOCS.values()].filter(d=>JSON.stringify(d.fields||{}).includes(nm)).length;
console.log(tag,'saved offline: cloud',inCloud(),'list has it',await f.evaluate(n=>document.getElementById('list').textContent.includes(n),nm));
await f.evaluate(()=>document.querySelector('[data-act="printPage"]').click());await p.waitForTimeout(1500);
console.log(tag,'print page offline',JSON.stringify((({hidden,shown,top})=>({hidden,shown,top}))(await fst())),'preview open',await f.evaluate(()=>document.body.classList.contains('pp')));
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`oi2pp_${tag}.png`});
await A.ctx.setOffline(false);await p.waitForTimeout(600);console.log(tag,'back',JSON.stringify((await fst()).text));await p.waitForTimeout(6000);
console.log(tag,'5s hidden',(await fst()).hidden,'cloud',inCloud(),'errs',JSON.stringify(A.errs));await A.ctx.close();}
// standalone + language + chat
const B=await L.fresh(b,{viewport:{width:1366,height:900}});const q=B.p;
await L.signup(B,'Sunita Verma','9840334567');
await B.ctx.addCookies([{name:'googtrans',value:'/auto/hi',url:'http://localhost:8765/'}]);
await B.ctx.setOffline(true);await q.waitForTimeout(400);
console.log('lang note',await q.evaluate(()=>document.querySelector('#home .offline-note').textContent.trim()));
await q.evaluate(()=>toggleChatbot());await q.waitForTimeout(800);
console.log('chat note',await q.evaluate(()=>{const n=document.querySelector('#chatbotPanel .offline-note');const r=n.getBoundingClientRect();return n.hidden?'hidden':Math.round(r.height)+'px '+n.textContent.trim()}));
await q.screenshot({path:'oi2_chat.png'});
const s=await B.ctx.newPage();await B.ctx.setOffline(false);await s.goto('http://localhost:8765/itinerary.html');await s.waitForTimeout(1500);await B.ctx.setOffline(true);await s.waitForTimeout(400);
console.log('standalone',await s.evaluate(()=>document.getElementById('offlineNote').textContent.trim()));
console.log('errs',JSON.stringify(B.errs));await b.close();})();
