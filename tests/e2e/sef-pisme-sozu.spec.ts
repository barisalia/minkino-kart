import { expect, test, type Page } from '@playwright/test';
/* Çiğ, yanık ya da sulu yemek servis edilir; konuk yüzünü buruşturur, ne yapılacağını kendi sözüyle söyler ve yeniden gülümsemez. */
test.use({ actionTimeout: 15_000, navigationTimeout: 60_000 });
test.setTimeout(150_000);

async function kur(page: Page, id: string, masa: any) {
  const yan = masa.servisKoltugu !== undefined;
  await page.routeWebSocket(u => u.port === '5173', () => {});
  await page.goto('./sef/');
  await page.evaluate(v => {
    const yaz = Storage.prototype.setItem; Storage.prototype.setItem = function () {};
    yaz.call(localStorage, 'minkino-sef-v1', v);
  }, JSON.stringify({ sessiz: false, tepsiler: { restoranda: !yan, ekran: 'masa', tatliSeviye: 5, secili: id, yanMasadan: yan,
    salonKoltuklari: yan ? [0, 1, 2, 3, 4, 5].map(n => n === masa.servisKoltugu ? id : null) : undefined,
    restoran: yan ? { sira: 0, menuId: 'corba-sofrasi', evre: 'siparis' } : { sira: 6, menuId: id, evre: 'mutfak', sayildi: true },
    masalar: { [id]: { sunuldu: true, ...masa } } } }));
  await page.reload();
}
const konuk = (page: Page) => page.locator('.salon-figur:not(.salon-arkadas)');
const yuzler = (page: Page) => konuk(page).evaluateHandle(el => {
  const l: string[] = [];
  new MutationObserver(() => l.push((el as HTMLElement).dataset.yuz!)).observe(el, { attributes: true, attributeFilter: ['data-yuz'] });
  return l;
});
const kivam = (...k: string[]) => ({ tabaklar: { makarna: { tarifId: 'makarna', resim: 'makarna/makarna', puan: 2, istekPuani: 3, pisirmePuani: 2, makarna: { sos: 'kirmizi', istenenSos: 'kirmizi', porsiyon: { renk: 'altin', kivamlar: k, sus: { id: 'domates', x: .5, y: .5 } } } } } });
const manti = (sure: number) => ({ tabaklar: { manti: true }, mantiPuani: sure === 5000 ? 3 : 2, mantiServisi: { evre: 'sun', ic: 'peynir', kat: [4, 4, 4], tencerede: [0, 1, 2], sure, tabakta: [0, 1, 2], sos: 'yogurt', soslar: [0, 1, 2] } });

test('Güzel mantıda Dede on yeme karesini sırayla oynar ve sevinir', async ({ page }) => {
  await kur(page, 'peynir-manti', manti(5000));
  const l = await yuzler(page);
  await page.getByRole('button', { name: /Mantı.*tattır/ }).first().click();
  await expect(konuk(page)).toHaveAttribute('data-yuz', 'kapali', { timeout: 15_000 });
  await expect.poll(async () => (await l.jsonValue()).filter(y => y.startsWith('ye-'))).toEqual(Array.from({ length: 10 }, (_, i) => 'ye-' + i));
  await expect(page.locator('.restoran-lokma')).toHaveCount(0);
});

test('Dağılmış mantıda Dede ısırınca yüzünü buruşturur ve sonra gülümsemez', async ({ page }) => {
  await kur(page, 'peynir-manti', manti(9000));
  const l = await yuzler(page);
  await page.getByRole('button', { name: /Mantı.*tattır/ }).first().click();
  await expect.poll(() => l.jsonValue(), { timeout: 15_000 }).toContain('eksi');
  await expect(konuk(page)).not.toHaveAttribute('data-tadim', /./);
  await expect(konuk(page)).toHaveAttribute('data-yuz', 'eksi-kapali');
  await page.getByRole('button', { name: 'Müşteriyi dinle' }).click();
  await expect.poll(async () => (await l.jsonValue()).includes('eksi-konus'), { timeout: 15_000 }).toBe(true);
  await expect(konuk(page)).toHaveAttribute('data-yuz', 'eksi-kapali', { timeout: 15_000 });
  const hepsi = await l.jsonValue(), eksi = hepsi.indexOf('eksi');
  expect(hepsi).not.toContain('mutlu');
  expect(hepsi).not.toContain('ye-9');
  expect(hepsi.slice(eksi).every(y => y.startsWith('eksi'))).toBe(true);
});

