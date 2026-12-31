/**
 * Deneyler · Top Parkuru · Mutfak, Bahçe ve Çatı Katı'nın ikinci hâlleri (Oyun Odası'nın ikinci hâllerinin devamı; ikinci-hal.ts
 * kalıbı, yönetici 26 Kasım). Her dünyada iki ikinci hâl (bir parça yok, çocuk başka bir yol kurar) ve dünyanın zincirinde yıldız
 * avı. Fon ve sabitler ilk hâlin; parçalar o dünyanın onaylı çizimleri (yeni çizim yok). Bölüm numarası 100 + ilk hâl.
 * Birim testi: tests/unit/deney-parkur-ikinci-dunya.test.ts (her ikinci hâl çözülür; her çekmece parçası gerçekten gereklidir;
 * gizli yıldızlar topun yolunda).
 *  10 · Tepsi yok: 8. bölümün uzun rampası; hızlanan top tezgâhta koşar, boşluğun üstünden davlumbazın altına atlar.
 *  11 · Rampa yok: tepsi kulenin dibinde; takoza çarpınca top tahtaya uçar, tahta karşı tezgâha, davlumbaz çeker.
 *  12 · Yıldız avı: mutfak zinciri aynı, yolda üç yıldız.
 *  14 · Rampa yok: el arabası kulenin dibinde; fıskiyenin taş ayağına çarpınca top fıskiyenin tablasına uçar.
 *  17 · Huni yok: fıskiye çimdeki alçak kenarın önünde; rampadan uçan top tablaya düşer, su çitin üstünden atar.
 *  18 · Yıldız avı: bahçe zinciri aynı, yolda üç yıldız.
 *  20 · Raf yok: asansör topu tepeden patene bırakır; paten sandığa çarpınca top dominolara uçar.
 *  22 · Paten yok: yaylı yatak topu asansörün sepetine atar.
 *  24 · Yıldız avı: çatı zinciri aynı, yolda üç yıldız.
 */
import { n, type Dogru, type Kutu } from './motor';
import { Fiskiye, Kaykay, Trambolin, YuzeyParca } from './mekanizmalar';
import type { Bolum } from './bolumler';
import type { IkinciHalBilgisi } from './ikinci-hal';
import { M8 } from './mutfak';

const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
/** Kaykay kılıklı parçaların (tepsi, el arabası, paten) güvertesi: hepsi 200 × 90 kutuda aynı */
const GUVERTE = { y: 642, sol: 12, sag: 188 } as const;
/** Takoz kılıklı parça (takoz, taş): kutunun sol üstünden 2 px içeride dik ve üst yüz */
const takozYuzu = (k: Kutu, ust: number): Dogru[] => [[n(k.x + 2, k.y + k.h), n(k.x + 2, ust)], [n(k.x + 2, ust), n(k.x + k.w - 2, ust)]];

export const DUNYA_IKINCI: Readonly<Record<number, Omit<IkinciHalBilgisi, 'taban'>>> = {
  // Yıldızlar (fon pikseli) çözümün yeni kısmında: boşluğun, kavisin ya da ipin üstünde; yıldız avında üç ekran bölgesine yayılır.
  10: { tur: 'eksik', ad: 'Tepsi yok', ipucu: 'Tepsi yok! Uzun rampa topu hızlandırabilir mi?', yildizlar: [n(1150, 610)] },
  11: { tur: 'eksik', ad: 'Rampa yok', ipucu: 'Rampa yok! Tepsi topu tahtaya atabilir mi?', yildizlar: [n(760, 520)] },
  12: { tur: 'yildiz', ad: 'Yıldız avı', ipucu: 'Mutfakta üç yıldız saklı. Hepsini topla!', yildizlar: [n(800, 465), n(2415, 420), n(2620, 600)] },
  14: { tur: 'eksik', ad: 'Rampa yok', ipucu: 'Rampa yok! El arabası topu fıskiyeye atabilir mi?', yildizlar: [n(750, 520)] },
  17: { tur: 'eksik', ad: 'Huni yok', ipucu: 'Huni yok! Fıskiyeyi topun düştüğü yere koy.', yildizlar: [n(1100, 460)] },
  18: { tur: 'yildiz', ad: 'Yıldız avı', ipucu: 'Bahçede üç yıldız saklı. Hepsini topla!', yildizlar: [n(1120, 540), n(1650, 380), n(2450, 640)] },
  20: { tur: 'eksik', ad: 'Raf yok', ipucu: 'Raf yok! Paten topu dominolara götürebilir mi?', yildizlar: [n(1100, 560)] },
  22: { tur: 'eksik', ad: 'Paten yok', ipucu: 'Paten yok! Yaylı yatak topu sepete atabilir mi?', yildizlar: [n(800, 420)] },
  24: { tur: 'yildiz', ad: 'Yıldız avı', ipucu: 'Çatı katında üç yıldız saklı. Hepsini topla!', yildizlar: [n(860, 480), n(1440, 190), n(2470, 640)] },
};

