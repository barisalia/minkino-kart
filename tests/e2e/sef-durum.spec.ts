import {expect,test,type Locator,type Page} from '@playwright/test';
import {durumOku,durumPuani,dilimIcleri,durumYorumu} from '../../sef/src/durum-tarifi';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Dürüm diliminin içi iki gerçek kesim noktasını ve enine yerleşimi korur',()=>{
 const t=durumOku({evre:'sun',sarma:1,kesimler:[28,71],katlar:[{tur:'domates',x:26,y:50},{tur:'peynir',x:30,y:52},{tur:'marul',x:77,y:50}]})!;
 expect([0,1,2].map(i=>dilimIcleri(t,i).map(k=>k.tur))).toEqual([['domates'],['peynir'],['marul']]);
 expect(durumPuani(t,'bahce-durumu')).toBe(3);expect(durumYorumu({...t,kesimler:[36,71]},'bahce-durumu')).toBe('dagilim');
 expect(durumYorumu(t,'zeytinli-durum')).toBe('fazla');
 expect(durumOku({...t,kesimler:[18,69]})?.evre).toBe('kes');
});

async function dokun(page:Page,el:Locator,x:number,y:number){
 const r=(await el.boundingBox())!;await page.touchscreen.tap(r.x+r.width*x,r.y+r.height*y);
}
async function kaydir(page:Page,el:Locator,x:number,by:number,sy:number){
 const r=(await el.boundingBox())!;const c=await page.context().newCDPSession(page);
 const n=(y:number)=>({x:r.x+r.width*x,y:r.y+r.height*y});
 try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[n(by)]});
 for(let i=1;i<8;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[n(by+(sy-by)*i/7)]});
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await c.detach();}
}

test('Dede zeytinli dürümü ister; yanlış içleri tadar, fikrini kendi sesiyle anlatır',async({page})=>{
 await page.setViewportSize({width:844,height:390});await page.routeWebSocket(u=>u.port==='5173',()=>{});
 await page.goto('./sef/');await page.getByRole('button',{name:'Sesi kapat'}).tap();
 await page.evaluate(()=>{
  const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);k.sessiz=false;
  const yemek={evre:'sun',sarma:1,kesimler:[30,70],katlar:[{tur:'marul',x:25,y:45},{tur:'domates',x:50,y:50},{tur:'peynir',x:75,y:45}]};
  Object.assign(k.tepsiler,{restoranda:true,ekran:'masa',secili:'zeytinli-durum',restoran:{sira:9,menuId:'zeytinli-durum',evre:'siparis'},masalar:{'zeytinli-durum':{tabaklar:{durum:true},durumServisi:yemek,sunuldu:false}}});localStorage.setItem('minkino-sef-v1',JSON.stringify(k));
 });
 const sesler:string[]=[];page.on('request',r=>sesler.push(r.url()));await page.reload();
 await page.getByRole('button',{name:'Siparişi tekrar dinle'}).tap();await expect.poll(()=>sesler.some(u=>u.endsWith('dede-restoran-zeytinli-durum.mp3'))).toBe(true);
 await page.getByRole('button',{name:'Siparişi al ve mutfağa geç'}).tap();
 await page.getByRole('button',{name:'Dede Hasan masasına götür'}).tap();
 const tabak=page.getByRole('button',{name:'Rulo Dürüm tattır'});await expect(tabak).toBeVisible();
 await page.getByRole('button',{name:'Müşteriyi dinle'}).tap();await expect.poll(()=>sesler.some(u=>u.endsWith('dede-durum-fazla.mp3'))).toBe(true);
 await expect(tabak.locator('.dr-kesit[hidden]')).toHaveCount(1);
 // İlk lokma kendiliğinden yenir; lokma sürerken gelen dokunuş bilerek yok sayılır, bitmesini bekle.
 await expect(page.locator('.restoran-lokma')).toHaveCount(0,{timeout:11000});
 await tabak.tap();
 await expect(tabak.locator('.dr-kesit[hidden]')).toHaveCount(2);
});

