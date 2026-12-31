/** 61 Tekerlek Tak: önce kare ile üçgeni karıştırır, sonra yuvarlakları takar; ikinci turda düğmeyi bulur. */
const RAF = { x: [520, 860, 1200], y: 1315 }, TUR = [['kare', 'ucgen', 'daire'], ['karpuz', 'dugme', 'kitap']], MIL = [[440, 700], [748, 700]];
/** Millerde görünen tekerlek sayısı. */
const takili = (page) => page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne > .dunya > img')].filter((e) => !e.src.includes('/kart-') && e.style.opacity === '1').length);
const yuz = async (y) => (await y.opak('/kart-'))[0];
const gorunen = (page, ad) => page.evaluate((ad) => { const e = document.querySelector(`#acik-sayfa .sahne > img[src$="/${ad}.webp"]`); return !!e && e.style.visibility !== 'hidden'; }, ad);
export async function tak(page, y, ad, mil) {
  const t = TUR[0].includes(ad) ? 0 : 1, i = TUR[t].indexOf(ad); await y.dek(async () => (await yuz(y)) === 'kart-dur' && (await gorunen(page, ad)), async () => {}, 200, 40000); const n = await takili(page);
  await y.dek(async () => (await takili(page)) > n || (await yuz(y)) !== 'kart-dur', async () => y.tasi(await y.nokta(RAF.x[i], RAF.y), await y.nokta(...MIL[mil])), 600, 30000);
}
export default async (page, y) => { for (const [a, b] of [['kare', 'daire'], ['ucgen', 'ucgen'], ['daire', 'daire'], ['karpuz', 'kitap'], ['dugme', 'dugme']]) { await tak(page, y, a, 0); await tak(page, y, b, 1); await y.dek(async () => (await yuz(y)) !== 'kart-dur' || (await y.bitti()), async () => {}, 100, 20000); } };
