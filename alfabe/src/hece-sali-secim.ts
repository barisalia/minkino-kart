// "Dede'nin Karışık Salı"nın saf kuralları (ekip/uygulama/siparis-3112/turkce-oyun/3-TASARIM.md;
// tests/unit/alfabe-hece-sali-secim.test.ts sınar). Ekran, çizim ve ses çalma burada yok.
// Sözcüğün heceleri birer kasada yüzer; çocuk kasaları sala dizer. Yanlış dizilen sal da yola çıkar, sonucu komiktir.
// Rastgelelik hep dışarıdan verilir (0 ≤ r < 1). Kasalar suda hiçbir zaman hazır, doğru sırada beklemez.
import { bozukDizilisler, KOPRU_DISI, tersSesi } from './hece-koprusu-secim';
import { acikHeceSesi, harfleri } from './posta-kutusu-secim';

export type Seviye = 'kolay' | 'zor';
export type SeferIsi = 'topla' | 'sec' | 'duzelt' | 'eksik' | 'akinti' | 'dinle' | 'unlu' | 'serbest';
export type Rastgele = () => number;

export const KAYIT_ANAHTARI = 'minkino-hece-sal-v1';
export const TABLO_BOLUMU = 6;
export const EN_COK_KASA = 5;
/** Kasaların akıntıdaki hızı: saniyede sahne birimi (sahne 1672 × 941). */
export const AKINTI_HIZI = 40;

// ---- Sesler ----
/** Kaydın durduğu yer; dosya: SES_KLASORU[yer] + ad + '.mp3'. 'ses' yerindekileri Ceren söyler (cerenKonus). */
export type SesYeri = 'ses' | 'efekt' | 'ingilizce' | 'mila';
/** ters: kayıt tersten çalınır (en çok TERS_SES_SN). */
export type Ses = { yer: SesYeri; ad: string; ters?: true };
export const SES_KLASORU: Readonly<Record<SesYeri, string>> = {
  ses: 'assets/alfabe/ses/', efekt: 'assets/alfabe/resimde-bul-3/efekt/',
  ingilizce: 'assets/ingilizce/ses/efekt/', mila: 'public/ses/lokumun-arkadasi/',
};
export const TERS_SES_SN = 1.2;
const s = (yer: SesYeri, ad: string): Ses => ({ yer, ad });
/** Sonuçlara bağlı olmayan sesler. */
export const SESLER = {
  ilkAcilis: s('ses', 'hece-kulak-birlestir'), dinleTekrar: s('ses', 'hece-kulak-tekrar'), yardim: s('ses', 'kesif-tekrar'),
  ucSozcuk: s('ses', 'pano-buldu'), bolumSonu: s('ses', 'good'),
  milaTesekkur: s('mila', '1ae9929900d927'), milaSurpriz: s('mila', '06987c86c7fb98'),
  kahkaha: s('efekt', 'gul1'), kahkaha2: s('efekt', 'gul2'), su: s('efekt', 'su'), lap: s('efekt', 'lap'),
  pof: s('efekt', 'pof'), boing: s('efekt', 'boing'), hop: s('efekt', 'hop'),
} as const;
/** Açık hecelerden pano kaydı olmayanlar Hece Evleri'nin kaydıyla okunur (pano-sozcukleri.ts → parcaSesi ile aynı sonuç). */
const EV_HECELERI: ReadonlySet<string> = new Set(['re', 'ho', 'rı', 'dü', 'ro', 'lo', 'fe', 'fu', 'ka', 'ku', 'la', 'lu']);
export const heceSesi = (hece: string): Ses => s('ses', EV_HECELERI.has(hece) ? acikHeceSesi(hece[0], hece[1]) : 'pano-hece-' + hece);