test('Dürüm dokunarak yapılır: yanlış iç de lavaşa serilir, rulo iki kesikte üç parçaya ayrılır, tabak kendi oranında gider',async({page})=>{
 const hata:string[]=[];page.on('pageerror',e=>hata.push(e.message));
 await page.routeWebSocket(u=>u.port==='5173',()=>{});await page.goto('./sef/');
 await page.locator('.tarif-raf-oku').tap();await page.getByRole('button',{name:/^Rulo Dürüm/}).first().tap();
 const lavas=page.locator('.dr-lavas'),goz=(tur:string)=>page.locator('.dr-raf-gozu[data-tur='+tur+']');
 await goz('zeytin').tap();await expect(lavas.locator('.dr-dizili')).toHaveCount(3);
 // Arka arkaya dokunuşların hiçbiri yutulmaz.
 for(const tur of ['marul','domates','peynir'])await goz(tur).tap();
 await expect(lavas.locator('.dr-dizili')).toHaveCount(12);await expect(page.locator('.dr-istek[data-var=true]')).toHaveCount(3);
 const eski=(await lavas.boundingBox())!,sarma=page.locator('.dr-sarma');await expect(sarma).toBeVisible();
 const yeni=(await sarma.boundingBox())!;for(const k of ['x','y','width','height'] as const)expect(Math.abs(yeni[k]-eski[k]),'lavaş adım değişince yerinden oynamaz').toBeLessThan(2);
 await kaydir(page,sarma,.5,.92,.1);
 const kes=page.locator('.dr-kes'),parcalar=page.locator('.dr-parcalar');await expect(kes).toBeVisible();
 await expect(parcalar).toHaveAttribute('data-kesik','0');
 // Kesilmemiş ruloda kesik yüzü görünmez.
 await expect(parcalar.locator('.dr-uc[data-no="1"]').first()).toBeHidden();
 // Bıçak daha gelirken dokunan çocuğun kesiği de sayılır.
 await kes.tap();await expect(parcalar).toHaveAttribute('data-kesik','1');
 await expect(parcalar.locator('.dr-uc[data-no="1"]').first()).toBeVisible();
 await expect(page.locator('.dr-kes:not([data-kesiliyor])')).toBeVisible();
 await kaydir(page,kes,.7,.2,.85);
 const ver=page.locator('.dr-sun');await expect(ver).toBeVisible();
 await expect(page.locator('.dr-ucus')).toHaveCount(0);await expect(ver.locator('.dr-kesit')).toHaveCount(3);
 for(const dilim of await ver.locator('.dr-kesit').all())await expect(dilim).toBeVisible();
 await ver.tap();
 const tepside=page.locator('.salonda-servis-et .dr-tabak');await expect(tepside).toBeVisible();
 // Tepsi masanın önünde havada değil, masanın üstünde bekler.
 const masa=(await page.locator('img.salon-masa').boundingBox())!,tepsi=(await page.locator('.salonda-servis-et').boundingBox())!;
 expect(tepsi.x).toBeGreaterThan(masa.x);expect(tepsi.x+tepsi.width).toBeLessThan(masa.x+masa.width);
 expect(tepsi.y).toBeGreaterThan(masa.y);expect(tepsi.y+tepsi.height).toBeLessThan(masa.y+masa.height*.4);
 // Tabak tepsinin içinde kalır, Mino yemeğe bakar.
 const t=(await tepside.boundingBox())!;expect(t.y).toBeGreaterThan(tepsi.y);expect(t.y+t.height).toBeLessThan(tepsi.y+tepsi.height);
 await expect(page.locator('.salon-figur img').first()).toHaveAttribute('src',/mino-cigne-0/);
 expect(t.width/t.height).toBeGreaterThan(1.7);expect(t.width/t.height).toBeLessThan(2.2);
 expect(hata).toEqual([]);
});
