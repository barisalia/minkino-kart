/** Limon Yüzü: iPad'de her yiyeceği sürükler, sonunda limonu Kino'ya verir; telefonda yalnız dokunur, burnundaki yoğurdu yalatır; küçük tablette önce yiyeceği yaklaştırıp geri çeker, limonu Kino'ya erken verir. */
const X = { meyve: 580, yogurt: 1070, limon: 1560 }, AGIZ = { lokum: [1060, 690], kino: [2010, 820] }, Y0 = 1250;
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 15000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bos = (s) => s.mesgul === '0', en = page.viewportSize().width;
  const gotur = async (yer, kim, geri = false) => {
    const a = await y.nokta(X[yer], Y0), b = await y.nokta(...AGIZ[kim]); await page.mouse.move(...a); await page.mouse.down();
    for (let i = 1; i <= 14; i++) { const t = i / 14 * (geri ? .35 : 1.05); await page.mouse.move(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); await page.waitForTimeout(45); if (i === 8 || i === 11) await an(`${yer}-yaklasir`); if ((await d()).mesgul === '1') break; }
    if (geri) await page.mouse.move(...a, { steps: 6 }); await page.mouse.up();
  };
  const dokun = async (yer) => { await page.mouse.click(...await y.nokta(X[yer], Y0)); };
  const ye = async (yer, is) => { const once = +(await bekle(bos)).toplam; await is(); await bekle((s) => +s.toplam === once + 1 || s.limon === 'bitti', 5000); for (let i = 0; i < 9; i++) { if (bos(await d())) break; await an(yer, 260); } await bekle((s) => bos(s) || s.limon === 'bitti', 20000); };
  await bekle(bos); await an('bas', 300);
  if (en >= 1100) { for (const yer of ['meyve', 'limon', 'yogurt', 'meyve']) await ye(yer, () => gotur(yer, 'lokum')); await bekle((s) => s.davet === '1'); await an('davet', 400); await ye('limon', () => gotur('limon', 'kino')); }
  else if (en < 900) { for (const yer of ['limon', 'yogurt']) await ye(yer, () => dokun(yer)); await bekle((s) => s.leke === '1'); await page.mouse.click(...await y.nokta(1060, 650)); await bekle((s) => s.leke === '0' && bos(s), 4000); for (const yer of ['meyve', 'limon']) await ye(yer, () => dokun(yer)); await bekle((s) => s.davet === '1'); await ye('limon', () => dokun('limon')); }
  else { await gotur('meyve', 'lokum', true); await page.waitForTimeout(500); const s = await bekle(bos); if (s.toplam !== '0') throw new Error('geri çekilen yenmiş ' + JSON.stringify(s)); await ye('meyve', () => gotur('meyve', 'lokum')); await ye('limon', () => gotur('limon', 'kino')); await ye('meyve', () => gotur('meyve', 'kino')); await ye('limon', () => gotur('limon', 'lokum')); }
  await bekle((s) => s.limon === 'bitti', 20000); await y.bekleBit(); await an('bitti', 200);
};
