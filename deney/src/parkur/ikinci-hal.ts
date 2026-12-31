/**
 * Deneyler · Top Parkuru · Oyun Odası'nın ikinci hâlleri (1.2 Deneyler planı madde 5, tekrar oynama isteği; yönetici 25 Kasım).
 * Veri ve kurallar burada (DOM'suz); parkur motoru ve sahne Matematik/Deney oturumunun, bu modülü çağırır.
 * Birim testi: tests/unit/deney-parkur-ikinci-hal.test.ts (her ikinci hâl çözülür; her çekmece parçası gerçekten gereklidir).
 *
 * Fona çizili sabitler (masa boşluğu, pota direği, musluk, kâse, sandık) yerinde kalır; parçalar ve yol değişir. Çizimler
 * Oyun Odası'nın onaylı çizimleri:
 *   1 · Trambolin yok: yay topu huniye atar (huni bu kez yerinde durur).
 *   2 · Kaykay yok: trambolin topu masaların arasındaki boşluğun üstünden karşı masaya atar.
 *   3 · Rampa yok: yay kulenin dibinde; top kuleden doğrudan kaba düşer, yay potaya atar.
 *   4 · Başka rampa: dik rampa topu kâsenin üstünden musluğun koluna indirir.
 *   5 · Rampa yok: trambolin topu sandığın üstündeki körüğün pedalına atar.
 *   6 · Yıldız avı: mega zincir aynı, yol üstünde üç yıldız (gizli hedef).
 * Gizli hedef: her ikinci hâlde topun yolunda yıldız(lar); top yanından geçince toplanır. Hepsi toplanırsa bölüm sonu ★★★
 * (dolap/yildiz.ts → bolumYildizi({ gizliZil: true })). İkinci hâl, ilk hâl bitince açılır; haritada "yeni tur" işareti.
 * Bölüm numarası 100 + ilk hâlin numarası (kayıt ve Deney Defteri ayrı sayfa açar).
 */
import { bolum, type Bolum } from './bolumler';
import { n, TOP_R, type Kutu, type Nokta } from './motor';
import { Huni, Trambolin, Yay, YuzeyParca } from './mekanizmalar';
import { DUNYA_IKINCI, dunyaIkinciYerlesim } from './ikinci-hal-dunya';

export const IKINCI_HAL_FARKI = 100;
export const ikinciHalNo = (taban: number) => IKINCI_HAL_FARKI + taban;
export const ikinciHalMi = (no: number) => no > IKINCI_HAL_FARKI && (no - IKINCI_HAL_FARKI in IKINCI_HALLER || no - IKINCI_HAL_FARKI in DUNYA_IKINCI);
export const tabanNo = (no: number) => (ikinciHalMi(no) ? no - IKINCI_HAL_FARKI : no);

export type IkinciHalTuru = 'eksik' | 'yer' | 'yildiz';
export interface IkinciHalBilgisi {
  taban: number;
  tur: IkinciHalTuru;
  /** haritada ve defterde ad */
  ad: string;
  /** Ceren'in bölüm başı ipucu (kısa) */
  ipucu: string;
  /** yol üstündeki gizli yıldızlar (fon pikseli) */
  yildizlar: readonly Nokta[];
}
export type IkinciHalBolumu = Bolum & { ikinci: IkinciHalBilgisi };

const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
const trambolin = (x: number, hedef: Nokta, sure: number) =>
  new Trambolin('trambolin', K(x, 602, 240, 90), [n(x + 15, 622), n(x + 225, 622)], [[n(x + 8, 626), n(x + 8, 690)], [n(x + 232, 626), n(x + 232, 690)]], hedef, sure);
const yay = (x: number, hedef: Nokta, sure: number) => new Yay('yay', K(x, 470, 170, 220), { sol: x + 52, sag: x + 112, dip: 545 }, hedef, sure);

export const IKINCI_HALLER: Readonly<Record<number, Omit<IkinciHalBilgisi, 'taban'>>> = {
  1: { tur: 'eksik', ad: 'Trambolin yok', ipucu: 'Trambolin yok! Yay topu huniye atabilir mi?', yildizlar: [n(940, 320)] },
  2: { tur: 'eksik', ad: 'Kaykay yok', ipucu: 'Kaykay yok! Top boşluğun üstünden nasıl geçecek?', yildizlar: [n(1060, 470)] },
  3: { tur: 'eksik', ad: 'Rampa yok', ipucu: 'Rampa yok! Yayı topun düştüğü yere koy.', yildizlar: [n(800, 250)] },
  4: { tur: 'yer', ad: 'Dik rampa', ipucu: 'Bu kez rampa başka! Top kâsenin üstünden geçsin.', yildizlar: [n(700, 600)] },
  5: { tur: 'eksik', ad: 'Rampa yok', ipucu: 'Rampa yok! Trambolin topu körüğe atabilir mi?', yildizlar: [n(740, 445)] },
  6: { tur: 'yildiz', ad: 'Yıldız avı', ipucu: 'Yolda üç yıldız var. Hepsini topla!', yildizlar: [n(1020, 300), n(1550, 560), n(2140, 470)] },
};

