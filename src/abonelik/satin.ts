/**
 * Satın alma sağlayıcısı: abonelik ekranı yalnız bu arayüzü bilir.
 * - Uygulamada: RevenueCat (src/abonelik/revenuecat.ts; yalnız uygulama derlemesinde pakete girer).
 * - Test (?test=1&uygulama=…): sahte sağlayıcı (src/abonelik/sahte.ts), gerçek SDK çağrısı yok.
 * - Web sitesinde ya da anahtar yokken: null → abonelik ekranı "yakında" der.
 * - Anahtar var ama kurulum hata verdi: yine null; kilitler kapanmadığı için abonelik ekranı "mağazaya ulaşılamıyor" der.
 *
 * Fiyatlar uygulamaya yazılmaz: mağazanın yerel fiyatı (priceString) RevenueCat paketinden gelir.
 */
import { cevir } from '../dil/tercih';
import { premiumAyarla } from '../engine/erisim';
import { SAHTE_UYGULAMA, satinAlmaAnahtari, UYGULAMA_DERLEMESI, uygulamaPlatformu, type Platform } from '../kabuk/ortam';

export type PlanId = 'aylik' | 'yillik';

export interface Plan {
  id: PlanId;
  /** Mağazanın yerel fiyatı: "₺99,99" */
  fiyat: string;
  /** Yıllık planda aylığa düşen (mağazadan; yoksa hesaplanır) */
  ayBasi: string | null;
  /** Ücretsiz deneme süresi (gün); yoksa null */
  denemeGun: number | null;
  /** İndirimli giriş teklifi (lansman) varsa mağazanın asıl fiyatı: fiyat teklif fiyatıdır, bu üstü çizili gösterilir */
  normal?: string;
}

/** Mağazadaki abonelik: açık mı, ilk ne zaman başladı (ms; mağaza söylüyorsa) */
export interface MagazaDurumu {
  premium: boolean;
  baslangic?: number;
}

export type SatinSonuc = 'tamam' | 'iptal' | 'hata';

export interface Saglayici {
  /** Mağazadaki planlar (yüklenemezse hata atar) */
  planlar(): Promise<Plan[]>;
  satinAl(id: PlanId): Promise<SatinSonuc>;
  /** Geri yükleme sonrası abonelik var mı */
  geriYukle(): Promise<boolean>;
  /** Mağazadan güncel durumu sorar (çevrimdışıysa hata atar; son bilinen durum geçerli kalır) */
  durumSor(): Promise<MagazaDurumu>;
  /**
   * Yalnız iOS: Apple'ın hediye/teklif kodu penceresini açar. Kod kullanılınca abonelik mağazadan gelir
   * (müşteri bilgisi dinleyicisi premiumAyarla'yı çağırır). Android'de kod Google Play'in kendi sayfasında girilir.
   */
  kodKullan?(): Promise<'acildi' | 'hata'>;
}

/** Google Play'de hediye/promosyon kodu sayfası (kod girildikten sonra abonelik hesaba gelir) */
export const PLAY_KOD_ADRESI = 'https://play.google.com/redeem';

let hazir: Promise<Saglayici | null> | null = null;

async function kur(p: Platform, anahtar: string): Promise<Saglayici | null> {
  if (SAHTE_UYGULAMA) return (await import('./sahte')).sahteSaglayici();
  if (UYGULAMA_DERLEMESI) return (await import('./revenuecat')).revenueCatSaglayici(p, anahtar);
  return null;
}

/** Sağlayıcı (bir kez kurulur); web'de ya da anahtar yokken null */
export function saglayici(): Promise<Saglayici | null> {
  if (hazir) return hazir;
  const p = uygulamaPlatformu();
  const anahtar = satinAlmaAnahtari(p);
  // kurulum hata verirse sonuç saklanmaz: bir sonraki çağrı (ör. "Tekrar dene") yeniden kurar
  hazir = p && anahtar ? kur(p, anahtar).catch((e) => (console.warn('Satın alma kurulamadı', e), (hazir = null), null)) : Promise.resolve(null);
  return hazir;
}

/**
 * Sayfa açılınca: mağazadan güncel abonelik durumunu sorar ve kaydeder (kilit rozetleri buna göre yenilenir).
 * Çevrimdışıysa son bilinen durum kalır.
 */
export async function durumuTazele(): Promise<void> {
  const s = await saglayici();
  if (!s) return;
  try {
    const d = await s.durumSor();
    premiumAyarla(d.premium, 'magaza', d.baslangic);
  } catch {
    /* çevrimdışı: son bilinen durum geçerli */
  }
}

/** Gün sayısı → "7 gün", "1 hafta" gibi değil: her zaman gün ("7 gün ücretsiz dene") */
export function denemeGunu(birim: string | undefined, sayi: number | undefined): number | null {
  if (!birim || !sayi || sayi <= 0) return null;
  const u = birim.toUpperCase();
  if (u.startsWith('DAY') || u === 'D') return sayi;
  if (u.startsWith('WEEK') || u === 'W') return sayi * 7;
  if (u.startsWith('MONTH') || u === 'M') return sayi * 30;
  if (u.startsWith('YEAR') || u === 'Y') return sayi * 365;
  return null;
}

/**
 * Ekranda gösterilecek deneme (gün; yoksa null). iOS'ta ürünün denemesi her kullanıcıya açık değildir (daha önce
 * deneyen Apple Kimliği hemen öder): `uygun` mağazanın bu kullanıcı için cevabıdır, yalnız açıkça true ise deneme
 * gösterilir; bilinmiyorsa deneme vaat edilmez. Android'de mağaza zaten yalnız hakkı olan teklifi verir.
 */
export function gosterilecekDeneme(gun: number | null, ios: boolean, uygun: boolean | undefined): number | null {
  if (!gun) return null;
  if (ios && uygun !== true) return null;
  return gun;
}

/** Yıllık fiyatın aylığı (mağaza vermezse): para birimiyle biçimlenir */
export function ayaBol(fiyat: number, paraBirimi: string): string | null {
  if (!(fiyat > 0) || !paraBirimi) return null;
  try {
    return new Intl.NumberFormat(cevir('tr-TR', 'en-US'), { style: 'currency', currency: paraBirimi, maximumFractionDigits: 2 }).format(Math.floor((fiyat / 12) * 100) / 100);
  } catch {
    return null;
  }
}
