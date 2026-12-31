import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

// Sevme oyunu: her dostun sevdiği yer, gıdıklandığı yer ve burnu başka karşılık verir; öğrenilen kalpler kalır.
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
const key='pati-yeni-ilerleme-v1';
const url=(process.env.PATI_TEST_URL||'http://127.0.0.1:5194')+'/pati/index.html';
const turler=['kopek','kedi','tavsan','hamster','kus','civciv','ordek','kirpi','kaplumbaga','geko','balik','beta'];
const errors=[],sureler={};
try{
 const parca=Number(process.env.PARCA||0),liste=parca?turler.slice((parca-1)*6,parca*6):turler;
 await Promise.all([0,1,2].map(async kol=>{
  const page=await browser.newPage({viewport:kol%2?{width:844,height:390}:{width:1180,height:820}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  await page.goto(url);
  for(const id of liste.filter((_,i)=>i%3===kol)){
   await page.evaluate(([k,id])=>localStorage.setItem(k,JSON.stringify({gun:1,sabah:Date.now(),para:200,hayvanlar:{[id]:{}}})),[key,id]);
   await page.reload();await page.locator('.hayvana-git').first().click({force:true});
   const dost=page.locator('.buyuk.oksanabilir');await dost.waitFor();
   const dolu=()=>page.locator('.tanima .dolu').count();
   const bosta=()=>page.waitForFunction(()=>!document.querySelector('.buyuk.oksaniyor'),null,{timeout:15000});
   assert.equal(await dolu(),0,id);
   const once=await dost.boundingBox();
   // Klavye sırası: sevdiği yer, gıdık, gıdık, burun, öteki yer.
   await dost.press('Enter');await page.waitForFunction(()=>document.querySelectorAll('.tanima .dolu').length===1);
   await dost.press('Enter');
   // Şaka iki saniyeyi (saklanan tavşan üçü) geçmez; çizim hiç esnemez ve dönmez.
   const olcu=await page.evaluate(()=>new Promise(bitti=>{
    const g=document.querySelector('.buyuk'),kotu=new Set();let poz=false;
    g.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));const t=performance.now();
    (function bak(){
     poz||=g.classList.contains('sakada');
     for(const el of [g,...g.querySelectorAll('.kafa-grup,.kukla-ic>.yuz')]){const m=/rotate|scale\(|skew/.exec(el.style.transform)||(el.style.rotate||el.style.scale);if(m)kotu.add(String(m));}
     if(g.classList.contains('oksaniyor')&&performance.now()-t<9000)requestAnimationFrame(bak);else bitti({ms:Math.round(performance.now()-t),poz,kotu:[...kotu]});
    })();
   }));
   assert.deepEqual(olcu.kotu,[],id+' çizimi büküldü');assert.ok(olcu.ms<(id==='tavsan'?3300:2200),id+' şakası '+olcu.ms+' ms');sureler[id]=olcu.ms;
   assert.equal(olcu.poz,['kus','kirpi'].includes(id),id+' şaka pozu');
   await page.waitForFunction(()=>document.querySelectorAll('.tanima .dolu').length===2);await bosta();
   await dost.press('Enter');await page.waitForFunction(()=>document.querySelectorAll('.tanima .dolu').length===3);
   await page.locator('.tanima.tamam').waitFor();await page.waitForTimeout(900);await bosta();
   const sonra=await dost.boundingBox();
   assert.ok(Math.abs(once.x-sonra.x)<2&&Math.abs(once.y-sonra.y)<2,id+' yerine dönmedi');
   assert.equal(await page.locator('.yatti,.sakada,.dev-kabarcik').count(),0,id+' artık bıraktı');
   const kayit=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.deepEqual([...kayit.hayvanlar[id].taninan].sort(),['burun','gidik','sevdigi'],id);
   assert.deepEqual(kayit.hayvanlar[id].bakimlar,['oksama'],id+' okşaması günlük bakıma yazılmadı');
   // Tanıdık dost odaya girince karşılar, kalpleri durur.
   await page.reload();await page.locator('.hayvana-git').first().click({force:true});
   await page.locator('.buyuk.oksaniyor').waitFor();assert.equal(await dolu(),3,id);await bosta();
  }
  await page.close();
 }));
 // Hareketi azaltılmış cihazda gösteri yok, yalnız yüz ve kalp var.
 const az=await browser.newPage({viewport:{width:844,height:390},reducedMotion:'reduce'});
 await az.goto(url);await az.evaluate(k=>localStorage.setItem(k,JSON.stringify({gun:1,sabah:Date.now(),para:200,hayvanlar:{kedi:{}}})),key);
 await az.reload();await az.locator('.hayvana-git').first().click({force:true});await az.locator('.buyuk.oksanabilir').press('Enter');
 await az.waitForFunction(()=>document.querySelectorAll('.tanima .dolu').length===1);
 // Gece dost şakasının ortasında bile yatağına çekilebilir.
 const gece=await browser.newPage({viewport:{width:844,height:390}});
 await gece.goto(url);await gece.evaluate(k=>localStorage.setItem(k,JSON.stringify({gun:1,sabah:Date.now()-200000,para:200,hayvanlar:{tavsan:{}}})),key);
 await gece.reload();await gece.locator('.hayvana-git').first().click({force:true});await gece.locator('.buyuk.oksanabilir').waitFor();
 const y=await gece.locator('.buyuk img.yuz').first().boundingBox(),t=await gece.locator('.yatak').boundingBox();
 await gece.mouse.move(y.x+y.width*.5,y.y+y.height*.2);await gece.mouse.down();
 for(let i=0;i<14;i++){await gece.mouse.move(y.x+y.width*(.5+.3*(i%2)),y.y+y.height*.22);await gece.waitForTimeout(40);}
 await gece.locator('.buyuk.oksaniyor').waitFor();
 await gece.mouse.move(t.x+t.width/2,t.y+t.height/2,{steps:8});await gece.mouse.up();
 await gece.locator('.hareket-uyu .uyku-tavsan').waitFor();
 // Uyuyan dost sevilince uyanmaz, kalbi uçar.
 const uyuyan=await gece.locator('.buyuk .cizili-uyku').boundingBox();
 await gece.mouse.click(uyuyan.x+uyuyan.width/2,uyuyan.y+uyuyan.height*.6);
 await gece.locator('.sevme-kalbi').first().waitFor({state:'attached'});assert.equal(await gece.locator('.hareket-uyu .uyku-tavsan').count(),1);
 // Tablette bahçe yatağı dostun dokunma alanına girer; gece yine tek dokunuşla yatırır.
 // Saklanan tavşanın yalnız kulakları görünür; kulağına dokununca hemen fırlar, tek başına bırakılınca kendisi çıkar.
 for(const id of ['tavsan','tavsan-2','tavsan-3','tavsan-4','tavsan-5','tavsan-6']){
  const t=await browser.newPage({viewport:id==='tavsan'?{width:844,height:390}:{width:1180,height:820}});
  await t.goto(url);await t.evaluate(([k,id])=>localStorage.setItem(k,JSON.stringify({gun:1,para:200,hayvanlar:{[id]:{}}})),[key,id]);
  await t.reload();await t.locator('.hayvana-git').first().click({force:true});const d=t.locator('.buyuk.oksanabilir');await d.waitFor();
  for(let i=0;i<3;i++)await d.press('Enter');
  await t.locator('.kulagi-gorunur').waitFor();await t.waitForTimeout(330);
  const g=await t.evaluate(()=>{const r=[...document.querySelectorAll('.buyuk .yuz,.buyuk .beden')].map(e=>e.getBoundingClientRect()).filter(r=>r.width),ust=Math.min(...r.map(r=>r.top)),boy=Math.max(...r.map(r=>r.bottom))-ust,raf=document.querySelector('.bakim-sahne').getBoundingClientRect().bottom+22,x=r[0].left+r[0].width*.5,y=(ust+raf)/2;return {oran:(raf-ust)/boy,x,y,ust:!!document.elementFromPoint(x,y)?.closest('.buyuk')};});
  assert.ok(g.oran>.08&&g.oran<.31,id+' saklanınca %'+Math.round(g.oran*100)+' görünüyor');assert.ok(g.ust,id+' kulağına basılamıyor');
  const an=Date.now();await t.mouse.click(g.x,g.y);await t.waitForFunction(()=>!document.querySelector('.kulagi-gorunur'),null,{timeout:400});
  await t.waitForFunction(()=>!document.querySelector('.buyuk.oksaniyor'),null,{timeout:1500});assert.ok(Date.now()-an<1600,id+' geç fırladı');
  assert.equal(await t.locator('.saklanir').count(),0);await t.close();
 }
 await gece.setViewportSize({width:1180,height:820});await gece.evaluate(k=>localStorage.setItem(k,JSON.stringify({gun:1,sabah:Date.now()-200000,para:200,hayvanlar:{ordek:{}}})),key);
 await gece.reload();await gece.locator('.hayvana-git').first().click({force:true});await gece.locator('.buyuk.oksanabilir').waitFor();
 const yt=await gece.locator('.yatak').boundingBox();await gece.mouse.click(yt.x+yt.width*.6,yt.y+yt.height*.6);await gece.locator('.hareket-uyu .uyku-ordek').waitFor();
 await gece.close();await az.close();
 // Yirmi saniye rastgele basan, aynı anda iki parmakla sürükleyen çocuk oyunu kilitleyemez.
 const kosullar=(process.env.FIRTINA||'kopek,kedi,tavsan').split(',');
 await Promise.all(kosullar.map(async(id,no)=>{
  const ctx=await browser.newContext({viewport:no%2?{width:844,height:390}:{width:1180,height:820},hasTouch:true}),page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
  page.on('pageerror',e=>errors.push(id+' '+e.message));
  const ac=async()=>{await page.goto(url);await page.evaluate(([k,id])=>localStorage.setItem(k,JSON.stringify({gun:1,sabah:Date.now(),para:200,hayvanlar:{[id]:{}}})),[key,id]);await page.reload();await page.locator('.hayvana-git').first().click({force:true});await page.locator('.buyuk.oksanabilir').waitFor();};
  let tohum=7+no*13;const r=()=>(tohum=(tohum*48271)%2147483647)/2147483647;
  const firtina=async(alan,ms)=>{
   const son=Date.now()+ms,n=()=>({x:alan.x+r()*alan.width,y:alan.y+r()*alan.height});
   const yolla=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   while(Date.now()<son){
    const a={...n(),id:0},b={...n(),id:1},iki=r()<.45;
    await yolla('touchStart',[a]);if(iki)await yolla('touchStart',[a,b]);
    for(let i=0,k=Math.floor(r()*7);i<k;i++){a.x+=(r()-.5)*70;a.y+=(r()-.5)*50;b.x+=(r()-.5)*70;await yolla('touchMove',iki?[a,b]:[a]);await page.waitForTimeout(16);}
    if(iki&&r()<.5)await yolla('touchEnd',[b]);
    await yolla(r()<.12?'touchCancel':'touchEnd',[]);await page.waitForTimeout(r()*90);
   }
  };
  const govde=page.locator('.buyuk.oksanabilir');
  await ac();const g=await govde.boundingBox(),kalpler=()=>page.locator('.tanima .dolu').count();
  let enCok=0;const izle=setInterval(()=>void kalpler().then(k=>{if(k<enCok)errors.push(id+' kalbi geri gitti');enCok=Math.max(enCok,k);}).catch(()=>{}),400);
  await firtina(g,20000);clearInterval(izle);
  await page.waitForFunction(()=>!document.querySelector('.buyuk.oksaniyor'),null,{timeout:12000});
  assert.equal(await govde.count(),1,id+' ekrandan çıktı: '+await page.locator('.cerceve').getAttribute('class')+' '+(await page.locator('.cerceve').innerText()).slice(0,80));
  assert.equal(await page.locator('.yatti,.dev-kabarcik,.saklanir').count(),0,id+' yarım kaldı');
  const bitis=await govde.boundingBox();assert.ok(Math.abs(bitis.x-g.x)<2&&Math.abs(bitis.y-g.y)<g.height*.09,id+' yerinden kaydı '+JSON.stringify([g,bitis,await govde.getAttribute('style'),await govde.getAttribute('class'),await page.evaluate(()=>[visualViewport.scale,visualViewport.offsetLeft,visualViewport.offsetTop,scrollX,scrollY,...[...document.querySelectorAll('*')].filter(e=>e.scrollLeft||e.scrollTop).map(e=>e.tagName+'.'+e.className+' '+e.scrollLeft+','+e.scrollTop)])]));
  await govde.press('Enter');await page.waitForFunction(()=>document.querySelector('.buyuk.oksaniyor'),null,{timeout:1500});
  // Bütün ekrana basılınca da uygulama yaşar: yeniden açmadan bir düğme çalışır.
  await firtina({x:0,y:0,width:page.viewportSize().width,height:page.viewportSize().height},8000);
  await page.waitForTimeout(600);assert.ok(await page.locator('.cerceve button:visible').count()>0,id+' ekranı boş kaldı');
  await ctx.close();
 }));
 console.log('şaka süreleri (ms):',JSON.stringify(sureler));
 assert.deepEqual(errors,[]);
 console.log(liste.length+' dostta sevme, gıdık, hapşırık, tanışma kalpleri, yerine dönme, karşılama ve gece yatağa çekme doğrulandı.');
}finally{await browser.close();}
