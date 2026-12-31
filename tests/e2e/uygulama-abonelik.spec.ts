/**
 * Mağaza uygulaması modu (web derlemesinde taklit: ?test=1&uygulama=ios|android): kilit rozetleri, "Anne Baba" düğmesi,
 * Premium sayfası, "Artık Premium'sun!" kutlaması. Satın alma sahte sağlayıcıyla (src/abonelik/sahte.ts).
 */
import { expect, test, type Page } from '@playwright/test';
import { hataTopla, premiumSayfasi, yenilemesiz } from './yardimci';

test.beforeEach(yenilemesiz);

const anneBaba = (page: Page) => page.getByRole('button', { name: 'Anne Baba', exact: true });
const premium = (page: Page) => page.getByRole('button', { name: 'Premium', exact: true });
const kayit = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('minkino-abonelik-v1') ?? '{}').premium);

test('Premium: sağ üstteki düğme → tek dokunuşta sayfa → (sahte) satın alma → kutlama bir kez → kilitler kalkar', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1&uygulama=android', { waitUntil: 'domcontentloaded' });
  await premium(page).click();
  const ab = await premiumSayfasi(page);
  await expect(ab).toHaveAttribute('data-durum', 'hazir');
  // ne açılıyor (gerçek kapaklar), kaç lira, hangi düğme
  await expect(ab.getByRole('heading', { name: 'Minkino Premium' })).toBeVisible();
  await expect(ab.locator('.ab-kapaklar img:visible').first()).toBeVisible();
  await expect(ab.locator('.ab-plan-aylik .ab-fiyat')).toContainText('₺239,99');
  await expect(ab.locator('.ab-plan-yillik .ab-fiyat')).toContainText('₺1.799,99');
  for (const id of ['aylik', 'yillik']) await expect(ab.locator('.ab-plan-' + id + ' .ab-avantaj')).toHaveText('%70 indirim');
  await expect(ab.locator('.ab-plan-yillik')).toHaveAttribute('aria-checked', 'true');
  await expect(ab.locator('.ab-basla')).toHaveText('14 gün ücretsiz dene');
  await expect(ab.locator('.ab-sonra')).toContainText('Deneme bitince ₺1.799,99 / yıl');
  await expect(ab.locator('.ab-yasal').first()).toContainText('Google Play');

  await ab.locator('.ab-plan-aylik').click();
  await expect(ab.locator('.ab-sonra')).toContainText('₺239,99 / ay');
  await ab.locator('.ab-basla').click();
  const kt = page.locator('.kt-perde');
  await expect(kt.getByRole('heading', { name: 'Artık Premium’sun!' })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __sahteSatin: { cagrilar: string[] } }).__sahteSatin.cagrilar)).toContain('satinAl:aylik');
  await kt.getByRole('button', { name: 'Haydi oynayalım' }).click();
  await expect(kt).toHaveCount(0);
  await expect(ab).toHaveCount(0);
  expect(await kayit(page)).toBe(true);
  await page.getByRole('button', { name: 'Oyunlar', exact: true }).click();
  await expect(page.locator('.mk-kilit')).toHaveCount(0);
  // yeniden açılışta kutlama yok; Anne Baba artık ayarları açar
  await page.goto('./?test=1&uygulama=android&premium=1', { waitUntil: 'domcontentloaded' });
  await anneBaba(page).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible();
  await expect(kt).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Kutlama: hediye koduyla gelen açılışta bir kez görür; eski abone hiç görmez', async ({ page }) => {
  const hatalar = hataTopla(page);
  const kt = page.locator('.kt-perde');
  // Premium'suz kullanmış, kodu mağazada girip uygulamayı açmış
  await page.goto('./?test=1&uygulama=android', { waitUntil: 'domcontentloaded' });
  await expect(anneBaba(page)).toBeVisible();
  await expect.poll(() => kayit(page)).toBe(false);
  await page.goto('./?test=1&uygulama=android&premium=1&yeni=1', { waitUntil: 'domcontentloaded' });
  await expect(kt).toBeVisible();
  await kt.getByRole('button', { name: 'Haydi oynayalım' }).click();
  await expect(kt).toHaveCount(0);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(anneBaba(page)).toBeVisible();
  await page.waitForTimeout(600);
  await expect(kt).toHaveCount(0);
  // eski abone: kayıtta Premium zaten açık
  await page.evaluate(() => localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: 1 })));
  await page.goto('./?test=1&uygulama=android&premium=1', { waitUntil: 'domcontentloaded' });
  await expect(anneBaba(page)).toBeVisible();
  await page.waitForTimeout(600);
  await expect(kt).toHaveCount(0);
  // eski abone yeni telefonda: kayıt yok, abonelik eski
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto('./?test=1&uygulama=android&premium=1', { waitUntil: 'domcontentloaded' });
  await expect(anneBaba(page)).toBeVisible();
  await page.waitForTimeout(600);
  await expect(kt).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Premium: vazgeçme, geri yükleme, mağazaya ulaşılamıyor, deneme hakkı yok', async ({ page }) => {
  const hatalar = hataTopla(page);
  const ac = async (ek: string) => {
    await page.goto('./?test=1&uygulama=ios' + ek);
    await premium(page).click();
    return premiumSayfasi(page);
  };
  let ab = await ac('&satin=iptal');
  await expect(ab).toHaveAttribute('data-durum', 'hazir');
  await ab.locator('.ab-basla').click();
  await expect(page.locator('.kt-perde')).toHaveCount(0);
  await expect(ab.locator('.ab-basla')).toBeVisible();
  await ab.getByRole('button', { name: 'Satın alımları geri yükle' }).click();
  await expect(ab.locator('.ab-durum')).toHaveText('Bu hesapta etkin bir abonelik bulunamadı.');

  ab = await ac('&magaza=yok');
  await expect(ab).toHaveAttribute('data-durum', 'hata');
  await expect(ab.getByRole('button', { name: 'Tekrar dene' })).toBeVisible();
  // deneme hakkı bilinmiyor: deneme vaat edilmez
  await expect(ab.locator('.ab-basla')).toHaveText('Premium’u aç');

  // satın alma sağlayıcısı kurulamadı (anahtar var): "bütün oyunlar açık" denmez
  ab = await ac('&kurulum=hata');
  await expect(ab).toHaveAttribute('data-durum', 'hata');
  await expect(ab.locator('.ab-durum')).not.toContainText('bütün oyunlar açık');

  ab = await ac('&deneme=yok');
  await expect(ab).toHaveAttribute('data-durum', 'hazir');
  await expect(ab.locator('.ab-basla')).toHaveText('Premium’u aç');
  await expect(ab.locator('.ab-sonra')).toHaveText('₺1.799,99 / yıl. İstediğiniz zaman iptal edebilirsiniz.');
  expect(hatalar).toEqual([]);
});

