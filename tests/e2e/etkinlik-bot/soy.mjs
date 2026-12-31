/** Kabuğunu Soy: muz (içi Kino'ya, kabuk önce Kino'ya sonra Bulut'a), mısır (ikisi Bulut'a), dev muz. Telefonda yalnız dokunarak. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y), tel = en < 900, I = [1110, 1150], K = [1530, 1230], KINO = [600, 800], BULUT = [2110, 800]; await bos(); await an('bas', 300);
  for (const ne of ['muz', 'misir', 'dev']) {
    for (let i = 0; i < 3; i++) { await bekle((s) => s.ne === ne && s.hal === String(i) && s.mesgul === '0'); if (tel) await bas(1360, 900); else await cek([1360, 760], [1400, 1020], { orta: i === 1 ? ne + '-cek' : undefined }); await bekle((s) => s.hal === String(i + 1)); await an(ne + i, 200); }
    if (ne === 'dev') break; await bekle((s) => s.kalan === 'ic+kabuk' && s.mesgul === '0'); await an(ne + '-ayri', 150);
    if (tel) { await bas(...I); await bekle((s) => s.kalan === 'kabuk' && s.mesgul === '0'); await bas(...K); continue; }
    await cek(I, ne === 'muz' ? KINO : BULUT, { orta: ne + '-goturur' }); await an(ne + '-yer', 500); await bekle((s) => s.kalan === 'kabuk' && s.mesgul === '0');
    if (ne === 'muz') { await cek(K, KINO); await an('kabuk-kino', 1300); await bos(); if (!(await d()).kalan.includes('kabuk')) throw new Error('Kino kabuğu yuttu'); } await cek(K, BULUT); await an(ne + '-kabuk', 900);
  }
  await son();
};
