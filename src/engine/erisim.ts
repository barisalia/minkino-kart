/**
 * Erişim: hangi oyun / bölüm ücretsiz, hangisi abonelikle (Minkino Premium).
 *
 * TEK TABLO: aşağıdaki `ERISIM`. Değiştirmek için yalnız burayı düzenleyin.
 * - Anahtar: oyun kimliği (ana menü kartının `id`'si: 'kartlar', 'pazar' …) ya da bölümlü oyunlarda
 *   'oyun/bolum' ('macera/elektrik', 'film/mino-karpuz').
 * - 'oyun/*': o oyunun tabloda adı geçmeyen (yeni eklenen dahil) bütün bölümleri.
 * - Tabloda hiç geçmeyen içerik aboneliklidir ("gerisi abonelikle").
 *
 * Kilitler yalnız mağaza uygulamasında ve satın alma anahtarı varken çalışır (src/kabuk/ortam.ts → kilitlerEtkin).
 * Web sitesinde her şey açıktır.
 */
import { kilitlerEtkin } from '../kabuk/ortam';

export type Erisim = 'ucretsiz' | 'abonelik';

export const ERISIM: Record<string, Erisim> = {
  // ---- Barış 2026-11-16: yeni düzen. Eski oyunlar bütünüyle premium; ana oyun ve etkinliklerde başı ücretsiz.
  // Eski oyunlar (tanıtımda yok, deneme yok): Bil Bakalım, Pazar, Çiz Canlansın, Sesli Maceralar, Giysin, Otobüs
  kartlar: 'abonelik',
  macera: 'abonelik',
  giysin: 'abonelik',
  otobus: 'abonelik',
  // Minik Dostlarım (pati-yeni): ilk 3 gün ücretsiz, 4. günden sonrası premium (pati-yeni/main.js 'uyu')
  pati: 'ucretsiz',
  'pati/gun-1': 'ucretsiz',
  'pati/gun-2': 'ucretsiz',
  'pati/gun-3': 'ucretsiz',
  // Minik Şef: en güzel oyun, bol ücretsiz: ilk 3 gün (restoran/gun-N, aşağıda), sonrası premium
  sef: 'ucretsiz',
  'restoran/gun-3': 'ucretsiz',
  // Kino'yla Sen Seç: 1. bölüm (Kino'nun Bir Günü) ücretsiz, Fırtına Geliyor premium
  'kino-ile-sen-sec': 'ucretsiz',
  'kino-ile-sen-sec/bir-gun': 'ucretsiz',
  'kino-ile-sen-sec/*': 'abonelik',
  // Harf Atölyesi: dersler okuldaki ses grubu sırasıyla gelir (A N E T İ L · O K U R I M · …); ilk dört harf ücretsiz:
  // A (01), N (17), E (06), T (24). Barış 20 Kasım 2026 (önceden A, B, C, Ç). Bu dört harfle "anne, at, et, nane, tane" okunur.
  // Hece oyunlarından Trambolin ücretsiz, Manyetik Pano premium.
  alfabe: 'ucretsiz',
  // Minik Doktor (Minkino Kliniği): bütünüyle premium, ücretsiz vakası yok (Barış 23 Kasım 2026: "tamamen kilitli premium").
  // Menü kartı kilitli; sayfaya doğrudan gelinirse giriş de sorar (doktor/src/giris.ts).
  doktor: 'abonelik',
  'doktor/*': 'abonelik',
  // Dört maceranın açılış deneyleri ücretsiz. Eski istasyonlar ve devam deneyleri üyelikle açılır.
  deney: 'ucretsiz',
  'deney/prizma': 'ucretsiz',
  'deney/buz-kapak': 'ucretsiz',
  'deney/sut': 'ucretsiz',
  'deney/roket': 'ucretsiz',
  'deney/*': 'abonelik',
  'alfabe/harf-01': 'ucretsiz',
  'alfabe/harf-17': 'ucretsiz',
  'alfabe/harf-06': 'ucretsiz',
  'alfabe/harf-24': 'ucretsiz',
  'alfabe/hece-trambolin': 'ucretsiz',
  // Hece Evleri: ses grubu sırasındaki ilk dört ünsüz (N, T, L, K) ücretsiz, diğer 16 harf premium.
  // Barış 20 Kasım 2026 (önceden L, K, N, M). M'ye bu cihazda başlamış çocukta M açık kalır (alfabe/src/hece-evleri.ts).
  'alfabe/hece-evleri-n': 'ucretsiz',
  'alfabe/hece-evleri-t': 'ucretsiz',
  'alfabe/hece-evleri-l': 'ucretsiz',
  'alfabe/hece-evleri-k': 'ucretsiz',
  'alfabe/*': 'abonelik',
  // Matematik Atölyesi: Sayı masası ücretsiz; Şekil, Ölçü, Fener premium
  matematik: 'ucretsiz',
  'matematik/sayi': 'ucretsiz',
  // yeni Matematik: Dolmuş ücretsiz, öbür dördü (misir, uctu, asansor, kopru) premium
  'matematik/dolmus': 'ucretsiz',
  'matematik/*': 'abonelik',
  // Okula Hazırlanalım: ilk 2 okul günü ücretsiz, sonrası premium
  hazirlik: 'ucretsiz',
  'hazirlik/gun-1': 'ucretsiz',
  'hazirlik/gun-2': 'ucretsiz',
  'hazirlik/*': 'abonelik',
  // Ceren Öğretmen ile İngilizceye Merhaba: 1. ünite (Çiftlik: 3 ders, oyunlar, albüm) ücretsiz; diğer üniteler premium
  // (kilit ada haritasında sorulur: ingilizce/src/ekranlar/adalar.ts → erisimKimligi)
  ingilizce: 'ucretsiz',
  'ingilizce/unite-01': 'ucretsiz',
  'ingilizce/*': 'abonelik',
  // Kitaplar: Okula Başlıyor, Doktora Gidiyor, Kurabiye Yapıyor ücretsiz; diğerleri premium
  kitap: 'ucretsiz',
  'kitap/okul': 'ucretsiz',
  'kitap/doktor': 'ucretsiz',
  'kitap/kurabiye': 'ucretsiz',
  'kitap/*': 'abonelik',
  // Etkinlik Kitapları (Barış, 24 Aralık 2026): her yaşın kolay kitabı (Başlangıç) ücretsiz, Tatlı Adımlar ile Minik
  // Ustalar premium. Menü kartı açıktır; kilit rafta kitabın üstündedir (etkinlik/src/raf.ts)
  etkinlik: 'ucretsiz',
  'etkinlik/y2-baslangic': 'ucretsiz',
  'etkinlik/y3-baslangic': 'ucretsiz',
  'etkinlik/y4-baslangic': 'ucretsiz',
  'etkinlik/y5-baslangic': 'ucretsiz',
  'etkinlik/*': 'abonelik',
  // Video çizgi filmler (izle/, src/video/videolar.ts; Barış 2026-11-10: menüde yalnız Bisiklet): Bisiklet ücretsiz
  'izle/kino-bisiklet': 'ucretsiz',
  'izle/*': 'abonelik',
  // Çizgi Filmler (eski canlı filmler, film/; 2026-11-10'dan beri menüde ve uygulama paketinde yok): yalnız "Mino'nun Karpuzu" ücretsiz
  'film/mino-karpuz': 'ucretsiz',
  'film/*': 'abonelik',
  // Kino ve Ailesi (Seri 2, Çizgi Filmler içinde yeni dizi; ÖNERİ, menüde değil: film/src/film2/katalog.ts → SERI2_MENUDE):
  // Bölüm 1 ücretsiz, gerisi 'film/*' ile abonelikle
  'film/seri2-bolum-01': 'ucretsiz',
  // Sesli Maceralar: bütünüyle premium (yukarıda)
  'macera/*': 'abonelik',
  // Bütünüyle abonelikle
  pazar: 'abonelik',
  // Mino'nun Pazarı bölümleri (Oyna, Meyve Suyu, Tart Bakalım): oyunla birlikte abonelikle. DİKKAT: bu satırı kod
  // sorgulamaz; Pazar'ın tamamı ana menü kartının kilidiyle ('pazar') kapanır. Tart'ı ayrı açmak için yalnız burayı
  // değiştirmek yetmez, pazar açılışında da erisimVarMi('pazar/tart') gerekir.
  'pazar/tart': 'abonelik',
  canlan: 'abonelik',
  pasta: 'abonelik',
  dedektif: 'abonelik',
  // Dedektif Mino vakaları: hepsi abonelikle (Vaka 3 yayında: dedektif/src/mantik3.ts → VAKA3_YAYINDA; dosyaya
  // dokununca dedektif/<vaka> sorulur: dedektif/src/ekranlar.ts)
  'dedektif/vaka2': 'abonelik',
  'dedektif/vaka3': 'abonelik',
  'dedektif/*': 'abonelik',
  // Kino Ne Giysin?: bütünüyle premium (yukarıda)
  'giysin/*': 'abonelik',
  // Kino'nun Otobüsü: Gün 1 (Mino'lu öğretici, akşam sayımı, ilk iki otobüs süsü) ücretsiz; Gün 2-3 ve kalan süsler
  // abonelikle ('kino-otobus/susler'). Yaş ayarı kilitlenmez.
  'kino-otobus/*': 'abonelik',
  // Pati Dükkânı v2: başlangıç (vitrin, 3 başlangıç yavrusu, salon, eşyalar, süsler, ziyaretçiler) ücretsiz; yeni köşeler
  // (pati/kose-kemirgen, -akvaryum, -kus, -bahce, -surungen) abonelikle: kilit yalnız katalogda köşe alırken (magaza.ts)
  'pati/*': 'abonelik',
  // Otobüs (otobus/): tek menü kartı, içinde iki aşama. Kart açık (Dondurma'nın Gün 1'i ücretsiz); her aşama kendi
  // kuralıyla: Dondurma = 'kino-otobus/…', Pasta = 'pasta' (abonelikle)
  // Tıkır Tıkır Lokanta: Gün 1 ve Gün 2 (salata, menemen, yıka, ilk alım) ücretsiz; Gün 3 ve sonrası abonelikle
  // (ekip/senaryo/RESTORAN.md §6d; kilit P4'te gün geçişinde ve defterde sorulur)
  'restoran/gun-1': 'ucretsiz',
  'restoran/gun-2': 'ucretsiz',
  'restoran/*': 'abonelik',
};

