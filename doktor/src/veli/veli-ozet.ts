// Minik Doktor · "Anne Baba" görünüm modeli: kayıtları yalnız okur, sayfanın göstereceği her şeyi hesaplar (DOM yok;
// birim testleri buradan sınar). Kaynaklar: iyileşen vakalar (klinik), oynama kaydı (veli/oynama.ts), karne ve rozetler
// (karne/veri.ts), kontrol günleri (klinik/kontrol.ts), bekleme odasının gizli sürprizleri (klinik/sirlar.ts).
// Yazılar ebeveyn dilinde, sade: her vaka için tek cümlelik "ne öğrendi" ve evde bir dakikalık oyun.
import { AD, GORUNEN_TUM_VAKALAR, KAYIT_ANAHTARI, VAKA_HASTASI, gizliHasta, gizliVaka, kayitOku, type HastaAdi, type VakaAdi } from '../klinik/veri';
import { KONTROL_ANAHTARI, KONTROL_HASTALARI, kontrolOku, type KontrolHastasi } from '../klinik/kontrol';
import { SIR_ANAHTARI, sirOku } from '../klinik/sirlar';
import { KARNE_ANAHTARI, ROZETLER, karneOku, rozetler, type Rozet } from '../karne/veri';
import { OYNAMA_ANAHTARI, oynamaOku } from './oynama';

/** vakanın ebeveyne görünen adı */
export const VAKA_ADI: Readonly<Record<VakaAdi, string>> = {
  zipzip: 'Zıpzıp’ın Dikenli Patisi',
  mino: 'Mino’nun Kurabiyeli Dişleri',
  bulut: 'Bulut’un Ateşi',
  mila: 'Mila’nın Boyalı Patileri',
  pamuk: 'Pamuk’un Hapşırığı',
  polly: 'Polly’nin Karışık Kanadı',
  lokum: 'Lokum’un Guruldayan Karnı',
  'lokum-kuzu': 'Oyun molası · Lokum’un Oyuncak Kuzusu',
  'bulut-bocek': 'Bulut’un Uğur Böceği',
  'mino-cingirak': 'Oyun molası · Mino’nun Kayıp Topu',
  'zipzip-hickirik': 'Zıpzıp’ın Hıçkırığı',
  'lokum-usume': 'Lokum’un Üşümesi',
  'polly-sakiz': 'Polly’nin Sakızı',
  'pamuk-kontrol': 'Pamuk’un Kontrol Günü',
  'bulut-bal': 'Bulut’un Boynuzunda Bal',
  'mila-polen': 'Mila’nın Gözünde Polen',
  arda: 'Arda Öğretmen’in Kurabiye Kavanozu',
  'polly-ses': 'Polly’nin Kısılan Sesi',
};

