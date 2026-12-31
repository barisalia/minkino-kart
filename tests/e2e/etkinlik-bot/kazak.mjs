/** Kazak Söküldü!: iPad'de hep doğru yoldan (son: Pamuk). Telefonda önce kolu yana çeker, pufu ve sandalyeyi yanlış yerden sürükler. Küçük tablette Pamuk'u iki kez çeker, yumağı yarı yolda bırakır. */
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 9000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const en = page.viewportSize().width, boy = en >= 1100 ? 'ipad' : en < 900 ? 'tel' : 'kare', bos = (ad) => (s) => s.mesgul === '0' && s.kazak === ad;
  const sur = async (l, ad = '', birak = true) => { await page.mouse.move(...await y.nokta(...l[0])); await page.mouse.down(); for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 45); for (let j = 1; j <= n; j++) { await page.mouse.move(...await y.nokta(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n)); await page.waitForTimeout(28); } if (ad) await an(ad + i); } if (birak) await page.mouse.up(); };
  const YOL = { puf: [[320, 1300], [400, 1130], [660, 1110], [900, 1180], [1010, 1260]], pamuk: [[946, 1300], [980, 1080], [1200, 1000], [1420, 1080], [1560, 1260]], sandalye: [[1468, 1306], [1700, 1320], [2080, 1320]] };
  const TERS = { puf: [[320, 1300], [600, 1330], [900, 1330]], pamuk: [[946, 1300], [1200, 1320], [1460, 1320]], sandalye: [[1468, 1306], [1500, 1050], [1800, 960], [2000, 980]] };
  await bekle(bos('kapi')); await an('bas', 300);
  if (boy === 'tel') { await sur([[420, 640], [640, 600]]); await page.waitForTimeout(500); if ((await d()).kazak !== 'kapi') throw new Error('kol yana çekilince ip kurtuldu'); }
  await sur([[420, 640], [425, 760], [430, 860]], 'kol');
  for (const [i, k] of ['puf', 'pamuk', 'sandalye'].entries()) {
    await bekle(bos(k)); await an(k, 200); const kez = boy === 'tel' ? +(k !== 'pamuk') : boy === 'kare' ? (k === 'pamuk' ? 2 : 0) : 0;
    for (let j = 0; j < kez; j++) { await sur(TERS[k], 'ters-' + k, false); await page.waitForTimeout(500); await an('ters-' + k); const s = await d(); if (s.gecis !== 'yanlis' || s.cekilen !== k || +s.yanlis.split('-')[i] !== j + 1) throw new Error('yanlış yer sayılmadı ' + k + ' ' + JSON.stringify(s)); await page.mouse.up(); await bekle((v) => v.gecis === '', 4000); await page.waitForTimeout(900); }
    if (boy === 'kare' && k === 'puf') { await sur(YOL.puf.slice(0, 2).concat([[520, 1120]])); await bekle((v) => v.gecis === '', 4000); await page.waitForTimeout(700); }
    await sur(YOL[k], k); const s = await d(); if (s.kazak === k && s.mesgul === '0') throw new Error('geçiş sayılmadı ' + k + ' ' + JSON.stringify(s));
  }
  await y.bekleBit(); const s = await d(); if (s.uzama !== '160') throw new Error('kazak bitmedi ' + JSON.stringify(s)); await an('bitti', 300);
};
