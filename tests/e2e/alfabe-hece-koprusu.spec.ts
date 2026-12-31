import { test, expect, type Page } from '@playwright/test';

// "Lokum'un Hece Köprüsü" (alfabe/src/hece-koprusu.ts): Hece Oyunu'nda Trambolin ve Pano'dan sonra üçüncü durak.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});
const HEPSI = Array.from({ length: 29 }, (_, i) => String(i + 1).padStart(2, '0'));

async function kopruyuAc(page: Page, yas = 6) {
  await page.addInitScript(([biten, yas]) => {
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas }));
    const ek = yas >= 5 ? '' : yas === 4 ? '-yas-4' : '-yas-2-3';
    localStorage.setItem('minkino-alfabe-v1' + ek, JSON.stringify({ akisSurumu: 2, biten, bekleyen: [], son: '29', adimlar: {} }));
  }, [HEPSI, yas] as const);
  await page.goto('./alfabe/?test=1');
  await page.locator('.at-hece-ac').click();
}

/** Karşı kıyıya konacak resmi seçer (son turda da iki resim vardır). */
async function resimSec(page: Page, no = 0) {
  const sahne = page.locator('.hk-sahne');
  await expect(sahne).toHaveAttribute('data-evre', 'sec', { timeout: 20_000 });
  await expect(page.locator('.hk-aday')).toHaveCount(2);
  const id = await page.locator('.hk-aday').nth(no).getAttribute('data-id');
  await page.locator('.hk-aday').nth(no).click();
  await expect(sahne).toHaveAttribute('data-evre', 'diz');
  await expect(sahne).toHaveAttribute('data-sozcuk', id!);
}

/** Sahnedeki sözcüğün hecelerini sırayla suya koyar ve Lokum'un karşıya varmasını bekler. */
async function sozcuguDiz(page: Page) {
  const sahne = page.locator('.hk-sahne');
  await expect(sahne).toHaveAttribute('data-evre', 'diz', { timeout: 20_000 });
  const heceler = (await sahne.getAttribute('data-heceler'))!.split(' ');
  for (const h of heceler) await page.locator('.hk-tas:not(.hk-suda)[data-hece="' + h + '"]').first().click({ force: true }); // parlayan taş hep kıpırdar
  await expect(sahne).toHaveAttribute('data-evre', /gecis|vardi/);
  await expect(sahne).toHaveAttribute('data-evre', /vardi|sec|bitti/, { timeout: 20_000 });
  return heceler;
}

test('menüde üçüncü durak; çocuk resmi seçer, doğru dizince Lokum karşıya geçer; 3 sözcükte biter', async ({ page }) => {
  await kopruyuAc(page);
  const kartlar = page.locator('.hm-menu > [data-dal]');
  // 5+ yaşta dördüncü durak (Dede'nin Posta Kutusu) da var; köprü hep üçüncü.
  await expect(kartlar.nth(2)).toHaveAttribute('data-dal', 'kopru');
  await kartlar.nth(2).click();
  const sahne = page.locator('.hk-sahne');
  const gorulen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await resimSec(page, i % 2);
    gorulen.add((await sahne.getAttribute('data-sozcuk'))!);
    const h = await sozcuguDiz(page);
    expect(h.length).toBe(3);
  }
  expect(gorulen.size).toBe(3);
  await expect(page.locator('.hk-son')).toBeVisible({ timeout: 20_000 });
  await expect(sahne).toHaveAttribute('data-evre', 'bitti');

  // Geri: Hece Oyunu menüsüne döner.
  await page.locator('.at-geri').click();
  await expect(page.locator('.hm-menu [data-dal=kopru]')).toBeVisible();
});

