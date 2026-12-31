import { test, expect, type Page } from '@playwright/test';

// Minik Doktor · Y15 "Bulut'un Boynuzunda Bal" (doktor/src/vaka-bal/, sekiz adım). Asıl çizimler gelene kadar geliştirme sunucusunda
// geçici çizimlerle (?taslak; npx vite-node doktor/araclar/yeni-vaka-taslak.ts -- bal): damla yakalama, spatula, kâğıt havlu, pamuklu
// çubuk, mezura, başlıklar, kavanoz kapağı, fotoğraf, defter; yanlış hamleler (spatula ağza, kâğıt çok uzun, mezura Kino'ya, başlık
// kulağa) ve gizli sürpriz.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
type Nokta = { x: number; y: number };
type Durum = { yakalanan: number; hedefDamla: number; surus: number[]; spatulaDolu: boolean; yaladi: boolean; kagitKoptu: boolean; yigildi: boolean; bastirma: number;
  halka: number; hedefHalka: number; olculen: number; kinoKulak: boolean; baslikli: number; kulakPonpon: boolean; kapakYerde: boolean; kapandi: boolean; cekildi: boolean;
  cikartma: boolean; damga: boolean; hedef: { spatula: number; tur: number } };
const B = <T>(page: Page, ad: string, ...arg: unknown[]) =>
  page.evaluate(([a, g]) => (window as unknown as { __bal: Record<string, (...x: unknown[]) => unknown> }).__bal[a](...g), [ad, arg] as [string, unknown[]]) as Promise<T>;

test('bal vakası: çizimler eksikken açılmaz, ekranda hiçbir görüntü yok', async ({ page }) => {
  await page.goto('./doktor/index.html?oyun=bal&test');
  const kok = page.locator('#doktor');
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  test.skip((await kok.getAttribute('data-durum')) === 'hazir', 'çizimler gelmiş');
  await expect(kok.locator('img:not(.dr-dugme)')).toHaveCount(0);
});

