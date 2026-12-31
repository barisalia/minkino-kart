import { expect, test, type Page } from '@playwright/test';
import { gercekAc, gorunur, izle, kaydiKur, kayit } from './sef-el';
/* Gerçek hızda, yalnız eli izleyerek: npx playwright test -c playwright.gelistirme.config.ts sef-el-izle --project=telefon-yatay */
test.setTimeout(260_000);

const SON = '.tepsi-yeni,.atolye-son,.be-yine';
const raflar = [
  ['Sebze çorbası', 'Bahçe salatası', 'Mini Pizza', 'Fiyonk Makarna', 'Meyveli Krep', 'Fırın Mücver', 'Renkli Şişler', 'Bahçe Ekmeği'],
  ['Rulo Dürüm', 'Kumpir', 'Mantı', 'Sıcak Tost', 'Simit', 'Tavada Tavuk', 'Meyve Karışımı', 'Menemen', 'Omlet', 'Kino’nun Gözlemesi'],
];
async function tarifiAc(page: Page, raf: number, ad: string, ilk = true) {
  if (ilk) await gercekAc(page);
  // Yarıda kalan tarif yenilemede kendiliğinden açılabilir; raf o an bir görünüp kaybolur.
  const kart = page.locator(`button[aria-label^="${ad}" i]`).first();
  if (!ilk) {
    await page.waitForTimeout(2_500);
    if (!await gorunur(page, '.siparis-karti')) return;
  }
  if (raf) await page.locator('.tarif-raf-oku').click();
  await kart.click();
}
for (const [raf, adlar] of raflar.entries()) for (const ad of adlar) {
  for (const yanlis of [false, true]) {
    test(yanlis ? `${ad}: yanlış yere basılsa ve yarıda çıkılsa da sona varılır` : `${ad}: el izlenince üç yıldızla biter`, async ({ page }) => {
      const hata: string[] = []; page.on('pageerror', e => hata.push(e.message));
      await tarifiAc(page, raf, ad);
      // Yanlış yolda altıncı adımda uygulama kapanıp açılır, çocuk aynı tarife yeniden dokunur.
      await izle(page, () => gorunur(page, SON), yanlis ? { yanlis, yarida: 6, donus: () => tarifiAc(page, raf, ad, false) } : {});
      const tabela = page.locator('.sef-yildizlar,.tepsi-yildizlar').first();
      if (await tabela.count()) {
        // Yanlış malzeme koyan çocuk da en az bir yıldız alır; eli izleyen üçünü de alır.
        const kac = await tabela.locator('i[data-dolu=true]').count();
        if (yanlis) expect(kac).toBeGreaterThan(0); else expect(kac).toBe(3);
      }
      expect(hata).toEqual([]);
    });
  }
}

for (const [sira, ad] of ['Kurabiye', 'Dondurma', 'Minik Kek', 'Meyveli Tart', 'Sütlaç'].entries()) {
  test(`Tatlı dükkânında ${ad} el izlenerek vitrine girer`, async ({ page }) => {
    await gercekAc(page);
    await page.locator('.sef-restoran-kapisi').click();
    await expect.poll(async () => !!(await kayit(page)).tepsiler).toBe(true);
    await kaydiKur(page, d => {
      const t = d.tepsiler;
      t.tatliSeviye = 5; t.ekran = 'kapali'; t.restoranda = false; delete t.restoran; t.pastane.acik = true;
    });
    const kart = page.locator('.tatli-vitrin-karti').nth(sira);
    await expect(kart).toBeVisible({ timeout: 90_000 });
    await kart.click();
    await expect(page.locator('.tatli-dukkan')).toHaveCount(0);
    await izle(page, () => gorunur(page, '.tatli-dukkan'), { yanlis: true });
    await expect(kart).toHaveAttribute('aria-label', /rafta 1 tane/);
  });
}

test('Restoranda iki sipariş el izlenerek servis edilir; yarıda çıkılınca kaldığı yerden sürer, kazanç birikir', async ({ page }) => {
  test.setTimeout(420_000);
  await gercekAc(page);
  await page.locator('.sef-restoran-kapisi').click();
  const ziyaret = async () => (await kayit(page)).tepsiler?.gun?.ziyaret ?? 0;
  await izle(page, async () => await ziyaret() > 0, { enCok: 120, yarida: 9 });
  const ilk = (await kayit(page)).tepsiler.jeton;
  expect(ilk).toBeGreaterThan(0);
  await izle(page, async () => await ziyaret() > 1, { enCok: 120 });
  expect((await kayit(page)).tepsiler.jeton).toBeGreaterThan(ilk);
});

test('Paylaşılan pizza el izlenerek dört dilime kesilir ve tepsiye gider', async ({ page }) => {
  await gercekAc(page);
  await page.locator('.sef-restoran-kapisi').click();
  await expect.poll(async () => !!(await kayit(page)).tepsiler).toBe(true);
  await kaydiKur(page, d => {
    const t = d.tepsiler, id = 'paylasilan-pizza';
    t.masalar[id] = { tabaklar: {} }; t.secili = id; t.ekran = 'masa'; t.oynanan = 'pizza'; t.restoranda = true;
    t.restoran = { sira: 9, menuId: id, evre: 'mutfak', sayildi: false };
  });
  await izle(page, () => gorunur(page, '.tepsi-yuva[data-parca=pizza][data-hazir=true]'), { yanlis: true });
});

