// Uji v1.16.0: keterangan kajian terupdate, jadwal sholat resmi, tombol kembali, simpan admin, menu ibadah.
// Semua jaringan luar dipalsukan; tidak menulis ke server. Jalankan: CHROMIUM_PATH=/path/chrome node tests/ibadah-update.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const assert=require('node:assert/strict');
const R=process.env.REPO||path.join(__dirname,'..');
const J=o=>({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
const hari=(y,m)=>new Date(y,m,0).getDate();
const kota=[['1219','KOTA BANDUNG'],['1204','KAB. BANDUNG'],['1301','KOTA JAKARTA']].concat(Array.from({length:500},(_,i)=>['x'+i,'KAB. UJI'+String.fromCharCode(65+i%26,65+Math.floor(i/26))]));
let modeKmg='ok',modeAla='ok',salahKota=false;
async function siap(b,geo){
  const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Jakarta',locale:'id-ID'});
  const p=await ctx.newPage();p._err=[];p.on('pageerror',e=>p._err.push(String(e)));
  await p.route('**/*',r=>{const u=new URL(r.request().url());
    if(u.host==='www.infokajian.app'){const f=u.pathname==='/'?'/index.html':u.pathname;return fs.existsSync(R+f)?r.fulfill({body:fs.readFileSync(R+f),contentType:f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':undefined}):r.fulfill({status:404,body:''});}
    if(u.host==='www.gstatic.com')return r.continue();
    if(u.host==='api.myquran.com'){ if(modeKmg!=='ok')return r.abort(); if(u.pathname.endsWith('/semua'))return r.fulfill(J({data:kota.map(k=>({id:k[0],lokasi:k[1]}))}));
      const [,,,,,,y,m]=['',...u.pathname.split('/')];const s=salahKota?'05:10':'04:09';
      return r.fulfill(J({data:{jadwal:Array.from({length:hari(+y,+m)},(_,i)=>({date:`${y}-${m}-${String(i+1).padStart(2,'0')}`,imsak:'03:59',subuh:s,terbit:'05:25',dhuha:'05:54',dzuhur:'11:52',ashar:'15:18',maghrib:'18:12',isya:'19:23'}))}}));}
    if(u.host==='api.aladhan.com'){ if(modeAla==='mati')return r.abort(); const q=u.pathname.split('/');const x=modeAla==='rusak'?'bad':null;
      return r.fulfill(J({data:Array.from({length:hari(+q[3],+q[4])},()=>({timings:{Imsak:x||'03:56 (WIB)',Fajr:x||'04:06 (WIB)',Sunrise:x||'05:29 (WIB)',Dhuhr:x||'11:48 (WIB)',Asr:x||'15:15 (WIB)',Maghrib:x||'18:08 (WIB)',Isha:x||'19:20 (WIB)'}}))}));}
    return r.abort();});
  await p.addInitScript(g=>{localStorage.setItem('ik_loc_asked_v1','1');if(g)localStorage.setItem('ik_last_loc_v1',JSON.stringify(Object.assign({ts:Date.now()},g)));sessionStorage.setItem('pwa-banner-dismissed','true');},geo);
  await p.goto('https://www.infokajian.app/');await p.waitForFunction(()=>typeof IKIbadah==='object'&&typeof renderHome==='function');await p.waitForTimeout(2500);
  await p.evaluate(()=>{_catalogLoaded.kajian=_catalogLoaded.speakers=_catalogLoaded.mosques=true;});
  return p;
}
const bdg={lat:-6.914,lng:107.609,city:'Kota Bandung',district:'Sumur Bandung',cc:'id',kota:'Kota Bandung',kab:''};
const K=[];const uji=(n,f)=>K.push([n,f]);

uji('Keterangan terupdate: waktu asli, tanpa kiriman pending/ditolak dan cap waktu ngawur',async b=>{const p=await siap(b);
  const r=await p.evaluate(()=>{const n=Date.now(),j=36e5,bsk=addDays(today(),1);
    DB.speakers=[];DB.mosques=[];
    DB.kajian=[{id:'a',title:'A',date:bsk,time:'09:00',status:'approved',created_ms:n-5*j},{id:'b',title:'B',date:bsk,time:'10:00',status:'approved',created_ms:n-90*j,approved_ms:n-3*j},{id:'c',title:'C',date:bsk,status:'pending',created_ms:n-j},{id:'d',title:'D',date:bsk,status:'cancelled',rejected:true,updated_ms:n-j},{id:'e',title:'E',date:bsk,status:'approved',created_ms:n+90*j}];
    renderHome();const t1=document.getElementById('home-updated').innerText,u1=ikInfoUpdate(),harap=ikWaktuWIB(n-3*j);
    DB.kajian[0].updated_ms=n-60e3;renderHome();const t2=document.getElementById('home-updated').innerText;
    const atas=document.getElementById('home-updated').compareDocumentPosition(document.getElementById('nearby-list'))&4;
    DB.kajian=[];renderHome();return {t1,t2,u1,sel:n-3*j,harap,atas,kosong:document.getElementById('home-updated').style.display};});
  assert.equal(r.u1.ms,r.sel);assert.equal(r.u1.baru,2);assert.match(r.t1,/3 jam lalu/);assert.ok(r.t1.includes(r.harap));assert.match(r.harap,/ pukul \d\d\.\d\d WIB$/);
  assert.match(r.t2,/baru saja/);assert.ok(r.atas);assert.equal(r.kosong,'none');assert.deepEqual(p._err,[]);});
uji('Jam keterangan selalu WIB',async b=>{const p=await siap(b);assert.equal(await p.evaluate(()=>ikWaktuWIB(Date.UTC(2026,11,22,22,25))),'Rabu, 23 Desember 2026 pukul 05.25 WIB');});
uji('Jadwal sholat: resmi Kemenag, kota bukan kabupaten',async b=>{modeKmg='ok';modeAla='ok';const p=await siap(b,bdg);
  const r=await p.evaluate(async()=>{state.location=state.location||null;await ikFetchTimes();return {t:IK_TIMES,k:Object.values(_ikJwMem).map(x=>x.src+' '+x.kota)}});
  assert.deepEqual(r.t,['04:09','05:25','11:52','15:18','18:12','19:23']);assert.ok(r.k.every(x=>x==='kemenag KOTA BANDUNG'));
  assert.deepEqual(await p.evaluate(()=>{const L=[['1','KOTA BANDUNG'],['2','KAB. BANDUNG'],['3','KOTA JAKARTA']];return [ikKotaCocok(L,{kab:'Kabupaten Bandung'}),ikKotaCocok(L,{kota:'Jakarta Selatan'}),ikKotaCocok(L,{city:'Kuala Lumpur'})].map(x=>x&&x[0]);}),['2','3',null]);
  const n=await p.evaluate(async()=>{goScreen('prayer');ikPrayerMode('bulan');await new Promise(r=>setTimeout(r,800));return document.querySelectorAll('.pr-tabel tbody tr').length||document.querySelectorAll('.pr-tabel tr').length;});assert.ok(n>=28,'baris tabel '+n);assert.deepEqual(p._err,[]);});
uji('Jadwal sholat: cadangan memakai ihtiyat; kota salah ditolak; data rusak tidak tampil',async b=>{
  modeKmg='mati';modeAla='ok';let p=await siap(b,bdg);assert.deepEqual(await p.evaluate(async()=>{await ikFetchTimes();return IK_TIMES}),['04:09','05:25','11:52','15:18','18:12','19:23']);
  modeKmg='ok';salahKota=true;p=await siap(b,bdg);assert.equal(await p.evaluate(async()=>{await ikFetchTimes();return Object.values(_ikJwMem)[0].src}),'aladhan');salahKota=false;
  modeKmg='mati';modeAla='rusak';p=await siap(b,bdg);assert.equal(await p.evaluate(async()=>{await ikFetchTimes();return ikTimesReady()}),false);modeKmg=modeAla='ok';});
uji('Kiblat dihapus dari semua menu; Masjid Terdekat urut dari titik pengguna',async b=>{const p=await siap(b);
  const r=await p.evaluate(()=>{const ada=[];for(const s of ['home','ibadah','profile','prayer']){goScreen(s);if(/kiblat/i.test(document.getElementById('scr-'+s).innerText))ada.push(s);}
    DB.mosques=[{id:'a',name:'Jauh',lat:-6.12,lng:106.89},{id:'b',name:'Tanpa titik',lat:null,lng:null},{id:'c',name:'Dekat',lat:-6.275,lng:106.741}];state.location={lat:-6.2747,lng:106.7408,city:'Tangerang Selatan',district:'Pondok Aren'};goScreen('mosques');
    return {ada,layar:!!document.getElementById('scr-qibla'),pintasan:document.querySelectorAll('.ik-short-i').length,urut:[...document.querySelectorAll('.ik-mqcard-n')].map(e=>e.innerText)};});
  assert.deepEqual(r,{ada:[],layar:false,pintasan:10,urut:['Dekat','Jauh','Tanpa titik']});});
uji('Tombol kembali HP: mundur satu layar, menutup modal dulu',async b=>{const p=await siap(b);
  await p.evaluate(()=>{goScreen('ibadah');goScreen('dzikir');});await p.waitForTimeout(300);
  const layar=()=>p.evaluate(()=>document.querySelector('.screen.active').id);
  await p.evaluate(()=>openModal('modal-del'));await p.goBack();await p.waitForTimeout(300);assert.equal(await layar(),'scr-dzikir');assert.equal(await p.evaluate(()=>document.querySelectorAll('.overlay.open').length),0);
  await p.goBack();await p.waitForTimeout(300);assert.equal(await layar(),'scr-ibadah');await p.evaluate(()=>goBack());await p.waitForTimeout(300);assert.equal(await layar(),'scr-home');});
uji('Admin: gagal simpan mengembalikan nilai lama; gagal hapus tidak menghilangkan data',async b=>{const p=await siap(b);
  const r=await p.evaluate(async()=>{const k={id:'z',title:'Z',status:'pending',date:addDays(today(),1)};DB.kajian=[k];const kirim=[];notifySubscribers=notifyContributor=fcmPushToContributor=()=>kirim.push(1);renderAdmin=()=>{};
    ikSaveStrict=async()=>false;await adminApprove('z');const a=[k.status,k.approved_ms,kirim.length];fsDel=async()=>false;confirmDelete('kajian','z','Z');await executeDelete();const c=DB.kajian.length;
    ikSaveStrict=async()=>true;await adminApprove('z');const z=DB.kajian[0],d=[z.status,z.approved_ms>0,kirim.length];fsDel=async()=>true;confirmDelete('kajian','z','Z');await executeDelete();return {a,c,d,e:DB.kajian.length};});
  assert.deepEqual(r.a,['pending',undefined,0]);assert.equal(r.c,1);assert.deepEqual(r.d,['approved',true,3]);assert.equal(r.e,0);});
uji('Dzikir, doa, menu, dan tanda waqaf',async b=>{const p=await siap(b);
  const r=await p.evaluate(async()=>{const jeda=t=>new Promise(r=>setTimeout(r,t)),o={};goScreen('dzikir');await jeda(700);o.dz=document.getElementById('scr-dzikir').innerText.length;o.waqaf=/\s[\u06D6-\u06DC]/.test([...document.querySelectorAll('#scr-dzikir .ib-ar')].map(x=>x.textContent).join('\n'));IKIbadah.dzKetuk(0);
    goScreen('doa');await jeda(300);o.doa=document.querySelectorAll('#scr-doa details').length;IKIbadah.doaTab('lengkap');await jeda(800);o.gagal=document.getElementById('scr-doa').innerText;
    goScreen('ibadah');await jeda(200);o.menu=document.getElementById('scr-ibadah').innerText;ikRenderShortcut();o.pintas=document.getElementById('ik-short').textContent;o.jml=document.querySelectorAll('.ik-short-i').length;o.sisa=document.querySelectorAll('#scr-tasbih,#scr-zakat').length;return o;});
  assert.ok(r.dz>500);assert.equal(r.waqaf,false);assert.ok(r.doa>=30);assert.match(r.gagal,/Belum bisa dimuat|koneksi/);assert.match(r.menu,/Kalender Hijriah/);assert.doesNotMatch(r.menu+r.pintas,/Tasbih|Zakat/);assert.equal(r.jml,10);assert.equal(r.sisa,0);assert.deepEqual(p._err,[]);});
uji('Hijriah dan puasa',async b=>{const p=await siap(b);
  const r=await p.evaluate(()=>{const u=IKIbadah._uji;return {h:u.hijri('2026-12-23'),p:[u.puasa({d:1,m:10},1),u.puasa({d:13,m:12},4),u.puasa({d:9,m:12},1),u.puasa({d:14,m:7},4),u.puasa({d:2,m:7},4),u.puasa({d:3,m:7},5)].map(x=>x&&x[1])};});
  assert.deepEqual(r.h,{d:14,m:7,y:1448});assert.match(r.p[0],/haram/);assert.match(r.p[1],/Tasyrik/);assert.match(r.p[2],/Arafah/);assert.match(r.p[3],/Ayyamul/);assert.equal(r.p[4],'Puasa Kamis');assert.equal(r.p[5],null);});
uji('Tombol kembali di bawah bilah status HP berponi',async b=>{const p=await siap(b,bdg);const cdp=await p.context().newCDPSession(p);
  await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  for(const [atas,lebar] of [[47,390],[59,320],[0,390]]){await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:atas}});await p.setViewportSize({width:lebar,height:844});
    const r=await p.evaluate(async()=>{const o=[];for(const s of document.querySelectorAll('.screen')){const t=s.querySelector('[onclick="goBack()"]');if(!t)continue;document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x===s));t.style.visibility='visible';if(t.classList.contains('scr-back-float'))t.style.display='flex';const q=t.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
      const j=[...s.querySelectorAll('h1,p,.hdr-title')].some(x=>{if(!x.offsetParent||t.contains(x))return false;const g=document.createRange();g.selectNodeContents(x);const k=g.getBoundingClientRect();return k.width&&k.left<q.right&&k.right>q.left&&k.top<q.bottom&&k.bottom>q.top;});o.push([s.id,q.top,!!e&&t.contains(e),j]);}return o;});
    assert.ok(r.length>=20);for(const [id,top,kena,timpa] of r){assert.ok(top>=atas+Math.min(atas,14),id+' '+top);assert.ok(kena,id+' tidak bisa diketuk');assert.ok(!timpa,id+' tertimpa teks');}}});
uji('Banner pasang aplikasi tidak menutupi kepala halaman',async b=>{const p=await siap(b);
  const r=await p.evaluate(async()=>{document.body.insertAdjacentHTML('afterbegin','<div class="pwa-install-banner" id="tes">x</div>');await new Promise(r=>setTimeout(r,500));const a=document.getElementById('tes').getBoundingClientRect(),n=document.querySelector('#gnav').getBoundingClientRect();goScreen('prayer');return {top:a.top,bawah:a.bottom,nav:n.bottom,sembunyi:getComputedStyle(document.getElementById('tes')).display};});
  assert.ok(r.top>400);assert.ok(r.bawah<=r.nav-60);assert.equal(r.sembunyi,'none');});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});let gagal=0;
  for(const [n,f] of K){try{await f(b);console.log('PASS',n);}catch(e){gagal++;console.error('FAIL',n,'\n   ',e.message.slice(0,600));}for(const c of b.contexts())await c.close();}
  await b.close();process.exitCode=gagal?1:0;})();
