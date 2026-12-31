// Harf Kurabiyesi: iki seviye, altışar bölüm, sözcükler ve kurallar (saf veri, ekran yok).
// Tasarım: ekip/uygulama/siparis-3112/turkce-oyun/1-TASARIM.md
export type Sozcuk = 'MUM' | 'KUM' | 'KUŞ' | 'MUZ' | 'FİL' | 'ZİL' | 'PİL';
export type Harf = 'M' | 'K' | 'U' | 'Ş' | 'Z' | 'F' | 'P' | 'İ' | 'L';
export type Seviye = 'kolay' | 'zor';
export type Dert = 'karanlik' | 'top' | 'fener' | 'balon' | 'duru';

/** Ses kimliği: klasörsüzse Ceren'in kaydı (assets/alfabe/ses), klasörlüyse assets altındaki yol. */
export const sesDosyasi = (id: string) => 'assets/' + (id.includes('/') ? id : 'alfabe/ses/' + id) + '.mp3';
/** Kısa efektler ayrı klasörde (sahneEfekti'nin çaldığı yer). */
export const efektDosyasi = (ad: string) => 'assets/alfabe/resimde-bul-3/efekt/' + ad + '.mp3';
export const cizimDosyasi = (yol: string) => 'assets/' + yol + '.webp';

/** Çocuğun dönüşen Zıpzıp'la yaptığı hareket. */
export type Hareket = 'gezdir' | 'silkele' | 'ucur' | 'kaydir' | 'uzat' | 'salla' | 'zipla';
export type Donusum = {
  /** Sözcüğün kendisi; kolayda hamur topu da bunu söyler. */
  ses: string;
  /** Sonda birlikte okuma. KUM ile MUZ'un ayrı kaydı yok, sözcük bir kez daha çalar. */
  son: string;
  hareket: Hareket;
  /** Dönüşümde çalan efektler (sahneEfekti). */
  efekt: string[];
  /** Başka klasördeki ses; sözcük bitince çalar. */
  ek?: string;
  /** İlki Zıpzıp'ın pozu, gerisi üstüne binen ayrı parçalar. */
  cizim: string[];
};
const K = 'alfabe/kurabiye/';
// 'bul3-b-ucus' ("Uçuyorum!") bavul sahnesinde Baba'nın sözüdür; Zıpzıp'a verilmez.
export const DONUSUMLER: Record<Sozcuk, Donusum> = {
  MUM: { ses: 'pano-ad-mum', son: 'mik-birlesti-2-16', hareket: 'gezdir', efekt: [], ek: 'doktor/vaka/ses/z-kikir', cizim: [K + 'zipzip-mum', K + 'alev'] },
  KUM: { ses: 'cumle-soz-kum', son: 'cumle-soz-kum', hareket: 'silkele', efekt: ['hisir', 'tukur'], cizim: ['etkinlik/kumiz/zipzip-kum'] },
  KUŞ: { ses: 'pano-ad-kus', son: 'mik-birlesti-14', hareket: 'ucur', efekt: ['kanat'], cizim: [K + 'zipzip-kus', K + 'kanat'] },
  MUZ: { ses: '16-label', son: '16-label', hareket: 'kaydir', efekt: ['kayma', 'gum'], cizim: [K + 'zipzip-muz'] },
  FİL: { ses: '07-label', son: 'mik-birlesti-07', hareket: 'uzat', efekt: [], ek: 'ingilizce/ses/efekt/elephant', cizim: [K + 'zipzip-fil', K + 'hortum'] },
  ZİL: { ses: 'kutu-ad-zil', son: 'mik-birlesti-29', hareket: 'salla', efekt: ['zil', 'boing'], cizim: [K + 'zipzip-zil'] },
  PİL: { ses: 'kutu-ad-pil', son: 'mik-birlesti-20', hareket: 'zipla', efekt: ['boing'], cizim: [K + 'zipzip-pil'] },
};
export const sozcukMu = (s: string): s is Sozcuk => Object.hasOwn(DONUSUMLER, s);

