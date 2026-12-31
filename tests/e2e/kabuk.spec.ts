/**
 * Uygulama kabuğu (mağaza incelemesinin ilk gördüğü yer): ana menü 6 ekran boyunda boşluksuz, abonelik ekranının
 * mağaza zorunlu öğeleri, Anne Baba sayfası.
 * Uygulama modu web derlemesinde taklit edilir (?test=1&uygulama=…), satın alma sahte sağlayıcıyla.
 */
import { expect, test } from '@playwright/test';
import { menuOyunlari } from '../../uygulama/src/oyunlar';
import { bolumKartlari, deneyliKartlar, doktorluKartlar } from '../../uygulama/src/menu-bolumleri';
import { DENEY_MENUDE } from '../../deney/src/bayrak';
import { DOKTOR_MENUDE } from '../../doktor/src/bayrak';
import { hataTopla, premiumSayfasi, yenilemesiz } from './yardimci';

test.beforeEach(yenilemesiz);


const BOYUTLAR: [number, number, string][] = [
  [844, 390, 'kabuk-menu-844x390'],
  [932, 430, 'kabuk-menu-932x430'],
  [667, 375, 'kabuk-menu-667x375'],
  [390, 844, 'kabuk-menu-telefon'],
  [1024, 768, 'kabuk-menu-1024x768'],
  [834, 1194, 'kabuk-menu-tablet'],
];

test('Kabuk: altı kategori ve içerik panelleri 6 ekran boyunda kullanılabilir', async ({ page }) => {
  const hatalar = hataTopla(page);
  // Etkinlikler paneli (yatay-menu.ts → etkinlikler); geri kalan oyunlar Oyunlar panelinde
  // menüdeki gibi: Deneyler ve Minik Doktor kartları bayraklarıyla eklenir (uygulama/src/menu-bolumleri.ts)
  const oyunlar = bolumKartlari('oyun', doktorluKartlar(deneyliKartlar(menuOyunlari(true), DENEY_MENUDE), DOKTOR_MENUDE), true).map(k => k.id);
  for (const [en, boy, ad] of BOYUTLAR) {
    await page.setViewportSize({ width: en, height: boy });
    await page.goto('./?test=1&uygulama=android');
    const kategoriler = page.locator('.ym-yan .ym-kategori');
    await expect(kategoriler).toHaveCount(6);
    const kutular = await kategoriler.evaluateAll(l => l.map(k => k.getBoundingClientRect().toJSON() as DOMRect));
    for (const k of kutular) {
      expect(k.left, ad).toBeGreaterThanOrEqual(-1);
      expect(k.top, ad).toBeGreaterThanOrEqual(-1);
      expect(k.right, ad).toBeLessThanOrEqual(en + 1);
      expect(k.bottom, ad).toBeLessThanOrEqual(boy + 1);
      expect(Math.min(k.width, k.height), ad).toBeGreaterThan(80);
    }
    for (let i = 0; i < kutular.length; i++) for (let j = i + 1; j < kutular.length; j++) {
      const a = kutular[i], b = kutular[j];
      expect(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2, ad).toBe(false);
    }
    await page.getByRole('button', { name: 'Oyunlar', exact: true }).click();
    await expect(page.locator('.ym-icerik')).toHaveCount(oyunlar.length);
    expect(await page.locator('.ym-icerik').evaluateAll(l => l.map(k => k.getAttribute('data-oyun')))).toEqual(oyunlar);
    // kilit düzeni (Barış 16 Kasım): eski oyunlar bütünüyle premium; Pati, Şef ve Sen Seç'in ilk bölümleri ücretsiz (kartta kilit yok)
    for (const id of ['pazar', 'giysin'].filter((k) => oyunlar.includes(k))) await expect(page.locator(`.ym-icerik[data-oyun="${id}"]`)).toHaveAttribute('data-kilitli', '');
    for (const id of ['pati', 'sef', 'kino-ile-sen-sec'].filter((k) => oyunlar.includes(k))) await expect(page.locator(`.ym-icerik[data-oyun="${id}"]`)).not.toHaveAttribute('data-kilitli');
    await page.getByRole('button', { name: 'Etkinlikler', exact: true }).click();
    for (const id of ['canlan', 'kartlar', 'macera']) await expect(page.locator(`.ym-icerik[data-oyun="${id}"]`)).toHaveAttribute('data-kilitli', '');
    await expect(page.locator('.ym-icerik[data-oyun="hazirlik"]')).not.toHaveAttribute('data-kilitli');
    await page.getByRole('button', { name: 'Dersler', exact: true }).click();
    for (const id of ['matematik', 'alfabe']) await expect(page.locator(`.ym-icerik[data-oyun="${id}"]`)).not.toHaveAttribute('data-kilitli');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), ad).toBeLessThanOrEqual(1);
    const panel = (await page.locator('.ym-panel').boundingBox())!;
    expect(panel.x + panel.width, ad).toBeLessThanOrEqual(en + 1);
    expect(panel.y + panel.height, ad).toBeLessThanOrEqual(boy + 1);
    expect(await page.locator('.ym-baslik').evaluateAll(l => l.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)), ad).toEqual([]);
  }
  expect(hatalar).toEqual([]);
});

