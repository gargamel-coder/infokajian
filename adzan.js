/* Info Kajian — notifikasi adzan: pengaturan, pilihan suara, dan pemutar.
   Dimuat terpisah dari index.html; memakai pembantu global di sana
   (state, db, IK_TIMES, ikJadwal, ikEsc, showToast, goScreen, requestNotifPermission).

   Dua jalur yang saling melengkapi:
   1. Aplikasi terbuka  → adzan pilihan diputar penuh di sini.
   2. Aplikasi tertutup → server (scripts/kirim-adzan.cjs) mengirim push. Browser tidak
      mengizinkan suara khusus pada push, jadi bunyinya nada notifikasi HP; adzan diputar
      setelah notifikasinya diketuk.
   Kunci penanda (tanggal|sholat) mencegah kartu yang sama muncul dua kali. */
(function () {
'use strict';

var K_ATUR = 'ik_adzan_v1', K_BUNYI = 'ik_adzan_bunyi', K_KIRIM = 'ik_adzan_kirim';
var SHOLAT = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
var DIR = '/audio/adzan/';
// Hanya rekaman yang isinya sudah diperiksa. subuh: ada kalimat "ash-shalatu khairum minan naum".
var SUARA = [
  { id: 'alafasy', nama: 'Mishary Rashid Alafasy', ket: 'Kuwait · 3 menit' },
  { id: 'alafasy-2', nama: 'Mishary Rashid Alafasy (versi 2)', ket: 'Kuwait · 4 menit' },
  { id: 'nafees', nama: 'Ahmad al-Nafees', ket: '3 menit 20 detik' },
  { id: 'ozcan', nama: 'Hafiz Mustafa Özcan', ket: 'Turki · 4 menit' },
  { id: 'zahrani', nama: 'Mansour Al-Zahrani', ket: '2 menit' },
  { id: 'doha-subuh', nama: 'Muadzin Doha, Qatar', ket: 'Adzan Subuh lengkap · 2 menit 40 detik. Nama muadzin tidak tercantum di rekaman', subuh: true }
];
var BISU = 'bisu';

function baca(k, bawaan) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? bawaan : v; } catch (e) { return bawaan; } }
function tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function el(id) { return document.getElementById(id); }
function daftar(subuh) { return SUARA.filter(function (s) { return !!s.subuh === !!subuh; }); }
function cari(id) { return SUARA.find(function (s) { return s.id === id; }) || null; }

// ── Pengaturan ──
function rapikan(x) {
  x = x && typeof x === 'object' ? x : {};
  var sah = function (id, sb) { return id === BISU || daftar(sb).some(function (s) { return s.id === id; }) ? id : daftar(sb)[0].id; };
  return {
    on: x.on === true,
    sholat: Array.isArray(x.sholat) ? SHOLAT.filter(function (n) { return x.sholat.indexOf(n) > -1; }) : SHOLAT.slice(),
    suara: sah(x.suara, false), subuh: sah(x.subuh, true),
    ubah: +x.ubah > 0 ? +x.ubah : 0
  };
}
function atur() { return rapikan(baca(K_ATUR, null)); }
function simpan(ubahan) {
  var c = Object.assign(atur(), ubahan, { ubah: Date.now() });
  tulis(K_ATUR, c); gambar(); sinkron();
  return c;
}
function suaraUntuk(n) { var c = atur(), id = n === 'Subuh' ? c.subuh : c.suara; return id === BISU ? null : cari(id); }

