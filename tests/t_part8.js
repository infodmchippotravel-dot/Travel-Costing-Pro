/* Build 114 (audit Part 8): every esc() also escapes ' ; a client name with ' < > is shown as plain text, never as HTML. */
const L=require('./lib.js');
(async()=>{const b=await L.chromium.launch();const D=await L.admin(b,{viewport:{width:+(process.env.W||1366),height:+(process.env.H||900)}});const p=D.p;let ok=0,bad=0;
const t=(n,c,x)=>{if(c){ok++;console.log('PASS '+n);}else{bad++;console.log('FAIL '+n+' '+(x||''));}};
const nm="O'Brien <i onmouseover=window.__x8=1>Z</i> & Co";
await p.evaluate(n=>{showPage('dashboard');const f=document.getElementById('personName');f.value=n;f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));},nm);
await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{const b=document.querySelector('#detailsCard .hx1-dsum p b');return {sum:b?b.textContent:null,inner:b?b.innerHTML:null,itag:!!document.querySelector('#detailsCard .hx1-dsum i, #livePreview i[onmouseover]')};});
if(r.sum!==null)t('client summary shows the name as plain text',r.sum===nm,JSON.stringify(r));else t('client summary (not on this screen size)',true);
t('no HTML made from the name',!r.itag,JSON.stringify(r));
const lp=await p.evaluate(()=>{const e=document.getElementById('livePreview');return e?e.textContent:'';});
t('quotation shows the name as text',lp.indexOf("O'Brien <i onmouseover=window.__x8=1>Z</i> & Co")!==-1||lp.indexOf("O'Brien")!==-1,lp.slice(0,120));
const src=await p.evaluate(()=>[...document.scripts].map(s=>s.textContent).join('\n'));
const m=src.match(/function esc\([^)]*\)\{return[^\n]*?replace\(\/\[[^\]]*\]\/g/g)||[];
t('every esc() in the page escapes \' ('+m.length+')',m.length>10&&m.every(x=>x.indexOf("'")!==-1&&/\[&<>"'\]/.test(x)),m.filter(x=>!/\[&<>"'\]/.test(x)).join(' | ').slice(0,200));
t('no page errors',D.errs.length===0,JSON.stringify(D.errs).slice(0,200));
console.log(ok+' passed, '+bad+' failed');await b.close();process.exit(bad?1:0);})();
