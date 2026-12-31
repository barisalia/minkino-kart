/** 72 Ce-e!: iki turda üçer çarşafı açar, Umut'u çarşaftan çarşafa kovalar, yürüyen çarşafa dokunur. */
const X = [760, 1360, 1960];
export default async (page, y) => {
  const durum = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset, bitti: document.body.dataset.durum === 'bitti' }));
  const bekle = async (ne, sure = 25000) => { const t = Date.now(); while (Date.now() - t < sure) { const d = await durum(); if (ne(d)) return d; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(await durum())); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); };
  const ac = async (i) => { await y.bas(await y.nokta(X[i], 900)); }, hazir = (tur) => bekle((d) => d.cee === 'hazir' && d.tur === String(tur));
  await hazir(0); await an('kapali', 300); await ac(1); await an('sakli', 330); await an('cee', 420); await ac(0); await page.waitForTimeout(900); await an('iki'); await ac(2); await an('uc', 1000);
  await bekle((d) => d.tur === '1'); await an('kacis', 750); await hazir(1); await an('kapali2', 200); for (const i of [2, 0, 1]) { await ac(i); await page.waitForTimeout(1000); } await an('uc2');
  // Açılmış kişiye dokununca yeniden ce-e yapar.
  await bekle((d) => d.tur === '2'); await an('umutgelir', 1500); await hazir(2); await an('kapali3', 300); await ac(1); await an('kacar', 420); await bekle((d) => d.cee === 'hazir'); await an('yok', 200);
  for (let k = 0; k < 2; k++) { const d = await bekle((d) => d.cee === 'hazir'); if (d.yuruyen) break; await ac(+d.umut); await page.waitForTimeout(300); }
  await bekle((d) => d.yuruyen && d.cee === 'hazir'); await an('hayalet', 1600); const d = await durum(); await y.bas(await y.nokta(+d.yuruyen, 1200)); await an('umut', 500); await an('geliyor', 1700); await y.bekleBit(); await an('bitti', 100);
};