// ── Akun: pengaturan ikut akun supaya server tahu kapan mengirim ──
// d null = akun sudah dimuat dan belum punya pengaturan adzan.
function dariAkun(d) {
  var c = atur();
  if (!d || typeof d !== 'object') {
    if (d === null && c.on && !c.ubah) { c.ubah = Date.now(); tulis(K_ATUR, c); }   // yang tampil aktif di HP harus aktif juga di server
    return;
  }
  if (+d.ubah > c.ubah) {
    tulis(K_ATUR, rapikan(d));
    // Pilihan dari perangkat lain: jangan ditulis balik, supaya kota perangkat itu tidak tertimpa.
    var k = baca(K_KIRIM, null); if (k && state.user && k.uid === state.user.id) { k.ubah = +d.ubah; tulis(K_KIRIM, k); }
    gambar();
  }
}
// Lokasi secukupnya untuk jadwal: nomor kota Kemenag, atau koordinat dibulatkan (±11 km).
function sumber() {
  var l = state.location;
  if (!l) return Promise.resolve(null);
  return ikJadwal(today().slice(0, 7)).then(function (p) {
    var kasar = { lat: Math.round(l.lat * 10) / 10, lng: Math.round(l.lng * 10) / 10, kota: String(l.city || '').slice(0, 60), luar: !!p.luar };
    if (p.src !== 'kemenag') return kasar;
    return ikDaftarKota().then(function (list) {
      var k = list.find(function (x) { return x[1] === p.kota; });
      return k ? { id: k[0], kota: namaKota(k[1]) } : kasar;
    });
  }).catch(function () { return null; });
}
function namaKota(n) { return String(n).toLowerCase().replace(/^kab\.? /, 'kabupaten ').replace(/(^|[\s.'-])([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); }); }
var _jalan = false, _lagi = false;
function sinkron() {
  if (!state.user || !db || !_userDataLoaded) return Promise.resolve(false);
  if (_jalan) { _lagi = true; return Promise.resolve(false); }
  var uid = state.user.id, c = atur();
  if (!c.ubah) return Promise.resolve(false);           // belum pernah diatur di perangkat ini
  _jalan = true;
  return (c.on ? sumber() : Promise.resolve(null)).then(function (s) {
    if (!state.user || state.user.id !== uid) return false;
    if (c.on && !s) return false;                        // lokasi/jadwal belum ada, dicoba lagi nanti
    var isi = { on: c.on, sholat: c.sholat, suara: c.suara, subuh: c.subuh, ubah: c.ubah };
    if (s) { isi.sumber = s; isi.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta'; }
    var k = baca(K_KIRIM, null) || {}, tempat = s ? JSON.stringify([s, isi.tz]) : '';
    if (k.uid === uid && k.ubah === c.ubah && (!c.on || k.tempat === tempat)) return false;
    return db.collection('userData').doc(uid).set({ adzan: Object.assign({ at: firebase.firestore.FieldValue.serverTimestamp() }, isi) }, { mergeFields: ['adzan'] })
      .then(function () { tulis(K_KIRIM, { uid: uid, ubah: c.ubah, tempat: tempat }); return true; });
  }).catch(function (e) { console.warn('[Adzan] simpan ke akun:', e); return false; })
    .then(function (h) { _jalan = false; if (_lagi) { _lagi = false; return sinkron(); } return h; });
}
// Keluar akun: pengaturan tetap di HP, tetapi tidak ikut tertulis ke akun berikutnya.
function keluar() { var c = atur(); c.ubah = 0; tulis(K_ATUR, c); try { localStorage.removeItem(K_KIRIM); } catch (e) {} }

// ── Pemutar (satu elemen audio, supaya izin putar dari ketukan tetap berlaku) ──
var SUNYI = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
var au = null, main = '', status = '';   // status: '' | muat | putar | selesai | blokir | gagal
function audio() {
  if (au) return au;
  au = new Audio(); au.preload = 'none';
  au.addEventListener('playing', function () { if (main) ganti('putar'); });
  au.addEventListener('waiting', function () { if (main && status === 'putar') ganti('muat'); });
  au.addEventListener('ended', function () { if (main) { main = ''; ganti('selesai'); } });
  au.addEventListener('error', function () { if (main) { main = ''; ganti('gagal'); } });
  return au;
}
function ganti(s) { status = s; gambarKartu(); gambarDaftar(); }
function putar(id, judul) {
  var s = cari(id); if (!s) return;
  hentikanLain();
  var a = audio(), url = DIR + s.id + '.mp3';
  main = s.id; ganti('muat');
  if (a.getAttribute('src') !== url) { a.src = url; } else { try { a.currentTime = 0; } catch (e) {} }
  a.muted = false; a.preload = 'auto';
  var p = a.play();
  if (p && p.catch) p.catch(function (e) {
    if (main !== s.id || (e && e.name === 'AbortError')) return;
    main = ''; ganti(e && e.name === 'NotAllowedError' ? 'blokir' : 'gagal');
  });
  try {
    if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: judul || 'Adzan', artist: s.nama, album: 'Info Kajian', artwork: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
  } catch (e) {}
}
function berhenti() { if (au) { try { au.pause(); } catch (e) {} } main = ''; ganti(''); }
function hentikanLain() { try { ikQStopAudio(); } catch (e) {} }
// Browser hanya mengizinkan suara setelah layar pernah disentuh; sentuhan pertama dipakai membukanya.
function buka1x() {
  document.removeEventListener('click', buka1x, true);
  if (!atur().on || main || au) return;
  var a = audio(); a.muted = true; a.src = SUNYI;
  var p = a.play(); if (p && p.then) p.then(function () { if (!main) { a.pause(); a.muted = false; } }, function () { a.muted = false; });
}

// ── Saat waktu sholat tiba ──
function kunci(tgl, n) { return tgl + '|' + n; }
function sudah(k) { return baca(K_BUNYI, []).indexOf(k) > -1; }
function tandai(k) { var a = baca(K_BUNYI, []); a.push(k); tulis(K_BUNYI, a.slice(-10)); }
/* Sholat yang waktunya baru masuk (0 sampai 90 detik lalu), atau null. */
function jatuhTempo(detik, jam, sholat) {
  for (var i = 0; i < SHOLAT.length; i++) {
    var n = SHOLAT[i], t = jam[IK_NAMES.indexOf(n)], beda = detik - ikMin(t) * 60;
    if (sholat.indexOf(n) > -1 && t && beda >= 0 && beda < 90) return { n: n, jam: ikFmt(ikMin(t)) };
  }
  return null;
}
var _menit = -1;
function detak() {
  var now = new Date();
  if (now.getMinutes() !== _menit) { _menit = now.getMinutes(); sinkron(); }
  var c = atur();
  if (!c.on || !ikTimesReady()) return;
  var d = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  var x = jatuhTempo(d, IK_TIMES, c.sholat);
  if (x) mulai(x.n, x.jam, today());
}
function mulai(n, jam, tgl) {
  var k = kunci(tgl, n); if (sudah(k)) return false;
  tandai(k);
  kartu = { n: n, jam: jam, setoran: false };
  if (document.visibilityState === 'hidden' && !_fcmToken) notifLokal(n, jam, tgl);
  if (navigator.vibrate) { try { navigator.vibrate([400, 200, 400]); } catch (e) {} }
  var s = suaraUntuk(n);
  // Setoran memakai mikrofon: jangan ditimpa suara, cukup kartunya.
  try { kartu.setoran = ikSetorActive(); } catch (e) {}
  status = '';
  if (s && !kartu.setoran) putar(s.id, 'Adzan ' + n);
  tampilKartu();
  return true;
}
function notifLokal(n, jam, tgl) {
  if (!('Notification' in window) || Notification.permission !== 'granted' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.getRegistration('/').then(function (r) {
    if (r) return r.showNotification('Waktu ' + n + ' telah masuk', { body: 'Pukul ' + jam, icon: '/icons/icon-192.png', badge: '/icons/badge-72.png', tag: 'notif-adzan_' + tgl + '_' + n, data: { type: 'adzan', sholat: n, jam: jam, ts: String(Date.now()) } });
  }).catch(function () {});
}
// Push tiba saat aplikasi sedang terlihat: kartu yang sama, tanpa menambah kotak notifikasi.
function dariPush(d) {
  if (SHOLAT.indexOf(d.sholat) < 0 || !atur().on || Date.now() - (+d.ts || 0) > 10 * 60e3) return;
  mulai(d.sholat, jamSah(d.jam), tglLokal(+d.ts));
}
function jamSah(j) { return /^\d{2}:\d{2}$/.test(j || '') ? j : ''; }
function tglLokal(ms) { var d = new Date(ms); return d.getFullYear() + '-' + ik2(d.getMonth() + 1) + '-' + ik2(d.getDate()); }
// Notifikasi diketuk. Adzan diputar bila waktunya masih baru; bila sudah lama, cukup kartunya.
function bukaNotif(d) {
  if (!d || SHOLAT.indexOf(d.sholat) < 0) return;
  var ts = +d.ts || 0, baru = Date.now() - ts < 15 * 60e3 && Date.now() >= ts - 60e3;
  if (ts) { var k = kunci(tglLokal(ts), d.sholat); if (!sudah(k)) tandai(k); }
  var s = suaraUntuk(d.sholat);
  if (!(kartu && kartu.n === d.sholat && main)) {
    kartu = { n: d.sholat, jam: jamSah(d.jam), setoran: false }; status = '';
    if (baru && s) putar(s.id, 'Adzan ' + d.sholat);
  }
  tampilKartu();
}

// ── Kartu adzan ──
var kartu = null;
var IK_ON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.3-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z"/></svg>';
var IK_OFF = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>';
var IK_LONCENG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
function tampilKartu() {
  siapkan();
  var m = el('modal-adzan');
  if (!m) { m = document.createElement('div'); m.id = 'modal-adzan'; m.className = 'overlay'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Waktu sholat'); document.body.appendChild(m); }
  m.classList.add('open'); gambarKartu();
}
function gambarKartu() {
  var m = el('modal-adzan'); if (!m || !kartu || !m.classList.contains('open')) return;
  var s = suaraUntuk(kartu.n), jalan = !!main, lok = '';
  try { lok = state.location ? ikNamaLokasi() : ''; } catch (e) {}
  var ket = !s ? 'Suara adzan dimatikan' : jalan ? (status === 'muat' ? 'Memuat adzan ' : 'Adzan oleh ') + s.nama
    : status === 'selesai' ? 'Adzan selesai' : status === 'gagal' ? 'Suara gagal dimuat. Periksa koneksi internet.'
    : status === 'blokir' ? 'Ketuk tombol di bawah untuk mendengarkan' : kartu.setoran ? 'Setoran sedang berjalan, jadi adzan tidak diputar otomatis' : s.nama;
  m.innerHTML = '<div class="sheet ad-kartu"><div class="ad-bulat' + (jalan && status === 'putar' ? ' bunyi' : '') + '">' + IK_LONCENG + '</div>'
    + '<p class="ad-kecil">Waktu sholat telah masuk</p><h2>' + kartu.n + '</h2><p class="ad-jam">' + [kartu.jam, ikEsc(lok)].filter(Boolean).join(' · ') + '</p>'
    + '<p class="ad-ket" role="status">' + ikEsc(ket) + '</p>'
    + (s ? '<button class="btn ' + (jalan ? 'btn-o' : 'btn-p') + '" onclick="IKAdzan.' + (jalan ? 'berhenti' : 'putarKartu') + '()"><span class="ad-ik">' + (jalan ? IK_OFF : IK_ON) + '</span>' + (jalan ? 'Hentikan suara' : status === 'selesai' ? 'Putar lagi' : 'Putar adzan') + '</button>' : '')
    + '<details class="ad-doa"' + (_doaBuka ? ' open' : '') + ' ontoggle="IKAdzan.doa(this)"><summary>Doa sesudah adzan</summary><div>' + (_doaHTML || '') + '</div></details>'
    + '<button class="ad-tutup" onclick="IKAdzan.tutup()">Tutup</button></div>';
}
var _doaHTML = '', _doaBuka = false;
function bukaDoa(d) {
  _doaBuka = d.open; if (!d.open || _doaHTML) return;
  fetch('/data/doa.json').then(function (r) { return r.json(); }).then(function (j) {
    var x = (j.harian || []).find(function (y) { return y.t === 'Doa Sesudah Adzan'; }); if (!x) return;
    _doaHTML = '<p class="ad-ar" lang="ar">' + ikEsc(x.ar) + '</p><p class="ad-lt">' + ikEsc(x.l) + '</p><p class="ad-id">' + ikEsc(x.i) + '</p>' + (x.s ? '<p class="ad-src">Sumber: ' + ikEsc(x.s) + '</p>' : '');
    var w = document.querySelector('#modal-adzan .ad-doa div'); if (w) w.innerHTML = _doaHTML;
  }).catch(function () { var w = document.querySelector('#modal-adzan .ad-doa div'); if (w) w.innerHTML = '<p class="ad-src">Belum bisa dimuat. Periksa koneksi internet.</p>'; });
}
function tutup() { var m = el('modal-adzan'); if (m) m.classList.remove('open'); kartu = null; _doaBuka = false; berhenti(); }

// ── Layar pengaturan ──
var CSS = '\
.ad-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;border-bottom:1px solid var(--border2);width:100%;text-align:left}\
.ad-row:last-child{border-bottom:none}\
.ad-row b{display:block;font-size:14.5px;font-weight:700;line-height:1.4}\
.ad-row small{display:block;font-size:12.5px;color:var(--muted);line-height:1.5}\
.ad-sw{flex-shrink:0;width:48px;height:28px;border-radius:14px;background:#C3CED6;position:relative;transition:background .2s}\
.ad-sw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}\
.ad-sw.on{background:var(--acc)}.ad-sw.on::after{transform:translateX(20px)}\
.ad-h{font-size:13px;font-weight:800;color:var(--sub);margin:18px 4px 8px}\
.ad-pil{display:flex;align-items:center;gap:12px;flex:1;min-width:0;text-align:left;min-height:44px}\
.ad-pil i{flex-shrink:0;width:20px;height:20px;border-radius:50%;border:2px solid #A9B8C3}\
.ad-pil.on i{border:6px solid var(--acc)}\
.ad-dgr{flex-shrink:0;width:44px;height:44px;border-radius:50%;background:var(--pl);color:var(--acc);display:flex;align-items:center;justify-content:center}\
.ad-dgr svg{width:20px;height:20px}\
.ad-dgr.muat{opacity:.55}\
.ad-info{background:var(--pl);border-radius:14px;padding:13px 15px;font-size:13px;line-height:1.6;color:var(--sub);margin-top:12px}\
.ad-info b{color:var(--ink)}\
.ad-warn{background:#FFF8E1;color:#7A4B00}.ad-warn b{color:#7A4B00}\
.ad-info button{display:block;margin-top:8px;font-weight:800;font-size:13px;color:var(--acc);padding:6px 0}\
.ad-ring{display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;margin-bottom:12px;text-align:left}\
.ad-ring>span:first-child{width:22px;height:22px;color:var(--acc);flex-shrink:0}\
.ad-kartu{text-align:center;padding-top:28px}\
.ad-kartu h2{font-size:34px;font-weight:900;color:var(--ink);line-height:1.2;margin:2px 0}\
.ad-kecil{font-size:13px;color:var(--muted);font-weight:600}\
.ad-jam{font-size:15px;font-weight:700;color:var(--sub);font-variant-numeric:tabular-nums}\
.ad-ket{font-size:13px;color:var(--muted);line-height:1.5;margin:14px 0 12px;min-height:20px}\
.ad-ik{width:20px;height:20px;display:inline-flex}\
.ad-bulat{width:68px;height:68px;border-radius:50%;background:var(--pl);color:var(--acc);display:flex;align-items:center;justify-content:center;margin:0 auto 14px}\
.ad-bulat svg{width:30px;height:30px}\
.ad-bulat.bunyi{animation:ad-n 2.4s ease-out infinite}\
@keyframes ad-n{0%{box-shadow:0 0 0 0 rgba(26,106,159,.32)}70%,100%{box-shadow:0 0 0 20px rgba(26,106,159,0)}}\
.ad-doa{margin-top:14px;text-align:left;border-top:1px solid var(--border2)}\
.ad-doa summary{padding:13px 2px;font-size:14px;font-weight:700;color:var(--acc);cursor:pointer}\
.ad-ar{font-family:"Amiri","Scheherazade New","Traditional Arabic",serif;font-size:24px;line-height:2;direction:rtl;text-align:right;color:var(--ink)}\
.ad-lt{font-size:13px;line-height:1.7;color:var(--acc);font-style:italic;margin-top:8px}\
.ad-id{font-size:13px;line-height:1.7;color:var(--sub);margin-top:8px}\
.ad-src{font-size:12px;line-height:1.6;color:var(--muted);margin:8px 0}\
.ad-tutup{width:100%;padding:13px;font-size:14px;font-weight:700;color:var(--muted)}\
@media (prefers-reduced-motion:reduce){.ad-bulat.bunyi{animation:none}.ad-sw,.ad-sw::after{transition:none}}';
function siapkan() { if (el('ad-css')) return; var s = document.createElement('style'); s.id = 'ad-css'; s.textContent = CSS; document.head.appendChild(s); }

function saklar(on, label, fn) { return '<button class="ad-sw ' + (on ? 'on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + label + '" onclick="' + fn + '"></button>'; }
function pilihan(subuh) {
  var c = atur(), kini = subuh ? c.subuh : c.suara, j = subuh ? 'subuh' : 'suara';
  return daftar(subuh).concat([{ id: BISU, nama: 'Tanpa suara adzan', ket: 'Hanya notifikasi dan kartu di layar' }]).map(function (s) {
    var on = kini === s.id, jalan = main === s.id && !kartu;
    return '<div class="ad-row"><button class="ad-pil ' + (on ? 'on' : '') + '" role="radio" aria-checked="' + on + '" onclick="IKAdzan.pilih(\'' + j + '\',\'' + s.id + '\')"><i></i><span><b>' + ikEsc(s.nama) + '</b><small>' + ikEsc(s.ket) + '</small></span></button>'
      + (s.id === BISU ? '' : '<button class="ad-dgr ' + (jalan && status === 'muat' ? 'muat' : '') + '" aria-label="' + (jalan ? 'Hentikan' : 'Dengarkan') + ' ' + ikEsc(s.nama) + '" onclick="IKAdzan.dengar(\'' + s.id + '\')">' + (jalan ? IK_OFF : IK_ON) + '</button>') + '</div>';
  }).join('');
}
function izin() { return 'Notification' in window ? Notification.permission : 'tidak-ada'; }
function catatanIzin(c) {
  if (!c.on) return '';
  var p = izin(), h = function (t, b, fn) { return '<div class="ad-info ad-warn">' + t + (b ? '<button onclick="' + fn + '">' + b + '</button>' : '') + '</div>'; };
  if (!state.location) return h('<b>Lokasi belum aktif.</b> Jadwal adzan mengikuti kota Anda.', 'Aktifkan lokasi', 'getLocation()');
  if (p === 'tidak-ada') return h('<b>Browser ini belum mendukung notifikasi.</b> Di iPhone, pasang dulu Info Kajian ke Layar Utama (Bagikan, lalu Tambah ke Layar Utama). Adzan tetap diputar saat aplikasi terbuka.');
  if (p === 'denied') return h('<b>Notifikasi diblokir.</b> Izinkan notifikasi untuk Info Kajian di pengaturan HP atau browser. Sementara ini adzan hanya diputar saat aplikasi terbuka.');
  if (p !== 'granted') return h('<b>Notifikasi belum diizinkan.</b>', 'Izinkan notifikasi', 'IKAdzan.izinkan()');
  if (!state.user) return h('<b>Masuk dulu</b> agar notifikasi tetap datang saat aplikasi ditutup.', 'Masuk', "goScreen('login')");
  return '';
}
function render() {
  var b = el('adzan-body'); if (!b) return;
  siapkan();
  var c = atur(), siap = ikTimesReady(), lok = '';
  try { lok = state.location ? ikNamaLokasi() : ''; } catch (e) {}
  if (state.location && !siap) { var j = ikFetchTimes(); if (j && j.then) j.then(function () { if (ikTimesReady()) gambar(); }); }
  b.innerHTML = '<div class="card"><div class="ad-row"><span><b>Notifikasi adzan</b><small>' + (c.on ? 'Aktif' + (lok ? ' untuk ' + ikEsc(lok) : '') : 'Beri tahu saya saat waktu sholat masuk') + '</small></span>' + saklar(c.on, 'Notifikasi adzan', 'IKAdzan.nyala()') + '</div></div>'
    + catatanIzin(c)
    + (c.on ? '<p class="ad-h">Sholat</p><div class="card">' + SHOLAT.map(function (n) {
      return '<div class="ad-row"><span><b>' + n + '</b>' + (siap ? '<small>' + ikFmt(ikMin(IK_TIMES[IK_NAMES.indexOf(n)])) + '</small>' : '') + '</span>' + saklar(c.sholat.indexOf(n) > -1, 'Adzan ' + n, "IKAdzan.sholat('" + n + "')") + '</div>';
    }).join('') + '</div>' : '')
    + '<p class="ad-h">Suara adzan</p><div class="card" role="radiogroup" aria-label="Suara adzan" id="ad-suara">' + pilihan(false) + '</div>'
    + '<p class="ad-h">Suara adzan Subuh</p><div class="card" role="radiogroup" aria-label="Suara adzan Subuh" id="ad-subuh">' + pilihan(true) + '</div>'
    + '<div class="ad-info"><b>Aplikasi terbuka:</b> adzan pilihan Anda diputar penuh.<br><b>Aplikasi tertutup:</b> HP berbunyi dengan nada notifikasi biasa, lalu ketuk notifikasinya untuk mendengar adzan. Browser belum mengizinkan adzan penuh diputar saat aplikasi tertutup.</div>'
    + (c.on ? '<button class="btn btn-o" style="margin-top:12px" onclick="IKAdzan.coba()">Coba tampilan adzan</button>' : '')
    + '<p class="ad-src" style="text-align:center;padding:6px 8px 16px">Waktu mengikuti jadwal di layar Sholat. Notifikasi bisa terlambat bila HP hemat daya atau tanpa internet.' + (state.user ? ' Yang disimpan di akun hanya kota dan pilihan di layar ini.' : '') + '<br>Rekaman: Islamic Network dan Internet Archive.</p>';
}
function layarIni() { return typeof screenHistory !== 'undefined' && screenHistory[screenHistory.length - 1]; }
function gambar() { if (layarIni() === 'adzan') render(); else if (layarIni() === 'prayer') { var r = el('ad-ringkas'); if (r) r.outerHTML = ringkas(); } }
function gambarDaftar() { if (layarIni() !== 'adzan') return; var a = el('ad-suara'), s = el('ad-subuh'); if (a) a.innerHTML = pilihan(false); if (s) s.innerHTML = pilihan(true); }
// Baris di layar Sholat.
function ringkas() {
  siapkan();
  var c = atur(), s = cari(c.suara), n = c.sholat.length;
  return '<button class="card ad-ring" id="ad-ringkas" onclick="goScreen(\'adzan\')"><span>' + IK_LONCENG + '</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px">Notifikasi adzan</b><small style="font-size:12.5px;color:var(--muted)">'
    + (c.on ? (n === 5 ? 'Aktif' : 'Aktif untuk ' + n + ' sholat') + (s ? ' · ' + ikEsc(s.nama) : '') : 'Belum aktif. Pilih sholat dan suara adzan') + '</small></span><span style="font-weight:800;font-size:13px;color:var(--acc)">' + (c.on ? 'Atur' : 'Aktifkan') + '</span></button>';
}

function mintaIzin() {
  if (izin() === 'granted' && _fcmToken) return;
  // Dipanggil LANGSUNG dalam ketukan: syarat iOS untuk meminta izin.
  var p = requestNotifPermission(); if (p && p.then) p.then(gambar, gambar);
}
window.IKAdzan = {
  render: render, ringkas: ringkas, detak: detak, dariAkun: dariAkun, dariPush: dariPush, bukaNotif: bukaNotif, keluar: keluar, sinkron: sinkron,
  tutup: tutup, berhenti: berhenti, doa: bukaDoa,
  nyala: function () { var on = !atur().on; if (on) { mintaIzin(); try { ikCatat('fitur', 'adzan-aktif'); } catch (e) {} } simpan({ on: on, sholat: atur().sholat.length ? atur().sholat : SHOLAT.slice() }); },
  izinkan: mintaIzin,
  sholat: function (n) { var a = atur().sholat, i = a.indexOf(n); if (i > -1) a.splice(i, 1); else a.push(n); simpan(a.length ? { sholat: a } : { on: false, sholat: SHOLAT.slice() }); },
  pilih: function (j, id) { if (main && main !== id) berhenti(); simpan(j === 'subuh' ? { subuh: id } : { suara: id }); },
  dengar: function (id) { if (main === id) berhenti(); else putar(id, 'Contoh adzan'); },
  putarKartu: function () { var s = kartu && suaraUntuk(kartu.n); if (s) putar(s.id, 'Adzan ' + kartu.n); },
  coba: function () { kartu = { n: 'Maghrib', jam: ikTimesReady() ? ikFmt(ikMin(IK_TIMES[4])) : '', setoran: false }; status = ''; var s = suaraUntuk('Maghrib'); if (s) putar(s.id, 'Adzan Maghrib'); tampilKartu(); },
  // Pindah layar menghentikan contoh suara, bukan adzan yang sedang berkumandang.
  layar: function (n) { if (n !== 'adzan' && main && !kartu) berhenti(); if (n === 'adzan') render(); },
  _uji: { jatuhTempo: jatuhTempo, rapikan: rapikan, atur: atur, suara: SUARA, sumber: sumber, keadaan: function () { return { main: main, status: status, kartu: kartu }; } }
};

document.addEventListener('click', buka1x, true);
if (window._ikAdzanAkun !== undefined) dariAkun(window._ikAdzanAkun);
setInterval(function () { try { detak(); } catch (e) {} }, 1000);
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { try { detak(); gambar(); } catch (e) {} } });
// Dibuka dari notifikasi saat aplikasi tertutup: /?adzan=Maghrib&jam=17:58&ts=…
try {
  var q = new URLSearchParams(location.search);
  if (q.get('adzan')) { history.replaceState(history.state, '', '/'); bukaNotif({ sholat: q.get('adzan'), jam: q.get('jam'), ts: q.get('ts') }); }
} catch (e) {}
try { if (layarIni() === 'adzan' || layarIni() === 'prayer') { if (layarIni() === 'adzan') render(); else renderPrayer(); } } catch (e) {}
})();
