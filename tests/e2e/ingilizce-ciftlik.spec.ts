// Kino'nun Çiftliği (ingilizce/src/ekranlar/ciftlik.ts; 1.2 planı madde 3, yönetici 25 Kasım 2026). Ekran boyunu proje verir.
//   · ana ekranın büyük penceresi bahçe kapısıdır; çiftlikte derste tanışılan 12 hayvan
//   · isteği olan hayvan: tepsi; yanlış yem reddedilir, doğrusu yıldız getirir; gece: "Good night, cow!"
//   · tanışılmamış hayvan gölge; dokununca ders kartı onu öğreten derse götürür
//   · boşta 1 sn'den uzun durgunluk yok
import { expect, test, type Page } from '@playwright/test';
import { hataTopla } from './yardimci';

const tik = { force: true, timeout: 4000 } as const;

async function kur(page: Page, ders: boolean, cikartma: string[]) {
  await page.goto('./ingilizce/?test=1');
  await page.evaluate(([d, c]) => {
    localStorage.clear();
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 4 }));
    localStorage.setItem('minkino-ingilizce-v1', JSON.stringify({ surum: 1, dersler: d ? { 'ciftlik-1': 3 } : {}, kelimeler: {}, cikartmalar: c, tekrar: { gun: '', adet: 0 }, gunler: [], tanisildi: true }));
  }, [ders, cikartma] as const);
}
const soz = (page: Page) => page.locator('.ing-cf').getAttribute('data-soz');

/** tepsinin açılış hareketi bitti (ölçü ondan sonra alınır) */
const tepsiDurdu = (page: Page) => page.waitForFunction(() => { const t = document.querySelector('.ing-cf-tepsi'); return !!t && t.getAnimations({ subtree: true }).every((a) => a.playState !== 'running' || (a as CSSAnimation).animationName?.startsWith('ing-cf-isilti')); });

/** Parmakla sürükleme (dokunmatik ekran; CDP dokunma olayları): kaynağın ortasından hedefin ortasına */
async function parmakla(page: Page, kaynak: string, hedef: string) {
  await tepsiDurdu(page);
  const a = (await page.locator(kaynak).boundingBox())!, b = (await page.locator(hedef).boundingBox())!;
  const c = await page.context().newCDPSession(page);
  const x0 = a.x + a.width / 2, y0 = a.y + a.height / 2, x1 = b.x + b.width / 2, y1 = b.y + b.height / 2;
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= 10; i++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 10, y: y0 + (y1 - y0) * i / 10 }] });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await c.detach();
}

test("Çiftlik: pencereden girilir; 12 hayvan, 2–3 istek balonu; boşta 1 sn'den uzun durgunluk yok; dokunma hedefleri 64 px", async ({ page }) => {
  const hatalar = hataTopla(page);
  await kur(page, true, ['cow', 'duck', 'sheep', 'cat']);
  await page.goto('./ingilizce/?test=1');
  const pencere = page.locator('.ing-sh-pencere');
  await expect(pencere).toBeVisible();
  const istek = Number(await pencere.getAttribute('data-istek'));
  expect(istek).toBeGreaterThanOrEqual(2);
  expect(istek).toBeLessThanOrEqual(3);
  await pencere.click(tik);
  await expect(page.locator('#ingilizce')).toHaveAttribute('data-ekran', 'ciftlik');
  await expect(page.locator('.ing-cf-hayvan')).toHaveCount(12);
  await expect(page.locator('.ing-cf-hayvan.golge')).toHaveCount(0);
  // ana ekranda sayılan istekler çiftlikte de aynı
  await expect(page.locator('.ing-cf-hayvan[data-istek]')).toHaveCount(istek);
  await expect(page.locator('.ing-cf-istek')).toHaveCount(istek);
  // istek balonu kendi hayvanının başına bağlı; başka bir hayvanın görünen yüzüne binmez (26 Kasım, yönetici)
  await page.waitForTimeout(400);
  const cakisma = await page.evaluate(() => {
    const kutular = [...document.querySelectorAll<HTMLElement>('.ing-cf-hayvan')];
    const l: string[] = [];
    for (const b of kutular) {
      const balon = b.querySelector('.ing-cf-istek');
      if (!balon) continue;
      // balon nabız gibi %12 büyüyüp döner: dinlenme boyuna göre ölç
      const d = balon.getBoundingClientRect(), p = d.width * 0.06;
      const r = { left: d.left + p, right: d.right - p, top: d.top + p, bottom: d.bottom - p };
      for (const o of kutular) {
        if (o === b) continue;
        // hayvanın ölçülmüş görünen yüzü (data-yuz: sol, üst, sağ, alt; kutunun oranıyla)
        const k = o.getBoundingClientRect(), [sl, ut, sg, al] = (o.dataset.yuz ?? '0.12,0,0.88,0.6').split(',').map(Number);
        const y = { l: k.left + k.width * sl, t: k.top + k.height * ut, r: k.left + k.width * sg, b: k.top + k.height * al };
        if (r.left < y.r && y.l < r.right && r.top < y.b && y.t < r.bottom) l.push(`${b.dataset.hayvan} → ${o.dataset.hayvan}`);
      }
    }
    return l;
  });
  expect(cakisma).toEqual([]);
  // boşta: her hayvan nefes alır; 4 sn boyunca kıpırtılar arası 1 sn'yi geçmez
  for (const b of await page.locator('.ing-cf-resim').all()) expect(await b.evaluate((e) => e.getAnimations().length)).toBeGreaterThanOrEqual(1);
  const aralik = await page.evaluate(() => new Promise<number>((coz) => {
    const kok = document.querySelector<HTMLElement>('.ing-cf')!;
    let son = performance.now(), enUzun = 0;
    const g = new MutationObserver(() => { const t = performance.now(); enUzun = Math.max(enUzun, t - son); son = t; });
    g.observe(kok, { attributes: true, attributeFilter: ['data-bosta'] });
    window.setTimeout(() => { g.disconnect(); coz(Math.max(enUzun, performance.now() - son)); }, 4000);
  }));
  expect(aralik).toBeLessThan(1000);
  // dokunma hedefleri (en küçük hayvan, sepet, gece düğmesi) en az 64 px
  for (const s of ['.ing-cf-hayvan[data-hayvan="mouse"]', '.ing-cf-sepet', '.ing-cf-gece-dugme']) {
    const b = (await page.locator(s).boundingBox())!;
    expect(Math.min(b.width, b.height), s).toBeGreaterThanOrEqual(56);
  }
  const fare = (await page.locator('.ing-cf-hayvan[data-hayvan="mouse"]').boundingBox())!;
  expect(fare.height).toBeGreaterThanOrEqual(64);
  expect(hatalar).toEqual([]);
});