const DURU = ['etkinlik/mama/duru-bekler', 'etkinlik/mama/duru-sasir', 'etkinlik/cop/duru-gul'];
/** Derdin açılış sözü ve sahnedeki eşyası. Duru'nun kaydı yok, sıkıldığı yüzünden anlaşılır. */
export const DERTLER: Record<Dert, { ses?: string; cizim: string[] }> = {
  karanlik: { ses: 'bul3-z-kova', cizim: ['alfabe/oda/lamba', K + 'perde'] },
  top: { ses: 'doktor/zipzip-diz/ses/zk-topum', cizim: ['alfabe/oda/top'] },
  fener: { ses: 'kutu-ad-fener', cizim: ['alfabe/oda/fener', K + 'perde'] },
  balon: { ses: 'obur-kart-balon', cizim: ['alfabe/oda/balon'] },
  duru: { cizim: DURU },
};
/** Sözcük olmayan diziliş ve yanık: hıçkırır, tükürür. Çiğ: küçücük başlar, söner. */
export const HICKIRIK = { ses: 'doktor/klinik/ses/kl-hik', efekt: 'tukur' }, CIG_EFEKTI = 'gegir';
/** İki çözüm de denenince sözcükten önce: "Bir daha okuyalım." */
export const TEKRAR_SESI = 'cumle-yaptir-tekrar';

export type Tepsi = {
  /** Üç göz; '_' boş, çocuk doldurur. */
  kalip: string;
  dert: Dert;
  /** İlk boş göz için verilen hamur topları. */
  toplar: Harf[];
  /** Derdi çözen sözcükler. */
  cozen: Sozcuk[];
  /** Tepside hazır duran sözcük. Olduğu gibi yedirilir ya da kalıptaki boş göz yeniden yapılır. */
  hazir?: Sozcuk;
  /** İkinci boş gözün topları, ilk harfe göre. */
  sonra?: Partial<Record<Harf, Harf[]>>;
  /** Harf yapıldıktan sonra bu karışık harfleri çocuk dizer. */
  diz?: Harf[];
};
/** tek: bir tepsi. zincir: tepsiler sırayla. sec: tepsiyi çocuk seçer, ikinci yedirmeden sonra ileri oku gelir. */
export type Bolum = { duzen: 'tek' | 'zincir' | 'sec'; tepsiler: Tepsi[] };

// Topların yan yana duruşu da okunur: M ile K yan yana gelince K önce durur.
const IL: Tepsi = { kalip: '_İL', dert: 'duru', toplar: ['F', 'Z', 'P'], cozen: ['FİL', 'ZİL', 'PİL'] };
const tek = (tepsi: Tepsi): Bolum => ({ duzen: 'tek', tepsiler: [tepsi] });
export const BOLUMLER: Record<Seviye, readonly Bolum[]> = {
  kolay: [
    tek({ kalip: '_UM', dert: 'karanlik', toplar: ['K', 'M'], cozen: ['MUM'] }),
    tek({ kalip: '_İL', dert: 'top', toplar: ['F', 'Z'], cozen: ['FİL', 'ZİL'] }),
    tek({ kalip: 'KU_', dert: 'balon', toplar: ['Ş', 'M'], cozen: ['KUŞ'] }),
    tek({ kalip: '_İL', dert: 'fener', toplar: ['P', 'Z'], cozen: ['PİL'] }),
    tek({ kalip: 'MU_', dert: 'duru', toplar: ['M', 'Z'], cozen: ['MUM', 'MUZ'] }),
    { duzen: 'sec', tepsiler: [
      IL,
      { kalip: 'KU_', dert: 'duru', toplar: ['Ş', 'M'], cozen: ['KUŞ', 'KUM'] },
      { kalip: 'MU_', dert: 'duru', toplar: ['M', 'Z'], cozen: ['MUM', 'MUZ'] },
    ] },
  ],
  zor: [
    tek({ kalip: '_UM', dert: 'karanlik', toplar: ['K', 'M', 'Z'], cozen: ['MUM'] }),
    tek({ kalip: '_İL', dert: 'top', toplar: ['F', 'Z'], cozen: ['FİL', 'ZİL', 'PİL'], hazir: 'PİL' }),
    tek({ kalip: '_İL', dert: 'fener', toplar: ['P'], cozen: ['PİL'], diz: ['L', 'P', 'İ'] }),
    // M'den sonra Ş verilmez: MUŞ bir şehir, dönüşümü yok.
    tek({ kalip: '_U_', dert: 'balon', toplar: ['K', 'M'], cozen: ['KUŞ'], sonra: { K: ['Ş', 'M'], M: ['Z', 'M'] } }),
    { duzen: 'zincir', tepsiler: [
      { kalip: '_UM', dert: 'karanlik', toplar: ['M'], cozen: ['MUM'], hazir: 'KUM' },
      { kalip: 'KU_', dert: 'balon', toplar: ['Ş', 'M'], cozen: ['KUŞ'] },
    ] },
    { duzen: 'sec', tepsiler: [
      IL,
      { kalip: '_UM', dert: 'duru', toplar: ['K', 'M'], cozen: ['KUM', 'MUM'] },
      { kalip: '_U_', dert: 'duru', toplar: ['K', 'M'], cozen: ['KUM', 'KUŞ', 'MUM', 'MUZ'], sonra: { K: ['Ş', 'M'], M: ['Z', 'M'] } },
    ] },
  ],
};

