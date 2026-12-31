// Minik Doktor · vakaların ekrana yerleşimi ve şeritteki alet simgeleri (yönetici, 25 Kasım: "alt dörtte biri boş", "aletler
// yanlış ölçekte ve çiğ").
// 1) iPad'de (4:3) sahne alta yaslanır: alet şeridi ekranın alt kenarına oturur, hasta ve yatak aşağıya kadar iner. Kalan pay
//    yalnız üstte kalır ve duvarın rengiyle uzar (kenarUzat). Ekran yükseklikten biraz daha dolar; yanlardan en çok
//    (2048 − ALT_GORUNUR) / 2 sahne pikseli kırpılır (şeridin ilk yuvası ve Kino'nun yüzü içeride kalır). Geniş telefonda
//    (16:9'dan geniş) değişen bir şey yok.
// 2) Şeritteki alet, kendi yuvasını dolduran iri bir simge olur: çizimin dolu kısmının kutusu (saydam kenarlar hariç) yuvaya
//    sığacak en büyük boya getirilir, uzun ince aletler (termometre) yatırılarak yuvanın genişliğini kullanır. Çizim kırpılmaz,
//    yalnız ölçeklenir ve döndürülür.
import { TEST_MODU } from '../../../src/ui/dom';
import { SAHNE } from '../vaka/veri';

export const ALT_GORUNUR = 1960;
export function altaYasliOlcek(en: number, boy: number): { s: number; sol: number; ust: number } {
  const s = Math.max(Math.min(en / SAHNE.g, boy / SAHNE.y), Math.min(boy / SAHNE.y, en / ALT_GORUNUR));
  // s en çok boy / SAHNE.y: sahne ekrandan uzun olmaz, üst pay sıfır ya da artı
  return { s, sol: (en - SAHNE.g * s) / 2, ust: boy - SAHNE.y * s };
}

/** çizimin tuvali ve dolu kısmının kutusu (x0, y0, x1, y1; tuval pikseli) */
export interface Simge { tuval: readonly [number, number]; dolu: readonly [number, number, number, number]; /** derece */ aci?: number; }
/** şeritteki simgenin hedef boyu (sahne pikseli): yuva 328 × 130, şerit 190 yüksek; simge yuvadan biraz taşabilir */
export const SIMGE_HEDEF = { g: 290, y: 148 } as const;
/** simgenin ölçeği: döndürülmüş dolu kutu hedefe sığar */
export function simgeOlcegi(s: Simge, hedef: { g: number; y: number } = SIMGE_HEDEF): number {
  const w = s.dolu[2] - s.dolu[0], h = s.dolu[3] - s.dolu[1], a = ((s.aci ?? 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a));
  return Math.min(hedef.g / (w * c + h * n), hedef.y / (w * n + h * c));
}
/** resmi düğmenin (g × y) ortasına, dolu kutusu ortalanmış, döndürülmüş ve hedefe sığmış olarak yerleştirir */
export function simgeYerlestir(r: HTMLImageElement, s: Simge, dugme: { g: number; y: number }, hedef: { g: number; y: number } = SIMGE_HEDEF): void {
  const k = simgeOlcegi(s, hedef), cx = ((s.dolu[0] + s.dolu[2]) / 2) * k, cy = ((s.dolu[1] + s.dolu[3]) / 2) * k;
  Object.assign(r.style, {
    position: 'absolute', width: s.tuval[0] * k + 'px', height: s.tuval[1] * k + 'px', left: dugme.g / 2 - cx + 'px', top: dugme.y / 2 - cy + 'px',
    transformOrigin: `${cx}px ${cy}px`, rotate: `${s.aci ?? 0}deg`, maxWidth: 'none',
  });
}
/**
 * Simge ölçüsü çizimin kendisinden: dolu kutu alfadan ölçülür. İnce uzun alet (pamuklu çubuk, termometre) eğik yatar;
 * dik dururken yuvada ince bir çizgi gibi kalıyordu (yönetici, 25 Kasım). Ölçüm 200 px'lik küçük kopyada, bir kez.
 */
export function otoSimge(r: HTMLImageElement | undefined): Simge | undefined {
  if (!r?.naturalWidth) return undefined;
  const W = r.naturalWidth, H = r.naturalHeight, k = Math.min(1, 200 / Math.max(W, H));
  const w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
  const t = document.createElement('canvas'); t.width = w; t.height = h;
  const g = t.getContext('2d', { willReadFrequently: true }); if (!g) return undefined;
  g.drawImage(r, 0, 0, w, h);
  const v = g.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return undefined;
  const dolu = [x0 / k, y0 / k, (x1 + 1) / k, (y1 + 1) / k] as const;
  return { tuval: [W, H], dolu, aci: inceAci(dolu[2] - dolu[0], dolu[3] - dolu[1]) };
}
/** ince uzun alet eğik yatar: dik ince (en/boy 1:2,8'den ince: çubuk, termometre) −65°, yatık ince (3,2:1'den ince) −18°; şişe gibi öbürleri düz */
export const inceAci = (w: number, h: number): number => (h > w * 2.8 ? -65 : w > h * 3.2 ? -18 : 0);
/** şeritteki alet düğmesinin dokunma kutusu: simgeden biraz büyük (telefonda en az 64 pt) */
export const SIMGE_DUGME = { g: 300, y: 200 } as const;