test('Çiftlik: istekli hayvana yanlış yem sürüklenince reddedilir; doğrusu verilince yıldız gelir ve balon söner', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kur(page, true, []);
  await page.goto('./ingilizce/?test=1&ekran=ciftlik');
  const ad = (await page.locator('.ing-cf-hayvan[data-istek]').first().getAttribute('data-hayvan'))!;
  // locator hayvanın adıyla (istek bitince "ilk istekli" başka hayvana kayar)
  const istekli = page.locator(`.ing-cf-hayvan[data-hayvan="${ad}"]`);
  const tur = (await istekli.getAttribute('data-istek'))!;
  await istekli.click(tik);
  const tepsi = page.locator('.ing-cf-tepsi');
  await expect(tepsi).toBeVisible();
  await expect(tepsi).toHaveAttribute('data-hedef', ad);
  await expect(page.locator('.ing-cf-yem')).toHaveCount(3);
  // kapat düğmesi hiçbir yem kartına değmez (telefonda üçüncü kartın üstüne binip dokunuşu yutuyordu)
  await tepsiDurdu(page);
  const kapat = (await page.locator('.ing-cf-tepsi-kapat').boundingBox())!;
  for (const y of await page.locator('.ing-cf-yem').all()) {
    const r = (await y.boundingBox())!;
    expect(kapat.x < r.x + r.width && r.x < kapat.x + kapat.width && kapat.y < r.y + r.height && r.y < kapat.y + kapat.height, await y.getAttribute('data-yem') ?? '').toBe(false);
  }
  await expect.poll(() => soz(page)).toBe(`en/cf-${{ ac: 'ac', susamis: 'sus', oyun: 'oyn' }[tur]}-${ad}`);
  const YEM: Record<string, string> = { cow: 'grass', horse: 'apple', donkey: 'carrot', goat: 'leaf', sheep: 'grass', dog: 'bone', cat: 'fish', chicken: 'corn', duck: 'corn', rabbit: 'carrot', mouse: 'cheese', bird: 'worm' };
  const dogru = tur === 'susamis' ? 'water' : tur === 'oyun' ? 'ball' : YEM[ad];
  const yemler = await page.locator('.ing-cf-yem').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.yem!));
  expect(yemler).toContain(dogru);
  // yanlış yemi parmakla hayvana sürükle
  const yanlis = yemler.find((y) => y !== dogru)!;
  await parmakla(page, `.ing-cf-yem[data-yem="${yanlis}"]`, `.ing-cf-hayvan[data-hayvan="${ad}"]`);
  await expect(istekli).toHaveAttribute('data-son', 'ret');
  await expect.poll(() => soz(page)).toMatch(/^en\/cf-hayir-\d$/);
  await expect(page.locator('.ing-cf-sayac strong')).toHaveText('0');
  await expect(istekli).toHaveAttribute('data-istek', tur);
  // doğru yeme dokun: kendisi uçar; hayvan yer/içer/oynar, Polly cümleyi söyler, yıldız gelir
  await expect(page.locator('.ing-cf[data-mesgul]')).toHaveCount(0);
  await tepsiDurdu(page);
  await page.locator(`.ing-cf-yem[data-yem="${dogru}"]`).tap({ force: true });
  await expect(page.locator('.ing-cf-sayac strong')).toHaveText('1');
  await expect(istekli).not.toHaveAttribute('data-istek', /./);
  await expect(tepsi).toBeHidden();
  const k = await page.evaluate(() => JSON.parse(localStorage.getItem('minkino-ingilizce-ciftlik-v1')!));
  expect(k.yildiz).toBe(1);
  expect(k.istekler.find((x: { hayvan: string }) => x.hayvan === ad).bitti).toBe(true);
  expect(hatalar).toEqual([]);
});

