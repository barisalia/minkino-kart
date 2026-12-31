import { expect, test, type Page } from '@playwright/test';
import { gercekAc, gorunur, izle } from './sef-el';
/* Hata yapan çocuk: erken ya da geç alır, istenmeyeni koyar. Seçimi gerçekleşir, yemek yine sofraya gider, yıldız düşer. */
test.setTimeout(200_000);
const SON = '.tepsi-yeni,.atolye-son,.be-yine';

async function ac(page: Page, raf: number, ad: string) {
  await gercekAc(page);
  if (raf) await page.locator('.tarif-raf-oku').click();
  await page.locator(`button[aria-label^="${ad}" i]`).first().click();
}
const kadar = (page: Page, secici: string) => izle(page, () => gorunur(page, secici));
/** Kalan adımlar el izlenerek biter; tabelada en az bir, en çok iki yıldız yanar. */
async function dusukYildiz(page: Page) {
  await kadar(page, SON);
  const kac = await page.locator('.sef-yildizlar,.tepsi-yildizlar').first().locator('i[data-dolu=true]').count();
  expect(kac).toBeGreaterThan(0); expect(kac).toBeLessThan(3);
}

test('Mücverin kabağı sıkılmadan kâseye konabilir', async ({ page }) => {
  await ac(page, 0, 'Fırın Mücver');
  await kadar(page, '.mv-sik');
  const suluk = () => page.evaluate(() => { for (const k of Object.keys(localStorage)) { const m = localStorage.getItem(k)!.match(/"sikma":(\d+)/); if (m && k.includes('mucver')) return Number(m[1]); } return -1; });
  await page.locator('.mv-harc-kase').click();
  await expect(page.locator('[data-ekle="1"]')).toBeVisible();
  expect(await suluk()).toBeLessThan(55);
  // İlk siparişte de sulu mücver üç yıldız almaz.
  await dusukYildiz(page);
});

