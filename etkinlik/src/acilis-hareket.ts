import type { Sayfa } from './sahne';

/** Saniyede 12 çizim. */
const KARE = 1000 / 12;
export interface AcilisHareketi {
  /** Kareler `ad`-0, `ad`-1 …; adet tane, hepsi aynı kutuda. */
  ad: string; adet: number;
  /** Aynı kareyi gösteren yerler. duran: o sırada saklanan duran çizim, ana: içine konduğu öğe, (x, y): kutunun alt ortası. */
  yerler: { duran: HTMLElement; ana: HTMLElement; x: number; y: number; z?: number; olc?: number; ek?: Partial<CSSStyleDeclaration> }[];
  /** Kaç kare boyu tutulacağı (yazılmayan bir kare durur). */
  tut?: Record<number, number>;
  /** O kare gelince çalışır: ses, küçük tepki. */
  is?: (kare: number) => void;
}
/**
 * Oyunun başındaki kısa hareket, bir kez oynar: çocuk dokununca o anda durur, duran çizim geri gelir.
 * Oyunu bekletmez; kareler çözülmeden de başlamaz.
 */
export async function acilisHareketi(s: Sayfa, h: AcilisHareketi): Promise<void> {
  if (s.dokundu) return;
  const l = Array.from({ length: h.adet }, (_, i) => s.resim(`${h.ad}-${i}`)), [w, b] = s.olcu(h.ad + '-0');
  const tuval = h.yerler.map(({ ana, x, y, z, olc = 1, ek }) => {
    const c = document.createElement('canvas'), o = Math.min(1, s.oran * devicePixelRatio * olc); c.width = Math.round(w * o); c.height = Math.round(b * o);
    Object.assign(c.style, { position: 'absolute', maxWidth: 'none', pointerEvents: 'none', width: w * olc + 'px', height: b * olc + 'px', left: x - w * olc / 2 + 'px', top: y - b * olc + 'px', visibility: 'hidden', zIndex: z === undefined ? '' : String(z), ...ek }); ana.append(c); return c;
  });
  let bitti = false;
  const ciz = (i: number): void => tuval.forEach((c) => { const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, c.width, c.height); g.drawImage(l[i], 0, 0, c.width, c.height); });
  const goster = (v: boolean): void => { tuval.forEach((c) => { c.style.visibility = v ? 'visible' : 'hidden'; }); h.yerler.forEach((y) => { y.duran.style.visibility = v ? 'hidden' : 'visible'; }); };
  const kapat = (): void => { if (bitti) return; bitti = true; s.el.removeEventListener('pointerdown', kapat, true); goster(false); tuval.forEach((c) => c.remove()); s.sahne.dataset.acilis = 'bitti'; };
  s.el.addEventListener('pointerdown', kapat, true);
  await Promise.all(l.map((r) => s.coz(r)));
  const sira = l.flatMap((_, i) => Array<number>(h.tut?.[i] ?? 1).fill(i));
  if (bitti || !s.yasiyor) return;
  ciz(0); goster(true); let son = -1; const t0 = performance.now(); s.sahne.dataset.acilis = 'oynar';
  const adim = (t: number): void => {
    if (bitti || !s.yasiyor) return;
    const j = Math.max(0, Math.floor((t - t0) / KARE)); if (j >= sira.length) { kapat(); return; }
    if (sira[j] !== son) { for (let q = son + 1; q <= sira[j]; q++) h.is?.(q); son = sira[j]; ciz(son); }
    requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
}
