import { expect, test, type Page } from '@playwright/test';

// Ortak geliştirme sunucusunda başka bir oturum dosya kaydedince sayfa testin ortasında yenilenmesin.
test.beforeEach(async ({ page }) => { await page.routeWebSocket(/.*/, () => undefined); });
// Tezgâhtaki oyuncaklar sürekli "nefes alır" (yalnız hareket azaltılmamışken); Playwright kımıldayan öğeye tıklamaz.
// Oyun, hareket azaltılınca nefesi durdurur (stil.css · prefers-reduced-motion): testler bu ayarla koşar.
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({page}) => {
  const ekran = page.viewportSize();
  if (ekran && ekran.width < 600 && ekran.height > ekran.width) await page.setViewportSize({width: ekran.height, height: ekran.width});
  // Ceren Öğretmen'in Sayılar dersi bitmiş say: bu testler Sayı masasının sonraki oyunlarını dener (ders: matematik-ceren.spec.ts).
  await page.addInitScript(()=>{if(!localStorage.getItem('minkino-matematik-ceren-sayilar-v1')) localStorage.setItem('minkino-matematik-ceren-sayilar-v1',JSON.stringify({ biten: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], simdi: 10, tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-sekiller-v1')) localStorage.setItem('minkino-matematik-ceren-sekiller-v1', JSON.stringify({ biten: ['daire', 'kare', 'ucgen', 'dikdortgen'], simdi: 'dikdortgen', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-olcu-v1')) localStorage.setItem('minkino-matematik-ceren-olcu-v1', JSON.stringify({ biten: ['buyuk-kucuk', 'uzun-kisa', 'cok-az', 'agir-hafif'], simdi: 'agir-hafif', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-oruntu-v1')) localStorage.setItem('minkino-matematik-ceren-oruntu-v1', JSON.stringify({ biten: ['renk', 'sekil', 'ses', 'kendi'], simdi: 'kendi', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-onluk-v1')) localStorage.setItem('minkino-matematik-ceren-onluk-v1', JSON.stringify({ biten: ['onluk', 'on-uc', 'abakus', 'yirmi'], simdi: 'yirmi', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-topla-v1')) localStorage.setItem('minkino-matematik-ceren-topla-v1', JSON.stringify({ biten: ['fazla', 'doldur', 'eksik', 'on'], simdi: 'on', tanitildi: true, bitti: true }));});
});

/** Oyundan ana ekrana döner. Çıkış düğmesi art arda basışı yutar (src/ui/canli-dugme.ts → ciftBasis); çocuk gibi yeniden basılır. */
async function anaEkranaDon(page: Page) {
  await expect(async () => {
    if (!(await page.locator('.tr-istasyon').count())) await page.locator('.ev').click();
    await expect(page.locator('.tr-istasyon')).toHaveCount(4, { timeout: 1000 });
  }).toPass({ timeout: 15000 });
}

test('İlk açılışta seçilen yaş Matematik girişine ve üç matematik yoluna bağlanır, kaldığı tur korunur', async ({ page }) => {
  // Dokuz tam sayfa açılışı: geliştirme sunucusunda tek başına ~1,7 dk sürer; paralel koşuda 2 dk yetmiyordu.
  test.setTimeout(240000);
  await page.goto('/?test=1&yassor=1');
  for (const [yas, mandalina] of [
    // İlk tur (tur-sirasi.ts): 2–3 ve 4 yaşta Kino'yla Lokum'a paylaştırma (iki ve dört mandalina); 5 yaşta önce beş meyve
    // boncukla sayılır, sonra altı mandalina paylaştırılır.
    [2, 2], [4, 4], [5, 6],
  ] as const) {
    if (yas !== 2) await page.getByLabel('Yaş aralığını seç').click();
    await expect(page.locator('.ym-yas-kart')).toHaveCount(5);
    await page.getByRole('button', { name: yas + ' yaş', exact: true }).click();
    // Matematik 21 Aralık'tan beri Dersler bölümünde (uygulama/src/menu-bolumleri.ts).
    await page.getByRole('button', { name: 'Dersler', exact: true }).click();
    await page.locator('[data-oyun="matematik"]').click();
    // Menü kartı Matematik girişini (beş oyun) açar; tezgâhtaki turlar seçilen yaşla ayrıca açılıp denenir.
    await page.waitForURL(/\/matematik\/giris\//);
    await expect(page.locator('button.yer')).toHaveCount(5);
    await page.goto('/matematik/?test=1');
    await page.getByLabel('Sayı masası', {exact: true}).click();
    // Kutuya dokununca kuleye kendisi konar; ayrıca hedefe dokunmak gerekmez.
    for(let i=1;i<=10;i++){await page.getByLabel(i+' numaralı kutu',{exact:true}).click();await expect(page.locator('.kule-kutu')).toHaveCount(i);}
    // Kule bitince Ceren "On kat oldu! Dinle, kulen şarkı söylüyor." der, ardından kule şarkısı çalar; sonra ilk tur.
    if (yas === 5) {
      await expect(page.locator('.say-kumesi .say-meyvesi')).toHaveCount(5, { timeout: 15_000 });
      await page.locator('.boncuk').nth(4).click();
      // Ayrı onay yok: her meyvenin boncuğu olunca tur kendiliğinden biter.
      await expect.poll(() => page.evaluate(() => JSON.parse(localStorage['minkino-matematik-1-sayi']).adim)).toBe(1);
    }
    await expect(page.locator('.ik-tane')).toHaveCount(mandalina, { timeout: 15_000 });
    // Bir mandalina konur, sayfa yenilenir: paylaştırma kaldığı yerden sürer.
    await page.locator('.ik-tane').first().click();
    await expect(page.locator('.ik-tane')).toHaveCount(mandalina - 1);
    await page.reload();
    await page.getByLabel('Sayı masası', {exact: true}).click();
    await expect(page.locator('.ik-tane')).toHaveCount(mandalina - 1);
    await page.goto('/?test=1');
  }
  for (const [yas, etiket] of [[3,'3 yaş'],[6,'6 yaş ve üzeri']] as const) {
    await page.getByLabel('Yaş aralığını seç').click();
    await page.getByRole('button', {name:etiket,exact:true}).click();
    await expect(page.getByLabel('Yaş aralığını seç')).toHaveText(yas === 6 ? '6+' : '3');
    await page.goto('/matematik/');
    await page.getByLabel('Sayı masası', {exact: true}).click();
    // Uygulamada Sayı masası 24 Aralık'tan beri Ceren'in Sayı dersini açar (bolum-sayi); eski kule ve tabak turları yalnız ?test=1'de.
    await expect(page.locator('.bs-madalyon')).toHaveCount(5);
    await expect(page.locator('.bs-masa-nesne')).toHaveCount(yas === 3 ? 3 : 5);
    await page.goto('/?test=1');
  }
});

// Adımlar yaşın tur sırasındaki yerlerdir (tur-sirasi.ts): araba (tur 1), Boy Duvarı, fener turu.
for (const [yas, onek, araba, kopru, fener, tuslar] of [
  [3, 'minik-', 2, 3, 2, 2],
  [4, 'dort-', 2, 3, 2, 3],
  [6, '', 2, 0, 5, 4],
] as const) {
  test(yas + ' yaşta araba tamamlanır, Boy Duvarı ve fener turu oynanır', async ({ page }) => {
    await page.addInitScript(y => localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: y })), yas);
    await page.goto('/matematik/');
    await page.evaluate(([grup, a, k, f]) => {
      for (const [oyun, adim] of [['sekil', a], ['olcu', k], ['fener', f]]) {
        localStorage.setItem('minkino-matematik-1-' + grup + oyun, JSON.stringify({ adim, yer: 0, secimler: [], misketiGecti: true, surum: 2 }));
      }
    }, [onek, araba, kopru, fener] as const);
    await page.reload();
    await page.locator(':is(.tezgah-oyuncak.k1, .tr-istasyon[data-kose="sekil"])').click({ force: true });
    if (yas > 3) await page.getByLabel('Gövde', { exact: true }).click();
    await page.getByLabel('Tekerlek', { exact: true }).click();
    await page.reload();
    await page.locator(':is(.tezgah-oyuncak.k1, .tr-istasyon[data-kose="sekil"])').click({ force: true });
    await page.getByLabel('Tekerlek', { exact: true }).click();
    await expect(page.locator('.tezgah .parca')).toHaveCount(3);
    const kabin = page.locator('.blok-araba .kabin.sirada');
    const yuva = await kabin.boundingBox();
    expect(Math.abs(yuva!.width - yuva!.height)).toBeLessThan(1);
    await page.getByLabel('Gövde', { exact: true }).click();
    await expect(kabin).toBeVisible();
    await page.getByLabel('Kare kabin', { exact: true }).click();
    await expect(page.locator('.yola-cik')).toBeVisible();
    await anaEkranaDon(page);
    await page.locator(':is(.tezgah-oyuncak.k2, .tr-istasyon[data-kose="olcu"])').click({ force: true });
    // Kurdele turunun yerinde 21 Kasım'dan beri Boy Duvarı var (main.ts → boyDuvari).
    // Ek kule atölyesi 14 Aralık'ta kalktı; turun tamamı matematik-olcu-yeni.spec.ts'te oynanır.
    await expect(page.locator('.bd-sahne')).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: 'Bir tahta koy', exact: true }).click();
    await expect(page.locator('.bd-yigin .bd-tahta')).toHaveCount(1);
    await anaEkranaDon(page);
    await page.locator(':is(.tezgah-oyuncak.k3, .tr-istasyon[data-kose="fener"])').click({ force: true });
    await expect(page.locator('.parca')).toHaveCount(tuslar);
    if (yas === 4) {
      // 4 yaşta bu sıradaki tur kuş şarkısı: yıldız yıldız zil örüntüsünün boş son iki yeri tamamlanır.
      for (const ad of ['Yıldız', 'Zil']) await page.getByRole('button', { name: ad, exact: true }).click();
    } else {
      const motif = yas < 5 ? [1, 0] : [2, 0, 1];
      for (const i of [...motif, ...motif]) await page.locator('.parca').nth(i).click();
    }
    await expect(page.locator('.basari')).toBeVisible({ timeout: 8000 });
  });
}
