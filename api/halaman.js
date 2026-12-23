/* Halaman publik untuk Google & pratinjau link (WhatsApp, Instagram, Facebook):
     /kajian/<id>   detail satu kajian
     /ustadz/<id>   profil ustadz + jadwalnya
     /masjid/<id>   profil masjid + jadwalnya
   Diarahkan ke sini oleh vercel.json. Pengunjung yang sudah pernah memakai
   aplikasi di browser ini langsung dibawa ke layar yang sama di aplikasi. */
'use strict';
const D = require('./_data');
const { esc, SITE } = D;

const OG_IMG = SITE + '/img/og/info-kajian-og.jpg';

function jsonLd(o) { return JSON.stringify(o).replace(/</g, '\\u003c'); }

function eventLd(k, spk, msq, url) {
  const d = D.nextDate(k);
  const t = /^\d{1,2}:\d{2}$/.test(k.time || '') ? k.time.padStart(5, '0') : '00:00';
  const online = !!(k.online || D.httpsUrl(k.stream_url));
  const ev = {
    '@type': 'Event',
    name: k.title,
    startDate: d + 'T' + t + ':00+07:00',
    eventStatus: k.status === 'cancelled' ? 'https://schema.org/EventCancelled' : 'https://schema.org/EventScheduled',
    eventAttendanceMode: online ? 'https://schema.org/OnlineEventAttendanceMode' : 'https://schema.org/OfflineEventAttendanceMode',
    url: url,
    image: [OG_IMG],
    description: (k.description || k.title || '').slice(0, 500),
    isAccessibleForFree: true,
    inLanguage: 'id',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR', availability: 'https://schema.org/InStock', url: url }
  };
  if (online) ev.location = { '@type': 'VirtualLocation', url: D.httpsUrl(k.stream_url) || url };
  else if (msq) {
    ev.location = { '@type': 'Place', name: msq.name, address: { '@type': 'PostalAddress', streetAddress: msq.address || '', addressLocality: msq.city || '', addressRegion: msq.district || '', addressCountry: 'ID' } };
    if (typeof msq.lat === 'number' && typeof msq.lng === 'number') ev.location.geo = { '@type': 'GeoCoordinates', latitude: msq.lat, longitude: msq.lng };
  } else if (k.location_text) ev.location = { '@type': 'Place', name: k.location_text, address: k.location_text };
  const name = spk ? spk.full_name : k.speaker_name;
  if (name) ev.performer = { '@type': 'Person', name: name };
  ev.organizer = msq ? { '@type': 'Organization', name: msq.name } : { '@type': 'Organization', name: 'Info Kajian', url: SITE };
  return ev;
}

function kajianRow(k, ctx, qs) {
  const spk = ctx.spk(k.speaker_id), msq = ctx.msq(k.mosque_id);
  const d = D.nextDate(k);
  const who = spk ? spk.full_name : (k.speaker_name || '');
  const where = msq ? msq.name : (k.location_text || '');
  return '<a class="row" href="/kajian/' + encodeURIComponent(k.id) + qs + '">'
    + '<span class="date"><b>' + esc(new Date(d + 'T00:00:00Z').getUTCDate()) + '</b>' + esc(D.fmtDate(d).split(' ')[2].slice(0, 3)) + '</span>'
    + '<span class="info"><span class="t">' + esc(k.title) + '</span>'
    + '<span class="m">' + esc(D.dayName(d)) + ' · ' + esc(k.time || '') + ' WIB' + (k.recurrence === 'weekly' ? ' · Rutin pekanan' : '') + '</span>'
    + '<span class="m">' + esc([who, where].filter(Boolean).join(' · ')) + '</span></span></a>';
}

