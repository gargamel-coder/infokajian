// Uji v1.17.1: jumlah push terkirim (pushStats) dan pencatatan jenis push yang dibuka.
// Firebase palsu; tidak mengirim notifikasi dan tidak menulis ke produksi.
const {test}=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const R=path.join(__dirname,'..'),C=require('../analytics-core.js');
const wib=ms=>new Date(ms+7*3600e3).toISOString();
// Basis data palsu: users (adm = admin), userData dengan token, dan catatan tulis.
function palsu({gagalStat}={}){
  const mulai=wib(Date.now()+30*60e3),tulis=[],kirim=[];
  const isi={kajian:[{id:'k1',title:'Fiqih',date:mulai.slice(0,10),time:mulai.slice(11,16),speaker_name:'A',location_text:'B',status:'approved'}],
    users:[{id:'adm',role:'admin',email:'x'}],userData:[{id:'adm',fcmTokens:['ta']},{id:'u1',fcmTokens:['t1','t2']},{id:'u2',fcmTokens:['mati']}]};
  const snap=l=>({empty:!l.length,size:l.length,docs:l.map(d=>({id:d.id,data:()=>d,get:k=>d[k]})),forEach(f){this.docs.forEach(f);}});
  const col=n=>{const q={where:()=>q,select:()=>q,get:async()=>{if(gagalStat&&n==='users')throw new Error('mati');return snap(isi[n]||[]);},
    doc:id=>{const w=op=>async d=>{tulis.push([op,n,id,d]);};return {id,get:async()=>({exists:false}),create:w('create'),set:w('set'),update:w('update')};}};return q;};
  const db={collection:col,batch:()=>({set(){tulis.push(['batch']);},update(){tulis.push(['batch']);},commit:async()=>{}})};
  const fcm={sendEachForMulticast:async m=>{kirim.push(m);const r=m.tokens.map(t=>t==='mati'?{success:false,error:{code:'messaging/registration-token-not-registered'}}:{success:true});return {responses:r,successCount:r.filter(x=>x.success).length,failureCount:r.filter(x=>!x.success).length};}};
  return {tulis,kirim,isi,mod:{'firebase-admin/app':{initializeApp(){},cert(){},applicationDefault(){}},'firebase-admin/firestore':{getFirestore:()=>db,FieldValue:{serverTimestamp:()=>0,arrayUnion:x=>x,arrayRemove:x=>x}},'firebase-admin/messaging':{getMessaging:()=>fcm},
    'firebase-functions/v2/firestore':{onDocumentCreated:(o,f)=>f,onDocumentUpdated:(o,f)=>f},'firebase-functions':{logger:{info(){},warn(){},error(){}}}}};
}
async function muat(file,p,env={}){
  const f=path.join(R,file),asli=Module._load,log=console.log;delete require.cache[f];Object.assign(process.env,env);
  Module._load=function(n,...x){return p.mod[n]||asli.call(this,n,...x);};console.log=()=>{};
  try{const m=require(f);for(let i=0;i<50;i++)await new Promise(r=>setImmediate(r));return m;}finally{Module._load=asli;console.log=log;for(const k in env)delete process.env[k];}
}
const stat=p=>p.tulis.filter(x=>x[1]==='pushStats');
test('pengingat menyimpan jumlah terkirim tanpa admin dan tanpa identitas',async()=>{
  const p=palsu();await muat('scripts/kirim-pengingat.cjs',p);a.equal(p.kirim.length,1);const s=stat(p);a.equal(s.length,1);
  const [,,id,d]=s[0];a.equal(id,`rem_k1_${p.isi.kajian[0].date}_1h`);a.ok(Math.abs(d.t-Date.now())<5000);delete d.t;a.deepEqual(d,{type:'reminder',kajianId:'k1',sent:2,failed:1});
});
test('DRY_RUN tidak menulis dan tidak mengirim',async()=>{const p=palsu();await muat('scripts/kirim-pengingat.cjs',p,{DRY_RUN:'1'});a.equal(p.kirim.length,0);a.equal(p.tulis.length,0);});
test('gagal mencatat tidak mengganggu pengiriman',async()=>{const p=palsu({gagalStat:true});await muat('scripts/kirim-pengingat.cjs',p);a.equal(p.kirim.length,1);a.equal(stat(p).length,0);a.ok(p.tulis.some(x=>x[0]==='update'));});
test('Cloud Functions: kajian baru dan status kiriman tercatat, notifikasi untuk admin tidak',async()=>{
  const p=palsu(),m=await muat('functions/index.js',p),k={title:'Fiqih',date:'2099-01-01',speaker_id:'s1',status:'approved'};
  await m.onKajianCreated({params:{kajianId:'k9'},data:{data:()=>k}});let s=stat(p);a.equal(s.length,1);a.match(s[0][2],/^n_k9_\d+$/);a.equal(s[0][2],p.kirim[0].data.id);delete s[0][3].t;a.deepEqual(s[0][3],{type:'new_kajian',kajianId:'k9',sent:2,failed:1});
  a.ok(p.tulis.some(x=>x[0]==='update'&&x[1]==='kajian'&&x[3].fcmSent===true));
  await m.onKajianUpdated({params:{kajianId:'k9'},data:{before:{data:()=>({...k,status:'pending'})},after:{data:()=>({...k,status:'rejected',submitted_by:'u1'})}}});s=stat(p);a.equal(s.length,2);a.equal(s[1][3].type,'kajian_rejected');
  await m.onUserCreated({params:{uid:'u3'},data:{data:()=>({name:'B',email:'b'})}});await m.onKajianCreated({params:{kajianId:'k8'},data:{data:()=>({...k,status:'pending'})}});a.equal(stat(p).length,2);
});
async function klik(data,urls){
  const h={},k=[],c={console:{log(){}},URL,Date,importScripts(){},firebase:{initializeApp(){},messaging:()=>({onBackgroundMessage:f=>h.bg=f})}};
  c.clients={matchAll:async()=>urls.map(url=>({url,postMessage:m=>k.push(['pesan',m]),focus(){k.push(['fokus',url]);}})),openWindow:u=>k.push(['buka',u]),claim(){}};
  c.self={location:{origin:'https://www.infokajian.app'},addEventListener:(n,f)=>h[n]=f,registration:{showNotification:(t,o)=>o}};
  vm.createContext(c);vm.runInContext(fs.readFileSync(R+'/firebase-messaging-sw.js','utf8'),c);
  const o=data.push===undefined?h.bg({data}):{data:data.lokal};let tunggu;h.notificationclick({notification:{data:o.data,close(){}},waitUntil:x=>tunggu=x});await tunggu;return JSON.parse(JSON.stringify(k));
}
test('service worker meneruskan jenis push, bukan jenis notifikasi lokal',async()=>{
  const d={id:'n1',kajianId:'k1',type:'reminder'},W='https://www.infokajian.app';
  a.deepEqual(await klik(d,[]),[['buka',W+'/?kajian=k1&dari=notif&tipe=reminder']]);
  a.deepEqual(await klik(d,[W+'/?src=wa']),[['pesan',{type:'NOTIF_CLICK',kajianId:'k1',tipe:'reminder'}],['fokus',W+'/?src=wa']]);
  a.deepEqual(await klik(d,[W+'/pasang',W+'/kajian/k2']),[['buka',W+'/?kajian=k1&dari=notif&tipe=reminder']]);
  a.deepEqual(await klik({push:false,lokal:{kajianId:'k1',type:'reminder'}},[]),[['buka',W+'/?kajian=k1&dari=notif']]);
});
test('ringkasan: rentang, data rusak, dan jenis tidak dikenal',()=>{
  const now=Date.parse('2027-01-20T10:00:00+07:00'),D=864e5;
  const s=[{t:now-D,type:'reminder',sent:4,failed:1},{t:now-10*D,type:'reminder',sent:6,failed:0},{t:now-40*D,type:'reminder',sent:99,failed:0},{t:now,type:'kajian_approved',sent:1,failed:0},{t:now,type:'kajian_rejected',sent:1},{t:now,type:'constructor',sent:5},{t:now,type:'reminder',sent:'x'},null];
  a.deepEqual(C.push(s,{reminder:3},{now,days:7}),[{nama:'Pengingat kajian',kirim:4,gagal:1,buka:3},{nama:'Status kiriman',kirim:2,gagal:0,buka:0}]);
  a.equal(C.push(s,{},{now,days:30})[0].kirim,10);a.deepEqual(C.push([],{},{now}),[]);
  const e=C.flatten([{v:'a',s:'s',t:now-1000,ev:'fitur:push-reminder=2,fitur:buka-notif=2'}]),r=C.summarize(e,{now});a.deepEqual({...r.bukaPush},{reminder:2});a.deepEqual(r.fitur.map(x=>x.target),['buka-notif']);
});
