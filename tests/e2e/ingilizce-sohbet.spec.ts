// Karakterlerle sohbet (ingilizce/src/ekranlar/sohbet.ts): ana ekranda Polly, Mino, Zıpzıp, Lokum, Kino ya da Ceren
// Öğretmen'e dokununca açılır; ilk gelişte tanışma (dört tur, resimli cevaplar). 25 Kasım 2026 (dost karakterler): her
// gelişte sıradaki bölüm açılır (tanışma → oyun → hediye); karakter "sevdiğin" cevabı hatırlar, dostluk kalbi dolar.
import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

const tik = { force: true, timeout: 4000 } as const;

async function anaEkran(page: Page) {
  await page.goto('./ingilizce/?test=1');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4 })); });
  await page.goto('./ingilizce/?test=1');
  // ağaç evi girişi kaldırıldı (Barış, 23 Kasım)
  await expect(page.locator('.ing-ae-giris')).toHaveCount(0);
  await expect(page.locator('[data-nesne="polly"]')).toBeVisible();
}

/** Sohbeti baştan sona oynar: her turda tur numarası ve cevap kartları gelince bir kart seçer; soruları döner */
async function sohbetOyna(page: Page, karakter: string): Promise<string[]> {
  await page.locator(`[data-nesne="${karakter}"]`).click(tik);
  const ortu = page.locator(`.ing-shb[data-karakter="${karakter}"]`);
  await expect(ortu).toBeVisible();
  const sorular: string[] = [];
  for (let i = 0; i < 4; i++) {
    await expect(ortu).toHaveAttribute('data-tur', String(i), { timeout: 10000 });
    await expect(ortu).toHaveAttribute('data-bekliyor', '1', { timeout: 10000 });
    const kartlar = page.locator('.ing-shb-kart:not(.ing-shb-cekil)');
    await expect(kartlar).toHaveCount(i < 3 ? 3 : 2);
    sorular.push(await page.locator('.ing-shb-balon strong').innerText());
    // dokunma hedefi en az 64 px; kart giriş hareketi bitince ölçülür
    await expect(kartlar.first()).toBeInViewport({ ratio: 0.95 });
    // panel küçükten büyüyerek açılır: ölçü, açılış bitince (yüklü bilgisayarda gecikebilir)
    await expect.poll(async () => { const k = (await kartlar.first().boundingBox())!; return Math.min(k.width, k.height); }, { timeout: 5000 }).toBeGreaterThanOrEqual(64);
    await (i === 3 ? page.locator('.ing-shb-kart[data-cevap="yes"]') : kartlar.last()).click(tik);
  }
  // veda (test kipinde çok kısa) ve kapanış
  await expect(page.locator('.ing-shb')).toHaveCount(0, { timeout: 10000 });
  return sorular;
}

for (const karakter of ['polly', 'mino', 'zipzip', 'lokum', 'kino', 'ceren']) {
  test(`${karakter} ile sohbet: dört tur, her turda üç (sonda iki) resimli cevap; sonunda veda edip kapanır`, async ({ page }) => {
    const hatalar = hataTopla(page);
    await anaEkran(page);
    const sorular = await sohbetOyna(page, karakter);
    expect(new Set(sorular).size).toBe(4);
    // sohbet bitince sınıf yerinde, derse başlanabilir
    await expect(page.locator('[data-nesne="minder"]')).toBeVisible();
    expect(hatalar).toEqual([]);
  });
}

