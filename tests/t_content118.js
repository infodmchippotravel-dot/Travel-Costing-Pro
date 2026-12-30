/* Build 118 (audit Part 15 fixes, content): wrong texts corrected (transfers are priced per vehicle, hotels have no saved rates),
   names the same everywhere, PDF without "Prepared by Admin", user Settings tells the truth, built-in tours without client names
   and with 12-hour times. W= H= (default 1366x900). */
const L=require('./lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
(async()=>{const b=await L.chromium.launch();const W=+process.env.W||1366,H=+process.env.H||900,ph=W<600;
const vp=ph?{viewport:{width:W,height:H},isMobile:true,hasTouch:true}:{viewport:{width:W,height:H}};
/* logged out: landing + log-in box */
const D0=await L.fresh(b,vp);const p0=D0.p;await p0.waitForTimeout(1500);
const land=await p0.evaluate(()=>document.getElementById('landing')?document.getElementById('landing').innerText:document.body.innerText);
ok(!/It's Free/.test(land)&&/Sign up/.test(land),'landing: "Sign up" button without "It\'s Free"');
ok(/Thailand destinations we cover/.test(land)&&/Popular tours & experiences/.test(land),'landing: headings in the same (sentence) case');
ok(/Everything our team needs/.test(land)&&!/travel agent needs/.test(land),'landing: "our team", not "a travel agent"');
ok(/hotel prices are typed in/.test(land),'landing: Costing Sheet card says hotel prices are typed in');
const side=await p0.evaluate(()=>{const g=document.getElementById('loginGate');return g?g.textContent:''});
ok(/Transfers, tickets, meals and tours are added from your saved rates/.test(side)&&!/tours and hotels are added/.test(side),'log-in side: no "hotels from saved rates"');
ok(/Use your real name and phone number: you need them to log in/.test(side)&&!/Fill in your real details once/.test(side),'sign-up: the hint is not the same sentence twice');
/* tours file */
const tsrc=await p0.evaluate(async()=>(await fetch('assets/itinerary-tours.js?x='+Date.now())).text());const tw={};require('vm').runInNewContext(tsrc,{window:tw});const tours=tw.SLIP_PRESETS;
const js=JSON.stringify(tours);
ok(tours.length===280,'built-in tours: still 280 ('+tours.length+')');
ok(!/Gurwinder|Januka|Khanal/.test(js),'built-in tours: no client names');
const badT=[];tours.forEach(t=>[t.t,...t.it].forEach(l=>{if(/\b(1[3-9]|2[0-3]|00):\d\d ?(am|pm)\b/i.test(l)||/\d:\d\d ?(Am|Pm|AM|PM)\b/.test(l))badT.push(l)}));
ok(badT.length===0,'built-in tours: no "17:30 Pm" (24-hour + pm) and am/pm in small letters ('+badT.length+')');
ok(!/\b(Noong|Noog) Nooch|Nong Noch|Chaophraya|Chophraya|Pharya|\bHaf Day|\bDinne\b|\bBudha\b|Gre et|excluded\.at|\bsunglass\b|\bSic\b/.test(js.replace(/"t":"(Noong Nooch Village \+ Lunch \+ Show|Chao Pharya Dinner Cruise|Nong Noch Village)"/g,'')),'built-in tours: spelling mistakes gone (3 titles kept: a fixed spelling would make them the same as another tour, and the itinerary list would then show only one)');
/* admin */
const D=await L.admin(b,vp);const p=D.p;
await p.evaluate(()=>showPage('rates'));await p.waitForTimeout(900);
const cap=await p.evaluate(()=>[...document.querySelectorAll('caption')].map(c=>c.textContent).join(' | '));
ok(/Transfer Rates: price per vehicle \(Car, SUV, Van\)/.test(cap)&&!/one flat rate per person/.test(cap),'Saved Rates: transfer table says price per vehicle');
await p.evaluate(()=>showPage('transfers'));await p.waitForTimeout(800);
await p.evaluate(()=>{const s=document.getElementById('trSelect');const o=[...s.options].find(o=>o.value!=='');s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(700);
const tp=await p.evaluate(()=>document.getElementById('transfers').innerText);
ok(/price per vehicle/i.test(tp)&&!/old per-vehicle/i.test(tp)&&!/switch it to a flat per-person/.test(tp)&&!/One flat rate per person — adults and children pay the same\n/.test(tp),'Transfers page: per vehicle is not called "old", no hint to switch to per person');
await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(700);
const ml=await p.evaluate(()=>document.getElementById('mylists').innerText);
ok(/Newest first \(highest number on top\)/.test(ml)&&!/9, 8, 7/.test(ml),'My Lists: clear line about the order');
await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(700);
ok(await p.evaluate(()=>document.getElementById('setSub118').textContent)==='Your profile, sounds, company details and backups','admin Settings: full subtitle');
await p.evaluate(()=>showPage('help'));await p.waitForTimeout(900);
ok(/Help centre/i.test(await p.evaluate(()=>document.getElementById('help').innerText))&&!/Help center/i.test(await p.evaluate(()=>document.getElementById('help').innerText)),'Help: "Help centre" (UK spelling like the rest)');
ok(await p.evaluate(()=>[...document.querySelectorAll('.req-legend')].every(e=>/Required/.test(e.textContent)&&!/Must fill/.test(e.textContent))),'"* Required" instead of "* Must fill"');
await p.evaluate(()=>showPage('pdf'));await p.waitForTimeout(1200);
const pdf=await p.evaluate(()=>document.getElementById('pdf').innerText);
ok(!/Prepared by\s*Admin/i.test(pdf),'PDF (admin): no "Prepared by Admin"');
ok(/Valid until/.test(pdf)&&!/Valid Till/.test(pdf),'PDF: "Valid until"');
ok(await p.evaluate(()=>!!document.querySelector('#pdfSign')&&/Authorised Signatory/.test(document.querySelector('#pdfSign').textContent)),'PDF: signature block still there');
/* user */
const D2=await L.fresh(b,vp);const r=await L.signup(D2,'Ravi Kumar','9829077777');const q=D2.p;
ok(!!r.key,'user signed up ('+r.key+')');
await q.evaluate(()=>showPage('settings'));await q.waitForTimeout(800);
const st=await q.evaluate(()=>({sub:document.getElementById('setSub118').textContent,acc:document.getElementById('myAccountDetails').textContent}));
ok(st.sub==='Your profile and sounds','user Settings: subtitle says only what a user has ('+st.sub+')');
ok(/User login \(name \+ phone\)/.test(st.acc)&&/Phone:\s*\+91 98290 77777/.test(st.acc),'user Settings: login type "name + phone", phone written +91 98290 77777 ('+st.acc.replace(/\s+/g,' ').slice(0,160)+')');
await q.evaluate(()=>showPage('pdf'));await q.waitForTimeout(1200);
ok(/Prepared by\s*Ravi Kumar/.test(await q.evaluate(()=>document.getElementById('pdf').innerText)),'PDF (user): "Prepared by Ravi Kumar" stays');
await q.evaluate(()=>showPage('home'));await q.waitForTimeout(800);
ok(/on a costing in My Costing & Itinerary/.test(await q.evaluate(()=>document.getElementById('home').innerText)),'home: empty itinerary line names the menu My Costing & Itinerary');
await b.close();console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);})();
