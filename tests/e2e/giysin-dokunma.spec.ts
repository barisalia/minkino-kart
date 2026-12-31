import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

test.beforeEach(async ({page}) => {
  await page.routeWebSocket(u => u.port === '5173' && u.searchParams.has('token'), () => {});
  await page.addInitScript(() => localStorage.setItem('minkino-kartlar-v1', JSON.stringify({
    yas: 3, ayarlar: {seviye:0, muzik:false, konusma:false, efekt:false},
  })));
});

async function dokunus(page: Page) {
  const el = await page.context().newCDPSession(page);
  const kaynak = page.locator('.gy-giysi[data-giysi=corap]');
  await expect(kaynak).toBeVisible();
  const r = (await kaynak.boundingBox())!;
  const k = (await page.locator('.gy-kino-yer').boundingBox())!;
  const bas = { id: 0, x: r.x + r.width * 0.5, y: r.y + r.height * 0.5 };
  const bit = { id: 0, x: k.x + k.width * 1050 / 2048, y: k.y + k.height * 1810 / 2048 + 18 };
  const diger = { id: 1, x: 30, y: 110 };
  const e = (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', ...touchPoints: typeof bas[]) =>
    el.send('Input.dispatchTouchEvent', {type, touchPoints});
  const kopya = page.locator('.gy-tasinan');
  const giyili = page.locator('.gy-kino-yer .gy-kino g[data-giysi=corap]').first();
  async function tut() {
    await e('touchStart', bas);
    await e('touchMove', bit);
    await expect(kopya).toHaveCount(1);
  }
  return {el, kaynak, bas, bit, diger, kopya, giyili, tut, e};
}

test('İlkbaharda çorap iptal edilince giyilmez, raf boş kalmaz ve ikinci sürükleme çalışır', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.goto('./giysin/?onizleme=1&mevsim=ilkbahar&adim=giyin');
  const {el, kaynak, kopya, giyili, tut, e} = await dokunus(page);
  await tut();
  await e('touchCancel');
  await expect(kopya).toHaveCount(0);
  await expect(kaynak).not.toHaveClass(/bos/);
  expect(await giyili.evaluateAll(gs => gs.some(g => (g as SVGGElement).style.opacity === '1'))).toBe(false);
  await tut();
  await e('touchEnd');
  await expect(giyili).toHaveCSS('opacity', '1');
  await el.detach();
  expect(hatalar).toEqual([]);
});

test('İkinci parmak çorabı devralmaz, arka plana geçince rafta kalır', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.goto('./giysin/?onizleme=1&mevsim=ilkbahar&adim=giyin');
  const {el, kaynak, kopya, bit, diger, tut, e} = await dokunus(page);
  await tut();
  const merkez = async () => kopya.evaluate(e => {
    const r = e.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2].map(Math.round);
  });
  const ilk = await merkez();
  await e('touchStart', bit, diger);
  await e('touchMove', bit, {...diger, y: 201});
  expect(await merkez()).toEqual(ilk);
  await page.evaluate(() => { window.dispatchEvent(new CustomEvent('minkino:arkaplan', {detail:{arkada:true}})); });
  await expect(kopya).toHaveCount(0);
  await expect(kaynak).not.toHaveClass(/bos/);
  await e('touchCancel');
  await el.detach();
  expect(hatalar).toEqual([]);
});

test('Dışarı çıkış sırasında albüme geçince eski odanın zamanlayıcısı albümü kapatmaz', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.goto('./giysin/?onizleme=1&mevsim=kis&adim=kapi');
  const kapi = page.locator('.gy-kapi.isaretli');
  await expect(kapi).toBeVisible({ timeout: 15000 });
  const r = (await kapi.boundingBox())!;
  await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  await expect(page.locator('.gy-oda-ekran')).toHaveAttribute('data-adim','cikis');
  await page.locator('.gy-album-dugme').tap();
  await expect(page.locator('.gy-album')).toBeVisible();
  await page.waitForTimeout(2000);
  await expect(page.locator('.gy-album')).toBeVisible();
  await expect(page.locator('.gy-dis')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Kapak arkasındaki giysiler ve ekran dışındaki kapı odak almaz, açık raftan klavyeyle seçim yapılır', async ({page}) => {
  const hatalar = hataTopla(page);
  await page.goto('./giysin/?onizleme=1&mevsim=ilkbahar&adim=perde');
  const oda = page.locator('.gy-oda-ekran');
  const pencere = page.locator('.gy-pencere');
  const dolap = page.locator('.gy-dolap');
  const corap = page.locator('.gy-giysi[data-giysi=corap]');
  const kapali = async () => {
    for (const hedef of [corap, page.locator('.gy-kapi')]) {
      await hedef.evaluate(e => (e as HTMLElement).focus());
      await expect(hedef).not.toBeFocused();
    }
  };
  await expect(oda).toHaveAttribute('data-adim','perde');
  await kapali();
  await pencere.press('Enter');
  await expect(oda).toHaveAttribute('data-adim','dolap',{timeout:15000});
  await kapali();
  await dolap.press('Space');
  await expect(oda).toHaveAttribute('data-adim','giyin');
  await corap.focus();
  await expect(corap).toBeFocused();
  await corap.press('Enter');
  await expect(corap).toHaveClass(/bos/);
  await expect(page.locator('.gy-tasinan')).toHaveCount(0);
  await expect(page.locator('.gy-kino-yer .gy-kino g[data-giysi=corap]').first()).toHaveCSS('opacity', '1');
  await kapali();
  expect(hatalar).toEqual([]);
});
