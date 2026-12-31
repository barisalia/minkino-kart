/** 2 yaş Tatlı Adımlar botlarının ortak eli: durum okur, bekler, dokunur, sürükler. */
export const el = (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bas = async (x, yy) => page.mouse.click(...await y.nokta(x, yy));
  const cek = async (a, b, { adim = 12, ara = 22, dur = 0, orta } = {}) => { await page.mouse.move(...await y.nokta(...a)); await page.mouse.down(); for (let i = 1; i <= adim; i++) { await page.mouse.move(...await y.nokta(a[0] + (b[0] - a[0]) * i / adim, a[1] + (b[1] - a[1]) * i / adim)); await page.waitForTimeout(ara); if (orta && i === Math.round(adim * .7)) await an(orta); } if (dur) await page.waitForTimeout(dur); await page.mouse.up(); };
  const bos = () => bekle((s) => s.mesgul === '0'), son = async () => { for (let i = 0; i < 4; i++) await an('son', 400); await y.bekleBit(); await an('bitti', 200); };
  return { d, bekle, an, bas, cek, bos, son, en: page.viewportSize().width };
};
