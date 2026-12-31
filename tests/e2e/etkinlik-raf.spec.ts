/**
 * /etkinlik/ ana menüde bir kart ızgarası açar. İlerleme artık kitabın
 * içindekilerinde, kaydırma da menünün dikey panelinde denetlenir.
 */
import { expect, test, type Page } from '@playwright/test';

const EKRAN = { telefon: [844, 390], ipad: [1180, 820], genis: [1600, 900] } as const;
const KITAP = ['y2-baslangic', 'y2-tatli', 'y3-baslangic', 'y3-tatli', 'y3-usta', 'y4-baslangic', 'y4-tatli', 'y5-baslangic', 'y5-tatli', 'y5-usta'];
const AD = ['2 yaş Başlangıç', '2 yaş Tatlı Adımlar', '3 yaş Başlangıç', '3 yaş Tatlı Adımlar', '3 yaş Minik Ustalar', '4 yaş Başlangıç', '4 yaş Tatlı Adımlar', '5 yaş Başlangıç', '5 yaş Tatlı Adımlar', '5 yaş Minik Ustalar'];
const panel = (p: Page) => p.locator('.ym-panel[data-bolum=etkitap]');
const kart = (p: Page, i: number) => panel(p).locator('[data-oyun="etkinlik/' + KITAP[i] + '"]');
const son = KITAP.length - 1;

async function menu(p: Page) {
  await expect(panel(p)).toBeVisible({ timeout: 20000 });
  await p.locator('#acilis').waitFor({ state: 'detached' });
  const kapaklar = panel(p).locator('button.ym-icerik');
  await expect(kapaklar).toHaveCount(KITAP.length);
  expect(await kapaklar.evaluateAll(els => els.map(e => e.getAttribute('aria-label')))).toEqual(AD);
  expect(await kapaklar.evaluateAll(els => els.map(e => e.getAttribute('data-oyun')))).toEqual(KITAP.map(k => 'etkinlik/' + k));
  await expect(p.locator('#acik-sayfa .kisi')).toHaveCount(0);
}

async function ac(p: Page, [width, height]: readonly [number, number], bitti: string[] = []) {
  await p.setViewportSize({ width, height });
  const hata: string[] = [];
  p.on('pageerror', e => hata.push(String(e)));
  p.on('response', r => { if (r.status() >= 400) hata.push(r.url()); });
  await p.addInitScript(oyunlar => {
    if (!localStorage.getItem('minkino-etkinlik-kitabi-bitti')) {
      localStorage.setItem('minkino-etkinlik-kitabi-bitti', JSON.stringify(oyunlar));
      localStorage.setItem('minkino-menu-yas', '4');
    }
  }, bitti);
  await p.goto('etkinlik/', { waitUntil: 'domcontentloaded' });
  await menu(p);
  return hata;
}

async function icerik(p: Page, i: number, adet: number, biten: string[]) {
  await p.waitForSelector('body[data-sayfa=icindekiler][data-durum=oyun]', { timeout: 20000 });
  expect(new URL(p.url()).searchParams.get('kitap')).toBe(KITAP[i]);
  const resimler = p.locator('#acik-sayfa .kucuk');
  await expect(resimler).toHaveCount(adet);
  expect(await resimler.filter({ has: p.locator('.kucuk-tik') }).evaluateAll(els => els.map(e => e.getAttribute('data-ad')))).toEqual(biten);
  await expect(p.locator('#dinle')).toBeVisible();
}

