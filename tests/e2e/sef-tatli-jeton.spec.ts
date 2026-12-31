import {test,expect} from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Tatlı tarifi bir kez ödenir, parası yetmeyen ve sırası gelmeyen açılmaz',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await page.goto('./sef/?test=1');
  await page.evaluate(()=>localStorage.setItem('minkino-sef-v1',JSON.stringify({
    sessiz:true,tepsiler:{jeton:10,tatliSeviye:0,ekran:'kapali',pastane:{acik:true,pullar:{}}}
  })));
  await page.reload();
  const t=()=>page.evaluate(()=>{const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!).tepsiler;return [k.jeton,k.tatliSeviye];});
  const kademe=(n:number)=>page.locator(`[data-kademe="${n}"]`);
  // Sıradaki tek kilitli tatlı durur; daha ilerisi ekranda yoktur.
  await expect(kademe(2)).toHaveCount(0);
  await kademe(1).click();
  await expect.poll(t).toEqual([7,1]);
  await page.reload();
  await expect(page.locator('.tatli-cuzdan')).toHaveText('7');
  // 24 jetonluk dondurmaya 7 jeton yetmez: dokunmak bir şey almaz.
  await kademe(2).click({force:true});
  await page.waitForTimeout(500);
  expect(await t()).toEqual([7,1]);
});
