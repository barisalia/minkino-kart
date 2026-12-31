// Dokunuş ve ses eşleşmesi (26 Kasım 2026; Hayvan Geçidi bulgusunun genişletilmesi). Test kipi YOK: gerçek kayıtlar ve süreler,
// taslak görünümü (doğru hedef sayfada okunur). Her doğru dokunuşta:
//   A) dokunuş anında çalan söz (yönerge, soru) 0,4 sn içinde susar; yalnız dokunulan resmin kendi sesi sürebilir;
//   B) dokunuştan sonra başlayan ilk "sözcüklü" kayıt (oyunun kartlarından birinin adını taşıyan) dokunulan resmin sözcüğüdür.
// Ölçüm `src` ile (play() anında `currentSrc` hâlâ önceki dosyadır).
import { expect, test, type Page } from '@playwright/test';

// ortak geliştirme sunucusunda başka bir dosya kaydedilince sayfa testin ortasında yenilenmesin (sıcak yenileme kanalı kapalı)
test.beforeEach(({ page }) => page.routeWebSocket(/:\d+\//, () => {}));

test.setTimeout(180000);

async function izle(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __calar: HTMLAudioElement[]; __baslayan: [number, string][] };
    w.__calar = []; w.__baslayan = [];
    const A = window.Audio;
    (window as unknown as { Audio: unknown }).Audio = function (...a: ConstructorParameters<typeof Audio>) { const x = new A(...a); w.__calar.push(x); return x; };
    const P = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { w.__baslayan.push([performance.now(), decodeURIComponent(this.src.split('/ses/')[1] ?? '')]); return P.call(this); };
  });
}
const calan = (page: Page) => page.evaluate(() => (window as unknown as { __calar: HTMLAudioElement[] }).__calar.filter((c) => !c.paused && !c.ended && c.currentTime > 0).map((c) => decodeURIComponent(c.src.split('/ses/')[1] ?? '')));
const sonSoru = (page: Page) => page.evaluate(() => {
  const l = (window as unknown as { __baslayan: [number, string][] }).__baslayan;
  for (let i = l.length - 1; i >= 0; i--) { const m = /^en\/q-([a-z0-9-]+)\.mp3$/.exec(l[i][1]); if (m) return m[1]; }
  return null;
});
const sozcukte = (dosya: string, id: string) => new RegExp(`[-/]${id}(\\.mp3|-)`).test(dosya);

/** Doğru hedefe dokunur, A ve B kurallarını denetler */
async function dokunVeDenetle(page: Page, hedef: import('@playwright/test').Locator, id: string, kartlar: string[], ad: string) {
  let once: string[] = [], t0 = 0, sonra: string[] = [];
  // oyun henüz kilitliyken yapılan dokunuş yok sayılır: çocuk gibi yeniden dokunur (en çok dört kez)
  for (let deneme = 0; deneme < 4; deneme++) {
    once = await calan(page);
    t0 = await page.evaluate(() => performance.now());
    await hedef.click({ force: true });
    await page.waitForTimeout(400);
    sonra = await calan(page);
    const basladi = await page.evaluate((t) => (window as unknown as { __baslayan: [number, string][] }).__baslayan.some(([x]) => x > t), t0);
    if (basladi || sonra.some((s) => !once.includes(s))) break;
    await page.waitForTimeout(700);
  }
  for (const s of sonra) if (once.includes(s)) expect(sozcukte(s, id), `${ad} (${id}): dokunuştan sonra hâlâ çalıyor: ${s}`).toBe(true);
  await page.waitForTimeout(2600);
  const baslayan = await page.evaluate((t) => (window as unknown as { __baslayan: [number, string][] }).__baslayan.filter(([x]) => x > t).map(([, s]) => s), t0);
  const ilk = baslayan.find((s) => kartlar.some((k) => sozcukte(s, k)));
  if (ilk) expect(sozcukte(ilk, id), `${ad} (${id}): dokunuştan sonraki ilk sözcük ${ilk}; başlayanlar ${baslayan.join(', ')}`).toBe(true);
}

async function hazirla(page: Page) {
  await izle(page);
  await page.goto('./ingilizce/?taslak');
  // Fener Avı bir adanın kelimeleri öğrenilince açılır: çiftliğin dört çıkartması
  await page.evaluate(() => {
    localStorage.clear(); localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4 }));
    localStorage.setItem('minkino-ingilizce-v1', JSON.stringify({ surum: 1, dersler: { 'ciftlik-1': 3 }, kelimeler: {}, cikartmalar: ['sheep', 'cow', 'duck', 'cat'], tekrar: { gun: '', adet: 0 }, gunler: [], tanisildi: true }));
  });
}
/** Bu oyunlar soru sürerken dokunuşu kilitler (1.1'den beri): dokunuş soru bitince yapılır; kural A o an süren başka bir sözü (ipucu, övgü) yakalar */
const sozBitsin = (page: Page) => page.waitForFunction(() => !document.documentElement.dataset.konusan, null, { timeout: 15000 });

