import { test, expect, type Page } from '@playwright/test';

// Minik Doktor · kontrol ziyareti (DOKTOR-PLAN madde 4): Zıpzıp (vaka/) ve Mino (vaka-dis/) kısa, neşeli hâlde
// (`baslat(..., { kontrol: true })`; doğrudan ?kontrol). Oda tarafı (çağırma, teşekkür, karne damgası) klinik/kontrol.ts'te.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
type Nokta = { x: number; y: number };
const kanca = <T>(page: Page, oyun: string, ad: string, ...arg: unknown[]) =>
  page.evaluate(([o, a, g]) => (window as unknown as Record<string, Record<string, (...x: unknown[]) => unknown>>)['__' + o][a](...g), [oyun, ad, arg] as [string, string, unknown[]]) as Promise<T>;

async function ac(page: Page, oyun: string) {
  const kok = page.locator('#doktor');
  await page.goto(`./doktor/index.html?oyun=${oyun}&test&kontrol&yas=4`);
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  if ((await kok.getAttribute('data-durum')) === 'eksik') {
    await page.goto(`./doktor/index.html?oyun=${oyun}&test&taslak&kontrol&yas=4`);
    await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  }
  test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'çizim yok');
  return kok;
}
const sure = (t0: number) => Math.round((Date.now() - t0) / 1000);

test('Zıpzıp kontrolü: patisini gösterir, büyüteçte diken yok, Kino "Bravo!", masada kutlama', async ({ page }) => {
  test.setTimeout(120_000);
  const hatalar: string[] = []; page.on('pageerror', e => hatalar.push(e.message));
  const kok = await ac(page, 'vaka'); const t0 = Date.now();
  expect(await kanca<boolean>(page, 'vaka', 'kontrol')).toBe(true);
  await expect(kok).toHaveAttribute('data-asama', 'giris', { timeout: 10_000 });
  await kok.locator('.vk-canta').click({ force: true });
  await expect(kok).toHaveAttribute('data-asama', 'canta');
  await kok.locator('.vk-pati-dugmesi').click({ force: true });
  await expect(kok).toHaveAttribute('data-asama', 'buyutec', { timeout: 10_000 });
  await expect(kok.locator('#doktor .vk-mikrop, #doktor .vk-diken')).toHaveCount(0);
  const b = await kok.locator('button[data-alet=buyutec]').boundingBox();
  const sb = await kok.locator('.vk-sahne').boundingBox(); const s = sb!.width / 2048;
  const m = { x: b!.x + b!.width / 2, y: b!.y + b!.height / 2 };
  await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 1, m.y + 1);
  const uc = await kanca<Nokta | null>(page, 'vaka', 'uc'); expect(uc, 'büyüteç kalkar').not.toBeNull();
  const fark = { x: uc!.x - (m.x + 1), y: uc!.y - (m.y + 1) };
  const kol = { x: sb!.x + 700 * s - fark.x, y: sb!.y + 540 * s - fark.y };   // büyütecin ucu kolun ortasında
  for (let k = 0; k < 60 && (await kok.getAttribute('data-asama')) === 'buyutec'; k++) { await page.mouse.move(kol.x + (k % 2 ? -40 : 40) * s, kol.y, { steps: 2 }); await page.waitForTimeout(40); }
  await page.mouse.up();
  // çıkartma defteri (çizimleri varsa): çıkartmalar yuvalara, sonra damga
  await expect(kok).toHaveAttribute('data-asama', /defter|kutlama|son/, { timeout: 15_000 });
  if ((await kok.getAttribute('data-asama')) === 'defter') {
    const V = <T>(ad: string, ...arg: unknown[]) => kanca<T>(page, 'vaka', ad, ...arg);
    const alt = async (ad: string, i = 0) => (await V<Nokta | null>('alt', 'defter', ad, i))!;
    await expect.poll(() => V<string[]>('kurulu'), { timeout: 10_000 }).toEqual(['defter']);
    const hedef = (await V<{ hedef: number }>('altSayim', 'defter')).hedef; console.log('KONTROL defter', hedef);
    for (let i = 0; i < hedef; i++) {
      const c = await alt('cikartma', i), y = await alt('yuva', i);
      await page.mouse.move(c.x, c.y); await page.mouse.down(); await page.mouse.move(c.x + 1, c.y + 1); await page.mouse.move(y.x, y.y + 20 * s, { steps: 10 }); await page.mouse.up();
      await expect.poll(async () => (await V<{ yapisan: number }>('altSayim', 'defter')).yapisan).toBe(i + 1);
    }
    await expect(kok).toHaveAttribute('data-asama', 'defter-damga', { timeout: 10_000 });
    const d = await alt('damga');
    await page.mouse.move(d.x, d.y); await page.mouse.down(); await page.mouse.move(d.x + 1, d.y + 1);
    const du = await alt('damga-ucu'), dh = await alt('damga-hedefi');
    await page.mouse.move(d.x + 1 + dh.x - du.x, d.y + 1 + dh.y - du.y, { steps: 10 }); await page.mouse.up();
  }
  await expect(kok).toHaveAttribute('data-asama', /kutlama|son/, { timeout: 15_000 });
  await expect(kok).toHaveAttribute('data-asama', 'son', { timeout: 20_000 });
  console.log('KONTROL vaka', sure(t0), 'sn');
  expect(hatalar).toEqual([]);
});

