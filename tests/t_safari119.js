// Build 119 (audit Part 16): "no text selection" also in Safari before 27.3, which only reads -webkit-user-select.
const L=require('./lib');let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
(async()=>{const b=await L.chromium.launch();const D=await L.admin(b,{viewport:{width:1366,height:900}});const p=D.p;const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 // every CSS rule that stops text selection also carries the -webkit- form
 const r=await p.evaluate(()=>{let all=0,bad=[];for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}
   const walk=list=>{for(const x of list){if(x.cssRules)walk(x.cssRules);if(!x.style)continue;const t=x.cssText;if(/(^|[^-])user-select:\s*none/.test(t)){all++;if(!/-webkit-user-select:\s*none/.test(t)&&x.style.getPropertyValue('-webkit-user-select')!=='none')bad.push(x.selectorText)}}};walk(rs)}return {all,bad}});
 ok(r.all>=3&&r.bad.length===0,'every "no text selection" rule has the -webkit- form ('+r.all+' rules, missing: '+JSON.stringify(r.bad)+')');
 // the three places, as the browser really draws them
 const c=await p.evaluate(()=>{const box=document.createElement('div');box.innerHTML='<label class="cd-day"><input type="checkbox"><span>Mon</span></label><label class="pdf-plain-switch">Plain PDF</label>';document.body.appendChild(box);
   const cs=e=>{const s=getComputedStyle(e);return s.webkitUserSelect||s.userSelect};const o={day:cs(box.querySelector('.cd-day span')),sw:cs(box.querySelector('.pdf-plain-switch'))};box.remove();
   document.body.classList.add('app-locked');o.main=cs(document.querySelector('main'));o.foot=document.querySelector('.sitefooter')?cs(document.querySelector('.sitefooter')):'none';document.body.classList.remove('app-locked');
   o.mainAfter=cs(document.querySelector('main'));return o});
 ok(c.day==='none','"Closed on" day button text cannot be selected ('+c.day+')');
 ok(c.sw==='none','Plain PDF switch text cannot be selected ('+c.sw+')');
 ok(c.main==='none'&&c.foot==='none','locked website behind the lock cannot be selected ('+c.main+', '+c.foot+')');
 ok(c.mainAfter!=='none','normal page text can still be selected ('+c.mainAfter+')');
 ok(errs.length===0,'no page errors '+JSON.stringify(errs));
 console.log(P+' passed, '+F+' failed');await b.close();process.exit(F?1:0);})();
