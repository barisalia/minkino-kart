import { test, expect } from '@playwright/test';

// Deneyler · Kino'nun Laboratuvarı (deney/src/lab/; Barış 25 Kasım seçenek A). Çizimleri tam (64/64), Deneyler buradan açılır;
// test kipinde ?lab=1 ile de açılır: dört istasyon, açık olan (Top Parkuru) açılır, örtülü olan kıpırdar.
test.describe.configure({ timeout: 90000 });

test('laboratuvar: dört istasyon ve dört rozet; Top Parkuru, Mucit Panosu ve Köpüren Volkan açık; örtülüye dokununca örtü kıpırdar, sayfa değişmez', async ({ page: p }) => {
  await p.goto('/deney/?test=1&lab=1');
  await expect(p.locator('body')).toHaveAttribute('data-ekran', 'lab', { timeout: 20000 });
  await expect(p.locator('.lb-istasyon')).toHaveCount(4);
  await expect(p.locator('.lb-rozet')).toHaveCount(4);
  for (const id of ['parkur', 'pano', 'volkan']) await expect(p.locator('.lb-istasyon[data-istasyon="' + id + '"]')).not.toHaveClass(/ortulu/);
  // Ceren masası çizimleri gelince açılır (deney/src/ceren/hazir.ts); örtülüyse dokununca kıpırdar.
  const cerenAcik = await p.evaluate(() => (window as unknown as { __lab: { istasyonlar: { id: string; acik: boolean }[] } }).__lab.istasyonlar.find((i) => i.id === 'ceren')!.acik);
  await expect(p.locator('.lb-istasyon.ortulu')).toHaveCount(cerenAcik ? 0 : 1);
  // İstasyonlar ekranda ve parmak boyunda
  const v = p.viewportSize()!;
  for (const b of await p.locator('.lb-istasyon').all()) {
    const k = (await b.boundingBox())!;
    expect(Math.min(k.width, k.height)).toBeGreaterThanOrEqual(64);
    expect(k.x).toBeGreaterThanOrEqual(-1);
    expect(k.x + k.width).toBeLessThanOrEqual(v.width + 1);
  }
  if (!cerenAcik) {
    const ceren = p.locator('.lb-istasyon[data-istasyon="ceren"]');
    await ceren.click();
    await expect(ceren).toHaveClass(/salla/);
    expect(p.url()).toContain('lab=1');
  }
});

for (const [id, adres] of [['pano', 'ekran=pano'], ['volkan', 'ekran=volkan']] as const) {
  test(`laboratuvar: ${id} istasyonu kendi deneyini açar`, async ({ page: p }) => {
    // İstasyon adresi test kipini taşımayabilir: uygulamadaki gibi abonelik açık.
    await p.addInitScript(() => localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() })));
    await p.goto('/deney/?test=1&lab=1');
    await expect(p.locator('.lb-istasyon')).toHaveCount(4, { timeout: 20000 });
    await p.locator('.lb-istasyon[data-istasyon="' + id + '"]').click();
    await expect(p).toHaveURL(new RegExp(adres), { timeout: 10000 });
    // Gerçek çizimlerle açılır (çizimsiz görünüm yok), kilit katmanı yok.
    await expect(p.locator('#sahne img').first()).toBeVisible({ timeout: 20000 });
    await expect(p.locator('#sahne')).not.toHaveClass(/pk-cizimsiz/);
    await expect(p.locator('.mk-kilit-katmani')).toHaveCount(0);
  });
}

test('laboratuvar: Top Parkuru istasyonu parkuru açar; parkurun ev düğmesi laboratuvara döner', async ({ page: p }) => {
  await p.goto('/deney/?test=1&lab=1');
  await expect(p.locator('.lb-istasyon')).toHaveCount(4, { timeout: 20000 });
  await p.locator('.lb-istasyon[data-istasyon="parkur"]').click();
  await expect(p).toHaveURL(/ekran=parkur/, { timeout: 10000 });
  await expect(p.locator('.pk-nav.pk-ev')).toBeVisible({ timeout: 20000 });
  await p.locator('.pk-nav.pk-ev').click();
  await expect(p.locator('body')).toHaveAttribute('data-ekran', 'lab', { timeout: 20000 });
  await expect(p.locator('.lb-istasyon')).toHaveCount(4);
});

