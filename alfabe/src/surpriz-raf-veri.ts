// Türkçe 1.2 · Sürpriz rafı (günlük sürprizin ödülü; gunun-sozcugu.ts). 29 harf eşyasından ayrı, 20 küçük eşya; her gün
// bitirilen sürprizde sıradaki gelir. Çizimler assets/alfabe/surpriz/ (raf-zemin 1672 × 941, eşyalar 480 × 480, tabanları
// 472. pikselde; teslim: ekip/uygulama/siparis-2412/T-surpriz-raf).

/** Dokununca var olan çizimin kısa hareketi (surpriz-raf.css). */
export type SurprizHareketi = 'zipla' | 'sallan' | 'titre';
/** ses: adının Ceren kaydı (yalnız depoda olanlar; öbürlerinde kısa efekt çalar). */
export type SurprizEsyasi = { id: string; ad: string; hareket: SurprizHareketi; ses?: string };
/** Sıra: çocuğa gelen sırası (ilk eşyalar en sevimlileri). Harf eşyalarıyla (oda-esyalari.ts) çakışmaz. */
export const SURPRIZ_ESYALARI: readonly SurprizEsyasi[] = [
  { id: 'kar-kuresi', ad: 'Kar küresi', hareket: 'titre', ses: 'surpriz-ad-kar-kuresi' },
  { id: 'oyuncak-ayi', ad: 'Oyuncak ayı', hareket: 'sallan', ses: 'kutu-ad-oyuncak-ayi' },
  { id: 'deniz-kabugu', ad: 'Deniz kabuğu', hareket: 'zipla', ses: 'surpriz-ad-deniz-kabugu' },
  { id: 'muzik-kutusu', ad: 'Müzik kutusu', hareket: 'titre', ses: 'surpriz-ad-muzik-kutusu' },
  { id: 'ruzgar-gulu', ad: 'Rüzgâr gülü', hareket: 'sallan', ses: 'surpriz-ad-ruzgar-gulu' },
  { id: 'siseli-gemi', ad: 'Şişedeki gemi', hareket: 'sallan', ses: 'surpriz-ad-siseli-gemi' },
  { id: 'kaktus', ad: 'Kaktüs', hareket: 'sallan', ses: 'surpriz-ad-kaktus' },
  { id: 'durbun', ad: 'Dürbün', hareket: 'zipla', ses: 'surpriz-ad-durbun' },
  { id: 'tahta-at', ad: 'Tahta at', hareket: 'sallan', ses: 'surpriz-ad-tahta-at' },
  { id: 'dunya-kuresi', ad: 'Dünya küresi', hareket: 'titre', ses: 'surpriz-ad-dunya-kuresi' },
  { id: 'baloncuk', ad: 'Baloncuk şişesi', hareket: 'zipla', ses: 'surpriz-ad-baloncuk' },
  { id: 'deniz-yildizi', ad: 'Deniz yıldızı', hareket: 'zipla', ses: 'surpriz-ad-deniz-yildizi' },
  { id: 'kaleydoskop', ad: 'Kaleydoskop', hareket: 'titre', ses: 'surpriz-ad-kaleydoskop' },
  { id: 'pusula', ad: 'Pusula', hareket: 'sallan', ses: 'surpriz-ad-pusula' },
  { id: 'kozalak', ad: 'Kozalak', hareket: 'zipla', ses: 'surpriz-ad-kozalak' },
  { id: 'boya-paleti', ad: 'Boya paleti', hareket: 'sallan', ses: 'surpriz-ad-boya-paleti' },
  { id: 'kum-kovasi', ad: 'Kum kovası', hareket: 'zipla', ses: 'surpriz-ad-kum-kovasi' },
  { id: 'kristal', ad: 'Kristal taş', hareket: 'titre', ses: 'surpriz-ad-kristal' },
  { id: 'oyuncak-robot', ad: 'Oyuncak robot', hareket: 'titre', ses: 'surpriz-ad-oyuncak-robot' },
  { id: 'ucurtma', ad: 'Uçurtma', hareket: 'sallan', ses: 'kutu-ad-ucurtma' },
];
export const SURPRIZ_SIRASI = SURPRIZ_ESYALARI.map((e) => e.id);
export const SURPRIZ_CIZIMLERI = ['raf-zemin', ...SURPRIZ_SIRASI] as const;
/** raf-zemin.webp ölçüleri (piksel): göz ortaları ve eşya tabanının değdiği raf çizgileri. */
export const RAF_OLCU = { en: 1672, boy: 941, x: [347, 591, 836, 1081, 1325], y: [277, 468, 659, 852] } as const;
/** Göz yerleri (sahnenin yüzdesi): 4 raf × 5 göz, soldan sağa, yukarıdan aşağı. y eşyanın TABANIDIR (raf çizgisi). */
export const SURPRIZ_YERLERI: Readonly<Record<string, { x: number; y: number }>> = Object.fromEntries(
  SURPRIZ_SIRASI.map((id, i) => [id, { x: (RAF_OLCU.x[i % 5] / RAF_OLCU.en) * 100, y: (RAF_OLCU.y[Math.floor(i / 5)] / RAF_OLCU.boy) * 100 }]),
);
