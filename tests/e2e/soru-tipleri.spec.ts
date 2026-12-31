import { expect, test } from '@playwright/test';
import { hataTopla, soruDegisti, soruyuCevapla, suruklе } from './yardimci';

const TIPLER: [string, number, string][] = [
  ['BUL', 3, 'hayvanlar'],
  ['ESLESTIR', 4, 'meyveler'],
  ['SAY', 6, 'sayilar'],
  ['FARKLI', 5, 'meyveler'],
  ['SIRADAKI', 5, 'renkler'],
  ['HAFIZA', 6, 'hayvanlar'],
];

for (const [tip, yas, tema] of TIPLER) {
  test(`soru tipi ${tip} (${yas} yaş, ${tema})`, async ({ page }, info) => {
    const hatalar = hataTopla(page);
    await page.goto(`./kartlar/?test=1&yas=${yas}&tema=${tema}&tip=${tip}`);
    await expect(page.locator(`.oyun-alan[data-tip="${tip}"]`)).toBeVisible();
    await page.waitForTimeout(150);
    await page.screenshot({ path: `tests/screens/${info.project.name}-tip-${tip}.png` });
    await soruyuCevapla(page);
    await soruDegisti(page, 0);
    expect(hatalar).toEqual([]);
  });
}

test('4 yaşta yanlış kart soluklaşır, doğru kart ele verilmez, tekrar denenir', async ({ page }, info) => {
  const hatalar = hataTopla(page);
  await page.goto('./kartlar/?test=1&yas=4&tema=hayvanlar&tip=BUL');
  const yanlis = page.locator('.secenek:not([data-dogru])').first();
  await yanlis.click();
  await expect(yanlis).toHaveClass(/soluk/);
  // K4: ilk yanlışta doğru kart parlamaz (ipucu yalnız zamanla gelir)
  await expect(page.locator('[data-dogru="1"]')).not.toHaveClass(/isilti/);
  await expect(page.locator('.ilerleme i.tamam')).toHaveCount(0);
  await page.screenshot({ path: `tests/screens/${info.project.name}-yanlis-cevap.png` });
  await page.locator('[data-dogru="1"]').click();
  await soruDegisti(page, 0);
  expect(hatalar).toEqual([]);
});

for (const yas of [5, 6]) {
  test(`${yas} yaşta yanlış dokunuşta dört kart da yer değiştirir, basılan yere doğru kart gelmez`, async ({ page }) => {
    const hatalar = hataTopla(page);
    await page.goto(`./kartlar/?test=1&yas=${yas}&tema=hayvanlar&tip=BUL`);
    const kartlar = page.locator('.secenek');
    const dogru = page.locator('.secenek[data-dogru="1"]');
    const yer = Number(await page.locator('.secenek:not([data-dogru])').first().getAttribute('data-sira'));
    const hedef = await dogru.getAttribute('data-kart');
    for (let n = 0; n < 3; n++) {
      const once = await kartlar.evaluateAll(els => els.map(e => e.getAttribute('data-kart')));
      await kartlar.nth(yer).click();
      await expect(page.locator('.secenek-alan[inert]')).toHaveCount(0);
      const sonra = await kartlar.evaluateAll(els => els.map(e => e.getAttribute('data-kart')));
      expect(sonra.every((id, i) => id !== once[i])).toBe(true);
      expect(sonra[yer]).not.toBe(hedef);
      expect(sonra.sort()).toEqual(once.sort());
      await expect(dogru).toHaveAttribute('data-kart', hedef!);
      await expect(page.locator('.secenek.soluk, .ilerleme i.tamam')).toHaveCount(0);
    }
    await dogru.dblclick();
    await soruDegisti(page, 0);
    await expect(page.locator('.ilerleme i.tamam')).toHaveCount(1);
    expect(hatalar).toEqual([]);
  });
}

test('ipucu merdiveni: 12 sn bakış, 25 sn söz, 35 sn hafif parlama (süreler 1/50)', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./kartlar/?test=1&merdiven=1&yas=4&tema=hayvanlar&tip=BUL');
  const dogru = page.locator('[data-dogru="1"]');
  await expect(dogru).toBeVisible();
  // iki yanlış bile parlatmaz
  await page.locator('.secenek:not([data-dogru])').first().click();
  await expect(dogru).not.toHaveClass(/isilti/);
  // 35 sn / 50 = 0.7 sn sonra hafif parlama
  await expect(dogru).toHaveClass(/isilti-hafif/, { timeout: 3000 });
  await expect(dogru).not.toHaveClass(/(^|s)isilti(s|$)/);
  await dogru.click();
  await soruDegisti(page, 0);
  expect(hatalar).toEqual([]);
});

test('eşleştir: yanlış kartı hedefe sürüklemek kabul edilmez', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./kartlar/?test=1&yas=3&tema=hayvanlar&tip=ESLESTIR');
  const hedef = page.locator('.gosterge-alan .kart').first();
  await suruklе(page, page.locator('.secenek:not([data-dogru])').first(), hedef);
  await expect(page.locator('.ilerleme i.tamam')).toHaveCount(0);
  await expect(page.locator('[data-dogru="1"]')).not.toHaveClass(/isilti/);
  await suruklе(page, page.locator('[data-dogru="1"]'), hedef);
  await soruDegisti(page, 0);
  expect(hatalar).toEqual([]);
});

test('tüm yaş ve temalarda tur başlar ve ilk soru cevaplanır', async ({ page }) => {
  test.skip(test.info().project.name !== 'iphone', 'tek boyutta yeterli');
  const hatalar = hataTopla(page);
  for (const yas of [3, 4, 5, 6]) {
    for (const tema of ['hayvanlar', 'meyveler', 'tasitlar', 'renkler', 'sayilar', 'harfler']) {
      await page.goto(`./kartlar/?test=1&yas=${yas}&tema=${tema}`);
      await expect(page.locator('.oyun-alan[data-tip]')).toBeVisible();
      await soruyuCevapla(page);
      await soruDegisti(page, 0);
    }
  }
  expect(hatalar).toEqual([]);
});
