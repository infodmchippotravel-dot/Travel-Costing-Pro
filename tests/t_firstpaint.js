// Refresh must show the final design at once: no old photo, no old design for a moment.
// 1) In index.html every <style> comes before the page content (tools/build-index.js moves them there).
//    A style further down is read late, so the page is first drawn without it (that showed old photos).
// 2) Opening and refreshing Home (logged out) and Overview (logged in) never asks for a retired photo.
// Prints "PASS ..." lines; run.sh counts them.
const L=require('./lib');const fs=require('fs');const path=require('path');
const OLD=/hero-thailand|home-krabi|h-nang-yuan-fresh/;   // photos that were replaced; they must never load again
(async()=>{
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const content=html.indexOf('id="loginGate"');let late=0;const re=/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>/gi;let m;
 while((m=re.exec(html)))if(m[0].startsWith('<style')&&m.index>content)late++;
 console.log((late===0?'PASS':'FAIL')+' every style is before the page content (late styles: '+late+')');
 const b=await L.chromium.launch();
 for(const [name,vp] of [['desktop',{viewport:{width:1366,height:768}}],['phone',{...L.devices['iPhone 13']}]]){
  let D=await L.fresh(b,vp);let old=[];D.p.on('request',r=>{if(OLD.test(r.url()))old.push(r.url().split('/').pop())});
  await D.p.reload();await D.p.waitForTimeout(2500);
  const hero=await D.p.evaluate(()=>{const s=document.querySelector('#landing .ld-sky'),h=document.querySelector('#landing .ld-hero');return (s?getComputedStyle(s).backgroundImage:'')+' '+(h?getComputedStyle(h).backgroundImage:'')});
  console.log((old.length===0&&/h-nang-yuan-v2/.test(hero)?'PASS':'FAIL')+' '+name+' home refresh: top photo is Koh Nang Yuan, old photos asked: '+JSON.stringify(old));
  await D.ctx.close();
  D=await L.admin(b,vp);await D.p.evaluate(()=>showPage('home'));await D.p.waitForTimeout(1200);
  old=[];D.p.on('request',r=>{if(OLD.test(r.url()))old.push(r.url().split('/').pop())});
  await D.p.reload();await D.p.waitForTimeout(3000);
  const ov=await D.p.evaluate(()=>({active:(document.querySelector('.page.active')||{}).id,bg:getComputedStyle(document.querySelector('#home .home-header')).backgroundImage}));
  console.log((old.length===0&&ov.active==='home'&&/b-contact/.test(ov.bg)&&!D.errs.length?'PASS':'FAIL')+' '+name+' overview refresh: opens Overview with its photo, old photos asked: '+JSON.stringify(old)+(D.errs.length?' errors '+D.errs:''));
  await D.ctx.close();}
 await b.close();})();