test('Aboneliği olan ama bu cihazda kaydı olmayan: satış sayfası yerine "Premium açık"', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./doktor/?test=1&uygulama=ios&premium=1', { waitUntil: 'domcontentloaded' });
  const ab = await premiumSayfasi(page);
  await expect(ab.getByRole('heading', { name: 'Premium açık' })).toBeVisible();
  await expect(ab.locator('.ab-basla')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Premium sayfasından Ayarlar: menüde ve oyun sayfasında Anne Baba sayfasına gider', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1&uygulama=ios', { waitUntil: 'domcontentloaded' });
  await premium(page).click();
  await (await premiumSayfasi(page)).getByRole('button', { name: 'Ayarlar', exact: true }).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible();
  await expect(page.locator('.ab-perde')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Anne Baba', exact: true })).toBeVisible();

  await page.goto('./macera/?test=1&uygulama=ios', { waitUntil: 'domcontentloaded' });
  await page.locator('.sl-bolum-kart').click();
  await (await premiumSayfasi(page)).getByRole('button', { name: 'Ayarlar', exact: true }).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible({ timeout: 20000 });
  expect(page.url()).not.toContain('#ayarlar');
  expect(hatalar).toEqual([]);
});

test('Anahtar yok: kilit yok, sayfa "Yakında" der, çökmez', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1&uygulama=ios&anahtar=yok', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.mk-kilit')).toHaveCount(0);
  await anneBaba(page).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible();
  await page.getByRole('button', { name: 'Premium Ol' }).click();
  const ab = await premiumSayfasi(page);
  await expect(ab).toHaveAttribute('data-durum', 'yakinda');
  await expect(ab.locator('.ab-basla')).toHaveText('Yakında');
  await expect(ab.locator('.ab-basla')).toBeDisabled();
  await expect(ab.locator('.ab-plan-aylik .ab-fiyat')).toContainText('239,99 TL');
  await expect(ab.locator('.ab-kod')).toBeHidden();
  expect(hatalar).toEqual([]);
});

