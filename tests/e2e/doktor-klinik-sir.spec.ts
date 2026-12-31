import { test, expect, type Page } from '@playwright/test';

// Minik Doktor · bekleme odasının gizli sürprizleri (klinik/sirlar.ts), günün hastaları ve teşekkür hediyesi (klinik/gun.ts),
// odadaki dev çantadan serbest muayeneye geçiş (serbest/). Gerçek çizimlerle; test kipinde süreler kısalır.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});

type Nokta = { x: number; y: number };
const K = <T>(page: Page, ad: string, ...arg: unknown[]) =>
  page.evaluate(([a, g]) => (window as unknown as { __klinik: Record<string, (...x: unknown[]) => unknown> }).__klinik[a](...g), [ad, arg] as [string, unknown[]]) as Promise<T>;

async function ac(page: Page, iyilesen: string[], gun: { gun: string; bugun: string[] } | null, yildiz = iyilesen.length) {
  await page.addInitScript(([i, g, y]) => {
    try {
      if (sessionStorage.getItem('sir-tohum')) return;
      sessionStorage.setItem('sir-tohum', '1');
      localStorage.setItem('minkino-doktor-vaka-v1', JSON.stringify({ s: 1, iyilesen: JSON.parse(i) }));
      localStorage.setItem('minkino-doktor-klinik-v1', JSON.stringify({ s: 1, yildiz: Number(y), gorulen: ['zurafa', 'pencere', 'bayrak', 'kuzu', 'akvaryum', 'ihlamur', 'saksi', 'saat', 'balon', 'sovale', 'lamba', 'oyuncak'] }));
      if (g !== 'null') localStorage.setItem('minkino-doktor-gun-v1', JSON.stringify({ s: 1, ...JSON.parse(g) }));
    } catch { /* yok */ }
  }, [JSON.stringify(iyilesen), JSON.stringify(gun), String(yildiz)] as [string, string, string]);
  const kok = page.locator('#doktor');
  await page.goto('./doktor/index.html?oyun=klinik&test&yas=4&gun=2026-11-26');
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 60_000 });
  test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'çizim yok');
  await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 15_000 });
  return kok;
}
const tikla = async (page: Page, p: Nokta, kez = 1, ara = 120) => { for (let i = 0; i < kez; i++) { await page.mouse.click(p.x, p.y); await page.waitForTimeout(ara); } };
const sahne = (page: Page, x: number, y: number) => K<Nokta>(page, 'sahneNoktasi', x, y);
const bekleBos = (page: Page) => expect.poll(() => K<boolean>(page, 'sirMesgul'), { timeout: 8000 }).toBe(false);

test('dünkü arkadaş teşekkür hediyesi getirir (bir yıldız); aynı gün yeniden açılınca gelmez', async ({ page }) => {
  const kok = await ac(page, ['zipzip', 'mino'], { gun: '2026-11-25', bugun: ['zipzip', 'mino'] });
  await expect(kok).toHaveAttribute('data-hediye', 'mino', { timeout: 10_000 });
  await expect.poll(() => K<number>(page, 'yildiz'), { timeout: 10_000 }).toBe(3);
  expect(await K<{ gun: string; bugun: string[] }>(page, 'gunKaydi')).toEqual({ s: 1, gun: '2026-11-26', bugun: [], gunSayisi: 2 });
  await page.reload();
  await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 30_000 });
  await page.waitForTimeout(800);
  expect(await kok.getAttribute('data-hediye')).toBeNull();
  expect(await K<number>(page, 'yildiz')).toBe(3);
});

