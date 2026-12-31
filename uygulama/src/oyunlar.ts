/**
 * Ana menüdeki oyun kartları. Kart resmi: assets/uygulama/oyun-kapaklari/<id>.webp (yatay-menu.ts).
 *
 * Şimdilik her kart oyunun ayrı sayfasına göreli bağlantıdır. Tek Minkino uygulamasına geçişte
 * bağlantı yerine her oyunun gömülebilir girişi çağrılacak: `oyunuBaslat(kok, { cikis })`
 * (örnek: pazar/src/oyun.ts); `cikis` ana menüye döner.
 */

export interface OyunKarti {
  id: string;
  /** Kısa ad (büyükler için, kartın altında) */
  ad: string;
  /** Hoparlörün söylediği söz (kaydı olan); yoksa `ad` */
  ses?: string;
  /**
   * Adın baş kısmı (uzun adlı oyun: "Mino ile Kino'nun" + "Pasta Otobüsü"): kart resminin sol üstünde küçük tabela
   * olarak yazar, kartın boyu değişmez; erişilebilir ad ikisinin birleşimi.
   */
  ust?: string;
  /** Ana menü sayfasına (site kökü) göre göreli adres */
  adres: string;
  /** Kartın ana rengi */
  renk: string;
  /** Kartın köşesindeki küçük rozet: oyunun yeni yan oyunu ya da bölümleri (ör. "Meyve Suyu") */
  rozet?: string;
  /**
   * geniş kart (otobüs yatay bir çizim): 8 kartta 3 sütunda (tablet) son sırada iki hücre, 2 ve 4 sütunda (telefon)
   * bir hücre; ızgara her ekranda boşluksuz
   */
  genis?: boolean;
  /** Mağaza uygulamasında gösterilmez (yalnız web sitesindeki oyunlar için; şu an yok) */
  uygulamadaYok?: boolean;
  /** Menüde yalnız bu yaşa kadar görünür (yaş seçilmediyse görünür). Barış 2026-11-15: Pazar 2-3 yaş, Kino Ne Giysin 2-4 yaş */
  enCokYas?: number;
  /** Arşivde: menüde (web ve uygulama) görünmez; oyunun dosyaları ve adresi durur (Barış 2026-11-15: Lezzet Otobüsü) */
  arsiv?: boolean;
  /**
   * Set: aynı setin kartları menüde yan yana, aynı sırada durur. 'giysin': Kino Ne Giysin? + Mino Ne Giysin?
   */
  set?: string;
}

export const OYUNLAR: OyunKarti[] = [
  { id: 'matematik', ad: 'Matematik', adres: './matematik/giris/', renk: '#f9bc76' },
  { id: 'alfabe', ad: 'Türkçe', adres: './alfabe/', renk: '#f7c785' },
  { id: 'muzik-odasi', ad: 'Müzik', ses: 'Müzik Odası', adres: './muzik-odasi/', renk: '#DBBCFD' },
  // Resim dersi (Boya Karıştır), 23 Aralık 2026
  { id: 'resim', ad: 'Resim', adres: './resim/', renk: '#FBE3A0' },
  { id: 'sef', ad: 'Minik Şef', adres: './sef/', renk: '#6CC9AE' },
  { id: 'kino-ile-sen-sec', ad: 'Kino’yla Sen Seç', adres: './kino-ile-sen-sec/', renk: '#FFCE56', arsiv: true }, // 21 Aralık 2026: Barış menüden kaldırttı
  { id: 'hazirlik', ad: 'Okula Hazırlanalım', adres: './hazirlik/', renk: '#70BDAF' },
  {
    id: 'kartlar',
    ad: 'Bil Bakalım',
    adres: './kartlar/',
    renk: '#FFC72C',
    rozet: 'Hafıza',
  },
  {
    id: 'pazar',
    arsiv: true, // 21 Aralık 2026: Barış menüden kaldırttı
    enCokYas: 3,
    ad: 'Mino’nun Pazarı',
    adres: './pazar/',
    renk: '#F0413F',
    rozet: 'Meyve Suyu',
  },
  {
    id: 'canlan',
    ad: 'Çiz Canlansın',
    adres: './canlan/',
    renk: '#5DBE3F',
    rozet: 'Müzem',
  },
  {
    id: 'macera',
    ad: 'Sesli Maceralar',
    adres: './macera/',
    renk: '#FF7EB6',
    // macera açılışında üç bölüm kartı var (Doğum Günü, Ege Uyuyor, Banyo): kart doğrudan oraya gider
    // yeni bölüm (Bölüm 5, Salıncak Kimin?) rozette; macera açılışında kartı en üstte
    rozet: 'Yeni: Salıncak',
  },
  {
    id: 'dedektif',
    ad: 'Dedektif Mino',
    adres: './dedektif/',
    renk: '#8a5cd6',
    // Gemini kapağı: şapkalı Mino büyüteçle, devrik mavi lamba, saklanan Pamuk
    rozet: 'Yeni',
    // Sesler bozuk: düzelene kadar menüde yok
    arsiv: true,
  },
  {
    id: 'giysin',
    arsiv: true, // 25 Aralık 2026: Barış kaldırttı; yeni sürümü baştan yapılacak
    enCokYas: 4,
    ad: 'Kino Ne Giysin?',
    adres: './giysin/',
    renk: '#5BB8F0',
    // karlı tepeler ve kış giysileriyle Kino (ekip/giysin/kart.cjs)
    rozet: 'Yeni',
  },
  {
    id: 'otobus',
    ad: 'Lezzet Otobüsü',
    adres: './otobus/',
    renk: '#5FB4DC',
    rozet: '2 aşama',
    genis: true,
    arsiv: true,
  },
];