/** "Çocuğunuz ne öğrendi": tek cümle, ebeveyn dilinde */
export const OGRENDI: Readonly<Record<VakaAdi, string>> = {
  zipzip: 'Yaralanınca bir büyüğe gösterip yardım istemeyi ve yaraya dokunmadan önce elleri sabunla yıkamayı öğrendi.',
  mino: 'Aynayla kırıntıların yerini bulup o dişleri tek tek fırçalamayı öğrendi.',
  bulut: 'Bulut’un ateşini ölçmeyi, su ve bez arasında seçim yapıp tepkisini izlemeyi öğrendi.',
  mila: 'Boya ya da çamur bulaşınca sabunla yıkanıp havluyla kurulanmayı öğrendi.',
  pamuk: 'Hapşırırken mendil tutmayı, üşütünce sıcak tutulup dinlenmeyi öğrendi.',
  polly: 'Karışan tüyü yavaşça ve tek yönde taramayı, takılanı çekiştirmeden çıkarmayı öğrendi.',
  lokum: 'Fazla yiyince karnın ağrıyabileceğini; sıcak tutmanın ve ılık bir çayın iyi geldiğini öğrendi.',
  'lokum-kuzu': 'Bozulan bir oyuncağı atmak yerine özenle onarmayı öğrendi.',
  'bulut-bocek': 'Küçük bir canlıya zarar vermeden, yavaşça yardım etmeyi öğrendi.',
  'mino-cingirak': 'Kaybettiği bir şeyi telaşlanmadan, dinleyerek ve arayarak bulmayı öğrendi.',
  'zipzip-hickirik': 'Hıçkırınca suyu yudum yudum içmeyi ve yavaş yavaş nefes almayı öğrendi.',
  'lokum-usume': 'Üşüyünce sarılıp ısınmayı ve sıcak bir şey içmeyi öğrendi.',
  'polly-sakiz': 'Sakız yerine elma gibi çıtır bir atıştırmalık seçmeyi öğrendi.',
  'pamuk-kontrol': 'Hasta değilken de doktora kontrole gidildiğini ve muayeneden korkmamayı öğrendi.',
  'bulut-bal': 'Yapışkan bir şey bulaşınca ılık suyla, sabırla temizlemeyi öğrendi.',
  'mila-polen': 'Çiçekleri uzaktan koklamayı ve gözü kaşınınca ovuşturmamayı öğrendi.',
  arda: 'Eli bir yere sıkışınca zorla çekmek yerine yardım istemeyi, sabunla kaydırıp yavaşça çıkarmayı öğrendi.',
  'polly-ses': 'Boğazı ağrıyınca ılık bir şey içmeyi, boynunu sıcak tutmayı ve suyla gargara yapmayı öğrendi.',
};

/** Bugün evde 1 dakika: en son oynadığı vakanın evdeki kısa oyunu */
export const EVDE: Readonly<Record<VakaAdi, string>> = {
  zipzip: 'Ellerinizi birlikte sabunlayın; köpük bitene dek ovuşturup birlikte durulayın.',
  mino: 'Akşam dişleri birlikte fırçalayın: önce öndekiler, sonra arkadakiler.',
  bulut: 'Bir oyuncak bebeğin ateşine birlikte bakın; ona su verip battaniyeyle yatırın.',
  mila: 'Banyoda bir oyuncağı birlikte sabunlayıp yıkayın, sonra havluyla kurulayın.',
  pamuk: 'Bir mendille hapşırma oyunu oynayın: mendil burna, “hapşu!”, sonra mendil çöpe.',
  polly: 'Saçını birlikte uçtan başlayarak yavaşça tarayın; takılan yerde durup sabırla açın.',
  lokum: 'Yemekten sonra birlikte karnınıza yavaş daireler çizin ve kaç daire olduğunu sayın.',
  'lokum-kuzu': 'Bozulan bir oyuncağı birlikte onarın; neyi düzelttiğinizi ona anlatsın.',
  'bulut-bocek': 'Pencerede ya da bahçede küçük bir canlı arayın; dokunmadan, uzaktan izleyin.',
  'mino-cingirak': 'Bir oyuncağı saklayın; “sıcak, soğuk” ipuçlarıyla birlikte bulun.',
  'zipzip-hickirik': 'Bir bardak suyu birlikte yudum yudum, yavaşça için; kim daha yavaş?',
  'lokum-usume': 'Serin bir akşam birbirinize sarılın ve ılık bir içecek paylaşın.',
  'polly-sakiz': 'Atıştırmalık için birlikte elma dilimleyin; kimin ısırığı daha çıtır?',
  'pamuk-kontrol': 'Bir oyuncağa doktorculuk oynayın: kalbini dinleyin ve “Sapasağlamsın!” deyin.',
  'bulut-bal': 'Yapış yapış bir kaşığı birlikte ılık suyla, acele etmeden temizleyin.',
  'mila-polen': 'Bir çiçeği birlikte uzaktan koklayın; göz kaşınırsa ovmak yerine yıkamayı gösterin.',
  arda: 'Plastik bir kaba küçük bir oyuncak koyun; eli yumrukken mi, açıkken mi daha kolay çıkıyor, birlikte deneyin.',
  'polly-ses': 'Birlikte birer yudum ılık suyla gargara yapıp sonra tükürün; kim daha komik ses çıkarıyor?',
};

