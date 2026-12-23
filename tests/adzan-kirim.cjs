// Uji pengirim push adzan dan service worker. Firebase palsu: tidak mengirim dan tidak menulis ke produksi.
// Jalankan: node --test tests/adzan-kirim.cjs
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const R=path.join(__dirname,'..'),D=fs.mkdtempSync(path.join(os.tmpdir(),'adzan-'));process.env.ADZAN_DIR=D;
const S=require('../scripts/kirim-adzan.cjs');test.after(()=>fs.rmSync(D,{recursive:true,force:true}));
const baik={on:true,sholat:['Subuh','Maghrib'],suara:'alafasy',subuh:'doha-subuh',tz:'Asia/Jakarta',sumber:{id:'1221',kota:'Kota Bekasi'}};
const diam=async f=>{const l=console.log;console.log=()=>{};try{return await f();}finally{console.log=l;}};
test('isian pengguna diperiksa ulang',()=>{
  a.equal(S.periksa(null),null);a.equal(S.periksa({...baik,on:'true'}),null);a.equal(S.periksa({...baik,sholat:['Terbit']}),null);
  a.equal(S.periksa({...baik,sumber:{id:'../../x'}}),null);a.equal(S.periksa({...baik,sumber:{lat:'1',lng:2}}),null);a.equal(S.periksa({...baik,sumber:{lat:91,lng:2}}),null);
  const p=S.periksa({...baik,tz:'Ngawur/Zona',sumber:{id:'1221',kota:'Kota <b>Bekasi</b> 🙂'}});a.equal(p.tz,'Asia/Jakarta');a.equal(p.kota,'Kota bBekasi/b'.replace('/',''));
  a.deepEqual(S.periksa({...baik,sumber:{lat:-6.2345,lng:106.99,kota:'X'}}).sumber,{lat:-6.2,lng:107,luar:false});
});
test('jam setempat menjadi waktu yang tepat, juga saat pergantian DST',()=>{
  a.equal(new Date(S.epoch('2026-12-24','17:58','Asia/Jakarta')).toISOString(),'2026-12-24T10:58:00.000Z');
  a.equal(new Date(S.epoch('2026-12-24','18:10','Asia/Jayapura')).toISOString(),'2026-12-24T09:10:00.000Z');
  a.equal(new Date(S.epoch('2026-03-29','05:00','Europe/London')).toISOString(),'2026-03-29T04:00:00.000Z');
  a.equal(new Date(S.epoch('2026-10-25','05:00','Europe/London')).toISOString(),'2026-10-25T05:00:00.000Z');
});
test('hanya sholat yang dipilih dan jatuh di jendela waktu; lintas tengah malam aman',async()=>{
  const h={'2026-12-31':['04:18','11:55','15:20','18:10','19:25'],'2027-01-01':['00:02','11:55','15:20','18:10','19:25']},j=async(s,ym)=>Object.fromEntries(Object.entries(h).filter(x=>x[0].startsWith(ym)));
  const p=S.periksa(baik),t=S.epoch('2026-12-31','18:10','Asia/Jakarta');
  a.deepEqual((await S.jatuh(p,t-60e3,t+400e3,j)).map(x=>x.n),['Maghrib']);a.equal((await S.jatuh(p,t,t+400e3,j)).length,0);
  a.equal((await S.jatuh(p,S.epoch('2026-12-31','15:19','Asia/Jakarta'),S.epoch('2026-12-31','15:25','Asia/Jakarta'),j)).length,0);
  a.deepEqual((await S.jatuh(p,S.epoch('2026-12-31','23:58','Asia/Jakarta'),S.epoch('2026-12-31','23:58','Asia/Jakarta')+400e3,j)).map(x=>x.tgl),['2027-01-01']);
});
test('jadwal: Kemenag apa adanya, Aladhan ditambah pengaman hanya di Indonesia, data rusak dibuang',()=>{
  a.deepEqual(S.bacaKemenag({data:{jadwal:[{date:'2026-12-01',subuh:'04:09',dzuhur:'11:52',ashar:'15:18',maghrib:'18:12',isya:'19:23'},{date:'2026-12-02',subuh:'x'}]}},'2026-12'),{'2026-12-01':['04:09','11:52','15:18','18:12','19:23']});
  const d={data:[{timings:{Fajr:'04:06 (WIB)',Dhuhr:'11:48',Asr:'15:15',Maghrib:'18:08',Isha:'19:20'}}]};
  a.deepEqual(S.bacaAladhan(d,'2026-12',false)['2026-12-01'],['04:09','11:52','15:18','18:12','19:23']);a.deepEqual(S.bacaAladhan(d,'2026-12',true)['2026-12-01'],['04:06','11:48','15:15','18:08','19:20']);
});
test('kirim: dibaca ulang, sekali per akun, pesan bisu terpisah, token mati dihapus',()=>diam(async()=>{
  const isi={u1:{adzan:baik,fcmTokens:['t1','t2']},u2:{adzan:{...baik,suara:'bisu'},fcmTokens:['t3']},u3:{adzan:{...baik,on:false},fcmTokens:['t4']},u4:{adzan:{...baik,sholat:['Isya']},fcmTokens:['t5']},u5:{adzan:baik,fcmTokens:['mati']},u6:{adzan:baik}};
  const kirim=[],hapus=[],db={collection:()=>({doc:id=>({id,update:async d=>{hapus.push([id,d]);}})}),getAll:async(...r)=>r.filter(x=>x.id).map(r=>({id:r.id,exists:!!isi[r.id],get:k=>(isi[r.id]||{})[k]}))};
  const fcm={sendEachForMulticast:async m=>{kirim.push(m);const r=m.tokens.map(t=>t==='mati'?{success:false,error:{code:'messaging/registration-token-not-registered'}}:{success:true});return{responses:r,successCount:r.filter(x=>x.success).length,failureCount:r.filter(x=>!x.success).length};}};
  const x={t:Date.now()+300,tgl:'2026-12-24',n:'Maghrib',jam:'17:58'},u=['u1','u2','u3','u4','u5','u6','hilang'],mulai=Date.now();
  await Promise.all([S.kirim(db,fcm,{arrayRemove:t=>'-'+t},x,u),S.kirim(db,fcm,{arrayRemove:t=>'-'+t},x,u)]);
  a.ok(Date.now()-mulai>=290,'tidak boleh lebih awal dari waktunya');a.deepEqual(kirim.flatMap(m=>m.tokens).sort(),['mati','t1','t2','t3']);
  const s=kirim.find(m=>m.tokens.includes('t1')),b=kirim.find(m=>m.tokens.includes('t3'));
  a.deepEqual(s.data,{type:'adzan',id:'adzan_2026-12-24_Maghrib',title:'Waktu Maghrib telah masuk',body:'Pukul 17:58, Kota Bekasi. Ketuk untuk mendengar adzan.',sholat:'Maghrib',jam:'17:58',ts:String(x.t),bisu:''});
  a.equal(b.data.body,'Pukul 17:58, Kota Bekasi.');a.equal(b.data.bisu,'1');a.equal(s.webpush.headers.Urgency,'high');a.equal(s.notification,undefined);a.ok(Object.values(s.data).every(v=>typeof v==='string'));
  a.deepEqual(hapus,[['u5',{fcmTokens:'-mati'}]]);
}));
test('daftar pelanggan: muat penuh lalu hanya perubahan',async()=>{
  const log=[];let hasil=[];const q={where(...x){log.push(x.slice(0,2).join(' '));return q;},select:()=>q,get:async()=>hasil.map(([id,z])=>({id,get:()=>z}))},db={collection:()=>q};
  const now=Date.now();hasil=[['u1',baik],['u2',{on:true}]];a.deepEqual(Object.keys(await S.pelanggan(db,now)),['u1']);
  hasil=[['u1',{...baik,on:false}],['u3',baik]];a.deepEqual(Object.keys(await S.pelanggan(db,now+180e3)),['u3']);hasil=[['u3',baik]];await S.pelanggan(db,now+90e6);
  a.deepEqual(log,['adzan.on ==','adzan.at >','adzan.on ==']);
});
function sw(data,urls,action){
  const h={},k=[],c={console:{log(){}},URL,Date,importScripts(){},firebase:{initializeApp(){},messaging:()=>({onBackgroundMessage:f=>h.bg=f})}};
  c.clients={matchAll:async()=>urls.map(url=>({url,postMessage:m=>k.push(['pesan',m]),focus(){k.push(['fokus']);}})),openWindow:u=>k.push(['buka',u]),claim(){}};
  c.self={location:{origin:'https://www.infokajian.app'},addEventListener:(n,f)=>h[n]=f,registration:{showNotification:(t,o)=>({t,...o})}};
  vm.createContext(c);vm.runInContext(fs.readFileSync(R+'/firebase-messaging-sw.js','utf8'),c);
  const o=h.bg({data});let w;h.notificationclick({action,notification:{data:o.data,close(){}},waitUntil:x=>w=x});return Promise.resolve(w).then(()=>JSON.parse(JSON.stringify({o,k})));
}
test('service worker: notifikasi adzan dan ketukannya',async()=>{
  const d=S.pesan({t:1766573880000,tgl:'2026-12-24',n:'Maghrib',jam:'17:58'},'Kota Bekasi',false);let r=await sw(d,[]);
  a.equal(r.o.t,'Waktu Maghrib telah masuk');a.equal(r.o.tag,'notif-adzan_2026-12-24_Maghrib');a.equal(r.o.actions[0].title,'Dengarkan adzan');
  a.deepEqual(r.k,[['buka','https://www.infokajian.app/?adzan=Maghrib&jam=17%3A58&ts=1766573880000']]);
  r=await sw(d,['https://www.infokajian.app/']);a.deepEqual(r.k,[['pesan',{type:'NOTIF_CLICK',sholat:'Maghrib',jam:'17:58',ts:'1766573880000'}],['fokus']]);
  a.deepEqual((await sw(d,[],'dismiss')).k,[]);
});
