/** 60 Otur Bakalım: sandalyeleri, sonra tabakları sahibine götürür. */
const RAF = { orta: 480, kucuk: 1045, buyuk: 1710 }, X = { arda: [700, 700], mino: [1400, 800], fare: [2020, 930] };
/** Eşya öndeki sıradayken sırası 500'dür. */
const sirada = (page, ad) => page.evaluate((ad) => { const e = document.querySelector(`#acik-sayfa .sahne > img[src$="/${ad}.webp"]`); return !!e && e.style.zIndex === '500' && e.style.visibility !== 'hidden'; }, ad);
export async function gotur(page, y, ad, k, doner = false) {
  await y.dek(() => sirada(page, ad), async () => {}, 200, 40000);
  await y.dek(async () => !(await sirada(page, ad)), async () => y.tasi(await y.nokta(RAF[ad.split('-')[1]], 1430), await y.nokta(...X[k])), 500, 40000);
  if (doner) await y.dek(() => sirada(page, ad), async () => {}, 200, 40000);
}
export default async (page, y) => { for (const t of ['sandalye', 'tabak']) for (const [b, k] of [['orta', 'mino'], ['kucuk', 'fare'], ['buyuk', 'arda']]) await gotur(page, y, `${t}-${b}`, k); };
