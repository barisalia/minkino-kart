import { test, expect, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

// Harf Kurabiyesi, "Ne yazarsan Zıpzıp o olur" (alfabe/src/harf-firini.ts). Geliştirme sunucusunda oynatılır:
//   E2E_ADRES=http://localhost:5205/ npx playwright test -c playwright.gelistirme.config.ts tests/e2e/alfabe-harf-firini.spec.ts --project=telefon-yatay
// Ekran modülden doğrudan kurulur; bölüm test başına verilir (0–5; 6–11 aynı bölümler, eşyanın öbür yeri).
type W = Window & { soylenen: string[]; kapat: () => void; kur: (zor: boolean, bolum?: number) => void };
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
async function ac(page: Page, zor: boolean, bolum?: number, kayit?: unknown) {
  await page.addInitScript(k => {
    // Kod sunucusu yeniden açılırsa sayfa kendini yenilemesin.
    (window as unknown as { WebSocket: unknown }).WebSocket = class { addEventListener() { /* */ } send() { /* */ } close() { /* */ } };
    if (k) localStorage.setItem('minkino-kurabiye-v2', JSON.stringify(k));
  }, kayit);
  await page.goto('alfabe/?test=1'); await expect(page.locator('#atolye > *').first()).toBeVisible({ timeout: 40_000 });
  await page.evaluate(async ([zor, bolum]) => {
    const w = window as unknown as W, yol = '/alfabe/src/harf-firini.ts';
    const m = await import(/* @vite-ignore */ yol) as { harfFiriniHazir(): boolean; harfFiriniKur(...a: unknown[]): () => void };
    if (!m.harfFiriniHazir()) throw Error('çizim eksik');
    w.soylenen = []; document.body.innerHTML = '<div style="height:52px"></div><section style="height:calc(100dvh - 60px)"></section>';
    w.kur = (z, b) => { w.kapat?.(); w.kapat = m.harfFiriniKur(document.querySelector('section'), (id: string, sonra?: () => void) => { w.soylenen.push(id); if (sonra) setTimeout(sonra, 60); }, z, b); };
    w.kur(zor, bolum);
  }, [zor, bolum] as const);
}
const sahne = (page: Page) => page.locator('.zf-sahne');
const evre = (page: Page, e: string | RegExp) => expect(sahne(page)).toHaveAttribute('data-evre', e, { timeout: 25_000 });
const soylenen = (page: Page) => page.evaluate(() => (window as unknown as W).soylenen);
const kayit = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('minkino-kurabiye-v2') ?? '{}') as { bolum: number; gorulen: string[] });
async function orta(page: Page, s: string) { const r = (await page.locator(s).first().boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }
async function surukle(page: Page, a: { x: number; y: number }, b: { x: number; y: number }, steps = 12) { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps }); await page.mouse.up(); }

async function harfYap(page: Page, h: string) {
  await evre(page, 'sec'); await page.waitForTimeout(650); await surukle(page, await orta(page, '.zf-top[data-harf="' + h + '"]'), await orta(page, '.zf-tepsi'));
  await evre(page, 'ciz'); await page.waitForTimeout(550);
  const yollar = await page.evaluate(() => [...document.querySelectorAll<SVGPathElement>('.zf-kilavuz')].map(y => { const m = y.getScreenCTM()!, u = y.getTotalLength(); return Array.from({ length: 30 }, (_, i) => { const q = y.getPointAtLength(u * i / 29).matrixTransform(m); return [q.x, q.y]; }); }));
  for (const y of yollar) { await page.mouse.move(y[0][0], y[0][1]); await page.mouse.down(); for (const q of y) await page.mouse.move(q[0], q[1], { steps: 2 }); await page.mouse.up(); }
}
async function pisir(page: Page, cig = false) {
  await evre(page, /^(firina|sec)$/); await page.waitForTimeout(350); await surukle(page, await orta(page, '.zf-tepsi'), await orta(page, '.zf-firin')); await evre(page, 'pisiyor');
  if (cig) await page.waitForTimeout(900); else await expect(page.locator('.zf-pisti')).toHaveCount(1, { timeout: 9000 });
  await page.locator('.zf-firin').click({ force: true }); await evre(page, 'yedir'); await page.waitForTimeout(520); await surukle(page, await orta(page, '.zf-tepsi'), await orta(page, '.zf-zipzip'));
}
/** Dönüşen Zıpzıp'a dokuna dokuna oynar. */
async function dokunarakOyna(page: Page) {
  await evre(page, 'oyna');
  for (let i = 0; i < 8 && await sahne(page).getAttribute('data-evre') === 'oyna'; i++) { await page.locator('.zf-zipzip').evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(1500); }
}
const disinda = (page: Page) => page.evaluate(() => {
  const s = document.querySelector('.zf-sahne')!.getBoundingClientRect(), kotu: string[] = [];
  for (const e of document.querySelectorAll('.zf-tepsi:not(.zf-gizli),.zf-top,.zf-secim,.zf-firin,.zf-zipzip .zf-poz,.zf-dinle,.zf-lamba,.zf-esya')) {
    const r = e.getBoundingClientRect(), poz = e.matches('.zf-poz');
    if (r.left < s.left - 2 || r.right > s.right + 2 || r.top < s.top - 2 || !poz && r.bottom > s.bottom + 2) kotu.push(e.className + ' dışarıda');
    if (e.matches('button:not(:disabled)') && Math.min(r.width, r.height) < 44) kotu.push(e.className + ' küçük ' + Math.round(r.width));
  }
  const kutu = [...document.querySelectorAll('.zf-top,.zf-secim,.zf-tepsi:not(.zf-gizli),.zf-fener')].map(e => [e.className, e.getBoundingClientRect()] as const);
  kutu.forEach(([a, p], i) => kutu.slice(i + 1).forEach(([b, q]) => { if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 6 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6) kotu.push(a + ' ile ' + b + ' üst üste'); }));
  return kotu;
});

