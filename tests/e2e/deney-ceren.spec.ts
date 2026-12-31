import { test, expect, type Page } from '@playwright/test';

// Ceren'in Deney Masası (deney/src/ceren): iki deney baştan sona gerçek sürüklemeyle; komik yanlışlar ve gizli sürprizler.
// Çizimler gelmeden test kipinde geçici şekillerle (?test=1&hizli=1).
test.use({ viewport: { width: 1024, height: 768 } });
const FON = { w: 1672, h: 941 };
async function fon(page: Page, x: number, y: number) {
  const r = (await page.locator('#sahne').boundingBox())!;
  return { x: r.x + (x / FON.w) * r.width, y: r.y + (y / FON.h) * r.height };
}
async function surukle(page: Page, sec: string, x: number, y: number) {
  // Nesne yerine kayarken ölçülürse parmak boşa iner: durulması beklenir.
  let b = (await page.locator(sec).first().boundingBox())!;
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(50);
    const c = (await page.locator(sec).first().boundingBox())!;
    const durdu = Math.hypot(c.x - b.x, c.y - b.y) < 0.5;
    b = c;
    if (durdu) break;
  }
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  const h = await fon(page, x, y);
  await page.mouse.move(h.x, h.y, { steps: 6 });
  await page.mouse.up();
}
const adim = (page: Page, a: string) => expect(page.locator('#sahne')).toHaveAttribute('data-adim', a, { timeout: 15_000 });
/** Deney sonu: Ceren'in "neden?" sorusu; doğru kart. */
async function neden(page: Page) {
  await adim(page, 'neden-bekle');
  await page.locator('.cm-neden-kart[data-dogru="true"]').click();
  await expect(page.locator('#sahne')).toHaveAttribute('data-neden', 'dogru');
}
const calindi = (page: Page) => page.evaluate(() => (window as unknown as { __masa: { calinan: string[] } }).__masa.calinan);

test('masa: sekiz kutu uygulamada açık, tohum ve buz kendi deneyini başlatır', async ({ page }) => {
  // Uygulamadaki gerçek çizim denetimini koru. Sekiz kutunun tamamı teslim edildi.
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=6&kapi=1');
  await expect(page.locator('.cm-kutu')).toHaveCount(8);
  const acik = page.locator('.cm-kutu[data-acik="true"]');
  await expect(acik).toHaveCount(8);
  expect(await acik.evaluateAll(liste => liste.map(e => (e as HTMLElement).dataset.deney))).toEqual([
    'batar-yuzer', 'buz', 'renkler', 'miknatis', 'golge', 'tohum', 'rampa', 'muzik',
  ]);
  await page.locator('.cm-kutu[data-deney="tohum"]').click();
  await expect(page.locator('#sahne')).toHaveAttribute('data-deney', 'tohum');
  expect(await calindi(page)).not.toContain('cm-kapali');
  // Test kipinde sekizi de açık.
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=6');
  await expect(page.locator('.cm-kutu[data-acik="true"]')).toHaveCount(8);
  // Masa boş değil: sıradaki deneyin nesneleri masada; raftaki kutuya dokununca kutu masaya iner, ön plan çekilir, deney açılır.
  await expect(page.locator('.cm-one-cikan[data-deney="batar-yuzer"] .cm-mo-parca')).toHaveCount(9);
  await page.locator('.cm-kutu[data-deney="buz"]').click();
  await expect(page.locator('#sahne')).toHaveAttribute('data-secilen', 'buz');
  await expect(page.locator('.cm-one-cikan.cm-cekil')).toHaveCount(1);
  await expect(page.locator('#sahne')).toHaveAttribute('data-deney', 'buz');
  // Masadaki leğene dokunmak da deneyi açar; bitirilen deney sıradan çıkar, sıradaki buz olur.
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=6');
  await page.locator('.cm-one-cikan .cm-mo-parca').first().click({ force: true });
  await expect(page.locator('#sahne')).toHaveAttribute('data-deney', 'batar-yuzer');
  await page.evaluate(() => localStorage.setItem('minkino-ceren-masa-v1', JSON.stringify({ 'batar-yuzer': 1 })));
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=6');
  await expect(page.locator('.cm-one-cikan')).toHaveAttribute('data-deney', 'buz');
});

