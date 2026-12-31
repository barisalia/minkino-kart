/** Kar Topu: önce küçük topla dener (ezilir), sonra topu büyütür; ikinci topla eşyaları ve Bulut'u toplar, sonunda ayaklarına dokunur. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, bos, son } = el(page, y), yer = async () => (await d()).top.split(',').map(Number);
  const gez = async (l, ad, dur) => { await page.mouse.move(...await y.nokta(...await yer())); await page.mouse.down(); for (const [i, p] of l.entries()) { await page.mouse.move(...await y.nokta(...p), { steps: 6 }); for (let k = 0; k < 60; k++) { const [a, b] = await yer(); if ((await d()).mesgul === '1' || Math.hypot(a - p[0], b - p[1]) < 130) break; await page.waitForTimeout(60); } await an(ad + i); if (dur && await dur()) break; } await page.mouse.up(); };
  await page.waitForTimeout(500); await an('dert'); await bos();
  if (process.env.MAYMUN) { for (let k = 0; k < 90 && !await y.bitti?.(); k++) { const p = () => [300 + Math.random() * 2100, 900 + Math.random() * 500], a = await y.nokta(...p()); await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...await y.nokta(...p()), { steps: 3 }); await page.waitForTimeout(400); await page.mouse.up(); await page.waitForTimeout(150); const s = await d(); if (k % 10 === 0) await an('maymun' + k); if (s.oyun === 'cek' && s.mesgul === '0') await bas(1130, 1200); if (s.oyun === 'bitti') break; } await y.bekleBit(); return; }
  await gez([[1500, 1300]], 'kucuk'); await bekle((s) => s.mesgul === '1', 5000); await an('ezer', 560); await an('ezer', 200); await bos();
  await gez([[1000, 1150], [1550, 1300]], 'az', async () => +(await d()).r >= 118); await bekle((s) => s.mesgul === '1', 5000); await an('devril', 1300); await an('devril', 700); await an('devril', 700); await bos();
  await gez([[1000, 1150], [1900, 1300], [1000, 1300], [1900, 1150], [1200, 1300]], 'orta', async () => +(await d()).r >= 170); await an('biner', 500); await an('biner', 500);
  await bekle((s) => s.tur === '1' && s.mesgul === '0', 20000); await an('tur2');
  await gez([[1620, 1320], [1690, 1080], [1340, 1070], [960, 1100], [1400, 1260], [2090, 1200], [2430, 1090], [2380, 1330]], 'topla'); for (let i = 0; i < 5; i++) await an('yigilir', 420);
  await bekle((s) => s.oyun === 'cek' && s.mesgul === '0', 20000); await an('ayaklar', 300); await bas(1430, 1180); for (let i = 0; i < 6; i++) await an('cikar', 380); await son();
};
