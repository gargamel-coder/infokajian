/**
 * Kirim pengingat kajian (±1 jam sebelum mulai) ke pengguna yang
 * mengaktifkan "Pengingat" — walau aplikasi sedang tertutup.
 *
 * Dijalankan tiap 10 menit oleh routine OpenBot (kredensial lewat
 * GOOGLE_APPLICATION_CREDENTIALS). Cadangan: .github/workflows/pengingat.yml
 * (env FIREBASE_SA dari GitHub Secret; saat ini dinonaktifkan).
 * Aman dijalankan ganda: klaim reminderSent mencegah kirim dua kali.
 * DRY_RUN=1 → hanya mencatat, tanpa menulis/mengirim apa pun.
 *
 * Format notif & ID SAMA dengan cadangan di klien (index.html → ikRemNotifId),
 * jadi inbox tidak dobel: rem_<kajianId>_<tanggal>_1h
 */
"use strict";
const { initializeApp, cert, applicationDefault } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");

const DRY = /^(1|true|yes)$/i.test(process.env.DRY_RUN || "");
const WINDOW_MIN = Number(process.env.WINDOW_MIN || 75); // kirim bila mulai ≤ 75 menit lagi
const TZ = "+07:00"; // semua masjid saat ini di zona WIB

initializeApp({
  credential: process.env.FIREBASE_SA ? cert(JSON.parse(process.env.FIREBASE_SA)) : applicationDefault(),
});
const db = getFirestore();
const fcm = getMessaging();

function wibDate(ms) { return new Date(ms + 7 * 3600e3).toISOString().slice(0, 10); }
function startMs(k) {
  const m = String(k.time || "").match(/(\d{1,2})[:.](\d{2})/);
  if (!k.date || !m) return NaN;
  return Date.parse(`${k.date}T${m[1].padStart(2, "0")}:${m[2]}:00${TZ}`);
}

async function nameOf(col, id, ...fields) {
  if (!id) return "";
  try {
    const d = await db.collection(col).doc(String(id)).get();
    if (!d.exists) return "";
    const v = d.data();
    for (const f of fields) if (v[f]) return String(v[f]);
  } catch (_) {}
  return "";
}

async function sendOne(k, diffMs) {
  const nid = `rem_${k.id}_${k.date}_1h`;
  const users = await db.collection("userData").where("reminders", "array-contains", k.id).select("fcmTokens").get();
  if (users.empty) { console.log(`- ${k.id}: tidak ada pengingat aktif`); return; }

  // Klaim atomik: create() gagal kalau sudah ada → tidak pernah kirim dua kali
  if (!DRY) {
    try {
      await db.collection("reminderSent").doc(`${k.id}_${k.date}`).create({ notifId: nid, at: FieldValue.serverTimestamp(), users: users.size });
    } catch (e) {
      if (e.code === 6 || /already exists/i.test(e.message)) { console.log(`- ${k.id}: sudah dikirim`); return; }
      throw e;
    }
  }

  const spk = k.speaker_name || await nameOf("speakers", k.speaker_id, "full_name", "name");
  const msq = await nameOf("mosques", k.mosque_id, "name") || k.location_text || "";
  const mins = Math.max(1, Math.round(diffMs / 60000));
  const title = `⏰ Kajian mulai ${mins >= 55 ? "1 jam" : mins + " menit"} lagi`;
  const body = `"${k.title}"${spk ? " oleh " + spk : ""}${msq ? " di " + msq : ""} pukul ${k.time}`;

  const tokenToUid = new Map();
  users.forEach(d => (d.get("fcmTokens") || []).forEach(t => { if (typeof t === "string" && t) tokenToUid.set(t, d.id); }));
  console.log(`- ${k.id}: ${users.size} pengguna, ${tokenToUid.size} perangkat push, mulai ${mins} menit lagi${DRY ? " (DRY RUN)" : ""}`);
  if (DRY) return;

  // 1) Inbox in-app
  const notif = { id: nid, title, body, message: `${title}: ${body}`, kajianId: k.id, read: false, timestamp: new Date().toISOString(), type: "reminder" };
  const uids = users.docs.map(d => d.id);
  for (let i = 0; i < uids.length; i += 400) {
    const b = db.batch();
    uids.slice(i, i + 400).forEach(uid => b.set(db.collection("userData").doc(uid), { notifications: FieldValue.arrayUnion(notif) }, { merge: true }));
    await b.commit();
  }

  // 2) Push data-only (SW yang menampilkan, satu kali)
  const tokens = [...tokenToUid.keys()];
  const ttl = String(Math.max(60, Math.round(diffMs / 1000)));
  let ok = 0, fail = 0; const bad = [], hasil = [];
  for (let i = 0; i < tokens.length; i += 500) {
    const chunk = tokens.slice(i, i + 500);
    const r = await fcm.sendEachForMulticast({
      tokens: chunk,
      data: { id: nid, title, body, kajianId: String(k.id), type: "reminder" },
      webpush: { headers: { Urgency: "high", TTL: ttl } },
    });
    ok += r.successCount; fail += r.failureCount;
    r.responses.forEach((x, j) => {
      hasil.push([tokenToUid.get(chunk[j]), !!x.success]);
      const c = x.error && x.error.code;
      if (c === "messaging/registration-token-not-registered" || c === "messaging/invalid-registration-token" || c === "messaging/invalid-argument") bad.push(chunk[j]);
    });
  }
  for (const t of bad) {
    await db.collection("userData").doc(tokenToUid.get(t)).update({ fcmTokens: FieldValue.arrayRemove(t) }).catch(() => {});
  }
  console.log(`  push: ${ok} berhasil, ${fail} gagal, ${bad.length} token kedaluwarsa dibersihkan`);
  await catatPush(nid, k.id, hasil);
}

// Jumlah terkirim untuk Admin > Analitik (persentase dibuka). Hanya angka, tanpa
// identitas. Admin tidak dihitung karena kliknya juga tidak dicatat.
// Gagal mencatat tidak boleh mengganggu pengiriman.
async function catatPush(id, kajianId, hasil) {
  try {
    const admin = new Set((await db.collection("users").where("role", "==", "admin").select().get()).docs.map(d => d.id));
    const h = hasil.filter(([uid]) => !admin.has(uid));
    if (!h.length) return;
    const sent = h.filter(x => x[1]).length;
    await db.collection("pushStats").doc(id).set({ t: Date.now(), type: "reminder", kajianId: String(kajianId), sent, failed: h.length - sent });
  } catch (e) { console.log(`  statistik push tidak tersimpan: ${e.message}`); }
}

(async () => {
  const now = Date.now();
  const days = [wibDate(now), wibDate(now + 24 * 3600e3)];
  const snap = await db.collection("kajian").where("date", ">=", days[0]).where("date", "<=", days[1]).get();
  const due = [];
  snap.forEach(d => {
    const k = Object.assign({}, d.data(), { id: d.id });
    if (k.status && k.status !== "approved") return; // lewati cancelled/pending/rejected
    const diff = startMs(k) - now;
    if (diff > 0 && diff <= WINDOW_MIN * 60e3) due.push([k, diff]);
  });
  console.log(`${new Date(now).toISOString()} · ${snap.size} kajian hari ini/besok · ${due.length} mulai ≤ ${WINDOW_MIN} menit${DRY ? " · DRY RUN" : ""}`);
  for (const [k, diff] of due) await sendOne(k, diff);
})().catch(e => { console.error("GAGAL:", e.message); process.exit(1); });
