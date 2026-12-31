import { test, expect, type Page } from '@playwright/test';
import { asama, rotalar, kapasite } from '../../canlan/src/rota';
import { hataTopla } from './yardimci';

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket(u => u.port === '5173' && u.searchParams.has('token'), () => {});
});
async function gir(page: Page, yas: number, hizli = true) {
  await page.goto('./canlan/?' + (hizli ? 'test' : 'onizleme') + '=1&ekran=liste&yas=' + yas);
  await page.locator('.yr-kart').tap();
  await expect(page.locator('.yr-ekran')).toHaveAttribute('data-tur', asama(yas));
}
const ok = (page: Page, y: number) => page.locator('.yr-yon[data-yon="' + y + '"]').tap();
const adim = (page: Page, n: number) => expect(page.locator('.yr-ekran')).toHaveAttribute('data-adim', String(n));

for (const yas of [3, 4, 5]) {
  test('Yıldız Rotası ' + yas + ' yaş bütün şekilleri tamamlayıp defterden yeniden açar', async ({ page }) => {
    test.setTimeout(240_000);
    const hatalar = hataTopla(page);
    const tur = asama(yas);
    const liste = rotalar(tur);
    await gir(page, yas);
    for (const [sira, r] of liste.entries()) {
      await expect(page.locator('.yr-ekran')).toHaveAttribute('data-sira', String(sira));
      let n = 0;
      while (n < r.komutlar.length) {
        const k = kapasite(sira, n, tur);
        if (tur === 'dokun') {
          const yildiz = page.locator('.yr-hedef');
          await expect(yildiz).toHaveAttribute('data-nokta', r.noktalar[n+1].join(','));
          await yildiz.tap();
        } else {
          for (const y of r.komutlar.slice(n,n+k)) await ok(page,y);
          if (tur === 'plan') await page.locator('.yr-firla').tap();
        }
        n += k;
        await adim(page, n);
      }
      await expect(page.locator('.yr-ad')).toHaveText(r.ad);
      await expect(page.locator('.yr-devam')).toBeVisible();
      await page.locator('.yr-devam').tap();
    }
    await expect(page.locator('.yr-ornek[data-tamam=true]')).toHaveCount(liste.length);
    await page.locator('.yr-ornek').first().tap();
    await adim(page, 0);
    await page.locator('.yr-baslik').tap();
    await expect(page.locator('.yr-defter')).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('minkino:geri', { cancelable: true })));
    await expect(page.locator('.yr-defter')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('.cc-liste')).toBeVisible();
    expect(hatalar).toEqual([]);
  });
}

test('Normal hızda hatayı onarır, önceki çizgileri ve yaşa özgü kaydı korur', async ({page}) => {
  const hatalar = hataTopla(page);
  await gir(page, 5, false);
  await page.locator('.yr-mino').tap();
  await expect(page.locator('.yr-oneri')).toHaveAttribute('data-yon','2');
  await ok(page, 6);
  await page.locator('.yr-sil').tap();
  await expect(page.locator('.yr-firla')).toBeDisabled();
  await ok(page, 2);
  await ok(page, 4);
  await page.locator('.yr-firla').tap();
  await expect(page.locator('.yr-ekran')).toHaveClass(/yr-yardim/);
  await adim(page, 1);
  await expect(page.locator('.yr-oneri')).toHaveAttribute('data-yon','0');
  await ok(page, 0);
  await ok(page, 2);
  await page.locator('.yr-firla').tap();
  await adim(page, 3);
  await page.locator('.yr-devam').tap();
  await gir(page, 4);
  await expect(page.locator('.yr-ekran')).toHaveAttribute('data-sira','0');
  await gir(page, 5);
  await expect(page.locator('.yr-ekran')).toHaveAttribute('data-sira','1');
  expect(hatalar).toEqual([]);
});

test('İngilizce ve azaltılmış harekette ilk yıldız turu oynanır', async ({page}) => {
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.addInitScript(() => localStorage.setItem('minkino-dil', 'en'));
  await gir(page,3,false);
  await expect(page.locator('.yr-ad')).toHaveText('Star Trail');
  for (let n = 1; n <= 3; n++) {
    await page.locator('.yr-hedef').tap();
    await adim(page, n);
  }
  await expect(page.locator('.yr-ad')).toHaveText('Steps');
  await page.locator('.yr-ezgi').tap();
  await expect(page.locator('.yr-nota')).toHaveCount(1);
  await expect(page.locator('.yr-roket')).toHaveCSS('opacity', '0');
  await expect(page.locator('.yr-ezgi')).toHaveAttribute('aria-pressed', 'false', { timeout: 10_000 });
});

test('Yıldız Rotası yardım okları düzeltir, ezgi kaydı değiştirmez ve geçişte susar', async ({ page }) => {
  const hatalar = hataTopla(page);
  const iz = page.locator('.yr-ekran');
  const dinle = page.locator('.yr-ezgi');
  const kayit = () => page.evaluate(() => localStorage.getItem('minkino-yildiz-rotasi-v1-plan'));
  await gir(page, 5, false);
  await page.locator('.yr-hedef').tap();
  await expect(page.locator('.yr-oneri')).toHaveAttribute('data-yon', '2');
  await expect(page.locator('.yr-firla')).toBeDisabled();
  await ok(page, 2);
  await ok(page, 4);
  await expect(page.locator('.yr-secildi')).toHaveCount(1);
  await page.locator('.yr-mino').tap();
  await expect(page.locator('.yr-duzelt')).toHaveCount(1);
  await expect(page.locator('.yr-sil')).toHaveClass(/yr-bekliyor/);
  await page.locator('.yr-sil').tap();
  await expect(page.locator('.yr-oneri')).toHaveAttribute('data-yon', '0');
  await ok(page, 0);
  await page.locator('.yr-firla').tap();
  await adim(page, 2);
  await ok(page, 2);
  await page.locator('.yr-firla').tap();
  await adim(page, 3);
  const tamam = await kayit();
  await page.evaluate(() => {
    const kok = document.querySelector('.yr-yildizlar')!;
    const liste: string[] = [];
    new MutationObserver(kayitlar => {
      for (const k of kayitlar) {
        const el = k.target as HTMLElement;
        if (el.classList.contains('yr-nota')) liste.push(el.dataset.nokta!);
      }
      kok.setAttribute('data-vurus', liste.join(';'));
    }).observe(kok, { attributes: true, subtree: true, attributeFilter: ['class'] });
  });
  await dinle.tap();
  await expect(iz).toHaveClass(/yr-dinliyor/);
  await expect(dinle).toHaveAttribute('aria-pressed', 'false', { timeout: 10_000 });
  await expect(page.locator('.yr-yildizlar')).toHaveAttribute('data-vurus', '0,2;2,2;2,0;4,0');
  expect(await kayit()).toBe(tamam);
  await dinle.tap();
  await expect(page.locator('.yr-nota')).toHaveCount(1);
  await dinle.tap();
  await expect(page.locator('.yr-nota')).toHaveCount(0);
  await dinle.tap();
  await page.locator('.yr-baslik').tap();
  await expect(dinle).toHaveAttribute('aria-pressed','false');
  await page.keyboard.press('Escape');
  await dinle.tap();
  await page.locator('.yr-devam').tap();
  await expect(iz).toHaveAttribute('data-sira', '1');
  await expect(page.locator('.yr-nota')).toHaveCount(0);
  await adim(page, 0);
  expect(hatalar).toEqual([]);
});

