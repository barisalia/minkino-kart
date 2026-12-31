import { test, expect } from '@playwright/test';
import { GORUNEN_VAKALAR, VAKASI, VAKA_HASTASI, KAYIT_ANAHTARI } from '../../doktor/src/klinik/veri';
import { canliYenilemeyiDurdur } from './doktor-vaka';

// Bağımsız ?oyun bağlantısı geçse bile eksik bir oda karesi hastayı sıradan gizleyebilir.
// Her test kendi yalıtılmış tarayıcı kaydında, bekleme odasından girer.
for (const vaka of ['lokum', 'bulut-bocek', 'polly', 'lokum-kuzu', 'mino-cingirak', 'zipzip-hickirik'] as const) {
  test('Bekleme odasından muayeneye ve geri · ' + vaka, async ({ page }, bilgi) => {
    const ipad = bilgi.project.name.startsWith('ipad');
    await page.setViewportSize(ipad ? { width: 1024, height: 768 } : { width: 844, height: 390 });
    const once = GORUNEN_VAKALAR.filter(v => v !== vaka && !(vaka === 'lokum' && v === 'lokum-kuzu'));
    await page.addInitScript(({ ad, kayit }) => localStorage.setItem(ad, kayit),
      { ad: KAYIT_ANAHTARI, kayit: JSON.stringify({ s: 1, iyilesen: once }) });
    await canliYenilemeyiDurdur(page);
    const hata: string[] = [];
    page.on('pageerror', e => hata.push(e.message));
    const yuklenmeyen: string[] = [];
    page.on('response', r => { if (r.status() >= 400) yuklenmeyen.push(r.status() + ' ' + r.url()); });
    page.on('requestfailed', r => yuklenmeyen.push(r.url() + ' ' + r.failure()?.errorText));
    const kok = page.locator('#doktor');
    await page.goto('./doktor/index.html?oyun=klinik&test&yas=4');
    const oda = async () => {
      await expect(kok).toHaveAttribute('data-oyun', 'klinik', { timeout: 45_000 });
      await expect(kok).toHaveAttribute('data-asama', /bekleme|doldu/, { timeout: 30_000 });
      const durum = await page.evaluate(h => {
        const k = (window as unknown as { __klinik: {
          levha(): number; sira(): string[]; hasta(h: string): { x: number; y: number };
          acik(): string[]; iyilesen(): string[];
        } }).__klinik;
        return { nokta: k.hasta(h), sira: k.sira(), levha: k.levha(), acik: k.acik(), kayit: k.iyilesen() };
      }, VAKA_HASTASI[vaka]);
      expect(durum.acik, yuklenmeyen.slice(0, 3).join(', ')).toContain(vaka);
      expect(durum.sira).toContain(vaka);
      expect(durum.levha).toBe(vaka === 'zipzip-hickirik' ? 2 : 1);
      expect(durum.kayit).toEqual(once);
      expect(durum.nokta).toBeTruthy();
      return durum.nokta;
    };
    const nokta = await oda();
    await page.touchscreen.tap(nokta.x, nokta.y);
    await expect(kok).toHaveAttribute('data-oyun', VAKASI[vaka], { timeout: 15_000 });
    await expect(kok).toHaveAttribute('data-durum', 'hazir', { timeout: 30_000 });
    await expect(kok.locator('.vk-canta')).toBeVisible();
    await kok.locator('.vk-geri').tap();
    await oda();
    expect(hata).toEqual([]);
  });
}

// İlk sahne yüklenirken sayfanın varsayılan kenar boşluğu hesaba katılmamalı.
// İki katmanı tam geçiş başlarken ölç. Gerçek oyunda 300 ms üst üste görünürler.
test('Açılışta kapı ve Kino kaymadan oda görünür', async ({ page }, bilgi) => {
  const ipad = bilgi.project.name.startsWith('ipad');
  await page.setViewportSize(ipad ? { width: 1024, height: 768 } : { width: 844, height: 390 });
  await canliYenilemeyiDurdur(page);
  await page.addInitScript(() => {
    document.addEventListener('kl-gorundu', () => {
      const kutu = (sec: string) => {
        const r = document.querySelector(sec)!.getBoundingClientRect();
        return [r.x, r.y, r.width, r.height].map(Math.round);
      };
      document.documentElement.dataset.klinikGecisi = JSON.stringify([kutu('.kl-acilis'), kutu('.kl-sahne')]);
    }, { once: true, capture: true });
  });
  await page.goto('./doktor/index.html?oyun=klinik&yas=4&kayit');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-klinik-gecisi', /\[/, { timeout: 45_000 });
  const [ilk, son] = JSON.parse((await html.getAttribute('data-klinik-gecisi'))!);
  await expect(page.locator('.kl-acilis')).toHaveCount(0);
  if (process.env.DOKTOR_KANIT === '1') {
    await page.screenshot({ path: 'output/doktor/denetim-3saat/kare/oda-' + (ipad ? 'ipad' : 'telefon') + '.png', scale: 'css' });
  }
  expect(ilk).toEqual(son);
});