/** rozetin adı ve ebeveyne nasıl kazanıldığı */
export const ROZET_YAZI: Readonly<Record<Rozet, { ad: string; nasil: string }>> = {
  'ilk-hasta': { ad: 'İlk hasta', nasil: 'İlk hastasını iyileştirdi.' },
  'ilk-dis': { ad: 'Diş doktoru', nasil: 'Mino’nun dişlerini fırçaladı.' },
  'uc-hasta': { ad: 'Üç vaka', nasil: 'Üç ayrı vakayı bitirdi.' },
  'bes-hasta': { ad: 'Beş vaka', nasil: 'Beş ayrı vakayı bitirdi.' },
  cesur: { ad: 'Hiç bırakmadan', nasil: 'Üç vakayı art arda yarıda bırakmadan bitirdi.' },
  kasif: { ad: 'Kâşif', nasil: 'Bekleme odasındaki beş gizli sürprizi buldu.' },
  canta: { ad: 'Doktor çantası', nasil: 'Serbest muayenede dev çantayı açtı.' },
  'on-hasta': { ad: 'Altın Doktor', nasil: 'İlk panonun bütün çıkartmalarını topladı.' },
};

export const VAKA_ADI_EN: Readonly<Record<VakaAdi, string>> = {
  zipzip: 'Zıpzıp’s Thorny Paw',
  mino: 'Mino’s Cookie Teeth',
  bulut: 'Bulut’s Fever',
  mila: 'Mila’s Painted Paws',
  pamuk: 'Pamuk’s Sneeze',
  polly: 'Polly’s Tangled Wing',
  lokum: 'Lokum’s Rumbling Tummy',
  'lokum-kuzu': 'Play break · Lokum’s Toy Lamb',
  'bulut-bocek': 'Bulut’s Ladybug',
  'mino-cingirak': 'Play break · Mino’s Missing Ball',
  'zipzip-hickirik': 'Zıpzıp’s Hiccups',
  'lokum-usume': 'Lokum’s Chills',
  'polly-sakiz': 'Polly’s Bubble Gum',
  'pamuk-kontrol': 'Pamuk’s Check-Up Day',
  'bulut-bal': 'Honey on Bulut’s Horn',
  'mila-polen': 'Pollen in Mila’s Eye',
  arda: 'Teacher Arda’s Cookie Jar',
  'polly-ses': 'Polly’s Lost Voice',
};

export const OGRENDI_EN: Readonly<Record<VakaAdi, string>> = {
  zipzip: 'Learned to ask a grown-up for help when hurt and wash hands with soap first.',
  mino: 'Learned to find crumbs in the mirror and brush each tooth carefully.',
  bulut: 'Learned to take Bulut’s temperature, choose water or a cool cloth, and watch his reaction.',
  mila: 'Learned to wash paint or mud off with soap and dry cleanly with a towel.',
  pamuk: 'Learned to cover sneezes with a tissue, stay warm, and rest when feeling cold.',
  polly: 'Learned to comb tangled feathers gently in one direction without pulling.',
  lokum: 'Learned that overeating can upset a tummy, and warmth plus warm tea help it feel better.',
  'lokum-kuzu': 'Learned to mend a torn toy with care instead of throwing it away.',
  'bulut-bocek': 'Learned to help a tiny creature gently without hurting it.',
  'mino-cingirak': 'Learned to stay calm, listen closely, and search to find a missing toy.',
  'zipzip-hickirik': 'Learned to sip water slowly and take calm breaths for hiccups.',
  'lokum-usume': 'Learned to warm up with a cozy hug and a warm drink when chilly.',
  'polly-sakiz': 'Learned to pick a crunchy snack like an apple instead of gum.',
  'pamuk-kontrol': 'Learned that check-ups happen even when healthy, so doctor visits feel safe.',
  'bulut-bal': 'Learned to clean sticky messes patiently with warm water.',
  'mila-polen': 'Learned to smell flowers gently from afar and not rub itchy eyes.',
  arda: 'Learned to ask for help when a hand gets stuck, and to use soap and gentle turns instead of pulling hard.',
  'polly-ses': 'Learned that a sore throat likes a warm drink, a cozy scarf, and a gentle gargle.',
};

