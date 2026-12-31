// Resimde Bul · dokunma alanlarının üst üste bindiği yerde hangi nesne kazanır (19 Kasım 2026).
// Aranan nesne yanlış nesnenin üstünde olmalı (çiçeğin önündeki arı); resimde gerçekten aranan nesnenin önünde duran
// yanlış nesne ise veride `ustte` ile işaretli ve en üstte (piyanonun önündeki tabure). Çocuk dokunduğu şeyin adını duyar.
import { expect, test, type Page } from '@playwright/test';

async function sahneyiAc(page: Page, harf: string) {
  await page.addInitScript((h) => {
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 5 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ son: h, adimlar: { [h]: 8 } }));
  }, harf);
  await page.goto('./alfabe/?test=1');
  await page.locator(`:is(.at-harf,.hr-tas)[data-id="${harf}"]`).click();
  await page.locator('.rb-hit').first().waitFor();
}

/** Haritadaki (0–100) noktada iki alanın da içinde olduğunu doğrular ve o noktada en üstteki alanın adını döner */
const ustteki = (page: Page, x: number, y: number, a: string, b: string) =>
  page.evaluate(({ x, y, a, b }) => {
    const map = document.querySelector<SVGSVGElement>('.rb-map')!;
    const alan = (ad: string) => map.querySelector<SVGPolygonElement>(`polygon[aria-label="${ad}"]`)!;
    const p = new DOMPoint(x, y);
    if (!alan(a).isPointInFill(p) || !alan(b).isPointInFill(p)) return 'nokta iki alanda değil';
    const r = map.getBoundingClientRect();
    return document.elementFromPoint(r.left + (x / 100) * r.width, r.top + (y / 100) * r.height)?.closest('.rb-hit')?.getAttribute('aria-label');
  }, { x, y, a, b });

test('aranan nesne öndeki yanlış alanın altında kalmaz: ağacın önündeki ördeğe dokununca Ördek', async ({ page }) => {
  await sahneyiAc(page, '19');
  expect(await ustteki(page, 12, 73, 'Ördek', 'Ağaç')).toBe('Ördek');
});

test('resimde aranan nesnenin önündeki yanlış nesne üstte kalır: piyanonun önündeki tabureye dokununca Tabure', async ({ page }) => {
  await sahneyiAc(page, '20');
  expect(await ustteki(page, 20, 72, 'Tabure', 'Piyano')).toBe('Tabure');
  // dokunuş sırası aynı: tabureye dokunmak yanlış sayılır, piyano hâlâ aranır
  await page.locator('.rb-hit[aria-label="Tabure"]').dispatchEvent('click');
  await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', 'İki nesne aranıyor');
});

// 26 Aralık 2026: E, I ve N'nin ilk sahnesinde harfle başlayan tek şey kalmıştı; ikincisi Astra'nın çizimiyle eklendi.
// Yerler haritada yüzde: çocuğun parmağının çizime değdiği nokta (ırmakta kayığın dışı).
for (const [harf, nesneler, ses] of [
  ['06', [['Eldiven', 18, 68], ['Elma', 43, 70]], 'bul-yeni-06-elma'],
  ['11', [['Irmak', 75, 90], ['Izgara', 29.6, 85]], 'bul2-11-1'],
  ['17', [['Nota', 74, 44], ['Nar', 42, 53]], 'bul-yeni-17-nar'],
] as const) {
  test(harf + ': ilk sahnede iki nesne aranır; eklenen çizim sahnede durur, kendi kaydıyla söylenir', async ({ page }) => {
    const istekler: string[] = [];
    page.on('request', (r) => istekler.push(r.url()));
    await sahneyiAc(page, harf);
    await expect(page.locator('.rb')).not.toHaveAttribute('data-set', '2');
    await expect(page.locator('.rb-stars i')).toHaveCount(2);
    await expect(page.locator('.rb-picture defs image')).toHaveCount(1);
    const harita = (await page.locator('.rb-map').boundingBox())!;
    for (const [i, [ad, x, y]] of nesneler.entries()) {
      await page.mouse.click(harita.x + harita.width * x / 100, harita.y + harita.height * y / 100);
      await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', i + 1 + ' / 2 bulundu');
      await expect(page.locator('.rb-hit[aria-label="' + ad + ', bulundu"]')).toHaveCount(1);
    }
    await expect.poll(() => istekler.some((u) => u.includes(ses)), { timeout: 10_000 }).toBe(true);
    await expect(page.locator('.rb-next')).toBeVisible();
  });
}

// 26 Aralık 2026: İ ve U'nun ikinci turunda tek hedef vardı; hazır çizimle İnek ve Uçurtma eklendi, kaydı ilk setten.
for (const [harf, adlar, ses] of [['12', ['İtfaiye aracı', 'İnek'], 'bul-yeni-12-0'], ['25', ['Uğur böceği', 'Uçurtma'], 'bul-yeni-25-1']] as const) {
  test(harf + ': ikinci turda iki nesne aranır ve sonradan eklenen kendi kaydıyla söylenir', async ({ page }) => {
    await page.addInitScript((h) => {
      localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
      localStorage.setItem('minkino-ikinci-tur-v1', JSON.stringify({ boya: {}, bul: { [h]: 1 } }));
    }, harf);
    const istekler: string[] = [];
    page.on('request', (r) => istekler.push(r.url()));
    await sahneyiAc(page, harf);
    await expect(page.locator('.rb')).toHaveAttribute('data-set', '2');
    await expect(page.locator('.rb-stars i')).toHaveCount(2);
    for (const [i, ad] of adlar.entries()) {
      const k = (await page.locator('.rb-hit[aria-label="' + ad + '"]').boundingBox())!;
      await page.mouse.click(k.x + k.width / 2, k.y + k.height * .4);
      await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', i + 1 + ' / 2 bulundu');
    }
    await expect.poll(() => istekler.some((u) => u.includes(ses)), { timeout: 10_000 }).toBe(true);
  });
}

