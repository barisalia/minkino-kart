import { test, expect, type Page } from '@playwright/test';
import { SURPRIZ_SIRASI } from '../../alfabe/src/surpriz-raf-veri';

// Günlük sürpriz (alfabe/src/gunun-sozcugu.ts, gunun-sozcugu-oyun.ts, surpriz-raf.ts): haritada Ceren'in tahtası, harfleri
// toplayıp günün sözcüğünü kurma, kutudan sürpriz rafına eşya, günde bir. Yatay telefon ve iPad.
const BOYLAR = [{ width: 844, height: 390 }, { width: 1180, height: 820 }];
test.use({ viewport: BOYLAR[0] });
async function kur(page: Page, yas = 6) {
  await page.addInitScript((yas) => {
    (window as unknown as { calinan: string[] }).calinan = [];
    const ab = Response.prototype.arrayBuffer;
    Response.prototype.arrayBuffer = function () { (window as unknown as { calinan: string[] }).calinan.push(this.url); return ab.call(this); };
    const oynat = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { (window as unknown as { calinan: string[] }).calinan.push(this.src); return oynat.call(this); };
    if (sessionStorage.getItem('surpriz')) return;
    sessionStorage.setItem('surpriz', '1');
    const ek = yas >= 5 ? '' : yas === 4 ? '-yas-4' : '-yas-2-3';
    const hepsi = Array.from({ length: 29 }, (_, i) => String(i + 1).padStart(2, '0'));
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas }));
    localStorage.setItem('minkino-alfabe-v1' + ek, JSON.stringify({ akisSurumu: 2, biten: hepsi, bekleyen: [], son: '29', adimlar: {} }));
  }, yas);
}
const calindi = (page: Page, ad: string) => page.evaluate((ad) => (window as unknown as { calinan: string[] }).calinan.some((u) => u.includes(ad)), ad);

/** Taşlar masaya sırayla iner: ölçmeden önce giriş hareketi bitsin. */
const taslarOturdu = (page: Page) => page.locator('.gs-taslar').evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((x) => x.finished.catch(() => undefined))));

