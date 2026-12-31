import { test, expect, type Page } from '@playwright/test';

// POLEN_GERCEK=1 ile zamanlar ve parmak–alet mesafeleri oyundaki gibidir.
// kayit sadece okuma kancasını açar, görüntü veya video kaydetmez.
const gercek = process.env.POLEN_GERCEK === '1';

// Minik Doktor · Y16 "Mila'nın Gözünde Polen". Yalnız tam çizim paketiyle oynanır.
// Çiçekler vazoya, puar, göz damlası, jel maske,
// tüy rulosu, perde, gözlük, kâğıt lale, defter; yanlış hamleler (puar Kino'ya, damla buruna, perde Mila'ya, gözlük ters) ve gizli sürpriz.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1180, height: 820 });
});
type Nokta = { x: number; y: number };
type Durum = { vazoda: boolean; puflenen: number; hedefBenek: number; kinoBiyik: boolean; gozDamla: number; burunSakasi: boolean; maskeBitti: boolean; ruloKademe: number;
  perdeKapali: boolean; saklandi: boolean; gozlukTakili: boolean; tersSakasi: boolean; katlanan: number; cikartma: boolean; damga: boolean;
  yanlisAlet: number; laleElde: boolean; gozluk: string; kagit: string; cicek: string; hedef: { katla: number; rulo: number } };
const P = <T>(page: Page, ad: string, ...arg: unknown[]) =>
  page.evaluate(([a, g]) => (window as unknown as { __polen: Record<string, (...x: unknown[]) => unknown> }).__polen[a](...g), [ad, arg] as [string, unknown[]]) as Promise<T>;

test('polen vakası: eksik pakette sahne kurulmaz, geri düğmesi kalır', async ({ page }) => {
  await page.goto('./doktor/index.html?oyun=polen');
  const kok = page.locator('#doktor');
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  test.skip((await kok.getAttribute('data-durum')) === 'hazir', 'çizimler gelmiş');
  await expect(kok).toHaveAttribute('data-eksik', /^[1-9]\d*$/);
  await expect(kok.locator('.vk-geri')).toBeVisible();
  await expect(kok.locator('.vk-sahne')).toHaveCount(0);
  await expect(kok.locator('img:not(.dr-dugme)')).toHaveCount(0);
});