test('uygulamada Deneyler laboratuvarı açar (çizimleri tam); parkurun adresleri (?bolum, ?ekran=parkur) parkuru açar', async ({ page: p }) => {
  await p.goto('/deney/');
  await expect(p.locator('body')).toHaveAttribute('data-ekran', 'lab', { timeout: 20000 });
  await expect(p.locator('.lb-istasyon')).toHaveCount(4);
  await p.goto('/deney/?bolum=2');
  await expect(p.locator('.pk-nav.pk-ev')).toBeVisible({ timeout: 20000 });
  await expect(p.locator('.lb-istasyon')).toHaveCount(0);
});

// İlk dakikalar (deney/src/lab/ilk.ts; yönetici 26 Kasım): ilk açılışta tek öneri (Top Parkuru), Kino'nun yön veren sözü
// 1 sn içinde, yıldız izi; dokununca ipuçları durur. Ertesi gün henüz açılmamış istasyon (Volkan) önerilir. Aynı gün öneri yok.
test('laboratuvar ilk açılış: Top Parkuru önerilir, Kino 1 sn içinde yön verir, yıldız izi akar; dokununca ipucu durur', async ({ page: p }) => {
  await p.addInitScript(() => { if (!sessionStorage.getItem('ilk')) { sessionStorage.setItem('ilk', '1'); localStorage.removeItem('minkino-deney-lab-v1'); localStorage.removeItem('minkino-parkur-v1'); localStorage.removeItem('minkino-volkan-v1'); } });
  await p.goto('/deney/?test=1&lab=1&gun=2026-11-26');
  await expect(p.locator('body')).toHaveAttribute('data-ekran', 'lab', { timeout: 20000 });
  const t0 = Date.now();
  await expect(p.locator('#sahne')).toHaveAttribute('data-oneri', 'parkur');
  await expect(p.locator('.lb-istasyon.lb-oneri')).toHaveCount(1);
  await expect(p.locator('.lb-istasyon[data-istasyon="parkur"]')).toHaveClass(/lb-oneri/);
  await expect(p.locator('#sahne')).toHaveAttribute('data-soz', 'k-lab-ilk', { timeout: 1500 });
  expect(Date.now() - t0).toBeLessThan(1500);
  await expect(p.locator('.lb-iz').first()).toBeAttached({ timeout: 2500 });
  // Kararsız çocuk: dokunmadan 8 sn sonra Ceren'in tek ipucu.
  await expect(p.locator('#sahne')).toHaveAttribute('data-soz', 'c-lab-ipucu', { timeout: 9000 });
  // Dokununca ipuçları durur (öneri parıltısı söner).
  await p.locator('#sahne').click({ position: { x: 300, y: 40 }, force: true });
  await expect(p.locator('#sahne')).not.toHaveClass(/lb-oneri-var/);
  // Aynı gün yeniden gelince öneri yok.
  await p.reload();
  await expect(p.locator('.lb-istasyon')).toHaveCount(4, { timeout: 20000 });
  await expect(p.locator('.lb-istasyon.lb-oneri')).toHaveCount(0);
});

test('laboratuvar ertesi gün: dün parkur açılmışsa bugün Volkan önerilir, Kino söyler', async ({ page: p }) => {
  await p.addInitScript(() => { if (!sessionStorage.getItem('dun')) { sessionStorage.setItem('dun', '1'); localStorage.setItem('minkino-deney-lab-v1', JSON.stringify({ gunler: ['2026-11-26'], acilan: { parkur: '2026-11-26' } })); } });
  await p.goto('/deney/?test=1&lab=1&gun=2026-11-27');
  await expect(p.locator('body')).toHaveAttribute('data-ekran', 'lab', { timeout: 20000 });
  await expect(p.locator('#sahne')).toHaveAttribute('data-oneri', 'volkan');
  await expect(p.locator('.lb-istasyon[data-istasyon="volkan"]')).toHaveClass(/lb-oneri/);
  await expect(p.locator('#sahne')).toHaveAttribute('data-soz', 'k-lab-yeni-volkan', { timeout: 1500 });
});
