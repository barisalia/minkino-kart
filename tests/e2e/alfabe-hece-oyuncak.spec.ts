import { test, expect, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

// Hece Evleri, "Yutan Evler" (alfabe/src/hece-oyuncak.ts). Geliştirme sunucusunda oynatılır:
//   E2E_ADRES=http://localhost:5205/ npx playwright test -c playwright.gelistirme.config.ts tests/e2e/alfabe-hece-oyuncak.spec.ts --project=telefon-yatay
// Ekran modülden doğrudan kurulur: bölüm ve kilit test başına verilir, haritadaki girişe bağlı değildir.
type Ek = { yas?: number; bolum?: string; kayit?: { bolum: string[]; heceler: string[]; sonMelez: string }; ucretsiz?: boolean };
type W = Window & { kilitler: string[]; soylenen: string[]; kapat: () => void };

test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
async function ac(page: Page, ek: Ek = {}) {
  const yas = ek.yas ?? 4;
  await page.addInitScript(([y, k]) => {
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: y }));
    const son = y === 6 ? '' : '-yas-4';
    if (k) { localStorage.setItem('minkino-hece-oyuncak-v1' + son, JSON.stringify(k)); localStorage.setItem('minkino-hece-evleri-v1' + son, JSON.stringify({ biten: ['l', 'k'], son: 'n', tanitildi: true })); }
  }, [yas, ek.kayit] as const);
  await page.goto('alfabe/?test=1');
  await page.locator('#atolye > *').first().waitFor({ state: 'attached', timeout: 30_000 });
  await page.evaluate(async ({ zor, bolum, ucretsiz }) => {
    const w = window as unknown as W; w.kilitler = []; w.soylenen = [];
    const yol = '/alfabe/src/hece-oyuncak.ts', m = await import(/* @vite-ignore */ yol) as { heceOyuncakHazir(): boolean; heceOyuncakKur(...a: unknown[]): () => void };
    if (!m.heceOyuncakHazir()) throw Error('çizim eksik');
    document.body.innerHTML = '<div style="height:52px"></div><section style="height:calc(100dvh - 60px)"></section>';
    const acik = ['n', 't', 'l', 'k'].map(h => 'alfabe/hece-evleri-' + h);
    w.kapat = m.heceOyuncakKur(document.querySelector('section'), (id: string, sonra?: () => void) => { w.soylenen.push(id); if (sonra) setTimeout(sonra, 60); }, {
      zor, bolum, kilitli: (id: string) => !!ucretsiz && !acik.includes(id), kilideBasildi: (id: string) => { w.kilitler.push(id); },
    });
  }, { zor: yas > 4, bolum: ek.bolum, ucretsiz: ek.ucretsiz });
}
const sahne = (page: Page) => page.locator('.ho-sahne');
const evre = (page: Page, e: string | RegExp) => expect(sahne(page)).toHaveAttribute('data-evre', e, { timeout: 30_000 });
const ev = (page: Page, u: string) => page.locator('.ho-ev[data-unlu="' + u + '"]');
const kup = (page: Page, h: string) => page.locator('.ho-kup[data-harf="' + h + '"]:not(.ho-kilitli)');
const vagon = (page: Page, v: string) => page.locator('.ho-sahne > .ho-vagon[data-vagon="' + v + '"]');
const soylenen = (page: Page) => page.evaluate(() => (window as unknown as W).soylenen);
async function surukle(page: Page, a: { x: number; y: number }, b: { x: number; y: number }) {
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 10 }); await page.waitForTimeout(60); await page.mouse.up();
}
const nerede = async (l: ReturnType<Page['locator']>, y = .5) => { const r = (await l.boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height * y }; };
async function yedir(page: Page, h: string, u: string) {
  await evre(page, /^(sec|tak)$/); await page.waitForTimeout(450); // küp yerine otursun
  await surukle(page, await nerede(kup(page, h)), await nerede(ev(page, u), .78)); await evre(page, /^(yiyor|is)$/);
}
/** Dokunarak: önce küp, sonra ev. */
async function dokunarakYedir(page: Page, h: string, u: string) { await evre(page, /^(sec|tak)$/); await kup(page, h).click({ force: true }); await ev(page, u).click({ force: true }); }
async function tak(page: Page, son = 'arka') {
  await evre(page, 'tak'); await page.waitForTimeout(150); const a = await nerede(vagon(page, son)), g = (await vagon(page, son).boundingBox())!.width;
  await surukle(page, a, { x: a.x - g * 1.2, y: a.y }); await evre(page, 'sur');
}
async function ipiCek(page: Page) {
  await evre(page, 'sur'); await page.waitForTimeout(150); const a = await nerede(page.locator('.ho-ip')), g = (await sahne(page).boundingBox())!.width; await surukle(page, a, { x: Math.max(2, a.x - g * .14), y: a.y });
}
/** Son parçanın işi üç dokunuşla da biter. */
async function isiBitir(page: Page) {
  await evre(page, 'is'); for (let i = 0; i < 3 && await sahne(page).getAttribute('data-evre') === 'is'; i++) { await page.locator('.ho-iste').click({ force: true }); await page.waitForTimeout(420); }
}
const disinda = (page: Page) => page.evaluate(() => {
  const s = document.querySelector('.ho-sahne')!.getBoundingClientRect(), kotu: string[] = [];
  for (const e of document.querySelectorAll('.ho-ev,.ho-kup,.ho-dinle,.ho-zip,.ho-ip')) { const r = e.getBoundingClientRect(); if (r.left < s.left - 2 || r.right > s.right + 2 || r.top < s.top - 2 || r.bottom > s.bottom + 2) kotu.push(e.className + ' dışarıda'); if (e.matches('button') && Math.min(r.width, r.height) < (e.matches('.ho-ip') ? 24 : 44)) kotu.push(e.className + ' küçük ' + r.width.toFixed() + 'x' + r.height.toFixed()); }
  return kotu;
});

