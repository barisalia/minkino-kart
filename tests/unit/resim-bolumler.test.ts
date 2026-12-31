import { describe, expect, it } from 'vitest';
import { baslat, hedefler, ipucu, ipucuAsamasi, kaseVar, oyna, type Durum } from '../../resim/src/boya-karistir/bolumler';
import { ANA_BOYALAR, karisimBul, type AnaBoya } from '../../resim/src/boya-karistir/renkler';
import { arasinda, dahaAcik } from '../../resim/src/boya-karistir/ton';

const K = 'kirmizi', S = 'sari', M = 'mavi', B = 'beyaz';
const kasik = 'karistir';
function uygula(d: Durum, ...sira: string[]) {
  return sira.map(x => oyna(d, x)).at(-1);
}
function bitir(d: Durum) {
  const yol: string[] = [];
  while (!d.bitti && yol.length < 36) {
    const adim = ipucu(d);
    yol.push(adim);
    if (!adim || oyna(d, adim) === 'bos') throw Error(JSON.stringify({ d, yol }));
  }
  expect(d.bitti, JSON.stringify({ d, yol })).toBe(true);
  return yol;
}
const takimlar = ['A', 'B'] as const;
const yaslar = [false, true];
describe('Bahçe · bütün yollar', () => {
  for (const takim of takimlar) for (const buyuk of yaslar) {
    for (let no = 1; no <= 11; no++) {
      it(`${no} · ${takim} · ${buyuk ? '5–6' : '2–4'} · ipucuyla biter`, () => {
        const d = baslat(no, buyuk, takim);
        expect(d.boya).toEqual({});
        expect(kaseVar(d)).toBe(![2, 3, 9].includes(no) && !(buyuk && no === 5));
        const yol = bitir(d);
        expect(d.hata).toBe(0);
        expect(ipucu(d)).toBe('');
        expect(hedefler(d)).toEqual([]);
        const son = structuredClone(d);
        for (const x of [...yol, 'yika', 'katla', 'canak0']) expect(oyna(d, x)).toBe('bos');
        expect(d).toEqual(son);
      });
    }
  }
  it('ilk hamleler, yanlışlar ve yarım kalan yollar sonrasında da biter', () => {
    const eylemler = [...ANA_BOYALAR, 'yika', kasik, 'katla', 'canak0'];
    for (const takim of takimlar) for (const buyuk of yaslar) for (let no = 1; no <= 11; no++) {
      const d = baslat(no, buyuk, takim);
      for (let i = 0; i < 25 && !d.bitti; i++) {
        for (const x of [...eylemler, ...hedefler(d)]) {
          const kopya = structuredClone(d);
          if (oyna(kopya, x) === 'bos') continue;
          bitir(kopya);
        }
        oyna(d, ipucu(d));
      }
    }
  });
});

