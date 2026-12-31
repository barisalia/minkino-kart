/** Küçücük Kim Var?: büyüteci miniklerin üstüne götürür. Telefonda dokunarak çağırır, tablette sürükler. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y); await page.waitForTimeout(1000); await an('dert'); await bos(); await an('cam', 300);
  const cam = async () => (await d()).cam.split(',').map(Number);
  if (en < 900) await bas(885, 960); else await cek(await cam(), [885, 960], { adim: 14 }); await page.waitForTimeout(500); await an('mila-goz'); await bos();
  for (const [i, ad] of [[1, 'salyangoz'], [0, 'karinca'], [2, 'bocek']]) {
    for (let k = 0; k < 9; k++) {
      await bos(); const s = await d(); if (s.bulunan.includes(ad)) break; const [x, Y] = s.minik.split(';')[i].split(',').map(Number);
      if (en < 900) await bas(x, Y - 60); else await cek(await cam(), [x, Y - 60], { adim: 12 }); await page.waitForTimeout(620); if (!k) await an('icinde-' + ad); await page.waitForTimeout(120);
    }
    await bekle((s) => s.bulunan.includes(ad), 9000); await an('bulundu-' + ad, 200); await page.waitForTimeout(1150); await an('firlar-' + ad); await page.waitForTimeout(900); await an('dost-' + ad);
  }
  await page.waitForTimeout(2600); await an('final'); await son();
};
