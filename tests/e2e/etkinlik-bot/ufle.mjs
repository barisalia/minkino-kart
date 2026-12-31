/** 64 Üfle!: her şeyin üstünde parmağını basılı tutar; tüy geri gelince onu file üfler. */
const HEDEF = { kaya: [2120, 1130], sapka: [560, 900], balon: [960, 700], fil: [1360, 700], tuy: [1800, 940] };
export async function ufle(page, y, k, ms) { const [a, b] = await y.nokta(...HEDEF[k]); await page.mouse.move(a, b); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up(); }
export default async (page, y) => {
  for (const k of ['kaya', 'fil', 'balon', 'tuy', 'sapka']) { await ufle(page, y, k, 2400); await page.waitForTimeout(900); }
  await y.dek(async () => ['fil-gidik', 'fil-hapsu', 'fil-guler'].includes((await y.opak('/fil-'))[0]), async () => {
    const t = await page.evaluate(() => { const e = document.querySelector('#acik-sayfa .sahne > img[src$="/tuy.webp"]'); return e.style.visibility === 'hidden' ? null : [parseFloat(e.style.left) + 55, parseFloat(e.style.top) + 120]; });
    if (!t) { for (const k of Object.keys(HEDEF)) await ufle(page, y, k, 700); return; } const [a, b] = await y.nokta(...t); await page.mouse.move(a, b); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.up();
  }, 200, 60000);
};
