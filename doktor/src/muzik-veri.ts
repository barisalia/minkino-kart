// Minik Doktor · müzik parça listesi ve düzey hesabı (saf; DOM yok). Çalma: doktor/src/muzik.ts.
export const PARCALAR = ['dr-oda', 'dr-muayene', 'dr-serbest', 'dr-iyilesti', 'dr-pano', 'dr-esya'] as const;
export type Parca = (typeof PARCALAR)[number];
export const DONGULER: readonly Parca[] = ['dr-oda', 'dr-muayene', 'dr-serbest'];
/** hedef RMS (dBFS): döngüler sözün çok altında, kısa kutlamalar duyulur ama sözü bastırmaz */
export const HEDEF_RMS = { dongu: -30, kisa: -22 } as const;
/** konuşma sırasında döngünün kısılma oranı */
export const KONUSMA_KISMA = 0.4;
/** ölçülmüş RMS'ten (dBFS) hedefe kazanç; aşırı yükseltme yok (en çok +12 dB) */
export const duzeyKazanci = (rmsDb: number, hedefDb: number): number => Math.min(4, 10 ** ((hedefDb - rmsDb) / 20));
export function rmsDb(kanallar: ArrayLike<number>[], bas = 0, son = kanallar[0]?.length ?? 0): number {
  let t = 0, n = 0;
  for (const k of kanallar) for (let i = bas; i < son; i += 4) { t += k[i] * k[i]; n++; }
  return n ? 10 * Math.log10(t / n || 1e-12) : -120;
}
