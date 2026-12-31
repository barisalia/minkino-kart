import { test, expect } from '@playwright/test';
import { hataTopla } from './yardimci';

// Hece Evleri'nin haritadaki kapısı. Oyunun kendisi ("Yutan Evler", alfabe/src/hece-oyuncak.ts) alfabe-hece-oyuncak.spec.ts'te sınanır.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});

for (const yas of [3, 6]) {
  test('Hece Evleri: ' + yas + ' yaşta haritadan açılır, geri haritaya döner', async ({ page }) => {
    const hatalar = hataTopla(page);
    await page.addInitScript(y => localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: y })), yas);
    await page.goto('./alfabe/?test=1');
    await page.locator('.at-evler-ac').click();
    await expect(page.locator('.ho-sahne')).toHaveAttribute('data-evre', /^(sec|tak)$/, { timeout: 30_000 });
    await expect(page.locator('.ho-ev').first()).toBeVisible();
    await page.locator('.at-geri').click();
    await expect(page.locator('.ho-sahne')).toHaveCount(0);
    await expect(page.locator('.at-evler-ac')).toBeFocused();
    expect(hatalar).toEqual([]);
  });
}
