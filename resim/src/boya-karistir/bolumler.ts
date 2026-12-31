import { ANA_BOYALAR, EN_COK_DAMLA, KARISIM_TABLOSU, karisimBul, type AnaBoya } from './renkler';
import { arasinda, dahaAcik } from './ton';

type Boya = AnaBoya[];
type Tarif = Record<string, Boya>;
type Sonuc = 'bos' | 'degisti' | 'yanlis' | 'dogru' | 'bitti';
export type Durum = {
  no: number; buyuk: boolean; takim: 'A' | 'B';
  kase: Boya; karisti: boolean; firca: Boya; canaklar: Boya[];
  kalan: Record<AnaBoya, number>; boya: Tarif; hata: number; bitti: boolean;
  // Serbest renkli tepede çocuğun önce seçtiği yüzü koru.
  tepe?: string;
};

const K = 'kirmizi', S = 'sari', M = 'mavi', B = 'beyaz';
const ayni = (a: Boya, b: Boya) => karisimBul(a)?.id === karisimBul(b)?.id;
const ciftler = ANA_BOYALAR.flatMap((x, i) => ANA_BOYALAR.slice(i + 1).map(y => [x, y]));
const tonlar = Object.keys(KARISIM_TABLOSU).map(k => k.split('+') as Boya)
  .sort((a, b) => a.length - b.length);

export function baslat(no: number, buyuk: boolean, takim: 'A' | 'B', canaklar: Boya[] = []): Durum {
  const temiz = [1, 4, 7, 10, 11].includes(no);
  return {
    no, buyuk, takim, kase: [], karisti: false, firca: [],
    canaklar: temiz ? [] : canaklar.slice(0, 4).map(b => [...b]),
    kalan: { kirmizi: 2, sari: 2, mavi: 2, beyaz: 2 }, boya: {}, hata: 0, bitti: false,
  };
}

export function kaseVar(d: Durum): boolean {
  return ![2, 3, 9, 12].includes(d.no) && (d.no !== 5 || !d.buyuk);
}

export function ipucuAsamasi(d: Durum): 'yok' | 'kavanoz' | 'el' {
  // Küçük çocukta ikinci rengi daha kaşığa basmadan göster.
  if (d.no === 11 && !d.buyuk && !d.bitti && d.kase.length && !d.hata && canakIpucu(d) !== 'karistir')
    return 'kavanoz';
  if (d.bitti || d.no === 12 || !d.hata) return 'yok';
  const esik = d.buyuk ? 2 : 1;
  return d.hata < esik ? 'yok' : d.hata === esik ? 'kavanoz' : 'el';
}

// Kâğıdın hazır boyası burada tutulmaz. Tarifler yalnız fırçaya gereken damlalardır.
function tarif(d: Durum): Tarif {
  const a = d.takim === 'A', zor = d.buyuk, bulut = a ? M : K;
  switch (d.no) {
    case 1: return zor ? { tac: [K, a ? S : M], gobek: [K, a ? M : S] } : { tac: [K, a ? S : M] };
    case 2: return { yaprak: [a ? M : S] };
    case 3: return { ust: [K], alt: [a ? M : S] };
    case 4: return zor ? { alt: [bulut, B], ust: [bulut, B, B] } : { alt: [bulut, B] };
    case 5: return zor ? { serit1: [K], serit3: [S], serit5: [M] } : { serit2: [K, S], serit4: [S, M] };
    case 6: return { golge: [S, M], gunes: [S, M, B] };
    case 7: {
      const renk: Boya = zor ? [S, M, a ? S : M] : [S, M];
      return { sirt: renk, bacak: renk };
    }
    case 8: return zor ? { kiyi: [M, B], dip: [M, B, M] } : { kiyi: [M, B] };
    case 9: return { govde: zor ? [K, M, a ? K : B] : [K, a ? M : S] };
    case 10: {
      const ilk = a ? S : K;
      return zor ? { benek: [ilk], sap: [ilk, B], sapka: [ilk, B, a ? K : M] }
        : { benek: [ilk], sapka: [ilk, a ? K : M] };
    }
    default: return {};
  }
}

// İlk seçilen yüz özgür. İkinci yüzün seçenekleri ilk seçimin tonlarına bağlı.
function uygunTonlar(d: Durum, yer: string) {
  const gunes = yer === 'gunes';
  const diger = d.tepe && d.tepe !== yer ? d.boya[d.tepe] : undefined;
  return tonlar.filter(b => (diger ? [diger] : tonlar).some(t => gunes ? dahaAcik(b, t) : dahaAcik(t, b)));
}

function uygun(d: Durum, yer: string, b: Boya, hedef: Boya): boolean {
  if (d.no === 6 && d.buyuk) return uygunTonlar(d, yer).some(x => ayni(x, b));
  if (d.no === 4 && !d.buyuk) return dahaAcik(b, [hedef[0]]);
  if (d.no === 8) {
    // Dört halkada kıyı buz mavisi, dip saf mavi. İki iç ton da kesin sıralı.
    return yer === 'kiyi' ? arasinda(b, [M, B, B], [M, M, B]) : arasinda(b, [M, B], [M]);
  }
  return ayni(b, hedef);
}