describe('Karışımın yeri ve yanlışın sonucu', () => {
  it('ipucu küçük yaşta bir hata erken gelir ve doğru hamlede sıfırlanır', () => {
    for (const buyuk of yaslar) {
      const d = baslat(7, buyuk, 'A');
      expect(ipucuAsamasi(d)).toBe('yok');
      uygula(d, S, kasik, 'sirt');
      expect(ipucuAsamasi(d)).toBe(buyuk ? 'yok' : 'kavanoz');
      oyna(d, 'sirt');
      expect(ipucuAsamasi(d)).toBe(buyuk ? 'kavanoz' : 'el');
      oyna(d, 'sirt');
      expect(ipucuAsamasi(d)).toBe('el');
      const once = structuredClone(d);
      expect(ipucu(d)).toBe(M);
      expect(d).toEqual(once);
      if (buyuk) oyna(d, S);
      expect(uygula(d, M, kasik, 'sirt')).toBe('dogru');
      expect(ipucuAsamasi(d)).toBe('yok');
    }
  });
  it('tek damla karışır, aynı boya en çok iki, toplam en çok üç damladır', () => {
    const d = baslat(8, true, 'B');
    uygula(d, M, kasik);
    expect(d.firca).toEqual([M]);
    expect(d.karisti).toBe(true);
    expect(uygula(d, M, M)).toBe('bos');
    expect(d.karisti).toBe(false);
    expect(uygula(d, B, S)).toBe('bos');
    expect(d.kase).toEqual([M, M, B]);
    expect(uygula(d, kasik, 'dip')).toBe('dogru');
    expect(ipucu(d)).toBe('yika');
    bitir(d);
  });
  it('hazır boyayı kaydetmez, kâse, çanak ve fırçayı birbirinden ayırır', () => {
    const d = baslat(1, true, 'A');
    expect(oyna(d, 'tac')).toBe('bos');
    expect(uygula(d, S, kasik, 'tac')).toBe('yanlis');
    expect(d.boya.tac).toEqual([S]);
    expect(uygula(d, K, kasik, 'tac')).toBe('dogru');
    expect(uygula(d, M, kasik, 'gobek')).toBe('yanlis');
    expect(d.boya.tac).toEqual([S, K]);
    expect(oyna(d, 'tac')).toBe('bos');
    const i = d.canaklar.findIndex(b => karisimBul(b)?.id === 'turuncu');
    expect(i).toBeGreaterThanOrEqual(0);
    uygula(d, 'yika', 'canak' + i);
    expect(d.firca).toEqual([S, K]);
    expect(d.kase).toEqual([]);
    expect(uygula(d, K, M, kasik, 'gobek')).toBe('bitti');
    expect(baslat(4, true, 'A', d.canaklar).canaklar).toEqual([]);
  });
  it('2 · yaprağın hatası akar, ön renk kâğıtta kalır', () => {
    const d = baslat(2, false, 'B', [[M, S]]);
    expect(oyna(d, 'canak0')).toBe('bos');
    expect(uygula(d, K, 'yaprak')).toBe('yanlis');
    expect(d.boya).toEqual({});
    expect(uygula(d, S, 'yaprak')).toBe('bitti');
    expect(d.boya.yaprak).toEqual([S]);
  });
  it('3 · iki kanadı da katlayınca değerlendirir, küçük yaşta iki renk serbesttir', () => {
    for (const buyuk of yaslar) {
      const d = baslat(3, buyuk, 'A');
      expect(uygula(d, M, 'ust', 'katla')).toBe('bos');
      expect(oyna(d, 'alt')).toBe('degisti');
      expect(d.hata).toBe(0);
      expect(oyna(d, 'katla')).toBe(buyuk ? 'yanlis' : 'bitti');
      if (buyuk) {
        expect(d.boya).toEqual({});
        expect(uygula(d, K, 'ust', M, 'alt', 'katla')).toBe('bitti');
      }
    }
  });
  it('4 ve 8 · bir damlayla açar ya da koyultur, doğru komşu korunur', () => {
    const d = baslat(4, true, 'B');
    expect(uygula(d, K, B, kasik, 'alt', 'ust')).toBe('yanlis');
    expect(hedefler(d)).toEqual(['ust']);
    expect(uygula(d, B, kasik, 'ust')).toBe('bitti');
    const su = baslat(8, true, 'A');
    expect(uygula(su, M, B, kasik, 'kiyi', M, kasik, 'dip')).toBe('bitti');
    expect(dahaAcik(su.boya.kiyi, su.boya.dip)).toBe(true);
  });
  it('5 · üç şeridi birlikte sınar, iki yağmurdan sonra yalnız yanlış şerit akar', () => {
    const d = baslat(5, true, 'B');
    for (let i = 1; i <= 3; i++) {
      expect(uygula(d, K, 'serit1', S, 'serit3')).toBe('degisti');
      expect(oyna(d, 'serit5')).toBe('yanlis');
      expect(d.hata).toBe(i);
      expect(hedefler(d).length).toBe(i === 3 ? 1 : 3);
    }
    expect(uygula(d, M, 'serit5')).toBe('bitti');
    const k = baslat(5, false, 'A');
    expect(uygula(k, K, S, kasik, 'serit2', 'yika', S, M, kasik, 'serit4')).toBe('bitti');
  });
  it('6 · aynı aile içinde beyaz oranı artar, aile ve oran karışmaz', () => {
    for (const x of [M, K, S] as const) {
      const sira = [[x], [x, x, B], [x, B], [x, B, B]] as AnaBoya[][];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++)
        expect(dahaAcik(sira[i], sira[j])).toBe(i > j);
      expect(arasinda(sira[1], sira[3], sira[0])).toBe(true);
      expect(arasinda(sira[3], sira[3], sira[0])).toBe(false);
    }
    expect(dahaAcik([M, S, B], [M, S, S])).toBe(false);
    expect(dahaAcik([B], [M])).toBe(false);
    const d = baslat(6, true, 'A');
    expect(uygula(d, M, K, kasik, 'golge', 'gunes')).toBe('yanlis');
    expect(uygula(d, B, kasik, 'gunes')).toBe('bitti');
    const ters = baslat(6, true, 'B');
    expect(uygula(ters, K, B, kasik, 'gunes', K, kasik, 'golge')).toBe('bitti');
  });
  it('6 · yanlış yüz boyalı kalır, öbür yüzü değiştirmeden üstü boyanır', () => {
    const d = baslat(6, true, 'B');
    expect(uygula(d, B, kasik, 'gunes')).toBe('yanlis');
    expect(hedefler(d)).toEqual(['golge', 'gunes']);
    expect(uygula(d, 'yika', K, S, kasik, 'golge')).toBe('dogru');
    expect(uygula(d, 'yika', M, B, kasik, 'gunes')).toBe('yanlis');
    expect(d.boya).toEqual({ golge: [K, S], gunes: [M, B] });
    expect(hedefler(d)).toEqual(['gunes']);
    bitir(d);
    expect(karisimBul(d.boya.gunes)?.id).toBe('seftali');
    expect(d.boya.golge).toEqual([K, S]);
  });
  it('7 · aynı fırça iki bölgeyi boyar, iki takımın oranı farklıdır', () => {
    for (const takim of takimlar) {
      const d = baslat(7, true, takim);
      expect(uygula(d, S, M, kasik, 'sirt')).toBe('yanlis');
      expect(uygula(d, takim === 'A' ? S : M, kasik, 'sirt', 'bacak')).toBe('bitti');
    }
  });
  it('9 · yalnız kavanozlar, her sıralama ve tam sayıda yalamadan sonra karar', () => {
    const d = baslat(9, true, 'B', [[K, M, B]]);
    for (const x of ['govde', 'canak0', kasik, 'yika']) expect(oyna(d, x)).toBe('bos');
    expect(uygula(d, S, K)).toBe('degisti');
    expect(oyna(d, M)).toBe('yanlis');
    expect(d.boya).toEqual({});
    expect(uygula(d, B, M, K)).toBe('bitti');
    expect(d.boya.govde).toEqual([B, M, K]);
  });
  it('9 · bütün yalama dizilerinden yalnız sazın rengine ulaşanlar geçer', () => {
    for (const buyuk of yaslar) for (const takim of takimlar) {
      const a = takim === 'A';
      const saz = buyuk ? (a ? 'erik_moru' : 'lila') : (a ? 'mor' : 'turuncu');
      for (const sira of diziler([...ANA_BOYALAR], buyuk ? 3 : 2)) {
        const d = baslat(9, buyuk, takim);
        const tuttu = karisimBul(sira as AnaBoya[])?.id === saz;
        expect(uygula(d, ...sira)).toBe(tuttu ? 'bitti' : 'yanlis');
        expect(d.boya).toEqual(tuttu ? { govde: sira } : {});
      }
    }
  });
});

