/**
 * Deneyler · Parça Dolabı (1.2 planı madde 4; yönetici 25 Kasım 2026) · DOM'suz veri. Birim testi: tests/unit/deney-dolap.test.ts.
 *
 * Top Parkuru'nun her bölümü yeni parçalarla gelir; bölüm bitince parçaları dolaba girer (kayıt: minkino-parkur-v1 → yildiz,
 * yalnız okunur). Dolapta parça kartı: açık parça renkli, kapalı parça gölge. Dokununca parça kısa canlanır, Kino adını söyler.
 * Canlanma: çizimi aynı tuvalde kareleri olan parçalar karelerle (trambolin esner, zil sallanır), öbürleri CSS hareketiyle
 * (zıplar, döner, sallanır). Çizimler Top Parkuru'nun onaylı çizimleridir (assets/deney/parkur).
 */
export type Hareket = 'zipla' | 'don' | 'salla' | 'es';

export interface DolapParcasi {
  id: string;
  /** Kino'nun söylediği ad */
  ad: string;
  /** açıldığı parkur bölümü (bölüm bitince dolaba girer) */
  bolum: number;
  /** assets/deney/parkur/<cizim>.webp */
  cizim: string;
  /** aynı tuvalde canlanma kareleri (sırayla oynar, sonra çizime döner); yoksa yalnız CSS hareketi */
  kareler: readonly string[];
  hareket: Hareket;
  /** Kino'nun sözü (assets/deney/defter/ses/<ses>.mp3) */
  ses: string;
  soz: string;
}

const dizi = (ad: string, n: number) => Array.from({ length: n }, (_, i) => `${ad}-${i}`);
const p = (id: string, ad: string, bolum: number, cizim: string, kareler: readonly string[], hareket: Hareket, soz: string): DolapParcasi =>
  ({ id, ad, bolum, cizim, kareler, hareket, ses: `df-k-${id}`, soz });

export const PARCALAR: readonly DolapParcasi[] = [
  p('top', 'Top', 1, 'top', dizi('top-don', 6), 'zipla', 'Top! Yuvarlanır gider!'),
  p('rampa', 'Rampa', 1, 'parca-rampa', [], 'salla', 'Rampa! Top kayıp iner!'),
  p('trambolin', 'Trambolin', 1, 'parca-trambolin', dizi('trambolin-esne', 4), 'es', 'Trambolin! Hop hop!'),
  p('huni', 'Huni', 1, 'parca-huni', [], 'salla', 'Huni! Top içinden geçer!'),
  p('domino', 'Domino', 1, 'domino-kirmizi', [], 'salla', 'Domino! Tık tık devrilir!'),
  p('zil', 'Zil', 1, 'zil', dizi('zil-sallan', 4), 'salla', 'Zil! Çın çın çın!'),
  p('kaykay', 'Kaykay', 2, 'k2-kaykay', dizi('kaykay-git', 10), 'zipla', 'Kaykay! Vınnn!'),
  p('takoz', 'Takoz', 2, 'k2-takoz', [], 'zipla', 'Takoz! Kaykayı durdurur!'),
  p('yay', 'Yay', 3, 'k3-yay', dizi('yay-bas', 4), 'es', 'Yay! Topu fırlatır!'),
  p('pota', 'Pota', 3, 'k3-pota', dizi('pota-ag', 4), 'salla', 'Pota! Top içeri!'),
  p('musluk', 'Musluk', 4, 'k4-musluk-kol', ['k4-musluk-kol-dus'], 'salla', 'Musluk! Su akar!'),
  p('cark', 'Su çarkı', 4, 'k4-cark', [], 'don', 'Su çarkı! Döner döner!'),
  p('oluk', 'Oluk', 4, 'k4-oluk', [], 'salla', 'Oluk! Su kayar!'),
  p('koruk', 'Körük', 5, 'k5-koruk', dizi('koruk-bas', 3), 'es', 'Körük! Fıs fıs!'),
  p('hortum', 'Hortum', 5, 'k5-hortum', [], 'salla', 'Hortum! Hava geçer!'),
  p('balon', 'Balon', 5, 'k5-balon', [], 'es', 'Balon! Şişer şişer!'),
  p('can', 'Çan kulesi', 6, 'can-kulesi', dizi('can-sallan', 6), 'salla', 'Çan kulesi! Dan dan!'),
  // Mutfak (bölüm 7–12; çizimleri Astra'nın Mutfak paketi): rampa ve takozun mutfak hâli dolapta ayrıca durmaz
  p('tahterevalli', 'Tahterevalli', 7, 'm-tahterevalli', [], 'salla', 'Tahterevalli! İner, kalkar!'),
  p('davlumbaz', 'Pervane', 8, 'm-davlumbaz-pervane', [], 'don', 'Pervane! Vuuu, çeker!'),
  p('suzgec', 'Süzgeç', 9, 'm-suzgec', [], 'salla', 'Süzgeç! Delik delik!'),
  p('tepsi', 'Tepsi', 10, 'm-tepsi', [], 'zipla', 'Tepsi! Topu taşır!'),
  // Bahçe (bölüm 13–18; çizimleri Astra'nın Bahçe paketi): bahçe rampaları ve hortumu dolapta ayrıca durmaz
  p('teleferik', 'Teleferik', 13, 'b-teleferik-sepet', [], 'salla', 'Teleferik! Kayar gider!'),
  p('fiskiye', 'Fıskiye', 14, 'b-fiskiye', [], 'es', 'Fıskiye! Fış fış!'),
  p('el-arabasi', 'El arabası', 15, 'b-el-arabasi', dizi('b-el-arabasi', 3), 'zipla', 'El arabası! Taşır taşır!'),
  p('tas', 'Taş', 15, 'b-tas', [], 'zipla', 'Taş! Ağır mı ağır!'),
  p('sulama-hunisi', 'Sulama hunisi', 17, 'b-sulama-hunisi', [], 'salla', 'Sulama hunisi! Şırıl şırıl!'),
  // Çatı Katı (bölüm 19–24; Deneyler oturumu, çizimleri Paket Deney-Çatı): raflar ve rampa dolapta ayrıca durmaz
  p('sarkac', 'Sallanan saat', 19, 'c-sarkac-saat', [], 'salla', 'Sallanan saat! Tik tak, tik tak!'),
  p('anahtar', 'Saat anahtarı', 19, 'c-saat-anahtari', [], 'don', 'Saat anahtarı! Çevir, kur!'),
  p('asansor', 'Asansör', 20, 'c-asansor-sepet', [], 'zipla', 'Asansör! Topu yukarı çıkarır!'),
  p('agirlik', 'Ağırlık', 20, 'c-karsi-agirlik', [], 'zipla', 'Ağırlık! Aşağı iner!'),
  p('yatak', 'Yaylı yatak', 21, 'c-yayli-yatak', [], 'es', 'Yaylı yatak! Hop, zıpla!'),
  p('paten', 'Paten', 22, 'c-paten', [], 'zipla', 'Paten! Kayar gider!'),
  p('sandik', 'Küçük sandık', 22, 'c-sandik-kucuk', [], 'zipla', 'Küçük sandık! Pateni durdurur!'),
  p('gramofon', 'Büyük boru', 24, 'c-gramofon-borusu', [], 'salla', 'Büyük boru! Top içinden döner!'),
];

