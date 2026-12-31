// Minik Doktor · bekleme odası ve klinik akışı (Doktor-K1; ekip/senaryo/DOKTOR-VAKALAR.md "Bekleme sırası").
// Oyun bekleme odasıyla açılır. Altı hasta kendi derdiyle oturur ve boşta döner: Zıpzıp topallar, Mino yanağını tutar, Bulut terler,
// Mila boyalı kıkırdar, Polly kabarık kanadıyla uğraşır, Lokum'un karnı guruldar. Bulut'un iki vakası var: ateşi
// geçince kulağında uğur böceğiyle yeniden sıraya girer. Sırada iki hasta ışıkla bekler; çocuk birini seçer, hasta
// kalkıp kapıdan içeri yürür ve vakası oynanır. İyileşen hasta mutlu çıkıp yerine oturur; çıkartması klinik panosuna uçar. Pano
// dolunca küçük bir kutlama olur. Biten vaka yeniden seçilebilir; çizimi gelmemiş vaka sırada görünmez.
// Çizimler Astra'dan (Paket Doktor-K1, assets/doktor/klinik/). Önce üç ekran seçeneği istendi (CLAUDE-ASTRA-MESAJLAR.md, 23 Kasım
// 02:59); yerleşim, seçilen ekrana göre burada ayarlanır. Saf veri ve hesap: DOM yok, birim testleri buradan sınar.
import { SAHNE, type Kutu, type Nokta } from '../vaka/veri';

