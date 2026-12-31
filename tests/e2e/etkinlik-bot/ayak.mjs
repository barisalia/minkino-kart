/** Kimin Ayakkabısı?: geniş ekranda ilk seferde doğru giydirir (ayakkabılar uçar, bir kez daha giydirir); telefonda dört şakayı da görür, uçma olmamalı. */
const YER = { cizme: [1230, 1330], patik: [1540, 1390] }, EV = { arda: [850, 950], lokum: [1890, 1100] };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 25000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  let kare = 0; const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(String(kare++).padStart(2, '0') + '-' + ad); };
  const bas = async (n) => { const [a, b] = await y.nokta(...n); await page.mouse.click(a, b); };
  const izle = async (ad, n) => { for (let i = 0; i < 24; i++) { await an(ad, 420); if (Number((await d()).sayac) !== n || (await d()).mesgul === '0') break; } };
  const ver = async (a, k) => { const n = Number((await d()).sayac); if (k) await y.tasi(await y.nokta(...YER[a]), await y.nokta(...EV[k])); else await bas(YER[a]); await bekle((s) => Number(s.sayac) > n, 3000); await izle(a + '-' + (k ?? 'dokun'), n + 1); };
  await page.waitForTimeout(1200); await an('bas');
  // Boşa bırakılan ayakkabı yerine döner; kişiye dokunmak bozmaz.
  await y.tasi(await y.nokta(...YER.cizme), await y.nokta(1390, 1470)); await page.waitForTimeout(700); if ((await d()).sayac !== '0') throw new Error('boşa bırakılan giyildi'); await bas(EV.lokum);
  if (page.viewportSize().width > 900) {
    await ver('cizme', 'arda'); await bekle((s) => s.arda === 'cizme' && s.mesgul === '0'); const n = 2; await y.tasi(await y.nokta(...YER.patik), await y.nokta(...EV.lokum)); await bekle((s) => Number(s.sayac) === n, 3000); await izle('patik-lokum', n);
    await bekle((s) => s.ayak === 'uctu', 8000); for (let i = 0; i < 24 && (await d()).ayak === 'uctu'; i++) await an('uctu', 380);
    await bekle((s) => s.ayak === 'tekrar'); await an('tekrar', 300); await y.tasi(await y.nokta(...YER.cizme), await y.nokta(...EV.arda)); await bekle((s) => s.ayak === 'son', 3000);
  } else {
    await ver('patik'); await ver('cizme'); await ver('patik', 'arda'); await ver('cizme', 'lokum'); await ver('cizme', 'arda'); await bekle((s) => s.mesgul === '0'); await y.tasi(await y.nokta(...YER.patik), await y.nokta(...EV.lokum));
    if ((await bekle((s) => s.ayak !== 'ilk', 9000)).ayak !== 'son') throw new Error('şakaları gören çocukta ayakkabılar uçtu');
  }
  for (let i = 0; i < 6; i++) await an('son', 500); await y.bekleBit(); await an('bitti', 100);
};
