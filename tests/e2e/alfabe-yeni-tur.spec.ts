import { test, expect, type Page } from '@playwright/test';

// Yeni tur (TURKCE-PLAN.md D): biten harfe dönülünce Ceren yeni turu açar; Keşfet / Ses Balonları başka iki sözcükle,
// Mıknatıslar başka sözcükle (alfabe/src/main.ts → yeniTurGiris, ders-sozcukleri.ts, miknatis-ikinci.ts).
test.use({ viewport: { width: 1024, height: 768 } });

async function kur(page: Page, kayit: object, tur: object = {}) {
  await page.addInitScript(([kayit, tur]) => {
    (window as unknown as { calinan: string[] }).calinan = [];
    const oynat = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { (window as unknown as { calinan: string[] }).calinan.push(this.src); return oynat.call(this); };
    const ab = Response.prototype.arrayBuffer;
    Response.prototype.arrayBuffer = function () { (window as unknown as { calinan: string[] }).calinan.push(this.url); return ab.call(this); };
    if (sessionStorage.getItem('yeni-tur')) return;
    sessionStorage.setItem('yeni-tur', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify(kayit));
    localStorage.setItem('minkino-ikinci-tur-v1', JSON.stringify(tur));
  }, [kayit, tur] as const);
}
const calindi = (page: Page, ad: string) => page.evaluate((ad) => (window as unknown as { calinan: string[] }).calinan.some((u) => u.includes(ad)), ad);

test('biten harfe dönünce Ceren yeni turu açar; yeni sözcükler örnek sözcükten başka; Başla dersi açar', async ({ page }) => {
  await kur(page, { akisSurumu: 2, biten: ['01'], bekleyen: [], son: '01', adimlar: {} }, { boya: {}, bul: {}, kesfet: { '01': 1 }, miknatis: {} });
  await page.goto('./alfabe/');
  await page.locator('.hr-tas[data-id="01"]').click();
  const giris = page.locator('.yt-giris');
  await expect(giris).toBeVisible();
  await expect(page.locator('.yt-rozet')).toHaveText('Yeni tur');
  const sozcukler = await page.locator('.yt-sozcukler b').allTextContents();
  expect(sozcukler).toHaveLength(2);
  expect(sozcukler).not.toContain('Armut');
  await expect.poll(() => calindi(page, 'tur2-giris-'), { timeout: 15_000 }).toBe(true);
  await page.locator('.yt-basla').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-adim', '5');
  await expect(giris).toHaveCount(0);
  // Ses Balonları / Keşfet aynı yeni sözcüklerle
  const ekrandaki = await page.locator('.sb-balon, .hf-kart').evaluateAll((l) => l.map((e) => e.getAttribute('aria-label') ?? e.textContent ?? ''));
  for (const s of sozcukler) expect(ekrandaki.join(' ').toLocaleLowerCase('tr')).toContain(s.toLocaleLowerCase('tr'));
});

test('bitmemiş harfte ve yarım derste yeni tur girişi yok', async ({ page }) => {
  await kur(page, { akisSurumu: 2, biten: ['01'], bekleyen: [], son: '17', adimlar: { '17': 0 } });
  await page.goto('./alfabe/');
  await page.locator('.hr-tas[data-id="17"]').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'ders');
  await expect(page.locator('.yt-giris')).toHaveCount(0);
});

test('Mıknatıslar yeni turda başka sözcük: A için "arı", Ceren yeni kaydı söyler', async ({ page }) => {
  await kur(page, { akisSurumu: 2, biten: ['01'], bekleyen: [], son: '01', adimlar: { '01': 4 } }, { boya: {}, bul: {}, kesfet: {}, miknatis: { '01': 1 } });
  await page.goto('./alfabe/');
  await page.locator('.hr-tas[data-id="01"]').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-adim', '4');
  await expect(page.locator('.mik-kelime')).toHaveText('arı');
  await expect.poll(() => calindi(page, 'mik-hedef-2-01'), { timeout: 15_000 }).toBe(true);
});