function page(o) {
  const ld = o.ld ? '<script type="application/ld+json">' + jsonLd(o.ld) + '</script>' : '';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"/>'
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>'
    + '<meta name="theme-color" content="#1A6A9F"/>'
    + '<title>' + esc(o.title) + '</title>'
    + '<meta name="description" content="' + esc(o.desc) + '"/>'
    + (o.noindex ? '<meta name="robots" content="noindex"/>' : '<link rel="canonical" href="' + esc(o.url) + '"/>')
    + '<link rel="icon" href="/icons/favicon.ico?v=2" sizes="any"><link rel="apple-touch-icon" href="/icons/icon-180.png?v=2">'
    + '<meta property="og:type" content="' + (o.ogType || 'website') + '"/><meta property="og:site_name" content="Info Kajian"/><meta property="og:locale" content="id_ID"/>'
    + '<meta property="og:url" content="' + esc(o.url) + '"/><meta property="og:title" content="' + esc(o.ogTitle || o.title) + '"/>'
    + '<meta property="og:description" content="' + esc(o.desc) + '"/><meta property="og:image" content="' + OG_IMG + '"/>'
    + '<meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>'
    + '<meta name="twitter:card" content="summary_large_image"/>' + ld
    + '<style>' + CSS + '</style>'
    + (o.appUrl ? '<script>try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf("ik_")===0&&k.indexOf("ik_an_")!==0&&!/bot|crawl|spider|facebookexternalhit|WhatsApp/i.test(navigator.userAgent)){location.replace(' + JSON.stringify(o.appUrl).replace(/</g, '\\u003c') + ');break;}}}catch(e){}</script>' : '')
    + '</head><body><div class="wrap">'
    + '<header><a href="/' + o.qs + '"><img src="/icons/logo.png" alt="Info Kajian" width="64" height="61"></a><a class="ig" href="https://www.instagram.com/infokajian.app/" rel="noopener">@infokajian.app</a></header>'
    + o.body
    + '<section class="card cta"><h2>Jangan sampai ketinggalan kajian</h2><p>Pasang Info Kajian di HP: gratis, dapat pengingat sebelum kajian dimulai, jadwal salat, dan Al-Qur\'an.</p>'
    + '<a class="btn btn-p" href="/pasang' + (o.qs || '') + '">Pasang aplikasi gratis</a></section>'
    + '<footer><a href="/' + o.qs + '">infokajian.app</a> · Jadwal kajian Islam di sekitarmu</footer>'
    + '</div>' + (o.catat ? statistik(o.catat) : '') + '</body></html>';
}

// Statistik anonim yang sama dengan aplikasi: tamu dari link WhatsApp/Instagram mendarat di sini.
function statistik(c) {
  return '<script>(function(){var c=' + jsonLd(c) + ';window.ikAnalyticsContext=function(){return{screen:"halaman-"+c.jenis,src:c.src}};'
    + 'window._ikCatatQ=[[{kajian:"kajian",ustadz:"speaker",masjid:"mosque"}[c.jenis],c.id,0]];'
    + 'function muat(u,f){var s=document.createElement("script");s.src=u;s.onload=f;document.head.appendChild(s)}'
    + 'window.addEventListener("load",function(){muat("/analytics-core.js",function(){muat("/analytics-tracker.js",function(){IKAnalytics.start()})})})})()</script>';
}