export const SIRADAKI_EN: Readonly<Record<VakaAdi, string>> = {
  zipzip: 'Will practice asking a grown-up for help and washing hands before care.',
  mino: 'Will practice finding crumbs in the mirror and brushing each tooth.',
  bulut: 'Will practice taking temperature, choosing water or a cloth, and watching Bulut’s reaction.',
  mila: 'Will practice washing paint off with soap and drying with a towel.',
  pamuk: 'Will practice catching sneezes with a tissue and resting warmly.',
  polly: 'Will practice combing tangled feathers gently without tugging.',
  lokum: 'Will practice soothing a rumbling tummy with warmth and gentle care.',
  'lokum-kuzu': 'Will practice mending a torn toy lamb with care.',
  'bulut-bocek': 'Will practice helping a tiny ladybug gently.',
  'mino-cingirak': 'Will practice listening and searching calmly to find a missing toy.',
  'zipzip-hickirik': 'Will practice sipping water slowly and breathing calmly.',
  'lokum-usume': 'Will practice warming up with a cozy blanket and a warm drink.',
  'polly-sakiz': 'Will practice picking a crisp apple instead of chewing gum.',
  'pamuk-kontrol': 'Will practice visiting the clinic for a friendly check-up.',
  'bulut-bal': 'Will practice patiently washing away sticky honey with warm water.',
  'mila-polen': 'Will practice smelling flowers from a distance and rinsing itchy eyes.',
  arda: 'Will practice freeing a stuck hand with soap and gentle turns instead of pulling hard.',
  'polly-ses': 'Will practice soothing a sore throat with a warm drink, a cozy scarf, and a gentle gargle.',
};

export const EVDE_EN: Readonly<Record<VakaAdi, string>> = {
  zipzip: 'Wash hands together with soap until all the bubbles are rinsed clean.',
  mino: 'Brush teeth together tonight: front teeth first, then the back ones.',
  bulut: 'Play doctor with a plush toy: check its forehead, offer water, and tuck it in.',
  mila: 'Soap up a bath toy together, rinse it clean, and dry it with a towel.',
  pamuk: 'Practice a tissue sneeze game: tissue to nose, “achoo!”, then into the bin.',
  polly: 'Brush hair slowly together from the tips up, pausing gently at knots.',
  lokum: 'After a meal, trace slow circles on your tummy together and count them.',
  'lokum-kuzu': 'Fix a worn toy or book together and let your child tell you what you mended.',
  'bulut-bocek': 'Spot a tiny bug by a window or garden and watch it gently without touching.',
  'mino-cingirak': 'Hide a small toy and find it together using “warm” and “cold” clues.',
  'zipzip-hickirik': 'Sip a cup of water slowly together — see who can take the calmest sips.',
  'lokum-usume': 'Share a cozy hug and a warm drink together on a cool evening.',
  'polly-sakiz': 'Slice an apple together for snack time and listen to the crunch.',
  'pamuk-kontrol': 'Give a favorite plush a friendly check-up: listen to its heart and cheer!',
  'bulut-bal': 'Wash a sticky spoon together with warm water, taking your time.',
  'mila-polen': 'Smell a flower from a gentle distance and practice rinsing instead of rubbing eyes.',
  arda: 'Put a small toy in a plastic tub. Try taking your hand out as a fist, then open. Which is easier?',
  'polly-ses': 'Take a sip of lukewarm water each, gargle together, then spit it out. Who makes the funniest sound?',
};

