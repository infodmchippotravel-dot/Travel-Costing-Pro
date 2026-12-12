/* Costing workspace: screens 1000px+ = builder on the left + live preview on the RIGHT (always visible, never below), items list with ✏️ ⧉ 🗑️ on the left;
   header shows number, Draft/Saved and auto-save; Preview button; no overflow; phones/tablets = one column + preview card */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
for(const [w,hh] of [[1920,1080],[1536,864],[1366,768],[1280,800],[1024,768],[768,1024],[390,844],[360,740]]){
 for(const dark of [false,true]){
 const T=w+(dark?' dark':'')+': ';
 const D=await L.admin(b,{viewport:{width:w,height:hh}});const p=D.p;
 if(dark)await p.evaluate(()=>{localStorage.setItem('travelTheme','dark');if(window.loadTheme)loadTheme();});
 await L.newCosting(p,'');
 await p.evaluate(()=>{const s=(id,v)=>{const f=document.getElementById(id);f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));};s('personName','Layout Test');s('travelDate','2027-03-01');
  services.push({name:'Airport - Hotel',type:'Transfer',customKind:'transfer',perPerson:true,custom:true,adultPrice:400,adultQty:1,childPrice:0,childQty:0,price:400,date:'2027-03-01',sheet:true});calculate();});
 await p.evaluate(()=>document.querySelectorAll('[class*=sfx]').forEach(e=>e.classList.add('sfx-in')));await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const g=e=>{const x=typeof e==='string'?document.querySelector(e):e;if(!x)return null;const b=x.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(x).visibility!=='hidden'?{l:b.left,r:b.right,t:b.top,w:b.width}:null;};
  return {main:g('.lr-main'),side:g('#lpSide'),card:g('#lpCard'),lp:g('#livePreview'),dup:(document.documentElement.classList.contains('hx1')?g('#livePreview [data-hx1-dup]'):null)||g('#stmtBody [data-st-dup]')||g('#dpDays [data-st-dup]'),hx1:document.documentElement.classList.contains('hx1'),
   lpIn:(document.getElementById('livePreview')||{}).parentElement&&document.getElementById('livePreview').parentElement.id,
   no:(document.getElementById('cwNo')||{}).textContent,st:(document.getElementById('cwState')||{}).textContent,sv:(document.getElementById('cwSave')||{}).textContent,
   prev:g('#cwPrevBtn'),print:g('#sheetPreviewBtn'),tabs:g('.lr-tabs'),over:document.documentElement.scrollWidth>innerWidth+1,
   previews:document.querySelectorAll('#livePreview').length,fld:document.getElementById('costingNumberField').value};});
 if(w>=1000){
  ok(r.main&&r.side&&r.side.l>=r.main.r-1,T+'two columns: builder left, preview right');
  const share=r.side&&r.main?r.side.w/(r.side.w+r.main.w):0;ok(share>0.5&&share<0.6,T+'preview gets about 55% ('+Math.round(share*100)+'%)');
  ok(r.lp&&r.lpIn==='lpsBody',T+'live preview shown in the right column without pressing anything');
  ok(!r.tabs&&!r.card,T+'no Items/Preview tabs and no second preview card');
  const one=await p.evaluate(()=>document.documentElement.classList.contains('hx1'));
  if(one)ok(r.dup&&r.side&&r.dup.l>=r.side.l-1,T+'one-screen: ✎ ⧉ 🗑 sit on the quotation lines on the right');
  else ok(r.dup&&r.side&&r.dup.l>=r.side.l-1,T+'Costing details (✏️ ⧉ 🗑️) are on the right, above the quotation');
  await p.evaluate(()=>document.getElementById('sheetTotals').scrollIntoView({block:'end'}));await p.waitForTimeout(500);
  const sticky=await p.evaluate(()=>{const b=document.getElementById('lpSide').getBoundingClientRect();return b.top>=0&&b.top<innerHeight&&b.bottom>0;});
  ok(sticky,T+'preview stays in sight when scrolled down to Price details');
 }else{
  ok(!r.side,T+'one column (no side panel)');
  ok(!r.card&&r.lpIn==='lpCard'&&await p.isVisible('#cwTabEd')&&await p.isVisible('#cwTabPv'),T+'two tabs: Costing editor | Live preview (editor shown first)');
  if(r.prev){await p.click('#cwPrevBtn');await p.waitForTimeout(800);ok(await p.evaluate(()=>{const c=document.getElementById('lpCard');return c.open&&c.getClientRects().length>0&&!document.getElementById('detailsCard').getClientRects().length;}),T+'Preview button opens the Live preview tab');}
  else ok(false,T+'Preview button visible');
 }
 ok(r.previews===1,T+'exactly one live preview');
 if(r.hx1)ok(!r.prev&&r.print,T+'one-screen: Print / PDF in the top line (the quotation is always on screen, so no Preview button)');
 else ok(r.prev&&r.print,T+'Preview and Print / PDF buttons in the header');
 ok(r.no===r.fld&&/Draft/.test(r.st||''),T+'header: number '+r.no+' · '+r.st);
 ok(/Kept on this device/.test(r.sv||''),T+'header: auto-save note "'+(r.sv||'')+'"');
 ok(!r.over,T+'no sideways scroll');
 ok(D.errs.length===0,T+'no page errors '+D.errs.join(' | '));
 await D.ctx.close();}}
console.log('RESULT '+pass+' pass, '+fail+' fail');await b.close();})();