// ---- Tepsi: dizilis üç harflik yazıdır, boş göz '_'.
export const ilkDizilis = (t: Tepsi): string => t.hazir ?? t.kalip;
export const tamMi = (dizilis: string) => !dizilis.includes('_');
/** Şu an seçilebilecek toplar. Hazır sözcük dururken de gelir; harf yapılınca biter. */
export function verilenToplar(t: Tepsi, dizilis: string): Harf[] {
  if (dizilis === t.kalip || dizilis === t.hazir) return [...t.toplar];
  return tamMi(dizilis) ? [] : [...(t.sonra?.[dizilis[0] as Harf] ?? [])];
}
/** Topu ilk boş göze koyar; hazır sözcükte o gözdeki harfin yerine geçer. Verilmeyen harf bir şey değiştirmez. */
export function harfKoy(t: Tepsi, dizilis: string, harf: Harf): string {
  if (!verilenToplar(t, dizilis).includes(harf)) return dizilis;
  return (dizilis === t.hazir ? t.kalip : dizilis).replace('_', harf);
}

/** Zorda başlangıç: sözcüğün ilk hecesi. */
const BAS_SESI: Record<string, string> = { MU: 'ev-m-u', KU: 'ev-k-u', ZU: 'ev-z-u', Fİ: 'ev-f-i', Zİ: 'ev-z-i', Pİ: 'ev-p-i' };
/** Zorda son harf. */
const SON_SESI: Partial<Record<Harf, string>> = { Ş: 'ev-ss-e', M: 'ev-m-e', Z: 'ev-z-e' };
/** Dizilecek harflerin adı (zor 3): pe, i, le. */
export const DIZ_SESI: Partial<Record<Harf, string>> = { P: 'ev-p-e', İ: '12-model', L: 'ev-l-e' };
/** Harf yapılınca duyulan ses, iki seviyede de: baştaysa ilk hece (mu), sondaysa harfin adı (şe). dizilis harf konmadan öncekidir. */
export function harfSesi(t: Tepsi, dizilis: string, harf: Harf): string | undefined {
  const yeni = harfKoy(t, dizilis, harf);
  if (yeni === dizilis) return undefined;
  const goz = (dizilis === t.hazir ? t.kalip : dizilis).indexOf('_');
  return goz === 0 ? BAS_SESI[yeni.slice(0, 2)] : SON_SESI[harf];
}
/** Topun sözü: kolayda sözcüğün tamamı, zorda yalnız başlangıç ya da son harf. */
export function topSesi(seviye: Seviye, t: Tepsi, dizilis: string, harf: Harf): string | undefined {
  const yeni = harfKoy(t, dizilis, harf);
  return seviye === 'kolay' && yeni !== dizilis && sozcukMu(yeni) ? DONUSUMLER[yeni].ses : harfSesi(t, dizilis, harf);
}

// ---- Zor 3: karışık harfleri dizme.
export const BOS_DIZI = '___';
/**
 * Harf bırakılan göze oturur; doluysa dizi değişmez. İkinci harf PLİ'ye götürecekse öbür boş göze kayar:
 * PLİ gerçek sözcüktür ama dönüşümü yok. Öbür beş diziliş serbesttir.
 */
