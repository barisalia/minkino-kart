/**
 * iPad'in üst ve alt bandında (fon-tasma.ts) fonun kendi çizimiyle süren aralıklar (14 Aralık, ikinci tur).
 * Bant düz uzayınca yaprak, perde, pencere ve çiçek kontursuz renk bloklarına dönüyordu. Bu aralıklarda çizim kenardan
 * aynalanır, aradaki düz gökyüzü ya da duvar eskisi gibi uzar; böylece güneş ve ay ikilenmez.
 * x aralıkları fonun genişliğine göre yüzde; kat: çizimi dikeyde bu kadar uzatır (masa ayağı gibi kısa parçalar için).
 * duz: uzayan bantta bu aralık iki ucundaki renkle dolar (halının ya da kütüğün kontur çizgisi kenara değiyorsa koyu blok
 * olarak akıyordu).
 */
export type Ayna = { x: readonly (readonly [number, number])[]; kat?: number; duz?: readonly [number, number] };
export const FON_AYNASI: Readonly<Record<string, { ust?: Ayna; alt?: Ayna }>> = {
  'butun-yarim/kesme-tahtasi': { ust: { x: [[0, 100]] } },
  'buyuyen-fener/fener-sahnesi': { ust: { x: [[0, 14], [86, 100]] } },
  'es-kartlar/kis-penceresi': { alt: { x: [], duz: [26, 74] } },
  'esit-paylasim/cay-masasi': { ust: { x: [[0, 28]], kat: 2 } },
  'gol-konseri/gol': { ust: { x: [[0, 35], [78, 100]] }, alt: { x: [[0, 25], [75, 100]] } },
  'iki-kase/piknik-masasi': { ust: { x: [[0, 22], [78, 100]] }, alt: { x: [[4, 18], [82, 96]], kat: 1.5 } },
  'kelebek-kanadi/cicek-cayiri': { alt: { x: [[0, 100]] } },
  'kino-calgi/muzik-kosesi': { ust: { x: [[85, 100]] } },
  'matematik/manav-tezgahi': { ust: { x: [[0, 100]], kat: 4 } },
  'matematik/kule-masasi': { ust: { x: [[0, 78]] } },
  'kurabiye/babaanne-mutfagi': { ust: { x: [[72, 100]] } },
  'olcu/golet': { alt: { x: [[0, 100]], kat: 1.6 } },
  'pirpir/kiyi': { ust: { x: [[0, 42], [78, 100]], kat: 2.2 }, alt: { x: [[0, 30], [72, 100]] } },
  'pirpir/oda': { ust: { x: [[0, 100]], kat: 1.5 }, alt: { x: [], duz: [26, 74] } },
  'sakli-findik/agac-dibi': { ust: { x: [[0, 60]] }, alt: { x: [], duz: [24, 76] } },
  'sayi-treni/istasyon': { alt: { x: [[0, 22], [74, 100]], kat: 1.4 } },
  'surahi/mutfak-tezgahi': { ust: { x: [[0, 60]] }, alt: { x: [[0, 100]] } },
  'takim-cantasi/baba-atolyesi': { ust: { x: [[28, 72]] } },
  'matematik/tiyatro': { ust: { x: [[0, 12.5], [87.5, 100]], kat: 3.5 } },
  'yeni-sekiller/sekil-bahcesi': { ust: { x: [[78, 100]] } },
};

/** "/assets/matematik/surahi/mutfak-tezgahi.webp" → listedeki satır. */
export const aynasi = (adres: string) => {
  const m = /([^/]+\/[^/]+)\.webp(?:[?#].*)?$/.exec(adres);
  return m && adres.includes('/matematik/') ? FON_AYNASI[m[1]] : undefined;
};

/** Yalnız verilen aralıkları gösteren maske. */
export const maske = (x: Ayna['x']) =>
  'linear-gradient(to right, transparent 0' + x.map(([a, b]) => `, transparent ${a}%, #000 ${a}%, #000 ${b}%, transparent ${b}%`).join('') + ')';

/** Bandın içine aynalanmış çizimi koyar; aralık yoksa kaldırır. yon 'ust': fonun tepesi bandın alt kenarında başlar. */
export function aynaKur(bant: HTMLElement, adres: string | null, yon: 'ust' | 'alt') {
  const a = adres ? aynasi(adres)?.[yon] : undefined;
  let e = bant.querySelector<HTMLElement>('.fon-ayna');
  if (!a?.x.length || !adres) { e?.remove(); return; }
  if (!e) { e = document.createElement('i'); e.className = 'fon-ayna'; bant.append(e); }
  const m = maske(a.x);
  // Bandın eni fonun eni: boy 9/16'sı. Aynalama dikeyde; kenar satırı dikişte kalır.
  Object.assign(e.style, {
    position: 'absolute', inset: '0', scale: '1 -1',
    backgroundImage: 'url("' + adres + '")', backgroundRepeat: 'no-repeat',
    backgroundPosition: yon === 'ust' ? 'left top' : 'left bottom',
    backgroundSize: `100% calc(min(56.25vw, 100dvh) * ${a.kat ?? 1})`,
    maskImage: m, webkitMaskImage: m,
  });
}

/** Satırın a–b (yüzde) arasını iki ucundaki renklerin geçişiyle doldurur. */
export function araligiDoldur(rgba: Uint8ClampedArray, [a, b]: readonly [number, number]): Uint8ClampedArray<ArrayBuffer> {
  const N = rgba.length / 4, i0 = Math.round((N - 1) * a / 100), i1 = Math.round((N - 1) * b / 100);
  const cikti = new Uint8ClampedArray(new ArrayBuffer(rgba.length));
  cikti.set(rgba);
  for (let i = i0; i <= i1; i++) for (let k = 0; k < 4; k++) cikti[i * 4 + k] = rgba[i0 * 4 + k] + (rgba[i1 * 4 + k] - rgba[i0 * 4 + k]) * (i - i0) / Math.max(1, i1 - i0);
  return cikti;
}
