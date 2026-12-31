// Tekrarı kırma (1.2 planı madde 5; yönetici 25 Kasım 2026). Ekran boyunu proje verir (ipad-yatay, telefon-yatay).
//   · ısınma her derste başka bir oyunla gelir ve oynanır; bir önceki ısınmanın kelimesi üst üste sorulmaz
//   · tanışma açılışı adaya göre: Renkler'de balon, Yüzüm'de perde; çizimi gelmeyen açılış (Vahşi'de çalı) kutuyla oynar
//   · ders sonu ödül anı: yeni çıkartmalar albüme uçar, sayaç dolar; albüm düğmelere ve başlığa binmez
import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

// ortak geliştirme sunucusunda başka bir dosya kaydedilince sayfa testin ortasında yenilenmesin (sıcak yenileme kanalı kapalı)
test.beforeEach(({ page }) => page.routeWebSocket(/:\d+\//, () => {}));

const ANAHTAR = 'minkino-ingilizce-v1';
const ISINMA = 'minkino-ingilizce-isinma-v1';
const tik = { force: true, timeout: 4000 } as const;
// Obur yalnız gözle görünür karşılığı olan sözcüğü yer (sayı, renk): ısınması sayılarla gelir
const SAYILAR = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

async function kayitKur(page: Page, isinma: object) {
  await page.goto('./ingilizce/?test=1');
  await page.evaluate(([k, i, kelimeler, gecmis]) => {
    localStorage.clear();
    // Sayılar'ın yedi kelimesi öğrenilmiş, hepsinin vadesi gelmiş (kutu 1)
    const kel = Object.fromEntries((kelimeler as string[]).map((id) => [id, { kutu: 1, son: 0, dogru: 0, yanlis: 1 }]));
    localStorage.setItem(k as string, JSON.stringify({ surum: 1, dersler: { 'sayilar-1': 3, 'sayilar-2': 3, 'sayilar-3': 3 }, kelimeler: kel, cikartmalar: kelimeler, tekrar: { gun: '', adet: 0 }, gunler: [], tanisildi: true }));
    localStorage.setItem(i as string, JSON.stringify(gecmis));
  }, [ANAHTAR, ISINMA, SAYILAR, isinma] as const);
}

/** Isınmayı oynar (test kipinde doğru cevap kabın data-hedef'inde); bitince geçmişi döner */
async function isinmayiOyna(page: Page, beklenen: string) {
  const kok = page.locator('.ing');
  await expect(kok).toHaveAttribute('data-adim', 'tekrar', { timeout: 10000 });
  await expect(kok).toHaveAttribute('data-isinma', beklenen);
  const kap = page.locator(beklenen === 'balon' ? '.ing-gok' : beklenen === 'besle' ? '.ing-tepsi' : beklenen === 'sasirt' ? '.ing-sasirt .ing-oylar' : '.ing-secenekler').first();
  for (let i = 0; i < 80 && (await kok.getAttribute('data-adim')) === 'tekrar'; i++) {
    const hedef = await kap.getAttribute('data-hedef', { timeout: 1000 }).catch(() => null);
    if (hedef && beklenen === 'sasirt') {
      if (!(await page.locator('.ing-sasirt .ing-oylar.ing-bitti').count())) await page.locator(hedef === 'evet' ? '.ing-sasirt .ing-evet' : '.ing-sasirt .ing-hayir').click(tik).catch(() => {});
    } else if (hedef) await kap.locator(`[data-kelime="${hedef}"]`).first().click(tik).catch(() => {});
    await page.waitForTimeout(120);
  }
  await expect(kok).not.toHaveAttribute('data-adim', 'tekrar', { timeout: 10000 });
  return page.evaluate((i) => JSON.parse(localStorage.getItem(i) ?? '{}') as { oyun: string; kelimeler: string[]; sayac: number }, ISINMA);
}

test('ısınma: üç ders art arda, her birinde başka oyun (Besle, Ne Eksik?, Şakacı Polly); sorulan kelimeler üst üste tekrar etmez', async ({ page }) => {
  test.setTimeout(120000);
  const hatalar = hataTopla(page);
  // ısınma sırası sayaçtan döner (Bul, Balon, Kino'ya Öğret, Besle, Ne Eksik?, Şakacı Polly): 3 → Besle, 4 → Ne Eksik?,
  // 5 → Şakacı Polly (cümle derslerinde bu oyunlar yok). Renkler'in cümle
  // dersleri: ısınma öbür adaların öğrenilmiş kelimelerinden gelir (dersin kendi adası hariç)
  await kayitKur(page, { oyun: 'bul', kelimeler: [], sayac: 3 });
  await page.goto('./ingilizce/?test=1&taslak&ders=renkler-4&adim=tekrar');
  const g1 = await isinmayiOyna(page, 'besle');
  expect(g1).toMatchObject({ oyun: 'besle', sayac: 4 });
  await page.goto('./ingilizce/?test=1&taslak&ders=renkler-5&adim=tekrar');
  const g2 = await isinmayiOyna(page, 'eksik');
  expect(g2).toMatchObject({ oyun: 'eksik', sayac: 5 });
  await page.goto('./ingilizce/?test=1&taslak&ders=renkler-6&adim=tekrar');
  const g3 = await isinmayiOyna(page, 'sasirt');
  expect(g3.oyun).toBe('sasirt');
  for (const [a, b] of [[g1, g2], [g2, g3]]) {
    expect(a.kelimeler.length).toBeGreaterThan(0);
    expect(b.kelimeler.filter((id) => a.kelimeler.includes(id)), `${a.oyun} → ${b.oyun}`).toEqual([]);
  }
  expect(hatalar).toEqual([]);
});

test('tanışma açılışı adaya göre: Renkler balon (red kırmızı balondan), Yüzüm perde; Vahşi\'nin çalısı gelene dek kutu', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./ingilizce/?test=1&ders=renkler-1&adim=tanis');
  const balon = page.locator('.ing-kapak.ing-ac-balon');
  await expect(balon).toBeVisible();
  await expect(balon.locator('.ing-ac-balon-govde')).toHaveAttribute('src', /balon-kirmizi/);
  await balon.click(tik);
  await expect(balon).toHaveClass(/ing-acik/);
  await expect(balon.locator('.ing-kapak-resim')).toHaveCSS('opacity', '1', { timeout: 3000 });
  await page.goto('./ingilizce/?test=1&ders=yuzum-1&adim=tanis');
  const perde = page.locator('.ing-kapak.ing-ac-perde');
  await expect(perde).toBeVisible();
  await perde.click(tik);
  await expect(perde).toHaveClass(/ing-acik/);
  // açılan perde kanatları resmin üstünden çekilir. Sabit 800 ms yetmiyordu: makine doluyken tarayıcı o sürede hiç kare çizmeyebiliyor (23 Aralık)
  await expect.poll(async () => {
    const [r, sol] = await Promise.all([perde.locator('.ing-kapak-resim').boundingBox(), perde.locator('.ing-ac-perde-sol').boundingBox()]);
    return sol!.x + sol!.width - (r!.x + r!.width * 0.25);
  }, { timeout: 3000 }).toBeLessThan(0);
  await page.goto('./ingilizce/?test=1&taslak&ders=vahsi-1&adim=tanis');
  await expect(page.locator('.ing-kapak').first()).toBeVisible();
  await expect(page.locator('.ing-ac-cali')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('ödül anı: dört yeni çıkartma albüme uçar, sayaç 4; albüm düğmelere ve başlığa binmez, sonuçta yalnız Ceren durur', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./ingilizce/?test=1');
  await page.evaluate(() => localStorage.clear());
  await page.goto('./ingilizce/?test=1&ders=renkler-1&adim=veda');
  const kok = page.locator('.ing');
  for (let i = 0; i < 40 && (await kok.getAttribute('data-adim')) !== 'sonuc'; i++) {
    await page.locator('.ing-el-salla:not([hidden]):not(.ing-sallandi)').click({ force: true, timeout: 500 }).catch(() => {});
    await page.waitForTimeout(300);
  }
  await expect(kok).toHaveAttribute('data-adim', 'sonuc');
  const odul = page.locator('.ing-odul');
  await expect(odul).toHaveAttribute('data-bitti', '1', { timeout: 8000 });
  await expect(odul.locator('.ing-odul-sayac')).toHaveText('4');
  // 14 Aralık: misafir Ceren'in önünü kapatıyordu, sonuçta gizlendi (stil.css)
  await expect(odul.locator('.ing-odul-misafir')).toBeHidden();
  await expect(page.locator('.ing-odul-ucan')).toHaveCount(0, { timeout: 3000 });
  await page.waitForTimeout(700);
  const kutu = async (s: string) => (await page.locator(s).first().boundingBox())!;
  const kesisir = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  const album = await kutu('.ing-odul-album');
  // düğmeler ve çıkartmalar tek tek ölçülür (kapları satır boyu geniştir)
  for (const s of ['.ing-sonuc-dugmeler > *', '.ing-sonuc-baslik', '.ing-sonuc-yildiz', '.ing-sonuc-cikartma']) {
    for (const el of await page.locator(s).all()) {
      const k = (await el.boundingBox())!;
      expect(kesisir(album, k), `albüm × ${s}`).toBe(false);
    }
  }
  expect(hatalar).toEqual([]);
});
