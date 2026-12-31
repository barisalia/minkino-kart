/**
 * Dijital Etkinlik Kitabı (yaş rafı, kitaplar, sayfalar). Geliştirme sunucusuna karşı:
 * npx playwright test -c playwright.gelistirme.config.ts tests/e2e/etkinlik-kitabi.spec.ts --project=ipad-yatay --project=telefon-yatay --workers=1
 */
import { expect, test, type Page } from '@playwright/test';
import { oyuncu } from './etkinlik-oyuncu.mjs';

type N = [number, number];
/** İleri düğmesi nefes alır, hiç durmaz: ortasına parmakla basılır. */
async function ileriBas(page: Page): Promise<void> { await expect(page.locator('#ileri')).toBeVisible(); await page.waitForTimeout(600); const d = (await page.locator('#ileri').boundingBox())!; await page.mouse.click(d.x + d.width / 2, d.y + d.height / 2); }
/** Sahne noktaları: eşya → bırakılacak yer. */
const YER: Record<number, Record<string, N>> = {
  1: { mino: [200, 1350], lokum: [800, 1000], bulut: [2150, 700], mila: [330, 780], zipzip: [1830, 800] },
  2: { lamba: [1634, 560], bardak: [1960, 850], perde: [787, 560], fanus: [252, 560], sapka: [1230, 850] },
  3: { ayakkabi: [2320, 900], tac: [1360, 900], sapka: [400, 900], toka: [1840, 900], gozluk: [880, 900] },
};
const acik = (p: Page) => p.locator('#acik-sayfa');

async function ac(page: Page, sayfa: number): Promise<string[]> {
  const hata: string[] = [];
  page.on('pageerror', (e) => hata.push(String(e)));
  page.on('response', (r) => { if (r.status() >= 400) hata.push(r.url()); });
  await page.goto('etkinlik/?sayfa=' + sayfa); await oyunda(page, sayfa); return hata;
}
const oyunda = async (page: Page, sayfa: number | string): Promise<void> => {
  await page.waitForSelector(`body[data-sayfa="${sayfa}"][data-durum=oyun]`);
  if (sayfa === 3) await expect(acik(page).locator('.bekliyor')).toHaveCount(0, { timeout: 20000 });
};
const nokta = (page: Page, [x, y]: N): Promise<N> => page.evaluate(([x, y]) => {
  const e = document.querySelector<HTMLElement>('#acik-sayfa .sahne')!, k = e.getBoundingClientRect(), d = document.getElementById('kitap')!.classList.contains('donuk'), o = (d ? k.height : k.width) / e.offsetWidth;
  return (d ? [k.right - y * o, k.top + x * o] : [k.left + x * o, k.top + y * o]) as [number, number];
}, [x, y] as N);
async function orta(page: Page, sec: string): Promise<N> { const b = (await acik(page).locator(sec).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2]; }
async function tasi(page: Page, a: N, b: N): Promise<void> { await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 8 }); await page.mouse.up(); }
async function kart(page: Page, sayfa: number, ad: string, yer = ad): Promise<void> { await tasi(page, await orta(page, `.kartlar [data-ad=${ad}]`), await nokta(page, YER[sayfa][yer])); }
/** Kutunun ve çöpün yeri ekrana göre değişir: gerçek çizimden okunur. */
async function cop(page: Page, ad: string, kova: string): Promise<void> {
  const b = (await acik(page).locator(`.sahne img[src$="cop/${ad}.webp"]`).first().boundingBox())!, k = (await acik(page).locator(`.sahne img[src$="cop/${kova}.webp"]`).first().boundingBox())!;
  await tasi(page, [b.x + b.width / 2, b.y + b.height / 2], [k.x + k.width / 2, k.y + k.height / 2]);
}
async function ip(page: Page, c: string): Promise<void> {
  const yol = await page.evaluate((c) => (window as unknown as { __ip: (c: string) => [number, number][] }).__ip(c), c);
  await page.mouse.move(...await nokta(page, yol[0])); await page.mouse.down();
  for (let i = 2; i < yol.length + 2; i += 2) await page.mouse.move(...await nokta(page, yol[Math.min(i, yol.length - 1)]));
  await page.mouse.up();
}
async function bitir(page: Page, sayfa: number): Promise<void> {
  const tik = acik(page).locator('.tik'), tikSahne = acik(page).locator('.sahne > img[src$="tik.webp"]'); let n = 0;
  if (sayfa === 4) for (const c of ['can', 'ece', 'emre', 'arya', 'defne']) { await ip(page, c); await expect(tikSahne).toHaveCount(++n); }
  else if (sayfa === 5) for (const [a, k] of [['gazete', 'mavi'], ['sise', 'sari'], ['kavanoz', 'yesil'], ['muz', 'kahve'], ['kutu', 'mavi'], ['deterjan', 'sari'], ['camsise', 'yesil'], ['elma', 'kahve']]) { await cop(page, a, k); await expect(tikSahne).toHaveCount(++n); await page.waitForTimeout(250); }
  else for (const c of Object.keys(YER[sayfa])) { await kart(page, sayfa, c); await expect(tik, `${sayfa} ${c}`).toHaveCount(++n); }
  await page.waitForSelector('body[data-durum=bitti]', { timeout: 15000 });
}