/** Oyun Odası ile Mutfak, Bahçe ve Çatı Katı'nın ikinci hâlleri (ikinci-hal-dunya.ts) bir arada: harita ve defter için */
export const TUM_IKINCI_HALLER: Readonly<Record<number, Omit<IkinciHalBilgisi, 'taban'>>> = { ...IKINCI_HALLER, ...DUNYA_IKINCI };

/** İkinci hâlin bölümü (her çağrı yeni mekanizmalar verir; durum taşırlar) */
export function ikinciHalBolumu(taban: number): IkinciHalBolumu {
  const b = bolum(taban);
  const bilgi: IkinciHalBilgisi = { taban, ...TUM_IKINCI_HALLER[taban] };
  const ortak = { ...b, no: ikinciHalNo(taban), ad: `${b.ad} · ${bilgi.ad}`, ikinci: bilgi };
  if (taban in DUNYA_IKINCI) return { ...ortak, ...dunyaIkinciYerlesim(taban, b) };
  switch (taban) {
    case 1: {
      const [rampa, huni] = b.mekanizmalar as [YuzeyParca, Huni];
      const y = yay(740, n((huni.agiz.sol + huni.agiz.sag) / 2, huni.agiz.y - 8), 0.9);
      return {
        ...ortak, mekanizmalar: [rampa, y, huni],
        parcalar: [
          { id: 'rampa', cizim: 'parca-rampa', kutu: rampa.kutu, yerlesir: true },
          { id: 'yay', cizim: 'k3-yay', kutu: y.kutu, yerlesir: true },
          { id: 'huni', cizim: 'parca-huni', kutu: huni.kutu, yerlesir: false },
        ],
        eksik: { minik: ['yay'], dort: ['rampa', 'yay'], bes: ['rampa', 'yay'] },
        yayGucu: { minik: 2, dort: 2, bes: 2 },
      };
    }
    case 2: {
      const rampa = bolum(1).mekanizmalar[0] as YuzeyParca;
      const t = trambolin(690, n(1230, 640), 0.75);
      return {
        ...ortak, mekanizmalar: [rampa, t],
        parcalar: [
          { id: 'rampa', cizim: 'parca-rampa', kutu: rampa.kutu, yerlesir: true },
          { id: 'trambolin', cizim: 'parca-trambolin', kutu: t.kutu, yerlesir: true },
        ],
        eksik: { minik: ['trambolin'], dort: ['rampa', 'trambolin'], bes: ['rampa', 'trambolin'] },
      };
    }
    case 3: {
      const [, , pota, kanal] = b.mekanizmalar;
      const y = yay(540, n(970, 380), 1.05);
      return {
        ...ortak, mekanizmalar: [y, pota, kanal],
        parcalar: [
          { id: 'yay', cizim: 'k3-yay', kutu: y.kutu, yerlesir: true },
          ...b.parcalar.filter((p) => p.id === 'pota' || p.id === 'kanal'),
        ],
        eksik: { minik: ['yay'], dort: ['yay', 'pota'], bes: ['yay', 'pota'] },
        yayGucu: { minik: 2, dort: 2, bes: 1 },
      };
    }
    case 4: {
      const [, musluk, oluk, degirmen, kanal] = b.mekanizmalar;
      const rampa = new YuzeyParca('rampa', K(545, 479, 284, 252), [[n(568, 490), n(820, 684)]]);
      return {
        ...ortak, mekanizmalar: [rampa, musluk, oluk, degirmen, kanal],
        parcalar: [{ id: 'rampa', cizim: 'k2-rampa', kutu: rampa.kutu, yerlesir: true }, ...b.parcalar.filter((p) => p.id !== 'rampa')],
      };
    }
    case 5: {
      const [, koruk, hortum, balon] = b.mekanizmalar;
      const t = trambolin(455, n(800, 495), 0.7);
      return {
        ...ortak, mekanizmalar: [t, koruk, hortum, balon],
        parcalar: [{ id: 'trambolin', cizim: 'parca-trambolin', kutu: t.kutu, yerlesir: true }, ...b.parcalar.filter((p) => p.id !== 'rampa')],
        eksik: { minik: ['hortum'], dort: ['trambolin', 'hortum'], bes: ['trambolin', 'hortum', 'balon'] },
      };
    }
    default:
      return ortak;
  }
}

/** Top yıldızın yanından geçti mi (yıldızın ortası topun ortasına bu kadar yakın) */
export const YILDIZ_YARICAP = TOP_R + 30;
/**
 * Sahne her karede çağırır: topun konumuna göre bu karede toplanan yıldızların sırası. `alinan` daha önce toplananlar
 * (sahne tutar); dönen dizideki her sıra için yıldız patlaması ve "pıt" sesi.
 */
export function yildizYakala(top: Nokta, yildizlar: readonly Nokta[], alinan: ReadonlySet<number>): number[] {
  const yeni: number[] = [];
  yildizlar.forEach((y, i) => { if (!alinan.has(i) && Math.hypot(top.x - y.x, top.y - y.y) <= YILDIZ_YARICAP) yeni.push(i); });
  return yeni;
}

/** Haritada "yeni tur" işareti: ilk hâl bitti, ikinci hâl henüz bitmedi */
export function yeniTurVar(taban: number, bitenler: readonly number[]): boolean {
  return bitenler.includes(taban) && !bitenler.includes(ikinciHalNo(taban)) && taban in TUM_IKINCI_HALLER;
}
