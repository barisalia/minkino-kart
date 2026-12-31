import { expect, test } from '@playwright/test';
import { menuOyunlari, yasaGore } from '../../uygulama/src/oyunlar';
import { bolumKartlari, deneyliKartlar, doktorluKartlar } from '../../uygulama/src/menu-bolumleri';
import { hataTopla } from './yardimci';

const KATEGORILER = ['Dersler', 'Etkinlikler', 'Etkinlik Kitapları', 'Oyunlar', 'Hikâyeler', 'Çizgi Filmler'];
const tumKartlar = doktorluKartlar(deneyliKartlar(menuOyunlari(false)));
const kimlikler = (bolum: 'ders' | 'etkinlik' | 'oyun') => bolumKartlari(bolum, tumKartlar, true, false).map((k) => k.id);

test('Ana menü: altı kategori ve gerçek içerik kartları', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1');
  await expect(page.locator('.ym-yan .ym-kategori')).toHaveCount(KATEGORILER.length);
  await expect(page.locator('.ym-yan .ym-etiket')).toHaveText(KATEGORILER);
  for (const ad of KATEGORILER) await expect(page.getByRole('button', { name: ad, exact: true })).toBeVisible();
  const kartlar = () => page.locator('.ym-icerik').evaluateAll(l => l.map(k => k.getAttribute('data-oyun')));
  for (const [ad, bolum] of [['Dersler', 'ders'], ['Etkinlikler', 'etkinlik'], ['Oyunlar', 'oyun']] as const) {
    await page.getByRole('button', { name: ad, exact: true }).click();
    await expect.poll(kartlar).toEqual(kimlikler(bolum));
    await expect(page.locator('.ym-panel [data-oyun="alfabe"]')).toHaveCount(bolum === 'ders' ? 1 : 0);
    await expect.poll(() => page.locator('.ym-ekran img').evaluateAll(imgs => imgs.filter(i => !(i as HTMLImageElement).complete || !(i as HTMLImageElement).naturalWidth).map(i => (i as HTMLImageElement).src)), { timeout: 20000 }).toEqual([]);
  }
  await page.getByRole('button', { name: 'Etkinlik Kitapları', exact: true }).click();
  await expect(page.locator('.ym-panel[data-bolum="etkitap"] .ym-icerik[data-oyun^="etkinlik/"]').first()).toBeVisible();
  await page.getByRole('button', { name: 'Hikâyeler', exact: true }).click();
  await expect(page.locator('.ym-panel[data-bolum="kitap"] .ym-icerik[data-oyun^="kitap/"]').first()).toBeVisible();
  // Barış 21 Aralık 2026'da menüden kaldırttı; Otobüs daha önce arşive girdi
  for (const id of ['pazar', 'kino-ile-sen-sec', 'otobus']) expect(tumKartlar.map((k) => k.id)).not.toContain(id);
  expect(hatalar).toEqual([]);
});

