import { test, expect, type Page } from '@playwright/test';

// Minik Doktor · Anne Baba (doktor/src/veli/), sorusuz açılır: oynadığı vakalar (kaç kez, en son ne zaman, ne öğrendi),
// sırada bekleyenler, rozetler, sağlık karnesi, kontrol ziyaretleri. Odadaki düğme gelene dek ?test&veli=1 ile açılır.
// iPad (1024×768) ve telefon (844×390) ayrı ayrı: yatay taşma yok, dönüş düğmesi 64 pt.
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
  if (bilgi.project.name === 'ipad') await page.setViewportSize({ width: 1024, height: 768 });
});
const GUN = 86_400_000;

async function ac(page: Page, kayit: Record<string, unknown>) {
  await page.addInitScript(([k]) => {
    if (sessionStorage.getItem('kuruldu')) return;
    sessionStorage.setItem('kuruldu', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4, ayarlar: { muzik: false } }));
    for (const [a, v] of Object.entries(k)) localStorage.setItem(a, JSON.stringify(v));
  }, [kayit] as const);
  await page.goto('./doktor/index.html?test&veli=1');
  await expect(page.locator('.dv-veli')).toBeVisible({ timeout: 30_000 });
}
/** yatay taşma yok; dönüş düğmesi en az 64 × 64 */
async function yerlesimDenetle(page: Page) {
  const v = page.locator('.dv-veli');
  expect(await v.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  const g = (await page.locator('.dv-veli .hv-geri').boundingBox())!;
  expect(g.width).toBeGreaterThanOrEqual(64); expect(g.height).toBeGreaterThanOrEqual(64);
  // hiçbir kart ekrandan taşmaz
  const en = page.viewportSize()!.width;
  for (const b of await v.locator('.hv-kart, .hv-bugun, .hv-kutu').evaluateAll(es => es.map(e => e.getBoundingClientRect()).map(r => [r.left, r.right])))
    { expect(b[0]).toBeGreaterThanOrEqual(0); expect(b[1]).toBeLessThanOrEqual(en); }
}

test('boş kayıt: henüz vaka yok, başlangıç önerisi, sekiz rozet boş', async ({ page }) => {
  await ac(page, {});
  const v = page.locator('.dv-veli');
  await expect(v).toHaveAttribute('data-bos', 'true');
  await expect(v.locator('.hv-bugun h2')).toHaveText('Başlarken');
  await expect(v.locator('.dv-vakalar')).toContainText('Henüz bir vaka bitirmedi');
  await expect(v.locator('.dv-rozet-liste li')).toHaveCount(8);
  await expect(v.locator('.dv-rozet-liste li[data-kazanildi="true"]')).toHaveCount(0);
  await expect(v.locator('.dv-siradaki .dv-vaka').first()).toBeVisible();
  expect(await page.locator('#doktor').evaluate(e => (e as HTMLElement).inert)).toBe(true);
  await yerlesimDenetle(page);
});

test('dolu kayıt: vakalar (kaç kez, son, ne öğrendi), rozetler, karne, kontrol; Esc kapatır', async ({ page }, bilgi) => {
  const simdi = Date.now();
  await ac(page, {
    'minkino-doktor-vaka-v1': { s: 1, iyilesen: ['zipzip', 'mino', 'bulut', 'pamuk'] },
    'minkino-doktor-oynama-v1': { s: 1, vaka: { zipzip: { sayi: 3, son: simdi - 2 * GUN }, mino: { sayi: 2, son: simdi - 60_000 }, bulut: { sayi: 1, son: simdi - GUN }, pamuk: { sayi: 1, son: simdi - 9 * GUN } }, kontrol: { zipzip: { sayi: 1, son: simdi - GUN } } },
    'minkino-doktor-karne-v1': { s: 1, bant: { zipzip: 'bant-kalp', mino: 'bant-yildiz' }, damga: ['zipzip', 'mino', 'bulut'], seri: 3, canta: true, gorulenRozet: [], kontrol: ['zipzip'] },
  });
  const v = page.locator('.dv-veli');
  await expect(v).toHaveAttribute('data-bos', 'false');
  const satirlar = v.locator('.dv-vakalar .dv-vaka');
  await expect(satirlar).toHaveCount(3);                                       // Pamuk gizli: eski kayıtta olsa da satırı yok
  await expect(satirlar.first()).toHaveAttribute('data-vaka', 'mino');           // en son oynanan önce
  await expect(satirlar.first()).toContainText('2 kez oynadı');
  await expect(satirlar.first()).toContainText('son: bugün');
  await expect(satirlar.first()).toContainText('dişleri tek tek fırçalamayı');
  await expect(v.locator('.dv-vaka[data-vaka="zipzip"]')).toContainText('3 kez oynadı');
  await expect(v.locator('.dv-vaka[data-vaka="zipzip"]')).toContainText('yardım istemeyi');
  await expect(v.locator('[data-vaka^="pamuk"], [data-hasta="pamuk"]')).toHaveCount(0);
  await expect(v.locator('.hv-bugun h2')).toHaveText('Mino’nun Kurabiyeli Dişleri');
  await expect(v.locator('.hv-kutu[data-ad="oynama"] strong')).toHaveText('7');          // 6 vaka + 1 kontrol
  await expect(v.locator('.dv-rozet-liste li[data-kazanildi="true"]')).toHaveCount(5);   // ilk hasta, diş, üç vaka, hiç bırakmadan, çanta
  await expect(v.locator('.dv-kontroller .dv-vaka[data-hasta="zipzip"]')).toContainText('son: dün');
  await expect(v.locator('.dv-karne-liste')).toContainText('3 / 6');
  // portreler ve çıkartmalar (var olan çizimler) yüklü
  const resimler = await v.locator('img.dv-resim, img.dv-rozet-resim').evaluateAll(es => es.map(e => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0));
  expect(resimler.length).toBeGreaterThan(8);
  await expect.poll(() => v.locator('img.dv-resim, img.dv-rozet-resim').evaluateAll(es => es.every(e => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await yerlesimDenetle(page);
  const ad = bilgi.project.name === 'iphone' ? 'telefon' : 'ipad';
  // görüntüden önce bütün resimler çözülsün (ekran dışındakiler de)
  await v.locator('img').evaluateAll(es => Promise.all(es.map(e => (e as HTMLImageElement).decode().catch(() => undefined))));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `output/1-2-gosterim/doktor-veli-${ad}.png` });
  await v.evaluate(e => e.scrollTo(0, e.scrollHeight));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `output/1-2-gosterim/doktor-veli-${ad}-alt.png` });
  await page.keyboard.press('Escape');
  await expect(v).toHaveCount(0);
  expect(await page.locator('#doktor').evaluate(e => (e as HTMLElement).inert)).toBe(false);
});

