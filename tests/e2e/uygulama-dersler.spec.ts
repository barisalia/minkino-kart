// Ana menüde altı bölüm (27 Aralık 2026: ayrı giriş ekranı yok; Dersler, Etkinlikler, Etkinlik Kitapları, Oyunlar, Kitaplar,
// Çizgi Filmler — uygulama/src/menu-bolumleri.ts). Bayrak (DERSLER_MENUDE) açık; test kipinde ?dersler=0 eski dört bölümü açar.
import { expect, test, type Page } from '@playwright/test';
import { menuOyunlari, yasaGore } from '../../uygulama/src/oyunlar';
import { bolumKartlari, deneyliKartlar, doktorluKartlar } from '../../uygulama/src/menu-bolumleri';
import { hataTopla } from './yardimci';

const DORT = ['Etkinlikler', 'Hikâyeler', 'Oyunlar', 'Çizgi Filmler'];
const ALTI = ['Dersler', 'Etkinlikler', 'Etkinlik Kitapları', 'Oyunlar', 'Hikâyeler', 'Çizgi Filmler'];
const kartlar = (yas: number) => yasaGore(doktorluKartlar(deneyliKartlar(menuOyunlari(false))), yas);
// yaş: menünün eski etiketleri hâlâ okunur (src/engine/menu-yas.ts): '2–3 yaş' → 3, '4–5 yaş' → 4, '6–7 yaş' → 6
const YAS: Record<number, string> = { 3: '2–3 yaş', 4: '4–5 yaş', 6: '6–7 yaş' };
const ac = async (page: Page, sorgu: string, yas = 4, bolum?: string) => {
  await page.addInitScript(([yas, bolum]) => {
    localStorage.setItem('minkino-menu-yas', yas);
    if (bolum && !sessionStorage.getItem('dersler-test-acildi')) {
      sessionStorage.setItem('minkino-menu-bolum', bolum);
      sessionStorage.setItem('dersler-test-acildi', '1');
    }
  }, [YAS[yas], bolum] as const);
  await page.goto('./?test=1' + sorgu);
};
const yanBolumler = (page: Page) => page.locator('.ym-yan .ym-kategori').evaluateAll((l) => l.map((b) => b.getAttribute('aria-label')));
const paneldekiler = (page: Page) => page.locator('.ym-panel .ym-icerik').evaluateAll((l) => l.map((k) => k.getAttribute('data-oyun')));
const geriTusu = (page: Page) => page.evaluate(() => !window.dispatchEvent(new CustomEvent('minkino:geri', { cancelable: true })));

