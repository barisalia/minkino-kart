// Matematik · Ödül albümü (MATEMATIK-PLAN madde 2; yönetici 25 Kasım akşamı). Sayı Treni'ne bağlı: her istasyon albümde bir
// sayfa (sayı, şekil, ölçü, fener). Her bitirilen tur o sayfaya bir çıkartma ekler; sayfa dolunca (oyuncağın hatırası) trene ya
// da istasyona görünür bir süs gelir: Sayı masası → bayrak dizisi, Şekil evi → balonlar, Ölçü tezgâhı → peron ışıkları,
// Fener tiyatrosu → vagon boyası. Çocuk dünyasının büyüdüğünü görür.
// Çıkartmalar ayrı bir kayıt tutmaz: bugünkü ilerlemeden (adım ve hatıra) türetilir. Böylece eski tezgâh ilerlemesi olan
// çocuk albümü ilk açtığında kazandığı bütün çıkartmaları bulur (taşıma). Kayıtta yalnız "görülen" tutulur: yeni gelenler bir
// kez uçarak yapışır, yeni dolan sayfanın süsü bir kez trene gelir. DOM'suz; birim testi tests/unit/matematik-album.test.ts.
import { KOSELER, type Kose, type OyuncakDurumu } from './sayi-treni';

/** Bir sayfadaki en çok çıkartma: yaş yollarının en uzunu (eski ve ek turlar; tur-sirasi.ts). Çizimler bu kadar. */
export const SAYFA_EN_COK: Record<Kose, number> = { sayi: 18, sekil: 15, olcu: 13, fener: 12 };
export const CIKARTMA_SAYISI = KOSELER.reduce((t, k) => t + SAYFA_EN_COK[k], 0);
/** Sayfanın i. çıkartmasının çizimi (assets/matematik/album/). */
export const cikartmaAdi = (k: Kose, i: number) => 'cikartma-' + k + '-' + (i + 1);

export type Sus = 'bayrak' | 'balon' | 'isik' | 'boya';
export const SUSLER: Record<Kose, Sus> = { sayi: 'bayrak', sekil: 'balon', olcu: 'isik', fener: 'boya' };

/** Sayfada dolu çıkartma sayısı ve yuva sayısı (yaş yolunun tur sayısı). Hatırası alınmış oyuncağın sayfası tam. */
export function sayfaDolulugu(o: OyuncakDurumu): { dolu: number; yuva: number; tam: boolean } {
  const yuva = Math.max(1, Math.min(o.sonu, 99));
  const dolu = o.hatira ? yuva : Math.max(0, Math.min(o.adim, yuva));
  return { dolu, yuva, tam: dolu >= yuva };
}

export type AlbumKaydi = { gorulen: Partial<Record<Kose, number>>; susGorulen: Partial<Record<Kose, boolean>> };
export const ALBUM_ANAHTARI = (yol: string) => 'minkino-matematik-album-' + yol + '-v1';
export function albumKaydiTemiz(x: unknown): AlbumKaydi {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<AlbumKaydi>;
  const gorulen: Partial<Record<Kose, number>> = {}, susGorulen: Partial<Record<Kose, boolean>> = {};
  for (const k of KOSELER) {
    const g = Number(o.gorulen?.[k]);
    if (Number.isFinite(g) && g >= 0) gorulen[k] = Math.floor(g);
    if (o.susGorulen?.[k] === true) susGorulen[k] = true;
  }
  return { gorulen, susGorulen };
}

/**
 * Albümün durumu: her sayfanın dolu çıkartmaları, bu açılışta yeni yapışacaklar (görülenden sonra kazanılanlar) ve trene yeni
 * gelecek süsler. Kayıt hiç yoksa (albüm ilk kez) eski ilerlemenin bütün çıkartmaları "yeni" sayılır: çocuk albümü ilk açtığında
 * hepsi sırayla yapışır (taşıma kutlanır, sessizce yazılmaz).
 */
export function albumDurumu(d: Record<Kose, OyuncakDurumu>, kayit: AlbumKaydi) {
  const sayfalar = {} as Record<Kose, { dolu: number; yuva: number; tam: boolean; yeni: number[]; sus: Sus; susYeni: boolean }>;
  let toplam = 0, yeniToplam = 0;
  for (const k of KOSELER) {
    const s = sayfaDolulugu(d[k]);
    const gorulen = Math.min(kayit.gorulen[k] ?? 0, s.dolu);
    const yeni = Array.from({ length: s.dolu - gorulen }, (_, i) => gorulen + i);
    sayfalar[k] = { ...s, yeni, sus: SUSLER[k], susYeni: s.tam && !kayit.susGorulen[k] };
    toplam += s.dolu; yeniToplam += yeni.length;
  }
  return { sayfalar, toplam, yeniToplam };
}
/** Albüm görüldükten sonra yazılacak kayıt (yeni çıkartmalar ve süsler görüldü). */
export function albumGoruldu(d: ReturnType<typeof albumDurumu>): AlbumKaydi {
  const gorulen: Partial<Record<Kose, number>> = {}, susGorulen: Partial<Record<Kose, boolean>> = {};
  for (const k of KOSELER) { gorulen[k] = d.sayfalar[k].dolu; if (d.sayfalar[k].tam) susGorulen[k] = true; }
  return { gorulen, susGorulen };
}
/** Trende görünen süsler: sayfası tam olan istasyonların süsü (yeni gelen de dahil). */
export const trendekiSusler = (d: ReturnType<typeof albumDurumu>): Sus[] => KOSELER.filter((k) => d.sayfalar[k].tam).map((k) => SUSLER[k]);

/** Albümün zorunlu çizimleri (geçici görünüm: çizimler gelene kadar test kipinde yer tutucular). */
export const ALBUM_CIZIMLERI: readonly string[] = [
  'album-acik', 'album-kapak', 'album-yuva', ...KOSELER.map((k) => 'album-sekme-' + k),
  ...KOSELER.flatMap((k) => Array.from({ length: SAYFA_EN_COK[k] }, (_, i) => cikartmaAdi(k, i))),
  'sus-bayrak', 'sus-balon', 'sus-isik', 'sus-boya',
];
/** Trendeki süslerin yeri (tren fonu pikseli, 1672 × 941; TREN_YERI ile aynı ölçü). */
export const SUS_YERI: Record<Sus, { x: number; y: number; w: number; h: number }> = {
  bayrak: { x: 435, y: 222, w: 1120, h: 80 },
  balon: { x: 170, y: 90, w: 220, h: 230 },
  isik: { x: 230, y: 600, w: 560, h: 80 },
  boya: { x: 435, y: 380, w: 1120, h: 165 },
};
/** Peronda albüm kitabı (dokunulur, en az 64 px). */
export const KITAP_YERI = { x: 990, y: 600, w: 160, h: 130 };
