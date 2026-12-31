import { expect, test, type Page } from '@playwright/test';

/** DOKTOR_GERCEK=1 ile eksik veya açılamayan çizim testi düşürür.
 * Geliştirmede parça çizimleri beklenirken eski taslak yolu kullanılabilir. */
export async function canliYenilemeyiDurdur(page: Page) {
  // Ekip başka bir vakaya çizim eklerken bu turu Vite yeniden başlatmasın.
  if (process.env.DOKTOR_GERCEK === '1') {
    await page.routeWebSocket(url => url.port === '5173' && url.pathname === '/' && url.searchParams.has('token'), () => {});
  }
}

export async function vakaAc(page: Page, oyun: string, yas: string) {
  await canliYenilemeyiDurdur(page);
  const kok = page.locator('#doktor');
  const ac = async (taslak = false) => {
    // Normal sürede de aynı ölçüm noktaları kullanılabilir. Oyun hızını ve ses kodunu değiştirme.
    const kip = process.env.DOKTOR_NORMAL === '1' ? '&kayit' : '&test';
    await page.goto('./doktor/index.html?oyun=' + oyun + kip + (taslak ? '&taslak' : '') + '&yas=' + encodeURIComponent(yas));
    await expect(kok).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  };
  await ac();
  if ((await kok.getAttribute('data-durum')) === 'eksik') {
    if (process.env.DOKTOR_GERCEK === '1') throw new Error(oyun + ' eksik çizim sayısı ' + await kok.getAttribute('data-eksik'));
    await ac(true);
    test.skip((await kok.getAttribute('data-durum')) === 'eksik', 'Ortak çizimler eksik');
  }
  const kirik = await kok.locator('img').evaluateAll(async resimler => {
    const img = resimler as HTMLImageElement[];
    await Promise.all(img.map(r => r.decode().catch(() => undefined)));
    return img.filter(r => r.getAttribute('src') && !r.naturalWidth).map(r => r.src);
  });
  if (oyun === 'hickirik' && new URL(page.url()).searchParams.has('taslak')) test.skip(kirik.length > 0, 'Geçici çizimler bu makinede yok');
  expect(kirik, 'Açılamayan vaka çizimleri').toEqual([]);
  return kok;
}

/** Fareyle başlayan sürüklemeyi sistemin kestiği durumu canlandırır. */
export async function suruklemeyiKes(page: Page) {
  await page.evaluate(() => {
    const el = document.querySelector('.vk-kalkti');
    if (!el?.hasPointerCapture(1)) throw new Error('Fare sürüklemesi başlamadı');
    el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1, pointerType: 'mouse' }));
  });
  await page.mouse.up();
  await expect(page.locator('.vk-kalkti')).toHaveCount(0);
}
