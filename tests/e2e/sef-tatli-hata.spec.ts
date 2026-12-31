import { expect, test, type Page } from '@playwright/test';
import { gercekAc, izle, kayit } from './sef-el';
/* Hata yapan çocuk: çiğ alır, yanlış seçer, az doldurur. Oyun onu durdurmaz; sonucu tabakta ve yıldızda görür. */
test.use({ actionTimeout: 15_000, navigationTimeout: 60_000 });
test.setTimeout(200_000);

async function masaKur(page: Page, id: string, masa: any, oynanan?: string) {
  await gercekAc(page);
  await page.evaluate(v => {
    const yaz = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {};
    yaz.call(localStorage, 'minkino-sef-v1', v);
  }, JSON.stringify({ sessiz: true, tepsiler: { restoranda: true, ekran: 'masa', jeton: 0, tatliSeviye: 5, secili: id, oynanan, restoran: { sira: 6, menuId: id, evre: 'mutfak' }, masalar: { [id]: { sunuldu: false, tabaklar: {}, ...masa } } } }));
  await page.reload();
}
const masa = async (page: Page, id: string) => (await kayit(page)).tepsiler.masalar[id];
/** Hatadan sonra yalnız el izlenir: akış servise varmalı ve düşük kazanç yazılmalı. */
async function servisEt(page: Page, id: string, enCokKazanc: number) {
  await izle(page, async () => (await masa(page, id))?.sonKazanc !== undefined, { enCok: 40 });
  expect((await masa(page, id)).sonKazanc).toBeLessThanOrEqual(enCokKazanc);
}

test('Yanlış kaba batırılan ve çiğken alınan simit servis edilir, tek yıldız getirir', async ({ page }) => {
  await masaKur(page, 'susamli-simit', { simitTaslagi: { evre: 'kapla', uzunluk: 1, sol: 1, sag: 1, isi: 0 } }, 'simit');
  await page.locator('.simit-kap[data-kaplama=hashas]').click();
  await page.locator('.simit-eldivenle').click();
  await expect.poll(async () => (await masa(page, 'susamli-simit')).simitPuan).toBe(1);
  const s = (await masa(page, 'susamli-simit')).simitServisi;
  expect(s.kaplama).toBe('hashas'); expect(s.isi).toBeLessThan(2600);
  await servisEt(page, 'susamli-simit', 1);
});

test('Fırında unutulan simit koyulaşır ve yine alınabilir', async ({ page }) => {
  await masaKur(page, 'susamli-simit', { simitTaslagi: { evre: 'firin', uzunluk: 1, sol: 1, sag: 1, kaplama: 'susam', isi: 6100 } }, 'simit');
  await expect(page.locator('.simit-firinda')).toHaveAttribute('data-renk', 'koyu');
  await page.locator('.simit-eldivenle').click();
  await expect.poll(async () => (await masa(page, 'susamli-simit')).simitPuan).toBe(2);
});

test('Yanlış kalıp seçilir; tepsi çiğken alınınca kurabiye çiğ süslenir ve düşük yıldızla sunulur', async ({ page }) => {
  await masaKur(page, 'kurabiye', { kurabiyeIstegi: 'yildiz', tatliTaslagi: { surum: 2, adim: 1, yanlis: 0 } }, 'kurabiye');
  await page.locator('.ta-sec').first().click();
  await expect.poll(async () => (await masa(page, 'kurabiye')).tatliTaslagi).toMatchObject({ adim: 2, sekil: 'kalp' });
  await izle(page, async () => await page.locator('.ta-firin-yemek').isVisible(), { enCok: 20 });
  await page.waitForTimeout(500);
  await page.locator('.ta-firin-yemek').click();
  await expect(page.locator('.ta-firin-istasyonu')).toHaveAttribute('data-evre', /.+/);
  await page.waitForTimeout(900);
  await page.locator('.ta-firin-yemek').click();
  await expect.poll(async () => (await masa(page, 'kurabiye')).tatliTaslagi).toMatchObject({ adim: 4, yanlis: 1, kurabiye: { cig: true } });
  await expect(page.locator('.ta-calisma img[src*="cig"]').first()).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('cig-kurabiye.png') });
  await izle(page, async () => !!(await masa(page, 'kurabiye')).tabaklar.kurabiye, { enCok: 25 });
  expect((await masa(page, 'kurabiye')).tatliPuani).toBe(1);
  await expect(page.locator('img[src*="cig"]').first()).toBeVisible();
  await servisEt(page, 'kurabiye', 2);
});

