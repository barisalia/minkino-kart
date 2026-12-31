import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';

const browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
const page=await browser.newPage({viewport:{width:844,height:390},reducedMotion:'reduce',hasTouch:true});
page.setDefaultTimeout(7000);
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
const key='pati-yeni-ilerleme-v1';
const url=(process.env.PATI_TEST_URL||'http://127.0.0.1:5182')+'/pati/';
const control=(act,id)=>page.locator('[data-act="'+act+'"]'+(id?'[data-key="'+id+'"]':'')).first();
const click=(act,id)=>control(act,id).tap();
const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const until=(test,arg)=>page.waitForFunction(([k,t,a])=>new Function('d','a','return '+t)(JSON.parse(localStorage.getItem(k)),a),[key,test,arg]);
async function snap(name){
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
 await page.screenshot({path:'tests/screens/pati-yeni/'+name+'.png'});
}
async function showroom(){await page.goto(url);await page.locator('.alan').waitFor();}
async function setSave(data){await page.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify({sabah:Date.now(),...d})),[key,data]);await showroom();}
async function openShop(tab){await click('magaza');await click('raf-tab',tab);}
/** Oklarla odaları gezer; ok yalnız hayvanı olan odaya götürür. */
async function room(name){
 for(let i=0;i<4&&!await page.locator('.alan-'+name).count();i++)await page.locator('.harita-ok').last().tap();
 await page.locator('.alan-'+name).waitFor();
}
async function visit(id,name){await showroom();await room(name);await click('pet',id);await page.locator('.bakim-sahne').waitFor();}
async function buy(family,id,price){
 const before=(await saved()).para;
 await showroom();await openShop('hayvan');await click('aile',family);await click('incele',id);await click('satin-al',id);
 await page.locator('.bakim-sahne').waitFor();
 assert.equal((await saved()).para,before-price);
 assert.ok((await saved()).hayvanlar[id]);
}
/** Gece olur, ay düğmesi uyanık dostları sırayla açar, herkes yatınca gün sonu kartı gelir. */
async function sleepAll(){
 await page.evaluate(k=>{const d=JSON.parse(localStorage.getItem(k));d.sabah=Date.now()-181000;localStorage.setItem(k,JSON.stringify(d));},key);
 await showroom();await page.locator('#pati[data-vakit=gece]').waitFor();await click('gece');
 for(let i=0;i<9&&!await page.locator('.gelir-listesi').count();i++){
  await control('yatir').tap();await page.locator('.hareket-uyu').waitFor();await click('gece');
 }
 await page.locator('.gelir-listesi').waitFor();
}
/** Kartta yazan gelir cüzdana aynen girer. */
async function endDay(){
 const {gun,para}=await saved();
 await sleepAll();
 const gelir=Number((await control('uyu').innerText()).match(/\+(\d+)/)[1]);
 await click('uyu');await until('d.gun===a',gun+1);
 assert.equal((await saved()).para,para+gelir);
 return gelir;
}
await page.addInitScript(()=>{Math.random=()=>.65;});
try{
 await mkdir('tests/screens/pati-yeni',{recursive:true});
 await showroom();
 assert.equal(await control('pet','kopek').count(),1);
 assert.equal(await page.locator('.harita-ok').count(),0,'Boş odaya ok çıkmaz');
 await openShop('hayvan');
 for(const aile of ['beta','kopek'])assert.equal(await control('aile',aile).count(),1);
 await click('back');
 // Su verilir verilmez odadan çıkılsa da puan kayda geçer.
 await click('pet','kopek');await click('use','su');await click('give');await click('back');
 await until('d.defter.kopek?.su===5');
 assert.ok(await endDay()>=10,'Su 5 + uyku 5');

 await setSave({para:240,gun:1,canta:{biskuvi:3,'pul-yem':1},hayvanlar:{kopek:{gun:1,bakimlar:['su'],kurdele:true},kedi:{gun:1,bakimlar:[]}},defter:{kopek:{su:5}}});
 assert.equal(await page.locator('.sergi-yeri').count(),2);
 await buy('kedi','kedi-2',40);
 await buy('balik','balik-3',50);
 await buy('beta','beta',36);
 await showroom();
 assert.equal(await control('pet','balik-3').count(),0);
 await room('golet');
 assert.equal(await control('pet','kopek').count(),0);
 await control('pet','balik-3').waitFor();await control('pet','beta').waitFor();
 await snap('akvaryum');
 await click('pet','beta');
 assert.equal(await control('use','su').count(),0);
 await click('use','mama');
 const fishWish=await page.locator('[data-istek]').getAttribute('data-istek');
 await page.locator('[data-food="pul-yem"]').tap();await click('give');
 await until("d.hayvanlar.beta.bakimlar.includes('mama')");
 assert.equal((await saved()).canta['pul-yem'],0);
 const fishFood=fishWish==='pul-yem'?10:5;

 await showroom();await snap('showroom');
 await openShop('hayvan');await click('aile','kedi');
 assert.equal(await page.locator('.cesit-sec').count(),4,'Telefonda bir rafta dört çeşit');
 await click('cesit-ileri');await control('incele','kedi-6').waitFor();await click('cesit-geri');
 await snap('showroom-cesitler');await click('back');
 await click('kart','kedi-2');assert.ok(await control('sat-onay','kedi-2').isDisabled());await click('vazgec');
 await click('pet','kedi-2');await click('use','su');await click('give');
 await until("d.hayvanlar['kedi-2'].bakimlar.includes('su')");

 await sleepAll();
 const before=await saved();
 assert.equal(before.para,240-40-50-36,'Bakımlar tamamlandığı anda bakiyeyi değiştirmemeli');
 assert.deepEqual(before.defter.kopek,{su:5,uyku:5});
 assert.deepEqual(before.defter.kedi,{uyku:5});
 assert.deepEqual(before.defter['kedi-2'],{su:5,uyku:5});
 assert.deepEqual(before.defter.beta,{mama:fishFood,uyku:5});
 assert.equal(await page.locator('.gelir-listesi li').count(),5);
 await snap('showroom-gece');
 const total=Number((await control('uyu').innerText()).match(/\+(\d+)/)[1]);
 await click('uyu');await until('d.gun===2');
 const end=await saved();
 assert.equal(end.para,before.para+total,'Kartta yazan gelir cüzdana aynen girer');
 assert.deepEqual(end.defter,{});assert.equal(end.canta.biskuvi,3);assert.ok(end.hayvanlar.kopek.kurdele);
 assert.equal(end.hayvanlar['kedi-2'].bakimlar.length,0);

 await showroom();
 await click('kart','kedi-2');await click('sat-onay','kedi-2');await click('vazgec');
 assert.ok((await saved()).hayvanlar['kedi-2']);
 await click('kart','kedi-2');await click('sat-onay','kedi-2');await click('sat','kedi-2');
 await until("!d.hayvanlar['kedi-2']");
 assert.equal((await saved()).para,end.para+32);
 await showroom();assert.equal(await control('pet','kedi-2').count(),0);
 assert.ok((await saved()).hayvanlar.kedi);
 await room('golet');await click('kart','beta');await click('sat-onay','beta');await click('sat','beta');
 await until('!d.hayvanlar.beta');await page.locator('.sayfa-akvaryum').waitFor();
 assert.ok((await saved()).hayvanlar['balik-3']);

 // Kalabalık evde kart düğmesi yataklara binmesin diye gizlenir; aynı kart mağazadan açılır.
 const crowd=['kopek','kopek-2','kopek-3','kedi','kedi-2'];
 await setSave({gun:2,para:5,canta:{},hayvanlar:Object.fromEntries(crowd.map(id=>[id,{}]))});
 assert.equal(await page.locator('.sergi-isim:visible').count(),0);
 await openShop('hayvan');await click('aile','kedi');await click('kart','kedi-2');await control('sat-onay','kedi-2').waitFor();

 // Son hayvan da gitse boş koleksiyon yeniden yüklemeye dayanır, ilk dost ücretsiz gelir.
 await setSave({gun:4,para:0,canta:{},hayvanlar:{}});
 assert.equal(await page.locator('.sergi-yeri').count(),0);
 await openShop('hayvan');await click('incele','kopek');await click('satin-al','kopek');
 await page.locator('.bakim-sahne').waitFor();
 assert.equal((await saved()).para,0);assert.ok((await saved()).hayvanlar.kopek);

 // Aç günler oyun günüyle sayılır; son gün yiyen kurtulur, yemeyen hastalanır.
 await setSave({gun:1,para:17,canta:{biskuvi:1},hayvanlar:{kopek:{acGun:3,kirGun:2,susuzGun:2},hamster:{acGun:3}}});
 await click('pet','kopek');await page.locator('.buyuk.karni-gurulduyor.kirli-tuy.susadi').waitFor();
 await snap('ac-ve-kirli');
 await click('use','mama');await page.locator('[data-food=biskuvi]').tap();await click('give');
 await until('d.hayvanlar.kopek.acGun===0');
 await endDay();
 assert.equal((await saved()).hayvanlar.hamster.hastaGun,2);
 // Şurup tek kullanımlık: biri çantadan, öbürü doğrudan araç rafından.
 await showroom();await openShop('esya');
 const old=(await saved()).para;await click('urun-al','ilac');await until('d.canta.ilac===1');
 await visit('hamster','ev');await click('tedavi');await until('d.hayvanlar.hamster.hastaGun===0');
 assert.equal((await saved()).para,old-3);assert.equal((await saved()).canta.ilac||0,0);
 await page.evaluate(k=>{const d=JSON.parse(localStorage.getItem(k));d.hayvanlar.kopek.hastaGun=d.gun;localStorage.setItem(k,JSON.stringify(d));},key);
 await visit('kopek','ev');await click('tedavi');await until('!d.hayvanlar.kopek.hastaGun');
 assert.equal((await saved()).para,old-6);
 assert.deepEqual(errors,[]);
 console.log('Odalar arası oklar, ayrı çeşitler, bakım, satış onayı, herkes yatınca gün sonu, kalabalık ev, boş ev ve şurup doğrulandı.');
}finally{await browser.close();}
