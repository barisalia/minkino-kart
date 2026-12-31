// İç İçe Bebekler: en küçükten başlayıp her bebeği bir boy büyüğünün içine koyar.
const bitti = (page) => page.evaluate(() => document.body.dataset.durum === 'bitti');
const durum = (page) => page.evaluate(() => JSON.parse(document.querySelector('#acik-sayfa')?.dataset.oyun || '{"mesgul":true}'));
const bos = (page, y, n) => y.dek(async () => { const d = await durum(page); return !d.mesgul && d.n === n; }, async () => {}, 120, 30000);
const gotur = async (page, y, a, b) => { await y.tasi(await y.nokta(a.x, a.y), await y.nokta(b.x, b.y)); await page.waitForTimeout(300); };
const es = (d) => { for (const a of [...d.bebek].sort((p, q) => p.boy - q.boy)) { const b = d.bebek.find((q) => q !== a && q.takim === a.takim && a.sira === q.dip + 1); if (b) return [a, b]; } return null; };
async function turu(page, y, n) { await bos(page, y, n); await y.dek(async () => (await durum(page)).n !== n || (await bitti(page)), async () => { const d = await durum(page); if (d.mesgul || d.n !== n) return; const e = es(d); if (e) await gotur(page, y, ...e); }, 250, 60000); }
export default async (page, y) => { await turu(page, y, 0); await turu(page, y, 1); };
/** Büyük küçüğe, çok küçük çok büyüğe, öbür takıma; dolu bebeğe büyük; kapağa bakma. */
export async function yanlis(page, y) {
  const bul = async (boy) => (await durum(page)).bebek.find((b) => b.boy === boy), dene = async (n, a, b) => { await bos(page, y, n); await page.waitForTimeout(400); await gotur(page, y, await bul(a), await bul(b)); };
  await dene(0, 630, 350); await dene(0, 270, 630); await dene(0, 350, 440); await dene(0, 530, 440); await bos(page, y, 0); await page.waitForTimeout(4000); const b = await bul(440); await y.bas(await y.nokta(b.x, b.y)); await page.waitForTimeout(1200); await turu(page, y, 0);
  await dene(1, 245, 290); await dene(1, 420, 500); await dene(1, 560, 290); await turu(page, y, 1); await y.bekleBit();
}
