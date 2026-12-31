// Türkçe 1.2 · koleksiyon odası "Ceren'in sınıfı" (Barış'ın seçimi, 25 Kasım; anahtar kare yöneticinin onayında,
// ekip/uygulama/1-2/turkce-k1/anahtar-oda.png). Her biten harfte sınıfa o harfle başlayan bir eşya gelir; bitmemiş harflerin
// eşyası yerinde gölge olarak "seni bekliyor". 29 eşya: delikli panoda 24 kanca (6 × 4, öğrenme sırasıyla dolar), rafın alt
// gözünde 1, masanın üstünde 4 (Ceren solda, yeşil yıldızlı kutu ortada; ikisinin dışında).
// Saf modül (DOM yok). tests/unit/alfabe-harita-oda.test.ts sınar.
import { HARF_SIRASI } from './harf-sirasi';

export type Yuva = 'pano' | 'raf' | 'masa';
export type Esya = { id: string; harf: string; ad: string; dosya: string; yuva: Yuva };

/** Ders kimliği → eşya. Ğ ile başlayan sözcük yok: Hayvan çağır'daki gibi "dağ" (ğ sonda), dağ tablosu. */
export const ESYALAR: readonly Esya[] = [
  { id: '01', harf: 'A', ad: 'Arı kovanı', dosya: 'ari-kovani', yuva: 'pano' },
  { id: '02', harf: 'B', ad: 'Balon', dosya: 'balon', yuva: 'pano' },
  { id: '03', harf: 'C', ad: 'Cetvel', dosya: 'cetvel', yuva: 'pano' },
  { id: '04', harf: 'Ç', ad: 'Çaydanlık', dosya: 'caydanlik', yuva: 'pano' },
  { id: '05', harf: 'D', ad: 'Davul', dosya: 'davul', yuva: 'masa' },
  { id: '06', harf: 'E', ad: 'Elma sepeti', dosya: 'elma-sepeti', yuva: 'pano' },
  { id: '07', harf: 'F', ad: 'Fener', dosya: 'fener', yuva: 'pano' },
  { id: '08', harf: 'G', ad: 'Gitar', dosya: 'gitar', yuva: 'masa' },
  { id: '09', harf: 'Ğ', ad: 'Dağ tablosu', dosya: 'dag-tablosu', yuva: 'pano' },
  { id: '10', harf: 'H', ad: 'Harita', dosya: 'harita', yuva: 'pano' },
  { id: '11', harf: 'I', ad: 'Istakoz', dosya: 'istakoz', yuva: 'pano' },
  { id: '12', harf: 'İ', ad: 'İp', dosya: 'ip', yuva: 'pano' },
  { id: '13', harf: 'J', ad: 'Jaguar oyuncağı', dosya: 'jaguar-oyuncagi', yuva: 'pano' },
  { id: '14', harf: 'K', ad: 'Kalem kutusu', dosya: 'kalem-kutusu', yuva: 'pano' },
  { id: '15', harf: 'L', ad: 'Lamba', dosya: 'lamba', yuva: 'pano' },
  { id: '16', harf: 'M', ad: 'Mikroskop', dosya: 'mikroskop', yuva: 'masa' },
  { id: '17', harf: 'N', ad: 'Nota sehpası', dosya: 'nota-sehpasi', yuva: 'pano' },
  { id: '18', harf: 'O', ad: 'Oyuncak tren', dosya: 'oyuncak-tren', yuva: 'pano' },
  { id: '19', harf: 'Ö', ad: 'Ördek', dosya: 'ordek', yuva: 'pano' },
  { id: '20', harf: 'P', ad: 'Piyano', dosya: 'piyano', yuva: 'masa' },
  { id: '21', harf: 'R', ad: 'Roket', dosya: 'roket', yuva: 'pano' },
  { id: '22', harf: 'S', ad: 'Saat', dosya: 'saat', yuva: 'pano' },
  { id: '23', harf: 'Ş', ad: 'Şemsiye', dosya: 'semsiye', yuva: 'pano' },
  { id: '24', harf: 'T', ad: 'Top', dosya: 'top', yuva: 'pano' },
  { id: '25', harf: 'U', ad: 'Uçak', dosya: 'ucak', yuva: 'pano' },
  { id: '26', harf: 'Ü', ad: 'Üzüm tabağı', dosya: 'uzum-tabagi', yuva: 'pano' },
  { id: '27', harf: 'V', ad: 'Vazo', dosya: 'vazo', yuva: 'raf' },
  { id: '28', harf: 'Y', ad: 'Yoyo', dosya: 'yoyo', yuva: 'pano' },
  { id: '29', harf: 'Z', ad: 'Zil', dosya: 'zil', yuva: 'pano' },
];

