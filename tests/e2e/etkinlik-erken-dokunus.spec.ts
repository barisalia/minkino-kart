/**
 * İçindekilere dönülürken sayfa daha çevriliyorken görünen resme basan çocuğun oyunu açılır; hoparlör yerinde kalır. Geliştirme sunucusuna karşı:
 * npx playwright test -c playwright.gelistirme.config.ts tests/e2e/etkinlik-erken-dokunus.spec.ts --project=ipad-yatay --workers=1
 */
import { expect, test, type Page } from '@playwright/test';

const EKRAN = { ipad: [1180, 820], telefon: [844, 390], eski: [1024, 768] } as const;
const sayfa = (page: Page): Promise<string | undefined> => page.evaluate(() => document.body.dataset.sayfa);
/** Adressiz kitap girişi ana menünün Etkinlik Kitapları bölümüne döner. */
const kitapAc = async (page: Page, kitap: string): Promise<string[]> => {
  await page.goto('etkinlik/', { waitUntil: 'domcontentloaded' });
  const panel = page.locator('.ym-panel[data-bolum=etkitap]');
  await expect(panel.locator('.ym-icerik-kap')).toHaveCount(8, { timeout: 20000 });
  await page.locator('#acilis').waitFor({ state: 'detached' });
  if (await page.locator('.ym-yas-katman').count()) {
    await page.locator('.ym-yas-katman.yt-hazir').getByRole('button', { name: '2 yaş', exact: true }).click();
    await page.locator('.ym-yas-katman').waitFor({ state: 'detached' });
  }
  const kart = panel.getByRole('button', { name: '2 yaş Başlangıç', exact: true });
  await expect(kart).toHaveAttribute('data-oyun', 'etkinlik/' + kitap);
  const b = (await kart.boundingBox())!;
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForSelector('body[data-sayfa=icindekiler][data-durum=oyun]', { timeout: 20000 });
  expect(new URL(page.url()).searchParams.get('kitap')).toBe(kitap);
  return page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#acik-sayfa .kucuk')].map((e) => e.dataset.ad!));
};
const orta = (page: Page, ad: string): Promise<number[]> => page.evaluate((a) => { const r = document.querySelector(`#acik-sayfa .kucuk[data-ad="${a}"]`)!.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ad);
/** Resim göründüğü ilk anda, içindekiler daha oturmadan basar; o anda hangi sayfanın açık sayıldığını döndürür. */
const erkenBas = async (page: Page, ad: string, [x, y]: number[]): Promise<string | undefined> => {
  await page.waitForFunction(([a, px, py]) => (document.elementFromPoint(px as number, py as number)?.closest<HTMLElement>('.kucuk'))?.dataset.ad === a, [ad, x, y] as const, { polling: 'raf', timeout: 8000 });
  const once = await sayfa(page); await page.mouse.click(x, y); return once;
};

for (const [ad, [width, height]] of Object.entries(EKRAN)) test(`${ad}: çevirme sürerken basılan resim, sayfa oturunca bir kez açılır; hoparlör görünür`, async ({ browser }) => {
  test.setTimeout(100_000);
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, baseURL: test.info().project.use.baseURL }), page = await c.newPage(), hata: string[] = []; page.on('pageerror', (e) => hata.push(String(e)));
  const l = await kitapAc(page, 'y2-baslangic'), yer = await Promise.all(l.map((a) => orta(page, a))); expect(l.length).toBeGreaterThan(2);
  await page.evaluate(() => { const w = window as unknown as { __gecti: string[] }; w.__gecti = []; new MutationObserver(() => { const s = document.body.dataset.sayfa!; if (w.__gecti.at(-1) !== s) w.__gecti.push(s); }).observe(document.body, { attributeFilter: ['data-sayfa'] }); });
  await page.mouse.click(yer[0][0], yer[0][1]); await page.waitForFunction(() => /^\d+$/.test(document.body.dataset.sayfa ?? '')); const ilk = (await sayfa(page))!; await page.waitForTimeout(500);
  // Biten oyunda hoparlör gizlenir; içindekilere dönünce geri gelir.
  await page.evaluate(() => { document.getElementById('dinle')!.hidden = true; }); await page.locator('#ev').click();
  const once = await erkenBas(page, l[1], yer[1]); expect(once, 'dokunuş çevirme bitmeden yapıldı').toBe(ilk);
  await expect(page.locator('#dinle')).toBeVisible(); await page.mouse.click(yer[1][0], yer[1][1]); // sabırsız çocuk bir daha basar
  await page.waitForFunction((a) => ![a, 'icindekiler'].includes(document.body.dataset.sayfa ?? ''), ilk, { timeout: 12000 }); await page.waitForTimeout(1800);
  const gecti = await page.evaluate(() => (window as unknown as { __gecti: string[] }).__gecti); expect(gecti).toHaveLength(3); expect(gecti.slice(0, 2)).toEqual([ilk, 'icindekiler']); expect(Number(gecti[2])).not.toBe(Number(ilk));
  expect(await page.evaluate(() => localStorage.getItem('minkino-etkinlik-kitabi-y2-baslangic'))).toBe(l[1]);
  // Basmayan çocukta hiçbir oyun kendiliğinden açılmaz.
  await page.locator('#ev').click(); await page.waitForSelector('body[data-sayfa=icindekiler]'); await page.waitForTimeout(1500); expect(await sayfa(page)).toBe('icindekiler'); await expect(page.locator('#dinle')).toBeVisible();
  expect(hata).toEqual([]); await c.close();
});
