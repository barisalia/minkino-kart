import { test, expect, type Page } from '@playwright/test';
import { yenilemesiz } from './yardimci';

test.beforeEach(yenilemesiz);

// Minik Doktor · ikinci pano akışı, uçtan uca (Yönetici 26 Kasım). İlk pano (görünen dokuz vaka; Pamuk gizli) dolu kayıtla bekleme odası açılır: ikinci levha
// gelir, ikinci dalganın hastaları sırayla çağrılır, her biri vakasını oynayıp (vakaBitti) iyileşerek döner, çıkartması
// ikinci levhaya asılır; kontrol ziyareti olan gün o hasta vakaya alınmaz; "yarın kim gelecek" silüeti gösterilen hasta sıranın başında.
// Geçici çizimlerle (?taslak) koşar. Mantığın günler boyu sınaması: tests/unit/doktor-ikinci-pano.test.ts.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});

type Nokta = { x: number; y: number };
const K = <T>(page: Page, ad: string, ...arg: unknown[]) =>
  page.evaluate(([a, g]) => (window as unknown as { __klinik: Record<string, (...x: unknown[]) => unknown> }).__klinik[a](...g), [ad, arg] as [string, unknown[]]) as Promise<T>;
const ANAHTAR = 'minkino-doktor-vaka-v1';
const ILK = ['zipzip', 'mino', 'bulut', 'mila', 'polly', 'lokum', 'lokum-kuzu', 'bulut-bocek', 'mino-cingirak'];
const IKINCI = ['zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'bulut-bal', 'mila-polen', 'arda', 'polly-ses'];
const OYUNU: Record<string, string> = { 'zipzip-hickirik': 'hickirik', 'lokum-usume': 'usume', 'polly-sakiz': 'sakiz', 'bulut-bal': 'bal', 'mila-polen': 'polen', arda: 'arda', 'polly-ses': 'polly' };
const HASTASI: Record<string, string> = { 'zipzip-hickirik': 'zipzip', 'lokum-usume': 'lokum', 'polly-sakiz': 'polly', 'bulut-bal': 'bulut', 'mila-polen': 'mila', arda: 'arda', 'polly-ses': 'polly' };

const KONTROL_ANAHTARI = 'minkino-doktor-kontrol-v1';
/** kontrolDue: kontrol hastalarının (Zıpzıp, Mino, Bulut, Mila) ilk vakası iki gün önce iyileşmiş; bugün kontrole gelirler */
async function ac(page: Page, gun: string, kontrolDue = false) {
  const kontrolKaydi = JSON.stringify({ s: 1, iyilesme: kontrolDue ? { zipzip: '2026-11-25', mino: '2026-11-25', bulut: '2026-11-25', mila: '2026-11-25' } : {}, yapilan: {} });
  await page.addInitScript(([a, v, ka, kv]) => { try { if (!sessionStorage.getItem('ikinci-tohum')) { sessionStorage.setItem('ikinci-tohum', '1'); localStorage.setItem(a, v); localStorage.setItem(ka, kv); } } catch { /* yok */ } },
    [ANAHTAR, JSON.stringify({ s: 1, iyilesen: ILK }), KONTROL_ANAHTARI, kontrolKaydi] as [string, string, string, string]);
  const kok = page.locator('#doktor');
  await page.goto(`./doktor/index.html?oyun=klinik&test&taslak&yas=4&gun=${gun}`);
  await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 40_000 });
  test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'oda çizimleri yok');
  await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 15_000 });
  return kok;
}

