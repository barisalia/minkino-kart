import { test, expect, type Page } from '@playwright/test';

// Ceren'in Deney Masası · tekrar oynama: üç deneyin ikinci hâli (?hal=2), gelişe göre değişen açılış ve sürpriz yeri,
// deney sonunda Ceren'in "neden?" sorusu. Geçici çizimlerle test kipinde (?ekran=ceren&test=1&hizli=1).
test.use({ viewport: { width: 1024, height: 768 } });
test.setTimeout(180_000);
const FON = { w: 1672, h: 941 };
async function fon(page: Page, x: number, y: number) {
  const r = (await page.locator('#sahne').boundingBox())!;
  return { x: r.x + (x / FON.w) * r.width, y: r.y + (y / FON.h) * r.height };
}
async function merkez(page: Page, sec: string) { const b = (await page.locator(sec).first().boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }
/** ust: tutma noktası öğenin boyunun bu kesrinde (sepette öndeki eşya arkadakinin alt yarısını örter; görünen üst kısmından tutulur). */
async function surukle(page: Page, sec: string, yol: [number, number][], ust = 0.5) {
  const b0 = (await page.locator(sec).first().boundingBox())!;
  const m = { x: b0.x + b0.width / 2, y: b0.y + b0.height * ust };
  await page.mouse.move(m.x, m.y); await page.mouse.down();
  for (const [x, y] of yol) { const h = await fon(page, x, y); await page.mouse.move(h.x, h.y, { steps: 8 }); }
  await page.mouse.up();
}
const adim = (page: Page, a: string | RegExp, ms = 20_000) => expect(page.locator('#sahne')).toHaveAttribute('data-adim', a, { timeout: ms });
const calindi = (page: Page) => page.evaluate(() => (window as unknown as { __masa: { calinan: string[] } }).__masa.calinan);
const ac = (page: Page, deney: string, yas = 6, hal = 2) => page.goto(`./deney/?ekran=ceren&test=1&hizli=1&yas=${yas}&hal=${hal}&deney=${deney}`);
async function nedenVeBitis(page: Page) {
  await adim(page, 'neden-bekle', 30_000);
  await page.locator('.cm-neden-kart[data-dogru="true"]').click();
  await adim(page, 'bitti', 30_000);
  await expect(page.locator('.cm-masaya')).toBeVisible({ timeout: 15_000 });
}
const YUZER: Record<string, boolean> = { elma: true, tas: false, anahtar: false, 'tahta-kasik': true, 'plastik-top': true, yaprak: true, 'madeni-para': false, 'oyuncak-ordek': true };

test('batar-yüzer ikinci hâl: önce her eşyayı tahmin sepetine koy, sonra suya bırakıp dene; yanlış tahminde ceza yok', async ({ page }) => {
  await ac(page, 'batar-yuzer');
  await expect(page.locator('#sahne')).toHaveAttribute('data-hal', '2');
  await adim(page, 'tahmin-sepet');
  const nesneler = await page.locator('.cm-nesne').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.nesne!));
  expect(nesneler.length).toBe(5);
  // İlk eşya bilerek yanlış sepete (yanlış tahmin), ötekiler doğru sepete
  for (const [i, n] of nesneler.entries()) {
    const yuzer = i === 0 ? !YUZER[n] : YUZER[n];
    await surukle(page, `.cm-nesne[data-nesne="${n}"]`, [[yuzer ? 1372 : 275, yuzer ? 792 : 802]]);
    await expect(page.locator(`.cm-nesne[data-nesne="${n}"]`)).toHaveAttribute('data-tahmin', yuzer ? 'yuzer' : 'batar');
  }
  await adim(page, 'dene');
  // Hızlı el: eşyalar sonuç beklenmeden art arda bırakılır; sıraya girip teker teker suya düşer.
  for (const n of nesneler) { await surukle(page, `.cm-nesne[data-nesne="${n}"]`, [[810, 520], [810, 640]], 0.25); await page.waitForTimeout(150); }
  for (const n of nesneler) await expect(page.locator(`.cm-nesne[data-nesne="${n}"]`)).toHaveAttribute('data-sonuc', /tuttu|tutmadi/, { timeout: 30_000 });
  await expect(page.locator(`.cm-nesne[data-nesne="${nesneler[0]}"]`)).toHaveAttribute('data-sonuc', 'tutmadi');
  await expect(page.locator('.cm-nesne[data-sonuc="tuttu"]')).toHaveCount(4);
  expect(await calindi(page)).toEqual(expect.arrayContaining(['cm-by2-giris', 'cm-by2-dene', 'cm-by2-yanlis']));
  await nedenVeBitis(page);
  await page.locator('.cm-masaya').click();
  expect(await page.evaluate(() => localStorage.getItem('minkino-ceren-masa-hal2-v1'))).toBe('{"batar-yuzer":1}');
});

