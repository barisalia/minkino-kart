import { expect, test, type Page } from '@playwright/test';

/**
 * Kino kitapları (/kitap/): sayfa dönerken rafa çıkış ve hızlı çevirme (AG-27, 27 Aralık).
 *  (1) yaprak dönerken ya da bırakılan yaprak giderken rafa çıkılırsa çevirme iptal olur: raftayken sevinç başlamaz, kitap bitmiş sayılmaz, sıradaki kitap normal açılır
 *      (raf müziği de nota çaldığı için çalan nota sayılmaz, sevincin kendisine bakılır)
 *  (2) yavaş bağlantıda art arda çevirince sayfa boş resimle, boş konuşan yüzüyle gelmez; hiç gelmeyen resim de çevirmeyi kilitlemez
 */
test.beforeEach(({}, info) => test.skip(info.project.name !== 'iphone', 'yalnız telefon projesinde (boyutu test kendisi verir)'));

type K = { durum(): string; sayfa(): number; cevriliyor(): boolean; sevinc(): number; cevir(y: 1 | -1): Promise<void> };
const sor = <T>(page: Page, ne: 'durum' | 'sayfa' | 'cevriliyor' | 'sevinc'): Promise<T> => page.evaluate((ne) => (window as unknown as { __kitap: K }).__kitap[ne]() as never, ne);
const bitti = (page: Page, kitap: string): Promise<unknown> => page.evaluate((k) => Object.entries(localStorage).map(([, v]) => { try { return JSON.parse(v)?.kitaplar?.[k]?.bitti; } catch { return undefined; } }).find((v) => v !== undefined) ?? 0, kitap);

async function hazirla(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1180, height: 820 });
}
async function ac(page: Page, kitap: string): Promise<void> {
  await page.locator(`.kt-raf-kapak[data-kitap="${kitap}"]`).click(); await page.locator('.kt-mod-sec[data-mod="bak"]').click(); await expect.poll(() => sor(page, 'durum')).toBe('acik'); await expect.poll(() => sor(page, 'cevriliyor')).toBe(false);
}
/** Sondan bir önceki sayfaya kadar çevirir; son sayfanın numarasını döndürür. */
async function sonaYakin(page: Page): Promise<number> {
  const son = await page.evaluate(async () => { const k = (window as unknown as { __kitap: K }).__kitap; for (let i = 0; i < 40 && !document.querySelector('.kt-sonda'); i++) { await k.cevir(1); await new Promise((r) => setTimeout(r, 30)); } const n = k.sayfa(); await k.cevir(-1); return n; });
  await expect.poll(() => sor(page, 'cevriliyor')).toBe(false); await page.waitForTimeout(400); return son;
}

for (const yol of ['köşeden', 'sürükleyerek'] as const) test(`son sayfaya ${yol} çevirirken rafa çıkınca sevinç başlamaz, kitap bitmiş sayılmaz`, async ({ page }) => {
  test.setTimeout(120000); await hazirla(page); await page.goto('kitap/'); await ac(page, 'okul'); const son = await sonaYakin(page); expect(await sor(page, 'sayfa')).toBe(son - 1);
  const onceki = await bitti(page, 'okul'), sevinc = await sor<number>(page, 'sevinc'), kutu = (await page.locator('.kt-kitap').boundingBox())!;
  // Çıkış, çocuğun parmağı kalktıktan 80 ms sonra: yaprak hâlâ dönerken.
  await page.evaluate((olay) => { document.addEventListener(olay, () => { setTimeout(() => { (window as unknown as { __cikis: boolean }).__cikis = (window as unknown as { __kitap: K }).__kitap.cevriliyor(); document.querySelector<HTMLElement>('.kt-geri')!.click(); }, 80); }, { once: true, capture: true }); }, yol === 'köşeden' ? 'click' : 'pointerup');
  if (yol === 'köşeden') await page.locator('.kt-kose-ileri').click({ force: true });
  else { const y = kutu.y + kutu.height * .5; await page.mouse.move(kutu.x + kutu.width * .9, y); await page.mouse.down(); await page.mouse.move(kutu.x + kutu.width * .55, y, { steps: 8 }); await page.mouse.up(); }
  await expect.poll(() => sor(page, 'durum')).toBe('raf'); expect(await page.evaluate(() => (window as unknown as { __cikis: boolean }).__cikis), 'çıkarken yaprak dönüyordu').toBe(true); expect(await sor(page, 'cevriliyor')).toBe(false); await page.waitForTimeout(1500);
  expect(await sor(page, 'sevinc')).toBe(sevinc); expect(await bitti(page, 'okul')).toBe(onceki); await expect(page.locator('.kt-yaprak')).toHaveCount(0);
  // Sıradaki kitap normal açılır ve çevrilir.
  await ac(page, 'kurabiye'); const s = await sor<number>(page, 'sayfa'); await page.evaluate(() => (window as unknown as { __kitap: K }).__kitap.cevir(1)); expect(await sor(page, 'sayfa')).toBe(s + 1);
});

test('yavaş bağlantıda art arda çevirince resim ve konuşan yüzler boş gelmez', async ({ page }) => {
  test.setTimeout(120000); await hazirla(page); await page.goto('kitap/'); await ac(page, 'okul');
  // Araya giren `route` tarayıcı belleğini kapatır; yalnız gecikme verilir. Çevirme 760 ms sürer, resim ondan geç gelir.
  const cdp = await page.context().newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 950, downloadThroughput: -1, uploadThroughput: -1 }); const bos: string[] = [];
  for (let i = 0; i < 9; i++) bos.push(...await page.evaluate(async () => { const k = (window as unknown as { __kitap: K }).__kitap; await k.cevir(1); return [...document.querySelectorAll<HTMLImageElement>('.kt-kitap .kt-zemin, .kt-kitap .kt-kim img')].filter((e) => !e.complete || !e.naturalWidth).map((e) => `s${k.sayfa()} ${e.src.split('/').pop()!.split('?')[0]}`); }));
  expect(bos).toEqual([]);
});

test('hiç gelmeyen resim çevirmeyi kilitlemez', async ({ page }) => {
  test.setTimeout(60000); await hazirla(page); await page.route((u) => /okul\/s02[^/]*\.webp$/.test(u.pathname) && !u.searchParams.has('import'), () => {}); await page.goto('kitap/', { waitUntil: 'domcontentloaded' }); await ac(page, 'okul');
  const sure = await page.evaluate(async () => { const k = (window as unknown as { __kitap: K }).__kitap, t = performance.now(); while (k.sayfa() < 3) await k.cevir(1); return performance.now() - t; }); expect(sure).toBeLessThan(6500); expect(await sor(page, 'cevriliyor')).toBe(false);
});
