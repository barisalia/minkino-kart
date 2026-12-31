/** Dondurmaya Giden Yol: dar dereye tek parça, geniş dereye taşta buluşan iki parça; sonra üç top dizilir, Bulut'a dokunulur. */
export default async (page, y) => {
  const d = () => page.evaluate(() => window.__kp()), koy = async (a, yer) => { const q = await d(); await y.tasi(await y.nokta(...q.esya[a]), await y.nokta(...q.yer[yer])); await page.waitForTimeout(300); };
  const bos = () => y.dek(async () => !(await d()).mesgul, async () => {}, 200, 40000);
  await bos(); if (page.__yanlis) { await koy('cetvel', 'tek'); await bos(); await koy('ekmek', 'tek'); await bos(); }
  await koy('kutuk', 'tek'); await y.dek(async () => (await d()).dere === 1 && !(await d()).mesgul, async () => {}, 200, 40000);
  if (page.__yanlis) { await koy('kalem', 'tek'); await page.waitForTimeout(500); await koy('cetvel', 'sag'); } else if (page.__tahta) await koy('tahta', 'tek'); else { await koy('cetvel', 'sag'); await bos(); await koy('kalem', 'sol'); }
  await y.dek(async () => { const q = await d(); return q.asama === 'dondurma' && !q.mesgul; }, async () => { const q = await d(); if (!q.mesgul && q.asama === 'kopru' && !q.konan.includes('cetvel')) await koy('cetvel', 'sag'); }, 600, 40000);
  await page.waitForTimeout(700); const kac = page.__yanlis ? 4 : 3; if (page.__yanlis) { const q = await d(); await y.tasi(await y.nokta(...q.kap[3]), await y.nokta(...q.yer.kafa)); await page.waitForTimeout(500); }
  for (let i = 0; i < kac; i++) { await bos(); const q = await d(), k = [0, 1, 3, 2][i]; await y.tasi(await y.nokta(...q.kap[k]), await y.nokta(q.yer.kulah[0], q.yer.kulah[1] - i * 70)); await page.waitForTimeout(700); }
  await y.dek(y.bitti, async () => { const q = await d(); if (!q.mesgul && q.kule) await y.bas(await y.nokta(...q.yer.bulut)); }, 900, 40000);
};
