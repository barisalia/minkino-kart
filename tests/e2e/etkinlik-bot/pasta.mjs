/** 41 · Pasta Dükkânı */
const A = '#acik-sayfa', TUR = [['visne', 'cikolata', 'kiraz'], ['limon', 'cikolata', 'krema', 'mum'], ['cikolata', 'visne', 'mum']], PASTA = [1500, 720];
const tur = (page) => page.evaluate(() => document.querySelector('#acik-sayfa .sahne').dataset.tur ?? ''), kat = (page) => page.locator(`${A} .yigin > img`).count();
const koy = async (page, y, p) => y.tasi(await y.kutu(`.sahne > .raf[data-p="${p}"]`), await y.nokta(...PASTA));
export default async (page, y) => {
  for (const [n, l] of TUR.entries()) {
    await y.dek(async () => (await tur(page)) === String(n + 1), async () => {}, 250); await page.waitForTimeout(n === 1 ? 6500 : 700);
    if (n === 1) { await y.bas(await y.nokta(920, 440)); await page.waitForTimeout(900); } // kapanan resme yeniden bakar
    for (const [i, p] of l.entries()) await y.dek(async () => (await tur(page)) !== String(n + 1) || (await kat(page)) > i, () => koy(page, y, p), 650);
  }
};
export async function yanlis(page, y) {
  await y.dek(async () => (await tur(page)) === '1', async () => {}, 250); await page.waitForTimeout(500);
  for (const p of ['mum', 'limon', 'kiraz']) { await koy(page, y, p); await page.waitForTimeout(4200); } // üçüncüde el gösterir
  await y.bas(await y.nokta(480, 1000)); await y.bas(await y.nokta(2080, 600)); await page.waitForTimeout(700);
  for (const p of TUR[0]) { await koy(page, y, p); await page.waitForTimeout(800); }
  await y.dek(async () => (await tur(page)) === '2', async () => {}, 250); await page.waitForTimeout(400); await koy(page, y, 'nane'); await page.waitForTimeout(3500);
}
