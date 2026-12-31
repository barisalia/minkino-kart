import { test, expect, type Page } from '@playwright/test';

// Türkçe 1.2 (Barış'ın seçimi, 25 Kasım): okuma haritası "Kitabın içinde" rafın yerini alır, koleksiyon odası "Ceren'in
// sınıfı" haritadan açılır (alfabe/src/harita.ts, oda.ts). Çizimler gelene kadar ikisi de görünmez; test kipinde ?harita=1,
// ?oda=1 ile taslak hâliyle sınanır. Sahne çizimin oranında: telefonda (844 × 390) kitap ekran genişliğinde ve kaydırılır.
test.use({ viewport: { width: 844, height: 390 } });
test.beforeEach(async ({ page }) => { await page.routeWebSocket((u) => u.port === '5173', () => {}); });

async function kur(page: Page, biten: string[], adimlar: Record<string, number> = {}) {
  await page.addInitScript(([biten, adimlar]) => {
    if (sessionStorage.getItem('harita')) return;
    sessionStorage.setItem('harita', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ biten, son: biten.at(-1) ?? '01', adimlar }));
  }, [biten, adimlar] as const);
}
/**
 * Sayfayı açar ve oyunun kodunun inmesini bekler. Sayfanın `load` olayı oyunu beklemez (kod sonradan `import()` ile gelir);
 * geliştirme sunucusunda 1700'e yakın dosya tek tek iner ve yüklü makinede taşlar 7 sn'yi bulur. İçerik beklentileri değişmez.
 */
async function ac(page: Page, adres: string) {
  await page.goto(adres);
  await page.locator('#atolye :is(.at-harf,.hr-tas)').first().waitFor({ timeout: 40_000 });
}
/** Hedefler sahnenin içinde, en az 64 px ve birbirine binmiyor (kaydırılan sahnede görünürlükten bağımsız, geometriyle). */
async function hedefleriDenetle(page: Page, sahne: string, hedef: string) {
  const s = await page.locator(sahne).evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
  const kutular = await page.locator(hedef).evaluateAll((l) => l.map((e) => {
    const el = e as HTMLElement, r = e.getBoundingClientRect();
    return { ad: el.getAttribute('aria-label'), w: el.offsetWidth, h: el.offsetHeight, l: r.left + (r.width - el.offsetWidth) / 2, t: r.top + (r.height - el.offsetHeight) / 2 };
  }));
  for (const k of kutular) {
    expect(Math.min(k.w, k.h), k.ad!).toBeGreaterThanOrEqual(64);
    expect(k.l, k.ad!).toBeGreaterThanOrEqual(s.l - 1); expect(k.l + k.w, k.ad!).toBeLessThanOrEqual(s.r + 1);
    expect(k.t, k.ad!).toBeGreaterThanOrEqual(s.t - 1); expect(k.t + k.h, k.ad!).toBeLessThanOrEqual(s.b + 1);
  }
  for (let i = 0; i < kutular.length; i++) for (let j = i + 1; j < kutular.length; j++) {
    const a = kutular[i], b = kutular[j];
    const ust = Math.min(a.l + a.w, b.l + b.w) - Math.max(a.l, b.l), dik = Math.min(a.t + a.h, b.t + b.h) - Math.max(a.t, b.t);
    expect(ust <= 2 || dik <= 2, a.ad + ' / ' + b.ad).toBe(true);
  }
}

test('çizimler yokken eski harf rafı açılır (yarım iş görünmez)', async ({ page }) => {
  await kur(page, ['01']);
  await ac(page, './alfabe/?test=1&harita=0');
  await expect(page.locator(':is(.at-harf,.hr-tas)')).toHaveCount(29);
  await expect(page.locator('.hr-kap')).toHaveCount(0);
});

test('harita: 29 taş ses grubu sırasıyla, durumları doğru, en az 64 px ve binmiyor; sıradaki taş görünür ve dersi açar', async ({ page }) => {
  await kur(page, ['01', '17', '06', '24', '12', '15', '18']);
  await ac(page, './alfabe/?test=1&harita=1');
  const taslar = page.locator('.hr-tas');
  await expect(taslar).toHaveCount(29);
  await expect(taslar.nth(0)).toHaveAttribute('data-id', '01');
  await expect(taslar.nth(6)).toHaveAttribute('data-id', '18');
  await expect(taslar.nth(0)).toHaveAttribute('data-durum', 'biten');
  await expect(page.locator('.hr-tas[data-id="14"]')).toHaveAttribute('data-durum', 'siradaki'); // K
  await hedefleriDenetle(page, '.hr-sahne', '.hr-tas, .hr-kale');
  // Telefonda kitap kaydırılır; açılışta sıradaki taş ekranda.
  await expect(page.locator('.hr-tas[data-id="14"]')).toBeInViewport();
  await page.locator('.hr-tas[data-id="14"]').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'ders');
  await expect(page.locator('#atolye')).toHaveAttribute('data-harf', 'K');
});

