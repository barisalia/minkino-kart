import { test, expect, type Page } from '@playwright/test';
import { TREN_MENUDE } from '../../matematik/src/sayi-treni';

// Matematik · Sayı Treni ana ekranı (matematik/src/tren-ana.ts; 1.2, yönetici 25 Kasım seçenek C). Çizimleri gelmeden
// uygulamada bugünkü tezgâh açılır; test kipinde ?tren=1 çizimsiz denetim görünümü. Ödül: kazanılan sayılar trene biner.
test.describe.configure({ timeout: 90000 });

async function ac(p: Page, adres: string, sayiAdim: number, gorulen?: number) {
  await p.addInitScript(([adim, g]) => {
    if (sessionStorage.getItem('kuruldu')) return;
    sessionStorage.setItem('kuruldu', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 5, ayarlar: { muzik: false } }));
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    localStorage.setItem('minkino-matematik-ceren-sayilar-v1', JSON.stringify({ biten: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], simdi: 10, tanitildi: true, bitti: true }));
    localStorage.setItem('minkino-matematik-1-sayi', JSON.stringify({ adim, yer: 0, secimler: [], hatira: false, surum: 4, kuleTamam: true, misketiGecti: true }));
    if (g) localStorage.setItem('minkino-matematik-tren-bes-v1', JSON.stringify({ gorulen: g }));
  }, [sayiAdim, gorulen ?? 0] as const);
  await p.goto(adres);
}

test('Sayı Treni: dört istasyon; ilerlemeye göre sayılar trende; yeni kazanılanlar peronda zıplayıp trene biner', async ({ page: p }) => {
  await ac(p, '/matematik/?test=1&tren=1', 5, 1);
  const d = p.locator('.tr-dunya');
  await expect(d).toBeVisible({ timeout: 30000 });
  await expect(p.locator('.tr-istasyon')).toHaveCount(4);
  await expect(p.locator('.tr-istasyon[data-kose="sayi"]')).toHaveClass(/kuruluyor/);
  // 14 Aralık: dört istasyon da baştan renkli ve dokunulabilir (gri "kurulmamis" yok).
  await expect(p.locator('.tr-istasyon[data-kose="sekil"]')).toHaveClass(/kuruluyor/);
  const binen = Number(await d.getAttribute('data-binen'));
  expect(binen).toBeGreaterThanOrEqual(2);
  await expect(p.locator('.tr-sayi:not(.tr-siradaki)')).toHaveCount(binen);
  // 1 zaten trendeydi; 2…binen yeni: peronda başlar, sonra yerine oturur
  expect(await d.getAttribute('data-yeni')).toBe(Array.from({ length: binen - 1 }, (_, i) => i + 2).join(','));
  await expect(p.locator('.tr-sayi.peronda')).toHaveCount(0, { timeout: 10000 });
  // Sıradaki sayı peronda bekler, kalan tur noktalarıyla
  const sira = p.locator('.tr-siradaki');
  await expect(sira).toHaveCount(1);
  expect(Number(await sira.getAttribute('data-kalan'))).toBeGreaterThan(0);
  // İstasyonlar parmak boyunda
  for (const b of await p.locator('.tr-istasyon').all()) expect(Math.min((await b.boundingBox())!.width, (await b.boundingBox())!.height)).toBeGreaterThanOrEqual(64);
});

test('Sayı Treni: aynı biniş ikinci gelişte yinelenmez; istasyon oyuncağı açar', async ({ page: p }) => {
  await ac(p, '/matematik/?test=1&tren=1', 5, 99);
  await expect(p.locator('.tr-dunya')).toBeVisible({ timeout: 30000 });
  expect(await p.locator('.tr-dunya').getAttribute('data-yeni')).toBe('');
  await p.locator('.tr-istasyon[data-kose="sayi"]').click();
  await expect(p.locator('#sahne')).not.toHaveAttribute('data-ekran', 'menu', { timeout: 15000 });
});

