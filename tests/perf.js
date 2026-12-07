const {chromium}=require('playwright');const LV=process.env.LV||'https://infodmchippotravel-dot.github.io/Travel-Costing-Pro/index.html';
(async()=>{const b=await chromium.launch();
for(const [name,o,cpu] of [['desktop',{viewport:{width:1366,height:900}},1],['mobile-4xCPU',{viewport:{width:390,height:844},isMobile:true,hasTouch:true},4]]){
 for(const visit of ['first','repeat']){
 const ctx=await b.newContext(o);const p=await ctx.newPage();const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:cpu});
 if(name.startsWith('mobile'))await c.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:9e6/8,uploadThroughput:3e6/8});
 await p.addInitScript(()=>{window.__m={lcp:0,cls:0,tbt:0};new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__m.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});
  new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__m.cls+=e.value})).observe({type:'layout-shift',buffered:true});
  new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(e.duration>50)window.__m.tbt+=e.duration-50})).observe({type:'longtask',buffered:true});});
 if(visit==='repeat'){await p.goto(LV);await p.waitForTimeout(3000);}
 await p.goto(LV,{waitUntil:'load'});await p.waitForTimeout(5000);
 const r=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];const fcp=(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime;return {fcp:Math.round(fcp),lcp:Math.round(__m.lcp),tbt:Math.round(__m.tbt),cls:+__m.cls.toFixed(3),load:Math.round(n.loadEventEnd),heapMB:Math.round(performance.memory.usedJSHeapSize/1048576)}});
 console.log(name.padEnd(13),visit.padEnd(7),JSON.stringify(r));await ctx.close();}}
await b.close();})();