for (const yas of ['2-3', '4', '5+']) {
  test(`polen vakası: ${yas} yaş sekiz adım baştan sona; komik hamleler, gizli sürpriz, defter`, async ({ page }) => {
    test.setTimeout(180_000);
    const hatalar: string[] = [];
    page.on('pageerror', e => hatalar.push(e.message));
    const kok = page.locator('#doktor');
    await page.goto('./doktor/index.html?oyun=polen&' + (gercek ? 'kayit' : 'test') + '&yas=' + encodeURIComponent(yas));
    await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
    if (gercek) await expect(kok).toHaveAttribute('data-durum', 'hazir');
    test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'çizim yok');
    const asama = (a: string | RegExp, timeout = 20_000) => expect(kok).toHaveAttribute('data-asama', a, { timeout });
    const asamaMi = async (a: string) => (await kok.getAttribute('data-asama')) === a;
    const durum = () => P<Durum>(page, 'durum');
    const nokta = async (ad: string, ...arg: unknown[]) => (await P<Nokta | null>(page, ad, ...arg))!;
    const dugme = async (etiket: string) => (await P<Nokta | null>(page, 'dugme', `[aria-label="${etiket}"]`))!;
    const olcek = await P<number>(page, 'olcek');
    const dokun = async (q: Nokta) => { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.up(); };
    let fark = { x: 0, y: 0 };
    const tut = async (m: Nokta) => {
      await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 1, m.y + 1);
      const uc = await P<Nokta | null>(page, 'uc'); expect(uc, 'alet parmağa basılınca kalkar').not.toBeNull();
      fark = { x: uc!.x - (m.x + 1), y: uc!.y - (m.y + 1) };
    };
    const git = async (q: Nokta, steps = 6) => {
      if (!gercek) return page.mouse.move(q.x - fark.x, q.y - fark.y, { steps });
      // Tepsiden uzaklaşınca uç parmağın hemen üstüne gelir. Yakındaki
      // hedeflerde geçişin gerçek ucunu okuyarak son mesafeyi tamamla.
      let x = q.x, y = q.y + Math.max(22, 40 * olcek);
      await page.mouse.move(x, y, { steps });
      for (let i = 0; i < 3; i++) {
        const uc = await P<Nokta | null>(page, 'uc');
        if (!uc || Math.hypot(q.x - uc.x, q.y - uc.y) < 2) break;
        x += q.x - uc.x; y += q.y - uc.y;
        await page.mouse.move(x, y);
      }
    };
    const bekleUstunde = async (q: Nokta, kosul: () => Promise<boolean>) => { for (let k = 0; k < 60 && !(await kosul()); k++) { await git({ x: q.x + (k % 2), y: q.y }, 1); await page.waitForTimeout(40); } };

    await dokun(await nokta('canta')); await asama('canta');
    await expect(page.locator('#doktor .vk-hub .vk-kol-dugmesi')).toBeVisible({ timeout: 10_000 });   // hasta düğmesi çanta açılınca belirir
    await dokun(await nokta('hasta')); await asama('vazo');
    const secim = await durum();
    if (gercek) await page.waitForTimeout(350); // şeridin giriş hareketi
    expect(secim.hedefBenek).toBe(yas === '2-3' ? 3 : yas === '4' ? 5 : 7);
    await dokun(await dugme('Puar'));
    await expect.poll(async () => (await durum()).yanlisAlet).toBe(1);
    expect((await durum()).vazoda).toBe(false);
    await asama('vazo');

    // gizli sürpriz
    const kb = await page.locator('#doktor .vk-kino-yakin').boundingBox();
    const kp = { x: kb!.x + kb!.width / 2, y: kb!.y + kb!.height * 0.4 };
    for (let i = 0; i < 3; i++) { await dokun(kp); await page.waitForTimeout(100); }
    await expect.poll(() => P<number>(page, 'gizli'), { timeout: 3000 }).toBe(1);

    // 1 · çiçekler vazoya
    if (gercek) {
      await tut(await nokta('demet'));
      await git(await nokta('kagitOrta'), 10);
      await page.mouse.up();
      await page.waitForTimeout(800);
      expect((await durum()).vazoda).toBe(false);
    }
    await tut(await nokta('demet')); await git(await nokta('vazo'), 10);
    await asama('puar', 10_000); await page.mouse.up();

    // 2 · puar: önce Kino'ya (şaka), sonra benekler
    await tut(await dugme('Puar')); await git(await nokta('kino'), 8);
    await expect.poll(async () => (await durum()).kinoBiyik, { timeout: 3000 }).toBe(true);
    const nb = await P<number>(page, 'benekSayisi');
    for (let i = 0; i < nb; i++) { const b = await nokta('benek', i); await git(b, 6); await bekleUstunde(b, async () => (await durum()).puflenen > i); }
    await asama('damla', 10_000); await page.mouse.up();
    expect((await durum()).puflenen).toBe(nb);
    await dokun(await dugme('Tüy rulosu'));
    await expect.poll(async () => (await durum()).yanlisAlet).toBe(2);
    await asama('damla');

    // 3 · göz damlası: önce burnun üstü (şaka), sonra iki göz
    await tut(await dugme('Göz damlası'));
    const bu = await nokta('burunUstu'); await git(bu, 8); await bekleUstunde(bu, async () => (await durum()).burunSakasi);
    expect((await durum()).gozDamla).toBe(0);
    for (const i of [0, 1]) { const g = await nokta('gozUstu', i); await git(g, 8); await bekleUstunde(g, async () => (await durum()).gozDamla > i); }
    await asama('maske', 10_000); await page.mouse.up();
    expect((await durum()).gozDamla).toBe(2);
    await expect(kok.locator('.pl-tulum:not(.pl-yok)')).toHaveCount(3);

    // 4 · jel maske gözlere
    if (gercek) {
      await tut(await dugme('Jel maske'));
      await git(await nokta('gozOrta'), 8);
      // Hedefte kısa bırakma ortak yardım yolunu başlatır. Önce maskeyi geri çek.
      await git(await nokta('kagitOrta'), 8);
      await page.mouse.up();
      await expect(kok.locator('img[src*="maske-takili"].pl-yok')).toHaveCount(1);
      await page.waitForTimeout(800);
      expect((await durum()).maskeBitti).toBe(false);
    }
    await tut(await dugme('Jel maske')); const go = await nokta('gozOrta'); await git(go, 8);
    await bekleUstunde(go, async () => (await durum()).maskeBitti);
    await asama('rulo', 10_000); await page.mouse.up();

    // 5 · tüy rulosu tulumda ileri geri
    await tut(await dugme('Tüy rulosu')); const tl = await nokta('tulum'); await git(tl, 6);
    for (let k = 0; k < 80 && await asamaMi('rulo'); k++) await git({ x: tl.x + (k % 2 ? -110 : 110) * olcek, y: tl.y }, 6);
    await asama('perde', 10_000); await page.mouse.up();
    expect((await durum()).ruloKademe).toBe(secim.hedef.rulo);
    await expect(kok.locator('.pl-tulum:not(.pl-yok)')).toHaveCount(0);

    // 6 · perde: önce Mila'ya kadar (şaka), sonra pencereyi kapat
    const pd = await nokta('perde');
    await page.mouse.move(pd.x, pd.y); await page.mouse.down(); await page.mouse.move((await nokta('perdeSaka')).x, pd.y, { steps: 12 }); await page.mouse.up();
    await expect.poll(async () => (await durum()).saklandi, { timeout: 3000 }).toBe(true);
    expect((await durum()).perdeKapali).toBe(false);
    await page.waitForTimeout(300);
    const pd2 = await nokta('perde');
    await page.mouse.move(pd2.x, pd2.y); await page.mouse.down(); await page.mouse.move((await nokta('perdeKapali')).x, pd2.y, { steps: 10 }); await page.mouse.up();
    await asama('gozluk', 10_000);

    // 7 · gözlük: önce burnun altına (şaka), sonra gözlere
    await tut(await nokta('gozluk')); await git(await nokta('burunAlti'), 8);
    await expect.poll(async () => (await durum()).tersSakasi, { timeout: 3000 }).toBe(true);
    expect((await durum()).gozlukTakili).toBe(false);
    await page.mouse.up();
    await expect(kok.locator('.pl-yer[aria-label="Çiçek gözlüğü"]')).toBeVisible();
    await tut(await nokta('gozluk')); await git(await nokta('gozOrta'), 8);
    await asama('kagit', 10_000); await page.mouse.up();

    // 8 · kâğıt: köşeleri sırayla ortaya
    const katla = (await durum()).hedef.katla, orta = await nokta('kagitOrta');
    for (let i = 0; i < katla; i++) {
      const k = await nokta('kose', i);
      await page.mouse.move(k.x, k.y); await page.mouse.down(); await page.mouse.move(orta.x, orta.y, { steps: 8 }); await page.mouse.up();
      await expect.poll(async () => (await durum()).katlanan, { timeout: 3000 }).toBe(i + 1);
    }
    await asama('defter', 15_000);
    expect((await durum()).laleElde).toBe(true);
    if (gercek) await page.waitForTimeout(260); // defterin açılışı

    // defter
    await tut(await nokta('cikartma')); await git(await nokta('yuva'), 8);
    await expect.poll(async () => (await durum()).cikartma, { timeout: 3000 }).toBe(true);
    await page.mouse.up();
    await tut(await nokta('damga')); await git(await nokta('damgaHedefi'), 8);
    await expect.poll(async () => (await durum()).damga, { timeout: 3000 }).toBe(true);
    await page.mouse.up();
    await asama(/kutlama|son/, 20_000);
    await asama('son', 20_000);
    const aksesuar = kok.locator('.vk-zipzip > img.vk-gorunur + .pl-masa');
    await expect(aksesuar.locator('img').first()).toHaveAttribute('src', new RegExp('gozluk-' + secim.gozluk + '\\.webp'));
    await expect(aksesuar.locator('img').last()).toHaveAttribute('src', new RegExp('kagit-lale-' + secim.kagit + '\\.webp'));
    expect(hatalar).toEqual([]);
  });
}
