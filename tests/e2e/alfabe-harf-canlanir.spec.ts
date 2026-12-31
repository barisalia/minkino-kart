import { test, expect, type Page } from '@playwright/test';

// "Harf canlanır" iki bölümdür (25 Aralık 2026):
//  1) Çocuğun bugün derste yaşadığı hâl: "Yaz ve hayvanı çağır" adımı (alfabe/src/harf-hayvan.ts). Harf yazılınca hayvanı,
//     küçük harf yazılınca yavrusu gelir; harfe benzemeyen çizgi kâğıttan silinir, yol yeniden gösterilir.
//  2) Eski yazma ekranının bitiş anı (alfabe/src/yazma.ts → harfCanlanir). 14 Aralık'tan beri ders adımı değil; dosya
//     durduğu sürece anları bozulmasın diye ekran doğrudan kurulup denenir (geliştirme sunucusu ister).
// Harf Atölyesi telefonda yataya kilitlidir (src/kabuk/yon.ts → YATAY_SAYFALAR); telefon projesi yatay boyda oynar.
test.beforeEach(async ({ page }, bilgi) => {
  if (bilgi.project.name === 'iphone') await page.setViewportSize({ width: 844, height: 390 });
});

async function hayvanAc(page: Page, id: string) {
  await page.addInitScript(id => {
    if (sessionStorage.getItem('harf-canlanir')) return;
    sessionStorage.setItem('harf-canlanir', '1');
    localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 }));
    localStorage.setItem('minkino-alfabe-v1', JSON.stringify({ akisSurumu: 2, adimlar: { [id]: 7 } }));
  }, id);
  await page.goto('./alfabe/');
  await page.locator(':is(.at-harf,.hr-tas)[data-id="' + id + '"]').click();
  await expect(page.locator('#atolye')).toHaveAttribute('data-adim', '7');
  await expect(page.locator('.hy-defter')).toBeVisible();
}
/** Kılavuzdaki her çizginin üstünden bir kez geçer. */
async function harfiCiz(page: Page) {
  const yollar = await page.locator('.hy-kilavuz path:not(.hy-ornek-iz)').evaluateAll(els => els.map(el => {
    const yol = el as unknown as SVGPathElement, m = yol.getScreenCTM()!, boy = yol.getTotalLength();
    return Array.from({ length: 24 }, (_, i) => { const p = yol.getPointAtLength(boy * i / 23).matrixTransform(m); return { x: p.x, y: p.y }; });
  }));
  for (const [ilk, ...gerisi] of yollar) {
    await page.mouse.move(ilk.x, ilk.y); await page.mouse.down();
    for (const n of gerisi) await page.mouse.move(n.x, n.y);
    await page.mouse.up();
  }
  return yollar.length;
}

for (const [id, buyuk, kucuk, vurus] of [['02', 'B · Balina', 'b · Balina yavrusu', 3], ['19', 'Ö · Ördek', 'ö · Ördek yavrusu', 3]] as const) {
  test('ders: ' + buyuk[0] + ' yazılınca hayvanı, ' + kucuk[0] + ' yazılınca yavrusu gelir; ders Mıknatıslar\'a geçer', async ({ page }) => {
    await hayvanAc(page, id);
    expect(await harfiCiz(page)).toBe(vurus);
    await expect(page.locator('.hy-ucan-iz')).toBeAttached({ timeout: 3000 });
    await expect(page.locator('.hy-buyuk span')).toHaveText(buyuk);
    // Sıra küçük harfte: defter temizlenir, kılavuz küçük harfin yolunu gösterir.
    await expect(page.locator('.hy-murekkep path')).toHaveCount(0);
    await expect(page.locator('.hy-yazi')).toContainText('Şimdi ' + kucuk[0]);
    await harfiCiz(page);
    await expect(page.locator('.hy-yavru span')).toHaveText(kucuk, { timeout: 5000 });
    // İkisi de sahnenin içinde ve resimleri gerçekten çizilmiş.
    const yer = await page.locator('.hy-aktor img').evaluateAll(els => els.map(el => {
      const r = el.getBoundingClientRect(), s = document.querySelector('.hy-sahne')!.getBoundingClientRect();
      return (el as HTMLImageElement).naturalWidth > 0 && r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1;
    }));
    expect(yer).toEqual([true, true]);
    await page.locator('.hy-devam').click();
    await expect(page.locator('#atolye')).toHaveAttribute('data-adim', '4');
  });
}

