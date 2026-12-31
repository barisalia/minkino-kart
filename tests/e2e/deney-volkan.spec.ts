import { test, expect, type Page } from '@playwright/test';

// Ortak geliştirme sunucusunda başka bir oturum dosya kaydedince sayfa testin ortasında yenilenmesin.
test.beforeEach(async ({ page }) => {
  await page.routeWebSocket(/.*/, () => undefined);
  // Laboratuvar dikeyde telefonu yan çevirtir; oyun yatayda oynanır.
  const e = page.viewportSize();
  if (e && e.width < 600 && e.height > e.width) await page.setViewportSize({ width: e.height, height: e.width });
});

// Deneyler · Köpüren Renk Volkanı (deney/?ekran=volkan, Paket Deney-Y3 ikinci yazım). Çizimler gelmeden test kipinde (?test=1)
// çizimsiz görünümle altı aşama: hazırlık (önlük, gözlük, örtü), malzemeler (Lokum getirir), renk, köpük, ikinci tur seçimi,
// temizlik ve ödül. Kurallar deney/src/volkan/karisim.ts ve senaryo.ts'te. ?atla=1 hazırlığı ve malzemeyi atlar.
test.describe.configure({ timeout: 180000 });
type Vk = { durum: () => string; asama: () => string; sesKaydi: { ad: string }[]; basla: () => Promise<void>; kino: () => string; lokum: () => string };
const durum = (p: Page) => p.evaluate(() => (window as unknown as { __volkan: Vk }).__volkan.durum());
const asama = (p: Page) => p.evaluate(() => (window as unknown as { __volkan: Vk }).__volkan.asama());
const sesler = (p: Page) => p.evaluate(() => (window as unknown as { __volkan: Vk }).__volkan.sesKaydi.map((s) => s.ad));
const kinoPozu = (p: Page) => p.evaluate(() => (window as unknown as { __volkan: Vk }).__volkan.kino());
const lokumPozu = (p: Page) => p.evaluate(() => (window as unknown as { __volkan: Vk }).__volkan.lokum());
const sahne = (p: Page) => p.locator('#sahne');
const dugme = (p: Page, ad: string) => p.getByRole('button', { name: ad, exact: true });
const FON = { w: 1672, h: 941 };

async function ac(p: Page, yas: number, atla = false) {
  await p.goto('/deney/?ekran=volkan&test=1&yas=' + yas + (atla ? '&atla=1' : ''));
  // Laboratuvarın girişinden açılır (kilit önce, sonra volkan modülü yüklenir): test kancası gelene kadar beklenir.
  await p.waitForFunction(() => !!(window as unknown as { __volkan?: unknown }).__volkan, null, { timeout: 20000 });
  await p.evaluate(() => (window as unknown as { __volkan: Vk }).__volkan.basla());
  await expect.poll(() => asama(p), { timeout: 15000 }).toBe(atla ? 'deney' : 'hazirlik');
}
/** Tezgâh hazır olunca dokun (döküş, kaşık, uçuş sürerken bekler). */
async function dokun(p: Page, ad: string) {
  await expect.poll(() => durum(p), { timeout: 30000 }).toBe('hazir');
  await expect(dugme(p, ad)).toBeVisible({ timeout: 30000 });
  await dugme(p, ad).click();
}
/** Köpük taşar, söner; tezgâh yeniden hazır. */
async function kopuguBekle(p: Page, beklenen: string) {
  await expect(sahne(p)).toHaveAttribute('data-patlama', beklenen, { timeout: 20000 });
  await expect.poll(() => durum(p), { timeout: 30000 }).toBe('hazir');
}
/** Fon pikselindeki noktanın ekrandaki yeri. */
async function ekran(p: Page, x: number, y: number) {
  const s = (await sahne(p).boundingBox())!;
  return { x: s.x + (x / FON.w) * s.width, y: s.y + (y / FON.h) * s.height };
}
/** Düğmeyi tutup fon pikselindeki noktalardan geçirerek bırakır. */
async function surukle(p: Page, ad: string, yol: { x: number; y: number }[]) {
  const b = (await dugme(p, ad).boundingBox())!;
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down();
  for (const n of yol) { const e = await ekran(p, n.x, n.y); await p.mouse.move(e.x, e.y, { steps: 8 }); }
  await p.mouse.up();
}
/** Şenlik: uçan baloncuklara dokunulur, yeterince patlayınca temizlik başlar. */
async function baloncuklariPatlat(p: Page) {
  await expect(p.locator('.vk-balon').first()).toBeAttached({ timeout: 30000 });
  for (let i = 0; i < 60 && await asama(p) === 'senlik'; i++) {
    await p.evaluate(() => document.querySelector('.vk-balon:not(.pat)')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })));
    await p.waitForTimeout(300);
  }
}
async function enAz64(p: Page, adlar: string[]) {
  for (const ad of adlar) {
    const b = (await dugme(p, ad).boundingBox())!;
    expect(Math.min(b.width, b.height), ad).toBeGreaterThanOrEqual(64);
  }
}
async function sozlerTekrarsiz(p: Page) {
  const s = (await sesler(p)).filter((a) => /^[ckr]-/.test(a));
  for (let i = 1; i < s.length; i++) expect(s[i], 'art arda: ' + s[i]).not.toBe(s[i - 1]);
}

