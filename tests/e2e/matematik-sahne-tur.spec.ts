import { test, expect, type Page } from '@playwright/test';

// Matematik · klasik turların sahneli hâli (main.ts → sahneTurKur; MATEMATIK-PLAN madde 6): eşleme pazar tezgâhında, konum
// parkta, ölçme dere kenarında. Mantık aynı; düğmeler ve etiketler aynı, yalnız sahne değişir. Çizimler gelmeden ?sahnetur=1 ile.
test.use({ reducedMotion: 'reduce' });
test.describe.configure({ timeout: 90000 });

async function ac(p: Page, k: 'sayi' | 'sekil' | 'olcu', adim: number) {
  await p.addInitScript(([k, adim]) => {
    if (sessionStorage.getItem('st')) return;
    sessionStorage.setItem('st', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 5, ayarlar: { muzik: false } }));
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    const bitti = (a: string, biten: unknown[], simdi: unknown) => localStorage.setItem('minkino-matematik-ceren-' + a + '-v1', JSON.stringify({ biten, simdi, tanitildi: true, bitti: true }));
    bitti('sayilar', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10);
    bitti('sekiller', ['daire', 'kare', 'ucgen', 'dikdortgen'], 'dikdortgen');
    bitti('olcu', ['buyuk-kucuk', 'uzun-kisa', 'cok-az', 'agir-hafif'], 'agir-hafif');
    bitti('onluk', ['onluk', 'on-uc', 'abakus', 'yirmi'], 'yirmi');
    bitti('topla', ['fazla', 'doldur', 'eksik', 'on'], 'on');
    localStorage.setItem('minkino-matematik-1-' + k, JSON.stringify({ adim, yer: 0, secimler: [], hatira: false, surum: 4, kuleTamam: true, misketiGecti: true }));
  }, [k, adim] as const);
  await p.goto('/matematik/?test=1&sahnetur=1');
  const ist = p.locator('.tr-istasyon[data-kose="' + k + '"]');
  await expect(ist.or(p.locator('.k' + ['sayi', 'sekil', 'olcu'].indexOf(k))).first()).toBeVisible({ timeout: 30000 });
  if (await ist.count()) await ist.click({ force: true }); else await p.locator('.k' + ['sayi', 'sekil', 'olcu'].indexOf(k)).click();
}

test('Eşleme pazar tezgâhında: trenin sayısı tezgâha gelir, sepetlerden doğrusu seçilince rakam yazımına geçilir', async ({ page: p }) => {
  await ac(p, 'sayi', 3);
  await expect(p.locator('#sahne')).toHaveClass(/st-esle/, { timeout: 15000 });
  await expect(p.locator('.st-sayi-karakter')).toHaveCount(1);
  await expect(p.locator('.tabak')).toHaveCount(3);
  for (const b of await p.locator('.tabak').all()) expect(Math.min((await b.boundingBox())!.width, (await b.boundingBox())!.height)).toBeGreaterThanOrEqual(64);
  for (let i = 1; i <= 3 && !(await p.locator('.tezgah.yazim').count()); i++) await p.getByRole('button', { name: 'Tabak ' + i, exact: true }).click();
  await expect(p.locator('.tezgah.yazim')).toHaveCount(1, { timeout: 10000 });
  await expect(p.locator('#sahne')).toHaveClass(/st-esle/);
});

test('Konum parkta: top çimenden sürüklenip oyun evinin doğru yanına bırakılınca tur biter', async ({ page: p }) => {
  await ac(p, 'sekil', 1);
  await expect(p.locator('#sahne')).toHaveClass(/st-konum/, { timeout: 15000 });
  await expect(p.locator('.yer-hedef')).toHaveCount(3);
  const top = p.getByRole('button', { name: 'Topu taşı' });
  expect(Math.min((await top.boundingBox())!.width, (await top.boundingBox())!.height)).toBeGreaterThanOrEqual(64);
  // Aşama 0: evin soluna. Topu sürükleyip bırak.
  const t = (await top.boundingBox())!, h = (await p.locator('.yer-0').boundingBox())!;
  await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
  await p.mouse.down();
  await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 10 });
  await p.mouse.up();
  await expect(p.locator('#sahne')).toHaveAttribute('data-bitti', '1', { timeout: 10000 });
});