for (const kontrolDue of [false, true]) test(`ikinci pano: ilk pano doluyken ikinci dalga sırayla gelir, kontrolle çakışmaz, ikinci levha dolar${kontrolDue ? ' (kontrol ziyaretleri bugün)' : ''}`, async ({ page }) => {
  test.setTimeout(300_000);
  const hatalar: string[] = [];
  page.on('pageerror', e => hatalar.push(e.message));
  const kok = await ac(page, '2026-11-27', kontrolDue);
  // 1 · ilk pano dolu: ikinci dalga açık, ikinci levha görünür
  const acik = await K<string[]>(page, 'acik');
  expect(acik, 'ikinci dalga açık (ilk pano dolu, ?taslak)').toEqual(expect.arrayContaining(IKINCI));
  expect(acik.filter(v => v.startsWith('pamuk'))).toEqual([]);
  expect(await K<number>(page, 'levha')).toBe(2);
  // 2 · sırayla: her turda sıranın ilki (kontrol zamanı gelen hasta önce kontrole gelir; o gün vakaya alınmaz)
  // kontrol günü dinlenen hastanın vakası o gün oynanmaz: bugün oynanacak bir şey kalmayınca ertesi güne geçilir
  const oynanan: string[] = [], kontrol: string[] = [], gunluk: Record<string, { kontrol: string[]; vaka: string[] }> = {};
  let gun = '2026-11-27';
  const ertesi = (g: string) => { const d = new Date(g + 'T12:00:00'); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
  for (let tur = 0; tur < 24 && oynanan.length < IKINCI.length; tur++) {
    const s = await K<string[]>(page, 'sira');
    expect(s.every(v => IKINCI.includes(v)), `${gun} tur ${tur}: sırada yalnız ikinci dalga (${s.join(', ')})`).toBe(true);
    const g = (gunluk[gun] ??= { kontrol: [], vaka: [] });
    if (!s.length) {
      gun = ertesi(gun);
      expect(Object.keys(gunluk).length, 'en çok üç gün').toBeLessThanOrEqual(3);
      await page.goto(`./doktor/index.html?oyun=klinik&test&taslak&yas=4&gun=${gun}`);
      await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 30_000 });
      continue;
    }
    const v = s[0], h = HASTASI[v];
    const kontrolGelir = await K<boolean>(page, 'kontrolGelir', h);
    const p = (await K<Nokta | null>(page, 'hasta', h))!;
    expect(p, h).not.toBeNull();
    // dünkü arkadaşın hediyesi açılıştan birkaç saniye sonra gelir; o sırada dokunuş sayılmaz: hasta içeri girene dek yinelenir
    await expect(async () => {
      if (/bekleme|doldu/.test((await kok.getAttribute('data-asama')) ?? '')) await page.mouse.click(p.x, p.y);
      expect(await kok.getAttribute('data-asama')).not.toMatch(/bekleme|doldu|esya/);
    }).toPass({ timeout: 20_000, intervals: [300] });
    if (kontrolGelir) {
      // kontrol ziyareti: hasta kendi kontrol vakasına girer (ikinci dalga değil); dönünce o gün dinlenir
      await expect(kok).not.toHaveAttribute('data-oyun', 'klinik', { timeout: 15_000 });
      expect(await kok.getAttribute('data-oyun'), `${h}: kontrol ziyareti ikinci dalga vakası değil`).not.toBe(OYUNU[v]);
      await expect(kok).toHaveAttribute('data-durum', 'hazir', { timeout: 30_000 });
      await expect.poll(() => page.evaluate(() => !!document.querySelector('#doktor .vk-sahne')), { timeout: 30_000 }).toBe(true);
      await expect.poll(() => K<string | null>(page, 'aktif'), { timeout: 10_000 }).not.toBeNull();
      await K(page, 'vakaBitti');
      await expect(kok).toHaveAttribute('data-oyun', 'klinik', { timeout: 10_000 });
      await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 15_000 });
      kontrol.push(h); g.kontrol.push(h);
      expect(await K<string[]>(page, 'sira'), `${h} kontrolden sonra bugün sırada değil`).not.toContain(v);
      continue;
    }
    await expect(kok, `${v}: kendi vakası açılır`).toHaveAttribute('data-oyun', OYUNU[v], { timeout: 15_000 });
    await expect(kok).toHaveAttribute('data-durum', 'hazir', { timeout: 30_000 });
    // Arda ve Polly kendi sahnelerinde açılır, ortak vaka test kancasını kullanmazlar.
    if (v === 'arda' || v === 'polly-ses') {
      await expect(kok.locator(v === 'arda' ? '.arda-alan' : '.pl-oda')).toBeVisible();
      await expect(kok).toHaveAttribute('data-asama', v === 'arda' ? 'cek' : 'fener');
    } else {
      await expect.poll(() => page.evaluate(o => typeof (window as unknown as Record<string, { asama?: () => string } | undefined>)['__' + o]?.asama === 'function' && !!document.querySelector('#doktor .vk-sahne'), OYUNU[v]), { timeout: 30_000 }).toBe(true);
    }
    await expect.poll(() => K<string | null>(page, 'aktif'), { timeout: 10_000 }).toBe(v);
    await K(page, 'vakaBitti');
    await expect(kok).toHaveAttribute('data-oyun', 'klinik', { timeout: 10_000 });
    await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu|kutlama|yarin|esya/, { timeout: 15_000 });
    await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 30_000 });
    await expect.poll(() => K<string[]>(page, 'iyilesen'), { message: `${v} iyileşti`, timeout: 10_000 }).toContain(v);
    await expect.poll(() => K<string[]>(page, 'asili'), { message: `${v} çıkartması asılı`, timeout: 10_000 }).toContain(v);
    oynanan.push(v); g.vaka.push(h);
  }
  // 3 · tüm vakalar birer kez geldi ve ikinci levha doldu
  expect([...oynanan].sort(), `oynanan: ${oynanan.join(', ')}; kontrol: ${kontrol.join(', ')}`).toEqual([...IKINCI].sort());
  expect(new Set(kontrol).size).toBe(kontrol.length);
  if (kontrolDue) expect(kontrol.length, 'kontrol ziyaretleri de geldi').toBeGreaterThan(0);
  // aynı gün aynı hasta hem kontrol hem vaka görmez
  for (const [g, x] of Object.entries(gunluk)) for (const h of x.kontrol) expect(x.vaka, `${g}: ${h} kontrol ve vaka aynı gün`).not.toContain(h);
  expect(hatalar).toEqual([]);
});

