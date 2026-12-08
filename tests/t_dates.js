// Dates in the costing: a new entry gets the right date, the list stays in date order,
// a changed travel date or hotel stay moves the dates after it. Prints OK/BAD lines.
const L=require('./lib');const want=(l,got,exp)=>console.log((got===exp?'OK  ':'BAD ')+l+(got===exp?'':'  got '+got+'  expected '+exp));(async()=>{const b=await L.chromium.launch();const D=await L.admin(b,{viewport:{width:1366,height:900}});const p=D.p;
await L.newCosting(p,'Date Test');await p.waitForTimeout(500);
await p.fill('#travelDate','2027-01-10');await p.fill('#dashAdults','2');await p.dispatchEvent('#dashAdults','input');await p.dispatchEvent('#dashAdults','change');await p.evaluate(()=>{const n=document.getElementById('sheetNights');if(n){n.value='5';n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));}});
const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#stmtBody tr[data-i]')].map(r=>(r.querySelector('.st-date')||{}).value||'?').join(' '));const EXP={"after all adds": "2027-01-10 2027-01-13 2027-01-10 2027-01-11 2027-01-13 2027-01-14 2027-01-15", "A: statement date of Phi Phi -> 14": "2027-01-10 2027-01-13 2027-01-10 2027-01-13 2027-01-14 2027-01-14 2027-01-15", "B: Edit Krabi 4 island -> 11": "2027-01-10 2027-01-13 2027-01-10 2027-01-11 2027-01-13 2027-01-14 2027-01-15", "C: hotel 1 nights 3 -> 2": "2027-01-10 2027-01-12 2027-01-10 2027-01-11 2027-01-12 2027-01-13 2027-01-14", "D: travel date -> 2027-02-01": "2027-02-01 2027-02-03 2027-02-01 2027-02-02 2027-02-03 2027-02-04 2027-02-05", "E: Krabi hotel +1 day in statement": "2027-02-01 2027-02-04 2027-02-01 2027-02-02 2027-02-03 2027-02-04 2027-02-06"};
const dump=async l=>{if(EXP[l])want(l,await rows(),EXP[l]);};
const cat=async c=>{await p.click(`#dashboard .efc[data-cat=${c}]`);await p.waitForTimeout(350);};
const pick=async t=>{await p.evaluate(t=>{const s=document.getElementById('efPick');const o=[...s.options].find(o=>o.text.includes(t))||s.options[1];s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));},t);await p.waitForTimeout(300);};
const add=async()=>{const d=await p.inputValue('#efDate').catch(()=>'');const n0=await p.evaluate(()=>services.length);await p.click('#efAdd');await p.waitForTimeout(700);const n1=await p.evaluate(()=>services.length);if(n1===n0)console.log('  NOT ADDED. msgs:',await p.evaluate(()=>[...document.querySelectorAll('.toast,#toast,[role=alert],.ef-err,.field-error,.is-invalid')].filter(x=>x.offsetParent).map(x=>(x.id||x.className)+':'+x.textContent.trim().slice(0,100)).join(' | ')));return d;};
// hotels
for(const [h,n] of [['Phuket Hotel A',3],['Krabi Hotel B',2]]){await cat('hotel');
 
 await p.fill('#efName',h).catch(async()=>{await pick(h)});await p.fill('#efNts',String(n));await p.dispatchEvent('#efNts','input');await p.fill('#efHA','2');await p.fill('#efHAR','1000');
 await add();}
await dump('after hotels');
for(const [c,t] of [['transfer','Phuket Airport - Phuket Hotel'],['cservice','Phi Phi Island tour'],['transfer','Phuket Hotel - Krabi Hotel'],['cservice','Krabi 4 island tour'],['transfer','Krabi Hotel - Phuket Airport']]){await cat(c);if(c==='cservice'){await p.fill('#efName',t);await p.dispatchEvent('#efName','input');await p.waitForTimeout(400);}else await pick(t);if(await p.isVisible('#efV_car'))await p.fill('#efV_car','1');if(await p.isVisible('#efA'))await p.fill('#efA','2');if(await p.isVisible('#efRA')&&await p.isEditable('#efRA')&&!(await p.inputValue('#efRA')))await p.fill('#efRA','500');const d=await add();}
await dump('after all adds');