for (const [ad, id, masa, ses] of [
  ['Sert makarnada Zıpzıp', 'zipzip-makarna', { servisKoltugu: 0, ...kivam('sert', 'sert', 'sert') }, 'zipzip-makarna-sert'],
  ['Yumuşak makarnada Mila', 'seftali-makarna', { servisKoltugu: 3, ...kivam('yumusan', 'yumusan', 'yumusan') }, 'seftali-makarna-yumusak'],
  ['Sulu mücverde Lokum', 'corba-sofrasi', { icecekMeyvesi: 'limon', icecekPuani: 3, tabaklar: { icecek: true, corba: { tarifId: 'corba', puan: 3, sus: { id: 'domates', x: .5, y: .5 } }, mucver: { tarifId: 'mucver', resim: 'mucver/mucver', puan: 2, istekPuani: 3, pisirmePuani: 2, tercih: { tarifId: 'mucver', tur: 0, garnitur: 'yogurt', kizarma: 0, sikma: 0 } } } }, 'lokum-mucver-sulu-tadim'],
] as const) test(ad + ' siparişi yinelemez, ne yapılacağını söyler', async ({ page }) => {
  await kur(page, id, masa);
  const calan: string[] = []; page.on('request', r => { if (r.url().includes('.mp3') && !r.url().includes('import')) calan.push(r.url()); });
  await page.getByRole('button', { name: 'Müşteriyi dinle' }).click();
  await expect.poll(() => calan.some(u => u.includes('/' + ses + '.mp3')), { timeout: 15_000 }).toBe(true);
  expect(calan.some(u => /-restoran-|-istek/.test(u))).toBe(false);
});

const sulu = { icecekMeyvesi: 'limon', icecekPuani: 3, tabaklar: { icecek: true, corba: { tarifId: 'corba', puan: 3, sus: { id: 'domates', x: .5, y: .5 } }, mucver: { tarifId: 'mucver', resim: 'mucver/mucver', puan: 2, istekPuani: 3, pisirmePuani: 2, tercih: { tarifId: 'mucver', tur: 0, garnitur: 'yogurt', kizarma: 0, sikma: 0 } } } };
test('Tepsi sofraya gelince Lokum önce sulu mücveri tadar; sözünü gülümseyerek söylemez', async ({ page }) => {
  await kur(page, 'corba-sofrasi', { ...sulu, sunuldu: false });
  await page.getByRole('button', { name: 'Tepsiyi müşteriye sun' }).click();
  await expect(page.locator('.tepsi-yuva[data-parca=mucver]')).toHaveAttribute('data-lokma-adedi', '1', { timeout: 15_000 });
  await expect(page.locator('.tepsi-yuva[data-parca=corba]')).not.toHaveAttribute('data-lokma-adedi', /./);
  await expect(konuk(page)).toHaveAttribute('data-yuz', 'eksi-konus', { timeout: 15_000 });
  await expect(page.locator('.restoran-ilk-tadim')).toHaveCount(0, { timeout: 15_000 });
  await page.reload();
  await expect(konuk(page)).toHaveAttribute('data-yuz', 'eksi-kapali');
});

test('Peş peşe lokmada aynı söz yarıda kesilmez', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any, p = HTMLMediaElement.prototype, dur = p.pause; w.kesilen = [];
    p.pause = function () { if (!this.paused && !this.ended) w.kesilen.push(this.src); return dur.call(this); };
  });
  await kur(page, 'corba-sofrasi', sulu);
  const mucver = page.locator('.tepsi-yuva[data-parca=mucver]');
  for (const n of ['1', '2']) {
    await expect(page.locator('.restoran-lokma')).toHaveCount(0, { timeout: 15_000 });
    await mucver.click();
    await expect(mucver).toHaveAttribute('data-lokma-adedi', n, { timeout: 15_000 });
  }
  await expect(page.locator('.restoran-lokma')).toHaveCount(0, { timeout: 15_000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as any).kesilen)).toEqual([]);
});