test('4 yaş: hazırlık (sıra dışı gözlük komik), önlük sürüklenir; dört malzeme; mor; kocaman volkan; sıra fark etmez; dört birikinti silinir; çıkartma; bir daha', async ({ page: p }) => {
  await ac(p, 4);
  // Açılış işareti (1 sn içinde): önlük nabız atar, Kino askılığı gösterir, Ceren tanıtır.
  await expect(p.locator('.vk-onluk.davet')).toHaveCount(1);
  await expect.poll(() => sesler(p)).toContain('c-hos');
  await enAz64(p, ['Önlük', 'Gözlük', 'Örtü']);
  // Sıra dışı: gözlük önce gelirse geri seker, "Önce önlük!".
  await dokun(p, 'Gözlük');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('c-once-onluk');
  expect(await asama(p)).toBe('hazirlik');
  // Önlüğü Kino'ya sürükle: Kino önlüğü giyer.
  await expect.poll(() => durum(p)).toBe('hazir');
  await surukle(p, 'Önlük', [{ x: 900, y: 300 }, { x: 1470, y: 400 }]);
  await expect.poll(() => kinoPozu(p), { timeout: 10000 }).toBe('kino-onluklu');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('k-onluk');
  // Gözlüğe dokununca Kino'ya uçar; Lokum da gözlüğünü takar.
  await dokun(p, 'Gözlük');
  await expect.poll(() => lokumPozu(p), { timeout: 10000 }).toBe('lokum-bekle-0');
  await dokun(p, 'Örtü');
  await expect.poll(() => asama(p), { timeout: 10000 }).toBe('malzeme');
  // Malzemeler: Lokum her birini kaldırır, dokununca yerine uçar; her birinin kendi tepkisi.
  await expect(sahne(p)).toHaveAttribute('data-tasinan', 'volkan', { timeout: 10000 });
  // Kolba, kavanoz ve kasa kendiliğinden, kendi tepkisiyle iner (Kino hapşırır); çocuk yalnız volkanı koyar.
  await expect.poll(() => sesler(p), { timeout: 15000 }).toEqual(expect.arrayContaining(['efekt-cin', 'k-hapsu', 'c-cok-yasa', 'efekt-singir']));
  await expect(dugme(p, 'Büyük şişeyi yerine koy')).toHaveCount(0);
  await enAz64(p, ['Volkanı yerine koy']);
  await dokun(p, 'Volkanı yerine koy');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toEqual(expect.arrayContaining(['efekt-gum', 'k-volkan']));
  await expect.poll(() => asama(p), { timeout: 15000 }).toBe('deney');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('efekt-singir');
  // Tur 1: mor. Tarif kartı açık; kırmızı + mavi kolbada mor olur (girdap), karbonat, kolba: mor köpük.
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'mor');
  await expect(p.locator('.vk-tarif.acik')).toHaveCount(1);
  await dokun(p, 'Kırmızı şişe');
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'kirmizi', { timeout: 10000 });
  await dokun(p, 'Mavi şişe');
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'kirmizi,mavi', { timeout: 10000 });
  await expect.poll(() => sesler(p), { timeout: 10000 }).toEqual(expect.arrayContaining(['efekt-girdap', 'k-renk', 'c-karbonat']));
  await dokun(p, 'Karbonat kaşığı');
  await expect(p.locator('.vk-karbonat.acik')).toHaveCount(1, { timeout: 10000 });
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'mor-2', { timeout: 20000 });
  await expect.poll(() => sesler(p), { timeout: 15000 }).toEqual(expect.arrayContaining(['efekt-fizz', 'efekt-patlama', 'k-vay', 'r-mor', 'c-neden']));
  // Köpük tepside sol ve sağda birikti.
  await expect(p.locator('.vk-birikinti.acik')).toHaveCount(2, { timeout: 10000 });
  // Seçim: kocaman volkan.
  await expect(dugme(p, 'Kocaman volkan')).toBeVisible({ timeout: 20000 });
  await enAz64(p, ['Başka renk', 'Kocaman volkan']);
  await dokun(p, 'Kocaman volkan');
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'yesil-3', { timeout: 15000 });
  await expect(p.locator('.vk-dev.acik')).toHaveCount(1);
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('k-dev');
  // Sıra fark etmez: sirke önce volkana dökülür, karbonat sonra gelince köpürür. Üç ölçek: Kino'nun gözlüğüne köpük sıçrar.
  await dokun(p, 'Sarı şişe');
  await dokun(p, 'Mavi şişe');
  await dokun(p, 'Mavi şişe');
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'sari,mavi,mavi', { timeout: 10000 });
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-kolba', '', { timeout: 10000 });
  await dokun(p, 'Karbonat kaşığı');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'yesil-3', { timeout: 20000 });
  await expect.poll(() => sesler(p), { timeout: 15000 }).toEqual(expect.arrayContaining(['k-kopuk-gozluk', 'c-gozluk-ise']));
  // Üçüncü tur: seçilmeyen öbür seçenek kendiliğinden gelir (küçük volkan, yeni renk).
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'turuncu', { timeout: 30000 });
  await expect(p.locator('.vk-dev.acik')).toHaveCount(0);
  await dokun(p, 'Kırmızı şişe');
  await dokun(p, 'Sarı şişe');
  await dokun(p, 'Karbonat kaşığı');
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'turuncu-2', { timeout: 20000 });
  await baloncuklariPatlat(p);
  // Temizlik: üç birikinti; dokununca sünger uçar, sürter.
  await expect.poll(() => asama(p), { timeout: 20000 }).toBe('temizlik');
  await expect(dugme(p, 'Köpük birikintisi 3')).toBeVisible({ timeout: 15000 });
  await enAz64(p, ['Sünger', 'Köpük birikintisi 1']);
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('c-temizlik');
  for (let i = 1; i <= 3; i++) {
    await dokun(p, 'Köpük birikintisi ' + i);
    await expect(dugme(p, 'Köpük birikintisi ' + i)).toBeHidden({ timeout: 10000 });
  }
  // Ödül: köpük kutlaması (defter yok); sonra "bir daha".
  await expect.poll(() => asama(p), { timeout: 20000 }).toBe('bitti');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toEqual(expect.arrayContaining(['efekt-ting', 'k-parlak', 'efekt-pirilti']));
  await expect(p.locator('.vk-defter')).toHaveCount(0);
  expect(await p.evaluate(() => localStorage.getItem('minkino-volkan-v1'))).toBe('["turuncu"]');
  await dugme(p, 'Bir daha oyna').click({ force: true }); // düğme davet için nabız atar
  await expect.poll(() => asama(p), { timeout: 10000 }).toBe('deney');
  // Yeni oynayış: Ceren başka renk ister (üç renk de yapıldı, sıra bir kaydı: yeşil).
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'yesil');
  expect(JSON.parse((await p.evaluate(() => localStorage.getItem('minkino-volkan-renk-v1')))!)).toEqual({ oyun: 2, renkler: ['mor', 'yesil', 'turuncu'] });
  await expect(p.locator('.vk-dev.acik')).toHaveCount(0);
  await expect(dugme(p, 'Bir daha oyna')).toBeHidden();
  await sozlerTekrarsiz(p);
});

