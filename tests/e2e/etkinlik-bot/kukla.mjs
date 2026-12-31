/** 71 Çorap Kuklaları: önce tek çorap, sonra yalnız deseni, yalnız rengi, hiçbir şeyi ve her şeyi aynı olan çiftleri giydirir. */
const IPX = [760, 1160, 1560, 1960], EL = { sol: 860, sag: 1860 };
export default async (page, y) => {
  const durum = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset, bitti: document.body.dataset.durum === 'bitti' }));
  const bekle = async (ne, sure = 25000) => { const t = Date.now(); while (Date.now() - t < sure) { const d = await durum(); if (ne(d)) return d; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(await durum())); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); };
  const giydir = async (i, el) => { await y.tasi(await y.nokta(IPX[i], 1290), await y.nokta(EL[el], 700)); await bekle((d) => d[el] === String(i)); };
  const hazir = () => bekle((d) => d.kukla === 'hazir' || d.bitti), gorul = (b) => bekle((d) => d.gorulen.split(' ').includes(b));
  await hazir(); await an('bos'); await giydir(1, 'sol'); await an('dogar', 420); await an('tek', 1500); await hazir();
  await giydir(2, 'sag'); await bekle((d) => d.bag === 'desen'); await an('desen1', 1300); await an('desen2', 2600); await an('desen3', 900); await gorul('desen'); await hazir();
  // Dolu elin üstüne yeni çorap: eskisi ipe döner.
  await giydir(0, 'sol'); await an('degis', 250); await bekle((d) => d.bag === 'renk'); await an('renk1', 1000); await an('renk2', 2300); await gorul('renk'); await hazir(); await an('soru', 600);
  // Çorabı elden çekip çıkarır.
  const a = await y.nokta(EL.sag, 700), b = await y.nokta(1360, 1330); await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 8 }); await an('elde', 200); await page.mouse.move(...b, { steps: 6 }); await page.mouse.up(); await bekle((d) => d.sag === ''); await hazir();
  await giydir(1, 'sag'); await bekle((d) => d.bag === 'hic'); await an('hic1', 750); await an('hic2', 500); await an('hic3', 700); await an('hic4', 700); await gorul('hic'); await hazir();
  await giydir(3, 'sag'); await bekle((d) => d.bag === 'ikiz'); await an('ikiz1', 900); await an('ikiz2', 1500); await gorul('ikiz');
  await bekle((d) => d.kukla === 'son'); await an('opucuk1', 760); await an('opucuk2', 900); await y.bekleBit(); await an('bitti', 300);
};
