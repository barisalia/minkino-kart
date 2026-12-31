import type { Nokta } from './sahne';

// Tabağa yandan bakıyoruz: yukarıdan yuvarlak olan her şey bu oranda basık görünür.
export const BASIK = 0.32;
const sutYaricapi = { x: 169, y: 46 / BASIK };
/** Açılmış boyanın tabak düzlemindeki yarıçapı. */
export const girdapR = 56;

/** Sabun değince her boyanın kaçacağı yer: sabundan ve öbür boyalardan uzak, sütün içinde. */
export function boyaKacisi(damlalar: readonly Nokta[], sabun: Nokta): Nokta[] {
  const sx = sabun.x - 500, sy = (sabun.y - 435) / BASIK;
  const p = damlalar.map((d, i) => {
    const x = d.x - 500, y = (d.y - 435) / BASIK;
    const yon = Math.hypot(x - sx, y - sy) < 4 ? (i * 2 * Math.PI) / 3 : Math.atan2(y - sy, x - sx) + (i - 1) * 0.12;
    return { x: x + 26 * Math.cos(yon), y: y + 26 * Math.sin(yon) };
  });
  const ex = sutYaricapi.x - girdapR, ey = sutYaricapi.y - girdapR;
  for (let tur = 0; tur < 120; tur++) {
    for (const a of p) {
      const dx = a.x - sx, dy = a.y - sy, u = Math.hypot(dx, dy) || 1;
      const it = Math.max(0, girdapR + 14 - u) * 0.5;
      a.x += (dx / u) * it;
      a.y += (dy / u) * it;
    }
    for (let i = 0; i < p.length; i++)
      for (let j = i + 1; j < p.length; j++) {
        const dx = p[j].x - p[i].x, dy = p[j].y - p[i].y, u = Math.hypot(dx, dy) || 1;
        const it = Math.max(0, 2 * girdapR + 5 - u) * 0.5;
        p[i].x -= (dx / u) * it;
        p[i].y -= (dy / u) * it;
        p[j].x += (dx / u) * it;
        p[j].y += (dy / u) * it;
      }
    for (const a of p) {
      const u = Math.hypot(a.x / ex, a.y / ey);
      if (u > 1) {
        a.x /= u;
        a.y /= u;
      }
    }
  }
  return p.map((a) => ({ x: 500 + a.x, y: 435 + a.y * BASIK }));
}