// ---- Sözcükler ----
/** Kurtulan şeyin işi: salı suda iter, havadan çeker ya da kıyıdan ayağıyla iter. */
export type Gidis = 'iter' | 'ceker' | 'ziplar';
export type SalSozcugu = {
  /** Pano kimliği: panoResmi(id) ve ortak sözcük kaydı bununla. */
  id: string; ad: string; heceler: readonly string[]; adSesi: Ses;
  /** Şeyin kendi sesi; yoksa sonuçta 'hop' çalar. */
  kendiSesi?: Ses; gidis: Gidis; seviyeler: readonly Seviye[];
  /** Yanına konabilecek yabancı heceler: her dizilişi tek tek okundu; üçü birden yüzebilir. */
  yabancilar: readonly string[];
};
const w = (id: string, bolunmus: string, seviyeler: readonly Seviye[], gidis: Gidis, kendi: string, yabanci: string, ses = 'pano-ad-' + id): SalSozcugu => {
  const heceler = bolunmus.split('-');
  return { id, ad: heceler.join(''), heceler, adSesi: s('ses', ses), gidis, seviyeler, yabancilar: yabanci ? yabanci.split(' ') : [],
    ...(kendi ? { kendiSesi: s(kendi === 'gum' ? 'efekt' : 'ingilizce', kendi) } : {}) };
};
const K = ['kolay'] as const, Z = ['zor'] as const;
export const SOZCUKLER: readonly SalSozcugu[] = [
  w('19', 'ör-dek', K, 'iter', 'duck', 'roz çak fa'),
  w('fare', 'fa-re', K, 'ziplar', 'mouse', 'dük mek roz'),
  w('horoz', 'ho-roz', K, 'ziplar', 'rooster', 'çak mek zeb'),
  w('ari', 'a-rı', K, 'ceker', 'bee', 'dek roz çak'),
  w('25', 'u-çak', K, 'ceker', 'plane', 'roz dek mek'),
  w('zebra', 'zeb-ra', K, 'ziplar', 'zebra', 'dek mek roz'),
  w('08', 'ge-mi', K, 'iter', 'boat', 'roz dek çak'),
  w('duduk', 'dü-dük', K, 'ziplar', '', 'çak roz fa'),
  w('ekmek', 'ek-mek', K, 'ziplar', '', 'roz çak fa'),
  w('tavsan', 'tav-şan', Z, 'ziplar', 'rabbit', 'bek goz ven'),
  w('robot', 'ro-bot', Z, 'ziplar', '', 'goz ven liz'),
  w('maymun', 'may-mun', Z, 'ziplar', 'monkey', 'goz bek liz'),
  w('05', 'da-vul', Z, 'ziplar', 'gum', 'goz bek tes'),
  w('roket', 'ro-ket', Z, 'ceker', 'rocket', 'mun goz liz'),
  w('valiz', 'va-liz', Z, 'ziplar', '', 'bek mun goz'),
  w('ceket', 'ce-ket', Z, 'ziplar', '', 'goz mun vul'),
  w('kelebek', 'ke-le-bek', Z, 'ceker', 'butterfly', 'goz mun liz'),
  w('orumcek', 'ö-rüm-cek', Z, 'ziplar', 'spider', 'goz ket liz'),
  w('salyangoz', 'sal-yan-goz', Z, 'ziplar', 'snail', 'bek mun ket'),
  w('29', 'zü-ra-fa', Z, 'ziplar', 'giraffe', 'bek mun goz'),
  w('domates', 'do-ma-tes', Z, 'ziplar', '', 'bek goz vul'),
  w('lolipop', 'lo-li-pop', Z, 'ziplar', '', 'bek goz mun'),
  w('patates', 'pa-ta-tes', Z, 'ziplar', '', 'bek goz mun'),
  w('eldiven', 'el-di-ven', Z, 'ziplar', '', 'goz mun ket'),
  // Yalnız Ünlü seferinde (Zor'da fare de aynı yerden gelir).
  w('lale', 'la-le', [], 'ziplar', '', '', 'obur-kart-lale'),
];
const sozcukler = new Map(SOZCUKLER.map(x => [x.id, x]));
export function sozcuk(id: string): SalSozcugu {
  const x = sozcukler.get(id);
  if (!x) throw new Error('Salda olmayan sözcük: ' + id);
  return x;
}

// ---- Çocuğun önüne çıkmaması gereken sözler ----
/** İçinde geçse bile olmaz: ayıp, kaba, aşağılayan sözler ve onları andıranlar. */
const KABA = ['amı', 'ami', 'amc', 'amk', 'sik', 'göt', 'bok', 'piç', 'çük', 'yarak', 'yarra', 'taşak', 'daşak', 'oros', 'puşt', 'ibne',
  'kahpe', 'kaltak', 'popo', 'popö', 'kaka', 'çiş', 'osur', 'sıç', 'kıç', 'kulo', 'meme', 'hödük', 'hodük', 'hodek', 'salak', 'manyak', 'aptal', 'geber',
  'domal', 'domuz', 'zebbi', 'penis'];
/** Kendisi gerçek bir sözcük ya da ad: çocuk doğru bir söz kurmuşken "yanlış" sonucu görmesin. */
const BASKA_ANLAMLI: ReadonlySet<string> = new Set(['ara', 'hora', 'ördü', 'örmek', 'çakra', 'düge', 'rami', 'remi', 'mira', 'üre',
  'raket', 'maket', 'paket', 'dava', 'dama', 'dibek', 'para', 'tara', 'leke', 'taşan', 'zebu', 'örge', ...SOZCUKLER.map(x => x.ad)]);
