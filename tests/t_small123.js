// Build 123 (audit Part 21 small fixes): chat button + Back to top hidden while the Theme window is open,
// photo-credit links tall enough to tap (>= 24px), no useless cache meta tags. VP=phone for the phone run.
const L=require('./lib');(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS '+m);}else{fail++;console.log('FAIL '+m);}};
const phone=process.env.VP==='phone';const T=phone?'phone: ':'laptop: ';
const o=phone?{...L.devices['iPhone 13']}:{viewport:{width:1366,height:900}};
/* 1) landing: photo-credit links */
const c=await b.newContext({...o,ignoreHTTPSErrors:true});const lp=await c.newPage();await lp.goto((process.env.URL||'http://localhost:8765').replace(/\/index\.html$/,'')+'/');await lp.waitForTimeout(2500);
ok(await lp.evaluate(()=>!document.querySelector('meta[http-equiv="Cache-Control"],meta[http-equiv="Pragma"],meta[http-equiv="Expires"]')),T+'no cache meta tags');
const cr=await lp.evaluate(()=>{const d=document.querySelector('.hx-credits');if(!d)return null;d.open=true;const a=[...d.querySelectorAll('a')].filter(x=>x.getBoundingClientRect().width>0);return a.map(x=>Math.round(x.getClientRects()[0].height*10)/10);});
ok(cr&&cr.length>0&&cr.every(h=>h>=24),T+'photo-credit links are at least 24px tall '+JSON.stringify(cr&&cr.slice(0,5)));
await c.close();
/* 2) Theme window */
const A=await L.fresh(b,o);const p=A.p;await L.signup(A,'Ravi Kumar','98'+Math.floor(Math.random()*9e7+1e7));
await p.evaluate(()=>showPage('home'));await p.waitForTimeout(700);
const fab=()=>p.evaluate(()=>{const f=document.getElementById('chatbotFab');return f?getComputedStyle(f).display:'none';});
const before=await fab();ok(before!=='none',T+'chat button is shown before the window opens ('+before+')');
if(phone){await p.tap('#menuToggle',{force:true});await p.waitForTimeout(500);await p.tap('#colorBtn',{force:true});}
else await p.evaluate(()=>document.getElementById('colorBtn').click());
await p.waitForTimeout(900);
ok(await p.evaluate(()=>!document.getElementById('themeDlg').hidden),T+'Theme window is open');
ok(await fab()==='none',T+'chat button hidden while the Theme window is open');
ok(await p.evaluate(()=>[...document.querySelectorAll('.sfx-top')].every(e=>getComputedStyle(e).display==='none')),T+'"Back to top" hidden while the Theme window is open');
const free=await p.evaluate(()=>{const d=document.getElementById('themeDone');d.scrollIntoView({block:'nearest'});const r=d.getBoundingClientRect();
 /* middle of each edge (the corners are round, a point there lies outside the button) */
 const mx=r.left+r.width/2,my=r.top+r.height/2;const pts=[[r.left+4,my],[r.right-4,my],[mx,r.top+4],[mx,r.bottom-4],[mx,my]];
 return pts.every(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&(e===d||d.contains(e));});});
ok(free,T+'nothing covers the edges of "Done"');
await p.evaluate(()=>document.getElementById('themeDone').click());await p.waitForTimeout(600);
ok(await p.evaluate(()=>document.getElementById('themeDlg').hidden),T+'Theme window closed');
ok(await fab()===before,T+'chat button back after closing ('+(await fab())+')');
ok(A.errs.length===0,T+'no page errors '+JSON.stringify(A.errs.slice(0,2)));
await A.ctx.close();await b.close();console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);})();