test('ders: harfe benzemeyen çizgi kâğıtta kalmaz, hayvan gelmez, yol yeniden gösterilir', async ({ page }) => {
  await hayvanAc(page, '02');
  const k = (await page.locator('.hy-defter').boundingBox())!;
  for (let i = 0; i < 3; i++) {
    const y = k.y + k.height * (.5 + i * .04);
    await page.mouse.move(k.x + k.width * .45, y); await page.mouse.down();
    await page.mouse.move(k.x + k.width * .6, y, { steps: 5 }); await page.mouse.up();
  }
  await expect(page.locator('.hy-murekkep path')).toHaveCount(3);
  await expect(page.locator('.hy-yazi')).toContainText('Biraz daha çiz', { timeout: 6000 });
  await expect(page.locator('.hy-murekkep path')).toHaveCount(0);
  await expect(page.locator('.hy-aktor')).toHaveCount(0);
  await expect(page.locator('.hy-kilavuz path:not(.hy-ornek-iz)')).toHaveCount(3);
  // Aynı kâğıda bu kez harf yazılır.
  await harfiCiz(page);
  await expect(page.locator('.hy-buyuk span')).toHaveText('B · Balina', { timeout: 5000 });
});

test('ders: az hareket ayarında yazı uçmaz, hayvan yine gelir', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await hayvanAc(page, '02');
  await page.evaluate(() => {
    const w = window as unknown as { __ucan: number }; w.__ucan = 0;
    new MutationObserver(d => d.forEach(m => m.addedNodes.forEach(n => { if ((n as Element).classList?.contains('hy-ucan-iz')) w.__ucan++; }))).observe(document.body, { childList: true });
  });
  await harfiCiz(page);
  await expect(page.locator('.hy-buyuk span')).toHaveText('B · Balina', { timeout: 5000 });
  expect(await page.evaluate(() => (window as unknown as { __ucan: number }).__ucan)).toBe(0);
});

// ---- Eski yazma ekranı, doğrudan kurulur ----
async function yazmayiAc(page: Page, adim: 1 | 2, adres = './alfabe/') {
  await page.addInitScript(() => localStorage.setItem('minkino-kartlar-v1', JSON.stringify({ yas: 6 })));
  await page.goto(adres);
  await expect(page.locator(':is(.at-harf,.hr-tas)[data-id="02"]')).toBeAttached();
  await page.evaluate(async adim => {
    const al = (yol: string) => import(/* @vite-ignore */ yol);
    const [{ kurulYazma }, { cerenKonus }, { kelimeResmi }, { default: dersler }] = await Promise.all(
      ['yazma.ts', 'konusma-dersi.ts', 'kelime-resmi.ts', 'harfler.json?import'].map(d => al('/alfabe/src/' + d)));
    const ders = dersler.find((h: { id: string }) => h.id === '02'), alan = document.querySelector<HTMLElement>('#atolye')!;
    alan.dataset.ekran = 'ders'; alan.dataset.adim = String(adim);
    alan.innerHTML = '<header class="at-ust"></header><section class="at-sahne at-sahne-' + adim + '"><div class="at-oyun"></div></section>';
    kurulYazma(alan.querySelector('.at-oyun'), ders, adim === 2, cerenKonus, () => { alan.dataset.yazildi = 'evet'; }, 0, undefined, undefined,
      adim === 2 ? { sozcuk: ders.word, ses: 'mik-birlesti-02', resim: kelimeResmi(ders.word) } : undefined);
  }, adim);
  // Dar ekranda çocuğun defteri Ceren örnek gösterirken gizlidir (alfabe/src/stil.css); görününce yazılır.
  await expect(page.locator('.yz-iz svg')).toBeVisible({ timeout: 20_000 });
}
// Klavyede her basış kalemi çizgi boyunca ilerletir (alfabe/src/cizim.ts); harf bitene dek basılır.
async function harfiBitir(page: Page) {
  const defter = page.locator('.yz-iz svg');
  await defter.focus();
  for (let i = 0; i < 80 && !(await page.locator('.yz-dolgu').count()); i++) await page.keyboard.press('Space');
}

