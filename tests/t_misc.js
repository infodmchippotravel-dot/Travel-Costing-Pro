const L=require('./lib');const fs=require('fs');const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');const out=[];const log=(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));
(async()=>{const b=await L.chromium.launch();
// XSS: payloads in costing name, phone note, itinerary client; flag must stay unset
const X=await L.admin(b);const p=X.p;await p.addInitScript(()=>{window.__xss=0;});
const PAY='<img src=x onerror="window.__xss=1"><svg onload="window.__xss=1">"\'><script>window.__xss=1</script>';
await L.newCosting(p,'Ravi '+PAY);
await p.evaluate(()=>showPage('mylists',document.getElementById('navMyCostings')));await p.waitForTimeout(700);await p.evaluate(()=>showPage('home'));await p.waitForTimeout(700);
await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
let f=p.frames().find(x=>/itinerary\.html/.test(x.url()));await f.evaluate(()=>{window.__xss=0;});await f.fill('[data-f="client"]','Itin '+PAY);await f.locator('[data-f="client"]').blur();await f.evaluate(()=>document.querySelector('[data-act="save"]').click());await p.waitForTimeout(1500);
await p.reload();await p.waitForTimeout(3000);for(const pg of ['home','mylists','pdf']){await p.evaluate(pg=>showPage(pg,pg==='mylists'?document.getElementById('navMyCostings'):undefined),pg);await p.waitForTimeout(700);}
await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
log('xss executed? page',await p.evaluate(()=>window.__xss),'frame',await f.evaluate(()=>window.__xss||0),'| injected img in page',await p.evaluate(()=>document.querySelectorAll('img[src="x"]').length),'frame',await f.evaluate(()=>document.querySelectorAll('img[src="x"]').length),'| errs',X.errs);
// handlers: every inline on* calls a function that exists; duplicate ids
const H=await p.evaluate(()=>{const bad=[];document.querySelectorAll('*').forEach(e=>{for(const a of e.attributes){if(!/^on/.test(a.name))continue;const m=a.value.match(/^\s*([A-Za-z_$][\w$]*)\s*\(/);if(m&&!['if','return','event','this','setTimeout','document','window'].includes(m[1])&&typeof window[m[1]]!=='function')bad.push(a.name+':'+m[1]);}});
 const ids={};document.querySelectorAll('[id]').forEach(e=>ids[e.id]=(ids[e.id]||0)+1);return {bad:[...new Set(bad)],dup:Object.keys(ids).filter(k=>ids[k]>1),deadLinks:[...document.querySelectorAll('a[href]')].filter(a=>/^(#|javascript:)?$/.test(a.getAttribute('href').trim())&&!a.onclick&&!a.getAttribute('onclick')).length};});
log('handlers',H);await X.ctx.close();
// axe on every page, laptop + phone
for(const [vn,o] of [['lap',{viewport:{width:1366,height:800}}],['ph',{...L.devices['iPhone 13']}]]){const A=await L.admin(b,o);const q=A.p;const res={};
 const run=async(name,t)=>{t=t||q;await t.evaluate(async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,40));}scrollTo(0,0);});await q.waitForTimeout(1300);await t.addScriptTag({content:AXE});await q.addStyleTag({content:'*{animation:none!important;transition:none!important}.sfx,.sfx-tall,.ldx{opacity:1!important;transform:none!important}html body .page .sfx,html body .page .sfx *,html body .sfx.sfx-in.card,html:root body main .page .sfx,html:root body main .page .sfx *{transition:none!important;animation:none!important;opacity:1!important;transform:none!important}'});
  const r=await t.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>v.id+'('+v.impact+')x'+v.nodes.length+' eg '+v.nodes[0].target.join(' ').slice(0,50)));r.forEach(x=>{const k=x.split(' eg ')[0].replace(/x\d+$/,'');res[k]=res[k]||[];res[k].push(name+':'+x.split(' eg ')[1]);});};
 for(const pg of ['home','dashboard','transfers','services','mylists','rates','settings','help','about','pdf']){await q.evaluate(pg=>showPage(pg,pg==='mylists'?document.getElementById('navMyCostings'):undefined),pg);await q.waitForTimeout(900);await run(pg);}
 await q.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await q.waitForTimeout(3500);await run('itin-shell');const ff=q.frames().find(x=>/itinerary\.html/.test(x.url()));await run('itin-frame',ff);
 log('axe',vn,res);await A.ctx.close();}
// 404 page
const P=await b.newPage();const e4=[];P.on('pageerror',e=>e4.push(e.message));P.on('console',c=>c.type()==='error'&&e4.push(c.text()));await P.goto(L.U+'/404.html').catch(()=>{});await P.waitForTimeout(500);
log('404',await P.evaluate(()=>({title:document.title,h1:(document.querySelector('h1')||{}).textContent,href:(document.getElementById('home')||{}).getAttribute&&document.getElementById('home').getAttribute('href'),sw:document.documentElement.scrollWidth})).catch(()=>'none'),e4);
console.log(out.join('\n'));await b.close();})();
