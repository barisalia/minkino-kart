import { test, expect, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';

// Kutudaki Kaçak (alfabe/src/kutu-kacagi.ts, tarif: ekip/alfabe/KUTUDAKI-KACAK.md): "Dinle ve söyle" adımının içi.
// 13 çizim gelene kadar sahne kapalıdır; test eski kutunun parçalarını yalnız bellekte verir (window.__kutuKacagi).
// Çizimler gelince test kendiliğinden gerçekleriyle oynar.
const CIZIMLER: Record<string, string> = {
  'kutu-arka': 'ses-kutusu/kutu-arka', 'kutu-on': 'ses-kutusu/kutu-on', 'kutu-kapak': 'ses-kutusu/kutu-kapak',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => ['firlat-' + n, 'ses-kutusu/kutu-on'])),
  masa: 'ceren-masa', golge: 'resimde-bul-3/ortak/golge',
};
const tamam = Object.keys(CIZIMLER).every((ad) => existsSync('assets/alfabe/kutu-kacagi/' + ad + '.webp'));

async function ac(page: Page, harf: string, zor: boolean, ayar: { mikrofon?: boolean; cizimsiz?: boolean } = {}) {
  const hatalar: string[] = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  if (!tamam && !ayar.cizimsiz) await page.route('**/__kk/*', (r) => r.fulfill({ path: 'assets/alfabe/' + CIZIMLER[new URL(r.request().url()).pathname.split('/').pop()!] + '.webp', contentType: 'image/webp' }));
  await page.addInitScript(({ harf, zor, adlar, mikrofon }) => {
    if (adlar) (window as any).__kutuKacagi = Object.fromEntries(adlar.map((a) => [a, '/__kk/' + a]));
    if (!mikrofon) Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: async () => { throw new DOMException('İzin yok', 'NotAllowedError'); } });
    // Çalan konuşma kayıtlarını say.
    const w = window as any, bas = AudioBufferSourceNode.prototype.start; w.__basladi = 0; w.__calan = 0;
    AudioBufferSourceNode.prototype.start = function (...a: any[]) { w.__basladi++; w.__calan++; const dur = this.stop.bind(this); let acik = true; const kapa = () => { if (acik) { acik = false; w.__calan--; } }; this.addEventListener('ended', kapa); this.stop = (...b: any[]) => { kapa(); return dur(...b as [number]); }; return bas.apply(this, a as [number]); };
    if (sessionStorage.getItem('kk')) return;
    sessionStorage.setItem('kk', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: zor ? 6 : 4 }));
    localStorage.setItem('minkino-alfabe-v1' + (zor ? '' : '-yas-4'), JSON.stringify({ akisSurumu: 2, adimlar: { [harf]: 0 } }));
  }, { harf, zor, adlar: tamam || ayar.cizimsiz ? undefined : Object.keys(CIZIMLER), mikrofon: ayar.mikrofon });
  await page.goto('./alfabe/?test=1');
  await page.locator(`:is(.at-harf,.hr-tas)[data-id="${harf}"]`).click();
  return hatalar;
}
// Parlayan hat sürekli büyüyüp küçüldüğü için dokunuşlar 'force' ile: Playwright öğenin durmasını beklemesin.
const durum = (page: Page, d: string) => expect(page.locator('.kk')).toHaveAttribute('data-durum', d, { timeout: 30_000 });
const sozcukler = (page: Page) => page.locator('.kk-goz:not(:last-child) > .kk-esya');
const kacak = (page: Page) => page.locator('.kk-goz:last-child > .kk-esya');

async function hepsiniCikar(page: Page) {
  await durum(page, 'dokun');
  const adet = await page.locator('.kk-esya').count();
  for (let i = 1; i <= adet; i++) {
    await page.locator('.kk-kutu').click({ force: true });
    await expect.poll(() => page.locator('.kk-oturdu').count(), { timeout: 15_000 }).toBeGreaterThanOrEqual(i);
  }
  await durum(page, 'koy');
  return adet;
}
/** Eşyalar birbirine ve kutuya binmez, ekrana sığar, dokunma alanı en az 64 px. */
async function yerlesimTamam(page: Page) {
  const { alanlar, resimler, en, boy } = await page.evaluate(() => {
    const k = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    return { alanlar: [...document.querySelectorAll('.kk-esya,.kk-kutu')].map(k).sort((a, b) => a.x - b.x), resimler: document.querySelectorAll('.kk-oturdu').length, en: innerWidth, boy: innerHeight };
  });
  expect(resimler).toBe(alanlar.length - 1);
  alanlar.forEach((a, i) => {
    expect(Math.min(a.w, a.h)).toBeGreaterThanOrEqual(64);
    expect(a.x).toBeGreaterThanOrEqual(0); expect(a.x + a.w).toBeLessThanOrEqual(en); expect(a.y + a.h).toBeLessThanOrEqual(boy);
    if (i) expect(a.x).toBeGreaterThanOrEqual(alanlar[i - 1].x + alanlar[i - 1].w - 1);
  });
}

