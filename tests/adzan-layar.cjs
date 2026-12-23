// Uji layar Notifikasi Adzan, pemutar, kartu, dan simpan ke akun. Semua jaringan luar dipalsukan.
// Jalankan: CHROMIUM_PATH=/path/chrome node tests/adzan-layar.cjs   (FOTO=/folder untuk menyimpan tangkapan layar)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const R=process.env.REPO||path.join(__dirname,'..'),FOTO=process.env.FOTO||'';
const J=o=>({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
const kota=[['1221','KOTA BEKASI'],['1203','KAB. BEKASI']].concat(Array.from({length:500},(_,i)=>['x'+i,'KAB. UJI'+i]));
const bks={lat:-6.24,lng:106.99,city:'Kota Bekasi',district:'Bekasi Selatan',cc:'id',kota:'Kota Bekasi',kab:''};
async function siap(b,{geo=bks,izin,url='/',atur}={}){
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'Asia/Jakarta',locale:'id-ID'});
  if(izin)await ctx.grantPermissions(['notifications'],{origin:'https://www.infokajian.app'});
  const p=await ctx.newPage();p._err=[];p._mp3=[];p.on('pageerror',e=>p._err.push(String(e)));
  await p.route('**/*',r=>{const u=new URL(r.request().url());
    if(u.host==='www.infokajian.app'){const f=u.pathname==='/'?'/index.html':u.pathname;if(!fs.existsSync(R+f))return r.fulfill({status:404,body:''});
      if(f.endsWith('.mp3')){p._mp3.push(f);if(p._mp3Mati)return r.abort();}
      return r.fulfill({body:fs.readFileSync(R+f),contentType:f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':f.endsWith('.mp3')?'audio/mpeg':f.endsWith('.webp')?'image/webp':f.endsWith('.png')?'image/png':'application/octet-stream'});}
    if(u.host==='www.gstatic.com')return r.continue();
    if(u.host==='api.myquran.com'){if(u.pathname.endsWith('/semua'))return r.fulfill(J({data:kota.map(k=>({id:k[0],lokasi:k[1]}))}));const q=u.pathname.split('/'),y=q[5],m=q[6];
      return r.fulfill(J({data:{jadwal:Array.from({length:new Date(+y,+m,0).getDate()},(_,i)=>({date:`${y}-${m}-${String(i+1).padStart(2,'0')}`,imsak:'04:00',subuh:'04:10',terbit:'05:33',dhuha:'06:01',dzuhur:'11:54',ashar:'15:20',maghrib:'18:09',isya:'19:24'}))}}));}
    return r.abort();});
  await p.addInitScript(([g,a])=>{if(sessionStorage.getItem('uji'))return;sessionStorage.setItem('uji','1');localStorage.setItem('ik_loc_asked_v1','1');if(g)localStorage.setItem('ik_last_loc_v1',JSON.stringify(Object.assign({ts:Date.now()},g)));if(a)localStorage.setItem('ik_adzan_v1',JSON.stringify(a));sessionStorage.setItem('pwa-banner-dismissed','true');},[geo,atur]);
  await p.goto('https://www.infokajian.app'+url);await p.waitForFunction(()=>typeof IKAdzan==='object'&&typeof renderHome==='function'&&typeof IKIbadah==='object');await p.waitForTimeout(1200);
  if(geo)await p.waitForFunction(()=>ikTimesReady());
  return p;
}
const nyala={on:true,sholat:['Subuh','Dzuhur','Ashar','Maghrib','Isya'],suara:'zahrani',subuh:'doha-subuh',ubah:1};
// Jadikan sebuah sholat masuk waktunya sekarang.
const tiba=(p,n)=>p.evaluate(n=>{const d=new Date();if(d.getSeconds()>50)d.setSeconds(0);IK_TIMES[IK_NAMES.indexOf(n)]=ikFmt(d.getHours()*60+d.getMinutes());IK_TIMES_KEY=ikTimesKey();IKAdzan.detak();},n);
const st=p=>p.evaluate(()=>IKAdzan._uji.keadaan());
const tunggu=(p,s)=>p.waitForFunction(s=>IKAdzan._uji.keadaan().status===s,s,{timeout:8000});
const foto=(p,n)=>FOTO?p.waitForTimeout(350).then(()=>p.screenshot({path:path.join(FOTO,n+'.png')})):null;
const K=[],uji=(n,f)=>K.push([n,f]);

uji('Layar pengaturan: awalnya mati, semua suara ada berkasnya, pilihan tersimpan',async b=>{const p=await siap(b);
  await p.evaluate(()=>goScreen('ibadah'));await p.click('text=Notifikasi Adzan');assert.equal(await p.locator('.ad-sw').count(),1);assert.equal(await p.locator('.ad-sw.on').count(),0);await foto(p,'1-mati');
  const s=await p.evaluate(()=>IKAdzan._uji.suara.map(x=>x.id));for(const i of s)assert.ok(fs.statSync(`${R}/audio/adzan/${i}.mp3`).size>5e5,i);assert.equal(new Set(s).size,s.length);
  await p.click('[aria-label="Notifikasi adzan"]');assert.equal(await p.locator('.ad-sw.on').count(),6);await p.click('[aria-label="Adzan Dzuhur"]');await p.click('#ad-suara >> text=Hafiz Mustafa Özcan');await p.click('#ad-subuh >> text=Tanpa suara adzan');
  const a=await p.evaluate(()=>IKAdzan._uji.atur());assert.deepEqual(a.sholat,['Subuh','Ashar','Maghrib','Isya']);assert.equal(a.suara,'ozcan');assert.equal(a.subuh,'bisu');await foto(p,'2-aktif');
  await p.reload();await p.waitForFunction(()=>typeof IKAdzan==='object');assert.equal(await p.evaluate(()=>IKAdzan._uji.atur().suara),'ozcan');
  await p.evaluate(()=>goScreen('adzan'));for(const n of ['Subuh','Ashar','Maghrib','Isya'])await p.click(`[aria-label="Adzan ${n}"]`);assert.equal((await p.evaluate(()=>IKAdzan._uji.atur())).on,false);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(p._err,[]);});
uji('Contoh suara: putar, ganti, berhenti saat pindah layar',async b=>{const p=await siap(b);await p.evaluate(()=>goScreen('adzan'));
  await p.click('[aria-label="Dengarkan Mansour Al-Zahrani"]');await tunggu(p,'putar');assert.equal((await st(p)).main,'zahrani');await p.click('[aria-label="Dengarkan Ahmad al-Nafees"]');await tunggu(p,'putar');assert.equal((await st(p)).main,'nafees');
  assert.equal(await p.locator('[aria-label^="Hentikan"]').count(),1);await p.evaluate(()=>goScreen('prayer'));assert.equal((await st(p)).main,'');
  await p.waitForSelector('#ad-ringkas');await foto(p,'3-sholat');p._mp3Mati=true;await p.click('#ad-ringkas');await p.click('[aria-label="Dengarkan Hafiz Mustafa Özcan"]');await tunggu(p,'gagal');assert.deepEqual(p._err,[]);});
uji('Waktu sholat masuk: kartu dan adzan pilihan, sekali saja, tombol kembali menghentikan',async b=>{const p=await siap(b,{atur:nyala});await p.mouse.click(5,400);await p.evaluate(()=>goScreen('prayer'));
  await tiba(p,'Maghrib');await tunggu(p,'putar');let s=await st(p);assert.equal(s.main,'zahrani');assert.equal(s.kartu.n,'Maghrib');await foto(p,'4-kartu');
  await p.click('text=Doa sesudah adzan');await p.waitForSelector('.ad-ar');await foto(p,'5-doa');
  await p.evaluate(()=>goScreen('kajian'));assert.equal((await st(p)).main,'zahrani');
  await p.goBack();await p.waitForTimeout(300);s=await st(p);assert.equal(s.main,'');assert.equal(s.kartu,null);assert.equal(await p.evaluate(()=>document.querySelector('.screen.active').id),'scr-kajian');
  await tiba(p,'Maghrib');assert.equal((await st(p)).kartu,null);
  await tiba(p,'Subuh');await tunggu(p,'putar');assert.equal((await st(p)).main,'doha-subuh');await p.click('text=Hentikan suara');assert.equal((await st(p)).main,'');assert.ok(await p.isVisible('text=Putar adzan'));assert.deepEqual(p._err,[]);});
uji('Sholat yang dimatikan, tanpa suara, dan setoran tidak memutar adzan',async b=>{const p=await siap(b,{atur:{...nyala,suara:'bisu',sholat:['Maghrib','Subuh']}});
  await tiba(p,'Ashar');assert.equal((await st(p)).kartu,null);await tiba(p,'Maghrib');let s=await st(p);assert.equal(s.kartu.n,'Maghrib');assert.equal(s.main,'');await p.evaluate(()=>IKAdzan.tutup());
  await p.evaluate(()=>{_sv.ses={};});await tiba(p,'Subuh');s=await st(p);assert.equal(s.kartu.setoran,true);assert.equal(s.main,'');assert.deepEqual(p._mp3,[]);
  assert.equal(await p.evaluate(()=>IKAdzan._uji.jatuhTempo(18*3600+9*60-1,IK_TIMES.map(()=>'18:09'),['Isya'])),null);assert.equal(await p.evaluate(()=>IKAdzan._uji.jatuhTempo(18*3600+9*60+90,IK_TIMES.map(()=>'18:09'),['Isya'])),null);});
uji('Putar otomatis ditolak browser: tombol Putar adzan tetap bisa',async b=>{const p=await siap(b,{atur:nyala});
  // evaluate() Playwright dihitung browser sebagai sentuhan pengguna, jadi penolakannya ditiru di sini.
  await p.evaluate(()=>{const P=HTMLMediaElement.prototype,asli=P.play;P.play=function(){P.play=asli;return Promise.reject(new DOMException('x','NotAllowedError'));};});
  await tiba(p,'Isya');await tunggu(p,'blokir');await foto(p,'6-blokir');await p.click('text=Putar adzan');await tunggu(p,'putar');assert.deepEqual(p._err,[]);});
uji('Ketukan notifikasi: baru diputar, lama hanya kartu, isi ngawur diabaikan',async b=>{
  let p=await siap(b,{atur:nyala,url:`/?adzan=Maghrib&jam=18:09&ts=${Date.now()-60e3}`});await tunggu(p,'putar');assert.equal((await st(p)).kartu.jam,'18:09');assert.equal(await p.evaluate(()=>location.search),'');await p.evaluate(()=>IKAdzan.tutup());
  await p.evaluate(()=>IKAdzan.bukaNotif({sholat:'Ashar',jam:'<b>',ts:String(Date.now()-3600e3)}));let s=await st(p);assert.equal(s.kartu.n,'Ashar');assert.equal(s.kartu.jam,'');assert.equal(s.main,'');await p.evaluate(()=>IKAdzan.tutup());
  await p.evaluate(()=>IKAdzan.bukaNotif({sholat:'<img src=x onerror=alert(1)>'}));assert.equal((await st(p)).kartu,null);
  await p.evaluate(()=>IKAdzan.dariPush({sholat:'Isya',jam:'19:24',ts:String(Date.now())}));await tunggu(p,'putar');await p.evaluate(()=>{IKAdzan.tutup();IKAdzan.dariPush({sholat:'Isya',jam:'19:24',ts:String(Date.now())});});assert.equal((await st(p)).kartu,null);assert.deepEqual(p._err,[]);});
uji('Akun: tersimpan sekali, ikut kota, pilihan perangkat lain dipakai, keluar akun aman',async b=>{const p=await siap(b,{atur:nyala});
  const r=await p.evaluate(async()=>{const W=[],t=()=>new Promise(r=>setTimeout(r,60));const asli=db;db={collection:c=>({doc:i=>({set:async(d,o)=>{W.push([c,i,JSON.parse(JSON.stringify(d)),o]);}})})};window.firebase={firestore:{FieldValue:{serverTimestamp:()=>'S'}}};
    const o={};await IKAdzan.sinkron();o.tamu=W.length;state.user={id:'u1',name:'A'};_userDataLoaded=false;await IKAdzan.sinkron();o.belumMuat=W.length;_userDataLoaded=true;
    await IKAdzan.sinkron();await IKAdzan.sinkron();o.w1=W.slice();
    const jauh={on:true,sholat:['Isya'],suara:'nafees',subuh:'bisu',ubah:Date.now()+5};IKAdzan.dariAkun(jauh);await IKAdzan.sinkron();o.dariLain=[IKAdzan._uji.atur(),W.length];
    IKAdzan.dariAkun({on:false,ubah:5});o.lama=IKAdzan._uji.atur().on;
    IKAdzan.keluar();state.user={id:'u2',name:'B'};await IKAdzan.sinkron();o.u2diam=W.length;IKAdzan.dariAkun(null);await IKAdzan.sinkron();o.u2=W[W.length-1];
    IKAdzan.nyala();await t();await IKAdzan.sinkron();o.mati=W[W.length-1][2].adzan;o.n=W.length;db=asli;state.user=null;return o;});
  assert.equal(r.tamu,0);assert.equal(r.belumMuat,0);assert.equal(r.w1.length,1);const [c,i,d,o]=r.w1[0];assert.deepEqual([c,i,o],['userData','u1',{mergeFields:['adzan']}]);
  assert.deepEqual(d,{adzan:{at:'S',on:true,sholat:nyala.sholat,suara:'zahrani',subuh:'doha-subuh',ubah:1,sumber:{id:'1221',kota:'Kota Bekasi'},tz:'Asia/Jakarta'}});
  assert.equal(r.dariLain[0].suara,'nafees');assert.equal(r.dariLain[1],1);assert.equal(r.lama,true);assert.equal(r.u2diam,1);assert.equal(r.u2[1],'u2');assert.equal(r.u2[2].adzan.suara,'nafees');assert.equal(r.mati.on,false);assert.equal(r.mati.sumber,undefined);assert.equal(r.n,3);assert.deepEqual(p._err,[]);});
uji('Keterangan jujur: lokasi kosong, tamu, izin',async b=>{let p=await siap(b,{geo:null,atur:nyala});await p.evaluate(()=>goScreen('adzan'));assert.ok(await p.isVisible('text=Lokasi belum aktif'));await foto(p,'7-lokasi');
  p=await siap(b,{atur:nyala,izin:true});await p.evaluate(()=>goScreen('adzan'));const g=await p.evaluate(()=>[Notification.permission,document.querySelector('.ad-warn')&&document.querySelector('.ad-warn').innerText]);if(g[0]==='granted')assert.match(g[1],/Masuk dulu/);else assert.match(g[1],/Notifikasi/);
  assert.ok(await p.isVisible('text=Aplikasi tertutup:'));await p.evaluate(()=>IKAdzan.coba());await tunggu(p,'putar');assert.deepEqual(p._err,[]);});
(async()=>{const pilih=process.env.BAGIAN?process.env.BAGIAN.split('/').map(Number):[1,1];let gagal=0,n=0;
  for(let i=0;i<K.length;i++){if(i%pilih[1]!==pilih[0]-1)continue;const [nama,f]=K[i];const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--autoplay-policy=no-user-gesture-required']});n++;
    try{await f(b);console.log('ok -',nama);}catch(e){gagal++;console.log('GAGAL -',nama,'\n   ',String(e.stack||e).split('\n').slice(0,14).join('\n    '));}await b.close();}
  console.log(`${n-gagal}/${n} lulus`);process.exit(gagal?1:0);})();
