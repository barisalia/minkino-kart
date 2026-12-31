import { test, expect, type Page } from '@playwright/test';

// Minik Doktor · iskeletli vakaların gizli sürprizi (doktor/src/vaka/gizli.ts): yakın plandaki Kino'ya hızlı üç dokunuş.
// Y2 (disler), Y7: Kino'ya; Y6: tepsideki şapkaya; Y8: Kuzu'nun yüzüne (vakaya özgü tetik). Y10'un tetiği çıngıraklı top
// (top bulununca görünür; bu testte değil). Y9'un ve Y11'in kendi sürprizi var. Geliştirme sunucusunda geçici çizimlerle (?taslak) koşar.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
type Nokta = { x: number; y: number };
const VAKALAR: Record<string, string> = { disler: '.vk-kino-yakin', kanat: '.kn-sapka', karin: '.vk-kino-yakin', kuzu: '.kz-yuz' };
const T = <R>(page: Page, oyun: string, ad: string, ...arg: unknown[]) =>
  page.evaluate(([o, a, g]) => (window as unknown as Record<string, Record<string, (...x: unknown[]) => unknown>>)['__' + o][a](...g), [oyun, ad, arg] as [string, string, unknown[]]) as Promise<R>;

for (const [oyun, hedef] of Object.entries(VAKALAR)) {
  test(`gizli sürpriz: ${oyun} · ${hedef} hızlı üç dokunuş, hasta karşılık verir`, async ({ page }) => {
    const hatalar: string[] = [];
    page.on('pageerror', e => hatalar.push(e.message));
    const kok = page.locator('#doktor');
    await page.goto(`./doktor/index.html?oyun=${oyun}&test&taslak&yas=4`);
    await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'çizim yok');
    const tikla = async (q: Nokta) => { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.up(); };
    await tikla((await T<Nokta>(page, oyun, 'canta'))!);
    await expect(kok).toHaveAttribute('data-asama', 'canta', { timeout: 15_000 });
    await tikla((await T<Nokta>(page, oyun, 'hasta'))!);
    await expect(kok).not.toHaveAttribute('data-asama', /giris|canta/, { timeout: 15_000 });
    await page.waitForTimeout(400);
    const kino = await page.locator('#doktor ' + hedef).first().boundingBox();
    expect(kino, hedef).not.toBeNull();
    const p = { x: kino!.x + kino!.width / 2, y: kino!.y + kino!.height * 0.4 };
    for (let i = 0; i < 3; i++) { await tikla(p); await page.waitForTimeout(120); }
    await expect.poll(() => T<number>(page, oyun, 'gizli'), { timeout: 3000 }).toBe(1);
    expect(hatalar).toEqual([]);
  });
}
