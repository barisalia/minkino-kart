/** Tünelden Kim Çıktı?: tablette treni iterek, telefonda dokunarak; sıra ekrana göre değişir. */
import { el } from './tatli-ortak.mjs';
export default async (page, y) => {
  const { d, bekle, an, bas, cek, bos, son, en } = el(page, y), X = { kino: 480, zipzip: 800, bulut: 1090 }; await bos(); await an('bas', 300);
  for (const k of en < 900 ? ['bulut', 'kino', 'zipzip'] : ['zipzip', 'bulut', 'kino']) {
    await bekle((s) => s.oyun === 'sec' && s.mesgul === '0'); await bas(X[k], 1200); await bekle((s) => s.yolcu === k && s.mesgul === '0'); await an(k + '-bindi', 200);
    if (en < 900) await bas(1900, 1150); else for (let i = 0; i < 6 && (await d()).mesgul === '0'; i++) await cek([1500, 1150], [2300, 1150], { adim: 10, ara: 25 });
    await bekle((s) => s.mesgul === '1'); await an(k + '-girer', 900); await an(k + '-tunelde', 1300); await bekle((s) => +s.tren > 5380, 15000); await an(k + '-cikti', 500); await bekle((s) => s.oldu.split('+').includes(k), 15000);
  }
  await son();
};
