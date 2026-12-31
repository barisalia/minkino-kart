/**
 * Aile kuralları (uygulama modu web derlemesinde taklit: ?test=1&uygulama=…). Barış'ın 24 Aralık 2026 kararı:
 * - Kilitli oyuna / filme / bölüme dokununca açıklama ekranı çıkar, sağa kaydırınca Premium sayfası açılır; soru yok
 *   (31 Aralık 2026). "Anne Baba" düğmesi Premium sayfasını doğrudan açar.
 * - Çift dokunuş sayfayı kapatmaz, satın almayı başlatmaz.
 * - Dış bağlantılar (gizlilik, koşullar, e-posta, mağaza) menüde değil, Premium ve Anne Baba sayfalarında.
 */
import { expect, test, type Page } from '@playwright/test';
import { hataTopla, kilidiKaydir, premiumSayfasi, yenilemesiz } from './yardimci';

test.beforeEach(yenilemesiz);

/** Görünür dış bağlantı sayısı (gizli kart bağlantıları sayılmaz) */
const disBaglantilar = (page: Page) => page.locator('a[href^="http"]:visible, a[href^="mailto"]:visible');
const cagrilar = (page: Page) => page.evaluate(() => (window as unknown as { __sahteSatin?: { cagrilar: string[] } }).__sahteSatin?.cagrilar ?? []);

test('Aile: kilitli kart açıklama ekranını açar; sona kaydırınca Premium gelir, çift dokunuş kapatmaz, satın almaz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1&uygulama=android');
  await expect(page.locator('.ym-yan .ym-kategori img').first()).toBeVisible();
  await expect(disBaglantilar(page)).toHaveCount(0);

  await page.getByRole('button', { name: 'Oyunlar', exact: true }).click();
  await expect(page.locator('.ym-panel[data-bolum="oyun"]')).toBeVisible();
  const kart = page.locator('.ym-panel[data-bolum="oyun"] .ym-icerik[data-kilitli]').first();
  await expect(kart).toBeVisible();
  await kart.scrollIntoViewIfNeeded();
  const k = (await kart.boundingBox())!;
  // hızlı ikinci dokunuş aynı yere: sayfa açık kalır, satın alma başlamaz
  await page.mouse.click(k.x + 16, k.y + 16);
  await page.waitForTimeout(120);
  await page.mouse.click(k.x + 16, k.y + 16);
  const ke = page.locator('.ke-perde');
  await expect(ke).toHaveCount(1);
  await expect(ke).toContainText('Bunu anne babanla açabilirsin.');
  await expect(ke).toContainText('Anne babalar için');
  // yarıda bırakılan düğme geri döner, sayfa değişmez; sona varınca Premium açılır, açıklama ekranı kalkar
  await kilidiKaydir(page, 0.5);
  await page.waitForTimeout(700);
  await expect(page.locator('.ab-perde')).toHaveCount(0);
  await expect(ke).toBeVisible();
  const ab = await premiumSayfasi(page);
  await expect(ke).toHaveCount(0);
  await expect(ab).toHaveAttribute('data-durum', 'hazir');
  expect((await cagrilar(page)).filter((c) => c.startsWith('satinAl'))).toEqual([]);
  await expect(ab.getByRole('link', { name: /Gizlilik politikası/ })).toBeVisible();
  await expect(ab.locator('a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:info@minkinokids.com');
  // Kapat → menü, oyun açılmamış
  await ab.getByRole('button', { name: 'Kapat', exact: true }).click();
  await expect(ab).toHaveCount(0);
  await expect(page.locator('.ym-panel')).toBeVisible();
  // yeni açılan sayfada Kapat'ın üstüne gelen ikinci dokunuş da sayılmaz
  await kart.click({ position: { x: 14, y: 14 } });
  await expect(ke).toBeVisible();
  const kapat = (await ke.locator('.ke-kapat').boundingBox())!;
  await page.mouse.click(kapat.x + kapat.width / 2, kapat.y + kapat.height / 2);
  await page.waitForTimeout(400);
  await expect(ke).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(ke).toHaveCount(0);
  await expect(ab).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Aile: karta durmadan basan çocuk satın almayı başlatmaz; durunca sayfa hemen kullanılır', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('./?test=1&uygulama=android');
  await page.getByRole('button', { name: 'Oyunlar', exact: true }).click();
  await expect(page.locator('.ym-panel[data-bolum="oyun"]')).toBeVisible();
  const kart = page.locator('.ym-panel[data-bolum="oyun"] .ym-icerik[data-kilitli]').first();
  await expect(kart).toBeVisible();
  const ab = page.locator('.ab-perde');
  await kart.click({ position: { x: 14, y: 14 } });
  await expect(page.locator('.ke-perde')).toBeVisible();
  // kaydırma düğmesine tak tak: dokunmak sayfayı değiştirmez
  const b = (await page.locator('.ke-topuz').boundingBox())!;
  for (let i = 0; i < 8; i++) {
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(180);
  }
  await expect(ab).toHaveCount(0);
  expect((await cagrilar(page)).filter((c) => c.startsWith('satinAl'))).toEqual([]);
  await premiumSayfasi(page);
  await ab.getByRole('button', { name: 'Kapat', exact: true }).click();
  await expect(ab).toHaveCount(0);
});

