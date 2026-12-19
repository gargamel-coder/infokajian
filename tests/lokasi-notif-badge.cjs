// Regresi: izin lokasi tidak diminta tiap buka app (cache lokasi) & tanda notif hilang setelah dibuka.
// Jalankan: CHROMIUM_PATH=/path/chrome node tests/lokasi-notif-badge.cjs
const {chromium}=require('playwright');const fs=require('fs');
const R=process.env.REPO||require('path').join(__dirname,'..');
async function run(opts,seed){
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const ctx=await b.newContext(Object.assign({viewport:{width:390,height:844}},opts));
  const p=await ctx.newPage();
  await p.route('https://www.infokajian.app/**',r=>{const u=new URL(r.request().url());let f=u.pathname==='/'?'/index.html':u.pathname;
    if(fs.existsSync(R+f)) return r.fulfill({body:fs.readFileSync(R+f),contentType:f.endsWith('.html')?'text/html':undefined});return r.continue();});
  await p.route('https://nominatim.openstreetmap.org/**',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({address:{suburb:'Palmerah',city:'Jakarta Barat'}})}));
  await p.addInitScript((seed)=>{
    if(!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded','1'); for(const k in seed) localStorage.setItem(k,seed[k]); }
    window.__geoCalls=0;
    const g=navigator.geolocation; const orig=g.getCurrentPosition.bind(g);
    g.getCurrentPosition=function(){window.__geoCalls++;return orig.apply(null,arguments);};
  },seed||{});
  await p.goto('https://www.infokajian.app/');await p.waitForTimeout(6000);
  const r=await p.evaluate(()=>({calls:window.__geoCalls,loc:state.location,err:state.locationError,asked:localStorage.getItem('ik_loc_asked_v1'),cache:!!localStorage.getItem('ik_last_loc_v1'),txt:document.getElementById('home-loc-text').textContent}));
  await b.close(); return r;
}
(async()=>{
  const fresh=JSON.stringify({lat:-6.19,lng:106.79,city:'Jakarta Barat',district:'Palmerah',ts:Date.now()});
  const stale=JSON.stringify({lat:-6.19,lng:106.79,city:'Jakarta Barat',district:'Palmerah',ts:Date.now()-7*3600e3});
  const geo={geolocation:{latitude:-6.2,longitude:106.8}};
  const res={};
  res.firstPrompt=await run({});                                   // never asked: ask once
  res.askedNoCache=await run({},{ik_loc_asked_v1:'1'});            // asked before, prompt state: no auto prompt
  res.cachedPrompt=await run({},{ik_loc_asked_v1:'1',ik_last_loc_v1:fresh}); // iOS case: use cache, no prompt
  res.cachedStalePrompt=await run({},{ik_loc_asked_v1:'1',ik_last_loc_v1:stale}); // stale but prompt: still no prompt
  res.grantedFresh=await run(Object.assign({permissions:['geolocation']},geo),{ik_loc_asked_v1:'1',ik_last_loc_v1:fresh});
  res.grantedStale=await run(Object.assign({permissions:['geolocation']},geo),{ik_loc_asked_v1:'1',ik_last_loc_v1:stale});
  res.grantedFirst=await run(Object.assign({permissions:['geolocation']},geo));
  
  const ok = res.firstPrompt.calls>=1 && res.askedNoCache.calls===0 && res.cachedPrompt.calls===0 && res.cachedPrompt.txt.includes('Palmerah')
    && res.cachedStalePrompt.calls===0 && res.grantedFresh.calls===0 && res.grantedStale.calls>=1 && res.grantedFirst.calls>=1 && res.grantedFirst.cache;
  console.log(ok?'LOC PASS':'LOC FAIL'); if(!ok){console.log(JSON.stringify(res));process.exitCode=1;}
  // notif: server overwrite with read:false after opening
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});const p=await b.newPage();
  await p.route('https://www.infokajian.app/**',r=>{const u=new URL(r.request().url());let f=u.pathname==='/'?'/index.html':u.pathname;
    if(fs.existsSync(R+f)) return r.fulfill({body:fs.readFileSync(R+f),contentType:f.endsWith('.html')?'text/html':undefined});return r.continue();});
  await p.goto('https://www.infokajian.app/');await p.waitForTimeout(5000);
  const n=await p.evaluate(async()=>{
    state.notifications=[{id:'x1',title:'A',read:false,timestamp:'2026-12-01'},{title:'B',body:'b',createdAt:{seconds:1700000000},read:false}];
    updateNotificationBadge(); const before=state.unreadCount;
    goScreen('notif'); await new Promise(r=>setTimeout(r,300));
    // simulate server snapshot replacing array with read:false
    state.notifications=[{id:'x1',title:'A',read:false,timestamp:'2026-12-01'},{title:'B',body:'b',createdAt:{seconds:1700000000},read:false}];
    goScreen('home'); await new Promise(r=>setTimeout(r,300)); updateNotificationBadge();
    const vis=[...document.querySelectorAll('#gnav .nav-badge')].filter(e=>e.style.display!=='none').length;
    return {before,after:state.unreadCount,navBadges:vis,home:document.getElementById('home-notif-badge').style.display,title:document.title};
  });
  console.log(JSON.stringify(n)); const nok=n.before===2&&n.after===0&&n.navBadges===0&&n.home==='none'; console.log(nok?'NOTIF PASS':'NOTIF FAIL'); if(!nok) process.exitCode=1;
  await b.close();
})();