test('büyük harf bitince harf renkle dolar ve dersin sözcüğünün resmi harften çıkar', async ({ page }) => {
  await yazmayiAc(page, 1);
  await page.locator('.yz-iz svg').focus();
  await page.keyboard.press('Space');
  // İz sürerken mürekkebin ucunda ışık parlar.
  await expect(page.locator('.yz-kagit .yz-isik').first()).toBeAttached();
  await harfiBitir(page);
  await expect(page.locator('.yz-dolgu .yz-dolgu-yol').first()).toBeAttached();
  const resim = page.locator('.yz-iz').locator('xpath=..').locator('.yz-cikan');
  await expect(resim).toHaveAttribute('alt', 'Balık');
  await expect(resim).toHaveCSS('opacity', '1', { timeout: 3000 });
  await expect(page.locator('.yz-soz')).toHaveText('Balık!');
  // Resim çocuğun kâğıdının içinde kalır, harfin sağına (dar kâğıtta altına) konur, harfin üstünü örtmez.
  await page.waitForTimeout(700);
  const yer = await resim.evaluate(img => {
    const i = img.getBoundingClientRect(), k = img.parentElement!.getBoundingClientRect();
    const g = document.querySelector('.yz-dolgu')!.getBoundingClientRect();
    return { ic: i.left >= k.left && i.right <= k.right && i.top >= k.top && i.bottom <= k.bottom,
      sagdaYaAltta: i.left >= g.right || i.top >= g.bottom };
  });
  expect(yer).toEqual({ ic: true, sagdaYaAltta: true });
  // Çocuğun defteri açık kalır (an çocuğun kendi harfinde olur).
  await expect(page.locator('.yz-masalar')).toHaveAttribute('data-sira', 'sen');
  // Ceren'in sözü ve hareket bitince ekran işini bitirdiğini bir kez bildirir.
  await expect(page.locator('#atolye')).toHaveAttribute('data-yazildi', 'evet', { timeout: 15_000 });
});

test('küçük harf Mıknatıslar\'da kurulan sözcüğün boşluğuna yazılır; Ceren\'in örnek kâğıdı yok, bitince sözcük okunur ve resmi kıpırdar', async ({ page }) => {
  const istekler: string[] = [];
  page.on('request', (r) => { const m = r.url().match(/\/alfabe\/ses\/([a-z0-9-]+)\.mp3/); if (m) istekler.push(m[1]); });
  await yazmayiAc(page, 2);
  // B dersinin sözcüğü "bal": b harfinin yeri iz kutusu, ardından "a" ve "l" yazılı; resim üstte. Ceren'in kâğıdı görünmez.
  await expect(page.locator('.yz-bosluklu .yz-soz-satir > *')).toHaveCount(3);
  await expect(page.locator('.yz-soz-satir > :first-child')).toHaveClass(/yz-iz/);
  await expect(page.locator('.yz-soz-harf')).toHaveText(['a', 'l']);
  await expect(page.locator('.yz-soz-resim')).toBeVisible();
  await expect(page.locator('.yz-masalar > section').first()).toBeHidden();
  await harfiBitir2(page);
  await expect(page.locator('.yz-soz')).toHaveText('bal!');
  await expect(page.locator('.yz-soz-kagit')).toHaveClass(/yz-soz-tamam/);
  await expect.poll(() => istekler.includes('mik-birlesti-02'), { timeout: 10_000 }).toBe(true);
  // Büyük harfteki "harften resim çıkar" anı burada yok: iş tekrar etmez.
  await expect(page.locator('.yz-cikan')).toHaveCount(0);
});
// Boşluk kipinde bitiş dolgusu yok: harf bitene dek (durum yazısı "bal!" olana dek) basılır.
async function harfiBitir2(page: Page) {
  const defter = page.locator('.yz-iz svg');
  await defter.focus();
  for (let i = 0; i < 80 && (await page.locator('.yz-soz').textContent()) !== 'bal!'; i++) await page.keyboard.press('Space');
}