test('kolay kale: L yedirilir, tren yola çıkar, ev ön yarıyı kapar, K ile kale tamamlanır', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page);
  await evre(page, 'sec'); await expect(page.locator('.ho-ev')).toHaveCount(3); await expect(kup(page, 'l')).toBeVisible();
  await expect(ev(page, 'e').locator('.ho-agiz img')).toHaveCount(1);
  expect(await disinda(page)).toEqual([]);
  // Levhadaki harf levhanın içinde.
  expect(await page.evaluate(() => [...document.querySelectorAll('.ho-ev')].every(e => {
    const g = e.querySelector('.ho-govde')!.getBoundingClientRect(), p = e.querySelector<SVGGElement>('.ho-levha g')!.getBoundingClientRect(); return p.top > g.top + g.height * .415 && p.bottom < g.top + g.height * .535;
  }))).toBe(true);
  await yedir(page, 'l', 'e'); await tak(page);
  await expect(page.locator('.ho-okunur')).toHaveCount(0);
  await ipiCek(page); await evre(page, 'sec'); await expect(kup(page, 'k')).toBeVisible(); await expect(ev(page, 'a').locator('.ho-agiz img')).toHaveCount(0);
  await yedir(page, 'k', 'a'); await expect(sahne(page)).toHaveAttribute('data-is', 'cek', { timeout: 15_000 }); await isiBitir(page);
  await tak(page);
  // Birleşen kalede kesik hattı iki yarıdan da kırpılır, yarımlar üst üste biner.
  expect(await page.evaluate(() => {
    const [a, b] = ['on', 'arka'].map(v => document.querySelector('.ho-sahne > .ho-vagon[data-vagon="' + v + '"] .ho-yuk-resim')!), k = document.querySelector('.ho-sahne')!.getBoundingClientRect().width / 1672;
    return (a.getBoundingClientRect().right - b.getBoundingClientRect().left) / k;
  })).toBeGreaterThan(10);
  await ipiCek(page); await evre(page, 'secim'); await expect(page.locator('.ho-tren')).toHaveCount(2);
  const s = await soylenen(page); expect(s.slice(s.lastIndexOf('ev-k-a')).join(' ')).toBe('ev-k-a ev-l-e cumle-soz-kale good');
  expect(await page.evaluate(() => localStorage.getItem('minkino-hece-oyuncak-v1-yas-4'))).toContain('"kale"');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-hece-evleri-v1-yas-4')!).biten)).toEqual(['l', 'k']);
  expect(hatalar).toEqual([]);
});

