/** Basamak Basamak: önce yanlış sırayla tırmanır, sonra kütükleri kısadan uzuna dizer. Telefonda dokunarak, tablette sürükleyerek. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y); await page.waitForTimeout(1500); await an('dert'); await bos(); await an('sira1', 400);
  for (const kim of ['kino', 'lokum']) {
    await bekle((s) => s.kim === kim && s.mesgul === '0', 30000); if (kim === 'lokum') await an('lokum', 300);
    if (kim === 'kino') { const s = await d(), Y = s.yuva.split(',').map(Number); await bas(Y[0], 1230); await page.waitForTimeout(700); await bos(); await bas(480, 1100); await page.waitForTimeout(1400); await an('asili'); await bos(); }
    for (let k = 0; k < 12; k++) {
      await bos(); const s = await d(); if (s.kim !== kim) break; const Y = s.yuva.split(',').map(Number), q = [...s.sira].map(Number), i = q.findIndex((v, n) => v !== n); if (i < 0) break; const n = q.indexOf(i);
      if (en < 900) await bas(Y[n - 1], 1230); else await cek([Y[n], 1230], [Y[i], 1230], { adim: 10, orta: 'cek' + k }); await page.waitForTimeout(500);
    }
    await page.waitForTimeout(900); await an('tirman-' + kim); await page.waitForTimeout(900); await an('ust-' + kim);
  }
  await page.waitForTimeout(3000); await an('arda'); await page.waitForTimeout(900); await an('arda2'); await son();
};