/** Seçili yaşa göre menüde görünen kartlar (yaş seçilmediyse hepsi) */
export const yasaGore = (kartlar: OyunKarti[], yas: number | null): OyunKarti[] => kartlar.filter((k) => yas === null || !k.enCokYas || yas <= k.enCokYas);

/** Menüde görünen kartlar (web ve uygulamada aynı kartlar; geniş Otobüs kartı hep sonda). */
export function menuOyunlari(uygulama: boolean): OyunKarti[] {
  let hepsi = OYUNLAR.filter((k) => !k.arsiv);
  // Kitaplar: geniş Pasta kartından önce (bayrak açılınca)
  if (KITAP_MENUDE) hepsi = [...hepsi.filter((k) => !k.genis), KITAP_KARTI, ...hepsi.filter((k) => k.genis)];
  if (PATI_MENUDE) hepsi = [{ id: 'pati', ad: 'Minik Dostlarım', adres: './pati/', renk: '#83D6BF' }, ...hepsi];
  // İngilizceye Merhaba: Harf Atölyesi'nin hemen ardından (bayrak açılınca)
  if (INGILIZCE_MENUDE) {
    const sira = hepsi.findIndex((k) => k.id === 'alfabe') + 1;
    hepsi = [...hepsi.slice(0, sira), INGILIZCE_KARTI, ...hepsi.slice(sira)];
  }
  if (!uygulama) return hepsi;
  return hepsi.filter((k) => !k.uygulamadaYok);
}

/**
 * Kino'nun Otobüsü (dondurma): artık ayrı menü kartı yok, Otobüs oyununun 1. aşaması (otobus/). true: sayfası uygulama
 * derlemesine girer (vite.config.ts → UYGULAMADA_YOK bu bayrağa bağlı).
 */
export const KINO_OTOBUS_MENUDE = true;
export const PATI_MENUDE = true;
/**
 * Kitaplar (ilk kitap "Kino Okula Başlıyor", kitap/): Barış görünce true olur. false: menüde yok, sayfa uygulama
 * derlemesine girmez (vite.config.ts → UYGULAMADA_YOK); web'de yalnız /kitap/ adresinden açılır.
 * KALAN İŞ (açmadan önce): 11 kartlık menü ızgarası (uygulama.css → data-adet='11') ve kart resmi (kapak çizimi gelince
 * zemin: kitap kapağı). Şimdilik kart düz renk.
 */
export const KITAP_MENUDE = true;
/**
 * Ceren Öğretmen ile İngilizceye Merhaba (ingilizce/; plan: ekip/ingilizce/PLAN.html). Baştan yapılıyor (17 Kasım 2026).
 * false: menüde yok, sayfa uygulama derlemesine girmez (vite.config.ts → UYGULAMADA_YOK); web'de yalnız /ingilizce/
 * adresinden açılır. 22 Kasım 2026: Barış "oyunu aç, İngilizce kısmını" dedi; kapak (oyun-kapaklari/ingilizce.webp) hazır.
 * Kilit: kart ve ilk ada ücretsiz, öbür adalar abonelikle (src/engine/erisim.ts → ingilizce/*).
 */
export const INGILIZCE_MENUDE = true;
export const INGILIZCE_KARTI: OyunKarti = {
  id: 'ingilizce',
  ad: 'İngilizce',
  // "İngilizce" kaydı gelene kadar (18 Ocak) hoparlör eski kaydı söyler
  ses: 'Ceren Öğretmen ile İngilizceye Merhaba',
  adres: './ingilizce/',
  renk: '#bfe4f7',
  rozet: 'Yeni',
};
export const KITAP_KARTI: OyunKarti = {
  id: 'kitap',
  ad: 'Hikâyeler',
  adres: './kitap/',
  renk: '#E2683C',
  rozet: 'Yeni',
};
