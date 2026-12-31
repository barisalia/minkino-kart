/** 57 Karışık Hayvanlar: her başı kendi gövdesine sürükler; hapşırıktan sonra bir kez daha. */
const HAYVAN = ['inek', 'ordek', 'koyun'], GOVDE = { inek: [600, 1030], ordek: [1270, 1030], koyun: [1938, 1030] };
/** Hangi baş hangi gövdede; baş uçarken boştur. */
const dizilis = (page) => page.evaluate((l) => Object.fromEntries(l.map((g) => [g, document.querySelector(`#acik-sayfa .sahne img[src$="/govde-${g}-a.webp"]`)?.parentElement.querySelector('[data-bas]')?.dataset.bas ?? null])), HAYVAN);
const merkez = (page, b) => page.evaluate((b) => { const r = document.querySelector(`#acik-sayfa .sahne img[src$="/bas-${b}-dur.webp"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, b);
const tak = async (page, y, b, g) => y.dek(async () => (await dizilis(page))[g] === b, async () => { const d = await dizilis(page); if (HAYVAN.every((h) => d[h])) await y.tasi(await merkez(page, b), await y.nokta(...GOVDE[g])); }, 600);
async function duzelt(page, y) { for (const b of HAYVAN) await tak(page, y, b, b); }
export default async (page, y) => {
  await duzelt(page, y);
  await y.dek(async () => { const d = await dizilis(page); return HAYVAN.every((h) => d[h] && d[h] !== h); }, async () => {}, 200, 40000);
  await y.dek(y.bitti, async () => { const d = await dizilis(page), g = HAYVAN.find((h) => d[h] && d[h] !== h); if (g) await tak(page, y, g, g); }, 400, 60000);
};
