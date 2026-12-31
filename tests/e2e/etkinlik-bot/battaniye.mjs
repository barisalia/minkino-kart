/** Kısa Battaniye: buruna, ayağa, boşluğa; yığın Arda'ya, minik Lokum'a. Telefonda yalnız dokunarak; küçük tablette önce yığın yere bırakılır. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { bekle, an, bas, cek, bos, son, en } = el(page, y), M = [1130, 770], Y = [2040, 1080]; await bos(); await an('bas', 300);
  if (en < 900) { await bas(...M); await an('burun', 700); await bos(); await bas(...M); await bos(); await bas(...Y); await an('dev', 700); await bekle((s) => s.arda === '1' && s.mesgul === '0'); await bas(...M); await bekle((s) => s.lokum === '1'); await son(); return; }
  await cek(M, [655, 780]); await an('burun', 500); await an('hapsu', 700); await bos(); await cek(M, [1580, 780]); await an('ayak', 700); await bos(); await an('sonra', 600);
  if (en < 1100) { await cek(Y, [1300, 1300]); await an('yerde', 500); await bekle((s) => s.acik === '1' && s.mesgul === '0'); await cek(M, [2100, 1120]); await bekle((s) => s.lokum === '1' && s.mesgul === '0'); await cek([1300, 1370], [1250, 800]); }
  else { await cek(Y, [1250, 800], { orta: 'yigin' }); await an('ortuyor', 600); await bekle((s) => s.arda === '1' && s.mesgul === '0'); await cek(M, [2100, 1120]); }
  await bekle((s) => s.oyun !== 'sec'); await son();
};