function diziler(alfabe: string[], uzunluk: number): string[][] {
  if (!uzunluk) return [[]];
  return diziler(alfabe, uzunluk - 1).flatMap(a => alfabe.map(x => [...a, x]));
}

describe('Çayır · plan ve kaynak sınırı', () => {
  it('10 · bütün dökme ve sürme dizilerinden her yaş ve takım için tek çözüm kalır', () => {
    for (const buyuk of yaslar) for (const takim of takimlar) {
      const yerler = buyuk ? ['benek', 'sap', 'sapka'] : ['benek', 'sapka'];
      const cozum = [];
      for (const renk of diziler([...ANA_BOYALAR], yerler.length)) {
        for (const sira of diziler(yerler, yerler.length)) {
          const d = baslat(10, buyuk, takim, [[K, B, M]]);
          sira.forEach((y, i) => uygula(d, renk[i], kasik, y));
          if (d.bitti) cozum.push({ renk, sira });
        }
      }
      expect(cozum).toEqual([{ renk: takim === 'A' ? (buyuk ? [S, B, K] : [S, K]) :
        (buyuk ? [K, B, M] : [K, M]), sira: yerler }]);
    }
  });
  it('10 · su yok, dördüncü damla tezgâhı ve sağ mantarı sıfırlar', () => {
    const d = baslat(10, true, 'A');
    uygula(d, K, B, S, kasik, 'sapka');
    expect(oyna(d, 'yika')).toBe('bos');
    expect(oyna(d, 'canak0')).toBe('bos');
    expect(oyna(d, K)).toBe('yanlis');
    expect(d).toEqual({ ...baslat(10, true, 'A'), hata: 1 });
    bitir(d);
  });
  it('11 · altı ikilinin tekrarları ve tüm sıraları içinde tam üç dörtlü', () => {
    const cift = ANA_BOYALAR.flatMap((x, i) => ANA_BOYALAR.slice(i + 1).map(y => [x, y]));
    const cozum = new Set<string>();
    let sayi = 0;
    for (const sira of diziler(['0', '1', '2', '3', '4', '5'], 4)) {
      const d = baslat(11, true, 'A');
      for (const i of sira) uygula(d, ...cift[Number(i)], kasik);
      if (!d.bitti) continue;
      expect(d.kalan).toEqual({ kirmizi: 0, sari: 0, mavi: 0, beyaz: 0 });
      expect(new Set(d.canaklar.map(b => karisimBul(b)?.id)).size).toBe(4);
      cozum.add(sira.sort().join(''));
      sayi++;
    }
    expect(sayi).toBe(3 * 24);
    expect(cozum).toEqual(new Set(['0145', '0235', '1234']));
  });
  it('11 · üç ana çift beyazı yalnız bırakınca boya yenilenir', () => {
    const d = baslat(11, true, 'B');
    expect(uygula(d, S, K, kasik, S, M, kasik)).toBe('dogru');
    expect(oyna(d, S)).toBe('bos');
    expect(oyna(d, 'canak0')).toBe('bos');
    expect(uygula(d, K, M, kasik)).toBe('yanlis');
    expect(d).toEqual({ ...baslat(11, true, 'B'), hata: 1 });
    bitir(d);
  });
  it('11 · her geçerli başlangıçtan kalan damlalarla, sıfırlamadan bitirir', () => {
    const gez = (d: Durum) => {
      const kopya = structuredClone(d);
      for (let i = 0; !kopya.bitti && i < 12; i++) {
        const sonuc = oyna(kopya, ipucu(kopya));
        if (sonuc === 'yanlis' || sonuc === 'bos') throw Error(JSON.stringify({ d, kopya }));
      }
      expect(kopya.bitti).toBe(true);
      if (d.bitti) return;
      for (const x of ANA_BOYALAR) for (const y of ANA_BOYALAR) {
        if (x >= y || d.kalan[x] === 0 || d.kalan[y] === 0) continue;
        const aday = structuredClone(d);
        const sonuc = uygula(aday, x, y, kasik);
        if (sonuc === 'dogru' || sonuc === 'bitti') gez(aday);
      }
    };
    gez(baslat(11, true, 'A'));
  });
  it('11 ve 12 · küçük yaşta stok sınırsız, yalnız farklı renkler sayılır ve dört çanak aktarılır', () => {
    const d = baslat(11, false, 'A');
    uygula(d, K, kasik, K, K, kasik);
    expect(d.canaklar).toEqual([[K]]);
    expect(uygula(d, K, M, kasik, K, S, kasik, K, B, kasik)).toBe('bitti');
    const serbest = baslat(12, false, 'A', d.canaklar);
    expect(kaseVar(serbest)).toBe(false);
    expect(ipucu(serbest)).toBe('');
    for (let i = 0; i < 4; i++) {
      expect(oyna(serbest, 'canak' + i)).toBe('degisti');
      expect(serbest.firca).toEqual(d.canaklar[i]);
      expect(serbest.firca).not.toBe(d.canaklar[i]);
    }
    uygula(serbest, M, kasik, 'katla');
    expect(serbest.firca).toEqual([M]);
    expect(oyna(serbest, 'yika')).toBe('degisti');
    expect(serbest.firca).toEqual([]);
    expect(serbest.canaklar).toEqual(d.canaklar);
    expect(oyna(serbest, 'yika')).toBe('bos');
    expect(serbest.bitti).toBe(false);
    expect(serbest.boya).toEqual({});
  });
});