test('İlk tadımda salon müşteriye yaklaşır, geri düğmesi yerinde kalır ve salon eski yerine döner', async ({ page }) => {
  await tarifiAc(page, 0, 'Renkli Şişler');
  // Raftan yapılan yemek yarım saniye sonra kendiliğinden sofraya gider; ölçü bu yüzden sayfanın içinden, kare kare alınır.
  await page.evaluate(() => {
    const o = { tasan: -1, ilkEn: 0, sonEn: 0, enBuyuk: 0, kayma: 99, x: 0, y: 0 }; Object.assign(window, { tadimOlcusu: o });
    const bak = () => {
      requestAnimationFrame(bak);
      const sahne = document.querySelector('.tepsi-sahnesi'), tepsi = document.querySelector('.salonda-servis-et');
      const geri = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Geri');
      if (!sahne || !geri) return;
      const en = sahne.getBoundingClientRect().width, d = geri.getBoundingClientRect(); o.sonEn = en;
      if (tepsi) {
        // Pişen tabaklar görünür ve tepsinin iç yüzeyinden taşmaz.
        const r = tepsi.getBoundingClientRect(); o.ilkEn = en; o.x = d.x; o.y = d.y;
        o.tasan = [...tepsi.children].filter(c => !c.classList.contains('ustalik-pecete')).map(c => c.getBoundingClientRect())
          .filter(k => k.width < k.height * .6 || k.x < r.x + r.width * .05 || k.right > r.right - r.width * .05 || k.y < r.y + r.height * .07 || k.bottom > r.bottom - r.height * .07).length;
      } else if ('salonYakin' in document.documentElement.dataset && en >= o.enBuyuk) { o.enBuyuk = en; o.kayma = Math.hypot(d.x - o.x, d.y - o.y); }
    };
    bak();
  });
  await izle(page, () => gorunur(page, SON));
  const o = await page.evaluate(() => (window as unknown as { tadimOlcusu: Record<'tasan' | 'ilkEn' | 'sonEn' | 'enBuyuk' | 'kayma', number> }).tadimOlcusu);
  expect(o.tasan).toBe(0);
  expect(o.enBuyuk / o.ilkEn).toBeGreaterThan(1.3);
  expect(o.kayma).toBeLessThan(3);
  expect(Math.abs(o.sonEn - o.ilkEn)).toBeLessThan(1);
  await expect(page.locator('html')).not.toHaveAttribute('data-salon-yakin', /.*/);
});

test('Krepte doğru meyve konunca fişteki Mino sevinir, yanlış meyvede sevinmez', async ({ page }) => {
  await tarifiAc(page, 0, 'Meyveli Krep');
  await izle(page, () => gorunur(page, '[data-krep-meyve]'));
  await page.waitForTimeout(1500);
  const yuz = page.locator('.kr-fis .misafir');
  await page.locator('[data-krep-meyve=kivi]').click();
  await page.waitForTimeout(250);
  await expect(yuz).not.toHaveClass(/fis-sevinen/);
  await page.locator('[data-krep-meyve=cilek]').click();
  await expect(yuz).toHaveClass(/fis-sevinen/);
  await expect(yuz).not.toHaveClass(/fis-sevinen/, { timeout: 4_000 });
});

test('Dekor alınınca salondaki yerine konur; parası yetmeyen alınmaz', async ({ page }) => {
  await gercekAc(page);
  await page.locator('.sef-restoran-kapisi').click();
  await expect.poll(async () => !!(await kayit(page)).tepsiler).toBe(true);
  await kaydiKur(page, d => {
    const t = d.tepsiler;
    t.tatliSeviye = 2; t.jeton = 14; t.ekran = 'kapali'; t.restoranda = false; delete t.restoran; t.pastane.acik = true;
  });
  await page.locator('.dekor-magaza-ac').click();
  const urunler = page.locator('.dekor-urun'), kac = await urunler.count();
  const fiyatlar = (await urunler.evaluateAll(l => l.map(e => Number(e.getAttribute('aria-label')!.match(/(\d+) jeton/)![1]))));
  const pahali = fiyatlar.findIndex(f => f > 14), ucuz = fiyatlar.findIndex(f => f <= 14);
  await urunler.nth(pahali).click(); await page.waitForTimeout(500);
  expect((await kayit(page)).tepsiler.jeton).toBe(14);
  await urunler.nth(ucuz).click();
  await expect(page.locator('.dekor-salon > *')).toHaveCount(1);
  await expect(urunler).toHaveCount(kac - 1);
  expect((await kayit(page)).tepsiler.jeton).toBe(14 - fiyatlar[ucuz]);
});

