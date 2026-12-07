const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://infodmchippotravel-dot.github.io/Travel-Costing-Pro/?t='+Date.now(),{waitUntil:'load'});await p.waitForTimeout(2000);
await p.evaluate(()=>window.__ID='offlineNoteLists');const st=()=>p.evaluate(()=>{const e=document.getElementById(window.__ID||'offlineNote');return e?{hidden:e.hidden,text:e.textContent.slice(0,40)}:null});
console.log('online',await st());await ctx.setOffline(true);await p.waitForTimeout(500);console.log('offline',await st());
await ctx.setOffline(false);await p.waitForTimeout(500);console.log('back',await st());await p.waitForTimeout(5500);console.log('after5s',await st());console.log('errs',errs);await b.close();})();
