/** Pompala!: tablette kolu indirip kaldırarak, telefonda dokunarak. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y); await bos(); await an('bas', 300);
  for (let tur = 0; tur < 2; tur++) { let n = 0; while ((await d()).tur === String(tur) && n++ < 40) { const s = await d(); if (s.mesgul === '1') { await an('ucus', 350); continue; } const once = s.dolu; if (en < 900 || n % 4 === 3) await bas(640, 1100); else await cek([640, 980], [640, 1200], { adim: 5, ara: 18 }); await page.waitForTimeout(330); if ((await d()).dolu !== once && [2, 5, 8].includes(+(await d()).dolu)) await an('dolu' + (await d()).dolu, 250); } }
  await bekle((s) => s.tur === '2'); await son();
};