test('Çilekli isteyene çikolatalı dondurma yapılabilir', async ({ page }) => {
  await masaKur(page, 'dondurma', { dondurmaIstegi: 'cilek', tatliTaslagi: { surum: 2, adim: 0, yanlis: 0 } }, 'dondurma');
  await page.locator('.dk-kap-sec[data-tat=cikolata]').click();
  await izle(page, async () => !!(await masa(page, 'dondurma')).tabaklar.dondurma, { enCok: 25 });
  const m = await masa(page, 'dondurma');
  expect(m.dondurmaTadi).toBe('cikolata'); expect(m.tatliPuani).toBeLessThan(3);
});

test('Sütlaç suluyken, yarım kâseyle ve az tarçınla da sunulur', async ({ page }) => {
  await masaKur(page, 'sutlac', { sutlacIstegi: 'yildiz', tatliTaslagi: { surum: 2, adim: 1, yanlis: 0, sutlac: { adim: 1, sut: 1, pirinc: true, isi: 0, karistirma: 0, doluluk: 0, toz: 0 } } }, 'sutlac');
  await page.screenshot({ path: test.info().outputPath('sutlac-ocak.png') });
  await page.locator('.sl-hedef-kase').click();
  await izle(page, async () => await page.locator('.sl-elek').isVisible(), { enCok: 8 });
  await page.screenshot({ path: test.info().outputPath('sutlac-kase.png') });
  await page.waitForTimeout(900);
  await page.locator('.sl-elek').click();
  await page.locator('.sl-kalip-sec').last().click();
  await izle(page, async () => !!(await masa(page, 'sutlac')).tabaklar.sutlac, { enCok: 25 });
  const m = await masa(page, 'sutlac');
  expect(m.sutlacServisi).toMatchObject({ desen: 'cicek', kivam: 'sulu' }); expect(m.sutlacServisi.doluluk).toBeLessThan(.72);
  expect(m.tatliPuani).toBe(1);
});

test('Meyve karışımında yanlış meyve, erken duran blender ve az dolan bardak sunulur', async ({ page }) => {
  await masaKur(page, 'meyveli-mola', {}, 'icecek');
  for (const m of ['muz', 'yabanmersini']) { await page.locator(`.sm-meyve[data-meyve=${m}]`).click(); await page.waitForTimeout(150); }
  await page.locator('.sm-kapak').click();
  await page.locator('.sm-motor-tusu').click(); await page.waitForTimeout(1100); await page.locator('.sm-motor-tusu').click();
  await page.locator('.sm-dok-tusu').click(); await page.waitForTimeout(1000); await page.locator('.sm-dok-tusu').click();
  await expect.poll(async () => !!(await masa(page, 'meyveli-mola')).tabaklar.icecek).toBe(true);
  const m = await masa(page, 'meyveli-mola');
  expect([...m.smoothie.meyveler].sort()).toEqual(['muz', 'yabanmersini']);
  expect(m.smoothie.karisim).toBeLessThan(80); expect(m.smoothie.bardak).toBeLessThan(80);
  await servisEt(page, 'meyveli-mola', 1);
});

