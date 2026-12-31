import { golgeOrani, type YasKumesi } from '../deney-mantik';
import type { Kutu, Nokta } from './kurallar';

// Perde önden, masa yandan gösterilir. Derinliği değiştiren ray ve perdeye
// paralel hareketler ayrı. Perde z=0, oyuncak z=1, ışık z=4…2.
export const RAY = { uzak: 1460, yakin: 1182, y: 822 } as const;
export const GL_PERDE: Kutu = { x: 498, y: 166, w: 418, h: 556 };
export const GL_TAVSAN: Kutu = { x: 902, y: 637, w: 122, h: 211 };
export const sinir = (n: number, alt: number, ust: number) => Math.min(ust, Math.max(alt, n));
export const feneriX = (t: number) => RAY.uzak + (RAY.yakin - RAY.uzak) * t;
export const fenerinT = (x: number) => sinir((x - RAY.uzak) / (RAY.yakin - RAY.uzak), 0, 1);
export const golgeBoyu = (t: number) => 162 * golgeOrani(t);
export type Duzen = { t: number; isikY: number; oyuncak: Nokta };
export const duzen = (t: number, x = 0, y = 0, isikY = 0): Duzen => ({ t, isikY, oyuncak: { x, y } });
export function izdusum({ t, oyuncak, isikY }: Duzen) {
  const oran = golgeOrani(t);
  const h = golgeBoyu(t), w = h * 410 / 710;
  const x = 707 + oyuncak.x * oran;
  // Işık yukarı kalkınca gölge aşağı iner. Aşan alanı perde gerçekten keser.
  const y = 453 + oyuncak.y * oran - isikY * (oran - 1);
  return { x, y, w, h };
}
export function yakinlik(a: Duzen, b: Duzen, yas: YasKumesi) {
  const p = izdusum(a), q = izdusum(b);
  const pay = yas === 'minik' ? 37 : yas === 'dort' ? 28 : 20;
  const boy = Math.abs(p.h - q.h) / pay;
  const yer = Math.hypot(p.x - q.x, p.y - q.y) / (pay * 1.3);
  return { boy, yer, uydu: boy <= 1 && yer <= 1 };
}
// İlk iki hedef tek eksenli. Sonra iki nesne beraber kullanılabilir.
// Son büyük gölgede fener yükselir, ortadaki tavşan aşağıya taşımadan gölge iner.
const kucuk = [duzen(1), duzen(0), duzen(0, -43, -54)];
const orta = [...kucuk, duzen(.96, 40), duzen(.5, -38, -44)];
export const hedefler: Record<YasKumesi, readonly Duzen[]> = {
  minik: kucuk,
  dort: orta,
  bes: [...orta, duzen(.94, 0, 0, -86), duzen(.68, 38, -53)],
};