const hatalar: [string, number, string, (p: Page) => Promise<void>][] = [
  ['Taneli istenen çorba ezilir', 0, 'Sebze çorbası', async p => {
    await expect(p.locator('[data-istenen-kivam=taneli]')).toBeVisible();
    await kadar(p, '.corba-blender');
    await p.locator('.corba-blender').click();
    await expect(p.locator('[data-ez]')).toHaveCount(2);
    await p.waitForTimeout(600); await p.locator('.corba-blender').click();
    await expect(p.locator('[data-ez]')).toHaveCount(1);
  }],
  ['Makarna suyu yeni kaynarken süzülür', 0, 'Fiyonk Makarna', async p => {
    await kadar(p, '.mp-kepce');
    await p.locator('.mp-kepce').click();
    await expect(p.locator('.mp-suzgec-ici img')).toHaveCount(1);
    await expect(p.locator('.mp-suzgec-ici img').first()).toHaveAttribute('src', /sert/);
  }],
  ['Pizza pişmeden fırından çıkar', 0, 'Mini Pizza', async p => {
    await kadar(p, '.firin-oyunu[data-asama=pisiyor]');
    await p.locator('.pz-tepsi').click();
    await expect(p.locator('.firin-oyunu')).toHaveAttribute('data-asama', 'servis');
    await expect(p.locator('.firin-oyunu')).toHaveAttribute('data-kivam', 'erken');
  }],
  ['Krep çiğken çevrilir, istenmeyen meyve konur', 0, 'Meyveli Krep', async p => {
    // El altın rengi bekler; çocuk beklemez, spatulaya erkenden basar.
    const erken = p.locator('[data-krep-isisi=erken] .kr-arac').click({ timeout: 90_000 });
    await kadar(p, '[data-krep-at]'); await erken;
    await expect(p.locator('.krep-oyunu')).toHaveAttribute('data-krep-isisi', 'erken');
    await kadar(p, '[data-krep-meyve]');
    await p.locator('[data-krep-meyve=kivi]').click();
    await expect(p.locator('.kr-parca')).toHaveCount(1);
  }],
  ['Mücver istenmeyen eşlikçiyle sunulur', 0, 'Fırın Mücver', async p => {
    await kadar(p, '.mv-eldiven');
    await p.locator('.mv-eldiven').click();
    await kadar(p, '[data-sus]');
    const yol = p.locator('.mv-fis img').last();
    const istenen = (await yol.getAttribute('src'))!.match(/([a-z-]+)[^/]*\.webp/)![1];
    await p.locator(`[data-sus]:not([data-sus="${istenen}"])`).first().click();
  }],
  ['Şiş yanlış diziliş, çiğ yüz ve yanlış sosla gider', 0, 'Renkli Şişler', async p => {
    await kadar(p, '.sk-sebze');
    await p.locator('.sk-sebze').last().click();
    await expect(p.locator('.sk-tut .sk-dilim')).toHaveCount(1);
    await kadar(p, '.sk-mangal-sis[data-ateste=true]');
    await p.locator('.sk-mangal-sis').click(); await p.waitForTimeout(300); await p.locator('.sk-mangal-sis').click();
    await expect(p.locator('.sk-sos-kabi').first()).toBeVisible();
    await expect(p.locator('.sk-sos-sis .sk-dilim').first()).toHaveAttribute('src', /taze/);
  }],
  ['Şiş hiç çevrilmeden maşayla alınır', 0, 'Renkli Şişler', async p => {
    await kadar(p, '.sk-mangal-sis[data-ateste=true]');
    await p.locator('.sk-masa').click();
    await expect(p.locator('.sk-sos-kabi').first()).toBeVisible();
    await expect(p.locator('.sk-sos-sis .sk-dilim').first()).toHaveAttribute('src', /taze/);
    await kadar(p, '.sk-tabak-sec');
    for (const src of await p.locator('.sk-son-sis .sk-dilim').evaluateAll(l => l.map(e => e.getAttribute('src')))) expect(src).toMatch(/-taze-(yogurt|domates|feslegen)/);
  }],
  ['Menemene mantar girer, sahan hemen alınır', 1, 'Menemen', async p => {
    await p.locator('.mn-sebze[data-tur=mantar]').click();
    await kadar(p, '.mn-buyuk-sahan[data-kivam]');
    await p.waitForTimeout(600); await p.locator('.mn-buyuk-sahan').click();
    await expect(p.locator('.mn-servis')).toBeVisible();
  }],
  ['Omlete zeytin girer, yumuşakken katlanır', 1, 'Omlet', async p => {
    await kadar(p, '.om-malzeme');
    await p.locator('.om-malzeme[data-ic=zeytin]').click();
    await expect(p.locator('.om-tava-ici .om-ic')).toHaveCount(2);
    await kadar(p, '.om-katla');
    await p.locator('.om-katla').click();
    await expect(p.locator('.om-porsiyon')).toBeVisible();
  }],
  ['Tosta salatalık girer, kapak hemen kaldırılır', 1, 'Sıcak Tost', async p => {
    await kadar(p, '.tost-mal');
    await p.locator('.tost-mal[data-tur=salatalik]').click();
    await expect(p.locator('.tost-kat')).toHaveCount(1);
    await kadar(p, '.tost-pres[data-kapali=true]');
    await p.locator('.tost-pres').click();
    await expect(p.locator('.tost-tezgahi')).toHaveAttribute('data-evre', 'sun');
  }],
  ['Mantı erken süzülür, öbür sos dökülür', 1, 'Mantı', async p => {
    await kadar(p, '.manti-suz-vakti');
    await expect(p.locator('.manti-suda').first()).toHaveAttribute('src', /kapali-cig/);
    await p.locator('.manti-suz-vakti').click();
    await expect(p.locator('.manti-suzulmus')).toHaveCount(3);
    await expect(p.locator('.manti-suzulmus img').first()).toHaveAttribute('src', /kapali-cig/);
    await kadar(p, '[data-sos-sec]');
    await p.locator('[data-sos-sec=domates]').click();
    await expect(p.locator('.manti-lokma[data-sos=domates]>img:first-child').first()).toHaveAttribute('src', /kapali-cig/);
  }],
  ['Kumpir istenmeyen malzemeyle, eksik servis edilir', 1, 'Kumpir', async p => {
    await kadar(p, '.kp-malzeme');
    await p.locator('.kp-malzeme[data-malzeme=koz-biber]').click();
    await expect(p.locator('.kp-ust .kumpir-ic')).toHaveCount(2);
    await p.waitForTimeout(700); await p.locator('.kp-ust').click();
  }],
  ['Tavuk tavada unutulup fazla kızarır', 1, 'Tavada Tavuk', async p => {
    await kadar(p, '.tv-mutfak[data-adet="4"]');
    await expect(p.locator('.tv-mutfak')).toHaveAttribute('data-puan', '2', { timeout: 20_000 });
    await expect(p.locator('.tv-fileto img').first()).toHaveAttribute('src', /fazla/);
  }],
];
for (const [ad, raf, tarif, hata] of hatalar) test(ad + '; yemek sofraya gider, yıldız düşer', async ({ page }) => {
  const cokme: string[] = []; page.on('pageerror', e => cokme.push(e.message));
  await ac(page, raf, tarif);
  await hata(page);
  await dusukYildiz(page);
  // Çiğ yemekte konuğun kaydı beğenmedi yüzüne geçer (o çizimi olan konuklarda).
  if (/^(Pizza|Mantı|Şiş)/.test(ad)) {
    const yuz = page.locator('.tepsi-alici img.misafir');
    if (/^(mino|lokum|dede|kino)$/.test(await yuz.getAttribute('data-misafir') ?? '')) await expect(yuz).toHaveAttribute('src', /-begenmedi/);
  }
  expect(cokme).toEqual([]);
});