test('Yanlış kişiye verilen kahvaltı geri itilir, sonra doğru yerine konur', async ({ page }) => {
  await masaKur(page, 'aile-kahvaltisi', { tabaklar: { omlet: true, icecek: true }, icecekMeyvesi: 'limon', icecekPuani: 3, omletPuan: 3, omletServisi: { evre: 'sun', yumurta: 2, cirpma: 1, sure: 6000, icler: [{ tur: 'peynir', x: 30, y: 44 }, { tur: 'domates', x: 35, y: 60 }] } });
  await izle(page, async () => await page.locator('.aile-yemek').first().isVisible(), { enCok: 10 });
  const omlet = page.locator('.aile-yemek[data-yemek=omlet]'), kim = (await page.locator('.aile-sofra-yeri').evaluateAll(l => l.map(e => (e as HTMLElement).dataset.kim)));
  const yanlisYer = page.locator('.aile-sofra-yeri').nth(0); expect(kim).toHaveLength(2);
  const a = (await omlet.boundingBox())!, b = (await yanlisYer.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 }); await page.mouse.up();
  await expect(page.locator('.aile-servisi')).toHaveAttribute('data-sonuc', 'yanlis');
  await expect(page.locator(`.salon-figur[data-karakter=${kim[0]}] [data-yuz=eksi],.salon-figur[data-karakter=${kim[0]}][data-yuz=eksi]`)).toHaveCount(1);
  await page.screenshot({ path: test.info().outputPath('yanlis-kisi.png') });
  await expect(page.locator('.aile-servisi')).not.toHaveAttribute('data-sonuc', /.+/);
  await servisEt(page, 'aile-kahvaltisi', 9);
});

test('Sırası gelmeyen tabak misafire gider, geri itilir ve servis kilitlenmez', async ({ page }) => {
  const pizza = { tarifId: 'pizza', no: 1, ust: [{ cesit: 'biber', x: 62, y: 52 }], fis: { malzemeler: ['biber'] }, kivam: 'tam', puan: 3 };
  await masaKur(page, 'pizza-dondurma', { siraliMasada: true, sunumSirasi: 0, tabaklar: { pizza, dondurma: true }, dondurmaIstegi: 'cilek', dondurmaTadi: 'cilek', tatliPuani: 3 });
  const alan = page.locator('.sirali-servis');
  await page.getByRole('button', { name: 'Çilekli Dondurma sun' }).click();
  await expect(alan).toHaveAttribute('data-sonuc', 'yanlis');
  await expect(page.locator('.salon-figur [data-yuz=eksi],.salon-figur[data-yuz=eksi]')).toHaveCount(1);
  await page.screenshot({ path: test.info().outputPath('sira-disi.png') });
  await expect(alan).toHaveAttribute('data-sonuc', 'siradaki');
  await servisEt(page, 'pizza-dondurma', 20);
});

test('Tart çiğken alınır, beş dilimin hepsi aynı meyveden konur ve yine servis edilir', async ({ page }) => {
  await masaKur(page, 'meyveli-tart', { tatliTaslagi: { surum: 2, adim: 2, yanlis: 0 } }, 'meyveli-tart');
  await page.locator('.ta-firin-yemek').click();
  await page.waitForTimeout(1300);
  await page.locator('.ta-firin-yemek').click();
  await expect.poll(async () => (await masa(page, 'meyveli-tart')).tatliTaslagi).toMatchObject({ adim: 3, yanlis: 1, cigTart: true });
  await izle(page, async () => await page.locator('.ta-tart-kaynak').first().isVisible(), { enCok: 15 });
  await expect(page.locator('.ta-tart-tabani')).toHaveAttribute('src', /tart-kremali-cig/);
  await expect(page.locator('.ta-tart-tabani')).toHaveCSS('filter', 'none');
  for (let i = 0; i < 5; i++) { await page.locator('.ta-tart-kaynak').last().click(); await page.waitForTimeout(600); }
  await izle(page, async () => !!(await masa(page, 'meyveli-tart')).tabaklar['meyveli-tart'], { enCok: 10 });
  const m = await masa(page, 'meyveli-tart');
  expect(new Set(m.tartDilimleri.map((d: any) => d.meyve)).size).toBe(1); expect(m.tatliPuani).toBe(1);
  await page.waitForTimeout(600);
  await page.screenshot({ path: test.info().outputPath('cig-tart.png') });
  // Tartın yıldız başına değeri sekiz jeton: bir yıldızlık ödeme.
  await servisEt(page, 'meyveli-tart', 8);
});

