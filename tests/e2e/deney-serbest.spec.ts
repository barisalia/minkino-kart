import { test, expect, type Page } from '@playwright/test';

// Deneyler · Top Parkuru: Mutfak dünyası (bölüm 7–12) ve Serbest Parkur (deney/src/parkur/mutfak.ts, serbest.ts; 1.2 planı madde
// 2 ve 3). Çizimler gelmeden test kipinde çizimsiz görünümle çalışır.
test.describe.configure({ timeout: 120000 });
type Pk = { durum: () => string; basla: () => Promise<void>; yerlestir: (id: string) => void; kolCek: () => void; parkur: { b: { no: number; eksik: Record<string, string[]> } } };
const pk = (p: Page) => p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.durum());

for (const no of [7, 8]) {
  test(`Mutfak ${no}. bölüm: çekmecedeki parçalar yerine konunca zincir zile kadar gider`, async ({ page: p }) => {
    await p.goto('/deney/?test=1&yas=5&bolum=' + no);
    await expect(p.locator('#sahne')).toHaveAttribute('data-durum', 'kur', { timeout: 20000 });
    await expect(p.locator('#sahne')).toHaveAttribute('data-bolum', String(no));
    await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.basla());
    const eksik = await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.parkur.b.eksik.bes);
    for (const id of eksik) await p.evaluate((x) => (window as unknown as { __parkur: Pk }).__parkur.yerlestir(x), id);
    await expect(p.locator('#sahne')).toHaveClass(/pk-kol-hazir/, { timeout: 10000 });
    await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.kolCek());
    await expect.poll(() => pk(p), { timeout: 25000 }).toBe('bitti');
  });
}

/** Serbest masada bir dünya noktası (fon pikseli) ekranda. */
async function dunyaNoktasi(p: Page, x: number, y: number) {
  const d = (await p.locator('.sr-dunya').boundingBox())!;
  return { x: d.x + (x / 1672) * d.width, y: d.y + (y / 941) * d.height };
}
/** Raftaki parçayı sürükleyip kutusunun ortası dünyada (x, y) olacak yere bırakır. */
async function birak(p: Page, tur: string, x: number, y: number) {
  const r = (await p.locator('.sr-raf-parca[data-tur="' + tur + '"]').boundingBox())!;
  const h = await dunyaNoktasi(p, x, y);
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await p.mouse.down();
  await p.mouse.move(h.x, h.y, { steps: 8 });
  await p.mouse.up();
}

test('Serbest Parkur: raftaki parçalar masaya sürüklenir; 1. bölümün düzeni kurulup kol çekilince zil çalar; yuvaya kaydedilir; düzenleyiciye dönülür', async ({ page: p }) => {
  await p.addInitScript(() => { if (!sessionStorage.getItem('k')) { sessionStorage.setItem('k', '1'); localStorage.removeItem('minkino-parkur-serbest-v1'); } });
  await p.goto('/deney/?test=1&yas=5&ekran=serbest');
  await expect(p.locator('.sr-ekran')).toBeVisible({ timeout: 20000 });
  await expect(p.locator('.sr-raf-parca')).toHaveCount(6);
  await expect(p.locator('.sr-yuva')).toHaveCount(3);
  for (const b of await p.locator('.sr-raf-parca, .sr-yuva, .sr-kol').all()) expect(Math.min((await b.boundingBox())!.width, (await b.boundingBox())!.height)).toBeGreaterThanOrEqual(64);
  // Kutu ortaları: rampa (440,360,240,330), trambolin (690,600,240,90), huni (920,388,230,302).
  await birak(p, 'rampa', 560, 525);
  await birak(p, 'trambolin', 810, 645);
  await birak(p, 'huni', 1035, 539);
  await expect(p.locator('.sr-parca')).toHaveCount(3);
  const kayit = await p.evaluate(() => JSON.parse(localStorage.getItem('minkino-parkur-serbest-v1')!));
  expect(kayit.yuvalar[0]).toHaveLength(3);
  // Masadaki parça rafa geri bırakılınca kalkar; yeniden konur.
  const t = (await p.locator('.sr-parca[data-tur="trambolin"]').boundingBox())!;
  const raf = (await p.locator('.sr-raf').boundingBox())!;
  await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
  await p.mouse.down();
  await p.mouse.move(raf.x + 40, raf.y + raf.height / 2, { steps: 8 });
  await p.mouse.up();
  await expect(p.locator('.sr-parca')).toHaveCount(2);
  await birak(p, 'trambolin', 810, 645);
  // Kol: zincir sahnede çalışır.
  await p.locator('.sr-kol').click();
  await expect(p.locator('#sahne')).toHaveAttribute('data-bolum', '100', { timeout: 15000 });
  await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.basla());
  await expect(p.locator('#sahne')).toHaveClass(/pk-kol-hazir/, { timeout: 10000 });
  await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.kolCek());
  await expect.poll(() => pk(p), { timeout: 25000 }).toBe('bitti');
  // Serbest parkur ilerleme yazmaz; "sıradaki" düzenleyiciye döner, parçalar yerinde.
  const ilerleme = await p.evaluate(() => localStorage.getItem('minkino-parkur-v1'));
  expect(ilerleme).toBeNull();
  await p.locator('.pk-ileri').click({ force: true });
  await expect(p.locator('.sr-parca')).toHaveCount(3, { timeout: 10000 });
  // İkinci yuva boş; birinciye dönünce parçalar geri gelir.
  await p.locator('.sr-yuva[data-yuva="1"]').click();
  await expect(p.locator('.sr-parca')).toHaveCount(0);
  await p.locator('.sr-yuva[data-yuva="0"]').click();
  await expect(p.locator('.sr-parca')).toHaveCount(3);
});