test('Mino kontrolü: "Dişlerim nasıl?", ayna tek lekeyi bulur, kısa fırça, gülüş', async ({ page }) => {
  test.setTimeout(120_000);
  const hatalar: string[] = []; page.on('pageerror', e => hatalar.push(e.message));
  const kok = await ac(page, 'disler'); const t0 = Date.now();
  const D = <T>(ad: string, ...arg: unknown[]) => kanca<T>(page, 'disler', ad, ...arg);
  expect(await D<boolean>('kontrol')).toBe(true);
  const nokta = async (ad: string, ...arg: unknown[]) => (await D<Nokta | null>(ad, ...arg))!;
  const dugme = async (etiket: string) => (await D<Nokta | null>('dugme', `[aria-label="${etiket}"]`))!;
  const olcek = await D<number>('olcek');
  const asama = (a: string | RegExp, timeout = 15_000) => expect(kok).toHaveAttribute('data-asama', a, { timeout });
  const dokun = async (q: Nokta) => { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.up(); };
  let fark = { x: 0, y: 0 };
  const tut = async (m: Nokta) => { await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 1, m.y + 1); const uc = await D<Nokta | null>('uc'); expect(uc).not.toBeNull(); fark = { x: uc!.x - (m.x + 1), y: uc!.y - (m.y + 1) }; };
  const git = (q: Nokta, steps = 6) => page.mouse.move(q.x - fark.x, q.y - fark.y, { steps });
  await dokun(await nokta('canta')); await asama('canta');
  await expect(page.locator('#doktor .vk-hub .vk-kol-dugmesi')).toBeVisible({ timeout: 10_000 });   // hasta düğmesi çanta açılınca belirir
  await dokun(await nokta('hasta')); await asama('ayna');            // gıdıklama yok: ağız hemen açılır
  await page.waitForTimeout(1500);                                   // yakın plana geçiş ve şeridin gelişi biter
  await tut(await dugme('Ağız aynası')); await git(await nokta('kirinti', 0));
  await asama('macun');                                                // sayma yok
  await page.mouse.up(); await page.waitForTimeout(400);
  await tut(await dugme('portakal macunu'));
  const killar = await D<Nokta[]>('killar');
  for (let k = 0; k < 80 && (await kok.getAttribute('data-asama')) === 'macun'; k++) { await git(killar[k % 2], 4); await page.waitForTimeout(20); }
  await asama('firca'); await page.mouse.up();
  await tut(await nokta('firca'));
  for (let d = 0; d < 12 && (await kok.getAttribute('data-asama')) === 'firca'; d++) {
    const p = await nokta('dis', d);
    for (let k = 0; k < 30 && (await kok.getAttribute('data-asama')) === 'firca'; k++) { await git({ x: p.x + (k % 2 ? -26 : 26) * olcek, y: p.y }, 2); await page.waitForTimeout(16); }
  }
  await asama('gulus'); await page.mouse.up();                       // su, çalkalama ve ip yok
  await tut(await dugme('El aynası')); await git(await nokta('yuz'));
  await asama(/kutlama|son/); await page.mouse.up();
  await asama('son', 20_000);
  console.log('KONTROL disler', sure(t0), 'sn');
  expect(hatalar).toEqual([]);
});
