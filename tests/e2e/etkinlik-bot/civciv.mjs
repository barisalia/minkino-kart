/** Civcivler Kaçtı: civcivlerin çevresine ip çeker. İlk turda önce boş halka, sonra ucu açık halka; ikinci turda önce kurbağayı da alır. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, bos, son } = el(page, y), liste = (q) => q.split(';').filter(Boolean).map((v) => v.split(',').map(Number));
  const halka = async (cx, cy, rx, ry, ad, tam = .92) => { const n = 14, p = (i) => { const a = -1.6 + i / n * Math.PI * 2 * tam; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }; await page.mouse.move(...await y.nokta(...p(0))); await page.mouse.down(); for (let i = 1; i <= n; i++) { await page.mouse.move(...await y.nokta(...p(i))); await page.waitForTimeout(28); } if (ad) await an(ad); await page.mouse.up(); };
  await page.waitForTimeout(400); await an('dert'); await bos(); await an('el', 1300);
  if (process.env.MAYMUN) { const son0 = Date.now() + 110000; for (let k = 0; Date.now() < son0; k++) { const s = await d(); if (s.oyun === 'bitti') break; if (s.mesgul === '1') { await page.waitForTimeout(300); continue; } const r = () => Math.random(); await halka(1100 + r() * 1200, 950 + r() * 400, 150 + r() * 550, 130 + r() * 320, k % 6 ? '' : 'maymun' + k, .4 + r() * .8); await page.waitForTimeout(200); } await y.bekleBit(); return; }
  await halka(2350, 1000, 130, 110, 'bosHalka'); await an('bos', 350); await bos(); await bas(1450, 970); await page.waitForTimeout(300);
  await halka(1640, 1130, 430, 380, 'ip', .72); await an('kucak', 420); await an('kosar', 450); await an('yuva', 600); await an('sevinc', 700);
  await bekle((s) => s.tur === '1' && s.mesgul === '0', 20000); await an('tur1');
  await halka(1720, 1060, 420, 260, 'kurbagali'); for (let i = 0; i < 7; i++) await an('kurbaga', 420); await bos();
  for (let k = 0; k < 40; k++) { const s = await d(); if (s.tur !== '1') break; if (s.mesgul === '1') { await page.waitForTimeout(250); continue; } const [a, b] = liste(s.civ)[0]; await halka(a, b - 100, 160, 165, 'tek' + k); await page.waitForTimeout(300); }
  await bekle((s) => s.tur === '2' && s.mesgul === '0', 20000); await an('tur2'); { const [a, b] = liste((await d()).civ)[0]; await halka(a, b - 90, 260, 190, 'gezen'); } await page.waitForTimeout(1200); await bos();
  await halka(2150, 1030, 260, 350, 'zip'); for (let i = 0; i < 12; i++) await an('zipGirer', 420); await son();
};
