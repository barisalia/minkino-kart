/** 65 Yağmur mu Güneş mi?: her havada önce yanlış giysileri dener, sonra uyanı giydirir; sonunda havayı iki kez değiştirip Kino'yu yeniden giydirir. */
const ASKI = { y: 1460, m: 1842, s: 2206 }, UYGUN = { yagmur: 'y', kar: 'm', gunes: 's' }, SIRA = ['yagmur', 'kar', 'gunes'];
const poz = async (y) => ((await y.opak('/kino-'))[0] ?? '').replace('kino-', '');
export async function giydir(page, y, g) { await y.dek(async () => (await poz(y)).startsWith(g + '-'), async () => y.tasi(await y.nokta(ASKI[g], 780), await y.nokta(680, 900)), 700, 40000); }
export default async (page, y) => {
  for (const h of SIRA) { for (const g of ['y', 'm', 's'].filter((g) => g !== UYGUN[h])) { await giydir(page, y, g); await y.dek(async () => (await poz(y)) === `${g}-${h}`, async () => {}, 150, 20000); } await giydir(page, y, UYGUN[h]); await y.dek(async () => h === 'gunes' ? (await poz(y)) === 's-sevinir' : (await poz(y)) === 'dur', async () => {}, 200, 30000); }
  const gok = async (d) => y.dek(async () => (await poz(y)) === d, async () => { const [a, b] = await y.nokta(1010, 375); await page.mouse.click(a, b); }, 800, 40000);
  await gok('s-yagmur'); await gok('s-kar'); await giydir(page, y, 'm');
};
