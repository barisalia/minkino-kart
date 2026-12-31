/**
 * Boya Karıştır · Renk karışımı tablosu (saf mantık, sıfır DOM/çizim).
 *
 * Ekran renk ortalaması yapılmaz: 4 temel boyanın (kırmızı, sarı, mavi, beyaz)
 * 1..3 damlalık 34 sırasız bileşiminin tamamı temiz, canlı, düz 2D renk kodlarıyla
 * tabloda tanımlıdır. Çamur kahvesi yalnızca üç ana renk (kırmızı + sarı + mavi)
 * birlikte döküldüğünde çıkar.
 */

export type AnaBoya = 'kirmizi' | 'sari' | 'mavi' | 'beyaz';

export const ANA_BOYALAR: readonly AnaBoya[] = ['kirmizi', 'sari', 'mavi', 'beyaz'] as const;
export const UC_ANA_RENK: readonly AnaBoya[] = ['kirmizi', 'sari', 'mavi'] as const;
export const EN_COK_DAMLA = 3;

export type KarisimId =
  | 'kirmizi'
  | 'sari'
  | 'mavi'
  | 'beyaz'
  | 'turuncu'
  | 'yesil'
  | 'mor'
  | 'pembe'
  | 'gok_mavisi'
  | 'limon'
  | 'camur'
  | 'koyu_turuncu'
  | 'acik_turuncu'
  | 'turkuaz'
  | 'fistik_yesili'
  | 'erik_moru'
  | 'koyu_mor'
  | 'seftali'
  | 'nane'
  | 'lila'
  | 'gul_pembesi'
  | 'bulut_mavisi'
  | 'gunes_sarisi'
  | 'acik_pembe'
  | 'buz_mavisi'
  | 'krem_sarisi';

export interface KarisimSonucu {
  readonly id: KarisimId;
  readonly ad: string;
  readonly hex: string;
  readonly camurMu: boolean;
}

const RENK_SOZLUGU: Record<KarisimId, KarisimSonucu> = {
  // 1 damla / aynı boyanın tekrarı
  kirmizi: { id: 'kirmizi', ad: 'Kırmızı', hex: '#E83A30', camurMu: false },
  sari: { id: 'sari', ad: 'Sarı', hex: '#FFD12E', camurMu: false },
  mavi: { id: 'mavi', ad: 'Mavi', hex: '#2D82E8', camurMu: false },
  beyaz: { id: 'beyaz', ad: 'Beyaz', hex: '#FFFFFF', camurMu: false },

  // 2 farklı boya
  turuncu: { id: 'turuncu', ad: 'Turuncu', hex: '#FF7F1F', camurMu: false },
  yesil: { id: 'yesil', ad: 'Yeşil', hex: '#35B84B', camurMu: false },
  mor: { id: 'mor', ad: 'Mor', hex: '#8A47D6', camurMu: false },
  pembe: { id: 'pembe', ad: 'Pembe', hex: '#FF7AA8', camurMu: false },
  gok_mavisi: { id: 'gok_mavisi', ad: 'Açık Mavi', hex: '#7AC9FF', camurMu: false },
  limon: { id: 'limon', ad: 'Açık Sarı', hex: '#FFF08A', camurMu: false },

  // Üç ana renk birlikte -> tek çamur rengi
  camur: { id: 'camur', ad: 'Çamur Kahvesi', hex: '#7A5638', camurMu: true },

  // 2 ana + 1 başka ana (canlı tonlu ara renkler)
  koyu_turuncu: { id: 'koyu_turuncu', ad: 'Koyu Turuncu', hex: '#F2541B', camurMu: false },
  acik_turuncu: { id: 'acik_turuncu', ad: 'Açık Turuncu', hex: '#FFA62B', camurMu: false },
  turkuaz: { id: 'turkuaz', ad: 'Deniz Yeşili', hex: '#16A69D', camurMu: false },
  fistik_yesili: { id: 'fistik_yesili', ad: 'Fıstık Yeşili', hex: '#7DD13B', camurMu: false },
  erik_moru: { id: 'erik_moru', ad: 'Mürdüm', hex: '#B5338A', camurMu: false },
  koyu_mor: { id: 'koyu_mor', ad: 'Lacivert Mor', hex: '#5A46C8', camurMu: false },

  // 2 farklı ana + 1 beyaz (canlı pastel ara renkler)
  seftali: { id: 'seftali', ad: 'Şeftali', hex: '#FFB27A', camurMu: false },
  nane: { id: 'nane', ad: 'Nane Yeşili', hex: '#7FE09B', camurMu: false },
  lila: { id: 'lila', ad: 'Lila', hex: '#C39BFF', camurMu: false },

  // 2 aynı ana + 1 beyaz
  gul_pembesi: { id: 'gul_pembesi', ad: 'Koyu Pembe', hex: '#F7598B', camurMu: false },
  bulut_mavisi: { id: 'bulut_mavisi', ad: 'Orta Mavi', hex: '#55A8F5', camurMu: false },
  gunes_sarisi: { id: 'gunes_sarisi', ad: 'Parlak Sarı', hex: '#FFE259', camurMu: false },

  // 1 ana + 2 beyaz
  acik_pembe: { id: 'acik_pembe', ad: 'Açık Pembe', hex: '#FFB5CE', camurMu: false },
  buz_mavisi: { id: 'buz_mavisi', ad: 'Buz Mavisi', hex: '#AEE0FF', camurMu: false },
  krem_sarisi: { id: 'krem_sarisi', ad: 'Krem Sarısı', hex: '#FFF6B8', camurMu: false },
};

