// Baseline crawl: every page × viewport × theme × role. Reports problems only.
const L=require('./lib');(async()=>{const b=await L.chromium.launch();
const PAGES=['home','dashboard','transfers','services','pdf','itinerary','mylists','rates','settings','help','about'];
const VPS=[['320',{viewport:{width:320,height:640},isMobile:true,hasTouch:true}],['390',{...L.devices['iPhone 13']}],['768',{viewport:{width:768,height:1024},isMobile:true,hasTouch:true}],['1366',{viewport:{width:1366,height:900}}],['1920',{viewport:{width:1920,height:1080}}]];
const probe=()=>{const W=document.documentElement.clientWidth,out={};
 if(document.documentElement.scrollWidth>W+1)out.overflow=document.documentElement.scrollWidth+'>'+W;
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
 const page=document.querySelector('.page.active')||document.body;
 const wide=[...page.querySelectorAll('*')].filter(e=>{if(!vis(e))return false;const r=e.getBoundingClientRect();if(r.right<=W+1&&r.left>=-1)return false;
   let p=e.parentElement;while(p&&p!==document.body){const s=getComputedStyle(p);if(/(auto|scroll|hidden|clip)/.test(s.overflowX))return false;p=p.parentElement;}return true;}).slice(0,3).map(e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0])+'['+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().right)+']');
 if(wide.length)out.offscreen=wide;
 const imgs=[...page.querySelectorAll('img')].filter(i=>vis(i)&&i.complete&&i.naturalWidth===0).map(i=>(i.getAttribute('src')||'').slice(0,40));if(imgs.length)out.brokenImg=imgs;
 const noname=[...page.querySelectorAll('button,a[href],[role=button]')].filter(e=>vis(e)&&!(e.innerText||'').trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('title')&&!e.getAttribute('aria-labelledby')&&!e.querySelector('img[alt]:not([alt=""])')).slice(0,3).map(e=>e.outerHTML.slice(0,60));if(noname.length)out.noName=noname;
 // text cut off: single-line elements whose text overflows without ellipsis
 const cut=[...page.querySelectorAll('button,label,h1,h2,h3,th,.btn')].filter(e=>{if(!vis(e))return false;const s=getComputedStyle(e);return e.scrollWidth>e.clientWidth+2&&s.overflowX!=='visible'&&s.textOverflow!=='ellipsis'&&e.clientWidth>0;}).slice(0,3).map(e=>(e.id?'#'+e.id:e.tagName.toLowerCase())+':'+(e.innerText||'').trim().slice(0,25));if(cut.length)out.textCut=cut;
 // small tap targets on touch screens
 if(W<800){const small=[...page.querySelectorAll('button,a[href],select,input:not([type=hidden])')].filter(e=>{if(!vis(e))return false;const r=e.getBoundingClientRect();return (r.height<24||r.width<24)&&!(e.type==='checkbox'||e.type==='radio');}).slice(0,3).map(e=>(e.id?'#'+e.id:e.tagName.toLowerCase())+':'+(e.innerText||e.value||'').trim().slice(0,15)+'('+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)+')');if(small.length)out.smallTap=small;}
 return out;};
const res={};const add=(k,v)=>{(res[k]=res[k]||[]).push(v);};
for(const role of ['user','admin'])for(const [vn,o] of VPS)for(const theme of ['light','dark']){
 const A=role==='admin'?await L.admin(b,o):await L.fresh(b,o);const p=A.p;const cons=[];p.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,120));});
 if(role==='user')await L.signup(A,'Sunita Verma','98'+Math.floor(Math.random()*9e7+1e7));
 await p.evaluate(t=>{localStorage.setItem('travelTheme',t);document.body.classList.toggle('dark',t==='dark');},theme);
 for(const pg of PAGES){if(role==='user'&&pg==='rates')continue;
  await p.evaluate(x=>showPage(x,x==='itinerary'?document.getElementById('navItinerary'):undefined),pg);await p.waitForTimeout(pg==='itinerary'?3000:700);
  const r=await p.evaluate(probe);for(const k in r)add(k,role+'/'+vn+'/'+theme+'/'+pg+': '+JSON.stringify(r[k]));
  if(pg==='itinerary'){const f=p.frames().find(x=>/itinerary\.html/.test(x.url()));if(f){const r2=await f.evaluate(probe);for(const k in r2)add(k,role+'/'+vn+'/'+theme+'/itin-frame: '+JSON.stringify(r2[k]));}}
 }
 if(A.errs.length)add('pageerror',role+'/'+vn+'/'+theme+': '+A.errs.join(' | ').slice(0,200));
 const c=cons.filter(x=>!/ERR_INTERNET|net::|Failed to load resource/.test(x));if(c.length)add('consoleError',role+'/'+vn+'/'+theme+': '+[...new Set(c)].join(' | ').slice(0,300));
 await A.ctx.close();}
for(const k in res){console.log('== '+k+' ('+res[k].length+')');[...new Set(res[k])].slice(0,40).forEach(x=>console.log('  '+x));}
console.log('done');await b.close();})();