const CSS = ':root{--p:#1A6A9F;--pd:#0F3F60;--pl:#E8F1F8;--ink:#1B2B36;--muted:#5B6F7D;--line:#DCE6EE}'
  + '*{box-sizing:border-box;margin:0;padding:0}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#F5F8FB;line-height:1.5}'
  + '.wrap{max-width:560px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(28px + env(safe-area-inset-bottom,0px))}'
  + 'header{display:flex;align-items:center;justify-content:space-between;padding:4px 2px 10px}header img{width:64px;height:auto;display:block}'
  + '.ig{font-size:13px;font-weight:700;color:var(--p);text-decoration:none;background:var(--pl);padding:6px 12px;border-radius:20px}'
  + '.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px;margin-top:12px}'
  + '.tag{display:inline-block;font-size:12px;font-weight:700;color:var(--p);background:var(--pl);padding:3px 10px;border-radius:20px;margin:0 6px 8px 0}'
  + '.tag.red{color:#B42318;background:#FEECEB}'
  + 'h1{font-size:23px;line-height:1.25;color:var(--pd);margin-bottom:6px}h2{font-size:17px;color:var(--pd);margin-bottom:6px}'
  + '.sub{font-size:14.5px;color:var(--muted)}'
  + 'dl{margin-top:12px}dl div{display:flex;gap:10px;padding:9px 0;border-top:1px dashed var(--line);font-size:15px}dl div:first-child{border-top:0}'
  + 'dt{flex:0 0 74px;color:var(--muted);font-size:13.5px;padding-top:1px}dd a{color:var(--p);font-weight:600;text-decoration:none}'
  + '.desc{margin-top:12px;font-size:14.5px;white-space:pre-line;color:#33444F;overflow-wrap:anywhere}'
  + '.btn{display:flex;align-items:center;justify-content:center;width:100%;border-radius:14px;padding:14px 16px;font-size:16px;font-weight:700;text-decoration:none;margin-top:10px}'
  + '.btn-p{background:var(--p);color:#fff}.btn-o{background:#fff;color:var(--p);border:1.5px solid var(--p)}'
  + '.row{display:flex;gap:12px;padding:11px 0;border-top:1px dashed var(--line);text-decoration:none;color:inherit}.row:first-of-type{border-top:0}'
  + '.date{flex:0 0 52px;height:56px;border-radius:12px;background:var(--pl);color:var(--p);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;font-weight:600}'
  + '.date b{font-size:20px;line-height:1}.info{display:flex;flex-direction:column;min-width:0}.t{font-weight:700;color:var(--pd)}.m{font-size:13px;color:var(--muted)}'
  + '.empty{font-size:14px;color:var(--muted)}.cta{background:var(--pd);border:0;color:#fff}.cta h2{color:#fff}.cta p{font-size:14px;opacity:.9}.cta .btn-p{background:#fff;color:var(--pd)}'
  + 'footer{text-align:center;font-size:12.5px;color:var(--muted);margin-top:18px}footer a{color:var(--p);font-weight:700;text-decoration:none}';

function notFound(res, jenis, qs) {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300');
  const label = jenis === 'ustadz' ? 'Profil ustadz' : jenis === 'masjid' ? 'Profil masjid' : 'Kajian';
  res.end(page({
    title: label + ' tidak ditemukan · Info Kajian', desc: 'Halaman ini sudah tidak tersedia. Lihat jadwal kajian lain di Info Kajian.',
    url: SITE + '/', noindex: true, qs: qs,
    body: '<section class="card"><h1>' + esc(label) + ' tidak ditemukan</h1><p class="sub">Mungkin sudah dihapus atau linknya salah.</p><a class="btn btn-p" href="/' + qs + '">Lihat jadwal kajian lain</a></section>'
  }));
}