for (const yas of ['2-3', '4', '5+']) {
  test(`bal vakası: ${yas} yaş sekiz adım baştan sona; komik hamleler, gizli sürpriz, defter`, async ({ page }) => {
    test.setTimeout(180_000);
    const hatalar: string[] = [];
    page.on('pageerror', e => hatalar.push(e.message));
    const kok = page.locator('#doktor');
    await page.goto('./doktor/index.html?oyun=bal&test&yas=' + encodeURIComponent(yas));
    await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    if ((await kok.getAttribute('data-durum')) === 'eksik') {
      await page.goto('./doktor/index.html?oyun=bal&test&taslak&yas=' + encodeURIComponent(yas));
      await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    }
    test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'çizim yok');
    const asama = (a: string | RegExp, timeout = 20_000) => expect(kok).toHaveAttribute('data-asama', a, { timeout });
    const asamaMi = async (a: string) => (await kok.getAttribute('data-asama')) === a;
    const durum = () => B<Durum>(page, 'durum');
    const nokta = async (ad: string, ...arg: unknown[]) => (await B<Nokta | null>(page, ad, ...arg))!;
    const dugme = async (etiket: string) => (await B<Nokta | null>(page, 'dugme', `[aria-label="${etiket}"]`))!;
    const olcek = await B<number>(page, 'olcek');
    const dokun = async (q: Nokta) => { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.up(); };
    let fark = { x: 0, y: 0 };
    const tut = async (m: Nokta) => {
      await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 1, m.y + 1);
      const uc = await B<Nokta | null>(page, 'uc'); expect(uc, 'alet parmağa basılınca kalkar').not.toBeNull();
      fark = { x: uc!.x - (m.x + 1), y: uc!.y - (m.y + 1) };
    };
    const git = (q: Nokta, steps = 6) => page.mouse.move(q.x - fark.x, q.y - fark.y, { steps });
    const asagi = (q: Nokta, d: number) => ({ x: q.x, y: q.y + d * olcek });

    await dokun(await nokta('canta')); await asama('canta');
    await expect(page.locator('#doktor .vk-hub .vk-kol-dugmesi')).toBeVisible({ timeout: 10_000 });   // hasta düğmesi çanta açılınca belirir
    await dokun(await nokta('hasta')); await asama('damla');

    // gizli sürpriz: Kino'ya hızlı üç dokunuş
    const kb = await page.locator('#doktor .vk-kino-yakin').boundingBox();
    const kp = { x: kb!.x + kb!.width / 2, y: kb!.y + kb!.height * 0.4 };
    for (let i = 0; i < 3; i++) { await dokun(kp); await page.waitForTimeout(100); }
    await expect.poll(() => B<number>(page, 'gizli'), { timeout: 3000 }).toBe(1);

    // 1 · damlaları tasla yakala
    await tut(await dugme('Bal tası'));
    for (let k = 0; k < 400 && await asamaMi('damla'); k++) { await git(await nokta('damlaAlti'), 2); await page.waitForTimeout(40); }
    await asama('spatula'); await page.mouse.up();

    // 2 · spatula: önce ağza (şaka), sonra dipten uca sür ve kavanozda sıyır
    await tut(await dugme('Spatula'));
    await git(await nokta('boynuzDibi', 0)); await git(await nokta('boynuzUcu', 0)); await git(await nokta('agiz'), 8);
    await expect.poll(async () => (await durum()).yaladi, { timeout: 3000 }).toBe(true);
    for (let k = 0; k < 20 && await asamaMi('spatula'); k++) {
      const i = (await durum()).surus[0] < (await durum()).hedef.spatula ? 0 : 1;
      await git(await nokta('boynuzDibi', i)); await git(await nokta('boynuzUcu', i), 6); await git(await nokta('kavanozAgzi'), 8);
    }
    await asama('kagit'); await page.mouse.up();

    // 3 · kâğıt havlu: çok uzun çek (şaka), kopar; boynuzlara ve perçeme bastır
    const r = await nokta('rulo');
    await page.mouse.move(r.x, r.y); await page.mouse.down(); await page.mouse.move(r.x, r.y + 600 * olcek, { steps: 10 }); await page.mouse.up();
    await expect.poll(async () => (await durum()).yigildi).toBe(true);
    await expect.poll(async () => (await durum()).kagitKoptu).toBe(true);
    await tut(await nokta('kagit'));
    for (let k = 0; k < 12 && await asamaMi('kagit'); k++) {
      const q = k % 3 === 2 ? await nokta('percem') : await nokta('orta', k % 3);
      await git(asagi(q, 220), 4); await git(q, 4);
    }
    await asama('cubuk'); await page.mouse.up();

    // 4 · pamuklu çubuk: halkalarda küçük daireler
    await tut(await dugme('Pamuklu çubuk'));
    const n = await B<number>(page, 'halkaSayisi');
    for (let i = 0; i < n; i++) {
      const h = await nokta('halka', i);
      for (let k = 0; k <= 20; k++) { const a = (k / 16) * Math.PI * 2; await git({ x: h.x + Math.cos(a) * 30 * olcek, y: h.y + Math.sin(a) * 30 * olcek }, 1); }
      await expect.poll(async () => (await durum()).halka, { timeout: 3000 }).toBeGreaterThan(i);
    }
    await asama('mezura', 10_000); await page.mouse.up();

    // 5 · mezura: önce Kino'nun kulağına (şaka), sonra iki boynuzu ölç
    await tut(await dugme('Ölçü şeridi'));
    await git(await nokta('kino'), 8);
    await expect.poll(async () => (await durum()).kinoKulak, { timeout: 3000 }).toBe(true);
    for (const i of [0, 1]) { await git(await nokta('boynuzDibi', i), 8); await git(await nokta('boynuzUcu', i), 6); }
    await asama('baslik', 10_000); await page.mouse.up();

    // 6 · başlıklar: önce kulağa (şaka), sonra iki boynuz ucuna
    await tut(await nokta('sepet')); await git(await nokta('kulak', 1), 8);
    await expect.poll(async () => (await durum()).kulakPonpon, { timeout: 3000 }).toBe(true);
    await page.mouse.up(); await page.waitForTimeout(300);
    for (const i of [0, 1]) { await tut(await nokta('sepet')); await git(await nokta('boynuzUcu', i), 8); await page.mouse.up(); await page.waitForTimeout(250); }
    await asama('kapak', 10_000);

    // 7 · kapak: kavanozun ağzına koy, daire çizerek kapat
    await tut(await nokta('kapak')); await git(await nokta('kavanozAgzi'), 8); await page.mouse.up();
    await expect.poll(async () => (await durum()).kapakYerde).toBe(true);
    const kv = await nokta('kavanoz'), R = 110 * olcek;
    await page.mouse.move(kv.x + R, kv.y); await page.mouse.down();
    for (let k = 0; k <= 60 && !(await durum()).kapandi; k++) { const a = (k / 16) * Math.PI * 2; await page.mouse.move(kv.x + Math.cos(a) * R, kv.y + Math.sin(a) * R); }
    await page.mouse.up();
    await asama('foto', 10_000);

    // 8 · fotoğraf: makineyi yüze tut
    await tut(await nokta('makine')); await git(await nokta('yuz'), 8);
    await expect.poll(async () => (await durum()).cekildi, { timeout: 5000 }).toBe(true);
    await asama('defter', 15_000); await page.mouse.up();

    // defter
    await tut(await nokta('cikartma')); await git(await nokta('yuva'), 8);
    await expect.poll(async () => (await durum()).cikartma, { timeout: 3000 }).toBe(true);
    await page.mouse.up();
    await tut(await nokta('damga')); await git(await nokta('damgaHedefi'), 8);
    await expect.poll(async () => (await durum()).damga, { timeout: 3000 }).toBe(true);
    await page.mouse.up();
    await asama(/kutlama|son/, 20_000);
    await asama('son', 20_000);
    expect(hatalar).toEqual([]);
  });
}
