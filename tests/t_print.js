// PDF and Word downloads (owner, 18 Dec 2026):
//  - a downloaded PDF has no website footer (it came on an extra last page) and no page margin for Chrome's own
//    header / footer (date, website address);
//  - the PDF is named "Client - travel date - Costing", also when the itinerary was opened before;
//  - the costing is saved on the website, and the saved list shows / finds it by the same name;
//  - the Word download is a real Word file (.docx), not a web page named .doc.
// Prints PASS / FAIL lines; tests/run.sh counts the PASS lines.
const L=require('./lib');
const R=[];function ok(n,c,info){R.push(c);console.log((c?'PASS':'FAIL')+'  '+n+(info?'  ('+info+')':''));}
function pages(buf){return (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;}
async function costing(p,n){
  await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(1000);await p.keyboard.press('Escape');
  await p.fill('#personName','Ravi Kumar');await p.dispatchEvent('#personName','input');
  await p.fill('#travelDate','2026-12-20');await p.dispatchEvent('#travelDate','input');await p.dispatchEvent('#travelDate','change');
  for(let i=0;i<n;i++){
    await p.locator('.efc[data-cat="transfer"]').filter({visible:true}).first().click();await p.waitForTimeout(250);
    const pick=p.locator('#entryForm input[placeholder*="Search"]').filter({visible:true}).first();await pick.click();
    await p.keyboard.type(['Phuket Air','Krabi Hotel','Phuket Hotel'][i%3]);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(200);
    const veh=p.locator('#efV_car').filter({visible:true});if(await veh.count()){await veh.fill('1');await veh.dispatchEvent('input');}
    await p.locator('#efAdd').filter({visible:true}).first().click();await p.waitForTimeout(300);
  }
  await p.fill('#sheetMargin','0');await p.dispatchEvent('#sheetMargin','input');
}
(async()=>{
  const b=await L.chromium.launch();
  try{
    // ---- desktop: itinerary opened first, then a long costing
    const A=await L.admin(b,{viewport:{width:1366,height:768}});const p=A.p;const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3000);
    const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
    if(f){await f.fill('[data-f="client"]','Anita Shah');await f.locator('[data-f="client"]').blur();
      await f.fill('[data-f="start"]','2026-12-22');await f.locator('[data-f="start"]').dispatchEvent('change');await p.waitForTimeout(300);}
    await costing(p,22);
    await p.evaluate(()=>{window.__pr=[];window.print=function(){window.dispatchEvent(new Event('beforeprint'));
      /* Chrome also tells every frame (the itinerary) that the page prints */
      [].forEach.call(document.querySelectorAll('iframe'),function(f){try{f.contentWindow.dispatchEvent(new Event('beforeprint'));}catch(e){}});
      window.__pr.push(document.title);};});
    await p.evaluate(()=>showPage('pdf'));await p.waitForTimeout(600);
    await p.evaluate(()=>savePDF());await p.waitForTimeout(600);
    const titles=await p.evaluate(()=>window.__pr);
    ok('pdf-name-client-date',titles[0]==='Ravi Kumar - 20 Dec 2026 - Costing','"'+titles[0]+'"'+(f?' itinerary frame open':' NO itinerary frame'));
    ok('saved-on-website',await p.evaluate(()=>savedCostings.some(r=>r.name==='Ravi Kumar'&&r.date==='2026-12-20')));
    await p.emulateMedia({media:'print'});
    const foot=await p.evaluate(()=>[].map.call(document.querySelectorAll('footer.sitefooter,.sitefooter'),x=>getComputedStyle(x).display));
    ok('print-no-website-footer',foot.length>0&&foot.every(d=>d==='none'),foot.join(','));
    const pdf=await p.pdf({printBackground:true,preferCSSPageSize:true});
    ok('long-pdf-pages',pages(pdf)===2,pages(pdf)+' pages for 22 items (before: 3, the last one only the website footer)');
    const pm=await p.evaluate(()=>{const out=[];for(const s of document.styleSheets){let rules;try{rules=s.cssRules;}catch(e){continue;}
      (function walk(rs){for(const r of rs){if(r.type===6/*page*/)out.push(['Top','Right','Bottom','Left'].map(k=>r.style['margin'+k]||'-').join(' '));if(r.cssRules&&r.type!==6)walk(r.cssRules);}})(rules);}return out;});
    ok('page-margin-zero',pm.length>0&&pm.every(m=>m.split(' ').every(v=>v==='-'||parseFloat(v)===0)),'@page margins: '+pm.join(' | '));
    await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await p.emulateMedia({media:'screen'});
    // ---- Word: a real .docx
    const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(()=>null),p.evaluate(()=>saveWORD())]);
    if(dl){const buf=require('fs').readFileSync(await dl.path()),s=buf.toString('latin1');
      ok('word-file-name',dl.suggestedFilename()==='Ravi Kumar - 20 Dec 2026 - Costing.docx',dl.suggestedFilename());
      ok('word-is-real-docx',s.slice(0,2)==='PK'&&s.includes('word/document.xml')&&s.includes('[Content_Types].xml')&&!/<html/i.test(s),'zip '+(s.slice(0,2)==='PK'));
      ok('word-has-content',s.includes('Ravi Kumar')&&s.includes('Phuket Airport')&&s.includes('<w:tbl>'));
    }else{ok('word-file-name',false,'no download');ok('word-is-real-docx',false);ok('word-has-content',false);}
    // ---- saved list: the same name is shown and found
    await p.evaluate(()=>showPage('mylists',document.getElementById('navMyCostings')));await p.waitForTimeout(800);
    const shown=await p.evaluate(()=>[].some.call(document.querySelectorAll('#mlCostList li.ml-row'),r=>{const pb=r.querySelector('[data-ml-cost="print"]'),wb=r.querySelector('[data-ml-cost="word"]');return /Ravi Kumar/.test(r.textContent)&&/20 Dec 2026/.test(r.textContent)&&pb&&pb.title==='Saves as: Ravi Kumar - 20 Dec 2026 - Costing.pdf'&&wb&&wb.title==='Saves as: Ravi Kumar - 20 Dec 2026 - Costing.docx';}));   /* client + travel date in the row, file name on the Print / Word buttons */
    ok('saved-list-shows-file-name',shown);
    await p.fill('#mlCostSearch','20 Dec 2026 - Costing');await p.dispatchEvent('#mlCostSearch','input');await p.waitForTimeout(500);
    ok('saved-search-by-file-name',await p.evaluate(()=>[].some.call(document.querySelectorAll('#mlCostList li.ml-row'),r=>/Ravi Kumar/.test(r.textContent)&&r.getClientRects().length>0)));
    await p.fill('#mlCostSearch','');await p.dispatchEvent('#mlCostSearch','input');
    ok('no-page-errors',errs.length===0,errs.slice(0,2).join(' | '));
    await A.ctx.close().catch(()=>{});
    // ---- phone: a one-item costing is one PDF page, no website footer
    const P=await L.admin(b,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const q=P.p;
    await q.evaluate(()=>{showPage('dashboard');const f=document.getElementById('personName');f.value='Ravi Kumar';f.dispatchEvent(new Event('input',{bubbles:true}));
      const d=document.getElementById('travelDate');d.value='2026-12-20';d.dispatchEvent(new Event('change',{bubbles:true}));
      services.push({name:'Airport to Hotel • Car',price:1200,type:'Other'});calculate();
      const m=document.getElementById('sheetMargin');m.value='0';m.dispatchEvent(new Event('input',{bubbles:true}));});
    await q.waitForTimeout(500);await q.evaluate(()=>showPage('pdf'));await q.waitForTimeout(600);
    await q.emulateMedia({media:'print'});
    const pf=await q.evaluate(()=>[].every.call(document.querySelectorAll('.sitefooter'),x=>getComputedStyle(x).display==='none'));
    const pdf2=await q.pdf({printBackground:true,preferCSSPageSize:true});
    ok('phone-short-pdf-one-page',pages(pdf2)===1&&pf,pages(pdf2)+' page(s), footer hidden '+pf);
    await P.ctx.close().catch(()=>{});
  }catch(e){console.log('FAIL  error '+e.message);}
  await b.close();
  console.log('t_print: '+R.filter(Boolean).length+' passed, '+R.filter(x=>!x).length+' failed');
})();