/* Özel masalar: hazır tepsiyle başlar, yalnız servis biçimi sınanır. */
const tost = { tabaklar: { tost: true }, tostServisi: { evre: 'sun', katlar: [{ tur: 'kasar', x: 48, y: 52 }, { tur: 'domates', x: 64, y: 36 }], kizartma: 'altin', isi: 3200 }, tostPuani: 3, sunuldu: false };
const salata = { tarifId: 'salata', istenenSus: 'limon', sus: { id: 'limon', x: .48, y: .52 }, puan: 3 };
const ozelMasalar: [string, any][] = [
  ['Aile kahvaltısı', { secili: 'aile-kahvaltisi', restoran: { sira: 7, menuId: 'aile-kahvaltisi', evre: 'gelis' }, masalar: { 'aile-kahvaltisi': { sunuldu: false, tabaklar: { omlet: true, icecek: true }, omletServisi: { evre: 'sun', yumurta: 2, cirpma: 1, sure: 6000, icler: [{ tur: 'peynir', x: 30, y: 44 }, { tur: 'domates', x: 35, y: 60 }] }, omletPuan: 3, icecekMeyvesi: 'limon', icecekPuani: 3, icecekMiktari: 3, adim: { tavuk: 0, icecek: 5 } } } }],
  ['Peynirli tost', { secili: 'peynirli-tost', restoran: { sira: 1, menuId: 'peynirli-tost', evre: 'mutfak' }, masalar: { 'peynirli-tost': tost } }],
  ['Piknik sepeti', { secili: 'bahce-tabagi', restoran: { sira: 5, menuId: 'bahce-tabagi', sonYemek: 'bahce-tabagi', evre: 'mutfak' }, masalar: { 'bahce-tabagi': { sunuldu: false, tavukPuani: 3, tabaklar: { tavuk: true, salata } } } }],
  ['Günün son tatlısı', { secili: 'kurabiye', tatliSeviye: 1, gun: { no: 3, ziyaret: 2, kazanc: 8, kapandi: false }, restoran: { sira: 8, menuId: 'kurabiye', sonYemek: 'corba-sofrasi', evre: 'mutfak' }, masalar: { kurabiye: { tabaklar: { kurabiye: true }, tatliPuani: 3, sunuldu: false } } }],
];
async function masaKur(page: Page, t: any) {
  await gercekAc(page);
  await page.evaluate(v => {
    const yaz = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {};
    yaz.call(localStorage, 'minkino-sef-v1', v);
  }, JSON.stringify({ sessiz: true, tepsiler: { restoranda: true, ekran: 'masa', jeton: 0, ...t } }));
  await page.reload();
}
const ziyaretSayisi = async (page: Page) => (await kayit(page)).tepsiler?.gun?.ziyaret ?? 0;
for (const [ad, t] of ozelMasalar) {
  test(`${ad} el izlenerek servis edilir ve jetonunu öder`, async ({ page }) => {
    await masaKur(page, t);
    const once = t.gun?.ziyaret ?? 0;
    if (ad === 'Piknik sepeti') {
      await page.locator('.tepsi-araba-sec').click();
      await expect(page.locator('.piknik-sepet')).toBeVisible();
    }
    await izle(page, async () => await ziyaretSayisi(page) > once, { enCok: 30, yanlis: true });
    const jeton = (await kayit(page)).tepsiler.jeton;
    expect(jeton).toBeGreaterThan(0);
    // Ödeme kayda bir kez yazılır; yeniden açılışta çoğalmaz.
    await page.reload();
    await expect(page.locator('#sef button:visible').first()).toBeVisible({ timeout: 90_000 });
    expect((await kayit(page)).tepsiler.jeton).toBe(jeton);
  });
}

test('Baba Murat’ın iki yarılı pizzası el izlenerek pişer ve servis edilir', async ({ page }) => {
  await masaKur(page, { secili: 'baba-ogle-pizzasi', restoran: { sira: 8, menuId: 'baba-ogle-pizzasi', evre: 'gelis' }, masalar: { 'baba-ogle-pizzasi': { tabaklar: {}, sunuldu: false } } });
  await izle(page, async () => await ziyaretSayisi(page) > 0, { enCok: 90 });
  expect((await kayit(page)).tepsiler.masalar['baba-ogle-pizzasi']?.pizzaPuani ?? 3).toBeGreaterThan(1);
});

test('Yan salonda tavşan salatasını el izlenerek alır', async ({ page }) => {
  await masaKur(page, {
    secili: 'tavsan-salata', yanMasadan: true, restoranda: undefined,
    salonKoltuklari: ['tavsan-salata', null, null, 'seftali-makarna', null, null],
    restoran: { sira: 0, menuId: 'corba-sofrasi', evre: 'siparis' },
    masalar: { 'corba-sofrasi': { sunuldu: false, tabaklar: {} }, 'seftali-makarna': { sunuldu: false, tabaklar: {}, beklemeSn: 90 }, 'tavsan-salata': { sunuldu: false, tabaklar: { salata: { ...salata, sus: { id: 'limon', x: .5, y: .5 } } } } },
  });
  await izle(page, async () => (await kayit(page)).tepsiler.jeton > 0, { enCok: 20 });
  expect((await kayit(page)).tepsiler.jeton).toBe(3);
});
