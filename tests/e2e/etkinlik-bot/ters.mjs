/** Kim Ters Yüzüyor?: iPad'de parmakla döndürür (balık, kaplumbağa, Kino), dümeni çevirir; telefonda yalnız dokunur, sırayı alttan başlatır; küçük tablette önce yarıda bırakır, sonra aynı arkadaşı iki kez döndürür. */
const ORTA = { balik: [980, 470], kaplumbaga: [1600, 770], kino: [560, 1020], dumen: [1240, 1110] }, SIRA = { ipad: ['balik', 'kaplumbaga', 'kino'], tel: ['kino', 'balik', 'kaplumbaga', 'kino'], kare: ['balik', 'balik', 'kaplumbaga', 'kino'] };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 15000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bos = (s) => s.mesgul === '0', en = page.viewportSize().width, boy = en >= 1100 ? 'ipad' : en < 900 ? 'tel' : 'kare';
  const dondur = async (k, derece) => { const [x, yy] = ORTA[k], n = (a) => y.nokta(x + 150 * Math.cos(a), yy + 150 * Math.sin(a)); await page.mouse.move(...await n(-.6)); await page.mouse.down(); const c = Math.round(derece / 12); for (let i = 1; i <= c; i++) { await page.mouse.move(...await n(-.6 - i * 12 * Math.PI / 180)); await page.waitForTimeout(28); } await page.mouse.up(); };
  await bekle(bos); await an('bas', 300);
  if (boy === 'kare') { await dondur('kaplumbaga', 36); await page.waitForTimeout(900); const s = await bekle(bos); if (s.kez !== '0' || s.kaplumbaga !== 'yengec') throw new Error('yarım döndürme saydı ' + JSON.stringify(s)); }
  for (const [i, k] of SIRA[boy].entries()) { await bekle(bos); if (boy === 'tel') await page.mouse.click(...await y.nokta(...ORTA[k])); else await dondur(k, 150); await bekle((s) => +s.kez >= i + 1, 5000); for (let j = 0; j < 12; j++) { if (bos(await d())) break; await an(`${i}-${k}`, 200); } await bekle(bos); await an(`${i}-${k}-son`, 100); }
  await bekle((s) => s.dumen === '1' && bos(s)); await an('dumen', 600); if (boy === 'tel') await page.mouse.click(...await y.nokta(...ORTA.dumen)); else await dondur('dumen', 130);
  await bekle((s) => s.ters !== 'sec', 5000); for (let j = 0; j < 34; j++) { if ((await d()).ters === 'bitti') break; await an('tank', 210); } await bekle((s) => s.ters === 'bitti', 20000); await y.bekleBit(); await an('bitti', 300);
};
