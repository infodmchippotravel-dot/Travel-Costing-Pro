const L=require('./lib');(async()=>{const b=await L.chromium.launch();const A=await L.fresh(b,{viewport:{width:1366,height:900}});const p=A.p;await L.signup(A,'Sunita Verma','9841114567');
await A.ctx.route(/./,r=>/localhost/.test(r.request().url())?r.continue():r.abort('internetdisconnected'));await A.ctx.setOffline(true);
await p.evaluate(()=>toggleChatbot());await p.waitForTimeout(600);
await p.evaluate(()=>{const b=document.getElementById('qq2');b.click();});await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>[...document.querySelectorAll('#chatbotBody .chatbot-msg.bot')].slice(-1).map(e=>e.textContent.trim().slice(0,160))));
await p.screenshot({path:'oi2_chat.png'});console.log('errs',A.errs);await b.close();})();
