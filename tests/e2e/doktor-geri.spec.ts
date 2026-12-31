import { expect, test } from '@playwright/test';
import { canliYenilemeyiDurdur } from './doktor-vaka';
import { KAYIT_ANAHTARI } from '../../doktor/src/klinik/veri';
import { BUYUME_ANAHTARI } from '../../doktor/src/klinik/esyalar';
import { KARNE_ANAHTARI } from '../../doktor/src/karne/veri';

// Aynı kök hem bekleme odasını hem hastayı taşır. Polly'nin son resmi geç
// çözülürse, geri dönülen odanın üzerinde eski vaka yeniden açılmamalı.
test('vaka yüklenirken geri dönünce geciken çizim bekleme odasını değiştirmez', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const iyilesen = ['zipzip', 'mino', 'bulut', 'mila'];
  await page.addInitScript(kayit => {
    localStorage.setItem('minkino-doktor-vaka-v1', JSON.stringify({ s: 1, iyilesen: kayit }));
    const w = window as unknown as { geciken: boolean; devam: () => void };
    const bekle = new Promise<void>(r => { w.devam = r; });
    const coz = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = async function () {
      await coz.call(this);
      if (this.src.includes('kanat-fon')) { w.geciken = true; await bekle; }
    };
  }, iyilesen);
  await page.goto('./doktor/index.html?oyun=klinik&test&yas=4');
  const kok = page.locator('#doktor');
  await expect(kok).toHaveAttribute('data-asama', 'bekleme', { timeout: 30_000 });
  const p = await page.evaluate(() => (window as unknown as { __klinik: { hasta: (h: string) => { x: number; y: number } } }).__klinik.hasta('polly'));
  await page.touchscreen.tap(p.x, p.y);
  await expect(kok).toHaveAttribute('data-oyun', 'kanat', { timeout: 15_000 });
  await page.waitForFunction(() => (window as unknown as { geciken: boolean }).geciken);
  await expect(kok).toHaveAttribute('data-durum', 'yukleniyor');
  await kok.locator('.vk-geri').click();
  await expect(kok).toHaveAttribute('data-oyun', 'klinik');
  await page.evaluate(async () => {
    (window as unknown as { devam: () => void }).devam();
    await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  });
  await expect(kok.locator('.kl-sahne')).toBeVisible();
  await expect(kok.locator('.vk-sahne:not(.kl-sahne)')).toHaveCount(0);
  await expect(kok).toHaveAttribute('data-asama', 'bekleme');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-doktor-vaka-v1')!).iyilesen)).toEqual(iyilesen);
});

test('klinikte son pozu görünce geri dönmek çıkartmayı, seriyi ve tek yıldızı korur', async ({ page }, bilgi) => {
  test.setTimeout(90_000);
  await canliYenilemeyiDurdur(page);
  await page.setViewportSize(bilgi.project.name.startsWith('ipad') ? { width: 1024, height: 768 } : { width: 844, height: 390 });
  const once = ['zipzip', 'mino', 'mila', 'bulut-bocek', 'polly', 'mino-cingirak', 'bulut'];   // odada tek hasta sırada: sıra Lokum'da (14 Aralık)
  const anahtarlar = [KAYIT_ANAHTARI, BUYUME_ANAHTARI, KARNE_ANAHTARI];
  await page.addInitScript(({ k, once }) => {
    if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ s: 1, iyilesen: once }));
  }, { k: KAYIT_ANAHTARI, once });
  const oku = () => page.evaluate(([v, b, k]) => ({
    liste: JSON.parse(localStorage.getItem(v)!).iyilesen,
    yildiz: JSON.parse(localStorage.getItem(b)!).yildiz,
    seri: JSON.parse(localStorage.getItem(k)!).seri,
  }), anahtarlar);
  const kok = page.locator('#doktor');
  await page.goto('./doktor/?kayit&yas=4');
  await expect(kok).toHaveAttribute('data-asama', 'bekleme', { timeout: 30_000 });
  // Eski kayıttan gelen altı oda ödülü sırayla oynayıp seçimi engellemesin.
  await expect(kok.locator('.kl-esya:not([hidden])')).toHaveCount(6);
  expect(await oku()).toEqual({ liste: once, yildiz: once.length, seri: 0 });
  await kok.locator('.kl-hasta-dugme[data-hasta="lokum"]').tap();
  await expect(kok).toHaveAttribute('data-oyun', 'karin', { timeout: 15_000 });
  await expect(kok).toHaveAttribute('data-durum', 'hazir', { timeout: 30_000 });
  // Yalnız kapanış anını tetikle. Tam turun dokunma denetimi doktor-karin'de.
  const sonuc = await page.evaluate(() => {
    const oda = (window as unknown as { __klinik: { vakayiBitir(): boolean } }).__klinik;
    const tamam = oda.vakayiBitir();
    document.querySelector<HTMLButtonElement>('#doktor .vk-geri')!.click();
    return tamam;
  });
  expect(sonuc).toBe(true);
  const sonra = { liste: [...once, 'lokum'], yildiz: once.length + 1, seri: 1 };
  expect(await oku()).toEqual(sonra);
  await expect(kok).toHaveAttribute('data-asama', 'bekleme', { timeout: 25_000 });
  expect(await oku()).toEqual(sonra);
  await page.reload();
  await expect(kok).toHaveAttribute('data-asama', 'bekleme', { timeout: 30_000 });
  expect(await oku()).toEqual(sonra);
  await expect(kok.locator('.kl-hasta-dugme[data-hasta="lokum"]')).toHaveAttribute('data-tur', 'oyun');
});
