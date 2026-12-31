/**
 * "Salıncak Kimin?" ölçüleri. Eşyaların kendisi Astra'nın çizimleri: assets/macera/salincak/*.webp (ham: ekip/uygulama/
 * siparis-2412/S1-park). Çizimlerin tuvali buradaki kutulara oturur: çerçeve 98×90 b, oturak 22×6.3 b, kaydırak 72×50 b,
 * kum havuzu 46×17 b, bank 66:33. Kum yığınının kulak ve kuyruğu tepeyle aynı tuvalde ayrı dosyadır.
 *
 * Ölçü: 0.1 b birimi (1 b = sahnenin ölçü birimi, --b). Katmanlı eşyalar (kaydırak, kum havuzu, bebek oturağı) arka ve
 * ön parça olarak ayrı durur; karakter arada.
 */

// ---------------------------------------------------------------- salıncak çerçevesi (önden, A ayaklı)
/** Çerçeve ölçüsü (b): gerçek park salıncağı oranı — ekran boyunun ~2/3'ünü kaplayacak yükseklikte */
export const CERCEVE = { w: 96, h: 88, bar: 84, eklem: 36, disAyak: 46, icAyak: 30 };
/** Oturakların asıldığı yer (b; çerçevenin ortasından): büyük salıncak solda, bebek oturağı sağda */
export const ASKI = { buyuk: -15.5, bebek: 15.5 };
/** Zincir uzunlukları (b; bardan oturağın üstüne) */
export const ZINCIR = { buyuk: 65, bebek: 51 };
/** Oturaklar (b): zincir aralığı güncel Kino'nun (kino5.webp) iki patisiyle hizalı */
export const OTURAK = { w: 22, h: 5.5, zincirAra: 17.6 };
export const KOVA = { w: 15, h: 13.5, zincirAra: 11.2 };

/** Çerçeve çiziminin kutusu (b): genişlik, yükseklik ve zeminin altında kalan pay */
export const CERCEVE_KUTU = { w: 2 * CERCEVE.disAyak + 6, h: CERCEVE.bar + 6, alt: 1.5 };

// ---------------------------------------------------------------- kaydırak (yandan: merdiven solda, kayma yolu sağa iner)
export const KAYDIRAK = { w: 72, h: 50 };
/** Kayma yolunun orta çizgisi (0.1 b; zemin y=500): kübik Bezier + düz çıkış */
export const KAYMA_YOLU = { p0: [218, 142], c1: [345, 150], c2: [420, 452], p3: [585, 452], son: [690, 452] } as const;
/** Merdivenin alt ve üst ucu (Kino tırmanır; 0.1 b) */
export const MERDIVEN = { alt: [118, 498], ust: [196, 142] } as const;

/** Kayma yolunda t (0..1) noktası ve eğimi (derece), 0.1 b birimi */
export function kaymaNoktasi(t: number): { x: number; y: number; aci: number } {
  const { p0, c1, c2, p3, son } = KAYMA_YOLU;
  // yolun %85'i eğri, gerisi düz çıkış
  const E = 0.85;
  if (t >= E) {
    const u = (t - E) / (1 - E);
    return { x: p3[0] + (son[0] - p3[0]) * u, y: p3[1], aci: 0 };
  }
  const u = t / E;
  const a = 1 - u;
  const x = a * a * a * p0[0] + 3 * a * a * u * c1[0] + 3 * a * u * u * c2[0] + u * u * u * p3[0];
  const y = a * a * a * p0[1] + 3 * a * a * u * c1[1] + 3 * a * u * u * c2[1] + u * u * u * p3[1];
  const dx = 3 * a * a * (c1[0] - p0[0]) + 6 * a * u * (c2[0] - c1[0]) + 3 * u * u * (p3[0] - c2[0]);
  const dy = 3 * a * a * (c1[1] - p0[1]) + 6 * a * u * (c2[1] - c1[1]) + 3 * u * u * (p3[1] - c2[1]);
  return { x, y, aci: (Math.atan2(dy, dx) * 180) / Math.PI };
}

