/** Paraları tabağa koyar, ampuller yanınca zile basar. İkinci turda onlukla öder, üstünü alır. */
const para = (page, d) => page.evaluate((d) => { const e = document.querySelector(`#acik-sayfa .sahne > img.masada[src$="/para${d}.webp"], #acik-sayfa .sahne > img.ipucu[src$="/para${d}.webp"]`); if (!e || e.style.visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, d);
const ampul = (page, yanik) => page.evaluate((yanik) => [...document.querySelectorAll('#acik-sayfa .sahne img[src$="/ampul-yanik.webp"]')].filter((e) => !yanik || e.style.opacity === '1').length, yanik);
const zil = async (page, y) => y.bas(await y.nokta(1130, 960));
const koy = async (page, y, d, hedef) => y.dek(async () => (await ampul(page, true)) >= hedef, async () => { const p = await para(page, d); if (p) await y.tasi(p, await y.nokta(1556, 980)); }, 900);
async function oyna(page, y, ters) {
  for (const [f, l] of [[3, [1, 1, 1]], [7, [10]], [12, [5, 5, 1, 1]]]) {
    await y.dek(async () => (await ampul(page)) === f && (await ampul(page, true)) === 0 && !!(await para(page, 1)), async () => {}, 200); await page.waitForTimeout(2300);
    if (ters && f !== 7) for (let i = 0; i < 3; i++) { if (i === 1) await koy(page, y, 1, 1); await zil(page, y); await page.waitForTimeout(3600); }
    let t = ters && f !== 7 ? 1 : 0; const kalan = [...l]; if (t) kalan.splice(kalan.indexOf(1), 1); for (const d of kalan) { t += d; await koy(page, y, d, Math.min(t, f)); await page.waitForTimeout(250); }
    await y.dek(async () => !(await para(page, 1)) || (await page.evaluate(() => document.body.dataset.durum === 'bitti')) || (await page.evaluate(() => [...document.querySelectorAll('#acik-sayfa .sahne > img')].every((e) => !/etiket/.test(e.src) || !e.parentElement))), () => zil(page, y), 1500);
  }
}
export default async (page, y) => oyna(page, y, false);
export const yanlis = async (page, y) => { await oyna(page, y, true); await y.bekleBit(); };
