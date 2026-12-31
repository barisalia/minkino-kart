import { geriDinle } from '../../../src/kabuk/yon';
import type { VakaKapanisi } from '../vaka-kit/iskelet';
import { cevirUyarisi } from '../vaka-kit/cevir-uyarisi';
import { kareyiHizala } from '../vaka-kit/hiza';
import topIsareti from '../../../assets/doktor/cingirak/cingirak-top.webp?url';
import yamaIsareti from '../../../assets/doktor/kuzu/yama-kalp-yapisik.webp?url';
import gozlukResmi from '../../../assets/doktor/gozluk/pembe.webp?url';
import ordekResmi from '../../../assets/doktor/pompa/ordek.webp?url';
import rafResmi from '../../../assets/doktor/oda/raf-dar.webp?url';
import { cevir, ingilizce } from '../../../src/dil';
import { ARDA_ILK_YUVA, HASTA_KAYMA, adiKayitli, kalkisKaresi, oyunMolasiMi, pollySesOne, pollySuz, yerindeMi } from './veri';

const ESYA_ETIKET: Readonly<Record<EsyaAdi, readonly [string, string]>> = {
  zurafa: ['Zürafa', 'Giraffe'],
  pencere: ['Pencere', 'Window'],
  bayrak: ['Bayraklar', 'Bunting'],
  kuzu: ['Oyuncak kuzu', 'Toy lamb'],
  akvaryum: ['Akvaryum', 'Fish tank'],
  ihlamur: ['Ihlamur masası', 'Tea table'],
  saksi: ['Saksı', 'Flower pot'],
  saat: ['Saat', 'Clock'],
  balon: ['Balon', 'Balloon'],
  sovale: ['Şövale', 'Easel'],
  lamba: ['Lamba', 'Lamp'],
  oyuncak: ['Oyuncak kutusu', 'Toy box'],
};
// Minik Doktor · bekleme odası ve klinik akışı (Doktor-K1; senaryo veri.ts başında). Altı vakayı tek oyuna bağlar:
// bekleme odası → seçilen hasta kalkıp kapıdan içeri yürür → vakası oynanır → iyileşen hasta mutlu çıkar, çıkartması panoya uçar
// → pano dolunca kutlama. Vakalar kendi sözleşmeleriyle çağrılır: baslat(kok, yas, { bitince }). Vaka sırasında geri düğmesi
// ana menüye değil bekleme odasına döner.
// Çizimler Astra'dan (Paket Doktor-K1, assets/doktor/klinik/); biri eksikse ekranda hiçbir görüntü olmaz, yer tutucu yok.
import '../vaka/vaka.css';
import '../../../src/ui/ortak-dugme.css';   // Anne Baba düğmesi: önceden vaka dosyalarıyla geliyordu
import './klinik.css';
import '../vaka-kit/yerlesim.css';
import { DIKEY_SORGU } from '../vaka-kit/yerlesim';
import { TEST_MODU } from '../../../src/ui/dom';

import { doktorEli } from '../vaka-kit/el';

// Ses paketinin yüzlerce adresi ve müzik, açılışın çizim yolunu bekletmez.
// Modül gelirken yeni söz seçilirse veya odadan çıkılırsa eski söz sonradan başlamaz.
const sesModulu = import('../ses').catch(() => null);
const muzikModulu = import('../muzik').catch(() => null);
let sesler: typeof import('../ses') | null = null;
let muzik: typeof import('../muzik') | null = null;
void sesModulu.then(m => { sesler = m; });
void muzikModulu.then(m => { muzik = m; });
const sesleriYukle = (adlar: string[]) => sesModulu.then(m => m?.sesleriYukle(adlar));
const konusuyor = () => sesler?.konusuyor() ?? false;
const muzikCal = (ad: Parameters<typeof import('../muzik').muzikCal>[0]) => muzik?.muzikCal(ad);
let sozSirasi = 0;
const sus = () => { sozSirasi++; sesler?.sus(); };
const konus = async (ad: string) => {
  const sira = ++sozSirasi;
  const m = await sesModulu;
  if (sira === sozSirasi) await m?.konus(ad);
};
const ikisi = (a: () => void, b: () => void) => () => { a(); b(); };

import { yildizEtkisi } from '../vaka/etki';

import { SAHNE, type Kutu, type Nokta, type Yas } from '../vaka/veri';
import { ORTAK } from '../vaka-kit/ortak';
import { ilkOnyukleme } from '../vaka-kit/onyukle';
import { acilisGoster, acilisHatasi, odayiYerlestir } from './acilis';
import { tedaviHazir } from './tedavi';
import { USU_SECIM } from '../vaka-usume/veri';
import {
  AD, DERT_SESI, siraBoyu, KAPI_CAMI, KLINIK_GENIS, KLINIK_GENIS_FON, KLINIK_GENIS_FON_2, KLINIK_FON_2, KOLTUKLAR_2, DONGU, EFEKTLER, ESIK, HASTALAR, GORUNEN_HASTALAR, GORUNEN_TUM_VAKALAR, GORUNEN_VAKALAR, gizliVaka, HASTA_TUVAL, KAPI, KAYIT_ANAHTARI, KINO_KUTU, KLINIK, KLINIK_DOSYALAR, KOLTUKLAR, PANO_YUVALARI,
  CIKARTMA_BOYU, SOZLER, SURE, VAKASI, adimAtildi, bekleKaresi, tersYonKaresi, dokunmaKutusu, govdeKutusu, gelSozu, siraSozu, sozHastaSozu, iyilestiSozu, hosgeldinSozu, hastaDurumu, iyilestir, kayitOku, kayitYaz, mutluKaresi,
  KUS_ARASI, panoDolu, secilebilir, sira, adimDizisi, adimKaresi, yuruNoktasi, yuruSuresi, KAPIDAN_DALIS, PANO, VAKA_HASTASI, odadakiVaka, vakaKareleri, BUYUME,
  IKINCI_DALGA, IKINCI_VAKALAR, TUM_VAKALAR, BUYUK_AN, ALTIN_MADALYA, MADALYA_KUTU, acikVakalar, ikinciDalgaDosyalari, ikinciDalgaMi, levha2Dolu, levhasi,
  type HastaAdi, type HastaDurumu, type Kayit, type Koltuk, type SozAdi, type VakaAdi, type VakaOyunu,
} from './veri';
import {
  BUYUME_ANAHTARI, BUYUME_EFEKTLERI, BUYUME_SOZLERI, CANTA_ODA, ESYA, ESYA_ADLARI, buyumeOku, buyumeYaz, esyaKareleri, esyaKatmani, gordu,
  gosteriKaresi, odaGosterisi, kazanilanlar, siradaki, yeniGelenler, yildizEkle, type BuyumeKaydi, type EsyaAdi, FON_ESYALARI, fonEsyaKareleri, type FonEsyasi,
  dokunulanEsya,
} from './esyalar';
import { OYNAMA_ANAHTARI, oynamaOku } from '../veli/oynama';
import { GUN_ANAHTARI, HEDIYE_KARELERI, HEDIYE_SOZU, bugunIyilesti, gunAc, gunOku, gunYaz, gununSirasi, ikincilerSona, gunu, type GunKaydi , YARIN_SOZU, sozuOneAl, yarinGosterilir, yarinGunu, yarinSozu } from './gun';
import { KARNE, KARNE_ANAHTARI, KARNE_ODA_KUTU, KARNE_SOZLERI, ONLUK_ROZETI, cantaAcildi, kontrolDamgasi, karneOku, karneYaz, rozetGoruldu, rozetler, vakaSonu, yeniRozetler, type KarneKaydi, type Rozet } from '../karne/veri';
import { KONTROL_ANAHTARI, KONTROL_HASTALARI, KONTROL_SOZLERI, KONTROL_VAKASI, bugunKontrolEdildi, iyilesmeleriYaz, kontrolHastasiMi, kontrolOku, kontrolYapildi, kontrolYaz, kontrolZamani, tesekkurSesi, type KontrolHastasi, type KontrolKaydi } from './kontrol';
import { HALI, SIR_ANAHTARI, SIR_EFEKTLERI, SIR_SOZLERI, SIR_SURE, ardisik, bosDuvarMi, halidaMi, sirOku, sirYaz, turTamam, type SirAdi } from './sirlar';

// Önizlemede URL başına bir JS modülü indirmeden Vite'ın dosya dizinini kullan.
// Paketli uygulamada aşağıdaki adresler, derleyicinin verdiği gerçek adlarla doldurulur.
const dosyalar = new Map<string, string>();
if (import.meta.env.DEV) {
  for (const yol of Object.keys(import.meta.glob('../../../assets/doktor/{klinik,vaka,karne}/*.webp'))) {
    dosyalar.set(yol, new URL(yol, import.meta.url).href);
  }
}
const sorgu = new URLSearchParams(location.search);
/** Yalnız geliştirme sunucusunda: çizimler gelmeden akışı denemek için geçici klasörden okur (uygulamaya girmez). */
const TASLAK = import.meta.env.DEV && sorgu.has('taslak');
const gercek = (ad: string): string | undefined => dosyalar.get(`../../../assets/doktor/klinik/${ad}.webp`) ?? dosyalar.get(`../../../assets/doktor/vaka/${ad}.webp`) ?? dosyalar.get(`../../../assets/doktor/karne/${ad}.webp`);
// gerçek çizim varsa o; geliştirmede (?taslak) eksik olanın yerine geçici çizim
/** geçici çizimi olan adlar (?taslak): odanın çizimleri, ikinci dalganın oda kareleri ve ikinci pano (node_modules/.doktor/dalga-taslak.mts) */
const TASLAKLI = new Set<string>([...KLINIK_DOSYALAR, ...IKINCI_DALGA.flatMap(ikinciDalgaDosyalari), KLINIK.pano2]);
const adres = (ad: string): string | undefined => gercek(ad) ?? (TASLAK && TASLAKLI.has(ad) ? `/output/doktor/klinik-taslak/${ad}.png` : undefined);
const ETKI_CIZIMLERI = [ORTAK.yildiz, ORTAK.pof[1]];
export const eksikCizimler = (): string[] => [...(TASLAK ? [] : KLINIK_DOSYALAR), ...ETKI_CIZIMLERI].filter(ad => !gercek(ad));

const ikinciModuller = import.meta.glob('../vaka-{hickirik,usume,sakiz,kontrol,bal,polen,arda,polly}/sahne.ts');
const tedaviYollari = new Set(Object.keys(import.meta.glob('../../../assets/doktor/{usume,kontrol,bal,polen}/*.webp')));
const tedaviResmiVar = (klasor: string, ad: string) => {
  const yol = `../../../assets/doktor/${klasor}/${ad}.webp`;
  return klasor === 'vaka' ? dosyalar.has(yol) : tedaviYollari.has(yol);
};
interface VakaModulu { baslat: (kok: HTMLElement, yas: Yas, secenek?: VakaKapanisi & { kontrol?: boolean }) => void; eksikCizimler: () => string[]; /** kontrol ziyaretini destekler (klinik/kontrol.ts) */ KONTROL_VAR?: boolean;
  /** oda boştayken sıradaki vaka önyüklenir (vaka-kit/onyukle.ts; Harf): çizimler çözülür, sesler yüklenir, sahne kurulmaz */ onYukle?: (yas: Yas) => Promise<void>; }
const MODUL: Readonly<Record<VakaOyunu, () => Promise<VakaModulu>>> = {
  // Mino'nun dişleri: Harf'ın dokuz adımlı yeni Y2'si (vaka-dis/, ?oyun=disler); eski dis/ çizim almayacak
  vaka: () => import('../vaka/sahne'), disler: () => import('../vaka-dis/sahne'), ates: () => import('../vaka-ates/sahne'),
  boya: () => import('../vaka-boya/sahne'), hapsu: () => import('../vaka-hapsu/sahne'), kanat: () => import('../vaka-kanat/sahne'),
  karin: () => import('../vaka-karin/sahne'), kuzu: () => import('../vaka-kuzu/sahne'), bocek: () => import('../vaka-bocek/sahne'), cingirak: () => import('../vaka-cingirak/sahne'),
  // ikinci dalga (Harf, Y11 "Zıpzıp'ın Hıçkırığı"): klasör gelene dek yok sayılır
  hickirik: () => (ikinciModuller['../vaka-hickirik/sahne.ts']?.() ?? Promise.reject(new Error('vaka-hickirik yok'))) as Promise<VakaModulu>,
  usume: () => (ikinciModuller['../vaka-usume/sahne.ts']?.() ?? Promise.reject(new Error('vaka-usume yok'))) as Promise<VakaModulu>,
  sakiz: () => (ikinciModuller['../vaka-sakiz/sahne.ts']?.() ?? Promise.reject(new Error('vaka-sakiz yok'))) as Promise<VakaModulu>,
  // Y14 "Pamuk'un Kontrol Günü" (Harf): Pamuk hasta değil, kontrole gelir
  kontrol: () => (ikinciModuller['../vaka-kontrol/sahne.ts']?.() ?? Promise.reject(new Error('vaka-kontrol yok'))) as Promise<VakaModulu>,
  // Y15 "Bulut'un Boynuzunda Bal", Y16 "Mila'nın Gözünde Polen" (Harf)
  bal: () => (ikinciModuller['../vaka-bal/sahne.ts']?.() ?? Promise.reject(new Error('vaka-bal yok'))) as Promise<VakaModulu>,
  polen: () => (ikinciModuller['../vaka-polen/sahne.ts']?.() ?? Promise.reject(new Error('vaka-polen yok'))) as Promise<VakaModulu>,
  // Arda Öğretmen'in patisi kurabiye kavanozunda
  arda: () => (ikinciModuller['../vaka-arda/sahne.ts']?.() ?? Promise.reject(new Error('vaka-arda yok'))) as Promise<VakaModulu>,
  // Polly'nin sesi kısılmış
  polly: () => (ikinciModuller['../vaka-polly/sahne.ts']?.() ?? Promise.reject(new Error('vaka-polly yok'))) as Promise<VakaModulu>,
};

