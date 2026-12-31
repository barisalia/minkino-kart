import { test, expect } from '@playwright/test';
import { hataTopla } from './yardimci';

// Harf Kurabiyesi'nin haritadaki kapısı. Oyunun kendisi (alfabe/src/harf-firini.ts) alfabe-harf-firini.spec.ts'te sınanır.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});
const HEPSI = Array.from({ length: 29 }, (_, i) => String(i + 1).padStart(2, '0'));

for (const [ad, yas, biten] of [['3 yaş', 3, HEPSI], ['4 yaş', 4, HEPSI], ['ilk gün, hiç harf bitmemişken', 6, []]] as const) {
  test(ad + ': haritadan açılır, geri haritaya döner', async ({ page }) => {
    const hatalar = hataTopla(page);
    await page.addInitScript(([biten, yas]) => {
      localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
      localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas }));
      const ek = yas >= 5 ? '' : yas === 4 ? '-yas-4' : '-yas-2-3';
      localStorage.setItem('minkino-alfabe-v1' + ek, JSON.stringify({ akisSurumu: 2, biten, bekleyen: [], son: '29', adimlar: {} }));
    }, [biten, yas] as const);
    await page.goto('./alfabe/?test=1');
    await page.locator('.at-kurabiye-ac').click();
    await expect(page.locator('.zf-sahne')).toHaveAttribute('data-evre', 'sec', { timeout: 30_000 });
    await expect(page.locator('.zf-top').first()).toBeVisible();
    await page.locator('.at-geri').click();
    await expect(page.locator('.hr-kap')).toBeVisible();
    await expect(page.locator('.at-kurabiye-ac')).toBeFocused();
    expect(hatalar).toEqual([]);
  });
}