test('batar mı yüzer mi (6 yaş): tahmin, bırakma, dışarı bırakınca Kino’ya çarpar, portakalı soy, ayır, defter', async ({ page }) => {
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=6&deney=batar-yuzer');
  await expect(page.locator('.cm-nesne')).toHaveCount(5);
  const nesneler = await page.locator('.cm-nesne').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.nesne!));
  expect(nesneler).toHaveLength(5);
  let ilk = true;
  for (const n of nesneler) {
    await adim(page, 'tahmin');
    await page.locator('.cm-tahmin[data-tahmin="yuzer"]').click();
    await adim(page, 'birak');
    if (ilk) { ilk = false; await surukle(page, `.cm-nesne[data-nesne="${n}"]`, 300, 860); await expect.poll(async () => (await calindi(page)).includes('cm-disari')).toBe(true); }
    await surukle(page, `.cm-nesne[data-nesne="${n}"]`, 800, 720);
    await expect.poll(async () => (await calindi(page)).some((c) => c.endsWith('-' + n) && /by-(batti|yuzdu)/.test(c)), { timeout: 15_000 }).toBe(true);
  }
  // Sürpriz: kabuklu portakal yüzer, soyulunca batar
  await adim(page, 'tahmin');
  await page.locator('.cm-tahmin[data-tahmin="yuzer"]').click();
  await adim(page, 'birak');
  await surukle(page, '.cm-portakal', 800, 720);
  await adim(page, 'soy');
  const p = (await page.locator('.cm-portakal').boundingBox())!;
  await page.mouse.move(p.x + 10, p.y + p.height / 2); await page.mouse.down();
  for (let i = 0; i < 14 && (await page.locator('.cm-portakal').getAttribute('data-kabuk')) !== '0'; i++) {
    await page.mouse.move(p.x + p.width - 10, p.y + p.height / 2, { steps: 4 });
    await page.mouse.move(p.x + 10, p.y + p.height / 2, { steps: 4 });
  }
  await page.mouse.up();
  await expect(page.locator('.cm-portakal')).toHaveAttribute('data-nesne', 'portakal-soyulmus');
  await adim(page, 'tahmin');
  await page.locator('.cm-tahmin[data-tahmin="batar"]').click();
  await adim(page, 'birak');
  await surukle(page, '.cm-portakal', 800, 720);
  await expect.poll(async () => (await calindi(page)).includes('by-neden'), { timeout: 15_000 }).toBe(true);
  // Ayır: batanlar taşlı sepete, yüzenler ördekli sepete; yanlış sepet geri çevirir
  await adim(page, 'ayir');
  await expect(page.locator('.cm-nesne:not([disabled])')).toHaveCount(6, { timeout: 15_000 });
  const sudakiler = await page.locator('.cm-nesne:not([disabled])').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.nesne!));
  const yuzer: Record<string, boolean> = { elma: true, tas: false, anahtar: false, 'tahta-kasik': true, 'plastik-top': true, yaprak: true, 'madeni-para': false, 'oyuncak-ordek': true, 'portakal-soyulmus': false };
  const ilkN = sudakiler[0];
  await surukle(page, `.cm-nesne[data-nesne="${ilkN}"]`, yuzer[ilkN] ? 275 : 1370, 800);
  await expect.poll(async () => (await calindi(page)).includes('cm-ayir-yanlis')).toBe(true);
  await page.waitForTimeout(400);
  for (const n of sudakiler) await surukle(page, `.cm-nesne[data-nesne="${n}"]:not([disabled])`, yuzer[n] ? 1370 : 275, 800);
  await neden(page);
  await adim(page, 'bitti');
  await expect(page.locator('.cm-masaya')).toBeVisible({ timeout: 15_000 });
  await page.locator('.cm-masaya').click();
  await expect(page.locator('.cm-kutu[data-deney="batar-yuzer"] .cm-kutu-yildiz')).toHaveCount(1);
});

test('buz (5 yaş): üç yere koy, Kino’ya götürünce titrer, tahmin, kum saatini dört kez çevir, buzdan oyuncak tekne çıkar', async ({ page }) => {
  await page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=5&deney=buz');
  await adim(page, 'koy');
  await surukle(page, '.cm-buz:not([disabled])', 1350, 350);
  await expect.poll(async () => (await calindi(page)).includes('cm-kino-buz')).toBe(true);
  for (const [x, y] of [[555, 830], [885, 830], [1310, 790]]) await surukle(page, '.cm-buz:not([disabled])', x, y);
  await adim(page, 'tahmin');
  await page.locator('.cm-buz-yeri[data-yer="su"]').click({ force: true });
  await adim(page, 'zaman');
  for (let i = 1; i <= 4; i++) {
    await expect(page.locator('#sahne')).toHaveAttribute('data-zaman', String(i - 1), { timeout: 15_000 });
    await page.locator('.cm-kum').click({ force: true });
    await expect(page.locator('#sahne')).toHaveAttribute('data-zaman', String(i), { timeout: 15_000 });
    if (i === 3) {
      // Gizli sürpriz: ılık sudaki buz bitince içinden oyuncak tekne çıkar ve yüzer (canlı balık yok); dokununca zıplar.
      await expect(page.locator('#sahne')).toHaveAttribute('data-surpriz', 'tekne');
      await expect(page.locator('.cm-tekne')).toHaveCount(1);
      await page.locator('.cm-tekne').click({ force: true });
    }
  }
  await expect(page.locator('.cm-buz[data-yer="golge"]')).toHaveAttribute('data-hal', 'az');
  await expect(page.locator('.cm-buz[data-yer="gunes"]')).toHaveAttribute('data-hal', 'su');
  await neden(page);
  await adim(page, 'bitti');
  const c = await calindi(page);
  for (const s of ['bz-giris', 'bz-kuculuyor', 'bz-su-eridi', 'cm-tekne', 'bz-gunes-eridi', 'bz-golge-duruyor', 'bz-sonuc', 'bz-neden', 'cm-neden-bz', 'cm-neden-dogru']) expect(c).toContain(s);
});
