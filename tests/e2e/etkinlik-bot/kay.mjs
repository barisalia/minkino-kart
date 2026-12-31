/** Kaydıraktan Kim Kayar?: geniş ekranda Kino, Mila, top sırasıyla; telefonda önce top. Her çıkışta bir de tepede dokunur; file bir kez "vırt" yaptırır. */
const YER = { kino: [800, 1280], mila: [1120, 1280], top: [1430, 1340], fil: [960, 1200], karpuz: [960, 1320] };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 25000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bas = async (n) => { const [a, b] = await y.nokta(...n); await page.mouse.click(a, b); };
  const kaydir = async (k) => { await bas(YER[k]); await bekle((s) => s.kay === 'cik' && s.binen === k, 3000); await an(k + '-cik', 700); await bekle((s) => s.kay === 'tepe' && s.mesgul === '0'); await an(k + '-tepe', 300); await an(k + '-tepe', 330); if (k !== 'mila' || page.viewportSize().width < 900) await bas([860, 520]); /* geniş ekranda Mila'ya dokunmaz: kendi kaymalı */ await bekle((s) => s.kay !== 'tepe', 12000); };
  const izle = async (ad, dur, n = 26) => { for (let i = 0; i < n; i++) { await an(ad, 200); if (dur(await d())) break; } };
  await page.waitForTimeout(1200); await an('bas'); await bas([2010, 1250]); await bas([1300, 900]);
  for (const k of page.viewportSize().width > 900 ? ['kino', 'mila', 'top'] : ['top', 'mila', 'kino']) { await bekle((s) => s.kay === 'sec' && s.mesgul === '0'); await kaydir(k); await izle(k + '-iner', (s) => k === 'top' ? s.havuz.includes('top') : s.mesgul === '0'); await bekle((s) => s.havuz.includes(k)); }
  await bekle((s) => s.bekleyen === 'fil' && s.mesgul === '0'); await an('fil-geldi'); await kaydir('fil'); await izle('fil-iner', (s) => s.kay === 'sikisti'); await bekle((s) => s.kay === 'sikisti'); const t0 = Date.now(); await an('sikisti', 200); await bas([1300, 780]); await bekle((s) => s.kay === 'karpuz'); if (Date.now() - t0 > 4000) throw new Error('karpuz geç geldi: ' + (Date.now() - t0)); console.log('karpuz', Date.now() - t0, 'ms'); await bekle((s) => s.mesgul === '0'); await an('karpuz', 200);
  await kaydir('karpuz'); await izle('carpis', () => false, 22); await y.bekleBit(); await an('bitti', 100);
};