test('Fırında unutulan kek fazla pişer ve yine sunulur', async ({ page }) => {
  await masaKur(page, 'minik-kek', { tatliTaslagi: { surum: 2, adim: 2, yanlis: 0, kekDolumu: 1, firinSuresi: 7000 } }, 'minik-kek');
  await expect(page.locator('.ta-firin-istasyonu')).toHaveAttribute('data-evre', 'fazla');
  await expect(page.locator('.ta-kek-pismis')).toHaveAttribute('src', /kek-yanik/);
  await page.screenshot({ path: test.info().outputPath('yanik-kek.png') });
  await page.locator('.ta-firin-yemek').click();
  await expect.poll(async () => (await masa(page, 'minik-kek')).tatliTaslagi).toMatchObject({ adim: 3, yanlis: 1, fazlaPisti: true });
  await expect(page.locator('.mk-tezgah .mk-taban')).toHaveAttribute('src', /kek-yanik/);
});

test('Tam pişen kek kendi çizimiyle, filtresiz kalır', async ({ page }) => {
  await masaKur(page, 'minik-kek', { tatliTaslagi: { surum: 2, adim: 3, yanlis: 0, kekDolumu: 1 } }, 'minik-kek');
  await expect(page.locator('.mk-tezgah .mk-taban')).toHaveAttribute('src', /kek-sade/);
  await expect(page.locator('.mk-tezgah .mk-taban')).toHaveCSS('filter', 'none');
});

for (const [ad, sure, cizim] of [['Fazla haşlanan mantı dağılmış', 9000, /kapali-fazla-peynir/], ['Tam haşlanan mantı bütün', 5000, /\/kapali\.webp/]] as const) test(ad + ' görünür, süzgeçte de tabakta da', async ({ page }) => {
  await masaKur(page, 'peynir-manti', { mantiTaslagi: { evre: 'tabak', ic: 'peynir', kat: [4, 4, 4], tencerede: [0, 1, 2], sure, tabakta: [0], soslar: [] } }, 'manti');
  await expect(page.locator('.manti-suzulmus img')).toHaveCount(2);
  await expect(page.locator('.manti-suzulmus img').first()).toHaveAttribute('src', cizim);
  await expect(page.locator('.manti-lokma>img').first()).toHaveAttribute('src', cizim);
});

test('Portakal suyu isteyene başka meyveden yarım bardak sunulur', async ({ page }) => {
  await masaKur(page, 'pizza-molasi', {}, 'icecek');
  await page.locator('.ps-meyve-sec').last().click();
  await izle(page, async () => await page.getByRole('button', { name: 'Yarım bardağı tepsiye koy' }).isVisible(), { enCok: 25 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: test.info().outputPath('yarim-bardak.png') });
  await page.getByRole('button', { name: 'Yarım bardağı tepsiye koy' }).click();
  await expect.poll(async () => !!(await masa(page, 'pizza-molasi')).tabaklar.icecek).toBe(true);
  const m = await masa(page, 'pizza-molasi');
  expect(m.icecekMiktari).toBe(2); expect(m.icecekMeyvesi).not.toBe('portakal'); expect(m.icecekPuani).toBeLessThan(3);
});

async function hamurAc(page: Page, anahtar: string, veri: object, kart: string, raf2 = false) {
  await gercekAc(page);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [anahtar, JSON.stringify(veri)] as const);
  await page.goto('sef/?yas=4');
  if (raf2) await page.locator('.tarif-raf-oku').click();
  await page.locator(kart).click();
}
/** Baş sallama bir saniyeden kısa sürer; her karede bakılır. */
const basSalladi = (page: Page, kim: string, resim: string) =>
  page.waitForFunction(s => !!document.querySelector(s), kim + '[data-tepki=begenmedi]', { polling: 'raf', timeout: 120_000 })
    .then(() => page.screenshot({ path: test.info().outputPath(resim) }));