test('2–3 yaş: dokunarak hazırlık; kolba ve kavanoz kendiliğinden; bir dokunuş iki ölçek; karbonat hazır; başka renk; sünger sürüklenerek silinir', async ({ page: p }) => {
  await ac(p, 3);
  for (const ad of ['Önlük', 'Gözlük', 'Örtü']) await dokun(p, ad);
  await expect.poll(() => asama(p), { timeout: 10000 }).toBe('malzeme');
  // Kolba ve kavanoz kendiliğinden yerinde; Lokum yalnız volkanı ve kasayı getirir.
  await expect(sahne(p)).toHaveAttribute('data-tasinan', 'volkan', { timeout: 10000 });
  await expect(p.locator('.vk-kolba.sakli, .vk-kavanoz.sakli')).toHaveCount(0);
  await dokun(p, 'Volkanı yerine koy');
  await expect.poll(() => asama(p), { timeout: 15000 }).toBe('deney');
  await expect(sahne(p)).toHaveAttribute('data-hedef', '');
  await expect(p.locator('.vk-karbonat.acik')).toHaveCount(1);
  await dokun(p, 'Mavi şişe');
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'mavi,mavi', { timeout: 10000 });
  await dokun(p, 'Büyük şişe');
  await kopuguBekle(p, 'mavi-2');
  await expect(dugme(p, 'Başka renk')).toBeVisible({ timeout: 20000 });
  await dokun(p, 'Başka renk');
  await expect.poll(() => asama(p), { timeout: 10000 }).toBe('deney');
  await expect(p.locator('.vk-karbonat.acik')).toHaveCount(1, { timeout: 10000 });
  await dokun(p, 'Kırmızı şişe');
  await dokun(p, 'Sarı şişe');
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'kirmizi,kirmizi,sari', { timeout: 10000 });
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'turuncu-3', { timeout: 20000 });
  // Üçüncü tur: kocaman volkan; 2–3 yaşta her renk olur.
  await expect(p.locator('.vk-dev.acik')).toHaveCount(1, { timeout: 30000 });
  await dokun(p, 'Mavi şişe');
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'mavi-2', { timeout: 20000 });
  await baloncuklariPatlat(p);
  await expect.poll(() => asama(p), { timeout: 20000 }).toBe('temizlik');
  // 2–3 yaşta iki birikinti, kocaman volkanda bir fazla; sünger sürtülerek de dokunarak da siler.
  await expect(dugme(p, 'Sünger')).toBeVisible({ timeout: 15000 });
  await expect(dugme(p, 'Köpük birikintisi 4')).toBeHidden();
  const ileriGeri = (x: number, y: number) => Array.from({ length: 5 }, () => [{ x: x - 90, y }, { x: x + 90, y }]).flat();
  await surukle(p, 'Sünger', [{ x: 585, y: 868 }, ...ileriGeri(585, 868), { x: 1195, y: 868 }, ...ileriGeri(1195, 868)]);
  await expect.poll(() => sesler(p), { timeout: 5000 }).toContain('dongu-bas-fis');
  if (await dugme(p, 'Köpük birikintisi 3').isVisible()) await dokun(p, 'Köpük birikintisi 3');
  await expect.poll(() => asama(p), { timeout: 20000 }).toBe('bitti');
  expect(await p.evaluate(() => localStorage.getItem('minkino-volkan-v1'))).toBe('["mavi"]');
  await sozlerTekrarsiz(p);
});

