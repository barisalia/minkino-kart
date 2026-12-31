// Minik Doktor · poz hizası: aynı kişinin ayrı sayfalarda çizilmiş pozları birbirinden biraz büyük, küçük ya da kaymış. Poz değişince baş
// ve gövde yer değiştirip "zıplıyordu" (14 Aralık, reklam çekimi). Her poz ana poza ölçülerek oturtulur; çizim dosyalarına dokunulmaz.
import type { Kutu, Nokta } from '../vaka/veri';

export interface Hiza { tuval: readonly [number, number]; olcek: number; x: number; y: number }
const MASA = [1000, 940] as const, YUZ = [640, 460] as const, YAKIN = [2048, 1152] as const, KINO = [640, 620] as const, ODA = [420, 460] as const, SERBEST = [700, 620] as const;
const h = (tuval: readonly [number, number], olcek: number, x: number, y: number): Hiza => ({ tuval, olcek, x, y });
/** Ana poza göre ölçek ve kayma (tuval pikseli, sol üst köşeden). Ad iki vakada birden geçiyorsa başına klasör yazılır. */
export const KARE_HIZASI: Readonly<Record<string, Hiza>> = {
  // Zıpzıp: yakın plandaki yüz (ana poz endişe) ve masadaki bekleme kareleri (ana poz üzgün)
  'zipzip-yakin-gozkisik': h(YUZ, 1.022, -10, -15), 'zipzip-yakin-oh': h(YUZ, 1.03, -15, -20), 'zipzip-yakin-gulme': h(YUZ, 1.038, -10, -23),
  'zipzip-yakin-merak': h(YUZ, 1.05, -23, -34), 'zipzip-yakin-utangac': h(YUZ, 1.062, -29, -40),
  'zipzip-bekle-bak': h(MASA, 1.028, -18, -4), 'zipzip-bekle-of': h(MASA, 1.024, -18, -6),
  // Kino: masada (ana poz gösteriyor); karşılama ve "yaşasın" onda bir küçük çizilmişti
  'kino-karsila-0': h(KINO, 1.104, -56, 0), 'kino-karsila-1': h(KINO, 1.104, -48, 0), 'kino-yasasin-0': h(KINO, 1.104, -24, -4), 'kino-yasasin-1': h(KINO, 1.096, -20, -4),
  'kino-ups': h(KINO, 1.044, -8, 4), 'kino-kahkaha': h(KINO, 1.044, -12, 8),
  // Mila: yakın plan (ana poz bakış) ve masa
  'mila-yakin-ayna': h(YAKIN, 1.046, -33, 27), 'mila-yakin-gidik': h(YAKIN, 0.93, 72, 26), 'mila-yakin-iyy': h(YAKIN, 1.054, -52, 15), 'mila-yakin-kikir': h(YAKIN, 0.98, 18, 15),
  'mila-yakin-kirp': h(YAKIN, 0.98, 18, 15), 'mila-yakin-mor': h(YAKIN, 1.04, -39, 21), 'mila-yakin-saskin': h(YAKIN, 0.93, 56, 17), 'mila-yakin-sikik': h(YAKIN, 1.04, -39, 15),
  'mila-yakin-pati-0': h(YAKIN, 1.03, -74, -3), 'mila-yakin-pati-1': h(YAKIN, 1.026, 24, -2),
  'mila-boyali-1': h(MASA, 1.032, -16, -28), 'mila-sevinc-0': h(MASA, 1.06, -34, -50), 'mila-sevinc-1': h(MASA, 1.06, -24, -50),
  // Mino: çıngırak yakın planı (ana poz üzgün) ve diş vakasının masası
  'cingirak/mino-yakin-dans-1': h(YAKIN, 1.02, -30, -3), 'cingirak/mino-yakin-dans-3': h(YAKIN, 1.034, -36, -6), 'cingirak/mino-yakin-dinle': h(YAKIN, 1.026, -21, -15),
  'cingirak/mino-yakin-ezik': h(YAKIN, 1.02, -18, -6), 'cingirak/mino-yakin-gulen': h(YAKIN, 1.034, -27, 0), 'cingirak/mino-yakin-havada': h(YAKIN, 1.03, -30, 0),
  'cingirak/mino-yakin-merak': h(YAKIN, 1.016, -18, -13), 'cingirak/mino-yakin-oh': h(YAKIN, 1.02, -18, -12), 'cingirak/mino-yakin-sasir': h(YAKIN, 1.042, -36, -18),
  'cingirak/mino-yakin-yakala': h(YAKIN, 1.014, -15, 0),
  'dis/mino-sevinc-0': h(MASA, 1.032, -16, -24), 'dis/mino-sevinc-1': h(MASA, 1.032, -16, -24), 'dis/mino-son-firca': h(MASA, 1.04, -22, -30), 'dis/mino-son-kurabiye': h(MASA, 1.032, -28, -24), 'dis/mino-son-uzat': h(MASA, 1.032, -20, -24),
  // Pamuk: yakın plan (ana poz üzgün) ve masa
  'pamuk-yakin-gulen': h(YAKIN, 1.022, -18, -6), 'pamuk-yakin-hap-0': h(YAKIN, 1.014, -12, -3), 'pamuk-yakin-hapsu': h(YAKIN, 1.06, -51, -18), 'pamuk-yakin-kasin-0': h(YAKIN, 1.054, -63, -6),
  'pamuk-yakin-kasin-1': h(YAKIN, 1.062, -36, -9), 'pamuk-yakin-kikir': h(YAKIN, 1.014, -12, -15), 'pamuk-yakin-mirr': h(YAKIN, 1.014, -12, -15),
  'pamuk-yakin-rahat': h(YAKIN, 1.01, -9, -6), 'pamuk-yakin-sikik': h(YAKIN, 1.02, -18, -6), 'pamuk-yakin-sisik': h(YAKIN, 1.05, -42, -15),
  'pamuk-uzgun-1': h(MASA, 0.94, 23, 52), 'pamuk-uzgun-kirp': h(MASA, 0.94, 23, 52), 'pamuk-sevinc-0': h(MASA, 1.04, -20, -34), 'pamuk-sevinc-1': h(MASA, 1.04, -16, -34),
  // Kuzu: masada soluk alırken
  'kuzu-masa-uzgun-1': h(MASA, 0.984, 16, 15),
  // Bekleme odası: otururken patiler koltukta kaymaz (ana poz bekle-0)
  'mila-bekle-1': h(ODA, 1, 12, 2), 'mila-bekle-2': h(ODA, 1, 14, 2), 'pamuk-bekle-4': h(ODA, 1, 20, 0), 'zipzip-bekle-4': h(ODA, 1, 14, 0), 'mino-cingirak-bekle-3': h(ODA, 1, -12, 4),
  // Serbest muayene: hasta masada aynı yere basar (ana poz bekle-0; uzun çizilmiş gövdeler biraz küçülür)
  'sb-pamuk-kalp': h(SERBEST, 0.93, 27, -9), 'sb-pamuk-mutlu': h(SERBEST, 0.93, 23, -7), 'sb-pamuk-ruzgar': h(SERBEST, 0.965, 18, -9), 'sb-polly-ac': h(SERBEST, 0.96, 14, -9),
  'sb-polly-mutlu': h(SERBEST, 0.965, 12, -5), 'sb-mino-ruzgar': h(SERBEST, 0.975, 9, -8), 'sb-zipzip-serin': h(SERBEST, 0.975, 8, -2), 'sb-mila-gidik': h(SERBEST, 1, -21, 0),
};
const bul = (ad: string, klasor?: string): Hiza | undefined => (klasor ? KARE_HIZASI[`${klasor}/${ad}`] : undefined) ?? KARE_HIZASI[ad];
/** Kareyi (ya da gölgesini) ana pozun yerine oturtur. */
export function kareyiHizala(r: HTMLElement, ad: string, klasor?: string): void {
  const z = bul(ad, klasor); if (!z) return;
  r.style.transformOrigin = '0 0';
  r.style.translate = `${((z.x / z.tuval[0]) * 100).toFixed(3)}% ${((z.y / z.tuval[1]) * 100).toFixed(3)}%`;
  r.style.scale = String(z.olcek);
}
/** Pozun üstündeki bir noktanın (göğüsteki yıldız) hizalanmış yeri; `kutu` pozun sahnedeki boyu. */
export function hizaliNokta(ad: string, p: Nokta, kutu: Pick<Kutu, 'g' | 'y'>, klasor?: string): Nokta {
  const z = bul(ad, klasor); if (!z) return p;
  return { x: p.x * z.olcek + (z.x / z.tuval[0]) * kutu.g, y: p.y * z.olcek + (z.y / z.tuval[1]) * kutu.y };
}

/** Kapanıştaki son pozlar bu kadar sürer; arada gövde ayaklarının üstünde yaylanır. */
export const SON_POZ_MS = 900;
export const sonPozSirasi = (an: number, adet: number): number => Math.floor(Math.max(0, an) / SON_POZ_MS) % Math.max(1, adet);
/** Zıplamayı bitirir: hasta havadaysa önce yere iner (bir karede yere ışınlanmaz). */
export function zipladanIndir(e: HTMLElement, zipla: Animation | null | undefined, ms: number): void {
  if (!zipla) return;
  const bas = getComputedStyle(e).transform;
  zipla.cancel();
  e.animate([{ transform: bas }, { transform: 'none' }], { duration: ms, easing: 'ease-in' });
}
/** Poz değişirken küçük yaylanma: değişim sert düşmez (ayaklar yerinde kalır). */
export function yaylan(e: HTMLElement, ms: number): void {
  e.style.transformOrigin = '50% 91%';
  e.animate([{ scale: '1.035 .94' }, { scale: '.985 1.025', offset: 0.45 }, { scale: '1 1' }], { duration: ms, easing: 'ease-out' });
}