export function dizKoy(t: Tepsi, dizi: string, harf: Harf, goz: number): string {
  if (!t.diz?.includes(harf) || dizi.includes(harf) || dizi[goz] !== '_') return dizi;
  const koy = (g: number) => dizi.slice(0, g) + harf + dizi.slice(g + 1);
  const yeni = koy(goz), boslar = [...yeni].filter(h => h === '_').length;
  if (boslar !== 1 || ![...yeni].every((h, i) => h === '_' || h === 'PLİ'[i])) return yeni;
  return koy(yeni.indexOf('_'));
}
/** Gözdeki harfi geri alır. */
export const dizAl = (dizi: string, goz: number) => dizi[goz] === undefined ? dizi : dizi.slice(0, goz) + '_' + dizi.slice(goz + 1);

/** İki kez boşa gidince parlayacak doğru harf; o tepsiden çözüm çıkmıyorsa yok. */
export function parlayanHarf(t: Tepsi, dizilis: string, bosaGiden: number): Harf | undefined {
  if (bosaGiden < 2) return undefined;
  const cozer = (d: string): boolean => tamMi(d) ? t.cozen.some(c => c === d) : verilenToplar(t, d).some(h => cozer(harfKoy(t, d, h)));
  return verilenToplar(t, dizilis).find(h => cozer(harfKoy(t, dizilis, h)));
}
/**
 * Dizmede iki hıçkırıktan sonra sıradaki iş. al: yanlış gözdeki harf geri alınır. koy: doğru harf gözüne konur.
 * Yanlış harfler önce kalkar; yoksa PLİ engeli doğru harfi başka göze kaydırabilir.
 */
export function parlayanDizi(t: Tepsi, dizi: string, bosaGiden: number): { is: 'al' | 'koy'; harf: Harf; goz: number } | undefined {
  if (!t.diz || bosaGiden < 2) return undefined;
  const dogru = t.cozen[0], yanlis = [...dizi].findIndex((h, i) => h !== '_' && h !== dogru[i]);
  if (yanlis >= 0) return { is: 'al', harf: dizi[yanlis] as Harf, goz: yanlis };
  const bos = dizi.indexOf('_');
  return bos < 0 ? undefined : { is: 'koy', harf: dogru[bos] as Harf, goz: bos };
}

// ---- Fırın (sn). İkinci pişirme kısa sürer; kolayda kurabiye yanmaz.
export type Pisme = 'cig' | 'altin' | 'yanik';
export const PISTI = 2.4, PISTI_IKINCI = 1.5, YANMA_PAYI = 5.2;
export const pismeSuresi = (ikinci = false) => ikinci ? PISTI_IKINCI : PISTI;
export function pisme(sn: number, zor: boolean, ikinci = false): Pisme {
  const pisti = pismeSuresi(ikinci);
  return sn < pisti ? 'cig' : zor && sn > pisti + YANMA_PAYI ? 'yanik' : 'altin';
}

// ---- Yedirince ne olur?
export type Sonuc = {
  /** donusum: tam oynar. cig: küçücük başlar, söner. yanik ve hicki: tükürür. */
  olay: 'donusum' | 'cig' | 'yanik' | 'hicki';
  sozcuk?: Sozcuk;
  /** Dert çözüldü mü? Seçmeli bölümde her dönüşüm Duru'yu güldürür. */
  cozdu: boolean;
  /** firin: harfler durur, yeniden pişer. harf: aynı tepsi kalıbından (boş gözle) baştan. diz: harfler hamur olarak durur, çocuk yeniden dizer. tepsi: zincirde yenisi, seçmelide seçim. ileri: bölüm bitti. */
  sonra: 'firin' | 'harf' | 'diz' | 'tepsi' | 'ileri';
};
/** oncekiDonusum: bu bölümde daha önce tam oynanmış dönüşüm sayısı (yalnız seçmeli bölüm bakar). */
export function yedir(b: Bolum, tepsiNo: number, dizilis: string, pisti: Pisme, oncekiDonusum = 0): Sonuc {
  const t = b.tepsiler[tepsiNo], sozcuk = sozcukMu(dizilis) ? dizilis : undefined;
  if (pisti !== 'altin') return { olay: pisti, sozcuk, cozdu: false, sonra: 'firin' };
  if (!sozcuk) return { olay: 'hicki', cozdu: false, sonra: t.diz ? 'diz' : 'harf' };
  const cozdu = t.cozen.includes(sozcuk);
  if (b.duzen === 'sec') return { olay: 'donusum', sozcuk, cozdu, sonra: oncekiDonusum + 1 >= 2 ? 'ileri' : 'tepsi' };
  if (!cozdu) return { olay: 'donusum', sozcuk, cozdu, sonra: 'harf' };
  return { olay: 'donusum', sozcuk, cozdu, sonra: tepsiNo + 1 < b.tepsiler.length ? 'tepsi' : 'ileri' };
}