test('Dersin bulma adımı (Bul): dokunuş soruyu keser, çalan söz dokunulan kartın', async ({ page }) => {
  await hazirla(page);
  await page.goto('./ingilizce/?taslak&ders=ciftlik-1&adim=bul');
  await page.mouse.click(5, 5);
  let onceki: string | null = null;
  for (let i = 0; i < 3; i++) {
    await page.locator('.ing-bul .ing-secim').first().waitFor({ timeout: 15000 });
    // yeni soru gelene dek bekle (aynı kelime art arda sorulmaz)
    await expect.poll(async () => { const q = await sonSoru(page); return q !== null && q !== onceki; }, { timeout: 20000 }).toBe(true);
    await sozBitsin(page);
    await page.waitForTimeout(150);
    const id = (await sonSoru(page))!;
    onceki = id;
    const kartlar = await page.locator('.ing-bul .ing-secim').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.kelime!));
    await dokunVeDenetle(page, page.locator(`.ing-bul .ing-secim[data-kelime="${id}"]`), id, kartlar, `bul ${i}`);
  }
});

test('Hayvanat Bahçesi ve Fener Avı: dokunuş soruyu keser, çalan söz dokunulan resmin', async ({ page }) => {
  await hazirla(page);
  for (const [nesne, kap, kart, hit] of [['kapi', '.ing-bahce', '.ing-bahce button[data-kelime]', ''], ['magara', '.ing-fener-sahne', '.ing-fener-sahne .ing-nesne[data-kelime]', ' .ing-nesne-hit']] as const) {
    await page.goto('./ingilizce/?taslak&ekran=oyunlar');
    await page.mouse.click(5, 5);
    await page.locator(`[data-nesne="${nesne}"]`).click({ force: true });
    await page.locator(kap).first().waitFor({ timeout: 20000 });
    await page.evaluate(() => { (window as unknown as { __baslayan: unknown[] }).__baslayan.length = 0; });
    let onceki: string | null = null;
    for (let i = 0; i < 2; i++) {
      await expect.poll(async () => { const q = await sonSoru(page); return q !== null && q !== onceki; }, { timeout: 30000 }).toBe(true);
      await sozBitsin(page);
      await page.waitForTimeout(150);
      const id = (await sonSoru(page))!;
      onceki = id;
      const kartlar = await page.locator(kart).evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.kelime!));
      if (!kartlar.includes(id)) break; // bölüm geçişi: soru bir sonraki bölümün
      await dokunVeDenetle(page, page.locator(`${kart.replace('[data-kelime]', `[data-kelime="${id}"]`)}${hit}`).first(), id, kartlar, `${nesne} ${i}`);
    }
  }
});

test("Polly's Riddles ve Hide & Seek: dokunuş soruyu keser, ardından doğru cevabın sözü gelir", async ({ page }) => {
  await hazirla(page);
  // Riddles: doğru kart (taslakta kutunun data-hedef'i); cevap sözü en/g-rd-yes-<hedef>
  await page.goto('./ingilizce/?taslak&ekran=oyunlar');
  await page.mouse.click(5, 5);
  await page.locator('[data-nesne="sapka"]').click({ force: true });
  for (let i = 0; i < 2; i++) {
    const kutu = page.locator('[data-bekliyor="true"][data-hedef]');
    await kutu.waitFor({ timeout: 30000 });
    const id = (await kutu.getAttribute('data-hedef'))!;
    await sozBitsin(page);
    const kartlar = await page.locator('.ing-ao-kart').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.kart!));
    await dokunVeDenetle(page, page.locator(`.ing-ao-kart[data-kart="${id}"]`), id, kartlar, `riddles ${i}`);
    await page.evaluate(() => { (window as unknown as { __baslayan: unknown[] }).__baslayan.length = 0; });
  }
  // Hide & Seek: doğru yer (taslakta odanın data-hedef'i); A kuralı (dokunuş komutu keser)
  await page.goto('./ingilizce/?taslak&ekran=oyunlar');
  await page.mouse.click(5, 5);
  await page.locator('[data-nesne="ev"]').click({ force: true });
  for (let i = 0; i < 2; i++) {
    const oda = page.locator('[data-hedef][data-no]');
    await oda.waitFor({ timeout: 30000 });
    await expect.poll(async () => (await oda.getAttribute('data-no')) === String(i), { timeout: 20000 }).toBe(true);
    await page.waitForTimeout(600);
    await sozBitsin(page);
    await page.waitForTimeout(150);
    const yer = (await oda.getAttribute('data-hedef'))!;
    await dokunVeDenetle(page, page.locator(`.ing-sk-bolge[data-yer="${yer}"]`), yer, [], `saklambac ${i}`);
    await page.evaluate(() => { (window as unknown as { __baslayan: unknown[] }).__baslayan.length = 0; });
  }
});
