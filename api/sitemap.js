/* /sitemap.xml: halaman utama, /pasang, profil ustadz & masjid yang punya kajian,
   dan kajian yang akan datang. Dibangun dari data publik Firestore. */
'use strict';
const D = require('./_data');

function x(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

module.exports = async function handler(req, res) {
  const today = D.nowWIB().date;
  const urls = [
    { loc: D.SITE + '/', freq: 'daily', pri: '1.0' },
    { loc: D.SITE + '/pasang', freq: 'monthly', pri: '0.8' }
  ];
  try {
    const cat = await D.catalog();
    const sp = new Set(), mq = new Set();
    cat.kajian.forEach(function (k) { if (k.speaker_id) sp.add(k.speaker_id); if (k.mosque_id) mq.add(k.mosque_id); });
    cat.speakers.forEach(function (s) { if (sp.has(s.id) && D.safeId(s.id)) urls.push({ loc: D.SITE + '/ustadz/' + encodeURIComponent(s.id), freq: 'weekly', pri: '0.7' }); });
    cat.mosques.forEach(function (m) { if (mq.has(m.id) && D.safeId(m.id)) urls.push({ loc: D.SITE + '/masjid/' + encodeURIComponent(m.id), freq: 'weekly', pri: '0.7' }); });
    cat.kajian.filter(D.isUpcoming).forEach(function (k) {
      if (D.safeId(k.id)) urls.push({ loc: D.SITE + '/kajian/' + encodeURIComponent(k.id), freq: 'weekly', pri: '0.6' });
    });
  } catch (e) { /* tetap kirim halaman utama bila Firestore gagal */ }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(function (u) { return '<url><loc>' + x(u.loc) + '</loc><lastmod>' + today + '</lastmod><changefreq>' + u.freq + '</changefreq><priority>' + u.pri + '</priority></url>'; }).join('\n')
    + '\n</urlset>\n');
};