// ---- Sıra ve kayıt
export const KAYIT_ADI = 'minkino-kurabiye-v2';
/** bolum artar: altıda bir başa döner; on ikide bir (eşyanın iki yeri de bitince) her şey aynıdır. gorulen: çocuğun gördüğü dönüşümler. */
export type Kayit = { bolum: number; gorulen: Sozcuk[] };
/** Saklanan yazıyı okur; bozuk ya da eksik alan baştan başlar, sağlam alan korunur. */
export function kayitOku(yazi: string | null | undefined): Kayit {
  let k: { bolum?: unknown; gorulen?: unknown } | null = null;
  try { k = JSON.parse(yazi ?? 'null'); } catch { /* baştan */ }
  const bolum = Number.isSafeInteger(k?.bolum) && (k!.bolum as number) >= 0 ? (k!.bolum as number) % 12 : 0;
  const gorulen = Array.isArray(k?.gorulen) ? [...new Set(k.gorulen.filter((s): s is Sozcuk => typeof s === 'string' && sozcukMu(s)))] : [];
  return { bolum, gorulen };
}
export const kayitYaz = (k: Kayit) => JSON.stringify(k);
export const gordu = (k: Kayit, s: Sozcuk): Kayit => k.gorulen.includes(s) ? k : { ...k, gorulen: [...k.gorulen, s] };

/** Bölümde çıkabilecek bütün sözcükler. */
export function bolumSozcukleri(b: Bolum): Sozcuk[] {
  const bulunan = new Set<Sozcuk>();
  const gez = (t: Tepsi, d: string) => {
    if (sozcukMu(d)) bulunan.add(d);
    for (const h of verilenToplar(t, d)) { const y = harfKoy(t, d, h); if (tamMi(y)) { if (sozcukMu(y)) bulunan.add(y); } else gez(t, y); }
  };
  b.tepsiler.forEach(t => gez(t, ilkDizilis(t)));
  return [...bulunan];
}
/** Bölümün istediği çizimler: dertler ve çıkabilecek dönüşümler. */
export const bolumCizimleri = (b: Bolum): string[] => [...new Set([...b.tepsiler.flatMap(t => DERTLER[t.dert].cizim), ...bolumSozcukleri(b).flatMap(s => DONUSUMLER[s].cizim)])];

export type Sira = { sira: number; no: number; bolum: Bolum; yer: 0 | 1 };
/**
 * Kayıttaki sıradan başlayıp çizimleri tamam olan ilk bölümü bulur; hiçbiri hazır değilse yok.
 * no 1–6'dır. yer lambanın ve topun iki yerinden biridir: her turda değişir, zorda kolayınkinin tersidir.
 */
export function bolumBul(seviye: Seviye, sira: number, cizimVar: (yol: string) => boolean = () => true): Sira | undefined {
  const liste = BOLUMLER[seviye];
  for (let s = sira; s < sira + liste.length; s++) {
    const bolum = liste[s % liste.length];
    if (!bolumCizimleri(bolum).every(cizimVar)) continue;
    return { sira: s, no: s % liste.length + 1, bolum, yer: (Math.floor(s / liste.length) + (seviye === 'zor' ? 1 : 0)) % 2 as 0 | 1 };
  }
  return undefined;
}
/** Bölüm bitince kayıt: oynanan sıranın bir sonrası. */
export const bolumBitti = (k: Kayit, oynanan: Sira): Kayit => ({ ...k, bolum: oynanan.sira + 1 });
