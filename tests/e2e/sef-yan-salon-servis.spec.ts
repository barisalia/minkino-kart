import { expect, test } from '@playwright/test';
import {kazanc} from './sef-el';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

for (const yanlis of [false, true]) {
  test(yanlis ? 'Yanlış konuk tadına bakar, tepsiyi öbür salondaki sahibine yollar' : 'Tavşan kendi salatasını sürükleyerek alır', async ({ page }) => {
    await page.setViewportSize({ width: yanlis ? 740 : 568, height: 320 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./sef/');
    await page.evaluate(() => {
      localStorage.setItem('minkino-sef-v1', JSON.stringify({ sessiz: true, tepsiler: {
        secili: 'tavsan-salata', ekran: 'masa', yanMasadan: true,
        salonKoltuklari: ['tavsan-salata', null, null, 'seftali-makarna', null, null],
        restoran: { sira: 0, menuId: 'corba-sofrasi', evre: 'siparis' },
        masalar: {
          'corba-sofrasi': { sunuldu: false, tabaklar: {} },
          'seftali-makarna': { sunuldu: false, tabaklar: {}, beklemeSn: 90 },
          'tavsan-salata': { sunuldu: false, tabaklar: { salata: { tarifId: 'salata', puan: 3, sus: { id: 'limon', x: .5, y: .5 } } } },
        },
      } }));
    });
    await page.reload();
    const tepsi = page.getByRole('button', { name: 'Yemeği masaya götür' });
    // Tepsi havada değil, yerde duran servis arabasının üst rafındadır; geçiş oku ortak yeşil ve pembe çizimdir.
    const araba = (await page.locator('.yan-araba').boundingBox())!, kutu = (await tepsi.boundingBox())!;
    expect(kutu.y).toBeGreaterThan(araba.y + araba.height * .1); expect(kutu.y + kutu.height).toBeLessThan(araba.y + araba.height * .46);
    expect(kutu.x).toBeGreaterThan(araba.x + araba.width * .16); expect(kutu.x + kutu.width).toBeLessThan(araba.x + araba.width * .97);
    // Araba hiçbir masanın önünü kapatmaz.
    for (const masa of await page.locator('.yan-sofra').all()) {
      const m = (await masa.boundingBox())!;
      expect(m.x + m.width <= araba.x || m.x >= araba.x + araba.width).toBe(true);
    }
    await expect(page.locator('.salon-gecis img')).toHaveAttribute('src', /ortak\/dugme\/ileri/);
    if (yanlis) {
      await tepsi.click();
      await expect(tepsi).toHaveAttribute('aria-pressed', 'true');
      await page.getByRole('button', { name: 'Tepsiyle servis salonuna geç' }).click();
      await page.locator('[data-menu="seftali-makarna"]').click();
    } else {
      await tepsi.dragTo(page.locator('[data-menu="tavsan-salata"]'));
    }
    // Yanlış masa ceza değildir: tepsi sahibine ulaşır, kazanç ve itibar aynıdır.
    await kazanc(page, 3);
    await page.reload();
    // Sofra konuğun kendi masasının üstünde kurulur.
    const sofra = page.locator('.yan-salon-masa>.tepsi-tabla');
    await expect(sofra).toHaveCount(1);
    await expect(sofra.locator('.tepsi-yuva')).not.toHaveCount(0);
    const t = await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-sef-v1')!).tepsiler);
    expect(t.jeton).toBe(3);
    expect(t.itibar).toBe(55);
    expect(t.masalar['tavsan-salata'].servisKoltugu).toBe(0);
    expect(t.salonKoltuklari.filter(Boolean)).toEqual(['seftali-makarna']);
    expect(t.masalar['seftali-makarna'].beklemeSn).toBeGreaterThanOrEqual(90);
  });
}

test('Üç masa da doluyken servis arabası masaların önünü kapatmaz', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./sef/');
  await page.evaluate(() => {
    localStorage.setItem('minkino-sef-v1', JSON.stringify({ sessiz: true, tepsiler: {
      secili: 'tavsan-salata', ekran: 'masa', yanMasadan: true,
      salonKoltuklari: ['tavsan-salata', 'seftali-makarna', 'zipzip-makarna', null, null, null],
      restoran: { sira: 0, menuId: 'corba-sofrasi', evre: 'siparis' },
      masalar: {
        'corba-sofrasi': { sunuldu: false, tabaklar: {} }, 'seftali-makarna': { sunuldu: false, tabaklar: {} }, 'zipzip-makarna': { sunuldu: false, tabaklar: {} },
        'tavsan-salata': { sunuldu: false, tabaklar: { salata: { tarifId: 'salata', puan: 3, sus: { id: 'limon', x: .5, y: .5 } } } },
      },
    } }));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Yemeği masaya götür' }).waitFor();
  const araba = (await page.locator('.yan-araba').boundingBox())!, masalar = await page.locator('.yan-salon-masa').all();
  expect(masalar).toHaveLength(3);
  for (const masa of masalar) { const m = (await masa.boundingBox())!; expect(m.x + m.width).toBeLessThanOrEqual(araba.x); }
});

test('Ana masada tepsi Kino’ya sürüklenince Kino tepsiyi Lokum’a iter', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./sef/');
  await page.evaluate(() => {
    localStorage.setItem('minkino-sef-v1', JSON.stringify({ sessiz: true, tepsiler: {
      tatliSeviye: 2, secili: 'dondurma', ekran: 'masa', restoranda: true,
      restoran: { sira: 1, menuId: 'dondurma', evre: 'mutfak' },
      masalar: { dondurma: { sunuldu: false, tabaklar: { dondurma: true }, tatliPuani: 3, dondurmaTadi: 'vanilya' } },
    } }));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Tepsiyi müşteriye sun' }).dragTo(page.getByRole('button', { name: 'Kino masasına götür' }));
  // Kino'nun tadıp itmesi ve Lokum'un yemesi biter, sonra kazanç kayda geçer.
  await expect(page.getByRole('button', { name: 'Sıradaki müşteriyi karşıla' })).toBeVisible({ timeout: 25_000 });
  await kazanc(page,9);
  const t = await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-sef-v1')!).tepsiler);
  expect(t.masalar.dondurma.sunuldu).toBe(true);
  expect(t.gun.kazanc).toBe(9);
});

test('Bekleyen konuk ayrılırken masası kapanır ve itibar kaybı bir defa kaydedilir', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.clock.install();
  await page.addInitScript(() => {
    if(localStorage.getItem('minkino-sef-v1'))return;
    localStorage.setItem('minkino-sef-v1', JSON.stringify({ sessiz: true, tepsiler: {
      ekran: 'fisler', yanMasadan: true, secili: 'corba-sofrasi',
      salonKoltuklari: ['tavsan-salata', null, null, null, null, null], salonBekleme: { 'tavsan-salata': 115 },
      konukSirasi: 3, restoran: { sira: 0, menuId: 'corba-sofrasi', evre: 'siparis' },
      masalar: { 'corba-sofrasi': { tabaklar: {}, sunuldu: false } },
    } }));
  });
  await page.goto('./sef/');
  const yer=page.locator('[data-menu="tavsan-salata"]');
  await expect(yer).toBeEnabled();
  await page.clock.runFor(5000);
  await expect(yer).toBeDisabled();
  await page.clock.runFor(5000);
  await expect(yer).toHaveCount(0);
  await expect(page.locator('.salon-itibar')).toHaveText('45');
  await page.reload();
  await expect(page.locator('.salon-itibar')).toHaveText('45');
});
