/** 73 Dede Uyurken: çıkartmaları burna, alna, göze, kulağa ve bıyığa yapıştırır; birini söküp yanağa taşır; hapşırığı, aynayı ve Umut'un burnunu bekler. */
const D = [1075, 1534], YER = { burun: [0, -661], alin: [0, -1060], goz: [160, -753], kulak: [401, -705], biyik: [0, -575], yanak: [-250, -640], bos: [1300, -400] }, GOZ = [570, 861, 1152];
export default async (page, y) => {
  const durum = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 25000) => { const t = Date.now(); while (Date.now() - t < sure) { const d = await durum(); if (ne(d)) return d; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(await durum())); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); }, yer = (a) => y.nokta(D[0] + YER[a][0], D[1] + YER[a][1]);
  const say = (d) => d.yuzde ? d.yuzde.split(',').length : 0;
  const yapistir = async (a) => { const d = await bekle((d) => d.uyku === 'uyur' && d.kagitta.split(',').some(Boolean)), i = d.kagitta.split(',').findIndex(Boolean), n = say(d); await y.tasi(await y.nokta(2145, GOZ[i]), await yer(a)); if (a !== 'bos') await bekle((d) => say(d) === n + 1); };
  await bekle((d) => d.uyku === 'uyur'); await page.waitForTimeout(1500); await y.bas(await y.nokta(1075, 900)); await yapistir('bos'); await page.waitForTimeout(500);
  await yapistir('burun'); await bekle((d) => d.dede === 'horlar'); await an('burun', 600); await yapistir('alin'); await an('alin', 1200); await yapistir('goz'); await bekle((d) => d.dede === 'tekgoz'); await an('goz', 400); await yapistir('kulak'); await an('dort', 500);
  // Alındaki çıkartma sökülüp yanağa taşınır, sayı değişmez.
  await bekle((d) => d.uyku === 'uyur'); await y.tasi(await y.nokta(D[0], D[1] - 890), await yer('yanak')); await bekle((d) => d.yuzde.includes(':yanak') && say(d) === 4); await an('tasindi', 500);
  await yapistir('biyik'); await bekle((d) => d.dede === 'hapsu'); await an('hapsu', 250); await bekle((d) => d.dede === 'saskin'); await an('saskin', 500); await bekle((d) => d.dede === 'guler'); await an('ayna', 700); await y.bekleBit(); await an('bitti', 100);
};
