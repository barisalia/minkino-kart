import { test, expect, type Page } from '@playwright/test';

// "Dede'nin Karışık Salı" (alfabe/src/hece-sali.ts): Hece Oyunu'nun yeni hâli.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  else await page.setViewportSize({ width: 1024, height: 768 });
});
const HECELER: Record<string, string[]> = { '19': ['ör', 'dek'], fare: ['fa', 're'], horoz: ['ho', 'roz'], ari: ['a', 'rı'] };

async function saliAc(page: Page, kayit?: { bolum: number; gorulen: Record<string, number> }) {
  await page.addInitScript(k => {
    if (sessionStorage.getItem('hs-kuruldu')) return;
    sessionStorage.setItem('hs-kuruldu', '1');
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4 }));
    if (k) localStorage.setItem('minkino-hece-sal-v1-yas-4', JSON.stringify(k));
  }, kayit);
  await page.goto('./alfabe/?test=1');
  await page.locator('.at-hece-ac').click();
  const sahne = page.locator('.hs-sahne');
  // Ekran main.ts'e bağlanana kadar geliştirme sunucusunda modülden kurulur.
  if (!await sahne.waitFor({ timeout: 4000 }).then(() => true, () => false)) await page.evaluate(async () => {
    const { heceSaliKur } = await import(/* @vite-ignore */ '/alfabe/src/hece-sali.ts' as string), { cerenKonus } = await import(/* @vite-ignore */ '/alfabe/src/konusma-dersi.ts' as string);
    document.body.innerHTML = '<section class="at-hece-oyun-alani" style="margin-top:50px"></section>';
    (window as unknown as { kapat: () => void }).kapat = heceSaliKur(document.querySelector('section'), cerenKonus, { zor: false });
  });
  await expect(sahne).toHaveAttribute('data-evre', 'oyna', { timeout: 20_000 });
  return sahne;
}
const kasa = (page: Page, h: string) => page.locator('.hs-kasa[data-hece="' + h + '"]');
/** Dokunulan kasa ilk boş göze atlar; parlayan kasa hep kıpırdadığı için force. */
async function dokun(page: Page, ...heceler: string[]) {
  for (const [i, h] of heceler.entries()) { await kasa(page, h).click({ force: true }); await expect(kasa(page, h)).toHaveAttribute('data-goz', String(i)); await page.waitForTimeout(450); }
}
async function cek(page: Page) {
  const r = (await page.locator('.hs-tutamak').boundingBox())!, w = (await page.locator('.hs-sahne').boundingBox())!.width, x = r.x + r.width / 2, y = r.y + r.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + w * .26, y, { steps: 10 });
  await expect(page.locator('.hs-sahne')).not.toHaveAttribute('data-evre', 'oyna', { timeout: 10_000 }); await page.mouse.up();
}

test('Kolay 1: ters dizilen ördek kasada kalır, kasalar suya kayar; doğru dizilince kurtulur', async ({ page }) => {
  const sahne = await saliAc(page);
  await expect(sahne).toHaveAttribute('data-bolum', 'kolay-1');
  // Dolu gözü olmayan sal gitmez.
  await page.locator('.hs-tutamak').click({ force: true });
  await expect(sahne).toHaveAttribute('data-ses', /su$/);
  await page.waitForTimeout(700); await expect(sahne).toHaveAttribute('data-evre', 'oyna');
  await dokun(page, 'dek', 'ör'); await expect(sahne).toHaveAttribute('data-sal', 'dek-ör');
  await cek(page);
  await expect(sahne).toHaveAttribute('data-sonuc', 'ters'); await expect(sahne).toHaveAttribute('data-dizi', 'dekör');
  await expect(sahne).toHaveAttribute('data-ses', /kopru-ters-dekör ters:duck gul1/, { timeout: 12_000 });
  await expect(sahne).toHaveAttribute('data-evre', 'oyna', { timeout: 15_000 }); await expect(sahne).toHaveAttribute('data-sal', '_-_');
  await expect(page.locator('.hs-kasa.hs-suda')).toHaveCount(2);
  await dokun(page, 'ör', 'dek'); await cek(page);
  await expect(sahne).toHaveAttribute('data-sonuc', 'dogru');
  await expect(page.locator('.hs-arkadas[data-id="19"]')).toBeEnabled({ timeout: 15_000 });
  // Seç: ilk konan kasa hedefi belirler; öbürü sırasını bekler.
  await expect(sahne).toHaveAttribute('data-is', 'sec', { timeout: 10_000 }); await expect(sahne).toHaveAttribute('data-evre', 'oyna', { timeout: 10_000 });
  await expect(page.locator('.hs-istenen img')).toHaveCount(2);
  await dokun(page, 'ho'); await expect(page.locator('.hs-istenen img')).toHaveAttribute('data-id', 'horoz');
  const kayitli = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('minkino-hece')).map(k => localStorage.getItem(k)).join());
  expect(kayitli).toContain('"19":1');
});