const oku = (page: Page, k: string) => page.evaluate(a => JSON.parse(localStorage.getItem(a) ?? 'null'), k);

test('Bahçe ekmeğine karttakinden başka malzeme konur; ekmek pişer, Mino başını sallar', async ({ page }) => {
  const k = 'minkino-sef-bahce-ekmegi-v1-4';
  await hamurAc(page, k, { hamur: { adim: 'susle', tur: 0, sekil: 'cicek', sus: [], su: 2, donus: 1.5, merdane: 3 }, tabaklar: [] }, '.be-raf');
  for (let i = 1; i <= 3; i++) { await page.locator('.be-tat[data-tat=zeytin]').click(); await expect(page.locator('.be-susle .be-sus')).toHaveCount(i); await page.waitForTimeout(500); }
  await expect(page.locator('.be-fis span[data-dolu=evet]')).toHaveCount(0);
  await izle(page, async () => await page.locator('.be-sun').isVisible(), { enCok: 10 });
  const tepki = basSalladi(page, '.be-mino', 'mino-begenmedi.png');
  await page.locator('.be-sun').click();
  await tepki;
  await expect.poll(async () => (await oku(page, k)).hamur.adim, { timeout: 15_000 }).toBe('son');
  expect((await oku(page, k)).tabaklar[0].sus.map((s: any) => s.tat)).toEqual(['zeytin', 'zeytin', 'zeytin']);
});

test('Gözlemeye fişte olmayan harç konur; yenilemede silinmez, Kino başını sallar', async ({ page }) => {
  const k = 'minkino-sef-gozleme-v1-4';
  await hamurAc(page, k, { adim: 'doldur', tur: 0, merdane: 3, harc: [null, null, null, null], sus: [], izler: [], sonYerler: [] }, '.gz-kart', true);
  for (let i = 1; i <= 2; i++) { await page.locator('.gz-raf .be-tat[data-tat=domates]').click(); await expect(page.locator('.gz-yerler .gz-parca')).toHaveCount(i); await page.waitForTimeout(600); }
  await page.reload();
  await page.locator('.tarif-raf-oku').click(); await page.locator('.gz-kart').click();
  await expect(page.locator('.gz-yerler .gz-parca')).toHaveCount(2);
  for (let i = 3; i <= 4; i++) { await page.locator('.gz-raf .be-tat[data-tat=domates]').click(); await expect.poll(async () => (await oku(page, k)).sonYerler.length).toBe(i); await page.waitForTimeout(600); }
  const tepki = basSalladi(page, '.gz-kino', 'kino-begenmedi.png');
  await izle(page, async () => ['tadim', 'son'].includes((await oku(page, k)).adim), { enCok: 40 });
  await izle(page, async () => (await oku(page, k)).adim === 'son' || !(await page.locator('.gz-ver').isVisible()), { enCok: 4 });
  await tepki;
  await expect.poll(async () => (await oku(page, k)).adim).toBe('son');
  expect((await oku(page, k)).harc).toEqual(['domates', 'domates', 'domates', 'domates']);
});

test('Çiğ keke yanlış krema ve meyve konur, tek yıldızla servis edilir', async ({ page }) => {
  await masaKur(page, 'minik-kek', { kekFisi: 'cilek', tatliTaslagi: { surum: 2, adim: 2, yanlis: 0, kekDolumu: 1 } }, 'minik-kek');
  await page.locator('.ta-firin-yemek').click(); await page.waitForTimeout(1100);
  await page.locator('.ta-firin-yemek').click();
  await expect.poll(async () => (await masa(page, 'minik-kek')).tatliTaslagi).toMatchObject({ adim: 3, kek: { cig: true } });
  // Yarıda kapanan oyun çiğ keki pişmiş saymaz.
  await page.reload();
  await expect(page.locator('.mk-tezgah .mk-taban')).toHaveAttribute('src', /kek-cig/);
  for (let i = 0; i < 2; i++) { await page.locator('.mk-kaynak[data-tur=kakao]').click(); await page.waitForTimeout(1000); }
  await expect(page.locator('.mk-kaynak[data-tur=muz]')).toBeVisible();
  await page.locator('.mk-kaynak[data-tur=muz]').click();
  await izle(page, async () => !!(await masa(page, 'minik-kek')).tabaklar['minik-kek'], { enCok: 10 });
  const m = await masa(page, 'minik-kek');
  expect(m.kekServisi).toMatchObject({ cig: true, meyveler: [null, 'muz', null] }); expect(m.tatliPuani).toBe(1);
  await servisEt(page, 'minik-kek', 8);
});

