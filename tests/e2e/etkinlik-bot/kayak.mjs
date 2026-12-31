/** 55 Kayak İzi: parmak, yolu noktalarından izler. */
const hal = (page) => page.evaluate(() => window.__kayak?.() ?? { mesgul: true });
async function izle(page, y, n, kadar = 1, sapma = null) {
  await y.dek(async () => { const h = await hal(page); return h.n === n && !h.mesgul; }, async () => {}, 150, 30000); await page.waitForTimeout(500);
  const h = await hal(page), son = Math.round(h.son * kadar), p = h.yol.slice(h.i, son + 1); await page.mouse.move(...(await y.nokta(...p[0]))); await page.mouse.down();
  for (let i = 3; i < p.length + 3; i += 3) { await page.mouse.move(...(await y.nokta(...p[Math.min(i, p.length - 1)]))); await page.waitForTimeout(14); }
  if (sapma) { const [x, z] = p[p.length - 1]; await page.mouse.move(...(await y.nokta(x + sapma[0], z + sapma[1])), { steps: 12 }); await page.waitForTimeout(200); } await page.mouse.up();
}
export default async (page, y) => { for (let n = 0; n < 5; n++) await y.dek(async () => (await hal(page)).n > n || (await hal(page)).bitti, () => izle(page, y, n), 900); };
export async function yanlis(page, y) {
  for (const [n, s] of [[0, [0, 420]], [1, [0, -460]], [2, [0, -480]], [3, [0, 460]], [4, [0, 440]]]) { await izle(page, y, n, .5, s); await page.waitForTimeout(700); if (n === 1) { await izle(page, y, n, .4, s); await page.waitForTimeout(2600); } await y.dek(async () => (await hal(page)).n > n || (await hal(page)).bitti, () => izle(page, y, n), 900); }
  await y.bekleBit();
}
