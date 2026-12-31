/** Hop, Su Birikintisi!: iPad'de küçük, orta, kocaman; telefonda önce kocaman, aynı birikintiye iki kez; küçük tablette orta, kocaman, küçük ve son atlayış kendiliğinden. */
const YER = { kucuk: [460, 1130], orta: [712, 1306], kocaman: [1650, 1240] };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 15000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bas = async (n) => { const [a, b] = await y.nokta(...n); await page.mouse.click(a, b); }, en = page.viewportSize().width, bos = (s) => s.mesgul === '0';
  const sira = en > 1100 ? ['kucuk', 'orta', 'kocaman'] : en < 900 ? ['kocaman', 'kocaman', 'kucuk', 'orta'] : ['orta', 'kocaman', 'kucuk'];
  await bekle(bos); await an('bas', 300);
  for (const b of sira) { const once = +(await bekle((s) => bos(s) && s.birikinti === 'sec')).kez; await bas(YER[b]); await bekle((s) => +s.kez === once + 1, 3000); await an(b, 900); await bekle((s) => s.oldu.split('+').includes(b) && (bos(s) || s.birikinti === 'son')); }
  await bekle((s) => s.birikinti === 'uclu'); await an('uclu', 300); if (en > 1100 || en < 900) await bas(YER.kocaman);
  await bekle((s) => s.birikinti !== 'uclu', 9000); for (let i = 0; i < 6; i++) await an('son', 260); await y.bekleBit(); await an('bitti', 100);
};
