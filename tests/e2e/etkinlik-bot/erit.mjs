/** Erit, Dondur: dört inişi de gördürür, Kino'nun dondurmasını eritip dondurur, ördeği üşütür; bir kez de aleti işi bitmeden bırakır. */
const EV = { gunes: [1175, 458], kar: [1565, 458] }, YER = { kay: [860, 860], bir: [1600, 1190], kino: [2232, 900], ordek: [530, 500] };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset, bitti: document.body.dataset.durum === 'bitti' }));
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (s.bitti || ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); };
  /** Aleti alır, yerin üstünde tutar (tut ms), bırakır. */
  const kullan = async (alet, yer, tut, foto) => { if ((await d()).bitti) return; const [a, b] = await y.nokta(...EV[alet]), [c, e] = await y.nokta(...YER[yer]); await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move((a + c) / 2, (b + e) / 2, { steps: 6 }); await page.mouse.move(c, e, { steps: 8 }); if (foto) await an(foto, Math.min(600, tut)); await page.waitForTimeout(tut); await page.mouse.up(); await page.waitForTimeout(900); };
  const inis = async (n, foto) => { await bekle((s) => s.ordek === 'iner' || +s.inis >= n); await an(foto + '-iner', 420); await bekle((s) => +s.inis >= n); await an(foto, 350); await an(foto + '-golde', 1500); await bekle((s) => s.ordek === 'tepede'); };
  await page.waitForTimeout(1200);
  await kullan('gunes', 'bir', 1300, 'erirken'); await bekle((s) => s.bir === 'su'); await inis(1, 'cup');
  await kullan('gunes', 'kino', 900); await bekle((s) => s.kino === 'eridi', 4000); await an('kino-eridi'); await kullan('kar', 'kino', 900); await bekle((s) => s.kino === 'yer', 4000);
  await kullan('kar', 'ordek', 900); await an('ordek-usur');
  await kullan('kar', 'kay', 250, 'donarken'); await bekle((s) => s.kay === 'buz', 6000); await inis(2, 'dalga');
  await kullan('kar', 'kino', 900); await bekle((s) => s.kino === 'yapisti', 4000); await an('kino-yapisti'); await kullan('gunes', 'kino', 900);
  await kullan('kar', 'bir', 1300); await bekle((s) => s.bir === 'buz'); await inis(3, 'duramiyor');
  await kullan('gunes', 'kay', 1300); await bekle((s) => s.kay === 'su'); await bekle((s) => +s.inis >= 4); await an('donuyor', 700);
  await y.bekleBit(); await an('bitti', 100);
};