test('dost: Mino ile üç geliş; tanışma (sevdiği meyve saklanır), oyun (hatırlar, yanlışta yeniden dener), hediye (kutudan muz çıkar); kalp dolar', async ({ page }) => {
  test.setTimeout(90000);
  const hatalar = hataTopla(page);
  await anaEkran(page);
  const ortu = page.locator('.ing-shb[data-karakter="mino"]');
  // 1. geliş: tanışma; ilk tur "sevdiğin meyve" sorusu, çocuk muzu seçer
  await page.locator('[data-nesne="mino"]').click(tik);
  await expect(ortu).toHaveAttribute('data-bolum', 'tanisma');
  for (let i = 0; i < 4; i++) {
    await expect(ortu).toHaveAttribute('data-tur', String(i), { timeout: 10000 });
    await expect(ortu).toHaveAttribute('data-bekliyor', '1', { timeout: 10000 });
    if (i === 0) await expect(page.locator('.ing-shb-kart[data-cevap="banana"]')).toBeVisible();
    await page.locator(i === 0 ? '.ing-shb-kart[data-cevap="banana"]' : i === 3 ? '.ing-shb-kart[data-cevap="yes"]' : '.ing-shb-kart:not(.ing-shb-cekil)').last().click(tik);
  }
  await expect(page.locator('.ing-shb')).toHaveCount(0, { timeout: 10000 });
  const kayit = () => page.evaluate(() => JSON.parse(localStorage.getItem('minkino-ingilizce-dost-v1') ?? '{}').mino);
  expect(await kayit()).toMatchObject({ gelis: 1, kalp: 1, secim: 'banana' });

  // 2. geliş: oyun; Mino muzu hatırlar, üç bilmece; her birinde önce yanlış kart (yeniden dener), sonra doğru
  await page.locator('[data-nesne="mino"]').click(tik);
  await expect(ortu).toHaveAttribute('data-bolum', 'oyun');
  await expect(ortu).toHaveAttribute('data-hatira', 'banana');
  for (let i = 0; i < 3; i++) {
    await expect(ortu).toHaveAttribute('data-tur', String(i), { timeout: 10000 });
    await expect(ortu).toHaveAttribute('data-bekliyor', '1', { timeout: 10000 });
    const hedef = (await ortu.getAttribute('data-hedef'))!;
    await expect(page.locator('.ing-shb-kart')).toHaveCount(3);
    await page.locator(`.ing-shb-kart:not([data-cevap="${hedef}"])`).first().click(tik);
    await expect(page.locator('.ing-shb-kart.ing-shb-degil')).toHaveCount(1);
    await expect(ortu).toHaveAttribute('data-tur', String(i));
    await page.locator(`.ing-shb-kart[data-cevap="${hedef}"]`).click(tik);
  }
  await expect(page.locator('.ing-shb')).toHaveCount(0, { timeout: 10000 });
  expect(await kayit()).toMatchObject({ gelis: 2, kalp: 2, secim: 'banana' });

  // 3. geliş: hediye; kutu açılır, içinden muz çıkar; kalp dolar ("We are best friends!")
  await page.locator('[data-nesne="mino"]').click(tik);
  await expect(ortu).toHaveAttribute('data-bolum', 'hediye');
  await expect(ortu).toHaveAttribute('data-bekliyor', '1', { timeout: 10000 });
  const kutu = page.locator('.ing-shb-hediye');
  await expect(kutu.locator('.ing-resim[data-kelime="banana"]')).toHaveCount(1);
  // kalp hediyeden önce iki dilim; test kipinde hediye anında açılıp sohbet kapanır, dolan kalp kayıttan okunur
  await expect(page.locator('.ing-shb-kalp')).toHaveAttribute('data-dolu', '2');
  await kutu.click(tik);
  await expect(page.locator('.ing-shb')).toHaveCount(0, { timeout: 10000 });
  expect(await kayit()).toMatchObject({ gelis: 3, kalp: 3, secim: 'banana', hediye: true });

  // 4. geliş yine tanışma (bölüm üst üste tekrar etmez, sırayla döner); hatıra yerinde
  await page.locator('[data-nesne="mino"]').click(tik);
  await expect(ortu).toHaveAttribute('data-bolum', 'tanisma');
  await expect(ortu).toHaveAttribute('data-hatira', 'banana');
  expect(hatalar).toEqual([]);
});

test('sohbet: kapat düğmesi, dışarı dokunuş ve çift dokunuş', async ({ page }) => {
  const hatalar = hataTopla(page);
  await anaEkran(page);
  await page.locator('[data-nesne="polly"]').click(tik);
  await expect(page.locator('.ing-shb')).toBeVisible();
  await page.locator('.ing-shb-kapat').click(tik);
  await expect(page.locator('.ing-shb')).toHaveCount(0);
  await page.locator('[data-nesne="mino"]').click(tik);
  await expect(page.locator('.ing-shb')).toBeVisible();
  // dik ekranda uygulama ortada bir bant: köşe, ekranın değil uygulamanın köşesi
  const kutu = (await page.locator('.ing-shb').boundingBox())!;
  await page.mouse.click(kutu.x + 5, kutu.y + kutu.height - 5);
  await expect(page.locator('.ing-shb')).toHaveCount(0);
  // çift dokunuş tek sohbet açar
  await page.locator('[data-nesne="zipzip"]').dblclick({ force: true });
  await expect(page.locator('.ing-shb')).toHaveCount(1);
  await page.waitForTimeout(600);
  await expect(page.locator('.ing-shb')).toHaveCount(1);
  expect(hatalar).toEqual([]);
});
