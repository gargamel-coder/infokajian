/* Info Kajian — alat ibadah harian: dzikir, doa, tasbih, kalender hijriah, zakat.
   Dimuat terpisah dari index.html; memakai pembantu global di sana
   (ikEsc, today, addDays, fmtDateShort, fmtDateLong, showToast, emptyStateHTML, goScreen).
   Teks dzikir/doa bawaan: /data/doa.json. Semua catatan pengguna hanya di perangkat. */
(function () {
'use strict';

// ── Penyimpanan lokal ──
function baca(k, bawaan) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? bawaan : v; } catch (e) { return bawaan; } }
function tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function el(id) { return document.getElementById(id); }
function getar(p) { if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
function angka(n) { return Number(n || 0).toLocaleString('id-ID'); }

var CSS = '\
.ib-ar{font-family:"Amiri","Scheherazade New","Traditional Arabic",serif;font-size:25px;line-height:2.05;text-align:right;direction:rtl;color:var(--ink);overflow-wrap:anywhere}\
.ib-lt{font-size:13.5px;line-height:1.7;color:var(--acc);font-style:italic;margin-top:8px}\
.ib-id{font-size:13.5px;line-height:1.7;color:var(--sub);margin-top:8px}\
.ib-src{font-size:12px;line-height:1.6;color:var(--muted);margin-top:8px}\
.ib-k{padding:16px;margin-bottom:12px;border:1.5px solid transparent;transition:border-color .2s}\
.ib-k.ok{border-color:#A5D6A7}\
.ib-k h3{font-size:15px;font-weight:800;line-height:1.4}\
.ib-n{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:12px;padding:12px;border-radius:12px;background:var(--pl);color:var(--acc);font-weight:800;font-size:15px;font-variant-numeric:tabular-nums;touch-action:manipulation;user-select:none;-webkit-user-select:none}\
.ib-n:active{transform:scale(.98)}\
.ib-k.ok .ib-n{background:#E8F5E9;color:#2E7D32}\
.ib-bar{height:7px;border-radius:7px;background:var(--pl);overflow:hidden}\
.ib-bar i{display:block;height:100%;background:#2E7D32;border-radius:7px;transition:width .25s}\
.ib-chip{padding:7px 12px;border-radius:20px;font-size:12.5px;font-weight:700;border:1.5px solid var(--border);color:var(--muted);background:#fff;white-space:nowrap}\
.ib-chip.on{background:var(--pl);color:var(--acc);border-color:var(--acc)}\
.ib-d{border-bottom:1px solid var(--border2)}\
.ib-d:last-child{border-bottom:none}\
.ib-d summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px 16px;cursor:pointer;font-size:14px;font-weight:700;line-height:1.4}\
.ib-d summary::-webkit-details-marker{display:none}\
.ib-d summary svg{width:16px;height:16px;margin-left:auto;flex-shrink:0;color:var(--muted);transition:transform .2s}\
.ib-d[open] summary svg{transform:rotate(90deg)}\
.ib-d>div{padding:0 16px 16px}\
.ib-h{font-size:12.5px;font-weight:800;color:var(--muted);margin:18px 2px 8px}\
.ib-tb{width:230px;height:230px;border-radius:50%;margin:18px auto;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--p);color:var(--onp);box-shadow:0 10px 30px rgba(26,106,159,.28);touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:transform .08s}\
.ib-tb:active{transform:scale(.97)}\
.ib-tb b{font-size:68px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}\
.ib-tb span{font-size:14px;font-weight:700;opacity:.85;margin-top:8px}\
.ib-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}\
.ib-cal .h{font-size:11px;font-weight:700;color:var(--muted);padding:4px 0}\
.ib-c{border-radius:10px;padding:6px 0 5px;border:1.5px solid transparent;min-height:46px}\
.ib-c b{display:block;font-size:16px;font-weight:800;line-height:1.2}\
.ib-c span{display:block;font-size:10px;color:var(--muted);line-height:1.3}\
.ib-c.sunnah{background:#E8F5E9}.ib-c.utama{background:#C8E6C9}.ib-c.wajib{background:#E3F2FD}.ib-c.larang{background:#FFEBEE}\
.ib-c.kini{border-color:var(--p)}\
.ib-leg{display:flex;flex-wrap:wrap;gap:8px 14px;font-size:12px;color:var(--sub);margin-top:12px}\
.ib-leg i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:5px;vertical-align:-2px}\
.ib-hs{border-radius:14px;padding:16px;background:var(--pl);margin-top:4px}\
.ib-hs p{font-size:13px;color:var(--sub);line-height:1.6}\
.ib-hs b.v{display:block;font-size:24px;font-weight:900;color:var(--acc);margin:4px 0}\
.ib-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid var(--border2);font-size:14px}\
.ib-row:last-child{border-bottom:none}';

function siapkan() {
  if (el('ib-css')) return;
  var s = document.createElement('style'); s.id = 'ib-css'; s.textContent = CSS; document.head.appendChild(s);
}
function hurufArab() {
  if (el('ib-font')) return;
  var l = document.createElement('link'); l.id = 'ib-font'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap';
  document.head.appendChild(l);
}
function memuat(b) { b.innerHTML = '<div style="display:flex;justify-content:center;padding:40px"><div class="spin spin-g"></div></div>'; }
function tabHTML(aktif, daftar, fn) {
  return '<div class="tabs" style="margin-bottom:12px">' + daftar.map(function (t) {
    return '<button class="tab ' + (aktif === t[0] ? 'active' : '') + '" onclick="IKIbadah.' + fn + '(\'' + t[0] + '\')">' + t[1] + '</button>';
  }).join('') + '</div>';
}
var PANAH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>';

// ── Data dzikir & doa ──
var _doa = null, _doaJalan = null;
function muatDoa() {
  if (_doa) return Promise.resolve(_doa);
  if (!_doaJalan) {
    _doaJalan = fetch('/data/doa.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { _doa = d; _doaJalan = null; return d; }, function (e) { _doaJalan = null; throw e; });
  }
  return _doaJalan;
}
function gagalMuat(b, layar) { b.innerHTML = emptyStateHTML('alert', 'Belum bisa dimuat', 'Periksa koneksi internet, lalu coba lagi', 'Coba Lagi', "IKIbadah.render('" + layar + "')"); }
// Tanda waqaf harus menempel pada kata sebelumnya; bila didahului spasi, font menampilkannya sebagai kotak.
function rapiArab(t) { return String(t).replace(/\s+([\u06D6-\u06DC])/g, '$1'); }
function isiDoa(x, op) {
  op = op || {};
  return '<div class="ib-ar" lang="ar">' + ikEsc(rapiArab(x.ar)) + '</div>'
    + (op.latin !== false && x.l ? '<div class="ib-lt">' + ikEsc(x.l) + '</div>' : '')
    + (op.arti !== false && x.i ? '<div class="ib-id">' + ikEsc(x.i) + '</div>' : '')
    + (x.c ? '<div class="ib-src"><b>' + ikEsc(x.c) + '</b></div>' : '')
    + (op.f !== false && x.f ? '<div class="ib-src">' + ikEsc(x.f) + '</div>' : '')
    + (x.s ? '<div class="ib-src">Sumber: ' + ikEsc(x.s) + '</div>' : '');
}

// ══ DZIKIR ══
var dz = { tab: '' };
var K_DZ = 'ik_dzikir_v1';
function dzCatatan() {
  var c = baca(K_DZ, null), T = today();
  if (!c || c.d !== T) c = { d: T };
  ['pagi', 'petang', 'sholat'].forEach(function (t) { if (!c[t] || typeof c[t] !== 'object') c[t] = {}; });
  return c;
}
function dzTampil() { return Object.assign({ latin: true, arti: true }, baca('ik_dzikir_tampil', {})); }
function dzSelesai(d, c, t) { return d[t].filter(function (x, i) { return (c[t][i] || 0) >= x.n; }).length; }
function dzTombol(x, n) { return n >= x.n ? '✓ Selesai' : (x.n > 1 ? n + ' / ' + x.n : 'Tandai sudah dibaca'); }
function renderDzikir() {
  var b = el('dzikir-body'); if (!b) return;
  if (!dz.tab) { var h = new Date().getHours(); dz.tab = h >= 3 && h < 12 ? 'pagi' : 'petang'; }
  if (!_doa) memuat(b);
  hurufArab();
  return muatDoa().then(function (d) {
    var c = dzCatatan(), t = dz.tab, op = dzTampil(), n = dzSelesai(d, c, t), tot = d[t].length;
    var ket = { pagi: 'Dibaca setelah Subuh sampai matahari terbit, boleh sampai menjelang siang.', petang: 'Dibaca setelah Ashar sampai Maghrib, boleh sampai malam.', sholat: 'Dibaca setelah salam sholat wajib. Ketuk Ulangi untuk sholat berikutnya.' }[t];
    b.innerHTML = tabHTML(t, [['pagi', 'Pagi'], ['petang', 'Petang'], ['sholat', 'Setelah Sholat']], 'dzTab')
      + '<div class="card" style="padding:14px 16px;margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><p id="dz-prog" style="font-weight:800;font-size:14px">' + n + ' dari ' + tot + ' selesai</p><button onclick="IKIbadah.dzUlang()" style="font-size:13px;font-weight:700;color:var(--acc);padding:4px 0">Ulangi</button></div>'
      + '<div class="ib-bar"><i id="dz-bar" style="width:' + Math.round(n / tot * 100) + '%"></i></div><p style="font-size:12.5px;color:var(--muted);line-height:1.6;margin-top:10px">' + ket + '</p>'
      + '<div style="display:flex;gap:8px;margin-top:10px"><button class="ib-chip ' + (op.latin ? 'on' : '') + '" aria-pressed="' + op.latin + '" onclick="IKIbadah.dzTampil(\'latin\')">Latin</button><button class="ib-chip ' + (op.arti ? 'on' : '') + '" aria-pressed="' + op.arti + '" onclick="IKIbadah.dzTampil(\'arti\')">Arti</button></div></div>'
      + d[t].map(function (x, i) {
        var m = c[t][i] || 0;
        return '<div class="card ib-k ' + (m >= x.n ? 'ok' : '') + '" id="dz-' + i + '"><h3>' + ikEsc(x.t) + '</h3><div style="margin-top:8px">' + isiDoa(x, { latin: op.latin, arti: op.arti, f: false }) + '</div>'
          + (x.f ? '<details style="margin-top:8px"><summary style="font-size:12.5px;font-weight:700;color:var(--acc);cursor:pointer">Keutamaan</summary><p class="ib-src">' + ikEsc(x.f) + '</p></details>' : '')
          + '<button class="ib-n" onclick="IKIbadah.dzKetuk(' + i + ')">' + dzTombol(x, m) + '</button></div>';
      }).join('')
      + '<p class="ib-src" style="text-align:center;padding:4px 8px 16px">Teks dari proyek terbuka dua-dhikr (lisensi MIT). Bila menemukan perbedaan, rujuk kitab atau ustadz Anda.</p>';
  }).catch(function (e) { console.warn('dzikir:', e); if (!_doa) gagalMuat(b, 'dzikir'); });
}
function dzKetuk(i) {
  var c = dzCatatan(), t = dz.tab, x = _doa[t][i], m = c[t][i] || 0;
  if (m >= x.n) return;
  c[t][i] = ++m; tulis(K_DZ, c);
  var k = el('dz-' + i), ok = m >= x.n;
  if (k) { k.classList.toggle('ok', ok); k.querySelector('.ib-n').textContent = dzTombol(x, m); }
  getar(ok ? 60 : 12);
  if (!ok) return;
  var n = dzSelesai(_doa, c, t), tot = _doa[t].length;
  if (el('dz-prog')) el('dz-prog').textContent = n + ' dari ' + tot + ' selesai';
  if (el('dz-bar')) el('dz-bar').style.width = Math.round(n / tot * 100) + '%';
  if (n === tot) showToast('Alhamdulillah, dzikir selesai', 's');
}

// ══ DOA ══
var doa = { tab: 'pilihan', q: '', lengkap: null };
var K_DOA = 'ik_doa_equran_v1';
function muatLengkap() {
  if (doa.lengkap) return Promise.resolve(doa.lengkap);
  var c = baca(K_DOA, null);
  if (c && Array.isArray(c.l) && c.l.length && Date.now() - c.ts < 30 * 864e5) { doa.lengkap = c.l; return Promise.resolve(c.l); }
  return ikAmbilJson('https://equran.id/api/doa', 12000).then(function (d) {
    var l = ((d && d.data) || (Array.isArray(d) ? d : [])).filter(function (x) { return x && x.nama && x.ar; }).map(function (x) {
      return { g: String(x.grup || 'Lainnya'), t: String(x.nama), ar: String(x.ar), l: String(x.tr || ''), i: String(x.idn || ''), s: String(x.tentang || '').trim() };
    });
    if (!l.length) throw new Error('Daftar doa kosong');
    doa.lengkap = l; tulis(K_DOA, { ts: Date.now(), l: l });
    return l;
  }).catch(function (e) { if (c && Array.isArray(c.l) && c.l.length) { doa.lengkap = c.l; return c.l; } throw e; });
}
function doaBaris(x) {
  return '<details class="ib-d"><summary>' + ikEsc(x.t) + PANAH + '</summary><div>' + isiDoa(x).replace(/\n/g, '<br>') + '<button class="btn btn-o btn-sm" style="margin-top:12px" onclick="IKIbadah.salin(this)">Salin</button></div></details>';
}
function doaDaftar() {
  var w = el('doa-list'); if (!w) return;
  var q = doa.q.toLowerCase().trim(), tab = doa.tab;
  var janji = tab === 'pilihan'
    ? muatDoa().then(function (d) { return d.harian.map(function (x) { return Object.assign({ g: 'Sehari-hari' }, x); }).concat(d.pilihan.map(function (x) { return Object.assign({ g: 'Doa pilihan' }, x); })); })
    : muatLengkap();
  if (tab === 'pilihan' ? !_doa : !doa.lengkap) memuat(w);
  return janji.then(function (l) {
    if (doa.tab !== tab || doa.q.toLowerCase().trim() !== q) return;
    var g = {}, urut = [];
    l.filter(function (x) { return !q || (x.t + ' ' + x.g + ' ' + x.i).toLowerCase().indexOf(q) > -1; })
      .forEach(function (x) { if (!g[x.g]) { g[x.g] = []; urut.push(x.g); } g[x.g].push(x); });
    w.innerHTML = (urut.length ? urut.map(function (n) { return '<p class="ib-h">' + ikEsc(n) + '</p><div class="card" style="overflow:hidden">' + g[n].map(doaBaris).join('') + '</div>'; }).join('')
      : emptyStateHTML('search', 'Doa tidak ditemukan', tab === 'pilihan' ? 'Coba kata lain, atau cari di tab Lengkap' : 'Coba kata lain'))
      + '<p class="ib-src" style="text-align:center;padding:14px 8px">' + (tab === 'pilihan' ? 'Teks dari proyek terbuka dua-dhikr (lisensi MIT).' : 'Kumpulan doa dari equran.id.') + '</p>';
  }).catch(function (e) {
    console.warn('doa:', e);
    if (doa.tab === tab) w.innerHTML = emptyStateHTML('alert', 'Belum bisa dimuat', 'Periksa koneksi internet, lalu coba lagi', 'Coba Lagi', "IKIbadah.render('doa')");
  });
}
function renderDoa() {
  var b = el('doa-body'); if (!b) return;
  hurufArab();
  b.innerHTML = tabHTML(doa.tab, [['pilihan', 'Pilihan'], ['lengkap', 'Lengkap']], 'doaTab')
    + '<input class="inp" id="doa-q" type="search" placeholder="Cari doa, misalnya makan atau safar" aria-label="Cari doa" autocomplete="off" value="' + ikEsc(doa.q) + '" oninput="IKIbadah.doaCari(this.value)"><div id="doa-list"></div>';
  return doaDaftar();
}
function salin(btn) {
  var d = btn.closest('details'), t = d.querySelector('summary').textContent.trim() + '\n\n' + Array.prototype.map.call(d.querySelectorAll('.ib-ar,.ib-lt,.ib-id,.ib-src'), function (e) { return e.innerText; }).join('\n\n');
  if (!navigator.clipboard) { showToast('Browser ini tidak mendukung salin', 'w'); return; }
  navigator.clipboard.writeText(t).then(function () { showToast('Doa disalin', 's'); }, function () { showToast('Gagal menyalin', 'e'); });
}

// ══ TASBIH ══
var BACAAN = [
  ['Subhanallah', 'سُبْحَانَ اللَّهِ', 'Mahasuci Allah'],
  ['Alhamdulillah', 'الْحَمْدُ لِلَّهِ', 'Segala puji bagi Allah'],
  ['Allahu Akbar', 'اللَّهُ أَكْبَرُ', 'Allah Mahabesar'],
  ['Laa ilaaha illallah', 'لَا إِلَٰهَ إِلَّا اللَّهُ', 'Tidak ada ilah yang berhak disembah selain Allah'],
  ['Astaghfirullah', 'أَسْتَغْفِرُ اللَّهَ', 'Aku memohon ampun kepada Allah'],
  ['Shalawat', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', 'Ya Allah, limpahkanlah shalawat kepada Muhammad']
];
var K_TB = 'ik_tasbih_v1';
function tb() {
  var s = Object.assign({ b: 0, t: 33, n: 0, d: today(), h: 0 }, baca(K_TB, {}));
  if (s.d !== today()) { s.d = today(); s.h = 0; }
  if (!BACAAN[s.b]) s.b = 0;
  return s;
}
function tbTeks(s) {
  if (!s.t) return ['' + s.n, 'ketuk untuk menghitung'];
  var r = s.n % s.t, p = Math.floor(s.n / s.t);
  return ['' + (r || (s.n ? s.t : 0)), 'dari ' + s.t + (p ? ' · putaran ' + (r ? p + 1 : p) : '')];
}
function renderTasbih() {
  var b = el('tasbih-body'); if (!b) return;
  hurufArab();
  var s = tb(), x = BACAAN[s.b], t = tbTeks(s);
  b.innerHTML = '<div class="tabs">' + BACAAN.map(function (y, i) { return '<button class="ib-chip ' + (i === s.b ? 'on' : '') + '" onclick="IKIbadah.tbSet(\'b\',' + i + ')">' + y[0] + '</button>'; }).join('') + '</div>'
    + '<div style="text-align:center;margin-top:18px"><p class="ib-ar" lang="ar" style="text-align:center;font-size:32px;line-height:1.8">' + x[1] + '</p><p style="font-size:13px;color:var(--muted)">' + x[2] + '</p></div>'
    + '<button class="ib-tb" onclick="IKIbadah.tbKetuk()" aria-label="Hitung satu"><b id="tb-n">' + t[0] + '</b><span id="tb-t">' + t[1] + '</span></button>'
    + '<div style="display:flex;justify-content:center;gap:8px;margin-bottom:14px">' + [33, 99, 100, 0].map(function (v) { return '<button class="ib-chip ' + (s.t === v ? 'on' : '') + '" onclick="IKIbadah.tbSet(\'t\',' + v + ')">' + (v || 'Bebas') + '</button>'; }).join('') + '</div>'
    + '<div class="card" style="padding:14px 16px;display:flex;align-items:center;justify-content:space-between"><p style="font-size:14px;color:var(--sub)">Total hari ini <b id="tb-h" style="color:var(--ink)">' + angka(s.h) + '</b></p><button onclick="IKIbadah.tbNol()" style="font-size:13px;font-weight:700;color:var(--acc);padding:6px 0">Mulai dari nol</button></div>';
}
function tbKetuk() {
  var s = tb(); s.n++; s.h++; tulis(K_TB, s);
  var t = tbTeks(s);
  el('tb-n').textContent = t[0]; el('tb-t').textContent = t[1]; el('tb-h').textContent = angka(s.h);
  getar(s.t && s.n % s.t === 0 ? [80, 60, 80] : 12);
}

// ══ KALENDER HIJRIAH ══
var BULAN_H = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Syakban', 'Ramadhan', 'Syawal', 'Zulkaidah', 'Zulhijjah'];
var hj = { mulai: '' }, _fmtH = null;
function hijri(tgl) {
  if (!_fmtH) _fmtH = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
  var g = ikHijriGeser(), o = {};
  _fmtH.formatToParts(new Date((g ? addDays(tgl, g) : tgl) + 'T12:00:00')).forEach(function (p) { o[p.type] = parseInt(p.value, 10); });
  return { d: o.day, m: o.month, y: o.year };
}
function awalBulan(tgl) { return addDays(tgl, 1 - hijri(tgl).d); }
/* Status puasa satu hari. Urutan penting: hari terlarang mengalahkan sunnah. */
function puasa(h, hari) {
  if (h.m === 10 && h.d === 1) return ['larang', 'Idul Fitri, haram berpuasa'];
  if (h.m === 12 && h.d === 10) return ['larang', 'Idul Adha, haram berpuasa'];
  if (h.m === 12 && h.d > 10 && h.d < 14) return ['larang', 'Hari Tasyrik, tidak boleh berpuasa'];
  if (h.m === 9) return ['wajib', 'Puasa Ramadhan'];
  if (h.m === 12 && h.d === 9) return ['utama', 'Puasa Arafah (bagi yang tidak berhaji)'];
  if (h.m === 1 && h.d === 10) return ['utama', 'Puasa Asyura'];
  if (h.m === 1 && h.d === 9) return ['utama', "Puasa Tasu'a"];
  if (h.d >= 13 && h.d <= 15) return ['sunnah', 'Puasa Ayyamul Bidh'];
  if (hari === 1) return ['sunnah', 'Puasa Senin'];
  if (hari === 4) return ['sunnah', 'Puasa Kamis'];
  return null;
}
var PENTING = [[9, 1, 'Awal Ramadhan'], [10, 1, 'Idul Fitri'], [12, 9, 'Hari Arafah'], [12, 10, 'Idul Adha'], [1, 1, 'Tahun Baru Hijriah'], [1, 10, 'Hari Asyura']];
function hariPenting() {
  var out = [], T = today(), t = T;
  for (var i = 0; i < 400 && out.length < PENTING.length; i++, t = addDays(t, 1)) {
    var h = hijri(t);
    PENTING.forEach(function (p) { if (h.m === p[0] && h.d === p[1] && !out.some(function (o) { return o.n === p[2]; })) out.push({ n: p[2], t: t, s: i, y: h.y }); });
  }
  return out;
}
function hariKe(t) { return new Date(t + 'T12:00:00').getDay(); }
function renderHijri() {
  var b = el('hijri-body'); if (!b) return;
  var T = today(), kini = hijri(T);
  if (!kini.d || !kini.m) { b.innerHTML = emptyStateHTML('alert', 'Kalender tidak didukung', 'Perbarui browser untuk memakai kalender hijriah'); return; }
  if (!hj.mulai) hj.mulai = awalBulan(T);
  var h0 = hijri(hj.mulai), sel = '', t = hj.mulai, tanda = [], n = 0;
  for (var i = 0; i < hariKe(t); i++) sel += '<div></div>';
  while (n < 31) {
    var h = hijri(t); if (n && h.d === 1) break;
    var hr = hariKe(t), p = puasa(h, hr);
    if (p && p[0] !== 'wajib' && !/Senin|Kamis/.test(p[1])) tanda.push([t, h.d, p]);
    sel += '<div class="ib-c ' + (p ? p[0] : '') + (t === T ? ' kini' : '') + '"' + (p ? ' title="' + ikEsc(p[1]) + '"' : '') + '><b>' + h.d + '</b><span>' + (+t.slice(8)) + '/' + (+t.slice(5, 7)) + '</span></div>';
    t = addDays(t, 1); n++;
  }
  var akhir = addDays(t, -1), g = ikHijriGeser(), pk = puasa(kini, hariKe(T)), pb = puasa(hijri(addDays(T, 1)), hariKe(addDays(T, 1)));
  var utang = Math.max(0, parseInt(baca('ik_utang_puasa', 0), 10) || 0);
  var tombol = function (x, d, l) { return '<button class="hdr-back" onclick="IKIbadah.hjGeser(' + x + ')" aria-label="' + l + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:18px;height:18px"><polyline points="' + d + '"/></svg></button>'; };
  b.innerHTML = '<div class="ib-hs" style="margin:0 0 12px"><p>' + fmtDateLong(T) + '</p><b class="v">' + kini.d + ' ' + BULAN_H[kini.m - 1] + ' ' + kini.y + ' H</b><p>' + (pk ? 'Hari ini: ' + pk[1] : 'Hari ini tidak ada puasa khusus') + (pb ? '<br>Besok: ' + pb[1] : '') + '</p></div>'
    + '<div class="card" style="padding:14px;margin-bottom:12px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">' + tombol(-1, '15 18 9 12 15 6', 'Bulan sebelumnya')
    + '<div style="text-align:center"><p style="font-weight:800;font-size:16px">' + BULAN_H[h0.m - 1] + ' ' + h0.y + ' H</p><p style="font-size:12px;color:var(--muted)">' + fmtDateShort(hj.mulai) + ' sampai ' + fmtDateShort(akhir) + '</p></div>' + tombol(1, '9 18 15 12 9 6', 'Bulan berikutnya') + '</div>'
    + '<div class="ib-cal">' + ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(function (x) { return '<div class="h">' + x + '</div>'; }).join('') + sel + '</div>'
    + '<div class="ib-leg"><span><i style="background:#E8F5E9;border:1px solid #A5D6A7"></i>Puasa sunnah</span><span><i style="background:#C8E6C9;border:1px solid #81C784"></i>Sunnah utama</span><span><i style="background:#E3F2FD;border:1px solid #90CAF9"></i>Ramadhan</span><span><i style="background:#FFEBEE;border:1px solid #EF9A9A"></i>Dilarang puasa</span></div>'
    + (tanda.length ? '<div style="margin-top:12px;font-size:13px;color:var(--sub);line-height:1.8">' + tanda.map(function (x) { return fmtDateShort(x[0]) + ': ' + x[2][1]; }).join('<br>') + '</div>' : '')
    + (h0.m === 10 ? '<p class="ib-src">Puasa enam hari Syawal boleh dikerjakan mulai 2 Syawal.</p>' : '') + '</div>'
    + '<p class="ib-h">Hari penting berikutnya (perkiraan)</p><div class="card" style="margin-bottom:12px">' + hariPenting().map(function (x) { return '<div class="ib-row"><div><p style="font-weight:700">' + x.n + ' ' + x.y + ' H</p><p style="font-size:12px;color:var(--muted)">' + fmtDateLong(x.t) + '</p></div><span style="font-weight:700;color:var(--acc);font-size:13px;white-space:nowrap">' + (x.s ? x.s + ' hari lagi' : 'Hari ini') + '</span></div>'; }).join('') + '</div>'
    + '<p class="ib-h">Catatan utang puasa Ramadhan</p><div class="card ib-row" style="margin-bottom:12px"><p style="color:var(--sub)">Sisa <b style="color:var(--ink);font-size:18px">' + utang + '</b> hari</p><div style="display:flex;gap:8px"><button class="ib-chip" aria-label="Kurangi satu hari" ' + (utang ? '' : 'disabled style="opacity:.4" ') + 'onclick="IKIbadah.utang(-1)">Sudah diganti 1</button><button class="ib-chip" aria-label="Tambah satu hari" onclick="IKIbadah.utang(1)">Tambah 1</button></div></div>'
    + '<p class="ib-h">Penyesuaian tanggal</p><div class="card" style="padding:14px 16px"><div style="display:flex;gap:8px">' + [[-1, 'Mundur 1 hari'], [0, 'Bawaan'], [1, 'Maju 1 hari']].map(function (x) { return '<button class="ib-chip ' + (g === x[0] ? 'on' : '') + '" onclick="IKIbadah.hjAtur(' + x[0] + ')">' + x[1] + '</button>'; }).join('') + '</div>'
    + '<p class="ib-src">Kalender memakai hitungan Ummul Qura. Awal bulan di Indonesia bisa berbeda satu hari. Untuk Ramadhan, Idul Fitri, dan Idul Adha, ikuti pengumuman resmi pemerintah, lalu sesuaikan di sini.</p></div>';
}

// ══ ZAKAT ══
var zk = { tab: 'maal' };
var NISHAB_GRAM = 85;
function bersih(v) { var n = parseFloat(String(v == null ? '' : v).replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; }
function hitungMaal(o) {
  var harta = o.tunai + o.emas * o.harga + o.dagang, bersihnya = Math.max(0, harta - o.utang), nishab = NISHAB_GRAM * o.harga;
  return { harta: bersihnya, nishab: nishab, wajib: nishab > 0 && bersihnya >= nishab, zakat: nishab > 0 && bersihnya >= nishab ? bersihnya * 0.025 : 0 };
}
function hitungHasil(o) {
  var total = o.gaji + o.lain, nishab = NISHAB_GRAM * o.harga / 12;
  return { harta: total, nishab: nishab, wajib: nishab > 0 && total >= nishab, zakat: nishab > 0 && total >= nishab ? total * 0.025 : 0 };
}
function hitungFitrah(o) { return { kg: o.jiwa * 2.5, liter: o.jiwa * 3.5, uang: o.jiwa * 2.5 * o.beras }; }
var ISIAN = {
  maal: [['harga', 'Harga emas per gram hari ini (Rp)', 'Lihat di situs Antam atau Pegadaian'], ['tunai', 'Tabungan, deposito, dan uang tunai (Rp)', ''], ['emas', 'Emas simpanan (gram)', 'Boleh pakai koma, misalnya 12,5'], ['dagang', 'Barang dagangan, saham, dan piutang lancar (Rp)', ''], ['utang', 'Utang yang jatuh tempo (Rp)', '']],
  hasil: [['harga', 'Harga emas per gram hari ini (Rp)', 'Lihat di situs Antam atau Pegadaian'], ['gaji', 'Penghasilan per bulan (Rp)', ''], ['lain', 'Penghasilan lain bulan ini (Rp)', '']],
  fitrah: [['jiwa', 'Jumlah orang yang ditanggung', ''], ['beras', 'Harga beras per kg yang biasa dimakan (Rp)', '']]
};
function rp(n) { return 'Rp' + angka(Math.round(n)); }
function zkBaris(v) {
  if (v === '' || v == null) return '';
  var m = String(v).replace(/[^\d,]/g, '').split(','), a = m[0].replace(/^0+(?=\d)/, '');
  return (a ? a.replace(/\B(?=(\d{3})+$)/g, '.') : '') + (m.length > 1 ? ',' + m[1].slice(0, 2) : '');
}
function zkHasil() {
  var w = el('zk-hasil'); if (!w) return;
  var s = baca('ik_zakat_v1', {}), o = {};
  ISIAN[zk.tab].forEach(function (f) { o[f[0]] = bersih(s[f[0]]); });
  if (zk.tab === 'fitrah') {
    var f = hitungFitrah(o);
    w.innerHTML = o.jiwa ? '<p>Zakat fitrah untuk ' + angka(o.jiwa) + ' orang</p><b class="v">' + f.kg.toLocaleString('id-ID') + ' kg beras</b><p>atau ' + f.liter.toLocaleString('id-ID') + ' liter' + (o.beras ? ', setara uang <b>' + rp(f.uang) + '</b>' : '') + '</p>' : '<p>Isi jumlah orang untuk melihat hasilnya.</p>';
    return;
  }
  if (!o.harga) { w.innerHTML = '<p>Isi harga emas hari ini untuk menghitung nishab.</p>'; return; }
  var r = zk.tab === 'maal' ? hitungMaal(o) : hitungHasil(o);
  w.innerHTML = '<p>' + (r.wajib ? 'Zakat yang perlu dikeluarkan' : 'Belum mencapai nishab') + '</p><b class="v">' + (r.wajib ? rp(r.zakat) : 'Belum wajib zakat') + '</b><p>' + (zk.tab === 'maal' ? 'Harta bersih ' : 'Penghasilan ') + rp(r.harta) + '<br>Nishab ' + rp(r.nishab) + (zk.tab === 'maal' ? ' (85 gram emas)' : ' per bulan (85 gram emas dibagi 12)') + '</p>';
}
function renderZakat() {
  var b = el('zakat-body'); if (!b) return;
  var s = baca('ik_zakat_v1', {});
  b.innerHTML = tabHTML(zk.tab, [['maal', 'Harta'], ['hasil', 'Penghasilan'], ['fitrah', 'Fitrah']], 'zkTab')
    + '<div class="card" style="padding:16px;margin-bottom:12px">' + ISIAN[zk.tab].map(function (f) {
      return '<div class="field"><label class="lbl" for="zk-' + f[0] + '">' + f[1] + '</label><input class="inp" id="zk-' + f[0] + '" inputmode="' + (f[0] === 'emas' ? 'decimal' : 'numeric') + '" autocomplete="off" placeholder="0" value="' + ikEsc(zkBaris(s[f[0]])) + '" oninput="IKIbadah.zkIsi(\'' + f[0] + '\',this)">' + (f[2] ? '<p style="font-size:12px;color:var(--muted);margin-top:4px">' + f[2] + '</p>' : '') + '</div>';
    }).join('') + '<div class="ib-hs" id="zk-hasil" aria-live="polite"></div></div>'
    + '<p class="ib-src" style="padding:0 4px 16px">' + {
      maal: 'Zakat harta 2,5% bila harta bersih mencapai nishab dan sudah dimiliki satu tahun hijriah. Emas perhiasan yang dipakai wajar diperselisihkan ulama.',
      hasil: 'Zakat penghasilan 2,5% mengikuti cara BAZNAS: penghasilan sebulan dibandingkan dengan nishab setahun dibagi 12. Sebagian ulama menghitungnya setelah setahun.',
      fitrah: 'Takaran 2,5 kg atau 3,5 liter makanan pokok per orang, dibayar sebelum sholat Idul Fitri. Besaran uang mengikuti ketetapan BAZNAS atau amil setempat.'
    }[zk.tab] + (zk.tab === 'fitrah' ? '' : ' BAZNAS menetapkan nilai nishab resmi tiap tahun, jadi angkanya bisa berbeda dari hitungan harga emas harian.') + ' Angka yang Anda isi hanya tersimpan di perangkat ini.</p>';
  zkHasil();
}
function zkIsi(f, i) {
  var s = baca('ik_zakat_v1', {});
  if (f !== 'emas') i.value = i.value.replace(/,/g, '');
  i.value = zkBaris(i.value); s[f] = i.value; tulis('ik_zakat_v1', s); zkHasil();
}

// ══ SEMUA MENU ══
var MENU = [
  ['Ibadah harian', [['prayer', 'Waktu Sholat', 'Jadwal hari ini, satu bulan, dan tanda sholat', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'], ['quran', "Al-Qur'an", 'Mushaf, terjemah, dan hafalan', '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>'],
    ['dzikir', 'Dzikir', 'Pagi, petang, dan setelah sholat', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>'], ['doa', 'Kumpulan Doa', 'Doa sehari-hari dengan arti dan sumbernya', '<path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z"/>'],
    ['tasbih', 'Tasbih', 'Penghitung dzikir', '<circle cx="12" cy="5" r="2.2"/><circle cx="18" cy="9.5" r="2.2"/><circle cx="16" cy="17" r="2.2"/><circle cx="8" cy="17" r="2.2"/><circle cx="6" cy="9.5" r="2.2"/>'], ['qibla', 'Arah Kiblat', 'Kompas menuju Ka\'bah', '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'],
    ['hijri', 'Kalender Hijriah', 'Puasa sunnah, hari penting, utang puasa', '<path d="M20 13.500A8.5 8.5 0 1 1 10.5 4a6.8 6.8 0 0 0 9.5 9.500z"/>'], ['zakat', 'Kalkulator Zakat', 'Harta, penghasilan, dan fitrah', '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16.500h.01M12 16.500h.01M16 16.500h.01"/>']]],
  ['Kajian', [['kajian', 'Jadwal Kajian', 'Semua kajian mendatang', '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.500h18M8 2.500v4M16 2.500v4"/>'], ['mosques', 'Masjid Terdekat', 'Masjid yang terdaftar di sekitar Anda', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'],
    ['reminders', 'Pengingat', 'Kajian yang Anda minta diingatkan', '<circle cx="12" cy="13" r="8"/><path d="M12 9.500V13l2.5 1.500M5 3 2.5 5.500M19 3l2.5 2.5"/>'], ['subs', 'Langganan', 'Ustadz dan masjid yang Anda ikuti', '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'],
    ['notes', 'Jurnal Kajian', 'Catatan kajian Anda', '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>'], ['attendance', 'Kehadiran', 'Riwayat kajian yang dihadiri', '<path d="M22 11v1a10 10 0 1 1-6-9.1"/><path d="m22 4-10 10-3-3"/>'], ['leaderboard', 'Papan Peringkat', '', '<path d="M6 20v-7M12 20V5M18 20v-10"/>'], ['badges', 'Badge', '', '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>']]]
];
function renderMenu() {
  var b = el('ibadah-body'); if (!b) return;
  b.innerHTML = MENU.map(function (g) {
    return '<p class="ib-h" style="margin-top:6px">' + g[0] + '</p><div class="menu-list" style="margin-bottom:16px">' + g[1].map(function (m) {
      return '<button class="menu-item" onclick="goScreen(\'' + m[0] + '\')"><div class="menu-icon"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + m[3] + '</svg></div><div style="flex:1;text-align:left"><p style="font-size:14px;font-weight:700">' + m[1] + '</p>' + (m[2] ? '<p style="font-size:12px;color:var(--muted);margin-top:1px">' + m[2] + '</p>' : '') + '</div><span style="color:var(--muted);width:16px;height:16px">' + PANAH + '</span></button>';
    }).join('') + '</div>';
  }).join('');
}

var LAYAR = { ibadah: renderMenu, dzikir: renderDzikir, doa: renderDoa, tasbih: renderTasbih, hijri: renderHijri, zakat: renderZakat };
window.IKIbadah = {
  render: function (n) { siapkan(); if (n === 'hijri') hj.mulai = ''; return LAYAR[n] && LAYAR[n](); },
  dzTab: function (t) { dz.tab = t; renderDzikir(); },
  dzKetuk: dzKetuk,
  dzUlang: function () { var c = dzCatatan(); c[dz.tab] = {}; tulis(K_DZ, c); renderDzikir(); },
  dzTampil: function (f) { var o = dzTampil(); o[f] = !o[f]; tulis('ik_dzikir_tampil', o); renderDzikir(); },
  doaTab: function (t) { doa.tab = t; renderDoa(); },
  doaCari: function (q) { doa.q = q; doaDaftar(); },
  salin: salin,
  tbKetuk: tbKetuk,
  tbSet: function (f, v) { var s = tb(); if (s[f] !== v) { s[f] = v; s.n = 0; tulis(K_TB, s); } renderTasbih(); },
  tbNol: function () { var s = tb(); s.n = 0; tulis(K_TB, s); renderTasbih(); },
  hjGeser: function (x) { hj.mulai = x > 0 ? awalBulan(addDays(hj.mulai, 32)) : awalBulan(addDays(hj.mulai, -1)); renderHijri(); },
  hjAtur: function (g) { tulis('ik_hijri_geser', g); hj.mulai = ''; renderHijri(); },
  utang: function (x) { tulis('ik_utang_puasa', Math.max(0, (parseInt(baca('ik_utang_puasa', 0), 10) || 0) + x)); renderHijri(); },
  zkTab: function (t) { zk.tab = t; renderZakat(); },
  zkIsi: zkIsi,
  _uji: { puasa: puasa, hijri: hijri, hitungMaal: hitungMaal, hitungHasil: hitungHasil, hitungFitrah: hitungFitrah, bersih: bersih, format: zkBaris, tbTeks: tbTeks }
};
// Layar sudah terbuka sebelum berkas ini selesai dimuat.
try { var kini = screenHistory[screenHistory.length - 1]; if (LAYAR[kini]) window.IKIbadah.render(kini); } catch (e) {}
})();
