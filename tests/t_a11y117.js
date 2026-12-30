/* Build 117 (audit Part 14, accessibility): axe-core finds nothing on the first page, the log-in box and 7 pages (laptop light +
   dark, phone); dark selected tabs readable (>= 4.5:1, also in another theme); "Back to top" takes no cursor while invisible;
   the top bar behind the first page is hidden from screen readers and works again after log-in; parts that scroll by
   themselves can take the cursor and scroll with the arrow keys. VP=phone runs the phone part only. */
const L=require('./lib.js');const fb=require('./fbmock');const PW=require('playwright');
const AX=require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await L.chromium.launch();let ok=0,bad=0;const t=(n,c,x)=>{if(c){ok++;console.log('PASS '+n);}else{bad++;console.log('FAIL '+n+' '+(x||''));}};
const axe=async(p,name)=>{await p.addScriptTag({content:AX});const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']},resultTypes:['violations']})).violations.map(x=>x.id+'x'+x.nodes.length+' '+x.nodes[0].target.join(' ')));t('axe: no problems on '+name,!v.length,v.join(' ; '));};
const ratio=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return -1;const rgb=c=>(c.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
 const lum=a=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(a[0])+0.7152*f(a[1])+0.0722*f(a[2]);};
 const cs=getComputedStyle(e),x=lum(rgb(cs.color)),y=lum(rgb(cs.backgroundColor));return Math.round(((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05))*100)/100;},sel);
