// Deneyler · Deney Defteri ve Parça Dolabı (deney/src/defter, deney/src/dolap; yönetici 25 Kasım 2026). Ekran boyunu proje verir.
//   · defter: altı parkur sayfası; biten bölümlerin sayfası dolu (bilim cümlesi, yıldız, kurulan yol), kalanlar boş; oklarla çevrilir
//   · dolap: biten bölümlerin parçaları renkli ve adıyla, kalanlar gölgede; dokununca canlanır ve Kino adını söyler
import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

// Deneyler telefonda yataya kilitlidir (src/kabuk/yon.ts → YATAY_SAYFALAR); dik tutulunca oyunun yerine "telefonu yan çevir"
// ekranı gelir. Telefon projesi yatay boyda oynar.
test.beforeEach(async ({ page }) => {
  const v = page.viewportSize()!;
  if (v.width < 600 && v.height > v.width) await page.setViewportSize({ width: v.height, height: v.width });
});

const tik = { force: true, timeout: 4000 } as const;

async function kayitKur(page: Page) {
  await page.goto('./deney/?test=1&ekran=defter');
  await page.evaluate(() => {
    localStorage.setItem('minkino-parkur-v1', JSON.stringify({ acik: 4, yildiz: [1, 2, 3] }));
    localStorage.setItem('minkino-deney-defter-v1', JSON.stringify({ parkur: {
      2: { bolum: 2, yildiz: 2, yerlesen: ['k2-kaykay'], deneme: 0, zil: 'zil' },
      3: { bolum: 3, yildiz: 1, yerlesen: ['k3-yay', 'k3-pota'], deneme: 3, zil: 'zil' },
    } }));
  });
}

test('Deney Defteri: son dolan sayfa açılır; sayfada bilim cümlesi, yıldız, kurulan yol; boş sayfa gölgede; oklarla çevrilir', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kayitKur(page);
  await page.goto('./deney/?test=1&ekran=defter');
  const kok = page.locator('#sahne.df-sahne');
  await expect(kok).toHaveAttribute('data-sayfa', 'parkur-3');
  // Oyun Odası'nın altı bölümü ve biten üç bölümün ikinci hâl sayfaları (henüz boş) önde, 3'ü dolu; ardından fonu gelmiş
  // dünyaların (Mutfak, Bahçe) boş sayfaları
  await page.waitForFunction(() => !!(window as unknown as { __defter?: unknown }).__defter);
  const ids = await page.evaluate(() => (window as unknown as { __defter: { sayfalar: { id: string }[] } }).__defter.sayfalar.map((s) => s.id));
  expect(ids.slice(0, 9)).toEqual(['parkur-1', 'parkur-101', 'parkur-2', 'parkur-102', 'parkur-3', 'parkur-103', 'parkur-4', 'parkur-5', 'parkur-6']);
  for (const id of ids.slice(9)) expect(id, id).toMatch(/^parkur-(7|8|9|1[0-9]|2[0-4])$/);
  await expect(page.locator('.df-nokta')).toHaveCount(ids.length);
  await expect(page.locator('.df-nokta.dolu')).toHaveCount(3);
  await expect(page.locator('.df-bilim')).toContainText('Yayı');
  await expect(page.locator('.df-yildizlar img.dolu')).toHaveCount(1);
  await expect(page.locator('.df-yol-parcalar img')).toHaveCount(2);
  // Ceren önce defteri tanıtır, sonra sayfanın bilim cümlesini okur
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('c-bilim-3');
  await page.locator('.df-onceki').click(tik);
  await expect(kok).toHaveAttribute('data-sayfa', 'parkur-102');
  await expect(page.locator('.df-sol h2')).toHaveText('Kaykay: Kaykay yok');
  await expect(page.locator('.df-defter')).toHaveAttribute('data-dolu', 'false');
  await page.locator('.df-onceki').click(tik);
  await expect(kok).toHaveAttribute('data-sayfa', 'parkur-2');
  await expect(page.locator('.df-yildizlar img.dolu')).toHaveCount(2);
  // noktalar gösterge; sayfaya test kancasıyla: bitmemiş 6. bölüm boş ve gölgede, Ceren "Bölümü bitirince dolacak!" der
  const git = (i: number) => page.evaluate((n) => (window as unknown as { __defter: { git(i: number): void } }).__defter.git(n), i);
  await git(ids.indexOf('parkur-6'));
  await expect(kok).toHaveAttribute('data-sayfa', 'parkur-6');
  await expect(page.locator('.df-defter')).toHaveAttribute('data-dolu', 'false');
  await expect(page.locator('.df-resim.golge')).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('df-c-bos');
  // son sayfada "sonraki" oku yok
  await git(ids.length - 1);
  await expect(kok).toHaveAttribute('data-sayfa', ids[ids.length - 1]);
  await expect(page.locator('.df-sonraki')).toBeHidden();
  // dokunma hedefleri en az 64 px (ev, oklar, dinle); boşta Ceren ve defter kıpırdar (1 sn kuralı)
  for (const s of ['.df-ev', '.df-onceki', '.df-dinle']) {
    const b = (await page.locator(s).boundingBox())!;
    expect(Math.min(b.width, b.height), s).toBeGreaterThanOrEqual(64);
  }
  expect(await page.evaluate(() => document.querySelector('.df-ceren')!.getAnimations().length + document.querySelector('.df-defter')!.getAnimations().length)).toBeGreaterThanOrEqual(2);
  // sayfa öğeleri defterin içinde kalır
  const d = (await page.locator('.df-defter').boundingBox())!;
  for (const s of ['.df-bilim', '.df-resim', '.df-dinle']) {
    const b = (await page.locator(s).boundingBox())!;
    expect(b.x >= d.x && b.y >= d.y && b.x + b.width <= d.x + d.width + 1 && b.y + b.height <= d.y + d.height + 1, s).toBe(true);
  }
  expect(hatalar).toEqual([]);
});