// İkinci hâller (İngilizce oturumunun ikinci-hal.ts'i; bölüm 101–106): ilk hâlin odasında, ilerlemenin açık durağını değiştirmez.
test('İkinci hâl 106 · Yıldız avı: zincir zile gider, yoldaki yıldızlar toplanır; açık durak değişmez', async ({ page: p }) => {
  await p.addInitScript(() => localStorage.setItem('minkino-parkur-v1', JSON.stringify({ acik: 2, yildiz: [1] })));
  await p.goto('/deney/?test=1&yas=5&bolum=106');
  await expect(p.locator('#sahne')).toHaveAttribute('data-durum', 'kur', { timeout: 20000 });
  await expect(p.locator('#sahne')).toHaveAttribute('data-bolum', '106');
  await expect(p.locator('.pk-gizli-yildiz')).toHaveCount(3);
  await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.basla());
  const eksik = await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.parkur.b.eksik.bes);
  for (const id of eksik) await p.evaluate((x) => (window as unknown as { __parkur: Pk }).__parkur.yerlestir(x), id);
  await expect(p.locator('#sahne')).toHaveClass(/pk-kol-hazir/, { timeout: 10000 });
  await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.kolCek());
  await expect.poll(() => pk(p), { timeout: 40000 }).toBe('bitti');
  expect(await p.locator('.pk-gizli-yildiz.pk-gizli').count()).toBeGreaterThanOrEqual(1);
  const v = await p.evaluate(() => JSON.parse(localStorage.getItem('minkino-parkur-v1')!));
  expect(v.acik).toBe(2);
  expect(v.yildiz).toContain(106);
});
test('İkinci hâl 101 · Trambolin yok: Ceren ipucunu söyler, yay topu huniye atar', async ({ page: p }) => {
  await p.goto('/deney/?test=1&yas=5&bolum=101');
  await expect(p.locator('#sahne')).toHaveAttribute('data-bolum', '101', { timeout: 20000 });
  await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.basla());
  await expect.poll(() => p.evaluate(() => document.body.dataset.soz ?? ''), { timeout: 10000 }).toBe('df-c-ikinci-1');
  const eksik = await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.parkur.b.eksik.bes);
  expect(eksik).toContain('yay');
  for (const id of eksik) await p.evaluate((x) => (window as unknown as { __parkur: Pk }).__parkur.yerlestir(x), id);
  await expect(p.locator('#sahne')).toHaveClass(/pk-kol-hazir/, { timeout: 10000 });
  await p.evaluate(() => (window as unknown as { __parkur: Pk }).__parkur.kolCek());
  await expect.poll(() => pk(p), { timeout: 25000 }).toBe('bitti');
});
