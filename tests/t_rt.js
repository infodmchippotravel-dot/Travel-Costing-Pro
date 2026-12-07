const L=require('./lib');(async()=>{const b=await L.chromium.launch();const A=await L.admin(b);const p=A.p;
await p.evaluate(()=>showPage('rates'));await p.waitForTimeout(800);await p.click('#ratesTab-tour');await p.waitForTimeout(1200);
const more=p.locator('#tourMoreBtn');if(await more.isVisible())await more.click();await p.waitForTimeout(600);
console.log('rows',await p.evaluate(()=>document.querySelectorAll('#tourList tr').length),'more visible',await more.isVisible());console.log(await p.evaluate(()=>{const t=[...document.querySelectorAll('#tourList tr td:first-child')].map(td=>td.textContent).join('\n');return (t.match(/[^\n\t]*(Yacht|Yatch|Sanctuary|Sanctury|Cabaret|Rabbit|Rabit|Alcohol|Party)[^\n\t]*/g)||[]).join(' || ')}));
console.log('errs',A.errs);await b.close();})();
