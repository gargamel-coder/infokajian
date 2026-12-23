// Tes rules aktivitas, adminSettings, dan tanda tanpa_statistik (v1.18.0). Butuh emulator.
// Jalankan: FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 NODE_PATH=/folder/node_modules node tests/aktivitas-rules.cjs
const fs=require('fs'),path=require('path'),{initializeTestEnvironment}=require('@firebase/rules-unit-testing'),{doc,setDoc,updateDoc,getDoc,getDocs,deleteDoc,collection}=require('firebase/firestore');
(async()=>{
 const env=await initializeTestEnvironment({projectId:'aktivitas-rules-test',firestore:{rules:fs.readFileSync(path.join(__dirname,'../firestore.rules'),'utf8')}});await env.clearFirestore();
 const u=env.authenticatedContext('u1',{email:'a@b.c',email_verified:true}).firestore(),tamu=env.unauthenticatedContext().firestore(),t=Date.now(),D={u:'u1',k:'ingatkan',r:'k1',t,b:true};
 const e='syahlanxzaelani@gmail.com',adm=env.authenticatedContext('adm',{email:e,email_verified:true}).firestore(),palsu=env.authenticatedContext('p',{email:e,email_verified:false}).firestore();
 let gagal=0;async function cek(nama,harus,f){let ok=true,kode='';try{await f();}catch(x){ok=false;kode=x.code;}const lulus=harus?ok:!ok&&kode==='permission-denied';if(!lulus)gagal++;console.log(lulus?'PASS':'FAIL',nama,kode);}
 const buat=(db,id,d)=>()=>setDoc(doc(db,'aktivitas',id),d);
 await cek('tamu ditolak',0,buat(tamu,'u1_ingatkan_k1',D));await cek('buat milik sendiri',1,buat(u,'u1_ingatkan_k1',D));await cek('ulang ditolak',0,buat(u,'u1_ingatkan_k1',D));
 await cek('atas nama akun lain',0,buat(u,'u2_ingatkan_k1',{...D,u:'u2'}));await cek('id tidak cocok',0,buat(u,'u1_ingatkan_k9',D));await cek('jenis tidak dikenal',0,buat(u,'u1_jurnal_k1',{...D,k:'jurnal'}));
 await cek('kolom tambahan',0,buat(u,'u1_ingatkan_k2',{...D,r:'k2',nama:'x'}));await cek('waktu terlalu lama',0,buat(u,'u1_ingatkan_k2',{...D,r:'k2',t:t-9*864e5}));await cek('sasaran bukan id',0,buat(u,'u1_ingatkan_<b>',{...D,r:'<b>'}));
 await cek('pemilik tidak membaca',0,()=>getDoc(doc(u,'aktivitas/u1_ingatkan_k1')));await cek('pemilik tidak menghapus',0,()=>deleteDoc(doc(u,'aktivitas/u1_ingatkan_k1')));
 await cek('admin membaca daftar',1,()=>getDocs(collection(adm,'aktivitas')));await cek('email belum terverifikasi',0,()=>getDocs(collection(palsu,'aktivitas')));
 await cek('admin menyimpan pengaturan',1,()=>setDoc(doc(adm,'adminSettings/analitik'),{alat:['a']}));await cek('pengguna membaca pengaturan',0,()=>getDoc(doc(u,'adminSettings/analitik')));await cek('pengguna menulis pengaturan',0,()=>setDoc(doc(u,'adminSettings/analitik'),{alat:[]}));
 await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'users/u1'),{id:'u1',email:'a@b.c',name:'x',role:'user',created_at:'2026-01-01'}));
 await cek('admin menandai akun',1,()=>updateDoc(doc(adm,'users/u1'),{tanpa_statistik:true}));await cek('pengguna mengubah tanda',0,()=>updateDoc(doc(u,'users/u1'),{tanpa_statistik:false}));await cek('pengguna tetap bisa ganti nama',1,()=>updateDoc(doc(u,'users/u1'),{name:'y'}));
 await env.cleanup();console.log(gagal?'GAGAL '+gagal:'SEMUA LULUS');process.exit(gagal?1:0);
})();