test('5+ yaş: önce tahmin (yanlış), başka renk cezasız, çamur komik, ipucu; mor; başka renk gerçekten başka (yeşil, kocaman değil), tahmin doğru; üç birikinti', async ({ page: p }) => {
  await ac(p, 5, true);
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'mor');
  // Tahmin: kartta kırmızı ve mavi, büyük damla boş; sağda üç damla. Şişeler tahminden önce kapalı; Ceren rengi söylemez.
  await expect(p.locator('.vk-tahmin.acik')).toHaveCount(3, { timeout: 10000 });
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('c-tahmin-mor');
  expect(await sesler(p)).not.toContain('c-hedef-mor');
  await expect(dugme(p, 'Kırmızı şişe')).toBeHidden();
  await enAz64(p, ['Tahmin: mor', 'Tahmin: yeşil', 'Tahmin: turuncu']);
  await dokun(p, 'Tahmin: yeşil');
  await expect(sahne(p)).toHaveAttribute('data-tahmin', 'yesil');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('c-dene-mor');
  await expect(p.locator('.vk-tahmin.acik')).toHaveCount(0, { timeout: 5000 });
  // Yalnız sarı: sarı köpük çıkar (ceza yok), aynı hedef sürer; tahmin sonucu henüz söylenmez.
  await dokun(p, 'Sarı şişe');
  await dokun(p, 'Karbonat kaşığı');
  await dokun(p, 'Büyük şişe');
  await kopuguBekle(p, 'sari-1');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toEqual(expect.arrayContaining(['r-sari', 'c-baska']));
  expect(await asama(p)).toBe('deney');
  expect(await sesler(p)).not.toContain('c-tahmin-yanlis');
  // Üç renk birden: kahverengi çamur; kolba dolu (komik); ikinci ıskada kırmızı ve mavi şişe parlar.
  await dokun(p, 'Kırmızı şişe');
  await dokun(p, 'Sarı şişe');
  await dokun(p, 'Mavi şişe');
  await dokun(p, 'Mavi şişe');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('k-dolu');
  await dokun(p, 'Karbonat kaşığı');
  await dokun(p, 'Büyük şişe');
  await kopuguBekle(p, 'kahve-3');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toEqual(expect.arrayContaining(['k-iyy', 'r-kahve']));
  await expect(p.locator('.vk-sise.ipucu')).toHaveCount(2);
  // Boş kolba: "Şişe bomboş!".
  await dokun(p, 'Büyük şişe');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('k-bos');
  await dokun(p, 'Kırmızı şişe');
  await dokun(p, 'Mavi şişe');
  await dokun(p, 'Karbonat kaşığı');
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'mor-2', { timeout: 20000 });
  // Tahmin yeşildi, mor çıktı: "Başka bir renk çıktı! Deneyerek öğrendik."
  await expect(sahne(p)).toHaveAttribute('data-tahmin-sonucu', 'yanlis');
  await expect.poll(() => sesler(p), { timeout: 15000 }).toContain('c-tahmin-yanlis');
  await expect(dugme(p, 'Başka renk')).toBeVisible({ timeout: 20000 });
  await dokun(p, 'Başka renk');
  // Başka renk: yeşil, kocaman değil (önceden 5+ yaşta "başka renk" de kocaman volkandı).
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'yesil', { timeout: 15000 });
  await expect(p.locator('.vk-tahmin.acik')).toHaveCount(3, { timeout: 10000 });
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('c-tahmin-yesil');
  await dokun(p, 'Tahmin: yeşil');
  await expect.poll(() => sesler(p), { timeout: 10000 }).toContain('c-dene-yesil');
  await dokun(p, 'Sarı şişe');
  await dokun(p, 'Mavi şişe');
  await dokun(p, 'Karbonat kaşığı');
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'yesil-2', { timeout: 20000 });
  await expect(sahne(p)).toHaveAttribute('data-tahmin-sonucu', 'dogru');
  await expect.poll(() => sesler(p), { timeout: 15000 }).toContain('c-tahmin-dogru');
  // Üçüncü tur: kocaman volkan, üçüncü renk.
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'turuncu-3', { timeout: 30000 });
  await dokun(p, 'Tahmin: turuncu');
  await dokun(p, 'Kırmızı şişe');
  await dokun(p, 'Sarı şişe');
  await dokun(p, 'Sarı şişe');
  await dokun(p, 'Karbonat kaşığı');
  await dokun(p, 'Büyük şişe');
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'turuncu-3', { timeout: 20000 });
  await baloncuklariPatlat(p);
  await expect.poll(() => asama(p), { timeout: 20000 }).toBe('temizlik');
  await expect(dugme(p, 'Köpük birikintisi 4')).toBeVisible({ timeout: 15000 });
  for (let i = 1; i <= 4; i++) {
    await dokun(p, 'Köpük birikintisi ' + i);
    await expect(dugme(p, 'Köpük birikintisi ' + i)).toBeHidden({ timeout: 10000 });
  }
  await expect.poll(() => asama(p), { timeout: 20000 }).toBe('bitti');
  // Renk kaydı: köpürtülen her renk bir kez (defterin renk sayfaları buradan).
  expect(JSON.parse((await p.evaluate(() => localStorage.getItem('minkino-volkan-renk-v1')))!).renkler).toEqual(['sari', 'kahve', 'mor', 'yesil', 'turuncu']);
  await sozlerTekrarsiz(p);
});

