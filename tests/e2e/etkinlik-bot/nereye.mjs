/** 63 Nereye Gider?: altı komik yeri de dener, taşıtları yollarına koyar; Mino'yu önce arabaya, sonra gemiye bindirir. */
const ONDE = { araba: [2060, 1340], gemi: [640, 1340], ucak: [1350, 1340] }, YER = { yol: [1000, 1100], deniz: [1000, 800], gok: [1000, 430] }, EVI = { araba: 'yol', gemi: 'deniz', ucak: 'gok' }, DURAK = { araba: [1330, 1050], gemi: [800, 760], ucak: [900, 440] };
const evde = (page, t) => page.evaluate((t) => { const e = document.querySelector(`#acik-sayfa .sahne > .dunya > img[src$="/nereye/${t}.webp"]`).parentElement; return +e.style.zIndex; }, t);
const mino = (page) => page.evaluate(() => document.querySelector('#acik-sayfa .kisi > img[src$="/mino-bavul.webp"]').parentElement.style.visibility === 'visible');
export async function koy(page, y, t, yer) { await y.dek(async () => (await evde(page, t)) !== 1300, async () => y.tasi(await y.nokta(...ONDE[t]), await y.nokta(...YER[yer])), 500, 40000); }
export default async (page, y) => {
  for (const [t, l] of [['gemi', ['yol', 'gok']], ['ucak', ['yol', 'deniz']], ['araba', ['deniz', 'gok']]]) { for (const k of l) { await koy(page, y, t, k); await y.dek(async () => (await evde(page, t)) === 1300, async () => {}, 200, 30000); } await koy(page, y, t, EVI[t]); }
  await y.dek(() => mino(page), async () => {}, 200, 40000);
  const bin = async (t) => y.dek(async () => !(await mino(page)) || (await y.bitti()), async () => y.tasi(await y.nokta(560, 1280), await y.nokta(...DURAK[t])), 600, 40000);
  await bin('araba'); await y.dek(() => mino(page), async () => {}, 200, 40000); await bin('gemi');
};