test('Parça Dolabı: üç bölümün 10 parçası açık, kalanlar gölgede; açık parça canlanır ve Kino adını söyler, gölgedeki titrer', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kayitKur(page);
  await page.goto('./deney/?test=1&ekran=dolap');
  // dünya sekmeleri: açılışta Oyun Odası (17 parça, 10'u açık); Mutfak 4, Bahçe 5 parça
  await expect(page.locator('.dl-sekme')).toHaveCount(4);
  await expect(page.locator('.dl-dolap')).toHaveAttribute('data-dunya', 'oda');
  await expect(page.locator('.dl-parca')).toHaveCount(17);
  await expect(page.locator('.dl-parca:not(.kapali)')).toHaveCount(10);
  await expect(page.locator('.dl-sayac')).toHaveText('10 / 34');
  await page.locator('.dl-parca[data-parca="trambolin"]').click(tik);
  await expect(page.locator('.dl-parca[data-parca="trambolin"]')).toHaveClass(/oyna/);
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('df-k-trambolin');
  await page.locator('.dl-parca[data-parca="balon"]').click(tik);
  await expect(page.locator('.dl-parca[data-parca="balon"]')).toHaveClass(/itiraz/);
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('df-k-golge');
  // her parça rafın tahtasına oturur (26 Kasım oturtma): çizimin görünen tabanı yuvanın dibinde, temas gölgesi orada ve
  // kartın içinde; adı tahtanın önüne asılı (resmin tabanının altında). Saydam kenarlar yuvadan taşabilir, görünen kısım taşmaz.
  // (gölgedeki parçanın "itiraz" sallanması ve giriş hareketi bitince ölçülür)
  await page.waitForFunction(() => [...document.querySelectorAll('.dl-parca, .dl-resim')].every((e) => e.getAnimations().length === 0));
  for (const kart of await page.locator('.dl-parca').all()) {
    const ad = await kart.getAttribute('data-parca') ?? '';
    const g = kart.locator('.dl-resim img:not(.dl-isik):not([hidden])').last();
    if (!(await g.count())) continue;
    await expect(g, ad).toHaveAttribute('data-oturdu', '1');
    const k = (await kart.boundingBox())!, yuva = (await kart.locator('.dl-resim').boundingBox())!, golge = (await kart.locator('.tb-golge').boundingBox())!;
    const taban = golge.y + golge.height * 0.55;
    expect(Math.abs(taban - (yuva.y + yuva.height)), ad).toBeLessThan(3);
    expect(golge.x >= k.x - 2 && golge.x + golge.width <= k.x + k.width + 2, ad).toBe(true);
    const etiket = (await kart.locator('b').boundingBox())!;
    expect(etiket.y, ad).toBeGreaterThanOrEqual(yuva.y + yuva.height - 2);
  }
  await page.locator('.dl-sekme[data-dunya="bahce"]').click(tik);
  await expect(page.locator('.dl-parca')).toHaveCount(5);
  await expect(page.locator('.dl-parca.kapali')).toHaveCount(5);
  await page.locator('.dl-sekme[data-dunya="oda"]').click(tik);
  // dokunma hedefi en az 64 px (kart, sekme); boşta Kino nefes alır
  const k = (await page.locator('.dl-parca').first().boundingBox())!;
  expect(Math.min(k.width, k.height)).toBeGreaterThanOrEqual(64);
  const sk = (await page.locator('.dl-sekme').first().boundingBox())!;
  expect(Math.min(sk.width, sk.height)).toBeGreaterThanOrEqual(64);
  expect(await page.evaluate(() => document.querySelector('.dl-kino')!.getAnimations().length)).toBeGreaterThanOrEqual(1);
  expect(hatalar).toEqual([]);
});

