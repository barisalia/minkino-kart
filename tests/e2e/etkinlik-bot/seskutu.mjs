/** 67 Ses Kutusu: her kutuyu dinler, önce yanlış kişiye, sonra sahibine götürür; sesler kutulara dönünce iki kez karıştırır. */
const X = { baba: 690, horoz: 1330, kino: 1925 }, SAHIP = { horul: 'baba', horoz: 'horoz', siren: 'kino' }, KIM = Object.keys(X);
export default async (page, y) => {
  const kutu = (ses) => page.evaluate((ses) => { const e = document.querySelector(`#acik-sayfa [data-ses=${ses}]`); return { x: parseFloat(e.style.left), hal: e.dataset.hal, uzak: Math.abs(new DOMMatrix(getComputedStyle(e).transform).e) }; }, ses);
  const hazir = async (ses) => { for (let i = 0; i < 120; i++) { const k = await kutu(ses); if (k.hal === 'kapali' && k.uzak < 2) return k; await page.waitForTimeout(150); } throw new Error('kutu yerine dönmedi: ' + ses); };
  const ver = async (ses, kim) => { const k = await hazir(ses); await y.tasi(await y.nokta(k.x, 1330), await y.nokta(X[kim], 800)); await page.waitForTimeout(700); if ((await kutu(ses)).hal === 'kapali') throw new Error(`ses geçmedi: ${ses} → ${kim}`); };
  const sesler = Object.keys(SAHIP);
  for (const [i, ses] of sesler.entries()) {
    const k = await hazir(ses); await y.bas(await y.nokta(k.x, 1330)); await page.waitForTimeout(1700);
    if (i < 2) { const yanlis = KIM.filter((a) => a !== SAHIP[ses])[i]; await ver(ses, yanlis); await hazir(ses); await page.waitForTimeout(1400); }
    if (i === 1) { await y.bas(await y.nokta((await hazir(ses)).x, 1330)); await page.waitForTimeout(1600); await y.bas(await y.nokta(X[SAHIP[ses]], 800)); await page.waitForTimeout(700); } else await ver(ses, SAHIP[ses]);
    await page.waitForTimeout(3800);
  }
  await hazir('horul'); await page.waitForTimeout(1500); await ver('horul', 'kino'); await page.waitForTimeout(800); await ver('siren', 'horoz');
};
