// Hece Taşları: sözcüğün hecesi kadar davula vurur, Lokum'a dokunur.
const HECE = [2, 3, 4, 3], DAVUL = [525, 1180], LOKUM = [770, 680];
const durum = (page) => page.evaluate(() => JSON.parse(document.querySelector('#acik-sayfa')?.dataset.oyun || '{"mesgul":true}'));
const hazir = (page, y, t) => y.dek(async () => { const d = await durum(page); return d.t === t && !d.mesgul && d.n === 0; }, async () => {}, 120, 30000);
async function cal(page, y, kac) { for (let i = 0; i < kac; i++) { const once = (await durum(page)).n; await y.dek(async () => (await durum(page)).n > once, async () => y.bas(await y.nokta(...DAVUL)), 260, 5000); } await page.waitForTimeout(350); await y.bas(await y.nokta(...LOKUM)); }
export default async (page, y) => { for (const [t, k] of HECE.entries()) { await hazir(page, y, t); await cal(page, y, k); } };
/** Davulsuz, eksik, fazla ve geri alınan vuruş; sonra ipucu. */
export async function yanlis(page, y) {
  await hazir(page, y, 0); await y.bas(await y.nokta(...LOKUM)); await page.waitForTimeout(1200);
  await cal(page, y, 1); await page.waitForTimeout(400); await hazir(page, y, 0); await cal(page, y, 4); await page.waitForTimeout(400); await hazir(page, y, 0); await cal(page, y, 5); await page.waitForTimeout(400); await hazir(page, y, 0); await page.waitForTimeout(3500);
  for (let i = 0; i < 3; i++) { await y.bas(await y.nokta(...DAVUL)); await page.waitForTimeout(450); } await y.bas(await y.nokta(1010, 1320)); await page.waitForTimeout(600); if ((await durum(page)).n !== 2) throw new Error('kaplumbağa geri gitmedi'); await y.bas(await y.nokta(...LOKUM));
  await hazir(page, y, 1); await cal(page, y, 2); await page.waitForTimeout(400); await hazir(page, y, 1);
}