export function hedefler(d: Durum): string[] {
  if (d.bitti || d.no === 9) return [];
  const t = tarif(d);
  return Object.keys(t).filter(y => {
    if (!d.boya[y]) return true;
    if (d.no === 3 || d.no === 5) return false;
    if (d.no === 6 && d.buyuk) return y !== d.tepe;
    return !uygun(d, y, d.boya[y], t[y]);
  });
}

function yanlis(d: Durum): Sonuc { d.hata++; return 'yanlis'; }
function dogru(d: Durum, bitti: boolean): Sonuc {
  d.hata = 0;
  d.bitti = bitti;
  return bitti ? 'bitti' : 'dogru';
}
function yenile(d: Durum): Sonuc {
  const hata = d.hata;
  Object.assign(d, baslat(d.no, d.buyuk, d.takim), { hata });
  return yanlis(d);
}

function sur(d: Durum, yer: string): Sonuc {
  if (!d.firca.length || !hedefler(d).includes(yer)) return 'bos';
  const t = tarif(d);
  d.boya[yer] = [...d.firca];
  if (d.no === 3) return 'degisti';
  if (d.no === 5) {
    if (hedefler(d).length) return 'degisti';
    const hatali = Object.keys(t).filter(y => !ayni(t[y], d.boya[y]));
    if (!hatali.length) return dogru(d, true);
    if (d.hata < 2) d.boya = {};
    else for (const y of hatali) delete d.boya[y];
    return yanlis(d);
  }
  if (!uygun(d, yer, d.firca, t[yer])) {
    if (d.no === 2) delete d.boya[yer];
    return yanlis(d);
  }
  if (d.no === 6 && d.buyuk) {
    if (d.tepe) return dogru(d, true);
    d.tepe = yer;
    return dogru(d, false);
  }
  return dogru(d, !hedefler(d).length);
}

// İki damlalık dört farklı çanak için her kavanoz iki kez kullanılmalı.
// Kalan damlalarla yapılabilen bir sonraki farklı çifti ara.
function kalanCiftler(d: Durum): Boya[] {
  return ciftler.filter(c => !d.canaklar.some(b => ayni(c, b)) &&
    c.every(x => d.kalan[x] > 0 || d.kase.includes(x)));
}
// İki farklı kavanozdan gelen tonlar da karışımdır. Aynı renkten iki
// damla veya üç ayrı kavanozdan gelen çamur bu iki yerden birini tutmaz.
const ikiRenk = (b: Boya) => new Set(b).size === 2;
function kucukCanagaUyar(d: Durum, b: Boya) {
  return !d.canaklar.some(c => ayni(c, b)) &&
    (ikiRenk(b) || d.canaklar.filter(c => !ikiRenk(c)).length < 2);
}

function canagaDoldur(d: Durum): Sonuc {
  const b = d.kase;
  if (d.buyuk && b.length < 2) return yanlis(d);
  if (d.buyuk && (d.canaklar.some(x => ayni(x, b)) || b.length !== 2 || b[0] === b[1])) return yenile(d);
  if (!d.buyuk && !kucukCanagaUyar(d, b)) {
    // Erken karıştırınca damlayı koru. Yalnız tamamlanamayan kâseyi
    // boşalt, dolu çanakları ve sınırsız boyayı koruyarak ipucunu artır.
    if (canakIpucu(d) === 'karistir') d.kase = [];
    d.hata++;
    return 'degisti';
  }
  // Eski sürümde üç tek renkle kaydedilmiş oyunda üçüncü çanağı
  // karışıma dönüştür. Son karışım için hâlâ bir boş çanak kalsın.
  if (!d.buyuk && d.canaklar.length === 3 && !d.canaklar.some(ikiRenk)) d.canaklar[2] = b;
  else d.canaklar.push(b);
  d.kase = [];
  if (d.buyuk && d.canaklar.length < 4 && !kalanCiftler(d).length) return yenile(d);
  return dogru(d, d.canaklar.length === 4);
}

function dok(d: Durum, renk: AnaBoya): Sonuc {
  if (d.no === 9) {
    const b = d.boya.govde ??= [];
    const hedef = tarif(d).govde;
    b.push(renk);
    if (b.length < hedef.length) return 'degisti';
    if (ayni(b, hedef)) return dogru(d, true);
    delete d.boya.govde;
    return yanlis(d);
  }
  if (!kaseVar(d)) {
    d.firca = [renk];
    return 'degisti';
  }
  if (d.kase.length === EN_COK_DAMLA) return d.no === 10 ? yenile(d) : 'bos';
  if (d.no === 11 && d.buyuk) {
    if (!d.kalan[renk]) return 'bos';
    d.kalan[renk]--;
  }
  if (d.kase.filter(b => b === renk).length >= 2) return 'bos';
  d.kase.push(renk);
  d.karisti = false;
  if (d.no === 10) d.firca = [];
  if (d.no === 11 && d.buyuk && d.kase.length > 2) return yenile(d);
  return 'degisti';
}

