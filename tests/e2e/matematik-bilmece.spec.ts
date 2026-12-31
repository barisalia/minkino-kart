import { test, expect, type Page } from '@playwright/test';

// Matematik · Ceren'in Günlük Bilmecesi (main.ts → bilmeceAc; gunluk-bilmece.ts). Test kipinde ?bilmece=ac doğrudan açar.
test.describe.configure({ timeout: 90000 });

async function ac(p: Page, kayit?: object) {
  await p.addInitScript((k) => {
    if (sessionStorage.getItem('kuruldu')) return;
    sessionStorage.setItem('kuruldu', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 5, ayarlar: { muzik: false } }));
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    localStorage.setItem('minkino-matematik-ceren-sayilar-v1', JSON.stringify({ biten: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], simdi: 10, tanitildi: true, bitti: true }));
    if (k) localStorage.setItem('minkino-matematik-bilmece-bes-v1', JSON.stringify(k));
  }, kayit);
  await p.goto('/matematik/?test=1&bilmece=ac');
  await expect(p.locator('.bl-sahne')).toBeVisible({ timeout: 30000 });
}
/** Sorunun doğru cevabına dokunur (test kipinde sahne cevabı yazar). */
async function dogruCevap(p: Page) {
  const s = p.locator('.bl-sahne');
  const tur = await s.getAttribute('data-tur');
  const cevap = (await s.getAttribute('data-cevap'))!;
  if (tur === 'cok') await p.locator('.bl-tabak[data-yan="' + cevap + '"]').click();
  else await p.getByRole('button', { name: cevap, exact: true }).click();
}

test('üç soru; yanlış seçim akıllı tekrar defterine yazılır, soru değişmez; üçü bilinince seri 1, trende günün sayısı kutlanacak', async ({ page: p }) => {
  await ac(p);
  for (let i = 0; i < 3; i++) {
    await expect(p.locator('.bl-sahne')).toHaveAttribute('data-soru', String(i), { timeout: 15000 });
    // Seçenekler parmak boyunda
    for (const b of await p.locator('.bl-secenek > button, .bl-tabak').all()) expect(Math.min((await b.boundingBox())!.width, (await b.boundingBox())!.height)).toBeGreaterThanOrEqual(64);
    if (i === 0 && (await p.locator('.bl-sahne').getAttribute('data-tur')) !== 'cok') {
      const cevap = (await p.locator('.bl-sahne').getAttribute('data-cevap'))!;
      const yanlis = p.locator('.bl-secenek > button:not([aria-label="' + cevap + '"])').first();
      await yanlis.click();
      await expect(p.locator('.bl-sahne')).toHaveAttribute('data-soru', '0');
      const defter = await p.evaluate(() => JSON.parse(localStorage.getItem('minkino-matematik-tekrar-bes-v1') || '{}'));
      expect(Object.keys(defter)).toContain(cevap);
    }
    await dogruCevap(p);
  }
  await expect(p.locator('.bl-sahne')).toHaveAttribute('data-durum', 'bitti', { timeout: 15000 });
  await expect(p.locator('.bl-seri')).toHaveAttribute('data-seri', '1');
  const k = await p.evaluate(() => JSON.parse(localStorage.getItem('minkino-matematik-bilmece-bes-v1')!));
  expect(k.seri).toBe(1);
  expect(k.trende).toBeUndefined();
});

test('dün çözen çocukta seri 2 olur; üçüncü gün rozeti gelir; bugün çözüldüyse "yarın yine gel"', async ({ page: p }) => {
  const g = (d: number) => { const t = new Date(); t.setDate(t.getDate() + d); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  await ac(p, { son: g(-1), seri: 2, enUzun: 2, rozetler: [], toplam: 2 });
  await expect(p.locator('.bl-seri')).toHaveAttribute('data-seri', '2');
  for (let i = 0; i < 3; i++) { await expect(p.locator('.bl-sahne')).toHaveAttribute('data-soru', String(i), { timeout: 15000 }); await dogruCevap(p); }
  await expect(p.locator('.bl-sahne')).toHaveAttribute('data-yeni-rozet', '3', { timeout: 15000 });
  await expect(p.locator('.bl-rozet.var')).toHaveCount(1);
  await p.reload();
  await expect(p.locator('.bl-sahne')).toHaveAttribute('data-durum', 'bugun-bitti', { timeout: 30000 });
});