test('Krep lokması konuğun çatalının ucuna varır', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any, an = Element.prototype.animate; w.varis = [];
    Element.prototype.animate = function (this: any, k: any, o: any) {
      const r = an.call(this, k, o);
      if (this.classList?.contains('restoran-lokma')) r.finished.then(() => {
        const i = this.querySelector('.restoran-kasik-ici').getBoundingClientRect(), b = document.querySelector('.restoran-oyuncusu[data-karakter=bulut] .restoran-oyuncu-bedeni')!.getBoundingClientRect();
        w.varis.push([(i.x + i.width / 2 - b.x) / b.width, (i.y + i.height / 2 - b.y) / b.height]);
      }, () => {});
      return r;
    };
  });
  await kur(page, 'bulut-krep', { servisKoltugu: 4, tabaklar: { krep: { tarifId: 'krep', resim: 'krep/krep', puan: 3, istekPuani: 3, pisirmePuani: 3, tercih: { tarifId: 'krep', tur: 0, meyveler: ['cilek', 'muz', 'cilek'], porsiyon: { kizarma: 'iyi', parcalar: [{ meyve: 'cilek', x: 30, y: 50 }, { meyve: 'muz', x: 50, y: 50 }, { meyve: 'cilek', x: 70, y: 50 }] } } } } });
  await page.locator('.tepsi-yuva[data-parca=krep]').click();
  await expect.poll(() => page.evaluate(() => (window as any).varis.length), { timeout: 15_000 }).toBe(1);
  const [x, y] = await page.evaluate(() => (window as any).varis[0]);
  expect(Math.abs(x - .434)).toBeLessThan(.02);
  expect(Math.abs(y - .488)).toBeLessThan(.02);
});

for (const [kim, koltuk, baslik] of [
  ['seftali', 3, 'Mila sert makarnadan yakınırken sevinçli açık ağızla görünmez'],
  ['zipzip', 0, 'Zıpzıp sert makarnadan sonra gülümseyen yüze dönmez'],
] as const) test(baslik, async ({ page }) => {
  await kur(page, kim+'-makarna', { servisKoltugu: koltuk, ...kivam('sert', 'sert', 'sert') });
  const figur = page.locator('.restoran-oyuncusu[data-karakter='+kim+']');
  const kayit = await figur.evaluateHandle(el => {
    const pozlar: string[] = [];
    new MutationObserver(degisimler => {
      // Aynı çizim döngüsünde hemen değiştirilen bir sevinç karesini de yakala.
      for (const d of degisimler) if (d.oldValue) pozlar.push(d.oldValue);
      pozlar.push(el.getAttribute('data-yuz')!);
    }).observe(el, { attributeOldValue: true, attributeFilter: ['data-yuz'] });
    return pozlar;
  });
  await page.getByRole('button', { name: /Makarna.*tattır/ }).first().click();
  await expect.poll(() => kayit.jsonValue(), { timeout: 15_000 }).toContain('eksi');
  await expect(figur).not.toHaveAttribute('data-tadim', /./, { timeout: 15_000 });
  await page.waitForTimeout(6000);
  const tumu = await kayit.jsonValue();
  const tepki = tumu.slice(tumu.indexOf('eksi'));
  expect(tumu).not.toContain('ye-9');
  expect(tumu).not.toContain('mutlu');
  expect(tepki).toContain('eksi-konus');
  expect(tepki.filter(y => !['eksi', 'eksi-kapali', 'eksi-konus'].includes(y))).toEqual([]);
  expect(tepki.at(-1)).toBe('eksi-kapali');
  await expect(figur).toHaveAttribute('data-yuz', 'eksi-kapali');
});

for (const [w, h] of [[1180, 820], [844, 390], [820, 1180]] as const) test(`Yıldız tabelası perde kornişine değmez ${w}x${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  await kur(page, 'peynir-manti', manti(9000));
  await expect(page.locator('.tepsi-ust h2')).toBeVisible();
  const t = (await page.locator('.tepsi-ust h2').boundingBox())!;
  expect(t.y).toBeGreaterThanOrEqual(0); expect(t.x + t.width).toBeLessThanOrEqual(w);
  // Korniş 1180x820'de 120, 820x1180'de 335 piksel yukarıdadır; basık telefonda tabela pencerenin tam önünde asılıdır.
  const kornis = { 1180: 118, 820: 335 }[w as number];
  if (kornis) expect(t.y + t.height).toBeLessThan(kornis);
});

test('Dik tablette kâse ekranının fayansı sıra sıra sürer', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('./sef/');
  await page.evaluate(() => {
    const m = ['domates', 'marul', 'salatalik'], yaz = Storage.prototype.setItem; Storage.prototype.setItem = function () {};
    yaz.call(localStorage, 'minkino-sef-v1', JSON.stringify({ sessiz: true, secili: 'salata', ekran: 'kase', siparisler: { salata: { tarifId: 'salata', alinan: m, eskiHazir: m, aktarilan: m } } }));
  });
  await page.reload();
  await expect(page.locator('.uf-ust img')).toHaveAttribute('src', /kase-ust/, { timeout: 30_000 });
});