test.describe('bölüm kapalı (?dersler=0)', () => {
  test('yan şerit eski dört bölüm, doğrudan Etkinlikler açılır, Türkçe ve Matematik Etkinlikler’de', async ({ page }) => {
    const hatalar = hataTopla(page);
    await ac(page, '&dersler=0');
    await expect(page.locator('.ym-ana')).toHaveCount(0);
    await expect(page.locator('.ym-yan .ym-kategori')).toHaveCount(4);
    expect(await yanBolumler(page)).toEqual(DORT);
    await expect(page.locator('.ym-yan')).not.toHaveClass(/ym-alti/);
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Etkinlikler');
    await expect(page.locator('.ym-yan .ym-kategori[aria-label="Etkinlikler"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await paneldekiler(page)).toEqual(bolumKartlari('etkinlik', kartlar(4), false).map((k) => k.id));
    expect(await paneldekiler(page)).toEqual(expect.arrayContaining(['alfabe', 'matematik']));
    expect(hatalar).toEqual([]);
  });

  test('saklı son bölüm "ders" ise ilk bölüm Etkinlikler açılır', async ({ page }) => {
    await ac(page, '&dersler=0', 4, 'ders');
    await expect(page.locator('.ym-yan .ym-kategori')).toHaveCount(4);
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Etkinlikler');
    await expect(page.locator('.ym-yan .ym-kategori[aria-label="Etkinlikler"]')).toHaveAttribute('aria-pressed', 'true');
  });

});

test.describe('bölüm açık', () => {
  test('uygulamanın kendi ayarında Dersler açıktır ve açılışta seçilidir', async ({ page }) => {
    await ac(page, '');
    await expect(page.locator('.ym-yan .ym-kategori')).toHaveCount(6);
    expect(await yanBolumler(page)).toEqual(ALTI);
    await expect(page.locator('.ym-yan .ym-kategori[aria-label="Dersler"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Dersler');
  });

  test('yan şerit: altı bölüm, Dersler ilk sırada, hepsi ekranda ve çakışmaz', async ({ page }) => {
    const hatalar = hataTopla(page);
    await ac(page, '&dersler=1');
    await expect(page.locator('.ym-yan .ym-kategori')).toHaveCount(6);
    expect(await yanBolumler(page)).toEqual(ALTI);
    await expect(page.locator('.ym-yan')).toHaveClass(/ym-alti/);
    await expect(page.locator('.ym-yan .ym-etiket')).toHaveText(ALTI);
    await expect(page.getByRole('button', { name: 'Türkçe adını dinle' })).toBeVisible();
    // altısı da ekranın içinde, üst üste binmeden
    const kutular = await page.locator('.ym-yan .ym-kategori').evaluateAll((l) => l.map((b) => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
    const { width, height } = page.viewportSize()!;
    for (const k of kutular) {
      expect(k.x).toBeGreaterThanOrEqual(0);
      expect(k.y).toBeGreaterThanOrEqual(0);
      expect(k.y + k.h).toBeLessThanOrEqual(height + 1);
      expect(k.x + k.w).toBeLessThanOrEqual(width + 1);
      expect(Math.min(k.w, k.h)).toBeGreaterThanOrEqual(72);
    }
    for (let i = 0; i < kutular.length; i++)
      for (let j = i + 1; j < kutular.length; j++) {
        const a = kutular[i], b = kutular[j];
        expect(a.x + a.w <= b.x + 1 || b.x + b.w <= a.x + 1 || a.y + a.h <= b.y + 1 || b.y + b.h <= a.y + 1, `${ALTI[i]} / ${ALTI[j]}`).toBe(true);
      }
    expect(hatalar).toEqual([]);
  });

  test('Dersler paneli: Türkçe, Matematik; kilit rozetleri Etkinlikler’dekiyle aynı; yan şeritte altı düğme', async ({ page }) => {
    const hatalar = hataTopla(page);
    // bölüm kapalıyken Etkinlikler'deki rozetler (karşılaştırma için)
    await ac(page, '&dersler=0');
    const rozet = (id: string) => page.locator(`.ym-icerik-kap:has(.ym-icerik[data-oyun="${id}"]) .ym-kilit`).innerHTML();
    const eskiRozet = { alfabe: await rozet('alfabe'), matematik: await rozet('matematik') };

    await page.goto('./?test=1&dersler=1');
    await page.locator('.ym-yan .ym-kategori[aria-label="Dersler"]').click();
    await expect(page.locator('.ym-ust h1')).toHaveText('Dersler');
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Dersler');
    expect(await paneldekiler(page)).toEqual(bolumKartlari('ders', kartlar(4), true).map((k) => k.id));
    expect((await paneldekiler(page)).slice(0, 2)).toEqual(['alfabe', 'matematik']);
    expect(await rozet('alfabe')).toBe(eskiRozet.alfabe);
    expect(await rozet('matematik')).toBe(eskiRozet.matematik);
    await expect.poll(() => page.locator('.ym-ekran img').evaluateAll((l) => l.filter((i) => !(i as HTMLImageElement).complete || !(i as HTMLImageElement).naturalWidth).length)).toBe(0);

    // yan şerit: altı düğme, Dersler seçili, dokunma hedefi en az 72 px
    expect(await yanBolumler(page)).toEqual(ALTI);
    await expect(page.locator('.ym-yan .ym-kategori[aria-label="Dersler"]')).toHaveAttribute('aria-pressed', 'true');
    const yan = await page.locator('.ym-yan .ym-kategori').evaluateAll((l) => l.map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, alt: r.bottom }; }));
    for (const k of yan) {
      expect(Math.min(k.w, k.h)).toBeGreaterThanOrEqual(72);
      expect(k.alt).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
    }

    // Etkinlikler ve Oyunlar'da derslerin hiçbiri yok
    await page.locator('.ym-yan .ym-kategori[aria-label="Etkinlikler"]').click();
    await expect(page.locator('.ym-panel')).toHaveAttribute('data-bolum', 'etkinlik');
    expect(await paneldekiler(page)).toEqual(bolumKartlari('etkinlik', kartlar(4), true).map((k) => k.id));
    for (const id of ['alfabe', 'matematik']) expect(await paneldekiler(page)).not.toContain(id);
    await page.locator('.ym-yan .ym-kategori[aria-label="Oyunlar"]').click();
    await expect(page.locator('.ym-panel')).toHaveAttribute('data-bolum', 'oyun');
    expect(await paneldekiler(page)).toEqual(bolumKartlari('oyun', kartlar(4), true).map((k) => k.id));
    for (const id of ['alfabe', 'matematik', 'hazirlik', 'canlan', 'kartlar', 'macera']) expect(await paneldekiler(page)).not.toContain(id);
    expect(hatalar).toEqual([]);
  });

  test('Android geri tuşu ve saklı son bölüm', async ({ page }) => {
    await ac(page, '&dersler=1', 4, 'oyun');
    // saklı son bölüm: Oyunlar doğrudan açılır
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Oyunlar');
    // Android geri tuşu: ilk bölüm Dersler'e döner
    expect(await geriTusu(page)).toBe(true);
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Dersler');
    await expect(page.locator('.ym-yan .ym-kategori[aria-label="Dersler"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => sessionStorage.getItem('minkino-menu-bolum'))).toBe('ders');
    // ilk bölümde (Dersler) geri tuşu menüde işlenmez (kabuk uygulamadan çıkar)
    expect(await geriTusu(page)).toBe(false);
    // başka bir bölüme geçince saklanır, yenilemede korunur
    await page.locator('.ym-yan .ym-kategori[aria-label="Etkinlik Kitapları"]').click();
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Etkinlik Kitapları');
    expect(await page.evaluate(() => sessionStorage.getItem('minkino-menu-bolum'))).toBe('etkitap');
    await page.reload();
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Etkinlik Kitapları');
    expect(await geriTusu(page)).toBe(true);
    await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Dersler');
  });

  test('yaş süzgeci Dersler’de de geçerli', async ({ page }) => {
    for (const yas of [3, 6]) {
      await page.addInitScript((y) => localStorage.setItem('minkino-menu-yas', y), YAS[yas]);
      await page.goto('./?test=1&dersler=1');
      await expect(page.locator('.ym-panel')).toHaveAttribute('aria-label', 'Dersler');
      expect(await paneldekiler(page)).toEqual(bolumKartlari('ders', kartlar(yas), true).map((k) => k.id));
    }
  });
});
