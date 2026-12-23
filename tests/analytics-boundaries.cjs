const test=require('node:test'),assert=require('node:assert/strict'),{createCollector,summarize,encode,flatten,terms}=require('../analytics-core.js');
test('bounded queue, idle sessions, identity reset and withdrawal',()=>{let time=1,n=0;const c=createCollector({now:()=>time,id:()=>String(++n)});c.configure({uid:'a',consent:true});for(let i=0;i<90;i++)c.track({kind:'pageview',target:'p'+i});assert.equal(c.size(),60);const first=c.take()[0].session;time+=1800000;c.track({kind:'pageview',target:'home'});assert.notEqual(c.take()[0].session,first);c.track({kind:'pageview',target:'home'});c.configure({uid:'b',consent:true});assert.equal(c.size(),0);c.track({kind:'pageview',target:'home'});c.configure({uid:'b',consent:false});assert.equal(c.size(),0);});
test('WIB midnight windows, top content, action counts, no identity export',()=>{const now=Date.parse('2026-10-11T17:01Z'),event={uid:'secret-user',session:'secret-session',kind:'kajian',target:'k1',count:3,clientTime:now};const r=summarize([event,{...event,kind:'bookmark',count:2},{...event,kind:'pageview',clientTime:now-120000}],{now});assert.equal(r.today.date,'2026-10-12');assert.equal(r.today.pageviews,0);assert.equal(r.today.visitors,1);assert.equal(r.actions.bookmark,2);assert.equal(r.top[0].count,3);assert.ok(!JSON.stringify(r).includes('secret'));});
const DAY=86400000,NOW=Date.parse('2026-12-20T05:00Z'),HARI=Math.floor((NOW+7*3600000)/DAY);
const V=(v,ev,x={})=>({v,s:'s'+v,t:NOW-1000,fd:HARI,dev:'android',br:'chrome',pwa:false,login:false,src:'',ev,q:'',...x});
test('format kunjungan: bolak-balik utuh dan data rusak dibuang',()=>{
 const items=[{kind:'pageview',target:'quran-read',count:3},{kind:'kajian',target:'Ab_-9',count:1}];
 assert.equal(encode(items),'pageview:quran-read=3,kajian:Ab_-9=1');
 assert.deepEqual(flatten([V('a',encode(items))]).map(e=>[e.kind,e.target,e.count,e.uid]),[['pageview','quran-read',3,'d:a'],['kajian','Ab_-9',1,'d:a']]);
 assert.equal(flatten([null,{},V('a','<b>:x=1,rusak,pageview:a b=1'),{...V('a','pageview:a=1'),t:'x'}]).length,0);
});
test('perjalanan pengunjung, hambatan, sumber, dan kembali lagi',()=>{
 const ev=flatten([
  V('a','pageview:home=2,kajian:k1=1,izin:gps-ditolak=1,fitur:hadir=1',{login:true,src:'ig-bio',br:'inapp'}),
  V('b','pasang:buka=1,pasang:klik=1,install:android=1',{src:'ig-bio'}),
  V('c','pageview:home=1',{dev:'ios',pwa:true,fd:HARI-8}),
  V('d','pageview:home=1',{t:NOW-9*DAY,fd:HARI-9})]);
 const r=summarize(ev,{now:NOW,days:30}),f=Object.fromEntries(r.funnel.map(x=>[x.nama,x.orang]));
 assert.equal(r.orang,4);assert.equal(f['Membuka detail kajian'],1);assert.equal(f['Masuk (login)'],1);assert.equal(f['Memasang aplikasi'],2);assert.equal(f['Mencatat hadir'],1);
 assert.deepEqual(r.pasang,{buka:1,klik:1,jadi:1});assert.equal(r.hambatan.gpsTolak,1);assert.equal(r.hambatan.gpsTolakLanjut,1);assert.equal(r.hambatan.inapp,1);
 assert.deepEqual(r.source[0],{target:'ig-bio',count:2,login:1,pasang:1});
 assert.deepEqual(r.kembali.map(k=>[k.hari,k.kembali,k.dari]),[[1,1,2],[7,1,2],[30,0,0]]);
 assert.equal(summarize(ev,{now:NOW,days:7}).orang,3);assert.equal(summarize(ev,{now:NOW,days:30,dev:'ios'}).orang,1);
});
test('kata tanpa hasil dihitung per orang dan ikut penyaring',()=>{
 const v=[V('a','cari:kosong=1',{q:'fiqih wanita|parenting'}),V('b','cari:kosong=1',{q:'parenting',dev:'ios'}),V('a','cari:kosong=1',{q:'parenting'}),V('z','cari:kosong=1',{q:'lama',t:NOW-20*DAY})];
 assert.deepEqual(terms(v,{now:NOW,days:7}),[{kata:'parenting',orang:2},{kata:'fiqih wanita',orang:1}]);
 assert.deepEqual(terms(v,{now:NOW,days:30,dev:'ios'}),[{kata:'parenting',orang:1}]);
});
