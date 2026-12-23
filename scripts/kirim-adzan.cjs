/**
 * Kirim push waktu sholat ke pengguna yang menyalakan Notifikasi Adzan,
 * tepat saat waktunya masuk, walau aplikasi sedang tertutup.
 *
 * Dijalankan tiap 3 menit oleh routine OpenBot. Tiap jalan melihat ±6 menit ke
 * depan lalu menunggu sampai menitnya tiba, jadi beberapa proses bisa tumpang
 * tindih; berkas klaim (satu per waktu dan akun) mencegah kirim dua kali.
 * DRY_RUN=1 → hanya mencatat: tidak menunggu, mengklaim, atau mengirim.
 *
 * Pengaturan dibaca dari userData/{uid}.adzan (ditulis adzan.js):
 *   {on, sholat[], suara, subuh, tz, sumber:{id,kota} | {lat,lng,kota,luar}, at}
 * Isinya ditulis dari perangkat pengguna, jadi semuanya diperiksa ulang di sini.
 */
"use strict";
const fs = require("fs"), path = require("path");

const DRY = /^(1|true|yes)$/i.test(process.env.DRY_RUN || "");
const DIR = process.env.ADZAN_DIR || path.join(__dirname, "adzan-data");
const DEPAN = Number(process.env.DEPAN_DETIK || 400) * 1000;
const TELAT = 90e3;                       // lewat dari ini tidak dikirim lagi
const SHOLAT = ["Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya"];
const KMG = ["subuh", "dzuhur", "ashar", "maghrib", "isya"];
const ALA = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const IHTIYAT = [3, 4, 3, 4, 3];          // sama dengan IK_JW_IHTIYAT di index.html
const p2 = n => String(n).padStart(2, "0");

// ── Pemeriksaan isian pengguna ──
function periksa(a) {
  if (!a || a.on !== true || !Array.isArray(a.sholat) || !a.sumber || typeof a.sumber !== "object") return null;
  const sholat = SHOLAT.filter(n => a.sholat.includes(n));
  if (!sholat.length) return null;
  let tz = "Asia/Jakarta";
  try { if (typeof a.tz === "string" && a.tz.length < 50) { new Intl.DateTimeFormat("en", { timeZone: a.tz }); tz = a.tz; } } catch (_) {}
  const s = a.sumber, kota = String(s.kota || "").replace(/[^\p{L}\p{N} .,'()-]/gu, "").trim().slice(0, 60);
  let sumber = null;
  if (/^\w{1,12}$/.test(String(s.id || ""))) sumber = { id: String(s.id) };
  else if (Number.isFinite(s.lat) && Number.isFinite(s.lng) && Math.abs(s.lat) <= 66 && Math.abs(s.lng) <= 180)
    sumber = { lat: Math.round(s.lat * 10) / 10, lng: Math.round(s.lng * 10) / 10, luar: s.luar === true };
  return sumber && { sholat, tz, kota, sumber, bisu: a.suara === "bisu", bisuSubuh: a.subuh === "bisu" };
}

// ── Waktu ──
function tanggalDi(ms, tz) { return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms); }
function geser(ms, tz) {
  const o = {}; new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(ms).forEach(x => { o[x.type] = x.value; });
  return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - Math.floor(ms / 1000) * 1000;
}
function epoch(tgl, jam, tz) { const u = Date.parse(`${tgl}T${jam}:00Z`); let t = u - geser(u, tz); t = u - geser(t, tz); return t; }

// ── Jadwal satu bulan, disimpan di disk ──
async function ambil(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "User-Agent": "jadwal-adzan/1.0" } });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
const jamSah = t => { const m = /^\s*(\d{1,2}):(\d{2})/.exec(String(t || "")); return m && +m[1] < 24 && +m[2] < 60 ? p2(m[1]) + ":" + m[2] : ""; };
const tambah = (t, n) => { const m = (+t.slice(0, 2) * 60 + +t.slice(3) + n + 1440) % 1440; return p2(Math.floor(m / 60)) + ":" + p2(m % 60); };
function bacaKemenag(d, ym) {
  const h = {};
  ((d && d.data && d.data.jadwal) || []).forEach(r => { const t = KMG.map(f => jamSah(r[f])); if (String(r.date || "").startsWith(ym) && t.every(Boolean)) h[r.date] = t; });
  return h;
}
function bacaAladhan(d, ym, luar) {
  const h = {};
  ((d && Array.isArray(d.data) && d.data) || []).forEach((r, i) => { const t = ALA.map(f => jamSah(r && r.timings && r.timings[f])); if (t.every(Boolean)) h[`${ym}-${p2(i + 1)}`] = luar ? t : t.map((x, n) => tambah(x, IHTIYAT[n])); });
  return h;
}
const kunciJadwal = (s, ym) => (s.id ? "k" + s.id : `c${s.lat}_${s.lng}${s.luar ? "L" : ""}`) + "_" + ym;
const mem = new Map();
function jadwal(s, ym) {
  const k = kunciJadwal(s, ym);
  if (!mem.has(k)) mem.set(k, (async () => {
    const f = path.join(DIR, "jadwal", k + ".json");
    try { const h = JSON.parse(fs.readFileSync(f, "utf8")); if (Object.keys(h).length >= 28) return h; } catch (_) {}
    const [y, m] = ym.split("-");
    const h = s.id ? bacaKemenag(await ambil(`https://api.myquran.com/v2/sholat/jadwal/${s.id}/${y}/${m}`), ym)
      : bacaAladhan(await ambil(`https://api.aladhan.com/v1/calendar/${y}/${+m}?latitude=${s.lat}&longitude=${s.lng}&method=20`), ym, s.luar);
    if (Object.keys(h).length < 28) throw new Error("jadwal tidak lengkap");
    tulis(f, h); return h;
  })());
  return mem.get(k);
}
function tulis(f, isi) { fs.mkdirSync(path.dirname(f), { recursive: true }); const t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(isi)); fs.renameSync(t, f); }

