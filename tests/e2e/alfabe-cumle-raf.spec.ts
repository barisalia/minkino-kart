import { test, expect, type Page } from '@playwright/test';

// "Ceren'le oku" girişi (Barış'ın kararı, 20 Kasım; alfabe/src/cumle-karti.ts → cumleGirisi, cumle-okuma.ts). Türkçe 1.2'de
// rafın yerini okuma haritası aldı (Barış'ın seçimi, 25 Kasım; alfabe/src/harita.ts): Ceren'le oku yolun sonundaki kitap
// kalesi. Kale raf kartıyla aynı sözü söyler: hiç cümle açılmamışsa kalan harfleri. 2–3 yaşta cümle bölümü yok: kale Ceren'in Sınıfı'nı açar (albüm 30 Aralık'ta kalktı).
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});
const HEPSI = Array.from({ length: 29 }, (_, i) => String(i + 1).padStart(2, '0'));

async function haritayiAc(page: Page, biten: string[], yas = 6) {
  await page.addInitScript(([biten, yas]) => {
    if (sessionStorage.getItem('cumle-raf')) return;
    sessionStorage.setItem('cumle-raf', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas }));
    const ek = yas >= 5 ? '' : yas === 4 ? '-yas-4' : '-yas-2-3';
    localStorage.setItem('minkino-alfabe-v1' + ek, JSON.stringify({ akisSurumu: 2, biten, bekleyen: [], son: biten[biten.length - 1] ?? '01', adimlar: {} }));
  }, [biten, yas] as const);
  await page.goto('./alfabe/');
  // Geliştirme sunucusu yüzlerce dosyayı tek tek verir: soğuk açılış 4–6 sn sürebilir.
  await expect(page.locator('.hr-kale')).toBeVisible({ timeout: 15_000 });
}

test('açık durum: kale cümle sayısını söyler, dokununca Ceren’le oku açılır, geri haritaya döner', async ({ page }) => {
  await haritayiAc(page, HEPSI);
  const kale = page.locator('.hr-kale');
  await expect(kale).toHaveAttribute('data-durum', 'acik');
  await expect(kale).toHaveAttribute('aria-label', /Ceren’le oku, \d+ cümle/);
  await kale.click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'cumle');
  await expect(page.locator('.at-sahne-cumle .co-sahne')).toBeVisible();
  // Ceren'le oku önce "Oku ve bul" ısınmasıyla (oku-bul.ts) ya da doğrudan bir cümleyle açılır
  await expect(page.locator('.co-sahne')).toHaveAttribute('data-evre', /okubul|ceren|cocuk/, { timeout: 15_000 });
  await page.locator('.at-geri').click();
  await expect(page.locator('.hr-kale')).toBeFocused();
});

test('boş durum: hiç cümle açılmamışsa kale kalan harfleri söyler, soluk durur, bölüm Ceren’in sözüyle açılır', async ({ page }) => {
  await haritayiAc(page, ['01', '02']);
  const kale = page.locator('.hr-kale');
  await expect(kale).toHaveAttribute('data-durum', 'bos');
  // Ses grubu sırasında en erken açılan cümle ("Anne, nane tat."): A ve B bitmiş, kalan N, E, T (cumleDurumu).
  await expect(kale).toHaveAttribute('aria-label', 'Ceren’le oku. Önce N, E, T harflerini öğrenelim.');
  await kale.click();
  await expect(page.locator('.co-sahne')).toHaveAttribute('data-evre', 'bos');
});

// "Önce" harfleri ses grubu sırasıyla (cumleDurumu): 5+ yaşta en erken cümle dört harf ister, 4 yaşta üç.
for (const [yas, biten, beklenen] of [
  [6, [], ['A', 'N', 'E', 'T']], [6, ['01'], ['N', 'E', 'T']],
  [4, [], ['A', 'N', 'E']], [4, ['01'], ['N', 'E']],
] as const) {
  test(`boş durum ${yas === 6 ? '5+' : '4'} yaş, ${biten.length ? 'A bitmiş' : 'boş kayıt'}: Önce ${beklenen.join(' ')}`, async ({ page }) => {
    await haritayiAc(page, [...biten], yas);
    const kale = page.locator('.hr-kale');
    await expect(kale).toHaveAttribute('data-durum', 'bos');
    await expect(kale).toHaveAttribute('aria-label', 'Ceren’le oku. Önce ' + beklenen.join(', ') + (beklenen.length > 1 ? ' harflerini' : ' harfini') + ' öğrenelim.');
  });
}

