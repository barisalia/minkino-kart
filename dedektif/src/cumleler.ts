/**
 * Dedektif Mino'nun seslendirilen cümleleri. Yalnız metin: buraya çizim, sahne ya da mantik.ts ithal edilmez. Bu listeyi her
 * sayfadaki ortak ses katmanı (src/audio/cumleler.ts) okur; mantik.ts'ten okuyunca 216 dedektif çizimi bütün sayfalara giriyordu.
 */
import D from '../../content/dedektif.json';

const topla = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(topla) : v && typeof v === 'object' ? Object.values(v).flatMap(topla) : []);
/**
 * Anlatıcı sesiyle seslendirilen cümleler: Mino, kart hayvanları, Pamuk, Vakvak Anne, Fındık (tonlu çalınır); Kino'nunkiler
 * yedek olarak da. Vaka 3'ün 'balon' sözleri (kuş, tavşan, kirpi, baykuş) yalnız balonda yazar: seslendirilmez.
 */
export function dedektifCumleleri(): string[] {
  const v2 = D.vaka2;
  const v3 = D.vaka3;
  return [...new Set([...topla(D.mino), ...topla(D.kart), ...topla(D.pamuk), ...topla(v2.mino), ...topla(v2.ordek), ...topla(v2.konuk), ...topla(v3.mino), ...topla(v3.findik)])];
}
/** Mino'nun kendi sesiyle seslendirilecek cümleler (Vaka 1 ve Vaka 2; Vaka 3 şimdilik anlatıcı sesinde) */
export function dedektifMinoCumleleri(): string[] {
  return [...new Set([...topla(D.mino), ...topla(D.vaka2.mino)])];
}
/** Kino'nun kendi sesiyle seslendirilecek cümleler (üç vaka) */
export function dedektifKinoCumleleri(): string[] {
  return [...new Set([...topla(D.kino), ...topla(D.vaka2.kino), ...topla(D.vaka3.kino)])];
}
