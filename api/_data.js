/* Data publik Info Kajian untuk halaman SEO & pratinjau link (Vercel Functions).
   Membaca Firestore lewat REST tanpa login: koleksi kajian, speakers, dan mosques
   memang boleh dibaca publik (lihat firestore.rules). Hasil disimpan di memori
   5 menit; CDN Vercel menyimpan halaman jadi lewat header Cache-Control. */
'use strict';

const PROJECT = 'infokajian-6e053';
const BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/';
const SITE = 'https://www.infokajian.app';
const TTL = 5 * 60 * 1000;
const cache = {};

function val(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) return obj(v.mapValue.fields || {});
  return null;
}
function obj(fields) { const o = {}; for (const k in fields) o[k] = val(fields[k]); return o; }

async function fetchAll(coll) {
  const out = [];
  let token = '';
  for (let page = 0; page < 20; page++) {
    const url = BASE + coll + '?pageSize=300' + (token ? '&pageToken=' + encodeURIComponent(token) : '');
    let r = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try { r = await fetch(url, { headers: { accept: 'application/json' } }); } catch (e) { r = null; }
      if (r && r.ok) break;
      await new Promise(function (ok) { setTimeout(ok, 250 * (attempt + 1)); });
    }
    if (!r || !r.ok) throw new Error('Firestore ' + coll + ' ' + (r ? r.status : 'network'));
    const j = await r.json();
    (j.documents || []).forEach(function (d) {
      const o = obj(d.fields || {});
      o.id = d.name.split('/').pop();
      out.push(o);
    });
    token = j.nextPageToken || '';
    if (!token) break;
  }
  return out;
}

async function load(coll) {
  const c = cache[coll];
  if (c && Date.now() - c.t < TTL) return c.data;
  try {
    const data = await fetchAll(coll);
    cache[coll] = { t: Date.now(), data: data };
    return data;
  } catch (e) {
    if (c) return c.data; // pakai data lama bila Firestore sedang gagal
    throw e;
  }
}

async function catalog() {
  const all = await Promise.all([load('kajian'), load('speakers'), load('mosques')]);
  const kajian = all[0].filter(function (k) { return k.status === 'approved' && /^\d{4}-\d{2}-\d{2}$/.test(k.date || ''); });
  return { kajian: kajian, speakers: all[1], mosques: all[2] };
}

/* Tanggal & jam WIB (UTC+7, tanpa musim panas). */
function nowWIB() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
function timeMin(t) { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : 0; }
function addDays(iso, n) { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

/* Sama dengan ikNextWeekly di aplikasi: kajian rutin pekanan tampil sebagai pertemuan berikutnya. */
function nextDate(k) {
  if (k.recurrence !== 'weekly') return k.date;
  const now = nowWIB();
  let d = k.date, guard = 0;
  while (guard++ < 600) {
    const passed = d < now.date || (d === now.date && timeMin(k.time) < now.min);
    if (!passed) break;
    d = addDays(d, 7);
  }
  if (k.recurrence_until && d > k.recurrence_until) return k.date;
  return d;
}
function isUpcoming(k) {
  const now = nowWIB(), d = nextDate(k);
  return d > now.date || (d === now.date && timeMin(k.time) + 120 >= now.min);
}

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  return HARI[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + BULAN[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
}
function dayName(iso) { return HARI[new Date(iso + 'T00:00:00Z').getUTCDay()]; }

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function safeId(v) { return typeof v === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(v) ? v : ''; }
function safeSrc(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 60); }
function httpsUrl(u) { return typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }

module.exports = { SITE, catalog, nextDate, isUpcoming, fmtDate, dayName, nowWIB, esc, safeId, safeSrc, httpsUrl, timeMin };
