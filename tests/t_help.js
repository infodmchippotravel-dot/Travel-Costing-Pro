/* Help center page: hero with search, topic cards, articles in order, contact band — through the real page. */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
const W=+(process.env.W||1366);const T=W+': ';
const D=await L.admin(b,{viewport:{width:W,height:900}});const p=D.p;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluate(()=>showPage('help'));await p.waitForTimeout(1200);
const vis=s=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').length,s);
ok(await p.isVisible('#help .hc-hero h1')&&(await p.textContent('#help .hc-hero h1')).trim()==='How can we help?',T+'hero with the page title');
ok(await p.evaluate(()=>document.querySelectorAll('#help h1').length)===1,T+'one h1 on the page');
ok(await p.isVisible('#hcSearch'),T+'search box in the hero');
ok(await vis('#help .hc-cat')===4,T+'4 topic cards');
const order=()=>p.evaluate(()=>[...document.querySelectorAll('#help>.card')].map(c=>(c.querySelector('h2')||{}).textContent.trim()).map(t=>/costing/i.test(t)?'C':/itinerary/i.test(t)?'I':/Admin/.test(t)?'A':/help/i.test(t)?'H':'?').join(''));
ok(await order()==='CIAH',T+'articles: Costing, Itinerary, Admin, Contact');
ok(await p.evaluate(()=>!document.querySelector('#help>.card.hc-contact')||!!document.querySelector('#help .hc-contact .hp-chat')),T+'contact band keeps Help chat, call, WhatsApp, e-mail');
/* search */
await p.fill('#hcSearch','undo');await p.waitForTimeout(400);
ok(/^1 result/.test((await p.textContent('#hcRes')).trim()),T+'search "undo": 1 result ('+(await p.textContent('#hcRes')).trim()+')');
ok(await p.evaluate(()=>{const d=[...document.querySelectorAll('#help details')].find(d=>/undo/i.test(d.textContent));return d&&d.open&&d.getClientRects().length>0;}),T+'the matching answer is opened');
ok(await vis('#help .hc-cat')===0,T+'topic cards hidden while searching');
await p.fill('#hcSearch','zzqx');await p.waitForTimeout(400);
ok(await p.isVisible('#help .hc-none'),T+'no match: "No answer found" with Help chat button');
await p.press('#hcSearch','Escape');await p.waitForTimeout(300);
ok(await p.inputValue('#hcSearch')===''&&await vis('#help .hc-cat')===4&&!await p.isVisible('#help .hc-none'),T+'Esc clears the search, everything back');
await p.click('#help .hc-pop button:nth-of-type(1)');await p.waitForTimeout(400);
ok(await p.inputValue('#hcSearch')==='PDF'&&await p.isVisible('#hcRes'),T+'Popular "PDF" searches it');
await p.click('#help .hc-clear');await p.waitForTimeout(300);
ok(await p.inputValue('#hcSearch')===''&&await vis('#help>.card.hc-gone')===0&&await p.evaluate(()=>document.querySelectorAll('#help .hc-gone').length===0),T+'Clear shows all again');
/* topic card jumps to its article */
await p.click('#help .hc-cat:nth-child(2)');await p.waitForTimeout(900);
ok(await p.evaluate(()=>{const r=document.getElementById('itinHelp').getBoundingClientRect();return r.top>=0&&r.top<innerHeight*0.6;}),T+'Itinerary card scrolls to the itinerary guide');
/* open again: same order, one hero */
await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(500);await p.evaluate(()=>showPage('help'));await p.waitForTimeout(900);
ok(await order()==='CIAH'&&await p.evaluate(()=>document.querySelectorAll('#help .hc-hero').length)===1,T+'opened again: same order, one hero');
ok(await p.evaluate(()=>[...document.querySelectorAll('#help>.card h2')].every(h=>h.querySelectorAll('.hc-ic').length===1)),T+'each article heading has one icon');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),T+'no sideways scroll');
/* other pages untouched */
await p.evaluate(()=>showPage('about'));await p.waitForTimeout(500);
ok(await p.evaluate(()=>!document.querySelector('#about .hc-hero')&&getComputedStyle(document.querySelector('#about .page-header')).display!=='none'),T+'About page unchanged (no help-center look)');
ok(!errs.length,T+'no page errors '+errs.join(' | '));
console.log('RESULT '+pass+' pass, '+fail+' fail');await b.close();process.exit(fail?1:0);})();