test('buz ikinci hâl: üç buzu koy, tuzluğu sallayıp tuz serp, tahmin, zaman; ılık su birinci, tuzlu buz tuzsuzdan önce erir', async ({ page }) => {
  await ac(page, 'buz');
  await adim(page, 'koy');
  for (const [x, y] of [[555, 830], [885, 830], [1310, 790]]) await surukle(page, '.cm-buz:not([disabled])', [[x, y]]);
  await adim(page, 'tuz');
  // Tuzluk tuzlu tabağın üstünde sağa sola sallanır
  const yol: [number, number][] = [[900, 520]];
  for (let i = 0; i < 8; i++) yol.push([i % 2 ? 840 : 960, 520]);
  await surukle(page, '.cm-bz-tuzluk', yol);
  await expect(page.locator('#sahne')).toHaveAttribute('data-tuz', 'serpildi', { timeout: 10_000 });
  await expect(page.locator('.cm-buz.cm-tuzlu')).toHaveCount(1);
  await adim(page, 'tahmin');
  await page.locator('.cm-buz-yeri[data-yer="su"]').click({ force: true });
  await adim(page, 'zaman');
  for (let i = 1; i <= 4; i++) {
    await expect(page.locator('#sahne')).toHaveAttribute('data-zaman', String(i - 1), { timeout: 15_000 });
    await page.locator('.cm-kum').click({ force: true });
    await expect(page.locator('#sahne')).toHaveAttribute('data-zaman', String(i), { timeout: 15_000 });
  }
  await expect(page.locator('.cm-buz[data-yer="su"]')).toHaveAttribute('data-hal', 'yok');
  await expect(page.locator('.cm-buz[data-yer="tuz"]')).toHaveAttribute('data-hal', 'su');
  await expect(page.locator('.cm-buz[data-yer="duz"]')).toHaveAttribute('data-hal', 'az');
  expect(await calindi(page)).toEqual(expect.arrayContaining(['cm-bz2-giris', 'cm-bz2-tuz', 'cm-bz2-tahmin', 'cm-bz2-su', 'cm-bz2-sonuc']));
  await nedenVeBitis(page);
});

test('renkler ikinci hâl: üç küçük bardakta yeşil, turuncu, mor; yanlış karışımda ipucu; hepsi büyük bardakta kahverengi', async ({ page }) => {
  await ac(page, 'renkler');
  await expect(page.locator('.cm-rk2-kap')).toHaveCount(3);
  const KARISIM: Record<string, [string, string]> = { yesil: ['sari', 'mavi'], turuncu: ['kirmizi', 'sari'], mor: ['kirmizi', 'mavi'] };
  const YANLIS: Record<string, [string, string]> = { yesil: ['kirmizi', 'sari'], turuncu: ['sari', 'mavi'], mor: ['sari', 'mavi'] };
  const hedefler = await page.locator('.cm-rk2-kap').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.hedef!));
  expect([...hedefler].sort()).toEqual(['mor', 'turuncu', 'yesil']);
  const dok = async (i: number, renkler: [string, string]) => {
    for (const r of renkler) {
      await adim(page, 'dok');
      await surukle(page, `.cm-rk-sise[data-renk="${r}"]`, [[640 + i * 190, 790]]);
      await page.waitForTimeout(450);
    }
    await adim(page, 'calkala');
    await page.locator('.cm-rk2-kap').nth(i).click({ force: true });
  };
  for (const [i, k] of hedefler.entries()) {
    if (i === 0) {
      await dok(i, YANLIS[k]);
      await expect.poll(async () => (await calindi(page)).includes('rk-ipucu-' + k), { timeout: 15_000 }).toBe(true);
    }
    await dok(i, KARISIM[k]);
    await expect(page.locator('.cm-rk2-kap').nth(i).locator('.cm-rk-su')).toHaveAttribute('data-renk', k, { timeout: 10_000 });
  }
  await adim(page, 'buyuk-dok');
  for (let i = 0; i < 3; i++) {
    await surukle(page, `.cm-rk2-kap >> nth=${i}`, [[840, 555], [840, 595]]);
    await expect(page.locator('#sahne')).toHaveAttribute('data-dokulen', String(i + 1), { timeout: 10_000 });
    await page.waitForTimeout(400);
  }
  await adim(page, 'buyuk-karistir');
  await page.locator('.cm-rk2-dokun').click({ force: true });
  await expect(page.locator('.cm-rk-su[data-renk="kahve"]')).toHaveCount(1, { timeout: 10_000 });
  expect(await calindi(page)).toEqual(expect.arrayContaining(['cm-rk2-giris', 'cm-rk2-bardak', 'cm-rk2-dok', 'cm-rk2-sonuc']));
  await nedenVeBitis(page);
});

test('ikinci geliş: açılış cümlesi değişir; oyuncak tekne bu kez güneşteki buzda; bitince Defter için ayrı sayı', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('tohum')) { sessionStorage.setItem('tohum', '1'); localStorage.setItem('minkino-ceren-masa-v1', JSON.stringify({ buz: 1 })); } });
  await ac(page, 'buz', 3, 1);
  await adim(page, 'koy');
  for (const [x, y] of [[555, 830], [885, 830], [1310, 790]]) await surukle(page, '.cm-buz:not([disabled])', [[x, y]]);
  await adim(page, 'zaman');
  for (let i = 1; i <= 4; i++) {
    await expect(page.locator('#sahne')).toHaveAttribute('data-zaman', String(i - 1), { timeout: 15_000 });
    await page.locator('.cm-kum').click({ force: true });
    await expect(page.locator('#sahne')).toHaveAttribute('data-zaman', String(i), { timeout: 15_000 });
  }
  await expect(page.locator('#sahne')).toHaveAttribute('data-surpriz', 'tekne');
  const c = await calindi(page);
  expect(c).toContain('cm-acilis-bz');
  expect(c).not.toContain('bz-giris');
  // Tekne bu kez güneşteki buzda saklı: güneşteki buz eriyince çıkar (canlı balık yok).
  expect(c.indexOf('cm-tekne')).toBeGreaterThan(c.indexOf('bz-gunes-eridi'));
  expect(c).not.toContain('cm-balik');
  await nedenVeBitis(page);
  await page.locator('.cm-masaya').click();
  expect(await page.evaluate(() => [localStorage.getItem('minkino-ceren-masa-v1'), localStorage.getItem('minkino-ceren-masa-hal2-v1')])).toEqual(['{"buz":2}', null]);
});