async function getir(p: Page, i: number) {
  // Kapağın nefes animasyonu durmaz. Taşıyıcı paneli kaydırıp ekrandaki gerçek merkezini kullan.
  await kart(p, i).evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(kart(p, i)).toBeInViewport({ ratio: .97 });
  const b = (await kart(p, i).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

async function kaydir(p: Page, dy: number) {
  const b = (await panel(p).boundingBox())!;
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.wheel(0, dy);
}

for (const [ad, boy] of Object.entries(EKRAN)) test(ad + ': kapaklar doğru sırada, kaydırma uçlarda durur, yenilemede bölüm korunur', async ({ page }) => {
  const hata = await ac(page, boy);
  const konum = () => panel(page).evaluate(e => ({ x: e.scrollLeft, y: e.scrollTop, son: e.scrollHeight - e.clientHeight }));
  await expect(kart(page, 0)).toBeInViewport({ ratio: .97 });
  await expect(kart(page, 1)).toBeInViewport({ ratio: .97 });
  await kaydir(page, -2000);
  expect((await konum()).y).toBe(0);
  await expect.poll(() => panel(page).locator('img').evaluateAll(els => els.filter(i => i.naturalWidth > 0).length)).toBe(KITAP.length);
  const alt = (await konum()).son;
  if (ad === 'telefon') expect(alt).toBeGreaterThan(0);
  if (!alt) for (let i = 0; i <= son; i++) await expect(kart(page, i)).toBeInViewport({ ratio: .97 });
  await kaydir(page, 3000);
  await expect.poll(konum).toEqual({ x: 0, y: alt, son: alt });
  await expect(kart(page, son)).toBeInViewport({ ratio: .97 });
  await expect(kart(page, son - 1)).toBeInViewport({ ratio: .7 });
  await kaydir(page, -3000);
  await expect.poll(async () => (await konum()).y).toBe(0);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await menu(page);
  await getir(page, son);
  expect(hata).toEqual([]);
});

test('az oynayan parmak kitabı açar, sürükleyen açmaz; geri dönüşte ilerleme korunur', async ({ page }) => {
  const hata = await ac(page, EKRAN.telefon, ['foto', 'yilan', 'acik', 'perde']);
  const cdp = await page.context().newCDPSession(page);
  const a = await getir(page, 1);
  const parmak = (type: 'touchStart' | 'touchMove' | 'touchEnd', y: number) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: a.x, y }] });
  await parmak('touchStart', a.y);
  for (let i = 1; i <= 6; i++) await parmak('touchMove', a.y - i * 12);
  await parmak('touchEnd', 0);
  await expect.poll(() => panel(page).evaluate(e => e.scrollTop)).toBeGreaterThan(0);
  await page.waitForTimeout(650);
  await menu(page);
  const { x, y } = await getir(page, KITAP.indexOf('y4-baslangic'));
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 7, y + 5); await page.mouse.up();
  await icerik(page, KITAP.indexOf('y4-baslangic'), 14, []);
  for (const [id, n, tamam] of [['y3-baslangic', 12, ['acik']], ['y4-tatli', 8, ['perde']], ['y5-tatli', 14, ['foto', 'yilan']]] as const) {
    const i = KITAP.indexOf(id);
    await page.locator('#ev').click();
    await menu(page);
    const point = await getir(page, i);
    await page.touchscreen.tap(point.x, point.y);
    await icerik(page, i, n, [...tamam]);
  }
  await page.locator('#ev').click();
  await menu(page);
  expect(hata).toEqual([]);
});

test('Tab ve Shift+Tab bütün kitapları sırayla gezer, Enter seçili kitabı açar', async ({ page }) => {
  const hata = await ac(page, EKRAN.genis);
  await kart(page, 0).focus();
  for (let i = 1; i <= son; i++) {
    await page.keyboard.press('Tab');
    await expect(kart(page, i)).toBeFocused();
  }
  await expect(kart(page, son)).toBeInViewport({ ratio: .97 });
  for (let i = son - 1; i >= 0; i--) {
    await page.keyboard.press('Shift+Tab');
    await expect(kart(page, i)).toBeFocused();
  }
  await expect(kart(page, 0)).toBeInViewport({ ratio: .97 });
  await page.keyboard.press('Enter');
  await icerik(page, 0, 7, []);
  expect(hata).toEqual([]);
});

test('dik telefonda ilk kapak geç inse de diğerleri görünür kalır, panel son kitaba kadar kayar', async ({ page }) => {
  let birak!: () => void;
  const bekle = new Promise<void>(resolve => { birak = resolve; });
  let istendi = false;
  await page.route(/\/y2-baslangic(?:-[\w-]+)?\.webp(?:\?|$)/, async r => {
    // Vite aynı adresten ?import&url modülünü de sunar. Sadece resmin kendisi beklesin.
    if (r.request().resourceType() !== 'image' || r.request().frame() !== page.mainFrame()) return r.continue();
    istendi = true;
    await bekle;
    await r.continue();
  });
  let hata: string[];
  const yuklu = (i: number) => kart(page, i).locator('img').evaluate(e => (e as HTMLImageElement).naturalWidth > 0);
  try {
    hata = await ac(page, [390, 844]);
    await expect.poll(() => yuklu(1)).toBe(true);
    expect(istendi).toBe(true);
    expect(await yuklu(0)).toBe(false);
    await expect(kart(page, 1)).toBeInViewport();
    await kaydir(page, 4000);
    await expect(kart(page, son)).toBeInViewport({ ratio: .97 });
    await expect.poll(() => yuklu(son)).toBe(true);
  } finally { birak(); }
  await kaydir(page, -4000);
  await expect(kart(page, 0)).toBeInViewport({ ratio: .97 });
  await expect.poll(() => yuklu(0)).toBe(true);
  expect(await yuklu(1)).toBe(true);
  expect(await panel(page).evaluate(e => e.scrollLeft)).toBe(0);
  expect(hata).toEqual([]);
});