test('Ceren\'in sınıfı: haritadan açılır; kazanılan eşyalar renkli, bekleyenler gölge; yeni eşya kutudan gelir', async ({ page }) => {
  await kur(page, ['01', '17', '06']);
  await ac(page, './alfabe/?test=1&harita=1&oda=1');
  await page.locator('.at-oda-ac').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'oda');
  await expect(page.locator('.oda-esya')).toHaveCount(29);
  await expect(page.locator('.oda-esya[data-durum="var"]')).toHaveCount(3);
  await expect(page.locator('.oda-esya[data-durum="bekliyor"]')).toHaveCount(26);
  await expect(page.locator('.oda-esya[data-id="01"]')).toHaveAttribute('aria-label', 'Arı kovanı');
  // Üç yeni eşya sırayla kutudan çıkar (0,5 + 0,9 sn arayla), sonra hepsi görünür.
  await expect(page.locator('.oda-gelecek')).toHaveCount(0, { timeout: 6000 });
  await page.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running' && (a.effect as KeyframeEffect | null)?.target instanceof Element && ((a.effect as KeyframeEffect).target as Element).closest('.oda-esya')));
  await hedefleriDenetle(page, '.oda-sahne', '.oda-esya');
  await page.locator('.oda-esya[data-id="01"]').click();
  await expect(page.locator('.oda-esya[data-id="01"]')).toHaveClass(/oda-zipla/);
  // Geri haritaya; ikinci açılışta eşyalar artık "yeni" değil.
  await page.locator('.at-geri').click();
  await expect(page.locator('.hr-kap')).toBeVisible();
  await page.locator('.at-oda-ac').click();
  await expect(page.locator('.oda-gelecek')).toHaveCount(0);
});

// Bölge sonu (harita.ts → bolgeAni): birinci bölgenin son harfi L biter, kısa kutlamadan sonra haritaya dönülür. Bölgenin
// taşları dalga gibi zıplar, rozet damgalanır, Ceren kutlar; birinci bölge ilk öyküyü açtığı için kitap kaleye uçar.
for (const az of [false, true]) {
  test(`bölge sonu${az ? ' (az hareket)' : ''}: rozet damgalanır, Ceren kutlar, yeni öykü kaleye uçar`, async ({ page }) => {
    if (az) await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      (window as unknown as { calinan: string[] }).calinan = [];
      const ab = Response.prototype.arrayBuffer;
      Response.prototype.arrayBuffer = function () { (window as unknown as { calinan: string[] }).calinan.push(this.url); return ab.call(this); };
      const oynat = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { (window as unknown as { calinan: string[] }).calinan.push(this.src); return oynat.call(this); };
      if (sessionStorage.getItem('bolge')) return;
      sessionStorage.setItem('bolge', '1');
      localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
      localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ akisSurumu: 2, biten: ['01', '17', '06', '24', '12'], bekleyen: [], son: '15', adimlar: {} }));
    });
    await page.goto('./alfabe/?test=1&dersSonu=15');
    await page.locator('.hr-kap').waitFor({ timeout: 40_000 });
    const kap = page.locator('.hr-kap');
    if (!az) await expect(page.locator('.hr-tas[data-id="06"]')).toHaveClass(/hr-dalga/, { timeout: 3000 });
    await expect(page.locator('.hr-bolge-rozet[data-grup="0"]')).toHaveAttribute('data-tamam', 'true', { timeout: 4000 });
    await expect(page.locator('.hr-bolge-rozet[data-grup="1"]')).toHaveAttribute('data-tamam', 'false');
    await expect(kap).toHaveAttribute('data-bolge-ani', 'bitti', { timeout: 6000 });
    await expect(page.locator('.hr-kale')).toHaveAttribute('data-yeni', 'true');
    await expect(page.locator('.hr-kale')).toHaveAttribute('aria-label', /yeni öykü var$/);
    await expect(page.locator('.hr-ucan-kitap')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => (window as unknown as { calinan: string[] }).calinan.some((u) => u.includes('bolge-0'))), { timeout: 10_000 }).toBe(true);
    await expect.poll(() => page.evaluate(() => (window as unknown as { calinan: string[] }).calinan.some((u) => u.includes('bolge-oyku'))), { timeout: 15_000 }).toBe(true);
    // Kale yıldızı öykü okunana kadar kalır: harita yeniden açılınca da var, bu kez dalga yok.
    await page.reload();
    await expect(page.locator('.hr-kale')).toHaveAttribute('data-yeni', 'true');
    await expect(page.locator('.hr-bolge-rozet[data-grup="0"]')).toHaveAttribute('data-tamam', 'true');
    await expect(page.locator('.hr-dalga')).toHaveCount(0);
  });
}