test('her girişte Ceren başka renk ister (mor, yeşil, turuncu); 4 yaşta tahmin yok', async ({ page: p }) => {
  for (const renk of ['mor', 'yesil', 'turuncu']) {
    await ac(p, 5, true);
    await expect(sahne(p)).toHaveAttribute('data-hedef', renk);
  }
  await ac(p, 4, true);
  await expect(sahne(p)).toHaveAttribute('data-hedef', 'mor');
  await expect(p.locator('.vk-tahmin.acik')).toHaveCount(0);
  await expect(dugme(p, 'Kırmızı şişe')).toBeVisible({ timeout: 10000 });
});

test('deney düğmeleri en az 64 px; Kino ve Lokum dokununca güler; boşta sıradaki şey zıplar', async ({ page: p }) => {
  await ac(p, 4, true);
  await enAz64(p, ['Kırmızı şişe', 'Sarı şişe', 'Mavi şişe', 'Büyük şişe', 'Karbonat kaşığı']);
  const kino = (await ekran(p, 1500, 300));
  await p.mouse.click(kino.x, kino.y);
  await expect(p.locator('.vk-kino')).toHaveAttribute('data-poz', 'kino-kahkaha');
  const lokum = (await ekran(p, 170, 360));
  await p.mouse.click(lokum.x, lokum.y);
  await expect(p.locator('.vk-lokum')).toHaveAttribute('data-poz', 'lokum-gul');
  // 6 sn dokunulmazsa ilk gerekli şişe (kırmızı) yeniden zıplar.
  await expect(p.locator('.vk-sise.zipla')).toHaveCount(0, { timeout: 5000 });
  await expect(p.locator('.vk-sise.zipla')).toHaveCount(1, { timeout: 9000 });
});