// ---------------------------------------------------------------- kum havuzu (önden, hafif yukarıdan)
export const KUM = { w: 46, h: 17 };

// ---------------------------------------------------------------- bank (önden)
export const BANK = { w: 56, h: 28, oturak: 14.2 };

// ---------------------------------------------------------------- park arka planı (assets/film/park) yerleşimi
/**
 * Parkın Gemini katmanları (2752×1536) dünyaya b cinsinden yerleşir (u: ortadan, v: zeminden yukarı).
 * - uzak: gök, bulutlar, tepeler ve evler; ufuk (tepelerin üstü) salıncak barının epey üstünde.
 * - orta: iki büyük ağaç ve çit; çizili salıncak kırpılır, bank ve tahterevalli ön çimenin ve kenar çalılarının
 *   arkasında kalır.
 * - ön çimen: ön katmanın (cimen) ortadaki çimen şeridi dünyanın enine gerilir; koyu konturlu üst kenarı eşyaların
 *   ve karakterlerin arkasında (ağaçların dibi bunun arkasında). Zemin, resmin kendi çimenidir.
 * - kenar çalıları ve çiçek öbekleri: ön katmanın köşe kümeleri, küçültülmüş (karakterlerin yanında dev durmasın).
 */
export const PARK_ORAN = 16 / 9;
export const PARK = {
  /** uzak gök ve tepeler: ekran boyunun ~2/3'ünü salıncak direğinin kaplayacağı yakın kadraja göre */
  uzak: { w: 360, alt: -18 },
  uzakYatay: { w: 360, alt: -22 },
  /** orta katman (iki yan ağaç + beyaz çit): ağaç dipleri ve çit tabanı çimen çizgisinin gerisinde temiz gizlenir */
  orta: { w: 260, alt: 14 },
  /** ön çimenin üst kenarı (ortada, v) */
  cimenUst: 36,
};
/** Resimde (y: 0 üst, 1 alt) ölçülen yerler (assets/macera/salincak/arka-*.webp, 16:9) */
export const PARK_RESIM = {
  /** uzak: tepelerin gökle birleştiği çizgi (ortada) */
  ufuk: 0.64,
  /** orta: ağaç gövdelerinin dibi */
  agacDibi: 0.918,
  bankUst: 0.77,
  tahterevalliUst: 0.77,
  /** ön: çimenin üst kenarı (ortada) ve kaynak şeridi (y0 → 1; x0-x1 düz çimen ortası) */
  cimenKenar: 0.745,
  cimenKaynak: { x0: 0.28, x1: 0.72, y0: 0.73 },
};
/** Katmanın resmindeki y noktasının dünyadaki yüksekliği (v, b) */
export function parkV(k: { w: number; alt: number }, y: number): number {
  return k.alt + (1 - y) * (k.w / PARK_ORAN);
}
/** Ön çimen şeridinin dünyadaki yeri (v, b): dünyanın altından (altPay) üst kenarı cimenUst'e gelecek boya */
export function cimenYeri(altPay: number): { alt: number; boy: number } {
  const { cimenKenar, cimenKaynak } = PARK_RESIM;
  return { alt: -altPay, boy: ((PARK.cimenUst + altPay) * (1 - cimenKaynak.y0)) / (1 - cimenKenar) };
}
/**
 * Ön çimen şeridi için resmin ortasından kesilen kaynak eni (resim eninin oranı): şerit (en × boy, b) resmin altından
 * (y0 → 1) eşit ölçekle, esnemeden kesilir. Şerit x0-x1'den genişse ortadan iki yana taşar.
 */
export function cimenKaynakEni(en: number, boy: number): number {
  return Math.min(1, ((en / boy) * (1 - PARK_RESIM.cimenKaynak.y0)) / PARK_ORAN);
}
/** Ayrı çizilmiş köşe kümesinin tuvali (assets/macera/salincak/kume-sol|kume-sag.webp, 330×286, alta hizalı) */
export const KUME_AYRI_ORAN = 330 / 286;
