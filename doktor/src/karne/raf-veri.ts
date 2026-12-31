import type { VakaAdi } from '../klinik/veri';
import type { Yas } from '../vaka/veri';

export interface Esya { id: string; tr: string; en: string }
const e = (id: string, tr: string, en: string): Esya => ({ id, tr, en });

// Yalnızca gerçekten tamamlanan ziyaretin çıkartmasından açılır.
// Dördü de birbirinden farklı siluetler. Aynı resmin iki rengi iki seçenek olamaz.
export const RAFLAR = {
  zipzip: [e('vaka/buyutec','Büyüteç','Magnifier'), e('vaka/bant-yildiz','Yıldızlı bant','Star bandage'),
    e('vaka/sabun-0','Sabun','Soap'), e('vaka/damga','Damga','Stamp')],
  mino: [e('dis/firca','Diş fırçası','Toothbrush'), e('dis/bardak-dolu','Bardak','Cup'),
    e('dis/el-aynasi','Ayna','Mirror'), e('dis/kurabiye','Kurabiye','Cookie')],
  bulut: [e('ates/termometre','Termometre','Thermometer'), e('ates/yelpaze-acik','Yelpaze','Fan'),
    e('ates/kase','Kâse','Bowl'), e('ates/torba-kapali','Torba','Bag')],
  mila: [e('boya/ayna','Ayna','Mirror'), e('boya/sunger','Sünger','Sponge'),
    e('boya/kova','Kova','Bucket'), e('boya/sprey-sise','Sprey şişesi','Spray bottle')],
  pamuk: [e('hapsu/atki','Atkı','Scarf'), e('hapsu/demlik','Demlik','Teapot'),
    e('hapsu/mendil-kutusu','Mendil kutusu','Tissue box'), e('hapsu/papatya-kavanoz','Papatya kavanozu','Jar of daisies')],
  polly: [e('kanat/tarak','Tarak','Comb'), e('kanat/sapka','Şapka','Hat'),
    e('kanat/tuy-egik','Tüy','Feather'), e('kanat/kraker-0','Kraker','Cracker')],
  lokum: [e('karin/kasik','Kaşık','Spoon'), e('karin/fincan-3','Fincan','Cup'),
    e('karin/sicak-torba','Sıcak su torbası','Hot water bottle'), e('karin/karin-steto','Stetoskop','Stethoscope')],
  'lokum-kuzu': [e('kuzu/dugme-goz','Düğme','Button'), e('kuzu/kurdele-fiyonk-0','Kurdele','Ribbon'),
    e('kuzu/yama-kalp','Kalpli yama','Heart patch'), e('kuzu/kuzu-firca','Fırça','Brush')],
  'bulut-bocek': [e('bocek/yaprak','Yaprak','Leaf'), e('bocek/bocek-otur-0','Uğur böceği','Ladybug'),
    e('bocek/firca','Fırça','Brush'), e('bocek/pencere-dal-0','Dal','Branch')],
  'mino-cingirak': [e('cingirak/cingirak-top','Çıngırak','Rattle'), e('cingirak/eldiven','Eldiven','Glove'),
    e('vaka/buyutec','Büyüteç','Magnifying glass'), e('cingirak/cep-fermuar-0','Cep','Pocket')],
  'zipzip-hickirik': [e('hickirik/balon-mavi','Balon','Balloon'), e('hickirik/kupa-dolu','Kupa','Mug'),
    e('hickirik/tuy','Tüy','Feather'), e('hickirik/nota-hik','Nota','Note')],
} satisfies Partial<Record<VakaAdi, Esya[]>>;
export type RafAdi = keyof typeof RAFLAR;
export const rafiVar = (v: VakaAdi): v is RafAdi => Object.hasOwn(RAFLAR, v);

export interface RafTuru {
  raf: Esya[];
  kayip: Esya[];
  masa: Esya[];
}

function karistir<T>(girdi: T[], rnd: () => number) {
  const a = girdi.slice();
  for (let i = a.length-1; i > 0; i--) {
    const j = Math.floor(rnd() * (i+1));
    [a[j],a[i]] = [a[i],a[j]];
  }
  return a;
}

export const rafBoyu = (yas: Yas) => yas === '2-3' ? 2 : yas === '4' ? 3 : 4;

/** Kayıttan yalnız o hastaya ve yaşa ait eksiksiz, tekrarsız bir sıra yükle. */
export function rafSirasi(v: RafAdi, yas: Yas, ids: unknown): Esya[] | undefined {
  if (!Array.isArray(ids) || ids.length !== rafBoyu(yas) || new Set(ids).size !== ids.length) return;
  const sonuc: Esya[] = [];
  for (const id of ids) {
    // Çıngırak oyun molasına taşınmadan kaydedilmiş raf dizilimini de oku.
    const guncel = v === 'mino-cingirak' && id === 'cingirak/cin-steto' ? 'vaka/buyutec' : id;
    const n = RAFLAR[v].find(esya => esya.id === guncel);
    if (!n || sonuc.includes(n)) return;
    sonuc.push(n);
  }
  return sonuc;
}

/** Masada hedefler soldan sağa hazır cevap olarak dizilmesin. */
export function rafMasasi(v: RafAdi, sira: readonly Esya[], rnd = Math.random) {
  // İki eşyayı hatırlayan küçük çocuk ayrıca çeldirici elemez.
  const masa = karistir(sira.length === 2 ? [...sira] : RAFLAR[v], rnd);
  if (sira.length && masa[0] === sira[0]) [masa[0],masa[1]] = [masa[1],masa[0]];
  return masa;
}

// Üç turda aynı hedef peş peşe sorulmaz. Büyük yaşta son iki turda iki nesne
// kaybolur. Yanıltıcı seçenek rafta kalan bir eşyanın ikizi olamaz.
export function rafTurlari(v: RafAdi, yas: Yas, rnd = Math.random, kayit?: unknown): RafTuru[] {
  const ilkRaf = rafSirasi(v, yas, kayit);
  const liste = ilkRaf
    ? [...karistir(ilkRaf,rnd), ...karistir(RAFLAR[v].filter(n => !ilkRaf.includes(n)),rnd)]
    : karistir(RAFLAR[v], rnd);
  const kucuk = yas === '2-3';
  const sayi = rafBoyu(yas);
  // Seçeneklerin siluetleri ve adları kolay ayırt edilsin. Bir fincana karşı başka bir kupa çıkmaz.
  const yedekler = [RAFLAR.zipzip[1], RAFLAR.pamuk[0], RAFLAR.pamuk[1], RAFLAR.lokum[0],
    RAFLAR.polly[0], RAFLAR.polly[1], RAFLAR.mila[2], RAFLAR.bulut[1],
    RAFLAR['zipzip-hickirik'][0], RAFLAR['lokum-kuzu'][0], RAFLAR['mino-cingirak'][1]];
  const diger = yedekler.filter(x => !liste.includes(x));
  return [0,1,2].map(i => {
    const ilk = yas === '5+' && i === 2 ? 3 : i;
    const tur = [...liste.slice(ilk), ...liste.slice(0,ilk)];
    const raf = i === 0 && ilkRaf ? ilkRaf : karistir(tur.slice(0,sayi), rnd);
    const kayip = tur.slice(0, yas === '5+' && i > 0 ? 2 : 1);
    const aday = [...kayip];
    for (const o of karistir(diger, rnd)) {
      if (aday.length === (kucuk ? 2 : 3)) break;
      if (!aday.some(y => y.tr === o.tr || y.en === o.en)) aday.push(o);
    }
    return { raf, kayip, masa:karistir(aday, rnd) };
  });
}