module.exports = async function handler(req, res) {
  const q = req.query || {};
  const jenis = q.jenis, id = D.safeId(q.id), src = D.safeSrc(q.src);
  const qs = src ? '?src=' + encodeURIComponent(src) : '';
  if (!id || ['kajian', 'ustadz', 'masjid'].indexOf(jenis) < 0) return notFound(res, jenis, qs);

  let cat;
  try { cat = await D.catalog(); } catch (e) {
    res.statusCode = 302; res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', '/?' + (jenis === 'kajian' ? 'kajian' : jenis) + '=' + encodeURIComponent(id) + (src ? '&src=' + encodeURIComponent(src) : ''));
    return res.end();
  }
  const byId = function (arr) { const m = new Map(); arr.forEach(function (x) { m.set(x.id, x); }); return function (i) { return m.get(i) || null; }; };
  const ctx = { spk: byId(cat.speakers), msq: byId(cat.mosques) };
  const sortUp = function (a, b) { const da = D.nextDate(a), db = D.nextDate(b); return da < db ? -1 : da > db ? 1 : D.timeMin(a.time) - D.timeMin(b.time); };
  const appQ = function (key) { return '/?' + key + '=' + encodeURIComponent(id) + (src ? '&src=' + encodeURIComponent(src) : ''); };
  let html;

  if (jenis === 'kajian') {
    const k = cat.kajian.find(function (x) { return x.id === id; });
    if (!k) return notFound(res, jenis, qs);
    const spk = ctx.spk(k.speaker_id), msq = ctx.msq(k.mosque_id);
    const d = D.nextDate(k), url = SITE + '/kajian/' + encodeURIComponent(id);
    const who = spk ? spk.full_name : (k.speaker_name || '');
    const where = msq ? msq.name : (k.location_text || '');
    const desc = [D.fmtDate(d) + ' pukul ' + (k.time || '') + ' WIB', who, where].filter(Boolean).join(' · ') + '. Dapat pengingat sebelum kajian dimulai di Info Kajian.';
    const maps = msq && typeof msq.lat === 'number' && typeof msq.lng === 'number' ? 'https://www.google.com/maps/search/?api=1&query=' + msq.lat + ',' + msq.lng
      : D.httpsUrl(k.maps_url);
    const ended = !D.isUpcoming(k);
    const others = cat.kajian.filter(function (x) { return x.id !== k.id && D.isUpcoming(x) && ((k.speaker_id && x.speaker_id === k.speaker_id) || (k.mosque_id && x.mosque_id === k.mosque_id)); }).sort(sortUp).slice(0, 5);
    html = page({
      title: k.title + (who ? ' · ' + who : '') + ' | Info Kajian', ogTitle: '📚 ' + k.title, ogType: 'article', desc: desc, url: url, qs: qs, appUrl: appQ('kajian'), catat: { jenis: jenis, id: id, src: src },
      ld: Object.assign({ '@context': 'https://schema.org' }, eventLd(k, spk, msq, url)),
      body: '<section class="card">'
        + (k.topic ? '<span class="tag">' + esc(k.topic) + '</span>' : '') + (k.recurrence === 'weekly' ? '<span class="tag">↻ Rutin pekanan</span>' : '') + (ended ? '<span class="tag red">Sudah lewat</span>' : '')
        + '<h1>' + esc(k.title) + '</h1>'
        + '<dl>'
        + (who ? '<div><dt>Pemateri</dt><dd>' + (spk ? '<a href="/ustadz/' + encodeURIComponent(spk.id) + qs + '">' + esc(who) + '</a>' : esc(who)) + '</dd></div>' : '')
        + '<div><dt>Waktu</dt><dd>' + esc(D.fmtDate(d)) + '<br>' + esc(k.time || '') + ' WIB' + (k.recurrence === 'weekly' ? ' · setiap ' + esc(D.dayName(k.date)) : '') + '</dd></div>'
        + (where ? '<div><dt>Tempat</dt><dd>' + (msq ? '<a href="/masjid/' + encodeURIComponent(msq.id) + qs + '">' + esc(where) + '</a>' + (msq.address ? '<br><span class="sub">' + esc(msq.address) + '</span>' : '') : esc(where)) + '</dd></div>' : '')
        + '</dl>'
        + (k.description ? '<p class="desc">' + esc(k.description.slice(0, 1500)) + '</p>' : '')
        + '<a class="btn btn-p" href="' + esc(appQ('kajian')) + '">' + (ended ? 'Lihat di aplikasi' : '🔔 Ingatkan saya di aplikasi') + '</a>'
        + (maps ? '<a class="btn btn-o" href="' + esc(maps) + '" rel="noopener">Rute ke lokasi</a>' : '')
        + '</section>'
        + (others.length ? '<section class="card"><h2>Kajian lain yang akan datang</h2>' + others.map(function (x) { return kajianRow(x, ctx, qs); }).join('') + '</section>' : '')
    });
  } else {
    const isU = jenis === 'ustadz';
    const ent = isU ? ctx.spk(id) : ctx.msq(id);
    if (!ent) return notFound(res, jenis, qs);
    const name = isU ? ent.full_name : ent.name;
    const mine = cat.kajian.filter(function (x) { return isU ? x.speaker_id === id : x.mosque_id === id; });
    const up = mine.filter(D.isUpcoming).sort(sortUp);
    const past = mine.filter(function (x) { return !D.isUpcoming(x); }).sort(sortUp).reverse().slice(0, 5);
    const url = SITE + '/' + jenis + '/' + encodeURIComponent(id);
    const place = !isU ? [ent.district, ent.city].filter(Boolean).join(', ') : '';
    const desc = isU
      ? 'Jadwal kajian ' + name + (up.length ? ': ' + up.length + ' kajian akan datang' : '') + '. Ikuti dan dapat pengingat sebelum kajian dimulai di Info Kajian.'
      : 'Jadwal kajian di ' + name + (place ? ', ' + place : '') + (up.length ? ': ' + up.length + ' kajian akan datang' : '') + '. Dapat pengingat sebelum kajian dimulai di Info Kajian.';
    const base = isU ? { '@type': 'Person', name: name, url: url } : { '@type': 'Mosque', name: name, url: url, address: { '@type': 'PostalAddress', streetAddress: ent.address || '', addressLocality: ent.city || '', addressRegion: ent.district || '', addressCountry: 'ID' } };
    if (!isU && typeof ent.lat === 'number' && typeof ent.lng === 'number') base.geo = { '@type': 'GeoCoordinates', latitude: ent.lat, longitude: ent.lng };
    const ld = { '@context': 'https://schema.org', '@graph': [base].concat(up.slice(0, 10).map(function (k) { return eventLd(k, ctx.spk(k.speaker_id), ctx.msq(k.mosque_id), SITE + '/kajian/' + encodeURIComponent(k.id)); })) };
    const maps = !isU && typeof ent.lat === 'number' && typeof ent.lng === 'number' ? 'https://www.google.com/maps/search/?api=1&query=' + ent.lat + ',' + ent.lng : '';
    html = page({
      title: 'Jadwal Kajian ' + name + (place ? ' (' + (ent.city || place) + ')' : '') + ' | Info Kajian',
      ogTitle: (isU ? '🎙️ Jadwal kajian ' : '🕌 Jadwal kajian di ') + name, ogType: isU ? 'profile' : 'website',
      desc: desc, url: url, qs: qs, appUrl: appQ(jenis), catat: { jenis: jenis, id: id, src: src }, ld: ld,
      body: '<section class="card"><span class="tag">' + (isU ? 'Ustadz' : 'Masjid') + '</span>' + (ent.verified ? '<span class="tag">✓ Terverifikasi</span>' : '')
        + '<h1>' + (isU ? 'Jadwal Kajian ' : '') + esc(name) + '</h1>'
        + (!isU && ent.address ? '<p class="sub">' + esc(ent.address) + '</p>' : '')
        + '<a class="btn btn-p" href="' + esc(appQ(jenis)) + '">🔔 Ikuti di aplikasi</a>'
        + (maps ? '<a class="btn btn-o" href="' + esc(maps) + '" rel="noopener">Rute ke masjid</a>' : '')
        + '</section>'
        + '<section class="card"><h2>Kajian yang akan datang</h2>' + (up.length ? up.slice(0, 20).map(function (k) { return kajianRow(k, ctx, qs); }).join('') : '<p class="empty">Belum ada jadwal baru. Ikuti di aplikasi supaya dapat kabar saat jadwal ditambahkan.</p>') + '</section>'
        + (past.length ? '<section class="card"><h2>Kajian sebelumnya</h2>' + past.map(function (k) { return kajianRow(k, ctx, qs); }).join('') + '</section>' : '')
    });
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=900, stale-while-revalidate=86400');
  res.end(html);
};
