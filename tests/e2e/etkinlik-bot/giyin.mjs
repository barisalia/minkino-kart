/** Kafam Nerede?: tablette çeker, telefonda dokunur, küçük tablette sondan başlar. MAYMUN=1: rastgele yere rastgele çeker. */
import { el } from './tatli-ortak.mjs';
const X = { kino: 640, zipzip: 1385, lokum: 2075 }, SON = { kino: 4, zipzip: 2, lokum: 2 };
export default async (page, y) => {
  const { d, bekle, an, bas, cek, son, en } = el(page, y); await page.waitForTimeout(500); await an('dert'); await bekle((s) => s.mesgul === '');
  if (process.env.MAYMUN) { const t = Date.now(); while (Date.now() - t < 90000 && (await d()).oyun !== 'bitti') { const p = () => [350 + Math.random() * 2000, 450 + Math.random() * 950]; if (Math.random() < .5) await bas(...p()); else await cek(p(), p(), { adim: 4, ara: 15 }); await page.waitForTimeout(120); } await son(); return; }
  const yap = async (k, i) => {
    const yon = k === 'lokum' ? -1 : 1, y0 = k === 'lokum' ? 900 : 950; if (en < 900 || i > 1) await bas(X[k], y0); else await cek([X[k], y0], [X[k], y0 + yon * 230], { orta: i ? undefined : k + '-cekiyor' });
    for (let j = 0; j < 4; j++) await an(`${k}${i}`, j ? 260 : 120); await bekle((s) => +s[k] > i && !s.mesgul.includes(k)); await an(`${k}${i}-son`);
  };
  if (en < 900) { await cek([X.kino, 900], [X.kino, 950], { adim: 3 }); await page.waitForTimeout(300); await cek([X.zipzip, 1100], [X.zipzip, 700], { adim: 5 }); await an('ters', 200); }
  for (const k of en > 1000 && en < 1100 ? ['lokum', 'zipzip', 'kino'] : ['kino', 'zipzip', 'lokum']) for (let i = +(await d())[k]; i < SON[k]; i++) await yap(k, i);
  await an('hop', 300); await an('hop', 300); await son();
};