test('Aile: macera ve filmde kilitli bölüm de aynı sayfayı açar; ücretsiz film en üstte', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./macera/?test=1&uygulama=ios');
  await expect(page.locator('.el-bolum-kart .mk-kilit')).toBeVisible();
  await page.locator('.sl-bolum-kart').click();
  await (await premiumSayfasi(page)).getByRole('button', { name: 'Kapat', exact: true }).click();
  await expect(page.locator('.sl-bolum-kart')).toBeVisible();

  await page.goto('./?test=1&uygulama=ios');
  await page.getByRole('button', { name: 'Çizgi Filmler', exact: true }).click();
  const videolar = page.locator('.ym-icerik[data-oyun^="izle/"]');
  await expect(videolar.first()).toHaveAttribute('data-oyun', 'izle/kino-bisiklet');
  await expect(videolar.first()).not.toHaveAttribute('data-kilitli', '');
  await expect(videolar.nth(1)).toHaveAttribute('data-kilitli', '');
  await videolar.nth(1).click();
  await (await premiumSayfasi(page)).getByRole('button', { name: 'Kapat', exact: true }).click();
  expect(page.url()).not.toContain('/izle/');

  // Menü dışında açılan ücretli filmde de aynı sayfa
  await page.goto('./izle/?test=1&uygulama=ios&video=babanin-piknik-paketi');
  await page.locator('.iz-oynat').click({ force: true }); // düğme kendi kendine kıpırdar
  await (await premiumSayfasi(page)).getByRole('button', { name: 'Kapat', exact: true }).click();
  await expect(page.locator('.iz-sahne iframe')).toHaveCount(0);
  await expect(page.locator('.iz-oynat')).toBeVisible();
  expect(hatalar).toEqual([]);
});

test('Aile: dış bağlantılar menüde yok; Premium açıkken "Anne Baba" doğrudan ayarları açar', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1&uygulama=ios&premium=1');
  await expect(page.locator('.ym-yan')).toBeVisible();
  await expect(page.locator('.ym-panel')).toBeVisible();
  await expect(disBaglantilar(page)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('minkino-abonelik-v1') ?? '{}').premium)).toBe(true);
  await page.getByRole('button', { name: 'Anne Baba', exact: true }).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible();
  await expect(page.locator('.ug-abone-durum')).toHaveText('Premium açık');
  await expect(page.getByRole('link', { name: 'Gizlilik politikası' })).toHaveAttribute('href', /\/gizlilik\/$/);
  await expect(page.getByRole('link', { name: 'Kullanım koşulları' })).toHaveAttribute('href', /\/sartlar\/$/);
  await expect(page.getByRole('link', { name: 'Aboneliği yönet' })).toHaveAttribute('href', /apps\.apple\.com/);
  await expect(page.locator('.ug-eposta')).toHaveAttribute('href', 'mailto:info@minkinokids.com');
  // gizlilik sayfası: COPPA, GDPR, KVKK ve iletişim
  await page.goto('./gizlilik/');
  for (const b of ['#tr', '#en']) {
    await expect(page.locator(b)).toContainText('COPPA');
    await expect(page.locator(b)).toContainText('GDPR');
    await expect(page.locator(b)).toContainText('KVKK');
    await expect(page.locator(`${b} a[href="mailto:info@minkinokids.com"]`).first()).toBeVisible();
  }
  expect(hatalar).toEqual([]);
});
