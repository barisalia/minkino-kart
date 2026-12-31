/** 58 Ayıcığı Sakla: ayıcığı iki kez saklar, sonra söylenen üç yere koyar. */
const YER = { 'kutu-ic': [480, 1040], 'masa-ust': [1270, 660], 'masa-alt': [1270, 1090], 'yatak-ust': [2170, 700], 'yatak-alt': [2130, 1090] };
/** Ayıcık çocuğun önünde, elde ya da bir yerde: önündeyken sırası 700'dür. */
const onde = (page) => page.evaluate(() => document.querySelector('#acik-sayfa .sahne > img[src$="/ayicik.webp"]')?.style.zIndex === '700');
export async function koy(page, y, yer) {
  await y.dek(async () => !(await onde(page)), async () => y.tasi(await y.nokta(1360, 1300), await y.nokta(...YER[yer])), 500, 40000);
  await y.dek(async () => (await onde(page)) || (await y.bitti()), async () => {}, 200, 40000);
}
export default async (page, y) => { for (const k of ['kutu-ic', 'yatak-alt', 'masa-alt', 'kutu-ic', 'yatak-ust']) await koy(page, y, k); };
