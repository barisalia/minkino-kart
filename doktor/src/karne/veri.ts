// Minik Doktor · sağlık karnesi ve doktor rozetleri (DOKTOR-PLAN 2B-7 ve 2B-8). Bekleme odasındaki karne kitabından açılır.
// Her hastanın bir sayfası var:
// - Sol sayfa: hastanın portresi ve iyileştirdiği her dertten bir çıkartma (yuva yuva; iyileşmemiş dert boş yuva).
// - Sağ sayfa: bant deseni seçimi (yıldız, kalp, pati, gökkuşağı; seçilen bant portrenin köşesine yapışır) ve damga (dokununca
//   sayfaya basılır, izi kalır).
// - Son sayfa: rozetler (sekiz rozet; kazanılan yuvasında, kazanılmayanın yuvası boş). Kazanılan rozet ayrıca bekleme odasında
//   Kino'nun önlüğünde görünür.
// Var olan çizimler: hasta portreleri (serbest muayene), vaka çıkartmaları (bekleme odası panosu), bantlar ve damga (Dikenli Pati).
// Yeni çizimler Astra'dan (Paket Doktor-1.2-D): karne fonu, rozet sayfası fonu, odadaki karne kitabı, sekiz rozet.
// Saf veri ve hesap; DOM yok.
import { GORUNEN_HASTALAR, GORUNEN_VAKALAR, HASTALAR, TUM_VAKALAR, VAKA_HASTASI, type HastaAdi, type VakaAdi } from '../klinik/veri';
import type { Kutu, Nokta } from '../vaka/veri';

// ——————————————————————————— sayfalar
export type Sayfa = HastaAdi | 'rozet';
/** gizli hastanın (klinik/veri.ts) sayfası ve sekmesi yok; eski kayıttaki bandı ve damgası silinmez */
export const SAYFALAR: readonly Sayfa[] = [...GORUNEN_HASTALAR, 'rozet'];
/** hastanın dertleri (çıkartma yuvaları): ilk dalga ve ikinci dalga, sırasıyla; en çok üç yuva */
export const dertleri = (h: HastaAdi): VakaAdi[] => TUM_VAKALAR.filter(v => VAKA_HASTASI[v] === h).slice(0, 3);

// ——————————————————————————— yerleşim (sahne pikseli 2048 × 1152; karne fonu bu ölçülerle çizilir)
export const PORTRE = { x: 520, y: 400, cap: 380 } as const;
export const CIKARTMA_YUVALARI: readonly Nokta[] = [{ x: 300, y: 720 }, { x: 520, y: 720 }, { x: 740, y: 720 }];
export const CIKARTMA_CAP = 190;
/** seçilen bandın portrenin köşesine yapıştığı yer ve açısı */
export const BANT_YERI = { x: 680, y: 560, g: 300, y2: 125, aci: -22 } as const;
export const BANTLAR = ['bant-yildiz', 'bant-kalp', 'bant-pati', 'bant-gokkusagi'] as const;
export type Bant = (typeof BANTLAR)[number];
/** sağ sayfada bant seçimi: iki sıra, ikişer */
/** sıralar arası 225: telefonda (ölçek 0,34) dokunma kutusu 200 → 68 pt (önce 125 → 42 pt; ölçüm 26 Kasım) */
export const BANT_SECIMI: Readonly<Record<Bant, Nokta>> = { 'bant-yildiz': { x: 1320, y: 300 }, 'bant-kalp': { x: 1680, y: 300 }, 'bant-pati': { x: 1320, y: 525 }, 'bant-gokkusagi': { x: 1680, y: 525 } };
/** bandın çizimi 300 × 125; dokunma kutusu 300 × 200 (çizim ortada) */
export const BANT_SECIM_BOYU = { g: 300, y: 125 } as const;
export const BANT_DOKUNMA = { g: 300, y: 200 } as const;
/** damga: yastığın üstünde durur; dokununca sağ sayfaya basılır */
export const DAMGA_YERI: Nokta = { x: 1720, y: 720 };
export const DAMGA_IZI: Nokta = { x: 1330, y: 760 };
export const DAMGA_BOYU = 230;
/** sayfa sekmeleri: kitabın altında yuvarlak portreler (telefonda en az 64 pt: 190 sahne pikseli), son sekme rozetler */
export const SEKME_BOYU = 190;
export const SEKMELER = Object.fromEntries(SAYFALAR.map((s, i) => [s, { x: 1021 + (i - (SAYFALAR.length - 1) / 2) * 216, y: 1020 }])) as Readonly<Record<Sayfa, Nokta>>;
/** rozet sayfasının sekiz yuvası (iki sayfada dörder) */
export const ROZET_YUVALARI: readonly Nokta[] = [{ x: 300, y: 360 }, { x: 740, y: 360 }, { x: 300, y: 740 }, { x: 740, y: 740 }, { x: 1300, y: 360 }, { x: 1740, y: 360 }, { x: 1300, y: 740 }, { x: 1740, y: 740 }];
export const ROZET_CAP = 260;

