import {expect,test} from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});
test.beforeEach(async({page})=>{
  await page.routeWebSocket(url=>url.port==='5173',()=>{});
  await page.setViewportSize({width:740,height:360});
  await page.goto('./sef/');
  await page.getByRole('button',{name:'Sesi kapat'}).click();
});
test('Sütlaç yalnız son 240 jetonla açılır ve eski atölye kaydı korunur',async({page})=>{
  const kaydiHazirla=async(jeton:number)=>{
    await page.evaluate((jeton)=>{
      const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);
      Object.assign(k.tepsiler,{tatliSeviye:4,jeton,pastane:{acik:true,taslaklar:{},vitrin:{kurabiye:[3]}}});
      localStorage.setItem('minkino-sef-v1',JSON.stringify(k));
    },jeton);
    await page.reload();
  };
  await kaydiHazirla(239);
  const kart=page.locator('[data-kademe="5"]');
  await expect(kart).toBeDisabled();await expect(kart).toHaveAccessibleName(/1 jeton eksik/);
  await kaydiHazirla(240);await kart.click();
  await expect(page.locator('.tatli-cuzdan')).toHaveText('0');
  await page.reload();
  await expect(kart).toHaveAccessibleName(/Hazırla/);
  await expect(page.locator('[data-kademe="1"]')).toHaveAccessibleName(/rafta 1 tane/);
  await kart.click();
  await expect(page.locator('.tatli-dukkan')).toHaveCount(0);
});
