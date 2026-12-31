/** Salla Salla!: tablette çekip bırakarak, telefonda dokunarak. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y); await bos(); await an('bas', 300);
  for (let a = 0; a < 3; a++) { for (let k = 0; k < 14 && +(await d()).asama === a; k++) { await bekle((s) => s.mesgul === '0'); const q = +(await d()).aci, x = 1400 + Math.sin(q) * 560, yy = 452 + Math.cos(q) * 560; if (+(await d()).asama !== a) break; if (en < 900 || k % 3 === 2) await bas(600, 1150); else await cek([x, yy], a ? [650, 760] : [1130, 950], { adim: 10, dur: 120, orta: 'cek' + a }); await an('asama' + a, 500); await page.waitForTimeout(900); } await an('gecti' + a, 100); }
  await an('takla', 700); await son();
};