const PHONE=process.env.VP==='phone';
if(!PHONE){
 /* laptop: first page + log-in box */
 const D=await L.fresh(b,{viewport:{width:1366,height:900}});const p=D.p;await p.waitForTimeout(1500);
 await axe(p,'first page (laptop)');
 t('first page: website top bar behind is hidden (inert)',await p.evaluate(()=>document.querySelector('header.topbar').inert===true));
 t('first page: tour cards have no wrong list roles',await p.evaluate(()=>!document.querySelector('.hp-acc [role=listitem]')));
 await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');x.click();});await p.waitForTimeout(1000);
 await axe(p,'log-in box (laptop)');
 await p.setViewportSize({width:1366,height:657});await p.waitForTimeout(800);
 const side=await p.evaluate(()=>{const s=document.querySelector('#loginGate .lg-side');return {tab:s.getAttribute('tabindex'),sc:s.scrollHeight>s.clientHeight};});
 t('log-in photo side scrolls on a short screen and can take the cursor',side.sc&&side.tab==='0',JSON.stringify(side));
 await p.focus('#loginGate .lg-side');await p.keyboard.press('PageDown');await p.waitForTimeout(500);
 t('log-in photo side scrolls with the keyboard',await p.evaluate(()=>document.querySelector('#loginGate .lg-side').scrollTop>0));
 t('focus ring on the photo side',await p.evaluate(()=>{const c=getComputedStyle(document.querySelector('#loginGate .lg-side'));return c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>=2;}));
 await p.setViewportSize({width:1366,height:900});await p.waitForTimeout(500);
 await p.keyboard.press('Escape');await p.waitForTimeout(600);
 const lg=await L.adminLogin(p);t('admin log-in works',!!lg.key,JSON.stringify(lg));
 t('after log-in: top bar works again (not inert)',await p.evaluate(()=>document.querySelector('header.topbar').inert===false));
 await p.locator(`[onclick^="showPage('rates'"]`).filter({visible:true}).first().click();await p.waitForTimeout(900);
 t('after log-in: menu click opens Saved Rates',await p.evaluate(()=>document.querySelector('.page.active').id==='rates'));
 /* Back to top */
 await p.evaluate(()=>{showPage('help');scrollTo(0,0);});await p.waitForTimeout(1200);
 const bt0=await p.evaluate(()=>{const b=document.querySelector('.sfx-top');return {inert:b.inert,op:getComputedStyle(b).opacity};});
 t('page top: invisible "Back to top" cannot take the cursor',bt0.inert===true&&bt0.op==='0',JSON.stringify(bt0));
 await p.evaluate(()=>scrollTo(0,1400));await p.waitForTimeout(1200);
 const bt1=await p.evaluate(()=>{const b=document.querySelector('.sfx-top');b.focus();return {inert:b.inert,show:b.classList.contains('show'),dodge:b.classList.contains('sfx-dodge'),f:document.activeElement===b};});
 t('scrolled: "Back to top" visible and takes the cursor',!bt1.inert&&bt1.show&&!bt1.dodge&&bt1.f,JSON.stringify(bt1));
 await p.keyboard.press('Enter');await p.waitForTimeout(1600);
 const bt2=await p.evaluate(()=>({y:scrollY,a:document.activeElement.tagName,inert:document.querySelector('.sfx-top').inert}));
 t('Enter on "Back to top": page at the top, cursor on the page (not lost)',bt2.y<5&&/^(H1|MAIN)$/.test(bt2.a)&&bt2.inert,JSON.stringify(bt2));
 for(const pg of ['home','dashboard','mylists','rates','help','about','settings']){await p.evaluate(x=>showPage(x),pg);await p.waitForTimeout(1300);await axe(p,pg+' (laptop light)');}
 /* Settings file buttons: ring on the label */
 await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(800);
 t('Settings "Restore Backup": keyboard cursor shows a ring',await p.evaluate(()=>{const i=[...document.querySelectorAll('#settings .file-btn input[type=file]')][0];i.focus();const c=getComputedStyle(i.closest('.file-btn'));return document.activeElement===i&&c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>=2;}));
 await D.ctx.close();
 /* dark mode: selected tabs readable, also in another theme */
 for(const th of ['hippo','#1d4e89']){
  const E=await L.fresh(b,{viewport:{width:1366,height:900},colorScheme:'dark'});const e=E.p;await L.adminLogin(e);
  await e.evaluate(()=>{if(!document.body.classList.contains('dark')&&typeof toggleTheme==='function')toggleTheme();});
  if(th!=='hippo')await e.evaluate(c=>window.hxTheme&&hxTheme.choose(c),th);await e.waitForTimeout(800);
  t('dark mode on ('+th+')',await e.evaluate(()=>document.body.classList.contains('dark')));
  for(const [pg,sel] of [['rates','#ratesTab-tr'],['mylists','#mylists .ml-jump button[aria-pressed="true"]'],['settings','#settings>.pg-jump button.is-on']]){
   await e.evaluate(x=>showPage(x),pg);await e.waitForTimeout(1000);const r=await ratio(e,sel);t('dark '+th+': selected tab on '+pg+' readable (>= 4.5:1)',r>=4.5,'ratio '+r);}
  if(th==='hippo')for(const pg of ['home','dashboard','mylists','rates','settings']){await e.evaluate(x=>showPage(x),pg);await e.waitForTimeout(1200);await axe(e,pg+' (laptop dark)');}
  await E.ctx.close();}
 /* light mode selected tab unchanged (white on green) */
 {const E=await L.admin(b,{viewport:{width:1366,height:900}});await E.p.evaluate(()=>{if(document.body.classList.contains('dark')&&typeof toggleTheme==='function')toggleTheme();if(window.hxTheme)hxTheme.choose('#174c3c');showPage('rates');});await E.p.waitForTimeout(900);
  t('light mode: selected tab unchanged (white on Hippo green)',await E.p.evaluate(()=>{const c=getComputedStyle(document.getElementById('ratesTab-tr'));return c.color==='rgb(255, 255, 255)'&&c.backgroundColor==='rgb(23, 76, 60)';}));await E.ctx.close();}
}
/* phone */
{const D=await L.fresh(b,{...PW.devices['Pixel 5']});const p=D.p;await p.waitForTimeout(1500);
 await axe(p,'first page (phone)');
 for(const s of ['.hx-exp-grid','.hp-pk-grid']){const r=await p.evaluate(q=>{const g=document.querySelector('#landing '+q);return {tab:g.getAttribute('tabindex'),lab:g.getAttribute('aria-label'),sc:g.scrollWidth>g.clientWidth};},s);
  t('phone '+s+': scrolls sideways and can take the cursor, with a name',r.sc&&r.tab==='0'&&!!r.lab,JSON.stringify(r));}
 await p.focus('#landing .hx-exp-grid');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.waitForTimeout(700);
 t('phone trips row scrolls with the arrow keys',await p.evaluate(()=>document.querySelector('#landing .hx-exp-grid').scrollLeft>0));
 await p.evaluate(()=>{const x=document.querySelector('[data-ld-open="login"]');x.click();});await p.waitForTimeout(1000);await axe(p,'log-in box (phone)');
 const lg=await L.adminLogin(p);t('phone admin log-in works',!!lg.key);
 for(const pg of ['home','dashboard','mylists','rates','settings']){await p.evaluate(x=>showPage(x),pg);await p.waitForTimeout(1300);await axe(p,pg+' (phone)');}
 await D.ctx.close();}
console.log(bad?'FAILED '+bad+' of '+(ok+bad):'ALL '+ok+' PASS');await b.close();process.exit(bad?1:0);})();
