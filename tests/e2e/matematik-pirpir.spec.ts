import { expect, test } from '@playwright/test';

test('Pırpır • yorganı örten dokunuş yeni köprüyü açmaz, oynat düğmesi açar', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.addInitScript(() => {
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({
      yas: 5, ayarlar: { konusma: false, muzik: false, efekt: false, seviye: 0 },
    }));
    localStorage.setItem('minkino-domino-gorunum-buyuk-v3', 'pirpir');
    localStorage.setItem('minkino-pirpir-v1-buyuk', JSON.stringify({
      tur: 0, fener: 3, sira: 0, oda: true, lamba: 1, uyudu: false,
    }));
  });

  await page.goto('./matematik/', { waitUntil: 'domcontentloaded' });
  await page.locator('.dm-giris').first().tap({ timeout: 35_000 });
  const oyun = page.locator('.pp');
  await expect(oyun).toHaveAttribute('data-evre', 'ortu');
  const ortu = oyun.locator('.pp-yorgan');
  const kutu = await ortu.boundingBox();
  if (!kutu) throw new Error('Yorgan görünmüyor');
  // WebKit yorganın dokunuşundan bir click daha gönderirse Pırpır'ın uykusu görünmeden köprü açılırdı.
  const x = kutu.x + kutu.width / 2;
  const y = kutu.y + kutu.height * 0.82;
  expect(await ortu.evaluate((el, p) => el.contains(document.elementFromPoint(p.x, p.y)), { x, y })).toBe(true);
  await page.touchscreen.tap(x, y);
  await expect(oyun).toHaveAttribute('data-evre', 'gece');
  const oynat = oyun.locator('.pp-yeni');
  await expect(oynat).toBeVisible();
  await expect(page.locator('.kp-sahne')).toHaveCount(0);
  const durum = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('minkino-pirpir-v1-buyuk') ?? 'null'));
  expect(durum).toMatchObject({ fener: 3, oda: true, lamba: 1, uyudu: true });
  await oynat.tap();
  await expect(page.locator('.kp-sahne')).toBeVisible();
});