export const ROZET_YAZI_EN: Readonly<Record<Rozet, { ad: string; nasil: string }>> = {
  'ilk-hasta': { ad: 'First friend', nasil: 'Helped their very first friend.' },
  'ilk-dis': { ad: 'Tooth helper', nasil: 'Brushed Mino’s cookie teeth.' },
  'uc-hasta': { ad: 'Three stories', nasil: 'Completed three different stories.' },
  'bes-hasta': { ad: 'Five stories', nasil: 'Completed five different stories.' },
  cesur: { ad: 'All the way', nasil: 'Finished three stories in a row.' },
  kasif: { ad: 'Explorer', nasil: 'Found five hidden surprises in the waiting room.' },
  canta: { ad: 'Doctor’s bag', nasil: 'Opened the big bag for free play.' },
  'on-hasta': { ad: 'Golden Doctor', nasil: 'Filled the whole first sticker board.' },
};

export const BASLANGIC_EN = {
  baslik: 'Getting started',
  metin: 'Three friends are waiting in the clinic. Pick one together and let your child help Kino hands-on.',
} as const;

export interface VakaSatiri {
  vaka: VakaAdi; hasta: HastaAdi; ad: string; ogrendi: string;
  /** sonuna kadar oynanma sayısı (kayıt bu sürümden önce yoksa iyileşen vaka için en az 1) */ sayi: number;
  /** en son ne zaman (yazı); bilinmiyorsa null */ son: string | null;
  sonMs: number;
}
export interface KontrolSatiri { hasta: KontrolHastasi; ad: string; sayi: number; son: string | null; }
export interface DoktorVeliOzeti {
  bos: boolean;
  yasYazi: string;
  /** oynanan vakalar, en son oynanan önce */ oynanan: VakaSatiri[];
  /** odada açık ama henüz oynanmamış vakalar */ siradaki: { vaka: VakaAdi; hasta: HastaAdi; ad: string; ogrendi: string }[];
  iyilesen: number; toplamVaka: number; toplamOynama: number;
  kontroller: KontrolSatiri[];
  rozetler: { id: Rozet; ad: string; nasil: string; kazanildi: boolean }[];
  rozetSayisi: number;
  karne: { damga: number; bant: number; kontrolDamgasi: number; sir: number };
  bugun: { baslik: string; metin: string };
}

export const yasYazisi = (yas: number | null): string => (yas === null ? 'Yaş seçilmedi' : yas >= 6 ? '6 yaş ve üzeri' : yas + ' yaş');
export const yasYazisiEn = (yas: number | null): string => (yas === null ? 'Age not set' : yas >= 6 ? 'Ages 6+' : `Age ${yas}`);
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AYLAR_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const gunBasi = (ms: number) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** "bugün", "dün", "3 gün önce", sonra "24 Kasım" (yerel takvim günü) */
export function zamanYazisi(ms: number, simdi: number): string {
  const fark = Math.round((gunBasi(simdi) - gunBasi(ms)) / 86_400_000);
  if (fark <= 0) return 'bugün';
  if (fark === 1) return 'dün';
  if (fark < 7) return `${fark} gün önce`;
  const d = new Date(ms);
  return `${d.getDate()} ${AYLAR[d.getMonth()]}${d.getFullYear() !== new Date(simdi).getFullYear() ? ' ' + d.getFullYear() : ''}`;
}
export function zamanYazisiEn(tr: string | null): string | null {
  if (!tr) return null;
  if (tr === 'bugün') return 'today';
  if (tr === 'dün') return 'yesterday';
  const g = /^(\d+) gün önce$/.exec(tr);
  if (g) return `${g[1]} days ago`;
  for (let i = 0; i < AYLAR.length; i++) {
    const m = new RegExp(`^(\\d+) ${AYLAR[i]}( \\d{4})?$`).exec(tr);
    if (m) return `${AYLAR_EN[i]} ${m[1]}${m[2] ?? ''}`;
  }
  return tr;
}

export interface OzetGirdisi {
  oku: (anahtar: string) => string | null;
  simdi: number;
  yas: number | null;
  /** odada açık (çizimi tamam) vakalar; verilmezse hepsi sayılır */
  hazir?: readonly VakaAdi[];
}