test("Deney Defteri: Ceren'in Deney Masası'nda bitirilen deney kendi sayfasında (bilim cümlesi, kaç kez yaptığı)", async ({ page }) => {
  const hatalar = hataTopla(page);
  await kayitKur(page);
  await page.evaluate(() => localStorage.setItem('minkino-ceren-masa-v1', JSON.stringify({ buz: 2 })));
  await page.goto('./deney/?test=1&ekran=defter');
  await page.waitForFunction(() => !!(window as unknown as { __defter?: unknown }).__defter);
  const i = await page.evaluate(() => (window as unknown as { __defter: { sayfalar: { id: string }[] } }).__defter.sayfalar.findIndex((s) => s.id === 'masa-buz'));
  expect(i).toBeGreaterThan(0);
  await page.evaluate((n) => (window as unknown as { __defter: { git(i: number): void } }).__defter.git(n), i);
  await expect(page.locator('#sahne.df-sahne')).toHaveAttribute('data-sayfa', 'masa-buz');
  await expect(page.locator('.df-bilim')).toContainText('buzu');
  await expect(page.locator('.df-kez')).toHaveText('Bu deneyi 2 kez yaptın');
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('bz-sonuc');
  await expect(page.locator('.df-resim.ikinci')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test("Deney Defteri: Deney Masası'nın ikinci hâli deneyin arkasında kendi sayfasında (kendi adı, bilim cümlesi, işaret)", async ({ page }) => {
  const hatalar = hataTopla(page);
  await kayitKur(page);
  await page.evaluate(() => {
    localStorage.setItem('minkino-ceren-masa-v1', JSON.stringify({ buz: 2 }));
    localStorage.setItem('minkino-ceren-masa-hal2-v1', JSON.stringify({ buz: 3 }));
  });
  await page.goto('./deney/?test=1&ekran=defter');
  await page.waitForFunction(() => !!(window as unknown as { __defter?: unknown }).__defter);
  const ids = await page.evaluate(() => (window as unknown as { __defter: { sayfalar: { id: string }[] } }).__defter.sayfalar.map((s) => s.id));
  const i = ids.indexOf('masa-buz-2');
  expect(i).toBe(ids.indexOf('masa-buz') + 1);
  await page.evaluate((n) => (window as unknown as { __defter: { git(i: number): void } }).__defter.git(n), i);
  await expect(page.locator('#sahne.df-sahne')).toHaveAttribute('data-sayfa', 'masa-buz-2');
  await expect(page.locator('.df-sol h2')).toHaveText('Buz yarışı: tuz ve ılık su');
  await expect(page.locator('.df-resim.ikinci')).toHaveCount(1);
  await expect(page.locator('.df-kez')).toHaveText('Bu deneyi 3 kez yaptın');
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('cm-bz2-sonuc');
  expect(hatalar).toEqual([]);
});

test('Deney Defteri: Mucit Panosu devreleri kendi sayfalarında (bilim cümlesi, çizim); sıradaki boş devre sayfası gölgede', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kayitKur(page);
  await page.evaluate(() => localStorage.setItem('minkino-deney-pano-v1', JSON.stringify({ biten: ['su-kisa'], gunler: ['2026-11-26'] })));
  await page.goto('./deney/?test=1&ekran=defter');
  await page.waitForFunction(() => !!(window as unknown as { __defter?: unknown }).__defter);
  const ids = await page.evaluate(() => (window as unknown as { __defter: { sayfalar: { id: string }[] } }).__defter.sayfalar.map((s) => s.id));
  const i = ids.indexOf('pano-su-kisa');
  expect(i).toBeGreaterThan(0);
  expect(ids[i + 1]).toBe('pano-isik-kisa');
  const git = (n: number) => page.evaluate((x) => (window as unknown as { __defter: { git(i: number): void } }).__defter.git(x), n);
  await git(i);
  await expect(page.locator('#sahne.df-sahne')).toHaveAttribute('data-sayfa', 'pano-su-kisa');
  await expect(page.locator('.df-sol h2')).toHaveText('Kısa su yolu');
  await expect(page.locator('.df-bilim')).toHaveText('Su borudan aktı, çarkı döndürdü!');
  await expect(page.locator('.df-resim img')).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('df-c-pano-su');
  // sıradaki devre boş ve gölgede; Ceren "Devreyi kurunca dolacak" der
  await git(i + 1);
  await expect(page.locator('.df-defter')).toHaveAttribute('data-dolu', 'false');
  await expect(page.locator('.df-resim.golge')).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('df-c-pano-bos');
  expect(hatalar).toEqual([]);
});

test('Deney Defteri: Köpüren Volkan karışımları kendi sayfasında; köpük karışımın rengiyle boyalı; sıradaki renk gölgede', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kayitKur(page);
  await page.evaluate(() => {
    localStorage.setItem('minkino-volkan-v1', JSON.stringify(['kirmizi', 'turuncu']));
    localStorage.setItem('minkino-volkan-renk-v1', JSON.stringify({ oyun: 2, renkler: ['kirmizi', 'turuncu'] }));
  });
  await page.goto('./deney/?test=1&ekran=defter');
  await page.waitForFunction(() => !!(window as unknown as { __defter?: unknown }).__defter);
  const ids = await page.evaluate(() => (window as unknown as { __defter: { sayfalar: { id: string }[] } }).__defter.sayfalar.map((s) => s.id));
  const i = ids.indexOf('volkan-turuncu');
  expect(i).toBe(ids.indexOf('volkan') + 1);
  const git = (n: number) => page.evaluate((x) => (window as unknown as { __defter: { git(i: number): void } }).__defter.git(x), n);
  await git(i);
  await expect(page.locator('#sahne.df-sahne')).toHaveAttribute('data-sayfa', 'volkan-turuncu');
  await expect(page.locator('.df-bilim')).toHaveText('Kırmızıyla sarı karışınca turuncu oldu!');
  await expect(page.locator('.df-volkan-renk .df-boya')).toHaveCount(1);
  expect(await page.locator('.df-volkan-renk').evaluate((e) => getComputedStyle(e).getPropertyValue('--boya').trim())).toBe('#ff9a3c');
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('df-c-volkan-turuncu');
  await git(i + 1);
  await expect(page.locator('.df-defter')).toHaveAttribute('data-dolu', 'false');
  await expect.poll(() => page.evaluate(() => document.body.dataset.soz)).toBe('df-c-volkan-bos');
  expect(hatalar).toEqual([]);
});