test('az hareket ayarında ışık izi yok; harf hemen dolar, resim belirir', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await yazmayiAc(page, 1);
  await page.locator('.yz-iz svg').focus();
  await page.keyboard.press('Space');
  await harfiBitir(page);
  await expect(page.locator('.yz-kagit .yz-isik')).toHaveCount(0);
  const perde = page.locator('.yz-iz svg clipPath rect');
  expect(Number(await perde.getAttribute('height'))).toBeGreaterThan(60);
  await expect(page.locator('.yz-iz').locator('xpath=..').locator('.yz-cikan')).toHaveCSS('opacity', '1', { timeout: 2000 });
});

// Astra çizimleri (H1) gelince: çizilen harf dönerek resimli harfe geçer, sihirli kalem mürekkebin ucunu izler.
// Çizimler henüz yok; test kipinde yer tutucu (1 × 1 saydam) verilerek mekanik denenir (alfabe/src/yazma.ts → astraCizimi).
const YER_TUTUCU = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
test('resimli harf çizimi varsa çizilen harf resimli harfe döner, sihirli kalem izler', async ({ page }) => {
  await page.addInitScript(src => {
    (window as unknown as { __resimliHarf: Record<string, string> }).__resimliHarf = { '02': src, 'sihirli-kalem': src, 'parilti-0': src };
  }, YER_TUTUCU);
  await yazmayiAc(page, 1, './alfabe/?test=1');
  await page.locator('.yz-iz svg').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.yz-sihirli-kalem')).toBeVisible();
  await expect(page.locator('.yz-isik img').first()).toBeAttached();
  await harfiBitir(page);
  const resimli = page.locator('.yz-resimli');
  await expect(resimli).toHaveAttribute('src', YER_TUTUCU);
  await expect(resimli).toHaveCSS('opacity', '1', { timeout: 3000 });
  await expect(page.locator('.yz-dolgu')).toHaveCSS('opacity', '0');
  await expect(page.locator('.yz-sihirli-kalem')).toHaveClass(/yz-kalem-gitti/);
  await expect(page.locator('.yz-cikan')).toHaveCSS('opacity', '1', { timeout: 3000 });
  await expect(page.locator('#atolye')).toHaveAttribute('data-yazildi', 'evet', { timeout: 15_000 });
});

test('yanlış yöne başlatılan çizgi kâğıtta kalmaz: yumuşakça söner, çocuk aynı noktadan yeniden başlar', async ({ page }) => {
  await yazmayiAc(page, 1);
  // Ceren örneği bitirsin, çocuğun kâğıdı açılsın (dar ekranda).
  const bas = page.locator('.yz-iz .baslangic');
  await expect(bas).toBeVisible({ timeout: 20_000 });
  const b = (await bas.boundingBox())!;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  // Başlangıçtan çizginin tersine (aşağı ve sola) çek: yol boyunca ilerlemez.
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(x - i * 6, y + i * 3);
  await page.mouse.up();
  await expect(page.locator('.yz-iz path.murekkep')).toHaveCount(0, { timeout: 3000 });
  // Başlangıç noktası yerinde: aynı yerden yeniden başlanabilir.
  // Nokta nabız gibi atar (ölçeklenir): kutunun köşesi değil merkezi karşılaştırılır.
  const b2 = (await bas.boundingBox())!;
  expect(Math.abs(b2.x + b2.width / 2 - x) + Math.abs(b2.y + b2.height / 2 - y)).toBeLessThan(3);
});