// 26 Aralık 2026: aynı harfle de adlandırılabilen nesne (`yan`) yanlış sayılmaz; o adla ve kendi kaydıyla söylenir, albüme de o adla geçer.
// Yerler haritada yüzde: parmağın çizime değdiği nokta. İlki yan nesne, ikincisi asıl hedef.
for (const [harf, tur, nesneler, ses] of [
  ['03', 1, [['Cam', 11, 25], ['Cüzdan', 75, 80]], 'bul-yeni-03-cam'],
  ['22', 1, [['Sıra', 33, 68], ['Saat', 36, 35]], 'bul-yeni-22-sira'],
  ['26', 2, [['Üniforma', 62, 60], ['Ütü', 24, 40]], 'bul2-26-uniforma'],
  ['17', 2, [['Nergis', 32, 42], ['Nazar boncuğu', 77, 45]], 'bul2-17-nergis'],
  ['21', 2, [['Raf', 50, 92], ['Robot', 28, 32]], 'bul2-21-raf'],
  ['13', 2, [['Jaguar', 75, 60], ['Jip', 25, 75]], 'bul2-13-jaguar'],
  ['19', 2, [['Ödül', 53, 14], ['Örgü', 70, 58]], 'bul2-19-odul'],
  ['27', 2, [['Vagon', 65, 40], ['Valiz', 76, 80]], 'bul2-27-vagon'],
] as const) {
  test(harf + ': ' + nesneler[0][0] + ' doğru sayılır, sözler sırayla çalar ve iki yıldız da dolar', async ({ page }) => {
    await page.addInitScript(({ h, tur }) => {
      localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
      if (tur === 2) localStorage.setItem('minkino-ikinci-tur-v1', JSON.stringify({ boya: {}, bul: { [h]: 1 } }));
      // Aynı anda çalan en çok söz (1 sn'den uzun kayıt; efektler kısadır): sözler üst üste binmemeli.
      const w = window as unknown as { enCok: number }, calan = new Set<AudioScheduledSourceNode>(); w.enCok = 0;
      const { start, stop } = AudioBufferSourceNode.prototype;
      AudioBufferSourceNode.prototype.start = function (...d) {
        if ((this.buffer?.duration ?? 0) >= 1) { calan.add(this); w.enCok = Math.max(w.enCok, calan.size); this.addEventListener('ended', () => calan.delete(this)); }
        return start.apply(this, d);
      };
      AudioBufferSourceNode.prototype.stop = function (...d) { calan.delete(this); return stop.apply(this, d); };
    }, { h: harf, tur });
    const istekler: string[] = [];
    page.on('request', (r) => istekler.push(r.url()));
    await sahneyiAc(page, harf);
    if (tur === 2) await expect(page.locator('.rb')).toHaveAttribute('data-set', '2');
    const harita = (await page.locator('.rb-map').boundingBox())!;
    for (const [i, [ad, x, y]] of nesneler.entries()) {
      await page.mouse.click(harita.x + harita.width * x / 100, harita.y + harita.height * y / 100);
      await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', i + 1 + ' / 2 bulundu');
      await expect(page.locator('.rb-bar strong')).toHaveText(ad + ' · ' + ad[0]);
      if (!i) await expect.poll(() => istekler.some((u) => u.includes(ses)), { timeout: 10_000 }).toBe(true);
      if (process.env.EKRAN) { await page.waitForTimeout(450); await page.screenshot({ path: process.env.EKRAN + '/' + harf + '-' + (i + 1) + '-' + page.viewportSize()!.width + '.jpg', type: 'jpeg', quality: 80 }); }
    }
    await expect(page.locator('.rb-bar strong')).toHaveText('İkisini de buldun!', { timeout: 15_000 });
    expect(await page.evaluate(() => (window as unknown as { enCok: number }).enCok)).toBe(1);
    await expect(page.locator('.rb-next')).toBeVisible();
  });
}

test('rafın önündeki nesneye dokununca nesnenin adı söylenir; raf yalnız bir yıldız verir', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('minkino-abonelik-v1', JSON.stringify({ premium: true, zaman: Date.now() }));
    localStorage.setItem('minkino-ikinci-tur-v1', JSON.stringify({ boya: {}, bul: { '21': 1 } }));
  });
  await sahneyiAc(page, '21');
  const r = (await page.locator('.rb-map').boundingBox())!, dokun = (x: number, y: number) => page.mouse.click(r.x + r.width * x / 100, r.y + r.height * y / 100);
  await dokun(29, 75);
  await expect(page.locator('.rb-bar strong')).toHaveText('Araba · A');
  await dokun(50, 47); await dokun(50, 77);
  await expect(page.locator('.rb-stars')).toHaveAttribute('aria-label', '1 / 2 bulundu');
});
