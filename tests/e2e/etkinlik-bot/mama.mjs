// Gaga mı Diş mi: her yemeği ağzı uyan misafire taşır; son turda karışan tabakları değiştirir.
const YER = { leylek: 'surahi', duru: 'ceviz', inek: 'ot', zurafa: 'dal', kelebek: 'cicek', kurbaga: 'fanus' }, X = [1040, 1590, 2140];
const bitti = (page) => page.evaluate(() => document.body.dataset.durum === 'bitti');
const durum = (page) => page.evaluate(() => JSON.parse(document.querySelector('#acik-sayfa')?.dataset.oyun || '{"mesgul":true}'));
const bos = (page, y, n) => y.dek(async () => { const d = await durum(page); return !d.mesgul && d.n === n; }, async () => {}, 120, 30000);
const gotur = async (page, y, f, i) => { const d = await durum(page); await y.tasi(await y.nokta(...d.yer[f]), await y.nokta(X[i], 820)); await page.waitForTimeout(250); };
async function turu(page, y, n) { await bos(page, y, n); await y.dek(async () => (await durum(page)).n !== n || (await bitti(page)), async () => { const d = await durum(page); if (d.mesgul || d.n !== n) return; const i = d.doydu.findIndex((q) => !q); if (i >= 0) await gotur(page, y, YER[d.kim[i]], i); }, 250, 60000); }
export default async (page, y) => { for (const n of [0, 1, 2]) await turu(page, y, n); };
/** Her yemek önce yanlış misafire gider. */
export async function yanlis(page, y) {
  for (const [n, l] of [[['surahi', 2], ['ceviz', 0], ['ot', 1]], [['dal', 2], ['cicek', 0], ['fanus', 1]]].entries()) { for (const [f, i] of l) { await bos(page, y, n); await page.waitForTimeout(500); await gotur(page, y, f, i); } await turu(page, y, n); }
  await bos(page, y, 2); await gotur(page, y, 'surahi', 1); await turu(page, y, 2); await y.bekleBit();
}