test('oynama kaydı: vaka sonuna kadar oynanınca sayılır, kontrol ayrı', async ({ page }) => {
  // sahnesi beklemede duran bir vaka (Y16 çizimleri gelene dek "eksik"): kökün işaretlerini test kendisi yazar
  await page.goto('./doktor/index.html?oyun=polen&test');
  await expect(page.locator('#doktor')).toHaveAttribute('data-durum', /eksik|hazir/, { timeout: 30_000 });
  const kayit = await page.evaluate(async () => {
    const k = document.getElementById('doktor')!;
    const adim = () => new Promise(r => setTimeout(r, 20));
    localStorage.removeItem('minkino-doktor-oynama-v1');
    // vaka bitişi: data-oyun bir vaka, data-asama "son"; aynı koşu bir kez sayılır
    k.dataset.oyun = 'disler'; k.dataset.asama = 'kutlama'; await adim();
    k.dataset.asama = 'son'; await adim(); k.dataset.asama = 'son'; await adim();
    k.dataset.asama = 'giris'; await adim(); k.dataset.asama = 'son'; await adim();
    // kontrol ziyareti
    k.dataset.oyun = 'klinik'; delete k.dataset.asama; await adim();
    k.dataset.kontrol = 'vaka'; k.dataset.oyun = 'vaka'; k.dataset.asama = 'son'; await adim();
    // oda ve karne sayılmaz
    k.dataset.oyun = 'karne'; k.dataset.asama = 'giris'; await adim(); k.dataset.asama = 'son'; await adim();
    return JSON.parse(localStorage.getItem('minkino-doktor-oynama-v1') ?? '{}');
  });
  expect(kayit.vaka.mino.sayi).toBe(2);
  expect(kayit.vaka.zipzip).toBeUndefined();
  expect(kayit.kontrol.zipzip.sayi).toBe(1);
});
