const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://infodmchippotravel-dot.github.io/Travel-Costing-Pro/?t='+Date.now(),{waitUntil:'load'});await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>{const n=[...document.querySelectorAll('#landing .offline-note')][0];return {count:document.querySelectorAll('.offline-note').length,landing:n?(n.hidden?'hidden':n.textContent.trim().slice(0,50)):'none'}});
console.log('online',JSON.stringify(await st()));await ctx.setOffline(true);await p.waitForTimeout(500);console.log('offline',JSON.stringify(await st()));
await ctx.setOffline(false);await p.waitForTimeout(500);console.log('back',JSON.stringify(await st()));await p.waitForTimeout(5500);console.log('5s',JSON.stringify(await st()));console.log('errs',errs);await b.close();})();
