/** Tahterevalli: Baba'yı ve karşısına Umut'u koyar (omza konar), iki çocuğu bir büyükle denk getirir, herkesi bir kez havaya kaldırır; toplu binişi bekler. */
const UC = { sol: [620, 1050], sag: [2100, 1050] };
export default async (page, y) => {
  const durum = () => page.evaluate(() => { const d = document.querySelector('#acik-sayfa .sahne').dataset; return { ...d, yer: Object.fromEntries(d.yerler.split(',').map((p) => { const [a, x, z] = p.split(':'); return [a, [+x, +z]]; })), bitti: document.body.dataset.durum === 'bitti' }; });
  const bekle = async (ne, sure = 25000) => { const t = Date.now(); while (Date.now() - t < sure) { const d = await durum(); if (ne(d)) return d; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(await durum())); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); }, bos = async () => { await bekle((d) => !d.olay); await page.waitForTimeout(450); return bekle((d) => !d.olay); };
  const koy = async (kim, uc) => { const d = await bos(); await y.tasi(await y.nokta(...d.yer[kim]), await y.nokta(...(uc === 'in' ? [1360, 560] : UC[uc]))); await page.waitForTimeout(500); };
  /** İki ucu verilen kişilerle kurar; fazlalar iner. */
  const kur = async (sol, sag) => { for (const uc of ['sol', 'sag']) for (const a of (await durum())[uc].split('+').filter(Boolean)) if (!(uc === 'sol' ? sol : sag).includes(a)) await koy(a, 'in'); for (const [uc, l] of [['sol', sol], ['sag', sag]]) for (const a of l) if (!(await durum())[uc].split('+').includes(a)) await koy(a, uc); };
  await page.waitForTimeout(1500); await koy('baba', 'sol'); await an('baba', 900); await koy('umut', 'sag'); await bekle((d) => d.sol === 'baba+umut', 9000); await an('omuz', 500); await an('kondu', 1500);
  let n = 0; for (const [sol, sag] of [[['asya'], ['dede']], [['efe'], ['dede']], [['baba'], ['babaanne']], [['dede'], ['efe', 'asya']], [['dede'], ['babaanne', 'umut']], [['baba'], ['dede', 'umut']], [['baba'], ['dede', 'efe']], [['umut'], ['dede']]]) { if ((await durum()).bitti || await page.evaluate(() => document.querySelector('#acik-sayfa .sahne').dataset.sayac >= 6 && !document.querySelector('#acik-sayfa .sahne').dataset.olay && false)) break; try { await kur(sol, sag); await bekle((d) => d.olay || d.bitti, 6000); } catch (e) { if (+(await durum()).sayac >= 6) break; throw e; } await an('ikili' + ++n, 420); }
  await y.bekleBit(); await an('bitti', 100);
};
