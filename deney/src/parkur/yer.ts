// Deneyler · Top Parkuru, Oyun Odası: Kino ile Ceren'in masanın arkasındaki yeri (26 Aralık). Boş yuva çizgisi Kino'nun ağzından
// geçiyor, Ceren yuvanın arkasında kalıyordu. İkisi yalnız düzeneğin, yuvaların ve panonun boş bıraktığı duvar parçasına oturur;
// boyları da o boşluğa göre seçilir (ikisi hep aynı ölçekte). Ölçüler fon pikseli.
import type { Kutu } from './motor';

export const KINO_KUTU: Kutu = { x: 360, y: 70, w: 520, h: 420 };
export const CEREN_KUTU: Kutu = { x: 1250, y: 30, w: 420, h: 460 };
/** Patilerin durduğu çizgi: masanın arka kenarı. */
export const TABAN_Y = 490;
/** Çizim kutusunun iki yanındaki boş pay (bekleme pozlarının görünen eni kutunun %76'sı) ve tepedeki pay. */
const YAN = 0.12, TEPE = 0.045, ARA = 12;
export type OdaYeri = { s: number; k: number; c: number };

/** Verilen yükseklikte (masadan yukarı h) hiçbir engele değmeyen yatay aralıklar. */
function bosluklar(engeller: readonly Kutu[], sol: number, sag: number, h: number): [number, number][] {
  const dolu = engeller.filter((e) => e.y < TABAN_Y - 2 && e.y + e.h > TABAN_Y - h).map((e) => [e.x, e.x + e.w]).sort((a, b) => a[0] - b[0]);
  const l: [number, number][] = [];
  let x = sol;
  for (const [a, b] of dolu) { if (a > x) l.push([x, Math.min(a, sag)]); x = Math.max(x, b); }
  if (x < sag) l.push([x, sag]);
  return l.filter(([a, b]) => b > a);
}

/** Bu ölçekte ikisinin de hiçbir şeye değmediği yer; Ceren hep Kino'nun sağında. Yoksa null. */
export function odaYeri(engeller: readonly Kutu[], sol: number, sag: number, s: number): OdaYeri | null {
  const pay = 1 - 2 * YAN, kw = KINO_KUTU.w * s * pay, cw = CEREN_KUTU.w * s * pay;
  const K = bosluklar(engeller, sol, sag, KINO_KUTU.h * s * (1 - TEPE)), C = bosluklar(engeller, sol, sag, CEREN_KUTU.h * s * (1 - TEPE));
  const kutuya = (x: number, w: number) => x - w * s * YAN;
  for (const [c0, c1] of [...C].reverse()) {
    if (c1 - c0 < cw) continue;
    for (const [k0, k1] of [...K].reverse()) {
      if (k0 > c1) continue;
      // Aynı boşluktalarsa artan yer üçe bölünür; ayrı boşluktalarsa her biri kendi boşluğunun ortasında durur.
      const ortak = k1 > c0;
      if (ortak) {
        const a = Math.max(k0, Math.min(k0, c0)), artan = Math.max(k1, c1) - a - kw - cw;
        if (artan < ARA) continue;
        const p = Math.max(0, (artan - ARA) / 3), kx = a + p, cx = Math.max(c0, kx + kw + ARA + p);
        if (kx + kw <= k1 + 0.5 && cx + cw <= c1 + 0.5) return { s, k: kutuya(kx, KINO_KUTU.w), c: kutuya(cx, CEREN_KUTU.w) };
      } else if (k1 - k0 >= kw) return { s, k: kutuya((k0 + k1 - kw) / 2, KINO_KUTU.w), c: kutuya((c0 + c1 - cw) / 2, CEREN_KUTU.w) };
    }
  }
  return null;
}

/** Sığan en büyük ölçek (enBuyuk'ten başlar, enKucuk'ün altına inmez). */
export function enBuyukOdaYeri(engeller: readonly Kutu[], sol: number, sag: number, enBuyuk: number, enKucuk = 0.3): OdaYeri | null {
  for (let s = enBuyuk; s >= enKucuk; s -= 0.01) { const y = odaYeri(engeller, sol, sag, s); if (y) return y; }
  return null;
}