// ——————————————————————————— rozetler
export const ROZETLER = ['ilk-hasta', 'ilk-dis', 'uc-hasta', 'bes-hasta', 'cesur', 'kasif', 'canta', 'on-hasta'] as const;
export type Rozet = (typeof ROZETLER)[number];
export interface RozetDurumu { iyilesen: readonly VakaAdi[]; /** art arda yarıda bırakılmadan biten vaka */ seri: number; sirSayisi: number; cantaAcildi: boolean; }
/** kazanılmış rozetler (sırasıyla) */
export function rozetler(d: RozetDurumu): Rozet[] {
  const n = new Set(d.iyilesen).size;
  const kosul: Readonly<Record<Rozet, boolean>> = {
    'ilk-hasta': n >= 1,
    'ilk-dis': d.iyilesen.includes('mino'),
    'uc-hasta': n >= 3,
    'bes-hasta': n >= 5,
    cesur: d.seri >= 3,                                  // "hiç bırakmadan": art arda üç vaka yarıda bırakılmadan
    kasif: d.sirSayisi >= 5,                             // bekleme odasının beş gizli sürprizi
    canta: d.cantaAcildi,                                // dev çantayı ilk açış
    'on-hasta': GORUNEN_VAKALAR.every(v => d.iyilesen.includes(v)),
  };
  return ROZETLER.filter(r => kosul[r]);
}
export const yeniRozetler = (once: readonly Rozet[], simdi: readonly Rozet[]): Rozet[] => simdi.filter(r => !once.includes(r));

// ——————————————————————————— kayıt (karne seçimleri ve rozet ilerlemesi)
export const KARNE_ANAHTARI = 'minkino-doktor-karne-v1';
export interface KarneKaydi { s: 1; bant: Partial<Record<HastaAdi, Bant>>; damga: HastaAdi[]; seri: number; canta: boolean; gorulenRozet: Rozet[]; /** kontrol ziyareti biten hastalar (sayfasında "kontrol" damgası) */ kontrol?: HastaAdi[]; }
const hastaMi = (x: unknown): x is HastaAdi => typeof x === 'string' && (HASTALAR as readonly string[]).includes(x);
const bantMi = (x: unknown): x is Bant => typeof x === 'string' && (BANTLAR as readonly string[]).includes(x);
const rozetMi = (x: unknown): x is Rozet => typeof x === 'string' && (ROZETLER as readonly string[]).includes(x);
export function karneOku(metin: string | null): KarneKaydi {
  const bos: KarneKaydi = { s: 1, bant: {}, damga: [], seri: 0, canta: false, gorulenRozet: [], kontrol: [] };
  try {
    const v = JSON.parse(metin ?? '') as Record<string, unknown>;
    const bant: Partial<Record<HastaAdi, Bant>> = {};
    if (v.bant && typeof v.bant === 'object') for (const [h, b] of Object.entries(v.bant as Record<string, unknown>)) if (hastaMi(h) && bantMi(b)) bant[h] = b;
    return {
      s: 1, bant,
      damga: Array.isArray(v.damga) ? [...new Set(v.damga.filter(hastaMi))] : [],
      seri: typeof v.seri === 'number' && Number.isFinite(v.seri) ? Math.max(0, Math.floor(v.seri)) : 0,
      canta: v.canta === true,
      gorulenRozet: Array.isArray(v.gorulenRozet) ? [...new Set(v.gorulenRozet.filter(rozetMi))] : [],
      kontrol: Array.isArray(v.kontrol) ? [...new Set(v.kontrol.filter(hastaMi))] : [],
    };
  } catch { return bos; }
}
export const karneYaz = (k: KarneKaydi): string => JSON.stringify(k);
export const bantSec = (k: KarneKaydi, h: HastaAdi, b: Bant): KarneKaydi => ({ ...k, bant: { ...k.bant, [h]: b } });
export const damgala = (k: KarneKaydi, h: HastaAdi): KarneKaydi => (k.damga.includes(h) ? k : { ...k, damga: [...k.damga, h] });
/** kontrol ziyareti bitti: hastanın sayfasına "kontrol" damgası (oda basar; klinik/kontrol.ts) */
export const kontrolDamgasi = (k: KarneKaydi, h: HastaAdi): KarneKaydi => ((k.kontrol ?? []).includes(h) ? k : { ...k, kontrol: [...(k.kontrol ?? []), h] });
/** sol sayfanın sağ üstünde, portrenin yanında: pati damgası ve üstünde küçük yıldız (var olan çizimler: damga-izi, yıldız) */
export const KONTROL_DAMGA = { x: 840, y: 250, boy: 190, yildiz: 84 } as const;
/** vaka bitti (seri artar) ya da yarıda bırakıldı (seri sıfırlanır) */
export const vakaSonu = (k: KarneKaydi, bitti: boolean): KarneKaydi => ({ ...k, seri: bitti ? k.seri + 1 : 0 });
export const cantaAcildi = (k: KarneKaydi): KarneKaydi => (k.canta ? k : { ...k, canta: true });
export const rozetGoruldu = (k: KarneKaydi, r: Rozet): KarneKaydi => (k.gorulenRozet.includes(r) ? k : { ...k, gorulenRozet: [...k.gorulenRozet, r] });

