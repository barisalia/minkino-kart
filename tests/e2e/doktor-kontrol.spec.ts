import { test, expect } from '@playwright/test';

// Minik Doktor · "Pamuk'un Kontrol Günü" kapalı (Barış, 30 Aralık: Pamuk oyunun hiçbir yerinde görünmez; klinik/veri.ts GIZLI_HASTALAR).
// Doğrudan adres vakayı açmaz, bekleme odasına döner. Vakanın kodu, çizimleri ve saf testleri yerinde duruyor.
for (const ek of ['', '&kontrol', '&taslak&yas=4']) {
  test('gizli vaka: ?oyun=kontrol' + ek + ' bekleme odasını açar, odada Pamuk yok', async ({ page }, bilgi) => {
    if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
    if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
    const hatalar: string[] = [];
    page.on('pageerror', e => hatalar.push(e.message));
    await page.goto('./doktor/index.html?oyun=kontrol&test' + ek);
    const kok = page.locator('#doktor');
    await expect(kok).toHaveAttribute('data-oyun', 'klinik', { timeout: 30_000 });
    await expect(kok).toHaveAttribute('data-asama', 'bekleme', { timeout: 30_000 });
    await expect(kok.locator('.kl-hasta')).toHaveCount(6);
    await expect(kok.locator('[data-hasta="pamuk"], [data-vaka^="pamuk"]')).toHaveCount(0);
    expect(hatalar).toEqual([]);
  });
}