test('günün sözcüğü: tahtadan açılır, yanlış taş sallanır, harfler toplanınca resim açılır, kutudan rafa eşya; günde bir', async ({ page }) => {
  await kur(page);
  await page.goto('./alfabe/?test=1&oda=1');
  const tahta = page.locator('.hr-surpriz');
  await expect(tahta).toBeVisible();
  await expect.poll(() => calindi(page, 'surpriz-davet'), { timeout: 15_000 }).toBe(true);
  await tahta.click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'surpriz');
  const oyun = page.locator('.gs');
  const sozcuk = (await oyun.getAttribute('data-sozcuk'))!;
  const harf = [...sozcuk.toLocaleUpperCase('tr')];
  await expect(page.locator('.gs-yuvalar li')).toHaveCount(harf.length);
  await expect(page.locator('.gs-tas')).toHaveCount(harf.length + 2);
  // 5+ yaşta yuvada harf izi yok
  await expect(page.locator('.gs-yuvalar b[data-iz]')).toHaveCount(0);
  await taslarOturdu(page);
  for (const b of await page.locator('.gs-tas').all()) expect(Math.round(Math.min(...Object.values((await b.boundingBox())!).slice(2)))).toBeGreaterThanOrEqual(64);
  // Çeldirici taş: sıra ilerlemez
  const celdirici = page.locator('.gs-tas').filter({ hasNot: page.locator('[data-kullanildi]') }).and(page.locator(harf.map((h) => ':not([data-harf="' + h + '"])').join('')));
  await celdirici.first().click();
  await expect(page.locator('.gs-yuvalar li[data-dolu]')).toHaveCount(0);
  for (const [i, h] of harf.entries()) {
    await page.locator('.gs-tas:not([data-kullanildi])[data-harf="' + h + '"]').first().click();
    await expect(page.locator('.gs-yuvalar li[data-dolu]')).toHaveCount(i + 1);
    await expect(page.locator('.gs-dilim.gs-kalk')).toHaveCount(i + 1);
  }
  await expect(page.locator('.gs-yuvalar b')).toHaveText(harf);
  await expect(oyun).toHaveAttribute('data-evre', 'bitti', { timeout: 30_000 });
  // Bitiş ekranı: büyük eşya, altında yalnız iki yazısız canlı düğme; hiçbiri ekrandan taşmaz.
  await expect(page.locator('.gs-esya')).toHaveAttribute('alt', 'Kar küresi');
  await expect(page.locator('.gs-hediye button')).toHaveCount(2);
  await expect(page.locator('.gs-hediye')).toHaveText('');
  await page.locator('.gs-dugmeler').evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((x) => x.finished.catch(() => undefined))));
  const esya = (await page.locator('.gs-esya').boundingBox())!;
  expect(esya.height).toBeGreaterThan(390 * .45);
  for (const b of await page.locator('.gs-hediye button').all()) {
    const k = (await b.boundingBox())!;
    expect(Math.min(k.width, k.height)).toBeGreaterThanOrEqual(64);
    expect(k.y).toBeGreaterThanOrEqual(esya.y + esya.height - 4);
    expect(k.y + k.height).toBeLessThanOrEqual(390);
  }
  await expect.poll(() => calindi(page, 'surpriz-bitti'), { timeout: 15_000 }).toBe(true);
  await page.locator('.gs-raf').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'surpriz-raf');
  await expect(page.locator('.sr-esya')).toHaveCount(1);
  await expect(page.locator('.sr-esya[data-id="kar-kuresi"]')).toHaveClass(/sr-yeni/);
  await expect(page.locator('.at-surpriz-raf')).toHaveAttribute('data-evre', 'hazir');
  await expect(page.locator('.sr-esya')).toBeVisible();
  await expect(page.locator('.sr-ucan')).toHaveCount(0);
  await expect(page.locator('.sr-sahne')).toHaveAttribute('aria-label', 'Sürpriz rafı: 1 / 20');
  // Haritaya dönünce bugünün tahtası yok; yeniden açınca da yok (günde bir).
  await page.locator('.at-geri').click();
  await expect(page.locator('.hr-kap')).toBeVisible();
  await expect(page.locator('.hr-surpriz')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.hr-tas').first()).toBeVisible();
  await expect(page.locator('.hr-surpriz')).toHaveCount(0);
  // Ceren'in sınıfında yeşil yıldızlı kutu sürpriz rafını açar.
  await page.locator('.at-oda-ac').click();
  await page.locator('.oda-surpriz-ac').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'surpriz-raf');
  await expect(page.locator('.sr-esya')).toHaveCount(1);
  await page.locator('.at-geri').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'oda');
});

test('2–3 yaşta yuvalarda harfin izi var, çeldirici yok; bir yanlıştan sonra doğru taş zıplar', async ({ page }) => {
  await kur(page, 3);
  await page.goto('./alfabe/?test=1');
  await page.locator('.hr-surpriz').click();
  const sozcuk = (await page.locator('.gs').getAttribute('data-sozcuk'))!;
  const harf = [...sozcuk.toLocaleUpperCase('tr')];
  await expect(page.locator('.gs-tas')).toHaveCount(harf.length);
  await expect(page.locator('.gs-yuvalar b[data-iz]')).toHaveCount(harf.length);
  const yanlis = harf.findIndex((h) => h !== harf[0]);
  test.skip(yanlis < 0, 'sözcüğün bütün harfleri aynı');
  await page.locator('.gs-tas[data-harf="' + harf[yanlis] + '"]').first().click();
  await expect(page.locator('.gs-tas.gs-ipucu')).toHaveAttribute('data-harf', harf[0]);
});

