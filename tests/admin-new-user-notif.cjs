// Notifikasi admin saat user baru mendaftar.
// Sejak commit "Rombak notifikasi end-to-end", pengiriman dipindah ke Cloud
// Function onUserCreated (Admin SDK). Klien wajib no-op agar tidak menulis
// ke userData admin (ditolak rules) atau mengirim notifikasi ganda.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('index.html','utf8');
const fn=fs.readFileSync('functions/index.js','utf8');
function extract(name){
  const s=html.indexOf('function '+name+'(');
  assert.notEqual(s,-1,'function '+name+' belum ada di index.html');
  let depth=0,i=html.indexOf('{',s);
  for(let j=i;j<html.length;j++){if(html[j]==='{')depth++;if(html[j]==='}'){depth--;if(!depth){return html.slice(s,j+1);}}}
}
let writes=0;
const ctx={DB:{users:[{id:'a',role:'admin',email:'admin@example.test'}]},state:{user:{role:'admin'},notifications:[]},
  db:{collection(){writes++;return {doc(){return {set(){writes++;return Promise.resolve();},update(){writes++;return Promise.resolve();}}}}}},
  fsSet:async()=>{writes++;},fsSaveUserData:()=>{writes++;},console:{log(){},warn(){}},Date};
vm.createContext(ctx);vm.runInContext(extract('notifyNewUser'),ctx);
Promise.resolve(ctx.notifyNewUser({uid:'u_baru',name:'Baru',email:'baru@example.test'})).then(()=>{
  assert.equal(writes,0,'klien tidak boleh menulis apa pun');
  assert.equal(ctx.state.notifications.length,0,'klien tidak boleh menambah inbox');
  assert.match(fn,/exports\.onUserCreated\s*=\s*onDocumentCreated\(\s*\{\s*document:\s*"users\/\{uid\}"/,'Cloud Function onUserCreated harus ada');
  assert.match(fn,/type\s*:\s*"new_user"/,'payload new_user harus dikirim ke admin');
  console.log('LULUS: notifyNewUser no-op di klien, ditangani Cloud Function onUserCreated');
}).catch(e=>{console.error('GAGAL',e.message);process.exit(1);});
