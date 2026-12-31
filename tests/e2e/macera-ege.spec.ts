/**
 * Sesli Maceralar Bölüm 2: Şşş, Lokum Uyuyor! — dokunarak baştan sona (2-3-4 ve 5-6 yaş), yanlış denemelerin
 * komik sonuçları, ekran döndürme; konsol hatası yok. Oyun her işte sahneye data-eg-gorev yazar, test onu okur.
 * 4 yaşta burun tutulmaz (HAPŞU dalı), 5 yaşta tutulur.
 */
import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

const gorev = (page: Page) => page.evaluate(() => (document.querySelector('.eg-sahne') as HTMLElement | null)?.dataset.egGorev ?? '');
const gorevBekle = (page: Page, ad: string) => expect.poll(() => gorev(page), { timeout: 20000, intervals: [60] }).toBe(ad);
const ege = (page: Page, ad: string) => page.locator(`[data-ege="${ad}"]`).last();
/** Kamera durduktan sonra parçanın ekrandaki noktası */
async function yer(page: Page, ad: string, ox = 0.5, oy = 0.5) {
  const l = ege(page, ad);
  let once = await l.boundingBox();
  for (let i = 0; i < 80; i++) {
    await page.waitForTimeout(60);
    const simdi = await l.boundingBox();
    // makine yüklüyken kare gelmeyebilir: kamera gerçekten durmuş olmalı
    const kamera = await page.locator('.eg-dunya').evaluate((e) => (e as HTMLElement).style.willChange);
    const durdu = !kamera && once && simdi && Math.hypot(once.x - simdi.x, once.y - simdi.y) < 1.5;
    once = simdi;
    if (durdu) break;
  }
  return { x: once!.x + once!.width * ox, y: once!.y + once!.height * oy, w: once!.width, h: once!.height };
}
async function surukle(page: Page, kaynak: string, hedef: string, ox = 0.5, oy = 0.5) {
  const b = await yer(page, hedef, ox, oy);
  const a = await yer(page, kaynak);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 10 });
  await page.mouse.up();
}
const dokun = async (page: Page, ad: string) => {
  const a = await yer(page, ad);
  await page.mouse.click(a.x, a.y);
};

/** Yüklü makinede kareler donunca hareket yarım kalabilir: çocuk gibi yeniden dener, iş üç denemede bitmeli */
async function dene(page: Page, ad: string, is: () => Promise<void>) {
  for (let i = 0; i < 3 && (await gorev(page)) === ad; i++) {
    await is();
    await page.waitForTimeout(500);
  }
}

