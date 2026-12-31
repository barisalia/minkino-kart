import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
const page=await browser.newPage({viewport:{width:844,height:390}});
const key='pati-yeni-ilerleme-v1';
const url=(process.env.PATI_TEST_URL||'http://127.0.0.1:5194')+'/pati/index.html';
const tap=(act,id)=>page.locator('[data-act="'+act+'"]'+(id?'[data-key="'+id+'"]':'')).first().click();
const snapshot=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
try{
 await page.goto(url);
 await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({gun:1,para:200,hayvanlar:{kopek:{yuva:true},kedi:{},beta:{}}})),key);
 await page.reload();
 await tap('magaza');await tap('raf-tab','donanim');
 assert.equal(await page.locator('[data-act=donat][data-key=yuva]').getAttribute('aria-pressed'),'true');
 await tap('donat','kayik');await tap('prova','fular');await tap('donat','fular');await tap('donat','yuva');await tap('donat','kayik');
 // Kayık 32, fular 14; sahip olunan yuvaya dönmek ücretsiz.
 assert.equal((await snapshot()).para,154);
 await tap('back');await tap('pet','kopek');
 const bed=page.locator('.yatak');
 assert.match(await bed.locator('img').getAttribute('src'),/kayik/);
 assert.ok(await bed.isDisabled());await page.clock.setSystemTime(new Date(Date.now()+181000));await page.locator('#pati[data-vakit=gece]').waitFor();
 await page.locator('.oksanabilir').dragTo(bed);
 await page.locator('.yeni-uyku .cizili-uyku.findik').waitFor();
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.uyku-karesi:nth-child(4)')).opacity==='1');
 await page.screenshot({path:'tests/screens/pati-yeni/kayikta-findik.png'});
 await page.locator('.siradaki-pati').click();
 // Kedi topa dokununca yakalar; tek atış oyunu tamamlar.
 await tap('use','oyun');await page.locator('.elde-oyuncak').click();
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).defter.kedi?.oyun===10,key);
 await tap('drawer');await page.waitForSelector('.oksanabilir');
 await page.locator('.yatak').click();await page.locator('.yeni-uyku .tekir').waitFor();
 await page.reload();await tap('pet','kedi');
 assert.equal(await page.locator('.yeni-uyku').count(),0);
 // Uyanık dost kaldıysa ay düğmesi günü bitirmez, önce onun odasını açar.
 await tap('gece');await page.locator('.bakim-sahne.ortam-golet').waitFor();
 await page.locator('.yatak').click();await page.locator('.hareket-uyu').waitFor();
 await tap('gece');const once=(await snapshot()).para;
 await tap('uyu');await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).gun===2,key);
 assert.ok(!(await snapshot()).hayvanlar.kopek.bakimlar.includes('uyku'));
 assert.equal(await page.locator('#pati').getAttribute('data-vakit'),'gunduz');
 assert.ok((await snapshot()).para>once);assert.deepEqual(errors,[]);
 console.log('Eski yuva, ücretsiz yeniden takma, çizimli uyku, sıradaki hayvan, top oyunu, uyanık dost ve gün sonu doğrulandı.');
}finally{await browser.close();}
