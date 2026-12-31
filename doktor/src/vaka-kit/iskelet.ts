import { ingilizce } from '../../../src/dil';
import oyunOdasi from '../../../assets/matematik/muzikli-domino/oda.webp?url';
import oyunSepeti from '../../../assets/uyku/oyuncak-sepeti.webp?url';

import { cantayiTepsiyeBagla, tepsiTuru, tepsiyiKur } from './tepsi';
// Minik Doktor · vaka iskeleti (Y5 ve sonrası). Bir vakanın değişmeyen kısmı: masa (hasta, çanta, şerit, Kino), masadan yakın
// plana kamera geçişi, yakın plandaki alet şeridi ve Kino, elde tutulan aletler (parmağı izler, gittiği yöne yatar, gölgesi
// vardır), kare dizisi oynatıcı, her dokunuşa karşılık, kısa kapanış (en çok 2 sn), yeniden oyna ve test kancası.
// Vakanın kendisi (yakın plan katmanları, el hareketleri, tepkiler) kurucu işlevde yazılır ve kare kancasıyla çalışır.
// Kurallar Dikenli Pati'de ölçülenlerle aynı: iki görünüm de baştan çizili, pozlar üst üste boyalı, çizimler çözülmeden oyun
// başlamaz; çizim eksikse ekranda hiçbir görüntü olmaz (data-durum="eksik").
import '../vaka/vaka.css';
import './iskelet.css';
import './yerlesim.css';
import { vakaOrtami } from './ortam';
import { SIMGE_DUGME, SIMGE_HEDEF, UZUN_FON_KUTU, UZUN_PAY, DUVAR_BOSLUK, DUVAR_INIS_EN_COK, hizaliOlcek, hizaUygula, otoSimge, seritKaldir, simgeYerlestir, elUcu, uzunFonAdi, yanlariIcedenDoldur, type Hiza, type Simge } from './yerlesim';
import { duvarPencere, masaFonuUzat } from './masa-fonu';
import { TEST_MODU } from '../../../src/ui/dom';
import { GERI_DUGMESI, TEKRAR_DUGMESI } from './dugme';
import { anaMenuyeDon } from '../../../src/uygulama';
import { efekt, konus, konusuyor, oyunTinisi, sesleriYukle, acilisSesleri, sus } from '../ses';
import { ipucuMerdiveni } from './ipucu';
import { aletGolgesi, aletiYurut, ornekYol, tepsiyeGosterir } from './ornek';
import { hedefeYakin, kisaDokunus } from './birakma';
import { KIT_CESIT_SABIT, cesitKur, cesitli, kitCesitSec, oynayisRast, type Rast } from './cesit';
import { AletSorusuDenetimi, DUSUNME_YASI, dusunmeSesleri, type AletSorusu, type Dusunme } from './dusunme';
import { SAYI_SOZLERI, SaymaDenetimi, type SayilanNesne, type SaymaSorusu } from './sayma';
import { acilisCizimleri, onyukleKaydet, perdeHazirligi } from './onyukle';
import './sayma.css';
import { ZIPLAMA_KARELERI, golgeYap, kenarUzat, oturmaGolgesi, yildizEtkisi } from '../vaka/etki';
import { yenidenOyna } from './yeniden';
import { hizaliNokta, kareyiHizala, sonPozSirasi, yaylan, zipladanIndir } from './hiza';
import { cevirUyarisi } from '../vaka/sahne';
import {
  DOK_ALET_BOYU, ELDE_OLCEK, HUB, SAHNE, SECMELI, SERIT_YUVALARI, SERIT_YUVA_BOYU, TEKRAR_BOYU, YAKIN, ZIPLAMA_MS,
  alkisKaresi, beklemeKaresi, kinoYakinPozu, sevincKaresi, ziplamaKaresi, type KinoPozu, type Kutu, type Nokta, type Yas,
} from '../vaka/veri';

const oyunMolasi = (oyun: string) => oyun === 'cingirak' || oyun === 'kuzu';
const vakaDosyalari = import.meta.glob<string>('../../../assets/doktor/*/*.webp', { eager: true, query: '?url', import: 'default' });
const sorgu = new URLSearchParams(location.search);
/** Yalnız geliştirme sunucusunda: çizimler gelmeden mekaniği denemek için geçici klasörden okur (uygulamaya girmez). */
const TASLAK = import.meta.env.DEV && sorgu.has('taslak');
import { ORTAK, ORTAK_DOSYALAR, ORTAK_EFEKTLER, cizimKlasoru } from './ortak';
export { ORTAK, ORTAK_DOSYALAR, ORTAK_EFEKTLER };
const KINO = [SECMELI.kino.goster, SECMELI.kino.sasir, ...SECMELI.kino.alkis];
const KINO_POZLARI: Record<KinoPozu, string> = { izler: SECMELI.kino.alkis[1], sasir: SECMELI.kino.sasir, sevin: SECMELI.kino.goster };