for (const [harf, ad, kolay, zorAdet] of [['21', 'R', 4, 6], ['09', 'Ğ', 4, 6], ['19', 'Ö', 4, 4]] as const) for (const zor of [false, true]) {
  test(`${ad} ${zor ? 'zor' : 'kolay'}: eşyalar çıkar, harfinkiler kutuya döner, ders ilerler`, async ({ page }) => {
    await page.setViewportSize(zor ? { width: 844, height: 390 } : { width: 1180, height: 820 });
    const hatalar = await ac(page, harf, zor);
    expect(await hepsiniCikar(page)).toBe(zor ? zorAdet : kolay);
    await yerlesimTamam(page);
    // Kaçak bilerek kutuya konur: kutu onu yine fırlatır, oyun sürer.
    await kacak(page).click({ force: true });
    await expect(kacak(page)).toBeDisabled();
    await expect(kacak(page)).toBeEnabled({ timeout: 5000 });
    await durum(page, 'koy');
    const hepsi = await sozcukler(page).all();
    for (const [i, e] of hepsi.entries()) {
      // Biri sürüklenir, biri dokunulur; ikisi de kutuya girer.
      await expect(async () => {
        if (await e.isDisabled()) return;
        if (i % 2) await e.click({ force: true });
        else {
          const a = (await e.boundingBox())!, k = (await page.locator('.kk-kutu').boundingBox())!;
          await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
          await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2, { steps: 6 }); await page.mouse.up();
        }
        await expect(e).toBeDisabled({ timeout: 300 });
      }).toPass({ timeout: 10_000 });
    }
    await durum(page, 'dogru');
    await expect(page.locator('#atolye')).not.toHaveAttribute('data-adim', '0', { timeout: 15_000 });
    const tur = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).soyle, 'minkino-ikinci-tur-v1' + (zor ? '' : '-yas-4'));
    expect(tur).toEqual({ [harf]: 1 });
    expect(hatalar).toEqual([]);
  });
}

test('söz sürerken üst üste dokunuş sözü kesmez, en çok bir eşya sıraya girer', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await ac(page, '21', true);
  await durum(page, 'dokun');
  const once = await page.evaluate(() => (window as any).__basladi);
  for (let i = 0; i < 4; i++) await page.locator('.kk-kutu').click({ force: true });
  await expect.poll(() => page.locator('.kk-oturdu').count(), { timeout: 15_000 }).toBe(1);
  await page.waitForTimeout(3000);
  expect(await page.locator('.kk-oturdu').count()).toBe(1);
  expect(await page.evaluate(() => (window as any).__basladi)).toBeGreaterThan(once);
});

test('arka plana geçince ses susar, dönünce aynı yerden sürer; geri çıkınca ses ve el kalmaz', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const hatalar = await ac(page, '21', false);
  await durum(page, 'dokun');
  await page.locator('.kk-kutu').click({ force: true });
  await expect.poll(() => page.locator('.kk-oturdu').count(), { timeout: 15_000 }).toBe(1);
  await page.locator('.kk-kutu').click({ force: true });
  const gizle = (g: boolean) => page.evaluate((g) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => g }); document.dispatchEvent(new Event('visibilitychange')); }, g);
  await gizle(true);
  expect(await page.evaluate(() => (window as any).__calan)).toBe(0);
  const basladi = await page.evaluate(() => (window as any).__basladi);
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => (window as any).__basladi)).toBe(basladi);
  await gizle(false);
  await expect(page.locator('.kk')).toHaveAttribute('data-durum', 'dokun');
  await hepsiniCikarKalan(page);
  await sozcukler(page).first().click({ force: true });
  await page.locator('.at-geri').click();
  await expect(page.locator('.kk')).toHaveCount(0);
  await expect(page.locator('.ipucu-eli:visible')).toHaveCount(0);
  await page.waitForTimeout(700);
  expect(hatalar).toEqual([]);
});
async function hepsiniCikarKalan(page: Page) {
  await expect(async () => {
    if ((await page.locator('.kk').getAttribute('data-durum')) !== 'koy') { await page.locator('.kk-kutu').click({ force: true }); throw new Error('sürüyor'); }
  }).toPass({ timeout: 40_000, intervals: [700] });
}

test('mikrofon dinlerken kutuya dokunan çocuk beklemeden kutuya geçer', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'sahte mikrofon yalnız chromium');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    // Sessiz sahte mikrofon.
    navigator.mediaDevices.getUserMedia = async () => { const c = new AudioContext(), h = c.createMediaStreamDestination(); return h.stream; };
  });
  await ac(page, '21', false, { mikrofon: true });
  await durum(page, 'dinliyor');
  await expect(page.locator('.alf-ceren-poz[data-poz="dinliyor"]')).toBeVisible();
  await page.locator('.kk-kutu').click({ force: true });
  await durum(page, 'dokun');
  await expect(page.locator('.kk-oturdu')).toHaveCount(1, { timeout: 5000 });
});

test('az hareket ayarında da oynanır', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 844, height: 390 });
  await ac(page, '19', false);
  await hepsiniCikar(page);
  await yerlesimTamam(page);
});

test('çizimler tamam değilken bugünkü kutu sürer', async ({ page }) => {
  test.skip(tamam, 'çizimler geldi');
  await page.setViewportSize({ width: 844, height: 390 });
  await ac(page, '21', false, { cizimsiz: true });
  await expect(page.locator('.alf-kutu')).toHaveCount(1);
  await expect(page.locator('.kk')).toHaveCount(0);
});