test('ilk beş sayfa baştan sona oynanır, sayfalar çevrilir', async ({ page }) => {
  test.setTimeout(180000);
  const hata = await ac(page, 1);
  for (let s = 1; s <= 5; s++) {
    await oyunda(page, s); for (const b of await acik(page).locator('.kartlar button').all()) expect((await b.boundingBox())!.width).toBeGreaterThanOrEqual(60);
    await bitir(page, s); await expect(page.locator('#tekrar')).toBeVisible();
    await ileriBas(page); await page.waitForSelector(`body[data-sayfa="${s + 1}"]`); await expect(page.locator('.sayfa:not([style*="hidden"])')).toHaveCount(1);
  }
  await oyunda(page, 6); await page.locator('#onceki').click(); await oyunda(page, 5);
  expect(hata).toEqual([]);
});

test('önce eşyaya, sonra yerine dokunarak da oynanır', async ({ page }) => {
  await ac(page, 2);
  await page.mouse.click(...await orta(page, '.kartlar [data-ad=lamba]')); await expect(page.locator('.tutulan')).toBeVisible();
  await page.mouse.click(...await nokta(page, YER[2].lamba)); await expect(acik(page).locator('.tik')).toHaveCount(1); await expect(page.locator('.tutulan')).toHaveCount(0);
});

test('elde eşya varken başka eşyaya dokununca ilki yerine döner', async ({ page }) => {
  await ac(page, 2); const lamba = acik(page).locator('.kartlar [data-ad=lamba] .yuz');
  await page.mouse.click(...await orta(page, '.kartlar [data-ad=lamba]')); await expect(lamba).toHaveClass(/tutuldu/);
  await page.mouse.click(...await orta(page, '.kartlar [data-ad=perde]')); await expect(lamba).not.toHaveClass(/tutuldu/); await expect(page.locator('.tutulan')).toHaveCount(1);
  await page.mouse.click(...await nokta(page, YER[2].perde)); await expect(acik(page).locator('.tik')).toHaveCount(1); await expect(page.locator('.tutulan')).toHaveCount(0);
});

test('yanlışta eşya geri döner; ikincide yer gösterilir, üçüncüde el götürür', async ({ page }) => {
  test.setTimeout(90000);
  const hata = await ac(page, 2);
  for (const [n, yer] of ['perde', 'lamba', 'sapka'].entries()) {
    await kart(page, 2, 'fanus', yer); await expect(page.locator('.tutulan')).toHaveCount(0, { timeout: 6000 }); await expect(acik(page).locator('.tik')).toHaveCount(0);
    if (n) await expect(acik(page).locator('.ipucu')).toHaveCount(1, { timeout: 6000 }); if (n === 2) await expect(page.locator('.el')).toBeVisible();
    await page.waitForTimeout(2300);
  }
  await ac(page, 5); await cop(page, 'muz', 'sari'); await page.waitForTimeout(3500); await cop(page, 'muz', 'kahve'); await expect(acik(page).locator('.sahne > img[src$="tik.webp"]')).toHaveCount(1);
  expect(hata).toEqual([]);
});

test('telefon dik tutulunca kitap yatay kalır ve oynanır', async ({ browser }) => {
  const b = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, baseURL: test.info().project.use.baseURL }), page = await b.newPage();
  await ac(page, 2); await expect(page.locator('#kitap')).toHaveClass(/donuk/);
  const k = (await page.locator('#kitap').boundingBox())!; expect([Math.round(k.x), Math.round(k.y), Math.round(k.width), Math.round(k.height)]).toEqual([0, 0, 390, 844]);
  await kart(page, 2, 'sapka'); await expect(acik(page).locator('.tik')).toHaveCount(1); await b.close();
});

/** Kitapların rafı ana menünün Etkinlik Kitapları bölümüdür; kaydırması ve kapakları etkinlik-raf.spec.ts'dedir. */
const raf = async (page: Page): Promise<void> => { await expect(page.locator('.ym-panel[data-bolum=etkitap]')).toBeVisible({ timeout: 20000 }); };
const kitapAc = async (page: Page, ad: string): Promise<void> => { await page.goto('etkinlik/?kitap=' + ad); await oyunda(page, ICINDEKILER); };
/** İçindekiler yaprağı açılır; oradan bir oyuna basılır. */
const ICINDEKILER = 'icindekiler', sec = async (page: Page, ad: string): Promise<void> => { await oyunda(page, ICINDEKILER); await page.mouse.click(...await orta(page, `.kucuk[data-ad=${ad}]`)); };
const KAYIT = 'minkino-etkinlik-kitabi';

