import { expect, type Page, type Locator } from '@playwright/test';

/** Paylaşılan Vite sunucusunda başka bir bölüm değişirken bu sayfa başa dönmesin. */
export async function yenilemesiz({ page }: { page: Page }) {
  await page.routeWebSocket(u => u.port === '5173' && u.pathname === '/' && u.searchParams.has('token'), () => {});
}

export function hataTopla(page: Page): string[] {
  const hatalar: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') hatalar.push(m.text());
  });
  page.on('pageerror', (e) => hatalar.push(String(e)));
  return hatalar;
}

/** Ekrandaki soruyu doğru cevaplar (test modunda doğru kart data-dogru ile işaretli). */
export async function soruyuCevapla(page: Page) {
  const alan = page.locator('.oyun-alan');
  const tip = await alan.getAttribute('data-tip');
  if (tip === 'HAFIZA') {
    const kartlar = page.locator('.hafiza-kart');
    await expect(kartlar.first()).toBeVisible();
    await page.waitForTimeout(80);
    const ciftler = new Map<string, number[]>();
    const n = await kartlar.count();
    for (let i = 0; i < n; i++) {
      const c = (await kartlar.nth(i).getAttribute('data-cift'))!;
      ciftler.set(c, [...(ciftler.get(c) ?? []), i]);
    }
    for (const [, [a, b]] of ciftler) {
      await kartlar.nth(a).click();
      await kartlar.nth(b).click();
      await page.waitForTimeout(60);
    }
  } else if (tip === 'ESLESTIR') {
    await suruklе(page, page.locator('[data-dogru="1"]'), page.locator('.gosterge-alan .kart').first());
  } else {
    await page.locator('[data-dogru="1"]').click();
  }
}

/** Kartı fareyle hedefe sürükler. */
export async function suruklе(page: Page, kaynak: ReturnType<Page['locator']>, hedef: ReturnType<Page['locator']>) {
  const a = (await kaynak.boundingBox())!;
  const b = (await hedef.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(a.x + a.width / 2 + ((b.x + b.width / 2 - a.x - a.width / 2) * i) / 8, a.y + a.height / 2 + ((b.y + b.height / 2 - a.y - a.height / 2) * i) / 8);
  }
  await page.mouse.up();
}

export async function soruDegisti(page: Page, onceki: number) {
  await expect.poll(async () => page.locator('.ilerleme i.tamam').count(), { timeout: 5000 }).toBeGreaterThan(onceki);
}

/** Kilitli kart ya da "Anne Baba" tek dokunuşla Premium sayfasını açar: soru ve ara ekran yok */
/** Kilit ekranı (src/abonelik/kilit-ekrani.ts): düğmeyi yolun `oran` kadarına kaydırıp bırakır */
export async function kilidiKaydir(page: Page, oran = 1) {
  const ke = page.locator('.ke-perde');
  await expect(ke).toBeVisible();
  await expect(ke).not.toHaveClass(/yeni/);
  const topuz = (await ke.locator('.ke-topuz').boundingBox())!;
  const yol = (await ke.locator('.ke-kaydir').boundingBox())!;
  const x = topuz.x + topuz.width / 2;
  const y = topuz.y + topuz.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + (yol.width - topuz.width) * oran, y, { steps: 6 });
  await page.mouse.up();
}

/** Premium sayfasını döndürür; önce kilit ekranı çıktıysa onu kaydırarak geçer */
export async function premiumSayfasi(page: Page) {
  const ab = page.locator('.ab-perde');
  await expect(page.locator('.ke-perde, .ab-perde').first()).toBeVisible();
  if (!(await ab.count())) await kilidiKaydir(page);
  await expect(ab).toBeVisible();
  await expect(ab).toHaveCount(1);
  // çift dokunuş koruması bitsin (src/abonelik/koruma.ts)
  await expect(ab).not.toHaveClass(/yeni/);
  return ab;
}

/** Basılı tutma düğmesi (src/ui/basili-tut.ts): iki saniyeden uzun tutup bırakır */
export async function basiliTut(page: Page, dugme: Locator, ms = 2300) {
  const k = (await dugme.boundingBox())!;
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}