/**
 * Hizalı yerleşim. 'alt' (varsayılan): sahne alta yaslı, pay üstte (duvar uzar). 'ust': sahne üste yaslı (yakın planda başı
 * tuvalin üst kenarına değen hasta kesik görünmesin; Y2), pay altta kalır ama alet şeridi ve Kino o pay kadar aşağı iner,
 * şerit yine ekranın alt kenarına oturur; arada fonun tezgâhı uzar. Değerler sahne pikseli.
 */
export type Hiza = 'alt' | 'ust';
export function hizaliOlcek(en: number, boy: number, hiza: Hiza = 'alt'): { s: number; sol: number; ust: number; ustPay: number; altPay: number; kirp: number } {
  const o = altaYasliOlcek(en, boy), pay = o.ust / o.s, kirp = Math.max(0, -o.sol / o.s);
  return hiza === 'ust' ? { ...o, ust: 0, ustPay: 0, altPay: pay, kirp } : { ...o, ustPay: pay, altPay: 0, kirp };
}
/** sahneye uygular: dönüşüm ve CSS değişkenleri (--ty, --td üst pay, --alt-pay, --kirp; yerlesim.css) */
export function hizaUygula(sahne: HTMLElement, o: ReturnType<typeof hizaliOlcek>): void {
  sahne.classList.add('vk-alta');
  sahne.style.transform = `translate(${o.sol}px, ${o.ust}px) scale(${o.s})`;
  const p = (ad: string, v: number) => sahne.style.setProperty(ad, v.toFixed(1) + 'px');
  p('--ty', o.sol / o.s); p('--td', o.ustPay); p('--alt-pay', o.altPay); p('--kirp', o.kirp);
  p('--serit-kaldir', seritKaldir(o.s));
  // duvar eşyaları üst payı doldurur; pay darsa hiç görünmez (masa-fonu.ts)
  const duvar = Math.min(1.6, o.ustPay / 225);
  sahne.style.setProperty('--duvar', duvar < 0.8 ? '0' : duvar.toFixed(2));
  sahne.classList.toggle('vk-tam-pay', o.ustPay >= UZUN_FON_PAYI);
  p('--hub-iner', Math.min(UZUN_FON_INIS, Math.max(0, 384 - o.ustPay)));
}
/** Muayene odasının uzun fonunda saat y = −346…−39. 4:3 iPad'de yanlar kırpıldığı için pay 318: fon 34 px iner, pencere ve saat bütün
 *  görünür. Pay daha darsa fon gizlenir, yerine sığan pencere ve saat gelir (masa-fonu.ts). */
export const UZUN_FON_PAYI = 314, UZUN_FON_INIS = 34;
/**
 * Alet şeridi ekranın alt kenarından en az SERIT_ALT_PAY CSS pikseli içeride durur (yönetici, 25 Kasım: telefonda kesikti).
 * Şeridin ve yuvadaki aletlerin en alt noktası sahnede y ≈ 1146 (alt kenara 6 sahne pikseli); eksik kalan kadar yukarı alınır.
 */
export const SERIT_ALT_PAY = 12;
/** şerit çiziminin eni ve sağdaki yuvarlak ucun başladığı x (son yuvanın sağ kenarı + yarım ara); vaka/veri.ts SERIT_YUVALARI */
export const SERIT_G = 1500, SERIT_Y = 190;
const YUVA_X = [219, 573, 926, 1281] as const;
/** şerit çiziminin dış kenar çizgisi (üst y 10…14, alt y 175…179) ve sağ ucun eliptik yuvarlaklığı (çizimden ölçüldü) */
export const SERIT_CIZGI = { ust: 10, alt: 180, kalin: 5 } as const;
export const SERIT_UC_YARICAP = { x: 70, y: 85 } as const;
/** n yuvalı şeridin kesildiği x: n. yuvayla (n+1). yuvanın tam ortası */
export const seritKesimi = (n: number): number => Math.round((YUVA_X[n - 1] + YUVA_X[n]) / 2);
export const seritKaldir = (s: number): number => Math.max(0, Math.ceil(SERIT_ALT_PAY / s) - 6);

/**
 * Telefonda tek tutma payı (14 Aralık): elde tutulan her aletin ucu parmaktan en az PARMAK_PAYI CSS pikseli uzakta durur. Önce her vaka
 * kendi payını (0…70 sahne pikseli) kullanıyordu; telefonda 20–40 sahne pikseli yalnız 7–14 CSS piksel ediyor, parmak aleti örtüyordu.
 * Ucu saptan zaten uzak olan alet (büyüteç, cımbız, tüp) olduğu gibi kalır; iPad'de vakanın kendi payı sürer.
 */
