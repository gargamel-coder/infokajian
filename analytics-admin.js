/* Dashboard Analitik & kotak Masukan untuk admin. Data diambil hanya saat tab dibuka:
   60 hari terakhir (maks. 5000 dokumen per koleksi), lalu diolah di perangkat.
   Data milik pengelola dibuang lebih dulu (saring). Ekspor CSV hanya angka gabungan. */
(function(root){
 'use strict';
 var BATAS=5000,DAY=86400000;
 var LAYAR={home:'Beranda',kajian:'Daftar kajian',detail:'Detail kajian',prayer:'Waktu Sholat',qibla:'Arah Kiblat',mosques:'Cari Masjid',ibadah:'Dzikir, Doa, dan Lainnya',dzikir:'Dzikir',doa:'Doa',hijri:'Kalender Hijriah',adzan:'Notifikasi Adzan',reminders:'Pengingat Kajian',subs:'Langganan Notifikasi',attendance:'Riwayat Kehadiran',quran:'Al-Quran (daftar surat)','quran-read':'Al-Quran (membaca)',notif:'Kotak notifikasi',submit:'Tambah kajian',speaker:'Profil ustadz',mosque:'Profil masjid',donation:'Donasi',leaderboard:'Papan Peringkat',badges:'Badge & Streak',profile:'Profil',notes:'Jurnal (daftar)',note:'Jurnal (menulis)',login:'Halaman Masuk',saved:'Tersimpan (menu lama)',pasang:'Halaman pasang','halaman-kajian':'Link kajian yang dibagikan','halaman-ustadz':'Link ustadz yang dibagikan','halaman-masjid':'Link masjid yang dibagikan'};
 var FITUR={ikuti:'Ikuti ustadz/masjid',rute:'Rute ke masjid',ingatkan:'Ingatkan saya',hadir:'Catat hadir',bagikan:'Bagikan kajian','poster-unduh':'Unduh poster','poster-bagikan':'Bagikan poster',kalender:'Simpan ke kalender',murottal:'Putar murottal',setoran:'Setoran hafalan','buka-notif':'Buka dari notifikasi',saran:'Kirim saran/laporan','adzan-aktif':'Aktifkan adzan'};
 var FILTER={topik:'Topik',tanggal:'Tanggal',kota:'Kota/lokasi','waktu-today':'Hari ini','waktu-tomorrow':'Besok','waktu-week':'7 hari','waktu-weekend':'Akhir pekan','waktu-online':'Live/Online','waktu-rutin':'Rutin pekanan'};
 var KONTEN={kajian:'Kajian',speaker:'Ustadz',mosque:'Masjid'};
 var KAT={jadwal:'Jadwal salah',tampilan:'Tampilan susah dipakai',error:'Error / tidak jalan',usul:'Usul fitur'};
 var STATUS={baru:'Baru',diproses:'Diproses',selesai:'Selesai'};
 var ALAT={android:'Android',ios:'iPhone/iPad',desktop:'Komputer'};
 function punya(o,k){return Object.prototype.hasOwnProperty.call(o,k)?o[k]:'';}
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
 function fmt(n){return (typeof n==='number')?n.toLocaleString('id-ID'):'-';}
 function persen(a,b){return b?Math.round(a/b*100)+'%':'-';}
 function persenBuka(r){return r.kirim?Math.min(100,Math.round(r.buka/r.kirim*100))+'%':'-';}
 function konteks(){return root.ikAnalyticsContext?root.ikAnalyticsContext():{};}
 function adminNih(c){return !!(c&&c.db&&c.user&&c.user.role==='admin');}
 function kartu(judul,isi,ket){return '<section class="card" style="padding:14px;margin-bottom:10px"><p style="font-weight:700;font-size:13px;margin-bottom:'+(ket?2:8)+'px">'+judul+'</p>'+(ket?'<p style="font-size:11px;color:var(--muted);line-height:1.5;margin-bottom:8px">'+ket+'</p>':'')+isi+'</section>';}
 var KOSONG='<p style="font-size:12px;color:var(--muted)">Belum ada data.</p>';
 function tabel(kepala,baris){
  if(!baris.length)return KOSONG;
  return '<table style="width:100%;font-size:12px;border-collapse:collapse"><tr>'+kepala.map(function(k,i){return '<th style="padding:4px 0;font-size:10px;color:var(--muted);font-weight:700;text-align:'+(i?'right':'left')+'">'+k+'</th>';}).join('')+'</tr>'
   +baris.map(function(r){return '<tr style="border-top:1px solid var(--border)">'+r.map(function(c,i){return '<td style="padding:6px 0 6px '+(i?8:0)+'px;overflow-wrap:anywhere;text-align:'+(i?'right':'left')+';'+(i===1?'font-weight:700':'')+'">'+esc(typeof c==='number'?fmt(c):c)+'</td>';}).join('')+'</tr>';}).join('')+'</table>';
 }
 var IKON={
  install:'<path d="M12 3v11m0 0 4-4m-4 4-4-4M5 20h14"/>',notif:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>',ingatkan:'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M5 4 2.5 6.5M19 4l2.5 2.5"/>',
  follow:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',hadir:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11Z"/><path d="m9 10 2 2 4-4"/>',bagikan:'<path d="M4 12v7h16v-7M12 15V3m0 0L8 7m4-4 4 4"/>',kalender:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4m8-4v4"/>',
  daftar:'<circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3-6 7-6s7 2 7 6M19 7v6m3-3h-6"/>',lihat:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',orang:'<circle cx="9" cy="8" r="4"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a4 4 0 0 1 0 7M18.5 14.5c2.2.8 3.5 2.6 3.5 5.5"/>',ulang:'<path d="M20 11a8 8 0 1 0-2 6m2 3v-5h-5"/>',titik:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'};
 function ikon(k,n){return '<svg viewBox="0 0 24 24" width="'+(n||18)+'" height="'+(n||18)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IKON[k]||IKON.lihat)+'</svg>';}
 var GAYA='<style>.ia{color:var(--text)}.ia [hidden]{display:none!important}.ia .card{padding:16px;margin-bottom:12px}.ia h3{font-size:14px;font-weight:800;margin:0 0 12px}.ia .atas{display:flex;align-items:center;gap:8px;margin-bottom:12px}'
  +'.ia .seg{display:flex;flex:1;background:var(--pl);border-radius:12px;padding:3px}.ia .seg button{flex:1;min-height:38px;padding:0 6px;border-radius:10px;font-size:13px;font-weight:700;color:var(--muted)}.ia .seg button[aria-pressed=true]{background:var(--card);color:var(--p);box-shadow:0 1px 4px rgba(20,40,58,.12)}'
  +'.ia .bulat{width:44px;height:44px;flex:none;border-radius:12px;background:var(--pl);color:var(--p);display:flex;align-items:center;justify-content:center}.ia .bulat:disabled{opacity:.45}'
  +'.ia .ket{font-size:12px;color:var(--muted);line-height:1.5}.ia .besar{font-size:38px;font-weight:800;line-height:1.1;letter-spacing:-.02em}.ia .naik{color:#1E7B4F;font-weight:700}.ia .turun{color:var(--danger);font-weight:700}'
  +'.ia .tiga{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.ia .tiga .card{padding:12px;margin:0}.ia .tiga b{display:block;font-size:22px;line-height:1.2;margin-top:8px}.ia .tiga .ket{font-size:11px;line-height:1.35;display:block}.ia .tiga svg{color:var(--p)}'
  +'.ia .grafik{position:relative;height:120px;margin-top:12px;touch-action:pan-y}.ia .grafik svg{width:100%;height:100%;display:block;overflow:visible}.ia .grafik i{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--p);border:2px solid var(--card);box-shadow:0 0 0 1px var(--p);transform:translate(-50%,-50%);pointer-events:none}'
  +'.ia .sumbu{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:6px}'
  +'.ia .akt{display:flex;gap:12px;padding:11px 0;border-top:1px solid var(--border2);align-items:flex-start}.ia .akt:first-child{border-top:0;padding-top:0}.ia .ava{position:relative;width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#fff}.ia .ava.t{background:var(--pl);color:var(--p)}.ia .ava em{position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;background:var(--card);color:var(--p);display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(20,40,58,.25)}'
  +'.ia .akt p{font-size:13.5px;line-height:1.45;overflow-wrap:anywhere}.ia .akt .isi{flex:1;min-width:0}.ia .akt .lagi{width:36px;height:36px;flex:none;color:var(--muted);display:flex;align-items:center;justify-content:center;margin:-4px -8px 0 0}'
  +'.ia .baris{margin-bottom:12px}.ia .baris:last-child{margin-bottom:0}.ia .baris>div:first-child{display:flex;justify-content:space-between;gap:10px;font-size:13px;line-height:1.4}.ia .baris span{overflow-wrap:anywhere;min-width:0}.ia .baris b{flex:none}.ia .jalur{height:8px;border-radius:4px;background:var(--pl);margin-top:5px;overflow:hidden}.ia .jalur div{height:8px;border-radius:4px;background:var(--p)}'
  +'.ia .dua{display:grid;grid-template-columns:1fr 1fr;gap:16px}.ia .donat{text-align:center}.ia .donat svg{width:112px;height:112px}.ia .donat ul{list-style:none;margin:8px 0 0;padding:0;text-align:left;font-size:12px}.ia .donat li{display:flex;align-items:center;gap:6px;padding:2px 0}.ia .donat li i{width:9px;height:9px;border-radius:3px;flex:none}.ia .donat li b{margin-left:auto}'
  +'.ia .jam{display:flex;align-items:flex-end;gap:3px;height:84px}.ia .jam div{flex:1;border-radius:3px 3px 0 0;background:var(--pm);min-height:3px}.ia .jam div.puncak{background:var(--p)}'
  +'.ia .kata{display:flex;flex-wrap:wrap;gap:6px}.ia .kata span{background:var(--pl);border-radius:999px;padding:6px 11px;font-size:12.5px;overflow-wrap:anywhere}.ia .kosong{text-align:center;padding:14px 8px;font-size:13px;color:var(--muted);line-height:1.5}'
  +'.ia details.card{padding:0}.ia details>summary{list-style:none;cursor:pointer;padding:16px;font-size:14px;font-weight:800;display:flex;justify-content:space-between;align-items:center}.ia summary::-webkit-details-marker{display:none}.ia summary:after{content:"";width:8px;height:8px;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg);margin-right:4px}.ia details[open]>summary:after{transform:rotate(-135deg)}.ia .rinci{padding:0 16px 16px}.ia .rinci .card{box-shadow:none;border-top:1px solid var(--border);border-radius:0;padding:14px 0!important;margin:0!important}</style>';
 function segmen(nama,label,opsi,pilih){return '<div class="seg" role="group" aria-label="'+label+'">'+opsi.map(function(o){return '<button type="button" data-'+nama+'="'+o[0]+'" aria-pressed="'+(String(pilih)===String(o[0]))+'">'+o[1]+'</button>';}).join('')+'</div>';}
 var data=null,lastSummary=null,pilihan={hari:30,alat:'',siapa:null,semua:false,rinci:false,titik:-1};
 var MULAI_TAMU=Date.parse('2026-12-23T00:00:00+07:00'); // sebelum ini hanya pengguna login yang tercatat
 function render(host,options){
  if(!options.admin){host.textContent='Analitik khusus admin.';return;}
  host.innerHTML=GAYA+'<div class="ia"><div class="atas"><div id="ik-an-rentang" style="flex:1;display:flex">'+segmen('hari','Rentang waktu',[[7,'7 hari'],[30,'30 hari']],pilihan.hari)+'</div>'
   +'<button id="ik-an-refresh" type="button" class="bulat" aria-label="Muat ulang">'+ikon('ulang',20)+'</button></div>'
   +'<p id="ik-an-status" class="ket" role="status" style="margin-bottom:12px">Memuat…</p><div id="ik-an-body"></div></div>';
  host.querySelector('#ik-an-refresh').onclick=function(){load(true);};
  var kotakIa=host.querySelector('.ia');kotakIa.onclick=function(ev){klik(ev,kotakIa);};
 }
 function perangkatIni(){try{var d=JSON.parse(root.localStorage.getItem('ik_an_id_v1'));return d&&/^[a-z0-9]{16}$/.test(d.id)?d.id:'';}catch(e){return '';}}
 function simpanAlat(alat){return konteks().db.collection('adminSettings').doc('analitik').set({alat:alat});}
 // Tab bisa digambar ulang saat katalog berubah: data yang masih segar dipakai lagi, tidak diambil dua kali.
 var sedang=null,dimuat=0;
 function kabar(t){var el=document.getElementById('ik-an-status');if(!el)return;el.textContent=t;if(el.style)el.style.display=t?'':'none';}
 function load(paksa){
  function kunci(ya){var b=document.getElementById('ik-an-refresh');if(b)b.disabled=ya;}
  if(!document.getElementById('ik-an-body'))return Promise.resolve();
  var c=konteks();
  if(!adminNih(c)){data=null;kabar('Akses ditolak.');kunci(false);return Promise.resolve();}
  if(sedang){kunci(true);return sedang;}
  if(paksa!==true&&data&&Date.now()-dimuat<60000){tampil();kabar('');return Promise.resolve();}
  kunci(true);
  var sejak=Date.now()-60*DAY;
  function isi(snap){var a=[];snap.forEach(function(d){a.push(Object.assign({},d.data(),{_id:d.id}));});return a;}
  function ambil(koleksi,kolom){return c.db.collection(koleksi).where(kolom,'>=',sejak).orderBy(kolom,'desc').limit(BATAS).get().then(isi);}
  sedang=Promise.resolve().then(function(){return Promise.all([ambil('appVisits','t'),ambil('analyticsEvents','clientTime'),ambil('pushStats','t').catch(function(){return null;}),ambil('aktivitas','t'),
   c.db.collection('users').get().then(isi),c.db.collection('adminSettings').doc('analitik').get().then(function(d){return d.exists&&d.data()||{};})]);}).then(function(h){
   if(!adminNih(konteks()))return;
   if(!root.IKAnalyticsCore){kabar('Pustaka ringkasan belum termuat.');return;}
   h[4].forEach(function(u){u.id=u._id;});
   var alat=Array.isArray(h[5].alat)?h[5].alat.filter(function(x){return typeof x==='string';}):[],ini=perangkatIni();
   // Perangkat yang sedang dipakai admin otomatis dikecualikan, termasuk kunjungannya sebelum login.
   if(ini&&alat.indexOf(ini)<0){alat=alat.concat(ini);simpanAlat(alat).catch(function(){});}
   data={mentah:{visits:h[0],lama:h[1],aktivitas:h[3],users:h[4],alat:alat},push:h[2],partial:h[0].length>=BATAS||h[1].length>=BATAS};
   dimuat=Date.now();tampil();kabar('');
  }).catch(function(e){
   kabar('Gagal mengambil data: '+(e&&e.code?e.code:'error')+'. Tekan tombol muat ulang, dan pastikan masih login admin.');
  }).then(function(){sedang=null;kunci(false);});
  return sedang;
 }
 function namaFitur(r){return r.kind==='pageview'?(punya(LAYAR,r.target)||r.target):(punya(FITUR,r.target)||r.target);}
 function tgl(t,opsi){return new Date(t).toLocaleDateString('id-ID',Object.assign({timeZone:'Asia/Jakarta'},opsi||{day:'numeric',month:'short'}));}
 function lalu(x,now){
  var H=root.IKAnalyticsCore.hariWIB,beda=H(now)-H(x.t),m=Math.floor((now-x.t)/60000);
  if(beda===0)return x.harian?'Hari ini':m<1?'Baru saja':m<60?m+' menit lalu':Math.floor(m/60)+' jam lalu';
  return beda===1?'Kemarin':beda<7?beda+' hari lalu':tgl(x.t);
 }
 function daftarKata(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+(a.length>2?',':'')+' dan '+a[a.length-1];}
 function namaKonten(jenis,id){var c=konteks();return c.nama&&c.nama(jenis,id)||'';}
 // Kalimat satu baris aktivitas. Semua bagian dari data sudah lewat esc().
 function kalimat(x){
  function tebal(s){return '<b>'+esc(s)+'</b>';}
  if(x.jenis==='akun'){
   var a=x.aksi[0],s=a.lama?'sudah ':'',k=namaKonten('kajian',a.r),kj=k?tebal(k):'sebuah kajian';
   if(a.k==='follow'){var j={m:['mosque','sebuah masjid'],s:['speaker','seorang ustadz']}[a.r.charAt(0)]||['','seorang kontributor'],n=j[0]&&namaKonten(j[0],a.r.slice(2));return 'mengikuti '+(n?tebal(n):j[1]);}
   return {daftar:'mendaftar sebagai pengguna baru',install:s+'memasang aplikasi',notif:s+'mengaktifkan notifikasi',ingatkan:'mengaktifkan pengingat untuk '+kj,hadir:'mencatat hadir di '+kj,bagikan:'membagikan '+kj,kalender:'menyimpan '+kj+' ke kalender'}[a.k]||'';
  }
  var bagian=[],kajian=x.aksi.filter(function(a){return a.k==='kajian';}),hal=x.aksi.filter(function(a){return a.k==='pageview'&&['home','detail','halaman-kajian'].indexOf(a.r)<0;});
  function ada(k){return x.aksi.some(function(a){return a.k===k;});}
  if(ada('install'))bagian.push('memasang aplikasi');else if(ada('pasang'))bagian.push('menekan tombol pasang');
  if(ada('notif'))bagian.push('mengaktifkan notifikasi');
  if(ada('bagikan'))bagian.push('membagikan kajian');if(ada('kalender'))bagian.push('menyimpan kajian ke kalender');
  if(kajian.length){var nk=namaKonten('kajian',kajian[0].r);bagian.push('melihat '+(nk?tebal(nk):'kajian')+(kajian.length>1?' dan '+(kajian.length-1)+' kajian lain':''));}
  if(hal.length&&bagian.length<3)bagian.push('membuka '+esc(hal.slice(0,2).map(function(a){return punya(LAYAR,a.r)||a.r;}).join(', '))+(hal.length>2?' dan '+(hal.length-2)+' halaman lain':''));
  return daftarKata(bagian)||'membuka aplikasi';
 }
 var WARNA=['#1A6A9F','#2F7D6B','#9A5B24','#6B5CA5','#A8484F','#3E6B2F'];
 function barisAktivitas(x,i,now){
  var utama=x.aksi[0].k;if(x.jenis!=='akun')utama=['install','notif','bagikan','kalender'].filter(function(k){return x.aksi.some(function(a){return a.k===k;});})[0]||'lihat';
  var nama=x.jenis==='akun'?(String(x.nama||'').trim().slice(0,40)||'Pengguna'):(x.jenis==='login'?'Pengguna login':'Tamu')+(punya(ALAT,x.dev)?' '+punya(ALAT,x.dev):'');
  var ava='<div class="ava t">'+ikon('orang',18);
  if(x.jenis==='akun'){var h=0,q=String(x.id);for(var n=0;n<q.length;n++)h=(h*31+q.charCodeAt(n))>>>0;ava='<div class="ava" style="background:'+WARNA[h%WARNA.length]+'">'+esc(nama.split(/\s+/).slice(0,2).map(function(w){return Array.from(w)[0]||'';}).join('').toUpperCase());}
  return '<div class="akt">'+ava+'<em>'+ikon(utama,12)+'</em></div><div class="isi"><p><b>'+esc(nama)+'</b> '+kalimat(x)+'</p><p class="ket" style="font-size:12px">'+esc(lalu(x,now))+'</p>'
   +'<button type="button" class="btn btn-o btn-xs" data-aku="'+i+'" hidden style="margin-top:8px">Ini aku, jangan hitung</button></div><button type="button" class="lagi" data-lagi="'+i+'" aria-label="Pilihan untuk '+esc(nama)+'" aria-expanded="false">'+ikon('titik',18)+'</button></div>';
 }
 function batang(list){var mx=Math.max.apply(null,list.map(function(r){return r[1];}).concat(1));return list.map(function(r){return '<div class="baris"><div><span>'+esc(r[0])+'</span><b>'+esc(r[2]==null?fmt(r[1]):r[2])+'</b></div><div class="jalur"><div style="width:'+(r[1]/mx*100).toFixed(1)+'%"></div></div></div>';}).join('');}
 function donat(judul,bagian){
  var total=bagian.reduce(function(a,b){return a+b[1];},0),K=2*Math.PI*42,geser=0;
  return '<div class="donat"><svg viewBox="0 0 112 112" role="img" aria-label="'+judul+'"><circle cx="56" cy="56" r="42" fill="none" stroke="var(--pl)" stroke-width="14"/>'
   +bagian.map(function(b){if(!b[1])return '';var p=b[1]/total*K,s='<circle cx="56" cy="56" r="42" fill="none" stroke="'+b[2]+'" stroke-width="14" stroke-dasharray="'+Math.max(.1,p-(p<K-.1?2:0)).toFixed(2)+' '+K.toFixed(2)+'" stroke-dashoffset="'+(-geser).toFixed(2)+'" transform="rotate(-90 56 56)"/>';geser+=p;return s;}).join('')
   +'<text x="56" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">'+fmt(total)+'</text><text x="56" y="70" text-anchor="middle" font-size="10.5" fill="var(--muted)">orang</text></svg><ul>'
   +bagian.filter(function(b){return b[1];}).map(function(b){return '<li><i style="background:'+b[2]+'"></i>'+b[0]+'<b>'+persen(b[1],total)+'</b></li>';}).join('')+'</ul></div>';
 }
 function grafik(tren){
  var n=tren.length,mx=Math.max.apply(null,tren.map(function(r){return r.orang;}).concat(1));
  var xy=tren.map(function(r,i){return [n<2?50:i/(n-1)*100,94-r.orang/mx*84];}),garis=xy.map(function(p,i){return (i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2);}).join('');
  var i=pilihan.titik>=0&&pilihan.titik<n?pilihan.titik:n-1,label=n<=7?tren.map(function(r){return tgl(r.t,{weekday:'short'});}):[0,.25,.5,.75,1].map(function(f){return tgl(tren[Math.round(f*(n-1))].t);});
  return '<div class="grafik" id="ik-an-grafik" role="img" aria-label="Grafik pengunjung per hari, tertinggi '+mx+' orang"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="ia-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A6A9F" stop-opacity=".28"/><stop offset="1" stop-color="#1A6A9F" stop-opacity="0"/></linearGradient></defs>'
   +'<path d="'+garis+'L100 100L0 100Z" fill="url(#ia-g)"/><path d="'+garis+'" fill="none" stroke="var(--p)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><i style="left:'+xy[i][0].toFixed(2)+'%;top:'+xy[i][1].toFixed(2)+'%"></i></div>'
   +'<div class="sumbu">'+label.map(function(l){return '<span>'+esc(l)+'</span>';}).join('')+'</div><p class="ket" id="ik-an-titik" style="margin-top:8px;text-align:center">'+bacaTitik(tren[i])+'</p>';
 }
 function bacaTitik(r){return esc(tgl(r.t,{weekday:'long',day:'numeric',month:'short'}))+': <b style="color:var(--text)">'+fmt(r.orang)+' orang</b>';}
 var hasil=null; // yang sedang tampil, dipakai penangan ketukan
 function tampil(){
  var body=document.getElementById('ik-an-body');if(!body||!data)return;
  var C=root.IKAnalyticsCore,c=konteks(),now=Date.now(),hari=pilihan.hari,d=C.saring(data.mentah),ev=C.flatten(d.visits).concat(d.lama),o={now:now,days:hari,partial:data.partial};
  var s=C.summarize(ev,o),sebelum=C.summarize(ev,{now:now-hari*DAY,days:hari});
  s.kataKosong=C.terms(d.visits,o);s.push=data.push?C.push(data.push,s.bukaPush,o):null;
  s.top.forEach(function(t){t.nama=c.nama&&c.nama(t.kind,t.target)||t.target;});
  var tren=s.trend.slice(-hari).map(function(r){return {t:Date.parse(r.date+'T00:00:00+07:00'),orang:r.orang};}),f=C.feed(d,o);
  hasil={tren:tren,feed:f};
  // Tindakan bernama didahulukan supaya tidak tenggelam di antara kunjungan tamu.
  var siapa=pilihan.siapa===null?(f.some(function(x){return x.jenis==='akun';})?'akun':''):pilihan.siapa;
  // Perbandingan hanya adil kalau rentang sebelumnya juga sudah mencatat tamu.
  var adil=tren[0].t-hari*DAY>=MULAI_TAMU,beda='';
  if(adil&&sebelum.orang){var p=Math.round((s.orang-sebelum.orang)/sebelum.orang*100);beda=(p?'<span class="'+(p>0?'naik':'turun')+'">'+(p>0?'▲ ':'▼ ')+Math.abs(p)+'%</span>':'Sama')+' dibanding '+hari+' hari sebelumnya';}
  else if(!adil)beda='Tamu baru tercatat sejak 23 Des 2026';
  function angka(ik,n,l){return '<section class="card">'+ikon(ik,20)+'<b>'+fmt(n)+'</b><span class="ket">'+l+'</span></section>';}
  var saringan=f.filter(function(x){return !siapa||(siapa==='akun')===(x.jenis==='akun');}),muat=pilihan.semua?60:7;
  var layar=s.fitur.filter(function(r){return r.kind==='pageview'&&['home','detail'].indexOf(r.target)<0;}),kajian=s.top.filter(function(t){return t.kind==='kajian';});
  var mxJam=Math.max.apply(null,s.jam),puncak=s.jam.indexOf(mxJam),p0=s.funnel[0].orang;
  function jam2(n){return (n%24<10?'0':'')+n%24+'.00';}
  body.innerHTML=
   '<section class="card"><p class="ket" style="font-weight:700">Pengunjung</p><p class="besar">'+fmt(s.orang)+'</p><p class="ket" style="margin-top:4px">'+beda+'</p>'+grafik(tren)+'</section>'
   +'<div class="tiga">'+angka('lihat',s.kajianDibuka,'kajian dibuka')+angka('install',s.actions.install||0,'aplikasi dipasang')+angka('notif',s.actions.notif||0,'notifikasi diaktifkan')+'</div>'
   +'<section class="card"><h3>Aktivitas terbaru</h3><div style="display:flex;margin-bottom:14px">'+segmen('siapa','Saring aktivitas',[['akun','Bernama'],['tamu','Kunjungan'],['','Semua']],siapa)+'</div>'
   +(saringan.length?'<div>'+saringan.slice(0,muat).map(function(x){return barisAktivitas(x,f.indexOf(x),now);}).join('')+'</div>'+(saringan.length>muat&&!pilihan.semua?'<button type="button" class="btn btn-o btn-sm" data-semua="1" style="width:100%;margin-top:8px">Lihat lebih banyak</button>':''):'<p class="kosong">Belum ada aktivitas di sini.</p>')+'</section>'
   +(p0?'<section class="card"><h3>Siapa yang datang</h3><div class="dua">'+donat('Perangkat',[['Android',s.alat.android,'#1A6A9F'],['iPhone/iPad',s.alat.ios,'#C98A4B'],['Komputer',s.alat.desktop,'#2F7D6B'],['Data lama',s.alat.lain,'#A9B8C6']])+donat('Tamu dan pengguna login',[['Tamu',s.masuk.tamu,'#C98A4B'],['Login',s.masuk.login,'#1A6A9F']])+'</div></section>':'')
   +(kajian.length?'<section class="card"><h3>Kajian paling dilihat</h3>'+batang(kajian.slice(0,5).map(function(t){return [t.nama,t.count];}))+'</section>':'')
   +(layar.length?'<section class="card"><h3>Halaman favorit</h3>'+batang(layar.slice(0,5).map(function(r){return [namaFitur(r),r.count];}))+'</section>':'')
   +(mxJam?'<section class="card"><h3 style="margin-bottom:2px">Jam ramai</h3><p class="ket" style="margin-bottom:12px">Paling ramai sekitar pukul '+jam2(puncak)+' sampai '+jam2(puncak+1)+' WIB</p><div class="jam" role="img" aria-label="Kunjungan per jam">'+s.jam.map(function(v,i){return '<div'+(i===puncak?' class="puncak"':'')+' title="'+jam2(i)+': '+v+'" style="height:'+(v/mxJam*100).toFixed(1)+'%"></div>';}).join('')+'</div><div class="sumbu"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></section>':'')
   +(p0?'<section class="card"><h3>Dari datang sampai aktif</h3>'+batang(s.funnel.slice(0,5).map(function(l,i){return [['Datang','Melihat kajian','Login','Pakai aplikasi terpasang','Mengaktifkan notifikasi'][i],l.orang,fmt(l.orang)+' · '+persen(l.orang,p0)];}))+'</section>':'')
   +(s.push&&s.push.length?'<section class="card"><h3>Notifikasi dibuka</h3>'+s.push.map(function(r){return '<div class="baris"><div><span>'+esc(r.nama)+'</span><b>'+persenBuka(r)+'</b></div><div class="jalur"><div style="width:'+(r.kirim?Math.min(100,r.buka/r.kirim*100).toFixed(1):0)+'%"></div></div><p class="ket" style="margin-top:3px">'+fmt(r.buka)+' dibuka dari '+fmt(r.kirim)+' terkirim</p></div>';}).join('')+'</section>':'')
   +(s.kataKosong.length?'<section class="card"><h3 style="margin-bottom:2px">Dicari tapi belum ada</h3><p class="ket" style="margin-bottom:10px">Bahan ide kajian yang bisa ditambahkan</p><div class="kata">'+s.kataKosong.slice(0,12).map(function(r){return '<span>'+esc(r.kata)+(r.orang>1?' <b>'+fmt(r.orang)+'</b>':'')+'</span>';}).join('')+'</div></section>':'')
   +'<details class="card" id="ik-an-rinci"'+(pilihan.rinci?' open':'')+'><summary>Data lengkap</summary><div class="rinci" id="ik-an-rinci-isi"></div></details>';
  var det=document.getElementById('ik-an-rinci'),g=document.getElementById('ik-an-grafik');
  if(det)det.ontoggle=function(){pilihan.rinci=det.open;if(det.open)rinci();};
  if(g){
   var pilihTitik=function(e){var b=g.getBoundingClientRect(),i=Math.max(0,Math.min(tren.length-1,Math.round((e.clientX-b.left)/b.width*(tren.length-1))));pilihan.titik=i;
    var bola=g.querySelector('i'),mx=Math.max.apply(null,tren.map(function(r){return r.orang;}).concat(1));bola.style.left=(i/(tren.length-1)*100)+'%';bola.style.top=(94-tren[i].orang/mx*84)+'%';document.getElementById('ik-an-titik').innerHTML=bacaTitik(tren[i]);};
   g.onpointerdown=pilihTitik;g.onpointermove=pilihTitik;
  }
  lastSummary=s;hasil.d=d;hasil.ev=ev;rinci();
 }
 // Tabel lengkap di bagian yang dilipat; saringan perangkat hanya berlaku di sini dan di CSV.
 function rinci(){
  var el=document.getElementById('ik-an-rinci-isi');if(!el||!hasil)return;
  var C=root.IKAnalyticsCore,c=konteks(),o={now:Date.now(),days:pilihan.hari,dev:pilihan.alat,partial:data.partial};
  var s=lastSummary=C.summarize(hasil.ev,o);s.kataKosong=C.terms(hasil.d.visits,o);
  // Jumlah terkirim tidak punya jenis perangkat, jadi persentase hanya untuk semua perangkat.
  s.push=data.push&&!o.dev?C.push(data.push,s.bukaPush,o):null;
  s.top.forEach(function(t){t.nama=c.nama&&c.nama(t.kind,t.target)||t.target;});
  var cAda=0,cKosong=0;s.cari.forEach(function(r){if(r.target==='ada')cAda=r.count;else cKosong=r.count;});
  var h=s.hambatan,vt={};s.vital.forEach(function(r){var x=r.target.split('-');(vt[x[0]]=vt[x[0]]||{baik:0,sedang:0,buruk:0})[x[1]]=r.count;});
  var akunku=data.mentah.users.filter(function(u){return u.tanpa_statistik===true&&u.role!=='admin';}),alat=data.mentah.alat,ini=perangkatIni();
  function isi(kepala,baris){return baris.length?tabel(kepala,baris):'';}
  function bagian(judul,isinya,ket){return isinya?kartu(judul,isinya,ket):'';}
  el.innerHTML='<div style="display:flex;margin-bottom:8px">'+segmen('alat','Jenis perangkat',[['','Semua'],['android','Android'],['ios','iPhone'],['desktop','Komputer']],pilihan.alat)+'</div>'
   +'<button id="ik-an-export" type="button" class="btn btn-o btn-sm" data-ekspor="1" style="width:100%;margin-bottom:12px">Ekspor CSV</button>'
   +kartu('Perjalanan pengunjung',s.orang?tabel(['Langkah','Orang','Persen'],s.funnel.map(function(l){return [l.nama,l.orang,persen(l.orang,s.orang)];})):KOSONG,'Halaman pasang dibuka '+fmt(s.pasang.buka)+', tombol ditekan '+fmt(s.pasang.klik)+', terpasang '+fmt(s.pasang.jadi)+'. Lewat browser bawaan Instagram/WhatsApp: '+fmt(h.inapp)+'.')
   +bagian('Semua halaman',isi(['Halaman','Dibuka','Orang'],s.fitur.filter(function(r){return r.kind==='pageview';}).slice(0,25).map(function(r){return [namaFitur(r),r.count,r.orang];})))
   +bagian('Tombol yang dipakai',isi(['Fitur','Dipakai','Orang'],s.fitur.filter(function(r){return r.kind==='fitur';}).map(function(r){return [namaFitur(r),r.count,r.orang];})))
   +bagian('Konten teratas',isi(['Judul/nama','Dibuka','Orang'],s.top.map(function(t){return [punya(KONTEN,t.kind)+': '+t.nama,t.count,t.orang];})))
   +bagian('Pencarian',(cAda+cKosong?'<p class="ket" style="margin-bottom:8px">'+fmt(cAda+cKosong)+' pencarian, '+persen(cKosong,cAda+cKosong)+' tidak menemukan hasil.</p>':'')+isi(['Dicari tapi tidak ada','Orang'],s.kataKosong.map(function(r){return [r.kata,r.orang];}))+isi(['Filter dipakai','Kali'],s.filter.map(function(r){return [punya(FILTER,r.target)||r.target,r.count];})))
   +bagian('Hambatan',isi(['Kejadian','Orang'],[['Izin lokasi ditolak',h.gpsTolak],['Lokasi gagal didapat',h.gpsGagal],['Izin notifikasi ditolak',h.notifTolak],['Gagal login',h.loginGagal]].filter(function(r){return r[1];})))
   +bagian('Yang membuat tamu diminta login',isi(['Dari halaman','Kali','Orang'],s.pemicuLogin.map(function(r){var k=r.target.slice(6);return [punya(LAYAR,k)||punya(FITUR,k)||k,r.count,r.orang];})))
   +bagian('Kembali lagi',isi(['Sejak kunjungan pertama','Kembali','Dari'],s.kembali.filter(function(k){return k.dari;}).map(function(k){return ['Setelah '+k.hari+' hari atau lebih',persen(k.kembali,k.dari),k.dari];})))
   +bagian('Kecepatan di HP pengguna',isi(['Ukuran','Baik','Sedang','Buruk'],[['lcp','Isi utama tampil'],['inp','Respons saat ditekan'],['cls','Tampilan bergeser']].filter(function(x){return vt[x[0]];}).map(function(x){var v=vt[x[0]];return [x[1],v.baik,v.sedang,v.buruk];})))
   +bagian('Sumber pengunjung (?src=)',isi(['Sumber','Orang','Login','Pasang'],s.source.map(function(t){return [t.target,t.count,t.login,t.pasang];})))
   +kartu('Tidak ikut dihitung','<p class="ket">Akun admin'+(akunku.length?', '+fmt(akunku.length)+' akun lain':'')+(alat.length?', dan '+fmt(alat.length)+' perangkatmu':'')+'.</p>'
     +akunku.map(function(u){return baliklah(String(u.name||'Pengguna').slice(0,40),'akun',u.id);}).join('')+alat.map(function(v){return v===ini?'':baliklah('Perangkat '+v.slice(0,4),'perangkat',v);}).join(''),'Kalau ada aktivitasmu yang masih muncul, tekan titik tiga di barisnya lalu "Ini aku".')
   +'<p class="ket" style="margin-top:12px">Dihitung per perangkat, jadi satu orang dengan dua HP terhitung dua. Di iPhone, aplikasi yang dipasang juga terhitung perangkat baru. Nama hanya muncul untuk tindakan tertentu dari pengguna login sejak v1.18.0; kunjungan biasa tetap tanpa nama.'+(s.partial?' Data terpotong pada batas '+fmt(BATAS)+' catatan, jadi angkanya minimum.':'')+'</p>';
 }
 function baliklah(nama,jenis,id){return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px;font-size:13px"><span style="overflow-wrap:anywhere;min-width:0">'+esc(nama)+'</span><button type="button" class="btn btn-o btn-xs" style="flex:none" data-kembali="'+jenis+'" data-id="'+esc(id)+'">Hitung lagi</button></div>';}
 function kecualikan(jenis,id,ya){
  var m=data.mentah,tulis,sesudah;
  if(jenis==='akun'){var u=m.users.find(function(x){return x.id===id;});if(!u)return;tulis=konteks().db.collection('users').doc(id).update({tanpa_statistik:ya});sesudah=function(){u.tanpa_statistik=ya;};}
  else{var baru=m.alat.filter(function(v){return v!==id;}).concat(ya?[id]:[]);tulis=simpanAlat(baru);sesudah=function(){m.alat=baru;};}
  return tulis.then(function(){sesudah();tampil();if(root.showToast)root.showToast(ya?'Oke, tidak dihitung lagi':'Dihitung lagi','s');},function(){if(root.showToast)root.showToast('Gagal disimpan. Coba lagi.','e');tampil();});
 }
 function klik(ev,host){
  var b=ev.target&&ev.target.closest&&ev.target.closest('button');if(!b||!data||!host.contains(b))return;
  function a(n){return b.getAttribute('data-'+n);}
  if(a('hari')){pilihan.hari=+a('hari');pilihan.titik=-1;host.querySelectorAll('[data-hari]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});tampil();}
  else if(a('siapa')!==null){pilihan.siapa=a('siapa');tampil();}
  else if(a('semua')){pilihan.semua=true;tampil();}
  else if(a('alat')!==null){pilihan.alat=a('alat');rinci();}
  else if(a('ekspor'))exportCSV();
  else if(a('lagi')!==null){var t=host.querySelector('[data-aku="'+a('lagi')+'"]');t.hidden=!t.hidden;b.setAttribute('aria-expanded',String(!t.hidden));}
  else if(a('aku')!==null){var x=hasil.feed[+a('aku')];b.disabled=true;if(x)kecualikan(x.jenis==='akun'?'akun':'perangkat',x.id,true);}
  else if(a('kembali')){b.disabled=true;kecualikan(a('kembali'),a('id'),false);}
 }
 function csvSel(c){c=String(c==null?'':c);if(typeof c==='string'&&/^[=+\-@\t]/.test(c)&&!/^-?\d+$/.test(c))c="'"+c;return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}
 function csv(s){
  var rows=[['metrik','nilai'],['tanggal_basis_WIB',s.today.date],['rentang_hari',s.days],['perangkat',s.dev||'semua'],['pengunjung_hari_ini',s.today.visitors],['sesi_hari_ini',s.today.sessions],['pageview_hari_ini',s.today.pageviews],['aktif_harian',s.active.dau],['aktif_mingguan',s.active.wau],['aktif_bulanan',s.active.mau]];
  function blok(kepala,isi){rows.push([],kepala);isi.forEach(function(r){rows.push(r);});}
  blok(['perjalanan','perangkat'],s.funnel.map(function(l){return [l.nama,l.orang];}));
  blok(['fitur','jenis','dipakai','orang'],s.fitur.map(function(r){return [namaFitur(r),r.kind==='pageview'?'halaman':'tombol',r.count,r.orang];}));
  blok(['pencarian_tanpa_hasil','orang'],(s.kataKosong||[]).map(function(r){return [r.kata,r.orang];}));
  blok(['konten','jenis','jumlah','orang'],s.top.map(function(t){return [t.nama||t.target,t.kind,t.count,t.orang];}));
  blok(['sumber','orang','login','pasang'],s.source.map(function(t){return [t.target,t.count,t.login,t.pasang];}));
  blok(['hambatan','perangkat'],Object.keys(s.hambatan).map(function(k){return [k,s.hambatan[k]];}));
  if(s.push)blok(['notifikasi','dibuka','terkirim','gagal','persen_dibuka'],s.push.map(function(r){return [r.nama,r.buka,r.kirim,r.gagal,persenBuka(r)];}));
  blok(['kembali_setelah_hari','kembali','dari'],s.kembali.map(function(k){return [k.hari,k.kembali,k.dari];}));
  blok(['trend_tanggal','pageview'],s.trend.map(function(r){return [r.date,r.pageviews];}));
  return rows.map(function(r){return r.map(csvSel).join(',');}).join('\n');
 }
 function exportCSV(){
  if(!lastSummary)return;
  var blob=new Blob(['\ufeff'+csv(lastSummary)],{type:'text/csv;charset=utf-8'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='infokajian-analitik-'+lastSummary.today.date+'.csv';a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
 }

 /* ── Kotak Masukan: saran pengguna dan catatan error ── */
 var kotak={saran:[],error:[],filter:'aktif'};
 function waktu(t){try{return new Date(t).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' WIB';}catch(e){return '';}}
 function renderMasukan(host,options){
  if(!options.admin){host.textContent='Masukan khusus admin.';return Promise.resolve();}
  host.innerHTML='<p style="font-size:13px;color:var(--muted);padding:12px 0">Memuat masukan…</p>';
  var c=konteks();if(!adminNih(c)){host.textContent='Akses ditolak.';return Promise.resolve();}
  function ambil(k,n){return c.db.collection(k).orderBy('t','desc').limit(n).get().then(function(s){var a=[];s.forEach(function(d){a.push(Object.assign({},d.data(),{id:d.id}));});return a;});}
  return Promise.all([ambil('feedback',200),ambil('appErrors',300)]).then(function(h){
   if(!adminNih(konteks())||(options.masih&&!options.masih()))return;
   kotak.saran=h[0];kotak.error=h[1];gambarMasukan(host);
  }).catch(function(e){if(!options.masih||options.masih())host.textContent='Gagal memuat masukan: '+(e&&e.code||'error')+'. Buka ulang tab untuk mencoba lagi.';});
 }
 function grupError(list){
  var m=Object.create(null);
  list.forEach(function(e){var k=e.msg+'|'+e.at,g=m[k]||(m[k]={msg:e.msg,at:e.at,n:0,orang:new Set(),t:0,alat:new Set(),scr:new Set(),ver:new Set(),ids:[]});g.n++;g.orang.add(e.v);g.t=Math.max(g.t,e.t||0);g.alat.add((punya(ALAT,e.dev)||'?')+' '+(e.br||''));g.scr.add(punya(LAYAR,e.scr)||e.scr);if(e.ver)g.ver.add(e.ver);g.ids.push(e.id);});
  return Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return b.orang.size-a.orang.size||b.t-a.t;});
 }
 function gambarMasukan(host){
  var c=konteks(),jumlah={baru:0,diproses:0,selesai:0};kotak.saran.forEach(function(x){if(jumlah[x.status]!=null)jumlah[x.status]++;});
  var tampilkan=kotak.saran.filter(function(x){return kotak.filter==='semua'||(kotak.filter==='aktif'?x.status!=='selesai':x.status===kotak.filter);}),err=grupError(kotak.error);
  function set(s){return Array.from(s).slice(0,4).map(esc).join(', ');}
  host.innerHTML='<div class="tabs" style="margin-bottom:12px">'+[['aktif','Belum selesai ('+(jumlah.baru+jumlah.diproses)+')'],['selesai','Selesai ('+jumlah.selesai+')'],['semua','Semua']].map(function(f){return '<button class="tab'+(kotak.filter===f[0]?' active':'')+'" data-f="'+f[0]+'">'+f[1]+'</button>';}).join('')+'</div>'
   +(tampilkan.length?tampilkan.map(function(x){
     var ref=x.ref&&c.nama?c.nama('kajian',x.ref):'';
     return '<section class="card" style="padding:14px;margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:12px"><b>'+esc(punya(KAT,x.cat)||x.cat)+'</b><span style="color:var(--muted);text-align:right">'+esc(waktu(x.t))+'</span></div>'
      +(x.text?'<p style="font-size:14px;line-height:1.6;margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.text)+'</p>':'<p style="font-size:12px;color:var(--muted);margin:8px 0">Tanpa keterangan.</p>')
      +(x.ref?'<button class="btn btn-o btn-xs" data-buka="'+esc(x.ref)+'" style="margin-bottom:8px">Buka: '+esc(ref||x.ref)+'</button>':'')
      +'<p style="font-size:11px;color:var(--muted);line-height:1.5">'+esc(punya(LAYAR,x.scr)||x.scr)+' · '+esc(punya(ALAT,x.dev)||x.dev)+' '+esc(x.br)+(x.pwa?' (terpasang)':'')+' · layar '+esc(x.size)+' · v'+esc(x.ver)+'</p>'
      +'<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">'+Object.keys(STATUS).map(function(k){return '<button class="btn '+(x.status===k?'btn-p':'btn-o')+' btn-xs" data-id="'+esc(x.id)+'" data-status="'+k+'"'+(x.status===k?' aria-pressed="true"':'')+'>'+STATUS[k]+'</button>';}).join('')+'</div></section>';
    }).join(''):'<section class="card" style="padding:16px;margin-bottom:10px"><p style="font-size:13px;color:var(--muted)">Belum ada masukan di sini.</p></section>')
   +kartu('Error aplikasi',err.length?err.slice(0,40).map(function(g){return '<div style="border-top:1px solid var(--border);padding:8px 0"><p style="font-size:12px;font-weight:700;overflow-wrap:anywhere">'+esc(g.msg)+'</p><p style="font-size:11px;color:var(--muted);line-height:1.5;overflow-wrap:anywhere">'+fmt(g.orang.size)+' perangkat, '+fmt(g.n)+' kali · terakhir '+esc(waktu(g.t))+'<br>'+esc(g.at)+' · '+set(g.scr)+' · '+set(g.alat)+(g.ver.size?' · v'+set(g.ver):'')+'</p></div>';}).join(''):KOSONG,'300 catatan terakhir, digabung menurut pesannya. Tanpa data pribadi.');
  host.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){kotak.filter=b.getAttribute('data-f');gambarMasukan(host);};});
  host.querySelectorAll('[data-buka]').forEach(function(b){b.onclick=function(){if(c.bukaKajian)c.bukaKajian(b.getAttribute('data-buka'));};});
  host.querySelectorAll('[data-status]').forEach(function(b){b.onclick=function(){
   var x=kotak.saran.find(function(y){return y.id===b.getAttribute('data-id');}),st=b.getAttribute('data-status');if(!x||x.status===st)return;
   host.querySelectorAll('[data-id="'+x.id+'"]').forEach(function(z){z.disabled=true;});
   konteks().db.collection('feedback').doc(x.id).update({status:st}).then(function(){x.status=st;if(root.ikMasukanBaru)root.ikMasukanBaru(kotak.saran.filter(function(y){return y.status==='baru';}).length);gambarMasukan(host);})
    .catch(function(){if(root.showToast)root.showToast('Status gagal disimpan. Coba lagi.','e');gambarMasukan(host);});
  };});
  if(root.ikMasukanBaru)root.ikMasukanBaru(jumlah.baru);
 }
 var api={render:render,load:load,renderMasukan:renderMasukan,_csv:csv};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.IKAnalyticsAdmin=api;
})(typeof globalThis!=='undefined'?globalThis:this);