/* Sholat pelanggan yang jatuh di antara dari..sampai (epoch ms). */
async function jatuh(p, dari, sampai, sumberJadwal = jadwal) {
  const out = [];
  for (const tgl of new Set([tanggalDi(dari, p.tz), tanggalDi(sampai, p.tz)])) {
    const r = (await sumberJadwal(p.sumber, tgl.slice(0, 7)))[tgl];
    if (r) SHOLAT.forEach((n, i) => { const t = epoch(tgl, r[i], p.tz); if (p.sholat.includes(n) && t > dari && t <= sampai) out.push({ t, tgl, n, jam: r[i] }); });
  }
  return out;
}
function pesan(x, kota, bisu) {
  return { type: "adzan", id: `adzan_${x.tgl}_${x.n}`, title: `Waktu ${x.n} telah masuk`,
    body: `Pukul ${x.jam}${kota ? ", " + kota : ""}.${bisu ? "" : " Ketuk untuk mendengar adzan."}`, sholat: x.n, jam: x.jam, ts: String(x.t), bisu: bisu ? "1" : "" };
}
function klaim(x, uid) {
  const d = path.join(DIR, "klaim", `${x.tgl}_${x.n}`); fs.mkdirSync(d, { recursive: true });
  try { fs.closeSync(fs.openSync(path.join(d, uid.replace(/[^\w-]/g, "_")), "wx")); return true; } catch (e) { if (e.code === "EEXIST") return false; throw e; }
}
function bersihkan(now) {
  const batas = new Date(now - 3 * 864e5).toISOString().slice(0, 10), bulan = new Date(now - 40 * 864e5).toISOString().slice(0, 7);
  const isi = d => { try { return fs.readdirSync(path.join(DIR, d)); } catch (_) { return []; } };
  isi("klaim").filter(n => n.slice(0, 10) < batas).forEach(n => fs.rmSync(path.join(DIR, "klaim", n), { recursive: true, force: true }));
  isi("jadwal").filter(n => /_(\d{4}-\d\d)\.json$/.test(n) && RegExp.$1 <= bulan).forEach(n => fs.rmSync(path.join(DIR, "jadwal", n), { force: true }));
}

async function pelanggan(db, now) {
  const f = path.join(DIR, "pelanggan.json"); let c = null;
  try { c = JSON.parse(fs.readFileSync(f, "utf8")); } catch (_) {}
  const penuh = !c || !c.l || now - c.penuh > 864e5, q = db.collection("userData");
  const snap = await (penuh ? q.where("adzan.on", "==", true) : q.where("adzan.at", ">", new Date(c.ts - 120e3))).select("adzan").get();
  const l = penuh ? {} : c.l;
  snap.forEach(d => { const a = d.get("adzan"); if (periksa(a)) l[d.id] = { on: true, sholat: a.sholat, suara: a.suara, subuh: a.subuh, tz: a.tz, sumber: a.sumber }; else delete l[d.id]; });
  tulis(f, { penuh: penuh ? now : c.penuh, ts: now, l });
  if (penuh) bersihkan(now);
  return l;
}

