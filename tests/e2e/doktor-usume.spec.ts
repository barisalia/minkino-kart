import { test, expect, type Page } from '@playwright/test';

// Minik Doktor · Y12 "Lokum'un Üşümesi" (doktor/src/vaka-usume/, sekiz adım). Asıl çizimler gelene kadar geliştirme
// sunucusunda geçici çizimlerle (?taslak; npx vite-node doktor/araclar/yeni-vaka-taslak.ts -- usume): kar silkeleme, pati
// ovma, ıslak çorap ve yün çorap, battaniye, ıhlamur (dal, demlik, kaşık), üfle ve içir, kulaklık ve fırlayan kulak,
// sıcaklık, defter; yanlış hamleler (çorap kulağa, battaniye başa, üflemeden içirme) ve gizli sürpriz.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
type Nokta = { x: number; y: number };
type Durum = { kar: number; hedefKar: number; pati: number; islak: boolean; corap: boolean; corapKulak: boolean; battaniye: boolean; dal: boolean; dokulen: number; tur: number; ufle: number; icti: boolean; kendiUfledi: boolean; kulaklik: boolean; kulakDisarda: boolean; isindi: boolean; cikartma: boolean; damga: boolean; bas: string; hedef: { ov: number; tur: number; ufle: number } };
const U = <T>(page: Page, ad: string, ...arg: unknown[]) =>
  page.evaluate(([a, g]) => (window as unknown as { __usume: Record<string, (...x: unknown[]) => unknown> }).__usume[a](...g), [ad, arg] as [string, unknown[]]) as Promise<T>;

test('üşüme vakası: çizimler eksikken açılmaz, ekranda hiçbir görüntü yok', async ({ page }) => {
  await page.goto('./doktor/index.html?oyun=usume&test');
  const kok = page.locator('#doktor');
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  test.skip((await kok.getAttribute('data-durum')) === 'hazir', 'çizimler gelmiş');
  await expect(kok.locator('img:not(.dr-dugme)')).toHaveCount(0);
});