// A: change a line's date straight in the statement (Phi Phi tour 11 -> 14)
await p.evaluate(()=>{const i=services.findIndex(s=>/Phi Phi/.test(s.name));const inp=document.querySelector('#stmtBody tr[data-i="'+i+'"] .st-date');inp.value='2027-01-14';inp.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(800);
await dump('A: statement date of Phi Phi -> 14');
// B: Edit button on one line (Krabi 4 island 14 -> 11)
const i2=await p.evaluate(()=>services.findIndex(s=>/Krabi 4/.test(s.name)));
const eb=await p.evaluate(i=>{const r=document.querySelector('#stmtBody tr[data-i="'+i+'"]');const b=r.querySelector('.st-edit');if(b){b.click();return b.textContent.trim()}return 'no edit btn: '+[...r.querySelectorAll('button')].map(b=>b.textContent.trim()).join('/')},i2);await p.waitForTimeout(600);

await p.fill('#efDate','2027-01-11');await p.click('#efAdd');await p.waitForTimeout(900);
await dump('B: Edit Krabi 4 island -> 11');
// C: change hotel 1 nights by Edit (3 -> 2)
const ih=await p.evaluate(()=>services.findIndex(s=>/Phuket Hotel A/.test(s.name)));
await p.evaluate(i=>{const r=document.querySelector('#stmtBody tr[data-i="'+i+'"]');r.querySelector('.st-edit').click();},ih);await p.waitForTimeout(600);
await p.fill('#efNts','2');await p.dispatchEvent('#efNts','input');await p.click('#efAdd');await p.waitForTimeout(900);
await dump('C: hotel 1 nights 3 -> 2');
// D: change travel date to 1 Feb
await p.click('#travelDate');await p.keyboard.type('02012027',{delay:60});await p.waitForTimeout(1200);await p.keyboard.press('Tab');await p.waitForTimeout(600);
await dump('D: travel date -> 2027-02-01');

// E: hotel 2 moved in the statement +1 (13->14)
await p.evaluate(()=>{const i=services.findIndex(s=>/Krabi Hotel B/.test(s.name));const inp=document.querySelector('#stmtBody tr[data-i="'+i+'"] .st-date');inp.value=services[i].checkIn.replace(/-(\d\d)$/,(m,d)=>'-'+String(+d+1).padStart(2,'0'));inp.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(900);await dump('E: Krabi hotel +1 day in statement');
await L.newCosting(p,'Load Test');await p.waitForTimeout(400);
// a costing "opened" by the website's own code: value set + events dispatched by code (like loading a saved costing)
await p.evaluate(()=>{services.length=0;services.push({type:'Transfer',name:'BKK Airport - Bangkok Hotel',date:'2027-03-01',price:10},{type:'Other Transfer',name:'City tour',date:'2027-03-02',price:10});
 const t=document.getElementById('travelDate');t.value='2027-03-01';['input','change'].forEach(e=>t.dispatchEvent(new Event(e,{bubbles:true})));calculate();});
await p.waitForTimeout(1200);
want('a date set by the website code moves nothing',await p.evaluate(()=>services.map(s=>s.date).join()),'2027-03-01,2027-03-02');
await p.click('#travelDate');await p.keyboard.type('03052027',{delay:60});await p.waitForTimeout(1200);await p.keyboard.press('Tab');await p.waitForTimeout(500);
want('typed travel date moves the dates',await p.evaluate(()=>services.map(s=>s.date).join()),'2027-03-05,2027-03-06');
await p.click('#travelDate');await p.keyboard.type('03052027',{delay:60});await p.waitForTimeout(1200);await p.keyboard.press('Tab');await p.waitForTimeout(500);
want('same date again moves nothing',await p.evaluate(()=>services.map(s=>s.date).join()),'2027-03-05,2027-03-06');
want('no errors',JSON.stringify(D.errs),'[]');
await b.close();})();