for (const boy of BOYLAR) test('sınıf ' + boy.width + ' × ' + boy.height + ': yuvalar tahtanın, taşlar masanın içinde; sürüklenen doğru taş oturur, yanlış ve dışarıda bırakılan taş masaya döner', async ({ page }) => {
  await page.setViewportSize(boy);
  await kur(page);
  await page.addInitScript(() => {
    const d = new Date(), gun = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    localStorage.setItem('minkino-alfabe-surpriz-v1', JSON.stringify({ gunler: { [gun]: { id: 'robot' } }, esyalar: [] }));
  });
  await page.goto('./alfabe/?test=1');
  await page.locator('.hr-surpriz').click();
  await taslarOturdu(page);
  const k = async (sec: string) => (await page.locator(sec).boundingBox())!;
  const s = await k('.gs-sinif'), o = s.width / 1672;
  // Tahta, masa ve saksı ekranda bütün; iPad'de çizimin tamamı görünür.
  expect(s.x + 26 * o).toBeGreaterThanOrEqual(0); expect(s.x + 1648 * o).toBeLessThanOrEqual(boy.width + .5);
  expect(s.y + 116 * o).toBeGreaterThanOrEqual(0); expect(s.y + 851 * o).toBeLessThanOrEqual(boy.height);
  if (boy.height > 600) { expect(s.y).toBeGreaterThanOrEqual(0); expect(s.y + s.height).toBeLessThanOrEqual(boy.height + .5); }
  for (const y of await page.locator('.gs-yuvalar li').all()) {
    const b = (await y.boundingBox())!;
    expect(b.width).toBeGreaterThanOrEqual(56);
    expect(b.x).toBeGreaterThanOrEqual(s.x + 246 * o); expect(b.x + b.width).toBeLessThanOrEqual(s.x + 1425 * o);
    expect(b.y).toBeGreaterThanOrEqual(s.y + 158 * o); expect(b.y + b.height).toBeLessThanOrEqual(s.y + 571 * o);
  }
  for (const t of await page.locator('.gs-tas > img').all()) {
    const b = (await t.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(s.x + 180 * o); expect(b.x + b.width).toBeLessThanOrEqual(s.x + 1491 * o);
    expect(b.y).toBeGreaterThanOrEqual(s.y + 676 * o); expect(b.y + b.height).toBeLessThanOrEqual(s.y + 818 * o);
  }
  const gotur = async (tas: string, x: number, y: number) => {
    const b = await k(tas);
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
    await page.mouse.move(x, y, { steps: 6 }); await page.mouse.up();
  };
  const evde = await k('.gs-tas[data-harf="T"]'), tahta = await k('.gs-tahta');
  const dondu = async () => { await expect(page.locator('.gs-tas.gs-ucan')).toHaveCount(0); await taslarOturdu(page); const b = await k('.gs-tas[data-harf="T"]'); expect(Math.abs(b.x - evde.x) + Math.abs(b.y - evde.y)).toBeLessThan(1); };
  // Duvarda bırakılan taş ceza olmadan döner; tahtanın boş yerinde bırakılan sırasız harf de sekip döner.
  await gotur('.gs-tas[data-harf="T"]', 40, boy.height * .45); await dondu();
  await gotur('.gs-tas[data-harf="T"]', tahta.x + tahta.width * .25, tahta.y + tahta.height / 2); await dondu();
  await expect(page.locator('.gs-yuvalar li[data-dolu]')).toHaveCount(0);
  // Kendi yuvasının üstünde bırakılan harf, sırası gelmese de oraya oturur; ilk harf tahtanın her yerinden yuvasına uçar.
  const son = await k('.gs-yuvalar li:last-child');
  await gotur('.gs-tas[data-harf="T"]', son.x + son.width / 2, son.y + son.height / 2);
  await expect(page.locator('.gs-yuvalar li:last-child[data-dolu] b')).toHaveText('T');
  await gotur('.gs-tas[data-harf="R"]', tahta.x + tahta.width * .25, tahta.y + tahta.height / 2);
  await expect(page.locator('.gs-yuvalar li:first-child[data-dolu] b')).toHaveText('R');
  for (const h of ['O', 'B', 'O']) await page.locator('.gs-tas:not([data-kullanildi])[data-harf="' + h + '"]').first().click();
  await expect(page.locator('.gs-yuvalar b')).toHaveText([...'ROBOT']);
  await expect(page.locator('.gs')).toHaveAttribute('data-evre', 'bitti', { timeout: 30_000 });
});

for (const boy of BOYLAR) for (const n of [0, 1, 8, 20]) test('raf ' + n + ' eşyayla, ' + boy.width + ' × ' + boy.height + ': dolap bütün, eşyalar raf çizgisinde, geri düğmesi boşta', async ({ page }) => {
  await page.setViewportSize(boy);
  await kur(page);
  await page.addInitScript(([esyalar]) => localStorage.setItem('minkino-alfabe-surpriz-v1', JSON.stringify({ gunler: {}, esyalar })), [SURPRIZ_SIRASI.slice(0, n)]);
  await page.goto('./alfabe/?test=1');
  await page.locator('.at-oda-ac').click();
  await page.locator('.oda-surpriz-ac').click();
  await expect(page.locator('.sr-esya')).toHaveCount(n);
  // Henüz gelmeyen göz bomboş: kutu, çizgi, yazı yok.
  await expect(page.locator('.sr-sahne > *')).toHaveCount(n + 1);
  await expect(page.locator('.sr-sahne')).toHaveText('');
  const s = (await page.locator('.sr-sahne').boundingBox())!, o = s.width / 1672;
  expect(s.x + 155 * o).toBeGreaterThanOrEqual(0);
  expect(s.x + 1518 * o).toBeLessThanOrEqual(boy.width);
  expect(s.y).toBeGreaterThanOrEqual(-.5);
  expect(s.y + s.height).toBeLessThanOrEqual(boy.height + .5);
  const g = (await page.locator('.at-geri').boundingBox())!;
  for (const [i, b] of (await page.locator('.sr-esya').all()).entries()) {
    const dokun = (await b.boundingBox())!, r = (await b.locator('img').boundingBox())!;
    expect(Math.min(dokun.width, dokun.height)).toBeGreaterThanOrEqual(64);
    expect(r.width / o).toBeCloseTo(150, 0);
    expect(Math.abs((r.x + r.width / 2 - s.x) / o - [347, 591, 836, 1081, 1325][i % 5])).toBeLessThan(1.5);
    expect(Math.abs((r.y + (r.height * 472) / 480 - s.y) / o - [277, 468, 659, 852][Math.floor(i / 5)])).toBeLessThan(1.5);
    expect(g.x + g.width <= dokun.x || g.y + g.height <= dokun.y).toBe(true);
  }
  if (n) { await page.locator('.sr-esya').last().click(); await expect(page.locator('.sr-esya').last()).toHaveClass(/sr-oyna/); }
});

test('raf doluyken gün yine oynanır: raftaki bir eşya çıkar, 20 eşya aynen kalır', async ({ page }) => {
  await kur(page);
  await page.addInitScript(([esyalar]) => { if (!localStorage.getItem('minkino-alfabe-surpriz-v1')) localStorage.setItem('minkino-alfabe-surpriz-v1', JSON.stringify({ gunler: {}, esyalar })); }, [SURPRIZ_SIRASI]);
  await page.goto('./alfabe/?test=1');
  await page.locator('.hr-surpriz').click();
  for (const h of [...(await page.locator('.gs').getAttribute('data-sozcuk'))!.toLocaleUpperCase('tr')]) {
    const dolu = await page.locator('.gs-yuvalar li[data-dolu]').count();
    await page.locator('.gs-tas:not([data-kullanildi])[data-harf="' + h + '"]').first().click();
    await expect(page.locator('.gs-yuvalar li[data-dolu]')).toHaveCount(dolu + 1);
  }
  await expect(page.locator('.gs')).toHaveAttribute('data-evre', 'bitti', { timeout: 30_000 });
  await expect.poll(() => calindi(page, 'surpriz-dolu'), { timeout: 15_000 }).toBe(true);
  await page.locator('.gs-raf').click();
  await expect(page.locator('.at-surpriz-raf')).toHaveAttribute('data-evre', 'hazir');
  await expect(page.locator('.sr-esya:visible')).toHaveCount(20);
  await page.reload();
  await expect(page.locator('.hr-tas').first()).toBeVisible();
  await expect(page.locator('.hr-surpriz')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-alfabe-surpriz-v1')!).esyalar.length)).toBe(20);
});

test('sürpriz kapalıyken tahta görünmez', async ({ page }) => {
  await kur(page);
  await page.goto('./alfabe/?test=1&surpriz=0&oda=1');
  await expect(page.locator('.hr-tas').first()).toBeVisible();
  await expect(page.locator('.hr-surpriz')).toHaveCount(0);
  await page.locator('.at-oda-ac').click();
  await expect(page.locator('.oda-surpriz-ac')).toHaveCount(0);
});
