// Old itineraries / old PDF vouchers are only in My Costing & Itinerary, never on the Create Itinerary page. Prints OK/BAD lines.
const L=require('./lib');
const want=(l,ok,info)=>console.log((ok?'OK  ':'BAD ')+l+(ok?'':'  '+(info||'')));
(async()=>{const b=await L.chromium.launch();
for(const vp of [[1536,864],[390,844]]){const W=' @'+vp[0];
 const D=await L.admin(b,{viewport:{width:vp[0],height:vp[1]}});const p=D.p;
 await p.evaluate(()=>{const k=localStorage.getItem('travelCurrentUserKey');const mk=(id,no,c,cr)=>({id,no,client:c,start:'2027-01-05',adults:2,kids:0,days:[{title:'A'},{title:'B'}],created:cr,updated:cr,createdBy:{key:k,name:'Admin',role:'admin'}});
  localStorage.setItem('tv.saved.v1',JSON.stringify([mk('a','HT-0001','old one','2026-11-01T10:00:00Z')]));});
 await p.evaluate(()=>showPage('itinerary',document.getElementById('navItinerary')));await p.waitForTimeout(4000);
 const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));
 await f.evaluate(()=>{IMPORTS.vouchers=[{file:'Added/rahul.pdf',guest:'RAHUL SHARMA X 2',month:'Added Dec 2026',cities:['Pattaya','Bangkok'],days:[{date:'10-Apr-26',title:'Arrival'},{date:'11-Apr-26',title:'Coral Island'},{date:'12-Apr-26',title:'Departure'}]}];mergeData();});
 want('Create Itinerary page: no list of old itineraries'+W,await f.evaluate(()=>!document.getElementById('s-list').offsetParent));
 await f.evaluate(()=>{ACT.save&&0;goPage('saved');});await p.waitForTimeout(1500);
 want('"saved" inside the maker opens My Costing & Itinerary'+W,await p.evaluate(()=>document.querySelector('.page.active').id==='mylists')&&await f.evaluate(()=>!document.getElementById('s-list').offsetParent));
 const o=await p.evaluate(()=>({shown:!document.getElementById('mlOld').hidden,rows:[...document.querySelectorAll('#mlOldList .ml-row')].map(r=>r.innerText.replace(/\s+/g,' '))}));
 want('old PDF vouchers listed in My Costing & Itinerary'+W,o.shown&&o.rows.length===1&&/RAHUL SHARMA/.test(o.rows[0])&&/02N \/ 03D/.test(o.rows[0]),JSON.stringify(o));
 await p.evaluate(()=>document.querySelector('#mlOldList [data-ml-olda="useOld"]').click());await p.waitForTimeout(1500);
 want('Open an old voucher works'+W,await p.evaluate(()=>document.querySelector('.page.active').id==='itinerary')&&await f.evaluate(()=>/RAHUL SHARMA/.test(document.getElementById('cn').value)));
 await p.evaluate(()=>showPage('mylists'));await p.waitForTimeout(500);
 await p.evaluate(()=>{window.__msgs=[];const o=window.showToast;window.showToast=function(m){window.__msgs.push(String(m));return o.apply(this,arguments);};});
 await p.setInputFiles('#mlPdfIn',{name:'x.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF')});
 await p.waitForTimeout(6000);
 const m=await p.evaluate(()=>window.__msgs.join(' // '));
 want('Add PDF vouchers from My Costing & Itinerary reads the PDF and says so'+W,/Reading PDF 1 of 1/.test(m)&&/vouchers? added/.test(m),m);
 want('no page errors'+W,D.errs.length===0,JSON.stringify(D.errs));
 await D.ctx.close();}
await b.close();})();
