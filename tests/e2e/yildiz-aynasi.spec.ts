import { test, expect, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';
import { aynaDefteri } from '../../canlan/src/ayna-veri';
import { asama } from '../../canlan/src/rota';

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket(u => u.port === '5173' && u.searchParams.has('token'), () => {});
});
const yildiz = (page: Page, x: number, y: number) => page.locator('.ya-ekran [data-p="' + x + ',' + y + '"]');
const ac = async (page: Page, yas: number, hizli = true) => {
  await page.goto('./canlan/?onizleme=1&ekran=yildiz-rotasi&yas=' + yas + (hizli ? '&test=1' : ''));
  await page.locator('.yr-ayna').tap();
  await expect(page.locator('.ya-ekran')).toBeVisible();
};
for (const yas of [3,4,5]) {
  test('Yıldız Aynası ' + yas + ' yaşta ipucu, yanlış eş, bütün desenler ve dönüş', async ({page}) => {
    test.setTimeout(95000);
    const hatalar = hataTopla(page);
    const { yarim, desenler, yukseklik } = aynaDefteri(asama(yas));
    await ac(page,yas);
    const alan = page.locator('.ya-ekran');
    await expect(alan.locator('.ya-parla')).toHaveCount(1);
    for (const [i,d] of desenler.entries()) {
      await expect(alan).toHaveAttribute('data-sira',String(i));
      await expect(alan).toHaveAttribute('data-adet','0');
      const esler = d.yol.slice(1,-1).reverse();
      const [x,y] = esler[0];
      await yildiz(page,yarim-x,y).tap();
      await expect(yildiz(page,yarim+x,y)).toHaveClass(/ya-parla/);
      for (const [j,[x,y]] of esler.entries()) {
        await yildiz(page,yarim+x,y).tap();
        await expect(alan).toHaveAttribute('data-adet',String(j+1));
        if (j === 0 && esler.length > 1) {
          const satir = Array.from({length:yukseklik+1},(_,k)=>k).find(k => !esler.some(([ax,ay])=>ax===1&&ay===k))!;
          await yildiz(page,yarim+1,satir).tap();
          await expect(alan).toHaveAttribute('data-adet','1');
          await expect(alan.locator('.ya-parla')).toHaveCount(1);
          await yildiz(page,yarim+x,y).tap();
          await expect(alan).toHaveAttribute('data-adet','1');
        }
      }
      await expect(alan).toHaveAttribute('data-durum','bitti');
      await expect(alan.locator('.yr-mesaj')).toHaveText(d.tr);
      await expect(alan.locator('.ya-sag.gy-secildi')).toHaveCount(esler.length);
      await alan.locator('.ya-ileri').tap();
    }
    await expect(alan).toHaveAttribute('data-sira','0');
    await page.keyboard.press('Escape');
    await expect(alan).toHaveCount(0);
    await expect(page.locator('.yr-ayna')).toBeFocused();
    await page.locator('.yr-serbest').tap();
    await expect(page.locator('.gy-ekran')).toHaveAttribute('data-adet','0');
    expect(hatalar).toEqual([]);
  });
}

test('Ayna yarım deseni saklar, roketli ezgi durur, geri dönüşte ders bozulmaz', async ({page}) => {
  await ac(page,5,false);
  await yildiz(page,6,0).tap();
  await expect(page.locator('.ya-ekran')).toHaveAttribute('data-adet','1');
  await page.reload();
  await page.locator('.yr-ayna').tap();
  await expect(yildiz(page,6,0)).toHaveClass(/gy-secildi/);
  await yildiz(page,4,2).tap();
  await yildiz(page,6,4).tap();
  const roket = page.locator('.ya-ekran .yr-roket');
  await expect(roket).toBeVisible();
  await page.locator('.gy-cal').tap();
  await expect(roket).toBeHidden();
  await page.locator('.gy-cal').tap();
  await expect(roket).toBeVisible();
  await page.locator('.ya-yine').tap();
  await expect(roket).toBeHidden();
  await expect(page.locator('.ya-ekran')).toHaveAttribute('data-adet','0');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('minkino:geri', { cancelable:true })));
  await expect(page.locator('.ya-ekran')).toHaveCount(0);
  await expect(page.locator('.yr-oyun')).toBeVisible();
});
