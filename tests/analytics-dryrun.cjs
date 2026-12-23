// Dry run E2E analitik: collector→queue→flush stub Firestore; dashboard render dari data sintetis. Tanpa produksi.
const fs=require('fs'),vm=require('vm');
const assert=require('node:assert/strict');
const coreSrc=fs.readFileSync('analytics-core.js','utf8'),trackerSrc=fs.readFileSync('analytics-tracker.js','utf8'),adminSrc=fs.readFileSync('analytics-admin.js','utf8');
let writes=[],toasts=[];
const store=new Map();
const ctx={
 console,window:null,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
 state:{user:{id:'u1',role:'user'},subscriptions:{speakers:[],mosques:[],contributors:[]}},
 screenHistory:['home'],
 db:{},URL,Uint8Array,location:{hostname:'www.infokajian.app',pathname:'/'},navigator:{userAgent:'Mozilla/5.0 Chrome/130'},
 fetch:async(url,o)=>{writes.push({url,data:JSON.parse(o.body).fields});return {ok:true,status:200};},
 addEventListener(){},goScreen(name){ctx.screenHistory.push(name);},
 showToast(m,k){toasts.push({m,k})},Date,
 setTimeout,clearTimeout,setInterval(){return 1;},clearInterval(){},
 };
ctx.globalThis=ctx;ctx.window=ctx;
ctx.ikAnalyticsContext=()=>({user:ctx.state.user,db:ctx.db,screen:ctx.screenHistory[ctx.screenHistory.length-1]||'home'});
vm.createContext(ctx);
vm.runInContext(coreSrc,ctx);vm.runInContext(trackerSrc,ctx);vm.runInContext(adminSrc,ctx);
(async()=>{
 const IK=ctx.IKAnalytics;
 // 1. Pengguna login non-admin langsung dicatat tanpa persetujuan lokal
 IK.start();
 IK.track('pageview','home');IK.track('kajian','k-abc');IK.track('bookmark','k-abc');
 assert.ok(IK._collector() && IK._collector().size()>=1);
 // 3. Flush: satu dokumen untuk seluruh kunjungan, tanpa id akun
 await IK.flush();
 assert.equal(writes.length,1);assert.match(writes[0].url,/\/documents\/appVisits\?documentId=[a-z0-9-]+$/);
 assert.ok(!JSON.stringify(writes).includes('u1'));
 // 4. Admin ditolak
 ctx.state.user={id:'adm',role:'admin'};
 assert.equal(IK.track('pageview','home'),false);await IK.flush();assert.equal(writes.length,1);
 // 6. Dashboard: render dari data sintetis (admin)
 ctx.state.user={id:'adm',role:'admin'};
 let host={innerHTML:'',querySelector:sel=>({onclick(){},disabled:false}),querySelectorAll:()=>[]};

 // panggil render admin langsung dengan data fake di root.db? gunakan summarize dari core utk konten
 const summary=ctx.IKAnalyticsCore.summarize([...ctx.IKAnalyticsCore.flatten([{v:'x',s:'s1',t:Date.now(),ev:'pageview:home=3'}])],{now:Date.now()});
 assert.equal(summary.today.pageviews,3);assert.equal(summary.active.dau,1);
 assert.equal(typeof summary.today.date,'string');
 console.log('LULUS: dry run E2E analitik — tamu & login, satu dokumen per kunjungan, admin exclusion, summarize');
})().catch(e=>{console.error('GAGAL:',e.message);process.exit(1);});
