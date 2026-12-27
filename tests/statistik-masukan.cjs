// Uji v1.17.0: statistik tamu, pencarian tanpa hasil, kotak saran, tab Masukan admin, /pasang, dan link yang dibagikan.
// Server palsu; tidak menulis ke produksi. Jalankan: CHROMIUM_PATH=/path/chrome node tests/statistik-masukan.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const assert=require('node:assert/strict');
const R=process.env.REPO||path.join(__dirname,'..'),FOTO=process.env.FOTO;
const HTML=fs.readFileSync(R+'/index.html','utf8');
async function siap(b,url='/',{store={},paksa=true,isi,ua}={}){
  const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Jakarta',locale:'id-ID',userAgent:ua||'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36'});
  const p=await ctx.newPage();p._err=[];p._kirim=[];p._status=200;p.on('pageerror',e=>p._err.push(String(e)));
  await p.route('**/*',r=>{const u=new URL(r.request().url());
    if(u.host==='firestore.googleapis.com'&&/documents\/(appVisits|appErrors|feedback)$/.test(u.pathname)){const f=JSON.parse(r.request().postData()).fields,o={};for(const k in f)o[k]=Object.values(f[k])[0];p._kirim.push({k:u.pathname.split('/').pop(),id:u.searchParams.get('documentId'),o});return p._status==='mati'?r.abort():r.fulfill({status:p._status,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{}'});}
    if(u.host==='www.infokajian.app'){if(isi&&r.request().resourceType()==='document'&&u.pathname!=='/')return r.fulfill({contentType:'text/html',body:isi});const f=u.pathname==='/'?'/index.html':u.pathname==='/pasang'?'/pasang.html':u.pathname;return fs.existsSync(R+f)?r.fulfill({body:fs.readFileSync(R+f),contentType:f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':undefined}):r.fulfill({status:404,body:''});}
    if(u.host==='www.gstatic.com')return r.continue();return r.abort();});
  await p.addInitScript(([s,x])=>{if(x)window.IK_AN_PAKSA=true;localStorage.setItem('ik_loc_asked_v1','1');for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.setItem('pwa-banner-dismissed','true');},[store,paksa]);
  await p.goto('https://www.infokajian.app'+url);return p;
}
async function app(b,o){const p=await siap(b,(o&&o.url)||'/',o);await p.waitForFunction(()=>typeof renderHome==='function');await p.evaluate(()=>ikLoadAnalyticsTracker());
  await p.evaluate(()=>{IKAnalytics.start();const bsk=addDays(today(),1);DB.speakers=[{id:'u1',full_name:'Ustadz Ahmad'}];DB.mosques=[{id:'m1',name:'Masjid Uji',city:'Bandung'}];DB.kajian=[{id:'k1',title:'Fiqih Sholat',speaker_id:'u1',mosque_id:'m1',date:bsk,time:'09:00',status:'approved',created_ms:Date.now()}];_catalogLoaded.kajian=_catalogLoaded.speakers=_catalogLoaded.mosques=true;});return p;}
const ev=p=>p._kirim.filter(x=>x.k==='appVisits').flatMap(x=>x.o.ev.split(','));
const foto=(p,n)=>FOTO?p.screenshot({path:FOTO+'/'+n+'.png'}):0;
const K=[];const uji=(n,f)=>K.push([n,f]);

uji('Tamu: layar, kajian, dan sumber terkirim sebagai satu dokumen tanpa identitas',async b=>{const p=await app(b,{url:'/?src=ig-bio'});
  await p.evaluate(()=>{goScreen('quran');openKajian('k1');goScreen('home');});await p.evaluate(()=>IKAnalytics.flush());
  const d=p._kirim.filter(x=>x.k==='appVisits');assert.equal(d.length,1);const e=ev(p);assert.ok(e.some(x=>x.startsWith('pageview:quran=')));assert.ok(e.includes('kajian:k1=1'),e.join());assert.equal(d[0].o.login,false);assert.equal(d[0].o.src,'ig-bio');assert.deepEqual(p._err,[]);});
uji('Robot tidak dicatat di situs asli',async b=>{const p=await app(b,{paksa:false});await p.evaluate(()=>IKAnalytics.flush());assert.equal(p._kirim.length,0);});
uji('Pencarian di daftar kajian: yang kosong tercatat dengan katanya, yang ada tidak',async b=>{const p=await app(b);
  await p.evaluate(()=>goScreen('kajian'));const cari=p.locator('#kajian-q');
  await cari.fill('fiqih');await p.waitForTimeout(2300);await cari.fill('Parenting Islami');await p.waitForTimeout(2300);await p.evaluate(()=>IKAnalytics.flush());
  const e=ev(p),q=p._kirim.map(x=>x.o.q).join('');assert.ok(e.includes('cari:ada=1')&&e.includes('cari:kosong=1'),e.join());assert.equal(q,'parenting islami');assert.deepEqual(p._err,[]);});
uji('Saran dari Profil tamu: wajib isi, gagal tetap menyimpan tulisan, ulang tidak dobel',async b=>{const p=await app(b);
  await p.evaluate(()=>{goScreen('prayer');goScreen('profile');});await p.waitForTimeout(400);await p.getByRole('button',{name:'Saran / Lapor Masalah'}).last().click();await p.waitForTimeout(400);
  assert.equal(await p.locator('#saran-kirim').isDisabled(),true);await p.locator('#saran-kat [data-cat=usul]').click();await foto(p,'saran');
  await p.locator('#saran-teks').fill('x');await p.locator('#saran-kirim').click();await p.waitForTimeout(200);assert.equal(p._kirim.length,0);
  await p.locator('#saran-teks').fill('Tambah jadwal <b>live</b>');p._status='mati';await p.locator('#saran-kirim').click();await p.waitForTimeout(500);
  assert.equal(await p.locator('#saran-teks').inputValue(),'Tambah jadwal <b>live</b>');assert.ok(await p.locator('#modal-saran.open').count());
  p._status=200;await p.locator('#saran-kirim').click();await p.waitForTimeout(500);assert.equal(await p.locator('#modal-saran.open').count(),0);
  const f=p._kirim.filter(x=>x.k==='feedback');assert.equal(f.length,2);assert.equal(f[0].id,f[1].id);assert.equal(f[1].o.cat,'usul');assert.equal(f[1].o.scr,'prayer');assert.equal(f[1].o.status,'baru');assert.deepEqual(p._err,[]);});
uji('Lapor jadwal salah dari detail kajian membawa kajiannya',async b=>{const p=await app(b);await p.evaluate(()=>openKajian('k1'));await p.waitForTimeout(400);
  const t=p.getByRole('button',{name:'Jadwal ini salah? Laporkan'});await t.scrollIntoViewIfNeeded();await foto(p,'detail');await t.click();await p.waitForTimeout(300);assert.match(await p.locator('#saran-ref').innerText(),/Fiqih Sholat/);
  await p.locator('#saran-teks').fill('Jamnya 10.00');await p.locator('#saran-kirim').click();await p.waitForTimeout(500);const f=p._kirim.find(x=>x.k==='feedback').o;assert.equal(f.cat,'jadwal');assert.equal(f.ref,'k1');assert.equal(f.scr,'detail');});
uji('Dibuka dari push: jenisnya tercatat, muat ulang tidak dihitung lagi, notifikasi lokal tidak ikut',async b=>{
  const p=await app(b,{url:'/?kajian=k1&dari=notif&tipe=reminder'});await p.evaluate(()=>IKAnalytics.flush());let e=ev(p);assert.ok(e.includes('fitur:push-reminder=1')&&e.includes('fitur:buka-notif=1'),e.join());
  p._kirim.length=0;await p.reload();await p.waitForFunction(()=>typeof renderHome==='function');await p.evaluate(async()=>{await ikLoadAnalyticsTracker();IKAnalytics.start();await IKAnalytics.flush();});e=ev(p);assert.ok(!e.some(x=>/push-|buka-notif/.test(x)),e.join());assert.deepEqual(p._err,[]);
  const l=await app(b,{url:'/?kajian=k1&dari=notif&tipe=jahat'});await l.evaluate(()=>IKAnalytics.flush());e=ev(l);assert.ok(e.includes('fitur:buka-notif=1')&&!e.some(x=>/push-/.test(x)),e.join());});
uji('Error aplikasi terkirim sekali',async b=>{const p=await app(b);await p.evaluate(()=>{for(let i=0;i<3;i++)setTimeout(()=>{ujiTidakAda();},0);});await p.waitForTimeout(500);const e=p._kirim.filter(x=>x.k==='appErrors');assert.equal(e.length,1);assert.match(e[0].o.msg,/ujiTidakAda/);assert.equal(e[0].o.ver,/IK_VERSI = '([\d.]+)'/.exec(HTML)[1]);});
uji('Error dari skrip titipan browser dan ekstensi tidak dicatat, error aplikasi tetap dicatat',async b=>{const p=await app(b);
  const kirim=async()=>{await p.waitForTimeout(400);return p._kirim.filter(x=>x.k==='appErrors').map(x=>x.o.msg);};
  await p.evaluate(()=>{
    window.onerror('Uncaught Error: Error invoking postMessage: Java object is gone','navigation_performance_logger_android',1,11722);
    window.onerror('Uncaught Error: titipan','chrome-extension://abc/isi.js',1,1);
    const e=new TypeError("Cannot read properties of undefined (reading 'M_ID')");e.stack=e.name+': '+e.message+'\n    at <anonymous>:1:20';Promise.reject(e);
    const x=new TypeError('ekstensi');x.stack='TypeError: ekstensi\n    at f (chrome-extension://abc/isi.js:1:1)';Promise.reject(x);
  });assert.deepEqual(await kirim(),[]);
  // Skrip halaman sendiri: lewat window.onerror, janji dengan jejak, dan janji tanpa jejak.
  await p.evaluate(()=>{const s=document.createElement('script');s.textContent="setTimeout(function(){ujiAsliSatu();},0);Promise.reject({message:'ujiTanpaJejak'});";document.body.appendChild(s);
    const e=new TypeError('ujiAsliDua');e.stack='TypeError: ujiAsliDua\n    at renderHome (https://www.infokajian.app/:3000:5)';Promise.reject(e);});
  const m=(await kirim()).join('|');for(const k of ['ujiAsliSatu','ujiAsliDua','ujiTanpaJejak'])assert.ok(m.includes(k),m);});
uji('Admin: Analitik terbaca dan tab Masukan aman dari teks jahat, status tersimpan',async b=>{const p=await app(b);
  await p.evaluate(()=>{const n=Date.now(),h=Math.floor((n+252e5)/864e5),V=(v,ev,x)=>Object.assign({v,s:'s'+v,t:n-6e4,fd:h,dev:'android',br:'chrome',pwa:false,login:false,src:'',ev,q:''},x);
    window._ubah=[];const isi={appVisits:[V('a','pageview:home=4,pageview:halaman-kajian=1,kajian:k1=2,fitur:bagikan=1,cari:kosong=1,vital:lcp-baik=1,login:minta-notes=1',{q:'parenting <img src=x onerror=window._xss=1>',src:'ig-bio'}),V('b','pasang:buka=1,pasang:klik=1,install:ios=1',{dev:'ios'}),V('c','fitur:push-reminder=3,fitur:buka-notif=3')],analyticsEvents:[],pushStats:[{t:n-6e4,type:'reminder',kajianId:'k1',sent:4,failed:1}],
      feedback:[{id:'fx',t:n,cat:'error',text:'<img src=x onerror=window._xss=1> macet',ref:'k1',scr:'detail',size:'390x844',dev:'ios',br:'safari',pwa:true,ver:'1.17.0',status:'baru'}],
      appErrors:[{id:'e1',v:'a',t:n,msg:'<script>window._xss=1</script>',at:'index.html:1',scr:'home',dev:'ios',br:'safari',ver:'1.17.0'}]};
    const snap=a=>({size:a.length,forEach:f=>a.forEach(x=>f({id:x.id,data:()=>x}))});
    const q=k=>({where(){return this},orderBy(){return this},limit(){return this},get:async()=>snap(isi[k]||[]),onSnapshot(){return ()=>{}},doc:id=>({update:async d=>{_ubah.push([k,id,d]);},get:async()=>({exists:false}),set:async()=>{}})});
    window.db=db={collection:q};state.user={id:'adm',role:'admin',full_name:'Admin'};goScreen('admin');});
  await p.waitForTimeout(500);await p.evaluate(()=>setAdminTab('analytics',document.querySelectorAll('#admin-tabs .tab')[4]));await p.locator('#ik-an-rinci summary').click();await p.waitForTimeout(300);
  const t=await p.locator('#ik-an-body').innerText();for(const x of ['Perjalanan pengunjung','parenting','Kajian: Fiqih Sholat','Beranda','Bagikan kajian','ig-bio','Link kajian yang dibagikan','Notifikasi dibuka','75%'])assert.ok(t.includes(x),x+'\n'+t.slice(0,900));
  if(FOTO){await p.setViewportSize({width:390,height:2900});await p.waitForTimeout(300);await foto(p,'analitik');await p.setViewportSize({width:390,height:844});}
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.locator('#admin-tab-masukan').click();await p.waitForTimeout(600);assert.match(await p.locator('#admin-tab-masukan').innerText(),/Masukan \(1\)/);assert.match(await p.locator('#admin-content').innerText(),/onerror=window\._xss=1> macet/);await foto(p,'masukan');
  await p.locator('[data-status=selesai]').click();await p.waitForTimeout(300);assert.deepEqual(await p.evaluate(()=>_ubah.filter(x=>x[0]==='feedback')),[['feedback','fx',{status:'selesai'}]]);assert.equal(await p.locator('#admin-tab-masukan').innerText(),'Masukan');
  assert.equal(await p.evaluate(()=>window._xss),undefined);await p.evaluate(()=>IKAnalytics.flush());assert.ok(!p._kirim.some(x=>x.k==='appVisits'&&/admin/.test(x.o.ev)));assert.deepEqual(p._err,[]);});
uji('Halaman /pasang mencatat dibuka, ditekan, dan terpasang',async b=>{const p=await siap(b,'/pasang?src=wa');await p.waitForFunction(()=>window.IKAnalytics);await p.waitForTimeout(200);
  await p.evaluate(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e);});await p.waitForTimeout(200);
  const btn=p.locator('button:visible').first();await btn.click();await p.evaluate(()=>dispatchEvent(new Event('appinstalled')));await p.waitForTimeout(200);await p.evaluate(()=>IKAnalytics.flush());
  const e=ev(p);for(const x of ['pageview:pasang=1','pasang:buka=1','pasang:klik=1','install:android=1'])assert.ok(e.includes(x),x+' | '+e.join());assert.equal(p._kirim[0].o.src,'wa');assert.deepEqual(p._err,[]);});
uji('Link kajian yang dibagikan: tercatat, dan statistik saja tidak memicu pindah ke aplikasi',async b=>{
  const D=require(R+'/api/_data.js');D.catalog=async()=>({kajian:[{id:'k1',title:'Fiqih',date:'2099-01-01',time:'09:00',status:'approved'}],speakers:[],mosques:[]});
  delete require.cache[require.resolve(R+'/api/halaman.js')];let isi='';await require(R+'/api/halaman.js')({query:{jenis:'kajian',id:'k1',src:'wa'}},{setHeader(){},end(x){isi=x}});
  const p=await siap(b,'/kajian/k1',{isi,store:{ik_an_id_v1:JSON.stringify({id:'a'.repeat(16),fd:20810})}});await p.waitForTimeout(100);
  // Kunci bantuan uji sendiri (ik_loc_asked_v1) menandakan pengguna aplikasi, jadi harus pindah.
  await p.waitForURL(/\?kajian=k1/);
  const c=await b.newContext({userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36'}),t=await c.newPage(),kirim=[];await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.host==='firestore.googleapis.com'){kirim.push(JSON.parse(r.request().postData()).fields);return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:'{}'});}if(u.pathname==='/kajian/k1')return r.fulfill({contentType:'text/html',body:isi});return fs.existsSync(R+u.pathname)&&u.pathname!=='/'?r.fulfill({body:fs.readFileSync(R+u.pathname),contentType:'text/javascript'}):r.fulfill({status:404,body:''});});
  await t.addInitScript(()=>{window.IK_AN_PAKSA=true;});for(let i=0;i<2;i++){await t.goto('https://www.infokajian.app/kajian/k1?src=wa');await t.waitForFunction(()=>window.IKAnalytics);await t.waitForTimeout(150);assert.match(t.url(),/\/kajian\/k1/);await t.evaluate(()=>IKAnalytics.flush());}
  assert.ok(kirim.length>=2);assert.match(kirim[0].ev.stringValue,/pageview:halaman-kajian=1/);assert.match(kirim[0].ev.stringValue,/kajian:k1=1/);assert.equal(kirim[0].src.stringValue,'wa');});

(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    // Kiriman keepalive saat halaman ditutup lolos dari p.route, jadi server aslinya diputus di tingkat browser.
    args:['--host-resolver-rules=MAP firestore.googleapis.com 127.0.0.1:9']});let gagal=0;const antre=K.slice();
  await Promise.all([0,1,2].map(async()=>{let x;while((x=antre.shift())){try{await x[1](b);console.log('PASS',x[0]);}catch(e){gagal++;console.log('FAIL',x[0],String(e.message||e).slice(0,900));}}}));
  await b.close();console.log(K.length-gagal+'/'+K.length+' lulus');process.exit(gagal?1:0);})();
