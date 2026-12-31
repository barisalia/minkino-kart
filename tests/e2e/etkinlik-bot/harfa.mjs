/** 43 · A Merdiveni */
const bitti = (page) => page.evaluate(() => document.body.dataset.durum === 'bitti');
const tur = (page) => page.evaluate(() => document.querySelector('#acik-sayfa .sahne').dataset.tur ?? ''), konan = (page) => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .cita')].filter((e) => e.style.visibility === 'hidden').length);
const gitti = (page, ad) => page.evaluate((ad) => getComputedStyle(document.querySelector(`#acik-sayfa .esya[data-ad="${ad}"]`)).visibility === 'hidden', ad);
const cita = async (y, i) => y.tasi(await y.kutu(`.sahne > .cita[data-id="${i}"]`), await y.nokta(900, 1080)), indir = async (y, ad) => y.tasi(await y.kutu(`.sahne > .esya[data-ad="${ad}"]`), await y.nokta(1820, 1300)), KINO = [440, 1180];
async function sonrasi(page, y) {
  await y.dek(async () => (await tur(page)) === 'topla', async () => { if ((await tur(page)) === 'cik') await y.bas(await y.nokta(...KINO)); }, 700); await page.waitForTimeout(600);
  for (const ad of ['ari', 'armut', 'araba', 'ayakkabi']) await y.dek(async () => (await tur(page)).startsWith('boya') || (await gitti(page, ad)), () => indir(y, ad), 700);
  for (const [i, [a, b]] of [[[1180, 470], [795, 1425]], [[1180, 470], [1565, 1425]], [[947, 1047], [1430, 1047]]].entries()) await y.dek(async () => (await bitti(page)) || (await tur(page)) === 'son' || Number((await tur(page)).slice(4)) > i + 1, async () => { if ((await tur(page)) === 'boya' + (i + 1)) await y.tasi(await y.nokta(...a), await y.nokta(...b)); }, 600);
}
export default async (page, y) => { await page.waitForTimeout(900); for (const i of [0, 1, 2]) await y.dek(async () => (await konan(page)) > i, () => cita(y, i), 700); await sonrasi(page, y); };
export async function yanlis(page, y) {
  await page.waitForTimeout(900); await y.bas(await y.nokta(...KINO)); await page.waitForTimeout(2600); await cita(y, 2); await page.waitForTimeout(1500); // yetişemez; kısa çıta tek başına tutunmaz
  for (const i of [0, 1]) await y.dek(async () => (await konan(page)) > i, () => cita(y, i), 700); await y.bas(await y.nokta(...KINO)); await page.waitForTimeout(5200); // orta çıta yokken basar, düşer
  await cita(y, 2); await y.dek(async () => (await tur(page)) === 'topla', async () => { if ((await tur(page)) === 'cik') await y.bas(await y.nokta(...KINO)); }, 700); await page.waitForTimeout(600);
  for (const ad of ['top', 'kitap', 'muz']) { await indir(y, ad); await page.waitForTimeout(4600); } await sonrasi(page, y); await y.bekleBit();
}
