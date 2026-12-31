import { test, expect, type Page } from '@playwright/test';

// Minik Doktor · Y13 "Polly'nin Sakızı" (doktor/src/vaka-sakiz/, sekiz adım). Asıl çizimler gelene kadar geliştirme sunucusunda
// geçici çizimlerle (?taslak; npx vite-node doktor/araclar/yeni-vaka-taslak.ts -- sakiz): balon patlatma, soğuk kaşık, sakızı
// soyma, yağ, bezle silme, çırpma, gagayı parlatma, elma, defter; yanlış hamleler (hızlı çekiş "boing", yağ gagaya, hızlı
// çırpmada uçan şapka) ve gizli sürpriz (Polly papağanlık eder).
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
type Nokta = { x: number; y: number };
type Durum = { patlayan: number; hedefBalon: number; mat: boolean; soyuldu: boolean; boing: number; yaglandi: number; gagayaYag: boolean; temiz: number; hedefParca: number; cirp: number; sapkaUctu: boolean; parlat: number; yedi: boolean; cikartma: boolean; damga: boolean };
const S = <T>(page: Page, ad: string, ...arg: unknown[]) =>
  page.evaluate(([a, g]) => (window as unknown as { __sakiz: Record<string, (...x: unknown[]) => unknown> }).__sakiz[a](...g), [ad, arg] as [string, unknown[]]) as Promise<T>;

test('sakız vakası: çizimler eksikken açılmaz, ekranda hiçbir görüntü yok', async ({ page }) => {
  await page.goto('./doktor/index.html?oyun=sakiz&test');
  const kok = page.locator('#doktor');
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  test.skip((await kok.getAttribute('data-durum')) === 'hazir', 'çizimler gelmiş');
  await expect(kok.locator('img:not(.dr-dugme)')).toHaveCount(0);
});

for (const yas of ['2-3', '4', '5+']) {
  test(`sakız vakası: ${yas} yaş sekiz adım baştan sona; komik hamleler, gizli sürpriz, defter`, async ({ page }) => {
    test.setTimeout(180_000);
    const hatalar: string[] = [];
    page.on('pageerror', e => hatalar.push(e.message));
    const kok = page.locator('#doktor');
    await page.goto('./doktor/index.html?oyun=sakiz&test&yas=' + encodeURIComponent(yas));
    await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    if ((await kok.getAttribute('data-durum')) === 'eksik') {
      await page.goto('./doktor/index.html?oyun=sakiz&test&taslak&yas=' + encodeURIComponent(yas));
      await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    }
    test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'çizim yok');
    const asama = (a: string | RegExp, timeout = 20_000) => expect(kok).toHaveAttribute('data-asama', a, { timeout });
    const durum = () => S<Durum>(page, 'durum');
    const nokta = async (ad: string, ...arg: unknown[]) => (await S<Nokta | null>(page, ad, ...arg))!;
    const dugme = async (etiket: string) => (await S<Nokta | null>(page, 'dugme', `[aria-label="${etiket}"]`))!;
    const olcek = await S<number>(page, 'olcek');
    const dokun = async (q: Nokta) => { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.up(); };
    let fark = { x: 0, y: 0 };
    const tut = async (m: Nokta) => {
      await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 1, m.y + 1);
      const uc = await S<Nokta | null>(page, 'uc'); expect(uc, 'alet parmağa basılınca kalkar').not.toBeNull();
      fark = { x: uc!.x - (m.x + 1), y: uc!.y - (m.y + 1) };
    };
    const git = (q: Nokta, steps = 6) => page.mouse.move(q.x - fark.x, q.y - fark.y, { steps });
    const ov = async (p: Nokta, bitti: () => Promise<boolean>, r = 70) => {
      for (let k = 0; k < 120 && !(await bitti()); k++) await git({ x: p.x + (k % 2 ? -r : r) * olcek, y: p.y }, 3);
    };

    await dokun(await nokta('canta')); await asama('canta');
    await expect(page.locator('#doktor .vk-hub .vk-kol-dugmesi')).toBeVisible({ timeout: 10_000 });   // hasta düğmesi çanta açılınca belirir
    await dokun(await nokta('hasta')); await asama('balon');

    // 1 · balonlar
    const d0 = await durum();
    for (let i = 0; i < d0.hedefBalon; i++) await dokun(await nokta('balon', i));
    await asama('kasik');

    // 2 · soğuk kaşık sakızın üstünde
    await tut(await dugme('Soğuk kaşık')); await git(await nokta('gaga'), 8);
    await asama('soy', 10_000); await page.mouse.up();

    // 3 · önce hızlı çekiş (boing), sonra yavaşça soy
    const kn = await nokta('kenar');
    await page.mouse.move(kn.x, kn.y); await page.mouse.down(); await page.mouse.move(kn.x, kn.y + 400 * olcek, { steps: 3 }); await page.mouse.up();
    await expect.poll(async () => (await durum()).boing).toBe(1);
    await page.waitForTimeout(1200);
    await page.mouse.move(kn.x, kn.y); await page.mouse.down();
    for (let k = 1; k <= 40 && !(await durum()).soyuldu; k++) { await page.mouse.move(kn.x, kn.y + k * 12 * olcek); await page.waitForTimeout(40); }
    await page.mouse.up();
    await asama('yag');

    // 4 · yağ önce gagaya (şişe geri kalkar), sonra parçalara
    await tut(await dugme('Yağ şişesi')); await git(await nokta('gaga'), 8);
    await expect.poll(async () => (await durum()).gagayaYag).toBe(true);
    await page.mouse.up();
    await page.waitForTimeout(400);
    await tut(await dugme('Yağ şişesi'));
    for (let i = 0; i < d0.hedefParca; i++) {
      await git(await nokta('parca', i), 6);
      await expect.poll(async () => (await durum()).yaglandi, { timeout: 4000 }).toBe(i + 1);
    }
    await asama('sil'); await page.mouse.up();

    // 5 · bezle parçaları sil
    await tut(await dugme('Bez'));
    for (let i = 0; i < d0.hedefParca; i++) { const p = await nokta('parca', i); await git(p); await ov(p, async () => (await durum()).temiz > i, 50); }
    await asama('cirp'); await page.mouse.up();

    // 6 · çırp: ilk sallayış çok hızlı (şapka uçar), sonra yan yan
    const y0 = await nokta('yan', 0), y1 = await nokta('yan', 1);
    await page.mouse.move(y0.x, y0.y); await page.mouse.down();
    await page.mouse.move(y1.x, y1.y, { steps: 2 });
    for (let k = 0; k < 20 && (await kok.getAttribute('data-asama')) === 'cirp'; k++) { await page.mouse.move(k % 2 ? y1.x : y0.x, y0.y, { steps: 10 }); await page.waitForTimeout(30); }
    await page.mouse.up();
    await asama('parlat');
    expect((await durum()).sapkaUctu).toBe(true);

    // gizli sürpriz: Polly'nin başına hızlı üç dokunuş
    const bs = await nokta('bas');
    for (let i = 0; i < 3; i++) { await dokun(bs); await page.waitForTimeout(100); }
    await expect.poll(() => S<number>(page, 'gizli'), { timeout: 3000 }).toBe(1);

    // 7 · gagayı parlat
    await tut(await dugme('Bez')); const g = await nokta('gaga'); await git(g);
    await ov(g, async () => (await kok.getAttribute('data-asama')) !== 'parlat', 60);
    await asama('elma'); await page.mouse.up();

    // 8 · elma
    await tut(await dugme('Elma dilimi')); await git(await nokta('gaga'), 8);
    await expect.poll(async () => (await durum()).yedi).toBe(true);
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
