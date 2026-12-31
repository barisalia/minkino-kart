import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {durum,aksamOl,bakimOdulu,donat,usumeIhtimali,topluBesle,gunGelirleri,gunuBitir} from '../pati-yeni/ilerleme.js';
const key='pati-yeni-ilerleme-v1';let raw;
globalThis.localStorage={getItem:()=>raw,setItem:(_,s)=>raw=s};
const seed={gun:7,para:100,canta:{biskuvi:2},hayvanlar:{kopek:{acGun:3},kedi:{hastaGun:7},beta:{}}};
raw=JSON.stringify(seed);
assert.equal((await topluBesle(7)).ids.length,3);
assert.equal((await topluBesle(7)).ok,false);assert.equal(durum().canta.biskuvi,2);
await donat('kopek','fular',14);await donat('kopek','yuva',24);
assert.equal(gunGelirleri(durum()).find(r=>r.id==='kopek').gelir,0);
await aksamOl(7);await bakimOdulu('kopek','uyku',3);
const saved=durum();assert.equal(saved.para,62);
assert.ok(usumeIhtimali(saved.hayvanlar.kopek,'kopek')<usumeIhtimali({},'kopek'));
assert.equal(gunGelirleri(saved).find(r=>r.id==='kedi').gelir,0);
const bonus=gunGelirleri(saved).find(r=>r.id==='kopek').gelir;
saved.hayvanlar.kopek.yatak='';saved.hayvanlar.kopek.kiyafet='';
assert.ok(bonus>gunGelirleri(saved).find(r=>r.id==='kopek').gelir);
const random=Math.random;
Math.random=()=>.035;await gunuBitir(7);Math.random=random;
assert.equal(durum().hayvanlar.beta.hastaGun,8);assert.equal(durum().hayvanlar.kopek.hastaGun,0);
assert.ok((await topluBesle(8)).ok);
raw=JSON.stringify({gun:3,sonSofra:1,para:9,canta:{biskuvi:1,'pul-yem':1},hayvanlar:{kopek:{},beta:{},kedi:{},hamster:{gun:3,bakimlar:['uyku']}}});
assert.equal((await topluBesle(3,true)).ok,false);
assert.deepEqual((await topluBesle(3,false)).ids.sort(),['beta','kopek']);
assert.equal(durum().para,9);assert.equal(durum().canta.biskuvi||0,0);
assert.equal((await topluBesle(3,false)).ok,false);
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});const page=await browser.newPage({viewport:{width:844,height:390},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
const tap=(act,k)=>page.locator('[data-act="'+act+'"]'+(k?'[data-key="'+k+'"]':'')).first().click();
try{
 await page.goto((process.env.PATI_TEST_URL||'http://127.0.0.1:5194')+'/pati/index.html');
 await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,seed]);await page.reload();
 await tap('toplu-besle');await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).sonSofra===1,key);await page.reload();assert.ok(await page.locator('.haftalik-sofra').isDisabled());
 await tap('magaza');await tap('raf-tab','donanim');await tap('prova','fular');await tap('donat','fular');await tap('donat','yuva');
 await page.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())));
 await page.screenshot({path:'tests/screens/pati-yeni/giysi-ve-yuva.png'});
 await tap('raf-tab','hayvan');await tap('aile','kedi');await tap('cesit-geri');
 assert.deepEqual(await page.locator('.cesit-sec').evaluateAll(es=>es.map(e=>e.dataset.metal)),['Bronz','Gümüş','Altın']);
 await tap('cesit-geri');assert.equal(await page.locator('.cesit-sec:not([data-metal=""])').count(),0);await tap('nadir');
 await page.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())));
 await page.screenshot({path:'tests/screens/pati-yeni/ay-isigi-vitrini.png'});
 await tap('back');await tap('pet','kopek');assert.equal(await page.locator('.giyili-fular,.oda-yuvasi').count(),2);
 await tap('back');await page.clock.setSystemTime(new Date(Date.now()+181000));await page.locator('#pati[data-vakit=gece]').waitFor();await tap('gece');
 // Gün ancak üç dost da yatınca biter; ay düğmesi sırayla uyanık olanın odasını açar.
 for(let i=0;i<3;i++){await page.locator('.yatak').click();await page.locator('.hareket-uyu').waitFor();await tap('gece');}
 assert.match(await page.locator('.gelir-listesi').innerText(),/Hasta.*0 jeton/s);
 assert.deepEqual(errors,[]);console.log('Ortak mağaza, final vitrini, haftalık yemek, giyim, yuva, üşüme ve hasta gelirleri geçti.');
}finally{await browser.close();}
