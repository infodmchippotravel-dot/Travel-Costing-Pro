// Build 90: a person's settings are the same on every device (colour, dark mode, sounds, guide, plain PDF, language, ...)
const L=require('./lib');const FB=require('./fbmock');
(async()=>{const b=await L.chromium.launch();let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++;};
const errs=[];const watch=D=>D.p.on('pageerror',e=>errs.push(String(e)));
const state=p=>p.evaluate(()=>({dark:document.body.classList.contains('dark'),colour:window.hxTheme&&hxTheme.current(),sounds:localStorage.getItem('travelSounds'),
  guideHidden:!!(document.getElementById('homeGuide')||{}).hidden,plain:localStorage.getItem('travelPdfPlain'),soundBox:(document.getElementById('soundToggle')||{}).checked,
  cur:localStorage.getItem('travelLastCurrency'),chat:localStorage.getItem('hxChatLang'),key:localStorage.getItem('travelCurrentUserKey')}));
const firstLook=`(()=>{window.__first=null;new MutationObserver(function(ms,o){var t=document.querySelector('header.topbar');if(t&&!window.__first){var s=getComputedStyle(t);window.__first={bg:s.backgroundImage+' '+s.backgroundColor,dark:document.body.classList.contains('dark')};o.disconnect();}}).observe(document,{childList:true,subtree:true});})()`;
const hue=s=>{const m=/rgba?\((\d+), (\d+), (\d+)/.exec(s||'');if(!m)return -1;let r=m[1]/255,g=m[2]/255,bb=m[3]/255,mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),d=mx-mn,h=0;if(!d)return -2;h=mx===r?(g-bb)/d+(g<bb?6:0):mx===g?(bb-r)/d+2:(r-g)/d+4;return Math.round(h*60);};
// laptop: Rahul signs up and sets his things
const A=await L.fresh(b);watch(A);const s=await L.signup(A,'Rahul Sharma','98290 11111');ok(!!s.key,'Rahul signed up on the laptop');
await L.sync(A.p);
await A.p.evaluate(()=>{hxTheme.choose('#7a1f3d');toggleTheme();setSoundEnabled(false);document.querySelector('#homeGuide [data-guide-close]')&&document.querySelector('#homeGuide [data-guide-close]').click();if(window.setPdfPlain)setPdfPlain(true);localStorage.setItem('travelLastCurrency','USD');localStorage.setItem('hxChatLang','hi');window.chooseLanguage&&chooseLanguage('hi');});
await A.p.waitForTimeout(4000);
const prefDocs=()=>[...FB.DOCS.values()].filter(d=>(d.fields.kind||{}).stringValue==='prefs');
ok(prefDocs().length===1,'one settings note in the cloud for Rahul ('+prefDocs().length+')');
ok(prefDocs().every(d=>/^prefs\|/.test(d.fields.data.stringValue)&&!/^[\[{]/.test(d.fields.data.stringValue)),'the note is not a record (no costing can be made from it)');
// phone: Rahul logs in for the first time on this phone
const B=await L.fresh(b,{...L.devices['iPhone 13']});watch(B);const l=await L.login(B,'Rahul Sharma','98290 11111');ok(l.key===s.key,'Rahul logs in on the phone '+JSON.stringify(l));
await B.p.waitForTimeout(9000);
let st=await state(B.p);
ok(st.colour==='#7a1f3d','phone: Maroon came from the laptop ('+st.colour+')');
ok(st.dark===true,'phone: Dark mode came from the laptop');
ok(st.sounds==='off'&&st.soundBox===false,'phone: sounds off (Settings box unticked too)');
ok(st.guideHidden===true,'phone: "How it works" guide stays hidden');
ok(st.plain==='1','phone: plain PDF stays on');
ok(st.cur==='USD'&&st.chat==='hi','phone: last currency + chat language came too');
ok(await B.p.evaluate(k=>(JSON.parse(localStorage.getItem('hippoLangPref')||'{}')[k]==='hi')&&HippoLang.target()==='hi',s.key),'phone: website language Hindi came too');
await B.p.evaluate(()=>{chooseLanguage('en');});await B.p.waitForTimeout(500);
// phone refresh: everything stays, dark + maroon from the first moment
await B.p.addInitScript(firstLook);await B.p.reload();await B.p.waitForTimeout(3000);
const f=await B.p.evaluate(()=>window.__first);st=await state(B.p);
ok(f&&f.dark===true,'phone refresh: dark from the first moment');
ok(st.colour==='#7a1f3d'&&st.sounds==='off'&&st.guideHidden,'phone refresh: all settings stay');
// change on the phone → the laptop gets it
await B.p.evaluate(()=>{hxTheme.choose('#1d4e89');toggleTheme();setSoundEnabled(true);showGuide&&showGuide();});await B.p.waitForTimeout(3500);
await A.p.evaluate(()=>window.cloudPrefsSync&&cloudPrefsSync());await A.p.waitForTimeout(2500);
st=await state(A.p);
ok(st.colour==='#1d4e89'&&st.dark===false,'laptop: Ocean Blue + light came from the phone ('+st.colour+','+st.dark+')');
ok(st.sounds==='on'&&st.guideHidden===false,'laptop: sounds on + guide back, like on the phone');
let h=hue(await A.p.evaluate(()=>{const s=getComputedStyle(document.querySelector('header.topbar'));return s.backgroundImage+' '+s.backgroundColor;}));
ok(h>=200&&h<=225,'laptop menu bar is blue at once (hue '+h+')');
// laptop refresh: stays
await A.p.reload();await A.p.waitForTimeout(3000);st=await state(A.p);ok(st.colour==='#1d4e89'&&st.dark===false&&st.sounds==='on','laptop refresh: stays as chosen');
// another person on the laptop does not change Rahul's settings
await A.p.evaluate(()=>logoutUser());await A.p.waitForTimeout(1500);
const s2=await L.signup(A,'Priya Verma','98290 22222');ok(!!s2.key,'Priya signs up on the same laptop');
await A.p.waitForTimeout(2500);st=await state(A.p);ok(st.colour===''||st.colour==null||st.colour==='#174c3c','Priya starts with the Hippo green, not Rahul\'s blue ('+st.colour+')');
await A.p.evaluate(()=>{hxTheme.choose('#4b2a7b');toggleTheme();});await A.p.waitForTimeout(3500);
await B.p.evaluate(()=>window.cloudPrefsSync&&cloudPrefsSync());await B.p.waitForTimeout(2500);st=await state(B.p);
ok(st.colour==='#1d4e89'&&st.dark===false,'Rahul\'s phone keeps Rahul\'s own settings (Priya\'s purple + dark do not come)');
await A.p.evaluate(()=>logoutUser());await A.p.waitForTimeout(1500);await L.login(A,'Rahul Sharma','98290 11111');await A.p.waitForTimeout(6000);
st=await state(A.p);ok(st.colour==='#1d4e89'&&st.dark===false,'Rahul back on the laptop: his blue + light again ('+st.colour+','+st.dark+')');
ok(prefDocs().length===2,'two notes in the cloud (Rahul, Priya): '+prefDocs().length);
// a change made just before a refresh is not lost
await B.p.evaluate(()=>hxTheme.choose('#0f5c63'));await B.p.reload();await B.p.waitForTimeout(8000);
await A.p.evaluate(()=>window.cloudPrefsSync&&cloudPrefsSync());await A.p.waitForTimeout(2500);
st=await state(A.p);ok(st.colour==='#0f5c63','change right before a refresh on the phone still reaches the laptop ('+st.colour+')');
// nobody's lists get a strange record
ok(await A.p.evaluate(()=>['travelDraftCostings','travelSavedCostings'].every(k=>JSON.parse(localStorage.getItem(k)||'[]').every(r=>r&&typeof r==='object'&&r.id!=null))),'lists have no settings record');
// admin: backup / list unaffected
const AD=await L.admin(b);watch(AD);await L.sync(AD.p);await AD.p.waitForTimeout(2000);
ok(await AD.p.evaluate(()=>['travelDraftCostings','travelSavedCostings'].every(k=>JSON.parse(localStorage.getItem(k)||'[]').every(r=>r&&typeof r==='object'&&r.id!=null))),'admin lists have no settings record');
// Build 96 (owner, 22 Dec 2026): "admin ko bhi alg alg theme dikhe". All admins use the same Admin account, so each admin's
// laptop keeps its OWN colour; the other admin settings (dark mode, sounds, ...) still come along as before.
const AD2=await L.admin(b);watch(AD2);await AD2.p.waitForTimeout(6000);
await AD.p.evaluate(()=>hxTheme.choose('#7a1f3d'));await AD.p.waitForTimeout(3500);
await AD2.p.evaluate(()=>hxTheme.choose('#1d4e89'));await AD2.p.waitForTimeout(3500);
for(const D of [AD,AD2,AD])await D.p.evaluate(()=>window.cloudPrefsSync&&cloudPrefsSync()),await D.p.waitForTimeout(2500);
let a1=await state(AD.p),a2=await state(AD2.p);
ok(a1.colour==='#7a1f3d'&&a2.colour==='#1d4e89','two admins on two laptops keep their own colour (Maroon '+a1.colour+', Blue '+a2.colour+')');
const adminNote=()=>prefDocs().filter(d=>(d.fields.ownerKey||{}).stringValue==='admin:main');
ok(adminNote().every(d=>!/%22c%22%3A%22%23/.test(d.fields.data.stringValue)),'the admin colour is not sent to the cloud');
await AD.p.evaluate(()=>{if(!document.body.classList.contains('dark'))toggleTheme();setSoundEnabled(false);});await AD.p.waitForTimeout(3500);
await AD2.p.evaluate(()=>window.cloudPrefsSync&&cloudPrefsSync());await AD2.p.waitForTimeout(2500);a2=await state(AD2.p);
ok(a2.dark===true&&a2.sounds==='off'&&a2.colour==='#1d4e89','other admin settings still come along (dark + sounds), the colour stays Blue ('+a2.colour+')');
await AD.p.reload();await AD.p.waitForTimeout(6000);await AD2.p.reload();await AD2.p.waitForTimeout(6000);
a1=await state(AD.p);a2=await state(AD2.p);
ok(a1.colour==='#7a1f3d'&&a2.colour==='#1d4e89','after refresh: still Maroon and Blue ('+a1.colour+', '+a2.colour+')');
// language: like users, each admin keeps their own (owner: "Admin ... agl agl Language bhi rkh skta hai na")
await AD.p.evaluate(()=>{chooseLanguage('hi');localStorage.setItem('hxChatLang','hi');});await AD.p.waitForTimeout(3500);
await AD2.p.evaluate(()=>{chooseLanguage('en');localStorage.setItem('hxChatLang','en');});await AD2.p.waitForTimeout(3500);
for(const D of [AD,AD2,AD])await D.p.evaluate(()=>window.cloudPrefsSync&&cloudPrefsSync()),await D.p.waitForTimeout(2500);
const lang=p=>p.evaluate(()=>({site:HippoLang.target(),chat:localStorage.getItem('hxChatLang')}));
let g1=await lang(AD.p),g2=await lang(AD2.p);
ok(g1.site==='hi'&&g1.chat==='hi'&&g2.site==='en'&&g2.chat==='en','two admins keep their own language (Hindi '+JSON.stringify(g1)+', English '+JSON.stringify(g2)+')');
await AD.p.reload();await AD.p.waitForTimeout(6000);g1=await lang(AD.p);ok(g1.site==='hi','admin Hindi stays after refresh ('+g1.site+')');
await AD.p.evaluate(()=>chooseLanguage('en'));await AD.p.waitForTimeout(500);
h=hue(await AD2.p.evaluate(()=>{const s=getComputedStyle(document.querySelector('header.topbar'));return s.backgroundImage+' '+s.backgroundColor;}));
ok(h>=200&&h<=225,'second admin menu bar really blue on screen (hue '+h+')');
ok(!errs.filter(e=>!/favicon|net::ERR/.test(e)).length,'no page errors '+JSON.stringify(errs).slice(0,300));
console.log('t_sameprefs: '+pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);})();
