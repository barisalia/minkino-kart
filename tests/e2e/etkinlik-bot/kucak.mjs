/** Aç Kucağını: iPad'de Mino, Kino, Arda; telefonda Kino, Arda, Mino; küçük tablette önce Arda. Her bekleyişte bir kez dokunur. */
const YER = { mino: [500, 1050], kino: [2150, 1050], arda: [1345, 620], umut: [1345, 1200] };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 25000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bas = async (n) => { const [a, b] = await y.nokta(...n); await page.mouse.click(a, b); }, en = page.viewportSize().width, sec = (s) => s.kucak === 'sec' && s.mesgul === '0';
  const sira = en > 1100 ? ['mino', 'kino', 'arda'] : en < 900 ? ['kino', 'arda', 'mino'] : ['arda', 'mino', 'kino'];
  await page.waitForTimeout(900); await an('bas'); await bas(YER.umut);
  for (const k of sira) {
    await bekle(sec); await bas(YER[k]); await bekle((s) => s.kim === k, 3000); await an(k + '-gel', 500); let z = Date.now();
    for (;;) { const s = await d(); if (s.sarilan.split('+').includes(k)) break; if (Date.now() - z > 26000) throw new Error(k + ' sarılmadı ' + JSON.stringify(s)); if (s.mesgul === '0' && ['oturdu', 'sakli'].includes(s.kucak)) { await an(k + '-' + s.kucak, 350); await bas(s.kucak === 'oturdu' ? [1130, 1200] : YER[k]); await bekle((q) => q.kucak !== s.kucak || q.mesgul === '1', 3000); } await an(k, 150); }
  }
  await bekle((s) => s.kucak === 'kollar' && s.mesgul === '0'); await an('kollar', 300); await bas(YER.umut); for (let i = 0; i < 12; i++) await an('son', 170); await y.bekleBit(); await an('bitti', 100);
};