test('sürükleme de çalışır: şişeler kolbaya, kaşık ve kolba volkana; uzağa bırakılan şişe yerine seker', async ({ page: p }) => {
  await ac(p, 4, true);
  await expect.poll(() => durum(p)).toBe('hazir');
  // Şişe kolbaya (fonda kolba 415…665 × 560…880).
  await surukle(p, 'Kırmızı şişe', [{ x: 400, y: 600 }, { x: 540, y: 700 }]);
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'kirmizi', { timeout: 10000 });
  await expect.poll(() => durum(p), { timeout: 10000 }).toBe('hazir');
  await surukle(p, 'Mavi şişe', [{ x: 400, y: 600 }, { x: 540, y: 700 }]);
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'kirmizi,mavi', { timeout: 10000 });
  await expect.poll(() => durum(p), { timeout: 10000 }).toBe('hazir');
  // Uzağa bırakılan şişe yerine seker ("bıdık"), kolba değişmez.
  await surukle(p, 'Sarı şişe', [{ x: 300, y: 300 }]);
  await expect.poll(() => sesler(p), { timeout: 5000 }).toContain('efekt-bidik');
  await expect(sahne(p)).toHaveAttribute('data-kolba', 'kirmizi,mavi');
  // Kaşık volkana: karbonat girer; kolba volkana: mor köpük.
  await expect.poll(() => durum(p), { timeout: 10000 }).toBe('hazir');
  await surukle(p, 'Karbonat kaşığı', [{ x: 1100, y: 600 }, { x: 930, y: 500 }]);
  await expect(p.locator('.vk-karbonat.acik')).toHaveCount(1, { timeout: 10000 });
  await expect.poll(() => durum(p), { timeout: 10000 }).toBe('hazir');
  await surukle(p, 'Büyük şişe', [{ x: 700, y: 600 }, { x: 930, y: 500 }]);
  await expect(sahne(p)).toHaveAttribute('data-patlama', 'mor-2', { timeout: 20000 });
});
