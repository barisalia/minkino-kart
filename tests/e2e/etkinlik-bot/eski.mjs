/** Çizimi yenilenen eski sayfalar (5, 37, 38, 39): 5'in doğru yolu ve hepsinin yanlış yolu. Yanlış yol bitince sayfayı doğru yoldan tamamlar. */
const COP = { gazete: 'mavi', muz: 'kahve', elma: 'kahve', sise: 'sari', kavanoz: 'yesil', kutu: 'mavi', deterjan: 'sari', camsise: 'yesil' };
const at = async (y, c, k) => { const [a, b] = await y.kutu(y.res('cop/' + c)), [x, z] = await y.kutu(y.res('cop/' + k)); await y.tasi([a, b], [x, z]); };
async function cop(page, y) { let n = 0; for (const [c, k] of Object.entries(COP)) { const m = ++n; await y.dek(async () => (await y.tik()) >= m, async () => { if (await page.locator('#acik-sayfa .sahne img.tutuldu').count()) return; await at(y, c, k); }, 900); } }
export const dogru = { 5: cop };
export const yanlis = {
  5: async (page, y) => { for (const [c, k] of [['gazete', 'kahve'], ['muz', 'mavi'], ['sise', 'yesil'], ['sise', 'kahve'], ['sise', 'mavi'], ['camsise', 'sari']]) { await at(y, c, k); await page.waitForTimeout(3300); } await cop(page, y); },
  37: async (page, y) => { for (let q = 0; q < 3; q++) { await page.waitForTimeout(q ? 3600 : 900); const a = (-118 + 236 * 3 / 6) * Math.PI / 180; await y.bas(await y.nokta(1130 + Math.sin(a) * 400, 760 - Math.cos(a) * 400)); } await page.waitForTimeout(4200); await y.oyna(37); },
  38: async (page, y) => { for (let q = 0; q < 12; q++) { const h = await page.evaluate(() => window.__itf()); const i = q % 3; if (!i) { const e = await y.kutu(y.res('itfaiye/itfaiye')); await y.tasi([e[0], e[1]], [e[0] + 260, e[1]]); } else { const e = await y.kutu(y.res('itfaiye/' + (i === 1 ? 'mavi' : 'otobus'))); await y.tasi([e[0], e[1]], [e[0] + (q % 2 ? 260 : -260), e[1]]); } await page.waitForTimeout(500); void h; } await page.waitForTimeout(1500); await y.oyna(38); },
  39: async (page, y) => { const tas = async (i) => { await y.bas(await y.nokta(1360 + (i - .5) * 460, 1290)); }; for (const l of [[1], [0, 0, 0], [1], [1]]) { for (const i of l) { await tas(i); await page.waitForTimeout(1300); } await page.waitForTimeout(3600); } await y.oyna(39); },
};
