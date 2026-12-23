/* Dasar analitik: antrean, format data, dan ringkasan. Tanpa jaringan, Firebase, atau DOM. */
(function(root){
 'use strict';
 // install = PWA terpasang, notif = izin notifikasi diberikan, src = sumber kunjungan (?src=, data lama).
 // fitur = tombol yang dipakai, cari/filter = pencarian, izin = lokasi/notif ditolak, login, pasang = halaman /pasang, vital = kecepatan.
 var KINDS=['pageview','kajian','mosque','speaker','follow','bookmark','maps','install','notif','src','fitur','cari','filter','izin','login','pasang','vital'];
 var TARGET=/^[a-zA-Z0-9_-]{1,100}$/, DAY=86400000, WIB=7*3600000, MAKS=60;
 function hariWIB(t){return Math.floor((t+WIB)/DAY);}
 function createCollector(options){
  var config={}, queue=new Map(), session='',last=0,identity='';
  var now=options.now,id=options.id;
  return {
   configure:function(next){
    var key=next.uid||'';
    if(key!==identity || !next.consent || next.admin || next.bot){queue.clear();session='';last=0;}
    identity=key;config=next;
   },
   track:function(input){
    if(!config.consent || !identity || config.admin || config.bot)return false;
    if(!KINDS.includes(input.kind))return false;
    if(typeof input.target!=='string'||!TARGET.test(input.target))return false;
    var time=now();
    if(!session || time-last>=1800000){session=id();}last=time;
    var key=session+'|'+input.kind+'|'+input.target;
    if(queue.has(key)){var old=queue.get(key);old.count=Math.min(100,old.count+1);return true;}
    if(queue.size>=MAKS)return false;
    queue.set(key,{uid:identity,session:session,kind:input.kind,target:input.target,count:1,clientTime:time});return true;
   },
   take:function(){var result=Array.from(queue.values());queue.clear();return result;},
   size:function(){return queue.size;}
  };
 }
 // Satu kunjungan disimpan sebagai satu dokumen: "pageview:home=3,kajian:abc=1".
 function encode(items){return items.map(function(e){return e.kind+':'+e.target+'='+e.count;}).join(',');}
 // Ubah dokumen kunjungan menjadi event seperti format lama supaya ringkasannya satu jalur.
 function flatten(visits){
  var out=[];
  (visits||[]).forEach(function(d){
   if(!d||typeof d.v!=='string'||!d.v||typeof d.s!=='string'||!d.s||typeof d.ev!=='string'||!Number.isFinite(d.t))return;
   d.ev.split(',').forEach(function(x){
    var m=/^([a-z]+):([a-zA-Z0-9_-]{1,100})=(\d{1,3})$/.exec(x);if(!m)return;
    out.push({uid:'d:'+d.v,session:d.s,kind:m[1],target:m[2],count:+m[3],clientTime:d.t,dev:d.dev||'',br:d.br||'',pwa:d.pwa===true,login:d.login===true,src:d.src||'',fd:d.fd});
   });
  });
  return out;
 }
 // Pencarian tanpa hasil: yang ditulis pengguna, sudah dibersihkan di perangkat.
 function terms(visits,options){
  var m=Object.create(null),mulai=(hariWIB(options.now)-(options.days||30)+1)*DAY-WIB;
  (visits||[]).forEach(function(d){
   if(!d||typeof d.q!=='string'||!d.q||!(d.t>=mulai&&d.t<=options.now)||(options.dev&&d.dev!==options.dev))return;
   d.q.split('|').forEach(function(k){k=k.trim().slice(0,40);if(!k)return;var r=m[k]||(m[k]={kata:k,orang:new Set()});r.orang.add(d.v);});
  });
  return Object.keys(m).map(function(k){return {kata:k,orang:m[k].orang.size};}).sort(function(a,b){return b.orang-a.orang||a.kata.localeCompare(b.kata);}).slice(0,30);
 }
 function summarize(events,options){
  var now=options.now,day=DAY,offset=WIB,days=options.days||30,dev=options.dev||'';
  function date(t){return new Date(t+offset).toISOString().slice(0,10);}
  var today=date(now),start=Date.parse(today+'T00:00:00+07:00'),users=new Set(),week=new Set(),month=new Set(),sessions=new Set();
  var trend=Array.from({length:30},function(_,i){return {date:date(start-(29-i)*day),pageviews:0,orang:new Set()};}),hariKe=Object.create(null);
  trend.forEach(function(r){hariKe[r.date]=r;});
  var hours=Array.from({length:24},function(_,i){return {hour:i,pageviews:0};});
  var jam=Array.from({length:24},function(){return 0;}),kajianDibuka=0;
  var views=0,actions=Object.create(null),top=new Map(),pakai=new Map(),orang=new Map(),bukaPush=Object.create(null),jejak=Object.create(null);
  function tambah(map,kind,target,n,uid){var key=kind+':'+target,r=map.get(key);if(!r)map.set(key,r={kind:kind,target:target,count:0,orang:new Set()});r.count+=n;r.orang.add(uid);}
  function daftar(map,maks,kinds){return Array.from(map.values()).filter(function(r){return !kinds||kinds.includes(r.kind);}).map(function(r){return {kind:r.kind,target:r.target,count:r.count,orang:r.orang.size};}).sort(function(a,b){return b.count-a.count||b.orang-a.orang;}).slice(0,maks);}
  (events||[]).forEach(function(e){
   if(!e || typeof e.uid!=='string'||!e.uid || typeof e.session!=='string'||!e.session || !Number.isFinite(e.clientTime)||e.clientTime>now || !Number.isInteger(e.count)||e.count<1||e.count>999 || !KINDS.includes(e.kind)||!TARGET.test(e.target))return;
   if(dev&&e.dev!==dev)return;
   var t=e.clientTime,d=date(t),h=hariWIB(t);
   // Kembali lagi: dihitung dari hari pertama perangkat terlihat, memakai semua data yang dimuat.
   if(Number.isInteger(e.fd)&&e.fd>0&&e.fd<=h){var o=jejak[e.uid]||(jejak[e.uid]={fd:e.fd,akhir:h});o.fd=Math.min(o.fd,e.fd);o.akhir=Math.max(o.akhir,h);}
   if(t<start-29*day)return;
   month.add(e.uid);if(t>=start-6*day)week.add(e.uid);
   if(d===today){users.add(e.uid);sessions.add(JSON.stringify([e.uid,e.session]));}
   if(hariKe[d])hariKe[d].orang.add(e.uid);
   if(e.kind==='pageview'){if(hariKe[d])hariKe[d].pageviews+=e.count;if(d===today){views+=e.count;hours[new Date(t+offset).getUTCHours()].pageviews+=e.count;}}
   if(t<start-(days-1)*day)return;
   if(e.kind==='pageview')jam[new Date(t+offset).getUTCHours()]+=e.count;if(e.kind==='kajian')kajianDibuka+=e.count;
   var p=orang.get(e.uid);if(!p)orang.set(e.uid,p={kunci:Object.create(null),pwa:false,login:false,src:'',dev:e.dev||'',inapp:false});
   p.kunci[e.kind]=1;p.kunci[e.kind+':'+e.target]=1;if(e.pwa)p.pwa=true;if(e.login||!e.dev)p.login=true;if(e.br==='inapp')p.inapp=true;if(e.src)p.src=e.src;if(e.kind==='src')p.src=e.target;
   // Push yang dibuka punya bagian sendiri; tombol 'buka-notif' sudah menghitungnya di daftar fitur.
   if(e.kind==='fitur'&&e.target.indexOf('push-')===0){var jp=e.target.slice(5);bukaPush[jp]=(bukaPush[jp]||0)+e.count;return;}
   if(['kajian','speaker','mosque'].includes(e.kind))tambah(top,e.kind,e.target,e.count,e.uid);
   if(['follow','bookmark','maps','install','notif'].includes(e.kind))actions[e.kind]=(actions[e.kind]||0)+e.count;
   if(e.kind==='follow')tambah(pakai,'fitur','ikuti',e.count,e.uid);
   else if(e.kind==='maps')tambah(pakai,'fitur','rute',e.count,e.uid);
   else if(!['kajian','speaker','mosque','bookmark','src'].includes(e.kind))tambah(pakai,e.kind,e.target,e.count,e.uid);
  });
  var semua=Array.from(orang.values());
  function hitung(f){return semua.filter(f).length;}
  function ada(k){return function(p){return !!p.kunci[k];};}
  function langkah(list){return [
   ['Membuka aplikasi atau halaman pasang',function(){return true;}],['Membuka detail kajian',ada('kajian')],['Masuk (login)',function(p){return p.login;}],
   ['Memasang aplikasi',function(p){return p.pwa||!!p.kunci.install;}],['Mengizinkan notifikasi',ada('notif')],['Mengikuti ustadz/masjid',ada('follow')],['Mencatat hadir',ada('fitur:hadir')]
  ].map(function(x){return {nama:x[0],orang:list.filter(x[1]).length};});}
  var asal=Object.create(null);semua.forEach(function(p){if(p.src){var a=asal[p.src]||(asal[p.src]={target:p.src,count:0,login:0,pasang:0});a.count++;if(p.login)a.login++;if(p.pwa||p.kunci.install)a.pasang++;}});
  trend.forEach(function(r){r.orang=r.orang.size;});
  var jenisAlat={android:0,ios:0,desktop:0,lain:0};semua.forEach(function(p){jenisAlat[['android','ios','desktop'].includes(p.dev)?p.dev:'lain']++;});
  var hariIni=hariWIB(now),alat=Object.keys(jejak).map(function(k){return jejak[k];});
  return {timezone:'Asia/Jakarta',basis:'Semua pengunjung selain admin, dihitung per perangkat, waktu perangkat',partial:!!options.partial,days:days,dev:dev,
   today:{date:today,visitors:users.size,sessions:sessions.size,pageviews:views},active:{dau:users.size,wau:week.size,mau:month.size},trend:trend,hours:hours,actions:actions,top:daftar(top,20),
   orang:semua.length,kajianDibuka:kajianDibuka,jam:jam,alat:jenisAlat,masuk:{login:hitung(function(p){return p.login;}),tamu:hitung(function(p){return !p.login;})},fitur:daftar(pakai,60,['pageview','fitur']),cari:daftar(pakai,2,['cari']),filter:daftar(pakai,15,['filter']),vital:daftar(pakai,9,['vital']),
   pemicuLogin:daftar(pakai,10,['login']).filter(function(r){return r.target.indexOf('minta-')===0;}),
   hambatan:{gpsTolak:hitung(ada('izin:gps-ditolak')),gpsTolakLanjut:hitung(function(p){return p.kunci['izin:gps-ditolak']&&p.kunci.kajian;}),gpsGagal:hitung(ada('izin:gps-gagal')),notifTolak:hitung(ada('izin:notif-ditolak')),loginGagal:hitung(ada('login:gagal')),inapp:hitung(function(p){return p.inapp;})},
   bukaPush:bukaPush,funnel:langkah(semua),pasang:{buka:hitung(ada('pasang:buka')),klik:hitung(ada('pasang:klik')),jadi:hitung(function(p){return p.kunci['pasang:buka']&&(p.kunci.install||p.pwa);})},
   kembali:[1,7,30].map(function(n){var layak=alat.filter(function(o){return hariIni-o.fd>=n;});return {hari:n,dari:layak.length,kembali:layak.filter(function(o){return o.akhir-o.fd>=n;}).length};}),
   source:Object.keys(asal).map(function(k){return asal[k];}).sort(function(a,b){return b.count-a.count;}).slice(0,30),duration:null,guests:null,region:null,newReturning:null};
 }
 // Push terkirim (dokumen pushStats dari server) dibandingkan dengan yang dibuka pada rentang yang sama.
 var PUSH=[['Pengingat kajian',['reminder']],['Kajian baru',['new_kajian']],['Status kiriman',['kajian_approved','kajian_rejected']]];
 function push(stats,buka,options){
  var mulai=(hariWIB(options.now)-(options.days||30)+1)*DAY-WIB,k=Object.create(null);
  (stats||[]).forEach(function(d){
   if(!d||typeof d.type!=='string'||!(d.t>=mulai&&d.t<=options.now)||!Number.isInteger(d.sent)||d.sent<0)return;
   var r=k[d.type]||(k[d.type]={kirim:0,gagal:0});r.kirim+=d.sent;if(Number.isInteger(d.failed)&&d.failed>0)r.gagal+=d.failed;
  });
  return PUSH.map(function(p){var r={nama:p[0],kirim:0,gagal:0,buka:0};p[1].forEach(function(t){if(k[t]){r.kirim+=k[t].kirim;r.gagal+=k[t].gagal;}r.buka+=buka&&buka[t]||0;});return r;}).filter(function(r){return r.kirim||r.gagal||r.buka;});
 }
 /* Daftar "Aktivitas terbaru". Nama hanya untuk tindakan pemilik akun yang dicatat di koleksi
    aktivitas (sudah diterangkan di Profil) dan pendaftaran. Kunjungan biasa tetap tanpa nama:
    satu baris per perangkat per hari. */
 var AKSI=['install','notif','ingatkan','follow','hadir','bagikan','kalender'];
 function feed(d,options){
  var now=options.now,mulai=(hariWIB(now)-(options.days||30)+1)*DAY-WIB,akun=Object.create(null),out=[],per=Object.create(null);
  function masuk(t){return Number.isFinite(t)&&t>=mulai&&t<=now;}
  (d.users||[]).forEach(function(u){
   if(!u||!u.id)return;akun[u.id]=u;
   var t=/^\d{4}-\d{2}-\d{2}$/.test(u.created_at)?Date.parse(u.created_at+'T00:00:00+07:00'):NaN;
   if(masuk(t))out.push({t:t,harian:true,jenis:'akun',id:u.id,nama:u.name||'',aksi:[{k:'daftar',r:''}]});
  });
  (d.aktivitas||[]).forEach(function(a){
   if(!a||!masuk(a.t)||!AKSI.includes(a.k)||typeof a.r!=='string')return;
   out.push({t:a.t,jenis:'akun',id:a.u,nama:akun[a.u]&&akun[a.u].name||'',aksi:[{k:a.k,r:a.r,lama:a.b===false}]});
  });
  flatten(d.visits).forEach(function(e){
   if(!masuk(e.clientTime))return;
   var kunci=e.uid+'|'+hariWIB(e.clientTime)+'|'+e.login,x=per[kunci];
   if(!x){x=per[kunci]={t:0,jenis:e.login?'login':'tamu',id:e.uid.slice(2),dev:e.dev,aksi:[]};out.push(x);}
   x.t=Math.max(x.t,e.clientTime);
   var boleh=e.kind==='kajian'||e.kind==='pageview'||(e.kind==='pasang'&&e.target==='klik')
    ||(!e.login&&(e.kind==='install'||e.kind==='notif'||(e.kind==='fitur'&&['bagikan','kalender'].includes(e.target))));
   if(!boleh)return;
   var k=e.kind==='fitur'?e.target:e.kind,r=['kajian','pageview'].includes(e.kind)?e.target:'';
   if(!x.aksi.some(function(y){return y.k===k&&y.r===r;}))x.aksi.push({k:k,r:r});
  });
  return out.filter(function(x){return x.aksi.length;}).sort(function(a,b){return b.t-a.t;}).slice(0,options.maks||200);
 }
 // Buang data milik pengelola: akun admin, akun bertanda tanpa_statistik, dan perangkat yang ditandai.
 function saring(d){
  var akun=Object.create(null),alat=Object.create(null);
  (d.users||[]).forEach(function(u){if(u&&u.id&&(u.role==='admin'||u.tanpa_statistik===true))akun[u.id]=1;});
  (d.alat||[]).forEach(function(v){alat[v]=1;});
  return {visits:(d.visits||[]).filter(function(x){return x&&!alat[x.v];}),lama:(d.lama||[]).filter(function(x){return x&&!akun[x.uid];}),
   aktivitas:(d.aktivitas||[]).filter(function(x){return x&&!akun[x.u];}),users:(d.users||[]).filter(function(u){return u&&!akun[u.id];})};
 }
 var api={push:push,feed:feed,saring:saring,createCollector:createCollector,summarize:summarize,encode:encode,flatten:flatten,terms:terms,hariWIB:hariWIB};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.IKAnalyticsCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
