// Build 115: a phone / laptop with a wrong clock. "updatedAt" is written in the cloud's time, so the admin still gets
// every new costing on its next look (before: a device 2 h behind never reached an admin computer that had already looked).
const L=require('./lib');const FB=require('./fbmock');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
const errs=[];const watch=p=>p.on('pageerror',e=>errs.push(e.message));
async function skewed(ms,name,phone,client){const D=await L.fresh(b);watch(D.p);const c=D.p.context();await c.clock.install({time:new Date(Date.now()+ms)});await c.clock.resume();await D.p.reload();await D.p.waitForTimeout(2500);
 const s=await L.signup(D,name,phone);await L.newCosting(D.p,client);await L.sync(D.p);return {D,s};}
const A=await L.admin(b);watch(A.p);await L.sync(A.p);
// 1) device 2 hours behind
const u1=await skewed(-2*3600e3,'Skew Kumar','98290 33333','Behind Client');ok(!!u1.s.key,'user with a clock 2 h behind signed up');
const d1=[...FB.DOCS.values()].find(d=>d.fields.kind&&d.fields.kind.stringValue==='costings'&&/Behind Client/.test(d.fields.data.stringValue));
ok(!!d1,'the costing reached the cloud');
ok(d1&&Math.abs(Date.parse(d1.fields.updatedAt.timestampValue)-Date.now())<120000,'its updatedAt is the cloud time, not 2 h old: '+(d1&&d1.fields.updatedAt.timestampValue));
// 2) device 3 hours ahead
const u2=await skewed(3*3600e3,'Ahead Singh','98290 44444','Ahead Client');
const d2=[...FB.DOCS.values()].find(d=>d.fields.kind&&d.fields.kind.stringValue==='costings'&&/Ahead Client/.test(d.fields.data.stringValue));
ok(d2&&Math.abs(Date.parse(d2.fields.updatedAt.timestampValue)-Date.now())<120000,'clock 3 h ahead: updatedAt is the cloud time too');
// the admin computer that had already looked gets both on its next look
await L.sync(A.p);const n1=await L.names(A.p);
ok(/Behind Client/.test(n1)&&/Ahead Client/.test(n1),'admin computer (already looked before) gets both costings: '+n1);
// 3) a costing CHANGED later on the slow-clock device also reaches the admin
await u1.D.p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('travelSavedCostings'));l[0].name='Behind Client Changed';localStorage.setItem('travelSavedCostings',JSON.stringify(l));});
await L.sync(u1.D.p);await L.sync(A.p);ok(/Behind Client Changed/.test(await L.names(A.p)),'a later change from the slow-clock device reaches the admin');
// 4) an old record written with a wrong clock BEFORE build 115: the admin's one full look after the update brings it
const anyDoc=d1;const old=JSON.parse(JSON.stringify(anyDoc));old.name=anyDoc.name.replace(/[^/]+$/,'u999_oldphone_S1');
const rec=JSON.parse(old.fields.data.stringValue);rec.name='Old Missed Client';rec.id='S1';old.fields.data.stringValue=JSON.stringify(rec);old.fields.owner={stringValue:'u999'};old.fields.ownerKey={stringValue:'phone:8290999999'};
old.fields.updatedAt={timestampValue:new Date(Date.now()-5*3600e3).toISOString()};FB.DOCS.set(old.name,old);
await A.p.evaluate(()=>localStorage.removeItem('travelCloudDlFix115'));await L.sync(A.p);   /* = an admin computer that last looked with build 114 */
ok(/Old Missed Client/.test(await L.names(A.p)),'record missed before build 115 comes with the one full look after the update');
ok(await A.p.evaluate(()=>localStorage.getItem('travelCloudDlFix115')==='1'),'the full look happens only once (marker set)');
// 5) normal clock: nothing else changes; the costing list on the device is unchanged
ok(await u1.D.p.evaluate(()=>JSON.parse(localStorage.getItem('travelSavedCostings')).length===1),'the user still has exactly one costing (no copy made)');
ok(await A.p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('travelSavedCostings'));const ids=l.map(r=>r.name);return new Set(ids).size===ids.length;}),'admin list has no double copies');
ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
