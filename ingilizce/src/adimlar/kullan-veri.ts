/**
 * Sözcüğü kullan (14 Aralık 2026, Barış: "derste her 2–3 sözcükte bir, öğrenilen sözcüğü kullandıran 10 saniyelik iş") ·
 * DOM'suz veri ve plan. Ayrı bir oyun değildir: tanışılan iki üç sözcüğün hemen ardından gelir, çocuk Polly'nin söylediği
 * şeyle bir iş yapar (meyveyi tepsiye koyar, balonu o renge boyar, hayvanı vapura bindirir, resmini çeker). Aynı dersin
 * ikinci işinde ilk işte yerleşenler yerinde durur: ders bitince araç dolar ve yola çıkar.
 */
import type { Kelime, SesMetni } from '../icerik';

type Rnd = () => number;
const karistir = <T>(l: readonly T[], rnd: Rnd): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export type KullanIsi = 'tepsi' | 'bavul' | 'tren' | 'vapur' | 'boya' | 'foto';

export interface KullanPlani {
  is: KullanIsi;
  /** yeni tanışılan sözcükler: her biri bir kez istenir */
  hedefler: Kelime[];
  /** raftaki resimler (hedefler + bilinen çeldirici) */
  secenekler: Kelime[];
  /** bu derste daha önce yerleşenler */
  onceki: Kelime[];
  /** dersin son işi: araç yola çıkar */
  son: boolean;
}

/** Adanın işi; listede olmayan ada (tutulamayan şeyler: hava, yüz, hareket…) resim çeker */
const ISLER: Readonly<Record<string, KullanIsi>> = {
  yiyecekler: 'tepsi', meyve: 'tepsi', sofra: 'tepsi',
  kiyafetler: 'bavul', oyuncaklar: 'bavul', okul: 'bavul',
  sayilar: 'tren', sayilar2: 'tren', odam: 'tren', sekiller: 'tren', evim: 'tren',
  ciftlik: 'vapur', vahsi: 'vapur', ailem: 'vapur', tasitlar: 'vapur',
  renkler: 'boya',
};
export const kullanIsi = (uniteId: string): KullanIsi => ISLER[uniteId] ?? 'foto';

/** Balonun boyası (kelime çizimindeki boya kutusunun rengi) */
export const BOYALAR: Readonly<Record<string, string>> = {
  red: '#ee2d27', blue: '#1f80ee', yellow: '#ffd91f', green: '#2fae3f', orange: '#ff8a1c', pink: '#ff86b7', purple: '#9447d6', black: '#3a3a3f',
};

/** Yeni sözcükleri iki üç kişilik gruplara böler: 4 → 2 + 2, 5 → 3 + 2, 3 → 3 (tek sözcük yalnız kalmaz) */
export function gruplar<T>(l: readonly T[]): T[][] {
  const sonuc: T[][] = [];
  for (let i = 0; i < l.length;) {
    const kalan = l.length - i, n = kalan === 3 || kalan === 5 ? 3 : Math.min(2, kalan);
    sonuc.push(l.slice(i, i + n));
    i += n;
  }
  return sonuc;
}

/**
 * `onceki`: bu derste daha önce tanışılıp yerleşenler; `bilinen`: önceki derslerin sözcükleri (çeldirici). Boyada ve resim
 * çekmede öncekiler de seçenektir; taşınan işte onlar zaten aracın içindedir.
 */
export function kullanPlani(uniteId: string, hedefler: readonly Kelime[], onceki: readonly Kelime[], bilinen: readonly Kelime[], o: { kucuk: boolean; son: boolean }, rnd: Rnd): KullanPlani {
  const is = kullanIsi(uniteId);
  const kalir = is === 'boya' || is === 'foto';
  const aday = [...(kalir ? karistir(onceki, rnd) : []), ...(is === 'boya' ? [] : karistir(bilinen, rnd))].filter((w) => !hedefler.some((x) => x.id === w.id) && !(!kalir && onceki.some((x) => x.id === w.id)));
  const adet = Math.max(hedefler.length, o.kucuk ? 2 : 3);
  // sayı treni sayma sırasıyla dolar (1 2 3 4); öbür işlerde sıra karışıktır
  const sirali = uniteId.startsWith('sayilar');
  return { is, hedefler: sirali ? [...hedefler] : karistir(hedefler, rnd), secenekler: karistir([...hedefler, ...aday.slice(0, adet - hedefler.length)], rnd), onceki: [...onceki], son: o.son };
}

const hece = (s: string) => (s.toLowerCase().match(/[aeiouy]+/g) ?? []).length || 1;
const polly = (is: KullanIsi, metin: string): SesMetni => ({ id: `en/g-kl-${is}`, kim: 'polly', dil: 'en', metin, hece: hece(metin) });
const ceren = (is: KullanIsi, metin: string): SesMetni => ({ id: `tr/c-kl-${is}`, kim: 'ceren', dil: 'tr', metin, hece: (metin.toLocaleLowerCase('tr').match(/[aeıioöuü]/g) ?? []).length });

const SOZLER: Readonly<Record<KullanIsi, readonly [polly: string, ceren: string]>> = {
  tepsi: ['Put it on the tray!', 'Polly ne istiyor, dinle. Onu tepsiye koy!'],
  bavul: ['Put it in the suitcase!', 'Bavulu hazırlayalım! Polly ne derse onu bavula koy.'],
  tren: ['Put it on the train!', 'Treni yükleyelim! Polly ne derse onu vagona koy.'],
  vapur: ['All aboard!', 'Vapur kalkıyor! Polly kimi çağırırsa onu vapura bindir.'],
  boya: ['Paint the balloon!', 'Balonlar bembeyaz kalmış! Polly hangi rengi söylerse balonu ona boya.'],
  foto: ['Take a photo!', 'Resim çekelim! Polly ne derse ona dokun.'],
};

export const kullanSesMetinleri = (): SesMetni[] => (Object.keys(SOZLER) as KullanIsi[]).flatMap((is) => [polly(is, SOZLER[is][0]), ceren(is, SOZLER[is][1])]);
export const kullanSesleri = (p: KullanPlani): string[] => [`tr/c-kl-${p.is}`, `en/g-kl-${p.is}`, 'en/g-yes', ...p.secenekler.map((w) => `en/w-${w.id}`)];

/** İşin sahne çizimleri */
export const KULLAN_CIZIMLERI: Readonly<Record<KullanIsi, readonly string[]>> = {
  tepsi: ['oyun/tepsi'], bavul: ['oyun/bavul/bavul-acik'], tren: ['abc/tren-vagon', 'abc/tren-lokomotif', 'abc/tren-ray'],
  vapur: ['oyun/vapur/vapur'], boya: ['oyun/balon-sari'], foto: ['oyun/foto-cerceve'],
};
