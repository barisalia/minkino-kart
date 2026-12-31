import { test, expect, type Page } from '@playwright/test';

// Ceren'in Deney Masası · Paket Deney-C2: altı deney baştan sona gerçek el hareketleriyle (6 yaş, en uzun akış), komik yanlış
// ve gizli sürprizle. Geçici çizimlerle test kipinde (?ekran=ceren&test=1&hizli=1).
test.use({ viewport: { width: 1024, height: 768 } });
test.setTimeout(240_000);
const FON = { w: 1672, h: 941 };
async function fon(page: Page, x: number, y: number) {
  const r = (await page.locator('#sahne').boundingBox())!;
  return { x: r.x + (x / FON.w) * r.width, y: r.y + (y / FON.h) * r.height };
}
async function merkez(page: Page, sec: string) { const b = (await page.locator(sec).first().boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }
/** Sürükle: öğeden fon noktalarına (ara noktalar), sonunda bekle (tutma süresi) ve bırak. */
async function surukle(page: Page, sec: string, yol: [number, number][], tut = 0) {
  const m = await merkez(page, sec);
  await page.mouse.move(m.x, m.y); await page.mouse.down();
  for (const [x, y] of yol) { const h = await fon(page, x, y); await page.mouse.move(h.x, h.y, { steps: 8 }); }
  for (let t = 0; t < tut; t += 80) { const [x, y] = yol[yol.length - 1]; const h = await fon(page, x + (t % 160 ? 2 : -2), y); await page.mouse.move(h.x, h.y); await page.waitForTimeout(80); }
  await page.mouse.up();
}
const adim = (page: Page, a: string | RegExp, ms = 20_000) => expect(page.locator('#sahne')).toHaveAttribute('data-adim', a, { timeout: ms });
const calindi = (page: Page) => page.evaluate(() => (window as unknown as { __masa: { calinan: string[] } }).__masa.calinan);
const ac = (page: Page, deney: string) => page.goto('./deney/?ekran=ceren&test=1&hizli=1&yas=6&deney=' + deney);
/** Deney sonu: Ceren'in "neden?" sorusu (iki kart), sonra çıkartma. dogru=false: yanlış kart, Ceren doğruyu gösterip anlatır. */
const neden = async (page: Page, dogru = true) => {
  await adim(page, 'neden-bekle', 30_000);
  await expect(page.locator('.cm-neden-kart')).toHaveCount(2);
  await page.locator(`.cm-neden-kart[data-dogru="${dogru}"]`).click();
  await expect(page.locator('#sahne')).toHaveAttribute('data-neden', dogru ? 'dogru' : 'yanlis');
};
const bitti = async (page: Page, dogru = true) => { await neden(page, dogru); await adim(page, 'bitti', 30_000); await expect(page.locator('.cm-masaya')).toBeVisible({ timeout: 15_000 }); };

test('renkler: damlat, çevirerek karıştır; Kino’ya damlatınca hapşırır; görevler; üç renk kahverengi', async ({ page }) => {
  await ac(page, 'renkler');
  const KARISIM: Record<string, [string, string]> = { yesil: ['sari', 'mavi'], turuncu: ['kirmizi', 'sari'], mor: ['kirmizi', 'mavi'] };
  let ilk = true;
  const damlat = async (r: string) => {
    await adim(page, /damlat|sec/);
    await page.locator(`.cm-rk-sise[data-renk="${r}"]`).click({ force: true });
    await expect(page.locator('.cm-rk-damlalik[data-dolu]')).toHaveCount(1);
    if (ilk) { ilk = false; await surukle(page, '.cm-rk-damlalik', [[1360, 390]]); await expect.poll(async () => (await calindi(page)).includes('cm-rk-hapsu')).toBe(true); await page.waitForTimeout(400); }
    await surukle(page, '.cm-rk-damlalik', [[840, 585]]);
    await expect(page.locator('.cm-rk-damlalik[data-dolu]')).toHaveCount(0);
  };
  const karistirma = async () => {
    await adim(page, 'karistir');
    await page.locator('.cm-rk-cubuk').click({ force: true });
    const o = await fon(page, 840, 765), r = 60;
    await page.mouse.move(o.x + r, o.y); await page.mouse.down();
    for (let a = 0; a <= 360 * 3; a += 20) await page.mouse.move(o.x + r * Math.cos((a * Math.PI) / 180), o.y + r * Math.sin((a * Math.PI) / 180));
    await page.mouse.up();
  };
  // Hızlı kipte karışımın rengi ~120 ms sonra bir sonraki tur için boşaltılır: kalıcı kanıt Ceren'in "… oldu" sözü (sayısı).
  const oldu = (k: string) => page.evaluate((k) => ((window as unknown as { __masa?: { calinan: string[] } }).__masa?.calinan ?? []).filter((c) => c === 'rk-oldu-' + k).length, k);
  for (const k of ['yesil', 'turuncu', 'mor']) {
    const once = await oldu(k);
    await damlat(KARISIM[k][0]);
    await adim(page, 'tahmin'); await page.locator('.cm-rk-secim').first().click();
    await damlat(KARISIM[k][1]); await karistirma();
    await expect.poll(() => oldu(k), { timeout: 10_000 }).toBe(once + 1);
  }
  for (const g of ['yesil', 'mor']) { const once = await oldu(g); await damlat(KARISIM[g][0]); await damlat(KARISIM[g][1]); await karistirma(); await expect.poll(() => oldu(g), { timeout: 10_000 }).toBe(once + 1); }
  for (const r of ['sari', 'mavi', 'kirmizi']) await damlat(r);
  await karistirma();
  await expect(page.locator('.cm-rk-su')).toHaveAttribute('data-renk', 'kahve', { timeout: 10_000 });
  await expect.poll(async () => (await calindi(page)).includes('cm-rk-kahve')).toBe(true);
  await bitti(page);
});

test('mıknatıs: gezdirip çek; Kino’nun gözlüğünü çeker; yapışanları tepsiye; pirinç anahtar çekilmez', async ({ page }) => {
  await ac(page, 'miknatis');
  await expect(page.locator('.cm-nesne')).toHaveCount(5);
  let ilk = true;
  for (let i = 0; i < 6; i++) {
    await adim(page, 'tahmin'); await page.locator('.cm-tahmin').first().click();
    await adim(page, 'cek');
    const n = await page.locator('#sahne').getAttribute('data-nesne');
    const b = (await page.locator(`.cm-nesne[data-nesne="${n}"]`).boundingBox())!, r = (await page.locator('#sahne').boundingBox())!;
    // Mıknatıs ilk eşyanın yanında durur: önce yukarı kalkar, yoksa Kino'ya gitmeden eşyayı yakalar.
    const hedef: [number, number] = [((b.x + b.width / 2 - r.x) / r.width) * FON.w, ((b.y + b.height / 2 - r.y) / r.height) * FON.h];
    await surukle(page, '.cm-mk-miknatis', ilk ? [[237, 390], [1360, 390], [hedef[0], hedef[1] - 150], hedef] : [[hedef[0], hedef[1] - 150], hedef]);
    if (ilk) { ilk = false; expect(await calindi(page)).toContain('cm-mk-gozluk'); }
    await expect(page.locator(`.cm-nesne[data-nesne="${n}"]`)).toHaveAttribute('data-sonuc', /cekti|cekmedi/, { timeout: 10_000 });
    if (i === 4) { await adim(page, 'tepsi'); await surukle(page, '.cm-mk-miknatis', [[1360, 810]]); }
  }
  await expect(page.locator('.cm-nesne[data-nesne="anahtar"]')).toHaveAttribute('data-sonuc', 'cekmedi');
  await bitti(page, false);
  expect(await calindi(page)).toEqual(expect.arrayContaining(['cm-neden-mk', 'cm-neden-bak', 'mk-sonuc']));
  for (const s of ['mk-surpriz', 'mk-cekmedi-anahtar', 'mk-neden', 'mk-sonuc']) expect(await calindi(page)).toContain(s);
});

test('gölge: yak, feneri gezdir (gölge büyür/küçülür), Kino’nun gözü kamaşır, kuş gölgesi, söndür', async ({ page }) => {
  await ac(page, 'golge');
  await adim(page, 'yak'); await page.locator('.cm-gl-fener').click({ force: true });
  await adim(page, 'tahmin'); await page.locator('.cm-tahmin').first().click();
  await adim(page, 'yaklastir');
  const once = (await page.locator('.cm-gl-golge').first().boundingBox())!.height;
  await surukle(page, '.cm-gl-fener', [[1360, 390], [1250, 840], [960, 840]]);
  await adim(page, 'tahmin'); expect((await page.locator('.cm-gl-golge').first().boundingBox())!.height).toBeGreaterThan(once);
  expect(await calindi(page)).toContain('cm-gl-kino');
  await page.locator('.cm-tahmin').first().click();
  await adim(page, 'uzaklastir');
  await surukle(page, '.cm-gl-fener', [[1250, 840], [1460, 840]]);
  await adim(page, 'kus'); await page.locator('.cm-gl-kus').click({ force: true });
  await adim(page, 'sondur'); await page.locator('.cm-gl-fener').click({ force: true });
  await bitti(page);
  for (const s of ['gl-buyudu', 'gl-kuculdu', 'cm-gl-kus', 'gl-yok']) expect(await calindi(page)).toContain(s);
});

test('tohum: ek, kabı tutarak sula (uzun tutunca taşar), güneşe dokunup günleri geçir, uğur böceği', async ({ page }) => {
  await ac(page, 'tohum');
  await adim(page, 'ek');
  await surukle(page, '.cm-th-tohum:not([disabled])', [[740, 790]]);
  await surukle(page, '.cm-th-tohum:not([disabled])', [[1000, 790]]);
  await adim(page, 'tahmin'); await page.locator('.cm-th-saksi').first().click({ force: true });
  let ilk = true;
  for (let gun = 1; gun <= 3; gun++) {
    await adim(page, 'sula');
    const i = Number(await page.locator('#sahne').getAttribute('data-saksi'));
    await surukle(page, '.cm-th-kap', [[740 + i * 260 + 160, 605]], ilk ? 3200 : 1700);
    if (ilk) { ilk = false; expect(await calindi(page)).toContain('cm-th-tasti'); }
    await adim(page, 'gun'); await page.locator('.cm-th-gunes').click({ force: true });
    await expect(page.locator('#sahne')).toHaveAttribute('data-gun', String(gun), { timeout: 10_000 });
    if (gun === 3) break;
  }
  await expect(page.locator('.cm-th-bitki[data-hal="filiz-3"]')).toHaveCount(1);
  await adim(page, 'ugur'); await page.locator('.cm-th-ugur').click({ force: true });
  await bitti(page);
  expect(await calindi(page)).toContain('th-susuz');
});

test('rampa: eğimi ayarla, tepeye bırak; top Kino’dan seker; kutu kalır, arabayla iner; dikte kayar', async ({ page }) => {
  await ac(page, 'rampa');
  await adim(page, 'egim-az');
  await surukle(page, '.cm-rp-tutamak', [[600, 700]]);
  const koy = async (n: string, y: number) => { await adim(page, 'koy'); await surukle(page, `.cm-nesne[data-nesne="${n}"]:not([disabled]), .cm-nesne:not([data-nesne]):not([disabled])`, [[690, y - 90]]); };
  for (const n of ['top', 'kup-kutu', 'oyuncak-araba']) {
    if (n === 'kup-kutu') { await adim(page, 'tahmin'); await page.locator('.cm-tahmin').first().click(); }
    await koy(n, 700);
  }
  expect(await calindi(page)).toContain('cm-rp-kino');
  await adim(page, 'surpriz-koy');
  await surukle(page, '.cm-nesne[data-nesne="kup-kutu"]', [[660, 630]]);
  await expect(page.locator('#sahne')).toHaveAttribute('data-surpriz', 'indi', { timeout: 10_000 });
  await adim(page, 'egim-dik');
  await surukle(page, '.cm-rp-tutamak', [[600, 430]]);
  for (const n of ['kup-kutu', 'top']) await koy(n, 430);
  await bitti(page);
  for (const s of ['rp-kutu-kaldi', 'rp-kutu-kaydi', 'rp-top-hizli', 'rp-neden']) expect(await calindi(page)).toContain(s);
});

test('müzik: sürahiyi tutarak çizgiye kadar doldur (taşar), vur, sırala, kuş öter, kulak oyunu', async ({ page }) => {
  await ac(page, 'muzik');
  const dizilis = [3, 1, 4, 2];
  for (let i = 0; i < 4; i++) {
    await adim(page, 'doldur');
    await surukle(page, '.cm-mz-surahi', [[540 + i * 165 + 120, 570]], (dizilis[i] + (i === 0 ? 1.4 : 0.3)) * 450);
    await expect(page.locator(`.cm-mz-bardak[data-i="${i}"]`)).toHaveAttribute('data-seviye', String(dizilis[i]), { timeout: 10_000 });
  }
  expect(await calindi(page)).toContain('cm-mz-tasti');
  await adim(page, 'vur');
  for (let i = 0; i < 4; i++) await page.locator(`.cm-mz-bardak[data-i="${i}"]`).click({ force: true });
  await adim(page, 'tahmin'); await page.locator('.cm-mz-bardak').first().click({ force: true });
  await adim(page, 'sirala');
  for (const sv of [1, 2, 3, 4]) await page.locator(`.cm-mz-bardak[data-i="${dizilis.indexOf(sv)}"]`).click({ force: true });
  await adim(page, 'kus');
  for (const h of [4, 1]) { await adim(page, 'kulak'); await page.waitForTimeout(400); await page.locator(`.cm-mz-bardak[data-i="${dizilis.indexOf(h)}"]`).click({ force: true }); }
  await bitti(page);
  for (const s of ['mz-kalin', 'mz-indi', 'cm-mz-kus', 'mz-sonuc', 'mz-neden']) expect(await calindi(page)).toContain(s);
});
