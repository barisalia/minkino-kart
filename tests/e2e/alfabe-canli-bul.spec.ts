import { expect, test, type Page } from '@playwright/test';

// Canlı Resimde Bul (alfabe/src/resimde-bul-canli.ts): A araba yıkama, B kapanmayan bavul, K dev karpuz.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});
async function ac(page: Page, harf: string, kayit: Record<string, unknown> = {}) {
  await page.addInitScript(([h, kayit]) => {
    if (sessionStorage.getItem('canli')) return;
    sessionStorage.setItem('canli', '1');
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 5 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ akisSurumu: 2, son: h, adimlar: { [h as string]: 8 }, ...(kayit as object) }));
  }, [harf, kayit] as const);
  await page.goto('./alfabe/?test=1');
  await page.locator(`:is(.at-harf,.hr-tas)[data-id="${harf}"]`).click();
  await expect(page.locator('.rb-canli')).toHaveAttribute('data-hazir', '1', { timeout: 20_000 });
}
const kayitOku = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('minkino-alfabe-v1')!));

for (const [harf, upper, adlar, dogru] of [
  ['01', 'A', ['Araba', 'Arı', 'Ağaç', 'Kova', 'Hortum', 'Ördek', 'Top', 'Zıpzıp', 'Lokum'], 3],
  ['02', 'B', ['Bavul', 'Balon', 'Bisiklet', 'Baba', 'Çorap', 'Şapka', 'Şemsiye', 'Kino'], 4],
  ['14', 'K', ['Karpuz', 'Kaplumbağa', 'Kuş', 'Havuç', 'El arabası', 'Dede', 'Duru'], 3],
] as const) {
  test(upper + ': bütün nesneler görünür ve parmağa yeter; yanlış yıldız vermez, üç doğru işi bitirir', async ({ page }) => {
    const hatalar: string[] = []; page.on('pageerror', e => hatalar.push(e.message));
    await ac(page, harf);
    // Yalnız harfle başlayanlar doğru; harfle başlayan hiçbir şey yanlış sayılmaz.
    expect(adlar.map((a, i) => a[0] === upper === i < dogru)).toEqual(adlar.map(() => true));
    const ekran = page.viewportSize()!;
    for (const [i, ad] of adlar.entries()) {
      const d = page.locator(`.rb-hit[data-item="${i}"]`), k = (await d.boundingBox())!;
      await expect(d).toHaveAttribute('aria-label', ad);
      expect.soft(Math.min(k.width, k.height), ad + ' boyu').toBeGreaterThanOrEqual(44);
      expect.soft(k.x, ad + ' sol').toBeGreaterThanOrEqual(-4);
      expect.soft(k.x + k.width, ad + ' sağ').toBeLessThanOrEqual(ekran.width + 4);
      expect.soft(k.y + k.height, ad + ' alt').toBeLessThanOrEqual(ekran.height + 4);
    }
    const yildiz = page.locator('.rb-stars'), dokun = (i: number) => page.locator(`.rb-hit[data-item="${i}"]`).evaluate((e: HTMLElement) => e.click());
    await dokun(dogru);
    await expect(page.locator('.cs-soz')).toHaveText(adlar[dogru]);
    await expect(yildiz).toHaveAttribute('aria-label', 'Üç nesne aranıyor');
    await dokun(0); await expect(yildiz).toHaveAttribute('aria-label', '1 / 3 bulundu');
    await dokun(0); await expect(yildiz).toHaveAttribute('aria-label', '1 / 3 bulundu');
    await dokun(2); await dokun(1);
    await expect(yildiz).toHaveAttribute('aria-label', '3 / 3 bulundu');
    await expect(page.locator('.rb-next')).toBeVisible({ timeout: 25_000 });
    await page.locator('.rb-next').click();
    await expect(page.locator('.rb-canli')).toHaveCount(0);
    expect((await kayitOku(page)).bulduklarim[harf]).toEqual({ tur: 3, ilk: 0, son: 2 });
    expect(hatalar).toEqual([]);
  });
}

test('üçüncü nesneden hemen sonra başka yere basılsa da sahne biter', async ({ page }) => {
  await ac(page, '01');
  for (const i of [0, 1, 2, 5, 7, 6]) await page.locator(`.rb-hit[data-item="${i}"]`).evaluate((e: HTMLElement) => e.click());
  await expect(page.locator('.rb-next')).toBeVisible({ timeout: 25_000 });
});

test('yarım kalan arama kaldığı yerden açılır; eski sahnenin yarım kaydı yeni sahneyi bozmaz', async ({ page }) => {
  await ac(page, '01', { aramalar: { '01': { tur: 3, ilk: 1, tamam: false } } });
  await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', '1 / 3 bulundu');
  await expect(page.locator('.rb-hit[data-item="1"]')).toHaveAttribute('aria-label', 'Arı, bulundu');
  await page.evaluate(() => {
    const k = JSON.parse(localStorage.getItem('minkino-alfabe-v1')!); k.aramalar = { '01': { tur: 1, ilk: 0, tamam: false } };
    k.adimlar = { '01': 8 }; localStorage.setItem('minkino-alfabe-v1', JSON.stringify(k));
  });
  await page.reload();
  await page.locator(':is(.at-harf,.hr-tas)[data-id="01"]').click({ timeout: 20_000 });
  await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', 'Üç nesne aranıyor');
});

for (const [harf, adet, dogru] of [['01', 9, 3], ['02', 8, 4], ['14', 7, 3]] as const) {
  test(harf + ': her yanlış nesnenin kazası biter, sahne yeni dokunuşa açılır', async ({ page }) => {
    await ac(page, harf);
    for (let i = dogru; i < adet; i++) {
      await page.locator(`.rb-hit[data-item="${i}"]`).evaluate((e: HTMLElement) => e.click());
      await expect(page.locator('.rb-canli')).toHaveAttribute('data-mesgul', '1');
      await expect(page.locator('.rb-canli')).not.toHaveAttribute('data-mesgul', '1', { timeout: 9000 });
    }
    await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', 'Üç nesne aranıyor');
  });
}