test('yanlış ev de bir şey çıkarır: nesne, yardım basamakları, saçma trenle gezme', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page, { bolum: 'kedi' });
  await yedir(page, 'k', 'i'); await evre(page, 'tak'); await expect(page.locator('.ho-yuk-resim')).toHaveCount(2); expect(await soylenen(page)).toContain('pano-ad-kiraz');
  // Kiraz eve geri verilir, küp döner.
  await page.locator('button.ho-yuk-resim').click({ force: true }); await evre(page, 'sec'); await expect(kup(page, 'k')).toBeVisible();
  await dokunarakYedir(page, 'k', 'a'); await evre(page, 'tak'); await expect(ev(page, 'e')).toHaveClass(/ho-salla/); expect(await soylenen(page)).toContain('ev-ipucu');
  // Kale önlü kediyle de gezilir; dönünce küp yeniden gelir.
  await tak(page); await ipiCek(page); await evre(page, 'sec'); await expect(kup(page, 'k')).toBeVisible();
  await yedir(page, 'k', 'i'); await evre(page, 'tak'); await expect(ev(page, 'e').locator('.ho-agiz img')).toHaveCount(1);
  expect(hatalar).toEqual([]);
});

test('boş hecede ev geğirir, küp vagonuna döner', async ({ page }) => {
  await ac(page, { bolum: 'kuzu' }); await yedir(page, 'z', 'a'); await evre(page, 'sec');
  await expect(vagon(page, 'arka').locator('.ho-kup')).toHaveCount(1); await expect(page.locator('.ho-yuk-resim')).toHaveCount(0);
});

test('zor gemi: yerdeki küpler ters dizilince Mige okunur, tren geri gider, sonra doğrusu kurulur', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page, { yas: 6, bolum: 'gemi' }); await evre(page, 'sec'); expect(await disinda(page)).toEqual([]);
  const birak = async (h: string, v: string) => { await evre(page, 'sec'); await page.waitForTimeout(450); await surukle(page, await nerede(kup(page, h)), await nerede(vagon(page, v), .1)); await expect(vagon(page, v).locator('.ho-kup')).toHaveCount(1); };
  await birak('m', 'on'); await yedir(page, 'm', 'i'); await evre(page, 'sec'); await birak('g', 'arka'); await yedir(page, 'g', 'e'); await isiBitir(page);
  await tak(page); expect(await soylenen(page)).toContain('kopru-ters-mige'); await ipiCek(page); await evre(page, 'sec');
  await birak('g', 'on'); await yedir(page, 'g', 'e'); await evre(page, 'sec'); await birak('m', 'arka'); await yedir(page, 'm', 'i'); await isiBitir(page);
  await tak(page); expect(await soylenen(page)).toContain('08-label'); expect(hatalar).toEqual([]);
});

test('ücretsiz çocuk: kilitli tren ve küp kilidi çağırır, Karışık Sokakta kale kurulur', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page, { kayit: { bolum: ['kale'], heceler: [], sonMelez: '' }, ucretsiz: true });
  await evre(page, 'secim'); await page.locator('.ho-tren[data-kilitli]').click(); expect(await page.evaluate(() => (window as unknown as W).kilitler.length)).toBe(1); await evre(page, 'secim');
  await page.locator('.ho-tren-sokak').click(); await evre(page, 'sec'); await expect(page.locator('.ho-ev')).toHaveCount(4); expect(await disinda(page)).toEqual([]);
  await page.locator('.ho-kilitli').click({ force: true }); expect(await page.evaluate(() => (window as unknown as W).kilitler.length)).toBe(2);
  await yedir(page, 'k', 'a'); await yedir(page, 'l', 'e'); await tak(page); expect(await soylenen(page)).toContain('cumle-soz-kale');
  // Konuk vagonunda hece yazısı yok.
  await expect(vagon(page, 'konuk').locator('.ho-hece')).toHaveCount(0);
  await ipiCek(page); await evre(page, 'secim'); expect(await page.evaluate(() => localStorage.getItem('minkino-hece-oyuncak-v1-yas-4'))).toContain('kale');
  // Kapanınca geriye iş kalmaz.
  await page.evaluate(() => (window as unknown as W).kapat()); await expect(sahne(page)).toHaveCount(0); await page.waitForTimeout(600); expect(hatalar).toEqual([]);
});

test('hareket azaltılınca da zor balina üç parçayla biter', async ({ page }) => {
  const hatalar = hataTopla(page); await page.emulateMedia({ reducedMotion: 'reduce' }); await ac(page, { yas: 6, bolum: 'balina' });
  await yedir(page, 'b', 'a'); await yedir(page, 'l', 'i'); await yedir(page, 'n', 'a'); await isiBitir(page); await tak(page);
  expect((await soylenen(page)).slice(-4).join(' ')).toBe('ev-b-a ev-l-i ev-n-a aile-66-2');
  await page.screenshot({ path: test.info().outputPath('balina.png') });
  await ipiCek(page); await expect(sahne(page)).not.toHaveAttribute('data-bolum', 'balina', { timeout: 20_000 }); expect(hatalar).toEqual([]);
});