test('ikinci pano: "yarın kim gelecek" silüeti gösterilen hasta ertesi gün sıranın başında', async ({ page }) => {
  test.setTimeout(120_000);
  const kok = await ac(page, '2026-11-27');
  expect(await K<string[]>(page, 'acik')).toEqual(expect.arrayContaining(IKINCI));
  // bir vaka bitir: oda sakinleşince silüet (günde bir; test kipinde zorlanır)
  const s = await K<string[]>(page, 'sira');
  const p = (await K<Nokta | null>(page, 'hasta', HASTASI[s[0]] ?? 'zipzip'))!;
  await page.mouse.click(p.x, p.y);
  await expect(kok).not.toHaveAttribute('data-oyun', 'klinik', { timeout: 15_000 });
  await expect(kok).toHaveAttribute('data-durum', 'hazir', { timeout: 30_000 });
  await K(page, 'vakaBitti');
  await expect(kok).toHaveAttribute('data-oyun', 'klinik', { timeout: 10_000 });
  await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 30_000 });
  const yarinki = await K<string | null>(page, 'yarinkiHasta');
  expect(yarinki, 'yarın gelecek hasta var').not.toBeNull();
  await K(page, 'yarinGoster');
  // ertesi gün: sözü verilen hasta sıranın başında (ya da kontrole gelir)
  await page.goto('./doktor/index.html?oyun=klinik&test&taslak&yas=4&gun=2026-11-28');
  await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 30_000 });
  const ilk = (await K<string[]>(page, 'sira'))[0];
  const kontrolGelir = await K<boolean>(page, 'kontrolGelir', yarinki!);
  expect(kontrolGelir || (ilk && HASTASI[ilk] === yarinki), `yarınki ${yarinki}; sıranın ilki ${ilk}`).toBe(true);
});
