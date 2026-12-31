import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

// İki dost yan yana: çocuk birini öbürüne götürür, oyun ikiliye göre değişir, sonunda ikisi yerine döner.
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
const key='pati-yeni-ilerleme-v1';
const url=(process.env.PATI_TEST_URL||'http://127.0.0.1:5194')+'/pati/index.html';
const odasi={kopek:'ev',kedi:'ev',hamster:'ev',tavsan:'bahce',kus:'bahce',civciv:'bahce',ordek:'bahce',kirpi:'bahce',kaplumbaga:'teraryum',geko:'teraryum',balik:'golet',beta:'golet'};
const errors=[],sureler={},parca=Number(process.env.PARCA||0); // 1: ikililer, 2: kesintiler ve rastgele basma
try{
 const page=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon'))errors.push(m.text()+' '+m.location().url);});
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto(url);
 const ac=async(ids,{gece=false,el=false}={})=>{
  await page.evaluate(([k,ids,gece,el])=>{
   localStorage.setItem(k,JSON.stringify({gun:1,sabah:Date.now()-(gece?200000:0),para:200,hayvanlar:Object.fromEntries(ids.map(i=>[i,{}]))}));
   if(el)localStorage.removeItem('pati-yeni-ikili-oynandi');else localStorage.setItem('pati-yeni-ikili-oynandi','1');
  },[key,ids,gece,el]);
  await page.reload();await page.locator('.cerceve').waitFor();
  const oda=odasi[ids[0].split('-')[0]];
  for(let i=0;i<4&&!await page.locator('.alan-'+oda).count();i++){await page.locator('.harita-ok').last().click({force:true});await page.waitForTimeout(120);}
  await page.locator('.alan-'+oda).waitFor();await page.waitForTimeout(250);
 };
 const orta=async id=>{const k=await page.locator(`.hayvana-git[data-key="${id}"]`).boundingBox();return {x:k.x+k.width/2,y:k.y+k.height*.55};};
 const gotur=async(a,b)=>{const A=await orta(a),B=await orta(b);await page.mouse.move(A.x,A.y);await page.mouse.down();await page.mouse.move((A.x+B.x)/2,(A.y+B.y)/2,{steps:4});
  assert.equal(await page.locator('.elde-dost').count(),1);await page.mouse.move(B.x+15,B.y,{steps:4});assert.equal(await page.locator('.yakin-aday').count(),1);await page.mouse.up();};
 const yerler=()=>page.$$eval('.sergi-yeri',l=>l.map(e=>[e.querySelector('.hayvana-git').dataset.key,Math.round(parseFloat(e.style.left)),Math.round(parseFloat(e.style.top))].join()).sort().join(' '));
 const bitti=()=>page.waitForFunction(()=>document.querySelector('.alan-surusu')?.dataset.bitti&&!document.querySelector('.oyunda'),null,{timeout:15000});

 if(parca!==2)for(const boy of [{width:1180,height:820},{width:844,height:390}]){
  await page.setViewportSize(boy);
  for(const [a,b,ad] of [['ordek','civciv','civciv+ordek'],['tavsan','kirpi','kirpi+tavsan'],['kopek','kedi','kedi+kopek'],['hamster','kopek','hamster+kopek'],['geko','kaplumbaga','geko+kaplumbaga'],['kedi','kopek','kedi+kopek'],['kus','civciv','selam'],['balik','beta','balik+beta'],['kus','ordek','kus+ordek']]){
   await ac([a,b]);const once=await yerler();
   // Oyun sırasında hiçbir dost esnemez, ekrandan taşmaz.
   await page.evaluate(()=>{window.kotu=new Set();window.ilk=0;window.sure=0;window.kareSay=0;window.poz=false;const s=document.querySelector('.alan-surusu');(function k(t){
    if(s.dataset.ikili&&!s.dataset.bitti){window.ilk||=t;window.sure=t-window.ilk;window.kareSay++;window.poz||=!!s.querySelector('.sakada .saka-pozu');
     for(const e of s.querySelectorAll('.oyunda .sergi-hayvan')){const st=getComputedStyle(e);if(st.transform!=='none')window.kotu.add('bozuk '+st.transform);const v=st.scale.split(' ');if(v.some(x=>x!=='none'&&Math.abs(Math.abs(+x)-1)>.001))window.kotu.add('ölçek '+st.scale);
      const r=e.getBoundingClientRect();if(r.left<-r.width*.12||r.right>innerWidth+r.width*.12||r.bottom>innerHeight+4)window.kotu.add('taştı '+[r.left,r.right,r.bottom].map(Math.round));}}
    requestAnimationFrame(k);})(performance.now());});
   await gotur(a,b);await bitti();
   assert.equal(await page.locator('.sayfa-bakim').count(),0,'sürükleme odayı açtı');
   const o=await page.evaluate(()=>({ad:document.querySelector('.alan-surusu').dataset.ikili,sure:window.sure,poz:window.poz,kotu:[...window.kotu],kare:window.kareSay/(window.sure/1000),kalan:document.querySelectorAll('.ikili-top,.elde-dost,.oyun-adayi,.saka-pozu,.sakada').length}));
   // Uçan kuş ile top olan kirpi kendi çizimiyle görünür.
   assert.equal(o.poz,['kirpi+tavsan','kus+ordek'].includes(ad),ad+' pozu');
   assert.equal(o.ad,ad);assert.deepEqual(o.kotu,[],ad);assert.equal(o.kalan,0);assert.equal(await yerler(),once,ad+' yerine dönmedi');
   if(ad!=='selam')assert(o.sure>=3000&&o.sure<=5600,ad+' '+o.sure);
   assert(o.kare>=12,ad+' kare '+o.kare);sureler[`${a}>${b} ${boy.width}`]=Math.round(o.sure);
  }
 }
 if(parca!==1){
 // Parmakla da tutulur (fare ile değil, gerçek dokunma olayıyla).
 await page.setViewportSize({width:1180,height:820});await ac(['kopek','kedi']);
 {const c=await page.context().newCDPSession(page),A=await orta('kopek'),B=await orta('kedi'),g=(type,p)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:p});
  await g('touchStart',[{...A,id:0}]);for(let i=1;i<=10;i++){await g('touchMove',[{x:A.x+(B.x-A.x)*i/10,y:A.y+(B.y-A.y)*i/10,id:0}]);await page.waitForTimeout(16);}
  await g('touchEnd',[]);await bitti();assert.equal(await page.locator('.alan-surusu').getAttribute('data-ikili'),'kedi+kopek');}
 // Boşa bırakılan dost yerine döner; dokunuş yine bakım odasını açar.
 await page.setViewportSize({width:1180,height:820});
 await ac(['kopek','kedi']);const once=await yerler();const K=await orta('kopek');
 await page.mouse.move(K.x,K.y);await page.mouse.down();await page.mouse.move(1000,420,{steps:5});await page.mouse.up();
 await page.waitForFunction(()=>!document.querySelector('.oyunda'));assert.equal(await yerler(),once);assert.equal(await page.locator('.alan-surusu').getAttribute('data-ikili'),null);
 // Oyunun ortasında dokunulan dost bakım odasını açar; mama düğmesi ve oda oku çalışır.
 await gotur('kopek','kedi');await page.waitForTimeout(1500);const D=await orta('kopek');await page.mouse.click(D.x,D.y);await page.locator('.sayfa-bakim').waitFor();
 await ac(['kopek','kedi','tavsan']);await gotur('kopek','kedi');await page.waitForTimeout(1500);await page.locator('.harita-ok').last().click({force:true});await page.locator('.alan-bahce').waitFor();assert.equal(await page.locator('.ikili-top').count(),0);
 // Yarıda başka ikili: ilk oyun kesilir, yenisi başlar, hepsi yerine döner.
 await ac(['kopek','kedi','hamster']);const uc=await yerler();await gotur('kopek','kedi');await page.waitForTimeout(1600);await gotur('hamster','kopek');
 await bitti();assert.equal(await page.locator('.alan-surusu').getAttribute('data-ikili'),'hamster+kopek');assert.equal(await yerler(),uc);assert.equal(await page.locator('.ikili-top').count(),0);
 // Uyuyan dost ne götürülür ne uyandırılır.
 await page.evaluate(k=>{const d=JSON.parse(localStorage.getItem(k));d.hayvanlar.kedi.bakimlar=['uyku'];localStorage.setItem(k,JSON.stringify(d));},key);await page.reload();await page.locator('.alan-ev').waitFor();await page.waitForTimeout(300);
 if(await page.locator('[data-key=kedi] .hareket-uyu').count()){const U=await orta('kedi'),M=await orta('hamster');await page.mouse.move(U.x,U.y);await page.mouse.down();await page.mouse.move(M.x,M.y,{steps:5});assert.equal(await page.locator('.elde-dost').count(),0);await page.mouse.up();}
 else errors.push('uyuyan kedi kurulamadı');
 // Tek dostu olan çocukta el de parıltı da çıkmaz; sürükleyince bir şey bozulmaz.
 await ac(['kopek'],{el:true});await page.waitForTimeout(2200);assert.equal(await page.locator('.sevme-eli').count(),0);
 const T=await orta('kopek');await page.mouse.move(T.x,T.y);await page.mouse.down();await page.mouse.move(T.x+150,T.y,{steps:4});assert.equal(await page.locator('.elde-dost,.oyun-adayi').count(),0);await page.mouse.up();
 // İki dostta el yolu bir kez gösterir, dokununca çekilir.
 await ac(['kopek','kedi'],{el:true});await page.locator('.sevme-eli').waitFor({timeout:5000});await page.mouse.click(900,300);await page.waitForFunction(()=>!document.querySelector('.sevme-eli'));

 // Rastgele basan çocuk: iki parmakla 20 saniye.
 for(const ids of [['kopek','kedi','hamster','kopek-2','kedi-2'],['tavsan','kirpi','ordek','civciv','kus'],['kaplumbaga','geko'],['balik','beta','balik-2']]){
  await ac(ids);const oda='.alan-'+odasi[ids[0]],bas=Date.now(),oynanan=new Set();const cdp=await page.context().newCDPSession(page);
  const gonder=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  while(Date.now()-bas<20000){
   if(!await page.locator(oda).count())await ac(ids);
   const n=1+Math.floor(Math.random()*2),p=Array.from({length:n},(_,id)=>({x:60+Math.random()*1060,y:240+Math.random()*440,id}));
   // Yarısında gerçekten bir dostu tutar.
   if(Math.random()<.6){const l=await page.locator('.hayvana-git').count();if(l){const k=await page.locator('.hayvana-git').nth(Math.floor(Math.random()*l)).boundingBox().catch(()=>null);if(k){p[0].x=k.x+k.width/2;p[0].y=k.y+k.height*.5;}}}
   await gonder('touchStart',p);
   for(let i=0;i<Math.floor(Math.random()*7);i++){for(const q of p){q.x=Math.max(5,Math.min(1175,q.x+Math.random()*320-160));q.y=Math.max(200,Math.min(700,q.y+Math.random()*200-100));}await gonder('touchMove',p);await page.waitForTimeout(16);}
   await gonder(Math.random()<.1?'touchCancel':'touchEnd',[]);await page.waitForTimeout(Math.random()*350);
   const o=await page.locator('.alan-surusu').getAttribute('data-ikili',{timeout:300}).catch(()=>null);if(o)oynanan.add(o);
  }
  if(await page.locator(oda).count()){
   await page.waitForFunction(()=>!document.querySelector('.oyunda,.elde-dost,.oyun-adayi,.ikili-top'),null,{timeout:15000});
   assert.equal(await page.locator('.sergi-yeri').count(),ids.length);
  }
  assert.equal(await page.evaluate(()=>visualViewport.scale),1);
  assert(oynanan.size,'rastgele basarken hiç oyun başlamadı');
  sureler['fırtına '+ids[0]]=[...oynanan].join(' ');
 }
 }
 assert.deepEqual(errors,[]);console.log('ikili oyunlar tamam',sureler);
}finally{await browser.close();}