/** Bu diziliş çocuğa gösterilebilir mi (sözcüğün kendisi dışındaki dizilişler için). */
export const guvenliMi = (dizi: readonly string[]) => { const ad = dizi.join(''); return !BASKA_ANLAMLI.has(ad) && !KABA.some(k => ad.includes(k)); };
/** Heceleri n göze koymanın bütün yolları. */
export function dizilisler(heceler: readonly string[], n: number): string[][] {
  return n === 0 ? [[]] : heceler.flatMap((h, i) => dizilisler([...heceler.slice(0, i), ...heceler.slice(i + 1)], n - 1).map(d => [h, ...d]));
}
/** Bu kasalarla kurulabilecek, hedeflerden biri olmayan her söz güvenli mi. */
function kasalarGuvenli(heceler: readonly string[], hedefler: readonly string[]): boolean {
  const adlar = new Set(hedefler.map(id => sozcuk(id).ad)), boylar = new Set(hedefler.map(id => sozcuk(id).heceler.length));
  return [...boylar].every(n => dizilisler(heceler, n).every(d => adlar.has(d.join('')) || guvenliMi(d)));
}

// ---- Bölüm tablosu ----
export type SeferTanimi = {
  is: SeferIsi; hedefler: readonly string[]; yabanci: number;
  /** Kasalar kayar (Akıntı + Seç gibi birleşik işlerde de). */
  akinti?: true;
  /** Kasa sala oturana kadar okunmaz. */
  sessiz?: true;
};
const t = (is: SeferIsi, hedefler: string, yabanci = 0, ek: Pick<SeferTanimi, 'akinti' | 'sessiz'> = {}): SeferTanimi =>
  ({ is, hedefler: hedefler.split(' '), yabanci, ...(is === 'akinti' ? { akinti: true as const } : {}), ...ek });
export const BOLUMLER: Readonly<Record<Seviye, readonly (readonly SeferTanimi[])[]>> = {
  kolay: [
    [t('topla', '19'), t('sec', 'fare horoz'), t('serbest', 'ari 25')],
    // Tasarımda "düdük / ördek" idi: "ör" ile "dü" yan yana gelince "ördü" oluyor.
    [t('duzelt', 'zebra'), t('akinti', '08'), t('sec', 'duduk ekmek')],
    [t('eksik', 'horoz', 1), t('sec', '25 ekmek'), t('serbest', 'fare zebra')],
    [t('duzelt', 'ari'), t('eksik', '08', 2), t('sec', 'fare duduk', 0, { akinti: true })],
    // Tasarımda "ördek / horoz" idi: "ho" ile "dek" yan yana gelince "hödük"ü andırıyor.
    [t('topla', 'ekmek', 1), t('duzelt', '25'), t('serbest', '19 zebra')],
    [t('dinle', 'zebra', 2), t('akinti', 'ari', 1), t('sec', '08 horoz')],
  ],
  zor: [
    [t('topla', 'tavsan'), t('sec', 'robot maymun'), t('serbest', 'kelebek')],
    [t('duzelt', '05'), t('topla', 'salyangoz'), t('eksik', 'roket', 2)],
    [t('unlu', 'fare'), t('sec', 'valiz orumcek'), t('akinti', 'ceket')],
    [t('topla', '29', 0, { sessiz: true }), t('duzelt', 'domates'), t('serbest', 'lolipop')],
    [t('dinle', 'maymun', 2), t('unlu', 'kelebek'), t('topla', 'eldiven', 2)],
    [t('dinle', 'patates', 2), t('unlu', 'lale'), t('serbest', 'salyangoz')],
  ],
};
/** Ünlü seferi: silinen harflerin gözleri (hecede ikinci harf) ve verilen levhalar. Her levha bir kez kullanılır. */
const UNLU_ISLERI: Readonly<Record<string, { gozler: readonly number[]; harfler: readonly string[] }>> = {
  fare: { gozler: [0], harfler: ['a', 'e', 'u'] },
  kelebek: { gozler: [0], harfler: ['e', 'a', 'u'] },
  lale: { gozler: [0, 1], harfler: ['a', 'e', 'u'] },
};