test('Kabuk: abonelik ekranında mağazaların istediği her şey var', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./?test=1&uygulama=ios');
  await page.getByRole('button', { name: 'Anne Baba', exact: true }).click();
  const ab = await premiumSayfasi(page);
  await expect(ab).toHaveAttribute('data-durum', 'hazir');
  // dönem başına fiyat (mağazadan), deneme yazısı
  await expect(ab.locator('.ab-plan-aylik')).toContainText('₺239,99');
  await expect(ab.locator('.ab-plan-aylik')).toContainText('/ ay');
  await expect(ab.locator('.ab-plan-yillik')).toContainText('₺1.799,99');
  await expect(ab.locator('.ab-plan-yillik')).toContainText('/ yıl');
  await expect(ab.locator('.ab-basla')).toHaveText('14 gün ücretsiz dene');
  await expect(ab.locator('.ab-sonra')).toContainText('Deneme bitince ₺1.799,99 / yıl');
  // otomatik yenileme metni TR + EN (iOS), geri yükleme, gizlilik, koşullar, iletişim, kapat
  await expect(ab.locator('.ab-yasal').first()).toContainText('otomatik olarak yenilenir');
  await expect(ab.locator('.ab-yasal-en')).toContainText('automatically renews');
  await expect(ab.getByRole('button', { name: 'Satın alımları geri yükle' })).toBeEnabled();
  // hediye kodu (iOS: Apple'ın kod penceresi)
  await expect(ab.getByRole('button', { name: 'Hediye kodu kullan' })).toBeVisible();
  await expect(ab.getByRole('link', { name: /Gizlilik politikası/ })).toHaveAttribute('href', /\/gizlilik\/$/);
  await expect(ab.getByRole('link', { name: /Kullanım koşulları/ })).toHaveAttribute('href', /\/sartlar\/$/);
  await expect(ab.locator('.ab-iletisim a')).toHaveAttribute('href', 'mailto:info@minkinokids.com');
  await expect(ab.getByRole('button', { name: 'Kapat' })).toBeVisible();
  // geri yükleme (sahte mağazada abonelik yok)
  await ab.getByRole('button', { name: 'Satın alımları geri yükle' }).click();
  await expect(ab.locator('.ab-durum')).toHaveText('Bu hesapta etkin bir abonelik bulunamadı.');
  await ab.getByRole('button', { name: 'Kapat' }).click();
  await expect(ab).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Kabuk: Anne Baba sayfasında geri yükleme ve iletişim var', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1&uygulama=android&anahtar=yok');
  await page.getByRole('button', { name: 'Anne Baba', exact: true }).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Satın alımları geri yükle' })).toBeVisible();
  await expect(page.locator('.ug-eposta')).toHaveAttribute('href', 'mailto:info@minkinokids.com');
  expect(hatalar).toEqual([]);
});