test('taşlar her sırayla dizilir; ters köprüde Lokum suya düşer, taşlar kıyıya döner, sonra doğrusu kurulur', async ({ page }) => {
  await kopruyuAc(page, 4);
  await page.locator('[data-dal=kopru]').click();
  const sahne = page.locator('.hk-sahne'), kiyida = page.locator('.hk-tas:not(.hk-suda)'), suda = page.locator('.hk-tas.hk-suda');
  await resimSec(page);
  const [a, b] = (await sahne.getAttribute('data-heceler'))!.split(' ');
  const tas = (h: string) => page.locator('.hk-tas[data-hece="' + h + '"]').first();
  // Suya konan taşa dokununca kıyıya döner.
  await tas(b).click();
  await expect(suda).toHaveCount(1);
  await expect(tas(b)).toBeEnabled();
  await tas(b).click();
  await expect(suda).toHaveCount(0);
  await tas(b).click();
  await tas(a).click();
  await expect(sahne).toHaveAttribute('data-evre', 'gecis');
    // Sözcük çocuğun dizdiği gibi, tek söz olarak yazılır ve okunur; ardından doğrusu söylenmez.
  await expect(page.locator('.hk-durum')).toHaveText(b + a + '!', { timeout: 15_000 });
  await expect(sahne).toHaveAttribute('data-evre', 'dustu', { timeout: 15_000 });
  await expect(sahne).toHaveAttribute('data-evre', 'diz', { timeout: 15_000 });
  await expect(suda).toHaveCount(0);
  await expect(kiyida.first()).toBeVisible();
  await expect(page.locator('.hk-dogru')).toHaveCount(0);
  // İkinci düşüşten sonra yalnız ilk doğru taş parlar.
  await tas(b).click({ force: true });
  await expect(suda).toHaveCount(1);
  // Taş kıyıya uçarken dokunuş ıskalayabilir: suya girene kadar yeniden dokunulur.
  await expect(async () => { if (await suda.count() === 1) await tas(a).click({ force: true }); expect(await suda.count()).toBe(2); }).toPass({ timeout: 8_000 });
  await expect(sahne).toHaveAttribute('data-evre', 'dustu', { timeout: 15_000 });
  await expect(sahne).toHaveAttribute('data-evre', 'diz', { timeout: 15_000 });
  await expect(page.locator('.hk-dogru')).toHaveCount(1);
  await expect(page.locator('.hk-dogru')).toHaveAttribute('data-hece', a);
  await sozcuguDiz(page);
});

test('4 yaş: yalnız iki heceli sözcükler', async ({ page }) => {
  await kopruyuAc(page, 4);
  await page.locator('[data-dal=kopru]').click();
  const sahne = page.locator('.hk-sahne');
  for (let i = 0; i < 3; i++) {
    await resimSec(page);
    expect((await sahne.getAttribute('data-heceler'))!.split(' ')).toHaveLength(2);
    await expect(page.locator('.hk-yuva')).toHaveCount(2);
    await sozcuguDiz(page);
  }
});

test('Lokum köprüdeyken dinle düğmesine basılsa da oyun takılmaz', async ({ page }) => {
  await kopruyuAc(page);
  await page.locator('[data-dal=kopru]').click();
  await resimSec(page);
  const sahne = page.locator('.hk-sahne'), heceler = (await sahne.getAttribute('data-heceler'))!.split(' ').reverse();
  expect(heceler).toHaveLength(3); // 5+ yaşta bütün harfler bitince üç heceli sözcükler gelir
  for (const h of heceler) await page.locator('.hk-tas:not(.hk-suda)[data-hece="' + h + '"]').first().click();
  for (let i = 0; i < 12; i++) { await page.locator('.hk-dinle').evaluate((e: HTMLElement) => e.click()); await page.waitForTimeout(120); }
  await expect(sahne).toHaveAttribute('data-evre', 'dustu', { timeout: 15_000 });
  await expect(sahne).toHaveAttribute('data-evre', 'diz', { timeout: 15_000 });
});

test('2–3 yaşta köprü yok: Hece Oyunu doğrudan trambolinle açılır', async ({ page }) => {
  await kopruyuAc(page, 3);
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'trambolin');
  await expect(page.locator('[data-dal=kopru]')).toHaveCount(0);
});

// Telefonda yatayda (geniş kap) kıyı taşları sol panodaki tepsiye geçer (yan-pano.ts, 23 Kasım): sahne dışındadır ama ekranın
// içinde ve en az 64 px; sahnedeki küçük dinle düğmesi gizlenir (yerine sağ panoda büyüğü). Görünmeyen öğe sayılmaz.
test('sahne ekrana sığar: taşlar, yuvalar ve sehpa sahnenin içinde', async ({ page }) => {
  await kopruyuAc(page);
  await page.locator('[data-dal=kopru]').click();
  await resimSec(page);
  const tasma = await page.evaluate(() => {
    const s = document.querySelector('.hk-sahne')!.getBoundingClientRect();
    const disarida = [...document.querySelectorAll('.hk-tas:not(.hk-tepside),.hk-yuva,.hk-sehpa,.hk-dinle')].filter(e => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1);
    }).length;
    const tepside = [...document.querySelectorAll('.hk-tas.hk-tepside')].map(e => e.getBoundingClientRect());
    const tepsiTasar = tepside.filter(r => r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight || r.height < 64).length;
    return { disarida, tepsiTasar, sayfaKayar: document.documentElement.scrollHeight > innerHeight + 1, altTasar: s.bottom > innerHeight + 1 };
  });
  expect(tasma).toEqual({ disarida: 0, tepsiTasar: 0, sayfaKayar: false, altTasar: false });
});