// ---- Karıştırma ----
function karistir<T>(liste: readonly T[], rastgele: Rastgele): T[] {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
/** Dizide bu parçalar yan yana ve doğru sırada duruyor mu. */
const hazirDurur = (dizi: readonly string[], parcalar: readonly string[]) => dizi.some((_, i) => parcalar.every((p, k) => dizi[i + k] === p));
/** Karışık sıra; hiçbir hedef içinde hazır, doğru sırada durmaz. */
function karisikSira<T>(liste: readonly T[], yazi: (x: T) => string, hedefler: readonly (readonly string[])[], rastgele: Rastgele): T[] {
  const uygun = (l: readonly T[]) => !hedefler.some(h => hazirDurur(l.map(yazi), h));
  let l = karistir(liste, rastgele);
  for (let k = 0; k < 40 && !uygun(l); k++) l = karistir(liste, rastgele);
  // Şans hiç tutmazsa: liste hedefleri doğru sırada verir, tersi hepsini bozar.
  return uygun(l) ? l : [...liste].reverse();
}

// ---- 6. bölümden sonrası ----
export type Gorulen = Readonly<Record<string, number>>;
const seviyeSozcukleri = (seviye: Seviye) => SOZCUKLER.filter(x => x.seviyeler.includes(seviye) && !KOPRU_DISI.has(x.ad));
/** Çocuğun bütün harflerini bildiği sözcük mü. bilinen: bitirdiği küçük harfler (cumle-okuma-kurallari → bilinenHarfler). */
export const harfleriBilinir = (id: string, bilinen: ReadonlySet<string>) => harfleri(sozcuk(id).ad).every(h => bilinen.has(h));
/** Kolay'da birlikte yüzebilecek ikililer: karışınca da her söz güvenli. */
export const KOLAY_CIFTLER: readonly (readonly [string, string])[] = seviyeSozcukleri('kolay').flatMap((a, i, hepsi) =>
  hepsi.slice(i + 1).filter(b => kasalarGuvenli([...a.heceler, ...b.heceler], [a.id, b.id])).map(b => [a.id, b.id] as const));

export type BolumDurumu = { gorulen: Gorulen; bilinen: ReadonlySet<string>; rastgele: Rastgele };
/** Bölümün üç seferi (bolum 1'den başlar). 6'dan sonra 4–6. bölümlerin işleri en az görülmüş sözcüklerle döner;
 *  Zor'da harfleri bilinen sözcükler öne geçer. Bir bölümde aynı sözcük iki kez gelmez. */
export function bolumSeferleri(seviye: Seviye, bolum: number, { gorulen, bilinen, rastgele }: BolumDurumu): SeferTanimi[] {
  const no = Math.max(1, Math.floor(bolum) || 1);
  if (no <= TABLO_BOLUMU) return [...BOLUMLER[seviye][no - 1]];
  const kalip = BOLUMLER[seviye][3 + (no - TABLO_BOLUMU - 1) % 3], kullanilan = new Set<string>();
  const sec = (adaylar: readonly (readonly string[])[]): readonly string[] => {
    const kez = (a: readonly string[]) => a.reduce((n, id) => n + (gorulen[id] ?? 0), 0);
    const bilinmez = (a: readonly string[]) => seviye === 'zor' && !a.every(id => harfleriBilinir(id, bilinen)) ? 1 : 0;
    const [ilk] = adaylar.filter(a => !a.some(id => kullanilan.has(id))).map(a => ({ a, r: rastgele() }))
      .sort((x, y) => bilinmez(x.a) - bilinmez(y.a) || kez(x.a) - kez(y.a) || x.r - y.r);
    ilk.a.forEach(id => kullanilan.add(id));
    return ilk.a;
  };
  // Seçeneği az olan iş önce seçer (Ünlü'nün üç sözcüğü, ikililer); seferlerin sırası değişmez.
  const sonuc = [...kalip];
  const sira = kalip.map((_, i) => i).sort((a, b) => oncelik(kalip[b]) - oncelik(kalip[a]) || a - b);
  for (const i of sira) {
    const k = kalip[i], boy = sozcuk(k.hedefler[0]).heceler.length;
    const adaylar = k.is === 'unlu' ? Object.keys(UNLU_ISLERI).map(id => [id])
      : k.hedefler.length === 2 ? KOLAY_CIFTLER
      : seviyeSozcukleri(seviye).filter(x => x.heceler.length === boy).map(x => [x.id]);
    sonuc[i] = { ...k, hedefler: sec(adaylar) };
  }
  return sonuc;
}
const oncelik = (k: SeferTanimi) => k.is === 'unlu' ? 2 : k.hedefler.length === 2 ? 1 : 0;

// ---- Sefer ----
export type Kasa = {
  no: number; hece: string; ses: Ses;
  /** Kasanın penceresindeki resim: panoResmi(id)'nin soldan `dilim`. parçası (0'dan), toplam `parca` parça. */
  id: string; dilim: number; parca: number; yabanci: boolean;
};
export type Sefer = {
  seviye: Seviye; is: SeferIsi; akinti: boolean; sessiz: boolean;
  /** Yelken boş: Dinle'de sözcük yalnız duyulur, Serbest'te istenen şey yoktur. */
  yelkenBos: boolean; kapakli: boolean;
  /** Henüz kurtulmamış sözcükler. */
  hedefler: readonly string[]; kasalar: readonly Kasa[];
  /** Saldaki gözler soldan sağa: kasa no ya da boş. */
  sal: readonly (number | null)[];
  /** Sudaki kasalar soldan sağa: kasa no. */
  su: readonly number[];
  /** Serbest'te kalan geçiş hakkı. */
  gecis?: number;
  /** Ünlü: silinen harflerin gözleri, doğruları ve levhalar soldan sağa. */
  unlu?: { bosluklar: readonly { goz: number; dogru: string }[]; harfler: readonly string[] };
};
/** Hecenin seviyedeki sözcüğü ve dilimi (yabancı kasanın resmi). */
function heceninYeri(hece: string, seviye: Seviye) {
  const x = seviyeSozcukleri(seviye).find(y => y.heceler.includes(hece))!;
  return { id: x.id, dilim: x.heceler.indexOf(hece), parca: x.heceler.length };
}
/** Tanımdan oynanacak sefer. ek: uyarlamanın yabancı kasa farkı (uyarla). */
export function seferKur(seviye: Seviye, tanim: SeferTanimi, ek: number, rastgele: Rastgele): Sefer {
  const hedefler = tanim.hedefler.map(sozcuk), { is } = tanim;
  const kendi = hedefler.flatMap(x => x.heceler.map((hece, dilim) => ({ hece, id: x.id, dilim, parca: x.heceler.length, yabanci: false })));
  // Serbest'te yabancı yoktur; Ünlü'de kasa değil levha azalır. Eksik'te en az iki seçenek kalır.
  const enAz = is === 'eksik' ? 1 : 0;
  const istenen = is === 'serbest' || is === 'unlu' ? 0 : Math.min(EN_COK_KASA - kendi.length, Math.max(enAz, tanim.yabanci + ek));
  const yabancilar: string[] = [];
  for (const h of karistir([...new Set(hedefler.flatMap(x => x.yabancilar))], rastgele)) {
    if (yabancilar.length >= istenen) break;
    const hepsi = [...kendi.map(k => k.hece), ...yabancilar];
    if (!hepsi.includes(h) && kasalarGuvenli([...hepsi, h], tanim.hedefler)) yabancilar.push(h);
  }
  const kasalar: Kasa[] = [...kendi, ...yabancilar.map(hece => ({ hece, ...heceninYeri(hece, seviye), yabanci: true }))]
    .map((k, no) => ({ no, ...k, ses: heceSesi(k.hece) }));
  const ilk = hedefler[0].heceler, gozler = Math.max(...hedefler.map(x => x.heceler.length));
  let sal: (number | null)[] = Array(gozler).fill(null);
  let unlu: Sefer['unlu'];
  if (is === 'duzelt') {
    const bozuk = bozukDizilisler(ilk);
    sal = bozuk[Math.floor(rastgele() * bozuk.length)].map(h => ilk.indexOf(h));
  } else if (is === 'eksik') {
    const bos = Math.floor(rastgele() * ilk.length);
    sal = ilk.map((_, i) => (i === bos ? null : i));
  } else if (is === 'unlu') {
    const u = UNLU_ISLERI[hedefler[0].id];
    if (!u) throw new Error('Ünlü işi olmayan sözcük: ' + hedefler[0].id);
    const bosluklar = u.gozler.map(goz => ({ goz, dogru: ilk[goz][1] })), dogrular = bosluklar.map(b => b.dogru);
    const fazla = karistir(u.harfler.filter(h => !dogrular.includes(h)), rastgele);
    const harfler = [...dogrular, ...fazla.slice(0, Math.max(1, fazla.length + Math.min(0, ek)))];
    sal = ilk.map((_, i) => i);
    unlu = { bosluklar, harfler: karisikSira(harfler, h => h, dogrular.length > 1 ? [dogrular] : [], rastgele) };
  }
  const suda = kasalar.filter(k => !sal.includes(k.no));
  const su = karisikSira(suda, k => k.hece, hedefler.map(x => x.heceler), rastgele).map(k => k.no);
  return { seviye, is, akinti: !!tanim.akinti, sessiz: !!tanim.sessiz, yelkenBos: is === 'dinle' || is === 'serbest', kapakli: seviye === 'zor',
    hedefler: tanim.hedefler, kasalar, sal, su, ...(is === 'serbest' ? { gecis: 2 } : {}), ...(unlu ? { unlu } : {}) };
}

/** Seç ve Serbest'te ilk konan kasanın sözcüğü yelkene çıkar; tek hedefte ya da yabancı kasada ilk hedef. */
export function hedefBul(sefer: Sefer, ilkKasa?: number | null): string {
  const id = ilkKasa == null ? undefined : sefer.kasalar.find(k => k.no === ilkKasa && !k.yabanci)?.id;
  return id && sefer.hedefler.includes(id) ? id : sefer.hedefler[0];
}
/** Salda kaç göz açılır. */
export const gozSayisi = (sefer: Sefer, hedef = sefer.hedefler[0]) => sozcuk(hedef).heceler.length;
/** Hedef değişince salı yeni göz sayısına getirir (valiz 2, örümcek 3): kapanan gözdeki kasa ilk boş göze geçer, yer yoksa suya döner. */
export function salUydur(sefer: Sefer, sal: readonly (number | null)[], hedef: string): (number | null)[] {
  const n = gozSayisi(sefer, hedef), yeni = Array.from({ length: n }, (_, i) => sal[i] ?? null);
  for (const no of sal.slice(n)) { const bos = yeni.indexOf(null); if (no !== null && bos >= 0) yeni[bos] = no; }
  return yeni;
}

// ---- Değerlendirme ----
export type SonucTuru = 'dogru' | 'ters' | 'karisik' | 'yabanci' | 'yanlis-unlu' | 'eksik';
export type Sonuc = {
  tur: SonucTuru;
  /** Bu diziyle geçiş sayılır: doğru ya da Serbest'te dolu her sal. */
  kabul: boolean;
  /** Kurtulan (tur 'dogru') ya da istenen sözcük. */
  id: string;
  /** Çocuğun kurduğu söz ("dekör"). */
  dizi: string;
  /** Suya dönecek kasaların (Serbest'te hepsi döner, burada yalnız yabancılar yazar) ya da geri zıplayacak levhaların gözleri; 'eksik'te boş gözler. */
  gozler: readonly number[];
  /** Ceren'in söyledikleri, sırayla. */
  soz: readonly Ses[];
  /** Sözle aynı anda çalanlar. */
  efekt: readonly Ses[];
};
const kendiSesi = (x: SalSozcugu, ters = false): Ses => x.kendiSesi ? (ters ? { ...x.kendiSesi, ters: true } : x.kendiSesi) : SESLER.hop;

/** Çekilen salın sonucu. hedef: hedefBul ile yelkene çıkan sözcük, yani hâlâ salda duran ilk konmuş kasanınki (verilmezse ilk gözdeki). */
export function degerlendir(sefer: Sefer, sal: readonly (number | null)[], istenen = hedefBul(sefer, sal[0])): Sonuc {
  // Salda istenenin hiç kasası yoksa (ilk konan yabancıydı) öbür arkadaş kurulmak isteniyordur; onun kasası suya kaymasın.
  const saldakiler = sal.slice(0, gozSayisi(sefer, istenen)).flatMap(n => sefer.kasalar.find(k => k.no === n && !k.yabanci)?.id ?? []);
  const oteki = saldakiler.includes(istenen) ? undefined : saldakiler.find(id => sefer.hedefler.includes(id) && gozSayisi(sefer, id) === gozSayisi(sefer, istenen));
  const hedef = oteki ?? istenen, x = sozcuk(hedef), serbest = sefer.is === 'serbest';
  const kasalar = x.heceler.map((_, i) => sefer.kasalar.find(k => k.no === sal[i]));
  const heceler = kasalar.flatMap(k => k ? [k.hece] : []), dizi = heceler.join('');
  const son = (tur: SonucTuru, soz: Ses[], efekt: Ses[], gozler: number[] = [], id = hedef): Sonuc =>
    ({ tur, kabul: tur === 'dogru' || (serbest && tur !== 'eksik'), id, dizi, gozler, soz, efekt });
  if (heceler.length < x.heceler.length) return son('eksik', [], [SESLER.su], kasalar.flatMap((k, i) => k ? [] : [i]));
  const kurulan = sefer.hedefler.find(id => sozcuk(id).heceler.join('-') === heceler.join('-'));
  if (kurulan) return son('dogru', [sozcuk(kurulan).adSesi], [kendiSesi(sozcuk(kurulan))], [], kurulan);
  // Yabancı, hedefin hecelerine göre aranır.
  const yabanci = kasalar.flatMap((k, i) => k && x.heceler.includes(k.hece) ? [] : [i]);
  if (yabanci.length) return son('yabanci', heceler.map(heceSesi), [serbest ? SESLER.kahkaha : SESLER.pof], yabanci);
  const soz = [s('ses', tersSesi(heceler))];
  return heceler.length === 2 ? son('ters', soz, [kendiSesi(x, true), SESLER.kahkaha]) : son('karisik', soz, [SESLER.boing]);
}
/** Ünlü seferi: levhalar sefer.unlu.bosluklar sırasıyla. */
export function degerlendirUnlu(sefer: Sefer, levhalar: readonly (string | null)[]): Sonuc {
  const x = sozcuk(sefer.hedefler[0]), { bosluklar } = sefer.unlu!;
  const heceler = x.heceler.map((h, i) => { const b = bosluklar.findIndex(y => y.goz === i); return b < 0 ? h : h[0] + (levhalar[b] ?? '') + h.slice(2); });
  const ortak = { id: x.id, dizi: heceler.join('') };
  const bos = bosluklar.filter((_, i) => !levhalar[i]).map(b => b.goz);
  if (bos.length) return { ...ortak, tur: 'eksik', kabul: false, gozler: bos, soz: [], efekt: [SESLER.su] };
  const yanlis = bosluklar.filter((b, i) => levhalar[i] !== b.dogru).map(b => b.goz);
  if (yanlis.length) return { ...ortak, tur: 'yanlis-unlu', kabul: false, gozler: yanlis, soz: heceler.map(heceSesi), efekt: [SESLER.pof] };
  return { ...ortak, tur: 'dogru', kabul: true, gozler: [], soz: [x.adSesi], efekt: [kendiSesi(x)] };
}

/** Sonuçtan sonraki sefer; bittiyse undefined.
 *  Kurtulanın kasaları gider. Ters ya da karışık dizide kasaların hepsi suya kayar (yönetici, 31 Aralık); Düzelt'te salda kalır, işi yer
 *  değiştirmektir. Yabancı varsa yalnız o kayar. Serbest'te komik dizinin kasaları suya döner. */
export function seferSonrasi(sefer: Sefer, sonuc: Sonuc, sal: readonly (number | null)[]): Sefer | undefined {
  const suda = (kasalar: readonly Kasa[], yeniSal: readonly (number | null)[], kalanlar = sefer.hedefler) => {
    const su = [...new Set([...sefer.su, ...sal.filter(n => n !== null), ...kasalar.map(k => k.no)])].filter(n => kasalar.some(k => k.no === n) && !yeniSal.includes(n));
    // Aradan kasa eksilince kalanlar doğru sırada yan yana gelebilir; ters çevrilince hiçbiri hazır durmaz.
    const hazir = (l: readonly number[]) => kalanlar.some(id => hazirDurur(l.map(n => kasalar.find(k => k.no === n)!.hece), sozcuk(id).heceler));
    return hazir(su) && !hazir([...su].reverse()) ? su.reverse() : su;
  };
  if (!sonuc.kabul) {
    const hepsi = (sonuc.tur === 'ters' || sonuc.tur === 'karisik') && sefer.is !== 'duzelt';
    const kayar = hepsi ? sal.map((_, i) => i) : sonuc.tur === 'yabanci' ? sonuc.gozler : [];
    const kalan = sal.map((n, i) => kayar.includes(i) ? null : n);
    return { ...sefer, sal: kalan, su: suda(sefer.kasalar, kalan) };
  }
  const gecis = sefer.gecis === undefined ? undefined : sefer.gecis - 1, kurtuldu = sonuc.tur === 'dogru';
  const hedefler = kurtuldu ? sefer.hedefler.filter(id => id !== sonuc.id) : sefer.hedefler;
  if (!hedefler.length || gecis === 0) return undefined;
  // Yalnız kurtulanın kasaları gider; kapanan gözde kalan başka kasa kaybolmaz.
  const giden = kurtuldu ? sal.slice(0, sozcuk(sonuc.id).heceler.length) : [];
  const kasalar = sefer.kasalar.filter(k => !giden.includes(k.no));
  return { ...sefer, hedefler, kasalar, su: suda(kasalar, [], hedefler),
    sal: Array(Math.max(...hedefler.map(id => sozcuk(id).heceler.length))).fill(null), ...(gecis === undefined ? {} : { gecis }) };
}

// ---- Yönerge, yardım, bölüm sonu ----
/** Sefer açılırken çalanlar. ilk: çocuğun oyunu ilk açışı. */
export function seferBasiSesleri(sefer: Sefer, ilk = false): Ses[] {
  return ilk ? [SESLER.ilkAcilis] : sefer.is === 'serbest' ? [] : sefer.hedefler.map(id => sozcuk(id).adSesi);
}
/** Dede'ye ya da dinle düğmesine dokununca. */
export const tekrarSesleri = (sefer: Sefer): Ses[] => [...(sefer.is === 'dinle' ? [SESLER.dinleTekrar] : []), ...seferBasiSesleri(sefer)];

/** Seferdeki kaçıncı yanlışta ne yardım gelir ('eksik' yanlış sayılmaz). */
export type Yardim = 'yok' | 'hopla' | 'el';
export const yardim = (yanlis: number): Yardim => yanlis >= 3 ? 'el' : yanlis === 2 ? 'hopla' : 'yok';
/** İlk yanlış göz ve oraya gelecek kasa; sal doğruysa undefined. */
export function ipucu(sefer: Sefer, sal: readonly (number | null)[], hedef = hedefBul(sefer, sal[0])): { kasa: number; goz: number } | undefined {
  const heceler = sozcuk(hedef).heceler, hece = (no: number | null | undefined) => sefer.kasalar.find(k => k.no === no)?.hece;
  const goz = heceler.findIndex((h, i) => hece(sal[i]) !== h);
  const kasa = goz < 0 ? undefined : sefer.kasalar.find(k => k.hece === heceler[goz]);
  return kasa && { kasa: kasa.no, goz };
}
/** Ünlü'de ilk yanlış boşluk ve levhası. */
export function unluIpucu(sefer: Sefer, levhalar: readonly (string | null)[]): { harf: string; goz: number } | undefined {
  const b = sefer.unlu?.bosluklar.find((y, i) => levhalar[i] !== y.dogru);
  return b && { harf: b.dogru, goz: b.goz };
}

/** Sessiz kasa yalnız harfleri yeten çocukta: bilinen harflerle en az üç Zor sözcük çıkmıyorsa kasalar dokununca okunur. */
export const kasaOkunusu = (sefer: Sefer, bilinen: ReadonlySet<string>): 'dokununca' | 'oturunca' =>
  sefer.sessiz && seviyeSozcukleri('zor').filter(x => harfleriBilinir(x.id, bilinen)).length >= 3 ? 'oturunca' : 'dokununca';

/** Bölüm sonu; kurulan: bu bölümde doğru kurulan sözcük sayısı ("Üç sözcüğü de kurdun!" yalnız tam üçte doğru söz). */
export const bolumSonuSesleri = (kurulan: number): Ses[] => [kurulan === 3 ? SESLER.ucSozcuk : SESLER.bolumSonu, SESLER.milaTesekkur];

// ---- Uyarlama ----
/** ek: sonraki seferlere eklenen (ya da çıkarılan) yabancı kasa. */
export type Uyarlama = { dogru: number; yanlis: number; ek: number };
export const ILK_UYARLAMA: Uyarlama = { dogru: 0, yanlis: 0, ek: 0 };
/** Üst üste üç doğruda bir yabancı eklenir, üst üste iki yanlışta bir seçenek eksilir. Serbest ve boş gözle çekmek sayılmaz. */
export function uyarla(u: Uyarlama, sefer: Sefer, sonuc: Sonuc): Uyarlama {
  if (sefer.is === 'serbest' || sonuc.tur === 'eksik') return u;
  if (sonuc.tur === 'dogru') return u.dogru === 2 ? { dogru: 0, yanlis: 0, ek: Math.min(2, u.ek + 1) } : { ...u, dogru: u.dogru + 1, yanlis: 0 };
  return u.yanlis === 1 ? { dogru: 0, yanlis: 0, ek: Math.max(-2, u.ek - 1) } : { ...u, dogru: 0, yanlis: u.yanlis + 1 };
}

// ---- Kayıt ----
/** bolum: sıradaki bölüm (1…); gorulen: Pano kimliği → kaç kez doğru kuruldu. */
export type SalKaydi = { bolum: number; gorulen: Record<string, number> };
/** Kayıt metninden (dersKaydiniOku) sağlam kayıt; bozuk parça atılır, sağlam kalan korunur. */
export function kayitNormallestir(ham: string | null | undefined): SalKaydi {
  const kayit: SalKaydi = { bolum: 1, gorulen: {} };
  let veri: unknown;
  try { veri = ham && ham.length <= 4000 ? JSON.parse(ham) : null; } catch { return kayit; }
  if (!veri || typeof veri !== 'object') return kayit;
  const { bolum, gorulen } = veri as { bolum?: unknown; gorulen?: unknown };
  if (Number.isSafeInteger(bolum) && (bolum as number) >= 1) kayit.bolum = Math.min(9999, bolum as number);
  if (gorulen && typeof gorulen === 'object') for (const { id } of SOZCUKLER) {
    const n = Object.hasOwn(gorulen, id) ? (gorulen as Record<string, unknown>)[id] : 0;
    if (Number.isSafeInteger(n) && (n as number) > 0) kayit.gorulen[id] = Math.min(9999, n as number);
  }
  return kayit;
}
export const sozcukKuruldu = (k: SalKaydi, id: string): SalKaydi => ({ ...k, gorulen: { ...k.gorulen, [id]: (k.gorulen[id] ?? 0) + 1 } });
export const bolumBitti = (k: SalKaydi): SalKaydi => ({ ...k, bolum: k.bolum + 1 });