export const PARMAK_PAYI = 22, TELEFON_OLCEGI = 0.45;
export function tutmaKaldir(s: number, a: { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number] }, kaldir: number): number {
  if (!(s > 0) || s >= TELEFON_OLCEGI) return kaldir;
  const yan = (a.uc[0] - a.tut[0]) * a.g, ara = (a.tut[1] - a.uc[1]) * a.y, pay = PARMAK_PAYI / s;
  return Math.hypot(yan, ara + kaldir) >= pay ? kaldir : Math.max(kaldir, pay - ara);
}

/**
 * Elde tutulan aletin ucu. Tepsiden alınırken alet tutulduğu yerde durur; parmak uzaklaştıkça iş yapan ucu parmağın hemen üstüne
 * gelir. Böylece çocuk dikeni gösterince cımbız dikende, lekeyi gösterince büyüteç lekede olur (14 Aralık: uç parmaktan 100 px
 * yukarıda çalışıyor, hedefin üstüne basan çocuk ıskalıyordu). Test kipinde fark sabit kalır; akış testleri onunla ölçer.
 */
const tutuslar = new WeakMap<object, { bas: { x: number; y: number }; yol: number }>();
export function elUcu(t: object, parmak: { x: number; y: number }, s: number, a: { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number] }, kaldir: number): { x: number; y: number } {
  const eski = { x: parmak.x + (a.uc[0] - a.tut[0]) * a.g, y: parmak.y - tutmaKaldir(s, a, kaldir) + (a.uc[1] - a.tut[1]) * a.y };
  if (TEST_MODU) return eski;
  let k = tutuslar.get(t);
  if (!k) tutuslar.set(t, k = { bas: parmak, yol: 0 });
  k.yol = Math.max(k.yol, Math.hypot(parmak.x - k.bas.x, parmak.y - k.bas.y));
  const h = Math.max(0, Math.min(1, (k.yol - 24) / 200)), o = h * h * (3 - 2 * h);
  return { x: eski.x + (parmak.x - eski.x) * o, y: eski.y + (parmak.y - Math.max(kaldir, PARMAK_PAYI / Math.max(0.1, s)) - eski.y) * o };
}

/**
 * iPad'in uzun fonu (yönetici, 25 Kasım: "üst üçte bir boş lila duvar"): Astra'dan `<fon>-uzun`, 2048 × 1536. Alt 1152 satırı
 * asıl fonla piksel piksel aynı, üstüne 384 satır duvar ayrıntısı (pencere, saat, raf, çocuk resmi) eklenir; yerler değişmez.
 * Sahne alta yaslı ('alt') olduğu için ek pay yalnız üstte: fon sahnenin 384 px üstünden başlar. Telefonda bu üst kısım ekran
 * dışında kalır. Çizimi gelmemişse asıl fon ve kenarUzat sürer.
 */
export const UZUN_PAY = 384;
/** duvar şeridi (iskelet.ts → duvarUst): inen eşyanın ekran kenarına en az boşluğu ve en çok inişi (iPad mini 140; daha dar payda eşya hastaya değer) */
export const DUVAR_BOSLUK = 10, DUVAR_INIS_EN_COK = 150;
export const uzunFonAdi = (fon: string): string => `${fon}-uzun`;
export const UZUN_FON_KUTU = { sol: 0, ust: -UZUN_PAY, g: 2048, y: 1152 + UZUN_PAY } as const;

/**
 * Yan uzatmaları içeriden doldurur. kenarUzat (vaka/etki.ts) en dış sütunu uzatır; Astra'nın bazı fonlarında kenar boyunca
 * koyu bir dış çizgi var (Y2'nin uzun fonu: alt kısımda ~5 px siyah). Geniş telefonda yan paylar o çizgiyle kara şerit
 * oluyordu. Yan tuvaller fonun `pay` px içerisindeki sütunla yeniden boyanır (bekleme odasındaki çözümün aynısı).
 */
export function yanlariIcedenDoldur(gorunum: HTMLElement, fon: HTMLImageElement | undefined, kutu: { sol: number; ust: number; g: number; y: number }, pay = 12): void {
  if (!fon?.naturalWidth) return;
  for (const [sinif, x] of [['.vk-t-sol', kutu.sol + pay], ['.vk-t-sag', kutu.sol + kutu.g - pay - 1]] as const) {
    const t = gorunum.querySelector<HTMLCanvasElement>(sinif);
    if (!t) continue;
    const g = t.getContext('2d')!;
    g.clearRect(0, 0, t.width, t.height);
    g.drawImage(fon, Math.round(((x - kutu.sol) / kutu.g) * fon.naturalWidth), 0, 1, fon.naturalHeight, 0, kutu.ust, 1, kutu.y);
  }
}

/** "yan çevir" gösterilen dikey ekran (telefon ve iPad): sesler ve kendiliğinden olaylar susar */
export const DIKEY_SORGU = '(orientation: portrait) and (max-width: 1100px)';