// ——————————————————————————— çizimler
export const KARNE = {
  /** açık karne kitabı: sol sayfada boş portre çerçevesi ve üç kesik çizgili çıkartma yuvası, sağda damga yastığı */ fon: 'karne-fon',
  /** rozet sayfası: iki sayfada dörder boş yuvarlak rozet yuvası */ rozetFon: 'karne-rozet-fon',
  /** bekleme odasındaki karne kitabı (kitaplıkta): durgun ve parıldayan */ oda: ['karne-oda-0', 'karne-oda-1'] as const,
  rozet: Object.fromEntries(ROZETLER.map(r => [r, `rozet-${r}`])) as Readonly<Record<Rozet, string>>,
} as const;
export const KARNE_DOSYALAR: readonly string[] = [KARNE.fon, KARNE.rozetFon, ...KARNE.oda, ...ROZETLER.map(r => KARNE.rozet[r])];
export const KARNE_TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  [KARNE.fon]: [2048, 1152], [KARNE.rozetFon]: [2048, 1152],
  ...Object.fromEntries(KARNE.oda.map(a => [a, [170, 150] as const])),
  ...Object.fromEntries(ROZETLER.map(r => [KARNE.rozet[r], [260, 260] as const])),
};
/** kitap çizimleri saydam zeminde (Paket Doktor-1.2-D2): karne odanın üstünde açılır; bağlarken alfa korunur */
export const KARNE_OPAK: readonly string[] = [];
/** iki kitap çiziminin (hasta ve rozet sayfası) ortak çerçevesi: iki kitap aynı boyda; saydam zeminli çizimler bu kutuya çizilir.
 *  Her cihazda kenardan en az 24 px içeride (iPad 4:3 ve geniş telefon; birim testi ölçer), altında telefonda sekmelere yer kalır. */
export const KITAP_KUTU: Kutu = { sol: 100, ust: 80, g: 1848, y: 840 };
/** bekleme odasındaki karne kitabının yeri: ön sağda yerde, Lokum'un ve Polly'nin (mor) minderlerinin arasında (kitaplıkta Polly örtüyordu;
 *  sağ ön köşede mor mindere biniyordu, yönetici 26 Kasım). Minderlerden ayrı: Lokum'unki x ≤ 1209, mor minder x ≥ 1465. */
export const KARNE_ODA_KUTU: Kutu = { sol: 1303, ust: 995, g: 150, y: 135 };
/** Kino'nun önlüğünde rozetlerin yeri (KINO_KUTU içinde, oranla): en çok üç rozet, en sonuncular */
export const ONLUK_ROZETI = { u: 0.62, v: 0.6, boy: 64, ara: 46 } as const;

/** sözler (Kino'nun klonu) ve efektler (var olanlar) */
export const KARNE_SOZLERI = {
  'kl-karne': 'Sağlık karnemiz! Arkadaşlarının çıkartmaları burada.',
  'kl-rozet': 'Yeni bir rozet! Önlüğüme takıyorum!',
  'kl-bant-sec': 'En sevdiğin bandı seç!',
} as const;
