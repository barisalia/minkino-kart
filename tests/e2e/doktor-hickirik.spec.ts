import { test, expect, type Page } from '@playwright/test';
import { vakaAc } from './doktor-vaka';

// Minik Doktor · Y11 "Zıpzıp'ın Hıçkırığı" (doktor/src/vaka-hickirik/, sekiz adım). Asıl çizimler (Paket Doktor-Y11) gelene
// kadar geliştirme sunucusunda geçici çizimlerle (?taslak; npx vite-node doktor/araclar/hickirik-taslak.ts) koşar: stetoskopla
// hık yakalama, baloncuk patlatma, kupayla yudum, balon nefesi, Kino'nun "böö"sü, tüyle gıdık, son dinleme, defter ve damga;
// dört komik yanlış hamle (hık-hık, fışş, pırrt, hapşuu) ve Kino'nun gizli hıçkırığı.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});

type Nokta = { x: number; y: number };
type Durum = {
  hik: number; yakalanan: number; patlatilan: number; baloncuk: number; yudum: number; acele: number; fiss: number; nefes: number; balon: number; kacma: number;
  boo: boolean; gidik: number; hapsu: number; cikartma: boolean; damga: boolean; kinoHik: boolean; bas: string;
  hedef: { yakala: number; baloncuk: number; yudum: number; nefes: number; gidik: number; sonDinle: number };
};
const H = <T>(page: Page, ad: string, ...arg: unknown[]) =>
  page.evaluate(([a, g]) => (window as unknown as { __hickirik: Record<string, (...x: unknown[]) => unknown> }).__hickirik[a](...g), [ad, arg] as [string, unknown[]]) as Promise<T>;

test('hıçkırık vakası: çizimler eksikken açılmaz, ekranda hiçbir görüntü yok', async ({ page }) => {
  await page.goto('./doktor/index.html?oyun=hickirik&test');
  const kok = page.locator('#doktor');
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  test.skip((await kok.getAttribute('data-durum')) === 'hazir', 'çizimler gelmiş');
  await expect(kok.locator('img:not(.dr-dugme)')).toHaveCount(0);
  await expect(kok.locator('.vk-sahne')).toHaveCount(0);
});