/** Dünyalar: dolapta her biri ayrı sekme (telefonda kartlar 64 px'in altına inmesin diye bir sekmede en çok üç raf) */
export const DUNYALAR: readonly { id: string; ad: string; ilk: number; son: number }[] = [
  { id: 'oda', ad: 'Oyun Odası', ilk: 1, son: 6 },
  { id: 'mutfak', ad: 'Mutfak', ilk: 7, son: 12 },
  { id: 'bahce', ad: 'Bahçe', ilk: 13, son: 18 },
  // Çatı Katı (19–24, Türkçe oturumu kuruyor): parçaları gelince sekmesi görünür
  { id: 'cati', ad: 'Çatı Katı', ilk: 19, son: 24 },
];
export const dunyaParcalari = (id: string) => { const w = DUNYALAR.find((x) => x.id === id)!; return PARCALAR.filter((x) => x.bolum >= w.ilk && x.bolum <= w.son); };

/** Bitmiş bölümlere göre açık parçalar (bölüm numaraları minkino-parkur-v1 → yildiz) */
export function acikParcalar(bitenBolumler: readonly number[]): DolapParcasi[] {
  const biten = new Set(bitenBolumler);
  return PARCALAR.filter((x) => biten.has(x.bolum));
}

/** Raf düzeni: her raf bir bölümün parçaları (bölüm sırasıyla) */
export function raflar(): DolapParcasi[][] {
  const r = new Map<number, DolapParcasi[]>();
  for (const x of PARCALAR) r.set(x.bolum, [...(r.get(x.bolum) ?? []), x]);
  return [...r.entries()].sort((a, b) => a[0] - b[0]).map(([, l]) => l);
}

/** minkino-parkur-v1 kaydından biten bölümler (yalnız okunur; parkurun kendi kaydı) */
export function bitenBolumler(ham: string | null | undefined): number[] {
  try {
    const v = JSON.parse(ham ?? '{}') as { yildiz?: unknown };
    return Array.isArray(v.yildiz) ? [...new Set(v.yildiz.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= 199))].sort((a, b) => a - b) : [];
  } catch { return []; }
}
