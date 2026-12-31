/** 70 Su Götür: sepetle suyu yolda bitirir, fincanla çiçeği açtırır, çizmeyle ördeği yüzdürür (kurbağa) ve Bulut'u ıslatır (çorap), kovayla Bulut'u yüzdürür. */
const HEDEF = { musluk: [760, 960], cicek: [1330, 860], legen: [2030, 1300], bulut: [1900, 840] };
export default async (page, y) => {
  const durum = () => page.evaluate(() => { const s = document.querySelector('#acik-sayfa .sahne'), k = {}; for (const e of s.querySelectorAll('.kap')) k[e.dataset.kap] = [parseFloat(e.style.left), parseFloat(e.style.top), [...e.querySelectorAll('img')].some((r) => r.src.endsWith('-su.webp') && r.style.opacity === '1')]; return { ...s.dataset, k, bitti: document.body.dataset.durum === 'bitti' }; });
  const bekle = async (ne, sure = 20000) => { const t = Date.now(); while (Date.now() - t < sure) { const d = await durum(); if (ne(d)) return d; await page.waitForTimeout(50); } throw new Error('beklenen gelmedi: ' + ne + ' ' + JSON.stringify(await durum())); };
  const hazir = () => bekle((d) => d.su === 'hazir' || d.bitti), an = async (ad) => { if (page.__an) await page.__an(ad); };
  const tasi = async (a, h) => { await hazir(); const [x, yy] = (await durum()).k[a]; await y.tasi(await y.nokta(x, yy - (a === 'fincan' ? 70 : 110)), await y.nokta(...HEDEF[h])); };
  await hazir(); await tasi('fincan', 'cicek'); await page.waitForTimeout(700); await an('yok'); await hazir();
  await tasi('sepet', 'musluk'); await bekle((d) => d.su === 'mesgul'); await page.waitForTimeout(900); await an('sepet'); await hazir();
  // Sepeti yavaşça taşır: su yolda akar.
  const [sx, sy] = (await durum()).k.sepet, a = await y.nokta(sx, sy - 110), b = await y.nokta(...HEDEF.cicek); await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 40; i++) { const o = i / 40; await page.mouse.move(a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o + Math.sin(o * 6) * 40); await page.waitForTimeout(45); if (i === 14) await an('akar'); } await page.mouse.up(); await page.waitForTimeout(800); await an('bos'); await hazir();
  await tasi('fincan', 'musluk'); await bekle((d) => d.k.fincan[2] && d.su === 'hazir'); await an('fincan'); await tasi('fincan', 'cicek'); await bekle((d) => d.dok === 'fincan-cicek'); await page.waitForTimeout(350); await an('dok'); await bekle((d) => d.cicek === 'acik'); await page.waitForTimeout(500); await hazir();
  await tasi('cizme', 'musluk'); await bekle((d) => d.k.cizme[2] && d.su === 'hazir'); await tasi('cizme', 'legen'); await bekle((d) => d.surpriz === 'kurbaga'); await page.waitForTimeout(320); await an('kurbaga'); await bekle((d) => d.legen === 'dolu'); await hazir(); await an('ordek');
  await tasi('cizme', 'musluk'); await bekle((d) => d.k.cizme[2] && d.su === 'hazir'); await tasi('cizme', 'bulut'); await bekle((d) => d.surpriz === 'corap'); await page.waitForTimeout(900); await an('corap'); await hazir();
  await tasi('kova', 'musluk'); await bekle((d) => d.su === 'mesgul'); await page.waitForTimeout(1000); await an('kova'); await bekle((d) => d.k.kova[2] && d.su === 'hazir'); await tasi('kova', 'bulut'); await bekle((d) => d.dok === 'kova-bulut'); await page.waitForTimeout(500); await an('kovadok'); await bekle((d) => d.bulut === 'yuzer'); await page.waitForTimeout(700); await an('yuzer');
  await bekle((d) => d.bulut === 'uyandi'); await page.waitForTimeout(700); await an('uyandi'); await y.bekleBit(); await an('bitti');
};
