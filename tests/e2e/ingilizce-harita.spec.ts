// Canlanan ada haritası (ingilizce/src/ekranlar/adalar.ts, harita-veri.ts; 1.2 planı madde 2, yönetici 26 Kasım 2026).
// Ekran boyunu proje verir (ipad-yatay: iki sıra dalgalı yol; telefon-yatay: tek sıra iri adalar).
import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

const tik = { force: true, timeout: 4000 } as const;
const DERSLER = { 'ciftlik-1': 3, 'ciftlik-2': 3, 'ciftlik-3': 3, 'ciftlik-4': 2, 'ciftlik-5': 1, 'renkler-1': 2, 'renkler-2': 1, 'sayilar-1': 1 };

async function kur(page: Page, harita?: object) {
  await page.goto('./ingilizce/?test=1');
  await page.evaluate(([d, hk]) => {
    localStorage.clear();
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4 }));
    localStorage.setItem('minkino-ingilizce-v1', JSON.stringify({ surum: 1, dersler: d, kelimeler: {}, cikartmalar: [], tekrar: { gun: '', adet: 0 }, gunler: [], tanisildi: true }));
    if (hk) localStorage.setItem('minkino-ingilizce-harita-v1', JSON.stringify(hk));
  }, [DERSLER, harita ?? null] as const);
  await page.goto('./ingilizce/?test=1&ekran=adalar');
  await expect(page.locator('.ing-hr-ada').first()).toBeVisible();
}

test('Harita: eski ilerleme açılışta doğru aşamada (kutlamasız); tekne sıradaki adada; harita yana kayar; adaya dokununca dersler açılır', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kur(page);
  const ada = (id: string) => page.locator(`.ing-hr-ada[data-unite="${id}"]`);
  await expect(ada('ciftlik')).toHaveAttribute('data-asama', '3');
  await expect(ada('renkler')).toHaveAttribute('data-asama', '2');
  await expect(ada('sayilar')).toHaveAttribute('data-asama', '1');
  await expect(ada('yiyecekler')).toHaveAttribute('data-asama', '0');
  // aşama katmanları: 1 sakinler, 2 tabela (ya da Astra'nın yapısı), 3 bayrak ve nota; Seviye 2'nin iki dersi iki süs
  await expect(ada('sayilar').locator('.ing-ada-sakin').first()).toBeVisible();
  await expect(ada('renkler').locator('.ing-hr-tabela, .ing-hr-yapi')).toHaveCount(1);
  await expect(ada('ciftlik').locator('.ing-hr-bayrak, .ing-hr-bayram-resim')).toHaveCount(1);
  await expect(ada('ciftlik').locator('.ing-hr-susler img')).toHaveCount(2);
  await expect(ada('yiyecekler').locator('.ing-hr-tabela, .ing-hr-bayrak, .ing-hr-susler')).toHaveCount(0);
  // haritayı ilk kez açan çocuk kutlama yağmuru görmez
  await expect(page.locator('.ing-hr-yeni')).toHaveCount(0);
  // tekne sıradaki dersin adasında (Renkler 3. ders)
  await expect(page.locator('.ing-hr-tekne')).toHaveAttribute('data-ada', 'renkler');
  await expect(ada('renkler')).toHaveClass(/ing-sirada/);
  // harita kayar: 24 ada ekrana sığmaz
  const kaydir = page.locator('.ing-hr-kaydir');
  expect(await kaydir.evaluate((e) => e.scrollWidth > e.clientWidth * 2)).toBe(true);
  // adalar yolda sırayla: soldan sağa
  const xler = await page.locator('.ing-hr-ada').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().left));
  for (let i = 1; i < xler.length; i++) expect(xler[i]).toBeGreaterThan(xler[i - 1]);
  // komşu adaların etiketleri ayrı durur
  const etiketler = await page.locator('.ing-hr-ada .ing-ada-etiket').evaluateAll((l) => l.slice(0, 8).map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
  for (let i = 1; i < etiketler.length; i++) {
    const a = etiketler[i - 1], b = etiketler[i];
    expect(a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, `etiket ${i - 1} / ${i}`).toBe(false);
  }
  // adaya dokununca ünite paneli (seviyeler ve dersler) açılır
  await ada('renkler').click(tik);
  await expect(page.locator('.ing-unite-paneli')).toBeVisible();
  await expect(page.locator('.ing-ders-dugme[data-ders="3"]')).toBeEnabled();
  expect(hatalar).toEqual([]);
});

test('Harita: Polly dürbünle bakar, dokununca sıradaki dersi söyler; Polly ve tekne 64 px', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kur(page);
  const polly = page.locator('.ing-hr-polly');
  const b = (await polly.boundingBox())!;
  expect(Math.max(b.width, b.height)).toBeGreaterThanOrEqual(64);
  await polly.click(tik);
  await expect(page.locator('.ing-hr')).toHaveAttribute('data-soz', 'en/hr-ders-3');
  await expect(page.locator('.ing-hr-polly-soz')).toHaveText('Next island: Colors! Lesson 3!');
  // Polly'nin gösterdiği ada ışıldar
  await expect(page.locator('.ing-hr-ada[data-unite="renkler"]')).toHaveClass(/ing-hr-isaret/);
  expect(hatalar).toEqual([]);
});

test('Harita: tekne yeni adaya yüzer; yeni aşamaya geçen ada ilk görüldüğünde kutlanır; kayıt güncellenir', async ({ page }) => {
  const hatalar = hataTopla(page);
  // tekne en son Çiftlik'teydi; Renkler en son 1. aşamada görülmüştü
  await kur(page, { surum: 1, tekne: 'ciftlik', gorulen: { ciftlik: 3, renkler: 1, sayilar: 1 } });
  await expect(page.locator('.ing-hr-tekne')).toHaveAttribute('data-ada', 'renkler');
  await expect(page.locator('.ing-hr-ada.ing-hr-yeni')).toHaveCount(1);
  await expect(page.locator('.ing-hr-ada[data-unite="renkler"]')).toHaveClass(/ing-hr-yeni/);
  const hk = await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-ingilizce-harita-v1')!));
  expect(hk.tekne).toBe('renkler');
  expect(hk.gorulen.renkler).toBe(2);
  // yeniden açılınca kutlama yinelenmez
  await page.goto('./ingilizce/?test=1&ekran=adalar');
  await expect(page.locator('.ing-hr-ada').first()).toBeVisible();
  await expect(page.locator('.ing-hr-yeni')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});