/** İkinci hâlin yerleşimi: ilk hâlin bölümünden (b, her çağrıda yeni) parçalar, mekanizmalar ve çekmece; yıldız avında aynı zincir */
export function dunyaIkinciYerlesim(taban: number, b: Bolum): Partial<Pick<Bolum, 'mekanizmalar' | 'parcalar' | 'eksik'>> {
  const parca = (id: string) => b.parcalar.find((p) => p.id === id)!;
  const mek = (id: string) => b.mekanizmalar.find((m) => m.id === id)!;
  switch (taban) {
    case 10: {
      // 8. bölümün uzun rampası (aynı yerde): top hızlanır, tezgâhta sekerek koşar, boşluğun üstünden davlumbazın ağzına atlar.
      // Kısa rampayla top tezgâhta yavaşlar, boşluğa düşer (keçe tezgâh).
      const rampa = new YuzeyParca('rampa', M8.rampa.kutu, [M8.rampa.yuzey]);
      return {
        mekanizmalar: [rampa, mek('davlumbaz')],
        parcalar: [{ id: 'rampa', cizim: 'm-rampa-uzun', kutu: rampa.kutu, yerlesir: true }, parca('davlumbaz')],
        eksik: { minik: ['rampa'], dort: ['rampa', 'davlumbaz'], bes: ['rampa', 'davlumbaz'] },
      };
    }
    case 11: {
      // Tepsi kulenin dibinde (kuleden düşen topu tutar), takoz boşluğun kıyısında; tepsi durunca top tahtanın sol yarısına uçar.
      const tk = K(734, 630, 56, 60);
      const takoz = new YuzeyParca('takoz', tk, takozYuzu(tk, 640));
      const tepsi = new Kaykay('kaykay', K(490, 600, 200, 90), GUVERTE, { id: 'takoz', x: tk.x + 2 }, 790, { hedef: n(880, 548), sure: 0.6 });
      return {
        mekanizmalar: [takoz, tepsi, mek('tahterevalli'), mek('davlumbaz')],
        parcalar: [
          { id: 'kaykay', cizim: 'm-tepsi', kutu: tepsi.kutu, yerlesir: true },
          { id: 'takoz', cizim: 'm-takoz', kutu: tk, yerlesir: true },
          parca('tahterevalli'), parca('davlumbaz'),
        ],
        eksik: { minik: ['kaykay'], dort: ['kaykay', 'davlumbaz'], bes: ['kaykay', 'takoz', 'tahterevalli', 'davlumbaz'] },
      };
    }
    case 14: {
      // Rampa yok: el arabası kuleden düşen topu tutar, fıskiyenin taş ayağına (fonda, x 770) çarpar; top yavaş bir kavisle
      // tablaya iner. Taş ayak hep yerinde: arabanın durduğu "takoz" arabanın kendisi (yerindeyse ayağa çarpar). Hortum
      // arabaya yer açmak için fıskiyenin sağında.
      const araba = new Kaykay('kaykay', K(520, 600, 200, 90), GUVERTE, { id: 'kaykay', x: 770 }, 1040, { hedef: n(820, 607), sure: 0.7 });
      const hortum = new YuzeyParca('hortum', K(880, 600, 160, 90), []);
      return {
        mekanizmalar: [araba, hortum, mek('fiskiye')],
        parcalar: [
          { id: 'kaykay', cizim: 'b-el-arabasi', kutu: araba.kutu, yerlesir: true },
          { id: 'hortum', cizim: 'b-hortum', kutu: hortum.kutu, yerlesir: true },
          parca('fiskiye'),
        ],
        eksik: { minik: ['kaykay'], dort: ['kaykay', 'hortum'], bes: ['kaykay', 'hortum', 'fiskiye'] },
      };
    }
    case 17: {
      // Huni yok: fıskiye çimdeki alçak kenarın (fonda, x 960) önünde, rampadan uçan topun düştüğü yerde; su topu kenarın ve çitin
      // üstünden dominolara atar. Hortum fıskiyenin solunda. Rampa yerinde gelir (rampasız top kuleden sekerek de tablaya varır).
      const fk = K(828, 560, 150, 130);
      const f = new Fiskiye('fiskiye', fk, { sol: fk.x + 10, sag: fk.x + 130, dip: 680 }, n(1290, 600), 0.95, 'hortum');
      const hortum = new YuzeyParca('hortum', K(680, 600, 160, 90), []);
      return {
        mekanizmalar: [mek('rampa'), hortum, f],
        parcalar: [
          { ...parca('rampa'), yerlesir: false },
          { id: 'hortum', cizim: 'b-hortum', kutu: hortum.kutu, yerlesir: true },
          { id: 'fiskiye', cizim: 'b-fiskiye', kutu: fk, yerlesir: true },
        ],
        eksik: { minik: ['fiskiye'], dort: ['fiskiye', 'hortum'], bes: ['fiskiye', 'hortum'] },
      };
    }
    case 20: {
      // Raf yok: asansör tepede topu bırakır, top kuyunun sağındaki patene düşer; paten küçük sandığa çarpar, top dominolara uçar.
      // Sandık hep yerinde (döşemede boşluk yok: patenin düşeceği yer yok).
      const sk = K(1000, 570, 60, 120);
      const sandik = new YuzeyParca('takoz', sk, takozYuzu(sk, 600));
      const paten = new Kaykay('kaykay', K(680, 600, 200, 90), GUVERTE, { id: 'takoz', x: sk.x + 2 }, 1300, { hedef: n(1240, 640), sure: 0.7 });
      return {
        mekanizmalar: [mek('asansor'), mek('agirlik'), sandik, paten],
        parcalar: [
          parca('asansor'), parca('agirlik'),
          { id: 'kaykay', cizim: 'c-paten', kutu: paten.kutu, yerlesir: true },
          { id: 'takoz', cizim: 'c-sandik-kucuk', kutu: sk, yerlesir: false },
        ],
        eksik: { minik: ['kaykay'], dort: ['agirlik', 'kaykay'], bes: ['asansor', 'agirlik', 'kaykay'] },
      };
    }
    case 22: {
      // Paten yok: 21. bölümün yaylı yatağı patenin yerinde; top yataktan sandığın üstünden sepete iner. Sandık hep yerinde:
      // yataksız top döşemede ona takılır (yoksa kuyuya yuvarlanıp sepete kendiliğinden düşerdi).
      const yatak = new Trambolin('trambolin', K(560, 600, 240, 90), [n(575, 622), n(785, 622)], [[n(568, 626), n(568, 690)], [n(792, 626), n(792, 690)]], n(960, 585), 0.9);
      return {
        mekanizmalar: [mek('takoz'), yatak, mek('asansor'), mek('agirlik'), mek('raf')],
        parcalar: [
          { id: 'trambolin', cizim: 'c-yayli-yatak', kutu: yatak.kutu, yerlesir: true },
          { ...parca('takoz'), yerlesir: false },
          parca('asansor'), parca('agirlik'), parca('raf'),
        ],
        eksik: { minik: ['trambolin'], dort: ['trambolin', 'agirlik'], bes: ['trambolin', 'asansor', 'agirlik', 'raf'] },
      };
    }
    default:
      // Yıldız avı (12, 18, 24): zincir ilk hâlin aynısı
      return {};
  }
}