test('Minik Şef: oyun kapağından siparişlere girilir ve aynı kategoriye dönülür', async ({ page }) => {
  await page.goto('./?test=1&yassor=1');
  await page.getByRole('button', { name: '5 yaş', exact: true }).click();
  await page.getByRole('button', { name: 'Oyunlar', exact: true }).click();
  const kart = page.getByRole('button', { name: 'Minik Şef', exact: true });
  await expect.poll(() => kart.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await kart.click();
  await expect(page).toHaveTitle('Minik Şef', { timeout: 30_000 });
  await expect(page.getByRole('button', { name: 'Sebze çorbası siparişi', exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('button', { name: 'Bahçe salatası siparişi', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Oyun menüsüne dön', exact: true }).click();
  await expect(page.locator('.ym-panel[data-bolum="oyun"]')).toBeVisible();
  await expect(page.locator('.ym-yan .ym-kategori[aria-label="Oyunlar"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.ym-ust h1')).toHaveText('Oyunlar');
  await expect(kart).toBeVisible();
});

test('Kartlar: menü yaşıyla açılır; oyunda yaş değiştirilince menü de güncellenir', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1');
  await page.getByRole('button', { name: 'Yaş aralığını seç' }).click();
  await expect(page.getByRole('dialog', { name: 'Kaç yaşındasın?' }).locator('.ym-yas-kart')).toHaveCount(5);
  await page.getByRole('button', { name: '5 yaş', exact: true }).click();
  await page.getByRole('button', { name: 'Etkinlikler', exact: true }).click();
  await page.locator('.ym-icerik[data-oyun="kartlar"]').click();
  await page.waitForURL(/\/kartlar\/$/);
  // Açılış düğmesi gerçek hızda sürekli seker; görünen düğmeye doğrudan dokunulur.
  await page.getByRole('button', { name: 'Oyna', exact: true }).click({ force: true });
  await expect(page.locator('.temalar')).toBeVisible();
  await expect(page.locator('.yas')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-kartlar-v1')!).yas)).toBe(5);
  // Gerçek ortak yaş ekranı üzerinden değişiklik, menüde eski etiketi geri getirmemeli.
  await page.goto('./kartlar/?test=1&yas=5&ekran=yas');
  await page.locator('.yas-kart[data-yas="3"]').click();
  await expect(page.locator('.temalar')).toBeVisible();
  await page.goto('./?test=1');
  await expect(page.getByRole('button', { name: 'Yaş aralığını seç' })).toHaveText(/3$/);
  await expect(page.getByRole('button', { name: 'Etkinlikler', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(hatalar).toEqual([]);
});

// Giydirme kartı 4 yaşa kadar görünür (enCokYas: 4); 5 ve 6 yaşta menüde yok
for (const yas of [3, 4, 5, 6]) {
  test(`Yaş ${yas}: Oyunlar yalnız o yaşa uygun kartları gösterir`, async ({ page }) => {
    await page.goto('./?test=1');
    await page.getByRole('button', { name: 'Yaş aralığını seç' }).click();
    await page.getByRole('button', { name: yas === 6 ? '6 yaş ve üzeri' : `${yas} yaş`, exact: true }).click();
    await page.getByRole('button', { name: 'Oyunlar', exact: true }).click();
    await expect.poll(() => page.locator('.ym-icerik').evaluateAll(l => l.map(k => k.getAttribute('data-oyun'))))
      .toEqual(bolumKartlari('oyun', yasaGore(tumKartlar, yas), true, false).map((k) => k.id));
  });
}

for (const [yas, mod] of [[3, 'kucuk'], [6, 'buyuk']] as const) {
  // Lezzet Otobüsü arşivde (menüde yok): oyun dönerse bu test yeniden açılır
  test.skip(`Otobüs: ${yas} yaş, Dondurma aşamasında ${mod} modunu açar`, async ({ page }) => {
    const hatalar = hataTopla(page);
    await page.goto('./?test=1');
    await page.getByRole('button', { name: 'Yaş aralığını seç' }).click();
    await page.getByRole('button', { name: `${yas} yaş`, exact: true }).click();
    await page.getByRole('button', { name: 'Oyunlar', exact: true }).click();
    await page.locator('.ym-icerik[data-oyun="otobus"]').click();
    await page.waitForURL(/\/otobus\/$/);
    await page.getByRole('button', { name: '1. aşama: Dondurma' }).click();
    await page.waitForURL(/\/kino-otobus\/$/);
    await expect(page.locator('.ko-yas-perde')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Yaş', exact: true })).toContainText(mod === 'kucuk' ? '3' : '5');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-kino-otobus-v1')!).yas)).toBe(mod);
    await page.getByRole('button', { name: 'Minkino’ya dön', exact: true }).click();
    await page.waitForURL(/\/otobus\/$/);
    await page.getByRole('button', { name: 'Ana menü', exact: true }).click();
    await expect(page.locator('.ym-panel')).toBeVisible();
    expect(hatalar).toEqual([]);
  });
}

test('Eski yaş etiketinden geçiş albümü ve yıldızları korur', async ({ page }) => {
  await page.goto('./?test=1');
  await page.evaluate(() => {
    localStorage.setItem('minkino-menu-yas', '6–7 yaş');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ album: ['elma'], toplamYildiz: 7, yas: null }));
  });
  await page.reload();
  // 6 yaş düğmede "6+" yazılır (6 yaş ve üzeri)
  await expect(page.getByRole('button', { name: 'Yaş aralığını seç' })).toHaveText(/6\+$/);
  const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-kartlar-v1')!));
  expect(kayit).toMatchObject({ yas: 6, album: ['elma'], toplamYildiz: 7 });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Yaş aralığını seç' })).toHaveText(/6\+$/);
});

test('Anne Baba: web sitesinde tek dokunuşla ayarlar', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1');
  await page.getByRole('button', { name: 'Anne Baba', exact: true }).click();
  await expect(page.locator('.ug-ayarlar')).toBeVisible();
  await page.getByRole('button', { name: 'Ana menü', exact: true }).click();
  await expect(page.locator('.ym-yan')).toBeVisible();
  await expect(page.locator('.ym-panel')).toBeVisible();
  expect(hatalar).toEqual([]);
});

test('Eski menü ve Kartlar adresleri doğru sayfaya yönlenir', async ({ page }) => {
  await page.goto('./uygulama/?test=1');
  await page.waitForURL(u => u.pathname === '/' && u.search === '?test=1');
  await expect(page.locator('.ym-ekran')).toBeVisible();
  await page.goto('./?test=1&yas=5&ekran=temalar');
  await page.waitForURL(/\/kartlar\/\?test=1&yas=5&ekran=temalar$/);
  await expect(page.locator('.hafiza-serit')).toBeVisible();
});