test('on iki bölüm, eşyanın iki yerinde de taşmadan ve üst üste binmeden açılır', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page, false, 0);
  for (const zor of [false, true]) for (let b = 0; b < 12; b++) {
    await page.evaluate(([z, n]) => (window as unknown as W).kur(z as boolean, n as number), [zor, b]);
    await evre(page, /^(sec|tepsi)$/); await page.waitForTimeout(1000);
    await expect(sahne(page)).toHaveAttribute('data-bolum', (zor ? 'zor-' : 'kolay-') + (b % 6 + 1));
    expect(await disinda(page), (zor ? 'zor ' : 'kolay ') + b).toEqual([]);
  }
  expect(hatalar).toEqual([]);
});

test('karanlık: KUM işe yaramaz ama oynanır, MUM önde kocaman görünür, lambayı buldurur; ok kalır', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page, false, 0);
  await harfYap(page, 'K'); await pisir(page); await dokunarakOyna(page); await expect(page.locator('.zf-ileri')).toHaveCount(0);
  await harfYap(page, 'M'); await pisir(page); await evre(page, 'donustu'); await page.waitForTimeout(600);
  const pay = await page.evaluate(() => { const g = (s: string) => document.querySelector(s)!.getBoundingClientRect(); return g('.zf-poz').width / g('.zf-sahne').width; });
  expect(pay).toBeGreaterThan(.5); await expect(page.locator('.zf-zipzip')).toHaveCSS('z-index', '9');
  await evre(page, 'oyna'); await page.waitForTimeout(600); const z = await orta(page, '.zf-poz'), l = await orta(page, '.zf-lamba');
  await surukle(page, { x: z.x, y: z.y }, { x: l.x, y: z.y }, 20); await expect(page.locator('.zf-goruldu')).toHaveCount(1);
  // Zıpzıp lambanın yanında durur, lamba yüzüne binmez.
  expect((await orta(page, '.zf-poz')).x - l.x).toBeGreaterThan((await sahne(page).boundingBox())!.width * .12);
  await page.locator('.zf-lamba').click({ force: true }); await evre(page, 'son'); await expect(page.locator('.zf-ileri')).toHaveCount(1);
  expect(await soylenen(page)).toEqual(expect.arrayContaining(['bul3-z-kova', 'cumle-soz-kum', 'pano-ad-mum', 'mik-birlesti-2-16']));
  expect(await kayit(page)).toEqual({ bolum: 1, gorulen: ['KUM', 'MUM'] });
  await evre(page, 'sec'); await page.locator('.zf-ileri').click(); await evre(page, 'sec'); await expect(sahne(page)).toHaveAttribute('data-bolum', 'kolay-2'); expect(hatalar).toEqual([]);
});

test('zor 3: P yapılır, LİP hıçkırtır, dizme yeniden gelir, PİL feneri yakar', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page, true, 2);
  const diz = async (s: string) => { await evre(page, 'diz'); await page.waitForTimeout(700); for (let i = 0; i < 3; i++) { const g = (await page.locator('.zf-goz').nth(i).boundingBox())!; await surukle(page, await orta(page, '.zf-top[data-harf="' + s[i] + '"]'), { x: g.x + g.width / 2, y: g.y + g.height / 2 }); await page.waitForTimeout(250); } };
  await harfYap(page, 'P'); await evre(page, 'diz');
  // Hangi sözcüğü dizeceğini duyar.
  await expect.poll(() => soylenen(page)).toContain('kutu-ad-pil');
  await diz('LİP'); await pisir(page); await evre(page, 'hicki');
  await diz('PİL'); await pisir(page); await dokunarakOyna(page); await expect(page.locator('.zf-fener.zf-yandi')).toHaveCount(1); await evre(page, 'son');
  expect(await kayit(page)).toEqual({ bolum: 3, gorulen: ['PİL'] }); expect(hatalar).toEqual([]);
});

test('çiğ kurabiye küçücük dönüştürür ve yalnız yeniden pişer; kayıt kaldığı bölümden açar', async ({ page }) => {
  const hatalar = hataTopla(page); await ac(page, false, undefined, { bolum: 4, gorulen: ['MUM'] });
  await evre(page, 'sec'); await expect(sahne(page)).toHaveAttribute('data-bolum', 'kolay-5');
  await harfYap(page, 'Z'); await pisir(page, true); await evre(page, 'cig'); await evre(page, 'firina');
  await pisir(page); await dokunarakOyna(page); await evre(page, 'son'); await expect(page.locator('.zf-duru')).toHaveAttribute('data-poz', 'gul');
  expect(await kayit(page)).toEqual({ bolum: 5, gorulen: ['MUM', 'MUZ'] });
  await page.evaluate(() => (window as unknown as W).kapat()); await page.waitForTimeout(500); expect(hatalar).toEqual([]);
});
