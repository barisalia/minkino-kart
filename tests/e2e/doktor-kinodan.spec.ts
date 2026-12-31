import { test, expect } from '@playwright/test';
import { vakaAc } from './doktor-vaka';

for (const oyun of ['karin', 'bocek', 'kanat', 'kuzu', 'cingirak', 'hickirik']) {
  test('Kino hareketi gösterir ama çocuğun yerine yapmaz · ' + oyun, async ({ page }, bilgi) => {
    const ipad = bilgi.project.name.startsWith('ipad');
    await page.setViewportSize(ipad ? { width: 1024, height: 768 } : { width: 844, height: 390 });
    const kok = await vakaAc(page, oyun, '4');
    const kanit = async (ad: string) => {
      if (process.env.DOKTOR_KANIT === '1') await page.screenshot({ path: 'output/doktor/denetim-3saat/kare/' + oyun + '-' + (ipad ? 'ipad-' : 'tel-') + ad + '.png', scale: 'css' });
    };
    await kanit('masa');
    await kok.locator('.vk-canta').tap();
    await kok.locator('.vk-hub .vk-kol-dugmesi').tap();
    await expect(kok).not.toHaveAttribute('data-asama', /giris|canta/);
    const adim = await kok.getAttribute('data-asama');
    await kanit('hasta');
    if (oyun === 'kuzu' && !ipad) {
      // Tezgâhın dikey konturu tek sütun olarak uzatılırsa iki yana siyah bant yayılır.
      const koyuluk = await kok.locator('.vk-yakin .vk-t-sol, .vk-yakin .vk-t-sag').evaluateAll(cs => cs.map(c => {
        const z = c as HTMLCanvasElement;
        const piksel = z.getContext('2d')!.getImageData(0, Math.round(z.height * 0.86), 1, 1).data;
        return piksel[0] + piksel[1] + piksel[2];
      }));
      expect(koyuluk).toHaveLength(2);
      expect(Math.min(...koyuluk)).toBeGreaterThan(300);
    }
    const kino = await kok.locator('.vk-kino-yakin').boundingBox();
    expect(kino).not.toBeNull();
    await page.touchscreen.tap(kino!.x + kino!.width / 2, kino!.y + kino!.height * 0.42);
    const iz = kok.locator('.vk-hareket-ipucu');
    // alet gölgesinin kabı sıfır boydadır; görünen şey içindeki çizimdir
    await expect(kok.locator('img.vk-hareket-ipucu, .vk-hareket-ipucu :is(img, canvas)').first()).toBeVisible({ timeout: 1800 });
    expect(await iz.evaluate(e => getComputedStyle(e).pointerEvents)).toBe('none');
    await expect(kok).toHaveAttribute('data-asama', adim!);
    // Dokunulan yerde yeni bir iz kalmamalı.
    await page.touchscreen.tap(160, 90);
    await expect(iz).toHaveCount(0, { timeout: 600 });
    await expect(kok).toHaveAttribute('data-asama', adim!);
  });
}

test('Kino 5+ alet sorusunun cevabını göstermiyor', async ({ page }, bilgi) => {
  await page.setViewportSize(bilgi.project.name.startsWith('ipad') ? { width: 1024, height: 768 } : { width: 844, height: 390 });
  const kok = await vakaAc(page, 'karin', '5+');
  await kok.locator('.vk-canta').tap();
  await kok.locator('.vk-hub .vk-kol-dugmesi').tap();
  await expect(kok.locator('.vk-soru-secenek')).toHaveCount(3);
  const kino = (await kok.locator('.vk-kino-yakin').boundingBox())!;
  await page.touchscreen.tap(kino.x + kino.width / 2, kino.y + kino.height * 0.4);
  await expect(kok.locator('.vk-hareket-ipucu')).toHaveCount(0);
  await expect(kok.locator('.vk-soru-secenek')).toHaveCount(3);
  await expect(kok).toHaveAttribute('data-asama', 'dinle');
});
