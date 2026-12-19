// Uji fitur Des 2026 di browser: penyaring XSS, filter waktu/topik, profil ustadz & masjid,
// kajian rutin pekanan, tautan langsung. HTML lokal disajikan di origin publik; data katalog
// dibaca live (hanya baca, tanpa login/tulis). Jalankan: CHROMIUM_PATH=... node tests/fitur-profil-rutin-xss.cjs
const {chromium}=require('playwright-core');const fs=require('fs');const assert=require('assert/strict');
const EXE=process.env.CHROMIUM_PATH;
const HTML=process.env.HTML||'index.html';
async function boot(b,path){const ctx=await b.newContext({viewport:{width:390,height:844},geolocation:{latitude:-6.4025,longitude:106.7942},permissions:['geolocation'],locale:'id-ID',timezoneId:'Asia/Jakarta',acceptDownloads:true});
const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>{p.errs.push('DIALOG '+d.message());d.dismiss()});
await p.route('https://www.infokajian.app/**',r=>{const u=new URL(r.request().url());if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:fs.readFileSync(HTML,'utf8')});return r.continue()});
await p.goto('https://www.infokajian.app/'+path,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>typeof goScreen==='function');await p.waitForTimeout(7000);return p;}
const ok=(m)=>console.log('PASS',m);
(async()=>{const b=await chromium.launch({...(EXE?{executablePath:EXE}:{}),args:['--no-sandbox']});
let p=await boot(b,'');
// 1 XSS neutralised
const x=await p.evaluate(()=>{window.__pwn=0;
 const evil={id:'kEVIL1',title:'<img src=x onerror="window.__pwn=1">Judul',topic:"Fiqih Do'a\"><img src=x onerror=window.__pwn=2>",description:'Info <script>window.__pwn=3</script> https://youtube.com/live/abc.',date:today(),time:'23:59',status:'pending',speaker_id:DB.speakers[0].id,mosque_id:DB.mosques[0].id};
 const bad={id:"x');window.__pwn=4;//",title:'bad',date:today(),time:'23:59',status:'approved'};
 DB.kajian=DB.kajian.concat([evil,bad]);DB.users=DB.users.concat([{id:'uEvil',name:'<img src=x onerror=window.__pwn=5>',photo:'javascript:alert(1)',email:'a@b.c'}]);
 state.user={id:'adm',role:'admin',name:'A'};goScreen('kajian');renderKajianList();openKajian('kEVIL1');
 return new Promise(r=>setTimeout(()=>r({pwn:window.__pwn,badKept:!!DB.kajian.find(k=>k.id.includes('pwn')),title:DB.kajian.find(k=>k.id==='kEVIL1').title,photo:DB.users.find(u=>u.id==='uEvil').photo,detailHasLink:!!document.querySelector('#detail-info a[href^="https://youtube.com/live/abc"]')}),1500));});
console.log(JSON.stringify(x));assert.equal(x.pwn,0);assert.equal(x.badKept,false);assert.equal(x.photo,undefined);assert(x.detailHasLink);ok('data jahat dinetralkan, link deskripsi aktif');
await p.evaluate(()=>{state.user=null;goScreen('admin');});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>window.__pwn),0);ok('admin view aman');
await b.contexts()[0].close();
// 2 when chips + topic chips
p=await boot(b,'');
const w=await p.evaluate(()=>{goScreen('kajian');const r={};for(const k of ['','today','tomorrow','week','weekend','online','rutin']){state.kajianWhen=k;renderKajianList();r[k||'all']=document.querySelectorAll('#kajian-list .kcard').length;}state.kajianWhen='';renderKajianList();
 const chip=[...document.querySelectorAll('#topic-tabs [data-topic]')][1];chip.click();const afterTopic=state.kajianTopic;const n=document.querySelectorAll('#kajian-list .kcard').length;resetKajianFilter();return {r,afterTopic,n,chips:document.querySelectorAll('#topic-tabs .tab').length};});