const el = <K extends keyof HTMLElementTagNameMap>(etiket: K, sinif: string): HTMLElementTagNameMap[K] => { const e = document.createElement(etiket); e.className = sinif; return e; };
const koy = (e: HTMLElement, k: Kutu) => { Object.assign(e.style, { left: k.sol + 'px', top: k.ust + 'px', width: k.g + 'px', height: k.y + 'px' }); };
const ortala = (e: HTMLElement, p: Nokta, g: number, y: number) => koy(e, { sol: p.x - g / 2, ust: p.y - y / 2, g, y });
const sure = (ms: number) => (TEST_MODU ? 1 : ms);
/** oda ortam sesinin kazancı: dosya −36,6 LUFS; konuşmanın (−14) çok altında, yalnız odayı canlı tutar */
const ORTAM_KAZANC = 0.6;
const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, TEST_MODU ? Math.min(ms, 30) : ms));
const pop = (e: HTMLElement, ms = 220) => e.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.14)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: sure(ms), easing: 'ease-out', composite: 'add' });
const hop = (e: HTMLElement | null | undefined, px = 20, ms = 260) => { e?.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-px}px)`, offset: 0.4 }, { transform: 'translateY(0)' }], { duration: sure(ms), easing: 'ease-out', composite: 'add' }); };
const kaydet = (k: Kayit) => { try { localStorage.setItem(KAYIT_ANAHTARI, kayitYaz(k)); } catch { /* özel pencere: oyun kayıtsız sürer */ } };
const kayitAl = (): Kayit => { try { return kayitOku(localStorage.getItem(KAYIT_ANAHTARI)); } catch { return kayitOku(null); } };
const buyumeKaydet = (k: BuyumeKaydi) => { try { localStorage.setItem(BUYUME_ANAHTARI, buyumeYaz(k)); } catch { /* özel pencere */ } };
const buyumeAl = (iyilesen: number): BuyumeKaydi => { try { return buyumeOku(localStorage.getItem(BUYUME_ANAHTARI), iyilesen); } catch { return buyumeOku(null, iyilesen); } };
/** büyüyen oda: bütün kareleri gelmiş eşyalar (gelmemiş eşya sırada yok sayılır) ve odadaki dev çanta */
const hazirEsyalar = (): EsyaAdi[] => ESYA_ADLARI.filter(a => esyaKareleri(a).every(ad => !!gercek(ad)));
const cantaCizildi = (): boolean => CANTA_ODA.kareler.every(ad => !!gercek(ad));
/** eşyanın dokunma kutusu: telefonda da en az 64 pt (sahnede ~190 px) */
const ESYA_DOKUNMA = 190;

type Asama = 'yukleniyor' | 'bekleme' | 'cagri' | 'vaka' | 'donus' | 'kutlama' | 'doldu' | 'esya' | 'serbest' | 'yarin';

export async function baslat(kok: HTMLElement, yas: Yas): Promise<void> {
  if (!kok.querySelector(':scope > .kl-acilis')) kok.replaceChildren();
  const geri = acilisGoster(kok);
  delete kok.dataset.asama; delete kok.dataset.klinik;
  kok.dataset.durum = 'yukleniyor';
  if (import.meta.env.PROD) {
    const { paket } = await import('./paket');
    for (const [yol, adres] of Object.entries(paket)) dosyalar.set(yol, adres);
  }
  const eksik = eksikCizimler();
  if (eksik.length) { acilisHatasi(kok); kok.dataset.durum = 'eksik'; kok.dataset.eksik = String(eksik.length); console.info(`Bekleme odası: ${eksik.length} çizim bekleniyor:`, eksik.join(', ')); return; }
  const esyalar = hazirEsyalar();
  // ikinci dalga: odadaki kareleri tam gelmiş vakalar ve ikinci levha (isteğe bağlı)
  // ?taslak'ta geçici çizimler de sayılır (ikinci pano akışının uçtan uca testi, Harf'ın doktor-ikinci-pano.spec.ts)
  // Dosyaların tamamlanması yeterli değil. Her vakayı oynanış kontrolünden sonra ayrı aç.
  const kontrolBekleyenler = new Set<VakaAdi>(['pamuk-kontrol']);
  const dalga = IKINCI_DALGA.filter(v => !gizliVaka(v) &&
    ikinciDalgaDosyalari(v).every(ad => !!adres(ad)) &&
    `../vaka-${VAKASI[v]}/sahne.ts` in ikinciModuller &&
    (TASLAK || (!kontrolBekleyenler.has(v) && tedaviHazir(v, tedaviResmiVar) &&
      (v !== 'lokum-usume' || USU_SECIM.every(ad => tedaviResmiVar('usume', ad))))));
  const levha2Var = !!adres(KLINIK.pano2);
  const karneKitabi = KARNE.oda.every(ad => !!gercek(ad));
  const rozetCizimleri = Object.values(KARNE.rozet).filter(ad => !!gercek(ad));
  const adlar = [...(karneKitabi ? KARNE.oda : []), ...rozetCizimleri, ...KLINIK_DOSYALAR, ...ETKI_CIZIMLERI, ...esyalar.flatMap(esyaKareleri), ...(cantaCizildi() ? CANTA_ODA.kareler : []), ...dalga.flatMap(ikinciDalgaDosyalari), ...(levha2Var ? [KLINIK.pano2] : []), ...(HEDIYE_KARELERI.every(ad => !!gercek(ad)) ? HEDIYE_KARELERI : []), ...[KLINIK_FON_2, KLINIK_GENIS_FON_2, KLINIK_GENIS_FON, ALTIN_MADALYA].filter(ad => !!gercek(ad))];
  // Önce yalnız ekranda olan kareler. Diğer pozları hasta seçimiyle yarışmadan indir.
  const cozulmus = new Map<string, HTMLImageElement>();
  /** gizli hastanın kareleri ve çıkartması indirilmez */
  const gizliKareler = new Set(TUM_VAKALAR.filter(gizliVaka).flatMap(v => { const c = vakaKareleri(v); return [...c.bekle, c.sec, ...c.kalk, ...c.yuru, ...c.cik, ...c.mutlu, KLINIK.cikartma[v]]; }));
  const geriKalan = async () => {
    const kalan = [...new Set(adlar)].filter(ad => !gizliKareler.has(ad));
    const serit = async () => {
      for (let ad = kalan.shift(); ad; ad = kalan.shift()) {
        // Oda için oluşturulan resmi kullan. Dokunma aynı kareyi öne aldıysa
        // ikinci bir Image ya da ikinci bir src ataması gerekmez.
        const g = cozulmus.get(ad) ?? new Image();
        if (g.hasAttribute('src')) continue;
        g.fetchPriority = 'low';
        g.src = adres(ad)!;
        cozulmus.set(ad, g);
        await g.decode().catch(() => undefined);
      }
    };
    await Promise.all([serit(), serit()]);
  };
  // Vakaların oyun dosyaları odayı bekletmez (25 Aralık): sıradaki hastanınki oda görününce, öbürleri ardından tek tek gelir; dokunulan
  // hastanınki öne geçer. Çizimi eksik ya da açılamayan vaka null döner; açılamayan bir sonraki istekte yeniden denenir.
  const moduller = new Map<VakaAdi, VakaModulu>(), yolda = new Map<VakaAdi, Promise<VakaModulu | null>>();
  const modulAl = (v: VakaAdi): Promise<VakaModulu | null> => {
    const eski = yolda.get(v); if (eski) return eski;
    const is = MODUL[VAKASI[v]]().then(m => { if (m.eksikCizimler().length) return null; moduller.set(v, m); return m; }, () => { yolda.delete(v); return null; });
    yolda.set(v, is); return is;
  };
  // test kipinde akış hemen denenir: bütün modüller önceden gelir
  const testModulleri = TEST_MODU ? Promise.all(GORUNEN_TUM_VAKALAR.map(modulAl)) : Promise.resolve([]);
  // serbest muayene: çizimleri tamamsa odadaki dev çanta görünür
  const karneAl = () => import('../karne/sahne').then(m => (m.KARNE_HAZIR() ? m : null), () => null);
  const serbestAl = () => import('../serbest/sahne').then(m => (m.eksikCizimler().length === 0 ? m : null), () => null);
  void muzikModulu.then(m => m?.muzikleriYukle('dr-oda', 'dr-iyilesti', 'dr-pano', 'dr-esya'));   // müzik açılışı bekletmez
  // açılış ölçümü (performance.mark: dr-resim, dr-modul, dr-ses)
  const isaret = <T,>(p: Promise<T>, ad: string): Promise<T> => p.then(v => { try { performance.mark(ad); } catch { /* yok */ } return v; });
  // 150+ ses dosyası açılışı bekletmez (yavaş veya hatalı tek ses odayı kilitlemesin); arka planda çözülür
  // ilk söz odayla birlikte duyulsun: açılış sözleri önce, öbürleri oda göründükten sonra
  const ilkSes = sesleriYukle(['kl-sec', 'kl-ilk', 'e-cin', 'kl-oda-ipucu']);
  const sirayla = async (sesler: string[]) => { for (let i = 0; i < sesler.length; i += 4) await sesleriYukle(sesler.slice(i, i + 4)); };
  const oburSesler = () => void isaret(sirayla(['e-vuu', 'e-tik', 'e-pof', ...EFEKTLER, ...Object.values(DERT_SESI), ...Object.keys(SOZLER), ...Object.keys(BUYUME_SOZLERI), ...BUYUME_EFEKTLERI, ...Object.keys(SIR_SOZLERI), ...SIR_EFEKTLERI, ...Object.keys(HEDIYE_SOZU), ...Object.keys(KARNE_SOZLERI), ...Object.keys(KONTROL_SOZLERI), ...KONTROL_HASTALARI.map(tesekkurSesi), ...Object.keys(YARIN_SOZU), ...FON_ESYALARI.map(f => f.ses), 'e-pat', 'e-cit', 'e-hihi']), 'dr-ses');
  const arkadanYukle = () => { void geriKalan(); void ilkSes.then(oburSesler, oburSesler); };
  void isaret(testModulleri, 'dr-modul')
    .then(() => {
      // test: ?taslak&dalga=0 ilk panoyu tek başına sınar (ikinci dalga kapalı); ikinci pano akışı tests/e2e/doktor-ikinci-pano.spec.ts'te
      const ikinciVar = (v: VakaAdi) => (dalga as readonly string[]).includes(v) && !(TASLAK && sorgu.get('dalga') === '0');
      const vakalar = GORUNEN_TUM_VAKALAR.filter(v => (!ikinciDalgaMi(v) || ikinciVar(v)) && (!TEST_MODU || moduller.has(v)));
      kur(kok, yas, geri, cozulmus, { moduller, modulAl, vakalar, serbestAl: cantaCizildi() ? serbestAl : null, karneAl: karneKitabi ? karneAl : null }, esyalar, levha2Var, arkadanYukle);
    }).catch(e => { acilisHatasi(kok); console.error(e); });
}

type SerbestModulu = typeof import('../serbest/sahne');
type KarneModulu = typeof import('../karne/sahne');
/** odanın ardından gelen oyun dosyaları */
interface Gelenler {
  /** gelmiş vaka modülleri */ moduller: ReadonlyMap<VakaAdi, VakaModulu>; modulAl: (v: VakaAdi) => Promise<VakaModulu | null>;
  /** odada görünebilen vakalar */ vakalar: readonly VakaAdi[];
  serbestAl: (() => Promise<SerbestModulu | null>) | null; karneAl: (() => Promise<KarneModulu | null>) | null;
}

function kur(kok: HTMLElement, yas: Yas, geri: HTMLButtonElement, cozulmus: Map<string, HTMLImageElement>, { moduller, modulAl, vakalar: hazirVakalar, serbestAl, karneAl }: Gelenler, hazir: readonly EsyaAdi[], levha2Var: boolean, arkadanYukle: () => void) {
  // hazirVakalar: çizimi hazır vakalar; odada oynanabilenler (acik) ilk pano dolunca ikinci dalgayı da kapsar
  let acik: VakaAdi[] = [];
  /** bekleme odasında görünen altı hasta hep oturur (vakası henüz oynanamayan da derdiyle bekler; oda hep dolu ve canlı) */
  const odadakiler = GORUNEN_HASTALAR.filter(h => h !== 'arda' || hazirVakalar.includes('arda'));
  let kayit = kayitAl();
  // günün hastaları (gun.ts): sıra her gün karışık; test kipinde ?gun=YYYY-AA-GG ile gün verilir
  const bugun = (TEST_MODU || sorgu.has('kayit')) && sorgu.get('gun') ? sorgu.get('gun')! : gunu(new Date());
  // test kipinde gün verilmezse sıra sabit (akış testleri sıraya bağlı)
  const gunAl = (): GunKaydi => { try { return gunOku(localStorage.getItem(GUN_ANAHTARI)); } catch { return gunOku(null); } };
  const gunKaydet = (k: GunKaydi) => { try { localStorage.setItem(GUN_ANAHTARI, gunYaz(k)); } catch { /* özel pencere */ } };
  const gunAcilis = gunAc(gunAl(), bugun);
  // dünkü "Yarın kim gelecek?" sözü: o hasta bugün sıranın başında (gun.ts sozuOneAl)
  const duzenHam = TEST_MODU && !sorgu.get('gun') ? [...GORUNEN_TUM_VAKALAR] : pollySesOne(ikincilerSona(gununSirasi(GORUNEN_TUM_VAKALAR, bugun, kayit.iyilesen.length === 0), v => (IKINCI_VAKALAR as readonly VakaAdi[]).includes(v)));
  const duzen = gunAcilis.kayit.soz?.gun === bugun ? sozuOneAl(duzenHam, gunAcilis.kayit.soz.hasta, v => VAKA_HASTASI[v]) : duzenHam;
  let gunKaydi = gunAcilis.kayit; gunKaydet(gunKaydi);
  /** Polly aynı gün iki dertle gelmez (veri.ts pollySuz); akış testi bütün vakaları tek günde oynar */
  const duzenAl = (): readonly VakaAdi[] => (TEST_MODU && !sorgu.get('gun') ? duzen : pollySuz(duzen, hazirVakalar, kayit.iyilesen, gunKaydi.bugun));
  // kontrol ziyareti (kontrol.ts): iyileşme günleri ve yapılan kontroller; iyileşmiş ama günü yazılmamış olana bugün yazılır
  const kontrolAl = (): KontrolKaydi => { try { return kontrolOku(localStorage.getItem(KONTROL_ANAHTARI)); } catch { return kontrolOku(null); } };
  const kontrolKaydet = (k: KontrolKaydi) => { try { localStorage.setItem(KONTROL_ANAHTARI, kontrolYaz(k)); } catch { /* özel pencere */ } };
  let kontrolKaydi = iyilesmeleriYaz(kontrolAl(), kayit.iyilesen, bugun); kontrolKaydet(kontrolKaydi);
  /** hastanın kontrolü bugün mü (modülü kontrolü destekliyorsa) */
  // 14 Aralık: oyunda kontrol ziyareti yok; iki gün sonra beş arkadaş birden parlıyor, hangisine dokunulacağı belli olmuyordu
  const kontrolGelir = (h: HastaAdi): boolean => TEST_MODU && kontrolHastasiMi(h) && kontrolZamani(kontrolKaydi, h, bugun, kayit.iyilesen, gunKaydi.bugun, !!moduller.get(KONTROL_VAKASI[h])?.KONTROL_VAR);
  /** kontrolü bugün yapıldı: vakası yarına kalır (aynı gün hem vaka hem kontrol yok) */
  const dinleniyor = (h: HastaAdi): boolean => TEST_MODU && bugunKontrolEdildi(kontrolKaydi, h, bugun);
  let kontrolAktif = false;
  /** dünkü arkadaşın teşekkür hediyesi (açılışta bir kez) */
  let hediye: VakaAdi | null = gunAcilis.hediye && (GORUNEN_TUM_VAKALAR as readonly string[]).includes(gunAcilis.hediye) ? gunAcilis.hediye as VakaAdi : null;
  // gizli sürprizler (sirlar.ts): bulunanlar kayıtta
  const sirAl = (): SirAdi[] => { try { return sirOku(localStorage.getItem(SIR_ANAHTARI)); } catch { return []; } };
  let bulunan = sirAl();
  const acikYenile = () => { acik = acikVakalar(hazirVakalar, kayit.iyilesen, levha2Var); };
  acikYenile();
  /** hastanın şimdiki vakası ve onun kareleri (Bulut'un ikinci vakasında böcekli kareler) */
  /** 14 Aralık: herkes iyileşince odada yapılacak iş kalmıyordu. Oyunda en uzun süredir oynanmayan arkadaş derdiyle yeniden gelir */
  let tekrar: VakaAdi | null = null;
  const simdiki = (h: HastaAdi): VakaAdi => (tekrar && VAKA_HASTASI[tekrar] === h ? tekrar : odadakiVaka(h, acik, kayit.iyilesen));
  /** bir derdi iyileşmiş, yeni derdinin sırası gelmemiş arkadaş: sırası gelene dek odada iyi hâliyle oturur */
  const iyiBekler = (h: HastaAdi) => !TEST_MODU && durum(h) === 'bekliyor' && kayit.iyilesen.some(v => VAKA_HASTASI[v] === h);
  const kk = (h: HastaAdi) => vakaKareleri(simdiki(h));
  const getir = (ad: string, r: HTMLImageElement) => {
    if (!r.hasAttribute('src')) r.src = adres(ad)!;
  };
  const resim = (ad: string, sinif = '', ertele = false): HTMLImageElement => {
    const r = el('img', sinif);
    r.alt = ''; r.draggable = false; r.decoding = 'sync';
    if (!cozulmus.has(ad)) cozulmus.set(ad, r);
    if (!ertele) getir(ad, r);
    return r;
  };
  const yigin = (adlar: readonly string[], sinif: string, ertele = false) => {
    const kutu = el('div', sinif + ' vk-yigin');
    const kareler = new Map(adlar.map(ad => { const r = resim(ad, '', true); r.decoding = 'async'; kareyiHizala(r, ad, 'klinik'); return [ad, r] as const; }));
    kutu.append(...kareler.values());
    let simdi = '', gorunen = '';
    // Henüz gelmemiş kareye geçilmez: gelene dek öndeki kare kalır, karakter bir an bile kaybolmaz (25 Aralık).
    const goster = (ad: string) => {
      if (ad === simdi || !kareler.has(ad)) return;
      simdi = ad;
      const hedef = kareler.get(ad)!; hedef.style.display = ''; hedef.fetchPriority = 'high'; getir(ad, hedef);
      const gec = () => { if (simdi !== ad) return; if (gorunen !== ad) kareler.get(gorunen)?.classList.remove('vk-gorunur'); hedef.classList.add('vk-gorunur'); gorunen = ad; };
      if (!gorunen || (hedef.complete && hedef.naturalWidth > 0)) gec(); else void hedef.decode().then(gec, () => undefined);
    };
    /** bu kareler ötekilerden önce iner; hepsi gelince çözülür */
    const oncele = (onceki: readonly string[]) => Promise.all(onceki.map(ad => { const k = kareler.get(ad); if (!k) return undefined; getir(ad, k); return k.decode().catch(() => undefined); }));
    /** yalnız verilen kareler (ve gösterilen) boyanır; ötekiler gerekince goster ile döner. Bir hastanın bütün vakalarının 20–30 karesi
     *  tek katmanda birden çözülünce odaya dönüşte ekran donuyordu (ölçüm 23 Aralık: 80–230 ms, uzun oynayışta 800 ms). */
    const daralt = (gerekli: readonly string[]) => { for (const [ad, r] of kareler) r.style.display = ad === simdi || ad === gorunen || gerekli.includes(ad) ? '' : 'none'; };
    if (!ertele) goster(adlar[0]);
    return { kutu, goster, daralt, oncele, simdi: () => simdi };
  };

  const sahne = el('div', 'vk-sahne kl-sahne');
  const perde = el('div', 'kl-perde');
  let S = 1;
  const tasma = { yan: 0, dik: 0 };
  const boyutla = () => {
    const o = odayiYerlestir(kok, sahne);
    S = o.s;
    tasma.yan = o.sol / o.s; tasma.dik = o.ust / o.s;
  };
  addEventListener('resize', () => { if (sahne.isConnected) boyutla(); });
  // iPad'de oda kenarlardan taşar (kamera): kök kaydırılabilir olmasın (odak ya da dokunuş kökü kaydırıp her şeyi yana itmesin)
  kok.addEventListener('scroll', () => { if (kok.scrollLeft || kok.scrollTop) { kok.scrollLeft = 0; kok.scrollTop = 0; } });
  const noktaya = (e: PointerEvent): Nokta => { const r = sahne.getBoundingClientRect(); return { x: (e.clientX - r.left) / S, y: (e.clientY - r.top) / S }; };
  const ekrana = (p: Nokta): Nokta => { const r = sahne.getBoundingClientRect(); return { x: r.left + p.x * S, y: r.top + p.y * S }; };
  const ses = (ad: string, kazanc = 1, hiz = 1) => sesler?.efekt(ad, kazanc, hiz);
  /** ölçüm günlüğü (yalnız ?test/?kayit): aşama geçişleri ve Kino'nun sözleri, sayfanın açılışından ms ile */
  const gunluk: { t: number; olay: string }[] = [];
  const gunlukYaz = (olay: string) => { if (TEST_MODU || sorgu.has('kayit')) gunluk.push({ t: Math.round(performance.now()), olay }); };
  const soyle = (ad: SozAdi | keyof typeof BUYUME_SOZLERI | keyof typeof SIR_SOZLERI | keyof typeof HEDIYE_SOZU | keyof typeof KARNE_SOZLERI | keyof typeof KONTROL_SOZLERI | `kt-${KontrolHastasi}` | keyof typeof YARIN_SOZU) => { gunlukYaz('söz ' + ad); void konus(ad); };

  // ——————————————————————————— oda
  const oda = el('div', 'vk-gorunum kl-oda');
  // yeni minderli fon gelmişse onun koltukları (veri.ts KOLTUKLAR_2); yoksa bugünkü
  const yeniFon = !!gercek(KLINIK_FON_2);
  const odaFonu = yeniFon ? KLINIK_FON_2 : KLINIK.fon, KOLT: Record<HastaAdi, Koltuk> = { ...(yeniFon ? KOLTUKLAR_2 : KOLTUKLAR) };
  const genisAdi = yeniFon ? KLINIK_GENIS_FON_2 : KLINIK_GENIS_FON;
  const fon = resim(odaFonu, 'vk-fon');
  const kapi = resim(KLINIK.kapiAcik, 'vk-katman kl-kapi'); koy(kapi, KAPI);
  /** kapıdan dalışta açık kapıdan taşan sıcak ışık (CSS) */
  const kapiIsigi = el('div', 'vk-katman kl-kapi-isigi'); koy(kapiIsigi, { sol: KAPI.sol + KAPI.g / 2 - KAPI.g * 1.7, ust: KAPI.ust + KAPI.y * 0.55 - KAPI.y * 1.5, g: KAPI.g * 3.4, y: KAPI.y * 3 });
  const KAPI_ODAGI = `${KAPI.sol + KAPI.g / 2}px ${KAPI.ust + KAPI.y * 0.55}px`;
  oda.style.transformOrigin = KAPI_ODAGI;
  const pano = el('div', 'vk-katman kl-pano'); koy(pano, { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y });
  // ikinci levha (yaldızlı pano): ilk pano dolunca onun üstüne gelir; ikinci dalganın çıkartmaları onda
  const pano2 = levha2Var ? resim(KLINIK.pano2, 'vk-katman kl-pano-2', true) : null;
  if (pano2) { koy(pano2, PANO); pano.append(pano2); }
  // büyük anın kalıcı eşyası (veri.ts BUYUK_AN): ilk pano dolunca panonun onuncu yuvasında altın madalya asılı kalır. Astra'nın çizimi
  // (oda-altin-madalya) gelene dek "on hasta" rozetinin çizimi; ikisi de yoksa madalya yok.
  const madalyaAdi = gercek(ALTIN_MADALYA) ? ALTIN_MADALYA : gercek(KARNE.rozet['on-hasta']) ? KARNE.rozet['on-hasta'] : null;
  const madalya = el('img', 'vk-katman kl-madalya'); madalya.alt = ''; madalya.draggable = false; madalya.hidden = true;
  koy(madalya, MADALYA_KUTU);
  /** "Altın Doktor": ilk panonun görünen vakaları iyileşti (karnedeki "on hasta" rozetiyle aynı koşul) */
  const altinDoktor = () => GORUNEN_VAKALAR.every(v => kayit.iyilesen.includes(v));
  if (madalyaAdi && altinDoktor()) { madalya.src = adres(madalyaAdi) ?? ''; madalya.hidden = false; }
  const cikartmalar = new Map(GORUNEN_TUM_VAKALAR.filter(v => !ikinciDalgaMi(v) || hazirVakalar.includes(v)).map(v => { const r = resim(KLINIK.cikartma[v], 'vk-katman kl-cikartma', true); ortala(r, v === 'arda' ? ARDA_ILK_YUVA : PANO_YUVALARI[v], CIKARTMA_BOYU, CIKARTMA_BOYU); r.dataset.vaka = v; pano.append(r); return [v, r] as const; }));
  const kinoY = yigin([...KLINIK.kino.bekle, KLINIK.kino.goster, KLINIK.kino.sevin], 'vk-katman kl-kino'); koy(kinoY.kutu, KINO_KUTU);
  const etkiKati = el('div', 'vk-katman kl-etki');
  const yildizlar = yildizEtkisi(() => resim(ORTAK.yildiz, 'vk-katman vk-yildiz-p'), sure, tasma);
  const yildizHavuzu = yildizlar.havuz(etkiKati, 46);
  const konfetiKati = el('div', 'vk-katman kl-konfeti');

  // ——————————————————————————— büyüyen oda: kazanılan eşyalar, sıradakinin gölgesi ve yıldızları, dev çanta
  let buyume = buyumeAl(kayit.iyilesen.length);
  interface OdaEsyasi extends ReturnType<typeof odaGosterisi> { ad: EsyaAdi; y: ReturnType<typeof yigin>; dugme: HTMLButtonElement; gosteri: { t0: number; kisa: boolean } | null; }
  const esyalar = new Map<EsyaAdi, OdaEsyasi>(hazir.map(a => {
    const e = ESYA[a];
    const g = odaGosterisi(a);
    const y = yigin(g.kareler, 'vk-katman kl-esya', true); koy(y.kutu, e.kutu); y.kutu.dataset.esya = a; y.kutu.style.zIndex = String(esyaKatmani(e));
    const dugme = el('button', 'vk-katman kl-esya-dugme'); dugme.type = 'button'; dugme.dataset.esya = a; dugme.setAttribute('aria-label', cevir(...ESYA_ETIKET[a]));
    const m = { x: e.kutu.sol + e.kutu.g / 2, y: e.kutu.ust + e.kutu.y / 2 };
    ortala(dugme, m, Math.max(ESYA_DOKUNMA, e.kutu.g), Math.max(ESYA_DOKUNMA, e.kutu.y));
    return [a, { ad: a, y, dugme, gosteri: null, ...g }] as const;
  }));
  /** sıradaki eşyanın altındaki yıldız yuvaları (Astra'nın yıldızı; dolanlar parlak, kalanlar soluk) */
  const yildizSirasi = el('div', 'vk-katman kl-yildiz-sirasi');
  const cantaY = serbestAl ? yigin(CANTA_ODA.kareler, 'vk-katman kl-canta') : null;
  const cantaDugmesi = el('button', 'vk-katman kl-canta-dugme'); cantaDugmesi.type = 'button'; cantaDugmesi.setAttribute('aria-label', cevir('Dev çanta', 'Doctor bag'));
  if (cantaY) { koy(cantaY.kutu, CANTA_ODA.kutu); cantaY.kutu.style.zIndex = String(CANTA_ODA.kutu.ust + CANTA_ODA.kutu.y); ortala(cantaDugmesi, { x: CANTA_ODA.kutu.sol + CANTA_ODA.kutu.g / 2, y: CANTA_ODA.kutu.ust + CANTA_ODA.kutu.y / 2 }, Math.max(ESYA_DOKUNMA, CANTA_ODA.kutu.g), Math.max(ESYA_DOKUNMA, CANTA_ODA.kutu.y)); }
  const cantaAcik = () => !!cantaY && kayit.iyilesen.length > 0;
  const kazanilan = () => kazanilanlar(buyume.yildiz, hazir);
  /** odadaki eşyaları duruma getirir: kazanılıp görülen tam, sıradaki gölge, ötekiler yok. gelecek: gösteriyle gelecek olan (henüz gölge) */
  function esyalariGoster(gelecek: readonly EsyaAdi[] = []) {
    const k = kazanilan(), s = siradaki(buyume.yildiz, hazir);
    for (const x of esyalar.values()) {
      // sıradaki eşya kazanılana dek hiç görünmez (yarı saydam gölge "bozuk" gibi okunuyordu; yönetici, 25 Kasım); yıldız onun yerine uçar
      const var_ = k.includes(x.ad) && !gelecek.includes(x.ad), golge = false;
      x.y.kutu.hidden = !var_ && !golge; x.y.kutu.classList.toggle('kl-golge', golge && !var_);
      x.dugme.hidden = !var_;
      if (var_ && !x.y.simdi()) x.y.goster(x.kareler[0]);
    }
    const golgeAdi = gelecek[0] ?? (s && !k.includes(s.ad) ? s.ad : null);
    yildizSirasi.replaceChildren();
    yildizSirasi.hidden = true;   // soluk yıldız yuvaları da gösterilmez
    if (golgeAdi && s && !gelecek.length) {
      const e = ESYA[golgeAdi].kutu, BOY = 64, ara = 8, g = s.gereken * BOY + (s.gereken - 1) * ara;
      koy(yildizSirasi, { sol: e.sol + e.g / 2 - g / 2, ust: Math.min(SAHNE.y - BOY - 10, e.ust + e.y + 8), g, y: BOY });
      for (let i = 0; i < s.gereken; i++) { const r = resim(ORTAK.yildiz, 'kl-yildiz-yuva'); r.classList.toggle('kl-dolu', i < s.eldeki); yildizSirasi.append(r); }
    }
    if (cantaY) { cantaY.kutu.hidden = !cantaAcik(); cantaDugmesi.hidden = !cantaAcik(); }
    kok.dataset.yildiz = String(buyume.yildiz); kok.dataset.esya = String(k.length);
  }
  const gosteriBaslat = (x: OdaEsyasi, kisa = false) => { x.gosteri = { t0: performance.now(), kisa }; if (!kisa) ses(ESYA[x.ad].ses, 0.9); };
  for (const x0 of esyalar.values()) x0.dugme.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    // bayrağın düğmesi panonun üstünden geçer: asılı çıkartmaya dokunan çocuk çıkartmayı oynatır; komşu eşyada çizimi dokunulan kazanır
    if (cikartmaDokun(e, noktaya(e))) return;
    const x = esyalar.get(dokunulanEsya(noktaya(e), x0.ad, [...esyalar.values()].filter(q => !q.dugme.hidden).map(q => q.ad))) ?? x0;
    parilti(noktaya(e), 130);
    if (asama !== 'bekleme' && asama !== 'doldu') { ses('e-tik', 0.4, 1.3); return; }
    hop(x.y.kutu, 10, 220);
    gosteriBaslat(x);
    esyaSirri(x.ad, performance.now());
    if (x.ad === 'balon') basiliBekle(e, () => { void balonUcur(x); });   // dokunuş komşuya geçtiyse balon uçmaz
  });
  // ——————————————————————————— sağlık karnesi ve rozetler (karne/): kitaplıktaki karne kitabı, Kino'nun önlüğündeki rozetler
  const oku = <T>(a: string, f: (m: string | null) => T): T => { try { return f(localStorage.getItem(a)); } catch { return f(null); } };
  let karne: KarneKaydi = oku(KARNE_ANAHTARI, karneOku);
  const karneKaydet = () => { try { localStorage.setItem(KARNE_ANAHTARI, karneYaz(karne)); } catch { /* özel pencere */ } };
  const karneY = karneAl ? yigin(KARNE.oda, 'vk-katman kl-karne-kitap') : null;
  const karneDugmesi = el('button', 'vk-katman kl-karne-dugme'); karneDugmesi.type = 'button'; karneDugmesi.setAttribute('aria-label', cevir('Sağlık karnesi', 'Health book'));
  if (karneY) { koy(karneY.kutu, KARNE_ODA_KUTU); karneY.kutu.style.zIndex = '3'; ortala(karneDugmesi, { x: KARNE_ODA_KUTU.sol + KARNE_ODA_KUTU.g / 2, y: KARNE_ODA_KUTU.ust + KARNE_ODA_KUTU.y / 2 }, Math.max(ESYA_DOKUNMA, KARNE_ODA_KUTU.g), Math.max(ESYA_DOKUNMA, KARNE_ODA_KUTU.y)); }
  karneDugmesi.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !karneY) return;
    parilti(noktaya(e), 140);
    if (asama !== 'bekleme' && asama !== 'doldu') { ses('e-tik', 0.4, 1.3); return; }
    void icineDal(KARNE_ODA_KUTU, karneY.kutu, karneAl!(), m => m.baslat(kok, { yas, bitince: () => void icindenDon(KARNE_ODA_KUTU) }));
  });
  const onluk = el('div', 'kl-onluk'); kinoY.kutu.append(onluk);
  const kazanilanRozetler = (): Rozet[] => rozetler({ iyilesen: kayit.iyilesen, seri: karne.seri, sirSayisi: bulunan.length, cantaAcildi: karne.canta }).filter(r => !!gercek(KARNE.rozet[r]));
  function onlukGoster() {
    const g = kazanilanRozetler().filter(r => karne.gorulenRozet.includes(r)).slice(-3);
    onluk.replaceChildren(...g.map((r, i) => { const im = resim(KARNE.rozet[r], 'kl-onluk-rozet'); Object.assign(im.style, { left: (ONLUK_ROZETI.u * KINO_KUTU.g - ONLUK_ROZETI.boy / 2 + (i - (g.length - 1) / 2) * ONLUK_ROZETI.ara) + 'px', top: (ONLUK_ROZETI.v * KINO_KUTU.y - ONLUK_ROZETI.boy / 2) + 'px', width: ONLUK_ROZETI.boy + 'px', height: ONLUK_ROZETI.boy + 'px' }); return im; }));
  }
  // Eski kayıtlar yalnız biten ziyaretleri içerir. Biriken ödüllerin
  // hepsini sırayla oynatıp odayı uzun süre dokunulmaz bırakma.
  function oncekiKazanimlariGoster() {
    const gelen = yeniGelenler(kazanilan(), buyume.gorulen);
    if (gelen.length > 1) {
      for (const ad of gelen) buyume = gordu(buyume, ad);
      esyalariGoster();
      buyumeKaydet(buyume);
    }
    const rozetler = yeniRozetler(karne.gorulenRozet, kazanilanRozetler());
    if (rozetler.length > 1) {
      for (const r of rozetler) karne = rozetGoruldu(karne, r);
      karneKaydet();
    }
  }
  /** yeni kazanılan rozetler: odanın ortasında iri görünür, Kino'nun önlüğüne uçar (en çok üçü gösteriyle, kalanı sessizce) */
  async function rozetKontrol(haric: readonly Rozet[] = []) {
    const yeni = yeniRozetler(karne.gorulenRozet, kazanilanRozetler()).filter(r => !haric.includes(r));
    for (const [i, r] of yeni.entries()) {
      karne = rozetGoruldu(karne, r); karneKaydet();
      if (i >= 3 || !calisiyor) continue;
      kok.dataset.rozet = r;
      const im = resim(KARNE.rozet[r], 'vk-katman kl-ucan'), orta = { x: SAHNE.g / 2, y: 470 }, hedef = { x: KINO_KUTU.sol + ONLUK_ROZETI.u * KINO_KUTU.g, y: KINO_KUTU.ust + ONLUK_ROZETI.v * KINO_KUTU.y };
      ortala(im, orta, 300, 300); etkiKati.append(im);
      ses('e-cin', 0.8); kinoyaTepki(KLINIK.kino.sevin, 2400, 26);
      if (!konusuyor()) soyle('kl-rozet');
      await im.animate([{ transform: 'scale(.2) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(0deg)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: sure(600), easing: 'cubic-bezier(.2,.8,.3,1.1)' }).finished.catch(() => undefined);
      parilti(orta, 360); yildizlar.sac(yildizHavuzu, orta, 10, 280, 70);
      await bekle(900);
      const k = 70 / 300;
      await im.animate([{ transform: 'none' }, { transform: `translate(${hedef.x - orta.x}px, ${hedef.y - orta.y}px) scale(${k})` }], { duration: sure(650), easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished.catch(() => undefined);
      im.remove(); onlukGoster(); parilti(hedef, 140); ses('kl-pano', 0.7, 1.3);
      await bekle(300);
    }
    onlukGoster();
  }
  cantaDugmesi.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !cantaAcik()) return;
    parilti(noktaya(e), 140);
    if (asama !== 'bekleme' && asama !== 'doldu') { ses('e-tik', 0.4, 1.3); return; }
    void serbestAc();
  });

  interface Hasta { ad: HastaAdi; kutu: HTMLDivElement; y: ReturnType<typeof yigin>; dugme: HTMLButtonElement; yer: Koltuk; tepki: { ad: string; son: number } | null; /** çağrılıp yürürken: boşta döngü karesini değiştirmez */ mesgul: boolean; /** yürüyüş kareleri bir yöne bakar; öbür yöne yürürken aynalanır */ ayna: boolean; }
  const tersKareler = (adlar: readonly string[]) => adlar.map(tersYonKaresi).filter((ad): ad is string => !!ad && !!gercek(ad));
  // Yalnız kullanılan yöndeki ara pozları hazırla. Mila'nın tokası ters dönmemeli.
  const adimlar = (kareler: readonly string[]) => adimDizisi(kareler, ad => !!gercek(ad));
  const yuruyus = (kareler: readonly string[]) => [...adimlar(kareler), ...adimlar(tersKareler(kareler))];
  const hastalar = new Map<HastaAdi, Hasta>();
  // önde oturan üç hastanın hareketleri öbür karelerden ve seslerden önce iner
  const onde = new Set(sira(acik, kayit.iyilesen, duzenAl(), 3).map(v => VAKA_HASTASI[v]));
  const oncelikler: (() => Promise<unknown>)[] = [];
  for (const h of odadakiler) {
    const kutu = el('div', 'vk-katman kl-hasta'); kutu.dataset.hasta = h;
    kutu.style.width = HASTA_TUVAL[0] + 'px'; kutu.style.height = HASTA_TUVAL[1] + 'px';
    const adlar = [...new Set(TUM_VAKALAR.filter(v => VAKA_HASTASI[v] === h && (!ikinciDalgaMi(v) || hazirVakalar.includes(v))).flatMap(v => { const c = vakaKareleri(v); return [...c.bekle, c.sec, ...c.kalk, ...yuruyus(c.yuru), ...yuruyus(c.cik), ...c.mutlu]; }))];
    const y = yigin(adlar, 'kl-hasta-resmi', true);
    const ilk = kk(h), gelis = [...ilk.bekle, ilk.sec, ...ilk.kalk, ...yuruyus(ilk.yuru)];
    y.daralt(gelis);
    if (onde.has(h)) oncelikler.push(() => y.oncele([...ilk.bekle, ...gelisKareleri(ilk, KOLT[h])]));
    kutu.append(y.kutu);
    if (h === 'mino' || h === 'lokum') {
      const sepet = el('div', 'kl-oyun-isareti');
      const oyuncak = el('img', 'kl-oyuncak');
      oyuncak.alt = ''; oyuncak.src = h === 'mino' ? topIsareti : yamaIsareti;
      sepet.append(oyuncak);
      kutu.append(sepet);
    }
    const dugme = el('button', 'vk-katman kl-hasta-dugme'); dugme.type = 'button'; dugme.dataset.hasta = h; dugme.setAttribute('aria-label', AD[h]);
    koy(dugme, govdeKutusu(KOLT[h], h));
    const odak = (acik: boolean) => kutu.classList.toggle('kl-odak', acik);
    dugme.addEventListener('pointerenter', () => odak(true));
    dugme.addEventListener('pointerleave', () => odak(false));
    dugme.addEventListener('focus', () => odak(true));
    dugme.addEventListener('blur', () => odak(false));
    hastalar.set(h, { ad: h, kutu, y, dugme, yer: KOLT[h], tepki: null, mesgul: false, ayna: false });
  }
  const yerlestir = (x: Hasta, k: Koltuk) => {
    x.yer = k;
    // koltuk hasta içerideyken değişebilir: dokunma düğmesi de onunla gelir (eskiden önceki minderde kalıyordu)
    if (k === KOLT[x.ad]) koy(x.dugme, govdeKutusu(k, x.ad));
    x.kutu.style.transform = `translate3d(${(k.ayak.x - HASTA_TUVAL[0] / 2 + (HASTA_KAYMA[x.ad] ?? 0) * k.olcek * BUYUME).toFixed(1)}px, ${(k.ayak.y - HASTA_TUVAL[1]).toFixed(1)}px, 0) scale(${(k.olcek * BUYUME * (x.ayna ? -1 : 1)).toFixed(3)}, ${(k.olcek * BUYUME).toFixed(3)})`;
    x.kutu.style.zIndex = String(Math.round(k.ayak.y));
  };
  for (const x of hastalar.values()) yerlestir(x, KOLT[x.ad]);
  // arka sıra önce, ön sıra sonra; Kino ve kapı arasında (yürüyen hasta z-index ile öne geçer)
  const sirali = [...hastalar.values()].sort((a, b) => a.yer.ayak.y - b.yer.ayak.y);
  // "Yarın kim gelecek?" silüetinin camı (işleyişi aşağıda: yarinGoster)
  const cam = el('button', 'vk-katman kl-cam'); cam.type = 'button'; cam.setAttribute('aria-label', cevir('Kapının camı', 'Door window')); cam.hidden = true; koy(cam, KAPI_CAMI);
  const silu = el('img', 'kl-silu'); silu.alt = ''; silu.draggable = false; cam.append(silu);
  // Geniş çizim iki dolabın dış kenarlarını tamamlar. Özgün orta katman hep üstte kalır.
  const genisFon = gercek(genisAdi) ? resim(genisAdi, 'vk-katman kl-genis-fon') : null;
  if (genisFon) koy(genisFon, { sol: -(KLINIK_GENIS[0] - SAHNE.g) / 2, ust: 0, g: KLINIK_GENIS[0], y: KLINIK_GENIS[1] });
  oda.append(...(genisFon ? [genisFon] : []), fon, ...[...esyalar.values()].map(x => x.y.kutu), ...(cantaY ? [cantaY.kutu] : []), ...(karneY ? [karneY.kutu] : []), yildizSirasi, pano, madalya, kapi, cam, kinoY.kutu, kapiIsigi, ...sirali.map(x => x.kutu),
    ...[...esyalar.values()].map(x => x.dugme), ...(cantaY ? [cantaDugmesi] : []), ...(karneY ? [karneDugmesi] : []), ...sirali.map(x => x.dugme), etkiKati, konfetiKati);
  esyalariGoster(yeniGelenler(kazanilan(), buyume.gorulen));
  // Camdaki gözlük, sıra ve pano kaydını değiştirmeyen kısa bir göz muayenesi.
  const gozlukYeri = { sol: 1020, ust: 285, g: 156, y: 144 };
  const gozluk = el('button', 'vk-katman kl-gozluk');
  gozluk.type = 'button';
  gozluk.setAttribute('aria-label', cevir('Mino’nun gözlüğü', 'Mino’s glasses'));
  gozluk.append(Object.assign(new Image(), { src: gozlukResmi, alt: '', draggable: false }));
  koy(gozluk, gozlukYeri);
  gozluk.onclick = () => {
    if (yarinAcik || (asama !== 'bekleme' && asama !== 'doldu')) return;
    sus();
    const al = import('../vaka-gozluk/sahne').then(m => m.hazirla()).catch(() => null);
    void icineDal(gozlukYeri, gozluk, al, ac => ac(kok, () => void icindenDon(gozlukYeri)));
  };
  oda.append(gozluk);
  // Sıradaki hastayı değiştirmeyen ikinci serbest muayene.
  const pompaYeri = { sol: 1270, ust: 255, g: 188, y: 174 };
  // Kapı pervazıyla Polly'nin şapkası arasında. Ördek zıplarken raf duvarda kalır.
  const ordekRafi = Object.assign(el('img', 'vk-katman kl-ordek-rafi'), { src: rafResmi, alt: '', draggable: false });
  koy(ordekRafi, { sol: 1290, ust: 405, g: 148, y: 33 });
  const pompa = el('button', 'vk-katman kl-pompa');
  pompa.type = 'button';
  pompa.setAttribute('aria-label', cevir('Lokum’un ördekli pompası', 'Lokum’s duck pump'));
  pompa.append(Object.assign(new Image(), { src: ordekResmi, alt: '', draggable: false }));
  koy(pompa, pompaYeri);
  pompa.onclick = () => {
    if (yarinAcik || (asama !== 'bekleme' && asama !== 'doldu')) return;
    sus();
    const al = import('../vaka-pompa/sahne').then(m => m.hazirla()).catch(() => null);
    void icineDal(pompaYeri, pompa, al, ac => ac(kok, () => void icindenDon(pompaYeri)));
  };
  oda.append(ordekRafi, pompa);
  sahne.append(oda);
  // Anne Baba (veli/veli.ts): çocuğun ilerleme sayfası, tek dokunuş; yalnız bekleme odasında, sağ üst köşede
  const buyukler = el('button', 'kl-buyukler od-yuvarlak-yazi od-pembe'); buyukler.type = 'button'; const buyuklerAd = cevir('Anne Baba', 'Parents'); buyukler.setAttribute('aria-label', buyuklerAd); buyukler.title = buyuklerAd; buyukler.textContent = buyuklerAd;
  let veliKapat: (() => void) | null = null;
  buyukler.addEventListener('click', e => {
    e.stopPropagation();
    if (veliKapat || (asama !== 'bekleme' && asama !== 'doldu')) return;
    sus();
    void import('../veli/veli').then(m => { if (!calisiyor || veliKapat) return; veliKapat = m.veliSayfasiAc(kok, { hazir: [...acik], kapaninca: () => { veliKapat = null; } }); });
  });
  kok.append(buyukler, sahne, perde);
  boyutla();

  // ——————————————————————————— durum
  let asama: Asama = 'yukleniyor', calisiyor = true, aktif: VakaAdi | null = null, vakaTuru = 0;
  const jestAni = new Map<HastaAdi, number>();
  let kinoTepki: { ad: string; son: number } | null = null, sonSabir = -1e9, sonrakiKendi = performance.now() + 2600, sonrakiKipirti = performance.now() + 5000, sonrakiKus = performance.now() + 6000;
  // bugün kontrolü yapılıp dinlenen hastanın vakaları sıradan çıkar: yuvası boşa gitmez, sıradaki gelir (Harf'ın ikinci pano e2e'si:
  // iki ikinci dalga hastası aynı gün kontrol olunca o gün hiçbir ikinci dalga vakası oynanamıyordu). Düğme durumu aynı düzeni kullanır.
  const gununDuzeni = () => duzenAl().filter(v => !dinleniyor(VAKA_HASTASI[v]));
  // 14 Aralık (Barış: "ben bile anlamıyorum, çocuk nasıl anlayacak?"): odada tek iş vardır. Yalnız sıradaki hasta ve iyileşen arkadaşlar
  // görünür; öbür hastalar sırası gelince gelir, karne kitabı ile çanta hasta beklerken saklanır. Akış testleri (?test) bütün odayı görür.
  const TEK_IS = !TEST_MODU;
  // 15 Aralık (Barış: "kişiyi seçtirmiyor, doğrudan Zıpzıp'la başlatıyor"): önde üç hasta oturur, çocuk istediğini seçer.
  const siradaKac = () => (TEK_IS ? 3 : siraBoyu(kayit.iyilesen.length));
  const durum = (h: HastaAdi): HastaDurumu => (tekrar && VAKA_HASTASI[tekrar] === h ? 'sirada' : hastaDurumu(h, acik, kayit.iyilesen, gununDuzeni(), siradaKac()));
  const siraAl = () => (tekrar ? [tekrar] : sira(acik, kayit.iyilesen, gununDuzeni(), siradaKac()));
  /** oyunda sırada bekleyen varken iyileşmiş arkadaş yeniden içeri girmez: güler ve sıradakini gösterir (pano dolunca herkes seçilir) */
  const sakinIyi = (d: HastaDurumu) => TEK_IS && d === 'iyi' && !tekrar;
  const tekrarSec = (): VakaAdi | null => {
    if (TEST_MODU || sira(acik, kayit.iyilesen, gununDuzeni(), siradaKac()).length || !panoDolu(acik, kayit.iyilesen)) return null;
    let oynanan: ReturnType<typeof oynamaOku>['vaka'] = {};
    try { oynanan = oynamaOku(localStorage.getItem(OYNAMA_ANAHTARI)).vaka; } catch { /* özel pencere */ }
    const eski = acik.filter(v => kayit.iyilesen.includes(v)).sort((a, b) => (oynanan[a]?.son ?? 0) - (oynanan[b]?.son ?? 0)), son = eski[eski.length - 1];
    return eski.find(v => VAKA_HASTASI[v] !== VAKA_HASTASI[son]) ?? eski[0] ?? null;
  };
  /** ilk oynayış: hiç iyileşen yok (ilk vakaya dek kılavuz açık) */
  const ilkOyun = () => kayit.iyilesen.length === 0;
  // İlk pano ve çizim takımı denetimleri acikVakalar'da. Tek hazır vaka da kendi levhasını kullanır.
  // Arda ilk pano sürerken gelir; levhayı o değiştirmez.
  const aktifLevha = (): 1 | 2 => (pano2 && acik.some(v => v !== 'arda' && ikinciDalgaMi(v)) ? 2 : 1);
  const levhaAl = (v: VakaAdi): 1 | 2 => (v === 'arda' ? aktifLevha() : levhasi(v));
  const yuvaAl = (v: VakaAdi): Nokta => (v === 'arda' && aktifLevha() === 1 ? ARDA_ILK_YUVA : PANO_YUVALARI[v]);
  /** oda en son ne zaman sakinleşti (bekleme ya da doldu): boşta süreleri (ipucu, yarın) son dokunuştan değil buradan da sayılır */
  let sakinAni = 0;
  const asamaGec = (a: Asama) => { if (a === 'bekleme' || a === 'doldu') { tekrar = tekrarSec(); if (tekrar || (TEK_IS && siraAl().length)) a = 'bekleme'; } if (a !== asama) { gunlukYaz('aşama ' + a); if (a === 'bekleme' || a === 'doldu') sakinAni = performance.now(); } asama = a; kok.dataset.asama = a; siraGoster(); };
  function siraGoster() {
    const s = siraAl(), secim = asama === 'bekleme' || asama === 'doldu';
    oda.classList.toggle('kl-tek-is', TEK_IS);
    // seçilecek hastalar halıdaki ahşap küplerin (lokum: x 1030) üstüne binmeyen ön/orta üç minderde oturur
    if (TEK_IS) {
      const asil = yeniFon ? KOLTUKLAR_2 : KOLTUKLAR, on: HastaAdi[] = yeniFon ? ['bulut', 'mila', 'polly'] : ['bulut', 'polly', 'mila'];
      Object.assign(KOLT, asil);
      s.slice(0, 3).forEach((v, i) => {
        const h = VAKA_HASTASI[v], yer = asil[on[i]], eski = KOLT[h], oturan = HASTALAR.find(o => KOLT[o] === yer);
        KOLT[h] = yer; if (oturan && oturan !== h) KOLT[oturan] = eski;
      });
      for (const x of hastalar.values()) if (!x.mesgul && x.yer !== KOLT[x.ad]) { yerlestir(x, KOLT[x.ad]); koy(x.dugme, govdeKutusu(KOLT[x.ad], x.ad)); }
    }
    for (const x of hastalar.values()) {
      const d = durum(x.ad);
      x.dugme.dataset.durum = kontrolGelir(x.ad) ? 'kontrol' : dinleniyor(x.ad) ? 'dinleniyor' : d;
      const siraNo = s.indexOf(simdiki(x.ad));
      const sirada = secim && (kontrolGelir(x.ad) || (!dinleniyor(x.ad) && siraNo >= 0));
      const mola = !kontrolGelir(x.ad) && oyunMolasiMi(simdiki(x.ad));
      // Biten bir oyun tekrar seçilebildiğinde de sepete dokunulabilir.
      // Kontrol ve dinlenme gününde önceki oyunun hedefini göstermeyiz.
      x.kutu.classList.toggle('kl-oyun', mola && secim && !dinleniyor(x.ad) && secilebilir(d));
      x.dugme.dataset.tur = mola ? 'oyun' : 'bakim';
      x.dugme.setAttribute('aria-label', !mola ? AD[x.ad] : x.ad === 'mino'
        ? (ingilizce() ? 'Play ball with Mino' : 'Mino ile top oyunu')
        : (ingilizce() ? 'Mend Lokum’s toy lamb' : 'Lokum ile oyuncak kuzuyu onar'));
      x.kutu.classList.toggle('kl-sirada', sirada);
      if (sirada) x.kutu.style.setProperty('--sira', String(Math.max(0, siraNo)));
      else x.kutu.style.removeProperty('--sira');
      // Arda sırası gelene dek odada yok
      const sakli = !x.mesgul && ((TEK_IS && s.length > 0 && d === 'bekliyor' && !iyiBekler(x.ad)) || (x.ad === 'arda' && !acik.includes('arda')));
      x.kutu.classList.toggle('kl-sakli', sakli); x.dugme.classList.toggle('kl-sakli', sakli);
      if (!sakli && !x.y.simdi()) x.y.goster(d === 'iyi' || iyiBekler(x.ad) ? kk(x.ad).mutlu[0] : kk(x.ad).bekle[0]);
      x.dugme.classList.toggle('kl-sirada', sirada);
    }
    const levha = aktifLevha();
    if (levha === 2 && pano2) getir(KLINIK.pano2, pano2);
    pano2?.classList.toggle('kl-gorunur', levha === 2);
    for (const [h, r] of cikartmalar) {
      // onuncu yuvaya altın madalya takılınca Arda'nın çıkartması ikinci levhayı bekler
      const asili = kayit.iyilesen.includes(h) && levhaAl(h) === levha && !(h === 'arda' && levha === 1 && !madalya.hidden);
      if (h === 'arda') ortala(r, yuvaAl(h), CIKARTMA_BOYU, CIKARTMA_BOYU);
      if (asili) getir(KLINIK.cikartma[h], r);
      r.classList.toggle('kl-asili', asili);
    }
    kok.dataset.iyilesen = String(kayit.iyilesen.length);
  }
  const parilti = (p: Nokta, boy = 190) => {
    const r = resim(ORTAK.pof[1], 'vk-katman vk-pof'); ortala(r, p, boy, boy); etkiKati.append(r);
    void r.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: sure(380), easing: 'ease-out' }).finished.then(() => r.remove(), () => r.remove());
  };
  const kinoyaTepki = (ad: string, ms = 900, px = 20) => { kinoTepki = { ad, son: performance.now() + ms }; hop(kinoY.kutu, px); };
  const tepki = (x: Hasta, ad: string, ms: number) => { x.tepki = { ad, son: performance.now() + ms }; };
  const govde = (x: Hasta): Nokta => ({ x: x.yer.ayak.x, y: x.yer.ayak.y - HASTA_TUVAL[1] * x.yer.olcek * BUYUME * 0.55 });
  /** derdinin vurgusu: hapşırık, damla, kıkırdama… (kendiliğinden ya da dokununca) */
  function dert(x: Hasta, kazanc = 1) {
    tepki(x, kk(x.ad).bekle[DONGU[x.ad].vurgu], 520);
    ses(DERT_SESI[simdiki(x.ad)], kazanc);
    hop(x.y.kutu, 12, 240);
  }
  const siradakileriGoster = () => { for (const v of siraAl()) { const x = hastalar.get(VAKA_HASTASI[v]); if (x) { hop(x.y.kutu, 24, 300); } } };

  // ——————————————————————————— dokunulan hasta: çizimin gerçek pikselleri (bağımsız denetçi 26 Kasım: telefonda alt yarı dokunmuyordu).
  // Düğmeler bütün gövdeyi kapsar ve üst üste biner; dokunulan nokta önden arkaya hastaların bekleme karelerinin birleşik maskesinde
  // aranır (parmak payı ~12 px). Kimse yoksa dokunuş alttaki düğmeye (eşya, çanta, karne) geçer; altta yalnız oda varsa ve nokta
  // hastanın çekirdek gövdesindeyse (kulak arası gibi boşluklar) yine o hasta.
  const MASKE_K = 4, MASKE_PAY = 3, MASKE_G = Math.ceil(HASTA_TUVAL[0] / MASKE_K), MASKE_Y = Math.ceil(HASTA_TUVAL[1] / MASKE_K);
  const maskeler = new Map<string, Uint8Array>();
  function hastaMaskesi(h: HastaAdi): Uint8Array | null {
    const kareler = kk(h).bekle, anahtar = kareler.join('|');
    const hazir = maskeler.get(anahtar); if (hazir) return hazir;
    const resimler = kareler.map(a => cozulmus.get(a)).filter((r): r is HTMLImageElement => !!r && r.naturalWidth > 0);
    const c = document.createElement('canvas'); c.width = MASKE_G; c.height = MASKE_Y;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g || !resimler.length) return null;   // çizim henüz çözülmediyse sonra yeniden denenir
    for (const r of resimler) g.drawImage(r, 0, 0, MASKE_G, MASKE_Y);
    const a = g.getImageData(0, 0, MASKE_G, MASKE_Y).data, m = new Uint8Array(MASKE_G * MASKE_Y);
    for (let y = 0; y < MASKE_Y; y++) for (let x = 0; x < MASKE_G; x++) {
      if (a[(y * MASKE_G + x) * 4 + 3] <= 80) continue;
      for (let dy = -MASKE_PAY; dy <= MASKE_PAY; dy++) for (let dx = -MASKE_PAY; dx <= MASKE_PAY; dx++) {
        const X = x + dx, Y = y + dy;
        if (dx * dx + dy * dy <= MASKE_PAY * MASKE_PAY && X >= 0 && Y >= 0 && X < MASKE_G && Y < MASKE_Y) m[Y * MASKE_G + X] = 1;
      }
    }
    if (resimler.length === kareler.length) maskeler.set(anahtar, m); return m;   // bütün kareler inince saklanır
  }
  function alttakiHasta(p: Nokta): Hasta | null {
    const onden = [...hastalar.values()].filter(x => !x.dugme.hidden).sort((a, b) => Number(b.kutu.style.zIndex) - Number(a.kutu.style.zIndex));
    for (const x of onden) {
      const m = hastaMaskesi(x.ad); if (!m) continue;
      const s = x.yer.olcek * BUYUME;
      const X = Math.floor((HASTA_TUVAL[0] / 2 + ((p.x - x.yer.ayak.x) / s - (HASTA_KAYMA[x.ad] ?? 0)) * (x.ayna ? -1 : 1)) / MASKE_K), Y = Math.floor((HASTA_TUVAL[1] + (p.y - x.yer.ayak.y) / s) / MASKE_K);
      if (X >= 0 && Y >= 0 && X < MASKE_G && Y < MASKE_Y && m[Y * MASKE_G + X]) return x;
    }
    return null;
  }
  /** hasta düğmelerinin altındaki öğe (eşya, çanta, karne düğmesi ya da sahne) */
  function alttakiOge(e: PointerEvent): Element | null {
    const dugmeler = [...hastalar.values()].map(x => x.dugme);
    for (const d of dugmeler) d.style.pointerEvents = 'none';
    const alt = document.elementFromPoint(e.clientX, e.clientY);
    for (const d of dugmeler) d.style.pointerEvents = '';
    return alt;
  }
  /** aynı dokunuşu alttaki öğeye geçirir */
  function altaGecir(e: PointerEvent, alt: Element | null) {
    alt?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, button: 0, buttons: 1, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary }));
  }
  const kutudaMi = (k: Kutu, p: Nokta) => p.x >= k.sol && p.x <= k.sol + k.g && p.y >= k.ust && p.y <= k.ust + k.y;

  // ——————————————————————————— dokunuşlar
  /** panoda asılı çıkartmaya dokunuldu mu: zıplar, basılı tutunca sürprizini yapar */
  function cikartmaDokun(e: PointerEvent, p: Nokta): boolean {
    for (const [v, r] of cikartmalar) if (r.classList.contains('kl-asili') && Math.hypot(p.x - yuvaAl(v).x, p.y - yuvaAl(v).y) < CIKARTMA_BOYU * 0.6) {
      pop(r, 300); ses('e-cin', 0.5, 1.2);
      if (asama === 'bekleme' || asama === 'doldu') basiliBekle(e, () => cikartmaSirri(v));
      return true;
    }
    return false;
  }
  for (const x0 of hastalar.values()) x0.dugme.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const p = noktaya(e);
    let x = alttakiHasta(p);
    if (!x) {
      const alt = alttakiOge(e);
      if (alt?.closest('button') || !kutudaMi(dokunmaKutusu(x0.yer), p)) { altaGecir(e, alt); return; }
      x = x0;
    }
    parilti(p, 120);
    if (asama !== 'bekleme' && asama !== 'doldu') { ses('e-tik', 0.4, 1.3); return; }
    // kontrolü gelen hasta kontrole girer; kontrolü bugün yapılan dinlenir (Kino "yarın yine gel")
    if (kontrolGelir(x.ad)) { void cagir(x, 'iyi', true); return; }
    if (dinleniyor(x.ad)) {
      hop(x.y.kutu, 14, 260);
      const an = performance.now();
      if (an - sonSabir > SURE.sabir) { sonSabir = an; kinoyaTepki(KLINIK.kino.goster, 1200, 14); soyle('kl-yarin'); }
      return;
    }
    const d = durum(x.ad);
    if (secilebilir(d) && !sakinIyi(d)) { void cagir(x, d); return; }
    if (iyiBekler(x.ad) || sakinIyi(d)) { hop(x.y.kutu, 22, 300); ses('e-hihi', 0.6, 1.1); siradakileriGoster(); return; }
    // sırası gelmemiş hasta: derdiyle tepki verir, Kino sabır ister, sıradakiler kendini gösterir
    dert(x);
    const an = performance.now();
    if (an - sonSabir > SURE.sabir) { sonSabir = an; kinoyaTepki(KLINIK.kino.goster, 1200, 14); soyle('kl-sabir'); }
    siradakileriGoster();
  });
  // ipucu merdiveni: son dokunuş (düğmeler dahil)
  let sonDokunus = performance.now(), odaIpucuAni = 0, kilavuzAni = -1e9, kilavuzSayisi = 0;
  // ——————————————————————————— fonun eşyaları: dokununca tepki (canlı oda)
  const fonOynuyor = new Set<string>();
  function fonEsyaOyna(f: FonEsyasi) {
    ses(f.ses, 0.7, f.hiz ?? 1);
    const orta = { x: f.kutu.sol + f.kutu.g / 2, y: f.kutu.ust + f.kutu.y / 2 };
    parilti(orta, Math.max(140, Math.min(260, f.kutu.g * 0.8)));
    yildizlar.sac(yildizHavuzu, orta, 4, Math.max(90, f.kutu.g * 0.5), 40);
    const kareler = fonEsyaKareleri(f.ad);
    if (fonOynuyor.has(f.ad) || !kareler.every(ad => !!gercek(ad))) return;
    fonOynuyor.add(f.ad);
    const r = resim(kareler[0], 'vk-katman kl-fon-esya'); koy(r, f.kare ?? f.kutu); oda.append(r);
    f.gosteri.forEach((k, i) => setTimeout(() => { r.src = adres(kareler[k]) ?? ''; }, sure(i * f.ms)));
    setTimeout(() => { r.remove(); fonOynuyor.delete(f.ad); }, sure(f.gosteri.length * f.ms + 30));
  }

  // ——————————————————————————— "Yarın kim gelecek?" (gun.ts): kapının camında yarınki ilk hastanın koyu silüeti
  let yarinAcik = false, yarinAni = -1e9, yarinYuruyen: { x: Hasta; kapidan: boolean } | null = null;
  /** yarının ilk hastası: yarın kontrolü gelen (yarının sırasıyla ilk) ya da yarının sırasının ilki */
  function yarinkiHasta(): HastaAdi | null {
    const y = yarinGunu(bugun), yDuzen = pollySuz(pollySesOne(ikincilerSona(gununSirasi(GORUNEN_TUM_VAKALAR, y, false), v => (IKINCI_VAKALAR as readonly VakaAdi[]).includes(v))), hazirVakalar, kayit.iyilesen, []);
    for (const v of yDuzen) { const h = VAKA_HASTASI[v]; if (kontrolHastasiMi(h) && kontrolZamani(kontrolKaydi, h, y, kayit.iyilesen, [], !!moduller.get(KONTROL_VAKASI[h])?.KONTROL_VAR)) return h; }
    const s0 = sira(acik, kayit.iyilesen, yDuzen, siradaKac());
    return s0.length ? VAKA_HASTASI[s0[0]] : null;
  }
  async function yarinGoster(zorla = false) {
    const h = yarinkiHasta();
    if (!h || yarinAcik || (!zorla && !yarinGosterilir(gunKaydi, bugun))) return;
    yarinAcik = true; yarinAni = performance.now();
    gunKaydi = yarinSozu(gunKaydi, bugun, h); gunKaydet(gunKaydi);
    asamaGec('yarin');
    // önce o hasta minderinden kalkıp kapıdan çıkar (muayeneye giderkenki kareler), minder boş kalır: küçük bir "kim eksik?" bilmecesi.
    // Kalkma ve yürüme karesi yoksa yedek: yumuşakça söner.
    const x = hastalar.get(h);
    if (x) {
      const c = vakaKareleri(simdiki(h)), kapidan = c.kalk.length > 0 && c.yuru.length > 0 && [...c.kalk, ...c.yuru].every(ad => !!gercek(ad));
      x.mesgul = true; yarinYuruyen = { x, kapidan };
      x.kutu.getAnimations().forEach(a => a.cancel());
      if (kapidan) {
        kapi.classList.add('kl-acik'); ses('kl-kapi', 0.7);
        await kalkOtur(x, c.kalk);
        await yuru(x, x.yer, ESIK, c.yuru, true);
        await x.kutu.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -26px' }], { duration: sure(300), easing: 'ease-in', fill: 'forwards' }).finished.catch(() => undefined);
        kapi.classList.remove('kl-acik'); ses('kl-kapan', 0.5);
      } else await x.kutu.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(500), fill: 'forwards' }).finished.catch(() => undefined);
      if (!calisiyor) return;
      await bekle(sure(500));
    }
    silu.src = adres(KLINIK.hasta[h].bekle[0]) ?? '';
    cam.dataset.hasta = h; cam.hidden = false;
    const cik = silu.animate([{ transform: 'translateY(150px)' }, { transform: 'translateY(-14px)' }], { duration: sure(650), easing: 'cubic-bezier(.2,.8,.3,1.1)', fill: 'forwards' });
    await cik.finished.catch(() => undefined);
    if (!yarinAcik) return;
    soyle('kl-yarin-kim'); kinoyaTepki(KLINIK.kino.goster, 2200, 14);
    // bir iki kez kıpırdar
    void silu.animate([{ transform: 'translateY(-14px) rotate(0deg)' }, { transform: 'translateY(-19px) rotate(-6deg)', offset: 0.25 }, { transform: 'translateY(-14px) rotate(0deg)', offset: 0.5 }, { transform: 'translateY(-19px) rotate(6deg)', offset: 0.75 }, { transform: 'translateY(-14px) rotate(0deg)' }], { duration: sure(1100), delay: sure(500), composite: 'replace', fill: 'forwards' });
    setTimeout(() => { if (yarinAcik) void yarinKapat(); }, sure(9000));
  }
  async function yarinKapat(kikir = false) {
    if (!yarinAcik) return;
    yarinAcik = false;
    if (kikir) { ses('e-hihi', 0.7, 1.25); parilti({ x: KAPI_CAMI.sol + KAPI_CAMI.g * 0.8, y: KAPI_CAMI.ust + KAPI_CAMI.y * 0.5 }, 160); }
    const in_ = silu.animate([{ transform: 'translateY(-14px)', opacity: 0.72 }, ...(kikir ? [{ transform: 'translateY(-22px) rotate(4deg)', opacity: 0.72, offset: 0.3 }] : []), { transform: 'translateY(150px)', opacity: 0.2 }], { duration: sure(kikir ? 700 : 500), easing: 'ease-in', fill: 'forwards' });
    await in_.finished.catch(() => undefined);
    if (!yarinAcik) { cam.hidden = true; silu.getAnimations().forEach(a => a.cancel()); }
    await yarinDon();
  }
  /** silüet indi: hasta kapıdan girer (mutlu dönüşün kareleri), minderine oturur; yedekte yumuşakça belirir */
  async function yarinDon() {
    const y = yarinYuruyen; yarinYuruyen = null;
    if (y) {
      const { x } = y, c = vakaKareleri(simdiki(x.ad));
      if (y.kapidan) {
        await bekle(sure(300));
        kapi.classList.add('kl-acik'); ses('kl-kapi', 0.7);
        yerlestir(x, ESIK); x.y.goster(kapidakiKare(x.ad, c.cik[0]));
        x.kutu.getAnimations().forEach(a => a.cancel()); x.kutu.style.opacity = '0';
        await x.kutu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(240), fill: 'forwards' }).finished.catch(() => undefined);
        x.kutu.style.opacity = ''; x.kutu.getAnimations().forEach(a => a.cancel());
        await yuru(x, ESIK, KOLT[x.ad], c.cik, false);
        kapi.classList.remove('kl-acik'); ses('kl-kapan', 0.5);
        await kalkOtur(x, [...c.kalk].reverse());
        ses('kl-otur', 0.6);
      } else {
        await x.kutu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(500), fill: 'forwards' }).finished.catch(() => undefined);
        x.kutu.getAnimations().forEach(a => a.cancel()); x.kutu.style.opacity = '';
      }
      yerlestir(x, KOLT[x.ad]);
      x.mesgul = false;
    }
    if (calisiyor && asama === 'yarin') asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme');
  }
  cam.addEventListener('pointerdown', e => { e.stopPropagation(); if (yarinAcik) void yarinKapat(true); });

  /**
   * ilk oynayışın kılavuzu (ilk 5 dakika, 26 Kasım): yazı yok, öğretici ekran yok. Kino sıradaki hastayı gösterir, Kino'dan hastaya
   * yıldız izi akar, hasta zıplar. Açılıştan ~1 sn sonra başlar, dokunulana dek 2,6 sn'de bir yinelenir.
   */
  function kilavuz() {
    const s_ = siraAl(), v = s_[kilavuzSayisi % Math.max(1, s_.length)]; const x = v && hastalar.get(VAKA_HASTASI[v]);
    if (!x || x.mesgul) return;
    kilavuzSayisi++;
    kinoyaTepki(KLINIK.kino.goster, 1800, 16);
    // iz Kino'nun gösteren elinden (kutunun sol yanı, göğüs hizası) çıkar, yay çizerek hastaya iner; varınca yıldız saçılır
    const k = kinoY.kutu.getBoundingClientRect(), s = sahne.getBoundingClientRect();
    // hasta sağdaysa Kino sağı gösterir (elini hep sola uzatıyordu)
    const hedef = govde(x), sagda = hedef.x > KINO_KUTU.sol + KINO_KUTU.g / 2;
    kinoY.kutu.classList.toggle('kl-sag', sagda);
    const bas = { x: (k.left + k.width * (sagda ? 0.92 : 0.08) - s.left) / S, y: (k.top + k.height * 0.42 - s.top) / S };
    for (let i = 0; i <= 7; i++) setTimeout(() => { if (calisiyor && asama === 'bekleme') parilti({ x: bas.x + (hedef.x - bas.x) * (i / 7), y: bas.y + (hedef.y - bas.y) * (i / 7) - Math.sin((i / 7) * Math.PI) * 140 }, 190 + i * 16); }, sure(i * 85));
    setTimeout(() => { if (calisiyor && asama === 'bekleme') { hop(x.y.kutu, 30, 340); parilti(hedef, 340); yildizlar.sac(yildizHavuzu, hedef, 8, 230, 60); ses('e-cin', 0.3, 1.35); } }, sure(680));
  }
  // bekleyen çocuğa el: sıradaki hastanın üstüne gelir ve basar (vakalardaki elin aynısı)
  const bekleyen = doktorEli(sahne, () => S, () => {
    const s_ = siraAl(), v = s_[Math.max(0, kilavuzSayisi - 1) % Math.max(1, s_.length)], x = v && hastalar.get(VAKA_HASTASI[v]);
    return x && !x.mesgul ? { dugme: x.dugme } : null;
  }, 2500);
  sahne.addEventListener('pointerdown', e => {
    sonDokunus = performance.now();
    // Top ve yama karakterin piksel maskesinin dışında. Çocuğun simgeye
    // bastığı yerde alttaki başka bir arkadaş ya da raf tepki vermesin.
    if (e.button !== 0 || !e.isPrimary || (asama !== 'bekleme' && asama !== 'doldu')) return;
    for (const x of hastalar.values()) {
      if (!x.kutu.classList.contains('kl-oyun')) continue;
      const r = x.kutu.querySelector('.kl-oyun-isareti')?.getBoundingClientRect();
      if (!r?.width || Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) > Math.max(22, r.width / 2)) continue;
      if (!secilebilir(durum(x.ad)) || sakinIyi(durum(x.ad)) || !oyunMolasiMi(simdiki(x.ad))) continue;
      e.stopPropagation();
      parilti(noktaya(e), 120);
      void cagir(x, durum(x.ad));
      return;
    }
  }, { capture: true });
  sahne.addEventListener('pointerdown', e => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    const p = noktaya(e);
    const icinde = (k: Kutu) => p.x >= k.sol && p.x <= k.sol + k.g && p.y >= k.ust && p.y <= k.ust + k.y;
    ses('e-tik', 0.45, 1.35);
    parilti(p, 130);
    const an = performance.now(), serbest = asama === 'bekleme' || asama === 'doldu';
    if (icinde(KINO_KUTU)) {
      kinoyaTepki(KLINIK.kino.sevin, 700, 18);
      if (serbest && ardisik(dokunuslar.kino, an, 3, SIR_SURE.uclu)) void kinoDans();
      else if (serbest) basiliBekle(e, () => { void ola(); });
      return;
    }
    if (cikartmaDokun(e, p)) return;
    // kapalı kapının sağ yarısı (sol yarısının önünde Kino durur)
    if (serbest && p.x >= KAPI.sol + KAPI.g * 0.55 && p.x <= KAPI.sol + KAPI.g && p.y >= KAPI.ust + 40 && p.y <= KAPI.ust + KAPI.y && ardisik(dokunuslar.kapi, an, 3, SIR_SURE.uclu)) { void kapiTik(); return; }
    // fonun eşyaları (esyalar.ts FON_ESYALARI): kısa ses ve ışıltı; kareleri gelmişse 4 karelik oynayış
    const fe = FON_ESYALARI.find(f => icinde(f.kutu));
    if (fe) { fonEsyaOyna(fe); return; }
    if (serbest && bosDuvarMi(p, [PANO, ...[...esyalar.values()].filter(x => !x.dugme.hidden).map(x => ESYA[x.ad].kutu)]) && ardisik(dokunuslar.duvar, an, 5, SIR_SURE.besli)) { kayanYildiz(); return; }
    if (serbest && halidaMi(p)) { haliIzi = [p]; }
    if (asama === 'bekleme' || asama === 'doldu') { siradakileriGoster(); if (an - sonIpucu > 3500 && !konusuyor()) { sonIpucu = an; soyle('kl-oda-ipucu'); } }
  });

  // ——————————————————————————— gizli sürprizler (sirlar.ts): hiçbiri görev değil, ipucu yok; kurcalayan bulur
  const dokunuslar = { kino: [] as number[], kapi: [] as number[], duvar: [] as number[], lamba: [] as number[], saat: [] as number[], pencere: [] as number[] };
  let sonIpucu = -1e9;
  let haliIzi: Nokta[] | null = null, sirMesgul = false;
  sahne.addEventListener('pointermove', e => { if (haliIzi) { haliIzi.push(noktaya(e)); if (haliIzi.length > 400) haliIzi.shift(); } });
  const haliBitti = () => { const iz = haliIzi; haliIzi = null; if (iz && iz.length > 12 && turTamam(iz)) void haliDaire(); };
  sahne.addEventListener('pointerup', haliBitti); sahne.addEventListener('pointercancel', () => { haliIzi = null; });
  function sirBulundu(ad: SirAdi) {
    if (!bulunan.includes(ad)) { bulunan = [...bulunan, ad]; try { localStorage.setItem(SIR_ANAHTARI, sirYaz(bulunan)); } catch { /* özel pencere */ } }
    kok.dataset.sir = ad;
  }
  /** pointerdown'dan sonra parmak kalkmadan süre dolarsa */
  function basiliBekle(e: PointerEvent, is: () => void) {
    const id = e.pointerId; let iptal = false;
    const bitir = (ev: PointerEvent) => { if (ev.pointerId === id) iptal = true; };
    addEventListener('pointerup', bitir, { once: true }); addEventListener('pointercancel', bitir, { once: true });
    setTimeout(() => { removeEventListener('pointerup', bitir); removeEventListener('pointercancel', bitir); if (!iptal && calisiyor) is(); }, SIR_SURE.basili);   // basılı tutma test kipinde de gerçek süre (yoksa her dokunuş basılı sayılır)
  }
  const sirBasla = (): boolean => { if (sirMesgul || !(asama === 'bekleme' || asama === 'doldu')) return false; sirMesgul = true; return true; };
  const sirBitti = () => { sirMesgul = false; };
  function esyaSirri(ad: EsyaAdi, an: number) {
    if (ad === 'lamba' && ardisik(dokunuslar.lamba, an, 2, SIR_SURE.ikili)) void lambaGece();
    else if (ad === 'saat' && ardisik(dokunuslar.saat, an, 4, SIR_SURE.dortlu)) void saatRitim();
    else if (ad === 'pencere' && ardisik(dokunuslar.pencere, an, 3, SIR_SURE.uclu)) void pencereKus();
  }
  /** hastanın mutlu el sallaması (var olan mutlu kareleri) */
  const elSalla = (x: Hasta, ms = 900) => { if (x.mesgul) return; tepki(x, KLINIK.hasta[x.ad].mutlu[1], ms); hop(x.y.kutu, 28, 360); };
  async function kinoDans() {
    if (!sirBasla()) return; sirBulundu('kino-dans');
    soyle('kl-sir-kino');
    for (let i = 0; i < 6; i++) { kinoyaTepki(i % 2 ? KLINIK.kino.goster : KLINIK.kino.sevin, 300, 26); kinoY.kutu.animate([{ rotate: '0deg' }, { rotate: (i % 2 ? -8 : 8) + 'deg' }, { rotate: '0deg' }], { duration: sure(300) }); ses('e-cin', 0.4, 1 + i * 0.1); await bekle(300); }
    const k = { x: KINO_KUTU.sol + KINO_KUTU.g / 2, y: KINO_KUTU.ust + 60 };
    yildizlar.sac(yildizHavuzu, k, 12, 260, 60);
    sirBitti();
  }
  async function kapiTik() {
    if (!sirBasla()) return; sirBulundu('kapi-tik');
    ses('kl-tiktik', 0.9);
    await bekle(500);
    kapi.classList.add('kl-acik'); ses('kl-kapi', 0.5);
    kinoyaTepki(KLINIK.kino.goster, 1600, 20);
    soyle('kl-sir-kapi');
    await bekle(1300);
    kapi.classList.remove('kl-acik'); ses('kl-kapan', 0.5);
    sirBitti();
  }
  async function haliDaire() {
    if (!sirBasla()) return; sirBulundu('hali-daire');
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      setTimeout(() => parilti({ x: HALI.x + Math.cos(a) * HALI.rx * 0.8, y: HALI.y + Math.sin(a) * HALI.ry * 0.8 }, 160), sure(i * 70));
    }
    const siradaki = [...hastalar.values()].sort((a, b) => Math.atan2(a.yer.ayak.y - HALI.y, a.yer.ayak.x - HALI.x) - Math.atan2(b.yer.ayak.y - HALI.y, b.yer.ayak.x - HALI.x));
    for (const [i, x] of siradaki.entries()) setTimeout(() => { hop(x.y.kutu, 30, 340); ses('e-cin', 0.4, 1 + i * 0.12); }, sure(300 + i * 140));
    await bekle(300 + siradaki.length * 140 + 400);
    sirBitti();
  }
  function cikartmaSirri(v: VakaAdi) {
    const x = hastalar.get(VAKA_HASTASI[v]); if (!x || !sirBasla()) return;
    sirBulundu('cikartma-bas');
    elSalla(x, 1200); ses(DERT_SESI[v], 0.6, 1.15); ses('e-hihi', 0.6);
    parilti(govde(x), 260);
    setTimeout(sirBitti, sure(1200));
  }
  async function ola() {
    if (!sirBasla()) return; sirBulundu('ola');
    soyle('kl-sir-ola');
    const sirali = [...hastalar.values()].sort((a, b) => a.yer.ayak.x - b.yer.ayak.x);
    for (const [i, x] of sirali.entries()) { elSalla(x, 700); ses('e-cin', 0.45, 0.9 + i * 0.1); await bekle(170); }
    kinoyaTepki(KLINIK.kino.sevin, 1200, 26);
    await bekle(500);
    sirBitti();
  }
  async function lambaGece() {
    if (!sirBasla()) return; sirBulundu('lamba-gece');
    const gece = el('div', 'vk-katman kl-gece'); koy(gece, { sol: -tasma.yan, ust: -tasma.dik, g: SAHNE.g + 2 * tasma.yan, y: SAHNE.y + 2 * tasma.dik }); oda.append(gece);
    await gece.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(500), fill: 'forwards' }).finished.catch(() => undefined);
    for (let i = 0; i < 14; i++) setTimeout(() => parilti({ x: 200 + Math.random() * 1650, y: 40 + Math.random() * 520 }, 90 + Math.random() * 80), sure(i * 110));
    const l = esyalar.get('lamba'); if (l) gosteriBaslat(l);
    await bekle(1700);
    soyle('kl-sir-gece');
    await gece.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(700), fill: 'forwards' }).finished.catch(() => undefined);
    gece.remove();
    for (const x of hastalar.values()) hop(x.y.kutu, 16, 260);
    sirBitti();
  }
  async function saatRitim() {
    if (!sirBasla()) return; sirBulundu('saat-ritim');
    const s2 = esyalar.get('saat');
    for (let i = 0; i < 6; i++) {
      if (s2) gosteriBaslat(s2, true);
      ses('es-saat', 0.5, 1 + (i % 2) * 0.15);
      for (const x of hastalar.values()) if (!x.mesgul) x.y.kutu.animate([{ rotate: '0deg' }, { rotate: (i % 2 ? -6 : 6) + 'deg' }, { rotate: '0deg' }], { duration: sure(380), easing: 'ease-in-out' });
      await bekle(400);
    }
    sirBitti();
  }
  async function pencereKus() {
    if (!sirBasla()) return; sirBulundu('pencere-kus');
    const pe = esyalar.get('pencere'); if (pe) gosteriBaslat(pe);
    await bekle(800);
    const polly = hastalar.get('polly');
    if (polly) { elSalla(polly, 900); ses('k-kabar', 0.6, 1.3); }
    await bekle(700);
    sirBitti();
  }
  async function balonUcur(x: { ad: EsyaAdi; y: { kutu: HTMLDivElement } }) {
    if (!sirBasla()) return; sirBulundu('balon-ucur');
    const k = ESYA[x.ad].kutu;
    ses('es-balon', 0.8);
    await x.y.kutu.animate([{ translate: '0 0' }, { translate: `30px ${-(k.ust + k.y + 60 + tasma.dik)}px` }], { duration: sure(1400), easing: 'ease-in', fill: 'forwards' }).finished.catch(() => undefined);
    await bekle(500);
    await x.y.kutu.animate([{ translate: `-20px ${SAHNE.y + tasma.dik - k.ust}px` }, { translate: '0 -20px', offset: 0.85 }, { translate: '0 0' }], { duration: sure(1500), easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.catch(() => undefined);
    x.y.kutu.getAnimations().forEach(a => a.cancel());
    ses('e-cin', 0.5);
    sirBitti();
  }
  function kayanYildiz() {
    if (!sirBasla()) return; sirBulundu('kayan-yildiz');
    const r = resim(ORTAK.yildiz, 'vk-katman kl-ucan'); ortala(r, { x: 0, y: 0 }, 110, 110); etkiKati.append(r);
    const y0 = 60 + Math.random() * 80;
    ses('e-vuu', 0.5, 1.3);
    void r.animate([{ transform: `translate(${-tasma.yan - 120}px, ${y0}px) rotate(0deg)` }, { transform: `translate(${SAHNE.g + tasma.yan + 120}px, ${y0 + 160}px) rotate(540deg)` }], { duration: sure(1600), easing: 'ease-in-out' }).finished.then(() => r.remove(), () => r.remove());
    for (let i = 1; i <= 8; i++) setTimeout(() => parilti({ x: (SAHNE.g * i) / 9, y: y0 + (160 * i) / 9 }, 90), sure(i * 170));
    setTimeout(() => soyle('kl-sir-yildiz'), sure(600));
    setTimeout(sirBitti, sure(1700));
  }

  // ——————————————————————————— dünkü arkadaşın teşekkür hediyesi (gun.ts): açılışta bir kez, sıradakileri göstermeden önce
  async function hediyeGetir() {
    const v = hediye; hediye = null;
    if (!v || !calisiyor) return;
    const x = hastalar.get(VAKA_HASTASI[v]); if (!x) return;
    kok.dataset.hediye = v;
    elSalla(x, 1400);
    soyle('kl-hediye');
    kinoyaTepki(KLINIK.kino.sevin, 2000, 22);
    // hediye kutusu (çizimi varsa): hastanın önüne iner, sallanır, açılır; yıldız kutudan çıkıp yuvasına uçar
    if (!cozulmus.has(HEDIYE_KARELERI[0])) { await bekle(900); await yildizUcur(x, yildiziKaydet()); return; }
    // kutu hastanın önünde, yerde (minderin önü, odanın ortasına doğru); iri ki çocuk görsün
    const k = yigin(HEDIYE_KARELERI, 'vk-katman kl-hediye'), BOY = 320;
    const yer = { x: x.yer.ayak.x + (x.yer.ayak.x < SAHNE.g / 2 ? 200 : -200), y: Math.min(SAHNE.y - BOY * 0.42, x.yer.ayak.y + 40) };
    ortala(k.kutu, yer, BOY, BOY); etkiKati.append(k.kutu);
    await k.kutu.animate([{ transform: 'translateY(-260px) scale(.6)', opacity: 0 }, { transform: 'translateY(12px) scale(1.05)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: sure(600), easing: 'cubic-bezier(.2,.8,.3,1.1)' }).finished.catch(() => undefined);
    ses('e-pat', 0.6);
    await bekle(400);
    k.goster(HEDIYE_KARELERI[1]); ses('e-cit', 0.6, 1.2);
    await k.kutu.animate([{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: sure(420), iterations: 2 }).finished.catch(() => undefined);
    k.goster(HEDIYE_KARELERI[2]); ses('e-cin', 0.8, 1.1); parilti({ x: yer.x, y: yer.y - 60 }, 260);
    await bekle(350);
    await yildizUcur(x, yildiziKaydet(), { x: yer.x - BOY * 0.1, y: yer.y - BOY * 0.25 });
    await k.kutu.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.8)' }], { duration: sure(400), fill: 'forwards' }).finished.catch(() => undefined);
    k.kutu.remove();
  }

  // ——————————————————————————— içeri: hasta kalkar, kapıya yürür, kapıdan geçer; vaka başlar
  /** sagaBakar: kareler sağa bakıyor (kapıya yürüyüş); değilse sola (mutlu dönüş). Öbür yöne yürürken aynalanır. */
  const tersMi = (a: Koltuk, b: Koltuk, sagaBakar: boolean) => Math.abs(b.ayak.x - a.ayak.x) > 20 && (b.ayak.x > a.ayak.x) !== sagaBakar;
  function gelisKareleri(c: ReturnType<typeof vakaKareleri>, yer: Koltuk) {
    const sola = tersMi(yer, ESIK, true);
    const ters = sola ? tersKareler(c.yuru) : [];
    const adim = adimlar(ters.length === c.yuru.length ? ters : c.yuru);
    return [...new Set([c.sec, ...c.kalk.map(k => kalkisKaresi(k, sola).ad), ...adim])];
  }
  /** kapıda belirdiği ilk kare: yürüyeceği yöne bakan ayrı çizimi varsa o */
  const kapidakiKare = (h: HastaAdi, kare: string) => (tersMi(ESIK, KOLT[h], false) && tersKareler([kare])[0]) || kare;
  async function yuru(x: Hasta, a: Koltuk, b: Koltuk, kareler: readonly string[], sagaBakar: boolean) {
    const ms = sure(yuruSuresi(a.ayak, b.ayak)), t0 = performance.now();
    const ters = tersMi(a, b, sagaBakar), ayri = ters ? tersKareler(kareler) : [];
    const yon = ayri.length === kareler.length ? ayri : kareler;
    const dizi = adimlar(yon);
    x.ayna = ters && yon === kareler;
    let once = 0;
    await new Promise<void>(bitti => {
      const adim = (an: number) => {
        if (!calisiyor) { bitti(); return; }
        const t = an - t0;
        yerlestir(x, yuruNoktasi(a, b, t / ms));
        x.kutu.style.zIndex = '2000';
        x.y.goster(dizi[adimKaresi(Math.min(t, ms - 0.01), dizi.length)]);
        if (adimAtildi(once, t, dizi.length)) ses('kl-ayak', 0.55, 0.9 + Math.random() * 0.25);
        once = t;
        if (t >= ms) { bitti(); return; }
        requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    });
    x.ayna = false;
    yerlestir(x, b);
  }
  async function kalkOtur(x: Hasta, kareler: readonly string[]) {
    for (const k of kareler) {
      const { ad, ayna } = kalkisKaresi(k, tersMi(x.yer, ESIK, true));
      if (ayna !== x.ayna) { x.ayna = ayna; yerlestir(x, x.yer); }
      x.y.goster(ad);
      await bekle(SURE.kalk);
    }
  }
  /** bu oturumda kaçıncı kontrol (kontrol sözleri sırayla döner) */
  let kontrolSayaci = 0;
  async function cagir(x: Hasta, d: HastaDurumu, kontrol = false) {
    asamaGec('cagri');
    x.mesgul = true;
    const v = kontrol && kontrolHastasiMi(x.ad) ? KONTROL_VAKASI[x.ad] : simdiki(x.ad), c = vakaKareleri(v);
    // İlk boyamadan hemen sonra dokunulursa bu hastanın yönü ve kalkışı öncelikli.
    const hazirAdimlar = yerindeMi(v) ? null : x.y.oncele(gelisKareleri(c, x.yer));
    const modul = modulAl(v);   // hasta yürürken oyunu gelir
    if (yerindeMi(v)) {
      ses(DERT_SESI[v]); x.y.goster(oyunMolasiMi(v) ? c.mutlu[0] : c.sec); hop(x.y.kutu, 32, 330);
      if (v === 'polly-ses') soyle(d === 'iyi' ? 'kl-yine' : gelSozu(x.ad));
      kinoyaTepki(KLINIK.kino.sevin, 900, 16);
      await bekle(380);
      if (!(await modul)) { gelemedi(x); return; }
      if (calisiyor) vakayiBaslat(v);
      return;
    }
    ses('kl-zil');
    x.y.goster(c.sec); pop(x.y.kutu, 260);
    kinoyaTepki(KLINIK.kino.goster, 2200, 22);
    soyle(kontrol ? (kontrolSayaci % 2 ? 'kl-kontrol-2' : 'kl-kontrol') : d === 'iyi' ? 'kl-yine' : gelSozu(x.ad));
    await Promise.all([bekle(380), Promise.race([hazirAdimlar, bekle(3000)])]);
    if (!calisiyor) return;
    // önceden hazırlanmamış vaka hasta yürürken hazırlanır: kapıdan geçince beklenmez
    if (v !== onyuklenen && !TEST_MODU) { onyuklenen = v; hazirlik = modul.then(m => m?.onYukle?.(yas)).catch(() => undefined); }
    kapi.classList.add('kl-acik'); ses('kl-kapi');
    await kalkOtur(x, c.kalk);
    await yuru(x, x.yer, ESIK, c.yuru, true);
    // kapıdan geçiş: küçülerek içeri girer
    await x.kutu.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -26px' }], { duration: sure(300), easing: 'ease-in', fill: 'forwards' }).finished.catch(() => undefined);
    if (!(await modul)) { gelemedi(x); return; }
    // Çok erken dokunuldu ve vaka daha hazır değilse canlı oda beklenir; boş kapı ışığında beklenmez.
    // Yalnız vakanın ilk sahnesi beklenir, kalanı oynarken arkada gelir (vaka-kit/onyukle.ts).
    if (!TEST_MODU && v === onyuklenen) await Promise.race([hazirlik, ilkOnyukleme(), bekle(4000)]);
    if (!calisiyor) return;
    vakayiBaslat(v, kontrol);
  }
  /** oyunu açılamayan hasta yerine döner; çocuk yeniden dokunabilir */
  function gelemedi(x: Hasta) {
    if (!calisiyor) return;
    x.kutu.getAnimations().forEach(a => a.cancel()); kapi.classList.remove('kl-acik');
    yerlestir(x, x.yer); x.mesgul = false; asamaGec('bekleme');
  }
  /** ölçüm: vakanın kendi bitince'si gibi (vaka sonu kutlamasından sonra odaya dönüş) */
  let vakaBitince: (() => void) | null = null;
  // Çocuk son pozu görür görmez geri dönebilir. Kaydı o anda tamamla,
  // kapıdan dönüşte yalnız kazanılmış çıkartmayı ve yıldızı oynat.
  function sonucuKaydet(v: VakaAdi, kontrol: boolean) {
    const h = VAKA_HASTASI[v];
    const ilkKez = !kontrol && !kayit.iyilesen.includes(v);
    const dolmadan = panoDolu(acik, kayit.iyilesen);
    const levhaOnce = aktifLevha();
    if (kontrol && kontrolHastasiMi(h)) {
      kontrolKaydi = kontrolYapildi(kontrolKaydi, h, bugun); kontrolKaydet(kontrolKaydi);
      karne = kontrolDamgasi(karne, h);
    } else {
      kayit = iyilestir(kayit, v); kaydet(kayit);
      gunKaydi = bugunIyilesti(gunKaydi, v); gunKaydet(gunKaydi);
      kontrolKaydi = iyilesmeleriYaz(kontrolKaydi, kayit.iyilesen, bugun); kontrolKaydet(kontrolKaydi);
    }
    karne = vakaSonu(karne, true); karneKaydet();
    return { ilkKez, dolmadan, levhaOnce, yildizHedefi: yildiziKaydet() };
  }
  let sonuc: ReturnType<typeof sonucuKaydet> | null = null;
  let kapanisIptal: (() => void) | null = null;
  function vakayiBaslat(v: VakaAdi, kontrol = false) {
    gunlukYaz('vaka başla ' + v + (kontrol ? ' (kontrol)' : ''));
    veliKapat?.(); veliKapat = null;
    ortamDur?.(); ortamDur = null;
    aktif = v; kontrolAktif = kontrol;
    const tur = ++vakaTuru;
    asama = 'vaka';
    kok.dataset.klinik = 'vaka';
    const bitince = (son?: string, sonra?: string) => {
      if (aktif !== v || tur !== vakaTuru || sonuc) return;
      gunlukYaz('vaka bitti ' + v);
      sonuc = sonucuKaydet(v, kontrol);
      const geriDon = () => { if (aktif === v && tur === vakaTuru) void don(); };
      if (!son) { void bekle(SURE.donus).then(geriDon); return; }

      // Tek dönüş hakkı. Son kayıt başlayana kadar kapı geçişine de pay bırak.
      const iptal = new AbortController();
      const sinir = setTimeout(geriDon, 4500);
      const basladi = () => clearTimeout(sinir);
      const atla = (e: PointerEvent) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        geriDon();
      };
      kok.addEventListener('pointerdown', atla, { capture: true, signal: iptal.signal });
      kapanisIptal = () => { iptal.abort(); clearTimeout(sinir); sus(); };
      const dinlet = async () => {
        if (sonra) await sesler?.konus(son);
        if (!iptal.signal.aborted) await sesler?.konus(sonra ?? son, basladi);
      };
      // Sessiz oyunda da son pozu göster. Kayıt uzunsa gerçek bitişi bekle.
      void Promise.all([bekle(SURE.donus), dinlet().catch(() => undefined)]).then(geriDon);
    };
    vakaBitince = () => { kok.dataset.asama = 'son'; bitince(); };
    moduller.get(v)!.baslat(kok, yas, {
      bitince,
      ...(['mila-polen', 'bulut-bal', 'lokum-usume'].includes(v) ? { sozluBitir: bitince } : {}),
      ...(kontrol ? { kontrol: true } : {}),
    });
    // kapıdan geçiş: oda vakanın üstünde kalır, kamera açık kapının içine dalar; vaka çizimleri çözülünce oda kapının ışığında söner
    // (boş zemin ya da düz perde yok: çocuk hep odayı, kapıyı ve sonra doğrudan sahneyi görür)
    sahne.classList.add('kl-ortu');
    kok.append(sahne);
    // dalışın sesi: kapıdan içeri yumuşak bir "vuu" (önceden 2 sn sessizdi)
    ses('e-vuu', 0.5, 0.85);
    const mola = yerindeMi(v), oturus = KOLT[VAKA_HASTASI[v]].ayak;
    const yakinlik = mola ? 2.2 : KAPIDAN_DALIS;
    oda.style.transformOrigin = mola ? oturus.x + 'px ' + (oturus.y - 155) + 'px' : KAPI_ODAGI;
    const dal = oda.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + yakinlik + ')' }],
      { duration: sure(700), easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'forwards' });
    const isik = kapiIsigi.animate([{ opacity: 0 }, { opacity: mola ? 0 : 1 }], { duration: sure(700), easing: 'ease-in', fill: 'forwards' });
    // vaka yüklenirken kamera durmaz: ışığın içinde yavaşça ilerlemeye devam eder
    let suzul: Animation | null = null;
    void dal.finished.then(() => { if (tur === vakaTuru && sahne.isConnected) suzul = oda.animate([{ transform: `scale(${yakinlik})` }, { transform: `scale(${yakinlik * 1.25})` }], { duration: 5000, easing: 'ease-out', fill: 'forwards' }); }, () => undefined);
    const t0 = performance.now();
    const izle = () => {
      if (tur !== vakaTuru) return;
      const d = kok.dataset.durum, t = performance.now() - t0;
      if (!((d === 'hazir' || d === 'eksik') && t >= sure(700)) && t <= 15000) { requestAnimationFrame(izle); return; }
      ses('e-cin', 0.35, 1.2);   // ışıktan vakaya açılış
      void sahne.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(260), easing: 'ease-out', fill: 'forwards' }).finished.catch(() => undefined).then(() => {
        sahne.getAnimations().forEach(a => a.cancel()); dal.cancel(); isik.cancel(); suzul?.cancel();
        sahne.classList.remove('kl-ortu');
        if (tur === vakaTuru) sahne.remove();
        kapi.classList.remove('kl-acik');
      });
    };
    requestAnimationFrame(izle);
  }
  // vaka sırasında geri: ana menüye değil bekleme odasına (vakanın kendi dinleyicisinden önce yakalanır)
  kok.addEventListener('click', e => {
    if (!(e.target as Element).closest('.vk-geri')) return;
    if (aktif) {
      e.stopImmediatePropagation(); e.preventDefault();
      void don();
      return;
    }
    if (asama === 'donus' || asama === 'cagri' || kok.dataset.klinik === 'vaka') {
      e.stopImmediatePropagation(); e.preventDefault();
    }
  }, { capture: true });
  // Android geri tuşu ekrandaki geri düğmesiyle aynı işi yapar: vakadan bekleme odasına.
  geriDinle(() => {
    if (!calisiyor) return false;
    if (aktif) { void don(); return true; }
    return asama === 'donus' || asama === 'cagri' || kok.dataset.klinik === 'vaka';
  });

  // ——————————————————————————— dışarı: iyileşen hasta mutlu çıkar, yerine oturur, çıkartması panoya uçar
  async function don() {
    const v = aktif;
    if (!v) return;
    const tamam = sonuc;
    sonuc = null; vakaBitince = null; if (tamam) tekrar = null;
    const mola = yerindeMi(v);
    const h = VAKA_HASTASI[v];
    const kontrol = kontrolAktif;
    aktif = null; vakaTuru++; kontrolAktif = false;
    kapanisIptal?.(); kapanisIptal = null;
    asama = 'donus';
    for (const a of [...sahne.getAnimations(), ...oda.getAnimations(), ...kapiIsigi.getAnimations()]) a.cancel();
    // dönüş: oda kapının ışığından açılır (kamera kapıdan geri çekilir); vaka altında kalır, düz perde yok
    sahne.classList.add('kl-ortu');
    if (mola && tamam) {
      // minderinde iyileşen hasta: yeni oturma düzeni vaka daha üstteyken kurulur; kamera onun yeni yerinden açılır, hasta kaybolup gelmez
      siraGoster();
      const x = hastalar.get(h)!, yer = KOLT[h];
      yerlestir(x, yer); x.y.goster(vakaKareleri(v).mutlu[0]);
      oda.style.transformOrigin = yer.ayak.x + 'px ' + (yer.ayak.y - 155) + 'px';
    }
    oda.style.transform = `scale(${mola ? 2.2 : KAPIDAN_DALIS})`; kapiIsigi.style.opacity = mola ? '0' : '1'; kapi.classList.toggle('kl-acik', !mola);
    kok.append(sahne);
    await sahne.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(240), easing: 'ease-in' }).finished.catch(() => undefined);
    sus();
    const x = hastalar.get(h)!, c = vakaKareleri(v);
    // bekleme odası geri gelir (çizimler hâlâ çözülü; kare döngüsü yeniden başlar)
    sahne.classList.remove('kl-ortu');
    kok.replaceChildren(geri, buyukler, sahne, perde);
    const donus = oda.animate([{ transform: `scale(${mola ? 2.2 : KAPIDAN_DALIS})` }, { transform: 'scale(1)' }], { duration: sure(700), easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.catch(() => undefined);
    if (mola) void donus.then(() => { if (!aktif && asama !== 'serbest') oda.style.transformOrigin = KAPI_ODAGI; });
    else void kapiIsigi.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(700), easing: 'ease-out' }).finished.catch(() => undefined);
    oda.style.transform = ''; kapiIsigi.style.opacity = '';
    kok.dataset.oyun = 'klinik'; delete kok.dataset.klinik; delete kok.dataset.eksik; kok.dataset.durum = 'hazir';
    cevirUyarisi(kok);
    boyutla();
    x.y.daralt(tamam ? [...yuruyus(c.cik), ...c.mutlu] : c.bekle);
    asamaGec('donus');
    if (tamam?.ilkKez) cikartmalar.get(v)!.classList.remove('kl-asili');
    x.kutu.getAnimations().forEach(a => a.cancel());
    dongu();
    if (!tamam) {
      karne = vakaSonu(karne, false); karneKaydet();
      // vaka yarıda bırakıldı: hasta yerinde, derdiyle bekliyor
      yerlestir(x, KOLT[h]);
      kapi.classList.remove('kl-acik');
      x.mesgul = false;
      // Oda hâlâ yaklaşmışken yeni hedefler gerçek konumlarında değildir.
      // Seçimi kameranın son karesinde aç, başka bir vakaya dokunulmasın.
      await donus;
      if (!calisiyor || !sahne.isConnected) return;
      asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme');
      return;
    }
    const { ilkKez, dolmadan, levhaOnce, yildizHedefi } = tamam;
    yerlestir(x, mola ? KOLT[h] : ESIK);
    if (!mola) x.kutu.style.opacity = '0';
    await bekle(sure(250));
    // sesi gelen Polly kısık "fıss" ile değil, ötüşüyle döner
    ses(v === 'polly-ses' ? 'kl-kus' : mola ? DERT_SESI[v] : 'kl-kapi');
    x.y.goster(mola ? c.mutlu[0] : kapidakiKare(h, c.cik[0]));
    if (!mola) await x.kutu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(240), fill: 'forwards' }).finished.catch(() => undefined);
    x.kutu.style.opacity = ''; x.kutu.getAnimations().forEach(a => a.cancel());
    kinoyaTepki(KLINIK.kino.sevin, 2600, 24);
    soyle(kontrol ? (kontrolSayaci % 2 ? 'kl-kontrol-bitti-2' : 'kl-kontrol-bitti') : mola || v === 'mila' || v === 'pamuk-kontrol' || v === 'bulut-bocek' ? 'kl-iyilesti-3' : iyilestiSozu(kayit.iyilesen.length - 1)); muzikCal('dr-iyilesti');
    if (kontrol) kontrolSayaci++;
    // çıkartma hasta yerine yürürken gelir (ilk 15 dk ölçümü, 26 Kasım: yürüyüşten sonra art arda geliyordu, dönüş 1,5 sn uzuyordu)
    const kontrolTesekkuru = kontrol && kontrolHastasiMi(h);
    const cikartmaGelisi = kontrolTesekkuru ? Promise.resolve() : cikartmaUcur(x, v, ilkKez);
    if (mola) hop(x.y.kutu, 32, 360);
    else {
      await yuru(x, ESIK, KOLT[h], c.cik, false);
      kapi.classList.remove('kl-acik'); ses('kl-kapan', 0.6);
      // kalkış kareleri hastanın dertli hâlidir (Mila iyileşip dönünce yeniden boyalı görünüyordu): iyileşen hasta gülen hâliyle oturur
      await kalkOtur(x, [kapidakiKare(h, c.cik[0]), c.mutlu[0]]);
    }
    ses('kl-otur', 0.8);
    x.mesgul = false;
    yerlestir(x, KOLT[h]);
    if (kontrolTesekkuru) {
      // kontrolün teşekkürü: hasta kendi sesiyle teşekkür eder, üstünde parıltı; sonra yıldız (çıkartma zaten panoda)
      await bekle(sure(300));
      tepki(x, c.mutlu[0], 1400); hop(x.y.kutu, 20, 320);
      parilti(govde(x), 260); ses('e-cin', 0.6, 1.2);
      soyle(tesekkurSesi(h));
      await bekle(sure(1600));
    } else await cikartmaGelisi;
    if (!calisiyor) return;
    // her biten vaka (yeniden oynanan da) bir yıldız: hastadan sıradaki eşyanın yıldız yuvasına uçar; eşik dolunca eşya gelir
    await yildizUcur(x, yildizHedefi);
    if (!calisiyor) return;
    // ilk pano ilk kez doldu ve görünen vakaların hepsi iyileşti: oyunun en büyük anı (Altın Doktor rozeti onun içinde gösterilir). Vakaların
    // çizimi eksikken pano daha az vakayla dolarsa (geliştirme sürümü) eski kısa kutlama.
    const buyuk = ilkKez && !dolmadan && panoDolu(acik, kayit.iyilesen) && altinDoktor();
    // yeni eşya ve yeni rozet iç içe (ilk 15 dk ölçümü: art arda 13 sn'lik ödül zinciri): rozet, eşyanın gelişi başladıktan 1,4 sn sonra
    // uçar; konuşma çakışmaz (rozet, Kino konuşuyorsa susar)
    const esyaGelisi = esyaGelisleri();
    await Promise.race([esyaGelisi, bekle(1400)]);
    if (!calisiyor) return;
    await Promise.all([esyaGelisi, rozetKontrol(buyuk ? ['on-hasta'] : [])]);
    if (!calisiyor) return;
    if (buyuk) await buyukAn();
    else if (ilkKez && !dolmadan && panoDolu(acik, kayit.iyilesen)) await kutla();
    else if (ilkKez && ikinciDalgaMi(v) && levha2Dolu(acik, kayit.iyilesen)) await kutla(2);
    if (!calisiyor) return;
    // ilk pano doldu: ikinci levha gelir, yeni dertler sıraya girer (büyük anda zaten geldi)
    acikYenile();
    if (levhaOnce === 1 && aktifLevha() === 2 && !buyuk) await levhaGelsin();
    asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme');
    sirayiOner();
  }
  /** oda boştayken sıradaki vakanın çizimleri ve sesleri önceden hazırlanır (vaka-kit/onyukle.ts): çağrıda vaka beklemeden açılır.
   *  En çok bir vaka önyüklü (bellek); aynı vaka yeniden yüklenmez. */
  let onyuklenen: VakaAdi | null = null;
  /** önyüklenen vakanın bitişi */
  let hazirlik: Promise<unknown> = Promise.resolve();
  function siradakiniOnyukle() {
    if (!calisiyor || (asama !== 'bekleme' && asama !== 'doldu')) return;
    const v = siraAl()[0];
    if (!v || v === onyuklenen) return;
    onyuklenen = v;
    const birak = () => { if (onyuklenen === v) onyuklenen = null; };
    const is = modulAl(v).then(m => {
      // modül gelirken başka hasta çağrıldıysa onun açılışıyla yarışma
      if (!m?.onYukle || (asama !== 'bekleme' && asama !== 'doldu')) { birak(); return undefined; }
      gunlukYaz('önyükle ' + v);
      return m.onYukle(yas).then(() => gunlukYaz('önyüklendi ' + v), birak);
    });
    hazirlik = is;
    void is.then(oburleriniGetir);
  }
  /** ilk vaka hazırlandıktan sonra öbür vakaların, karnenin ve dev çantanın dosyaları tek tek gelir */
  let oburleriGeliyor = false;
  async function oburleriniGetir() {
    if (oburleriGeliyor) return;
    oburleriGeliyor = true;
    for (const v of [...siraAl(), ...hazirVakalar]) { if (!calisiyor) return; if (moduller.has(v)) continue; await modulAl(v); await bekle(200); }
    if (calisiyor && karneAl) await karneAl();
    if (calisiyor && serbestAl) await serbestAl();
  }
  /** oda hazır: Kino sıradakini adıyla söyler, o hasta zıplar (vakadan dönüşte; arada sessiz bekleme olmasın) */
  /** sırada kimse yok ve kontrolü gelen de yok mu (bugünlük herkes iyileşti) */
  const bugunlukBitti = () => siraAl().length === 0 && !GORUNEN_HASTALAR.some(h => kontrolGelir(h));
  /** bugünlük herkes iyileştiyse Kino dev çantayı önerir (serbest muayene): "sıradaki parlıyor" yanlış olurdu (üç günlük ölçüm) */
  function cantayiOner(): boolean {
    if (!cantaY || cantaDugmesi.hidden) return false;
    kinoyaTepki(KLINIK.kino.goster, 1600, 18); hop(cantaY.kutu, 26, 340); parilti({ x: CANTA_ODA.kutu.sol + CANTA_ODA.kutu.g / 2, y: CANTA_ODA.kutu.ust + CANTA_ODA.kutu.y / 2 }, 240);
    if (!konusuyor()) soyle('kl-canta');
    return true;
  }
  function sirayiOner() {
    if (!calisiyor || asama !== 'bekleme') return;
    if (bugunlukBitti()) { odaIpucuAni = performance.now(); cantayiOner(); return; }
    const s = siraAl(), h = s.length ? VAKA_HASTASI[s[0]] : null;
    if (!h || !hastalar.has(h)) return;
    odaIpucuAni = performance.now();
    siradakileriGoster(); kinoyaTepki(KLINIK.kino.goster, 1600, 18);
    soyle(TEK_IS && s.length > 1 ? 'kl-sec-2' : siraSozu(h));
    siradakiniOnyukle();
  }
  async function levhaGelsin(soz: 'kl-pano-2' | 'kl-pano-yeni' = 'kl-pano-2') {
    if (!pano2) return;
    getir(KLINIK.pano2, pano2);
    for (const r of cikartmalar.values()) r.classList.remove('kl-asili');
    pano2.classList.add('kl-gorunur');
    ses('e-vuu', 0.5, 1.2);
    await pano2.animate([{ transform: 'translateY(-220px) rotate(-4deg)', opacity: 0 }, { transform: 'translateY(14px) rotate(1deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }],
      { duration: sure(700), easing: 'cubic-bezier(.2,.8,.3,1.1)' }).finished.catch(() => undefined);
    parilti({ x: PANO.sol + PANO.g / 2, y: PANO.ust + PANO.y / 2 }, 380);
    yildizlar.sac(yildizHavuzu, { x: PANO.sol + PANO.g / 2, y: PANO.ust + PANO.y / 2 }, 12, 300, 70);
    ses('kl-pano'); kinoyaTepki(KLINIK.kino.sevin, 2000, 26);
    if (!konusuyor()) soyle(soz);
    await bekle(1200);
    siradakileriGoster();
  }

  // ——————————————————————————— büyüyen oda: yıldız ve yeni eşya
  const sahnede = (e: Element): Nokta => { const r = e.getBoundingClientRect(), s = sahne.getBoundingClientRect(); return { x: (r.left + r.width / 2 - s.left) / S, y: (r.top + r.height / 2 - s.top) / S }; };
  const esyaOrtasi = (a: EsyaAdi): Nokta => { const k = ESYA[a].kutu; return { x: k.sol + k.g / 2, y: k.ust + k.y / 2 }; };
  function yildiziKaydet() {
    const s = siradaki(buyume.yildiz, hazir);
    buyume = yildizEkle(buyume); buyumeKaydet(buyume);
    return s;
  }
  async function yildizUcur(x: Hasta, s: ReturnType<typeof siradaki>, cikis?: Nokta) {
    if (!s) { esyalariGoster(yeniGelenler(kazanilan(), buyume.gorulen)); return; }
    const yuva = yildizSirasi.children[s.eldeki] as HTMLElement | undefined;
    const hedef = yuva && !yildizSirasi.hidden ? sahnede(yuva) : esyaOrtasi(s.ad), bas = cikis ?? govde(x);
    const r = resim(ORTAK.yildiz, 'vk-katman kl-ucan'); ortala(r, hedef, 64, 64); etkiKati.append(r);
    const dx = bas.x - hedef.x, dy = bas.y - hedef.y;
    ses('e-cin', 0.6, 1.35); hop(x.y.kutu, 18, 280);
    await r.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.4) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${dx}px, ${dy - 90}px) scale(2.2) rotate(90deg)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 160}px) scale(1.6) rotate(240deg)`, opacity: 1, offset: 0.65 },
      { transform: 'translate(0, 0) scale(1) rotate(360deg)', opacity: 1 },
    ], { duration: sure(900), easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => undefined);
    r.remove();
    parilti(hedef, 150); ses('kl-pano', 0.7, 1.2);
    esyalariGoster(yeniGelenler(kazanilan(), buyume.gorulen));
    const dolan = yildizSirasi.children[s.eldeki] as HTMLElement | undefined;
    if (dolan) pop(dolan, 320);
    // eşya gelmediyse Kino bir sonrakini hatırlatır (her seferinde değil)
    if (!yeniGelenler(kazanilan(), buyume.gorulen).length && Math.random() < 0.5 && !konusuyor()) soyle('kl-esya-yildiz');
  }
  /** kazanılmış ama henüz gelişi görülmemiş eşyalar sırayla gelir: gölgeden büyüyerek dolar, yıldız saçar, gösterisini yapar */
  async function esyaGelisleri() {
    for (const a of yeniGelenler(kazanilan(), buyume.gorulen)) {
      const x = esyalar.get(a);
      if (!x || !calisiyor) continue;
      asamaGec('esya');
      const m = esyaOrtasi(a);
      kinoyaTepki(KLINIK.kino.sevin, 2400, 26);
      soyle('kl-esya-geldi'); ses('es-geldi', 0.9); muzikCal('dr-esya');
      await bekle(500);
      x.y.kutu.classList.remove('kl-golge'); x.y.kutu.hidden = false;
      parilti(m, 320);
      await x.y.kutu.animate([{ transform: 'scale(.25)', opacity: 0.3 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.6 }, { transform: 'scale(.97)', offset: 0.82 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: sure(700), easing: 'cubic-bezier(.2,.8,.3,1.2)' }).finished.catch(() => undefined);
      yildizlar.sac(yildizHavuzu, m, 12, 260, 70);
      buyume = gordu(buyume, a); buyumeKaydet(buyume);
      esyalariGoster(yeniGelenler(kazanilan(), buyume.gorulen));
      gosteriBaslat(x);
      await bekle(x.tanim.gosteri.length * x.tanim.ms + 700);
    }
  }

  // ——————————————————————————— serbest muayene: dev çantanın içine dalış; geri düğmesi odaya döndürür
  async function serbestAc() {
    if (!serbestAl) return;
    const modul = serbestAl();
    karne = cantaAcildi(karne); karneKaydet();

    asamaGec('serbest');
    ortamDur?.(); ortamDur = null;
    const tur = ++vakaTuru, k = CANTA_ODA.kutu;
    oda.style.transformOrigin = `${k.sol + k.g / 2}px ${k.ust + k.y / 2}px`;
    kinoyaTepki(KLINIK.kino.sevin, 1400, 22);
    ses('e-vuu', 0.5, 1); hop(cantaY?.kutu, 26, 300);
    const dal = oda.animate([{ transform: 'scale(1)' }, { transform: `scale(${KAPIDAN_DALIS})` }], { duration: sure(700), easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'forwards' });
    await dal.finished.catch(() => undefined);
    const serbestModulu = await modul;
    if (tur !== vakaTuru || !calisiyor) return;
    if (!serbestModulu) { void serbesttenDon(); return; }
    serbestModulu.baslat(kok, { bitince: () => void serbesttenDon() });
    sahne.classList.add('kl-ortu');
    kok.append(sahne);
    const t0 = performance.now();
    const izle = () => {
      if (tur !== vakaTuru) return;
      if (!(kok.dataset.durum === 'hazir' || performance.now() - t0 > 15000)) { requestAnimationFrame(izle); return; }
      ses('e-cin', 0.35, 1.2);
      void sahne.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(180), easing: 'ease-out', fill: 'forwards' }).finished.catch(() => undefined).then(() => {
        sahne.getAnimations().forEach(a => a.cancel()); dal.cancel();
        sahne.classList.remove('kl-ortu');
        if (tur === vakaTuru) sahne.remove();
      });
    };
    requestAnimationFrame(izle);
  }
  async function icineDal<M>(k: Kutu, oge: HTMLElement | undefined, gelen: Promise<M | null>, ac: (modul: M) => void) {
    asamaGec('serbest');
    ortamDur?.(); ortamDur = null;
    const tur = ++vakaTuru;
    oda.style.transformOrigin = `${k.sol + k.g / 2}px ${k.ust + k.y / 2}px`;
    kinoyaTepki(KLINIK.kino.sevin, 1400, 22);
    ses('e-vuu', 0.5, 1); hop(oge, 22, 300);
    const dal = oda.animate([{ transform: 'scale(1)' }, { transform: `scale(${KAPIDAN_DALIS})` }], { duration: sure(700), easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'forwards' });
    await dal.finished.catch(() => undefined);
    const modul = await gelen;
    if (tur !== vakaTuru || !calisiyor) return;
    if (!modul) { void icindenDon(k); return; }
    ac(modul);
    sahne.classList.add('kl-ortu');
    kok.append(sahne);
    const t0 = performance.now();
    const izle = () => {
      if (tur !== vakaTuru) return;
      if (!(kok.dataset.durum === 'hazir' || performance.now() - t0 > 15000)) { requestAnimationFrame(izle); return; }
      ses('e-cin', 0.35, 1.2);
      void sahne.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(180), easing: 'ease-out', fill: 'forwards' }).finished.catch(() => undefined).then(() => {
        sahne.getAnimations().forEach(a => a.cancel()); dal.cancel();
        sahne.classList.remove('kl-ortu');
        if (tur === vakaTuru) sahne.remove();
      });
    };
    requestAnimationFrame(izle);
  }
  async function icindenDon(k: Kutu) {
    // Kitap bant ve damgaları kendi kaydına yazdı. Eski oda kopyası bunları
    // bir sonraki rozet veya çanta açılışında geri almasın.
    try {
      const guncel = localStorage.getItem(KARNE_ANAHTARI);
      if (guncel !== null) karne = karneOku(guncel);
    } catch { /* Özel pencerede odanın oturum kaydını koru. */ }
    const tur = ++vakaTuru;
    for (const a of [...sahne.getAnimations(), ...oda.getAnimations()]) a.cancel();
    oda.style.transformOrigin = `${k.sol + k.g / 2}px ${k.ust + k.y / 2}px`;
    sahne.classList.add('kl-ortu');
    oda.style.transform = `scale(${KAPIDAN_DALIS})`;
    kok.append(sahne);
    await sahne.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(240), easing: 'ease-in' }).finished.catch(() => undefined);
    sus();
    sahne.classList.remove('kl-ortu');
    kok.replaceChildren(geri, buyukler, sahne, perde);
    kok.dataset.oyun = 'klinik'; delete kok.dataset.sayfa; delete kok.dataset.eksik; kok.dataset.durum = 'hazir';
    cevirUyarisi(kok);
    boyutla();
    oda.style.transform = '';
    await oda.animate([{ transform: `scale(${KAPIDAN_DALIS})` }, { transform: 'scale(1)' }], { duration: sure(650), easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.catch(() => undefined);
    if (tur === vakaTuru) oda.style.transformOrigin = KAPI_ODAGI;
    dongu();
    asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme');
  }
  async function serbesttenDon() {
    const tur = ++vakaTuru, k = CANTA_ODA.kutu;
    for (const a of [...sahne.getAnimations(), ...oda.getAnimations()]) a.cancel();
    oda.style.transformOrigin = `${k.sol + k.g / 2}px ${k.ust + k.y / 2}px`;
    sahne.classList.add('kl-ortu');
    oda.style.transform = `scale(${KAPIDAN_DALIS})`;
    kok.append(sahne);
    await sahne.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(240), easing: 'ease-in' }).finished.catch(() => undefined);
    sus();
    sahne.classList.remove('kl-ortu');
    kok.replaceChildren(geri, buyukler, sahne, perde);
    kok.dataset.oyun = 'klinik'; delete kok.dataset.hasta; delete kok.dataset.ufak; delete kok.dataset.eksik; kok.dataset.durum = 'hazir';
    cevirUyarisi(kok);
    boyutla();
    oda.style.transform = '';
    await oda.animate([{ transform: `scale(${KAPIDAN_DALIS})` }, { transform: 'scale(1)' }], { duration: sure(650), easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.catch(() => undefined);
    if (tur === vakaTuru) oda.style.transformOrigin = KAPI_ODAGI;
    dongu();
    asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme');
    void rozetKontrol();
  }
  async function cikartmaUcur(x: Hasta, v: VakaAdi, ilkKez: boolean) {
    const hedef = cikartmalar.get(v)!, bas = govde(x), son_ = yuvaAl(v);
    if (!ilkKez) { pop(hedef, 340); parilti(son_, 220); ses('e-cin', 0.7, 1.1); hop(x.y.kutu, 20); return; }
    // çıkartma önce odanın ortasında iri görünür (çocuk ne kazandığını görsün), sonra panodaki yuvasına uçar
    const IRI = 300, orta = { x: SAHNE.g / 2, y: 470 }, k = IRI / CIKARTMA_BOYU;
    const u = resim(KLINIK.cikartma[v], 'vk-katman kl-ucan'); ortala(u, son_, CIKARTMA_BOYU, CIKARTMA_BOYU); etkiKati.append(u);
    const dx = bas.x - son_.x, dy = bas.y - son_.y, ox = orta.x - son_.x, oy = orta.y - son_.y;
    hop(x.y.kutu, 26, 320);
    ses('e-cin', 0.8);
    await u.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${k * 0.2}) rotate(-30deg)`, opacity: 0 },
      { transform: `translate(${ox}px, ${oy}px) scale(${k * 1.12}) rotate(0deg)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${ox}px, ${oy}px) scale(${k}) rotate(0deg)`, opacity: 1 },
    ], { duration: sure(560), easing: 'cubic-bezier(.2,.8,.3,1.1)', fill: 'forwards' }).finished.catch(() => undefined);
    parilti(orta, 420); yildizlar.sac(yildizHavuzu, orta, 10, 300, 80); ses('e-cin', 0.7, 1.15);
    await u.animate([{ transform: `translate(${ox}px, ${oy}px) scale(${k}) rotate(0deg)` }, { transform: `translate(${ox}px, ${oy}px) scale(${k * 1.06}) rotate(-6deg)`, offset: 0.5 }, { transform: `translate(${ox}px, ${oy}px) scale(${k}) rotate(0deg)` }],
      { duration: sure(620), easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => undefined);
    await u.animate([
      { transform: `translate(${ox}px, ${oy}px) scale(${k}) rotate(0deg)` },
      { transform: `translate(${ox * 0.4}px, ${oy * 0.4 - 120}px) scale(${k * 0.6}) rotate(200deg)`, offset: 0.55 },
      { transform: 'translate(0, 0) scale(1) rotate(360deg)' },
    ], { duration: sure(SURE.cikartma), easing: 'cubic-bezier(.4,0,.4,1)' }).finished.catch(() => undefined);
    u.remove();
    hedef.classList.add('kl-asili');
    pop(hedef, 300);
    ses('kl-pano'); parilti(son_, 260);
    yildizlar.sac(yildizHavuzu, son_, 8, 200, 60);
  }

  // ——————————————————————————— büyük an (veri.ts BUYUK_AN): ilk pano dolunca tek bir ~7 sn'lik yay
  async function buyukAn(zorlaPano = false) {
    const t0 = performance.now();
    const ana = (ms: number) => bekle(Math.max(0, ms - (performance.now() - t0)));
    kok.dataset.buyukAn = 'suruyor';
    const kutlama = kutla(1, 'kl-buyuk');
    await ana(BUYUK_AN.rozet); if (!calisiyor) return;
    await altinRozet(); if (!calisiyor) return;
    await ana(BUYUK_AN.madalya); if (!calisiyor) return;
    await madalyaGelsin(); if (!calisiyor) return;
    await ana(BUYUK_AN.karne); if (!calisiyor) return;
    await karneyeYildiz();
    await kutlama; if (!calisiyor) return;
    await ana(BUYUK_AN.pano); if (!calisiyor) return;
    acikYenile();
    // ikinci pano: ikinci dalganın vakaları açıksa (prova: pano çizimi varsa gösterir)
    if (aktifLevha() === 2 || (zorlaPano && pano2)) await levhaGelsin('kl-pano-yeni');
    kok.dataset.buyukAn = String(Math.round(performance.now() - t0));
  }
  /** "Altın Doktor" rozeti: halkanın ortasında iri belirir, altın yıldızlar saçar, Kino'nun önlüğüne uçar */
  async function altinRozet() {
    const r: Rozet = 'on-hasta';
    if (!gercek(KARNE.rozet[r])) return;
    karne = rozetGoruldu(karne, r); karneKaydet(); kok.dataset.rozet = r;
    const orta = { x: SAHNE.g / 2, y: 520 }, BOY = 380, hedef = { x: KINO_KUTU.sol + ONLUK_ROZETI.u * KINO_KUTU.g, y: KINO_KUTU.ust + ONLUK_ROZETI.v * KINO_KUTU.y };
    const im = resim(KARNE.rozet[r], 'vk-katman kl-ucan'); ortala(im, orta, BOY, BOY); etkiKati.append(im);
    ses('e-cin', 0.9, 1.1); kinoyaTepki(KLINIK.kino.sevin, 2600, 30);
    // söz: kutlamanın sözü bitince (en çok ~0,9 sn bekler)
    const soz = (kalan: number) => { if (!calisiyor) return; if (kalan > 0 && konusuyor()) { setTimeout(() => soz(kalan - 1), sure(150)); return; } soyle('kl-altin'); };
    soz(6);
    await im.animate([{ transform: 'scale(.2) rotate(-60deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(6deg)', opacity: 1, offset: 0.65 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { duration: sure(550), easing: 'cubic-bezier(.2,.8,.3,1.1)' }).finished.catch(() => undefined);
    parilti(orta, 480); yildizlar.sac(yildizHavuzu, orta, 16, 380, 90); ses('e-cin', 0.7, 1.35);
    await bekle(450);
    const k = 70 / BOY;
    await im.animate([{ transform: 'none' }, { transform: `translate(${hedef.x - orta.x}px, ${hedef.y - orta.y}px) scale(${k})` }], { duration: sure(500), easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished.catch(() => undefined);
    im.remove(); onlukGoster(); parilti(hedef, 170); ses('kl-pano', 0.8, 1.3);
  }
  /** kalıcı eşya: madalya panonun köşesine asılır, sallanıp durur */
  async function madalyaGelsin() {
    if (!madalyaAdi) return;
    madalya.src = adres(madalyaAdi) ?? ''; madalya.hidden = false; siraGoster();
    ses('e-cin', 0.6, 1.5);
    await madalya.animate([{ transform: 'translateY(-160px) rotate(-30deg)', opacity: 0 }, { transform: 'translateY(8px) rotate(14deg)', opacity: 1, offset: 0.45 }, { transform: 'rotate(-8deg)', offset: 0.7 }, { transform: 'rotate(4deg)', offset: 0.87 }, { transform: 'none', opacity: 1 }],
      { duration: sure(BUYUK_AN.madalyaSure), easing: 'ease-out' }).finished.catch(() => undefined);
    parilti({ x: MADALYA_KUTU.sol + MADALYA_KUTU.g / 2, y: MADALYA_KUTU.ust + MADALYA_KUTU.y * 0.6 }, 220);
  }
  /** karne: altın yıldız kitaba uçar, kitap zıplar (rozet ve Altın Doktor sayfası karnede) */
  async function karneyeYildiz() {
    if (!karneY) return;
    const orta = { x: SAHNE.g / 2, y: 520 }, kitap = { x: KARNE_ODA_KUTU.sol + KARNE_ODA_KUTU.g / 2, y: KARNE_ODA_KUTU.ust + KARNE_ODA_KUTU.y / 2 };
    const y = resim(ORTAK.yildiz, 'vk-katman kl-ucan'); ortala(y, orta, 110, 110); etkiKati.append(y);
    await y.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: `translate(${(kitap.x - orta.x) * 0.5}px, ${(kitap.y - orta.y) * 0.5 - 160}px) scale(1.1) rotate(180deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${kitap.x - orta.x}px, ${kitap.y - orta.y}px) scale(.5) rotate(360deg)`, opacity: 1 }],
      { duration: sure(BUYUK_AN.karneSure - 150), easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished.catch(() => undefined);
    y.remove(); hop(karneY.kutu, 30, 320); parilti(kitap, 240); ses('e-tik', 0.7, 1.3);
  }

  // ——————————————————————————— pano doldu: küçük kutlama
  async function kutla(levha: 1 | 2 = 1, soz: 'kl-doldu' | 'kl-buyuk' = 'kl-doldu') {
    const dolu = acik.filter(v => (v === 'arda' ? kayit.iyilesen.includes(v) && aktifLevha() === levha : levhasi(v) === levha));
    asamaGec('kutlama');
    ses('kl-patlangic'); muzikCal('dr-pano');
    kinoyaTepki(KLINIK.kino.sevin, SURE.kutlama, 30);
    if (!dolu.some(oyunMolasiMi)) soyle(soz);
    konfeti();
    yildizlar.yagdir(yildizHavuzu, 30);
    setTimeout(() => { if (calisiyor && asama === 'kutlama') void kinoDans(); }, sure(600));
    dolu.forEach((v, i) => setTimeout(() => {
      const r = cikartmalar.get(v)!;
      pop(r, 320); parilti(yuvaAl(v), 230); ses('e-cin', 0.5, 1 + i * 0.08);
      const h = VAKA_HASTASI[v], x = hastalar.get(h); if (x) { tepki(x, KLINIK.hasta[h].mutlu[1], 900); hop(x.y.kutu, 34, 380); }
    }, sure(200 + i * 150)));
    // bütün çıkartmalar panodan iner, odanın ortasında iri bir halka olup döner, sonra yuvalarına döner
    const merkez = { x: SAHNE.g / 2, y: 520 }, R = 330, BOY = 170, kk = BOY / CIKARTMA_BOYU;
    const halka = dolu.map((v, i) => {
      const r = resim(KLINIK.cikartma[v], 'vk-katman kl-ucan'); const y = yuvaAl(v); ortala(r, y, CIKARTMA_BOYU, CIKARTMA_BOYU); etkiKati.append(r);
      const a = (i / dolu.length) * Math.PI * 2 - Math.PI / 2, hx = merkez.x + Math.cos(a) * R - y.x, hy = merkez.y + Math.sin(a) * R * 0.62 - y.y;
      return r.animate([
        { transform: 'translate(0, 0) scale(1) rotate(0deg)', offset: 0 },
        { transform: `translate(${hx}px, ${hy}px) scale(${kk}) rotate(360deg)`, offset: 0.25 },
        { transform: `translate(${hx}px, ${hy - 30}px) scale(${kk * 1.12}) rotate(360deg)`, offset: 0.5 },
        { transform: `translate(${hx}px, ${hy}px) scale(${kk}) rotate(360deg)`, offset: 0.75 },
        { transform: 'translate(0, 0) scale(1) rotate(720deg)', offset: 1 },
      ], { duration: sure(SURE.kutlama - 200), delay: sure(500 + i * 60), easing: 'cubic-bezier(.4,0,.3,1)' }).finished.then(() => r.remove(), () => r.remove());
    });
    setTimeout(() => { parilti(merkez, 520); yildizlar.sac(yildizHavuzu, merkez, 14, 420, 90); ses('e-cin', 0.8, 1.3); }, sure(1400));
    void Promise.all(halka);
    pano.classList.add('kl-dolu');
    await bekle(SURE.kutlama);
    pano.classList.remove('kl-dolu');
  }
  const KONFETI = ['#ffb3c7', '#ffd98a', '#a9e6cc', '#b9d4ff', '#d9c2ff', '#ffc9a0'];
  function konfeti() {
    for (let i = 0; i < 60; i++) {
      const k = el('div', 'kl-konfet');
      k.style.background = KONFETI[i % KONFETI.length];
      const x = -tasma.yan + Math.random() * (SAHNE.g + 2 * tasma.yan), kay = (Math.random() - 0.5) * 300, don = (Math.random() - 0.5) * 900;
      konfetiKati.append(k);
      void k.animate([
        { transform: `translate(${x}px, ${-60 - tasma.dik}px) rotate(0deg)` },
        { transform: `translate(${x + kay}px, ${SAHNE.y + tasma.dik + 40}px) rotate(${don}deg)` },
      ], { duration: sure(1800 + Math.random() * 1400), delay: sure(Math.random() * 600), easing: 'cubic-bezier(.35,0,.7,1)' }).finished.then(() => k.remove(), () => k.remove());
    }
  }

  // ——————————————————————————— kare döngüsü: boşta döngüler, Kino, kendiliğinden dertler
  // bekleme odası her geri gelişte döngüyü yeniden başlatır; eski döngü turundan anlar ve durur
  const dikey = matchMedia(DIKEY_SORGU);
  const gizli = () => document.hidden || dikey.matches;
  let donguTuru = 0;
  let ortamDur: (() => void) | null = null;
  const dongu = () => { const tur = ++donguTuru; const k = (an: number) => { if (tur === donguTuru && kare(an)) requestAnimationFrame(k); }; requestAnimationFrame(k); };
  function kare(an: number): boolean {
    if (!calisiyor || !sahne.isConnected) { ortamDur?.(); ortamDur = null; return false; }
    // oda ortam sesi (çok kısık saat tıkırtısı, dikişsiz döngü): oda görünürken çalar; vakada, dikey telefonda, arka planda susar
    const ortamIstenir = aktif === null && !gizli();
    // oda sesi ve bekleme odası müziği (Barış'ın dosyası gelince; yoksa yalnız oda sesi)
    if (ortamIstenir && !ortamDur && sesler && muzik) ortamDur = ikisi(sesler.dongu('kl-oda-ortam', ORTAM_KAZANC, 1.2), muzik.muzikDongusu('dr-oda'));
    // uzaktan kuş: saat tıkırtısının üstüne ara sıra (pencere eşyası odadaysa biraz daha sık)
    if (ortamIstenir && an >= sonrakiKus) {
      const pencereVar = !!esyalar.get('pencere') && !esyalar.get('pencere')!.dugme.hidden;
      sonrakiKus = an + (KUS_ARASI[0] + Math.random() * (KUS_ARASI[1] - KUS_ARASI[0])) * (pencereVar ? 0.7 : 1);
      ses('kl-kus', 0.8 + Math.random() * 0.3, 0.88 + Math.random() * 0.28);
    }
    else if (!ortamIstenir && ortamDur) { ortamDur(); ortamDur = null; }
    for (const x of hastalar.values()) {
      if (x.mesgul || x.kutu.classList.contains('kl-sakli')) continue;
      const c = kk(x.ad);
      if (x.tepki && an < x.tepki.son) { x.y.goster(x.tepki.ad); continue; }
      x.tepki = null;
      x.y.goster(durum(x.ad) === 'iyi' || iyiBekler(x.ad) ? c.mutlu[mutluKaresi(x.ad, an)] : c.bekle[bekleKaresi(x.ad, an)]);
    }
    if (kinoTepki && an < kinoTepki.son) kinoY.goster(kinoTepki.ad);
    else { kinoTepki = null; kinoY.kutu.classList.remove('kl-sag'); kinoY.goster(KLINIK.kino.bekle[Math.floor(an / 620) % 2]); }
    // odanın eşyaları: gösteri sürüyorsa karesi, yoksa durgun; ara sıra kazanılmış bir eşya kendiliğinden kıpırdar (kısa, sessiz)
    for (const x of esyalar.values()) {
      if (x.y.kutu.hidden && !x.gosteri) continue;
      if (!x.gosteri) { x.y.goster(x.kareler[0]); continue; }
      const e = x.tanim, t = an - x.gosteri.t0;
      const i = x.gosteri.kisa && e === ESYA[x.ad] && t >= e.ms * 3 ? null : gosteriKaresi(e, t);
      if (i === null) x.gosteri = null;
      x.y.goster(x.kareler[i ?? 0]);
    }
    if ((asama === 'bekleme' || asama === 'doldu') && !gizli() && an >= sonrakiKipirti) {
      sonrakiKipirti = an + 7000 + Math.random() * 6000;
      const adaylar = [...esyalar.values()].filter(x => !x.y.kutu.hidden && !x.y.kutu.classList.contains('kl-golge') && ESYA[x.ad].kipirti && !x.gosteri);
      const x = adaylar[Math.floor(Math.random() * adaylar.length)];
      if (x) gosteriBaslat(x, true);
    }
    // dev çanta: arada bir parıldar (çocuk fark etsin)
    if (karneY) karneY.goster(KARNE.oda[(asama === 'bekleme' || asama === 'doldu') && (an + 1300) % 3100 < 520 ? 1 : 0]);
    if (cantaY) cantaY.goster(CANTA_ODA.kareler[(asama === 'bekleme' || asama === 'doldu') && an % 2600 < 520 ? 1 : 0]);
    bekleyen.duraklat(asama !== 'bekleme' || yarinAcik || !!veliKapat || gizli());
    // boşta kalan çocuğa sıradakiler: önce zıplar ve parlar, Kino gösterir ve söyler; dokununca sıfırlanır
    if ((ilkOyun() || (TEK_IS && siraAl().length > 0)) && asama === 'bekleme' && !gizli() && an - Math.max(sonDokunus, TEK_IS ? sakinAni : 0) > SURE.kilavuzIlk && an - kilavuzAni > SURE.kilavuzAra) { kilavuzAni = an; kilavuz(); }
    else if (!ilkOyun() && !(TEK_IS && siraAl().length > 0) && asama === 'bekleme' && !gizli() && an - Math.max(sonDokunus, sakinAni) > SURE.odaIpucu && an - odaIpucuAni > SURE.odaIpucuAra) {
      odaIpucuAni = an;
      if (bugunlukBitti()) cantayiOner();
      else {
        siradakileriGoster();
        kinoyaTepki(KLINIK.kino.goster, 1600, 18);
        if (!konusuyor()) soyle('kl-oda-ipucu');
      }
    }
    if (!yarinAcik && !(TEK_IS && siraAl().length) && asama === 'bekleme' && !gizli() && !ilkOyun() && an - Math.max(sonDokunus, sakinAni) > SURE.yarin && an - yarinAni > 60000 && yarinGosterilir(gunKaydi, bugun)) void yarinGoster();
    if (yarinAcik && asama !== 'yarin') void yarinKapat();
    // dikey telefonda oda gizli ("yan çevir" işareti) ya da uygulama arka planda: görünmeyen odadan hapşırık duyulmasın
    if (gizli()) sonrakiKendi = Math.max(sonrakiKendi, an + 2600);
    // her hasta 4–8 sn'de bir kendi derdinin küçük jesti (sessiz; sırayla, rastgele aralıkla): oda hiç durmaz
    if ((asama === 'bekleme' || asama === 'doldu') && !gizli()) for (const x of hastalar.values()) {
      const sj = jestAni.get(x.ad) ?? (an + SURE.jest[0] * Math.random());
      if (!jestAni.has(x.ad)) { jestAni.set(x.ad, sj); continue; }
      if (an < sj) continue;
      jestAni.set(x.ad, an + SURE.jest[0] + Math.random() * (SURE.jest[1] - SURE.jest[0]));
      if (x.tepki || x.mesgul || durum(x.ad) === 'iyi' || ((ilkOyun() || TEK_IS) && durum(x.ad) !== 'sirada')) continue;   // iyileşen hastanın derdi yok: mutlu kalır
      tepki(x, kk(x.ad).bekle[DONGU[x.ad].vurgu], 560); hop(x.y.kutu, 8, 240);
    }
    if ((asama === 'bekleme' || asama === 'doldu') && an >= sonrakiKendi) {
      const [a, b] = SURE.kendiliginden;
      sonrakiKendi = an + a + Math.random() * (b - a);
      const bekleyen = [...hastalar.values()].filter(x => durum(x.ad) !== 'iyi' && !x.tepki && !x.mesgul && (!(ilkOyun() || TEK_IS) || durum(x.ad) === 'sirada'));
      const x = bekleyen[Math.floor(Math.random() * bekleyen.length)];
      if (x) dert(x, 0.35);
    }
    return true;
  }

  // ——————————————————————————— açılış: görünen çizimler çözülünce hemen görünür (gizli yüzlerce kareyi beklemez)
  // Sahne görünmeden önce ilk yerleşim ve saklı hastalar kurulur: açılışta hayalet geçiş ve koltuk sıçraması olmaz.
  oda.classList.add('kl-ilk-yerlesim');
  siraGoster();
  let gorunduAni = 0;
  // İlk görünür kare ve kullanılabilir hedefler aynı anda açılır. Gizli pozlar,
  // konuşmalar ve başka vakalar bu bariyere dahil değildir.
  sahne.inert = true;
  const ilkGorunenler = [
    ...sahne.querySelectorAll<HTMLImageElement>('img.vk-fon, img.kl-genis-fon, .kl-kino img.vk-gorunur, .kl-hasta:not(.kl-sakli) img.vk-gorunur, img.kl-asili, img.kl-pano-2.kl-gorunur'),
    geri.querySelector<HTMLImageElement>('img')!,
  ];
  void Promise.all(ilkGorunenler.map(async r => {
    r.fetchPriority = 'high';
    await r.decode();
    if (!r.naturalWidth) throw new Error('Klinik çizimi açılamadı.');
  })).then(() => {
      if (!calisiyor) return;
      performance.mark('dr-resim');
      gorunduAni = Date.now();
      sahne.inert = false;
      oda.classList.remove('kl-ilk-yerlesim');
      oncekiKazanimlariGoster();
      kok.dataset.durum = 'hazir';
      asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme');
      kok.dispatchEvent(new CustomEvent('kl-gorundu'));
      // Perde kalktığı anda henüz boyama yapılmadı. Bir ekran karesi geçince
      // yalnız sıradakilerin kapıya bakan adımlarını, sonra diğer resimleri yükle.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!calisiyor) return;
        const ondekiler = Promise.all(oncelikler.map(yukle => yukle()));
        void Promise.race([ondekiler, bekle(1500)]).then(() => { if (calisiyor) arkadanYukle(); });
        void ondekiler.then(async () => {
          for (const x of hastalar.values()) {
            await bekle(160);
            if (!calisiyor) return;
            if (!x.dugme.hidden) hastaMaskesi(x.ad);
          }
        });
      }));
      setTimeout(() => {
        if (!calisiyor || (asama !== 'bekleme' && asama !== 'doldu')) return;
        // dünkü "Yarın kim gelecek?" sözü tuttu: Kino o hastayı adıyla karşılar, hasta zıplar; yoksa günün karşılaması (her gün başka)
        const sozlu = gunAcilis.kayit.soz?.gun === bugun ? gunAcilis.kayit.soz.hasta as HastaAdi : null;
        const sx = sozlu ? hastalar.get(sozlu) : undefined;
        if (!ilkOyun() && sx && adiKayitli(sx.ad)) { soyle(sozHastaSozu(sx.ad)); hop(sx.y.kutu, 30, 360); }
        else soyle(ilkOyun() ? (TEK_IS && siraAl().length > 1 ? 'kl-sec' : 'kl-ilk') : hosgeldinSozu(gunKaydi.gunSayisi ?? 1));
        kinoyaTepki(KLINIK.kino.goster, 2400, 18);
      }, sure(400));
      onlukGoster();
      // sıradaki vakanın önyüklemesi: oda açıldıktan sonra (odanın kendi yüklemesiyle yarışmasın)
      setTimeout(siradakiniOnyukle, sure(900));
      setTimeout(() => { if (calisiyor && !hediye && (asama === 'bekleme' || asama === 'doldu')) void rozetKontrol(); }, sure(2400));
      // dünkü arkadaşın hediyesi: hoş geldin sözünden sonra
      if (hediye) setTimeout(() => { if (calisiyor && (asama === 'bekleme' || asama === 'doldu')) void hediyeGetir().then(() => esyaGelisleri()).then(() => { if (calisiyor && asama === 'esya') asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme'); }); }, sure(2800));
      setTimeout(siradakileriGoster, sure(1600));
      dongu();
      // sonradan çizimi gelen ya da 1.2 öncesinden yıldızı yeten eşyalar: odaya ilk girişte gösteriyle gelir
      if (!hediye && yeniGelenler(kazanilan(), buyume.gorulen).length) setTimeout(() => {
        if (!calisiyor || asama !== 'bekleme' && asama !== 'doldu') return;
        void esyaGelisleri().then(() => { if (calisiyor && asama === 'esya') asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme'); });
      }, sure(3200));
    }).catch(e => { acilisHatasi(kok); console.error(e); });

  // Test ve video kaydı için okuma (oyunun işleyişini değiştirmez): ?test ya da ?kayit ile. window.__klinik
  if (TEST_MODU || sorgu.has('kayit')) {
    const m = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    (window as unknown as Record<string, unknown>).__klinik = {
      asama: () => (aktif ? 'vaka' : asama), gorunduAni: () => gorunduAni, olcek: () => S,
      acik: () => [...acik], levha: () => aktifLevha(), sira: () => siraAl(), kilavuz: () => kilavuzSayisi, iyilesen: () => [...kayit.iyilesen], aktif: () => aktif,
      durum: (h: HastaAdi) => durum(h),
      // hastanın kendi görünen pikseli (öndekinin örtmediği), gövdenin ortasına en yakın: düğmenin ortası öndekine denk gelebilir
      hasta: (h: HastaAdi) => {
        const x = hastalar.get(h); if (!x) return null;
        const k = govdeKutusu(x.yer, h), o = { x: k.sol + k.g / 2, y: k.ust + k.y * 0.55 }; let en: { d: number; p: Nokta } | null = null;
        for (let yy = k.ust; yy < k.ust + k.y; yy += 10) for (let xx = k.sol; xx < k.sol + k.g; xx += 10) if (alttakiHasta({ x: xx, y: yy }) === x) { const d = Math.hypot(xx - o.x, yy - o.y); if (!en || d < en.d) en = { d, p: { x: xx, y: yy } }; }
        if (!en) return m(x.dugme);
        const r = sahne.getBoundingClientRect(); return { x: r.left + en.p.x * S, y: r.top + en.p.y * S };
      },
      /** sahne noktasında (ekran px) hangi hasta dokunulur; govde: düğmenin ekrandaki kutusu */
      alttaki: (cx: number, cy: number) => { const r = sahne.getBoundingClientRect(); return alttakiHasta({ x: (cx - r.left) / S, y: (cy - r.top) / S })?.ad ?? null; },
      govde: (h: HastaAdi) => { const x = hastalar.get(h); if (!x) return null; const r = x.dugme.getBoundingClientRect(); return { sol: r.left, ust: r.top, g: r.width, y: r.height }; },
      hastaKutusu: (h: HastaAdi) => { const x = hastalar.get(h); if (!x) return null; const r = x.dugme.getBoundingClientRect(); return { g: r.width, y: r.height }; },
      kare: (h: HastaAdi) => hastalar.get(h)?.y.simdi() ?? null,
      asili: () => [...cikartmalar].filter(([, r]) => r.classList.contains('kl-asili')).map(([v]) => v),
      odadakiler: () => [...odadakiler], simdiki: (h: HastaAdi) => simdiki(h),
      yildiz: () => buyume.yildiz, esyalar: () => kazanilan(), gorulen: () => [...buyume.gorulen], hazirEsyalar: () => [...hazir],
      esya: (a: EsyaAdi) => { const x = esyalar.get(a); return x && !x.dugme.hidden ? m(x.dugme) : null; }, esyaKaresi: (a: EsyaAdi) => esyalar.get(a)?.y.simdi() ?? null,
      golge: () => [...esyalar.values()].filter(x => x.y.kutu.classList.contains('kl-golge') && !x.y.kutu.hidden).map(x => x.ad),
      canta: () => (cantaY && !cantaDugmesi.hidden ? m(cantaDugmesi) : null),
      /** büyük anın provası (yalnız ?test/?kayit): ilk pano bellekte dolar (kayıt yazılmaz), an oynar; süresi ms döner */
      gunluk: () => [...gunluk], vakayiBitir: () => { gunlukYaz('vaka bitti (ölçüm) ' + aktif); vakaBitince?.(); return !!vakaBitince; },
      buyukAnProva: async (zorla = false) => { kayit = { ...kayit, iyilesen: [...new Set([...kayit.iyilesen, ...GORUNEN_VAKALAR])] }; for (const v of GORUNEN_VAKALAR) cikartmalar.get(v)?.classList.add('kl-asili'); pano2?.classList.remove('kl-gorunur'); await rozetKontrol(['on-hasta']); await buyukAn(zorla); asamaGec(panoDolu(acik, kayit.iyilesen) ? 'doldu' : 'bekleme'); return Number(kok.dataset.buyukAn); },
      madalya: () => (madalya.hidden ? null : m(madalya)), altinDoktor: () => altinDoktor(),
      bulunan: () => [...bulunan], karne: () => (karneY && !karneDugmesi.hidden ? m(karneDugmesi) : null), rozetler: () => kazanilanRozetler(), onluk: () => onluk.children.length, karneKaydi: () => ({ ...karne }), sirMesgul: () => sirMesgul, duzen: () => [...duzen], bugun: () => bugun, gunKaydi: () => ({ ...gunKaydi }),
      kontrolKaydi: () => ({ ...kontrolKaydi }), yarinkiHasta: () => yarinkiHasta(), yarinGoster: () => yarinGoster(true), yarinAcik: () => yarinAcik, cam: () => (cam.hidden ? null : m(cam)), kontrolGelir: (h: HastaAdi) => kontrolGelir(h), dinleniyor: (h: HastaAdi) => dinleniyor(h), kontrolAktif: () => kontrolAktif,
      sahneNoktasi: (x: number, y: number) => ekrana({ x, y }),
      kino: () => ekrana({ x: KINO_KUTU.sol + KINO_KUTU.g / 2, y: KINO_KUTU.ust + KINO_KUTU.y / 2 }),
      /** vakanın sonu yerine: bekleme odasına iyileşmiş dönüş (vakanın bitince'si gibi) */
      vakaBitti: () => { vakaBitince?.(); if (aktif) void don(); },
    };
  }
}
