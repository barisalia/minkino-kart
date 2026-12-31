/** Kime Ne Versem?: dokuz eşin dokuzunu da oynatır (önce üzen, kızdıran, korkutanlar), iki arkadaşa üst üste verir, boşa bırakır; sonunda üçü de mutlu olur. */
const SEPET = { kurbaga: [850, 1290], davul: [1310, 1290], demet: [1810, 1290] }, KIM = { kino: [1070, 800], lokum: [1545, 850], bulut: [2085, 800] };
const YUZ = { 'kino-kurbaga': 'korkmus', 'kino-davul': 'mutlu', 'kino-demet': 'uzgun', 'lokum-kurbaga': 'mutlu', 'lokum-davul': 'kizgin', 'lokum-demet': 'mutlu', 'bulut-kurbaga': 'kizgin', 'bulut-davul': 'mutlu', 'bulut-demet': 'mutlu' };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset, bitti: document.body.dataset.durum === 'bitti' }));
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); };
  const ver = async (k, a, foto = [500, 700, 700, 900]) => { const n = +(await d()).verilen; await y.tasi(await y.nokta(...SEPET[a]), await y.nokta(...KIM[k])); await bekle((s) => +s.verilen > n, 3000); for (const [i, ms] of foto.entries()) await an(`${k}-${a}-${i}`, ms); };
  const bitsin = async (k, a) => { const s = await bekle((q) => q.mesgul === '0'); if (s[k] !== YUZ[k + '-' + a]) throw new Error(`${k} ${a}: ${s[k]}`); await an(`${k}-${a}-son`, 200); };
  await page.waitForTimeout(1500); await y.tasi(await y.nokta(...SEPET.davul), await y.nokta(1100, 1420)); await page.waitForTimeout(700); if ((await d()).verilen !== '0') throw new Error('boşa bırakılan verildi');
  for (const [k, a] of [['kino', 'kurbaga'], ['lokum', 'davul'], ['bulut', 'kurbaga'], ['kino', 'demet'], ['lokum', 'kurbaga'], ['bulut', 'demet'], ['lokum', 'demet'], ['bulut', 'davul']]) { await ver(k, a); await bitsin(k, a); await page.waitForTimeout(500); }
  // İki arkadaşa üst üste: Lokum oynarken Kino da oynar.
  await ver('lokum', 'kurbaga', [300]); await ver('kino', 'davul', [500, 600, 600]); await y.bekleBit(); await an('bitti', 100);
};
