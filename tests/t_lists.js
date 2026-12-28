// Lists in one place, one line each, newest on top; file names; margin before download. Prints OK/BAD lines.
const L=require('./lib');
const want=(l,ok,info)=>console.log((ok?'OK  ':'BAD ')+l+(ok?'':'  '+(info||'')));
(async()=>{const b=await L.chromium.launch();
for(const vp of [[1920,1080],[1536,864],[1366,900],[1024,768],[390,844]]){
 const D=await L.admin(b,{viewport:{width:vp[0],height:vp[1]},acceptDownloads:true});const p=D.p;const W=' @'+vp[0];
 for(const n of ['Ramesh Gupta','Anita Shah','Mohit Verma'])await L.newCosting(p,n);
 // a saved itinerary (as the itinerary maker stores it)
 await p.evaluate(()=>{const k=localStorage.getItem('travelCurrentUserKey');const mk=(id,no,c,st,cr)=>({id,no,client:c,start:st,adults:2,kids:0,days:[{title:'Arrival'},{title:'Tour'},{title:'Departure'}],created:cr,updated:cr,createdBy:{key:k,name:'Admin',role:'admin'}});
  localStorage.setItem('tv.saved.v1',JSON.stringify([mk('v1','HT-0001','old client','2027-01-05','2026-11-01T10:00:00Z'),mk('v2','HT-0002','new client','2027-02-05',new Date(Date.now()-2*86400000).toISOString())]));});
 // My Costing & Itinerary
 await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(800);
 /* both lists on screen for the layout checks (normally one tab at a time) */
 await p.evaluate(()=>{document.getElementById('mlCostCol').hidden=false;document.getElementById('mlItinCol').hidden=false;});
 const ml=await p.evaluate(()=>({c:[...document.querySelectorAll('#mlCostList .ml-row')].map(r=>[r.querySelector('.cost-no').textContent,Math.round(r.getBoundingClientRect().height)]),
   i:[...document.querySelectorAll('#mlItinList .ml-row')].map(r=>[r.querySelector('.cost-no').textContent,Math.round(r.getBoundingClientRect().height)])}));
 want('costings newest on top'+W,ml.c.map(x=>+x[0].slice(5)).every((n,i,a)=>!i||a[i-1]>n),JSON.stringify(ml.c));
 const box=await p.evaluate(()=>{const bad=[];document.querySelectorAll('#mylists .ml-row').forEach(row=>{const rr=row.getBoundingClientRect(),cr=row.closest('.ml-col').getBoundingClientRect();if(rr.right>cr.right+1||rr.left<cr.left-1)bad.push('row outside card');row.querySelectorAll('button,.ml-nm').forEach(x=>{const xr=x.getBoundingClientRect();if(xr.right>rr.right+1||xr.left<rr.left-1)bad.push('outside: '+x.textContent.trim());});const nm=row.querySelector('.ml-nm');if(nm&&nm.scrollWidth>nm.clientWidth+1)bad.push('name cut: '+nm.textContent);});return [...new Set(bad)];});
 want('nothing outside the box, names in full'+W,box.length===0,JSON.stringify(box));
 const lab=await p.evaluate(()=>{const c=[...document.querySelectorAll('#mlCostList .ml-row')][0],i=[...document.querySelectorAll('#mlItinList .ml-row')][0];return [c&&[...c.querySelectorAll('.ml-acts button')].map(b=>b.textContent.replace(/[^A-Za-z /]/g,'').trim()).join('|'),i&&[...i.querySelectorAll('.ml-acts button')].map(b=>b.textContent.replace(/[^A-Za-z /]/g,'').trim()).join('|')];});
 want('costing buttons have names'+W,lab[0]==='Open / Edit|Print / PDF|Create Itinerary|Word file|Copy|Delete',lab[0]);
 want('itineraries newest on top'+W,ml.i.map(x=>x[0]).join()==='HT-0002,HT-0001',JSON.stringify(ml.i));
 want('itinerary buttons have names'+W,lab[1]==='Open / Edit|Print / PDF|Copy|Delete',lab[1]);
 if(vp[0]>=1280)want('one row per costing on a laptop'+W,await p.evaluate(()=>[...document.querySelectorAll('#mlCostList .ml-row,#mlItinList .ml-row')].every(r=>r.getBoundingClientRect().height<75)));
 want('created date shown'+W,await p.evaluate(()=>/Created /.test(document.querySelector('#mlCostList .c-sub').textContent)&&/Created /.test(document.querySelector('#mlItinList .c-sub').textContent)));
 const ov=await p.evaluate(()=>[...document.querySelectorAll('#mylists')].length&&document.documentElement.scrollWidth<=innerWidth+1);want('no sideways scroll on My lists'+W,ov);
 // Overview: newest on top
 await p.evaluate(()=>showPage('home'));await p.waitForTimeout(700);
 const hv=await p.evaluate(()=>[...document.querySelectorAll('#homeRecent tr')].map(r=>(r.textContent.match(/COST-\d{3}/)||[''])[0]).join());
 want('overview newest on top'+W,hv.split(',').map(x=>+x.slice(5)).every((n,i,a)=>!i||a[i-1]>n),hv);
 // costing page: no saved list, drafts only
 await p.evaluate(()=>{showPage('dashboard');if(window.resetNewEntry)resetNewEntry();});await p.waitForTimeout(600);
 const cp=await p.evaluate(()=>({savedHere:!!document.querySelector('#dashboard #savedCostings'),shown:!!(document.getElementById('sheetSaved')&&document.getElementById('sheetSaved').offsetParent)}));
 want('costing page: saved list gone'+W,!cp.savedHere,JSON.stringify(cp));
 want('costing page: nothing under it without drafts'+W,!cp.shown,JSON.stringify(cp));
 await p.fill('#personName','Draft Person');await p.dispatchEvent('#personName','input');await p.evaluate(()=>{services.push({type:'Transfer',name:'X',date:'2027-01-01',price:5,sheet:true});calculate();});await p.waitForTimeout(2500);
 await p.evaluate(()=>{if(window.renderCostingDrafts)renderCostingDrafts();});await p.waitForTimeout(300);
 if(await p.evaluate(()=>document.documentElement.classList.contains('hx1'))){await p.click('#hx1Drafts');await p.waitForTimeout(300);}   /* one-screen: drafts open from the Drafts button */
 const dr=await p.evaluate(()=>{const s=document.getElementById('sheetSaved');const rows=[...document.querySelectorAll('#dashboard #draftCostings .draft-row')];return {shown:!!(s&&(s.offsetParent||(getComputedStyle(s).position==='fixed'&&s.getClientRects().length))),n:rows.length,h:rows.map(r=>Math.round(r.getBoundingClientRect().height))};});
 want('costing page: drafts show, one line'+W,dr.shown&&dr.n>=1&&dr.h.every(h=>h<=80),JSON.stringify(dr));
 await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(600);
 want('My Costing & Itinerary: no drafts there'+W,await p.evaluate(()=>!document.querySelector('#mylists .is-draft')&&document.getElementById('mlCostDrafts').innerHTML===''&&document.getElementById('mlItinDraft').innerHTML===''));
 await p.evaluate(()=>showPage('dashboard'));await p.waitForTimeout(400);
 // margin: Print / PDF blocked until filled in
 await p.evaluate(()=>{window.__prints=0;window.print=function(){window.__prints++;};});
 await p.evaluate(()=>showPage('pdf'));await p.waitForTimeout(600);
 await p.evaluate(()=>savePDF());await p.waitForTimeout(1200);
 want('no margin: no PDF'+W,await p.evaluate(()=>window.__prints)===0);
 let dl=null;p.once('download',d=>dl=d);await p.evaluate(()=>saveWORD());await p.waitForTimeout(900);
 want('no margin: no Word'+W,!dl);
 await p.fill('#marginAmount','0');await p.waitForTimeout(200);
 const title=await p.evaluate(()=>{document.getElementById('travelDate').value='2027-01-10';let t='';addEventListener('beforeprint',()=>{t=document.title},{once:true});window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'));return t;});
 want('PDF name = client + travel date'+W,title==='Draft Person - 10 Jan 2027 - Costing',title);
 await p.evaluate(()=>savePDF());await p.waitForTimeout(1500);
 want('margin 0 typed: PDF works'+W,await p.evaluate(()=>window.__prints)===1);
 dl=null;const dP=p.waitForEvent('download',{timeout:5000}).catch(()=>null);await p.evaluate(()=>saveWORD());const d2=await dP;
 want('Word name = client + travel date'+W,d2&&d2.suggestedFilename()==='Draft Person - 10 Jan 2027 - Costing.docx',d2&&d2.suggestedFilename());
 // itinerary page: the list is away; My lists buttons work
 await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(3500);
 let f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
 want('itinerary page: list away'+W,await f.evaluate(()=>!document.getElementById('s-list').offsetParent));
 await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(600);
 await p.evaluate(()=>document.querySelector('[data-ml-oldv]').click());await p.waitForTimeout(1500);
 f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
 want('old PDF vouchers open here in My Costing & Itinerary'+W,await p.evaluate(()=>document.querySelector('.page.active').id==='mylists'&&!document.getElementById('mlOldList').hidden)&&await f.evaluate(()=>!document.getElementById('s-list').offsetParent));
 await p.evaluate(()=>document.querySelector('[data-ml-oldv]').click());await p.waitForTimeout(300);
 want('old PDF vouchers close again'+W,await p.evaluate(()=>document.getElementById('mlOldList').hidden));
 // copy
 await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(500);
 await p.evaluate(()=>{const r=document.querySelector('#mlItinList [data-ml-vact="copy"][data-vid="v2"]');r.click();});await p.waitForTimeout(1500);
 want('copy opens the maker with a copy'+W,await f.evaluate(()=>/\(copy\)/.test(JSON.stringify(window.tvBar&&tvBar.state?tvBar.state():'')+document.body.innerText.slice(0,3000)))||await f.evaluate(()=>[...document.querySelectorAll('input')].some(i=>/\(copy\)/i.test(i.value))));
 // delete
 await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelector('#mlItinList [data-ml-vact="del"][data-vid="v1"]').click());await p.waitForTimeout(800);
 const left=await p.evaluate(()=>JSON.parse(localStorage.getItem('tv.saved.v1')).map(v=>v.id).join());
 want('delete removes only that itinerary'+W,left==='v2',left);
 want('no page errors'+W,D.errs.length===0,JSON.stringify(D.errs));
 console.log('dialogs'+W,JSON.stringify(D.dl));
 await D.ctx.close();
}
await b.close();})();
