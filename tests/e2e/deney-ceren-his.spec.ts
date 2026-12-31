import { test, expect, type Page } from '@playwright/test';

// Ceren'in Deney Masası · his (yönetici, 26 Kasım: Minik Şef çıtası): her dokunuşa anında ses ve hareket; Ceren ve Kino
// dokununca tepki verir; boşta nesneler salınır; deneylerin kendi sesleri (su sıçraması, buz şıngırtısı ve çatırtısı).
test.use({ viewport: { width: 1024, height: 768 } });
const FON = { w: 1672, h: 941 };
async function fon(page: Page, x: number, y: number) {
  const r = (await page.locator('#sahne').boundingBox())!;
  return { x: r.x + (x / FON.w) * r.width, y: r.y + (y / FON.h) * r.height };
}
async function surukle(page: Page, sec: string, x: number, y: number) {
  const b = (await page.locator(sec).first().boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  const h = await fon(page, x, y); await page.mouse.move(h.x, h.y, { steps: 6 }); await page.mouse.up();
}
const adim = (page: Page, a: string) => expect(page.locator('#sahne')).toHaveAttribute('data-adim', a, { timeout: 15_000 });
const calindi = (page: Page) => page.evaluate(() => (window as unknown as { __masa: { calinan: string[] } }).__masa.calinan);
const tikla = async (page: Page, sec: string) => { const b = (await page.locator(sec).first().boundingBox())!; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };

test('Kino ve Ceren dokununca sevinip zıplar; işi olmayan nesne kıpırdar ve tıklar', async ({ page }) => {
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=6&deney=buz');
  await adim(page, 'koy');
  await tikla(page, '.cm-kino .cm-dokun');
  await expect(page.locator('.cm-kino')).toHaveAttribute('data-poz', 'sevinc');
  expect(await calindi(page)).toContain('efekt-sek');
  await tikla(page, '.cm-ceren .cm-dokun');
  await expect(page.locator('.cm-ceren')).toHaveAttribute('data-poz', 'sevinir');
  // Kum saati henüz gelmedi; tabağa (bırakma yeri, şimdi işi yok) dokunmak: kıpırdar ve tıklar.
  const once = (await calindi(page)).filter((c) => c === 'efekt-tik').length;
  await tikla(page, '.cm-buz-yeri[data-yer="golge"]');
  await expect.poll(async () => (await calindi(page)).filter((c) => c === 'efekt-tik').length).toBeGreaterThan(once);
});

test('buz: tabağa konan buz şıngırdar, kâseye konan şıpırdar; eridikçe çatırdar', async ({ page }) => {
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=3&deney=buz');
  await adim(page, 'koy');
  for (const [x, y] of [[555, 830], [885, 830], [1310, 790]]) await surukle(page, '.cm-buz:not([disabled])', x, y);
  const c = await calindi(page);
  expect(c).toContain('efekt-singir');
  expect(c).toContain('efekt-blup');
  await adim(page, 'zaman');
  await page.locator('.cm-kum').click({ force: true });
  await expect(page.locator('#sahne')).toHaveAttribute('data-zaman', '1', { timeout: 15_000 });
  expect(await calindi(page)).toContain('efekt-cit');
});

test('batar-yüzer: suya düşen nesne sıçratır (su sesi)', async ({ page }) => {
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=3&deney=batar-yuzer');
  await adim(page, 'birak');
  await surukle(page, '.cm-nesne.cm-sira', 800, 720);
  await expect.poll(async () => (await calindi(page)).includes('efekt-su')).toBe(true);
});

test('boşta hiçbir şey donmaz: dokunulabilir nesneler salınır, Ceren ve Kino nefes alıp hafifçe kıpırdar', async ({ page }) => {
  await page.goto('./deney/?ekran=ceren&test=1&yas=6&deney=buz');
  await adim(page, 'koy');
  const ad = (sec: string) => page.locator(sec).first().evaluate((e) => getComputedStyle(e).animationName);
  // Tabak durur (üstündeki buz kaymasın); tutulacak hafif eşyalar salınır (aşağıda, tohumlar).
  expect(await ad('.cm-buz-yeri')).toBe('none');
  expect(await ad('.cm-ceren')).toContain('cm-nefes');
  expect(await ad('.cm-ceren')).toContain('cm-karakter-salin');
  expect(await ad('.cm-kino')).toContain('cm-karakter-salin');
  await page.goto('./deney/?ekran=ceren&test=1&yas=6&deney=tohum');
  await expect(page.locator('.cm-th-tohum.cm-surukle').first()).toBeEnabled({ timeout: 15_000 });
  expect(await ad('.cm-th-tohum')).toContain('cm-bos-salin');
});
