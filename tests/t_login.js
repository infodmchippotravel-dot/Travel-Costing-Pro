const L=require('./lib');(async()=>{const b=await L.chromium.launch();
const A=await L.fresh(b);console.log('1 laptop signup',JSON.stringify(await L.signup(A,'Rahul Sharma','98290 11111')));
await L.newCosting(A.p,'Laptop client');await L.sync(A.p);console.log('  laptop has:',await L.names(A.p));
const P=await L.fresh(b,{...L.devices['iPhone 13']});console.log('2 phone login same',JSON.stringify(await L.login(P,'Rahul Sharma','+91 98290-11111')));await L.sync(P.p);console.log('  phone has:',await L.names(P.p));
const X=await L.fresh(b);console.log('3 other phone',JSON.stringify(await L.login(X,'Rahul Sharma','90000 00000')));await L.sync(X.p);console.log('  other has:',await L.names(X.p));
await A.p.evaluate(()=>logoutUser());await A.p.waitForTimeout(800);console.log('4 same laptop other phone',JSON.stringify(await L.login(A,'Rahul Sharma','90000 00000')));
console.log('errs',A.errs,P.errs,X.errs);await b.close();})();
