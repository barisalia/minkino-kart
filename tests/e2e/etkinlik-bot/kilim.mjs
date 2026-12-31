/** 54 Babaanne'nin Kilimi: boş göze kuralın istediği motifi taşır. */
const hal = (page) => page.evaluate(() => window.__kilim?.() ?? { mesgul: true });
const bitti = (page) => page.evaluate(() => document.querySelector('#acik-sayfa')?.dataset.tamam === '1');
async function adim(page, y, ters) { const h = await hal(page); if (h.mesgul || !h.g) return; await y.tasi(await y.nokta(...(ters ? h.g.ters : h.g.al)), await y.nokta(...h.g.yer)); await page.waitForTimeout(250); }
export default async (page, y) => { await page.waitForTimeout(900); await y.dek(() => bitti(page), () => adim(page, y, false), 250, 70000); };
export async function yanlis(page, y) {
  await page.waitForTimeout(900);
  for (let i = 0; i < 3; i++) { await y.dek(async () => !(await hal(page)).mesgul, async () => {}, 150); await adim(page, y, true); await page.waitForTimeout(600); } await page.waitForTimeout(4500);
  for (let n = 0; n < 3; n++) { await y.dek(async () => { const h = await hal(page); return h.n === n && !h.mesgul; }, async () => {}, 150, 30000); await adim(page, y, true); await page.waitForTimeout(500); await y.dek(async () => (await hal(page)).n > n || (await bitti(page)), () => adim(page, y, false), 250, 40000); }
}