const SIRA: Record<AnaBoya, number> = {
  beyaz: 0,
  kirmizi: 1,
  mavi: 2,
  sari: 3,
};

/** Damlaları sıradan bağımsız kanonik anahtara dönüştürür. */
export function damlalariSirala(damlalar: readonly AnaBoya[]): AnaBoya[] {
  return [...damlalar].sort((a, b) => SIRA[a] - SIRA[b]);
}

export function karisimAnahtari(damlalar: readonly AnaBoya[]): string {
  return damlalariSirala(damlalar).join('+');
}

/**
 * 1..3 damlalık 34 sırasız bileşimin tamamı (C(4,1) + C(5,2) + C(6,3) = 4 + 10 + 20 = 34).
 */
export const KARISIM_TABLOSU: Readonly<Record<string, KarisimSonucu>> = {
  // --- 1 damla (4) ---
  beyaz: RENK_SOZLUGU.beyaz,
  kirmizi: RENK_SOZLUGU.kirmizi,
  mavi: RENK_SOZLUGU.mavi,
  sari: RENK_SOZLUGU.sari,

  // --- 2 damla (10) ---
  'beyaz+beyaz': RENK_SOZLUGU.beyaz,
  'kirmizi+kirmizi': RENK_SOZLUGU.kirmizi,
  'mavi+mavi': RENK_SOZLUGU.mavi,
  'sari+sari': RENK_SOZLUGU.sari,
  'kirmizi+sari': RENK_SOZLUGU.turuncu,
  'mavi+sari': RENK_SOZLUGU.yesil,
  'kirmizi+mavi': RENK_SOZLUGU.mor,
  'beyaz+kirmizi': RENK_SOZLUGU.pembe,
  'beyaz+mavi': RENK_SOZLUGU.gok_mavisi,
  'beyaz+sari': RENK_SOZLUGU.limon,

  // --- 3 damla (20) ---
  'beyaz+beyaz+beyaz': RENK_SOZLUGU.beyaz,
  'kirmizi+kirmizi+kirmizi': RENK_SOZLUGU.kirmizi,
  'mavi+mavi+mavi': RENK_SOZLUGU.mavi,
  'sari+sari+sari': RENK_SOZLUGU.sari,
  'kirmizi+mavi+sari': RENK_SOZLUGU.camur,
  'kirmizi+kirmizi+sari': RENK_SOZLUGU.koyu_turuncu,
  'kirmizi+sari+sari': RENK_SOZLUGU.acik_turuncu,
  'mavi+mavi+sari': RENK_SOZLUGU.turkuaz,
  'mavi+sari+sari': RENK_SOZLUGU.fistik_yesili,
  'kirmizi+kirmizi+mavi': RENK_SOZLUGU.erik_moru,
  'kirmizi+mavi+mavi': RENK_SOZLUGU.koyu_mor,
  'beyaz+kirmizi+sari': RENK_SOZLUGU.seftali,
  'beyaz+mavi+sari': RENK_SOZLUGU.nane,
  'beyaz+kirmizi+mavi': RENK_SOZLUGU.lila,
  'beyaz+kirmizi+kirmizi': RENK_SOZLUGU.gul_pembesi,
  'beyaz+mavi+mavi': RENK_SOZLUGU.bulut_mavisi,
  'beyaz+sari+sari': RENK_SOZLUGU.gunes_sarisi,
  'beyaz+beyaz+kirmizi': RENK_SOZLUGU.acik_pembe,
  'beyaz+beyaz+mavi': RENK_SOZLUGU.buz_mavisi,
  'beyaz+beyaz+sari': RENK_SOZLUGU.krem_sarisi,
};