export const el = <K extends keyof HTMLElementTagNameMap>(etiket: K, sinif: string): HTMLElementTagNameMap[K] => { const e = document.createElement(etiket); e.className = sinif; return e; };
/** Oyuncak odasının ortak eşyası (assets/doktor/oda): halı, raf */
const ODA = import.meta.glob<string>('../../../assets/doktor/oda/*.webp', { eager: true, query: '?url', import: 'default' });
export const odaCizimi = (ad: string, sinif: string): HTMLImageElement => { const r = el('img', sinif); r.src = ODA[`../../../assets/doktor/oda/${ad}.webp`]!; r.alt = ''; r.draggable = false; return r; };
export const koy = (e: HTMLElement, k: Kutu) => { Object.assign(e.style, { left: k.sol + 'px', top: k.ust + 'px', width: k.g + 'px', height: k.y + 'px' }); };
export const ortala = (e: HTMLElement, p: Nokta, g: number, y: number) => koy(e, { sol: p.x - g / 2, ust: p.y - y / 2, g, y });
export const sure = (ms: number) => (TEST_MODU ? 1 : ms);
export const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, TEST_MODU ? Math.min(ms, 30) : ms));
export const pop = (e: HTMLElement, ms = 200) => e.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: sure(ms), easing: 'ease-out' });
export const ziplat = (e: HTMLElement) => { e.animate([{ transform: 'scale(1) translateY(0)' }, { transform: 'scale(1.22) translateY(-14px)', offset: 0.4 }, { transform: 'scale(1) translateY(0)' }], { duration: sure(280), easing: 'ease-out', composite: 'add' }); };
export const hop = (e: HTMLElement | null | undefined, px = 20, ms = 260) => { e?.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-px}px)`, offset: 0.4 }, { transform: 'translateY(0)' }], { duration: sure(ms), easing: 'ease-out', composite: 'add' }); };
export const salla = (e: HTMLElement) => e.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: sure(260), composite: 'add' });
export const titret = (e: HTMLElement) => e.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: sure(360), composite: 'add' });

export interface Alet { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number]; /** parmağın aletin altında kalmaması için kaldırma (sahne pikseli) */ kaldir?: number; }
export interface Tutulan { ad: string; kaynak: HTMLElement; kutu: HTMLDivElement; a: Alet; parmak: Nokta; id: number; golge: HTMLCanvasElement | null; egim: number; once: Nokta; ucOnce: Nokta | null; }
export interface Yigin { kutu: HTMLDivElement; goster: (ad: string) => void; simdi: () => string; }

export interface IskeletAyar {
  /** test kipinde (?tohum yokken) vakanın sabit tohumu (vaka-kit/cesit.ts → oynayisRast) */
  testTohumu?: number;
  /** isteğe bağlı çizimler: gelmedikçe vaka eksik sayılmaz, adım atlanır; ?taslak ile geçici çizimleri görünür (uzatma adımları) */
  secmeli?: readonly string[];
  /** 5+ düşünme katmanı (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): sözleri önceden yüklenir; kurucu `hangiAlet` ile bağlar */
  dusunme?: readonly Dusunme[];
  /** 5+ sayma (vaka-kit/sayma.ts; veri.ts → SAYMA_5): soru ve toplam sözleri ile sayı sözleri önceden yüklenir; kurucu `sayma` ile bağlar */
  sayma?: readonly SaymaSorusu[];
  /** iPad'de (4:3) hiza: 'alt' (varsayılan) sahne alta yaslı, pay üstte; 'ust' sahne üste yaslı (yakın planda başı tuvalin üst
   *  kenarına değen hasta), şerit ve Kino yine alt kenarda (vaka-kit/yerlesim.ts) */
  hiza?: Hiza;
  /** şerit ve çanta simgeleri (yerlesim.ts): adı burada olan alet yuvasını dolduran iri simge olur (dolu kutusu, isteğe bağlı
   *  yatırma); olmayan eskisi gibi sabit kareye konur */
  simgeler?: Readonly<Record<string, Simge>>;
  /** #doktor[data-oyun] */ oyun: string;
  /** çizimlerin klasörü: assets/doktor/<klasor>/ ; geçici çizimler output/doktor/<klasor>-taslak/ */ klasor: string;
  dosyalar: readonly string[];
  /** başka vakadan aynen kullanılan çizimler (ör. Y1'in büyüteci; assets/doktor/vaka/) */ paylasilan?: readonly string[];
  hasta: {
    kutu: Kutu; bekleme: readonly [string, string]; kirp: string; sevinc: readonly [string, string];
    /** kapanışın son pozları (sırayla döner: şaka ya da son sevinç) */ son: readonly string[];
    /** Tek seferlik gösteri: ilk pozdan başlar, ardından son duruşu korur. */
    sonKareMs?: number;
    /** masada dokunulacak yer (yakın plana geçiş) ve düğmenin boyu; göğüs (yıldızın kalktığı yer) */ dokunma: Nokta; dugme: readonly [number, number]; gogus: Nokta; yaklasma: { x: number; y: number; olcek: number };
    ad: string;
    /** Yıldızın tutturulduğu nokta, pozun kendi tuvalinde. */
    yildizNoktalari?: Readonly<Record<string, Nokta>>;
  };
  /** açılan çantanın dört yuvası ve masadaki şeridin ilk üç yuvası */ cantaAletleri: readonly string[]; seritAletleri: readonly string[];
  yakinFon: string;
  /** uzun fondaki duvar eşyalarının (tablo, pencere) çizimin üst kenarına uzaklığı: üst pay darsa duvar şeridi o kadar iner, tepeleri kesilmez */
  duvarUst?: number;
  /** Çizgisi yan kenara kadar gelen fonlarda ilk sütunu uzat. */
  kenaraKadar?: boolean;
  sesler: readonly string[];
  sozler: { giris: string; canta: string; son?: string; sonSonra?: string };
  kapanis: { parlama: number; kamera: number; sevinc: number };
  /** ekranın kenar rengi (16:9 dışı ekranlarda kenar uzatmanın arkası) */ zemin?: string;
}
export interface Kancalar {
  /** Çocuğun masada bizzat seçip yerleştirdiği alet. */
  hazirlandi?: (yuva: number) => boolean;
  /** yakın plana geçilince (ilk aşamaya geçer) */ yaklasinca: () => void;
  /** her kare: tutulan alet varsa ucun yeri, bu karede gidilen yol ve yatay hız */ kare: (dt: number, an: number, h: Tutulan | null, uc: Nokta | null, yol: number, hx: number) => void;
  /** parmak kalkınca; true dönerse alet yerine dönmez (vaka kendisi koydu) */ kalkinca?: (t: Tutulan, iptalEdildi: boolean) => boolean;
  /** yakın planda boş yere dokunuş (sahne pikseli) */ bosDokunus?: (p: Nokta) => void;
  /** yakın plandaki Kino şaşkın mı (ör. alet hastaya değerken) */ kinoSasirsin?: () => boolean;
  /** kapanış yıldızlarının yakın plandaki yeri */ kutlamaYeri: Nokta;
  /** sırası gelen düğmeler (zıplar, ipucu) */ siradaki: () => HTMLElement[];
  /** İlk hedeften sonra izlenecek yol. Dokunma ve seçimlerde boş. */
  ornek?: (bas: Nokta) => readonly Nokta[];
  /** Gösterilen çizim düğmenin kendisi değilse (kutudan çıkan mendil): soluk eş olarak bu gezer */
  ornekCizimi?: () => { ad: string; g: number; y: number } | null;
  /** Dokunup bırakılan alet yolun sonunda bu kadar bekler (ms; dökülen su, beklenen hapşırık) */
  ornekBekleme?: () => number;
  /** test kancasına eklenecek okumalar */ test?: Record<string, (...a: never[]) => unknown>;
}
export interface Iskelet {
  yas: Yas; kok: HTMLElement; sahne: HTMLDivElement; hub: HTMLDivElement; yakin: HTMLDivElement; etkiKati: HTMLDivElement; elKati: HTMLDivElement; dok: HTMLDivElement;
  cozulmus: Map<string, HTMLImageElement>;
  /** oynayışın rastgele kaynağı (cesit.ts): vakanın her oynayışta değişen ayrıntısı bununla seçilir */
  rast: Rast;
  /** çeşit seçilsin mi: oyunda hep, test kipinde yalnız ?tohum ile (yoksa sabit seçim) */
  cesitli: boolean;
  adres: (ad: string) => string | undefined;
  resim: (ad: string, sinif?: string) => HTMLImageElement;
  /** `golge`: her karenin arkasında oturma gölgesi (oturtma; etki.ts → oturmaGolgesi) */
  yigin: (adlar: readonly string[], sinif: string, golge?: { g: number; y: number; kayma: Nokta; koyu: number }) => Yigin;
  oynat: (adlar: readonly string[], p: Nokta, g: number, h: number, ms: number, sec?: { hedef?: HTMLElement; taban?: boolean; kay?: number; kayX?: number; don?: number; olcek?: number }) => Promise<void>;
  parilti: (p: Nokta, boy?: number, hedef?: HTMLElement) => void;
  yildizSac: (p: Nokta, adet?: number) => void;
  ses: (ad: string, kazanc?: number, hiz?: number) => void;
  /** Vakaya özgü, ilerledikçe incelen kısa geri bildirim (0–1). */
  tini: (oran: number) => void;
  soyle: (ad: string) => void;
  kinoTepki: (poz: KinoPozu, ms?: number, px?: number) => void;
  kinoYakin: HTMLElement | null;
  dokDugmesi: (i: number, ad: string, etiket: string) => HTMLButtonElement;
  aletEkle: (ad: string, alet: Alet, icerik: HTMLElement[], golgeCizimi: string | null) => HTMLDivElement;
  /** kaynağa basılınca aleti ele alır (sıra uygunsa) */ aletDugmesi: (kaynak: HTMLElement, ad: string, sirada: () => boolean, once?: () => void) => void;
  yanlis: (b: HTMLElement) => void;
  /** 5+ "Hangi alet?" (dusunme.ts): sorunun aşaması gelince açılır; yalnız 5+ yaşta. `hedef` yanlış aletin uçacağı yer (sahne pikseli). */
  hangiAlet: (d: AletSorusu, dogru: HTMLElement, yanlislar: HTMLElement[], hedef: () => Nokta, kikir?: () => void) => void;
  /** açık bir "Hangi alet?" sorusu var mı: varken vaka doğru aleti zıplatmasın (cevabı ele vermesin) */
  soruAcik: () => boolean;
  /** 5+ sayma (sayma.ts): aşaması gelince önce sayma açılır (halkalar, Kino'nun sorusu); dokunuşlar yalnız nesneleri sayar, aletler
   *  bekler. Bitince aşama yeniden kurulur (o aşamanın "Hangi alet?" sorusu ve ipucu ondan sonra). `nesneler` sahne pikseliyle. */
  sayma: (d: SaymaSorusu, nesneler: () => readonly SayilanNesne[], dokunuldu?: (i: number) => void) => void;
  /** 5+ sayma şu an açık mı (vaka bu sırada hareketli nesneleri durdurur) */ saymaAcik: () => boolean;
  /** aleti hemen ele alır (ör. kutudan koparılan mendil) */ tut: (kaynak: HTMLElement, ad: string, e: PointerEvent) => void;
  tutulan: () => Tutulan | null;
  /** eldeki alet örnek yolunu kendisi dolaşsın (dokunup bırakan çocuk); yol yoksa false */ kendiYap: () => boolean;
  /** sahnedeki parça (dokunulmuş gibi) örnek yolunu kendisi izlesin: seçilen yama söküğe uçar */ kendiGit: (b: HTMLElement) => void;
  ucNoktasi: (t: Tutulan) => Nokta;
  birak: (t: Tutulan) => void;
  yerineKoy: (t: Tutulan, p: Nokta, kucuk?: number, ms?: number) => Promise<void>;
  asama: () => string;
  asamaGec: (a: string) => void;
  kutla: () => Promise<void>;
  calisiyor: () => boolean;
  noktaya: (e: PointerEvent) => Nokta;
  ekrana: (p: Nokta) => Nokta;
  iptal: AbortSignal;
}

/** çizimin gerçek adresi: vakanın kendi klasöründen; Dikenli Pati'nin klasöründen yalnız açıkça ortak olanlar (cizimKlasoru) */
const gercekAdres = (klasor: string, ad: string, paylasilan: readonly string[] = []): string | undefined => vakaDosyalari[`../../../assets/doktor/${cizimKlasoru(ad, klasor, paylasilan)}/${ad}.webp`];
/** Vakanın eksik çizimleri (bekleme odası, çizimi gelmemiş vakayı sıraya koymaz). Geçici çizimlerle (?taslak) yalnız ortak çizimlere bakılır. */
export const eksikCizimleri = (klasor: string, dosyalar: readonly string[], paylasilan: readonly string[] = []): string[] => [...(TASLAK ? [] : dosyalar), ...ORTAK_DOSYALAR, ...paylasilan].filter(ad => !gercekAdres(klasor, ad, paylasilan));


/** vakanın açılışta yüklenen sesleri (açılış ve önyükleme aynı listeyi kullanır) */
const vakaSesleri = (ayar: IskeletAyar): string[] => [...ayar.sesler, ...ORTAK_EFEKTLER, ...dusunmeSesleri(ayar.dusunme), ...(ayar.sayma?.length ? [...ayar.sayma.flatMap(x => [x.soru, x.son]), ...Object.keys(SAYI_SOZLERI)] : [])];

/** perde kalkınca masada görünen çizimler; yakın planın ve kapanışın çizimleri oynarken arkada gelir (onyukle.ts) */
const masaCizimleri = (ayar: IskeletAyar, kino: readonly string[]): string[] => [ORTAK.hubFon, ORTAK.cantaKapali, ORTAK.cantaAcik, ORTAK.yildiz, ...ayar.hasta.bekleme, ayar.hasta.kirp, ...ayar.cantaAletleri, ...ayar.seritAletleri, ...kino];

export interface VakaKapanisi {
  bitince?: () => void;
  /** Klinik, son konuşmayı ve odaya dönüşü tek işlem olarak yönetebilir. */
  sozluBitir?: (son: string, sonra?: string) => void;
}

export function vakaBaslat(kok: HTMLElement, yas: Yas, secenek: VakaKapanisi & { onyukle?: boolean }, ayar: IskeletAyar, kurucu: (I: Iskelet) => Kancalar): void {
  const mola = oyunMolasi(ayar.oyun);
  const gercek = (ad: string): string | undefined => {
    if (mola) {
      if (ad === ORTAK.hubFon || ad === ayar.yakinFon) return oyunOdasi;
      if (ad === uzunFonAdi(ayar.yakinFon)) return;
      if (ad === ORTAK.cantaKapali || ad === ORTAK.cantaAcik) return oyunSepeti;
    }
    return gercekAdres(ayar.klasor, ad, ayar.paylasilan);
  };
  // gerçek çizim varsa o; geliştirmede (?taslak) yalnız eksik olanın yerine geçici çizim (paket parça parça gelirken de akar)
  const adres = (ad: string): string | undefined => gercek(ad) ?? (TASLAK && (ayar.dosyalar.includes(ad) || !!ayar.secmeli?.includes(ad)) ? `/output/doktor/${ayar.klasor}-taslak/${ad}.png` : undefined);
  // önyükleme kipi (onyukle.ts): çizimleri çözüp seslerle birlikte hazırda tutar; ekrana dokunmaz, sahne kurmaz
  if (secenek.onyukle) {
    if (eksikCizimleri(ayar.klasor, ayar.dosyalar, ayar.paylasilan).length) return;
    const kinoO = KINO.every(ad => !!gercek(ad)) ? KINO : [];
    const uzunO = gercek(uzunFonAdi(ayar.yakinFon)) ? [uzunFonAdi(ayar.yakinFon)] : [];
    const adlarO = [...ayar.dosyalar, ...ORTAK_DOSYALAR, ...(ayar.paylasilan ?? []), ...kinoO, ...uzunO];
    void onyukleKaydet(`${ayar.oyun}:${yas}`, adlarO.map(ad => adres(ad)!), sesleriYukle(vakaSesleri(ayar)), new Set(masaCizimleri(ayar, kinoO).filter(ad => adlarO.includes(ad)).map(ad => adres(ad)!)));
    return;
  }
  kok.replaceChildren();
  kok.dataset.oyun = ayar.oyun;
  delete kok.dataset.asama;
  delete kok.dataset.eksik;
  cevirUyarisi(kok);
  const geri = el('button', 'vk-geri'); geri.type = 'button'; geri.setAttribute('aria-label', 'Geri'); geri.innerHTML = GERI_DUGMESI;
  geri.addEventListener('click', () => { if (kok.dataset.klinik !== 'vaka') anaMenuyeDon(); });
  kok.append(geri);
  const eksik = eksikCizimleri(ayar.klasor, ayar.dosyalar, ayar.paylasilan);
  if (eksik.length) { kok.dataset.durum = 'eksik'; kok.dataset.eksik = String(eksik.length); console.info(`${ayar.hasta.ad}: ${eksik.length} çizim bekleniyor:`, eksik.join(', ')); return; }
  kok.dataset.durum = 'yukleniyor';
  const kino = KINO.every(ad => !!gercek(ad)) ? KINO : [];
  // iPad'in uzun yakın fonu (varsa; yerlesim.ts): isteğe bağlı, eksikliği vakayı durdurmaz
  const uzun = gercek(uzunFonAdi(ayar.yakinFon)) ? [uzunFonAdi(ayar.yakinFon)] : [];
  const adlar = [...ayar.dosyalar, ...ORTAK_DOSYALAR, ...(ayar.paylasilan ?? []), ...kino, ...uzun];
  // önyüklenmişse (onyukle.ts) çizimler çoktan çözülmüş gelir; gelmediyse perde yalnız masanın çizimlerini ve ilk sözleri bekler
  const srcler = adlar.map(ad => adres(ad)!), ilkler = new Set(masaCizimleri(ayar, kino).filter(ad => adlar.includes(ad)).map(ad => adres(ad)!));
  const cizimler = acilisCizimleri(srcler, TEST_MODU ? new Set(srcler) : ilkler);
  const ilkSesler = [ayar.sozler.giris, ayar.sozler.canta, ...ORTAK_EFEKTLER];
  void Promise.all([cizimler.ilk, acilisSesleri(TEST_MODU ? vakaSesleri(ayar) : ilkSesler)]).then(([resimler]) => {
    // Aynı hasta tekrar açılmış bile olsa geri düğmesi her açılışa özeldir.
    // Eski yükleme, odaya ya da yeni vakaya ikinci bir sahne ekleyemez.
    if (geri.parentElement !== kok) return;
    void sesleriYukle(vakaSesleri(ayar));
    const cozulmus = new Map(adlar.map((ad, i) => [ad, resimler[i]]));
    const tamam = cizimler.hepsi.then(r => { adlar.forEach((ad, i) => cozulmus.set(ad, r[i])); });
    // çoğu kez her şey önyüklü: o zaman yakın plan da perdenin arkasında kurulur
    const kurCagir = () => kur(kok, yas, secenek, ayar, kurucu, adres, cozulmus, kino.length > 0, { tamam, geldi: cizimler.bitti(), sonra: new Set(TEST_MODU ? [] : srcler.filter(s => !ilkler.has(s))) });
    if (cizimler.bitti() || TEST_MODU) void tamam.then(() => { if (geri.parentElement === kok) kurCagir(); }); else kurCagir();
  });
}

/** Kino'nun kapanıştaki varsayılan pozları için */
/** masadaki şeridin ölçeği (yerlesim.css → .vk-hub-serit ile aynı) */
export const HUB_SERIT_OLCEK = 0.96;
const kinoHub = (an: number, asama: string, sasirdi: number, faz = 0) => (asama === 'kutlama' || asama === 'son' ? SECMELI.kino.alkis[alkisKaresi(an + faz)] /* sevinçte kaygılı yüz yok */ : sasirdi && an - sasirdi < 1100 ? SECMELI.kino.sasir : SECMELI.kino.alkis[0]);   // bekleyen Kino göstermez (parmağı şeride düşüyordu)

function kur(kok: HTMLElement, yas: Yas, secenek: VakaKapanisi, ayar: IskeletAyar, kurucu: (I: Iskelet) => Kancalar,
  adres: (ad: string) => string | undefined, cozulmus: Map<string, HTMLImageElement>, kinoVar: boolean,
  yukleme: { /** bütün çizimler çözüldü (cozulmus doldu) */ tamam: Promise<void>; geldi: boolean; /** ilk karede görünmeyen çizimlerin adresleri */ sonra: ReadonlySet<string> }) {
  const resim = (ad: string, sinif = ''): HTMLImageElement => { const r = el('img', sinif); r.src = adres(ad) ?? ''; r.alt = ''; r.draggable = false; r.decoding = 'sync'; return r; };
  // her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11; cesit.ts): kitte ortak olanlar burada, vakanınkiler kurucuda (I.rast)
  const rast = oynayisRast(ayar.testTohumu ?? 1), CESITLI = cesitli();
  // çanta düzeni her oynayışta öncekinden farklı (belirgin fark 1; vaka kendi alanlarıyla en az 3 daha ekler: toplam ≥ 4)
  const kitCesit = CESITLI ? cesitKur(ayar.oyun + '-kit', kitCesitSec, rast, 1) : KIT_CESIT_SABIT;
  /**
   * Kare yığını. `golge` verilirse (oturtma, Barış 26 Kasım: "üstüne tam oturtamamışsın") her karenin arkasında kendi oturma
   * gölgesi durur (etki.ts → oturmaGolgesi): kare değişince gölgesi de değişir; ilk gösterilişte bir kez çizilir.
   */
  const yigin = (adlar: readonly string[], sinif: string, golge?: { g: number; y: number; kayma: Nokta; koyu: number }): Yigin => {
    const kutu = el('div', sinif + ' vk-yigin');
    const kareler = new Map(adlar.map(ad => [ad, resim(ad)] as const));
    for (const [ad, r] of kareler) kareyiHizala(r, ad, ayar.klasor);
    kutu.append(...kareler.values());
    const golgeler = new Map<string, HTMLCanvasElement | null>();
    const golgesi = (ad: string) => {
      if (!golge) return null;
      if (!golgeler.has(ad)) { const c = oturmaGolgesi(cozulmus.get(ad), golge.g, golge.y, golge.kayma, golge.koyu); if (c) { kareyiHizala(c, ad, ayar.klasor); kutu.prepend(c); } golgeler.set(ad, c); }
      return golgeler.get(ad) ?? null;
    };
    let simdi = '';
    const goster = (ad: string) => {
      if (ad === simdi || !kareler.has(ad)) return;
      kareler.get(simdi)?.classList.remove('vk-gorunur'); kareler.get(ad)!.classList.add('vk-gorunur');
      const once = golgeler.get(simdi), yeni = golgesi(ad);
      if (once && once !== yeni) once.hidden = true;
      if (yeni) yeni.hidden = false;
      simdi = ad;
    };
    goster(adlar[0]);
    return { kutu, goster, simdi: () => simdi };
  };
  const sahne = el('div', 'vk-sahne');
  let S = 1;
  const tasma = { yan: 0, dik: 0 };
  let kirp = 0, altPay = 0;
  /** uzun fonun duvar şeridi, ikinci kez: eşyalar ekranın üst kenarının altına iner (yalnız duvarUst verilen vakada) */
  let duvarSeridi: HTMLElement | null = null, kucukPencere: HTMLElement | null = null;
  const iptal = new AbortController();
  const boyutla = () => {
    // iPad'de alta (ya da 'ust' ayarıyla üste) yaslı; şerit ve Kino alt kenarda, şerit yan kırpımda içeri kayar (yerlesim.ts)
    const o = hizaliOlcek(kok.clientWidth || innerWidth, kok.clientHeight || innerHeight, ayar.hiza);
    S = o.s; kirp = o.kirp; altPay = o.altPay;
    hizaUygula(sahne, o);
    tasma.yan = o.sol / o.s; tasma.dik = o.ustPay;
    if (duvarSeridi) {
      const inis = UZUN_PAY + DUVAR_BOSLUK - (ayar.duvarUst ?? 0) - o.ustPay, dar = inis > DUVAR_INIS_EN_COK;
      duvarSeridi.hidden = inis <= 0 || o.ustPay < 1;   // telefonda üst pay yok: şerit gizli
      // dar pay (iPad mini): eşyalar sığmaz; eşyasız duvar satırları uzayıp kesik hâllerini örter, yerlerine küçük pencere gelir
      duvarSeridi.style.clipPath = dar ? `inset(${UZUN_PAY - 45}px 0 1152px 0)` : 'inset(0 0 1207px 0)';
      duvarSeridi.style.transformOrigin = `0 ${UZUN_PAY}px`;
      duvarSeridi.style.scale = dar ? '1 4.5' : ''; duvarSeridi.style.translate = dar ? '' : `0 ${inis.toFixed(1)}px`;
      if (kucukPencere) { kucukPencere.hidden = !dar || o.ustPay < 120; kucukPencere.style.top = `${(DUVAR_BOSLUK - 2 - o.ustPay).toFixed(1)}px`; }
    }
  };
  addEventListener('resize', boyutla, { signal: iptal.signal });
  const TAM: Kutu = { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y };
  const yildizlar = yildizEtkisi(() => resim(ORTAK.yildiz, 'vk-katman vk-yildiz-p'), sure, tasma);
  const noktaya = (e: PointerEvent): Nokta => { const r = sahne.getBoundingClientRect(); return { x: (e.clientX - r.left) / S, y: (e.clientY - r.top) / S }; };
  const ekrana = (p: Nokta): Nokta => { const r = sahne.getBoundingClientRect(); return { x: r.left + p.x * S, y: r.top + p.y * S }; };
  const aktif = () => !iptal.signal.aborted && sahne.isConnected;
  const ses = (ad: string, kazanc = 1, hiz = 1) => { if (aktif()) efekt(ad, kazanc, hiz); };
  // Oyun molasının sözsüz işaretleri konuşma kanalını açmaz veya kesmez.
  const dinlet = (ad: string) => {
    if (ad === 'c-tingir' || ad === 'kz-mee') { ses(ad); return Promise.resolve(); }
    return konus(ad);
  };
  const soyle = (ad: string) => { if (aktif()) void dinlet(ad); };

  let kanca: Kancalar | null = null;
  let yakinHazir: Promise<void> = Promise.resolve();
  let asama = 'giris', calisiyor = true, son = performance.now(), geciste = false, sonOldu = false, sonBaslangic = 0;
  let zipla: Animation | null = null, ziplamaTuru = 0, kinoSasirdi = 0;
  let kinoTepkiPozu: KinoPozu | null = null, kinoTepkiSonu = 0, kinoSimdi: KinoPozu = 'izler';
  /** ipucu merdiveni (vaka-kit/ipucu.ts): aşama geçişi sayacı sıfırlar */
  let ipucuM: ReturnType<typeof ipucuMerdiveni> | null = null;
  let iz: HTMLElement | null = null;
  function iziKaldir() { iz?.remove(); iz = null; }
  function etkilesti() { iziKaldir(); ipucuM?.etkilesti(); }
  // Tablette sahnenin üstündeki duvar da oyuna aittir.
  kok.addEventListener('pointerdown', iziKaldir, { capture: true, signal: iptal.signal });
  iptal.signal.addEventListener('abort', iziKaldir, { once: true });

  // ——————————————————————————— masa
  const hub = el('div', 'vk-gorunum vk-hub');
  const mola = oyunMolasi(ayar.oyun);
  const H = ayar.hasta;
  // oturtma: hasta masaya, çanta yere otursun (her karenin kendi gölgesi; etki.ts → oturmaGolgesi)
  const hastaY = yigin([...H.bekleme, H.kirp, ...H.sevinc, ...H.son], 'vk-katman vk-zipzip', { g: H.kutu.g, y: H.kutu.y, kayma: { x: 12, y: 20 }, koyu: 0.28 });
  koy(hastaY.kutu, H.kutu);
  const canta = el('button', 'vk-katman vk-canta'); canta.type = 'button'; canta.setAttribute('aria-label', mola ? (ingilizce() ? 'Toy basket' : 'Oyuncak sepeti') : (ingilizce() ? 'Doctor’s bag' : 'Doktor çantası')); koy(canta, HUB.canta);
  // çanta sedyenin halısına değmesin: sol kenarından biraz küçülür (transform animasyonlarından ayrı 'scale' özelliği)
  Object.assign(canta.style, { scale: '0.94', transformOrigin: '0% 50%' });
  const cantaY = yigin([ORTAK.cantaKapali, ORTAK.cantaAcik], 'vk-canta-resmi', mola ? undefined : { g: HUB.canta.g, y: HUB.canta.y, kayma: { x: 12, y: 22 }, koyu: 0.34 }); canta.append(cantaY.kutu);
  /** simgesi verilmemiş alet ince uzunsa (çubuk, termometre) ölçülüp eğik yerleşir; öbürleri bugünkü gibi */
  const inceSimge = (ad: string): Simge | undefined => { const s = otoSimge(cozulmus.get(ad)); return s && s.aci ? s : undefined; };
  /** yuvadaki alet: simgesi varsa yuvayı dolduran iri simge (kutu içinde), yoksa sabit kare resim */
  const yuvaAleti = (ad: string, p: Nokta, kare: number, hedef: { g: number; y: number }): HTMLElement => {
    const sg = ayar.simgeler?.[ad] ?? inceSimge(ad);
    if (!sg) { const r = resim(ad, 'vk-yuva-aleti'); ortala(r, p, kare, kare); return r; }
    const k = el('div', 'vk-yuva-aleti vk-simge'); ortala(k, p, hedef.g, hedef.y);
    const r = resim(ad); simgeYerlestir(r, sg, hedef, hedef); k.append(r); return k;
  };
  const CANTA_SIMGE = { g: HUB.yuvaBoyu[0] * 0.9, y: HUB.yuvaBoyu[1] * 0.86 };
  const cantaAletleri = ayar.cantaAletleri.slice(0, 4).map((ad, i) => {
    const [x, y] = HUB.yuvalar[kitCesit.cantaSirasi[i]];
    const p = mola ? { x: 320 + (i - (ayar.cantaAletleri.length - 1) / 2) * 148, y: 485 + (i % 2) * 30 } : { x, y };
    const r = yuvaAleti(ad, p, HUB.yuvaBoyu[1], CANTA_SIMGE);
    r.hidden = !mola;
    if (mola) { r.style.rotate = (i % 2 ? 12 : -12) + 'deg'; canta.prepend(r); }
    else canta.append(r);
    return r;
  });
  const hubSerit = el('div', 'vk-katman vk-serit vk-hub-serit'); koy(hubSerit, HUB.serit);
  ayar.seritAletleri.slice(0, 3).forEach((ad, i) => { const [x, y] = SERIT_YUVALARI[i]; hubSerit.append(yuvaAleti(ad, { x, y }, SERIT_YUVA_BOYU[1] * 1.3, SIMGE_HEDEF)); });
  // yıldızın yuvası: aletlerin hemen arkası (az aletli vakada şerit daralır, boş yuva kalmaz); yıldız göğse uçunca yerine
  // cantaAletleri[3] oturur (Klinik, 25 Kasım)
  const yildizYuvasi = Math.min(3, ayar.seritAletleri.length);
  const hubYildiz = resim(ORTAK.yildiz, 'vk-yuva-aleti'); { const [x, y] = SERIT_YUVALARI[yildizYuvasi]; ortala(hubYildiz, { x, y }, SERIT_YUVA_BOYU[1], SERIT_YUVA_BOYU[1]); } hubSerit.append(hubYildiz);
  const dorduncuAd = ayar.cantaAletleri[3];
  const hubDorduncu = dorduncuAd ? yuvaAleti(dorduncuAd, { x: SERIT_YUVALARI[yildizYuvasi][0], y: SERIT_YUVALARI[yildizYuvasi][1] }, SERIT_YUVA_BOYU[1] * 1.3, SIMGE_HEDEF) : el('div', 'vk-yuva-aleti');
  hubDorduncu.hidden = true; hubSerit.append(hubDorduncu);
  tepsiyiKur(hubSerit, yildizYuvasi + 1, tepsiTuru(ayar.oyun));
  const kinoY = kinoVar ? yigin(KINO, 'vk-katman vk-kino') : null;
  if (kinoY) koy(kinoY.kutu, HUB.kino);
  const hastaDugmesi = el('button', 'vk-katman vk-kol-dugmesi'); hastaDugmesi.type = 'button'; hastaDugmesi.setAttribute('aria-label', H.ad); ortala(hastaDugmesi, H.dokunma, H.dugme[0], H.dugme[1]); hastaDugmesi.hidden = true;
  const yagmurKati = el('div', 'vk-katman vk-yagmur');
  const hubYildizlari = yildizlar.havuz(yagmurKati, 40);
  hub.append(resim(ORTAK.hubFon, 'vk-fon'), hastaY.kutu, canta, hubSerit, ...(kinoY ? [kinoY.kutu] : []), hastaDugmesi, yagmurKati);
  kenarUzat(hub, [[cozulmus.get(ORTAK.hubFon), TAM]]);
  masaFonuUzat(hub, !!mola);
  if (mola) hastaY.kutu.before(odaCizimi('hali', 'vk-oyun-halisi'));

  // ——————————————————————————— yakın plan (vakanın katmanları kurucuda fonun üstüne eklenir)
  const yakin = el('div', 'vk-gorunum vk-yakin vk-altta');
  const etkiKati = el('div', 'vk-katman vk-etki-kati');
  const dok = el('div', 'vk-katman vk-serit vk-dok'); koy(dok, YAKIN.serit);
  const elKati = el('div', 'vk-katman vk-el');
  const kinoYakinY = kinoVar ? yigin(Object.values(KINO_POZLARI), 'vk-katman vk-kino-yakin') : null;
  if (kinoYakinY) koy(kinoYakinY.kutu, YAKIN.kino);
  // uzun fon: 'alt' hizada ek pay üstte (fon sahnenin 384 px üstünden başlar), 'ust' hizada altta
  const uzunAd = uzunFonAdi(ayar.yakinFon), uzunKutu: Kutu = ayar.hiza === 'ust' ? { sol: 0, ust: 0, g: 2048, y: 1152 + UZUN_PAY } : { ...UZUN_FON_KUTU };
  const uzunFon = cozulmus.has(uzunAd) ? resim(uzunAd, 'vk-katman vk-uzun-fon') : null;
  if (uzunFon) koy(uzunFon, uzunKutu);
  yakin.append(uzunFon ?? resim(ayar.yakinFon, 'vk-fon'));
  if (uzunFon && ayar.duvarUst) {
    duvarSeridi = resim(uzunAd, 'vk-katman vk-uzun-fon vk-duvar-seridi'); koy(duvarSeridi, uzunKutu);
    kucukPencere = el('img', 'vk-katman vk-duvar-seridi'); (kucukPencere as HTMLImageElement).src = duvarPencere; kucukPencere.setAttribute('alt', '');
    koy(kucukPencere, { sol: 1640, ust: 0, g: 200, y: 204 });
    yakin.append(duvarSeridi, kucukPencere);
  }
  if (ayar.oyun === 'kuzu') { const duvar = el('div', 'vk-tamir-duvari'); duvar.append(odaCizimi('raf-dar', 'vk-raf vk-raf-sol'), odaCizimi('raf', 'vk-raf vk-raf-sag')); yakin.append(duvar); }
  if (mola) yakin.append(odaCizimi('hali', 'vk-oyun-halisi'));
  const tekrar = el('button', 'vk-tekrar'); tekrar.style.width = tekrar.style.height = TEKRAR_BOYU + 'px'; tekrar.type = 'button'; tekrar.setAttribute('aria-label', 'Yeniden oyna'); tekrar.hidden = true;
  { const r = el('img', ''); r.src = TEKRAR_DUGMESI; r.alt = ''; r.draggable = false; tekrar.append(r); }
  sahne.append(hub, yakin, tekrar);
  kok.append(sahne);
  // vaka içi oda sesi: saat tıkırtısı ve uzaktan kuş, çok kısık (1 sn'den uzun sessizlik olmasın); sahne kalkınca susar
  iptal.signal.addEventListener('abort', vakaOrtami(sahne), { once: true });
  boyutla();

  // ——————————————————————————— yardımcılar
  function oynat(adlar: readonly string[], p: Nokta, g: number, h: number, ms: number, sec: { hedef?: HTMLElement; taban?: boolean; kay?: number; kayX?: number; don?: number; olcek?: number } = {}): Promise<void> {
    const r = resim(adlar[0], 'vk-katman vk-dizi');
    koy(r, { sol: p.x - g / 2, ust: sec.taban ? p.y - h : p.y - h / 2, g, y: h });
    (sec.hedef ?? etkiKati).append(r);
    const kx = sec.kayX ?? 0, ky = sec.kay ?? 0, d = sec.don ?? 0, o = sec.olcek ?? 1;
    const a = r.animate([
      { transform: `translate(0, 0) rotate(0deg) scale(${o})`, opacity: 1 },
      { transform: `translate(${kx}px, ${-ky}px) rotate(${d}deg) scale(${o})`, opacity: 1, offset: 0.8 },
      { transform: `translate(${kx * 1.15}px, ${-ky * 1.15}px) rotate(${d}deg) scale(${o})`, opacity: 0 },
    ], { duration: sure(ms * adlar.length), easing: 'linear', fill: 'forwards' });
    adlar.forEach((ad, i) => { if (i) setTimeout(() => { r.src = adres(ad) ?? ''; }, sure(ms * i)); });
    return a.finished.then(() => r.remove(), () => r.remove());
  }
  function parilti(p: Nokta, boy = 190, hedef: HTMLElement = etkiKati) {
    const r = resim(ORTAK.pof[1], 'vk-katman vk-pof'); ortala(r, p, boy, boy); hedef.append(r);
    void r.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: sure(380), easing: 'ease-out' }).finished.then(() => r.remove(), () => r.remove());
  }
  const yakinYildizlari = yildizlar.havuz(etkiKati, 14);
  function kinoTepki(poz: KinoPozu, ms = 700, px = 22) { kinoTepkiPozu = poz; kinoTepkiSonu = performance.now() + ms; hop(kinoYakinY?.kutu, px); }
  let dokYuvasi = 0;   // yakın plandaki şeritte kullanılan yuva sayısı (kurucudan sonra şerit buna göre daralır)
  const dokDugmesi = (i: number, ad: string, etiket: string) => {
    dokYuvasi = Math.max(dokYuvasi, i + 1);
    const b = el('button', 'vk-dok-aleti'); b.type = 'button'; b.setAttribute('aria-label', etiket); b.dataset.yuva = String(i);
    const [x, y] = SERIT_YUVALARI[i], sg = ayar.simgeler?.[ad] ?? inceSimge(ad), duz = sg || mola ? undefined : otoSimge(cozulmus.get(ad));
    if (sg) { ortala(b, { x, y }, SIMGE_DUGME.g, SIMGE_DUGME.y); const r = resim(ad); simgeYerlestir(r, sg, SIMGE_DUGME, mola ? { g: 262, y: 128 } : undefined); b.append(r); }
    else if (duz) {
      // Boyu aynı kalır; dolu kısmı yuvanın ortasına gelir, gözden uzunsa göze sığar (atkının püskülü çerçeveye ve kilide biniyordu).
      ortala(b, { x, y }, DOK_ALET_BOYU, DOK_ALET_BOYU);
      const k = DOK_ALET_BOYU / Math.max(...duz.tuval), r = resim(ad), [x0, y0, x1, y1] = duz.dolu;
      simgeYerlestir(r, duz, { g: DOK_ALET_BOYU, y: DOK_ALET_BOYU }, { g: Math.min(SIMGE_HEDEF.g, (x1 - x0) * k), y: Math.min(SIMGE_HEDEF.y, (y1 - y0) * k) });
      b.append(r);
    } else {
      ortala(b, { x, y }, DOK_ALET_BOYU, DOK_ALET_BOYU);
      const r = resim(ad);
      if (mola) {
        // Sepetteki düğme ve fırça çerçevenin üstüne binmesin. Sadece
        // çizimin boyu değişir, dokunma alanı aynı kalır.
        r.style.position = 'absolute';
        ortala(r, { x: DOK_ALET_BOYU / 2, y: DOK_ALET_BOYU / 2 }, 140, 140);
      }
      b.append(r);
    }
    dok.append(b);
    return b;
  };
  /**
   * Şeridin düzeni (Barış, 26 Kasım: "hiçbir şey üstüne binmesin"):
   * - Aynı yuvayı sırayla paylaşan aletlerden yuvada yalnız biri görünür: sırası gelen (gizli değil); yoksa en son kullanılan
   *   (soluk); o da yoksa ilki (soluk, sırası gelmemiş). Öbürleri `vk-dok-paylas` ile tamamen saklı (yerlesim.css).
   * - Şeritteki bütün aletler kullanılınca şerit aşağı kayıp çekilir (`vk-serit-bitti`): örtü, battaniye gibi son hâller yarım örtülmez.
   * Vakalar aleti `hidden` (sırası gelmemiş ya da kullanılmış) ya da `us-kullanildi` ile işaretler; bir kez görünmüş sonra gizlenmiş
   * alet kullanılmış sayılır.
   */
  let kullanimSirasi = 0;
  const yuvaPaylasimi = () => {
    const dugmeler = [...dok.querySelectorAll<HTMLElement>(':scope > .vk-dok-aleti[data-yuva]')];
    const kullanildi = (b: HTMLElement) => b.classList.contains('us-kullanildi') || (b.hidden && b.dataset.goruldu === '1');
    for (const b of dugmeler) {
      if (!b.hidden && !b.classList.contains('us-kullanildi')) { b.dataset.goruldu = '1'; delete b.dataset.bitti; }
      else if (kullanildi(b) && !b.dataset.bitti) b.dataset.bitti = String(++kullanimSirasi);
    }
    const yuvalar = new Map<string, HTMLElement[]>();
    for (const b of dugmeler) { const l = yuvalar.get(b.dataset.yuva!) ?? []; l.push(b); yuvalar.set(b.dataset.yuva!, l); }
    const sakla = (b: HTMLElement, v: boolean) => { if (b.classList.contains('vk-dok-paylas') !== v) b.classList.toggle('vk-dok-paylas', v); };
    for (const l of yuvalar.values()) {
      const sonKullanilan = l.filter(kullanildi).sort((a, b) => Number(b.dataset.bitti) - Number(a.dataset.bitti))[0];
      const goster = l.length < 2 ? null : l.find(b => b.classList.contains('vk-soru-secenek')) ?? l.find(b => !b.hidden && !b.classList.contains('us-kullanildi')) ?? sonKullanilan ?? l[0];
      for (const b of l) sakla(b, goster !== null && b !== goster);
    }
    const bitti = dugmeler.length > 0 && dugmeler.every(kullanildi);
    if (dok.classList.contains('vk-serit-bitti') !== bitti) dok.classList.toggle('vk-serit-bitti', bitti);
  };
  new MutationObserver(yuvaPaylasimi).observe(dok, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  const aletler = new Map<string, { a: Alet; kutu: HTMLDivElement; golge: HTMLCanvasElement | null }>();
  const aletEkle = (ad: string, a: Alet, icerik: HTMLElement[], golgeCizimi: string | null) => {
    const k = el('div', 'vk-tutulan vk-bekler'); k.dataset.alet = ad;
    k.style.width = a.g + 'px'; k.style.height = a.y + 'px';
    k.append(...icerik);
    const golge = golgeCizimi ? golgeYap(cozulmus.get(golgeCizimi)!, a.g, a.y) : null;
    if (golge) elKati.prepend(golge);
    elKati.append(k);
    aletler.set(ad, { a, kutu: k, golge });
    return k;
  };

  // ——————————————————————————— elde tutulan alet
  let tutulan: Tutulan | null = null;
  /** dokunup bırakılan alet işi kendisi yaparken ucunun yeri (aletiYurut) */
  let oto: { t: Tutulan; uc: Nokta } | null = null, tutmaAsamasi = '';
  const ucNoktasi = (t: Tutulan, parmak = t.parmak): Nokta => (oto?.t === t ? oto.uc : elUcu(t, parmak, S, t.a, t.a.kaldir ?? 40));
  const ucaCiz = (t: Tutulan, uc: Nokta) => {
    const x = uc.x - t.a.uc[0] * t.a.g, y = uc.y - t.a.uc[1] * t.a.y, don = `rotate(${t.egim.toFixed(2)}deg) scale(${ELDE_OLCEK})`;
    t.kutu.style.transform = `translate3d(${x}px, ${y}px, 0) ${don}`;
    if (t.golge) t.golge.style.transform = `translate3d(${x + 18}px, ${y + 32}px, 0) ${don}`;
  };
  const golgeSondur = (t: Tutulan) => { t.golge?.getAnimations().forEach(c => c.cancel()); t.golge?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(150), fill: 'forwards' }); };
  function tut(kaynak: HTMLElement, ad: string, e: PointerEvent) {
    if (tutulan || !aktif()) return;
    const k = aletler.get(ad)!;
    k.kutu.getAnimations().forEach(c => c.cancel());
    k.kutu.classList.remove('vk-bekler');
    const t: Tutulan = { ad, kaynak, kutu: k.kutu, a: k.a, parmak: noktaya(e), id: e.pointerId, golge: k.golge, egim: 0, once: noktaya(e), ucOnce: null };
    k.kutu.style.transformOrigin = `${k.a.uc[0] * 100}% ${k.a.uc[1] * 100}%`;
    if (k.golge) {
      k.golge.style.transformOrigin = k.kutu.style.transformOrigin;
      k.golge.getAnimations().forEach(c => c.cancel());
      k.golge.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(140), easing: 'ease-out', fill: 'forwards' });
    }
    hop(kinoYakinY?.kutu, 8, 200);
    kaynak.classList.add('vk-kalkti');
    try { kaynak.setPointerCapture(e.pointerId); } catch { /* pencere olayları yeter */ }
    tutulan = t; oto = null; tutmaAsamasi = asama;
    ucaCiz(t, ucNoktasi(t));
    for (const c of k.kutu.children) {
      if (!(c instanceof HTMLElement) || c.classList.contains('vk-ic')) continue;
      c.style.transformOrigin = `${k.a.tut[0] * 100}% ${k.a.tut[1] * 100}%`;
      c.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: sure(120), easing: 'cubic-bezier(.2,.8,.3,1.3)' });
    }
    ses('e-tik', 0.7, 1.2);
  }
  const bekleyeAl = (t: Tutulan) => {
    if (tutulan?.kaynak === t.kaynak) return;
    t.kaynak.classList.remove('vk-kalkti');
    if (tutulan && tutulan.kutu === t.kutu) return;
    t.kutu.getAnimations().forEach(c => c.cancel()); t.kutu.classList.add('vk-bekler');
  };
  function birak(t: Tutulan) {
    if (tutulan === t) tutulan = null;
    golgeSondur(t);
    const k = t.kaynak.getBoundingClientRect(), s = sahne.getBoundingClientRect();
    const hedef = { x: (k.left + k.width / 2 - s.left) / S, y: (k.top + k.height / 2 - s.top) / S };
    const bitir = () => bekleyeAl(t);
    if (!t.kaynak.isConnected || t.kaynak.hidden) { bitir(); return; }
    const ox = t.a.uc[0] * t.a.g, oy = t.a.uc[1] * t.a.y, kucuk = Math.min(1, (k.height / S) / t.a.y);
    const varis = `translate3d(${hedef.x - ox - kucuk * (t.a.g / 2 - ox)}px, ${hedef.y - oy - kucuk * (t.a.y / 2 - oy)}px, 0) rotate(0deg) scale(${kucuk})`, ms = sure(240), easing = 'cubic-bezier(.3,.7,.3,1)';
    // gölge aletle birlikte döner; bırakılan yerde asılı kalıp sönmez
    t.golge?.animate([{ transform: t.golge.style.transform }, { transform: varis }], { duration: ms, easing });
    void t.kutu.animate([{ transform: t.kutu.style.transform }, { transform: varis }], { duration: ms, easing, fill: 'forwards' }).finished.then(bitir, bitir);
  }
  async function yerineKoy(t: Tutulan, p: Nokta, kucuk = 1, ms = 220): Promise<void> {
    if (tutulan === t) tutulan = null;
    golgeSondur(t);
    const ox = t.a.uc[0] * t.a.g, oy = t.a.uc[1] * t.a.y;
    await t.kutu.animate([{ transform: t.kutu.style.transform }, { transform: `translate3d(${p.x - ox}px, ${p.y - oy}px, 0) rotate(0deg) scale(${kucuk})` }],
      { duration: sure(ms), easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished.catch(() => undefined);
    bekleyeAl(t);
  }

  function asamaGec(a: string) {
    if (!aktif()) return;
    etkilesti();
    asama = a;
    kok.dataset.asama = a;
    for (const b of sahne.querySelectorAll('.vk-sirada')) b.classList.remove('vk-sirada');
    if (kanca) for (const b of kanca.siradaki()) b.classList.add('vk-sirada');
    if (yas !== DUSUNME_YASI) return;
    // 5+ sayma önce: sayma bitene dek aşamanın aleti parlamaz, sorusu açılmaz; bitince aşama yeniden kurulur
    const sy = saymalar.find(x => x.d.d.asama === a && !x.d.bitti);
    if (sy) {
      for (const b of sahne.querySelectorAll('.vk-sirada')) b.classList.remove('vk-sirada');
      sy.d.baslat(() => { if (calisiyor && asama === a) asamaGec(a); });
      return;
    }
    for (const q of sorular) if (q.d.asama === a) { q.baslat(); for (const b of q.secenekler) b.classList.remove('vk-sirada'); }
  }
  // ——————————————————————————— 5+ sayma (sayma.ts)
  const sayKati = el('div', 'vk-katman vk-say-kati');
  const saymalar: { d: SaymaDenetimi; nesneler: () => readonly SayilanNesne[] }[] = [];
  const acikSayma = () => saymalar.find(x => x.d.acik)?.d;
  const sayma = (d: SaymaSorusu, nesneler: () => readonly SayilanNesne[], dokunuldu?: (i: number) => void) => {
    if (yas !== DUSUNME_YASI) return;
    saymalar.push({ nesneler, d: new SaymaDenetimi(d, nesneler, {
      kat: sayKati, soyle, ses, konusuyor, sure, dokunuldu,
      kinoTepki: (poz, ms, px) => kinoTepki(poz, ms, px), parilti: (p, boy) => parilti(p, boy),
    }) });
  };
  // sayma açıkken yakın plandaki dokunuş önce sayılır (nesneye denk gelirse olağan dinleyicilere geçmez)
  yakin.addEventListener('pointerdown', e => { const s0 = acikSayma(); if (e.button === 0 && s0 && s0.dokun(noktaya(e))) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, signal: iptal.signal });
  iptal.signal.addEventListener('abort', () => { for (const x of saymalar) x.d.kapat(); });
  // ——————————————————————————— 5+ düşünme katmanı (dusunme.ts)
  const sorular: AletSorusuDenetimi[] = [];
  /** açık soru henüz yanlışsız: o sorunun seçeneğini zıplatmak cevabı ele verir */
  const cevabiVerir = (x: HTMLElement) => sorular.some(q => q.acik && !q.gosterir && q.secenekler.includes(x));
  const merkezi = (e: Element): Nokta => { const r = e.getBoundingClientRect(), s0 = sahne.getBoundingClientRect(); return { x: (r.left + r.width / 2 - s0.left) / S, y: (r.top + r.height / 2 - s0.top) / S }; };
  const hangiAlet = (d: AletSorusu, dogru: HTMLElement, yanlislar: HTMLElement[], hedef: () => Nokta, kikir?: () => void) => {
    sorular.push(new AletSorusuDenetimi(d, dogru, yanlislar, hedef, {
      kat: elKati, merkez: merkezi, soyle, ses, konusuyor, kinoTepki: (poz, ms, px) => kinoTepki(poz, ms, px), ziplat, sure,
      parilti: (p, boy) => parilti(p, boy), kikir,
    }));
  };
  const yanlis = (b: HTMLElement) => { salla(b); ses('e-tik', 0.5, 0.8); kinoTepki('sasir', 450, 10); kanca?.siradaki().filter(x => x !== b && !cevabiVerir(x)).forEach(ziplat); if (!TEST_MODU) ornekGoster(); };
  const hazirMi = (e: PointerEvent) => e.button === 0 && !tutulan && !geciste && !acikSayma();
  const aletDugmesi = (kaynak: HTMLElement, ad: string, sirada: () => boolean, once?: () => void) => kaynak.addEventListener('pointerdown', e => {
    if (!hazirMi(e)) return;
    if (!sirada()) { yanlis(kaynak); return; }
    once?.();
    tut(kaynak, ad, e);
  });

  // ——————————————————————————— kapanış
  let takiliYildiz: HTMLImageElement | undefined;
  let sonYildizPozu = '';
  function yildiziHizala() {
    if (!takiliYildiz || sonYildizPozu === hastaY.simdi()) return;
    sonYildizPozu = hastaY.simdi();
    const p = H.yildizNoktalari?.[sonYildizPozu];
    if (p) ortala(takiliYildiz, hizaliNokta(sonYildizPozu, p, H.kutu, ayar.klasor), 104, 104);
  }
  async function kutla() {
    if (!kanca || !aktif()) return;
    ses('e-cin');
    kinoTepki('sevin', 900, 28);
    yildizlar.sac(yakinYildizlari, kanca.kutlamaYeri, 9, 320, 76);
    await bekle(ayar.kapanis.parlama);
    if (!aktif()) return;
    await uzaklas();
    if (!calisiyor) return;
    const t0 = performance.now();
    hastaY.kutu.style.transformOrigin = '50% 91%';
    zipla = hastaY.kutu.animate(ZIPLAMA_KARELERI, { duration: ZIPLAMA_MS, iterations: Infinity });
    ziplamaTuru = 0;
    yildizlar.yagdir(hubYildizlari, 14);
    kinoY?.kutu.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)', offset: 0.45 }, { transform: 'translateY(0)' }], { duration: 300, iterations: 2, easing: 'ease-in-out' });
    await bekle(100);
    // masa şeridi sol kenardan ve dikey ortadan .96 küçük (yerlesim.css → .vk-hub-serit): yuvanın gerçek yeri
    const SK = HUB_SERIT_OLCEK;
    const bas = { x: HUB.serit.sol + SERIT_YUVALARI[yildizYuvasi][0] * SK + kirp, y: HUB.serit.ust + HUB.serit.y / 2 + (SERIT_YUVALARI[yildizYuvasi][1] - HUB.serit.y / 2) * SK + altPay - seritKaldir(S) };
    hubYildiz.hidden = true;
    // yıldız göğse uçtu: dördüncü yuva boş kalmasın, çantanın dördüncü aleti yerine oturur
    hubDorduncu.hidden = false; void hubDorduncu.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.08)', offset: 0.7 }, { opacity: 1, transform: 'scale(1)' }], { duration: sure(320), easing: 'ease-out' });
    const y = resim(ORTAK.yildiz, 'vk-katman vk-ucan-yildiz'); ortala(y, H.gogus, 120, 120); hub.append(y);
    const dx = bas.x - H.gogus.x, dy = bas.y - H.gogus.y;
    await y.animate([{ transform: `translate(${dx}px, ${dy}px) scale(1.1) rotate(0deg)` }, { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 190}px) scale(1.7) rotate(200deg)`, offset: 0.55 }, { transform: 'translate(0, 0) scale(1) rotate(360deg)' }],
      { duration: sure(480), easing: 'cubic-bezier(.3,0,.4,1)' }).finished.catch(() => undefined);
    if (!calisiyor) return;
    ses('e-cin');
    if (H.yildizNoktalari?.[hastaY.simdi()]) {
      takiliYildiz = y;
      y.style.opacity = '1';
      hastaY.kutu.append(y);
      yildiziHizala();
    }
    parilti(H.gogus, 300, hub);
    await bekle(Math.max(0, ayar.kapanis.sevinc - (performance.now() - t0) - 300));
    if (!calisiyor) return;
    // son poz (şaka ya da son sevinç): zıplama durur
    sonOldu = true;
    sonBaslangic = performance.now();
    zipladanIndir(hastaY.kutu, zipla, sure(130)); zipla = null;
    hastaY.goster(H.son[0]);
    yildiziHizala();
    if (!H.sonKareMs) yaylan(hastaY.kutu, sure(300));
    hop(kinoY?.kutu, 20);
    if (secenek.sozluBitir && ayar.sozler.son) {
      asamaGec('son');
      secenek.sozluBitir(ayar.sozler.son, ayar.sozler.sonSonra);
      return;
    }
    const ilk = ayar.sozler.son ? dinlet(ayar.sozler.son) : Promise.resolve();
    if (ayar.sozler.sonSonra) { const s = ayar.sozler.sonSonra; void ilk.then(() => { if (calisiyor && sahne.isConnected) soyle(s); }); }
    await bekle(300);
    if (!calisiyor) return;
    asamaGec('son');
    tekrar.hidden = false;
    pop(tekrar, 300);
    secenek.bitince?.();
  }
  function inis(tur: number) {
    if (asama === 'son') { yildizlar.yagdir(hubYildizlari, 2); return; }
    ses('e-pat', 0.3, 0.8);
    if (tur % 2 === 0) ses('e-cin', 0.14, 1.1 + (tur % 6) * 0.06);
    yildizlar.yagdir(hubYildizlari, 5);
  }
  tekrar.addEventListener('click', () => { calisiyor = false; iptal.abort(); sus(); yenidenOyna(kok, sahne, sure, () => vakaBaslat(kok, yas, secenek, ayar, kurucu)); });

  // ——————————————————————————— masa → yakın plan
  const kamera = (k: number) => {
    const y = H.yaklasma, t = (k - 1) / (y.olcek - 1);
    return `translate(${y.x + (SAHNE.g / 2 - y.x) * t - y.x * k}px, ${y.y + (SAHNE.y / 2 - y.y) * t - y.y * k}px) scale(${k})`;
  };
  async function yaklas() {
    if (geciste) return;
    geciste = true;
    hastaDugmesi.hidden = true;
    await yakinHazir;   // çocuk çizimlerden hızlıysa masada kısa bir an beklenir, yarım yakın plan görünmez
    if (!aktif()) return;
    ses('e-vuu', 0.7);
    yakin.classList.remove('vk-altta');
    yakin.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: sure(430), easing: 'ease-in' });
    const asagi = 'translateY(240px)', dahaAsagi = 'translateY(420px)';   // şerit ve Kino zaten alt kenarda (yerlesim.css)
    dok.animate([{ transform: asagi }, { transform: asagi, offset: 0.6 }, { transform: 'translateY(0)' }], { duration: sure(620), easing: 'cubic-bezier(.2,.9,.3,1.15)' });
    kinoYakinY?.kutu.animate([{ transform: dahaAsagi }, { transform: dahaAsagi, offset: 0.55 }, { transform: 'translateY(0)' }], { duration: sure(700), easing: 'cubic-bezier(.2,.9,.3,1.15)' });
    await hub.animate([{ transform: kamera(1) }, { transform: kamera(H.yaklasma.olcek) }], { duration: sure(ayar.kapanis.kamera), easing: 'cubic-bezier(.5,0,.6,1)' }).finished.catch(() => undefined);
    if (!aktif()) return;
    hub.classList.add('vk-altta');
    tepsiyeDiz.kapat();
    geciste = false;
    kanca?.yaklasinca();
  }
  async function uzaklas() {
    geciste = true;
    ses('e-vuu', 0.7, 1.15);
    hub.classList.remove('vk-altta');
    hastaY.goster(H.sevinc[0]);
    void yakin.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure(260), easing: 'ease-out', fill: 'forwards' });
    await hub.animate([{ transform: kamera(H.yaklasma.olcek) }, { transform: kamera(1) }], { duration: sure(ayar.kapanis.kamera), easing: 'cubic-bezier(.3,0,.3,1)' }).finished.catch(() => undefined);
    yakin.classList.add('vk-altta');
    geciste = false;
  }
  const tepsiyeDiz = cantayiTepsiyeBagla(hubSerit, cantaAletleri, hubYildiz, () => {
    if (asama === 'giris') cantaAc();
    else if (asama === 'canta' && !hastaDugmesi.hidden) void yaklas();
  }, sure, iptal.signal, i => {
    ses('e-tik', .83, 1.1 + .08 * i);
    // tepsi doldu: hazırlık bitti, hastaya kendiliğinden yaklaşılır
    if (!tepsiyeDiz.diziliyor() && !TEST_MODU) setTimeout(() => { if (aktif() && asama === 'canta' && !hub.classList.contains('vk-altta')) void yaklas(); }, sure(650));
    return kanca?.hazirlandi?.(i) ?? false;
  });
  canta.addEventListener('pointerdown', cantaAc);
  function cantaAc() {
    if (asama !== 'giris') return;
    tepsiyeDiz.ac();
    asamaGec('canta');
    ses('e-cit');
    cantaY.goster(ORTAK.cantaAcik);
    canta.classList.add('vk-acik');
    canta.animate([{ transform: 'scale(.96)' }, { transform: 'scale(1.04)', offset: 0.55 }, { transform: 'scale(1)' }], { duration: sure(260), easing: 'ease-out' });
    cantaAletleri.forEach((r, i) => setTimeout(() => { r.hidden = false;
      // Sıçrayıştan sonra alt uç yeniden sepet ağzının arkasında kalsın.
      if (mola) r.animate([{ translate: '0 0' }, { translate: '0 -90px' }, { translate: '0 -8px' }], { duration: sure(470), fill: 'forwards' });
      else pop(r);
      ses('e-tik', 0.8, 1 + i * 0.08); }, sure(140 + i * 95)));
    kinoSasirdi = performance.now();
    hop(kinoY?.kutu, 18);
    setTimeout(() => { soyle(ayar.sozler.canta); hastaDugmesi.hidden = false; }, sure(420));
    setTimeout(() => hop(kinoY?.kutu, 14, 220), sure(1150));
  }
  hastaDugmesi.addEventListener('pointerdown', () => { if (asama === 'canta') void yaklas(); });

  const I: Iskelet = {
    yas, kok, sahne, hub, yakin, etkiKati, elKati, dok, cozulmus, rast, cesitli: CESITLI, adres, resim, yigin, oynat, parilti,
    yildizSac: (p, adet = 7) => yildizlar.sac(yakinYildizlari, p, adet, 260, 60),
    tini: oran => { if (aktif()) oyunTinisi(ayar.oyun, oran); },
    ses, soyle, kinoTepki, kinoYakin: kinoYakinY?.kutu ?? null, dokDugmesi, aletEkle, aletDugmesi, yanlis, hangiAlet, soruAcik: () => sorular.some(q => q.acik) || !!acikSayma(), sayma, saymaAcik: () => !!acikSayma(), tut,
    tutulan: () => tutulan, kendiYap: () => !!tutulan && kendiYap(tutulan), kendiGit: b => { setTimeout(() => parcaKendiGitsin(b), sure(260)); }, ucNoktasi: t => ucNoktasi(t), birak, yerineKoy, asama: () => asama, asamaGec, kutla, calisiyor: aktif, noktaya, ekrana, iptal: iptal.signal,
  };
  // Yakın planı vakanın kurucusu kurar. Çizimler geldiyse hemen; gelmediyse çocuk masada oynarken, geldiği anda.
  let K: Kancalar = { yaklasinca: () => undefined, kare: () => undefined, kutlamaYeri: { x: SAHNE.g / 2, y: SAHNE.y / 2 }, siradaki: () => [] };
  const yakiniKur = () => {
    K = kurucu(I);
    tepsiyiKur(dok, dokYuvasi, ayar.oyun === 'cingirak' ? 'sepet-dar' : tepsiTuru(ayar.oyun));
    kanca = K;
    // vakanın katmanları fonun üstünde; etkiler, Kino, şerit ve el en üstte
    yakin.append(etkiKati, sayKati, ...(kinoYakinY ? [kinoYakinY.kutu] : []), dok, elKati);
    kenarUzat(yakin, uzunFon ? [[cozulmus.get(uzunAd), uzunKutu]] : [[cozulmus.get(ayar.yakinFon), TAM]]);
    if (mola) masaFonuUzat(yakin, true);
    // Koyu sınırı olan fonlarda içeriden örnekle. Aksi halde mobilyanın çizgisi yanlarda kırılır.
    if (!ayar.kenaraKadar) yanlariIcedenDoldur(yakin, uzunFon ? cozulmus.get(uzunAd) : cozulmus.get(ayar.yakinFon), uzunFon ? uzunKutu : TAM);
    for (const b of K.siradaki()) b.classList.add('vk-sirada');
  };
  const kuruldu = yukleme.geldi || TEST_MODU ? (yakiniKur(), Promise.resolve()) : yukleme.tamam.then(() => { if (aktif()) yakiniKur(); });

  // Kino'ya bir kez dokunmak veya son ipucu basamağı aynı hareketi gösterir.
  // Sorularda doğru seçeneği işaretleme. Hiçbir ipucu oyunun sayaçlarını ilerletmez.
  function ornekGoster(): boolean {
    if (asama === 'canta' && !hub.classList.contains('vk-altta')) { iziKaldir(); iz = tepsiyeGosterir(tepsiyeDiz.siradaki(), yagmurKati, sahne, S); return !!iz; }
    if (!K.ornek || !hub.classList.contains('vk-altta')) return false;
    if (geciste || tutulan || sonOldu || !aktif()) return true;
    if (acikSayma() || sorular.some(q => q.acik && !q.gosterir)) {
      const secenekler = acikSayma()?.hedefler() ?? sorular.find(q => q.acik)?.hedefler() ?? [];
      secenekler.forEach(ziplat);
      return true;
    }
    const hedefler = K.siradaki().filter(b => !b.hidden && b.getClientRects().length);
    if (!hedefler.length) return true;
    const b = hedefler[0].getBoundingClientRect(), s = sahne.getBoundingClientRect();
    const bas = { x: (b.left + b.width / 2 - s.left) / S, y: (b.top + b.height / 2 - s.top) / S };
    const noktalar = [bas, ...K.ornek(bas)];
    const kareler = ornekYol(noktalar.slice(0, 10));
    if (!kareler.length) { hedefler.forEach(ziplat); return true; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      parilti(bas); parilti(noktalar[noktalar.length - 1]); return true;
    }
    iziKaldir();
    // aletin kendisi gider; görünmez dokunma alanlarında (çizimi olmayan düğme) yıldız gezer
    const cizim = K.ornekCizimi?.() ?? null;
    let golge = cizim ? null : aletGolgesi(hedefler[0], S);
    if (cizim) {
      golge = el('div', 'vk-katman vk-hareket-ipucu vk-alet-golgesi');
      const r = resim(cizim.ad); Object.assign(r.style, { position: 'absolute', left: -cizim.g / 2 + 'px', top: -cizim.y / 2 + 'px', width: cizim.g + 'px', height: cizim.y + 'px', filter: 'opacity(.8)' });
      Object.assign(golge.style, { left: '0', top: '0', width: '0', height: '0', pointerEvents: 'none' });
      golge.append(r);
    }
    const y: HTMLElement = golge ?? resim(ORTAK.yildiz, 'vk-katman vk-hareket-ipucu');
    iz = y;
    if (!golge) koy(y, { sol: -55, ust: -55, g: 110, y: 110 });
    y.style.zIndex = '7';
    yakin.append(y);
    const hareket = y.animate(kareler, { duration: noktalar.length > 3 ? 2100 : 1450, easing: 'ease-in-out' });
    hareket.onfinish = () => { if (iz === y) iziKaldir(); };
    return true;
  }

  const hareket = (e: PointerEvent) => { const t = tutulan; if (!t || e.pointerId !== t.id) return; t.parmak = noktaya(e); ucaCiz(t, ucNoktasi(t)); };
  // Ekran sistem hareketiyle kesildiyse henüz bırakılmamış parçayı yapıştırma.
  // Vakaya haber ver ki mercek, tarayıcı ve diğer geçici katmanlar da kapansın.
  function kendiYap(t: Tutulan): boolean {
    const bas = ucNoktasi(t), yol = K.ornek?.(merkezi(t.kaynak)) ?? [];
    if (!yol.length) return false;
    t.id = -2; oto = { t, uc: bas };
    aletiYurut([bas, ...yol], sure, p => {
      if (tutulan !== t || oto?.t !== t || !aktif()) { if (oto?.t === t) oto = null; return false; }
      oto.uc = p; t.parmak = p; ucaCiz(t, p); return true;
    }, () => { if (tutulan === t && aktif() && !K.kalkinca?.(t, false)) birak(t); if (oto?.t === t) oto = null; }, K.ornekBekleme?.());
    return true;
  }
  const kalk = (e?: PointerEvent) => {
    const t = tutulan;
    if (!t || (e && e.pointerId !== t.id) || !aktif()) return;
    // dokunup bırakan çocuk: alet yerine dönmez, örnek yolunu bir kez kendisi dolaşır ve gerçek işini yapar (14 Aralık)
    if (e?.type === 'pointerup' && !oto) {
      t.parmak = noktaya(e);
      if (parcaBas?.id === e.pointerId) parcaBas.uc = ucNoktasi(t);
    }
    if (!TEST_MODU && e?.type === 'pointerup' && !oto && parcaBas?.id === e.pointerId && dokunus(parcaBas, e)) {
      if (kendiYap(t)) return;
    }
    // bekletilen alet (ağızdaki kupa, göğüsteki steteskop) yerine götürülüp erken bırakıldıysa iş yarım kalmaz: alet orada kalıp bitirir
    if (!TEST_MODU && e?.type === 'pointerup' && !oto && asama === tutmaAsamasi) {
      const yol = K.ornek?.(merkezi(t.kaynak)) ?? [], u = ucNoktasi(t), y0 = yol[0];
      if (yol.length > 2 && yol.every(p => Math.hypot(p.x - y0.x, p.y - y0.y) < 30) && Math.hypot(u.x - y0.x, u.y - y0.y) < 260 && kendiYap(t)) return;
    }
    if (!K.kalkinca?.(t, e?.type !== 'pointerup')) birak(t);
  };
  addEventListener('pointermove', hareket, { signal: iptal.signal });
  addEventListener('pointerup', kalk, { signal: iptal.signal });
  // Alet olmayan parçalar (kanadın ucu, çekilen pıtrak, kapak): çocuk yalnız dokunup bırakırsa parça örnek yolunu bir kez kendisi
  // izler. Vakanın kendi sürükleme dinleyicileri aynen çalışsın diye aynı dokunma olayları sırayla yollanır (14 Aralık).
  const KENDI_ID = 9001;
  let kendi: { b: HTMLElement; son: Nokta } | null = null;
  const yolla = (tur: string, b: HTMLElement, p: Nokta) => {
    const s = sahne.getBoundingClientRect();
    (b.isConnected ? b : window).dispatchEvent(new PointerEvent(tur, { bubbles: true, cancelable: true, pointerId: KENDI_ID, isPrimary: true, button: tur === 'pointermove' ? -1 : 0, buttons: tur === 'pointerup' ? 0 : 1, clientX: s.left + p.x * S, clientY: s.top + p.y * S }));
  };
  const kendiBitir = (tur: 'pointerup' | 'pointercancel') => { const k = kendi; if (!k) return; kendi = null; yolla(tur, k.b, k.son); if (oto && oto.t.id === KENDI_ID) oto = null; };
  function parcaKendiGitsin(b: HTMLElement) {
    if (kendi || tutulan || geciste || sonOldu || !aktif() || b.hidden || !b.isConnected || !K.siradaki().includes(b)) return;
    const bas = merkezi(b), yol = K.ornek?.(bas) ?? [];
    if (!yol.length) return;
    const k = kendi = { b, son: bas };
    yolla('pointerdown', b, bas);
    aletiYurut([bas, { x: bas.x + 1, y: bas.y }, ...yol], sure, p => {
      if (kendi !== k || !aktif()) return false;
      k.son = p;
      if (tutulan?.id === KENDI_ID) oto = { t: tutulan, uc: p };
      yolla('pointermove', b, p);
      return kendi === k;
    }, () => { if (kendi === k) kendiBitir('pointerup'); }, K.ornekBekleme?.() ?? 250);
  }
  type Basis = { b: HTMLElement; id: number; an: number; x: number; y: number; asama: string; yol: number; uc?: Nokta };
  let parcaBas: Basis | null = null;
  let yardim = 0;
  const mesafe = (d: Basis, e: PointerEvent) => Math.hypot(e.clientX - d.x, e.clientY - d.y);
  const dokunus = (d: Basis, e: PointerEvent) => kisaDokunus(performance.now() - d.an, Math.max(d.yol, mesafe(d, e)));
  function vazgec() { clearTimeout(yardim); parcaBas = null; }
  addEventListener('pointermove', e => {
    if (parcaBas?.id === e.pointerId) parcaBas.yol = Math.max(parcaBas.yol, mesafe(parcaBas, e));
  }, { signal: iptal.signal });
  yakin.addEventListener('pointerdown', e => {
    if (!e.isTrusted || !e.isPrimary) return;
    vazgec();
    kendiBitir('pointercancel');
    const b = e.button === 0 ? (e.target as Element).closest<HTMLElement>('button') : null;
    parcaBas = b ? { b, id: e.pointerId, an: performance.now(), x: e.clientX, y: e.clientY, asama, yol: 0 } : null;
  }, { capture: true, signal: iptal.signal });
  addEventListener('pointerup', e => {
    const d = parcaBas; if (!e.isTrusted || !d || d.id !== e.pointerId) return;
    parcaBas = null;
    if (TEST_MODU || asama !== d.asama || tutulan) return;
    const dokundu = dokunus(d, e);
    if (!dokundu && !hedefeYakin(d.uc ?? noktaya(e), K.ornek?.(merkezi(d.b)) ?? [])) return;
    yardim = window.setTimeout(() => { if (asama === d.asama && !parcaBas) parcaKendiGitsin(d.b); }, dokundu ? 40 : 350);
  }, { signal: iptal.signal });
  iptal.signal.addEventListener('abort', vazgec, { once: true });
  addEventListener('pointercancel', e => { if (parcaBas?.id === e.pointerId) vazgec(); kalk(e); }, { signal: iptal.signal });
  const kes = () => { vazgec(); kalk(); };
  addEventListener('blur', kes, { signal: iptal.signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) kes(); }, { signal: iptal.signal });
  // her dokunuşa anında karşılık: boş yere ya da karaktere dokununca parıltı ve "tık"; sıradaki iş kendini gösterir
  sahne.addEventListener('pointerdown', e => {
    if (e.button !== 0 || tutulan || geciste || (e.target as Element).closest('button')) return;
    const p = noktaya(e), yakinda = hub.classList.contains('vk-altta');
    const icinde = (k: Kutu) => p.x >= k.sol && p.x <= k.sol + k.g && p.y >= k.ust && p.y <= k.ust + k.y;
    ses('e-tik', 0.45, 1.35);
    parilti(p, 130, yakinda ? etkiKati : yagmurKati);
    if (yakinda) {
      if (kinoYakinY) {
        const r = kinoYakinY.kutu.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
          && getComputedStyle(kinoYakinY.kutu).visibility !== 'hidden') {
          kinoTepki('sevin', 520, 20);
          ornekGoster();
          return;
        }
      }
      K.bosDokunus?.(p);
      const sira = K.siradaki().filter(x => !cevabiVerir(x));
      if (sira.length) { sira.forEach(ziplat); kinoTepki('sevin', 520, 12); if (!TEST_MODU) ornekGoster(); }
    } else {
      if (kinoY && icinde(HUB.kino)) { kinoSasirdi = performance.now(); hop(kinoY.kutu, 18); return; }
      if (icinde(H.kutu) && asama !== 'kutlama' && asama !== 'son') hop(hastaY.kutu, 10, 220);
      if (asama === 'giris') salla(canta); else if (asama === 'canta') { const s = tepsiyeDiz.siradaki(); if (s) ziplat(s.kaynak); else if (!hastaDugmesi.hidden) ziplat(hastaDugmesi); }
    }
  });

  // ——————————————————————————— ipucu merdiveni (KALITE 6: boş bekleme yok; ortak davranış vaka-kit/ipucu.ts)
  ipucuM = ipucuMerdiveni({
    sahne, olcek: () => S,
    kapali: () => sonOldu || asama === 'kutlama' || asama === 'son',
    mesgul: () => !!tutulan || geciste,
    yakinda: () => hub.classList.contains('vk-altta'),
    hedefler: () => { const sy = acikSayma(); if (sy && hub.classList.contains('vk-altta')) return sy.hedefler(); const q = sorular.find(x => x.acik); if (q && hub.classList.contains('vk-altta')) return q.hedefler(); return hub.classList.contains('vk-altta') ? K.siradaki() : asama === 'giris' ? [canta] : [tepsiyeDiz.siradaki()?.kaynak ?? hastaDugmesi]; },
    ornek: ornekGoster,
    yol: b => { if (!K.ornek || !hub.classList.contains('vk-altta') || acikSayma()) return []; const r = b.getBoundingClientRect(), s = sahne.getBoundingClientRect(); return K.ornek({ x: (r.left + r.width / 2 - s.left) / S, y: (r.top + r.height / 2 - s.top) / S }); },
    varis: () => (hub.classList.contains('vk-altta') ? { x: SAHNE.g / 2, y: SAHNE.y * 0.42 } : H.dokunma),
    ziplat,
    parilti: (p, boy) => parilti(p, boy, hub.classList.contains('vk-altta') ? etkiKati : yagmurKati),
    kinoGosterir: () => { if (hub.classList.contains('vk-altta')) kinoTepki('sevin', 1500, 18); else hop(kinoY?.kutu, 18); },
  });

  // ——————————————————————————— kare döngüsü
  // sıradaki şey aşama açıldıktan sonra belirdiyse de parlar (pıtraklar kanat açılınca geliyordu, işaretsiz kalıyordu)
  let siraAni = 0;
  const siraYenile = (an: number) => {
    if (TEST_MODU || an - siraAni < 250 || !hub.classList.contains('vk-altta') || acikSayma() || sorular.some(q => q.acik)) return;
    siraAni = an;
    const s = new Set(K.siradaki().filter(b => !b.hidden));
    for (const b of yakin.querySelectorAll<HTMLElement>('button.vk-sirada')) if (!s.has(b)) b.classList.remove('vk-sirada');
    for (const b of s) if (!b.classList.contains('vk-sirada')) b.classList.add('vk-sirada');
  };
  function kare(an: number) {
    if (!sahne.isConnected) { calisiyor = false; iptal.abort(); return; }
    if (!calisiyor) return;
    siraYenile(an);
    const dt = Math.min(64, an - son); son = an;
    if (!hub.classList.contains('vk-altta')) {
      if (sonOldu) {
        const i = H.sonKareMs
          ? Math.min(H.son.length - 1, Math.floor(Math.max(0, an - sonBaslangic) / H.sonKareMs))
          : sonPozSirasi(an, H.son.length);
        if (H.son[i] !== hastaY.simdi()) {
          hastaY.goster(H.son[i]);
          if (!H.sonKareMs) yaylan(hastaY.kutu, sure(300));
          yildiziHizala();
        }
      }
      else if (asama === 'kutlama' || asama === 'son') {
        const zt = zipla && !TEST_MODU ? Number(zipla.currentTime ?? 0) : -1;
        hastaY.goster(H.sevinc[zt >= 0 ? ziplamaKaresi(zt) : sevincKaresi(an)]);
        if (zt >= 0) { const tur = Math.floor(zt / ZIPLAMA_MS); if (tur > ziplamaTuru) { ziplamaTuru = tur; inis(tur); } }
      } else { const k = beklemeKaresi(an + kitCesit.beklemeFazi); hastaY.goster(k === 'kirp' ? H.kirp : H.bekleme[k === 'a' ? 0 : 1]); }
      yildiziHizala();
      kinoY?.goster(kinoHub(an, asama, kinoSasirdi, kitCesit.kinoFazi));
    }
    if (kinoYakinY) {
      if (an >= kinoTepkiSonu) kinoTepkiPozu = null;
      const kp = kinoYakinPozu({ tepki: kinoTepkiPozu, kilitli: false, mercekte: K.kinoSasirsin?.() ?? false });
      if (kp !== kinoSimdi) { if (!kinoTepkiPozu) hop(kinoYakinY.kutu, 10, 200); kinoSimdi = kp; kinoYakinY.goster(KINO_POZLARI[kp]); }
    }
    const h = tutulan;
    let uc: Nokta | null = null, yol = 0, hx = 0;
    if (h) {
      hx = (h.parmak.x - h.once.x) / Math.max(1, dt);
      h.once = h.parmak;
      const hedef = Math.max(-10, Math.min(10, hx * 9)), onceki = h.egim;
      h.egim += (hedef - h.egim) * Math.min(1, dt / 90);
      if (Math.abs(h.egim - onceki) > 0.01) ucaCiz(h, ucNoktasi(h));
      uc = ucNoktasi(h);
      yol = h.ucOnce ? Math.hypot(uc.x - h.ucOnce.x, uc.y - h.ucOnce.y) : 0;
    }
    K.kare(dt, an, h, uc, yol, hx);
    if (h && uc && tutulan === h) h.ucOnce = uc;
    ipucuM?.kare(an);
    requestAnimationFrame(kare);
  }

  asamaGec('giris');
  const dur = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
  let gorunduAni = 0;
  sahne.style.opacity = '0.01';
  // perde yalnız masayı bekler; yakın plan oynarken arkada çözülür ve çizdirilir (onyukle.ts → perdeHazirligi)
  const perde = perdeHazirligi(hub, yakin, yukleme.sonra, kuruldu, TEST_MODU);
  yakinHazir = perde.yakin;
  void (TEST_MODU ? perde.yakin : perde.masa)
    .then(() => dur(TEST_MODU ? 30 : 120))
    .then(() => { sahne.style.opacity = ''; gorunduAni = Date.now(); return new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))); })
    .then(() => {
      if (!aktif()) { iptal.abort(); return; }
      kok.dataset.durum = 'hazir';
      setTimeout(() => { if (asama === 'giris') soyle(ayar.sozler.giris); }, sure(350));
      setTimeout(() => { if (calisiyor && asama === 'giris') { salla(canta); hop(kinoY?.kutu, 16); ses('e-tik', 0.5, 1.2); } }, sure(260));
      requestAnimationFrame(t => { son = t; requestAnimationFrame(kare); });
    });

  // Test ve video kaydı için okuma (oyunun işleyişini değiştirmez): ?test ya da ?kayit ile. window.__<oyun>
  if (TEST_MODU || sorgu.has('kayit')) {
    const m = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    (window as unknown as Record<string, unknown>)['__' + ayar.oyun] = {
      asama: () => asama, gorunduAni: () => gorunduAni, olcek: () => S,
      soru: () => sorular.map(q => ({ asama: q.d.asama, dogru: q.d.dogru, acik: q.acik, cozuldu: q.cozuldu, yanlis: q.yanlis })),
      sayma: () => saymalar.map(x => ({ asama: x.d.d.asama, acik: x.d.acik, bitti: x.d.bitti, sayilan: [...x.d.sayilan], adet: x.d.adet })),
      saymaNoktalari: () => (saymalar.find(x => x.d.acik)?.nesneler() ?? []).map(n => ekrana(n.ortasi)),
      uc: () => (tutulan ? ekrana(ucNoktasi(tutulan)) : null),
      ekrana: (p: Nokta) => ekrana(p),
      dugme: (secici: string) => { const e = sahne.querySelector(secici); return e ? m(e) : null; },
      canta: () => m(canta), hasta: () => ekrana(H.dokunma), tekrar: () => m(tekrar),
    };
    void kuruldu.then(() => Object.assign((window as unknown as Record<string, object>)['__' + ayar.oyun], K.test ?? {}));
  }
}

export { HUB, SAHNE, YAKIN, type Kutu, type Nokta, type Yas, type KinoPozu };