async function oyna(page: Page, yas: number) {
  await gorevBekle(page, 'battaniye');
  await surukle(page, 'battaniye', 'mino', 0.5, 0.35);
  await expect(ege(page, 'anne')).toHaveAttribute('data-poz', 'kanepe-anne-uyku');
  await page.waitForTimeout(500);
  await surukle(page, 'battaniye', 'ort-yeri');
  await expect(ege(page, 'anne')).toHaveAttribute('data-poz', 'kanepe-anne-ortulu');

  await gorevBekle(page, 'ufle');
  const k = await yer(page, 'kasik');
  await page.mouse.move(k.x, k.y);
  await page.mouse.down();
  await gorevBekle(page, 'ver');
  await page.mouse.up();
  await surukle(page, 'kasik', 'agiz');
  await gorevBekle(page, 'ucak');
  // kapalı ağza gitmez; önce uçması gerekir
  await surukle(page, 'kasik', 'agiz');
  expect(await gorev(page)).toBe('ucak');
  await dene(page, 'ucak', async () => {
    const u = await yer(page, 'kasik');
    await page.mouse.move(u.x, u.y);
    await page.mouse.down();
    for (let i = 0; i < 70 && (await ege(page, 'bebek').getAttribute('data-poz')) !== 'lokum-mama-am'; i++) await page.mouse.move(u.x - u.w * 0.4 + Math.cos(i / 3) * u.w * 0.8, u.y - u.h * 0.6 + Math.sin(i / 3) * u.h * 0.7);
    const agiz = (await ege(page, 'agiz').boundingBox())!;
    await page.mouse.move(agiz.x + agiz.width / 2, agiz.y + agiz.height / 2, { steps: 3 });
    await page.mouse.up();
  });
  await gorevBekle(page, 'sil');
  await expect(ege(page, 'mino')).toHaveAttribute('data-poz', 'mino-mamali');
  await dene(page, 'sil', async () => {
    const y = await yer(page, 'yuz');
    const p = await yer(page, 'pecete');
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    for (let i = 0; i < 90 && (await gorev(page)) === 'sil'; i++) await page.mouse.move(y.x + Math.sin(i) * y.w * 0.35, y.y + Math.cos(i * 1.4) * y.h * 0.3);
    await page.mouse.up();
  });

  await gorevBekle(page, 'sepet');
  await dokun(page, 'sepet');
  await gorevBekle(page, 'civciv');
  await dokun(page, 'zipzip');
  expect(await gorev(page)).toBe('civciv');
  await page.waitForTimeout(500);
  await dokun(page, 'mila');
  await gorevBekle(page, 'ayi');
  await dokun(page, 'zipzip');

  await gorevBekle(page, 'emzik');
  await surukle(page, 'battaniye-ege', 'besik-ici');
  expect(await gorev(page)).toBe('emzik');
  await dene(page, 'emzik', () => surukle(page, 'emzik', 'besik-yuz'));
  await gorevBekle(page, 'ort');
  await page.waitForTimeout(300);
  await surukle(page, 'battaniye-ege', 'besik-ici');
  await gorevBekle(page, 'lamba');
  await dokun(page, 'lamba');
  await expect(page.locator('.eg-sahne')).toHaveClass(/gece/);
  await gorevBekle(page, 'perde');
  await dokun(page, 'perde');
  const ninni = async () => {
    await gorevBekle(page, 'ninni');
    const b = await yer(page, 'besik', 0.5, 0.7);
    await page.mouse.move(b.x, b.y);
    await page.mouse.down();
    for (let i = 0; i < 200 && (await gorev(page)) === 'ninni'; i++) await page.mouse.move(b.x + (i % 8 < 4 ? 1 : -1) * ((i % 4) + 1) * 14, b.y);
    await page.mouse.up();
  };
  await ninni();
  await gorevBekle(page, 'burun');
  if (yas >= 5) {
    const b = await yer(page, 'burun');
    await page.mouse.move(b.x, b.y);
    await page.mouse.down();
    await expect.poll(() => gorev(page), { timeout: 5000 }).not.toBe('burun');
    await page.mouse.up();
  } else await ninni();
  await gorevBekle(page, 'fisilti');
  await dene(page, 'fisilti', () => surukle(page, 'kalp', 'yanak'));
  await gorevBekle(page, 'son');
  await expect(ege(page, 'anne')).toHaveAttribute('data-poz', 'kanepe-uyku');
}

for (const yas of [4, 5])
  test(`Lokum Uyuyor: ${yas} yaş baştan sona`, async ({ page }) => {
    test.setTimeout(150_000);
    const hatalar = hataTopla(page);
    await page.goto(`./macera/?test=1&ekran=bolum&yas=${yas}&bolum=ege`);
    await oyna(page, yas);
    expect(hatalar).toEqual([]);
  });

test('Lokum Uyuyor: ekran dönünce iş ekranda kalır, dokunulan yer en az 64 px', async ({ page }) => {
  await page.goto('./macera/?test=1&ekran=bolum&yas=4&bolum=ege');
  await gorevBekle(page, 'battaniye');
  for (const boy of [{ width: 844, height: 390 }, { width: 1180, height: 820 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(boy);
    await page.waitForTimeout(250);
    for (const ad of ['battaniye', 'ort-yeri']) {
      const b = (await ege(page, ad).boundingBox())!;
      expect(b.x + b.width / 2).toBeGreaterThan(0);
      expect(b.x + b.width / 2).toBeLessThan(boy.width);
      expect(b.y + b.height / 2).toBeLessThan(boy.height);
      expect(b.width).toBeGreaterThanOrEqual(64);
    }
    // anne ve kanepe ekranın üçte birinden büyük
    expect((await ege(page, 'anne').boundingBox())!.height).toBeGreaterThan(boy.height * (boy.width > boy.height ? 0.45 : 0.25));
  }
});