test('uygulamada ana ekran: menüye açıldıysa Sayı Treni, değilse bugünkü tezgâh', async ({ page: p }) => {
  await ac(p, '/matematik/', 0);
  if (TREN_MENUDE) {
    await expect(p.locator('.tr-dunya')).toBeVisible({ timeout: 30000 });
    await expect(p.locator('.tezgah-oyuncak')).toHaveCount(0);
  } else {
    await expect(p.locator('.tezgah-oyuncak')).toHaveCount(4, { timeout: 30000 });
    await expect(p.locator('.tr-dunya')).toHaveCount(0);
  }
});

test('Sayı Treni: düğmeler (ev, Büyükler için, ses) hiçbir istasyonun üstüne binmez, ekranın içinde ve parmak boyunda', async ({ page: p }) => {
  await ac(p, '/matematik/?test=1&tren=1', 5, 99);
  await expect(p.locator('.tr-istasyon')).toHaveCount(4, { timeout: 30000 });
  await p.waitForTimeout(400);
  const v = p.viewportSize()!;
  const istasyonlar = await Promise.all((await p.locator('.tr-istasyon').all()).map((b) => b.boundingBox()));
  for (const s of ['.nav.ev', '.nav.ses', '.buyukler']) {
    const d = (await p.locator('#sahne > ' + s).boundingBox())!;
    expect(d.x, s).toBeGreaterThanOrEqual(-1);
    expect(d.y, s).toBeGreaterThanOrEqual(-1);
    expect(d.x + d.width, s).toBeLessThanOrEqual(v.width + 1);
    expect(Math.min(d.width, d.height), s).toBeGreaterThanOrEqual(44);
    for (const k of istasyonlar) {
      const ust = Math.min(d.x + d.width, k!.x + k!.width) - Math.max(d.x, k!.x) > 2 && Math.min(d.y + d.height, k!.y + k!.height) - Math.max(d.y, k!.y) > 2;
      expect(ust, s + ' istasyona biniyor').toBe(false);
    }
  }
});

// Ödül albümü (matematik/src/album.ts, album-ekran.ts; MATEMATIK-PLAN madde 2): peronda kitap; çıkartmalar ilerlemeden türer.
test('Albüm: peronda kitap; eski ilerlemenin çıkartmaları ilk açılışta yapışır; dolan sayfanın süsü albüm kapanınca trene gelir', async ({ page: p }) => {
  await p.addInitScript(() => {
    if (sessionStorage.getItem('al')) return;
    sessionStorage.setItem('al', '1');
    localStorage.setItem('minkino-matematik-1-sekil', JSON.stringify({ adim: 0, yer: 0, secimler: [], hatira: true, surum: 4 }));
  });
  await ac(p, '/matematik/?test=1&tren=1', 3, 10);
  const kitap = p.locator('.tr-kitap');
  await expect(kitap).toBeVisible({ timeout: 30000 });
  await expect(kitap).toHaveClass(/yeni/);
  const toplam = Number(await kitap.getAttribute('data-cikartma'));
  expect(toplam).toBeGreaterThan(3);
  expect(Math.min((await kitap.boundingBox())!.width, (await kitap.boundingBox())!.height)).toBeGreaterThanOrEqual(64);
  await expect(p.locator('.tr-sus')).toHaveCount(0);
  await kitap.click({ force: true }); // nabız atar
  await expect(p.locator('.al-ekran')).toBeVisible();
  await expect(p.locator('.al-sekme')).toHaveCount(4);
  // Yeni çıkartması olan ilk sayfa (Sayı) açılır; üç çıkartma yapışır.
  await expect(p.locator('.al-ekran')).toHaveAttribute('data-sayfa', 'sayi');
  await expect(p.locator('.al-yuva.dolu')).toHaveCount(3, { timeout: 10000 });
  await p.locator('.al-sekme[data-kose="sekil"]').click({ force: true });
  await expect(p.locator('.al-ekran')).toHaveAttribute('data-sayfa', 'sekil');
  await expect(p.locator('.al-sag')).toHaveAttribute('data-tam', '1');
  await expect.poll(async () => p.locator('.al-yuva.dolu').count(), { timeout: 15000 }).toBe(toplam - 3);
  await p.locator('.al-kapat').click();
  await expect(p.locator('.al-ekran')).toHaveCount(0);
  await expect(p.locator('.tr-sus[data-sus="balon"]')).toHaveCount(1);
  await expect(kitap).not.toHaveClass(/yeni/);
  // Kayıt: bir sonraki açılışta yeni çıkartma yok, süs trende hazır.
  await p.reload();
  await expect(p.locator('.tr-kitap')).toBeVisible({ timeout: 30000 });
  await expect(p.locator('.tr-kitap')).not.toHaveClass(/yeni/);
  await expect(p.locator('.tr-sus[data-sus="balon"]')).toHaveCount(1);
});