// Ceren'in tekrarı (tekrar-kurali.ts): E'de çok zorlanmış, üç gün önce bitirmiş. Haritada E taşında Ceren'in yüzü; Ceren davet
// eder; dokununca üç adımlık kısa tur açılır (ders kaydına dokunmaz); bitince haritaya dönülür, taşa damga, Ceren över; bugün
// ikinci tekrar yok.
test('Ceren’in tekrarı: zorlanılan harf işaretli, kısa tur açılır, bitince damga ve övgü; günde bir', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { calinan: string[] }).calinan = [];
    const ab = Response.prototype.arrayBuffer;
    Response.prototype.arrayBuffer = function () { (window as unknown as { calinan: string[] }).calinan.push(this.url); return ab.call(this); };
    const oynat = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { (window as unknown as { calinan: string[] }).calinan.push(this.src); return oynat.call(this); };
    if (sessionStorage.getItem('tekrar')) return;
    sessionStorage.setItem('tekrar', '1');
    const gun = (n: number) => { const t = new Date(Date.now() - n * 864e5); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ akisSurumu: 2, biten: ['01', '17', '06', '24'], bekleyen: [], son: '24', adimlar: {} }));
    localStorage.setItem('minkino-alfabe-gunluk-v1', JSON.stringify({ gunler: {}, yanlis: { '06': 5, '17': 1 } }));
    localStorage.setItem('minkino-alfabe-tekrar-v1', JSON.stringify({ harfler: { '06': { bitis: gun(3) } } }));
  });
  const calindi = (ad: string) => page.evaluate((ad) => (window as unknown as { calinan: string[] }).calinan.some((u) => u.includes(ad)), ad);
  await ac(page, './alfabe/?test=1&tekrarAdim=8');
  const e = page.locator('.hr-tas[data-id="06"]');
  await expect(e).toHaveAttribute('data-tekrar', 'true');
  await expect(e).toHaveAttribute('aria-label', 'E harfi, tamamlandı, Ceren’in tekrarı');
  await expect(e.locator('.hr-tekrar img')).toBeVisible();
  await expect(page.locator('.hr-tas[data-tekrar]')).toHaveCount(1);
  await expect.poll(() => calindi('tekrar-davet'), { timeout: 15_000 }).toBe(true);
  expect(await calindi('sinif-yon')).toBe(false);
  await e.click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'ders');
  await expect(page.locator('#atolye')).toHaveAttribute('data-harf', 'E');
  await expect(page.locator('.at-adim i')).toHaveCount(3); // Keşfet, Mıknatıslar, Resimde Bul (main.ts → dersAdimlari)
  await expect(page.locator('.rb-next')).toHaveAttribute('aria-label', 'Haritaya dön');
  for (const i of [0, 1]) await page.locator('.rb-hit[data-item="' + i + '"]').dispatchEvent('click');
  await page.locator('.rb-next').click();
  await expect(page.locator('.hr-kap')).toBeVisible();
  await expect(e).toHaveClass(/hr-yeni/);
  await expect(page.locator('.hr-tas[data-tekrar]')).toHaveCount(0);
  await expect.poll(() => calindi('tekrar-bitti'), { timeout: 15_000 }).toBe(true);
  const kayit = await page.evaluate(() => ({ ders: JSON.parse(localStorage.getItem('minkino-alfabe-v1')!), tekrar: JSON.parse(localStorage.getItem('minkino-alfabe-tekrar-v1')!) }));
  expect(kayit.ders.adimlar['06']).toBeUndefined();
  expect(kayit.ders.bekleyen).toEqual([]);
  expect(kayit.tekrar.harfler['06'].taban).toBeGreaterThanOrEqual(5);
  // Aynı gün yeniden açılınca tekrar yok.
  await page.reload();
  await expect(page.locator('.hr-tas[data-id="01"]')).toBeVisible();
  await expect(page.locator('.hr-tas[data-tekrar]')).toHaveCount(0);
});

