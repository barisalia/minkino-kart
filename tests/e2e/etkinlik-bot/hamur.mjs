/** Uzun Hamur: çekişilen hamur kesilir. iPad'de soldan (Lokum kısa kalır), tam ortadan, sağdan; telefonda yalnız dokunur, en uçta bile kesilir; küçük tablette önce bekler (oyun kendi kendine kesmez), arkadaşlara dokunur, sonra keser. */
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const en = page.viewportSize().width, boy = en >= 1100 ? 'ipad' : en < 900 ? 'tel' : 'kare';
  const kes = async (x, ad, ne) => {
    const n = +(await d()).kez; if (boy === 'tel') await page.mouse.click(...await y.nokta(x, 803)); else { await page.mouse.move(...await y.nokta(x, 640)); await page.mouse.down(); for (let i = 1; i <= 14; i++) { await page.mouse.move(...await y.nokta(x + 2 * i, 640 + 24 * i)); await page.waitForTimeout(16); if (i === 6) await an(ad + '-parmak'); } await page.mouse.up(); }
    await bekle((s) => +s.kez === n + 1, 4000); for (let i = 0; i < 70; i++) { const s = await d(); if (s.hamur !== 'is') break; await an(ad, 150); } const s = await bekle((s) => s.hamur !== 'is'); if (!ne.test(s.oldu)) throw new Error('beklenen ' + ne + ', olan ' + s.oldu);
  };
  await bekle((s) => s.mesgul === '0'); await an('bas', 300);
  if (boy === 'ipad') { await kes(1180, 'soldan', /lokum:biyik bulut:mumya/); await kes(1340, 'esit', /lokum:tac bulut:tac/); await kes(1560, 'sagdan', /lokum:mumya bulut:biyik/); }
  else if (boy === 'tel') { await kes(1800, 'uc-sag', /lokum:mumya bulut:biyik/); await kes(1360, 'orta', /lokum:tac bulut:tac/); await kes(700, 'uc-sol', /lokum:biyik bulut:mumya/); }
  else { await page.waitForTimeout(6000); if ((await d()).kez !== '0') throw new Error('oyun kendi kendine kesti'); for (const x of [400, 2350, 1360]) { await page.mouse.click(...await y.nokta(x, 480)); await an('dokun', 250); } if ((await d()).kez !== '0') throw new Error('arkadaşa dokununca kesildi'); await kes(1600, 'sagdan', /lokum:mumya bulut:biyik/); await kes(1250, 'soldan', /lokum:biyik bulut:mumya/); await kes(1360, 'esit', /lokum:tac bulut:tac/); }
  await bekle((s) => s.hamur === 'bitti'); await y.bekleBit(); await an('bitti', 400);
};