// Sızıntı koruması (26 Kasım): tamamlanmış istasyonun bayrağı ve "yeni" parıltısı kendi zamanlayıcısıyla döner. Ekrandan
// çıkınca zamanlayıcı da biter; önceden her menü dönüşünde yenisi eklenip eskisi kopuk DOM'la sonsuza dek dönüyordu (uzun
// oyunda telefonu yorar). Açık zamanlayıcı sayısı menüye kaç kez dönülürse dönülsün artmaz.
test('Sayı Treni: menüye her dönüşte istasyon zamanlayıcıları birikmez', async ({ page: p }) => {
  await p.addInitScript(() => {
    const w = window as unknown as { __acik: Set<number> };
    w.__acik = new Set();
    const kur = window.setInterval.bind(window), sil = window.clearInterval.bind(window);
    window.setInterval = ((f: TimerHandler, ms?: number, ...a: unknown[]) => { const id = kur(f, ms, ...a); w.__acik.add(id); return id; }) as typeof window.setInterval;
    window.clearInterval = ((id?: number) => { if (id !== undefined) w.__acik.delete(id); sil(id); }) as typeof window.clearInterval;
    if (sessionStorage.getItem('zs')) return;
    sessionStorage.setItem('zs', '1');
    // Bayraklı (tamam) iki istasyon: hatırası alınmış Sayı masası ve Ölçü tezgâhı.
    localStorage.setItem('minkino-matematik-1-olcu', JSON.stringify({ adim: 0, yer: 0, secimler: [], hatira: true, surum: 4, misketiGecti: true }));
  });
  await ac(p, '/matematik/?test=1&tren=1', 0, 10);
  await p.evaluate(() => localStorage.setItem('minkino-matematik-1-sayi', JSON.stringify({ adim: 0, yer: 0, secimler: [], hatira: true, surum: 4, kuleTamam: true, misketiGecti: true })));
  const acik = () => p.evaluate(() => (window as unknown as { __acik: Set<number> }).__acik.size);
  const menuyeDon = async () => {
    await p.locator('.tr-istasyon[data-kose="olcu"]').click({ force: true });
    await expect(p.locator('#sahne')).not.toHaveAttribute('data-ekran', 'menu', { timeout: 15000 });
    await p.locator('.ev').first().click();
    await expect(p.locator('.tr-dunya')).toBeVisible({ timeout: 15000 });
    await p.waitForTimeout(1200);
  };
  await p.reload();
  await expect(p.locator('.tr-dunya')).toBeVisible({ timeout: 30000 });
  await menuyeDon();
  const ilk = await acik();
  for (let i = 0; i < 4; i++) await menuyeDon();
  expect(await acik()).toBeLessThanOrEqual(ilk);
});