for (const yas of ['2-3', '4', '5+']) {
  test(`üşüme vakası: ${yas} yaş sekiz adım baştan sona; komik hamleler, gizli sürpriz, defter`, async ({ page }) => {
    test.setTimeout(180_000);
    const hatalar: string[] = [];
    page.on('pageerror', e => hatalar.push(e.message));
    const kok = page.locator('#doktor');
    await page.goto('./doktor/index.html?oyun=usume&test&yas=' + encodeURIComponent(yas));
    await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    if ((await kok.getAttribute('data-durum')) === 'eksik') {
      await page.goto('./doktor/index.html?oyun=usume&test&taslak&yas=' + encodeURIComponent(yas));
      await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    }
    test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'çizim yok');
    const asama = (a: string | RegExp, timeout = 20_000) => expect(kok).toHaveAttribute('data-asama', a, { timeout });
    const durum = () => U<Durum>(page, 'durum');
    const nokta = async (ad: string, ...arg: unknown[]) => (await U<Nokta | null>(page, ad, ...arg))!;
    const dugme = async (etiket: string) => (await U<Nokta | null>(page, 'dugme', `[aria-label="${etiket}"]`))!;
    const olcek = await U<number>(page, 'olcek');
    const dokun = async (q: Nokta) => { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.up(); };
    let fark = { x: 0, y: 0 };
    const tut = async (m: Nokta) => {
      await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 1, m.y + 1);
      const uc = await U<Nokta | null>(page, 'uc'); expect(uc, 'alet parmağa basılınca kalkar').not.toBeNull();
      fark = { x: uc!.x - (m.x + 1), y: uc!.y - (m.y + 1) };
    };
    const git = (q: Nokta, steps = 6) => page.mouse.move(q.x - fark.x, q.y - fark.y, { steps });
    const Z = (await durum()).hedef;

    await dokun(await nokta('canta')); await asama('canta');
    await expect(page.locator('#doktor .vk-hub .vk-kol-dugmesi')).toBeVisible({ timeout: 10_000 });   // hasta düğmesi çanta açılınca belirir
    await dokun(await nokta('hasta')); await asama('kar');

    // 1 · kar. 5+ sayma (vaka-kit/sayma.ts): önce kar taneleri sayılır (aynı tane iki kez sayılmaz, sayarken süpürülmez), sonra süpürülür
    const n = (await durum()).hedefKar;
    if (yas === '5+') {
      type Sy = { asama: string; acik: boolean; bitti: boolean; sayilan: number[]; adet: number };
      const sy = async () => (await page.evaluate(() => (window as unknown as { __usume: { sayma: () => unknown } }).__usume.sayma()) as Sy[]).find(x => x.asama === 'kar')!;
      await expect.poll(async () => (await sy()).acik).toBe(true);
      expect((await sy()).adet).toBe(n);
      await dokun(await nokta('kar', 0)); await page.waitForTimeout(150); await dokun(await nokta('kar', 0));
      await expect.poll(async () => (await sy()).sayilan.length).toBe(1);
      expect((await durum()).kar, 'sayarken süpürülmez').toBe(0);
      for (let i = 1; i < n; i++) { await dokun(await nokta('kar', i)); await page.waitForTimeout(120); }
      await expect.poll(async () => (await sy()).bitti, { timeout: 6000 }).toBe(true);
      await page.waitForTimeout(1000);   // toplam sözü; aşama yeniden kurulur
    }
    for (let i = 0; i < n; i++) await dokun(await nokta('kar', i));
    await asama('ov');

    // 2 · ovma
    const pati = await nokta('pati');
    await page.mouse.move(pati.x, pati.y); await page.mouse.down();
    for (let k = 0; k < 80 && (await durum()).pati < Z.ov; k++) await page.mouse.move(pati.x + (k % 2 ? -110 : 110) * olcek, pati.y, { steps: 4 });
    await page.mouse.up();
    await asama('corap');

    // 3 · ıslak çorap çıkar; yün çorap önce kulağa (komik), sonra ayağa
    const isl = await nokta('islak');
    await page.mouse.move(isl.x, isl.y); await page.mouse.down(); await page.mouse.move(isl.x - 220 * olcek, isl.y + 60 * olcek, { steps: 8 }); await page.mouse.up();
    await expect.poll(async () => (await durum()).islak).toBe(true);
    await page.waitForTimeout(300);
    await tut(await dugme('Yün çorap'));
    // ayakların üstünden geçmeden (orada çorap ayağa giyilir): önce ortadan yukarı, sonra kulağa
    const ab = await nokta('agiz');
    await git({ x: ab.x + 60 * olcek, y: ab.y + 520 * olcek }, 4); await git({ x: ab.x + 60 * olcek, y: ab.y }, 6);
    await git(await nokta('kulak', 0));
    await expect.poll(async () => (await durum()).corapKulak, { timeout: 3000 }).toBe(true);
    await git(await nokta('ayak'), 10);
    await asama('battaniye'); await page.mouse.up();

    // 4 · battaniye önce başa (Ce-e), sonra omuza
    await tut(await dugme('Battaniye'));
    // omuzların üstünden geçmeden (orada battaniye yerine oturur): yandan başın üstüne
    const bs = await nokta('bas');
    await git({ x: bs.x - 520 * olcek, y: bs.y }, 6); await git(bs, 6);
    await page.mouse.up();
    await page.waitForTimeout(1300);   // "Ce-e!" şakası biter, battaniye yuvasına döner
    await tut(await dugme('Battaniye'));
    await git(await nokta('omuz'), 10);
    await asama('ihlamur'); await page.mouse.up();

    // 5 · ıhlamur: dal fincana, demlik üstünde, kaşıkla tur
    await tut(await nokta('dal')); await git(await nokta('fincan'), 10); await page.mouse.up();
    await expect.poll(async () => (await durum()).dal).toBe(true);
    await tut(await dugme('Demlik'));
    const fu = await nokta('fincanUstu');
    await git({ x: fu.x, y: fu.y + 30 * olcek }, 8);
    await expect.poll(async () => (await durum()).dokulen, { timeout: 8000 }).toBe(1);
    await page.mouse.up();
    await tut(await nokta('kasik'));
    const f = await nokta('fincan');
    for (let k = 0; k < 200 && (await kok.getAttribute('data-asama')) === 'ihlamur'; k++) {
      const a = (k / 12) * Math.PI * 2;
      await git({ x: f.x + Math.cos(a) * 70 * olcek, y: f.y + Math.sin(a) * 70 * olcek }, 3);
    }
    await asama('ic'); await page.mouse.up();

    // 6 · üflemeden içirme (Lokum kendisi üfler), sonra üfle ve içir
    await tut(await nokta('fincan')); await git(await nokta('agiz'), 10);
    await expect.poll(async () => (await durum()).kendiUfledi, { timeout: 3000 }).toBe(true);
    await page.mouse.up();
    const ust = await nokta('fincanUstu');
    for (let i = 0; i < Z.ufle; i++) {
      await page.mouse.move(ust.x, ust.y + 70 * olcek); await page.mouse.down(); await page.mouse.move(ust.x, ust.y - 170 * olcek, { steps: 8 }); await page.mouse.up();
    }
    await expect.poll(async () => (await durum()).ufle).toBe(Z.ufle);
    await tut(await nokta('fincan')); await git(await nokta('agiz'), 10);
    await asama('kulaklik', 10_000); await page.mouse.up();

    // 7 · kulaklık başa; fırlayan kulağı yerine it
    await tut(await dugme('Kulaklık')); await git(await nokta('bas'), 10); await page.mouse.up();
    for (let k = 0; k < 6 && (await kok.getAttribute('data-asama')) === 'kulaklik'; k++) {
      await expect.poll(async () => (await durum()).kulakDisarda, { timeout: 4000 }).toBe(true);
      await dokun(await nokta('firlayanKulak'));
      await page.waitForTimeout(200);
    }
    await asama('sicak');

    // gizli sürpriz: Kino'ya hızlı üç dokunuş
    const kb = await page.locator('#doktor .vk-kino-yakin').boundingBox();
    const kp = { x: kb!.x + kb!.width / 2, y: kb!.y + kb!.height * 0.4 };
    for (let i = 0; i < 3; i++) { await dokun(kp); await page.waitForTimeout(100); }
    await expect.poll(() => U<number>(page, 'gizli'), { timeout: 3000 }).toBe(1);

    // 8 · sıcaklık: patiye basılı tut
    const pp = await nokta('pati');
    await page.mouse.move(pp.x, pp.y); await page.mouse.down();
    await asama('defter', 15_000); await page.mouse.up();

    // defter: çıkartma ve damga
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
