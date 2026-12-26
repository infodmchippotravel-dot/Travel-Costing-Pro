/* One-screen costing (zero scroll; build 103: Client & trip always open, the left column may scroll for a long form): opens the Costing Sheet at W x H (default 1366x768) and checks nothing scrolls, the items list, totals and buttons stay on screen, Page buttons, every service form, Edit. Prints PASS/FAIL lines. */
const L=require('./lib');
const W=+(process.env.W||1366),H=+(process.env.H||768),BRN=process.env.BR||'chromium';
let fails=0,passes=0;function ok(c,m){if(c){passes++;}else{fails++;console.log('FAIL',m);}}
async function measure(p,tag){
  return p.evaluate(tag=>{
    const vh=innerHeight,vw=innerWidth,de=document.documentElement;
    const inV=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=-0.5&&r.bottom<=vh+0.5&&r.left>=-0.5&&r.right<=vw+0.5};
    const fitsBox=(e,box)=>{const r=e.getBoundingClientRect(),b=box.getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1};
    const noScroll=e=>e&&e.scrollTop===0&&(e.scrollHeight<=e.clientHeight+1||getComputedStyle(e).overflowY==='hidden');
    const main=document.querySelector('#dashboard .lr-main'),lb=document.getElementById('lpsBody'),side=document.querySelector('.lr-main>.lr-side');
    const rows=[...document.querySelectorAll('#livePreview tr[data-lp-i]')];const lock=document.getElementById('sheetStatement').classList.contains('hx1-ielock');
    const st=document.getElementById('sheetStatement');const pop=st.classList.contains('hx1-pop');
    return {tag,hx1:de.classList.contains('hx1'),
      pageScroll:(()=>{const g=document.querySelector('#dashboard .lr-grid').getBoundingClientRect(),f=document.querySelector('footer.sitefooter'),fr=f.getBoundingClientRect(),max=document.documentElement.scrollHeight-innerHeight;return scrollY===0&&g.bottom<=innerHeight+0.5&&fr.top>=g.bottom-1&&max<=fr.height*1.25+80})(),
      leftScroll:noScroll(main)||main.classList.contains('hx1-lscroll'),lscroll:main.classList.contains('hx1-lscroll'),folded:document.getElementById('detailsCard').classList.contains('hx1-dshut'),rightScroll:(()=>{const s=document.querySelector('#livePreview .lp-client b')||document.querySelector('#livePreview .lp-co');if(!s)return true;const fs=parseFloat(getComputedStyle(s).fontSize)*(s.getBoundingClientRect().height/s.offsetHeight||1);return fs>=12&&!lb.style.transform&&(document.getElementById('livePreview').style.transform||'')==='';})(),
      visibleRows:rows.length,allRows:rows.length,
      rowsInside:!side||!side.getClientRects().length,
      editDel:rows.every(r=>r.querySelector('.lp-pen[data-lp-item]')&&r.querySelector('[data-hx1-dup]')&&r.querySelector('[data-hx1-del]')),
      grand:inV(document.getElementById('sheetFinal'))||pop||main.classList.contains('hx1-lscroll'),topTotal:inV(document.getElementById('ebTotal')),save:inV(document.getElementById('ebSave')),cancel:inV(document.getElementById('ebCancel')),print:inV(document.getElementById('sheetPreviewBtn')),pdf:inV(document.getElementById('lpPdfBtn')),
      details:inV(document.getElementById('personName'))||pop,pills:inV(document.querySelector('#entryForm .efc[data-cat=transfer]')),add:inV(document.getElementById('efAdd'))||lock,
      preview:inV(document.getElementById('lpsBody')),
      itemPager:(()=>{const g=document.querySelector('.lr-side .hx1-pg');return g&&!g.hidden&&g.getClientRects().length?g.querySelector('span').textContent:''})(),
      quotePager:(()=>{const g=document.querySelector('#lpSide .hx1-pg');return g&&!g.hidden?g.querySelector('span').textContent:''})(),
      pop};
  },tag);
}
function check(m,needRows){
  const tag=m.tag+' ';
  ok(m.hx1,tag+'one-screen layout is on');
  ok(m.pageScroll,tag+'everything fits the first screen; the page goes down only to show the footer');ok(m.leftScroll,tag+'no left panel scroll (only when a long form needs it: owner 13 Dec "side wala scroll ... koi dikat nhi")');ok(!m.folded,tag+'Client & trip is never folded into a "Change" line (build 103)');ok(m.rightScroll,tag+'quotation text is full size (not shrunk to fit); the quotation panel may scroll');
  ok(m.rowsInside,tag+'no separate items list on the left (the quotation is the list)');ok(m.editDel,tag+'every quotation line has ✎ edit, ⧉ copy and 🗑 delete');
  ok(m.grand&&m.topTotal,tag+'grand total visible');ok(m.save&&m.cancel&&m.print&&m.pdf,tag+'Save, Cancel, Print/PDF, Download PDF visible');
  ok(m.details&&m.pills&&m.add,tag+'client fields, services and Add visible');ok(m.preview,tag+'quotation panel inside the screen');
  if(needRows!=null)ok(m.pop||m.visibleRows>=Math.min(needRows,m.allRows),tag+`at least ${needRows} item rows on screen (got ${m.visibleRows}/${m.allRows})`);
  if(m.visibleRows<m.allRows&&!m.pop)ok(!!m.itemPager,tag+'items that do not fit have Page buttons');
  console.log(JSON.stringify(m));
}
(async()=>{
  const b=await L.chromium.launch();const D=await L.admin(b,{viewport:{width:W,height:H}});const p=D.p;
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await L.newCosting(p,'');await p.waitForTimeout(900);
  if(!await p.isVisible('#personName'))await p.click('.hx1-dsum button');await p.fill('#personName','Rahul Sharma');if(await p.isVisible('.hx1-dpop-x'))await p.click('.hx1-dpop-x');await p.dispatchEvent('#personName','input');await p.evaluate(()=>document.activeElement.blur());
  check(await measure(p,'empty'),0);
  for(const n of [3,6,8,12]){
    await p.evaluate(n=>{services.length=0;const d='2026-12-20';for(let i=0;i<n;i++)services.push({type:'Transfer',name:'Airport - Hotel '+(i+1),date:d,qty:2,rate:400,total:800});calculate();},n);
    await p.waitForTimeout(900);
    {const m=await measure(p,n+' items');check(m,(H>=760&&n<=8)?n:null);
      if(m.itemPager){while(await p.isEnabled('.lr-side .hx1-pg [data-pg="-1"]')){await p.click('.lr-side .hx1-pg [data-pg="-1"]');await p.waitForTimeout(250);}const m1=await measure(p,n+' items, page 1');check(m1,Math.min(n,H<650?(W<1200?3:4):5));const last=m.itemPager.split('/')[1].trim();for(let k=1;k<+last;k++){await p.click('.lr-side .hx1-pg [data-pg="1"]');await p.waitForTimeout(150);}}}
    if(n===12){
      if(await p.isVisible('.lr-side .hx1-pg')){while(await p.isEnabled('.lr-side .hx1-pg [data-pg="-1"]')){await p.click('.lr-side .hx1-pg [data-pg="-1"]');await p.waitForTimeout(300);}check(await measure(p,'12 items page 1'),H<650?(W<1200?3:4):6);
      if(await p.isEnabled('.lr-side .hx1-pg [data-pg="1"]')){await p.click('.lr-side .hx1-pg [data-pg="1"]');await p.waitForTimeout(300);check(await measure(p,'12 items page 2'),null);}}
      const q=await p.$('#lpSide .hx1-pg [data-pg="1"]');if(q&&await q.isVisible()){await q.click();await p.waitForTimeout(300);const m=await measure(p,'quote page 2');check(m,null);ok(/Page 2/.test(m.quotePager),'quotation page 2 shown');await p.screenshot({path:`${__dirname}/out/v_${W}x${H}_q2.png`});await p.click('#lpSide .hx1-pg [data-pg="-1"]');}
    }
    await p.screenshot({path:`${__dirname}/out/v_${W}x${H}_${n}.png`});
  }
  for(const sel of ['#lpsBody','.lr-main','#detailsCard']){const bx=await (await p.$(sel)).boundingBox();await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await p.mouse.wheel(0,800);await p.waitForTimeout(300);
    const s=await p.evaluate(()=>({ls:document.querySelector('.lr-main').classList.contains('hx1-lscroll'),y:scrollY,lb:document.getElementById('lpsBody').scrollTop,lm:document.querySelector('.lr-main').scrollTop,m:document.getElementById('main').scrollTop,foot:document.querySelector('footer.sitefooter').getBoundingClientRect().bottom<=innerHeight+30}));ok(sel==='#lpsBody'?(s.lb>0||s.foot)&&!s.lm&&!s.m:(!s.lb&&!s.m&&(s.ls?(s.lm>0||s.foot):(!s.lm&&s.foot))),'mouse wheel over '+sel+(sel==='#lpsBody'?': the quotation scrolls':': no panel scrolls, the page goes down to the footer')+' '+JSON.stringify(s));if(sel==='#lpsBody')await p.evaluate(()=>{document.getElementById('lpsBody').scrollTop=0;});await p.mouse.wheel(0,-3000);await p.waitForTimeout(900);ok(await p.evaluate(()=>scrollY===0),'wheel up: back at the top');}
  for(const c of ['sic','ticket','other','meal','hotel','transfer']){await p.click(`#entryForm .efc[data-cat=${c}]`);await p.waitForTimeout(500);check(await measure(p,'form '+c),null);}
  await p.click('#entryForm .efc[data-cat=hotel]');await p.waitForTimeout(500);
  await p.screenshot({path:`${__dirname}/out/v_${W}x${H}_hotel.png`});
  await p.keyboard.press('Escape');await p.waitForTimeout(400);ok(!(await measure(p,'x')).pop,'Escape closes the hotel window');
  /* build 104 (owner 26 Dec: "Entry ticket me Add another ticket wala close butten nhi kaam kr raha"): the window's Close must really close */
  await p.click('#entryForm .efc[data-cat=ticket]');await p.waitForTimeout(500);
  for(let k=0;k<3;k++){if(!await p.isVisible('#efTkAdd')){await p.click('#entryForm .efc[data-cat=ticket]');await p.waitForTimeout(500);}await p.click('#efTkAdd');await p.waitForTimeout(400);
    if(await p.evaluate(()=>document.getElementById('sheetStatement').classList.contains('hx1-pop'))){await p.click('#sheetStatement .hx1-pop-x');await p.waitForTimeout(800);}
    ok(!(await p.evaluate(()=>document.getElementById('sheetStatement').classList.contains('hx1-pop'))),`Entry Ticket + ${k+1} more ticket(s): no window, or its Close really closes it`);}
  if(await p.isVisible('.tkx-del')){const n=await p.locator('.tkx-row').count();await p.click('.tkx-del');await p.waitForTimeout(400);ok(await p.locator('.tkx-row').count()===n-1,'✕ Remove takes the extra ticket away');}
  await p.click('#entryForm .efc[data-cat=transfer]');await p.waitForTimeout(500);
  await p.click('#livePreview tr[data-lp-i="1"] .lp-pen[data-lp-item]');await p.waitForTimeout(800);
  const me=await measure(p,'editing item 2');check(me,null);
  ok(/Save change/.test(await p.textContent('#efAdd'))&&await p.evaluate(()=>!!document.querySelector('#livePreview tr.hx1-ie-on[data-lp-i="1"]')&&!document.querySelector('#livePreview .hx1-ie')),'✎ Edit on item 2 opens it in the form on the left (Save change), its line is marked (build 105)');
  await p.screenshot({path:`${__dirname}/out/v_${W}x${H}_edit.png`});
  if(await p.evaluate(()=>document.getElementById('sheetStatement').classList.contains('hx1-pop')))await p.click('#sheetStatement .hx1-pop-x');else await p.click('#efCancel');
  await p.waitForTimeout(500);ok(await p.evaluate(()=>document.getElementById('efCancel').hidden&&!document.querySelector('#livePreview tr.hx1-ie-on')),'Cancel / Close: nothing changed, the line is not marked any more');
  ok(errs.length===0,'no page errors '+errs.join(' | '));
  console.log(`${BRN} ${W}x${H}: ${passes} passed, ${fails} failed`);
  await b.close();process.exit(fails?1:0);
})();
