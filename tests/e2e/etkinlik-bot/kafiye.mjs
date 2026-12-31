/** Her turda kafiyeli eşyayı şapkaya taşır. */
const ES = ['kabak', 'bocek', 'dal', 'pantolon', 'saz'], YANLIS = { kabak: ['kasik', 'elma'], saz: ['davul'] };
const yer = (page, ad) => page.evaluate((ad) => { const e = document.querySelector(`#acik-sayfa .sahne > img.masada[src$="/${ad}.webp"], #acik-sayfa .sahne > img.ipucu[src$="/${ad}.webp"]`); if (!e || e.style.visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, ad);
const at = async (page, y, ad) => { const p = await yer(page, ad); if (p) await y.tasi(p, await y.nokta(1360, 640)); };
const oyna = async (page, y, ters) => { for (const ad of ES) { await y.dek(async () => !!(await yer(page, ad)), async () => {}, 200); await page.waitForTimeout(900); if (ters) for (const q of YANLIS[ad] ?? []) { await at(page, y, q); await page.waitForTimeout(4600); } await y.dek(async () => !(await yer(page, ad)), () => at(page, y, ad), 500); } };
export default async (page, y) => oyna(page, y, false);
export const yanlis = async (page, y) => { await oyna(page, y, true); await y.bekleBit(); };
