/** 69 Şşşt: dört ayak-yer çiftini dener (ikisi gürültülü → lamba, ayak gürültülü → tek göz, yer gürültülü → sırtüstü, ikisi sessiz → horlar), sabah aynı eşyayla uyandırır. */
const ESYA = { terlik: [455, 510], palet: [662, 510], cizme: [860, 490], hali: [960, 1130], yaprak: [1210, 1130] };
export default async (page, y) => {
  const durum = () => page.evaluate(() => { const s = document.querySelector('#acik-sayfa .sahne'), k = [...s.querySelectorAll('.kisi')].find((e) => e.querySelector('img[src$="/yalin.webp"]')); return { h: s.dataset.sessiz, p: s.dataset.pamuk, x: parseFloat(k.style.left) + (parseFloat(k.style.translate) || 0), bitti: document.body.dataset.durum === 'bitti' }; });
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); while (Date.now() - t < sure) { const d = await durum(); if (ne(d)) return d; await page.waitForTimeout(60); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(await durum())); };
  const hazir = () => bekle((d) => d.h === 'hazir'), an = async (ad) => { if (page.__an) await page.__an(ad); };
  const ver = async (a) => { await hazir(); const x = (await durum()).x; await y.tasi(await y.nokta(...ESYA[a]), await y.nokta(...(['hali', 'yaprak'].includes(a) ? [930, 1390] : [x, 1050]))); await page.waitForTimeout(350); await hazir(); };
  /** ms sürede parmağı sona götürür; dur(d) doğruysa bırakır. */
  const yurut = async (ms, dur = () => false) => { const x0 = (await durum()).x, a = await y.nokta(x0, 1100), b = await y.nokta(x0 + 740, 1100), t = Date.now(); await page.mouse.move(...a); await page.mouse.down(); for (;;) { const o = Math.min(1, (Date.now() - t) / ms); await page.mouse.move(a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o); const d = await durum(); if (o === 1 || dur(d)) break; await page.waitForTimeout(16); } await page.mouse.up(); };
  await hazir(); await y.bas(await y.nokta(560, 1000)); await page.waitForTimeout(700);
  await ver('cizme'); await ver('yaprak'); await yurut(1500, (d) => d.p === 'lambada'); await an('yolda'); await bekle((d) => d.p === 'lambada'); await page.waitForTimeout(700); await an('lamba'); await bekle((d) => d.p === 'uyur'); await hazir();
  await ver('hali'); await ver('palet'); await yurut(1400, (d) => d.p === 'tekgoz'); await bekle((d) => d.p === 'tekgoz'); await page.waitForTimeout(500); await an('tekgoz'); await hazir();
  await ver('terlik'); await ver('yaprak'); await yurut(1300, (d) => d.p === 'sirtustu'); await bekle((d) => d.p === 'sirtustu', 1500); await page.waitForTimeout(200); await an('ruya'); await bekle((d) => d.h === 'mesgul' || d.x > 1200).catch(() => {});
  if ((await durum()).h === 'hazir') { await ver('hali'); await yurut(3200); }
  await page.waitForTimeout(1300); await an('dolap'); await bekle((d) => d.h === 'hazir' && d.x < 700); await an('sabah');
  await yurut(1100); await page.waitForTimeout(1800); await bekle((d) => d.h === 'hazir' && d.x < 700); await ver('palet'); await ver('yaprak'); await yurut(1500, (d) => d.p === 'lambada'); await bekle((d) => d.p === 'uyandi'); await an('uyandi'); await y.bekleBit(); await an('bitti');
};
