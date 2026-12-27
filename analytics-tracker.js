/* Statistik pemakaian Info Kajian.
   Kunjungan tamu dan pengguna login dicatat tanpa nama, email, atau lokasi. Admin tidak dicatat.
   Khusus tindakan tertentu saat login (lihat aktivitas) disimpan bersama id akunnya.
   Hemat kuota: aktivitas dikumpulkan di perangkat lalu ditulis sebagai satu dokumen
   saat aplikasi ditutup/disembunyikan (atau tiap 5 menit). Isi Jurnal tidak pernah dicatat.
   Dipakai juga oleh pasang.html dan api/halaman.js, jadi file ini tidak bergantung pada SDK Firebase. */
(function(root){
 'use strict';
 var PROYEK='infokajian-6e053',K_ID='ik_an_id_v1',K_ADMIN='ik_an_admin',K_TUNDA='ik_an_tunda_v1',K_SEKALI='ik_an_sekali_v1',K_ERR='ik_an_err_v1',K_AKT='ik_an_akt_v1';
 var AKSI=['install','notif','ingatkan','follow','hadir','bagikan','kalender'];
 var JEDA=300000,MAKS_TUNDA=10;
 var collector=null,timer=null,flushing=null,pending=null,kata=[],mulai=false,errN=0,errSesi={},vital={};
 function context(){try{return root.ikAnalyticsContext?root.ikAnalyticsContext():{};}catch(e){return {};}}
 function baca(k,d){try{var v=JSON.parse(root.localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
 function simpan(k,v){try{root.localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
 function acak(n){
  var a=new Uint8Array(n),s='',i;
  if(root.crypto&&root.crypto.getRandomValues)root.crypto.getRandomValues(a);else for(i=0;i<n;i++)a[i]=Math.random()*256;
  for(i=0;i<n;i++)s+='abcdefghijklmnopqrstuvwxyz012345'[a[i]&31];
  return s;
 }
 function target(v){return String(v==null?'':v).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,100);}
 function ua(){return root.navigator&&root.navigator.userAgent||'';}
 function perangkat(){
  var u=ua(),n=root.navigator||{};
  if(/iPad|iPhone|iPod/.test(u)||(n.platform==='MacIntel'&&n.maxTouchPoints>1))return 'ios';
  return /android/i.test(u)?'android':'desktop';
 }
 function browser(){
  var u=ua();
  if(/Instagram|Barcelona|FBAN|FBAV|FB_IAB|FBIOS|musical_ly|TikTok|BytedanceWebview|trill|\bLine\/|Twitter|Snapchat|Pinterest|LinkedInApp|WhatsApp|Telegram|; wv\)/i.test(u))return 'inapp';
  if(/SamsungBrowser/i.test(u))return 'samsung';
  if(/Edg|EdgiOS/i.test(u))return 'edge';
  if(/Firefox|FxiOS/i.test(u))return 'firefox';
  if(/OPR|OPiOS/i.test(u))return 'opera';
  if(/Chrome|CriOS/i.test(u))return 'chrome';
  return /Safari/i.test(u)?'safari':'lain';
 }
 function terpasang(){try{return root.matchMedia('(display-mode: standalone)').matches||root.matchMedia('(display-mode: fullscreen)').matches||root.navigator.standalone===true;}catch(e){return false;}}
 // Hanya situs asli yang boleh menulis: pratinjau, localhost, dan robot tidak mengotori data.
 function situsAsli(){if(root.IK_AN_PAKSA)return true;var h=root.location&&root.location.hostname;return h==='www.infokajian.app'||h==='infokajian.app';}
 function robot(){return !root.IK_AN_PAKSA&&(!!(root.navigator&&root.navigator.webdriver)||/bot|crawl|spider|headless|lighthouse|preview/i.test(ua()));}
 function admin(){
  var u=context().user;
  if(u&&(u.role==='admin'||u.tanpa_statistik===true)){simpan(K_ADMIN,1);return true;}
  return !!baca(K_ADMIN,0); // perangkat admin tetap tidak dihitung saat admin keluar
 }
 function perangkatId(){
  var d=baca(K_ID,null),h=root.IKAnalyticsCore.hariWIB(Date.now());
  if(!d||!/^[a-z0-9]{16}$/.test(d.id)||!(d.fd>0)||d.fd>h){d={id:acak(16),fd:h};simpan(K_ID,d);}
  return d;
 }
 function siap(){
  if(!root.IKAnalyticsCore)return false;
  if(!pending)pending=baca(K_TUNDA,[]).filter(function(x){return x&&x.id&&x.f;}).slice(0,MAKS_TUNDA);
  var boleh=situsAsli()&&!robot()&&!admin();
  if(!collector)collector=root.IKAnalyticsCore.createCollector({now:function(){return Date.now();},id:function(){return acak(10);}});
  collector.configure({uid:boleh?perangkatId().id:'',consent:boleh,admin:!boleh,bot:false});
  if(!boleh){collector.take();kata=[];if(pending.length){pending=[];simpan(K_TUNDA,[]);}}
  return boleh;
 }
 function nilai(v){return typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?{integerValue:String(Math.round(v))}:{stringValue:String(v)};}
 /* Tulis lewat REST: jalan tanpa login, dan keepalive tetap terkirim saat halaman ditutup.
    text/plain (seperti SDK Firebase) menghindari permintaan preflight. */
 function kirim(koleksi,id,isi){
  var f={};Object.keys(isi).forEach(function(k){f[k]=nilai(isi[k]);});
  var url='https://firestore.googleapis.com/v1/projects/'+PROYEK+'/databases/(default)/documents/'+koleksi+'?documentId='+encodeURIComponent(id);
  return root.fetch(url,{method:'POST',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain'},body:JSON.stringify({fields:f})}).then(function(r){
   if(r.ok||r.status===409)return 'ok';                       // 409: sudah tersimpan pada percobaan sebelumnya
   return r.status===429||r.status>=500?'ulang':'tolak';      // ditolak aturan: jangan dicoba terus
  },function(){return 'ulang';});
 }
 function bungkus(){
  var items=collector.take();if(!items.length)return;
  var d=perangkatId(),ctx=context(),src=target(mentah('ik_src_v1')||ctx.src).slice(0,60),per={};
  items.forEach(function(e){(per[e.session]=per[e.session]||[]).push(e);});
  Object.keys(per).forEach(function(s){
   var bagian=[],n=0;
   function tutup(){
    if(!bagian.length)return;
    var t=bagian[bagian.length-1].clientTime,isi={v:d.id,s:s,t:t,fd:d.fd,dev:perangkat(),br:browser(),pwa:terpasang(),login:!!ctx.user,src:src,ev:root.IKAnalyticsCore.encode(bagian),q:kata.join('|').slice(0,400)};
    kata=[];pending.push({id:d.id+'-'+t.toString(36)+'-'+acak(6),f:isi});bagian=[];n=0;
   }
   per[s].forEach(function(e){var p=e.kind.length+e.target.length+6;if(n+p>3500)tutup();bagian.push(e);n+=p;});
   tutup();
  });
  if(pending.length>MAKS_TUNDA)pending=pending.slice(-MAKS_TUNDA);
 }
 function mentah(k){try{return root.localStorage.getItem(k)||'';}catch(e){return '';}}
 function track(kind,value){
  if(!siap())return false;
  var safe=target(value);if(!safe)return false;
  return collector.track({kind:kind,target:safe});
 }
 // Kejadian yang cukup dihitung sekali per perangkat (pasang, izin notifikasi).
 function sekali(kind,value){
  var s=baca(K_SEKALI,{});if(s[kind])return false;
  if(!track(kind,value))return false;
  s[kind]=1;simpan(K_SEKALI,s);return true;
 }
 /* Tindakan pemilik akun: tampil bernama di panel admin. Satu dokumen per akun, tindakan, dan
    sasaran (id tetap), jadi menekan berulang kali tidak menambah catatan. baru=false: sudah
    terjadi sebelum sempat dicatat, waktunya tidak diketahui. */
 function aktivitas(k,sasaran,baru){
  var c=context(),r=target(sasaran);
  if(AKSI.indexOf(k)<0||!r||!c.user||!c.user.id||!c.db||!siap())return Promise.resolve(false);
  var id=c.user.id+'_'+k+'_'+r,sudah=baca(K_AKT,[]);
  if(!Array.isArray(sudah))sudah=[];if(sudah.indexOf(id)>=0)return Promise.resolve(false);
  function tandai(){var s=baca(K_AKT,[]);if(!Array.isArray(s))s=[];if(s.indexOf(id)<0)s.push(id);simpan(K_AKT,s.slice(-200));}
  try{
   return c.db.collection('aktivitas').doc(id).set({u:c.user.id,k:k,r:r,t:Date.now(),b:baru!==false}).then(function(){tandai();return true;},
    function(e){if(e&&e.code==='permission-denied')tandai();return false;}); // ditolak: sudah tercatat dari perangkat lain
  }catch(e){return Promise.resolve(false);}
 }
 function bersih(q){
  q=String(q||'').toLowerCase().trim();
  if(q.length<3||/@|\d{6,}/.test(q))return '';
  try{q=q.replace(new RegExp("[^\\p{L}\\p{N} '-]",'gu'),' ');}catch(e){q=q.replace(/[^a-z0-9 '-]/g,' ');}
  return q.replace(/\s+/g,' ').replace(/^[\s'-]+/,'').trim().slice(0,40);
 }
 function cari(q,jumlah){
  var k=bersih(q);if(!k||!track('cari',jumlah?'ada':'kosong'))return false;
  if(!jumlah&&kata.indexOf(k)<0&&kata.length<8)kata.push(k);
  return true;
 }
 function flush(){
  if(!siap())return Promise.resolve(false);
  bungkus();
  if(flushing){simpan(K_TUNDA,pending);return flushing;}
  if(!pending.length)return Promise.resolve(true);
  simpan(K_TUNDA,pending); // kalau halaman mati di tengah jalan, dicoba lagi pada kunjungan berikutnya
  var kirimkan=pending.slice();
  flushing=Promise.all(kirimkan.map(function(x){return kirim('appVisits',x.id,x.f);})).then(function(h){
   var selesai={};kirimkan.forEach(function(x,i){if(h[i]!=='ulang')selesai[x.id]=1;});
   pending=pending.filter(function(x){return !selesai[x.id];});simpan(K_TUNDA,pending);
   return h.every(function(x){return x==='ok';});
  }).catch(function(){return false;}).then(function(ok){flushing=null;return ok;});
  return flushing;
 }
 function sensor(s,n){return String(s||'').replace(/[^\s@]+@[^\s@]+/g,'[email]').replace(/https?:\/\/[^\s)'"]+/g,function(u){return u.replace(/[?#].*$/,'').replace(/^https?:\/\/[^/]+/,'');}).replace(/\d{6,}/g,'#').replace(/[\x00-\x1f]+/g,' ').trim().slice(0,n);}
 function layar(){return target(context().screen||(root.location&&root.location.pathname==='/pasang'?'pasang':'home')).slice(0,40)||'home';}
 // Skrip titipan browser dalam aplikasi (Facebook, Instagram) dan ekstensi ikut melempar error di halaman ini.
 // Hanya berkas dari situs ini dan pustaka yang dimuatnya yang dianggap error aplikasi.
 function berkasKita(s){
  var host=String(root.location&&root.location.host||'').toLowerCase();
  return (String(s||'').match(/https?:\/\/[^\/\s):]+(:\d+)?/gi)||[]).some(function(u){u=u.replace(/^https?:\/\//i,'').toLowerCase();return u===host||/^(www\.)?infokajian\.app$|^www\.gstatic\.com$|^unpkg\.com$/.test(u);});
 }
 function error(pesan,berkas,baris,kolom){
  if(berkas&&!berkasKita(berkas))return false;
  var m=sensor(pesan,200),at=sensor(berkas,80).split('/').pop();
  if(!m||/^Script error|ResizeObserver loop|AbortError|NotAllowedError|^(Uncaught )?\(in promise\)$/i.test(m)||/extension:\/\//i.test(String(berkas||'')))return false;
  if(!siap()||errN>=3||errSesi[m])return false;
  var h=root.IKAnalyticsCore.hariWIB(Date.now()),log=baca(K_ERR,{});if(log.h!==h)log={h:h,m:[]};
  if(log.m.indexOf(m)>=0||log.m.length>=10)return false;
  errN++;errSesi[m]=1;log.m.push(m);simpan(K_ERR,log);
  var ctx=context();
  kirim('appErrors',acak(20),{v:perangkatId().id,t:Date.now(),msg:m,at:(at+(baris?':'+baris+(kolom?':'+kolom:''):'')).slice(0,120),scr:layar(),dev:perangkat(),br:browser(),ver:String(ctx.versi||'').slice(0,20)});
  return true;
 }
 // Saran dikirim atas kemauan pengguna, jadi admin pun boleh; hanya situs asli yang diterima.
 function saran(d){
  if(!situsAsli())return Promise.resolve('tolak');
  var teks=String(d.teks||'').replace(/[\x00-\x08\x0b-\x1f]/g,' ').trim().slice(0,1000),ctx=context(),w=root.innerWidth||0,h=root.innerHeight||0;
  return kirim('feedback',d.id,{t:Date.now(),cat:d.cat,text:teks,ref:target(d.ref),scr:target(d.layar||layar()).slice(0,40),size:w+'x'+h,dev:perangkat(),br:browser(),pwa:terpasang(),ver:String(ctx.versi||'').slice(0,20),status:'baru'});
 }
 function nilaiVital(n,v,a,b){return n+'-'+(v<=a?'baik':v<=b?'sedang':'buruk');}
 function pantauVital(){
  if(!root.PerformanceObserver)return;
  function amati(type,cb,opt){try{new root.PerformanceObserver(function(l){l.getEntries().forEach(cb);}).observe(Object.assign({type:type,buffered:true},opt||{}));}catch(e){}}
  amati('largest-contentful-paint',function(e){vital.lcp=e.startTime;});
  amati('layout-shift',function(e){if(!e.hadRecentInput)vital.cls=(vital.cls||0)+e.value;});
  amati('event',function(e){if(e.interactionId)vital.inp=Math.max(vital.inp||0,e.duration);},{durationThreshold:40});
 }
 function catatVital(){
  if(vital.selesai||vital.lcp==null)return;vital.selesai=true;
  track('vital',nilaiVital('lcp',vital.lcp,2500,4000));track('vital',nilaiVital('cls',vital.cls||0,.1,.25));
  if(vital.inp!=null)track('vital',nilaiVital('inp',vital.inp,200,500));
 }
 function start(){
  if(!siap()||mulai)return;
  mulai=true;
  if(!root.IK_AN_TANPA_LAYAR)track('pageview',context().screen||'home');
  // Yang terjadi sebelum file ini selesai dimuat.
  (root._ikCatatQ||[]).splice(0).forEach(function(x){if(x[0]==='cari?')cari(x[1],x[2]);else if(x[0]==='akt?')aktivitas(x[1],x[2],x[3]);else if(x[2])sekali(x[0],x[1]);else track(x[0],x[1]);});
  (root._ikErrQ||[]).splice(0).forEach(function(x){error(x[0],x[1],x[2],x[3]);});
  pantauVital();
  timer=root.setInterval(function(){if(collector.size()||pending.length)flush();},JEDA);
  if(typeof root.goScreen==='function'&&!root.__ikPvPatched){
   var orig=root.goScreen;root.__ikPvPatched=true;
   root.goScreen=function(name){try{track('pageview',name||'home');}catch(e){}return orig.apply(this,arguments);};
  }
  function tutup(){try{catatVital();if(collector.size()||pending.length)flush();}catch(e){}}
  root.addEventListener('pagehide',tutup);
  if(root.document&&root.document.addEventListener)root.document.addEventListener('visibilitychange',function(){if(root.document.visibilityState==='hidden')tutup();});
  root.addEventListener('unhandledrejection',function(ev){
   var r=ev&&ev.reason,m=r&&(r.message||r.code)||r;
   if(typeof m!=='string'||/fetch|network|load failed|offline|abort|timeout/i.test(m))return;
   if(r&&r.stack&&!berkasKita(r.stack))return;
   error('Promise: '+m,(/(https?:\/\/[^\s)]+)/.exec(r&&r.stack||'')||[])[1]||'');
  });
 }
 root.IKAnalytics={track:track,sekali:sekali,aktivitas:aktivitas,cari:cari,error:error,saran:saran,start:start,flush:flush,idBaru:function(){return 'f'+acak(19);},_collector:function(){return collector;},_pendingSize:function(){return (pending||[]).length;},_bersih:bersih,_sensor:sensor};
})(typeof globalThis!=='undefined'?globalThis:this);