/**
 * Verilen 1..3 damlanın tablo karşılığını döndürür.
 * Boş liste veya 3'ten fazla damla için null döner.
 */
export function karisimBul(damlalar: readonly AnaBoya[]): KarisimSonucu | null {
  if (damlalar.length === 0 || damlalar.length > EN_COK_DAMLA) return null;
  return KARISIM_TABLOSU[karisimAnahtari(damlalar)] ?? null;
}

/** Kâseye tek boya daha dökülerek hedef renge ulaşılabiliyorsa o boya; ulaşılamıyorsa undefined (kâse boşaltılmalı). */
export function tamamlayanBoya(hedefDamlalar: readonly AnaBoya[], mevcutDamlalar: readonly AnaBoya[]): AnaBoya | undefined {
  const hedef = karisimBul(hedefDamlalar);
  if (!hedef) return undefined;
  return (Object.keys(SIRA) as AnaBoya[]).find((b) => karisimBul([...mevcutDamlalar, b])?.id === hedef.id);
}

export function renkBilgisi(id: KarisimId): KarisimSonucu {
  return RENK_SOZLUGU[id];
}

export function anaBoyaAdi(boya: AnaBoya): string {
  return RENK_SOZLUGU[boya].ad;
}

export type FarkIpucu =
  | { readonly tip: 'tam' }
  | { readonly tip: 'daha_acik'; readonly boya: 'beyaz' }
  | { readonly tip: 'daha_koyu'; readonly cikar: 'beyaz' }
  | { readonly tip: 'eksik_boya'; readonly boya: AnaBoya }
  | { readonly tip: 'fazla_boya'; readonly cikar: AnaBoya }
  | { readonly tip: 'oran_farki'; readonly artir: AnaBoya };

function sayim(damlalar: readonly AnaBoya[]): Record<AnaBoya, number> {
  const s: Record<AnaBoya, number> = { kirmizi: 0, sari: 0, mavi: 0, beyaz: 0 };
  for (const d of damlalar) s[d]++;
  return s;
}

/**
 * 5–6 yaş karşılaştırma anında çocuğun karışımı hedefle tutmadığında
 * Arda Öğretmen'in vereceği tek adımlık görsel/sesli ipucunu üretir.
 */
export function farkIpucu(hedefDamlalar: readonly AnaBoya[], mevcutDamlalar: readonly AnaBoya[]): FarkIpucu {
  const hSonuc = karisimBul(hedefDamlalar);
  const mSonuc = karisimBul(mevcutDamlalar);
  if (hSonuc && mSonuc && hSonuc.id === mSonuc.id) return { tip: 'tam' };

  const h = sayim(hedefDamlalar);
  const m = sayim(mevcutDamlalar);

  // 1. Hedefin hiç içermediği fazla ana renk varsa (ör. çamur veya yanlış ana renk)
  for (const boya of UC_ANA_RENK) {
    if (m[boya] > 0 && h[boya] === 0) return { tip: 'fazla_boya', cikar: boya };
  }

  // 2. Hedefin istediği ama kâsede hiç olmayan ana renk varsa
  for (const boya of UC_ANA_RENK) {
    if (h[boya] > 0 && m[boya] === 0) return { tip: 'eksik_boya', boya };
  }

  // 3. Beyaz ton farkı (açık / koyu)
  if (h.beyaz > m.beyaz) return { tip: 'daha_acik', boya: 'beyaz' };
  if (m.beyaz > h.beyaz) return { tip: 'daha_koyu', cikar: 'beyaz' };

  // 4. Ana renk oran farkı (ör. 2 kırmızı + 1 sarı yerine 1 kırmızı + 2 sarı)
  for (const boya of UC_ANA_RENK) {
    if (h[boya] > m[boya]) return { tip: 'oran_farki', artir: boya };
  }

  return { tip: 'tam' };
}
