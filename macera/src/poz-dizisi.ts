import { TEST_MODU } from '../../src/ui/dom';
import { AZ_HAREKET } from './oyuncu';

const dosyalar = import.meta.glob<string>('../../assets/macera/m61/*.webp', { eager: true, query: '?url', import: 'default' });
const hazir = new Map<string, HTMLImageElement[]>();
const oynayan = new WeakMap<HTMLImageElement, number>();

export function diziHazirla(ad: string) {
  if (TEST_MODU || AZ_HAREKET || hazir.has(ad)) return;
  const kareler = Object.keys(dosyalar).filter(k => k.includes('/' + ad + '-')).map((_, i) => {
    const img = new Image();
    img.src = dosyalar[`../../assets/macera/m61/${ad}-${i}.webp`];
    return img;
  });
  hazir.set(ad, kareler);
  return Promise.all(kareler.map(k => k.decode().catch(() => undefined)));
}

export function diziKes(img: HTMLImageElement) {
  const raf = oynayan.get(img);
  if (raf !== undefined) cancelAnimationFrame(raf);
  oynayan.delete(img);
}

/** Son çizim, sahne başka bir poz isteyene kadar kalır. Gecikmede kare atlama. */
export function diziOynat(img: HTMLImageElement, ad: string, aralik: number | readonly number[] = 100, poz?: (i: number) => void) {
  diziKes(img);
  const kareler = hazir.get(ad);
  if (!kareler?.length || !kareler.every(k => k.complete && k.naturalWidth)) return false;
  let i = 0;
  let hedef = performance.now();
  function goster(t: number) {
    if (!img.isConnected) return diziKes(img);
    if (t >= hedef - 1) {
      img.src = kareler![i].src;
      poz?.(i);
      const ms = typeof aralik === 'number' ? aralik : aralik[i];
      hedef = Math.max(hedef + ms, t + ms * .8);
      if (++i === kareler!.length) return diziKes(img);
    }
    oynayan.set(img, requestAnimationFrame(goster));
  }
  goster(hedef);
  return true;
}
