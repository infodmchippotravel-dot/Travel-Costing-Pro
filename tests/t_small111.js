/* Build 111 (audit Part 4 small fixes): help explains Copy / Sort / Travel date / "ask the admin"; per person written like the
   totals (no forced .00); phone shown as +91 XXXXX XXXXX also when an old saved value is 0XXXXXXXXXX (saved value not changed). */
const L=require('./lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
(async()=>{const b=await L.chromium.launch();const W=+process.env.W||1366,H=+process.env.H||900;
const D=await L.admin(b,{viewport:{width:W,height:H}});const p=D.p;
const foot=await p.evaluate(()=>{const f=document.querySelector('.sitefooter .foot-info');return f?f.innerText:'';});
ok(/\+91 63506 06267/.test(foot.replace(/\u00a0/g,' '))&&!/063506/.test(foot),'footer phone +91 63506 06267 ('+foot.replace(/\s+/g,' ').slice(0,120)+')');
const all=await p.evaluate(()=>document.body.innerHTML);ok(!/063506/.test(all),'no 063506 left anywhere on the page');
await p.evaluate(()=>{companyPhone.value='063506 06267';updateSettings();});
ok(await p.evaluate(()=>document.getElementById('footPhone').textContent==='+91 63506 06267'&&companyPhone.value==='063506 06267'),'old saved 063506 06267 is SHOWN as +91 63506 06267, saved value unchanged');
ok(await p.evaluate(()=>hxPhoneShow('+66 62 759 0981')==='+66 62 759 0981'&&hxPhoneShow('98290 77777')==='98290 77777'&&hxPhoneShow('')===''),'other numbers shown as typed');
await p.evaluate(()=>{companyPhone.value='+91 63506 06267';updateSettings();});
await p.evaluate(()=>showPage('help'));await p.waitForTimeout(900);
const help=await p.evaluate(()=>document.getElementById('help').textContent);
ok(/📋 Copy/.test(help)&&/How do I make a new costing like an old one\?/.test(help),'help: Copy question');
ok(/The item I need is not in the list/.test(help),'help: item not in the list question');
ok(await p.evaluate(()=>{const d=[...document.querySelectorAll('#help details')].find(x=>/like an old one/.test(x.textContent));if(!d)return false;d.open=true;return /new number/.test(d.innerText)&&/not changed/.test(d.innerText);}),'help: Copy answer says new number + old not changed');
ok(/Sort/.test(help)&&/Travel date/.test(help),'help: Sort + Travel date explained');
await L.newCosting(p,'PP Test');await p.waitForTimeout(500);
const pp=await p.evaluate(()=>(document.getElementById('sheetPerPerson')||{}).textContent||'');
ok(/^Adult 0 /.test(pp),'empty costing per person "Adult 0 …" not 0.00 ('+pp+')');
ok(await p.evaluate(()=>hxMoney(1500)==='1,500'&&hxMoney(0.3)==='0.30'&&hxMoney(1234.567)==='1,234.57'&&!/0\.00/.test(((document.getElementById('lpsFootPP')||{}).textContent||'')+((document.getElementById('per')||{}).textContent||''))),'per person formatter 1,500 / 0.30 / 1,234.57, no 0.00 in quotation foot / Price details');
ok(await p.evaluate(()=>{const v=(document.getElementById('siteVersion')||{}).textContent||'';const m=/-(\d+)$/.exec(window.SITE_BUILD);return m&&v.indexOf('('+(+m[1])+')')>0&&!/\(68\)/.test(v);}),'footer version follows SITE_BUILD ('+await p.evaluate(()=>(document.getElementById('siteVersion')||{}).textContent)+')');
ok(await p.evaluate(()=>{const h=document.body.innerHTML;const l=document.querySelector('#landing .ld-lead');return !/platform that helps/.test(h)&&l&&/own website/.test(l.textContent)&&/our own tool/.test(document.getElementById('aboutNormalView').textContent);}),'landing + About say: our own tool (no "platform for travel agents")');
ok(D.errs.length===0,'no page errors '+JSON.stringify(D.errs));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})().catch(e=>{console.log('FAIL script error '+e.message.slice(0,200));process.exit(1);});
