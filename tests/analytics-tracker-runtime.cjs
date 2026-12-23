const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const core=fs.readFileSync('analytics-core.js','utf8'),tracker=fs.readFileSync('analytics-tracker.js','utf8');
const EV=/^[a-z]+:[a-zA-Z0-9_-]+=[0-9]+(,[a-z]+:[a-zA-Z0-9_-]+=[0-9]+)*$/;
function boot({user=null,store={},status=()=>200,host='www.infokajian.app',webdriver=false,ua='Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36',antre}={}){
 const ctx={user,screen:'home',versi:'9.9.9'},kirim=[],dengar={},c={console,URL,Uint8Array,crypto:require('node:crypto').webcrypto,setInterval:()=>1,innerWidth:390,innerHeight:844,
  addEventListener:(n,f)=>{(dengar[n]=dengar[n]||[]).push(f)},location:{hostname:host,pathname:'/'},navigator:{userAgent:ua,webdriver},
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  fetch:(url,o)=>{const m=/documents\/(\w+)\?documentId=(.+)$/.exec(url),f=JSON.parse(o.body).fields,isi={};for(const k in f)isi[k]=Object.values(f[k])[0];kirim.push({koleksi:m[1],id:m[2],isi,opsi:o});const s=status(kirim.length);return s instanceof Error?Promise.reject(s):Promise.resolve({ok:s<300,status:s});},
  ikAnalyticsContext:()=>ctx,goScreen(n){ctx.screen=n},_ikCatatQ:antre};
 c.globalThis=c;vm.createContext(c);vm.runInContext(core,c);vm.runInContext(tracker,c);return {c,A:c.IKAnalytics,ctx,kirim,store,dengar};
}
test('tamu dicatat dan satu kunjungan menjadi satu dokumen',async()=>{
 const s=boot({store:{ik_src_v1:'ig-bio'},antre:[['fitur','bagikan',0],['cari?','Fiqih Wanita',0],['install','android',1]]});s.A.start();s.c.goScreen('quran');s.A.track('kajian','k1');
 assert.equal(await s.A.flush(),true);assert.equal(s.kirim.length,1);const {koleksi,id,isi,opsi}=s.kirim[0];
 assert.equal(koleksi,'appVisits');assert.match(id,/^[a-z0-9-]{16,60}$/);assert.match(isi.v,/^[a-z0-9]{16}$/);assert.match(isi.s,/^[a-z0-9]{10}$/);assert.match(isi.ev,EV);
 for(const x of ['pageview:home=1','pageview:quran=1','kajian:k1=1','fitur:bagikan=1','install:android=1','cari:kosong=1'])assert.ok(isi.ev.split(',').includes(x),x);
 assert.equal(isi.q,'fiqih wanita');assert.equal(isi.src,'ig-bio');assert.equal(isi.login,false);assert.equal(isi.dev,'android');assert.equal(opsi.keepalive,true);
 assert.deepEqual(Object.keys(isi).sort(),['br','dev','ev','fd','login','pwa','q','s','src','t','v']);
});
test('admin, robot, dan alamat uji tidak pernah dicatat; perangkat admin tetap dikecualikan setelah keluar',async()=>{
 const s=boot({user:{id:'x',role:'admin'}});s.A.start();s.A.track('pageview','home');await s.A.flush();s.ctx.user=null;s.A.track('pageview','home');await s.A.flush();assert.equal(s.kirim.length,0);
 for(const o of [{webdriver:true},{host:'localhost'},{host:'infokajian-git-x.vercel.app'},{ua:'Googlebot/2.1'}]){const b=boot(o);b.A.start();b.A.track('kajian','k');await b.A.flush();b.A.error('x is not defined');assert.equal(b.kirim.length,0,JSON.stringify(o));}
});
test('gagal jaringan disimpan dan dicoba lagi dengan id sama, juga setelah halaman ditutup',async()=>{
 const s=boot({status:n=>n===1?new Error('offline'):200});s.A.start();await s.A.flush();assert.equal(s.A._pendingSize(),1);
 const b=boot({store:s.store});b.A.start();await b.A.flush();assert.equal(b.A._pendingSize(),0);assert.ok(b.kirim.some(x=>x.id===s.kirim[0].id));
 assert.equal(JSON.parse(s.store.ik_an_tunda_v1).length,0);
});
test('ditolak aturan tidak diulang; sudah tersimpan dianggap berhasil; antrean gagal dibatasi',async()=>{
 const t=boot({status:()=>403});t.A.start();assert.equal(await t.A.flush(),false);assert.equal(t.A._pendingSize(),0);
 const d=boot({status:()=>409});d.A.start();assert.equal(await d.A.flush(),true);
 const g=boot({status:()=>503});g.A.start();for(let i=0;i<15;i++){g.A.track('kajian','k'+i);await g.A.flush();}assert.equal(g.A._pendingSize(),10);
});
test('data panjang dipecah di bawah batas aturan',async()=>{const s=boot();s.A.start();for(let i=0;i<59;i++)s.A.track('kajian','k'+i+'x'.repeat(95));await s.A.flush();assert.ok(s.kirim.length>=2);s.kirim.forEach(x=>assert.ok(x.isi.ev.length<=4000&&EV.test(x.isi.ev)));assert.equal(new Set(s.kirim.map(x=>x.id)).size,s.kirim.length);});
test('dikirim saat halaman disembunyikan dan kejadian sekali tidak dobel',async()=>{const s=boot();s.A.start();assert.equal(s.A.sekali('notif','ios'),true);assert.equal(s.A.sekali('notif','ios'),false);s.dengar.pagehide[0]();await new Promise(r=>setImmediate(r));assert.equal(s.kirim.length,1);s.dengar.pagehide[0]();await new Promise(r=>setImmediate(r));assert.equal(s.kirim.length,1);});
test('kata pencarian dibersihkan: email, nomor, dan simbol tidak ikut',()=>{const {A}=boot();assert.equal(A._bersih('budi@mail.com'),'');assert.equal(A._bersih('08123456789'),'');assert.equal(A._bersih('ab'),'');assert.equal(A._bersih(' Ustadz <b>Ahmad|x '),'ustadz b ahmad x');});
test('error: disensor, dibatasi, dan pesan bising diabaikan',()=>{
 const s=boot();s.A.start();assert.equal(s.A.error('Script error.'),false);assert.equal(s.A.error('x','chrome-extension://a/b.js'),false);
 assert.equal(s.A.error('gagal budi@mail.com di https://a.id/x?token=rahasia no 08123456789','https://www.infokajian.app/index.html?kajian=1',10,5),true);
 const e=s.kirim[0].isi;assert.equal(s.kirim[0].koleksi,'appErrors');assert.doesNotMatch(JSON.stringify(e),/budi|rahasia|0812/);assert.equal(e.at,'index.html:10:5');assert.equal(e.ver,'9.9.9');
 assert.equal(s.A.error('gagal budi@mail.com di https://a.id/x?token=rahasia no 08123456789'),false);s.A.error('e2 xx');s.A.error('e3 xx');assert.equal(s.A.error('e4 xx'),false);assert.equal(s.kirim.length,3);
});
test('saran memakai id tetap dan melaporkan gagal, ditolak, atau berhasil',async()=>{
 const s=boot({status:n=>[new Error('x'),403,200][n-1]}),d={id:s.A.idBaru(),cat:'usul',teks:'  tolong tambah ',ref:'k1',layar:'detail'};assert.match(d.id,/^f[a-z0-9]{19}$/);
 assert.equal(await s.A.saran(d),'ulang');assert.equal(await s.A.saran(d),'tolak');assert.equal(await s.A.saran(d),'ok');assert.equal(new Set(s.kirim.map(x=>x.id)).size,1);
 assert.deepEqual(Object.keys(s.kirim[0].isi).sort(),['br','cat','dev','pwa','ref','scr','size','status','t','text','ver']);assert.equal(s.kirim[0].isi.text,'tolong tambah');
});
