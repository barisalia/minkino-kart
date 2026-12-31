/** Premium sayfasının ve kutlamanın karakterleri (Astra, S2-premium; zemini şeffaf). */
import { h } from '../ui/dom';

const RESIM = import.meta.glob<string>('../../assets/uygulama/premium/*.webp', { eager: true, query: '?url', import: 'default' });
const resim = (ad: string) => RESIM[`../../assets/uygulama/premium/${ad}.webp`];
/** Kilit ekranının çizimleri (kilit-ekrani.ts) */
export const premiumResmi = (ad: string): string => resim(ad) ?? '';

/** El sallayan Kino ve Mino: Premium sayfası */
export const KAHRAMAN = resim('kino-mino');

/** Kutlamadaki toplu fotoğraf, arkadan öne: 1200 x 960'lık alanda orta x, ayak y, boy ve zıplama gecikmesi (sn) */
const EKIP: readonly (readonly [string, number, number, number, number])[] = [
  ['zipzip', 180, 640, 500, 0.3],
  ['bulut', 600, 610, 560, 0.75],
  ['mila', 1020, 640, 505, 0.5],
  ['kino', 300, 945, 560, 0],
  ['mino', 905, 945, 545, 0.2],
  ['lokum', 605, 950, 420, 0.95],
];

/** Bütün ekip: herkes sırayla zıplar (yerde 0, havada 1. kare). Kareler çözülünce başlar, ilk zıplamada göz kırpmaz. */
export function ekipFotografi(): HTMLElement {
  const kareler: HTMLImageElement[] = [];
  const kare = (ad: string, i: number) => {
    const im = h(`img.kt-kare-${i}`, { src: resim(`${ad}-${i}`) ?? '', alt: '', draggable: 'false' }) as HTMLImageElement;
    kareler.push(im);
    return im;
  };
  const el = h(
    'div.kt-ekip',
    { 'aria-hidden': 'true' },
    ...EKIP.map(([ad, x, y, boy, gec]) =>
      h(
        'div.kt-kisi',
        { style: `left:${(x / 12).toFixed(2)}%;bottom:${((960 - y) / 9.6).toFixed(2)}%;height:${(boy / 9.6).toFixed(2)}%;--gec:${gec}s` },
        kare(ad, 0),
        kare(ad, 1),
      ),
    ),
  );
  void Promise.all(kareler.map((im) => im.decode().catch(() => undefined))).then(() => el.classList.add('hazir'));
  return el;
}
