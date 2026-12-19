const {test}=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),srv=fs.readFileSync('scripts/kirim-pengingat.cjs','utf8');
test('fitur simpan kajian sudah dihapus (bookmark ayat Al-Qur\'an tetap ada)',()=>{
  for(const s of ['id="scr-saved"','id="btn-bm"','function renderSaved','function toggleBookmarkById',"goScreen('saved')"]) a.equal(html.includes(s),false,s);
  a.match(html,/ik_quran_bm_v1/);
});
test('daftar pengingat urut terbaru dulu',()=>{
  const src=html.slice(html.indexOf('function renderReminders()'),html.indexOf('function renderAttendance()'));
  const c={state:{reminders:['a','b','c']},DB:{kajian:[{id:'a',title:'A'},{id:'b',title:'B'},{id:'c',title:'C'}]},fmtDateShort:x=>x,emptyStateHTML:()=>'',out:null};
  c.document={getElementById:()=>({set innerHTML(v){c.out=v;}})};vm.createContext(c);vm.runInContext(src,c);c.renderReminders();
  a.deepEqual([...c.out.matchAll(/font-size:14px">(\w)</g)].map(m=>m[1]),['C','B','A']);
});
test('izin notifikasi diminta langsung dalam ketukan (syarat iOS)',()=>{
  a.equal(/setTimeout\(\s*requestNotifPermissionFCM/.test(html),false);
});
test('notifikasi lokal lewat service worker, bukan new Notification saja',()=>{
  const src=html.slice(html.indexOf('function sendBrowserNotif('),html.indexOf('function notifySubscribers('));
  a.match(src,/showNotification/);
});
test('jam mulai & ID notif klien sama dengan server',()=>{
  const c={};vm.createContext(c);
  vm.runInContext(html.slice(html.indexOf('function ikRemNotifId('),html.indexOf('function startReminderCheck(')),c);
  for(const [d,t] of [['2026-12-20','09:30'],['2026-12-20','15.15'],['2026-12-21','7.00']]){
    const ms=c.ikKajianStartMs({date:d,time:t});
    const m=t.match(/(\d{1,2})[:.](\d{2})/);a.equal(ms,Date.parse(`${d}T${m[1].padStart(2,'0')}:${m[2]}:00+07:00`));
  }
  a.equal(c.ikRemNotifId({id:'k1',date:'2026-12-20'}),'rem_k1_2026-12-20_1h');
  a.match(srv,/`rem_\$\{k\.id\}_\$\{k\.date\}_1h`/);
  a.match(srv,/\+07:00/);
});