for (const yas of ['2-3', '4', '5+']) {
  test(`hıçkırık vakası: ${yas} yaş sekiz adım baştan sona; komik hamleler, gizli hıçkırık, defter`, async ({ page }) => {
    test.setTimeout(180_000);
    const hatalar: string[] = [];
    page.on('pageerror', e => hatalar.push(e.message));
    const kok = await vakaAc(page, 'hickirik', yas);

    const asama = (a: string | RegExp, timeout = 20_000) => expect(kok).toHaveAttribute('data-asama', a, { timeout });
    const durum = () => H<Durum>(page, 'durum');
    const nokta = async (ad: string, ...arg: unknown[]) => (await H<Nokta | null>(page, ad, ...arg))!;
    const dugme = async (etiket: string) => (await H<Nokta | null>(page, 'dugme', `[aria-label="${etiket}"]`))!;
    const olcek = await H<number>(page, 'olcek');
    const dokun = async (q: Nokta) => { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.up(); };
    let fark = { x: 0, y: 0 };
    const tut = async (m: Nokta) => {
      await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 1, m.y + 1);
      const uc = await H<Nokta | null>(page, 'uc'); expect(uc, 'alet parmağa basılınca hemen kalkar').not.toBeNull();
      fark = { x: uc!.x - (m.x + 1), y: uc!.y - (m.y + 1) };
    };
    const git = (q: Nokta, steps = 6) => page.mouse.move(q.x - fark.x, q.y - fark.y, { steps });
    const Z = (await durum()).hedef;

    // masa: çanta, Zıpzıp
    await dokun(await nokta('canta'));
    await asama('canta');
    await expect(page.locator('#doktor .vk-hub .vk-kol-dugmesi')).toBeVisible({ timeout: 10_000 });   // hasta düğmesi çanta açılınca belirir
    await dokun(await nokta('hasta'));
    await asama('dinle');

    // 1) dinle: başlık göğüste; hık anında yakalanır
    await tut(await dugme('Stetoskop'));
    await git(await nokta('gogus'));
    await expect.poll(async () => (await durum()).yakalanan, { timeout: 20_000 }).toBeGreaterThanOrEqual(Z.yakala);
    await asama('baloncuk'); await page.mouse.up();

    // 5+ sayma (vaka-kit/sayma.ts): dört hık art arda, dört baloncuk başın çevresinde asılı; önce sayılır (aynı baloncuk iki kez
    // sayılmaz, sayarken patlamaz), sonra patlatılır
    if (yas === '5+') {
      type Sy = { asama: string; acik: boolean; bitti: boolean; sayilan: number[]; adet: number };
      const sy = async () => (await H<Sy[]>(page, 'sayma')).find(x => x.asama === 'baloncuk')!;
      await expect.poll(async () => (await sy()).acik).toBe(true);
      expect((await sy()).adet).toBe(4);
      await page.waitForTimeout(700);   // baloncuklar asılı yerlerine süzülür
      const n = await H<Nokta[]>(page, 'saymaNoktalari');
      await dokun(n[0]); await page.waitForTimeout(150); await dokun(n[0]);
      await expect.poll(async () => (await sy()).sayilan.length).toBe(1);
      expect((await durum()).patlatilan, 'sayarken baloncuk patlamaz').toBe(0);
      for (const p of n.slice(1)) { await dokun(p); await page.waitForTimeout(150); }
      await expect.poll(async () => (await sy()).bitti, { timeout: 5000 }).toBe(true);
      expect((await H<Nokta[]>(page, 'baloncuklar')).length, 'sayılan baloncuklar patlatılmayı bekler').toBeGreaterThanOrEqual(4);
    }

    // gizli sürpriz: yakın plandaki Kino'ya hızlı üç dokunuş → Kino hıçkırır
    const kino = await nokta('kino');
    for (let i = 0; i < 3; i++) await dokun(kino);
    await expect.poll(async () => (await durum()).kinoHik, { timeout: 3000 }).toBe(true);

    // 2) baloncuk: başın üstünden yükselen hık baloncuklarına dokun
    for (let k = 0; k < 120 && (await durum()).patlatilan < Z.baloncuk; k++) {
      const b = await H<Nokta[]>(page, 'baloncuklar');
      // Yükselip ekranı terk etmek üzere olan yerine yeni çıkan baloncuğa dokun.
      const p = b.at(-1);
      if (p && p.y > 0) await dokun(p);
      await page.waitForTimeout(120);
    }
    expect((await durum()).patlatilan).toBe(Z.baloncuk);
    await asama('su');

    // 3) su: kupa ağza kısa kısa; önce çok çabuk (hık-hık), sonra çok uzun (fışş), sonra düzgün yudumlar
    const agiz = await nokta('agiz');
    const uzak = { x: agiz.x - 380 * olcek, y: agiz.y + 120 * olcek };
    await tut(await dugme('Su kupası'));
    await git(agiz);
    // İlk yudum sayılmadan kupayı çekmek, kare hızı düşünce iki yudum
    // yerine tek yudum bırakıyordu. İkinci hamleyi ilk tepkiyle başlat.
    // İkinci yudum için 260 ms'lik pencere var; bekleme ve hamle sayfanın içinde yapılır (dışarıdan gidip gelmek yoğun makinede geç kalıyor).
    await page.evaluate(async ([u, a]) => {
      const w = (window as unknown as { __hickirik: { durum: () => { yudum: number } } }).__hickirik;
      const t0 = performance.now();
      while (w.durum().yudum < 1 && performance.now() - t0 < 3000) await new Promise(r => requestAnimationFrame(r));
      // oyun kupanın yerini kare döngüsünde okur: "ağızdan çekildi" görülsün diye iki hamle arasında iki kare geçer
      for (const p of [u, a]) {
        window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: p.x, clientY: p.y, pointerId: 1, pointerType: 'mouse', buttons: 1, isPrimary: true }));
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
    }, [uzak, agiz].map(q => ({ x: q.x - fark.x, y: q.y - fark.y })));
    await expect.poll(async () => (await durum()).acele, { timeout: 3000 }).toBeGreaterThanOrEqual(1);
    await git(uzak, 2); await page.waitForTimeout(700);
    await git(agiz); await page.waitForTimeout(1700);
    await expect.poll(async () => (await durum()).fiss, { timeout: 3000 }).toBe(1);
    await page.mouse.up();
    await tut(await dugme('Su kupası'));
    for (let k = 0; k < 12 && (await kok.getAttribute('data-asama')) === 'su'; k++) { await git(uzak, 2); await page.waitForTimeout(650); await git(agiz, 2); await page.waitForTimeout(380); }
    await asama('balon'); await page.mouse.up();

    // 4) balon: hızlı üflenirse kaçar; sonra yavaş yavaş, her nefeste dolup söner
    await tut(await dugme('Balon'));
    await git(agiz); await page.waitForTimeout(350); await page.mouse.move(agiz.x - fark.x, agiz.y - fark.y - 260 * olcek, { steps: 1 });
    await expect.poll(async () => (await durum()).kacma, { timeout: 3000 }).toBeGreaterThanOrEqual(1);
    await page.mouse.up();
    await tut(await dugme('Balon'));
    for (let n = 0; n < Z.nefes + 2 && (await kok.getAttribute('data-asama')) === 'balon'; n++) {
      const once = (await durum()).nefes;
      await git(agiz); await page.waitForTimeout(350);
      for (let i = 0; i < 70 && (await durum()).balon < 1 && (await durum()).nefes === once; i++) { await page.mouse.move(agiz.x - fark.x, agiz.y - fark.y - (i + 1) * 9 * olcek, { steps: 1 }); await page.waitForTimeout(30); }
      await expect.poll(async () => (await durum()).nefes, { timeout: 4000 }).toBeGreaterThan(once);
    }
    await asama('sakla'); await page.mouse.up();

    // 5) Kino'nun şakası: omzun arkasından bakan Kino'ya dokun
    await expect(page.locator('#doktor .hk-sakli')).not.toHaveClass(/hk-yok/); await page.waitForTimeout(350);   // Kino çömelip buraya gelir
    await dokun(await nokta('sakli'));
    await asama('gidik');
    expect((await durum()).boo).toBe(true);

    // 6) gıdık: tüy burna giderse hapşuu; karında gezdikçe kahkaha
    await tut(await dugme('Tüy'));
    await git(await nokta('burun'));
    await expect.poll(async () => (await durum()).hapsu, { timeout: 3000 }).toBeGreaterThanOrEqual(1);
    await page.mouse.up();
    await tut(await dugme('Tüy'));
    const karin = await nokta('karin');
    for (let k = 0; k < 120 && (await kok.getAttribute('data-asama')) === 'gidik'; k++) await git({ x: karin.x + (k % 2 ? -160 : 160) * olcek, y: karin.y }, 4);
    await asama('sondinle'); await page.mouse.up();

    // 7) son dinleme: başlık göğüste; hıçkırık yok
    await tut(await dugme('Stetoskop'));
    await git(await nokta('gogus'));
    await asama('defter', 20_000); await page.mouse.up();

    // 8) defter: çıkartma yuvaya, damga sayfaya
    await tut(await nokta('cikartma'));
    await git(await nokta('yuva'), 8);
    await expect.poll(async () => (await durum()).cikartma, { timeout: 3000 }).toBe(true);
    await page.mouse.up();
    await tut(await nokta('damga'));
    await git(await nokta('damgaHedefi'), 8);
    await expect.poll(async () => (await durum()).damga, { timeout: 3000 }).toBe(true);
    await page.mouse.up();
    await asama(/kutlama|son/, 20_000);
    await asama('son', 20_000);
    await expect(kok.locator('.vk-tekrar')).toBeVisible();
    expect(hatalar).toEqual([]);
  });
}
