/** Pazar Filesi: beş yürüyüşte beş ayrı dizi dener (karpuz üstte ve dipte, balon uçurur, yumurta tıklar); bir kez de fileden eşya geri alır. */
const EV = { ekmek: [880, 830], balon: [662, 740], kaktus: [1122, 790], karpuz: [488, 970], domates: [800, 1010], yumurta: [1070, 1010] }, FILE = [2175, 1090], KINO = [1840, 950];
export default async (page, y) => {
  const d = () => page.evaluate(() => ({ ...document.querySelector('#acik-sayfa .sahne').dataset, bitti: document.body.dataset.durum === 'bitti' }));
  const bekle = async (ne, sure = 30000) => { const t = Date.now(); let s; while (Date.now() - t < sure) { s = await d(); if (s.bitti || ne(s)) return s; await page.waitForTimeout(40); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(s)); };
  const an = async (ad, ms = 0) => { if (ms) await page.waitForTimeout(ms); if (page.__an) await page.__an(ad); };
  const koy = async (a) => { await y.tasi(await y.nokta(...EV[a]), await y.nokta(...FILE)); await bekle((s) => s.file.split('+').includes(a), 4000); await page.waitForTimeout(250); };
  const tur = async (l, foto) => { const once = +(await bekle((s) => s.hal === 'koyar')).yuruyus; if ((await d()).bitti) return; await page.waitForTimeout(400); for (const a of l) await koy(a); await an(foto + '-dolu'); await y.bas(await y.nokta(...KINO)); let son = ''; await bekle((s) => { if (s.olay && s.olay !== son) son = s.olay; return +s.yuruyus > once || s.olay; }); for (let i = 0; i < 4 && +(await d()).yuruyus === once; i++) await an(`${foto}-${i}`, i ? 1300 : 550); await bekle((s) => +s.yuruyus > once); };
  await page.waitForTimeout(1500);
  await koy('ekmek'); await y.tasi(await y.nokta(2175, 1255), await y.nokta(900, 1330)); await bekle((s) => !s.file.includes('ekmek'), 4000); await page.waitForTimeout(500);
  // Yürürken ikisinin de sekiz karesi sırayla dönmeli; kare atlarsa hareket kesik görünür.
  const kareler = page.evaluate(() => new Promise((bitti) => { const g = { kino: new Set(), mino: new Set() }, s = document.querySelector('#acik-sayfa .sahne'); let t0 = 0; const bak = (n) => { if (s.dataset.hal === 'yurur') { t0 ||= n; for (const k of ['kino', 'mino']) for (const r of s.querySelectorAll(`img[src*="/${k}-y"]`)) if (r.style.opacity === '1') g[k].add(r.src.match(/-y(\d)\./)[1]); } if (t0 && n - t0 > 1500) bitti([g.kino.size, g.mino.size]); else requestAnimationFrame(bak); }; requestAnimationFrame(bak); }));
  await tur(['domates', 'yumurta', 'karpuz'], 'ezer'); { const [k, m] = await kareler; if (k < 8 || m < 8) throw new Error(`yürüyüş karesi eksik: kino ${k}, mino ${m}`); }
  await tur(['domates', 'yumurta', 'ekmek'], 'dans'); await tur(['ekmek', 'balon', 'domates'], 'ucar'); await tur(['kaktus', 'balon', 'karpuz'], 'deler'); await tur(['karpuz', 'kaktus', 'ekmek'], 'dipte');
  await y.bekleBit(); await an('bitti', 100);
};
