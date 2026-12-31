// Kumdaki İzler: izin biçimini basan cismi bulur, gerekirse çevirir, ize bırakır.
const YUZ = { kup: ['kare'], koni: ['daire'], top: [], silindir: ['daire', 'dikdortgen'], tugla: ['dikdortgen', 'kare'], prizma: ['dikdortgen', 'ucgen'] };
const bitti = (page) => page.evaluate(() => document.body.dataset.durum === 'bitti');
const durum = (page) => page.evaluate(() => JSON.parse(document.querySelector('#acik-sayfa')?.dataset.oyun || '{"mesgul":true}'));
const bos = (page, y, n) => y.dek(async () => { const d = await durum(page); return !d.mesgul && d.n === n; }, async () => {}, 120, 30000);
const blok = async (page, ad) => (await durum(page)).blok.find((b) => b.ad === ad);
const gotur = async (page, y, ad, z) => { const b = await blok(page, ad), a = await y.nokta(b.x, b.y), c = await y.nokta(z.x, z.y); await y.tasi(a, [c[0], c[1] + 14]); await page.waitForTimeout(300); };
async function turu(page, y, n) {
  await bos(page, y, n);
  await y.dek(async () => (await durum(page)).n !== n || (await bitti(page)), async () => {
    const d = await durum(page); if (d.mesgul || d.n !== n) return; const z = d.iz.find((q) => !q.tam); if (!z) return; const h = d.blok.find((b) => b.taban === z.sekil && !b.yok); if (h) { await gotur(page, y, h.ad, z); return; }
    const c = d.blok.find((b) => YUZ[b.ad].includes(z.sekil)); await y.bas(await y.nokta(c.x, c.y)); await page.waitForTimeout(450);
  }, 250, 70000);
}
export default async (page, y) => { for (const n of [0, 1, 2]) await turu(page, y, n); };
/** Top denize, yanlış yüzler ize; sonra çevirip doğrusu. */
export async function yanlis(page, y) {
  await bos(page, y, 0); let d = await durum(page); await gotur(page, y, 'top', d.iz[0]); await page.waitForTimeout(4200); for (const [ad, i] of [['kup', 0], ['koni', 1], ['prizma', 0]]) { await bos(page, y, 0); await page.waitForTimeout(500); await gotur(page, y, ad, d.iz[i]); } await page.waitForTimeout(3500); await turu(page, y, 0);
  await bos(page, y, 1); d = await durum(page); for (const [ad, i] of [['silindir', 0], ['tugla', 2]]) { await bos(page, y, 1); await page.waitForTimeout(500); await gotur(page, y, ad, d.iz[i]); } await turu(page, y, 1); await turu(page, y, 2); await y.bekleBit();
}
