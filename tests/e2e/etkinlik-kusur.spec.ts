/**
 * Kitap oyunlarında çocuğu yanıltan sözler (24 Aralık, YR-10): ekrandaki hâl ile söylenen söz karşılaştırılır.
 * E2E_ADRES=http://localhost:5189/ npx playwright test -c playwright.gelistirme.config.ts tests/e2e/etkinlik-kusur.spec.ts --project=ipad-yatay --workers=1
 */
import { expect, test, type Page } from '@playwright/test';
import { oyuncu } from './etkinlik-oyuncu.mjs';

/** Sayfayı açar; söylenen her sözün adı window.__soz'a yazılır. */
const ac = async (page: Page, sayfa: number, cabuk = false): Promise<string[]> => {
  // cabuk: konuşma kapalı, her söz 0,3 saniyede biter.
  if (cabuk) await page.addInitScript(() => localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ ayarlar: { konusma: false } })));
  const hata: string[] = []; page.on('pageerror', (e) => hata.push(String(e)));
  await page.route('**/etkinlik/src/ses.ts*', async (r) => { const y = await r.fetch(), t = (await y.text()).replace(/\b1100\b/, cabuk ? '300' : '1100'), b = t.replace(/(export function soyle\(cumle(?:: string)?\)[^{]*\{)/, '$1 (window.__soz ??= []).push(cumle);'); expect(b).not.toBe(t); await r.fulfill({ response: y, body: b }); });
  await page.goto('etkinlik/?sayfa=' + sayfa); await page.waitForSelector(`body[data-sayfa="${sayfa}"][data-durum=oyun]`); return hata;
};
const soz = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __soz?: string[] }).__soz ?? []);
type Kopru = { mesgul: boolean; dere: number; esya: Record<string, [number, number]>; yer: Record<string, [number, number]> };

test('güneş: gece ufkun solunda da baykuşu uyandırır; karanlıkta bırakınca söz gelir', async ({ page }) => {
  test.setTimeout(90000); const hata = await ac(page, 28), y = oyuncu(page), gunes = async (t: number): Promise<void> => { const [a, b] = await y.kutu(y.res('gunes')); await y.tasi([a, b], await y.nokta(720 + 1280 * t, 600)); };
  await expect.poll(() => soz(page), { timeout: 15000 }).toContain('gu-1');
  await gunes(.028); await expect.poll(() => soz(page)).toContain('gu-karanlik'); await page.waitForTimeout(2300);
  for (const [i, t] of [.15, .5].entries()) await y.dek(async () => (await y.tik()) > i, () => gunes(t), 1300);
  await expect.poll(() => soz(page), { timeout: 15000 }).toContain('gu-3'); await gunes(-.05); await expect.poll(() => soz(page), { timeout: 8000 }).toContain('gu-oldu3'); await expect.poll(() => soz(page), { timeout: 15000 }).toContain('gu-4');
  await page.waitForTimeout(500); expect(await y.opak('baykus-uyur')).toHaveLength(1); expect(hata).toEqual([]);
});

test('köprü: parça taşın ötesine konunca Bulut gelmiş gibi konuşulmaz; ekmek onu taşımış sayılmaz', async ({ page }) => {
  test.setTimeout(90000); const hata = await ac(page, 9), y = oyuncu(page), d = (): Promise<Kopru> => page.evaluate(() => (window as unknown as { __kp: () => Kopru }).__kp()), bos = (dere: number): Promise<void> => expect.poll(async () => { const q = await d(); return !q.mesgul && q.dere === dere; }, { timeout: 30000 }).toBe(true);
  const koy = async (a: string, yer: string): Promise<void> => { const q = await d(); await y.tasi(await y.nokta(...q.esya[a]), await y.nokta(...q.yer[yer])); await page.waitForTimeout(300); };
  await bos(0); await koy('kutuk', 'tek'); await page.waitForTimeout(500); await bos(1);
  await koy('ekmek', 'sag'); await expect.poll(() => soz(page), { timeout: 8000 }).toContain('kp-ekmek2'); await bos(1); expect(await soz(page)).not.toContain('kp-ekmek');
  await koy('cetvel', 'sag'); await expect.poll(() => soz(page), { timeout: 8000 }).toContain('kp-sag'); expect(await soz(page)).not.toContain('kp-tas'); expect(hata).toEqual([]);
});

test('kayak: her yeni yolun sözü kutlamadan sonra mutlaka söylenir', async ({ page }) => {
  test.setTimeout(150000); const hata = await ac(page, 55, true), y = oyuncu(page);
  // Kutlama sözü hemen bitmiş gibi: kameradan kısa sürünce yönerge yutuluyordu.
  await y.oyna(55); const l = await soz(page); for (const a of ['ky-2', 'ky-3', 'ky-4', 'ky-5']) expect(l, l.join(' ')).toContain(a); expect(hata).toEqual([]);
});