test('raftan kitap açılır, içindekilerden oyun seçilir, köşeden sayfa çevrilir, eve basınca rafa döner, biten oyunda tik durur', async ({ page }) => {
  test.setTimeout(150000);
  const hata: string[] = []; page.on('pageerror', (e) => hata.push(String(e))); page.on('response', (r) => { if (r.status() >= 400) hata.push(r.url()); });
  await kitapAc(page, 'y4-baslangic'); await expect(page.locator('#acik-sayfa .kucuk')).toHaveCount(14); await expect(page.locator('#acik-sayfa .kucuk-tik')).toHaveCount(0); await sec(page, 'saklambac'); await oyunda(page, 1); await bitir(page, 1);
  const k = (await page.locator('#kitap').boundingBox())!, kivrildi = (): Promise<unknown> => page.waitForSelector('.kat-arka', { state: 'attached', timeout: 20000 }).then(() => page.waitForTimeout(700)); await kivrildi(); // köşe, sıradaki sayfanın resimleri gelince kıvrılır
  // Köşe yavaşça biraz çekilip bırakılınca sayfa yerine döner; karşıya çekilince (ya da hızla itilince) çevrilir.
  const kose: N = [k.x + k.width - k.height * .12, k.y + k.height * .9];
  await page.mouse.move(...kose); await page.mouse.down(); await page.mouse.move(kose[0] - k.width * .12, kose[1] - 30, { steps: 30 }); await page.waitForTimeout(200); await page.mouse.up(); await page.waitForTimeout(900); await expect(page.locator('body')).toHaveAttribute('data-sayfa', '1');
  await kivrildi(); await tasi(page, kose, [k.x + k.width * .3, kose[1] - 60]); await page.waitForFunction(() => !['1', 'raf'].includes(document.body.dataset.sayfa!)); await expect(page.locator('.sayfa:not([style*="hidden"])')).toHaveCount(1, { timeout: 4000 });
  const ikinci = await page.evaluate(() => document.body.dataset.sayfa!);
  await page.locator('#ev').click(); await oyunda(page, ICINDEKILER); await page.locator('#ev').click(); await raf(page); await kitapAc(page, 'y4-baslangic'); await expect(page.locator('#acik-sayfa .kucuk-tik')).toHaveCount(1); await expect(page.locator('#acik-sayfa .kucuk[data-ad=saklambac] .kucuk-tik')).toHaveCount(1);
  await sec(page, 'mama'); await oyunda(page, Number(ikinci)); await page.locator('#onceki').click(); await oyunda(page, 1); await page.locator('#onceki').click(); await oyunda(page, ICINDEKILER);
  expect(hata).toEqual([]);
});

test('kitabın son sayfası bitince ileri düğmesi kitap seçimine döner', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript((k) => localStorage.setItem(k + '-y5-tatli', 'kurbaga'), KAYIT);
  await kitapAc(page, 'y5-tatli'); await sec(page, 'kurbaga'); await oyunda(page, 39); await oyuncu(page).oyna(39);
  await ileriBas(page);
  await raf(page);
});

/** ?sayfa=N ile bütün kitaplar art arda açılır. 90–95 `gosteri.ts` oyunlarıdır, burada oynanmaz; 96 Kazak Söküldü! */
for (const [ilk, son] of [[6, 11], [12, 17], [18, 22], [23, 28], [29, 34], [35, 40], [41, 46], [47, 49], [50, 52], [53, 56], [57, 60], [77, 80], [81, 84], [85, 88], [89, 89], [96, 96]]) test(`${ilk}–${son}. sayfalar doğru yoldan biter`, async ({ page }) => {
  test.setTimeout(900000);
  // Cümleler beklenmesin diye konuşma kayıtları yüklenmez; akış aynıdır.
  await page.route(/\/ses\/(tr|son)\//, (r) => (r.request().resourceType() === 'fetch' ? r.abort() : r.continue()));
  const hata = await ac(page, ilk);
  for (let s = ilk; s <= son; s++) {
    await oyunda(page, s); await oyuncu(page).oyna(s); await expect(page.locator('#tekrar')).toBeVisible();
    if (s < son) { await ileriBas(page); await page.waitForSelector(`body[data-sayfa="${s + 1}"]`); } else if (s !== 96) await expect(page.locator('#ileri')).toBeVisible(); // 96 son sayfadır, ardında çevrilecek sayfa yok
  }
  expect(hata).toEqual([]);
});