/** Tablodan bir içeriğin erişim türü (oyun ya da 'oyun/bolum') */
export function erisimTuru(id: string, tablo: Record<string, Erisim> = ERISIM): Erisim {
  if (tablo[id]) return tablo[id];
  const i = id.indexOf('/');
  if (i > 0) {
    const oyun = id.slice(0, i);
    return tablo[`${oyun}/*`] ?? tablo[oyun] ?? 'abonelik';
  }
  // bölümlü oyun (tabloda yalnız bölümleri var): bir bölümü bile ücretsizse oyun açılır, kilit bölümlerde
  if (Object.entries(tablo).some(([k, v]) => k.startsWith(`${id}/`) && v === 'ucretsiz')) return 'ucretsiz';
  return 'abonelik';
}

/** Kilit kararı (saf): kilitler etkin değilse ya da abonelik varsa her şey açık */
export function kilitliMi(id: string, d: { etkin: boolean; premium: boolean }, tablo: Record<string, Erisim> = ERISIM): boolean {
  if (!d.etkin || d.premium) return false;
  return erisimTuru(id, tablo) === 'abonelik';
}

// ---------------------------------------------------------------- abonelik durumu (son bilinen)

/** Son bilinen abonelik durumu: localStorage'da (uygulamada @capacitor/preferences'a da yansır; çevrimdışında bu kullanılır) */
export const ABONELIK_ANAHTARI = 'minkino-abonelik-v1';
export const ERISIM_OLAYI = 'minkino:erisim';