console.log(JSON.stringify(w));assert(w.afterTopic&&w.n>0);ok('filter waktu & topik');
// search by mosque name
const sm=await p.evaluate(()=>{const m=getMosque(DB.kajian.find(isUpcomingKajian).mosque_id);document.getElementById('kajian-q').value=m.name.split(' ').slice(-1)[0];renderKajianList();const n=document.querySelectorAll('#kajian-list .kcard').length;resetKajianFilter();return n});assert(sm>0);ok('cari berdasarkan nama masjid: '+sm);
// 3 speaker & mosque profile
const sp=await p.evaluate(()=>{const k=DB.kajian.find(isUpcomingKajian);openKajian(k.id);return new Promise(r=>setTimeout(()=>{document.querySelector('#detail-info a[onclick^="openSpeaker"]').click();setTimeout(()=>{const t=document.querySelector('#scr-speaker').innerText;const act=document.querySelector('.screen.active').id;goBack();setTimeout(()=>{document.querySelector('#detail-info a[onclick^="openMosque"]').click();setTimeout(()=>r({act,t:t.replace(/\s+/g,' ').slice(0,400),act2:document.querySelector('.screen.active').id,t2:document.querySelector('#scr-mosque').innerText.replace(/\s+/g,' ').slice(0,250)}),500)},300)},500)},800));});
console.log(JSON.stringify(sp));assert.equal(sp.act,'scr-speaker');assert.equal(sp.act2,'scr-mosque');assert(/Kajian mendatang \([1-9]/.test(sp.t));ok('profil ustadz & masjid');

await p.evaluate(()=>openSpeaker(DB.kajian.find(isUpcomingKajian).speaker_id));await p.waitForTimeout(500);
// follow as guest -> login
await p.evaluate(()=>document.querySelector('#speaker-content button').click());await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>document.querySelector('.screen.active').id),'scr-login');ok('ikuti tanpa login diarahkan ke login');
// mosque card click
const mc=await p.evaluate(()=>{goScreen('mosques');document.querySelector('.ik-mqcard').click();return document.querySelector('.screen.active').id});assert.equal(mc,'scr-mosque');ok('kartu masjid bisa dibuka');
// 4 recurring
const rc=await p.evaluate(()=>{const base=DB.kajian[0];const r={...base,id:'kRUTIN',date:'2026-11-02',time:'19:30',recurrence:'weekly',status:'approved'};const r2={...base,id:'kRUTIN2',date:'2026-11-02',time:'19:30',recurrence:'weekly',recurrence_until:'2026-11-30',status:'approved'};DB.kajian=DB.kajian.concat([r,r2]);
 const k=DB.kajian.find(x=>x.id==='kRUTIN'),k2=DB.kajian.find(x=>x.id==='kRUTIN2');state.kajianWhen='rutin';goScreen('kajian');renderKajianList();const shown=[...document.querySelectorAll('#kajian-list .kcard')].length;state.kajianWhen='';
 return {date:k.date,day:new Date(k.date+'T12:00').getDay(),up:isUpcomingKajian(k),endedDate:k2.date,endedUp:isUpcomingKajian(k2),shown,ics:buildICSEvent(k)}});
console.log(JSON.stringify({...rc,ics:undefined}));assert(rc.up&&rc.day===1&&rc.date>='2026-12-19');assert(!rc.endedUp);assert(rc.shown>=1);assert(/RRULE:FREQ=WEEKLY/.test(rc.ics));assert(!/\\\\n/.test(rc.ics));ok('kajian rutin pekanan + RRULE, deskripsi ICS tanpa \\\\n');
assert.deepEqual(p.errs,[]);await b.contexts()[0].close();
// 5 deep links
for(const [path,exp] of [['?ustadz=','scr-speaker'],['?masjid=','scr-mosque'],['#/prayer','scr-prayer'],['#/kajian','scr-kajian']]){
 let q=path;if(path.endsWith('='))q+= path.includes('ustadz')?'s1773634690593':'m1';
 const pg=await boot(b,q);const act=await pg.evaluate(()=>document.querySelector('.screen.active').id);console.log(q,act);assert.equal(act,exp);assert.deepEqual(pg.errs,[]);await b.contexts()[0].close();}
ok('tautan langsung ustadz/masjid/#route');
await b.close();console.log('SEMUA LULUS');})().catch(e=>{console.error('GAGAL',e);process.exit(1)});