const dizi = (ad: string, n: number, ilk = 0): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i + ilk}`);

/** Bekleme odasındaki hastalar (her biri bir oturakta). */
export const HASTALAR = ['zipzip', 'mino', 'bulut', 'mila', 'pamuk', 'polly', 'lokum', 'arda'] as const;
export type HastaAdi = (typeof HASTALAR)[number];
/** Vakalar sırasıyla (sıra, açılış sırasıdır; aynı hasta art arda gelmez). Panoda her vakanın bir çıkartması var. */
export const VAKALAR = ['zipzip', 'mino', 'bulut', 'mila', 'pamuk', 'polly', 'lokum', 'lokum-kuzu', 'bulut-bocek', 'mino-cingirak'] as const;
/** İkinci dalga (1.2, DOKTOR-PLAN A-4: her hasta yeni bir dertle döner). Bekleme odasında isteğe bağlı: odadaki kareleri ve vakanın
 *  modülü gelince açılır; ilk on vakanın panosu dolunca ikinci levha gelir ve bu dertler sıraya girer. Gelmeden oda bugünkü gibi. */
export const IKINCI_DALGA = ['zipzip-hickirik', 'lokum-usume', 'polly-sakiz', 'pamuk-kontrol', 'bulut-bal', 'mila-polen', 'arda', 'polly-ses'] as const;
export const TUM_VAKALAR = [...VAKALAR, ...IKINCI_DALGA] as const;
export type VakaAdi = (typeof TUM_VAKALAR)[number];
export const ikinciDalgaMi = (v: string): boolean => (IKINCI_DALGA as readonly string[]).includes(v);
export const VAKA_HASTASI: Readonly<Record<VakaAdi, HastaAdi>> = { zipzip: 'zipzip', mino: 'mino', bulut: 'bulut', mila: 'mila', pamuk: 'pamuk', polly: 'polly', lokum: 'lokum', 'lokum-kuzu': 'lokum', 'bulut-bocek': 'bulut', 'mino-cingirak': 'mino', 'zipzip-hickirik': 'zipzip', 'lokum-usume': 'lokum', 'polly-sakiz': 'polly', 'pamuk-kontrol': 'pamuk', 'bulut-bal': 'bulut', 'mila-polen': 'mila', arda: 'arda', 'polly-ses': 'polly' };
/** Her vakanın oyunu: doktor/index.html?oyun=<oyun> */
export type VakaOyunu = 'vaka' | 'disler' | 'ates' | 'boya' | 'hapsu' | 'kanat' | 'karin' | 'kuzu' | 'bocek' | 'cingirak' | 'hickirik' | 'usume' | 'sakiz' | 'kontrol' | 'bal' | 'polen' | 'arda' | 'polly';
export const VAKASI: Readonly<Record<VakaAdi, VakaOyunu>> = { zipzip: 'vaka', mino: 'disler', bulut: 'ates', mila: 'boya', pamuk: 'hapsu', polly: 'kanat', lokum: 'karin', 'lokum-kuzu': 'kuzu', 'bulut-bocek': 'bocek', 'mino-cingirak': 'cingirak', 'zipzip-hickirik': 'hickirik', 'lokum-usume': 'usume', 'polly-sakiz': 'sakiz', 'pamuk-kontrol': 'kontrol', 'bulut-bal': 'bal', 'mila-polen': 'polen', arda: 'arda', 'polly-ses': 'polly' };
/** Kayıttaki eski çıkartma kimlikleri geçerli. Bu ikisi oyun molası,
 * sağlık muayenesi veya kontrol ziyareti değildir. */
export const oyunMolasiMi = (v: VakaAdi) => v === 'mino-cingirak' || v === 'lokum-kuzu';
/** Hastanın minderinde başlayan vakalar: kapıya yürümez, kamera yanına yaklaşır. Arda Öğretmen'in kavanozlu, sesi kısık Polly'nin şapkalı yürüyüş
 * çizimi yok. */
export const yerindeMi = (v: VakaAdi) => oyunMolasiMi(v) || v === 'arda' || v === 'polly-ses';
export const AD: Readonly<Record<HastaAdi, string>> = { zipzip: 'Zıpzıp', mino: 'Mino', bulut: 'Bulut', mila: 'Mila', pamuk: 'Pamuk', polly: 'Polly', lokum: 'Lokum', arda: 'Arda Öğretmen' };

/**
 * Gizli hasta (Barış, 30 Aralık): Pamuk oyunun hiçbir ekranında görünmez. Çizimleri, sesleri, vakaları ve eski kayıttaki adı yerinde
 * durur; oda, pano, karne, serbest muayene, büyükler özeti ve adres yolu yalnız GORUNEN_* listelerini kullanır.
 */
export const GIZLI_HASTALAR: readonly HastaAdi[] = ['pamuk'];
export const gizliHasta = (h: HastaAdi): boolean => GIZLI_HASTALAR.includes(h);
export const gizliVaka = (v: VakaAdi): boolean => gizliHasta(VAKA_HASTASI[v]);
export const GORUNEN_HASTALAR: readonly HastaAdi[] = HASTALAR.filter(h => !gizliHasta(h));
/** ilk panonun vakaları: hepsi iyileşince pano dolar */
export const GORUNEN_VAKALAR: readonly VakaAdi[] = VAKALAR.filter(v => !gizliVaka(v));
export const GORUNEN_TUM_VAKALAR: readonly VakaAdi[] = TUM_VAKALAR.filter(v => !gizliVaka(v));
/** ?oyun= adresi gizli hastanın vakası mı (giris.ts bekleme odasını açar) */
export const gizliOyun = (oyun: string | null): boolean => TUM_VAKALAR.some(v => VAKASI[v] === oyun && gizliVaka(v));

export interface HastaCizimleri {
  /** boşta döngü: derdiyle oturuş (beş kare) */ bekle: readonly string[];
  /** dokunulunca ("ben mi?") */ sec: string;
  /** oturaktan kalkış (ters oynatınca oturuş) */ kalk: readonly string[];
  /** kapıya yürüyüş (sağa) */ yuru: readonly string[];
  /** iyileşmiş, mutlu dönüş (sola) */ cik: readonly string[];
  /** iyileşmiş, yerinde mutlu oturuş */ mutlu: readonly string[];
}
const hastaCizimleri = (h: HastaAdi): HastaCizimleri => (h === 'arda' ? { bekle: dizi('arda-bekle', 5), sec: 'arda-sec', kalk: [], yuru: [], cik: [], mutlu: dizi('arda-mutlu', 2) } : {
  bekle: dizi(`${h}-bekle`, 5), sec: `${h}-sec`, kalk: dizi(`${h}-kalk`, 2), yuru: dizi(`${h}-yuru`, 4), cik: dizi(`${h}-cik`, 4), mutlu: dizi(`${h}-mutlu`, 2),
});
/** Mila'nın bir kulağı mor, öbür yanında tokası var: aynalanınca ikisi yer değiştiriyordu. Öbür yöne yürürken aynalama yerine bu kareler. */
const TERS_YON: readonly (readonly [string, string])[] = [
  ['mila-yuru-', 'mila-yuru-sol-'], ['mila-polen-yuru-', 'mila-polen-yuru-sol-'], ['mila-cik-', 'mila-cik-sag-'],
];
/** karenin öbür yöne bakan ayrı çizimi; yoksa null (aynalanır) */
export const tersYonKaresi = (ad: string): string | null => { const t = TERS_YON.find(([on]) => ad.startsWith(on)); return t ? t[1] + ad.slice(t[0].length) : null; };
/** İkinci dertler (Lokum Kuzu'yla, Bulut uğur böceğiyle, Mino çıngırağıyla döner): kendi boşta döngüsü, "ben mi?" yüzü ve
 *  yürüyüşü; kalkış, mutlu dönüş ve mutlu oturuş hastanın ilk kareleriyle aynı */
/** ilk dalganın ikinci dertleri (bekleme odasının 172 çiziminde) */
const ILK_IKINCILER = ['lokum-kuzu', 'bulut-bocek', 'mino-cingirak'] as const;
/** Arda bir hastanın ikinci derdi değil, odaya ilk kez gelen konuk: kareleri hastaCizimleri'nde */
type IkinciDert = Exclude<(typeof IKINCI_DALGA)[number], 'arda'>;
const IKINCI_DERTLER = IKINCI_DALGA.filter((v): v is IkinciDert => v !== 'arda');
export const IKINCI_VAKALAR: readonly ((typeof ILK_IKINCILER)[number] | IkinciDert)[] = [...ILK_IKINCILER, ...IKINCI_DERTLER];
type IkinciVaka = (typeof IKINCI_VAKALAR)[number];
/** Polly'nin sesi kısık: ötmeyi dener (0 kapalı gaga, 1 aralık, 2 kocaman açık), sesi çıkmaz, öksürür (4). Kareler vakanın kendi çizimlerinin odaya göre küçüğü. */
const POLLY_SES = { bekle: [0, 1, 2, 1, 4].map(i => `polly-ses-bekle-${i}`), sec: 'polly-ses-sec', yuru: [] };
const ikinciCizimler = Object.fromEntries(IKINCI_VAKALAR.map(v => [v, v === 'polly-ses' ? POLLY_SES : { bekle: dizi(`${v}-bekle`, 5), sec: `${v}-sec`, yuru: dizi(`${v}-yuru`, 4) }])) as unknown as Readonly<Record<IkinciVaka, { bekle: readonly string[]; sec: string; yuru: readonly string[] }>>;
const ikinciMi = (v: string): v is IkinciVaka => (IKINCI_VAKALAR as readonly string[]).includes(v);

/** Paketin 172 çizimi (assets/doktor/klinik/<ad>.webp). */
export const KLINIK = {
  /** bekleme odası: banklar, kapalı klinik kapısı, panonun altı boş yuvası */ fon: 'klinik-fon',
  kapiAcik: 'kapi-acik',
  kino: { goster: 'kino-kapi-goster', bekle: dizi('kino-kapi-bekle', 2), sevin: 'kino-kapi-sevin' },
  hasta: Object.fromEntries(HASTALAR.map(h => [h, hastaCizimleri(h)])) as Readonly<Record<HastaAdi, HastaCizimleri>>,
  ikinci: ikinciCizimler,
  /** panodaki yuvarlak çıkartmalar: her vakanın bir tane */
  cikartma: Object.fromEntries(TUM_VAKALAR.map(v => [v, `cikartma-${v}`])) as Readonly<Record<VakaAdi, string>>,
  /** ikinci levha: ilk pano dolunca onun üstüne gelen yaldızlı pano (560 × 192, kapının üstü) */
  pano2: 'pano-2',
} as const;
/** vakanın bekleme odasındaki kareleri (Bulut'un ikinci vakasında böcekli kareler) */
export function vakaKareleri(v: VakaAdi): HastaCizimleri {
  const c = KLINIK.hasta[VAKA_HASTASI[v]];
  if (!ikinciMi(v)) return c;
  const ikinci = KLINIK.ikinci[v];
  // İlk hastalığın aksesuarını geri getirme. Hıçkırık kendi eski kalkışını kullanır.
  const kalk = !ikinci.yuru.length ? [] : ikinciDalgaMi(v) && v !== 'zipzip-hickirik' ? [ikinci.sec, ikinci.yuru[0]] : c.kalk;
  return { ...c, ...ikinci, kalk };
}
// Sıra değişince aynı hasta kapının iki yanında da oturabilir.
// Yeni dört vakada kalkışın son karesi, o minderden atılan ilk adım.
export function kalkisKaresi(ad: string, sola: boolean) {
  if (!sola || !ikinciIlkAdimlar.has(ad)) return { ad, ayna: false };
  const sol = tersYonKaresi(ad);
  return { ad: sol ?? ad, ayna: !sol };
}
const ikinciIlkAdimlar = new Set(IKINCI_DERTLER.filter(v => v !== 'zipzip-hickirik' && v !== 'polly-sakiz' && v !== 'polly-ses').map(v => KLINIK.ikinci[v].yuru[0]));
export const KLINIK_DOSYALAR: readonly string[] = [
  KLINIK.fon, KLINIK.kapiAcik, KLINIK.kino.goster, ...KLINIK.kino.bekle, KLINIK.kino.sevin,
  ...HASTALAR.filter(h => h !== 'arda').flatMap(h => { const c = KLINIK.hasta[h]; return [...c.bekle, c.sec, ...c.kalk, ...c.yuru, ...c.cik, ...c.mutlu]; }),
  ...ILK_IKINCILER.flatMap(v => { const c = KLINIK.ikinci[v]; return [...c.bekle, c.sec, ...c.yuru]; }),
  ...VAKALAR.map(v => KLINIK.cikartma[v]),
];
/** ikinci dalga vakasının bekleme odası çizimleri (isteğe bağlı: hepsi gelince vaka odada açılır) */
function ikinciOdaKareleri(v: (typeof IKINCI_DALGA)[number]): string[] {
  if (v === 'arda') { const a = KLINIK.hasta.arda; return [...a.bekle, a.sec, ...a.mutlu]; }
  const c = KLINIK.ikinci[v];
  // Önceden açık iki vakada ara pozlar isteğe bağlı. Yeni setler eksik dizilmesin.
  if (!ikinciIlkAdimlar.has(c.yuru[0])) return [...c.bekle, c.sec, ...c.yuru];
  const adimlar = adimDizisi(c.yuru, () => true);
  const ters = adimlar.map(tersYonKaresi).filter((ad): ad is string => ad !== null);
  return [...c.bekle, c.sec, ...adimlar, ...ters];
}
export const ikinciDalgaDosyalari = (v: (typeof IKINCI_DALGA)[number]): string[] => [...ikinciOdaKareleri(v), KLINIK.cikartma[v]];
export const IKINCI_DALGA_DOSYALAR: readonly string[] = [...IKINCI_DALGA.flatMap(ikinciDalgaDosyalari), KLINIK.pano2];

// ——————————————————————————— yerleşim (sahne pikseli, 2048 × 1152): seçilen B "oyun halısı" (23 Kasım 05:12); sayılar Astra'nın
// B fonundan ölçtükleri (kanal, 05:24 sonrası): kapı arkada ortada, pano kapının üstünde 2 × 5, yedi minder halının çevresinde
/** hasta kareleri aynı tuvalde; ayaklar alt ortada */
export const HASTA_TUVAL = [420, 460] as const;
export const CIKARTMA_BOYU = 84;
export const KINO_TUVAL = [360, 500] as const;
export interface Koltuk { /** ayakların yeri (tuvalin alt ortası) */ ayak: Nokta; olcek: number; }
/** halının çevresindeki yedi minder (minderle temas noktası); arkadakiler biraz küçük (derinlik) */
export const KOLTUKLAR: Readonly<Record<HastaAdi, Koltuk>> = {
  mino: { ayak: { x: 560, y: 699 }, olcek: 0.82 }, pamuk: { ayak: { x: 1490, y: 700 }, olcek: 0.82 },
  zipzip: { ayak: { x: 335, y: 859 }, olcek: 0.9 }, polly: { ayak: { x: 1660, y: 859 }, olcek: 0.9 },
  bulut: { ayak: { x: 610, y: 1060 }, olcek: 1 }, mila: { ayak: { x: 1490, y: 1060 }, olcek: 1 }, lokum: { ayak: { x: 1030, y: 1090 }, olcek: 1 },
  arda: { ayak: { x: 1490, y: 700 }, olcek: 0.82 },
};
/** klinik kapısı (açık kapı katmanı) ve eşiği: hasta burada kapıdan geçer */
export const KAPI: Kutu = { sol: 760, ust: 150, g: 530, y: 510 };
/**
 * Yeni minderli oda fonu (Astra, Paket Doktor-K1h; yönetici 26 Kasım): sağ grup (Pamuk, Polly, Mila) iç içe duruyordu, Pamuk'un minderi
 * görünmüyordu. Gerçek alfa maskeleriyle arama (node_modules/.doktor/minder-ara.cjs) yeni yerleri verdi: Polly arka sağda (kapı ile
 * dolap arası), Mila halının sağ kenarında, Pamuk ön sağda. Fon gelince (klinik-fon-2) bu koltuklar kendiliğinden kullanılır; gelmeden eskisi.
 */
export const KLINIK_FON_2 = 'klinik-fon-2';
export const KOLTUKLAR_2: Readonly<Record<HastaAdi, Koltuk>> = {
  ...KOLTUKLAR,
  // oturtma (yönetici, 26 Kasım 05:10): Mila minderin üst yüzünün ortasına indi (önce arka kenarındaydı, havada duruyordu); Polly yeşil
  // minderinde biraz sağda: Mila'nın başı Polly'nin gövdesini örtmesin (gerçek alfa ölçümü: örtü %6 → %4, Pamuk'un kulağı %14, yüz açık).
  // Mila'nın x'i patilerin ortasına göre (beş bekleme karesinin patileri ortalama 12 px solda): patiler minderin ortasında (1300)
  // 30 Aralık: Pamuk odada yok; ön sağdaki mor minderde Polly oturur. Boş kalan arkadaki yeşil minderin önünde Mila var.
  polly: { ayak: { x: 1660, y: 1000 }, olcek: 0.97 },
  mila: { ayak: { x: 1312, y: 878 }, olcek: 0.9 },
  pamuk: { ayak: { x: 1535, y: 700 }, olcek: 0.82 },
  // Pamuk gizli olduğundan boş kalan arkadaki yeşil minder Arda Öğretmen'in; sırası gelince öndeki sarı mindere geçer
  arda: { ayak: { x: 1500, y: 712 }, olcek: 0.82 },
};
/** yeni minderlerin elipsleri (Astra'ya ölçü; renkler teslimdeki gibi: arkadaki yeşil yerinde kaldı, mor öne geldi, klinik-fon-2, 26 Kasım). Fonda ayak minderin üst yüzündedir: elips ortası ayağın 35 / 9 / 21 px altında (yeşil / turuncu / mor) */
export const MINDERLER_2 = { pamuk: { x: 1500, y: 735, rx: 165, ry: 40, renk: 'yeşil' }, mila: { x: 1300, y: 887, rx: 175, ry: 60, renk: 'turuncu' }, polly: { x: 1660, y: 1021, rx: 195, ry: 57, renk: 'mor' } } as const;
/** telefonun geniş ekranı için isteğe bağlı geniş oda fonu (Astra, Paket Doktor-K1g): iki yana 256 px uzar, ortası oda fonu ile birebir */
export const KLINIK_GENIS_FON = 'klinik-fon-genis';
export const KLINIK_GENIS_FON_2 = 'klinik-fon-2-genis';
export const KLINIK_GENIS = [2560, 1152] as const;
/** kapalı kapının camı (klinik-fon, ölçüm 26 Kasım): "Yarın kim gelecek?" silüeti burada belirir; sol yarısının önünde Kino durur */
export const KAPI_CAMI: Kutu = { sol: 885, ust: 289, g: 279, y: 137 };
export const ESIK: Koltuk = { ayak: { x: 1140, y: 660 }, olcek: 0.72 };
/** B'nin kadrajı (yönetici, 23 Kasım 07:30): karakterler ekranın %35–40'ı. Minder ölçeklerinin üstüne bu büyütme uygulanır. */
export const BUYUME = 1.14;
/** Kino B'deki gibi kapının sol yarısının önünde, iri (ayakları eşik hizasında); hasta onun önünden kapıya geçer */
export const KINO_OLCEK = 0.86;
export const KINO_KUTU: Kutu = { sol: 745, ust: 660 - Math.round(KINO_TUVAL[1] * KINO_OLCEK), g: Math.round(KINO_TUVAL[0] * KINO_OLCEK), y: Math.round(KINO_TUVAL[1] * KINO_OLCEK) };
/** kapıdan geçişte kameranın kapıya dalışı */
export const KAPIDAN_DALIS = 1.9;
/** Yakın kadrajda hastaların tamamının sığdığı en dar alan. */
export const GORUNUR_GENISLIK = 1720;
export function odaOlcegi(en: number, boy: number, kadraj = { genislik: GORUNUR_GENISLIK, pay: 0 }): { s: number; sol: number; ust: number } {
  const s = Math.min(en / kadraj.genislik, (boy - 2 * Math.min(kadraj.pay, boy / 4)) / SAHNE.y);
  return { s, sol: (en - SAHNE.g * s) / 2, ust: (boy - SAHNE.y * s) / 2 };
}
/** kapının üstündeki panonun on yuvası (çıkartmaların ortası), vaka sırasıyla: iki sıra, beşer. Gizli hastanın çıkartması sırayı
 *  delmez: görünen dokuz çıkartma arka arkaya dizilir, onuncu yuvaya pano dolunca altın madalya oturur (MADALYA_KUTU). */
export const PANO: Kutu = { sol: 745, ust: 0, g: 560, y: 192 };
const YUVA_X = [805, 910, 1025, 1140, 1245] as const;
export const PANO_YUVALARI: Readonly<Record<VakaAdi, Nokta>> = Object.fromEntries([VAKALAR, IKINCI_DALGA].flatMap(l => [...l.filter(v => !gizliVaka(v)), ...l.filter(gizliVaka)].map((v, i) => [v, i] as const)).map(([v, i]) => [v, { x: YUVA_X[i % 5], y: i < 5 ? 50 : 140 }])) as Record<VakaAdi, Nokta>;
/** Arda ilk pano dolmadan gelir: çıkartması o zaman ilk panonun boş onuncu yuvasına asılır, ikinci levha inince oradaki kendi yuvasına geçer */
export const ARDA_ILK_YUVA: Nokta = { x: YUVA_X[4], y: 140 };
/** çıkartmanın levhası: ilk on vaka birinci panoda, ikinci dalga ikinci levhada (aynı yuvalar) */
export const levhasi = (v: VakaAdi): 1 | 2 => (ikinciDalgaMi(v) ? 2 : 1);
/** çizimde patilerin ortası tuvalin ortasında değilse kayma (tuval pikseli): Arda solda diz çöker, kavanoz sağa uzanır */
export const HASTA_KAYMA: Readonly<Partial<Record<HastaAdi, number>>> = { arda: 40 };
/** hastanın ekrandaki kutusu (dokunma ve çizim) */
export function hastaKutusu(k: Koltuk): Kutu {
  const g = HASTA_TUVAL[0] * k.olcek * BUYUME, y = HASTA_TUVAL[1] * k.olcek * BUYUME;
  return { sol: k.ayak.x - g / 2, ust: k.ayak.y - y, g, y };
}
/** hastanın dokunulacak gövdesi: tuvalin boş kenarları düşülür; küçük ekranda da en az 64 pt kalır */
export function dokunmaKutusu(k: Koltuk): Kutu {
  const t = hastaKutusu(k);
  // alt kısım (minder) dışarıda: önde oturanın başı arkadakinin minderine biner
  return { sol: t.sol + t.g * 0.14, ust: t.ust + t.y * 0.06, g: t.g * 0.72, y: t.y * 0.66 };
}

/**
 * Hastaların gövde sınırları (tuval oranı): bütün bekleme ve seçilme karelerinin birleşimi, alfa > 100 (ölçüm 26 Kasım).
 * Alt sınır hep tuvalin dibi: patiler minderde.
 */
export const GOVDE: Readonly<Record<HastaAdi, { sol: number; sag: number; ust: number }>> = {
  zipzip: { sol: 0.16, sag: 0.84, ust: 0.15 }, mino: { sol: 0.23, sag: 0.77, ust: 0.15 }, bulut: { sol: 0.16, sag: 0.84, ust: 0.15 },
  lokum: { sol: 0.2, sag: 0.79, ust: 0.41 }, pamuk: { sol: 0.1, sag: 0.89, ust: 0.15 }, polly: { sol: 0, sag: 0.93, ust: 0.15 }, mila: { sol: 0.17, sag: 0.83, ust: 0.15 },
  arda: { sol: 0.01, sag: 0.97, ust: 0.19 },
};
/**
 * Hastanın düğmesi bütün gövdeyi kapsar (bağımsız denetçi 26 Kasım: telefonda alt yarıya dokunmak işe yaramıyordu). Kutular üst üste
 * biner; kimin dokunulduğunu sahne çizimin gerçek piksellerinden, önden arkaya seçer (sahne.ts alttakiHasta). Hiçbir hastanın pikseli
 * yoksa dokunuş alttaki eşyaya, çantaya, karneye ya da Kino'ya geçer.
 */
export function govdeKutusu(k: Koltuk, h: HastaAdi): Kutu {
  const t = hastaKutusu(k), b = GOVDE[h], pay = 0.03;
  const sol = Math.max(0, b.sol - pay), sag = Math.min(1, b.sag + pay), ust = Math.max(0, b.ust - pay);
  return { sol: t.sol + t.g * sol + (HASTA_KAYMA[h] ?? 0) * k.olcek * BUYUME, ust: t.ust + t.y * ust, g: t.g * (sag - sol), y: t.y * (1.03 - ust) };
}

// ——————————————————————————— kayıt
export const KAYIT_ANAHTARI = 'minkino-doktor-vaka-v1';
export interface Kayit { s: 1; /** iyileşen vakalar (iyileşme sırasıyla) */ iyilesen: VakaAdi[]; }
const vakaMi = (x: unknown): x is VakaAdi => typeof x === 'string' && (TUM_VAKALAR as readonly string[]).includes(x);
/** bozuk ya da eski kayıt sessizce boş sayılır; tekrar eden ad bir kez */
export function kayitOku(metin: string | null): Kayit {
  try {
    const v = JSON.parse(metin ?? '') as { iyilesen?: unknown };
    const liste = Array.isArray(v?.iyilesen) ? v.iyilesen.filter(vakaMi) : [];
    return { s: 1, iyilesen: [...new Set(liste)] };
  } catch { return { s: 1, iyilesen: [] }; }
}
export const kayitYaz = (k: Kayit): string => JSON.stringify({ s: 1, iyilesen: k.iyilesen });
export const iyilestir = (k: Kayit, v: VakaAdi): Kayit => (k.iyilesen.includes(v) ? k : { s: 1, iyilesen: [...k.iyilesen, v] });

// ——————————————————————————— sıra
export const SIRA_BOYU = 2;
/** ilk oynayış (hiç iyileşen yok): sırada tek hasta, ilk vaka Dikenli Pati (gun.ts); çocuk tek parlayan hastaya yönelir */
export const siraBoyu = (iyilesenSayisi: number): number => (iyilesenSayisi === 0 ? 1 : SIRA_BOYU);
/** bir hastanın dertlerinin geliş sırası: Polly'nin kısık sesi sakızından önce gelir (kayıtta ve panoda yerleri değişmez) */
const DERT_SIRASI: readonly VakaAdi[] = TUM_VAKALAR.flatMap((v): VakaAdi[] => (v === 'polly-ses' ? [] : v === 'polly-sakiz' ? ['polly-ses', v] : [v]));
/** hastanın şimdiki vakası: çizimi gelmiş, iyileşmemiş ilk vakası; hepsi iyileştiyse yeniden oynanacak son vakası; hiç yoksa null */
export function hastaninVakasi(h: HastaAdi, acik: readonly VakaAdi[], iyilesen: readonly VakaAdi[]): VakaAdi | null {
  const onun = DERT_SIRASI.filter(v => VAKA_HASTASI[v] === h && acik.includes(v));
  return onun.find(v => !iyilesen.includes(v)) ?? onun[onun.length - 1] ?? null;
}
/** odada gösterilen vaka: oynanabilir şimdiki vakası; yoksa (çizimi gelmemiş) ilk vakası, derdiyle oturur */
export const odadakiVaka = (h: HastaAdi, acik: readonly VakaAdi[], iyilesen: readonly VakaAdi[]): VakaAdi =>
  hastaninVakasi(h, acik, iyilesen) ?? TUM_VAKALAR.find(v => VAKA_HASTASI[v] === h)!;
/** sırada bekleyenler: iyileşmemiş vakalardan ilk ikisi; bir hasta sırada bir kez (önce ilk vakası). duzen: günün sırası (gun.ts) */
export function sira(acik: readonly VakaAdi[], iyilesen: readonly VakaAdi[], duzen: readonly VakaAdi[] = TUM_VAKALAR, boyu: number = SIRA_BOYU): VakaAdi[] {
  const s: VakaAdi[] = [];
  for (const v of duzen) {
    if (s.length >= boyu) break;
    if (!acik.includes(v) || iyilesen.includes(v)) continue;
    if (hastaninVakasi(VAKA_HASTASI[v], acik, iyilesen) !== v) continue;
    s.push(v);
  }
  return s;
}
export type HastaDurumu = 'sirada' | 'bekliyor' | 'iyi';
/** vakası henüz oynanamayan hasta da odada derdiyle oturur ('bekliyor': dokununca derdiyle tepki verir, Kino "biraz sabır" der) */
export function hastaDurumu(h: HastaAdi, acik: readonly VakaAdi[], iyilesen: readonly VakaAdi[], duzen: readonly VakaAdi[] = TUM_VAKALAR, boyu: number = SIRA_BOYU): HastaDurumu {
  const v = hastaninVakasi(h, acik, iyilesen);
  if (!v) return 'bekliyor';
  if (iyilesen.includes(v)) return 'iyi';
  return sira(acik, iyilesen, duzen, boyu).includes(v) ? 'sirada' : 'bekliyor';
}
/** dokununca içeri girer mi: sıradakiler ve iyileşmiş olanlar (biten vaka yeniden oynanır) */
export const secilebilir = (d: HastaDurumu): boolean => d === 'sirada' || d === 'iyi';
/** pano doldu: ilk panonun görünen vakalarının hepsi iyileşti. Çizimi gelmemiş vaka varken pano dolmaz: tek çıkartmayla kutlama olmasın. */
export const panoDolu = (acik: readonly VakaAdi[], iyilesen: readonly VakaAdi[]): boolean => GORUNEN_VAKALAR.every(v => acik.includes(v) && iyilesen.includes(v));
/** Arda Öğretmen, çocuk iki arkadaşını iyileştirince gelir (31 Aralık): yeni çocuk onu ilk günlerde, ilerlemiş çocuk ilk açılışta görür */
export const ARDA_ESIGI = 2;
export const ardaGeldi = (iyilesen: readonly VakaAdi[]): boolean => iyilesen.includes('arda') || iyilesen.length >= ARDA_ESIGI;
/** geldiği gün önde oturan üç hastanın ilki odur; çocuk yine üçünden birini seçer */
export const ardaOne = (duzen: readonly VakaAdi[]): VakaAdi[] => [...duzen.filter(v => v === 'arda'), ...duzen.filter(v => v !== 'arda')];
/** Polly'nin kısık sesi: ikinci levha açılınca, Arda Öğretmen'in ardından günün önünde gelir */
export const pollySesOne = (duzen: readonly VakaAdi[]): VakaAdi[] => ardaOne([...duzen.filter(v => v === 'polly-ses'), ...duzen.filter(v => v !== 'polly-ses')]);
/** Polly bir günde bir kez hasta olur: bugün iyileştiyse öbür derdi yarına kalır. Kısık sesi de Arda Öğretmen iyileşmeden gelmez. */
export function pollySuz(duzen: readonly VakaAdi[], hazir: readonly VakaAdi[], iyilesen: readonly VakaAdi[], bugunIyilesen: readonly string[]): VakaAdi[] {
  const bugunGeldi = bugunIyilesen.some(v => VAKA_HASTASI[v as VakaAdi] === 'polly'), ardaBekler = hazir.includes('arda') && !iyilesen.includes('arda');
  return duzen.filter(v => VAKA_HASTASI[v] !== 'polly' || (!bugunGeldi && !(v === 'polly-ses' && ardaBekler)));
}
/** odada oynanabilir vakalar: ilk dalga ve sırası gelince Arda; ilk pano dolunca (ve ikinci levha çizildiyse) ikinci dalga da */
export function acikVakalar(hazir: readonly VakaAdi[], iyilesen: readonly VakaAdi[], levha2: boolean): VakaAdi[] {
  const gorunen = hazir.filter(v => !gizliVaka(v)), ilk = gorunen.filter(v => (v === 'arda' ? ardaGeldi(iyilesen) : !ikinciDalgaMi(v)));
  return levha2 && panoDolu(ilk, iyilesen) ? gorunen : ilk;
}
/** ikinci levha doldu (ilk pano da dolu; Arda erken gelir, tek başına levha doldurmaz): ikinci dalganın açık vakalarının hepsi iyileşti */
export const levha2Dolu = (acik: readonly VakaAdi[], iyilesen: readonly VakaAdi[]): boolean => { const d = acik.filter(v => ikinciDalgaMi(v) && !gizliVaka(v)); return panoDolu(acik, iyilesen) && d.length > 0 && d.every(v => iyilesen.includes(v)); };

// ——————————————————————————— hareket
/** Her çift sırasıyla çizim numarası ve ekranda kalma süresi (ms).
 * Sakin pozlarda bekle, vurgudan sonra dinlenmeye dön. Bitiş anlarını bir kez hesapla. */
function beklemeDongusu(...pozlar: [number, number][]) {
  let toplam = 0;
  const bitis = pozlar.map(([, sure]) => toplam += sure);
  return { kareler: pozlar.map(([k]) => k), bitis, toplam, ms: toplam / pozlar.length, vurgu: 4 };
}

export const DONGU = {
  zipzip: beklemeDongusu([0, 440], [1, 260], [2, 180], [1, 150], [0, 320], [3, 125], [4, 145], [3, 160]),
  mino:   beklemeDongusu([0, 475], [1, 190], [2, 220], [1, 180], [0, 350], [3, 170], [4, 195], [3, 155]),
  bulut:  beklemeDongusu([0, 415], [1, 170], [2, 210], [1, 145], [0, 335], [3, 185], [4, 120], [3, 170]),
  mila:   beklemeDongusu([0, 410], [1, 235], [2, 125], [1, 155], [3, 215], [4, 155], [3, 135], [1, 170]),
  pamuk:  beklemeDongusu([0, 555], [1, 145], [0, 315], [2, 160], [3, 245], [4, 100], [2, 130], [1, 155]),
  polly:  beklemeDongusu([0, 420], [1, 175], [2, 150], [1, 140], [0, 360], [3, 185], [4, 145], [3, 165]),
  lokum:  beklemeDongusu([0, 465], [1, 245], [2, 190], [1, 170], [0, 375], [3, 165], [4, 145], [3, 160]),
  arda:   beklemeDongusu([0, 420], [1, 150], [2, 260], [1, 130], [0, 380], [3, 170], [4, 210], [3, 170]),
} satisfies Record<HastaAdi, ReturnType<typeof beklemeDongusu>>;

export function bekleKaresi(h: HastaAdi, an: number): number {
  const d = DONGU[h], kayma = HASTALAR.indexOf(h) * 370;
  const t = Math.max(0, an + kayma) % d.toplam;
  for (let i = 0; i < d.bitis.length; i++) if (t < d.bitis[i]) return d.kareler[i];
  return d.kareler[0];
}
export const MUTLU_MS = 340;
export const mutluKaresi = (h: HastaAdi, an: number): number => Math.floor((an + HASTALAR.indexOf(h) * 170) / MUTLU_MS) % 2;
export const YURU_MS = 130;
/** Dört ana pozun arasına çizilen geçişler. Eski paket eksikse yarım döngü oynatma. */
export function adimDizisi(ana: readonly string[], varMi: (ad: string) => boolean): readonly string[] {
  const ara = ana.map(ad => ad.replace(/-(\d+)$/, '-ara-$1'));
  return ana.length === 4 && ara.every(varMi) ? ana.flatMap((ad, i) => [ad, ara[i]]) : ana;
}
const adimMs = (adet: number) => adet === 8 ? 87.5 : YURU_MS;
export const adimKaresi = (t: number, adet: number): number => Math.floor(Math.max(0, t) / adimMs(adet)) % adet;
export const yuruKaresi = (t: number): number => adimKaresi(t, 4);
/** yürüyüş hızı (sahne pikseli / sn) ve süresi */
// ilk 15 dk ölçümü (26 Kasım): çağrı 3,7–4,3 sn sürüyordu; 560 → 720 px/sn
export const YURU_HIZI = 720;
export const yuruSuresi = (a: Nokta, b: Nokta): number => Math.max(700, Math.round((Math.hypot(a.x - b.x, a.y - b.y) / YURU_HIZI) * 1000));
/** yürürken ayakların yeri ve boy (0…1 arası ilerleme; yumuşak başlar, yumuşak durur) */
export function yuruNoktasi(a: Koltuk, b: Koltuk, t: number): Koltuk {
  const u = Math.min(1, Math.max(0, t)), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
  return { ayak: { x: a.ayak.x + (b.ayak.x - a.ayak.x) * e, y: a.ayak.y + (b.ayak.y - a.ayak.y) * e }, olcek: a.olcek + (b.olcek - a.olcek) * e };
}
/** Her yarım döngüde bir ayak yere basar. */
export const adimAtildi = (once: number, simdi: number, adet = 4): boolean => {
  const ara = adimMs(adet) * adet / 2;
  return Math.floor(simdi / ara) > Math.floor(once / ara);
};

// ——————————————————————————— süreler
export const SURE = {
  /** vaka bitince, kapanışın son sevinci izlensin diye bekleme odasına dönmeden önce (ilk 15 dk ölçümü, 26 Kasım: 2600 → 2000; birim testi en az 2000 ister: son sevinç izlensin) */ donus: 2000,
  kalk: 170, kapi: 320, perde: 320, cikartma: 720, kutlama: 3200,
  /** bekleme odasında kendiliğinden bir hastanın derdi (hapşırık, damla…) */ kendiliginden: [5200, 8200] as const,
  /** her hastanın kendi sessiz jesti (derdinin vurgu karesi ve küçük zıplama): 4–8 sn'de bir, hastalar birbirinden bağımsız */ jest: [4000, 8000] as const,
  /** Kino'nun "biraz sabır" sözü en fazla bu sıklıkla */ sabir: 4000,
  /** odada dokunulmadan bu kadar geçince sıradakiler gösterilir; ardından bu aralıkla yinelenir */ odaIpucu: 6000, odaIpucuAra: 18000,
  /** ilk oynayışın kılavuzu: açılıştan bu kadar sonra başlar, dokunulana dek bu aralıkla yinelenir */ kilavuzIlk: 1100, kilavuzAra: 2600,
  /** "Yarın kim gelecek?": bugün vaka bitti ve oda (dönüşten sonra) bu kadar süre dokunulmadan sakin kaldı. 3500'dü; dönüşün hemen
   *  ardından ilk vakadan sonra 14 sn'lik yarın gösterisi oynuyordu (ilk 15 dk ölçümü, 26 Kasım) */ yarin: 15000,
} as const;

// ——————————————————————————— ses
/** Kino'nun sözleri (Kino'nun klonu; assets/doktor/klinik/ses/) */
export const SOZLER = {
  'kl-hosgeldin': 'Kliniğe hoş geldin doktor! Sıradaki hasta kim?',
  // her gün başka karşılama (gün sayısına göre sırayla)
  'kl-hosgeldin-2': 'Günaydın doktor! Bugün kimler gelmiş bakalım?',
  'kl-hosgeldin-3': 'Yine geldin, ne güzel! Hastalarımız seni bekliyor.',
  // dünkü "Yarın kim gelecek?" sözü tuttu: o hasta bugün ilk sırada; Kino açılışta onu adıyla karşılar
  'kl-soz-zipzip': 'Bak, dün camda gördüğümüz Zıpzıp geldi!',
  'kl-soz-mino': 'Bak, dün camda gördüğümüz Mino geldi!',
  'kl-soz-bulut': 'Bak, dün camda gördüğümüz Bulut geldi!',
  'kl-soz-mila': 'Bak, dün camda gördüğümüz Mila geldi!',
  'kl-soz-pamuk': 'Bak, dün camda gördüğümüz Pamuk geldi!',
  'kl-soz-polly': 'Bak, dün camda gördüğümüz Polly geldi!',
  'kl-soz-lokum': 'Bak, dün camda gördüğümüz Lokum geldi!',
  /** ilk oynayış: ilk saniyede yön (ilk 5 dakika, 26 Kasım) */
  'kl-ilk': 'Hoş geldin doktor! Zıpzıp\'ın patisi acıyor. Hadi, ona dokun!',
  'kl-sec': 'Hoş geldin doktor! Hastalarımız bekliyor. Önce kime bakalım?',
  'kl-sec-2': 'Sıradaki kim olsun? Sen seç!',
  'kl-gel-zipzip': 'Gel Zıpzıp, sıra sende!',
  'kl-gel-mino': 'Gel Mino, sıra sende!',
  'kl-gel-bulut': 'Gel Bulut, sıra sende!',
  'kl-gel-mila': 'Gel Mila, sıra sende!',
  'kl-gel-pamuk': 'Gel Pamuk, sıra sende!',
  'kl-gel-polly': 'Gel Polly, sıra sende!',
  'kl-gel-lokum': 'Gel Lokum, sıra sende!',
  'kl-sabir': 'Biraz sabır, birazdan senin sıran!',
  'kl-yine': 'Yine mi geldin? Gel bakalım!',
  'kl-iyilesti': 'Yaşasın, iyileşti! Çıkartması panoya!',
  // üç günlük ölçüm (26 Kasım): aynı söz her vakada tekrar ediyordu; sırayla döner (iyileşen sayısına göre)
  'kl-iyilesti-2': 'Bir arkadaşımız daha iyileşti! Çıkartması panoya!',
  'kl-iyilesti-3': 'Harika iş çıkardın! Çıkartma panoya uçuyor!',
  'kl-doldu': 'Pano doldu! Bütün hastalar iyileşti. Sen harika bir doktorsun!',
  // büyük an (pano ilk kez dolunca, BUYUK_AN): üç kısa söz, toplam ~7 sn'lik ana yayılır
  'kl-buyuk': 'Pano doldu! Bütün arkadaşlarımız iyileşti!',
  'kl-altin': 'Sen artık Altın Doktorsun!',
  'kl-pano-yeni': 'Yeni pano! Yeni hastalar geliyor!',
  // vakadan dönüşte oda hazır olunca Kino sıradakini adıyla önerir (ilk 15 dk, 26 Kasım: arada sessiz bekleme olmasın)
  'kl-sira-zipzip': "Şimdi sıra Zıpzıp'ta!",
  'kl-sira-mino': "Şimdi sıra Mino'da!",
  'kl-sira-bulut': "Şimdi sıra Bulut'ta!",
  'kl-sira-mila': "Şimdi sıra Mila'da!",
  'kl-sira-pamuk': "Şimdi sıra Pamuk'ta!",
  'kl-sira-polly': "Şimdi sıra Polly'de!",
  'kl-sira-lokum': "Şimdi sıra Lokum'da!",
  // ipucu merdiveni: odada boşta kalan çocuğa (klinik) ve vakalarda dokunulmadan geçen süreye (vaka-kit) göre
  'kl-oda-ipucu': 'Sıradaki arkadaşın parlıyor, ona dokun!',
  'kl-ipucu-1': 'Hadi, bir dene!',
  'kl-ipucu-2': 'Zıplayan alete dokun, birlikte yapalım!',
  'kl-ipucu-3': 'Sen yaparsın, doktor!',
} as const;
export type SozAdi = keyof typeof SOZLER;
/** adı kayıtlı hastalar; Arda Öğretmen'in adını söyleyen Kino kaydı yok (yeni ses üretilmedi), onda adsız sözler kullanılır */
export const adiKayitli = (h: HastaAdi): boolean => h !== 'arda';
export const gelSozu = (h: HastaAdi): SozAdi => `kl-gel-${h}` as SozAdi;
export const siraSozu = (h: HastaAdi): SozAdi => (adiKayitli(h) ? `kl-sira-${h}` as SozAdi : 'kl-oda-ipucu');
export const sozHastaSozu = (h: HastaAdi): SozAdi => `kl-soz-${h}` as SozAdi;
/** sırayla dönen sözler: n. kez söylenecek olan (aynı söz arka arkaya gelmez) */
export const iyilestiSozu = (n: number): SozAdi => (['kl-iyilesti', 'kl-iyilesti-2', 'kl-iyilesti-3'] as const)[((n % 3) + 3) % 3];
export const hosgeldinSozu = (gun: number): SozAdi => (['kl-hosgeldin', 'kl-hosgeldin-2', 'kl-hosgeldin-3'] as const)[((gun % 3) + 3) % 3];
/**
 * Büyük an (yönetici 26 Kasım): ilk pano dolunca oyunun en büyük ödülü, tek bir 6–8 sn'lik coşkulu yay (müzik dr-pano, Barış'tan gelince):
 *   0 s     kutlama: patlangıç, konfeti, çıkartmalar odanın ortasında halka olup döner, hastalar zıplar, Kino dans eder ("Pano doldu!…")
 *   rozet   "Altın Doktor" rozeti halkanın ortasında iri belirir, altın yıldızlar saçar, Kino'nun önlüğüne uçar ("Sen artık Altın Doktorsun!")
 *   madalya odaya kalıcı eşya: panonun boş kalan onuncu yuvasına altın madalya takılır (pano değişse de kalır)
 *   karne   karne kitabı zıplar, altın yıldız içine uçar: karnede "Altın Doktor" sayfası açılır (sayfa çizimi gelince)
 *   pano    ikinci pano iner, yeni hastalar (Zıpzıp'ın hıçkırığıyla başlayan ikinci dalga) sıraya girer ("Yeni pano! Yeni hastalar geliyor!")
 * Süreler ms; birim testi toplamın 6–8 sn arasında kaldığını sınar.
 */
export const BUYUK_AN = { rozet: 2400, rozetSure: 1500, madalya: 4000, madalyaSure: 700, karne: 4800, karneSure: 600, pano: 5500, panoSure: 1900 } as const;
export const buyukAnSuresi = (): number => BUYUK_AN.pano + BUYUK_AN.panoSure;
/** kalıcı eşya: panonun onuncu (sağ alttaki) yuvasına oturan, kurdelesi aşağı sarkan altın madalya (Astra'nın çizimi gelene dek "on hasta" rozetinin çizimi) */
export const ALTIN_MADALYA = 'oda-altin-madalya';
export const MADALYA_KUTU = { sol: 1180, ust: 91, g: 130, y: 200 } as const;

/** bekleme odasının efektleri (ElevenLabs, müzik yok; assets/doktor/klinik/ses/) */
export const EFEKTLER = ['kl-zil', 'kl-kapi', 'kl-kapan', 'kl-ayak', 'kl-otur', 'kl-pano', 'kl-patlangic', 'kl-mino', 'kl-kus'] as const;
/** odanın uzaktan kuş sesi (pencerenin dışı): ara sıra, kısık, her seferinde biraz başka perdede. kl-kus = İngilizce'nin kuş efektinin
 *  −30 LUFS'e indirilmiş kopyası (yeni efekt üretilmedi) */
export const KUS_ARASI = [9000, 17000] as const;
/** hastanın derdinin efekti (vakaların kendi efektlerinden; Mino'nunki yeni) */
export const DERT_SESI: Readonly<Record<VakaAdi, string>> = { zipzip: 'z-ay', mino: 'kl-mino', bulut: 'a-damla', mila: 'e-hihi', pamuk: 'h-hapsu', polly: 'k-kabar', lokum: 'g-gur', 'lokum-kuzu': 'kz-mee', 'bulut-bocek': 'u-tikir', 'mino-cingirak': 'c-tingir', 'zipzip-hickirik': 'kl-hik', 'lokum-usume': 'b-brr', 'polly-sakiz': 'pp-mmh', 'pamuk-kontrol': 'pk-hop', 'bulut-bal': 'y-sapir', 'mila-polen': 'g-snif', arda: 'e-tik', 'polly-ses': 'e-fis' };

// ——————————————————————————— geçici çizimlerin tuvali (taslak-genel.mjs)
const boyut = (adlar: readonly string[], b: readonly [number, number]) => Object.fromEntries(adlar.map(a => [a, b]));
export const TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  [KLINIK.fon]: [SAHNE.g, SAHNE.y], [KLINIK.kapiAcik]: [KAPI.g, KAPI.y],
  ...boyut([KLINIK.kino.goster, ...KLINIK.kino.bekle, KLINIK.kino.sevin], KINO_TUVAL),
  ...Object.fromEntries(HASTALAR.filter(h => h !== 'arda').flatMap(h => { const c = KLINIK.hasta[h]; return [...c.bekle, c.sec, ...c.kalk, ...c.yuru, ...c.cik, ...c.mutlu].map(a => [a, HASTA_TUVAL]); })),
  ...boyut(ILK_IKINCILER.flatMap(v => { const c = KLINIK.ikinci[v]; return [...c.bekle, c.sec, ...c.yuru]; }), HASTA_TUVAL),
  ...boyut(VAKALAR.map(v => KLINIK.cikartma[v]), [300, 300]),
};
/** ikinci dalganın tuvalleri (bağlama aracı: bagla.mts k1b) */
export const IKINCI_DALGA_TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  ...boyut(IKINCI_DALGA.flatMap(ikinciOdaKareleri), HASTA_TUVAL),
  ...boyut(IKINCI_DALGA.map(v => KLINIK.cikartma[v]), [300, 300]), [KLINIK.pano2]: [PANO.g, PANO.y],
};
export const IKINCI_DALGA_OPAK: readonly string[] = [];
export const OPAK: readonly string[] = [KLINIK.fon];
