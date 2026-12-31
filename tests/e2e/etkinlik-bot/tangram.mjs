/** 42 · Tangram: çözümler etkinlik/src/tangram.ts'dekiyle aynı (birimle ağırlık merkezi, 45°'lik dönüş) */
const bitti = (page) => page.evaluate(() => document.body.dataset.durum === 'bitti');
const DONEM = { kirmizi: 8, yesil: 8, turuncu: 8, sari: 8, mavi: 8, turkuaz: 2, lacivert: 4 };
const TEKNE = { u: 132, x0: 1081, y0: 693, l: [['kirmizi', 1.587, -.943, 6], ['turuncu', 3.197, -.667, 0], ['sari', .943, .471, 4], ['turkuaz', 2.121, .707, 0], ['mavi', 3.3, .471, 2]] };
const KEDI = { u: 125, x0: 1183, y0: 500, l: [['sari', -.667, -1, 5], ['mavi', .667, -1, 1], ['turkuaz', 0, 0, 1], ['kirmizi', .333, 2, 1], ['yesil', 1.943, 3.057, 0], ['turuncu', -.333, 3.333, 0], ['lacivert', 3.328, 2.5, 2]] };
/** Kedinin öbür çözümü: büyük üçgen başta, kare gövdede. */
const KEDI2 = { ...KEDI, l: [['kirmizi', .333, 0, 1], ['yesil', 1.943, 3.057, 0], ['turkuaz', 0, 2, 1], ['sari', -.667, -1, 5], ['mavi', .667, 3, 1], ['turuncu', -.333, 3.333, 0], ['lacivert', 3.328, 2.5, 2]] };
const tur = (page) => page.evaluate(() => document.querySelector('#acik-sayfa .sahne').dataset.tur ?? '');
/** Son kurulan takımdan parça: yeri ve dönüşü. */
const tas = (page, ad) => page.evaluate((ad) => { const e = [...document.querySelectorAll(`#acik-sayfa .tas[data-ad="${ad}"]`)].pop(); return { x: parseFloat(e.style.left), y: parseFloat(e.style.top), r: Math.round(parseFloat(e.firstElementChild.style.rotate) / 45), z: +e.style.zIndex }; }, ad);
async function yap(page, y, { u, x0, y0, l }) {
  for (const [ad, a, b, r] of l) {
    const X = x0 + a * u, Y = y0 + b * u; await y.dek(async () => { const t = await tas(page, ad); return (Math.hypot(t.x - X, t.y - Y) < 3 && t.z < 300) || bitti(page); }, async () => {
      const t = await tas(page, ad), k = (((r - t.r) % DONEM[ad]) + DONEM[ad]) % DONEM[ad]; for (let i = 0; i < k; i++) { await y.bas(await y.nokta(t.x, t.y)); await page.waitForTimeout(240); } await y.tasi(await y.nokta(t.x, t.y), await y.nokta(X, Y + 40)); }, 450);
  }
}
export default async (page, y) => {
  await page.waitForTimeout(900); await yap(page, y, TEKNE); await y.dek(async () => (await tur(page)) === '2', async () => {}, 300); await page.waitForTimeout(900); await yap(page, y, KEDI);
};
export async function yanlis(page, y) {
  await page.waitForTimeout(900); const at = async (ad, x, z) => { const t = await tas(page, ad); await y.tasi(await y.nokta(t.x, t.y), await y.nokta(x, z)); };
  for (let i = 0; i < 3; i++) { await at('turuncu', 1360, 860); await page.waitForTimeout(3300); } // üç kez kaçar, ipucu gelir
  await at('turkuaz', 1081 + 2.121 * 132, 693 + .707 * 132 + 40); await page.waitForTimeout(1500); // yeri doğru, dönüşü yanlış
  { const t = await tas(page, 'turkuaz'); await y.bas(await y.nokta(t.x, t.y)); await page.waitForTimeout(700); }
  await yap(page, y, TEKNE); await y.dek(async () => (await tur(page)) === '2', async () => {}, 300); await page.waitForTimeout(900); await yap(page, y, KEDI2); await y.bekleBit(); // ikinci çözüm de kabul edilir
}