test('ilk dakikalar: sıfır kayıtta tek istasyon önerilir (Sayı masası); Ceren 1 sn içinde yön verir, dokunulmazsa bir kez hatırlatır', async ({ page: p }) => {
  await p.addInitScript(() => {
    if (!sessionStorage.getItem('kuruldu')) {
      sessionStorage.setItem('kuruldu', '1');
      localStorage.clear();
      localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4, ayarlar: { muzik: false } }));
      localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    }
    const asil = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...a) { (window as unknown as { __soz: { t: number; src: string }[] }).__soz ??= []; (window as unknown as { __soz: { t: number; src: string }[] }).__soz.push({ t: performance.now(), src: String(this.src).split('/').pop()! }); return asil.apply(this, a); };
  });
  await p.goto('/matematik/?test=1&tren=1');
  const d = p.locator('.tr-dunya:not(.tr-hazirlaniyor)');
  await expect(d).toBeVisible({ timeout: 30000 });
  const hazir = await p.evaluate(() => performance.now());
  await expect(p.locator('.tr-istasyon.tr-oneri')).toHaveCount(1);
  await expect(p.locator('.tr-istasyon.tr-oneri')).toHaveAttribute('data-kose', 'sayi');
  await expect(p.locator('.tr-istasyon.tr-yeni')).toHaveCount(1);
  const sozler = () => p.evaluate(() => (window as unknown as { __soz?: { t: number; src: string }[] }).__soz ?? []);
  await expect.poll(async () => (await sozler()).map((s) => s.src), { timeout: 5000 }).toContain('ses-388.mp3');
  const ilk = (await sozler()).find((s) => s.src === 'ses-388.mp3')!;
  expect(ilk.t - hazir).toBeLessThan(1000);
  // Dokunulmazsa 7,5 sn'de bir kez "Parlayan istasyona dokun!"; istasyona dokununca ilk tur hemen açılır.
  await expect.poll(async () => (await sozler()).map((s) => s.src), { timeout: 12000 }).toContain('ses-392.mp3');
  await p.locator('.tr-istasyon[data-kose="sayi"]').click();
  await expect(p.locator('#sahne')).not.toHaveAttribute('data-ekran', 'menu', { timeout: 5000 });
});

test('ilk 15 dakika: Sayılar dersi bitince trende sıradaki istasyon önerilir (Şekil evi); Ceren binişten sonra 1 sn içinde söyler', async ({ page: p }) => {
  await p.addInitScript(() => {
    if (!sessionStorage.getItem('kuruldu')) {
      sessionStorage.setItem('kuruldu', '1');
      localStorage.clear();
      localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4, ayarlar: { muzik: false } }));
      localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
      localStorage.setItem('minkino-matematik-ceren-sayilar-v1', JSON.stringify({ biten: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], simdi: 10, tanitildi: true, bitti: true }));
      localStorage.setItem('minkino-matematik-1-dort-sayi', JSON.stringify({ adim: 0, yer: 0, secimler: [], hatira: true, kuleTamam: true, surum: 2 }));
    }
    const w = window as unknown as { __soz?: { t: number; src: string }[] };
    const asil = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...a) { (w.__soz ??= []).push({ t: performance.now(), src: String(this.src).split('/').pop()! }); return asil.apply(this, a); };
  });
  await p.goto('/matematik/?test=1&tren=1');
  await expect(p.locator('.tr-dunya:not(.tr-hazirlaniyor)')).toBeVisible({ timeout: 30000 });
  await expect(p.locator('.tr-istasyon.tr-oneri')).toHaveAttribute('data-kose', 'sekil');
  // Biniş varsa önce o biter, söz onun üstüne konuşulmaz.
  await expect(p.locator('.tr-sayi.peronda')).toHaveCount(0, { timeout: 15000 });
  const bitti = await p.evaluate(() => performance.now());
  const sozler = () => p.evaluate(() => (window as unknown as { __soz?: { t: number; src: string }[] }).__soz ?? []);
  await expect.poll(async () => (await sozler()).map((s) => s.src), { timeout: 5000 }).toContain('ses-389.mp3');
  const s = (await sozler()).find((x) => x.src === 'ses-389.mp3')!;
  expect(s.t - bitti).toBeLessThan(1000);
  // Dokununca ikinci tur 1 sn içinde açılır.
  const t = await p.evaluate(() => performance.now());
  await p.locator('.tr-istasyon[data-kose="sekil"]').click();
  await expect(p.locator('#sahne')).not.toHaveAttribute('data-ekran', 'menu', { timeout: 1000 });
  expect((await p.evaluate(() => performance.now())) - t).toBeLessThan(1000);
});
