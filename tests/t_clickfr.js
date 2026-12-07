const L=require('./lib');(async()=>{const b=await L.chromium.launch();
const DANGER=/delete|remove|clear|reset|restore|start again|cancel|wipe|erase|import|upload|ticket|🗑|✕|✖|×|print|download|new voucher/i;
for(const [vn,o] of [['1366',{viewport:{width:1366,height:900}}],['390',{...L.devices['iPhone 13']}]]){
const A=await L.admin(b,o);const p=A.p;p.on('dialog',d=>d.dismiss().catch(()=>{}));
await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));const ferrs=[];
f.page().on('pageerror',e=>ferrs.push(e.message));
await f.evaluate(()=>{window.print=()=>{};});
await f.fill('[data-f="client"]','Click Test');await f.evaluate(()=>document.querySelector('[data-act="addDay"]').click());await p.waitForTimeout(500);
const n=await f.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.disabled;};const l=[...document.querySelectorAll('main button,main summary,.tools button')].filter(vis);l.forEach((e,i)=>e.setAttribute('data-ck',i));return l.length;});
let c=0;const bad=[];
for(let i=0;i<n;i++){const t=await f.evaluate(i=>{const e=document.querySelector('[data-ck="'+i+'"]');if(!e||!e.getBoundingClientRect().height)return null;return ((e.innerText||'')+' '+(e.getAttribute('data-act')||'')+' '+(e.title||'')).trim();},i);
 if(!t||DANGER.test(t))continue;const e0=A.errs.length+ferrs.length;
 await f.evaluate(i=>{try{document.querySelector('[data-ck="'+i+'"]').click();}catch(x){}},i);await p.waitForTimeout(200);c++;
 if(A.errs.length+ferrs.length>e0)bad.push(t.slice(0,40)+' -> '+[...A.errs,...ferrs].slice(-1)[0].slice(0,120));
 await f.evaluate(()=>{const tp=document.getElementById('tp');if(tp&&tp.classList.contains('show')&&window.closeTour)closeTour();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));if(document.body.classList.contains('pp')){const b=document.querySelector('.pv-back');b&&b.click();}document.querySelectorAll('dialog[open]').forEach(d=>d.close());});
}
console.log(vn,'itinerary frame clicked',c,'of',n,'bad',JSON.stringify(bad),'errs',JSON.stringify(A.errs.concat(ferrs)));await A.ctx.close();}
await b.close();})();
