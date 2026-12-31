/** Nereden Çekti: Mino çemberde gezdirilir, doğru yerde düğmeye basılır; son turda süs takılıp istenen yerden çekilir. */
export default async (page, y) => {
  const d = () => page.evaluate(() => window.__foto()), cek = async () => y.bas(await y.nokta(...(await d()).makine));
  if (page.__yanlis) { await y.dek(async () => !(await d()).mesgul, async () => {}, 200); await cek(); await page.waitForTimeout(600); }
  for (let n = 0; n < 3; n++) await y.dek(async () => (await d()).n > n, async () => { const q = await d(); if (q.mesgul || q.n !== n) return; if (!q.yer) { const a = await y.nokta(...q.mino), h = await y.nokta(...q.hedef), o = await y.nokta(1660, 1000); await page.mouse.move(...a); await page.mouse.down(); if (n !== 1) await page.mouse.move(...o, { steps: 14 }); await page.mouse.move(h[0], h[1], { steps: 14 }); await page.mouse.up(); await page.waitForTimeout(700); } else await cek(); }, 400, 40000);
  await y.dek(async () => (await d()).sus.length === 4 && !(await d()).mesgul, async () => {}, 200);
  await page.waitForTimeout(500); { const q = await d(); await y.tasi(await y.nokta(...q.sus[3]), await y.nokta(...q.hayvan[0])); await page.waitForTimeout(600); await y.tasi(await y.nokta(...q.sus[1]), await y.nokta(...q.hayvan[1])); await page.waitForTimeout(600); }
  await y.dek(y.bitti, async () => { if (!(await d()).mesgul) await cek(); }, 800, 40000);
};