test('Buz isteyene taşkın ve buzsuz içecek sunulur', async ({ page }) => {
  await masaKur(page, 'meyveli-mola', { smoothieBuzIstegi: true, smoothie: { evre: 'dok', meyveler: ['cilek', 'muz'], karisim: 100, bardak: 0 } }, 'icecek');
  const b = (await page.locator('.sm-dok-tusu').boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await expect(page.locator('.sm-buz-sec')).toBeVisible(); await page.mouse.up();
  await page.locator('.sm-servis-bardagi').click();
  await expect.poll(async () => !!(await masa(page, 'meyveli-mola')).tabaklar.icecek).toBe(true);
  const m = await masa(page, 'meyveli-mola');
  expect(m.smoothie.bardak).toBe(100); expect(m.smoothie.buzlu).toBe(false); expect(m.icecekPuani).toBeLessThan(3);
});

test('Çiğ mantıda salondaki konuk yüzünü buruşturur, mantılar tabağın içinde kalır', async ({ page }) => {
  await masaKur(page, 'peynir-manti', { tabaklar: { manti: true }, mantiPuani: 2, mantiServisi: { evre: 'sun', ic: 'peynir', kat: [4, 4, 4], tencerede: [0, 1, 2], sure: 500, tabakta: [0, 1, 2], sos: 'yogurt', soslar: [0, 1, 2] } });
  const eksi = page.waitForFunction(() => !!document.querySelector('.restoran-oyuncusu[data-yuz=eksi]'), undefined, { polling: 'raf', timeout: 60_000 });
  await servisEt(page, 'peynir-manti', 2);
  const kutu = (await page.locator('.tepsi-yuva .manti-sunum').boundingBox())!;
  expect(Math.abs(kutu.width - kutu.height)).toBeLessThan(3);
  await eksi;
});

test('Minik kek isteyen konuğun balonunda kek görünür; eski kayıttaki spesiyal panosu çerçevesinde kalır', async ({ page }) => {
  await gercekAc(page);
  await page.evaluate(v => {
    const yaz = Storage.prototype.setItem; Storage.prototype.setItem = function () {};
    yaz.call(localStorage, 'minkino-sef-v1', v);
  }, JSON.stringify({ sessiz: true, tepsiler: { restoranda: true, ekran: 'masa', jeton: 0, tatliSeviye: 5, secili: 'minik-kek', gun: { no: 3, ziyaret: 1, kazanc: 0 },
    spesiyal: { menuId: 'dondurma', gun: 2, sira: 2, masa: { sunuldu: true, tabaklar: { dondurma: true }, tatliPuani: 3 } },
    restoran: { sira: 6, menuId: 'minik-kek', evre: 'siparis' }, masalar: { 'minik-kek': { sunuldu: false, tabaklar: {} } } } }));
  await page.reload();
  await expect.poll(async () => (await page.locator('.restoran-siparis>.mk-kek').boundingBox())?.width ?? 0, { timeout: 30_000 }).toBeGreaterThan(60);
  const pano = (await page.locator('.salon-panosu').boundingBox())!, portre = (await page.locator('.salon-panosu .misafir').boundingBox())!;
  expect(portre.width).toBeLessThan(pano.width);
});
