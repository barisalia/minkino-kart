/** Katla, Aç: Kino'yu uzatır, tavandan kurtarır, ipe uzatır, iki katla kapıdan geçirir; Zıpzıp'ın kollarını saklar, ipi tutsun diye geri açar. iPad'de bir kez yarıda bırakır, telefonda bir kez yanlış parçayı katlar. */
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(30); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const dertte = (n, kez) => bekle((s) => s.mesgul === '0' && s.dert === n && (kez === undefined || +s.kez === kez));
  const tut = async (yer, dy) => {
    const s = await bekle((q) => q.mesgul === '0'), b1 = s.hal[0] === '1' ? 0 : 360, T = 660 + b1 + (s.hal[1] === '1' ? 0 : 330), x = s.dert === 'kapi' ? 1030 : 800, y0 = 1470 - T + (yer === 'bas' ? 230 + (s.hal === '00' ? 60 : 0) : 430 + b1 + 110);
    await page.mouse.move(...await y.nokta(x, y0)); await page.mouse.down(); for (let i = 1; i <= 14; i++) { await page.mouse.move(...await y.nokta(x, y0 + dy * i / 14)); await page.waitForTimeout(16); } await page.mouse.up();
  };
  const tel = page.viewportSize().width < 900; await dertte('ara'); await an('ara', 300); await tut('bas', -260); await dertte('tavan'); await an('tavan', 200);
  if (!tel) { await tut('bas', 180); await page.waitForTimeout(200); await dertte('tavan', 0); }
  await tut('bas', 520); await dertte('ip', 1); await an('ip', 600); await tut('bas', -260); await dertte('kapi', 1); await an('kapi', 300);
  await tut('bas', 520); await dertte('kapi', 2); await an('az', 300); await tut('gobek', 420); await bekle((s) => s.kim === 'zipzip'); await dertte('gidik', 3); await an('gidik', 200);
  if (tel) { await tut('gobek', 420); await dertte('gidik', 4); }
  await tut('bas', 460); await dertte('tutamaz'); await an('tutamaz', 200); await tut('bas', -260); await bekle((s) => s.katla === 'bitti', 25000); await y.bekleBit(); await an('bitti', 400);
};
