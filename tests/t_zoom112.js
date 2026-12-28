// build 112: on touch screens (iPhone / iPad / phone) every type-in box has letters of at least 16px,
// so iPhone Safari does not zoom the page when a box is tapped. Laptops (mouse) keep their old sizes.
// W= H= choose the screen; TOUCH=0 runs the laptop check.
const L=require('./lib.js');
const W=+(process.env.W||390),H=+(process.env.H||844),TOUCH=process.env.TOUCH!=='0';
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m)}else{fail++;console.log('FAIL '+m)}};
const SEL='input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]),select,textarea';
async function small(ctx){return ctx.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>{const b=e.getBoundingClientRect();if(b.width<2||b.height<2)return false;if(e.closest('[hidden],[inert]'))return false;return parseFloat(getComputedStyle(e).fontSize)<16;}).map(e=>(e.id||e.name||e.className)+':'+getComputedStyle(e).fontSize),SEL);}
(async()=>{const b=await L.chromium.launch();
 const opt=TOUCH?{viewport:{width:W,height:H},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:W,height:H}};
 // logged out: log-in, sign-up and admin boxes
 const O=await L.fresh(b,opt);let q=O.p;await q.waitForTimeout(1500);
 const mm=await q.evaluate(()=>matchMedia('(hover:none) and (pointer:coarse)').matches);
 ok(mm===TOUCH,'touch screen detected = '+TOUCH);
 for(const m of ['login','signup']){await q.evaluate(m=>{const x=document.querySelector('[data-ld-open="'+m+'"]');if(x)x.click();},m);await q.waitForTimeout(800);
   const s=await small(q);if(TOUCH)ok(s.length===0,m+' boxes >= 16px '+s.slice(0,4).join(' '));}
 await O.ctx.close();
 const D=await L.admin(b,opt);const p=D.p;await p.waitForTimeout(1500);
 const bad=new Set();
 for(const id of ['home','dashboard','transfers','services','pdf','mylists','settings','help','about']){await p.evaluate(i=>{showPage(i);scrollTo(0,0)},id);await p.waitForTimeout(500);(await small(p)).forEach(x=>bad.add(id+'/'+x));}
 await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(600);
 for(const c of ['transfer','sic','ticket','hotel','other','meal','ctransfer','cservice']){await p.evaluate(c=>{const x=[...document.querySelectorAll('[data-cat="'+c+'"]')].find(e=>e.offsetParent);if(x)x.click();},c);await p.waitForTimeout(600);(await small(p)).forEach(x=>bad.add(c+'/'+x));}
 if(TOUCH)ok(bad.size===0,'every box on every page and costing form >= 16px '+[...bad].slice(0,5).join(' '));
 else ok(bad.size>0,'laptop: boxes keep their own smaller letters (rule not used) e.g. '+[...bad].slice(0,2).join(' '));
 // a tap on the client name box works and the typed text stays
 await p.evaluate(()=>{showPage('dashboard');scrollTo(0,0)});await p.waitForTimeout(600);
 const pn=p.locator('#personName');if(TOUCH)await pn.tap();else await pn.click();await pn.fill('Zoom Test');
 ok(await pn.inputValue()==='Zoom Test','client name can be typed');
 // itinerary frame
 await p.evaluate(()=>showPage('itinerary'));await p.waitForTimeout(2500);
 const f=p.frames().find(x=>/itinerary/.test(x.url()));ok(!!f,'itinerary frame found');
 if(f){const s=await small(f);if(TOUCH)ok(s.length===0,'itinerary boxes >= 16px '+s.slice(0,4).join(' '));else ok(true,'itinerary (laptop) not checked for size');}
 ok(D.errs.length===0,'no page errors '+D.errs.slice(0,2).join(' | '));
 await D.ctx.close();await b.close();
 console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