export function veliOzeti(g: OzetGirdisi): DoktorVeliOzeti {
  const kayit = kayitOku(g.oku(KAYIT_ANAHTARI));
  const oyn = oynamaOku(g.oku(OYNAMA_ANAHTARI));
  const karne = karneOku(g.oku(KARNE_ANAHTARI));
  const kontrol = kontrolOku(g.oku(KONTROL_ANAHTARI));
  const sir = sirOku(g.oku(SIR_ANAHTARI)).length;
  const hazir = new Set<VakaAdi>((g.hazir ?? GORUNEN_TUM_VAKALAR).filter(v => !gizliVaka(v)));
  // gizli hasta (klinik/veri.ts) özette yok; rozetler eski kaydın tamamına bakar (kazanılmış rozet geri alınmaz)
  const iyi = new Set(kayit.iyilesen.filter(v => !gizliVaka(v)));
  const gorunen = (h: HastaAdi) => !gizliHasta(h);

  const oynanan: VakaSatiri[] = GORUNEN_TUM_VAKALAR.filter(v => oyn.vaka[v] || iyi.has(v)).map(v => {
    const o = oyn.vaka[v];
    return { vaka: v, hasta: VAKA_HASTASI[v], ad: VAKA_ADI[v], ogrendi: OGRENDI[v], sayi: Math.max(1, o?.sayi ?? 0), son: o ? zamanYazisi(o.son, g.simdi) : null, sonMs: o?.son ?? -1 };
  }).sort((a, b) => b.sonMs - a.sonMs || GORUNEN_TUM_VAKALAR.indexOf(a.vaka) - GORUNEN_TUM_VAKALAR.indexOf(b.vaka));
  const siradaki = GORUNEN_TUM_VAKALAR.filter(v => hazir.has(v) && !oyn.vaka[v] && !iyi.has(v))
    .map(v => ({ vaka: v, hasta: VAKA_HASTASI[v], ad: VAKA_ADI[v], ogrendi: OGRENDI[v] }));

  const kontroller: KontrolSatiri[] = KONTROL_HASTALARI.filter(h => oyn.kontrol[h] || kontrol.yapilan[h]).map(h => {
    const o = oyn.kontrol[h], gun = kontrol.yapilan[h];
    const son = o ? zamanYazisi(o.son, g.simdi) : gun ? zamanYazisi(new Date(gun + 'T12:00:00').getTime(), g.simdi) : null;
    return { hasta: h, ad: AD[h], sayi: Math.max(1, o?.sayi ?? 0), son };
  });

  const kazanilan = rozetler({ iyilesen: kayit.iyilesen, seri: karne.seri, sirSayisi: sir, cantaAcildi: karne.canta });
  const rz = ROZETLER.map(r => ({ id: r, ...ROZET_YAZI[r], kazanildi: kazanilan.includes(r) }));

  const enSon = oynanan[0];
  const bugun = enSon
    ? { baslik: enSon.ad, metin: EVDE[enSon.vaka] }
    : { baslik: 'Başlarken', metin: 'Bekleme odasında üç hasta sırada bekler. Birlikte birini seçin; Kino ile muayeneyi çocuğunuz kendi eliyle yapsın.' };

  const toplamOynama = oynanan.reduce((t, s) => t + s.sayi, 0) + kontroller.reduce((t, s) => t + s.sayi, 0);
  return {
    bos: oynanan.length === 0 && kontroller.length === 0,
    yasYazi: yasYazisi(g.yas),
    oynanan, siradaki,
    iyilesen: iyi.size,
    toplamVaka: new Set([...hazir, ...iyi]).size,
    toplamOynama,
    kontroller,
    rozetler: rz, rozetSayisi: kazanilan.length,
    karne: { damga: karne.damga.filter(gorunen).length, bant: (Object.keys(karne.bant) as HastaAdi[]).filter(gorunen).length, kontrolDamgasi: (karne.kontrol ?? []).filter(gorunen).length, sir },
    bugun,
  };
}