test('Ölçme dere kenarında: kıyıdaki taşlar kalasın üstüne dizilir, kalas ölçülünce top karşıya geçer', async ({ page: p }) => {
  await ac(p, 'olcu', 0);
  await expect(p.locator('#sahne')).toHaveClass(/st-olc/, { timeout: 15000 });
  const n = await p.locator('.taslar i').count();
  expect(n).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < n; i++) {
    await p.getByRole('button', { name: 'Bir ölçü taşı yerleştir' }).click();
    if (i < n - 1) await expect(p.locator('.taslar i.var')).toHaveCount(i + 1, { timeout: 10000 });
  }
  await expect(p.locator('.pano.kopru-tamam')).toHaveCount(1, { timeout: 10000 });
  await expect(p.locator('#sahne')).toHaveAttribute('data-bitti', '1');
});

// İkinci üçlü (yönetici 26 Kasım): sayma meyve bahçesinde, paylaşma piknik örtüsünde, sipariş manav arabasında.
const enAz64 = async (p: Page, secici: string) => {
  for (const b of await p.locator(secici).all()) { const k = (await b.boundingBox())!; expect(Math.min(k.width, k.height), secici).toBeGreaterThanOrEqual(63.5); }
};

test('Sayma meyve bahçesinde: meyveler ağacın dallarında, boncuklar bankta; beş boncuk kayınca tur biter', async ({ page: p }) => {
  await ac(p, 'sayi', 0);
  await expect(p.locator('#sahne')).toHaveClass(/st-bahce/, { timeout: 15000 });
  await expect(p.locator('.say-kumesi .say-meyvesi')).toHaveCount(5);
  await enAz64(p, '.say-kumesi .say-meyvesi');
  // Meyveler ağacın tacında (sahnenin üst yarısı), boncuk teli bankta (alt üçte birlik).
  const s = (await p.locator('#sahne').boundingBox())!;
  for (const m of await p.locator('.say-meyvesi').all()) { const k = (await m.boundingBox())!; expect(k.y + k.height / 2 - s.y).toBeLessThan(s.height * 0.55); }
  for (let i = 0; i < 5; i++) await p.getByRole('button', { name: 'Bir boncuk sola kaydır', exact: true }).first().click();
  await p.locator('.onay').click();
  await expect(p.locator('#sahne')).toHaveAttribute('data-bitti', '1', { timeout: 10000 });
});

test('Paylaşma piknik örtüsünde: meyveler sepetten tabaklara eşit dağıtılınca tur biter', async ({ page: p }) => {
  await ac(p, 'sayi', 1);
  await expect(p.locator('#sahne')).toHaveClass(/st-piknik/, { timeout: 15000 });
  await expect(p.locator('.sofra .tabak')).toHaveCount(2);
  await enAz64(p, '.sofra .tabak');
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) await p.getByRole('button', { name: 'Tabak ' + (i + 1), exact: true }).click();
  await expect(p.locator('#sahne')).toHaveAttribute('data-bitti', '1', { timeout: 10000 });
});

test('Sipariş manav arabasında: fişteki meyveler kasalardan sepete konup gönderilince tur biter', async ({ page: p }) => {
  await ac(p, 'sayi', 4);
  await expect(p.locator('#sahne')).toHaveClass(/st-manav/, { timeout: 15000 });
  await enAz64(p, '.tezgah .parca');
  const fis = await p.locator('.pazar-fis img').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));
  const kasalar = await p.locator('.tezgah .parca img').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));
  expect(fis.length).toBeGreaterThanOrEqual(2);
  for (const src of fis) await p.locator('.tezgah .parca').nth(kasalar.indexOf(src)).click();
  await expect(p.locator('.siparis-sepet .sepette-meyve')).toHaveCount(fis.length);
  await p.getByRole('button', { name: 'Piknik sepetini gönder', exact: true }).click();
  await expect(p.locator('#sahne')).toHaveAttribute('data-bitti', '1', { timeout: 10000 });
});
