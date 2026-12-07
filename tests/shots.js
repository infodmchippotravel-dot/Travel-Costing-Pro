// Takes full-page screenshots of every page, both themes, several screen sizes, for one site version.
const L=require('./lib');const fs=require('fs');const OUT=process.env.OUT;fs.mkdirSync(OUT,{recursive:true});
const VPS=(process.env.VPS||'320x640m,390x844m,768x1024m,1366x900,1920x1080').split(',');
const PAGES=['home','dashboard','transfers','services','mylists','rates','settings','help','about','pdf','itinerary'];
const FREEZE='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}canvas,video{visibility:hidden!important}.sfx,.sfx-tall,.ldx{opacity:1!important;transform:none!important}';
(async()=>{const b=await L.chromium.launch();const log=[];
for(const vp of VPS){const [w,h]=vp.replace('m','').split('x').map(Number),m=vp.endsWith('m');
 for(const theme of ['light','dark']){
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,reducedMotion:'reduce'});await ctx.route(/fonts\.googleapis|gstatic|translate\.google/,r=>r.abort());await require('./fbmock')(ctx);
  await ctx.addInitScript(([t,css])=>{try{localStorage.setItem('travelCacheConsent','1');localStorage.setItem('travelTheme',t);}catch(e){}

    document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);});},[theme,FREEZE]);
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
  await p.goto(L.U+'/index.html');await p.waitForTimeout(2500);
  const snap=async n=>{await p.waitForTimeout(250);await p.screenshot({path:`${OUT}/${vp}_${theme}_${n}.png`,fullPage:true,animations:'disabled'});};
  await snap('landing');
  await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');if(x)x.click();});await p.waitForTimeout(900);await snap('login');
  await L.adminLogin(p);
  await p.evaluate(()=>{localStorage.setItem('travelSavedCostings',JSON.stringify([{id:'R1',name:'Rahul Client',costingNumber:'COST-001',pax:2,travelDate:'2026-12-20',services:[],savedAt:1796600000000}]));});
  await p.reload();await p.waitForTimeout(3000);
  for(const pg of PAGES){await p.evaluate(pg=>showPage(pg,pg==='mylists'?document.getElementById('navMyCostings'):pg==='itinerary'?document.getElementById('navItinerary'):undefined),pg);await p.waitForTimeout(pg==='itinerary'?3500:900);
   await p.evaluate(()=>window.scrollTo(0,0));await snap(pg);}
  if(m){await p.evaluate(()=>{showPage('home');window.scrollTo(0,0);});await p.waitForTimeout(600);const t=p.locator('#menuToggle');if(await t.isVisible()){await t.click();await p.waitForTimeout(700);await p.screenshot({path:`${OUT}/${vp}_${theme}_menu.png`,animations:'disabled'});}}
  log.push(vp+' '+theme+' errs '+JSON.stringify(errs));await ctx.close();}}
console.log(log.join('\n'));await b.close();})();
