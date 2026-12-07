const L=require('./lib');(async()=>{const b=await L.chromium.launch();const URL0=process.env.URL||'new';
const DANGER=/delete|remove|log ?out|clear|reset|restore|start again|update credentials|change password|disconnect|cancel|wipe|erase|import|upload|choose file|sign out|🗑|✕|✖|×|print|download|word/i;
const report=[];
for(const [vn,o] of [['1366',{viewport:{width:1366,height:900}}],['390',{...L.devices['iPhone 13']}]]){
const A=await L.admin(b,{...o,acceptDownloads:false});const p=A.p;const cons=[];p.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,140));});
p.on('dialog',d=>d.dismiss().catch(()=>{}));
await p.evaluate(()=>{window.print=()=>{};window.open=()=>null;});
for(const pg of ['home','dashboard','transfers','services','mylists','rates','settings','help','about']){
 await p.evaluate(x=>showPage(x),pg);await p.waitForTimeout(600);
 const n=await p.evaluate(()=>{const W=window.innerWidth;const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.disabled;};
  document.querySelectorAll('[data-ck]').forEach(e=>e.removeAttribute('data-ck'));const list=[...document.querySelectorAll('.page.active button, .page.active [role=tab], .page.active summary')].filter(vis);list.forEach((e,i)=>e.setAttribute('data-ck',i));return list.length;});
 let clicked=0,errsBefore=A.errs.length;
 for(let i=0;i<n;i++){
  const info=await p.evaluate(i=>{const e=document.querySelector('[data-ck="'+i+'"]');if(!e)return null;const t=((e.innerText||'')+' '+(e.getAttribute('aria-label')||'')+' '+(e.getAttribute('onclick')||'')+' '+(e.id||'')).trim();return {t,vis:e.getBoundingClientRect().height>0};},i);
  if(!info||!info.vis||DANGER.test(info.t))continue;
  const e0=A.errs.length;
  await p.evaluate(i=>{const e=document.querySelector('[data-ck="'+i+'"]');try{e.click();}catch(x){}},i);await p.waitForTimeout(150);clicked++;
  if(A.errs.length>e0)report.push(vn+'/'+pg+' click "'+info.t.slice(0,50)+'" -> '+A.errs.slice(e0).join(' | ').slice(0,160));
  // back to the page if a click navigated away; close any open modal/dialog
  await p.evaluate(pg=>{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close();}catch(x){}});const a=document.querySelector('.page.active');if(!a||a.id!==pg)showPage(pg);document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));},pg);
 }
 report.push(vn+'/'+pg+' clicked '+clicked+' of '+n);
}
const c=[...new Set(cons.filter(x=>!/net::|Failed to load resource/.test(x)))];if(c.length)report.push(vn+' console errors: '+c.join(' | ').slice(0,400));
report.push(vn+' page errors total '+A.errs.length);await A.ctx.close();}
console.log(report.join('\n'));await b.close();})();
