/* Build 109: two phone numbers that end with the same 9 digits (98290 77777 / 88290 77777) are two different accounts.
   Before: the account was found from the last 9 digits only → the second person saw the first one's costings,
   or could not sign up ("already exists"); deleting the second account could mark the first one deleted.
   Old accounts must keep working exactly as before (same record, same costings). */
const L=require('./lib');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+'  '+m);c?pass++:fail++;};
const W=+(process.env.W||1366),H=+(process.env.H||900);
const O=W<700?{...L.devices['iPhone 13']}:{viewport:{width:W,height:H}};
const dev=async()=>L.fresh(b,O);
const errs=[];
/* 1 Ravi signs up with 98290 77777 and saves a costing */
const A=await dev();const ra=await L.signup(A,'Ravi Kumar','9829077777');
ok(ra.key==='phone:829077777'&&!ra.err,'Ravi signs up with 98290 77777 (old kind of record, as before): '+JSON.stringify(ra));
await L.newCosting(A.p,'Ravi Client One');await L.sync(A.p);
ok(/Ravi Client One/.test(await L.names(A.p)),'Ravi has his costing');errs.push(...A.errs);await A.ctx.close();
/* 2 the same name with 88290 77777 on another device: not Ravi's account */
const B=await dev();const rb=await L.login(B,'Ravi Kumar','8829077777');await L.sync(B.p);
ok(!rb.key&&/No account found/.test(rb.err),'"Ravi Kumar" + 88290 77777 does NOT open the account of 98290 77777: '+rb.err);
ok(!/Ravi Client One/.test(await L.names(B.p)),'and sees none of Ravi\'s costings ('+await L.names(B.p)+')');errs.push(...B.errs);await B.ctx.close();
/* 3 another person signs up with 88290 77777 */
const C=await dev();const rc=await L.signup(C,'Amit Singh','8829077777');
ok(rc.key==='phone:8829077777'&&!rc.err,'Amit Singh can sign up with 88290 77777 (own record of the full number): '+JSON.stringify(rc));
await L.newCosting(C.p,'Amit Client One');await L.sync(C.p);
const cn=await L.names(C.p);ok(/Amit Client One/.test(cn)&&!/Ravi Client/.test(cn),'Amit sees only his own costing ('+cn+')');errs.push(...C.errs);await C.ctx.close();
/* 4 both log in on new devices: each one his own work */
const D=await dev();const rd=await L.login(D,'Ravi Kumar','9829077777');await L.sync(D.p);const dn=await L.names(D.p);
ok(rd.key==='phone:829077777'&&/Ravi Client One/.test(dn)&&!/Amit/.test(dn),'Ravi on a new device: same old account, his costing only ('+dn+')');errs.push(...D.errs);await D.ctx.close();
const E=await dev();const re=await L.login(E,'Amit Singh','8829077777');await L.sync(E.p);const en=await L.names(E.p);
ok(re.key==='phone:8829077777'&&/Amit Client One/.test(en)&&!/Ravi/.test(en),'Amit on a new device: his own account and costing only ('+en+')');errs.push(...E.errs);await E.ctx.close();
/* 5 wrong name on Amit's number, and a number nobody has */
const F=await dev();const rf=await L.login(F,'Ravi Kumar','8829077777');
ok(!rf.key&&/name does not match/.test(rf.err),'"Ravi Kumar" + 88290 77777 now finds Amit\'s account and is refused (wrong name): '+rf.err);
const rf2=await L.login(F,'Amit Singh','7829077777');ok(!rf2.key&&/No account found/.test(rf2.err),'77829… (third look-alike number, no account): '+rf2.err);
/* 6 the same number again cannot sign up twice */
const rf3=await L.signup(F,'Amit Singh','8829077777');ok(!rf3.key&&/already exists/.test(rf3.err),'88290 77777 cannot sign up a second time: '+rf3.err);
const rf4=await L.signup(F,'Ravi Kumar','9829077777');ok(!rf4.key&&/already exists/.test(rf4.err),'98290 77777 cannot sign up a second time: '+rf4.err);
errs.push(...F.errs);await F.ctx.close();
/* 7 Amit deletes his account: Ravi's account stays */
const G=await dev();await L.login(G,'Amit Singh','8829077777');await G.p.waitForTimeout(800);
await G.p.evaluate(()=>window.deleteMyAccount());
for(let i=0;i<3;i++){await G.p.waitForTimeout(1200);const y=await G.p.$('.ask-ov .ask-yes');if(y)await y.click().catch(()=>{});}
await G.p.waitForTimeout(1500);errs.push(...G.errs);await G.ctx.close();
const I=await dev();const ri=await L.login(I,'Amit Singh','8829077777');ok(!ri.key&&/deleted/.test(ri.err),'Amit\'s account is deleted: '+ri.err);
const ri2=await L.login(I,'Ravi Kumar','9829077777');await L.sync(I.p);
ok(ri2.key==='phone:829077777'&&/Ravi Client One/.test(await L.names(I.p)),'Ravi still logs in with his costing after Amit deleted his account');errs.push(...I.errs);await I.ctx.close();
/* 8 plain new person (no look-alike): old kind of record, as before */
const K=await dev();const rk=await L.signup(K,'Neha Gupta','9829066611');ok(rk.key==='phone:829066611'&&!rk.err,'a normal new number still gets the same kind of record as before: '+rk.key);errs.push(...K.errs);await K.ctx.close();
ok(!errs.length,'no page errors '+errs.join(' | ').slice(0,200));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})().catch(e=>{console.log('FAIL  script error '+e.message);process.exit(1);});
