import { test, expect, type Page } from '@playwright/test';

// Tamamlama kutlaması (20 Kasım 2026, alfabe/src/kutlama.ts, Astra Harf-H5): 29 harf bitince ya da Hece Evleri'nin bütün
// anahtarları toplanınca. Çizimler (assets/alfabe/odul/) gelene kadar uygulamada görünmez; test kipinde yer tutucularla oynanır.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});
const HEPSI = Array.from({ length: 29 }, (_, i) => String(i + 1).padStart(2, '0'));

async function kur(page: Page, biten: string[] = HEPSI) {
  await page.addInitScript((biten) => {
    if (sessionStorage.getItem('kutlama')) return;
    sessionStorage.setItem('kutlama', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ akisSurumu: 2, biten, bekleyen: [], son: '29', adimlar: {} }));
  }, biten);
}
test('test kipinde 29. harf bitince kutlama açılır: harfler panoya dizilir, sertifika gelir, haritaya dönülür', async ({ page }) => {
  await kur(page, HEPSI.slice(0, -1));
  await page.goto('./alfabe/?test=1&dersSonu=29');
  await expect(page.locator('.ka-son h1')).toHaveText('29 harfi de tamamladın!');
  const sahne = page.locator('.ku-sahne');
  await expect(sahne).toBeVisible({ timeout: 8000 });
  await expect(sahne.locator('.ku-pano .ku-parca')).toHaveCount(29);
  await expect(sahne.locator('.ku-pano .ku-parca svg.ka-yazi')).toHaveCount(29);
  await expect(sahne.locator('.ku-belge')).toBeVisible({ timeout: 12_000 });
  await expect(sahne.locator('.ku-yazi strong')).toHaveText('29 harfi öğrendim!');
  await sahne.getByRole('button', { name: 'Haritaya dön' }).click();
  await expect(sahne).toHaveCount(0);
  await expect(page.locator('.hr-kap')).toBeVisible();
});

test('test kipinde Hece Evleri kutlaması: 20 anahtarın harfi panoya dizilir, sertifika gelir', async ({ page }) => {
  await kur(page);
  await page.goto('./alfabe/?test=1&kutlama=anahtarlar');
  const sahne = page.locator('.ku-sahne.ku-anahtarlar');
  await expect(sahne).toBeVisible();
  await expect(sahne.locator('.ku-pano .ku-parca')).toHaveCount(20);
  await expect(sahne.locator('.ku-belge')).toBeVisible({ timeout: 12_000 });
  await expect(sahne.locator('.ku-yazi strong')).toHaveText('Bütün hece anahtarlarını topladım!');
  await sahne.getByRole('button', { name: 'Harflere dön' }).click();
  await expect(page.locator('.hr-tas').first()).toBeVisible();
});

test('az hareket ayarında sertifika hemen görünür', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await kur(page);
  await page.goto('./alfabe/?test=1&kutlama=harfler');
  await expect(page.locator('.ku-belge')).toBeVisible();
  await expect(page.locator('.ku-konfeti')).toHaveCount(0);
});
