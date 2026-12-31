/** 44 · Sss Yılanı */
const bitti = (page) => page.evaluate(() => document.body.dataset.durum === 'bitti');
const tur = (page) => page.evaluate(() => document.querySelector('#acik-sayfa .sahne').dataset.tur ?? ''), yok = (page, ad) => page.evaluate((ad) => { const e = document.querySelector(`#acik-sayfa .sahne > .yem[data-ad="${ad}"]`); return !e || e.style.visibility === 'hidden'; }, ad);
const ver = async (y, ad) => y.tasi(await y.kutu(`.sahne > .yem[data-ad="${ad}"]`), await y.nokta(1310, 700)), AGIZ_SURE = 2300;
/** S'nin yolu (yilan.ts'deki sYolu ile aynı). */
const S = (() => { const l = [], R = 226, E = 1.16, p = (a, y) => [1130 + Math.cos(a * Math.PI / 180) * R * E, y - Math.sin(a * Math.PI / 180) * R]; for (let a = 38; a <= 270; a += 8) l.push(p(a, 704)); for (let a = 82; a >= -148; a -= 8) l.push(p(a, 1156)); l.push(p(-148, 1156)); return l; })();
async function ciz(page, y) {
  await y.dek(async () => (await tur(page)) === 'ciz', async () => {}, 300, 40000); await page.waitForTimeout(400);
  await y.dek(async () => (await tur(page)) === 'son' || (await bitti(page)), async () => { const [a, b] = await y.nokta(S[0][0], S[0][1] - 30); await page.mouse.move(a, b); await page.mouse.down(); for (const q of S) { const [c, d] = await y.nokta(...q); await page.mouse.move(c, d, { steps: 2 }); await page.waitForTimeout(25); } await page.waitForTimeout(250); await page.mouse.up(); }, 600);
}
export default async (page, y) => {
  await page.waitForTimeout(1200); for (const [n, l] of [['1', ['sut', 'sabun']], ['2', ['saat', 'sogan', 'sandalye']]]) { await y.dek(async () => (await tur(page)) === n, async () => {}, 300); await page.waitForTimeout(600); for (const ad of l) { await y.dek(async () => (await tur(page)) !== n || (await yok(page, ad)), () => ver(y, ad), 700); await page.waitForTimeout(AGIZ_SURE); } }
  await ciz(page, y);
};
export async function yanlis(page, y) {
  await page.waitForTimeout(1200); await ver(y, 'top'); await page.waitForTimeout(4200); await ver(y, 'muz'); await page.waitForTimeout(4600); await ver(y, 'top'); await page.waitForTimeout(5200); // hıçkırır, fırlatır; ipucu, sonra el
  for (const ad of ['sut', 'sabun']) { await y.dek(() => yok(page, ad), () => ver(y, ad), 700); await page.waitForTimeout(AGIZ_SURE); }
  await y.dek(async () => (await tur(page)) === '2', async () => {}, 300); await page.waitForTimeout(700); await ver(y, 'balik'); await page.waitForTimeout(4200);
  for (const ad of ['saat', 'sogan', 'sandalye']) { await y.dek(async () => (await tur(page)) !== '2' || (await yok(page, ad)), () => ver(y, ad), 700); await page.waitForTimeout(AGIZ_SURE); } await ciz(page, y); await y.bekleBit();
}
