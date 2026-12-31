/** Kesik yol: çizilmiş kesik hattın (assets/sef/isaret/kat-cizgisi) tek çizgisi, yol boyunca eşit aralıkla dizilir. */
import hatResmi from '../../assets/sef/isaret/kat-cizgisi.webp';
import { ornekle, uzunluk } from './puan';
import type { Nokta } from './resimler';

export { hatResmi };
const NS = 'http://www.w3.org/2000/svg';
/** Resimdeki tek çizginin yeri: [x, y, en, boy] (resim 1200 × 60) */
const PARCA = [147, 16, 90, 28] as const;
const KIRP = PARCA.join(' ');

function cizgi(en: number): SVGSVGElement {
  const boy = (en * PARCA[3]) / PARCA[2];
  const s = document.createElementNS(NS, 'svg');
  const i = document.createElementNS(NS, 'image');
  for (const [k, v] of Object.entries({ viewBox: KIRP, x: -en / 2, y: -boy / 2, width: en, height: boy })) s.setAttribute(k, String(v));
  for (const [k, v] of Object.entries({ href: hatResmi, width: 1200, height: 60 })) i.setAttribute(k, String(v));
  s.append(i);
  return s;
}

/** Birimler yolun kendi ölçüsündedir: en çizginin boyu, ara iki çizginin merkez aralığı, bos başlangıç işaretinin altında boş kalan yarıçap. */
export function kesikYol(yol: Nokta[], en = 0.046, ara = 0.064, bos = 0): SVGGElement[] {
  const n = Math.max(1, Math.round(uzunluk(yol) / ara));
  const adim = uzunluk(yol) / n / 2;
  if (!adim) return [];
  const p = ornekle(yol, adim);
  const cikti: SVGGElement[] = [];
  for (let i = 1; i < 2 * n && i < p.length; i += 2) {
    if (Math.hypot(p[i][0] - yol[0][0], p[i][1] - yol[0][1]) < bos) continue;
    const a = p[i - 1];
    const b = p[Math.min(p.length - 1, i + 1)];
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', `translate(${p[i][0]} ${p[i][1]}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI})`);
    g.append(cizgi(en));
    cikti.push(g);
  }
  return cikti;
}
