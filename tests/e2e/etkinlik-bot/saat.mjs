/** 53 Kurmalı Saat: akrebi istenen saate, sonra uzun kolu tam tur sayısı kadar çevirir. */
const hal = (page) => page.evaluate(() => window.__saat?.() ?? { mesgul: true });
const bosal = async (page, y, n) => y.dek(async () => { const h = await hal(page); return !h.mesgul && h.n === n; }, async () => {}, 150, 40000);
async function yay(page, y, m, r, a0, a1) {
  const p = async (a) => y.nokta(m[0] + Math.sin(a * Math.PI / 180) * r, m[1] - Math.cos(a * Math.PI / 180) * r), k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 20));
  await page.mouse.move(...(await p(a0))); await page.mouse.down(); for (let i = 1; i <= k; i++) { await page.mouse.move(...(await p(a0 + (a1 - a0) * i / k))); await page.waitForTimeout(16); } await page.waitForTimeout(120); await page.mouse.up();
}
const saate = async (page, y, hedef) => { const h = await hal(page), a = h.saat * 30, fark = ((hedef * 30 - a + 540) % 360) - 180; await yay(page, y, h.merkez, 210, a, a + fark); };
export default async (page, y) => {
  for (let n = 0; n < 4; n++) { await bosal(page, y, n); await page.waitForTimeout(500); await y.dek(async () => (await hal(page)).n > n || (await hal(page)).mesgul, async () => saate(page, y, (await hal(page)).hedef), 500); }
  for (let n = 4; n < 6; n++) { await bosal(page, y, n); await page.waitForTimeout(500); const h = await hal(page); await yay(page, y, h.merkez, 290, h.tur * 360, h.donus * 360 + 4); }
};
export async function yanlis(page, y) {
  await bosal(page, y, 0); for (const s of [3, 12, 5]) { await saate(page, y, s); await page.waitForTimeout(400); await bosal(page, y, 0); await page.waitForTimeout(700); } await page.waitForTimeout(2500); await saate(page, y, 7);
  for (const [n, k] of [[1, 3], [2, 8], [3, 12]]) { await bosal(page, y, n); await saate(page, y, k); await page.waitForTimeout(400); await bosal(page, y, n); await page.waitForTimeout(500); await saate(page, y, (await hal(page)).hedef); }
  for (const n of [4, 5]) { await bosal(page, y, n); let h = await hal(page); await yay(page, y, h.merkez, 290, 0, 362); await page.waitForTimeout(300); await bosal(page, y, n); h = await hal(page); await yay(page, y, h.merkez, 290, h.tur * 360, (h.donus + 1) * 360 + 4); await page.waitForTimeout(400); await bosal(page, y, n); await page.waitForTimeout(400); await yay(page, y, h.merkez, 290, 0, h.donus * 360 + 4); }
  await y.bekleBit();
}