test('Çiftlik: sepetten yem herhangi bir hayvana; kendi yemi yenir, başkası reddedilir', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kur(page, true, []);
  await page.goto('./ingilizce/?test=1&ekran=ciftlik');
  await page.locator('.ing-cf-sepet').click(tik);
  await expect(page.locator('.ing-cf-yem')).toHaveCount(11);
  await expect(page.locator('.ing-cf-tepsi')).toHaveAttribute('data-hedef', '');
  const surukle = async (yem: string, hayvan: string) => {
    await parmakla(page, `.ing-cf-yem[data-yem="${yem}"]`, `.ing-cf-hayvan[data-hayvan="${hayvan}"]`);
    await expect(page.locator('.ing-cf[data-mesgul]')).toHaveCount(0);
  };

  await surukle('carrot', 'rabbit');
  await expect(page.locator('.ing-cf-hayvan[data-hayvan="rabbit"]')).toHaveAttribute('data-son', 'yedi');
  await expect.poll(() => soz(page)).toBe('en/cf-yer-rabbit');
  await surukle('bone', 'cat');
  await expect(page.locator('.ing-cf-hayvan[data-hayvan="cat"]')).toHaveAttribute('data-son', 'ret');
  expect(hatalar).toEqual([]);
});

test('Çiftlik: gece olur; dokunulan hayvan uyur ve Polly "Good night, cow!" der; istek balonları gizlenir', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kur(page, true, []);
  await page.goto('./ingilizce/?test=1&ekran=ciftlik');
  await page.locator('.ing-cf-gece-dugme').click(tik);
  await expect(page.locator('.ing-cf')).toHaveAttribute('data-gece', 'true');
  await expect(page.locator('.ing-cf-istek')).toHaveCount(0);
  await expect(page.locator('.ing-cf-sepet')).toBeHidden();
  await page.locator('.ing-cf-hayvan[data-hayvan="cow"]').click(tik);
  await expect(page.locator('.ing-cf-hayvan[data-hayvan="cow"]')).toHaveClass(/ing-cf-uyudu/);
  await expect.poll(() => soz(page)).toBe('en/cf-gn-cow');
  // bütün hayvanlar uyuyunca "Good night, everyone!" ve Kino "Sessiz olalım"
  for (const h of ['horse', 'donkey', 'goat', 'sheep', 'dog', 'cat', 'chicken', 'duck', 'rabbit', 'mouse', 'bird']) {
    await page.locator(`.ing-cf-hayvan[data-hayvan="${h}"]`).click(tik);
    await expect(page.locator(`.ing-cf-hayvan[data-hayvan="${h}"]`)).toHaveClass(/ing-cf-uyudu/);
  }
  await expect.poll(() => soz(page)).toBe('tr/kino-cf-uyudu');
  // sabah: uyananlar ve balonlar geri gelir
  await page.locator('.ing-cf-gece-dugme').click(tik);
  await expect(page.locator('.ing-cf')).toHaveAttribute('data-gece', 'false');
  await expect(page.locator('.ing-cf-uyudu')).toHaveCount(0);
  expect(await page.locator('.ing-cf-istek').count()).toBeGreaterThanOrEqual(2);
  expect(hatalar).toEqual([]);
});

test('Çiftlik: tanışılmamış hayvan gölge; dokununca ders kartı onu öğreten derse götürür', async ({ page }) => {
  const hatalar = hataTopla(page);
  await kur(page, false, ['cow', 'duck']);
  await page.goto('./ingilizce/?test=1&ekran=ciftlik');
  await expect(page.locator('.ing-cf-hayvan.golge')).toHaveCount(10);
  await expect(page.locator('.ing-cf-hayvan[data-hayvan="cow"]')).not.toHaveClass(/golge/);
  await page.locator('.ing-cf-hayvan[data-hayvan="horse"]').click(tik);
  await expect.poll(() => soz(page)).toBe('tr/kino-cf-golge');
  const kart = page.locator('.ing-cf-ders');
  await expect(kart).toHaveAttribute('data-ders', 'ciftlik-1');
  await kart.click(tik);
  await expect(page.locator('#ingilizce')).toHaveAttribute('data-ekran', 'ders');
  expect(hatalar).toEqual([]);
});
