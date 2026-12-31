import {expect,test} from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('İki kez ısırılan simit tepsiden kaldırılır, geri bırakılır ve son lokmada biter',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await page.routeWebSocket(u=>u.port==='5173',()=>{});await page.goto('./sef/');
  await page.evaluate(()=>{
    const id='babaanne-simidi';
    localStorage.setItem('minkino-sef-v1',JSON.stringify({sessiz:true,tepsiler:{restoranda:true,ekran:'masa',secili:id,restoran:{sira:12,menuId:id,evre:'mutfak',sayildi:true},masalar:{[id]:{
      sunuldu:true,tadilan:{simit:2},tabaklar:{simit:true},simitServisi:{evre:'sun',uzunluk:1,sol:1,sag:1,kaplama:'hashas',isi:4400}}}}}));
  });await page.reload();
  const tabak=page.getByRole('button',{name:'Simit tattır'}),simit=tabak.locator('.simit-halkasi');
  await expect(tabak).toHaveAttribute('data-lokma-adedi','2');
  const yarim=await simit.evaluate(n=>getComputedStyle(n).clipPath);
  const r=(await tabak.boundingBox())!;
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.5);await page.mouse.down();
  await page.mouse.move(r.x+r.width*.7,r.y-20,{steps:5});
  const elde=page.locator('.restoran-lokma[data-tur=simit]>.simit-halkasi');
  await expect(elde).toBeVisible();await expect(simit).toBeHidden();
  expect(await elde.evaluate(n=>getComputedStyle(n).clipPath)).toBe(yarim);
  await page.mouse.move(10,10);await page.mouse.up();await expect(simit).toBeVisible();
  await expect(tabak).toHaveAttribute('data-lokma-adedi','2');
  await tabak.tap();await expect(tabak).toHaveAttribute('data-tukendi','true');
  await expect(elde).toBeHidden();await expect(simit).toBeHidden();
});
