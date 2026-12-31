// Hayvan Geçidi ses eşleşmesi (26 Kasım 2026; denetçinin KRİTİK bulgusu). Test kipi YOK: gerçek kayıtlar, gerçek süreler.
// Her gölgeye dokunuştan sonra çalan ses (o an çalmayan Audio öğesi değil, `!paused` olan) ekrandaki hayvanın kendi sesi ya da
// cümlesi olmalı (efekt/<id>.mp3, en/c-<id>.mp3); önceki hayvanın ya da yönergenin sesi olmamalı. Ölçüm `src` ile yapılır
// (`currentSrc` play() anında hâlâ önceki dosyayı gösterir: denetimdeki "bir resim geride" yanılgısı buydu).
import { expect, test } from '@playwright/test';

// ortak geliştirme sunucusunda başka bir dosya kaydedilince sayfa testin ortasında yenilenmesin (sıcak yenileme kanalı kapalı)
test.beforeEach(({ page }) => page.routeWebSocket(/:\d+\//, () => {}));

test.setTimeout(120000);

test('Hayvan Geçidi: her gölgeye dokunuşta çalan ses o hayvanın; yönerge ve önceki hayvan araya girmez', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __calar: HTMLAudioElement[] };
    w.__calar = [];
    const A = window.Audio;
    (window as unknown as { Audio: unknown }).Audio = function (...a: ConstructorParameters<typeof Audio>) { const x = new A(...a); w.__calar.push(x); return x; };
    const b = window as unknown as { __baslayan: [number, string][] };
    b.__baslayan = [];
    const P = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { b.__baslayan.push([performance.now(), decodeURIComponent(this.src.split('/ses/')[1] ?? '')]); return P.call(this); };
  });
  await page.goto('./ingilizce/');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4 })); });
  await page.goto('./ingilizce/?ders=ciftlik-1');
  await page.mouse.click(5, 5); // ses kilidi (ilk dokunuş)
  const calan = () => page.evaluate(() => (window as unknown as { __calar: HTMLAudioElement[] }).__calar.filter((c) => !c.paused && c.currentTime > 0).map((c) => decodeURIComponent(c.src.split('/ses/')[1] ?? '')));
  for (let i = 0; i < 3; i++) {
    const golge = page.locator('.ing-gecit-hayvan.ing-gecit-golge');
    await golge.waitFor({ timeout: 20000 });
    const id = (await golge.getAttribute('data-kelime'))!;
    // ilk gölgede Ceren'in yönergesi sürerken dokunulur (en zor durum)
    await page.waitForTimeout(i === 0 ? 900 : 300);
    // süre, sayfanın dokunuşu aldığı andan başlar: ondan hemen önce sırası gelen söz dokunuştan sonra başlamış sayılmaz
    await page.evaluate(() => document.addEventListener('click', () => { (window as unknown as { __dokunus: number }).__dokunus = performance.now(); }, { capture: true, once: true }));
    await golge.click({ force: true });
    const t0 = await page.evaluate(() => (window as unknown as { __dokunus: number }).__dokunus);
    // 0,4 sn sonra çalan: yalnız bu hayvanın sesi ya da cümlesi (yönerge ve önceki hayvan susmuş olmalı)
    await page.waitForTimeout(400);
    for (const s of await calan()) expect([`efekt/${id}.mp3`, `en/c-${id}.mp3`], `${id}: 0,4 sn'de çalan ${s}`).toContain(s);
    // dokunuştan sonra başlayan bütün kayıtlar (src ile): cümlesi gelene dek
    const baslayan = async () => page.evaluate((t) => (window as unknown as { __baslayan: [number, string][] }).__baslayan.filter(([x]) => x > t).map(([, s]) => s), t0);
    await expect.poll(baslayan, { timeout: 8000 }).toContain(`en/c-${id}.mp3`);
    const gorulen = new Set((await baslayan()).slice(0, (await baslayan()).indexOf(`en/c-${id}.mp3`) + 1));
    // o hayvanın cümlesi çaldı; dokunuştan sonra başka hiçbir söz ya da hayvan sesi çalmadı
    expect([...gorulen], id).toContain(`en/c-${id}.mp3`);
    for (const s of gorulen) expect([`efekt/${id}.mp3`, `en/c-${id}.mp3`], `${id}: ${s}`).toContain(s);
    await page.locator('.ing-gecit-sira .ing-gecit-hayvan').nth(i).waitFor({ timeout: 15000 });
  }
});

test('Hayvan Geçidi: toplanan hayvanlar gelen gölgenin üstüne binmez', async ({ page }) => {
  await page.goto('./ingilizce/?test=1&ders=ciftlik-1&adim=gecit');
  for (let i = 0; i < 3; i++) {
    const golge = page.locator('.ing-gecit-hayvan.ing-gecit-golge');
    await golge.waitFor();
    // giriş hareketi (yukarıdan, yandan; ~0,6 sn) bitince dokun; gölgenin boşta kıpırtısı sonsuz sürdüğü için süreyle beklenir
    await page.waitForTimeout(800);
    await golge.click({ force: true });
    await page.locator('.ing-gecit-sira .ing-gecit-hayvan').nth(i).waitFor();
  }
  // son hayvanın sıraya uçuşu ve yeni gölgenin girişi bitince ölçülür (duran yerleşim)
  await page.waitForTimeout(1200);
  const gelen = (await page.locator('.ing-gecit-hayvan.ing-gecit-golge').boundingBox())!;
  for (const s of await page.locator('.ing-gecit-sira .ing-gecit-hayvan').all()) {
    const r = (await s.boundingBox())!;
    const kesisir = r.x < gelen.x + gelen.width * 0.85 && gelen.x + gelen.width * 0.15 < r.x + r.width && r.y < gelen.y + gelen.height && gelen.y < r.y + r.height;
    expect(kesisir, await s.getAttribute('data-kelime') ?? '').toBe(false);
  }
});
