import { test, expect, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

// Ceren'in aynı yönergeyi bir oyunda bir kez söylediğini denetler (18 Kasım 2026, Barış: "aşırı tekrar sıkar").
// Ceren'in kayıtları Web Audio ile çalınır; çözülen her kaydın adı (derlemede sonuna özet eklenir) çalındığında listeye yazılır.
async function sesleriIzle(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { cerenSesleri: string[] };
    w.cerenSesleri = [];
    const adlar = new WeakMap<ArrayBuffer, string>();
    const oku = Response.prototype.arrayBuffer;
    Response.prototype.arrayBuffer = async function (this: Response) {
      const veri = await oku.call(this);
      adlar.set(veri, decodeURIComponent(this.url.split('/').pop()!.split('?')[0]));
      return veri;
    };
    const coz = BaseAudioContext.prototype.decodeAudioData;
    BaseAudioContext.prototype.decodeAudioData = function (this: BaseAudioContext, veri: ArrayBuffer, ...geri: [DecodeSuccessCallback?, DecodeErrorCallback?]) {
      const ad = adlar.get(veri);
      const sonuc = coz.call(this, veri, ...geri);
      if (ad) void sonuc.then(kayit => { (kayit as AudioBuffer & { ad?: string }).ad = ad; });
      return sonuc;
    } as typeof coz;
    const basla = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...a: Parameters<typeof basla>) {
      const ad = (this.buffer as (AudioBuffer & { ad?: string }) | null)?.ad;
      if (ad) w.cerenSesleri.push(ad);
      return basla.apply(this, a);
    };
    const oynat = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      w.cerenSesleri.push(decodeURIComponent((this.currentSrc || this.src).split('/').pop()!.split('?')[0]));
      return oynat.call(this);
    };
  });
}
const sesler = (page: Page) => page.evaluate(() => (window as unknown as { cerenSesleri: string[] }).cerenSesleri);
const buKayit = (s: string, ad: string) => s === ad + '.mp3' || s.startsWith(ad + '-') && /^[A-Za-z0-9_-]{8}\.mp3$/.test(s.slice(ad.length + 1));
const kacKez = async (page: Page, ad: string) => (await sesler(page)).filter(s => buKayit(s, ad)).length;
// Kaydın son çalınışının ardından başka bir kayıt başladıysa (ve arada dokunulmadıysa) o kayıt sonuna dek çalmıştır:
// Ceren'in sözleri sırayla çalınır.
const sonunaDekCaldi = async (page: Page, ad: string) => {
  // Odanın sesleri (kl-…: kuş, oda ortamı) Ceren'in sözünün üstüne de başlar; sayılmaz.
  const l = (await sesler(page)).filter(s => !s.startsWith('kl-'));
  const i = l.map(s => buKayit(s, ad)).lastIndexOf(true);
  return i >= 0 && l.length > i + 1;
};

// Harf Atölyesi telefonda yataya kilitlidir (src/kabuk/yon.ts → YATAY_SAYFALAR); telefon projesi yatay boyda oynar.
test.beforeEach(async ({ page }, bilgi) => {
  // Ortak geliştirme sunucusunda başka bir dosya kaydedilince sayfa yenilenip yönergeyi baştan söyletmesin.
  await page.routeWebSocket((u) => u.port === '5173', () => {});
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});

test('Manyetik Pano bitince Ceren bir kez "Üç sözcüğü de kurdun!" der', async ({ page }) => {
  const hatalar = hataTopla(page);
  await sesleriIzle(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem('pano-testi')) return;
    sessionStorage.setItem('pano-testi', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    // Son hece dışında hepsi yerinde (alfabe/src/hece-pano-kaydi.ts → turuGetir).
    localStorage.setItem('minkino-hece-pano-tur-v1', JSON.stringify({ kartlar: ['kiraz', 'kelebek', 'ucurtma'],
      taslar: ['ke', 'raz', 'u', 'ma', 'le', 'ki', 'çurt', 'bek'], yardim: [],
      dolu: ['kiraz-0', 'kiraz-1', 'kelebek-0', 'kelebek-1', 'kelebek-2', 'ucurtma-0', 'ucurtma-1'] }));
  });
  await page.goto('./alfabe/');
  await page.locator('.at-hece-ac').click();
  await page.getByRole('button', { name: 'Mıknatıslı Hece Bulmacası' }).click();
  // Mıknatısa dokunmak yeter: sıradaki boşluğa kendisi uçar (14 Aralık).
  await page.locator('.hp-tas:enabled', { hasText: /^ma$/ }).click();
  await expect(page.locator('.hp-yuva[data-konum="ucurtma-2"]')).toHaveText('ma');
  await expect(page.locator('.hp-son')).toBeVisible();
  await expect.poll(() => kacKez(page, 'pano-buldu'), { timeout: 15_000 }).toBe(1);
  expect(hatalar).toEqual([]);
});

test('Resimde Bul: iki nesne bulununca Ceren "sıradaki oyun" demez, düğme harfin finalini açar', async ({ page }) => {
  const hatalar = hataTopla(page);
  await sesleriIzle(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem('bul-testi')) return;
    sessionStorage.setItem('bul-testi', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 3 }));
    localStorage.setItem('minkino-alfabe-v1-yas-2-3', JSON.stringify({ adimlar: { '03': 8 } }));
  });
  await page.goto('./alfabe/');
  await page.locator(':is(.at-harf,.hr-tas)[data-id="03"]').click();
  // Sahnenin ilk iki nesnesi aranan nesnelerdir (alfabe/src/resimde-bul.ts).
  for (const i of [0, 1]) {
    await page.locator('.rb-hit[data-item="' + i + '"]').dispatchEvent('click');
    await expect.poll(() => kacKez(page, 'bul-yeni-03-' + i), { timeout: 15_000 }).toBe(1);
  }
  await expect.poll(() => kacKez(page, 'bul-yeni-ikisi'), { timeout: 15_000 }).toBe(1);
  expect(await kacKez(page, 'bul-yeni-bitti')).toBe(0);
  await page.locator('.rb-next').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-adim', '9', { timeout: 15_000 });
  expect(hatalar).toEqual([]);
});