test('günün sırası: iyileşen varken karışık, aynı gün aynı; sırada iki hasta', async ({ page }) => {
  await ac(page, ['zipzip'], null);
  const d = await K<string[]>(page, 'duzen');
  expect(d).toHaveLength(14);   // Pamuk'suz dokuz vaka ve ikinci dalganın beşi
  expect(d.filter(v => v.startsWith('pamuk'))).toEqual([]);
  expect(d).not.toEqual(['zipzip', 'mino', 'bulut', 'mila', 'polly', 'lokum', 'lokum-kuzu', 'bulut-bocek', 'mino-cingirak', 'zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'bulut-bal', 'mila-polen']);
  expect(await K<string[]>(page, 'sira')).toHaveLength(2);
});

test('gizli sürprizler: Kino dansı, kapıya tık tık, Kino\'ya basılı tutunca ola, kayan yıldız, halıda tur; bulunanlar kayıtta', async ({ page }) => {
  const kok = await ac(page, ['zipzip', 'mino', 'bulut'], null);
  const hatalar: string[] = []; page.on('pageerror', e => hatalar.push(e.message));
  const kino = await K<Nokta>(page, 'kino');
  await tikla(page, kino, 3, 90);
  await expect(kok).toHaveAttribute('data-sir', 'kino-dans', { timeout: 5000 });
  await bekleBos(page);
  await tikla(page, await sahne(page, 1200, 450), 3, 90);
  await expect(kok).toHaveAttribute('data-sir', 'kapi-tik', { timeout: 5000 });
  await bekleBos(page);
  // kısa dokunuş basılı sayılmaz
  await page.mouse.click(kino.x, kino.y); await page.waitForTimeout(900);
  expect(await kok.getAttribute('data-sir')).toBe('kapi-tik');
  await page.waitForTimeout(1500);
  await page.mouse.move(kino.x, kino.y); await page.mouse.down(); await page.waitForTimeout(800);
  await expect(kok).toHaveAttribute('data-sir', 'ola', { timeout: 5000 });
  await page.mouse.up();
  await bekleBos(page);
  // boş duvar: odada o an ne varsa var, düğmesiz bir duvar noktası seçilir (sabit nokta, pencere yer değiştirince pencereye denk geliyordu)
  const duvar: Nokta[] = [];
  for (const y of [235, 215, 160, 90]) for (let x = 1800; x >= 1320; x -= 40) duvar.push(await sahne(page, x, y));
  const bosDuvar = await page.evaluate(ps => ps.find(p => [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].every(([a, b]) => { const e = document.elementFromPoint(p.x + a, p.y + b); return !!e && !e.closest('button'); })), duvar);
  expect(bosDuvar, 'boş bir duvar noktası').toBeTruthy();
  await tikla(page, bosDuvar!, 5, 80);
  await expect(kok).toHaveAttribute('data-sir', 'kayan-yildiz', { timeout: 5000 });
  await bekleBos(page);
  // halıda bir tur
  // tur, halının hastalarla örtülmeyen bir yerinden başlar (çocuk hastaya basarsa hasta seçilir)
  const yol: Nokta[] = [];
  for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2; yol.push(await sahne(page, 1030 + Math.cos(a) * 400, 900 + Math.sin(a) * 140)); }
  const bos = await page.evaluate(ps => ps.findIndex(p => !document.elementFromPoint(p.x, p.y)?.closest('button')), yol);
  expect(bos, 'halıda boş bir başlangıç').toBeGreaterThanOrEqual(0);
  yol.push(...yol.slice(1, bos + 1)); yol.splice(0, bos);
  await page.mouse.move(yol[0].x, yol[0].y); await page.mouse.down();
  for (const p of yol) await page.mouse.move(p.x, p.y, { steps: 2 });
  await page.mouse.up();
  await expect(kok).toHaveAttribute('data-sir', 'hali-daire', { timeout: 5000 });
  await bekleBos(page);
  const bulunan = await K<string[]>(page, 'bulunan');
  expect(bulunan).toEqual(expect.arrayContaining(['kino-dans', 'kapi-tik', 'ola', 'kayan-yildiz', 'hali-daire']));
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('minkino-doktor-sir-v1')))!).bulunan).toEqual(expect.arrayContaining(bulunan));
  // sürprizler oyunu bozmaz: oda yine seçime açık
  await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/);
  expect(hatalar).toEqual([]);
});

test('eşya sürprizleri: lambaya iki dokunuş gece, saate dört dokunuş ritim, pencereye üç dokunuş kuş', async ({ page }) => {
  const kok = await ac(page, ['zipzip', 'mino', 'bulut', 'mila', 'polly', 'lokum', 'lokum-kuzu', 'bulut-bocek'], null, 20);
  const esya = async (a: string) => (await K<Nokta | null>(page, 'esya', a))!;
  for (const [a, kez, sir] of [['lamba', 2, 'lamba-gece'], ['saat', 4, 'saat-ritim'], ['pencere', 3, 'pencere-kus']] as const) {
    const p = await esya(a); expect(p, a).not.toBeNull();
    await tikla(page, p, kez, 90);
    await expect(kok).toHaveAttribute('data-sir', sir, { timeout: 5000 });
    await bekleBos(page);
  }
});

test('odadaki dev çanta serbest muayeneyi açar, geri düğmesi odaya döner', async ({ page }) => {
  const kok = await ac(page, ['zipzip'], null);
  const c = await K<Nokta | null>(page, 'canta');
  test.skip(!c, 'çanta çizimi yok');
  await page.mouse.click(c!.x, c!.y);
  await expect(kok).toHaveAttribute('data-oyun', 'serbest', { timeout: 15_000 });
  await expect(kok).toHaveAttribute('data-durum', 'hazir', { timeout: 30_000 });
  await page.locator('#doktor .vk-geri').click();
  await expect(kok).toHaveAttribute('data-oyun', 'klinik', { timeout: 10_000 });
  await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 10_000 });
});
