/* Dashboard Analitik & kotak Masukan untuk admin. Lazy: data diambil hanya saat tab dibuka.
   Kunjungan 60 hari terakhir diambil sekali (maks. 5000 dokumen), lalu disaring di perangkat.
   Ekspor CSV hanya angka gabungan, tanpa identitas perangkat. */
(function(root){
 'use strict';
 var BATAS=5000,DAY=86400000;
 var LAYAR={home:'Beranda',kajian:'Daftar kajian',detail:'Detail kajian',prayer:'Waktu Sholat',qibla:'Arah Kiblat',mosques:'Cari Masjid',ibadah:'Dzikir, Doa, dan Lainnya',dzikir:'Dzikir',doa:'Doa',hijri:'Kalender Hijriah',reminders:'Pengingat Kajian',subs:'Langganan Notifikasi',attendance:'Riwayat Kehadiran',quran:'Al-Quran (daftar surat)','quran-read':'Al-Quran (membaca)',notif:'Kotak notifikasi',submit:'Tambah kajian',speaker:'Profil ustadz',mosque:'Profil masjid',donation:'Donasi',leaderboard:'Papan Peringkat',badges:'Badge & Streak',profile:'Profil',notes:'Jurnal (daftar)',note:'Jurnal (menulis)',login:'Halaman Masuk',saved:'Tersimpan (menu lama)',pasang:'Halaman pasang','halaman-kajian':'Link kajian yang dibagikan','halaman-ustadz':'Link ustadz yang dibagikan','halaman-masjid':'Link masjid yang dibagikan'};
 var FITUR={ikuti:'Ikuti ustadz/masjid',rute:'Rute ke masjid',ingatkan:'Ingatkan saya',hadir:'Catat hadir',bagikan:'Bagikan kajian','poster-unduh':'Unduh poster','poster-bagikan':'Bagikan poster',kalender:'Simpan ke kalender',murottal:'Putar murottal',setoran:'Setoran hafalan','buka-notif':'Buka dari notifikasi',saran:'Kirim saran/laporan'};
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
 function bar(values,color){
  var mx=Math.max.apply(null,values.map(function(v){return v.value;}))||1;
  return '<div style="display:flex;align-items:flex-end;gap:2px;height:70px">'+values.map(function(v){
   return '<div title="'+esc(v.label)+': '+v.value+'" style="flex:1;background:'+color+';height:'+Math.max(2,Math.round(v.value/mx*66))+'px;border-radius:3px 3px 0 0"></div>';
  }).join('')+'</div>';
 }
 function pilih(id,label,opsi){return '<select id="'+id+'" class="inp" aria-label="'+label+'" style="width:auto;padding:7px 10px;font-size:12px">'+opsi.map(function(o){return '<option value="'+o[0]+'">'+o[1]+'</option>';}).join('')+'</select>';}
 function render(host,options){
  if(!options.admin){host.textContent='Analitik khusus admin.';return;}
  data=null;lastSummary=null;
  host.innerHTML=
   '<section class="card" style="padding:16px;margin-bottom:12px">'
   +'<p style="font-weight:800;font-size:15px;margin-bottom:6px">Analitik Pengunjung</p>'
   +'<p style="font-size:12px;color:var(--muted);line-height:1.6">Tamu dan pengguna login tercatat per perangkat, tanpa nama atau email. Admin tidak dihitung. Data tamu baru ada sejak v1.17.0; sebelumnya hanya pengguna login.</p>'
   +'<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center">'
   +pilih('ik-an-hari','Rentang waktu',[['30','30 hari'],['7','7 hari']])
   +pilih('ik-an-alat','Jenis perangkat',[['','Semua perangkat'],['android','Android'],['ios','iPhone/iPad'],['desktop','Komputer']])
   +'<button id="ik-an-refresh" class="btn btn-p btn-sm">Muat Data</button>'
   +'<button id="ik-an-export" class="btn btn-o btn-sm" disabled>Ekspor CSV</button>'
   +'</div><p id="ik-an-status" style="font-size:12px;color:var(--muted);margin-top:8px">Belum dimuat.</p>'
   +'</section><div id="ik-an-body"></div>';
  host.querySelector('#ik-an-refresh').onclick=load;
  host.querySelector('#ik-an-export').onclick=exportCSV;
  host.querySelector('#ik-an-hari').onchange=host.querySelector('#ik-an-alat').onchange=function(){if(data)tampil();};
 }
 var data=null,lastSummary=null;
 function load(){
  var status=document.getElementById('ik-an-status'),body=document.getElementById('ik-an-body');
  var btn=document.getElementById('ik-an-refresh'),ex=document.getElementById('ik-an-export');if(btn)btn.disabled=true;
  status.textContent='Mengambil data…';
  var c=konteks();
  if(!adminNih(c)){status.textContent='Akses ditolak.';if(btn)btn.disabled=false;return;}
  data=null;lastSummary=null;if(ex)ex.disabled=true;
  var sejak=Date.now()-60*DAY;
  function ambil(koleksi,kolom){return c.db.collection(koleksi).where(kolom,'>=',sejak).orderBy(kolom,'desc').limit(BATAS).get().then(function(snap){var a=[];snap.forEach(function(d){a.push(d.data());});return a;});}
  return Promise.resolve().then(function(){return Promise.all([ambil('appVisits','t'),ambil('analyticsEvents','clientTime'),ambil('pushStats','t').catch(function(){return null;})]);}).then(function(h){
   if(!adminNih(konteks())||!document.getElementById('ik-an-body')||document.getElementById('ik-an-body')!==body)return;
   if(!root.IKAnalyticsCore){status.textContent='Pustaka ringkasan belum termuat.';return;}
   data={visits:h[0],push:h[2],events:root.IKAnalyticsCore.flatten(h[0]).concat(h[1]),partial:h[0].length>=BATAS||h[1].length>=BATAS};
   tampil();
   status.textContent='Dimuat: '+fmt(h[0].length)+' catatan kunjungan dan '+fmt(h[1].length)+' data lama. Terakhir: '+new Date().toLocaleTimeString('id-ID');
   if(ex)ex.disabled=false;
  }).catch(function(e){
   status.textContent='Gagal mengambil data: '+(e&&e.code?e.code:'error')+'. Pastikan Anda login admin.';
  }).then(function(){if(btn)btn.disabled=false;});
 }
 function namaFitur(r){return r.kind==='pageview'?(punya(LAYAR,r.target)||r.target):(punya(FITUR,r.target)||r.target);}
 function tampil(){
  var body=document.getElementById('ik-an-body');if(!body||!data)return;
  var hari=document.getElementById('ik-an-hari'),alat=document.getElementById('ik-an-alat'),c=konteks();
  var o={now:Date.now(),days:hari&&hari.value==='7'?7:30,dev:alat&&alat.value||'',partial:data.partial};
  var s=lastSummary=root.IKAnalyticsCore.summarize(data.events,o);s.kataKosong=root.IKAnalyticsCore.terms(data.visits,o);
  // Jumlah terkirim tidak punya jenis perangkat, jadi persentase hanya untuk semua perangkat.
  s.push=data.push&&!o.dev?root.IKAnalyticsCore.push(data.push,s.bukaPush,o):null;
  s.top.forEach(function(t){t.nama=c.nama&&c.nama(t.kind,t.target)||t.target;});
  function stat(l,v){return '<div class="admin-stat" style="min-width:88px"><p style="font-size:20px;font-weight:800;color:#fff">'+esc(v)+'</p><p style="font-size:10px;color:rgba(255,255,255,.75);font-weight:700">'+l+'</p></div>';}
  var layar=s.fitur.filter(function(r){return r.kind==='pageview';}),tombol=s.fitur.filter(function(r){return r.kind==='fitur';});
  var cAda=0,cKosong=0;s.cari.forEach(function(r){if(r.target==='ada')cAda=r.count;else cKosong=r.count;});
  var h=s.hambatan,p0=s.funnel[0].orang;
  var vt={};s.vital.forEach(function(r){var x=r.target.split('-');(vt[x[0]]=vt[x[0]]||{baik:0,sedang:0,buruk:0})[x[1]]=r.count;});
  body.innerHTML=
   '<section class="card" style="padding:14px;margin-bottom:10px"><p style="font-weight:700;font-size:13px;margin-bottom:8px">Hari ini ('+esc(s.today.date)+' WIB)</p>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap;background:linear-gradient(160deg,#2A80B9,#155A88);border-radius:12px;padding:10px">'+stat('Pengunjung',fmt(s.today.visitors))+stat('Sesi',fmt(s.today.sessions))+stat('Layar dibuka',fmt(s.today.pageviews))+'</div>'
   +'<p style="font-size:11px;color:var(--muted);margin-top:8px">Aktif: harian '+fmt(s.active.dau)+' · mingguan '+fmt(s.active.wau)+' · bulanan '+fmt(s.active.mau)+'</p></section>'
   +kartu('Perjalanan pengunjung ('+s.days+' hari)',p0?s.funnel.map(function(l){return '<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>'+esc(l.nama)+'</span><b>'+fmt(l.orang)+' · '+persen(l.orang,p0)+'</b></div><div style="height:7px;background:var(--pl);border-radius:4px;margin-top:3px"><div style="height:7px;border-radius:4px;background:var(--p);width:'+(l.orang/p0*100).toFixed(1)+'%"></div></div></div>';}).join('')
     +'<p style="font-size:11px;color:var(--muted);line-height:1.5">Halaman pasang: dibuka '+fmt(s.pasang.buka)+', tombol pasang ditekan '+fmt(s.pasang.klik)+', terpasang '+fmt(s.pasang.jadi)+'. Masuk lewat browser bawaan Instagram/WhatsApp dan sejenisnya: '+fmt(h.inapp)+' perangkat.</p>':KOSONG,
     'Jumlah perangkat di tiap langkah, tidak harus berurutan. Di iPhone, aplikasi yang dipasang terhitung perangkat baru, jadi angka pasangnya tidak tersambung ke kunjungan sebelumnya.')
   +kartu('Halaman paling banyak dibuka',tabel(['Halaman','Dibuka','Orang'],layar.slice(0,15).map(function(r){return [namaFitur(r),r.count,r.orang];})))
   +kartu('Tombol paling banyak dipakai',tabel(['Fitur','Dipakai','Orang'],tombol.map(function(r){return [namaFitur(r),r.count,r.orang];})))
   +kartu('Pencarian',(cAda+cKosong?'<p style="font-size:12px;margin-bottom:8px">'+fmt(cAda+cKosong)+' pencarian, <b>'+persen(cKosong,cAda+cKosong)+'</b> tidak menemukan hasil.</p>':'')+tabel(['Dicari tapi tidak ada','Orang'],s.kataKosong.map(function(r){return [r.kata,r.orang];}))
     +(s.filter.length?'<div style="margin-top:10px">'+tabel(['Filter dipakai','Kali'],s.filter.map(function(r){return [punya(FILTER,r.target)||r.target,r.count];}))+'</div>':''),'Bahan untuk menambah kajian yang memang dicari orang.')
   +kartu('Konten teratas',tabel(['Judul/nama','Dibuka','Orang'],s.top.map(function(t){return [punya(KONTEN,t.kind)+': '+t.nama,t.count,t.orang];})))
   +kartu('Notifikasi dibuka',o.dev?'<p style="font-size:12px;color:var(--muted)">Pilih "Semua perangkat" untuk melihat persentasenya.</p>':!s.push?'<p style="font-size:12px;color:var(--muted)">Jumlah terkirim gagal dimuat. Tekan Muat Data untuk mencoba lagi.</p>'
     :tabel(['Jenis','Dibuka','Terkirim','Persen'],s.push.map(function(r){return [r.nama,r.buka,r.kirim,persenBuka(r)];})),'Dihitung per perangkat sejak v1.17.1, admin tidak termasuk. "Terkirim" berarti diterima layanan notifikasi, belum tentu terlihat di layar.')
   +kartu('Hambatan',tabel(['Kejadian','Perangkat'],[['Izin lokasi ditolak',h.gpsTolak],['... di antaranya tetap membuka kajian',h.gpsTolakLanjut],['Lokasi gagal didapat',h.gpsGagal],['Izin notifikasi ditolak',h.notifTolak],['Gagal masuk (login)',h.loginGagal]]))
   +kartu('Yang membuat tamu diminta masuk',tabel(['Dari halaman','Kali','Orang'],s.pemicuLogin.map(function(r){var k=r.target.slice(6);return [punya(LAYAR,k)||punya(FITUR,k)||k,r.count,r.orang];})))
   +kartu('Kembali lagi',tabel(['Sejak kunjungan pertama','Kembali','Dari'],s.kembali.map(function(k){return ['Setelah '+k.hari+' hari atau lebih',persen(k.kembali,k.dari),k.dari];})),'Dari perangkat yang tercatat 60 hari terakhir. iPhone bisa menghapus tanda pengenal situs yang lama tidak dibuka, jadi angka aslinya bisa lebih tinggi.')
   +kartu('Kecepatan di HP pengguna',tabel(['Ukuran','Baik','Sedang','Buruk'],[['lcp','Isi utama tampil'],['inp','Respons saat ditekan'],['cls','Tampilan bergeser']].filter(function(x){return vt[x[0]];}).map(function(x){var v=vt[x[0]];return [x[1],v.baik,v.sedang,v.buruk];})))
   +kartu('Sumber pengguna (?src=)',tabel(['Sumber','Orang','Login','Pasang'],s.source.map(function(t){return [t.target,t.count,t.login,t.pasang];})))
   +kartu('Tren 30 hari (layar dibuka)',bar(s.trend.map(function(r){return {label:r.date,value:r.pageviews};}),'var(--p)')+'<div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted)"><span>'+esc(s.trend[0].date)+'</span><span>'+esc(s.trend[s.trend.length-1].date)+'</span></div>')
   +kartu('Jam kunjungan hari ini (WIB)',bar(s.hours.map(function(r){return {label:r.hour+':00',value:r.pageviews};}),'var(--acc)'))
   +'<p style="font-size:11px;color:var(--muted);line-height:1.6">Batasan: '+esc(s.basis)+'. '+(s.partial?'Data terpotong pada batas '+fmt(BATAS)+' catatan, jadi angkanya minimum. ':'')+'Data lama tidak punya jenis perangkat, jadi hanya muncul di "Semua perangkat".</p>';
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
