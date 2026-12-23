// Uji v1.18.0: aktivitas bernama, pengecualian data pengelola, dan tampilan Analitik baru.
// Server palsu; tidak menulis ke produksi. FOTO=/folder untuk menyimpan tangkapan layar.
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('node:vm');
const C=require('../analytics-core.js'),R=path.join(__dirname,'..'),FOTO=process.env.FOTO,D=864e5;
const now=Date.parse('2027-02-20T14:00:00+07:00');
const V=(v,ev,x)=>Object.assign({v,s:'s'+v,t:now-36e5,fd:C.hariWIB(now),dev:'android',br:'chrome',pwa:false,login:false,src:'',ev,q:''},x);
test('saring: admin, akun bertanda, dan perangkat pengelola dibuang dari semua sumber',()=>{
  const d=C.saring({users:[{id:'adm',role:'admin'},{id:'dua',role:'user',tanpa_statistik:true},{id:'u1',role:'user'}],alat:['hpku'],visits:[V('hpku','pageview:home=1'),V('x','pageview:home=1')],
    lama:[{uid:'dua'},{uid:'adm'},{uid:'u1'}],aktivitas:[{u:'dua'},{u:'u1'},{u:'adm'}]});
  a.deepEqual(d.visits.map(x=>x.v),['x']);a.deepEqual(d.lama.map(x=>x.uid),['u1']);a.deepEqual(d.aktivitas.map(x=>x.u),['u1']);a.deepEqual(d.users.map(x=>x.id),['u1']);
});
test('feed: nama hanya dari akun, kunjungan tetap tanpa nama, satu baris per perangkat per hari',()=>{
  const f=C.feed({users:[{id:'u1',name:'Asep',created_at:'2027-02-19'},{id:'u9',name:'Lama',created_at:'2026-03-01'}],
    aktivitas:[{u:'u1',k:'ingatkan',r:'k1',t:now-6e4,b:true},{u:'u1',k:'install',r:'ios',t:now-12e4,b:false},{u:'u1',k:'jurnal',r:'x',t:now,b:true},{u:'u1',k:'follow',r:'s-u',t:now-40*D,b:true},null],
    visits:[V('p','pageview:home=2,install:android=1'),V('p','kajian:k1=1',{t:now-2e6}),V('q','pageview:quran=1,install:ios=1,notif:ios-app=1,kajian:k1=1',{login:true}),V('r','vital:lcp-baik=1')]},{now,days:30});
  a.deepEqual(f.map(x=>x.jenis+':'+x.aksi.map(y=>y.k).join('+')),['akun:ingatkan','akun:install','tamu:pageview+install+kajian','login:pageview+kajian','akun:daftar']);
  a.equal(f[1].aksi[0].lama,true);a.ok(f.filter(x=>x.jenis!=='akun').every(x=>!x.nama));a.equal(f[4].harian,true);
});
test('ringkasan: orang per hari, jam, jenis perangkat, dan rentang sebelumnya',()=>{
  const e=C.flatten([V('p','pageview:home=2,kajian:k1=3'),V('p','pageview:home=1',{t:now-2*36e5}),V('q','pageview:home=1',{dev:'ios',login:true}),V('z','pageview:home=1',{t:now-10*D})]);
  const s=C.summarize(e,{now,days:7}),l=C.summarize(e,{now:now-7*D,days:7});
  a.equal(s.orang,2);a.equal(l.orang,1);a.equal(s.trend.at(-1).orang,2);a.equal(s.jam[13],3);a.equal(s.jam[12],1);a.equal(s.kajianDibuka,3);a.deepEqual(s.alat,{android:1,ios:1,desktop:0,lain:0});a.deepEqual(s.masuk,{login:1,tamu:1});
});
function pencatat(user,gagal,store={}){
  const tulis=[],c={console,URL,Uint8Array,crypto:require('node:crypto').webcrypto,setInterval:()=>1,addEventListener(){},location:{hostname:'www.infokajian.app',pathname:'/'},navigator:{userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36'},
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},fetch:async()=>({ok:true,status:200}),goScreen(){}};
  c.ikAnalyticsContext=()=>({user,screen:'home',db:{collection:k=>({doc:id=>({set:async d=>{tulis.push([k,id,JSON.parse(JSON.stringify(d))]);if(gagal)throw Object.assign(new Error('x'),{code:gagal});}})})}});
  c.globalThis=c;vm.createContext(c);for(const f of ['analytics-core.js','analytics-tracker.js'])vm.runInContext(fs.readFileSync(R+'/'+f,'utf8'),c);return {A:c.IKAnalytics,tulis,store};
}
test('aktivitas: hanya jenis yang diterangkan, sekali per sasaran, tidak untuk tamu dan pengelola',async()=>{
  const s=pencatat({id:'u1',role:'user'});a.equal(await s.A.aktivitas('ingatkan','k1'),true);await s.A.aktivitas('ingatkan','k1');await s.A.aktivitas('jurnal','x');await s.A.aktivitas('install','ios',false);
  a.deepEqual(s.tulis.map(x=>[x[0],x[1],x[2].b]),[['aktivitas','u1_ingatkan_k1',true],['aktivitas','u1_install_ios',false]]);a.deepEqual(Object.keys(s.tulis[0][2]).sort(),['b','k','r','t','u']);
  for(const u of [null,{id:'a',role:'admin'},{id:'b',role:'user',tanpa_statistik:true}]){const t=pencatat(u);await t.A.aktivitas('ingatkan','k1');a.equal(t.tulis.length,0);}
  const p=pencatat({id:'b',role:'user',tanpa_statistik:true});p.A.track('pageview','home');a.equal(p.store.ik_an_admin,'1');
  const g=pencatat({id:'u1',role:'user'},'unavailable');await g.A.aktivitas('notif','ios');await g.A.aktivitas('notif','ios');a.equal(g.tulis.length,2);
  const t=pencatat({id:'u1',role:'user'},'permission-denied');await t.A.aktivitas('notif','ios');await t.A.aktivitas('notif','ios');a.equal(t.tulis.length,1);
});
test('jenis aktivitas sama di pencatat, ringkasan, aturan, dan diterangkan di Profil',()=>{
  const b=f=>fs.readFileSync(R+'/'+f,'utf8'),daftar="['install','notif','ingatkan','follow','hadir','bagikan','kalender']";
  for(const f of ['analytics-core.js','analytics-tracker.js','firestore.rules'])a.ok(b(f).includes(daftar),f);
  const k=/function ikInfoStatistik\(\).*/.exec(b('index.html'))[0];for(const x of ['nama akunmu','memasang aplikasi','notifikasi atau pengingat','mengikuti','mencatat hadir','membagikan','kalender','mendaftar'])a.ok(k.includes(x),x);
});
test('layar admin: grafik, kalimat bernama, "Ini aku", dan teks jahat aman',{timeout:60000},async()=>{
  const {chromium}=require('playwright'),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--host-resolver-rules=MAP firestore.googleapis.com 127.0.0.1:9']});
  try{
    const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Jakarta',locale:'id-ID',deviceScaleFactor:2}),p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(String(e)));
    await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host==='www.infokajian.app'){const f=u.pathname==='/'?'/index.html':u.pathname;return fs.existsSync(R+f)?r.fulfill({body:fs.readFileSync(R+f),contentType:f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':undefined}):r.fulfill({status:404,body:''});}return u.host==='www.gstatic.com'||(FOTO&&/fonts\./.test(u.host))?r.continue():r.abort();});
    await p.addInitScript(()=>{localStorage.setItem('ik_loc_asked_v1','1');localStorage.setItem('ik_an_id_v1',JSON.stringify({id:'a'.repeat(16),fd:20810}));sessionStorage.setItem('pwa-banner-dismissed','true');});
    await p.clock.install({time:now});await p.goto('https://www.infokajian.app/');await p.waitForFunction(()=>typeof renderHome==='function');
    await p.evaluate(({now,D})=>{
      const V=(v,ev,x)=>Object.assign({v,s:'s'+v,t:now-36e5,fd:20800,dev:'android',br:'chrome',pwa:false,login:false,src:'',ev,q:''},x);window._tulis=[];
      const visits=[V('a'.repeat(16),'pageview:donation=9'),V('tamujahat','pageview:home=1,pageview:prayer=1,kajian:k1=1,install:android=1',{t:now-3e5,q:'parenting <img src=x onerror=window._xss=1>|fiqih wanita'})];
      for(let i=0;i<150;i++){const h=i*i%50;visits.push(V('d'+i%47,'pageview:home=1,pageview:'+['quran','prayer','kajian','dzikir','qibla'][i%5]+'=2,kajian:k'+(1+i%3)+'=1'+(i%9?'':',notif:android-app=1,install:android=1'),{t:now-h*D-(i*37%11)*36e5,dev:['android','android','ios','desktop'][i%47%4],login:i%47%3===0,pwa:i%47%5===0}));}
      const isi={appVisits:visits,analyticsEvents:[],pushStats:[{t:now-D,type:'reminder',kajianId:'k1',sent:40,failed:1}],users:[{id:'adm',role:'admin',name:'Pengelola',created_at:'2027-02-20'},{id:'u1',role:'user',name:'Asep Sunandar',created_at:'2027-02-18'},{id:'u2',role:'user',name:'<img src=x onerror=window._xss=1>',created_at:'2027-01-01'},{id:'u3',role:'user',name:'Akun Keduaku',created_at:'2026-05-01'},{id:'u4',role:'user',name:'Siti Nurhaliza',created_at:'2026-11-01'}],
        aktivitas:[{u:'u1',k:'ingatkan',r:'k1',t:now-12e4,b:true},{u:'u1',k:'notif',r:'ios',t:now-9e5,b:true},{u:'u1',k:'install',r:'ios',t:now-18e5,b:true},{u:'u2',k:'follow',r:'s-u1',t:now-4*36e5,b:true},{u:'u3',k:'hadir',r:'k2',t:now-5*36e5,b:true},{u:'u4',k:'hadir',r:'k2',t:now-26*36e5,b:true},{u:'u4',k:'install',r:'android',t:now-3*D,b:false}]};
      const q=k=>{const c={where:()=>c,orderBy:()=>c,limit:()=>c,get:async()=>{const l=isi[k]||[];return {size:l.length,forEach:f=>l.forEach(x=>f({id:x.id||'',data:()=>x}))};},onSnapshot:()=>()=>{},doc:id=>({get:async()=>({exists:false}),set:async d=>{_tulis.push(['set',k,id,d]);},update:async d=>{_tulis.push(['update',k,id,d]);}})};return c;};
      DB.speakers=[{id:'u1',full_name:'Ustadz Ahmad Zaini'}];DB.mosques=[];DB.kajian=[['k1','Fiqih Sholat untuk Pemula'],['k2','Tafsir Surat Al-Kahfi'],['k3','Adab Menuntut Ilmu']].map(x=>({id:x[0],title:x[1],speaker_id:'u1',date:'2027-02-21',time:'09:00',status:'approved'}));
      Object.assign(isi,{kajian:DB.kajian,speakers:DB.speakers,mosques:[]});
      window.db=db={collection:q};state.user={id:'adm',role:'admin',name:'Pengelola'};goScreen('admin');
    },{now,D});
    const foto=n=>FOTO?p.locator('#admin-content').screenshot({path:FOTO+'/'+n+'.png'}):0,teks=()=>p.locator('#ik-an-body').innerText();
    await p.evaluate(()=>setAdminTab('analytics',document.querySelectorAll('#admin-tabs .tab')[4]));await p.locator('.ia .akt').first().waitFor(); // tanpa tombol "Muat Data"
    await p.clock.runFor(600);if(FOTO)await p.screenshot({path:FOTO+'/insight-atas.png'});
    let t=await teks();for(const x of ['Asep Sunandar mengaktifkan pengingat untuk Fiqih Sholat untuk Pemula','Asep Sunandar mengaktifkan notifikasi','Asep Sunandar memasang aplikasi','mengikuti Ustadz Ahmad Zaini','Akun Keduaku mencatat hadir di Tafsir Surat Al-Kahfi','2 menit lalu','dibanding 30 hari sebelumnya','Siapa yang datang','Jam ramai','fiqih wanita'])a.ok(t.includes(x),x+'\n'+t.slice(0,1800));
    a.ok(!t.includes('Tamu Android'));await p.getByRole('button',{name:'Kunjungan'}).click();a.match(await teks(),/Tamu Android memasang aplikasi, melihat Fiqih Sholat untuk Pemula, dan membuka Waktu Sholat/);if(FOTO)await p.locator('.ia section',{hasText:'Aktivitas terbaru'}).screenshot({path:FOTO+'/kunjungan.png'});await p.getByRole('button',{name:'Bernama'}).click();
    a.ok(!t.includes('Pengelola')&&!t.includes('Donasi'),'data admin ikut terhitung');
    a.deepEqual(await p.evaluate(()=>_tulis),[['set','adminSettings','analitik',{alat:['a'.repeat(16)]}]]);
    if(FOTO){await p.setViewportSize({width:390,height:3600});await foto('insight');await p.setViewportSize({width:390,height:844});}
    await p.locator('#ik-an-grafik').click({position:{x:2,y:50}});a.match(await p.locator('#ik-an-titik').innerText(),/22 Jan/);
    const baris=p.locator('.akt',{hasText:'Akun Keduaku'});await baris.getByRole('button',{name:/Pilihan/}).click();await baris.getByRole('button',{name:'Ini aku, jangan hitung'}).click();await p.waitForFunction(()=>_tulis.length===2);
    a.deepEqual(await p.evaluate(()=>_tulis[1]),['update','users','u3',{tanpa_statistik:true}]);t=await teks();a.ok(!t.slice(0,t.indexOf('Data lengkap')).includes('Akun Keduaku'));
    await p.getByRole('button',{name:'Semua'}).first().click();await p.locator('.akt',{hasText:'Tamu Android memasang'}).first().getByRole('button',{name:/Pilihan/}).click();await p.locator('.akt',{hasText:'Tamu Android memasang'}).first().getByRole('button',{name:/Ini aku/}).click();await p.waitForFunction(()=>_tulis.length===3);
    a.deepEqual(await p.evaluate(()=>_tulis[2][3].alat),['a'.repeat(16),'tamujahat']);
    await p.getByRole('button',{name:'Bernama'}).click();a.ok(!/Tamu (Android|iPhone)/.test(await p.locator('.ia section',{hasText:'Aktivitas terbaru'}).innerText()));
    await p.getByRole('button',{name:'7 hari'}).click();a.match(await teks(),/dibanding 7 hari sebelumnya/);
    await p.locator('#ik-an-rinci summary').click();await p.getByRole('button',{name:'Komputer',exact:true}).click();a.match(await p.locator('#ik-an-rinci-isi').innerText(),/Tidak ikut dihitung[\s\S]*Akun Keduaku/);
    if(FOTO){await p.setViewportSize({width:390,height:5200});await foto('insight-rinci');}
    await p.locator('[data-kembali=akun]').click();await p.waitForFunction(()=>_tulis.length===4);a.deepEqual(await p.evaluate(()=>_tulis[3][3]),{tanpa_statistik:false});
    for(const w of [320,390]){await p.setViewportSize({width:w,height:844});a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.ia *')].every(e=>e.closest('svg')||e.getBoundingClientRect().right<=innerWidth+1)),'melebar di '+w);}
    a.equal(await p.evaluate(()=>window._xss),undefined);a.deepEqual(err,[]);
  }finally{await b.close();}
});
