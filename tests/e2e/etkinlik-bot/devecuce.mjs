/** Balondaki sözü okur, doğru mindere basar. Arda amuttayken kural terstir; "dede" sözünde bekler. */
const BM = { deve: [2215, 560], cuce: [2215, 1050] };
const oku = (page) => page.evaluate(() => { const a = document.querySelector('#acik-sayfa .sahne'); return { soz: a.querySelector('.balon').dataset.soz || '', ters: [...a.querySelectorAll('img[src$="/arda-kollar.webp"]')].some((e) => e.style.rotate === '180deg'), bitti: document.body.dataset.durum === 'bitti' }; });
const obur = (d) => (d === 'deve' ? 'cuce' : 'deve'), hedef = (q) => (q.ters ? obur(q.soz) : q.soz);
export default async (page, y) => { await y.dek(async () => (await oku(page)).bitti, async () => { const q = await oku(page); if (q.soz && q.soz !== 'dede') { await page.waitForTimeout(350); await y.bas(await y.nokta(...BM[hedef(q)])); } }, 250, 120000); };
export async function yanlis(page, y) {
  let k = 0, dede = 0; await y.dek(async () => (await oku(page)).bitti, async () => { const q = await oku(page); if (!q.soz) return; await page.waitForTimeout(350); if (q.soz === 'dede') { if (dede++ < 1) await y.bas(await y.nokta(...BM.deve)); return; } const ters = k < 3 || (q.ters && k < 5); if (ters) k++; await y.bas(await y.nokta(...BM[ters ? obur(hedef(q)) : hedef(q)])); }, 250, 150000);
}
