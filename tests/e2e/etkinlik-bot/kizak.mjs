/** 56 Zıpzıp'ın Kızağı: boşluklara zemin koyar, Zıpzıp'a dokunur. */
const hal = (page) => page.evaluate(() => window.__kizak?.() ?? { mesgul: true });
const hazir = (page, y, n) => y.dek(async () => { const h = await hal(page); return h.n === n && !h.mesgul; }, async () => {}, 150, 30000);
async function dene(page, y, n, l) {
  await hazir(page, y, n); await page.waitForTimeout(400);
  for (const [k, a] of l.entries()) await y.dek(async () => (await hal(page)).konan[k] === a, async () => { const h = await hal(page); await y.tasi(await y.nokta(...h.tepsi[a]), await y.nokta(...h.yer[k])); }, 350);
  await y.dek(async () => (await hal(page)).mesgul, async () => y.bas(await y.nokta(...(await hal(page)).zip)), 300);
}
export default async (page, y) => { for (let n = 0; n < 3; n++) { await hazir(page, y, n); await dene(page, y, n, (await hal(page)).dogru); } };
export async function yanlis(page, y) {
  await hazir(page, y, 0); await y.bas(await y.nokta(...(await hal(page)).zip)); await page.waitForTimeout(900);
  for (const l of [['buz'], ['tahta'], ['buz']]) await dene(page, y, 0, l); await hazir(page, y, 0); await page.waitForTimeout(4200); await dene(page, y, 0, ['hali']);
  for (const l of [['tahta', 'tahta'], ['hali', 'buz'], ['buz', 'hali']]) await dene(page, y, 1, l); for (const l of [['buz', 'hali'], ['tahta', 'tahta']]) await dene(page, y, 2, l); await y.bekleBit();
}
