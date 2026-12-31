import {expect,test} from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Bir yıldızlık ilk servis de pul verir, tekrar tadımda pul çoğalmaz',async({page})=>{
  await page.setViewportSize({width:667,height:320});
  await page.goto('./sef/?test=1');
  await page.getByRole('button',{name:'Sesi kapat'}).click();
  await page.evaluate(()=>{
    const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);
    Object.assign(k.tepsiler,{
      jeton:0,tatliSeviye:1,secili:'kurabiye',restoranda:true,ekran:'masa',
      restoran:{sira:2,menuId:'kurabiye',sonYemek:'corba-sofrasi',evre:'mutfak'},
      gun:{no:3,ziyaret:2,kazanc:5,kapandi:false},pastane:{acik:false,taslaklar:{},vitrin:{}},
      masalar:{kurabiye:{tabaklar:{kurabiye:true},sunuldu:false,tatliPuani:1}}
    });
    localStorage.setItem('minkino-sef-v1',JSON.stringify(k));
  });
  await page.reload();
  await page.getByRole('button',{name:'Tepsiyi müşteriye sun'}).click();
  const pullar=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('minkino-sef-v1')!).tepsiler.pastane.pullar);
  await expect.poll(pullar).toEqual({kurabiye:1});
  await page.reload();
  expect(await pullar()).toEqual({kurabiye:1});
  await page.evaluate(()=>{
    const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);
    Object.assign(k.tepsiler,{ekran:'kapali',restoranda:false});k.tepsiler.pastane.acik=true;delete k.tepsiler.restoran;
    localStorage.setItem('minkino-sef-v1',JSON.stringify(k));
  });
  await page.reload();
  await page.getByRole('button',{name:'Pastane pul defterini aç'}).click();
  const defter=page.getByRole('dialog',{name:'Pastane pul defteri'}),kazanilan=defter.locator('.pul-yeri[data-acik=true]');
  await expect(kazanilan).toHaveCount(1);
  // Kazanılmamış pula dokunmak bir şey açmaz.
  await defter.locator('.pul-yeri[data-acik=false]').first().click();
  await expect(defter.locator('.pul-yakin')).toHaveCount(0);
  await kazanilan.click();
  await expect(defter.locator('.pul-yakin')).toBeVisible();
});

test('Pul defteri son kazanılan sayfayı gösterir ve yatay telefonda altı pul sığar',async({page})=>{
  await page.setViewportSize({width:568,height:320});
  await page.goto('./sef/?test=1');
  await page.evaluate(()=>{
    localStorage.setItem('minkino-sef-v1',JSON.stringify({
      sessiz:true,tepsiler:{tatliSeviye:1,pastane:{acik:true,pullar:{kurabiye:7}}}
    }));
  });
  await page.reload();
  await page.getByRole('button',{name:'Pastane pul defterini aç'}).click();
  const kitap=page.getByRole('dialog',{name:'Pastane pul defteri'});
  await expect(kitap.locator('.pul-yeri[data-acik=true]')).toHaveCount(1);
  await kitap.getByRole('button',{name:'Önceki pul sayfası'}).click();
  await expect(kitap.locator('.pul-yeri[data-acik=true]')).toHaveCount(6);
  await expect.poll(()=>kitap.locator('.pul-yeri img').evaluateAll(imgs=>imgs.every(el=>(el as HTMLImageElement).naturalWidth>0))).toBe(true);
  expect(await kitap.locator('.pul-yeri img').evaluateAll(imgs=>imgs.every(img=>{
    const a=img.getBoundingClientRect(),kart=img.parentElement!.getBoundingClientRect();
    return a.top>=kart.top && a.bottom<=kart.bottom && a.left>=kart.left && a.right<=kart.right;
  }))).toBe(true);
  expect(await kitap.evaluate(el=>el.scrollWidth===el.clientWidth&&el.scrollHeight===el.clientHeight)).toBe(true);
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('minkino:geri',{cancelable:true})));
  await expect(kitap).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Pastane pul defterini aç'})).toBeVisible();
});