test('Web sitesi: abonelik ve kilit yok, Anne Baba ayarları açar', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.mk-kilit')).toHaveCount(0);
  await anneBaba(page).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible();
  await expect(page.getByRole('button', { name: /Premium/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Gizlilik politikası' })).toBeVisible();
  expect(hatalar).toEqual([]);
});

test('Düğme ve sayfa her ekranda sığar; büyük düğme kaydırmadan görünür (TR ve EN)', async ({ page }, info) => {
  test.setTimeout(300_000);
  test.skip(info.project.name !== 'iphone', 'boyları kendisi kurar');
  const hatalar = hataTopla(page);
  for (const dil of ['', 'en']) {
    await page.addInitScript((d) => localStorage.setItem('minkino-dil', d || 'tr'), dil);
    for (const [en, boy] of [[844, 390], [667, 375], [390, 844], [375, 667], [360, 640], [1024, 768], [834, 1194]]) {
      await page.setViewportSize({ width: en, height: boy });
      await page.goto('./?test=1&uygulama=ios', { waitUntil: 'domcontentloaded' });
      const ad = `${en}x${boy} ${dil}`;
      const d = page.locator('.ym-ust .anne-baba');
      await expect(d).toHaveText(dil ? 'Parents' : 'Anne Baba');
      const k = (await d.boundingBox())!;
      expect(k.x, ad).toBeGreaterThanOrEqual(0);
      expect(k.x + k.width, ad).toBeLessThanOrEqual(en);
      expect(k.height, ad).toBeGreaterThanOrEqual(50);
      expect(await d.evaluate((e) => e.scrollWidth > e.clientWidth + 1), ad).toBe(false);
      // üst satırdaki düğmeler birbirine binmez
      const kutular = await page.locator('.ym-ust').first().locator('> *').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().toJSON()).filter((r) => r.width));
      for (let i = 0; i < kutular.length; i++) for (let j = i + 1; j < kutular.length; j++) {
        const [a, b] = [kutular[i], kutular[j]];
        expect(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2, ad).toBe(false);
      }
      await d.click();
      const ab = await premiumSayfasi(page);
      await expect(ab).toHaveAttribute('data-durum', 'hazir');
      const b = (await ab.locator('.ab-basla').boundingBox())!;
      expect(b.y + b.height, ad + ' büyük düğme').toBeLessThanOrEqual(boy);
      const kp = (await ab.locator('.ab-kapat').boundingBox())!;
      expect(Math.min(kp.width, kp.height), ad).toBeGreaterThanOrEqual(56);
      expect(await ab.evaluate((e) => e.scrollWidth - e.clientWidth), ad).toBeLessThanOrEqual(1);
      // hiçbir şey panonun kenarına taşmaz, fiyat kutusuna sığar
      expect(await ab.evaluate((e) => {
        const ic = e.querySelector('.ab-ic')!.getBoundingClientRect();
        return [...e.querySelectorAll('.ab-ic *')].filter((x) => x.getBoundingClientRect().right > ic.right - 3).map((x) => x.className).concat([...e.querySelectorAll('.ab-plan')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.className));
      }), ad + ' taşan').toEqual([]);
    }
  }
  expect(hatalar).toEqual([]);
});
