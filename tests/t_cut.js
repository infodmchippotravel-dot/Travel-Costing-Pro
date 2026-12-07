const L=require('./lib');(async()=>{const b=await L.chromium.launch();
for(const [vn,o] of [['320',{viewport:{width:320,height:640},isMobile:true,hasTouch:true}],['390',{...L.devices['iPhone 13']}],['768',{viewport:{width:768,height:1024},isMobile:true,hasTouch:true}],['1366',{viewport:{width:1366,height:900}}]]){
const A=await L.admin(b,o);const p=A.p;
for(const pg of ['home','dashboard','services','mylists','rates','transfers','settings','itinerary']){await p.evaluate(x=>showPage(x,x==='itinerary'?document.getElementById('navItinerary'):undefined),pg);await p.waitForTimeout(pg==='itinerary'?3000:700);
 const fn=()=>[...(document.querySelector('.page.active')||document.body).querySelectorAll('button,label,h1,h2,h3,th,.btn')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!(r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'))return false;return e.scrollWidth>e.clientWidth+2&&s.overflowX!=='visible'&&s.textOverflow!=='ellipsis';}).map(e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0])+' "'+(e.innerText||'').trim().slice(0,30)+'" w'+e.clientWidth+' sw'+e.scrollWidth+' ox:'+getComputedStyle(e).overflowX+' ws:'+getComputedStyle(e).whiteSpace);
 let r=await p.evaluate(fn);if(pg==='itinerary'){const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));r=r.concat((await f.evaluate(fn)).map(x=>'[frame] '+x));}
 if(r.length)console.log(vn,pg,r);}
await A.ctx.close();}await b.close();})();