interface Kayit {
  premium: boolean;
  /** son doğrulama (ms) */
  zaman: number;
}

/** Kayıt yoksa (ilk açılış) null: "kapalı olduğu biliniyor" ile "hiç sorulmadı" ayrıdır (Premium kutlaması) */
function oku(): Kayit | null {
  try {
    const o = JSON.parse(localStorage.getItem(ABONELIK_ANAHTARI) ?? 'null') as Partial<Kayit> | null;
    return o ? { premium: o.premium === true, zaman: Number(o.zaman) || 0 } : null;
  } catch {
    return null;
  }
}

let premium = oku()?.premium ?? false;

// ---------------------------------------------------------------- mağaza inceleme kilidi

/**
 * Mağaza inceleme ekibi (Google Play / App Store) satın alamaz, deneme başlatamaz: Anne Baba sayfası → "İnceleme kodu"
 * ile bu cihazda bütün içerik açılır (kod denetimi: src/abonelik/inceleme.ts). Mağazanın abonelik durumundan
 * bağımsızdır: RevenueCat "premium yok" dese de açık kalır.
 */
export const INCELEME_ANAHTARI = 'minkino-inceleme';

function incelemeOku(): boolean {
  try {
    return localStorage.getItem(INCELEME_ANAHTARI) === '1';
  } catch {
    return false;
  }
}

let inceleme = incelemeOku();

/** İnceleme kilidi bu cihazda açık mı */
export const incelemeAcikMi = () => inceleme;