test('telefon: sıradaki taş açılışta ekranda; yukarıda gizli sıradaki taş varken ok parlar, dokununca harita yumuşakça yukarı kayar', async ({ page }) => {
  const sira = ['01','17','06','24','12','15','18','14','25','21','11','16','26','22','19','28','05','29','04','02','08','03','23'];
  await page.addInitScript((biten) => { if (sessionStorage.getItem('h')) return; sessionStorage.setItem('h', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ akisSurumu: 2, biten, bekleyen: [], son: biten[biten.length - 1], adimlar: {} })); }, sira);
  await ac(page, './alfabe/?test=1');
  const p = page.locator('.hr-tas[data-durum="siradaki"]');
  await expect(p).toHaveAttribute('data-id', '20');
  await expect(p).toBeInViewport({ ratio: 1 });
  const kap = page.locator('.hr-kap');
  await kap.evaluate((k) => { k.scrollTop = k.scrollHeight; });
  await expect(page.locator('.hr-yukari.hr-yukari-acik.hr-yukari-parla')).toBeVisible();
  await page.locator('.hr-yukari').click({ force: true }); // ok zıplıyor (parlama): kararlı olmayı bekleme
  await expect(p).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.hr-yukari.hr-yukari-acik')).toHaveCount(0);
});

// 14 Aralık: harita her taşın durumunu sorarken 25 kilitli harf için 25 kilit penceresi üst üste açılıyordu.
for (const [w, h] of [[844, 390], [1024, 768]] as const) {
  test('ücretsiz çocuk ' + w + ' × ' + h + ': harita penceresiz açılır; kilitli taşa dokununca Premium sayfası bir kez açılır, kapanınca harita kalır', async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await kur(page, []);
    await ac(page, './alfabe/?test=1&uygulama=android');
    await expect(page.locator('.hr-tas')).toHaveCount(29);
    await expect(page.locator('.hr-tas[data-durum="kilitli"]')).toHaveCount(25);
    const pencere = page.locator('.ab-perde');
    await page.waitForTimeout(1500);
    await expect(pencere).toHaveCount(0);
    for (const sira of [0, 20]) {
      // Sabırsız çocuk: art arda iki dokunuş da tek pencere açar.
      const tas = page.locator('.hr-tas[data-durum="kilitli"]').nth(sira);
      await tas.scrollIntoViewIfNeeded();
      const k = (await tas.boundingBox())!;
      for (let i = 0; i < 2; i++) await page.mouse.click(k.x + k.width / 2, k.y + k.height / 2);
      await expect(pencere.first()).toBeVisible();
      await page.waitForTimeout(400);
      await expect(pencere).toHaveCount(1);
      await expect(pencere).not.toHaveClass(/yeni/);
      await pencere.getByRole('button', { name: 'Kapat', exact: true }).click();
      await expect(pencere).toHaveCount(0);
    }
    await page.locator('.hr-tas[data-durum="siradaki"]').click();
    await expect(page.locator('#atolye')).toHaveAttribute('data-adim', '5');
    await expect(pencere).toHaveCount(0);
  });
}

// 30 Aralık (Barış: "sağdakilere buton hissi ver"): dört düğme kitabın dışında, iri; telefonda kitap kayarken yerinde durur.
for (const [w, h] of [[667, 375], [844, 390], [1024, 768], [1180, 820], [1280, 720], [1536, 730], [2000, 1000], [820, 1180]] as const) {
  test('düğmeler ' + w + ' × ' + h + ': kitaba ve birbirine binmez, en az 64 px, kaydırınca yerinde', async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await kur(page, ['01']);
    await ac(page, './alfabe/?test=1');
    const d = page.locator('.hr-giris');
    await expect(d).toHaveCount(4);
    await expect(page.locator('.at-album-ac')).toHaveCount(0);
    const olc = () => d.evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
    const k = await olc();
    const s = await page.locator('.hr-sahne').evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, w: r.width, b: r.bottom }; });
    for (const [i, a] of k.entries()) {
      expect(Math.min(a.r - a.l, a.b - a.t)).toBeGreaterThanOrEqual(64);
      expect(a.l).toBeGreaterThanOrEqual(0); expect(a.r).toBeLessThanOrEqual(w); expect(a.b).toBeLessThanOrEqual(h);
      // Kitabın kapağı çizimde en çok 1512 / 1672'ye uzanır (alt köşe).
      if (w > h) expect(a.l).toBeGreaterThanOrEqual(s.l + s.w * 1512 / 1672 - 1);
      for (const b of k.slice(i + 1)) expect(Math.min(a.r, b.r) - Math.max(a.l, b.l) <= 1 || Math.min(a.b, b.b) - Math.max(a.t, b.t) <= 1).toBe(true);
    }
    await page.locator('.hr-kap').evaluate((e) => { e.scrollTop = 0; });
    expect(await olc()).toEqual(k);
  });
}
