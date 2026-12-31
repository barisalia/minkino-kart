import { expect, test } from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Güncelleme sırasında açık olan eski tepsi hamurunu doğru masada sürdürür',async({page})=>{
  await page.routeWebSocket(url=>url.searchParams.has('token'),()=>{});
  await page.goto('./sef/?test=1');
  await page.evaluate(()=>{
    localStorage.setItem('minkino-sef-acik-atolye','makarna');
    localStorage.setItem('minkino-sef-makarna-v1',JSON.stringify({aktif:true,renk:'altin',kesim:2,sekil:1}));
    localStorage.setItem('minkino-sef-v1',JSON.stringify({sessiz:true,tepsiler:{
      ekran:'kapali',secili:'fiyonk-sis',oynanan:'makarna',masalar:{'fiyonk-sis':{tabaklar:{},adim:{}}}
    }}));
  });
  await page.reload();
  await expect(page.locator('.mp-oyun')).toHaveAttribute('data-asama','sekil');
  const kayit=await page.evaluate(()=>({
    masa:JSON.parse(localStorage.getItem('minkino-sef-makarna-v1-masa-fiyonk-sis')!),
    serbest:localStorage.getItem('minkino-sef-makarna-v1')
  }));
  expect(kayit.masa.sekil).toBe(1);
  expect(kayit.serbest).toBeNull();
});

for(const ornek of [
  {id:'sis',menu:'fiyonk-sis',sahne:'.sis-oyunu',alan:'data-sis-asama',serbest:'diz',ilk:'islat',kayit:{durak:'diz',suyaGirdi:true}},
  {id:'krep',menu:'kahvalti',sahne:'.krep-oyunu',alan:'data-krep-adim',serbest:'yay',ilk:'karisim',kayit:{adim:'yay',yon:1}},
  {id:'mucver',menu:'corba-sofrasi',sahne:'.mucver-oyunu',alan:'data-asama',serbest:'harc',ilk:'rende',kayit:{kabak:3,havuc:3}},
])test(ornek.id+' eski serbest tezgâhı korur, masaya ayrı hazırlık açar',async({page})=>{
  await page.routeWebSocket(url=>url.searchParams.has('token'),()=>{});
  await page.goto('./sef/?test=1');
  await page.evaluate(o=>{
    localStorage.setItem('minkino-sef-'+o.id+'-v1',JSON.stringify(o.kayit));
    localStorage.setItem('minkino-sef-v1',JSON.stringify({sessiz:true}));
  },ornek);
  await page.reload();
  // "Müşteri masası" fiş arşivi panoda yok; müşterinin masası ?giris=tepsiler&siparis= ile açılır.
  await page.goto('./sef/?test=1&giris=tepsiler&siparis='+ornek.menu);
  await page.locator('[data-parca='+ornek.id+']').click();
  await expect(page.locator(ornek.sahne)).toHaveAttribute(ornek.alan,ornek.ilk);
  await page.reload();
  await expect(page.locator(ornek.sahne)).toHaveAttribute(ornek.alan,ornek.ilk);
  await page.keyboard.press('Escape');
  await page.locator('.tepsi-ust').getByRole('button',{name:'Geri'}).click();
  await page.locator('[data-tarif='+ornek.id+']').click();
  await expect(page.locator(ornek.sahne)).toHaveAttribute(ornek.alan,ornek.serbest);
});