export const esya = (id: string) => ESYALAR.find((e) => e.id === id);

/** Odanın durumu: kazanılan eşyalar öğrenme sırasıyla, bekleyenler gölge; yeni: az önce biten harfin eşyası (kutudan iner). */
export function odaDurumu(biten: readonly string[], yeniBiten?: string) {
  const kazanilan = HARF_SIRASI.filter((id) => biten.includes(id)).map((id) => esya(id)!);
  const bekleyen = HARF_SIRASI.filter((id) => !biten.includes(id)).map((id) => esya(id)!);
  return { kazanilan, bekleyen, yeni: yeniBiten && biten.includes(yeniBiten) ? esya(yeniBiten) : undefined };
}

/** Zemin çiziminin oranı (anahtar kare 1672 × 941); sahne bu oranda, telefonda dikey kaydırılır. */
export const ODA_ORANI = 1672 / 941;
/**
 * Yuvaların yeri: zemin çiziminin yüzdesi (eşyanın ortası), onaylı anahtar kareden ölçüldü ve 29 eşyaya genişletildi.
 * pano: delikli pano 6 sütun × 4 sıra (x 24–78 %, y 5–70 %); raf: sağdaki dolabın alt gözü; masa: önde dört yer.
 * Telefonda (~800 × 450) komşu yuvalar en az 64 px uzak.
 */
export const YUVA_YERLERI: Readonly<Record<Yuva, readonly { x: number; y: number }[]>> = {
  pano: [13, 29, 45, 61].flatMap((y) => [28.7, 37.6, 46.5, 55.5, 64.4, 73.3].map((x) => ({ x, y }))),
  // raf ve masa: y, eşyanın OTURDUĞU çizgi (görünen alt kenarı; oda.ts çizimin saydam alt boşluğunu alfa ölçüsüyle düşer).
  // Yönetici (26 Kasım): "her nesne yüzeye otursun". Dolabın alt gözünün tabanı y 670; sıranın üst tahtasının ortası y 817.
  raf: [{ x: 84.9, y: 71.2 }],
  masa: [33, 63.5, 72, 80.5].map((x) => ({ x, y: 86.8 })),
};
/**
 * Raflı pano (Astra, Paket Türkçe-O2 · zemin-rafli; gelince kendiliğinden): delikli panoda dört raf tahtası. Panodaki eşyalar
 * havada çivinin önünde durmaz, kendi sırasının rafına oturur (görünen alt kenarı rafın üst yüzeyinde, altında temas gölgesi).
 * Sıra y'si (eşyanın ortası, %) → rafın üst yüzeyi (%); fon pikseli 190, 340, 490, 640.
 */
export const PANO_RAF: Readonly<Record<number, number>> = { 13: 20.2, 29: 36.1, 45: 52.1, 61: 68 };
/** Eşyanın yeri: yuvasındaki sırası öğrenme sırasıyla (pano yukarıdan aşağı, soldan sağa dolar). */
export const ESYA_YERLERI: ReadonlyMap<string, { x: number; y: number }> = (() => {
  const say: Record<Yuva, number> = { pano: 0, raf: 0, masa: 0 };
  return new Map(HARF_SIRASI.map((id) => { const e = esya(id)!; return [id, YUVA_YERLERI[e.yuva][say[e.yuva]++]]; }));
})();
/** Ceren'in sınıfında sabit iki koleksiyon: okunan öyküler (kitaplık) ve Hece Evleri anahtarları (anahtarlık), rafta. */
// Kitaplık: y, rafın orta gözünün TABANI (kitaplar ona oturur; oda.css → translate(-50%, -100%)).
export const KITAPLIK_YERI = { x: 84.9, y: 49.6 };
export const ANAHTARLIK_YERI = { x: 84.9, y: 19.7 };

/** Parça çizimleri (assets/alfabe/oda/, Paket Türkçe-K1-P): zemin, kutu ve 29 eşya; hepsi gelince oda açılır. */
export const ODA_CIZIMLERI = ['zemin', 'kutu', ...ESYALAR.map((e) => e.dosya)] as const;
