/** Diz, Yık!: üç kuleyi kurar (sürükleyerek ve yalnız dokunarak), her turda başka arkadaşa yıktırır; dizerken arkadaşlara ve kuleye de dokunur. */
const KULE = [1190, 900], EV = { umut: [1745, 960], mino: [1995, 940], bulut: [2236, 900] };
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset }));
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); };
  const bas = async (n) => { const [a, b] = await y.nokta(...n); await page.mouse.click(a, b); };
  await page.waitForTimeout(1200);
  // 1. kule: yıkmak için kuleye dokunur (Umut gelir). 2. kule: bitmeden Mino'yu çağırır. 3. kule: Bulut'u seçer.
  for (const [t, kim] of ['umut', 'mino', 'bulut'].entries()) {
    const s0 = await bekle((s) => s.tur === String(t) && s.evre === 'diz' && s.mesgul === '0'), n = s0.yerde.split(',').length, dizilen = t === 1 ? 2 : n; await an(`${t}-bas`);
    if (t === 0) { const [, x, yy] = s0.yerde.split(',')[0].split(':'); await y.tasi(await y.nokta(+x, +yy), await y.nokta(700, 760)); await page.waitForTimeout(600); if ((await d()).kule) throw new Error('uzağa bırakılan dizildi'); await bas(EV.bulut); }
    for (let i = 0; i < dizilen; i++) { const [ad, x, yy] = (await d()).yerde.split(',')[(i * 2 + t) % (n - i)].split(':'), p = await y.nokta(+x, +yy); if (i % 2) await page.mouse.click(...p); else await y.tasi(p, await y.nokta(KULE[0] + (i ? -150 : 120), KULE[1])); await bekle((s) => s.kule.split('+').includes(ad), 3000); await an(`${t}-diz${i}`, 420); if (i === 0) await bas([1190, 1300]); await page.waitForTimeout(500); }
    if (t !== 1) await bekle((s) => s.evre === 'kim'); await an(`${t}-kim`, 700); await bas(t === 0 ? [1190, 1300] : EV[kim]); await bekle((s) => s.evre === 'yik', 3000); for (let i = 0; i < 20; i++) { await an(`${t}-${kim}-${String(i).padStart(2, '0')}`, 420); if ((await d()).evre !== 'yik') break; }
  }
  await y.bekleBit(); await an('bitti', 100);
};