/** İnceleme kilidini açar: kaydedilir ve sayfaya duyurulur (kilit rozetleri kalkar) */
export function incelemeAc() {
  const degisti = !inceleme;
  inceleme = true;
  try {
    localStorage.setItem(INCELEME_ANAHTARI, '1');
  } catch {
    /* gizli sekme: bu sayfa boyunca açık */
  }
  if (degisti && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(ERISIM_OLAYI, { detail: { premium: true } }));
}

/** Premium erişim var mı: mağazadaki abonelik ya da inceleme kilidi */
export const premiumMu = () => premium || inceleme;

// ---------------------------------------------------------------- "Artık Premium'sun!" kutlaması

/** Kutlama bekliyor işareti: Premium yeni açılınca konur, kutlama gösterilirken silinir (src/abonelik/kutlama.ts) */
export const KUTLAMA_ANAHTARI = 'minkino-kutlama';
/** Cihazda hiç kayıt yokken gelen abonelik ancak bu kadar yakında başladıysa "yeni açıldı" sayılır */
export const YENI_ABONELIK_MS = 3 * 24 * 60 * 60 * 1000;

/** Durum nereden geldi: 'satin-alma' bu cihazda yeni alındı; 'geri-yukle' eski abonelik geri geldi; 'magaza' mağaza bildirdi */
export type DurumKaynagi = 'satin-alma' | 'geri-yukle' | 'magaza';

/**
 * Premium yeni mi açıldı (saf; birim testi için). Kutlama yalnız kapalı → açık geçişinde, bir kez:
 * - Kayıtta zaten açıksa (eski abone, güncellemeden sonraki ilk açılış) kutlanmaz.
 * - "Satın alımları geri yükle" yeni bir abonelik değildir, kutlanmaz.
 * - Cihazda hiç kayıt yoksa (yeni kurulum) aboneliğin mağazadaki ilk başlangıcına bakılır: hediye kodunu kullanıp
 *   uygulamayı yeni kuran kutlanır; eski aboneliğiyle yeni telefona geçen kutlanmaz. Başlangıç bilinmiyorsa kutlanmaz.
 */
export function yeniAcildiMi(onceki: boolean | null, yeni: boolean, kaynak: DurumKaynagi, baslangic: number | undefined, simdi: number): boolean {
  if (!yeni || onceki === true || kaynak === 'geri-yukle') return false;
  if (kaynak === 'satin-alma') return true;
  const eski = baslangic !== undefined && simdi - baslangic > YENI_ABONELIK_MS;
  return onceki === false ? !eski : baslangic !== undefined && !eski;
}

/** Gösterilmeyi bekleyen kutlama var mı */
export function kutlamaBekliyorMu(): boolean {
  try {
    return premium && localStorage.getItem(KUTLAMA_ANAHTARI) === '1';
  } catch {
    return false;
  }
}

/** Kutlama gösteriliyor: işaret silinir, bir daha çıkmaz */
export function kutlamaGosterildi(): void {
  try {
    localStorage.removeItem(KUTLAMA_ANAHTARI);
  } catch {
    /* gizli sekme */
  }
}

/**
 * Mağazadan gelen yeni durum: kaydedilir, değiştiyse sayfaya duyurulur (kilit rozetleri yenilenir).
 * `baslangic`: aboneliğin mağazadaki ilk başlangıcı (ms; biliniyorsa).
 */
export function premiumAyarla(v: boolean, kaynak: DurumKaynagi = 'magaza', baslangic?: number) {
  const degisti = v !== premium;
  const kayitli = oku();
  if (yeniAcildiMi(premium || (kayitli?.premium ?? null), v, kaynak, baslangic, Date.now())) {
    try {
      localStorage.setItem(KUTLAMA_ANAHTARI, '1');
    } catch {
      /* gizli sekme */
    }
  }
  premium = v;
  try {
    localStorage.setItem(ABONELIK_ANAHTARI, JSON.stringify({ premium: v, zaman: Date.now() } satisfies Kayit));
  } catch {
    /* gizli sekme */
  }
  if (degisti && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(ERISIM_OLAYI, { detail: { premium: v } }));
}

/** Erişim değişince (satın alma, geri yükleme, mağazadan gelen durum) çağrılır; bırakma fonksiyonu döner */
export function erisimDinle(fn: () => void): () => void {
  window.addEventListener(ERISIM_OLAYI, fn);
  return () => window.removeEventListener(ERISIM_OLAYI, fn);
}

/** Bu içerik şu an kilitli mi */
export const kilitli = (id: string): boolean => kilitliMi(id, { etkin: kilitlerEtkin(), premium: premiumMu() });