test('A, N, E, T bitince Ceren’le oku açılır', async ({ page }) => {
  await haritayiAc(page, ['01', '17', '06', '24']);
  await expect(page.locator('.hr-kale')).toHaveAttribute('data-durum', 'acik');
});

test('2–3 yaşta Ceren’le oku yok: kale Ceren’in Sınıfı’nı açar', async ({ page }) => {
  await haritayiAc(page, HEPSI, 3);
  await expect(page.locator('.at-hece-ac')).toBeVisible();
  await expect(page.locator('.hr-kale')).toHaveAttribute('aria-label', 'Kitap kalesi: Ceren’in Sınıfı');
  await page.locator('.hr-kale').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-ekran', 'oda');
});

for (const [w, h] of [[1024, 768], [1180, 820], [1194, 834], [1280, 800], [1366, 1024]] as const) {
  test(`yatay tablet ${w}×${h}: harita kaydırmadan sığar, bütün taşlar, kale ve girişler ekranda`, async ({ page }, bilgi) => {
    test.skip(bilgi.project.name !== 'ipad-yatay', 'boy testin içinde ayarlanır; bir projede koşmak yeter');
    await page.setViewportSize({ width: w, height: h });
    await haritayiAc(page, ['01', '02']);
    const olcu = await page.evaluate(() => {
      const ekranda = (e: Element) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; };
      const kap = document.querySelector('.hr-kap')!;
      return {
        sayfaKayar: document.documentElement.scrollHeight > innerHeight + 1,
        haritaKayar: kap.scrollHeight > kap.clientHeight + 1,
        disarida: [...document.querySelectorAll('.hr-tas, .hr-kale, .hr-giris')].filter((e) => !ekranda(e)).length,
      };
    });
    expect(olcu).toEqual({ sayfaKayar: false, haritaKayar: false, disarida: 0 });
  });
}

// Ses grubu sırası (Barış, 20 Kasım; alfabe/src/harf-sirasi.ts): haritanın beş bölgesi, öğrenme sırasıyla.
test('harita beş ses grubunda dizilir: A N E T İ L · O K U R I M · Ü S Ö Y D Z · Ç B G C Ş · P H V Ğ F J; boş kayıtta A sıradaki', async ({ page }) => {
  await haritayiAc(page, []);
  const gruplar = await page.locator('.hr-tas').evaluateAll((l) => [0, 1, 2, 3, 4].map((g) => l.filter((b) => b.getAttribute('data-grup') === String(g)).map((b) => b.querySelector('b')!.textContent).join(' ')));
  expect(gruplar).toEqual(['A N E T İ L', 'O K U R I M', 'Ü S Ö Y D Z', 'Ç B G C Ş', 'P H V Ğ F J']);
  await expect(page.locator('.hr-tas[data-id="01"]')).toHaveAttribute('data-durum', 'siradaki');
});

test('uygulama kipinde (abonelik yok) ücretsiz dört harf A, N, E, T; İ ve sonrası kilitli', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ akisSurumu: 2, biten: [], bekleyen: [], son: '01', adimlar: {} }));
  });
  await page.goto('./alfabe/?test=1&uygulama=ios&harita=1');
  await expect(page.locator('.hr-tas')).toHaveCount(29, { timeout: 30_000 });
  const ilk = await page.locator('.hr-tas[data-grup="0"]').evaluateAll((l) => l.map((b) => b.querySelector('b')!.textContent + (b.hasAttribute('data-kilitli') ? '🔒' : '')));
  expect(ilk).toEqual(['A', 'N', 'E', 'T', 'İ🔒', 'L🔒']);
  await expect(page.locator('.hr-tas[data-kilitli]')).toHaveCount(25);
});