export function oyna(d: Durum, eylem: string): Sonuc {
  if (d.bitti) return 'bos';
  if (ANA_BOYALAR.includes(eylem as AnaBoya)) return dok(d, eylem as AnaBoya);
  if (d.no === 9 || (d.no === 11 && eylem !== 'karistir')) return 'bos';
  if (/^canak[0-3]$/.test(eylem) && (d.no === 12 || (kaseVar(d) && d.no !== 10))) {
    const b = d.canaklar[Number(eylem[5])];
    if (!b?.length) return 'bos';
    d.firca = [...b];
    return 'degisti';
  }
  if (eylem === 'yika' && d.no !== 10 && (d.kase.length || d.firca.length)) {
    d.firca = []; d.kase = []; d.karisti = false;
    return 'degisti';
  }
  // Serbest kâğıtta yalnız fırçayı doldur ve temizle. Çizim ayrı tutulur.
  if (d.no === 12) return 'bos';
  if (eylem === 'karistir' && d.kase.length) {
    if (d.no === 11) return canagaDoldur(d);
    d.karisti = true;
    d.firca = [...d.kase];
    if (d.no !== 10 && d.canaklar.length < 4 && !d.canaklar.some(x => ayni(x, d.kase)))
      d.canaklar.push([...d.kase]);
    return 'degisti';
  }
  if (eylem === 'katla' && d.no === 3 && !hedefler(d).length) {
    if (!d.buyuk || Object.entries(tarif(d)).every(([y, b]) => ayni(b, d.boya[y]))) return dogru(d, true);
    d.boya = {};
    return yanlis(d);
  }
  return sur(d, eylem);
}

// Dökülmüş damlaları çokluklarıyla çıkar. Sıra serbest, eksik oran önemlidir.
function eksik(tarif: Boya, mevcut: Boya): Boya | undefined {
  const kalan = [...tarif];
  for (const b of mevcut) {
    const i = kalan.indexOf(b);
    if (i < 0) return undefined;
    kalan.splice(i, 1);
  }
  return kalan;
}

function canakIpucu(d: Durum): string {
  if (!d.buyuk) {
    if (!d.kase.length) {
      const tek = ANA_BOYALAR.find(b => kucukCanagaUyar(d, [b]));
      return tek ?? ciftler.find(c => kucukCanagaUyar(d, c))?.[0] ?? '';
    }
    if (kucukCanagaUyar(d, d.kase) || d.kase.length === EN_COK_DAMLA) return 'karistir';
    return ANA_BOYALAR.find(b => b !== d.kase[0] && kucukCanagaUyar(d, [...d.kase, b]))
      ?? ANA_BOYALAR.find(b => kucukCanagaUyar(d, [...d.kase, b])) ?? 'karistir';
  }
  if (d.kase.length === 2) return 'karistir';
  // Bir sonraki çanağın da dolması için iki damlası kalanı önce kullan.
  const cift = kalanCiftler(d).filter(c => eksik(c, d.kase))
    .sort(([a, b], [x, y]) => d.kalan[x] + d.kalan[y] - d.kalan[a] - d.kalan[b])[0];
  return (cift && eksik(cift, d.kase)?.[0]) || ANA_BOYALAR.find(b => d.kalan[b]) || '';
}

export function ipucu(d: Durum): string {
  if (d.bitti || d.no === 12) return '';
  if (d.no === 11) return canakIpucu(d);
  const t = tarif(d);
  if (d.no === 9) return (eksik(t.govde, d.boya.govde ?? []) ?? t.govde)[0];
  const yerler = hedefler(d);
  if (d.no === 3 && !yerler.length) return 'katla';
  const yer = yerler[0];
  if (d.no === 3 && !d.buyuk) return d.firca.length ? yer : t[yer][0];
  const secenekler = (y: string) => {
    if (d.no === 6 && d.buyuk) return uygunTonlar(d, y);
    if (d.no === 4 && !d.buyuk) return tonlar.filter(b => uygun(d, y, b, t[y]));
    return [t[y]];
  };
  if (d.firca.length) {
    const hazir = yerler.find(y => secenekler(y).some(b => ayni(b, d.firca)));
    if (hazir) return hazir;
  }
  if (!kaseVar(d)) return t[yer][0];
  const adaylar = secenekler(yer);
  if (d.kase.length && adaylar.some(b => ayni(b, d.kase))) return 'karistir';
  const i = d.canaklar.findIndex(c => adaylar.some(b => ayni(b, c)));
  if (i >= 0) return 'canak' + i;
  for (const b of adaylar) {
    const kalan = eksik(b, d.kase);
    if (kalan?.length) return kalan[0];
  }
  // Mantarda yıkama yok. Yanlış sırayı ancak taşma sıfırlar.
  if (d.no === 10) return ANA_BOYALAR.find(b => !d.kase.includes(b))!;
  return 'yika';
}
