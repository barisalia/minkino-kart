import {expect,test} from '@playwright/test';
test.use({actionTimeout:15_000,navigationTimeout:30_000,viewport:{width:1024,height:768}});

/* 4:3 ekranda tencere tek parça uzun fonla çizilir. Kutunun içi boş ya da saydam kalırsa çocuk ocakta tencereyi göremez;
 * eli izleyen testler bunu yakalamaz, o yüzden resmin kendisine bakılır. */
test('iPad boyunda ocaktaki tencere görünür, çorba onun içinde durur',async({page})=>{
 await page.routeWebSocket(u=>u.port==='5173',()=>{});await page.goto('./sef/');
 await page.getByRole('button',{name:/^Sebze çorbası/}).first().tap();
 // Mutfak, çizimleri gelince açılır; kayıt o anda yazılır.
 await page.locator('.fis').waitFor();
 await page.evaluate(()=>{
  const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);k.secili='corba';k.ekran='ocak';
  Object.assign(k.siparisler.corba,{aktarilan:['domates','havuc','patates'],karistirma:3});
  const yaz=Storage.prototype.setItem;Storage.prototype.setItem=()=>{};yaz.call(localStorage,'minkino-sef-v1',JSON.stringify(k));
 });
 await page.reload();
 // Yeniden açılışta oyunun kodu geliştirme sunucusundan tek tek iner; ilk koşuda ve yüklü makinede bu tek başına 20 sn'ye yaklaşır.
 await page.locator('.dekor').waitFor({timeout:45_000});
 const dekor=page.locator('.dekor.uf-yerine');await expect(dekor).toBeVisible({timeout:20_000});
 await expect(dekor).toHaveCSS('opacity','1');
 await expect(dekor).toHaveCSS('content',/tencere-uzun.*\.webp/);
 await expect.poll(()=>page.locator('.oyun-alani').evaluate(e=>getComputedStyle(e,'::before').maskImage)).toMatch(/tencere-(sivi|bos)-maske-uzun/);
 // Açılışın krem perdesi ilk ekranın üstündedir (src/ui/gecis.ts): perde kalkmadan çekilen kare yalnız krem görür.
 await expect(page.locator('#gecis-perde')).toHaveCount(0,{timeout:10_000});
 // Tencerenin kırmızı gövdesi ekranda gerçekten var.
 const kare=(await page.screenshot({type:'png'})).toString('base64');
 const kirmizi=await page.evaluate(async veri=>{
  const im=new Image();im.src='data:image/png;base64,'+veri;await im.decode();
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const b=c.getContext('2d')!;b.drawImage(im,0,0);
  const d=b.getImageData(im.width*.3,im.height*.6,im.width*.4,im.height*.15).data;let n=0;
  for(let i=0;i<d.length;i+=4)if(d[i]>220&&d[i+1]<100&&d[i+2]<100)n++;return n/(d.length/4);
 },kare);
 expect(kirmizi).toBeGreaterThan(.3);
});
