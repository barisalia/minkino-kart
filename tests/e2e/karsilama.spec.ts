import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

const geri = (page: Page) => page.evaluate(() => !window.dispatchEvent(new CustomEvent('minkino:geri', { cancelable: true })));
const ALTI = ['Dersler', 'Etkinlikler', 'Etkinlik Kitapları', 'Oyunlar', 'Hikâyeler', 'Çizgi Filmler'];

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket(u => u.port === '5173' && u.searchParams.has('token'), () => {});
});

test('Açılışta Dersler seçili gelir; bahçe, kelebek ve ayrı ilk ekran yoktur', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1');
  await expect(page.locator('.ym-ana, .ym-bahce, .ym-kelebek')).toHaveCount(0);
  await expect(page.locator('.ym-ust h1')).toHaveText('Dersler');
  await expect(page.locator('.ym-panel')).toHaveAttribute('data-bolum', 'ders');
  await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Dersler');
  await expect(page.locator('.ym-yan .ym-kategori[aria-label="Dersler"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.ym-yan .ym-etiket')).toHaveText(ALTI);
  expect(hatalar).toEqual([]);
});

test('Girişte beş yaş treni, yaş değiştirme ve sistem geri tuşu', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1&yassor=1');
  const pencere = page.getByRole('dialog', { name: 'Kaç yaşındasın?' });
  await expect(pencere).toBeVisible();
  await expect(pencere).toHaveClass(/yt-hazir/);
  await expect(pencere.locator('.ym-yas-kart')).toHaveCount(5);
  await expect(pencere.locator('.yt-dost')).toHaveCount(5);
  await expect(page.locator('.ym-govde')).toHaveJSProperty('inert', true);
  expect(await geri(page)).toBe(true);
  await expect(pencere).toBeVisible();
  await pencere.getByRole('button', { name: '4 yaş', exact: true }).tap();
  await expect(page.locator('.ym-yas')).toHaveText('4');
  await expect(page.locator('.ym-panel[data-bolum="ders"]')).toBeVisible();
  await expect(page.locator('.ym-yan .ym-kategori[aria-label="Dersler"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.ym-yan [aria-label="Oyunlar"]').tap();
  await expect(page.locator('.ym-panel[data-bolum="oyun"]')).toBeVisible();
  await page.locator('.ym-yas').tap();
  await expect(pencere.locator('.ym-yas-kart[aria-pressed="true"]')).toHaveText('4');
  expect(await geri(page)).toBe(true);
  await expect(pencere).toHaveCount(0);
  await expect(page.locator('.ym-govde')).toHaveJSProperty('inert', false);
  await expect(page.locator('.ym-panel[data-bolum="oyun"]')).toBeVisible();
  expect(await geri(page)).toBe(true);
  await expect(page.locator('.ym-panel[data-bolum="ders"]')).toBeVisible();
  await expect(page.locator('.ym-yan .ym-kategori[aria-label="Dersler"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.ym-yan .ym-etiket')).toHaveText(ALTI);
  expect(await geri(page)).toBe(false);
  expect(hatalar).toEqual([]);
});

test('Soldaki altı düğmenin adı 1180×820 ve 844×390 ekranlarda görünür ve taşmaz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.goto('./?test=1');
  for (const [width, height] of [[1180, 820], [844, 390]] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height]);
    await page.evaluate(async () => {
      await document.fonts?.ready;
      await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
    });
    const sonuc = await page.locator('.ym-yan').evaluate(nav => {
      const dugmeler = [...nav.querySelectorAll<HTMLElement>('.ym-kategori')];
      const hata: string[] = [];
      if (dugmeler.length !== 6) hata.push('adet=' + dugmeler.length);
      const kutular = dugmeler.map(d => d.getBoundingClientRect());
      for (let i = 0; i < dugmeler.length; i++) {
        const d = dugmeler[i], r = kutular[i], ad = d.getAttribute('aria-label') ?? '';
        if (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) hata.push(ad + ' ekran-tasma ' + JSON.stringify(r));
        if (document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') !== d) hata.push(ad + ' merkez-ortulu');
        const etiket = d.querySelector<HTMLElement>('.ym-etiket');
        if (!etiket) { hata.push(ad + ' etiket-yok'); continue; }
        const cs = getComputedStyle(etiket);
        const er = etiket.getBoundingClientRect();
        if (cs.display === 'none' || cs.visibility === 'hidden' || er.width < 1 || er.height < 1) hata.push(ad + ' etiket-gizli');
        if (etiket.scrollWidth > etiket.clientWidth + 1) hata.push(`${ad} etiket-tasma (${etiket.scrollWidth}>${etiket.clientWidth})`);
        if (er.left < r.left - 1 || er.right > r.right + 1 || er.top < r.top - 1 || er.bottom > r.bottom + 1) hata.push(ad + ' etiket-kutu-disi');
      }
      for (let i = 0; i < kutular.length; i++) for (let j = i + 1; j < kutular.length; j++) {
        const a = kutular[i], b = kutular[j];
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
          hata.push(`cakisma ${i}-${j}`);
        }
      }
      return hata;
    });
    expect(sonuc, `${width}×${height}`).toEqual([]);
  }
  expect(hatalar).toEqual([]);
});

test('Etkinlik Kitapları kartı kitabı açar, ev düğmesi menüye döner', async ({ page }) => {
  const hatalar = hataTopla(page);
  await page.addInitScript(() => {
    if (!localStorage.getItem('minkino-menu-yas')) localStorage.setItem('minkino-menu-yas', '4–5 yaş');
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('./?test=1');
  await page.locator('.ym-yan [aria-label="Etkinlik Kitapları"]').tap();
  const panel = page.locator('.ym-panel[data-bolum="etkitap"]');
  await expect(panel).toBeVisible();
  const ilkKart = panel.locator('.ym-icerik[data-oyun^="etkinlik/"]').first();
  await expect(ilkKart).toBeVisible();
  const oyunId = (await ilkKart.getAttribute('data-oyun'))!;
  const kitapAdi = oyunId.replace(/^etkinlik\//, '');
  await ilkKart.tap();
  await page.waitForURL(new RegExp(`/etkinlik/\\?kitap=${kitapAdi}(?:&|$)`), { timeout: 20_000 });
  await expect(page.locator('#kitap.hazir')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('body')).toHaveAttribute('data-sayfa', 'icindekiler');
  await page.locator('#ev').tap();
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 15_000 }).toMatch(/^\/(index\.html)?$/);
  await expect(page.locator('.ym-panel[data-bolum="etkitap"]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.ym-yan .ym-kategori[aria-label="Etkinlik Kitapları"]')).toHaveAttribute('aria-pressed', 'true');
  expect(hatalar).toEqual([]);
});
