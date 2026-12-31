/** Elma Yolu: taşın yanından yuvaya kadar tünel kazar. İlk turda önce taşa doğru kazıp sektirir. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, cek, bos, son } = el(page, y); await page.waitForTimeout(500); await an('dert'); await bos(); await an('cukur', 300);
  // MAYMUN=1: toprağı rastgele karalar, sonra elmadan yuvaya düz kazar; oyun hiçbir yerde tıkanmamalı.
  if (process.env.MAYMUN) {
    const yuva = [[1720], [720, 1890], [1620]];
    for (const [n, l] of yuva.entries()) {
      await bekle((s) => s.tur === String(n) && s.mesgul === '0', 30000);
      for (let k = 0; k < 5; k++) { const r = () => [300 + Math.random() * 1900, 560 + Math.random() * 800]; await cek(r(), r(), { adim: 8 }); } await an('karalama' + n, 300);
      for (let k = 0; k < 24; k++) { const s = await d(); if (s.tur !== String(n) || s.mesgul === '1') break; const e = s.elma.split(';').map((q) => q.split(',').map(Number)), i = k % e.length, X = l.length > 1 ? l[(k >> 1) % 2] : l[0]; await cek(e[i], [(e[i][0] + X) / 2, Math.max(e[i][1] + 60, 1150)], { adim: 8 }); await cek([(e[i][0] + X) / 2, 1150], [X, 1240], { adim: 8 }); await page.waitForTimeout(700); if (k === 12) await an('uzun' + n); }
    }
    await son(); return;
  }
  // AYNIANDA=1: ikinci turda iki tünel birden açılır, elmalar neredeyse aynı anda varır; tur bir kez değişmeli.
  if (process.env.AYNIANDA) {
    await bekle((s) => s.tur === '0' && s.mesgul === '0', 20000); for (const [a, b] of [[[1020, 600], [1150, 1000]], [[1150, 1000], [1470, 1250]]]) await cek(a, b); await bekle((s) => s.tur === '1' && s.mesgul === '0', 30000);
    for (const [a, b] of [[[1985, 780], [1920, 1130]], [[810, 760], [760, 1130]], [[1720, 600], [1985, 780]], [[1020, 600], [810, 760]]]) await cek(a, b, { adim: 5, ara: 10 }); await an('ikisi', 700);
    await bekle((s) => s.tur === '2' && s.mesgul === '0', 30000); await an('tur2'); for (const [a, b] of [[[1060, 600], [1120, 960]], [[1120, 960], [1530, 1200]]]) await cek(a, b); await son(); return;
  }
  await cek([1020, 580], [1300, 830], { adim: 8 }); await page.waitForTimeout(500); await an('tas');
  const yol = [[[[1220, 800], [1150, 1040]], [[1150, 1040], [1330, 1180]], [[1330, 1180], [1470, 1250]]], [[[1020, 600], [810, 750]], [[810, 750], [760, 1130]], [[1720, 600], [1985, 770]], [[1985, 770], [1920, 1130]]], [[[1060, 600], [1120, 960]], [[1120, 960], [1380, 1160]], [[1380, 1160], [1530, 1200]]]];
  for (const [n, l] of yol.entries()) {
    await bekle((s) => s.tur === String(n) && s.mesgul === '0', 30000); await an('tur' + n, 200);
    for (const [i, [a, b]] of l.entries()) { await cek(a, b, { adim: 12, orta: n + 'kaz' + i }); await page.waitForTimeout(250); }
    await page.waitForTimeout(900); await an('yuvar' + n); await page.waitForTimeout(1100); await an('yer' + n);
  }
  await page.waitForTimeout(900); await an('bas'); await page.waitForTimeout(1300); await an('komsu'); await son();
};
