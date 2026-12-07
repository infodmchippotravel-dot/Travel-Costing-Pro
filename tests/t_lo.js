const L=require('./lib');(async()=>{const b=await L.chromium.launch();const D=await L.fresh(b,{viewport:{width:1366,height:900}});const p=D.p;
await L.signup(D,'Sunita Verma','9842114567');await p.evaluate(()=>showPage('settings'));await p.waitForTimeout(1500);
await p.evaluate(()=>{const c=window.confirm;window.confirm=()=>true;try{logoutUser();}finally{window.confirm=c;}});await p.waitForTimeout(1500);
await p.reload();await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>({reopenClass:document.documentElement.classList.contains('hx-reopen'),landing:getComputedStyle(document.getElementById('landing')).display,user:localStorage.getItem('travelCurrentUserKey')})),'errs',D.errs);
await L.login(D,'Sunita Verma','9842114567');await p.waitForTimeout(1500);console.log('after login page',await p.evaluate(()=>document.querySelector('.page.active').id));
await b.close();})();