async function kirim(db, fcm, FieldValue, x, uids) {
  // Baca ulang tepat sebelum kirim: mungkin baru dimatikan, atau perangkatnya sudah keluar akun.
  const docs = [];
  for (let i = 0; i < uids.length; i += 200) docs.push(...await db.getAll(...uids.slice(i, i + 200).map(u => db.collection("userData").doc(u)), { fieldMask: ["adzan", "fcmTokens"] }));
  const paket = new Map(), pemilik = new Map(); let orang = 0;
  for (const d of docs) {
    const p = d.exists && periksa(d.get("adzan")), tk = [...new Set((d.get("fcmTokens") || []).filter(t => typeof t === "string" && t))];
    if (!p || !p.sholat.includes(x.n) || !tk.length) continue;
    const bisu = x.n === "Subuh" ? p.bisuSubuh : p.bisu;
    if (!klaim(x, d.id)) continue;
    orang++;
    const m = pesan(x, p.kota, bisu), k = JSON.stringify(m);
    if (!paket.has(k)) paket.set(k, { m, tk: [] });
    tk.forEach(t => { if (!pemilik.has(t)) { pemilik.set(t, d.id); paket.get(k).tk.push(t); } });
  }
  const sisa = x.t - Date.now(); if (sisa > 0) await new Promise(r => setTimeout(r, sisa));
  let ok = 0, gagal = 0; const mati = [];
  for (const { m, tk } of paket.values()) for (let i = 0; i < tk.length; i += 500) {
    const c = tk.slice(i, i + 500), r = await fcm.sendEachForMulticast({ tokens: c, data: m, webpush: { headers: { Urgency: "high", TTL: "600" } } });
    ok += r.successCount; gagal += r.failureCount;
    r.responses.forEach((y, j) => { const e = y.error && y.error.code; if (e === "messaging/registration-token-not-registered" || e === "messaging/invalid-registration-token") mati.push(c[j]); });
  }
  for (const t of mati) await db.collection("userData").doc(pemilik.get(t)).update({ fcmTokens: FieldValue.arrayRemove(t) }).catch(() => {});
  if (orang) console.log(`- ${x.n} ${x.jam}: ${orang} pengguna, ${ok} terkirim, ${gagal} gagal, ${mati.length} token mati dihapus, jeda ${Math.round((Date.now() - x.t) / 1000)} dtk`);
}

async function utama() {
  const { initializeApp, cert, applicationDefault } = require("firebase-admin/app");
  const { getFirestore, FieldValue } = require("firebase-admin/firestore");
  const { getMessaging } = require("firebase-admin/messaging");
  initializeApp({ credential: process.env.FIREBASE_SA ? cert(JSON.parse(process.env.FIREBASE_SA)) : applicationDefault() });
  const db = getFirestore(), now = Date.now(), l = await pelanggan(db, now), slot = new Map(); let galat = 0;
  const ids = Object.keys(l);
  for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(async uid => {
    const p = periksa(l[uid]); if (!p) return;
    try {
      // Kunci per menit, sholat, dan jam: kota berbeda dengan jam sama dikirim bersama.
      for (const x of await jatuh(p, now - TELAT, now + DEPAN)) { const k = `${x.t}_${x.n}_${x.tgl}`; if (!slot.has(k)) slot.set(k, { x, uids: [] }); slot.get(k).uids.push(uid); }
      // Siapkan bulan depan sejak tanggal 25 supaya tanggal 1 tidak bergantung pada satu percobaan.
      const tgl = tanggalDi(now, p.tz);
      if (+tgl.slice(8) >= 25) { const y = +tgl.slice(0, 4), m = +tgl.slice(5, 7); await jadwal(p.sumber, m === 12 ? `${y + 1}-01` : `${y}-${p2(m + 1)}`).catch(() => {}); }
    } catch (e) { galat++; if (galat <= 3) console.log(`! jadwal ${kunciJadwal(p.sumber, "")}: ${e.message}`); }
  }));
  const urut = [...slot.values()].sort((a, b) => a.x.t - b.x.t);
  if (urut.length || galat || DRY) console.log(`${new Date(now).toISOString()} · ${ids.length} pelanggan · ${urut.length} waktu sholat ≤ ${DEPAN / 1000} dtk${DRY ? " · DRY RUN" : ""}`);
  if (DRY) { urut.forEach(({ x, uids }) => console.log(`- ${x.n} ${x.jam} (${x.tgl}): ${uids.length} pengguna, ${Math.round((x.t - now) / 1000)} dtk lagi`)); return; }
  const hasil = await Promise.allSettled(urut.map(async ({ x, uids }) => {
    const tunggu = x.t - Date.now() - 4000; if (tunggu > 0) await new Promise(r => setTimeout(r, tunggu));
    await kirim(db, getMessaging(), FieldValue, x, uids);
  }));
  const rusak = hasil.filter(h => h.status === "rejected");
  if (rusak.length) throw new Error(rusak[0].reason.message);
  if (galat && galat === ids.length) throw new Error("semua jadwal sholat gagal dimuat");
}

module.exports = { periksa, epoch, tanggalDi, jatuh, pesan, bacaKemenag, bacaAladhan, kirim, pelanggan, klaim };
if (require.main === module) utama().then(() => process.exit(0), e => { console.error("GAGAL:", e.message); process.exit(1); });