test('bölüm sonuna kadar oynanır ve kayıt sıradaki bölüme geçer; kapanınca iz kalmaz', async ({ page }) => {
  const hatalar: string[] = []; page.on('pageerror', e => hatalar.push(e.message));
  const sahne = await saliAc(page);
  for (const [id, is] of [['19', 'topla'], ['fare', 'sec'], ['horoz', 'sec'], ['ari', 'serbest'], ['25', 'serbest']]) {
    await expect(sahne).toHaveAttribute('data-is', is, { timeout: 20_000 }); await expect(kasa(page, (HECELER[id] ?? ['u', 'çak'])[0])).toBeEnabled({ timeout: 20_000 });
    await expect(sahne).toHaveAttribute('data-evre', 'oyna', { timeout: 20_000 });
    await dokun(page, ...(HECELER[id] ?? ['u', 'çak'])); await cek(page); await expect(sahne).toHaveAttribute('data-sonuc', 'dogru');
    await expect(page.locator('.hs-arkadas[data-id="' + id + '"]')).toBeAttached({ timeout: 15_000 });
  }
  await expect(sahne).toHaveAttribute('data-bolum', 'kolay-2', { timeout: 20_000 });
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('minkino-hece-sal')).map(k => JSON.parse(localStorage.getItem(k)!).bolum))).toEqual([2]);
  if (await page.locator('.at-geri').count()) await page.locator('.at-geri').first().click(); else await page.evaluate(() => (window as unknown as { kapat: () => void }).kapat());
  await expect(sahne).toHaveCount(0); await page.waitForTimeout(800); expect(hatalar).toEqual([]);
});

test('Düzelt: sal ters yüklü gelir, sürüklenen kasa öbürüyle yer değiştirir; her şey sahnede ve parmağa yeter', async ({ page }) => {
  const sahne = await saliAc(page, { bolum: 2, gorulen: { '19': 1 } });
  await expect(sahne).toHaveAttribute('data-sal', 'ra-zeb');
  const kutu = async (s: string) => (await page.locator(s).first().boundingBox())!;
  await page.waitForTimeout(700);
  const a = await kutu('.hs-kasa[data-hece="zeb"]'), b = await kutu('.hs-kasa[data-hece="ra"]'), c = await kutu('.hs-sahne');
  for (const s of ['.hs-kasa[data-hece="zeb"]', '.hs-kasa[data-hece="ra"]', '.hs-tutamak', '.hs-dede', '.hs-dinle']) {
    const r = await kutu(s); expect(Math.min(r.width, r.height), s).toBeGreaterThanOrEqual(s === '.hs-tutamak' ? 40 : 44);
    expect(r.x, s).toBeGreaterThanOrEqual(c.x - 2); expect(r.x + r.width, s).toBeLessThanOrEqual(c.x + c.width + 2); expect(r.y + r.height, s).toBeLessThanOrEqual(c.y + c.height + 2);
  }
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await page.mouse.up();
  await expect(sahne).toHaveAttribute('data-sal', 'zeb-ra');
  await cek(page); await expect(sahne).toHaveAttribute('data-sonuc', 'dogru');
});
