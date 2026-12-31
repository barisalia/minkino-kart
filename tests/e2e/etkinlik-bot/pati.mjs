/** Boyalı Patiler: üç renk; tablette parmakla gezdirir, telefonda dokunur. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y), tel = en < 900, KY = { sari: 1000, kirmizi: 680, mavi: 1320 }; await bos(); await an('bas', 300); await bas(1200, 700); await page.waitForTimeout(700); if ((await d()).iz !== '0') throw new Error('boyasız iz kaldı');
  const L = tel ? [[1500, 700], [2100, 1100], [1100, 1100], [2200, 600], [900, 700], [1700, 1200]] : [[2250, 620], [1000, 1200], [1500, 620], [2300, 1250], [900, 640], [2000, 900]];
  for (const r of en < 1100 && !tel ? ['mavi', 'sari', 'kirmizi'] : ['kirmizi', 'sari', 'mavi']) {
    await bekle((s) => s.ziplar === '0' && s.mesgul === '0'); await bas(462, KY[r] - 90); await an(r + '-kase', 600); await bekle((s) => s.renk === r && s.mesgul === '0'); let i = 0, a = [900, 900];
    while ((await d()).renk === r && i < 14) { const b = L[(i + KY[r]) % L.length]; if (tel) { await bas(...b); await page.waitForTimeout(300); await bekle((s) => s.ziplar === '0' || s.mesgul === '1'); } else { await cek(a, b, { adim: 24, ara: 45, dur: 500 }); a = b; await page.waitForTimeout(200); } i++; if (i === 1) await an(r + '-iz'); }
  }
  await an('dans', 900); await bekle((s) => s.oyun === 'bitti'); await son();
};
