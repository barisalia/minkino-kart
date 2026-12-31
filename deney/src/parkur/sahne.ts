// Deneyler · Zincirleme Top Parkuru: bir bölümün sahnesi. Fizik motor.ts'te; burası çizimleri yerleştirir, parça çekmecesini
// (yaylanarak açılır, tutulan parça büyür ve gölge alır, yuva yaklaşan parçayı mıknatıs gibi çeker), iri başlat kolunu, kamerayı
// (koşuda topu izler), mekanizmaların kare animasyonlarını, karakter tepkilerini ve sesleri yönetir.
// KALITE-KURALLARI: her dokunuşa 0 ms'de ses ve canlanma; 1 sn'den uzun boşluk yok; açılışta 1 sn içinde ne yapılacağı belli;
// bitiş sevinci en çok 2 sn; karakterler aynı kadrajda canlı; yanlış hamle komik.
import { deneyEli } from '../el';
import { sesiAc } from '../../../src/audio/ses';
import { dugmeCizimi } from '../dugme';
import { Motor, TOP_R, type Kutu, type Mekanizma, type Olay, type Yas } from './motor';
import { B5, B6, DOMINO, KULE, bolum, yerindekiler, type Bolum, type ParcaBilgi } from './bolumler';
import { OKLAVA_DY, SERBEST_NO } from './serbest-model';
import { Asansor, Sarkac } from './cati';
import { ikinciHalMi, tabanNo, yildizYakala, type IkinciHalBolumu } from './ikinci-hal';
import { Davlumbaz, Degirmen, Fiskiye, Kaykay, Koruk, Musluk, Tahterevalli, Teleferik, Yay, YuzeyParca } from './mekanizmalar';
import { CEREN_POZLARI, CEREN_YEDEK, KINO_POZLARI, KINO_YEDEK, Kareler, cizim, dizi, resimEl, var_, yuzde, type CerenPoz, type KinoPoz } from './cizimler';
import FON_ENGEL from './fon-engel.json';
import { CEREN_KUTU, KINO_KUTU, enBuyukOdaYeri, odaYeri, type OdaYeri } from './yer';
import { dongu, donguleriKapat, efekt, konusuyor, kuyruguBosalt, sesleriYukle, sirayla, soyle, sozuUnut, type Soz } from './ses';
// Deney Defteri ve Parça Dolabı modülleri (İngilizce oturumu); yoksa boş.
const defterModulu = import.meta.glob('../defter/kayit.ts', { eager: true });
const dolapModulu = import.meta.glob('../dolap/yildiz.ts', { eager: true });
// İkinci hâlin Ceren ipucu Deney Defteri'nin sesiyle (deney/src/defter/ses.ts, sozler.ts → df-c-ikinci-N).
const defterSesModulu = import.meta.glob(['../defter/ses.ts', '../defter/sozler.ts'], { eager: true });
function ikinciIpucu(taban: number) {
  const ses = defterSesModulu['../defter/ses.ts'] as { soyle?: (ad: string) => Promise<void> } | undefined;
  const soz = defterSesModulu['../defter/sozler.ts'] as { ikinciHalSesi?: (t: number) => string } | undefined;
  if (ses?.soyle && soz?.ikinciHalSesi) void ses.soyle(soz.ikinciHalSesi(taban));
}

const R = TOP_R;
const AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)').matches;
export type Durum = 'kur' | 'donus' | 'kosu' | 'kacti' | 'basari' | 'bitti';
/** Oyun Odası'nda Kino'nun "sırada" sözü (bölüm sonu, sıradaki bölüm doğrudan açılıyorsa). */
const SIRADA: Partial<Record<number, Soz>> = { 1: 'k-sirada-2' as Soz, 2: 'k-sirada-3' as Soz, 3: 'k-sirada-4' as Soz, 4: 'k-sirada-5' as Soz, 5: 'k-sirada-6' as Soz };
export type SahneAyar = { no: number; yas: Yas; test: boolean; sonraki: () => void; haritaVar: boolean   /** "Sıradaki parkur" sıradaki bölümü doğrudan açar mı (Kino "Sırada … var!" der). */
  siradakiDogrudan?: boolean;
};

/** Bölümün oynanması için gereken çizimler (Y1 bölüm 1; Deney-A1 öbürleri). */
/** Karakterin önündeki ön plan (Mutfak: kısa tezgâh, Bahçe: çalı); Oyun Odası'nda derin masa zaten örter. */
const onPlan = (taban: number) => (taban >= 7 && taban <= 12 ? 'm-tezgah-on' : taban >= 13 && taban <= 18 ? 'b-cali-on' : null);
export function bolumCizimleri(b: Bolum): string[] {
  const temel = ['top', 'kol-taban', 'kol-sap', 'yuva', 'domino-kirmizi', 'domino-sari', 'domino-yesil', 'domino-mavi', 'zil', 'zil-calar', 'konfeti',
    'kino-bekle-0', 'kino-bekle-1', 'kino-saskin', 'kino-sevin', 'ceren-bekle', 'ceren-alkis', 'ceren-gul'];
  const fon = tabanNo(b.no) === 6 ? ['mega-fon-1', 'mega-fon-2', 'can-kulesi'] : [b.fon];
  // Mutfak ve Bahçe'de karakterlerin önünde derin masa yok: belden aşağısını dünyanın ön plan çizimi örter.
  const op = onPlan(tabanNo(b.no));
  if (op) fon.push(op);
  if (ikinciHalMi(b.no)) fon.push('yildiz-dolu', 'yildiz-patlama-0', 'yildiz-patlama-1', 'yildiz-patlama-2', 'yildiz-patlama-3');
  return [...temel, ...fon, ...b.parcalar.map((p) => p.cizim)];
}

export function sahneKur(kok: HTMLElement, ayar: SahneAyar) {
  const b: Bolum = bolum(ayar.no);
  // İkinci hâl (101–106): sahne ilk hâlin odası (sn), ilerleme ve defter kendi numarasıyla (b.no).
  const sn = tabanNo(b.no);
  const ikinci = ikinciHalMi(b.no) ? (b as IkinciHalBolumu).ikinci : null;
  const W = b.dunya.w, H = b.dunya.h;
  const eksik = new Set(b.eksik[ayar.yas]);
  const motor = new Motor(b, yerindekiler(b, ayar.yas));
  const yay = motor.mekanizma<Yay>('yay');
  if (yay && b.yayGucu) yay.guc = b.yayGucu[ayar.yas];
  const hazir = bolumCizimleri(b).every(var_);
  kok.replaceChildren();
  kok.dataset.bolum = String(b.no);
  kok.dataset.yas = ayar.yas;
  kok.dataset.durum = 'kur';
  kok.classList.toggle('pk-cizimsiz', !hazir);
  document.body.classList.toggle('pk-test', ayar.test);
  // 1. bölümün tepsisiz fonu (Deney-A1) gelince o: parçalar artık çekmeceden gelir.
  const fonAdi = sn === 1 && var_('parkur-fon-1b') ? 'parkur-fon-1b' : b.fon;
  kok.style.backgroundImage = sn === 6 ? 'none' : cizim(fonAdi) ? 'url("' + cizim(fonAdi) + '")' : 'none';
  const yer = (k: Kutu, el: HTMLElement) => yuzde(k, el, W, H);
  const ekle = (el: HTMLElement, k: Kutu) => { yer(k, el); kok.append(el); return el; };
  if (sn === 6) {
    // Mega zincirin fonu iki yarı.
    ekle(resimEl('mega-fon-1', 'pk-fon-yari'), { x: 0, y: 0, w: 1672, h: H });
    ekle(resimEl('mega-fon-2', 'pk-fon-yari'), { x: 1672, y: 0, w: 1672, h: H });
  }
  // Duvardaki turuncu panonun görevi: bölümün tarif kartı (kurulacak zincirin küçük çizimi + hedef zil/çan; Astra, tarif-<no>).
  // Pano bütün fonlarda x 610–1084, y 28–360 (3. bölümde ayaklı, x 830–1268, y 80–360); kadraj y 120'den başladığı için
  // kart panonun görünen alt kısmına iğneli durur. Çizimi gelmeden pano bugünkü gibi boş kalır.
  // %100 denetimde kusurlu kart düzeltilene kadar panoya konmaz (25 Kasım 05:33: altı kart da onaylı, liste boş).
  const TARIF_DUZELTMEDE = new Set<number>([]);
  /** Tarif kartının yeri (karakterler onun önüne geçmez). */
  let tarifKutu: Kutu | null = null;
  // İkinci hâlde tarif kartı yok: kart ilk hâlin zincirini gösterir, bu turun yolu başka.
  // Kart her ekranda panonun ortasında (26 Aralık: iPad'de kart boş duvarda, pano bomboş duruyordu). Karakterler kartın önüne
  // geçmez (ortusme → tarifKutu). iPad'de bütün pano görünür (kameraOlc → kartTam); telefonda açık çekmece panonun üstünü
  // ekranın dışında bırakır, kart panonun görünen kısmının ortasına, küçük boyda iğnelenir.
  const darEkran = innerWidth / innerHeight < 1.9;
  if (!ikinci && cizim('tarif-' + sn) && !TARIF_DUZELTMEDE.has(sn)) {
    const TARIF: Kutu = darEkran
      ? (sn === 3 ? { x: 899, y: 133, w: 300, h: 174 } : { x: 662, y: 86, w: 370, h: 215 })
      : { x: sn === 3 ? 930 : 728, y: 196, w: 238, h: 138 };
    tarifKutu = TARIF;
    ekle(resimEl('tarif-' + sn, 'pk-tarif'), TARIF);
  }

  // Oyun Odası'nın bölüme özgü duvar süsü (yönetici 26 Kasım; bağımsız denetim 3. tur: bölümler aynı odada aynı görünüyordu).
  // Fon aynı, süs ayrı katman (Astra: oda-sus-1…6, 300 × 150): panonun sağındaki boş duvarda, 3. bölümde ayaklı panonun sağında.
  // İkinci hâl aynı odada: süsü de aynı. Çizimi gelmeyen bölümde süs yok.
  if (sn >= 1 && sn <= 6 && var_('oda-sus-' + sn)) ekle(resimEl('oda-sus-' + sn, 'pk-oda-sus'), sn === 3 ? { x: 1300, y: 10, w: 300, h: 150 } : { x: 1110, y: 10, w: 300, h: 150 });

  /**
   * Oyun Odası'nda karakterlerin değmeyeceği her şey (26 Aralık): parçalar ve yuvaları (kesik çizgi parçadan 10 px taşar), pano,
   * 4. bölümün fona çizili su deposu, 3. bölümün direği, final ve ikinci hâlin yıldızları. Öbür dünyaların yerleşimi ayrıdır.
   */
  const oda = sn >= 1 && sn <= 6;
  const ODA_SOLU = 245;
  const odaEngelleri: Kutu[] = !oda ? [] : [
    // Mega zincirin balonu hep yerinde ve masanın önünde; iki masanın arası boşluk olduğundan orada durulmaz.
    ...(sn === 6 ? [{ x: B6.masaA - 10, y: 440, w: 120, h: 60 }] : []),
    ...b.parcalar.filter((p) => !(sn === 6 && p.id === 'balon')).map((p) => ({ x: p.kutu.x - 12, y: p.kutu.y - 12, w: p.kutu.w + 24, h: p.kutu.h + 24 })),
    sn === 3 ? { x: 826, y: 76, w: 446, h: 288 } : { x: 606, y: 24, w: 482, h: 340 },
    ...(sn === 4 ? [{ x: 1146, y: 76, w: 210, h: 184 }] : []),
    // Kulenin topu indiren sarı yolu: Kino önünde durmaz.
    { x: 165, y: 285, w: 280, h: 80 },
    b.final.kutu,
    ...(ikinci?.yildizlar ?? []).map((q) => ({ x: q.x - 40, y: q.y - 40, w: 80, h: 80 })),
  ];

  // ----- Kamera: dünya ekrandan büyük çizilir, kurarken başta, koşuda topu izler, sevinçte finalde -----
  // Kadraj: duvarın üst kısmından masa çizgisinin (y 690) biraz altına; masanın boş ön kısmı ekranda yer kaplamaz.
  const KADRAJ = { w: 1672, h: 660, y0: 120, y1: 780 };
  const kamera = { x: 0, y: 0, z: 1, gw: 1672, gh: 941, hedefX: 0, hedefY: 0, ustY: -1 };
  // Kapalı çekmecenin ön yüzü ekranın altında şerit olarak durur (çekmece çizimi; masanın boş ön kısmının yerine).
  /** Çekmecenin boyu: stil.css'teki --ch ile aynı (kısa ekranda biraz daha yüksek). */
  const cekmeceYuk = () => (innerHeight < 480 ? Math.min(236, Math.max(112, innerHeight * 0.29)) : Math.min(236, Math.max(120, innerHeight * 0.27)));
  const onSerit = () => cekmeceYuk() * 0.3;
  let sarsinti = 0;
  let cekmeceAcik = false;
  const cekmeceBoyu = () => (cekmeceAcik ? cekmece.getBoundingClientRect().height : 0);
  function kameraOlc() {
    const Ws = innerWidth, Hs = innerHeight;
    // Yönetici 25 Kasım: düzenek iri, masanın boş alt kısmı ekranda değil. Kadrajın yüksekliği (masa çizgisinin biraz altına
    // kadar) ekranı doldurur; dar ekranda (iPad 4:3) dünya ekrandan geniş olur, kamera kurarken yuvaya, koşuda topa kayar.
    // Geniş telefonda (kalite denetimi 22) kurarken kol, Ceren ve zil birlikte kadrajda: kolun solundan zilin sağına (1640)
    // genişlik sığar, yükseklik yine kadrajdan az değildir. iPad'de (4:3) dünyanın bütün yüksekliği ekranı doldurur (masanın
    // altında boş zemin kalmaz); düzenek iri, kamera kurarken tutulan parçanın yuvasına, koşuda topa kayar.
    // Yönetici 25 Kasım (ikinci bakış): masanın orta bandı boş kalmasın. iPad'de kadraj duvarın üstünden (mega zincirde çan
    // kulesinin tepesinden) masa çizgisinin hemen altına (y 722) kadar; altında yalnız çekmecenin ön şeridi. Düzenek ~%25 iri.
    const genis = Ws / Hs >= 1.9;
    // Masa çizgisinin hemen altı (y 722) çekmece şeridine oturur; yukarıda duvar (pano, çan kulesi) görünür. iPad (4:3) ≈ %23 iri:
    // final sayfasında zil ile ilk parçalar ince uç bırakmadan sığar.
    const alt = 722, gorunen = 706;
    kamera.ustY = -1;
    kamera.z = genis ? Math.max(Ws / Math.min(W, 1672), Math.min(Hs / KADRAJ.h, Ws / 1640)) : Math.max(Ws / Math.min(W, 1672), (Hs - onSerit()) / gorunen);
    // Bahçe (13–18): düzenek uzun (ağaç evi, teleferik), masa yok. Dar ekranda (iPad) fonun bütün yüksekliği görünür, ağacın
    // tepesinden çimene kadar; kol ve kule bölüm başında kadrajda (yönetici 25 Kasım: 13'te kule ve kol kesikti).
    const bahce = !!onPlan(sn);
    if (bahce && !genis) { kamera.z = Math.max(Ws / Math.min(W, 1672), (Hs - onSerit()) / H); kamera.ustY = 0; }
    // Bölümün final sayfasında (zil/çan tam içeride) kenarda ince parça ucu kalmayana kadar yakınlık azıcık düşer (≈ ×1,0 → ×0,94).
    else if (!genis) {
      const zEn = Ws / Math.min(W, 1672);
      // Bölüm başı da (kamera x 0, çekmece açık) kenarda yarım parça bırakmaz ve tarif kartı tam görünür (bağımsız denetim 26 Kasım:
      // 1. bölümde huni sağ kenarda, kart üst kenarda kesikti). Açık çekmecede kamera 720'yi çekmecenin üstünde tutar.
      const kartTam = () => !tarifKutu || (Hs - cekmeceYuk()) / kamera.z >= 714 - (tarifKutu.y - 40);
      // Bölüm başında hiçbir parça kenarda kesilmez (yalnız yarısından azı değil); bunun için kamera en çok %14 uzaklaşır.
      // Oyun Odası'nda açık çekmece hiçbir yuvanın altını örtmez (6. bölümde örtüyordu): yuvaların dibi y 716'dan yukarıda.
      if (oda && Ws / Hs >= 1.2) kamera.z = Math.max(zEn, Math.min(kamera.z, (Hs - cekmeceYuk()) / 716));
      const zBas = kamera.z;
      // Kino ile Ceren düzeneğin boş bıraktığı duvara, ekranın en az beşte biri boyunda sığana kadar kamera uzaklaşır.
      const karakterSigar = () => !oda || Ws / Hs < 1.2
        || (enBuyukOdaYeri(odaEngelleri, ODA_SOLU, Math.min(W, Ws / kamera.z) - 12, 0.64)?.s ?? 0) * KINO_KUTU.h * kamera.z >= Hs * 0.205;
      for (; kamera.z - 0.02 >= zEn; kamera.z -= 0.02) {
        kamera.gw = Ws / kamera.z;
        const basTemiz = kesimCezasi(0) < 0.05 || kamera.z <= zBas * 0.86;
        if (kesimCezasi(finalDuragi()) < 1 && basTemiz && kartTam() && karakterSigar()) break;
      }
      kamera.ustY = Math.max(0, alt - (Hs - onSerit()) / kamera.z);
    }
    kamera.gw = Ws / kamera.z;
    kamera.gh = Hs / kamera.z;
    kok.style.width = W * kamera.z + 'px';
    kok.style.height = H * kamera.z + 'px';
  }
  function kameraUygula(dt: number) {
    // Çekmece açıkken kurulacak yer (y 720'ye kadar) çekmecenin üstünde kalır.
    const altBos = cekmeceBoyu() / kamera.z;
    const ortaY = kamera.ustY >= 0 ? kamera.ustY : (KADRAJ.y0 + KADRAJ.y1) / 2 - kamera.gh / 2;
    const hedefY = cekmeceAcik ? Math.max(ortaY, 720 - (kamera.gh - altBos)) : ortaY;
    kamera.y += (Math.max(0, Math.min(H - kamera.gh, hedefY)) - kamera.y) * (1 - Math.exp(-dt * 6));
    let dx = 0, dy = 0;
    if (sarsinti > 0 && !AZ_HAREKET) { const s = sarsinti / 0.35, an = performance.now(); dx = Math.sin(an / 17) * 6 * s; dy = Math.cos(an / 23) * 3 * s; }
    kok.style.translate = -kamera.x * kamera.z + dx + 'px ' + (-kamera.y * kamera.z + dy) + 'px';
  }
  addEventListener('resize', kameraOlc);
  // Sahne ve sayfa hiç kaymaz: odaklanan düğme (klavye, erişilebilirlik, otomatik test) kutuyu kaydırırsa kol ve parçalar ekran
  // dışına kayıyordu (dünya kamerayla taşınır, kaydırmayla değil).
  const kaymaSifirla = () => {
    if (kok.scrollLeft || kok.scrollTop) { kok.scrollLeft = 0; kok.scrollTop = 0; }
    const ust = kok.parentElement;
    if (ust && (ust.scrollLeft || ust.scrollTop)) { ust.scrollLeft = 0; ust.scrollTop = 0; }
    if (scrollX || scrollY) scrollTo(0, 0);
  };
  kok.addEventListener('scroll', kaymaSifirla);
  kok.parentElement?.addEventListener('scroll', kaymaSifirla);
  addEventListener('scroll', kaymaSifirla);
  kameraOlc();
  kamera.y = Math.max(0, Math.min(H - kamera.gh, kamera.ustY >= 0 ? kamera.ustY : (KADRAJ.y0 + KADRAJ.y1) / 2 - kamera.gh / 2));

  // ----- Karakterler (masanın arkasında; mega zincirde Ceren finalin yanında) -----
  const karakter = (sinif: string, kutu: Kutu, pozlar: readonly string[], yedek: Record<string, string>) => {
    const el = document.createElement('div');
    el.className = 'pk-oge ' + sinif;
    ekle(el, kutu);
    const harita = new Map<string, HTMLElement>();
    for (const ad of pozlar) {
      const gercek = var_(ad) ? ad : yedek[ad];
      if (!gercek || harita.has(ad)) continue;
      const mevcut = [...harita.entries()].find(([, e]) => e.dataset.cizim === gercek)?.[1];
      if (mevcut) { harita.set(ad, mevcut); continue; }
      const e = resimEl(gercek, 'pk-poz');
      e.style.cssText = 'left:0;top:0;width:100%;height:100%';
      e.dataset.cizim = gercek;
      el.append(e);
      harita.set(ad, e);
    }
    return { el, harita };
  };
  const kino = karakter('pk-kino', KINO_KUTU, KINO_POZLARI, KINO_YEDEK);
  const ceren = karakter('pk-ceren', CEREN_KUTU, CEREN_POZLARI, CEREN_YEDEK);
  // Bahçe: karakter çimende, çalının arkasında (Mutfak'ta tezgâhın arkasında durduğu gibi); çalı karakterle birlikte kayar.
  const onPlanAdi = onPlan(sn);
  // Ceren'in önünde ikinci, farklı bir ön plan (Astra: m-tezgah-on-2, b-cali-on-2); gelene kadar aynı çizim aynalı.
  if (onPlanAdi) for (const k of [kino, ceren]) k.el.append(resimEl(k === ceren && var_(onPlanAdi + '-2') ? onPlanAdi + '-2' : onPlanAdi, 'pk-cali-on'));
  let kinoGeri = 0, cerenGeri = 0;
  function kinoPoz(ad: KinoPoz, sure = 0) {
    kino.el.dataset.poz = ad;
    const hedef = kino.harita.get(ad);
    for (const e of kino.harita.values()) e.classList.toggle('acik', e === hedef);
    clearTimeout(kinoGeri);
    if (sure) kinoGeri = window.setTimeout(() => kinoPoz('kino-bekle-0'), sure);
  }
  function cerenPoz(ad: CerenPoz, sure = 0) {
    ceren.el.dataset.poz = ad;
    const hedef = ceren.harita.get(ad);
    for (const e of ceren.harita.values()) e.classList.toggle('acik', e === hedef);
    clearTimeout(cerenGeri);
    if (sure) cerenGeri = window.setTimeout(() => cerenPoz('ceren-bekle'), sure);
  }
  kinoPoz('kino-bekle-0');
  cerenPoz('ceren-bekle');
  /**
   * Kino ve Ceren kameraya bağlı (yönetici 25 Kasım: ikisi her karede tam görünsün): ekranın sol ve sağ yanında, masanın arka
   * kenarında (tabanları y 490). Dar ekranda (iPad) biraz küçülürler, düzeneğin önüne geçmezler (parçalar önde).
   */
  // Başlat kolu (Deney-A1'in iri kolu geldiyse o): ölçüleri burada, çünkü karakterler kolun dokunma alanına binmez.
  const iri = var_('kol-buyuk-taban') && var_('kol-buyuk-sap');
  const KOL = iri
    ? { taban: { x: 15, y: 395, w: 220, h: 250 }, pivot: { x: 125, y: 505 }, sap: { w: 220, h: 320, pivot: { x: 110, y: 300 } }, aci: 55 }
    : KULE.kol;
  /** Kolun dokunma alanının ve tabanının sağ kenarı (dünya pikseli). */
  const kolSagi = Math.max(Math.max(10, KOL.pivot.x - 100) + 200, KOL.taban.x + KOL.taban.w);
  function karakterleriYerlestir() {
    const pay = kamera.gw * 0.025, sol = kamera.x + pay;
    // Mega zincirin çan kulesi masanın arkasına kadar yükselir: ekrandaysa Ceren onun solunda durur (kulenin ardında kalmaz).
    let sag = kamera.x + kamera.gw - pay;
    if (sn === 6 && B6.can.kutu.x < sag) sag = Math.max(sol + 200, B6.can.kutu.x - pay);
    const o = Math.min(1, kamera.gw / 1500, (sag - sol - pay) / (KINO_KUTU.w + CEREN_KUTU.w));
    // Mutfak ve Bahçe: karakter zeminde (tezgâhın/çimenin hizasında) ön planın arkasında durur, biraz daha küçük.
    // Telefonda (kısa ekran) çekmece açıkken sahneye az yer kalır: karakterler biraz daha küçük (yüzleri yine açık).
    // Oyun Odası'nda da telefonda küçülürler: iri Kino takılacak rampanın önünde duruyor, yuvayı örtüyordu (14 Aralık).
    const kisa = innerHeight < 480, onde = onPlan(sn) ? (kisa ? 0.58 : 0.65) : kisa ? 0.64 : 0.76;
    const kw = KINO_KUTU.w * o * onde, kh = KINO_KUTU.h * o * onde, cw = CEREN_KUTU.w * o * onde, ch = CEREN_KUTU.h * o * onde;
    // Çekmece açıkken kamera aşağı iner: baş ekranın üstünden taşmasın (telefonda kesiliyordu); karakter masanın arkasına biraz iner.
    const ust = kamera.y + kamera.gh * 0.015;
    // Ön planlı dünyalarda karakter düzeneğin önünde, ekranın alt şeridinde (zeminin altı: çimen ya da tezgâh önü) durur;
    // topun yolu ve parçalar zemin çizgisinin üstünde kaldığı için örtülmez.
    // Çekmece açılınca karakter, Oyun Odası'nın masası gibi çekmecenin arkasında durur: boyunun ~%40'ı çekmecenin ardında,
    // baş ve omuzlar üstünde (yönetici 26 Kasım: açık çekmece ikisini gözlerine kadar örtüyordu; çekmecenin üstüne çıkınca da
    // başları düzeneğe giriyordu). Geçiş yumuşak (t: 0 kapalı, 1 açık).
    const t = cekmeceBoyu() > 0 ? 1 : 0;
    karakterKayma.s = Number.isNaN(karakterKayma.s) ? t : karakterKayma.s + (t - karakterKayma.s) * 0.12;
    // Çekmecenin tam boyu (cekmeceYuk) stil.css'teki --ch ile aynı.
    const cekmeceTam = cekmeceYuk();
    const kapaliTaban = kamera.y + kamera.gh - onSerit() / kamera.z + 12, acikUst = kamera.y + kamera.gh - cekmeceTam / kamera.z;
    const tabanFn = (h: number) => Math.min(H + 20, kapaliTaban + (acikUst + h * 0.4 - kapaliTaban) * karakterKayma.s);
    const taban = onPlan(sn) ? 0 : null;
    const ky = Math.max(taban !== null ? tabanFn(kh) - kh : KINO_KUTU.y + KINO_KUTU.h - kh, ust), cy = Math.max(taban !== null ? tabanFn(ch) - ch : CEREN_KUTU.y + CEREN_KUTU.h - ch, ust);
    const yumusak = (simdi: number, hedef: number) => (Number.isNaN(simdi) ? hedef : simdi + (hedef - simdi) * 0.12);
    // ----- Mutfak ve Bahçe (ön planlı dünyalar) -----
    // Karakterin görünen kısmı (üstteki ~%62; altını tezgâh/çalı ya da açık çekmece örter) hiçbir düzeneğe, yuvaya, dominoya
    // değmesin (yönetici 26 Kasım: 12'de Kino'nun başı kaydırakta, 10'da tahterevallinin altında, 8'de Ceren davlumbazın
    // altındaydı). Önce yatayda açık yer aranır; yoksa karakter tezgâhın arkasında biraz alçalır (boyunun en çok %12'si).
    // Sağ yarı doluysa ikisi sol yarıda durur (seçenek A): Kino kule rafının önünde, kolun dokunma alanının sağında.
    if (onPlan(sn)) {
      // Karakterin "yüz kutusu": yatayda %10–90, dikeyde tepeden örtenin çizgisine (boyunun ~%62'si) kadar; d kadar alçalınca kısalır.
      const yuz = (x: number, y: number, w: number, h: number, d: number): Kutu => ({ x: x + w * 0.17, y: y + d, w: w * 0.66, h: h * 0.62 - d });
      const anahtar = [Math.round(kamera.x), Math.round(kamera.y / 4), Math.round(kw), Math.round(ky / 4)].join(',');
      if (yerOnbellek.anahtar !== anahtar) {
        // Yer yoksa karakter tezgâhın/çekmecenin arkasında alçalır (en çok boyunun %25'i; yüzün üstü yine görünür).
        const dmaxK = kh * 0.25, dmaxC = ch * 0.25, ADIM = 10;
        // Kolun dokunma alanı ve tabanı açık kalır: yüz kutusu kolSagi'nin sağında başlar.
        const enSol = Math.max(sol, kolSagi + 10);
        /** Her x için en iyi alçalma ve bedeli (örtüşme + küçük alçalma bedeli). */
        const tara = (w: number, y: number, h: number, dmax: number) => {
          const l: { x: number; d: number; a: number; puan: number }[] = [];
          for (let x = sol; x <= sag - w; x += ADIM) {
            if (x + w * 0.17 < enSol) continue;
            let en = { x, d: 0, a: Infinity, puan: Infinity };
            for (let d = 0; d <= dmax + 0.5; d += h * 0.04) {
              const a = ortusme(yuz(x, y, w, h, d), true, { x: x + w * 0.08, y: y + d, w: w * 0.84, h: h * 0.62 - d });
              // Alçalma bedeli artan: önce az alçalır, derin alçalma yalnız başka yol yoksa.
              const puan = a + d * w * 0.5 + (d > h * 0.12 ? (d - h * 0.12) * w * 2 : 0);
              if (puan < en.puan - 1) en = { x, d, a, puan };
            }
            l.push(en);
          }
          return l;
        };
        const K = tara(kw, ky, kh, dmaxK), C = tara(cw, cy, ch, dmaxC);
        // Ceren hep Kino'nun sağında; yüzleri üst üste binmez. Eşit bedelde Kino sola, Ceren sağa yakın (küçük yer bedeli).
        let en = { k: K[0], c: C[C.length - 1], puan: Infinity };
        for (const k of K) {
          const enAz = k.x + kw * 0.83 - cw * 0.17 + 4;
          for (const c of C) {
            if (c.x < enAz) continue;
            const puan = k.puan + c.puan + (k.x - sol) * 0.4 + (sag - c.x - cw) * 0.4;
            if (puan < en.puan) en = { k, c, puan };
          }
        }
        yerOnbellek.anahtar = anahtar;
        yerOnbellek.k = en.k; yerOnbellek.c = en.c;
      }
      const k = yerOnbellek.k!, c = yerOnbellek.c!;
      const cx = Math.min(c.x, sag - cw);
      karakterKayma.k = yumusak(karakterKayma.k, k.x - kamera.x);
      karakterKayma.c = yumusak(karakterKayma.c, cx - kamera.x);
      karakterKayma.kd = yumusak(karakterKayma.kd, k.d);
      karakterKayma.cd = yumusak(karakterKayma.cd, c.d);
      kino.el.classList.toggle('pk-onde', k.a > 0);
      ceren.el.classList.toggle('pk-onde', c.a > 0);
      kino.el.dataset.ortusme = String(Math.round(k.a));
      ceren.el.dataset.ortusme = String(Math.round(c.a));
      yerKoy(kino.el, { x: kamera.x + karakterKayma.k, y: ky + karakterKayma.kd, w: kw, h: kh });
      yerKoy(ceren.el, { x: kamera.x + karakterKayma.c, y: cy + karakterKayma.cd, w: cw, h: ch });
      return;
    }
    // Oyun Odası: ikisi de yuvaların, parçaların ve panonun dışında (yer.ts). Boyları bölüm başındaki boşluğa göre bir kez seçilir,
    // kamera kayarken değişmez; tek ekranlık bölümlerde yerleri de sabittir. Mega zincirde her durakta yeni boşluğa geçerler.
    if (oda) {
      const olcu = [Math.round(kamera.gw), Math.round(kamera.gh)].join(',');
      if (odaKonum.olcu !== olcu) {
        const enBuyuk = Math.min(0.64, (KINO_KUTU.y + KINO_KUTU.h - Math.max(0, kamera.ustY)) / CEREN_KUTU.h);
        odaKonum.olcu = olcu;
        odaKonum.bas = enBuyukOdaYeri(odaEngelleri, ODA_SOLU, Math.min(W, kamera.gw) - 12, enBuyuk, 0.36);
        odaKonum.anahtar = '';
      }
      const bas = odaKonum.bas;
      if (bas) {
        const uzun = W > 1672, hx = kamera.hedefX, sagX = Math.min(W, hx + kamera.gw) - 12;
        // Mega zincir: durdukları yer kameranın gideceği sayfada tam görünüyorsa kalırlar; yoksa o sayfanın boşluğunda belirirler.
        const anahtar = uzun ? String(Math.round(hx / 8)) : 'tek';
        if (odaKonum.anahtar !== anahtar) {
          const ilk = !odaKonum.anahtar || !odaKonum.simdi;
          odaKonum.anahtar = anahtar;
          const o = odaKonum.simdi, sigar = o && o.s === bas.s && o.k >= hx - 20 && o.c + CEREN_KUTU.w * o.s <= sagX + 30;
          const yeni = !uzun || hx < 8 ? bas : sigar ? o : odaYeri(odaEngelleri, Math.max(ODA_SOLU, hx + 12), sagX, bas.s) ?? o ?? bas;
          clearTimeout(odaKonum.sayac);
          const yerles = () => {
            odaKonum.simdi = yeni;
            for (const [el, x, q] of [[kino.el, yeni.k, KINO_KUTU], [ceren.el, yeni.c, CEREN_KUTU]] as const) {
              yerKoy(el, { x, y: q.y + q.h * (1 - yeni.s), w: q.w * yeni.s, h: q.h * yeni.s });
              el.style.opacity = '';
            }
          };
          if (ilk || yeni === o || AZ_HAREKET) yerles();
          else {
            for (const el of [kino.el, ceren.el]) { el.style.transition = 'opacity .16s'; el.style.opacity = '0'; }
            odaKonum.sayac = window.setTimeout(yerles, 170);
          }
        }
        return;
      }
    }
    // Oyun Odası (Barış, 14 Aralık: "Kino parkurun önünde kalıyor"): iki karakterin yeri birlikte seçilir. Parçaların en az
    // değdiği iki boşluğa otururlar, birbirlerine binmezler ve hiçbir parçanın önüne geçmezler (parkur her zaman bütün görünür).
    // Yüz (kutunun üst %60'ı) dört kat sayılır: parça karakterin önünden geçecekse gövdesinden geçsin.
    const tara = (w: number, y: number, h: number) => {
      const l: { x: number; puan: number }[] = [];
      for (let x = Math.max(sol, kolSagi - w * 0.1); x <= sag - w; x += 12) {
        l.push({ x, puan: ortusme({ x: x + w * 0.1, y, w: w * 0.8, h }) + 4 * ortusme({ x: x + w * 0.1, y, w: w * 0.8, h: h * 0.6 }) });
      }
      return l.length ? l : [{ x: sag - w, puan: 0 }];
    };
    const anahtarO = [Math.round(kamera.x / 4), Math.round(kamera.y / 4), Math.round(kw)].join(',');
    if (yerOnbellek.anahtar !== anahtarO) {
      const K = tara(kw, ky, kh), C = tara(cw, cy, ch);
      let en = { k: K[0], c: C[C.length - 1], puan: Infinity };
      for (const k of K) for (const c of C) {
        if (c.x < k.x + kw * 0.92) continue;
        const puan = k.puan + c.puan + (k.x - sol) * 0.4 + (sag - c.x - cw) * 0.4;
        if (puan < en.puan) en = { k, c, puan };
      }
      yerOnbellek.anahtar = anahtarO;
      yerOnbellek.k = { ...en.k, d: 0, a: 0 }; yerOnbellek.c = { ...en.c, d: 0, a: 0 };
    }
    karakterKayma.k = yumusak(karakterKayma.k, yerOnbellek.k!.x - kamera.x);
    karakterKayma.c = yumusak(karakterKayma.c, yerOnbellek.c!.x - kamera.x);
    yerKoy(kino.el, { x: kamera.x + karakterKayma.k, y: ky, w: kw, h: kh });
    yerKoy(ceren.el, { x: kamera.x + karakterKayma.c, y: cy, w: cw, h: ch });
  }
  const odaKonum: { olcu: string; anahtar: string; bas: OdaYeri | null; simdi: OdaYeri | null; sayac: number } = { olcu: '', anahtar: '', bas: null, simdi: null, sayac: 0 };
  const karakterKayma = { k: Number.NaN, c: Number.NaN, s: Number.NaN, kd: Number.NaN, cd: Number.NaN };
  type Yer = { x: number; d: number; a: number; puan: number };
  /** Mutfak/Bahçe yerleşiminin sonucu: kamera ve çekmece değişmedikçe yeniden aranmaz. */
  const yerOnbellek: { anahtar: string; k: Yer | null; c: Yer | null } = { anahtar: '', k: null, c: null };
  /** Karakter kutusunun parçalarla (kule ve kol, parçalar, dominolar, final) örtüşen alanı. */
  // Fona çizili sabit düzenekler de sayılır (Mutfak'ın davlumbazı ve olukları, Bahçe'nin teleferiği): karakter onların önüne
  // ya da arkasına düşmesin. Her mekanizmanın kutusu ve sabit yüzeylerin çevre kutusu (Ceren davlumbazı örtüyordu, 25 Kasım).
  const sabitKutular: Kutu[] = [
    ...b.mekanizmalar.map((m) => (m as { kutu?: Kutu }).kutu).filter((k): k is Kutu => !!k && !b.parcalar.some((p) => p.kutu === k)),
    // Mutfak ve Bahçe'de eğik yüzey (kızak, oluk) çevre kutusuyla değil, çizgisi boyunca küçük kutularla sayılır: kızağın altındaki
    // boşluk dolu sayılmasın (çevre kutusu telefonda karakterlere hiç açık yer bırakmıyordu). Kutu çizginin biraz altına iner
    // (kızağın gövdesi). Oyun Odası'nın onaylı yerleşimi değişmesin diye orada çevre kutusu kalır.
    ...b.sabit.flatMap(([a, c]) => {
      if (!onPlan(sn)) return [{ x: Math.min(a.x, c.x) - 10, y: Math.min(a.y, c.y) - 10, w: Math.abs(a.x - c.x) + 20, h: Math.abs(a.y - c.y) + 20 }];
      const n = Math.max(1, Math.ceil(Math.hypot(c.x - a.x, c.y - a.y) / 24));
      return Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((c.x - a.x) * i) / n - 20, y: a.y + ((c.y - a.y) * i) / n - 16, w: 40, h: 52 }));
    }),
  ];
  let kutuListesi: Kutu[] | null = null;
  /** Mutfak/Bahçe'de yuva, domino, zil ve tarif kartı üç kat sayılır: çocuk bunları görmeli (ince dominolar ucuz kalıyordu). */
  const agirKutular = new Set<Kutu>();
  /** Fona çizili nesneler (kızak, davlumbaz, ocak, direk): karakterin yüzü bunların önüne ya da arkasına düşmesin (yönetici 26 Kasım). */
  const fonEngelleri: Kutu[] = onPlan(sn) ? ((FON_ENGEL as Record<string, number[][]>)[b.fon] ?? []).filter(([, y]) => y < 640).map(([x, y, w, h]) => ({ x, y, w, h })) : [];
  /** kuleHaric: kule rafı sayılmaz (Kino rafın önünde durabilir; kol ve topun başlangıcı kolSagi ile ayrıca korunur). */
  /** genis: ağır kutular (yuva, domino, zil) bu daha geniş kutuyla sınanır (kulak ucu da yuvanın kesik çizgisine değmesin). */
  function ortusme(k: Kutu, kuleHaric = false, genis?: Kutu) {
    if (!kutuListesi) {
      // Oyun Odası'nda rampa, çevre kutusuyla değil çizgisi boyunca sayılır: yüz eğimin üstündeki boşluğa oturabilir.
      const parcaKutulari = b.parcalar.flatMap((p) => {
        const m = b.mekanizmalar.find((q) => (q as { kutu?: Kutu }).kutu === p.kutu);
        if (onPlan(sn) || !(m instanceof YuzeyParca)) return [p.kutu];
        return m.cizgiler.flatMap(([a, c]) => Array.from({ length: 13 }, (_, i) => ({ x: a.x + ((c.x - a.x) * i) / 12 - 12, y: a.y + ((c.y - a.y) * i) / 12 - 24, w: 24, h: 60 })));
      });
      kutuListesi = [...parcaKutulari, b.final.kutu, ...sabitKutular];
      for (const p of b.parcalar) agirKutular.add(p.kutu);
      agirKutular.add(b.final.kutu);
      // Kule bölgesindeki fon nesneleri (raf, kavanozlar, kızağın ayağı) sayılmaz: Kino rafın önünde durabilir; kol kolSagi ile korunur.
      for (const e of fonEngelleri) if (e.x + e.w > 560) kutuListesi.push(e);
      // Tarif kartı da sayılır: karakter kartın önüne geçmez (yönetici 26 Kasım).
      if (tarifKutu) { kutuListesi.push(tarifKutu); agirKutular.add(tarifKutu); }
      for (const o of b.dominolar.ortalar) { const d = { x: o - 22, y: b.zeminY - 140, w: 44, h: 140 }; kutuListesi.push(d); agirKutular.add(d); }
      if (sn === 6) kutuListesi.push(B6.can.kutu);
    }
    const kule = { x: 40, y: 280, w: 400, h: 410 };
    let a = 0;
    for (const u of kuleHaric ? kutuListesi : [kule, ...kutuListesi]) {
      // Telefonda Oyun Odası'nda da yuvalar ağır: Kino gerekirse plan kartının kenarına geçer, yuvanın önüne geçmez.
      const agir = (onPlan(sn) || (innerHeight < 480 && u !== tarifKutu)) && agirKutular.has(u), q = agir && genis ? genis : k;
      const w = Math.min(q.x + q.w, u.x + u.w) - Math.max(q.x, u.x), h = Math.min(q.y + q.h, u.y + u.h) - Math.max(q.y, u.y);
      // iPad'de plan kartı panonun ortasında: hiçbir karakter önüne geçmesin (3. bölümün panosu Ceren'in yerine denk geliyor).
      if (w > 0 && h > 0) a += w * h * (u === tarifKutu && darEkran ? 8 : agir ? 3 : 1);
    }
    return a;
  }
  const yerKoy = (el: HTMLElement, k: Kutu) => { el.style.left = (k.x / W) * 100 + '%'; el.style.top = (k.y / H) * 100 + '%'; el.style.width = (k.w / W) * 100 + '%'; el.style.height = (k.h / H) * 100 + '%'; };
  karakterleriYerlestir();
  const birKez = (el: HTMLElement | undefined, sinif: string, sure: number) => {
    if (!el) return;
    el.classList.remove(sinif); void el.offsetWidth; el.classList.add(sinif);
    setTimeout(() => el.classList.remove(sinif), sure);
  };
  const tepki = (el: HTMLElement) => birKez(el, 'tepki', 300);
  const karakterDokun = (el: HTMLElement, sevinc: () => void, bekle: () => void) => {
    el.style.pointerEvents = 'auto';
    el.addEventListener('pointerdown', () => {
      sesiAc();
      void sesleriYukle();
      efekt('pit', 0.6);
      tepki(el);
      if (durum !== 'kur' && durum !== 'bitti') return;
      sevinc();
      setTimeout(() => { if (durum === 'kur' || durum === 'bitti') bekle(); }, 700);
    });
  };
  karakterDokun(kino.el, () => kinoPoz('kino-gul'), () => { if (kino.el.dataset.poz === 'kino-gul') kinoPoz('kino-bekle-0'); });
  karakterDokun(ceren.el, () => cerenPoz('ceren-goz'), () => { if (ceren.el.dataset.poz === 'ceren-goz') cerenPoz('ceren-bekle'); });

  // ----- Başlat kolu (ölçüleri karakter yerleşiminden önce, yukarıda) -----
  ekle(resimEl(iri ? 'kol-buyuk-taban' : 'kol-taban', 'pk-kol-taban'), KOL.taban);
  const kolSap = ekle(resimEl(iri ? 'kol-buyuk-sap' : 'kol-sap', 'pk-kol-sap'), { x: KOL.pivot.x - KOL.sap.pivot.x, y: KOL.pivot.y - KOL.sap.pivot.y, w: KOL.sap.w, h: KOL.sap.h });
  kolSap.style.transformOrigin = (KOL.sap.pivot.x / KOL.sap.w) * 100 + '% ' + (KOL.sap.pivot.y / KOL.sap.h) * 100 + '%';
  const kolTutamak = document.createElement('button');
  kolTutamak.className = 'pk-kol-tutamak';
  kolTutamak.setAttribute('aria-label', 'Kırmızı kolu çek');
  // Topuzun çevresi ve sapın yolu: iri, kolay tutulur (telefonda da 64 px'ten büyük).
  ekle(kolTutamak, { x: Math.max(10, KOL.pivot.x - 100), y: KOL.pivot.y - KOL.sap.pivot.y - 18, w: 200, h: KOL.sap.pivot.y + 38 });

  // ----- Parçalar, yuvalar, mekanizmaların görüntüsü -----
  type Gorsel = { bilgi: ParcaBilgi; el: HTMLElement; kareler?: Kareler; mek?: Mekanizma; yuva?: HTMLElement; yerinde: boolean };
  const gorseller = new Map<string, Gorsel>();
  const kareliCizim: Record<string, [string, number]> = {
    trambolin: ['trambolin-esne', 4], kaykay: ['kaykay-git', 10], yay: ['yay-bas', 4], pota: ['pota-ag', 4], koruk: ['koruk-bas', 3],
  };
  for (const p of b.parcalar) {
    const mek = b.mekanizmalar.find((m) => m.id === p.id);
    // Kareler parçanın kendi çiziminden: Mutfak tepsisi (m-tepsi-0…2), Bahçe el arabası (b-el-arabasi-0…2) kendi karelerini
    // oynar. Oyun Odası'nın kareleri (kaykay-git, trambolin-esne…) yalnız Oyun Odası çizimine; öbür dünyalarda kendi karesi
    // yoksa parça durağan kalır (önceden tepsi, el arabası, paten ve yaylı yatak giderken kaykaya, trambolin esnerken
    // Oyun Odası'nın trambolinine dönüşüyordu).
    const kd = kareliCizim[p.id];
    const kendi = dizi(p.cizim, 4).length ? dizi(p.cizim, 4) : dizi(p.cizim, 3);
    const oyunOdasi = !/^[mbc]-/.test(p.cizim);
    const kareAdlari = kendi.length ? kendi : kd && oyunOdasi ? dizi(kd[0], kd[1]) : [];
    const kareler = kareAdlari.length ? new Kareler(kareAdlari, 'pk-parca pk-' + p.id, p.cizim) : undefined;
    const el = kareler ? kareler.el : resimEl(p.cizim, 'pk-parca pk-' + p.id);
    el.dataset.parca = p.id;
    ekle(el, p.kutu);
    const g: Gorsel = { bilgi: p, el, kareler, mek, yerinde: !eksik.has(p.id) };
    if (eksik.has(p.id)) {
      el.classList.add('pk-gizli');
      const k = p.kutu;
      g.yuva = ekle(resimEl('yuva', 'pk-yuva nabiz'), { x: k.x - 10, y: k.y - 10, w: k.w + 20, h: k.h + 20 });
      g.yuva.dataset.parca = p.id;
      g.yuva.style.pointerEvents = 'auto';
      g.yuva.addEventListener('pointerdown', () => {
        if (g.yerinde || (durum !== 'kur' && durum !== 'kacti')) return;
        sesiAc();
        void basla();
        efekt('tik', 0.6);
        birKez(g.yuva, 'vurgu', 1200);
        birKez(bolmeler.get(p.id), 'zipla', 1300);
        if (!cekmeceAcik) cekmeceAc();
      });
    }
    gorseller.set(p.id, g);
  }
  // Su değirmeni: kovalar dönerken çark resmi döner.
  const cark = gorseller.get('degirmen');
  if (cark) cark.el.style.transformOrigin = '50% 50%';
  // Kaykayın duruşu ve düşüşü (tekerler dönerken git kareleri; takoza vurunca dur; masadan düşerken devrilme).
  // Yalnız Oyun Odası'nın kaykayında: Mutfak tepsisi, Bahçe el arabası ve Çatı pateni duruşta kendi çiziminde kalır, düşerken
  // dönerek düşer (önceden takoza vurunca ya da düşünce kaykaya dönüşüyordu).
  const oyunOdasiKaykay = gorseller.get('kaykay')?.bilgi.cizim === 'k2-kaykay';
  const kaykayDur = var_('kaykay-dur') && oyunOdasiKaykay ? resimEl('kaykay-dur', 'pk-poz') : null;
  const kaykayDus = oyunOdasiKaykay ? new Kareler(dizi('kaykay-dus', 10), 'pk-poz', 'k2-kaykay') : null;
  // Durma çiziminde burun x=177, teker altı y=72. Burnu takoza, tekerleri y=89'a hizala.
  if (kaykayDur) {
    kaykayDur.style.cssText = 'left:11.5%;top:18.889%;width:100%;height:100%';
    gorseller.get('kaykay')!.el.append(kaykayDur);
  }
  if (kaykayDus && !kaykayDus.bos) { kaykayDus.el.style.cssText = 'left:0;top:-60%;width:100%;height:222%'; gorseller.get('kaykay')!.el.append(kaykayDus.el); }
  // Musluk: dik ve devrilmiş kol.
  const muslukKareler = var_('k4-musluk-kol-dus') ? new Kareler(['k4-musluk-kol', 'k4-musluk-kol-dus'], 'pk-musluk-kol') : null;
  if (muslukKareler && gorseller.get('musluk')) { const g = gorseller.get('musluk')!; g.el.replaceWith(muslukKareler.el); yer(g.bilgi.kutu, muslukKareler.el); g.el = muslukKareler.el; g.kareler = muslukKareler; }
  // Akan su ve taşan su (4. bölüm), şişen balon ve kaçan hava (5. bölüm, mega).
  const suKutu = sn === 6 ? { x: 2210, y: 425, w: 36, h: 105 } : { x: 1150, y: 255, w: 60, h: 200 };
  const suAkis = cark ? ekle(new Kareler(dizi('su-akis', 4), 'pk-su-akis', 'su-akis-0').el, suKutu) : null;
  const suTasma = sn === 4 ? ekle(new Kareler(dizi('su-tasma', 3), 'pk-su-tasma', 'su-tasma-0').el, { x: 1070, y: 640, w: 220, h: 80 }) : null;
  const suSicrama = cark ? ekle(new Kareler(dizi('su-sicrama', 3), 'pk-su-sicrama', 'su-sicrama-0').el, sn === 6 ? { x: 2205, y: 504, w: 84, h: 64 } : { x: 1110, y: 390, w: 160, h: 120 }) : null;
  const balonOrta = sn === 6 ? B6.balon.orta : B5.balon.orta;
  const balonSis = sn === 5 || sn === 6 ? new Kareler(dizi('balon', 10), 'pk-balon-sis', 'k5-balon') : null;
  // İlk balonun 190×210 kutusunda düğüm y=164, hareketin 240×240 kutusunda y=194.
  const balonKutu = { x: balonOrta.x - 120, y: balonOrta.y - 150, w: 240, h: 240 };
  if (balonSis) ekle(balonSis.el, balonKutu);
  const havaKacti = sn === 5 || sn === 6 ? new Kareler(dizi('hava-kacti', 10), 'pk-hava-kacti', 'hava-kacti-0') : null;
  if (havaKacti) ekle(havaKacti.el, sn === 6 ? { x: 2390, y: 560, w: 160, h: 120 } : { x: 880, y: 520, w: 160, h: 120 });
  // 3. bölüm: yayın germe düğmesi (az, orta, çok).
  let yayAyar: HTMLButtonElement | null = null;
  /** Parçalar tamken topu kaçıran gerginlikler: el kolu değil, yayın ayarını gösterir (14 Aralık: 3. parkur burada tıkanıyordu). */
  const kacanGuc = new Set<number>();
  if (yay && b.yayGucu) {
    yayAyar = document.createElement('button');
    yayAyar.className = 'pk-yay-ayar';
    yayAyar.setAttribute('aria-label', 'Yayın gerginliği');
    for (const g of [1, 2, 3]) {
      const e = resimEl('yay-ayar-' + g, 'pk-poz');
      e.dataset.guc = String(g);
      e.style.cssText = 'left:0;top:0;width:100%;height:100%';
      yayAyar.append(e);
    }
    ekle(yayAyar, { x: 920, y: 560, w: 120, h: 120 });
    const ciz = () => { for (const e of yayAyar!.children) (e as HTMLElement).classList.toggle('acik', (e as HTMLElement).dataset.guc === String(yay.guc)); kok.dataset.yayGucu = String(yay.guc); };
    ciz();
    yayAyar.addEventListener('click', () => {
      if (durum !== 'kur' && durum !== 'kacti' && durum !== 'bitti') return;
      sesiAc();
      yay.guc = ((yay.guc % 3) + 1) as 1 | 2 | 3;
      efekt('tik');
      efekt('yay', 0.4 + 0.2 * yay.guc);
      birKez(gorseller.get('yay')?.el, 'gerildi', 360);
      ciz();
    });
    yayAyar.addEventListener('pointerdown', () => birKez(yayAyar!, 'bas', 240));
  }

  // Dominolar ve final (masa zili ya da çan kulesi).
  const dominoEl = b.dominolar.ortalar.map((x, i) => ekle(resimEl('domino-' + DOMINO.renkler[i % 4], 'pk-domino'), { x: x - 25, y: b.zeminY - 143, w: 50, h: 145 }));
  for (const d of dominoEl) d.style.transformOrigin = '94% 98.6%';
  const can = b.final.tur === 'can';
  const finalKareler = new Kareler(dizi(can ? 'can-sallan' : 'zil-sallan', can ? 6 : 4), 'pk-final ' + (can ? 'pk-can' : 'pk-zil'), can ? 'can-kulesi' : 'zil');
  ekle(finalKareler.el, b.final.kutu);
  const zilCalar = can ? null : ekle(resimEl('zil-calar', 'pk-zil pk-zil-calar'), b.final.kutu);
  const konfeti = ekle(resimEl('konfeti', 'pk-konfeti'), { x: b.final.dugme.x - 150, y: b.final.dugme.y - 230, w: 300, h: 300 });
  // Mıknatıs halkası: tutulan parça yaklaşınca yuvanın çevresinde döner.
  const cekimHalka = var_('yuva-cekim') ? ekle(resimEl('yuva-cekim', 'pk-cekim-halka'), { x: 0, y: 0, w: 300, h: 300 }) : null;
  const halkaGoster = (k: Kutu | null) => {
    if (!cekimHalka) return;
    cekimHalka.classList.toggle('acik', !!k);
    if (k) yer({ x: k.x + k.w / 2 - 150, y: k.y + k.h / 2 - 150, w: 300, h: 300 }, cekimHalka);
  };
  // Huninin içinde dönme çizgileri, hızlı topun arkasında hız çizgisi.
  const huniG = b.parcalar.find((p) => p.id === 'huni');
  const huniRuzgar = huniG ? new Kareler(dizi('huni-ruzgar', 2), 'pk-huni-ruzgar', 'huni-ruzgar-0') : null;
  if (huniRuzgar && huniG) ekle(huniRuzgar.el, { x: huniG.kutu.x, y: huniG.kutu.y + 10, w: 230, h: 160 });
  const hizCizgisi = var_('hiz-cizgisi') ? ekle(resimEl('hiz-cizgisi', 'pk-hiz-cizgisi'), { x: 0, y: 0, w: 200, h: 60 }) : null;
  // Finalin ışık huzmesi: sevinçte arkada yavaşça döner.
  const isik = var_('isik-huzmesi') ? ekle(resimEl('isik-huzmesi', 'pk-isik'), { x: b.final.dugme.x - 210, y: b.final.dugme.y - 290, w: 420, h: 420 }) : null;
  // Top (Deney-A1'in dönme kareleri geldiyse dönen desen, parlak nokta yerinde kalır).
  const topK = new Kareler(dizi('top-don', 6), 'pk-top', 'top');
  ekle(topK.el, { x: b.topBasi.x - 40, y: b.topBasi.y - 40, w: 80, h: 80 });
  // Ezilme kareleri (sert sekişte bir an): topun üstüne biner.
  const topEz = var_('top-ez-1') && var_('top-ez-2') ? new Kareler(['top-ez-1', 'top-ez-2'], 'pk-top-ez') : null;
  if (topEz) topK.el.append(topEz.el);
  const kivilcim = ekle(resimEl('konfeti', 'pk-konfeti pk-kivilcim'), { x: 0, y: 0, w: 220, h: 220 });
  /** Kısa efekt (yıldız patlaması, çarpma, toz): kareleri varsa oynar, yoksa konfeti küçük patlar. */
  function efektGoster(ad: string, adet: number, k: Kutu, sure = 520, arkada = false) {
    const kr = new Kareler(adet === 1 ? (var_(ad) ? [ad] : []) : dizi(ad, adet), 'pk-efekt' + (arkada ? ' pk-arkada' : ''), 'konfeti');
    ekle(kr.el, k);
    const t0 = performance.now();
    const adim = () => {
      const s = (performance.now() - t0) / sure;
      kr.goster(Math.floor(s * Math.max(1, adet)));
      if (s < 1) requestAnimationFrame(adim); else kr.el.remove();
    };
    if (kr.bos) kr.el.classList.add('patla');
    requestAnimationFrame(adim);
  }

  // ----- Çekmece (ekrana sabit, alttan yaylanarak açılır) -----
  const cekmece = document.createElement('div');
  cekmece.className = 'pk-cekmece';
  const cekmeceIc = document.createElement('div');
  cekmeceIc.className = 'pk-cekmece-ic';
  if (cizim('cekmece-ic')) cekmeceIc.style.setProperty('--resim', 'url("' + cizim('cekmece-ic') + '")');
  const cekmeceOn = document.createElement('div');
  cekmeceOn.className = 'pk-cekmece-on';
  if (cizim('cekmece-on')) cekmeceOn.style.setProperty('--resim', 'url("' + cizim('cekmece-on') + '")');
  cekmece.append(cekmeceIc, cekmeceOn);
  document.body.append(cekmece);
  const bolmeler = new Map<string, HTMLButtonElement>();
  for (const id of b.eksik[ayar.yas]) {
    const g = gorseller.get(id)!;
    const bolme = document.createElement('button');
    bolme.className = 'pk-bolme';
    bolme.dataset.parca = id;
    bolme.setAttribute('aria-label', 'Parça: ' + ({ agirlik: 'ağırlık', asansor: 'asansör', fiskiye: 'fıskiye', sarkac: 'sarkaç', 'tahterevalli-2': 'tahterevalli 2' }[id] ?? id));
    if (cizim('cekmece-bolme')) bolme.style.setProperty('--resim', 'url("' + cizim('cekmece-bolme') + '")');
    const ic = resimEl(g.bilgi.cizim, 'pk-bolme-resim');
    // Bölmeye oranını koruyarak sığar.
    const oran = g.bilgi.kutu.w / g.bilgi.kutu.h;
    ic.style.setProperty('--oran', String(oran));
    gorunenKadraj(ic);
    bolme.append(ic);
    cekmeceIc.append(bolme);
    bolmeler.set(id, bolme);
    surukle(bolme, id);
  }
  cekmece.style.setProperty('--bolme', String(Math.max(1, bolmeler.size)));
  /**
   * Çekmecedeki parça, çiziminin görünen kısmına göre çerçevelenir (yönetici 26 Kasım: çocuk ne sürükleyeceğini görsün).
   * Bazı tuvallerin çoğu boş: teleferik sepeti 540 × 290 tuvalin sol üst %19 × %37'sinde, balon ve pota tuvalin altında.
   * Çizim değişmez; yalnız çekmecede, görünen kısmı bölmeyi dolduracak kadar yakından gösterilir.
   */
  function gorunenKadraj(ic: HTMLElement) {
    const img = ic.querySelector('img');
    if (!img) return;
    const uygula = () => {
      const en = 96, o = Math.min(en / img.naturalWidth, en / img.naturalHeight);
      const w = Math.max(1, Math.round(img.naturalWidth * o)), h = Math.max(1, Math.round(img.naturalHeight * o));
      const tv = document.createElement('canvas');
      tv.width = w; tv.height = h;
      const c = tv.getContext('2d', { willReadFrequently: true });
      if (!c) return;
      c.drawImage(img, 0, 0, w, h);
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      try {
        const d = c.getImageData(0, 0, w, h).data;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      } catch { return; }
      if (x1 < 0) return;
      // Kenardan biraz pay: çizginin dış konturu kesilmez.
      const p = 0.04;
      const bx = Math.max(0, x0 / w - p), by = Math.max(0, y0 / h - p), bw = Math.min(1, (x1 + 1) / w + p) - bx, bh = Math.min(1, (y1 + 1) / h + p) - by;
      if (bw * bh > 0.8) return;
      const kadraj = document.createElement('div');
      kadraj.className = 'pk-bolme-kadraj';
      kadraj.style.setProperty('--a', String((bw * img.naturalWidth) / (bh * img.naturalHeight)));
      img.style.cssText = 'position:absolute;width:' + 100 / bw + '%;height:' + 100 / bh + '%;left:' + (-bx / bw) * 100 + '%;top:' + (-by / bh) * 100 + '%;object-fit:fill';
      kadraj.append(img);
      ic.append(kadraj);
    };
    if (img.complete && img.naturalWidth) uygula(); else img.addEventListener('load', uygula, { once: true });
  }
  function cekmeceAc() {
    if (!bolmeler.size || [...bolmeler.values()].every((x) => x.classList.contains('bos'))) return;
    if (cekmeceAcik) return;
    cekmeceAcik = true;
    cekmece.classList.add('acik');
    efekt('cekmece', 0.8);
  }
  function cekmeceKapa() {
    if (!cekmeceAcik) return;
    cekmeceAcik = false;
    cekmece.classList.remove('acik');
  }

  // ----- Sürükleme: bölmeden dünyaya; yuva yaklaşan parçayı çeker; yakında bırakılınca "tık" diye oturur -----
  function ekrandanDunyaya(x: number, y: number) { const r = kok.getBoundingClientRect(); return { x: ((x - r.left) / r.width) * W, y: ((y - r.top) / r.height) * H }; }
  function merkez(k: Kutu) { return { x: k.x + k.w / 2, y: k.y + k.h / 2 }; }
  function surukle(bolme: HTMLButtonElement, id: string) {
    const MIKNATIS = 230, OTUR = 190;
    const g = gorseller.get(id)!, k = g.bilgi.kutu, c = merkez(k);
    bolme.addEventListener('pointerdown', (e) => {
      if (g.yerinde || durum === 'kosu' || durum === 'donus') return;
      e.preventDefault();
      sesiAc();
      void sesleriYukle();
      void basla();
      bolme.setPointerCapture(e.pointerId);
      efekt('tik', 0.7);
      birKez(bolme, 'bas', 240);
      const bas = { x: e.clientX, y: e.clientY };
      let surukluyor = false;
      // Mega zincirde kamera parçanın yuvasına kayar (yuva görünsün).
      if (W > kamera.gw + 2 && (k.x < kamera.x || k.x + k.w > kamera.x + kamera.gw)) kameraHedefX = yuvaDuragi(k);
      const tasi = (ev: PointerEvent) => {
        if (!surukluyor && Math.hypot(ev.clientX - bas.x, ev.clientY - bas.y) < 10) return;
        if (!surukluyor) {
          surukluyor = true;
          bolme.classList.add('bos');
          g.el.classList.remove('pk-gizli', 'pk-anim');
          g.el.classList.add('pk-tutulan');
          kinoPoz('kino-isaret');
        }
        const p = ekrandanDunyaya(ev.clientX, ev.clientY);
        const u = Math.hypot(p.x - c.x, p.y - c.y);
        // Mıknatıs: yaklaştıkça parça yuvaya doğru çekilir, yuva parlar.
        const cek = u < MIKNATIS ? Math.pow(1 - u / MIKNATIS, 1.6) : 0;
        const x = p.x + (c.x - p.x) * cek, y = p.y + (c.y - p.y) * cek;
        yer({ x: x - k.w / 2, y: y - k.h / 2, w: k.w, h: k.h }, g.el);
        g.yuva?.classList.toggle('cekiyor', cek > 0);
        halkaGoster(cek > 0 ? k : null);
        if (cek > 0 && !g.el.dataset.cekim) { g.el.dataset.cekim = '1'; efekt('miknatis', 0.5); }
        if (cek === 0) delete g.el.dataset.cekim;
      };
      const birak = (ev: PointerEvent) => {
        bolme.removeEventListener('pointermove', tasi);
        bolme.removeEventListener('pointerup', birak);
        bolme.removeEventListener('pointercancel', birak);
        g.el.classList.remove('pk-tutulan');
        g.yuva?.classList.remove('cekiyor');
        halkaGoster(null);
        delete g.el.dataset.cekim;
        if (!surukluyor) { yerineUc(id, bolme); return; }
        const p = ekrandanDunyaya(ev.clientX, ev.clientY);
        if (Math.hypot(p.x - c.x, p.y - c.y) < OTUR) { yerinePut(id); return; }
        // Başka parçanın yuvası: oturmaz, komikçe geri seker.
        const baska = [...gorseller.values()].find((x) => x.bilgi.id !== id && !x.yerinde && x.yuva && Math.hypot(p.x - merkez(x.bilgi.kutu).x, p.y - merkez(x.bilgi.kutu).y) < 150);
        if (baska) {
          efekt('puf');
          kinoPoz('kino-gul', 900);
          tepki(kino.el);
          soyle('k-olmadi');
        }
        geriDon(id, bolme);
      };
      bolme.addEventListener('pointermove', tasi);
      bolme.addEventListener('pointerup', birak);
      bolme.addEventListener('pointercancel', birak);
    });
  }
  /** Dokunup bırakınca (sürüklemeden) parça bölmeden kendi yuvasına uçar (2–3 yaş için sürükleme şart değil). */
  function yerineUc(id: string, bolme: HTMLButtonElement) {
    const g = gorseller.get(id)!, k = g.bilgi.kutu;
    const r = bolme.getBoundingClientRect();
    const p = ekrandanDunyaya(r.left + r.width / 2, r.top + r.height / 2);
    bolme.classList.add('bos');
    g.el.classList.remove('pk-gizli');
    yer({ x: p.x - k.w / 2, y: p.y - k.h / 2, w: k.w, h: k.h }, g.el);
    void g.el.offsetWidth;
    g.el.classList.add('pk-anim');
    yerinePut(id);
  }
  function geriDon(id: string, bolme: HTMLButtonElement) {
    const g = gorseller.get(id)!, k = g.bilgi.kutu;
    const r = bolme.getBoundingClientRect();
    const p = ekrandanDunyaya(r.left + r.width / 2, r.top + r.height / 2);
    g.el.classList.add('pk-anim');
    yer({ x: p.x - k.w / 2, y: p.y - k.h / 2, w: k.w, h: k.h }, g.el);
    setTimeout(() => { g.el.classList.add('pk-gizli'); g.el.classList.remove('pk-anim'); bolme.classList.remove('bos'); birKez(bolme, 'yaylan', 420); }, 380);
  }
  function yerinePut(id: string) {
    const g = gorseller.get(id)!;
    g.el.classList.add('pk-anim');
    yer(g.bilgi.kutu, g.el);
    g.yerinde = true;
    motor.yerlesik.add(id);
    g.yuva?.classList.add('dolu');
    bolmeler.get(id)?.classList.add('bos');
    efekt('tik');
    birKez(g.el, 'pk-oturdu', 420);
    setTimeout(() => g.el.classList.remove('pk-anim'), 420);
    efektGoster('yildiz-patlama', 4, { x: merkez(g.bilgi.kutu).x - 110, y: merkez(g.bilgi.kutu).y - 110, w: 220, h: 220 }, 420);
    kinoPoz('kino-alkis', 800);
    tepki(kino.el);
    if (ilkParca) { ilkParca = false; sirayla('k-oturdu', () => { if (hepsiYerinde()) kolHazir(); }); }
    else if (hepsiYerinde()) kolHazir();
    else davet();
    if (hepsiYerinde()) setTimeout(cekmeceKapa, 350);
  }
  const hepsiYerinde = () => [...gorseller.values()].every((g) => g.yerinde);

  // ----- Akış -----
  let durum: Durum = 'kur';
  let ilkParca = true, kolSoylendi = false, kacmaSayisi = 0, kosuSayisi = 0, basariSayisi = 0, kameraBasa = false;
  let kameraHedefX = 0;
  /**
   * Kamera sayfaları (yönetici 25 Kasım: kenarda ince parça ucu görünmesin). iPad'de düzenek iri olduğundan zincir bir ekrana
   * sığmaz; kamera topu "sayfa sayfa" izler. Her sayfanın kenarı ya iki parçanın arasındaki boşluğa düşer ya da kestiği parçanın
   * en az yarısı içeride kalır (ince uç, yarım ayak yok). Top sayfanın içinde kaldıkça kamera durur, sağa yaklaşınca kayar.
   */
  function kesimCezasi(x: number): number {
    const dolu: [number, number][] = [[40, 440]];
    for (const p of b.parcalar) dolu.push([p.kutu.x, p.kutu.x + p.kutu.w]);
    for (const o of b.dominolar.ortalar) dolu.push([o - 26, o + 60]);
    // Yerinde duran düzenekler de (su deposu, musluk, çark): kenarda yarım kalmasın (bağımsız denetim 26 Kasım, 4. bölümde depo).
    for (const m of b.mekanizmalar) { const k = (m as { kutu?: Kutu }).kutu; if (k && !b.parcalar.some((p) => p.kutu === k)) dolu.push([k.x, k.x + k.w]); }
    dolu.push([b.final.kutu.x, b.final.kutu.x + b.final.kutu.w]);
    const sag = x + kamera.gw;
    let ceza = 0;
    for (const [x0, x1] of dolu) {
      const w = x1 - x0;
      for (const kenar of [x, sag]) {
        if (kenar <= x0 + 2 || kenar >= x1 - 2) continue;
        const gorunen = kenar === x ? (x1 - kenar) / w : (kenar - x0) / w;
        ceza += gorunen < 0.5 ? 10 + (1 - gorunen) : 0.6 * (1 - gorunen);
      }
    }
    return ceza;
  }
  function sayfaAdaylari(): number[] {
    const son = Math.max(0, W - kamera.gw), a: number[] = [];
    for (let x = 0; x < son; x += 8) a.push(x);
    a.push(son);
    return a;
  }
  /** En az kesen aday; eşitlikte istenen yere en yakın. */
  function enIyi(adaylar: number[], istenen: number) {
    let en = -1, enC = Infinity;
    for (const x of adaylar) {
      const c = kesimCezasi(x) + Math.abs(x - istenen) / 4000;
      if (c < enC) { enC = c; en = x; }
    }
    return en;
  }
  let sayfa = -1;
  /** Koşuda: top sayfanın içindeyse sayfa durur; dışına çıkınca topu sol-ortada tutan en temiz sayfa. */
  function topDuragi(tx: number) {
    const g = kamera.gw;
    // Son sayfa finalin sayfası: top oraya girince kamera finalde bekler (zil/çan çalınca ayrıca kaymaz).
    const fd = finalDuragi();
    if (tx >= fd + g * 0.12) { sayfa = fd; return fd; }
    if (sayfa >= 0 && tx >= sayfa + g * 0.1 && tx <= sayfa + g * 0.85) return sayfa;
    const ad = sayfaAdaylari().filter((x) => tx >= x + g * 0.2 && tx <= x + g * 0.62);
    sayfa = ad.length ? enIyi(ad, tx - g * 0.42) : Math.max(0, Math.min(W - g, tx - g * 0.42));
    return sayfa;
  }
  /** Kurarken: tutulan parçanın yuvası tamamen görünen, en temiz ve şimdiki yere en yakın sayfa. */
  function yuvaDuragi(k: Kutu) {
    const ad = sayfaAdaylari().filter((x) => k.x >= x + 10 && k.x + k.w <= x + kamera.gw - 10);
    return ad.length ? enIyi(ad, kamera.x) : Math.max(0, Math.min(W - kamera.gw, k.x + k.w / 2 - kamera.gw / 2));
  }
  /** Finalde: zil (mega zincirde çan kulesi) tamamen içeride, sağa yaslı ve en temiz sayfa. */
  function finalDuragi() {
    const f = sn === 6 ? B6.can.kutu : b.final.kutu, pay = 12;
    const ad = sayfaAdaylari().filter((x) => f.x >= x + pay && f.x + f.w <= x + kamera.gw - pay);
    return ad.length ? enIyi(ad, f.x + f.w + pay - kamera.gw) : Math.max(0, W - kamera.gw);
  }
  if (ayar.test) Object.assign(window, { __kamera: () => ({ x: Math.round(kamera.x), gw: Math.round(kamera.gw), ceza: kesimCezasi(kamera.x) }) });
  const durumYaz = (d: Durum) => { durum = d; kok.dataset.durum = d; };
  function kolHazir() {
    kok.classList.add('pk-kol-hazir');
    // Bütün parçalar yerinde: kamera kola döner (son parçanın yuvasına kaymıştı; kol yarım kalmasın).
    kameraHedefX = 0;
    cekmeceKapa();
    if (!kolSoylendi) { kolSoylendi = true; sirayla('c-kol'); }
  }
  /** Açılış işareti (1 sn içinde): ilk boş yuva parlar ve yıldızlanır, çekmecedeki parçası zıplar, Kino gösterir. */
  function davet() {
    const ilk = [...gorseller.values()].find((g) => !g.yerinde);
    if (!ilk) return;
    const k = ilk.bilgi.kutu;
    birKez(ilk.yuva, 'vurgu', 1800);
    yer({ x: k.x + k.w / 2 - 110, y: k.y + k.h / 2 - 110, w: 220, h: 220 }, kivilcim);
    birKez(kivilcim, 'patla', 1250);
    efekt('konfeti', 0.7);
    birKez(bolmeler.get(ilk.bilgi.id), 'zipla', 1300);
    kinoPoz('kino-isaret', 1500);
  }
  function kolCiz(a: number) { kolSap.style.transform = 'rotate(' + -a + 'deg)'; }
  function kolGeriTep() {
    kolSap.classList.remove('pk-anim');
    kolCiz(0);
    birKez(kolSap, 'geri-tep', 600);
    efekt('yay');
  }
  function kolCek(surukleme = false) {
    if (durum === 'kosu' || durum === 'donus' || durum === 'basari') return;
    sesiAc();
    void sesleriYukle();
    kolSap.classList.add('pk-anim');
    kolCiz(KOL.aci);
    if (!surukleme) setTimeout(kolGeriTep, 380);
    const basla_ = () => {
      durumYaz('kosu');
      kosuSayisi++;
      kameraBasa = false;
      cekmeceKapa();
      kok.classList.remove('pk-kol-hazir');
      for (const g of gorseller.values()) g.yuva?.classList.remove('nabiz');
      motor.baslat();
      yildizlariKur();
      kuyruguBosalt();
      if (kosuSayisi <= 2) setTimeout(() => { if (!konusuyor()) soyle('k-bak'); }, 350);
    };
    if (durum === 'bitti' || motor.top.mod !== 'bekle') sahneyiKur(basla_);
    else basla_();
  }
  // Bekleyen çocuğa el: önce çekmecedeki parça kendi yuvasına, hepsi yerindeyse kol.
  const el = deneyEli(() => {
    if (durum === 'bitti') return { nereden: ileri };
    if (durum !== 'kur' && durum !== 'kacti') return null;
    const g = [...gorseller.values()].find((x) => !x.yerinde);
    // Yuva ekranın dışındaysa (geniş parkurlar) el boşluğa kaymaz: parçaya dokunmayı gösterir, parça yerine uçar.
    const y = g?.yuva?.getBoundingClientRect();
    return g ? { nereden: bolmeler.get(g.bilgi.id), nereye: y && y.left + y.width / 2 < innerWidth - 20 && y.left + y.width / 2 > 20 ? g.yuva : null } : { nereden: yay && kacanGuc.has(yay.guc) ? yayAyar : kolTutamak };
  });
  kolTutamak.addEventListener('pointerdown', (e) => {
    if (durum === 'kosu' || durum === 'donus' || durum === 'basari') return;
    e.preventDefault();
    sesiAc();
    void sesleriYukle();
    void basla();
    kolTutamak.setPointerCapture(e.pointerId);
    const y0 = e.clientY;
    let cekti = false;
    kolSap.classList.remove('pk-anim');
    birKez(kolSap, 'bas', 240);
    efekt('tik', 0.6);
    const tasi = (ev: PointerEvent) => {
      const r = kok.getBoundingClientRect();
      const a = Math.max(0, Math.min(KOL.aci, ((ev.clientY - y0) / r.height) * H * 0.5));
      kolCiz(a);
      if (a > KOL.aci * 0.7 && !cekti) { cekti = true; kolCek(true); }
    };
    const birak = () => {
      kolTutamak.removeEventListener('pointermove', tasi);
      kolTutamak.removeEventListener('pointerup', birak);
      kolTutamak.removeEventListener('pointercancel', birak);
      if (!cekti) kolCek(); else kolGeriTep();
    };
    kolTutamak.addEventListener('pointermove', tasi);
    kolTutamak.addEventListener('pointerup', birak);
    kolTutamak.addEventListener('pointercancel', birak);
  });

  /** Top başa uçar, dominolar kalkar, mekanizmalar yerine; sonra `sonra`. */
  function sahneyiKur(sonra?: () => void) {
    const t = motor.top;
    const bas = { x: t.x, y: t.y }, yuks = Math.min(bas.y, b.topBasi.y) - 160;
    const aci0 = motor.dominolar.ds.map((d) => d.aci);
    efekt('uc');
    const T = 900, t0 = performance.now();
    durumYaz('donus');
    for (const m of b.mekanizmalar) m.sifirla();
    if (oyunOdasiKaykay) gorseller.get('kaykay')?.kareler?.basaSar();
    kaykayDus?.basaSar();
    havaKacti?.el.classList.remove('acik');
    const adim = () => {
      const s = Math.min(1, (performance.now() - t0) / T), e = s * s * (3 - 2 * s);
      t.x = bas.x + (b.topBasi.x - bas.x) * e;
      t.y = (1 - e) * (1 - e) * bas.y + 2 * (1 - e) * e * yuks + e * e * b.topBasi.y;
      t.aci -= 0.25;
      motor.dominolar.ds.forEach((d, i) => { d.aci = aci0[i] * (1 - e); });
      if (s < 1) { requestAnimationFrame(adim); return; }
      motor.sifirla();
      durumYaz('kur');
      kinoPoz('kino-bekle-0');
      cerenPoz('ceren-bekle');
      if (hepsiYerinde()) { kok.classList.add('pk-kol-hazir'); kameraHedefX = 0; } else cekmeceAc();
      sonra?.();
    };
    requestAnimationFrame(adim);
  }

  // ----- Fizik olaylarına tepki -----
  const NOTALAR = ['do', 're', 'mi', 'fa'];
  const KINO_SOZ: Partial<Record<Olay['tur'], Soz>> = {
    'kaykay-bin': 'k-kaykay', pota: 'k-pota', su: 'k-su', 'su-tasti': 'k-islak', 'balon-sisir': 'k-balon', 'hava-kacti': 'k-puf', 'kaykay-dus': 'k-dustu',
  };
  const soylendi = new Set<string>();
  /** Kino'nun olay sözü: her bölümde bir kez (aynı söz art arda yok, sahne boğulmaz). */
  const kinoSoz = (o: Olay) => { const s = KINO_SOZ[o.tur]; if (s && !soylendi.has(s)) { soylendi.add(s); if (!konusuyor()) soyle(s); } };
  function olay(o: Olay) {
    switch (o.tur) {
      case 'klank': efekt('klank'); kinoPoz('kino-saskin', 900); tepki(kino.el); break;
      case 'sek': efekt('sek', 0.25 + 0.75 * o.siddet); if (o.siddet > 0.45) topEzil(); break;
      case 'huni-gir': efekt('vuu'); huniRuzgar?.el.classList.add('acik'); birKez(gorseller.get('huni')?.el, 'titre', 650); kinoPoz('kino-saskin-2', 900); tepki(kino.el); break;
      case 'huni-cik': efekt('pit'); huniRuzgar?.el.classList.remove('acik'); break;
      case 'boing': efekt('boing'); birKez(gorseller.get('trambolin')?.el, 'esne', 460); gorseller.get('trambolin')?.kareler?.basaSar(); kinoPoz('kino-gul', 800); cerenPoz('ceren-gul', 800); tepki(kino.el); tepki(ceren.el); break;
      case 'kaykay-bin': efekt('kaykay-bin'); kinoPoz('kino-isaret', 1000); tepki(kino.el); kinoSoz(o); break;
      case 'kaykay-dur': efekt('takoz'); efektGoster('takoz-carp', 1, { x: 1000, y: 580, w: 120, h: 120 }); sarsinti = 0.2; break;
      case 'ucus': efekt('uc', 0.6); kinoPoz('kino-saskin-2', 900); break;
      case 'kaykay-dus': efekt('puf'); kinoPoz('kino-gozkapa', 1500); cerenPoz('ceren-saskin', 1500); kinoSoz(o); break;
      case 'yay-bas': efekt('yay-sik'); kinoPoz('kino-dusun', 600); break;
      case 'yay-firlat': efekt('yay'); efekt('boing', 0.6); kinoPoz('kino-zipla', 900); tepki(kino.el); break;
      case 'pota': efekt('pota'); kinoPoz('kino-tezahurat', 1000); cerenPoz('ceren-sevinc-2', 1000); kinoSoz(o); break;
      case 'musluk': efekt('musluk'); kinoPoz('kino-isaret', 900); break;
      case 'su': kinoPoz('kino-gul', 1000); kinoSoz(o); break;
      case 'su-tasti': efekt('su-tasma'); kinoPoz('kino-islak', 1600); cerenPoz('ceren-saskin', 1200); kinoSoz(o); break;
      case 'kova-al': efekt('kova'); kinoPoz('kino-saskin-2', 900); break;
      case 'kova-birak': {
        efekt('kova', 0.7); efekt('pit'); kinoPoz('kino-gul', 800);
        const t = motor.top;
        efektGoster('kova-dok', 1, { x: t.x - 60, y: t.y - 40, w: 120, h: 100 }, 400);
        break;
      }
      case 'koruk': efekt('koruk'); kinoPoz('kino-dusun', 700); break;
      case 'balon-sisir': efekt('balon'); kinoPoz('kino-saskin-2', 1200); kinoSoz(o); break;
      case 'hava-kacti': efekt('hava'); havaKacti?.basaSar(); birKez(havaKacti?.el, 'acik', 900); kinoPoz('kino-gul', 1200); kinoSoz(o); break;
      case 'balon-it':
        efekt('boing', 0.5); kinoPoz('kino-tezahurat', 900);
        if (balonSis && var_('balon-it')) {
          const ez = ekle(resimEl('balon-it', 'pk-balon-ez'), balonKutu);
          // Temas çiziminde düğüm 16 px sağda ve ip yok. Yalnız gövdeyi değiştir.
          ez.style.clipPath = 'inset(0 0 25.833% 0)';
          balonSis.el.style.clipPath = 'inset(73.333% 0 0)';
          setTimeout(() => { ez.remove(); balonSis.el.style.clipPath = ''; }, 380);
        }
        break;
      case 'domino': efekt('not-' + NOTALAR[o.i % 4]); setTimeout(() => efektGoster('domino-toz', 2, { x: b.dominolar.ortalar[o.i] + 10, y: b.zeminY - 40, w: 140, h: 60 }, 360), 220); if (o.i === 0) { kinoPoz('kino-sevin', 700); tepki(kino.el); } efektGoster('domino-carpma', 2, { x: b.dominolar.ortalar[o.i] - 40, y: b.zeminY - 170, w: 120, h: 120 }, 360); break;
      case 'sallan': efekt('pit', 0.5); break;
      case 'tahta-don': { const tm = tahtalar[0]; if (tm) efektGoster('m-tahta-tak', 2, { x: tm.pivot.x - 90, y: tm.pivot.y - 40, w: 180, h: 110 }, 360); }
        efekt('klank', 0.6); setTimeout(() => efekt('boing', 0.4), 260); kinoPoz('kino-saskin', 800); tepki(kino.el); kinoTek('k-tahta'); break;
      case 'davlumbaz-cek': if (davlumbazMek) { const a = davlumbazMek.agiz; efektGoster('m-davlumbaz-ruzgar', 3, { x: a.sol - 20, y: a.y - 160, w: a.sag - a.sol + 40, h: 200 }, 600); }
        efekt('vuu'); kinoPoz('kino-saskin-2', 1000); tepki(kino.el); kinoTek('k-vuu'); break;
      case 'davlumbaz-birak': efekt('pit'); kinoPoz('kino-isaret', 900); break;
      case 'teleferik-bin': for (const tl of teleferikler) efektGoster('b-teleferik-ruzgar', 2, { x: tl.ust.x - 160, y: tl.ust.y - 70, w: 160, h: 120 }, 500);
        efekt('kaykay-bin', 0.7); kinoPoz('kino-saskin-2', 1100); tepki(kino.el); kinoTek('k-teleferik'); break;
      case 'teleferik-in': efekt('takoz', 0.7); kinoPoz('kino-isaret', 900); break;
      case 'fiskiye': for (const f of fiskiyeler) efektGoster('b-fiskiye-su', 3, f.kutu, 450);
        efekt('su'); kinoPoz('kino-saskin', 900); tepki(kino.el); kinoTek('k-fiskiye'); break;
      case 'sarkac-al': efekt('tik', 0.8); setTimeout(() => efekt('tik', 0.6), 420); kinoPoz('kino-saskin', 900); tepki(kino.el); kinoTek('k-sarkac'); break;
      case 'sarkac-birak': efekt('uc', 0.7); kinoPoz('kino-isaret', 900); break;
      case 'asansor-bin': efekt('kaykay-bin', 0.6); kinoPoz('kino-saskin-2', 1100); tepki(kino.el); kinoTek('k-asansor'); break;
      case 'asansor-in': efekt('takoz', 0.7); kinoPoz('kino-isaret', 900); break;
      case 'zil': case 'can': finale(o.tur === 'can'); break;
    }
  }
  function topEzil() {
    if (AZ_HAREKET) return;
    if (!topEz) { birKez(topK.el, 'ezil', 260); return; }
    topEz.el.classList.add('acik');
    topEz.goster(0);
    setTimeout(() => topEz.goster(1), 90);
    setTimeout(() => topEz.el.classList.remove('acik'), 200);
  }
  function finale(can_: boolean) {
    efekt(can_ ? 'can' : 'zil');
    efekt('konfeti');
    finalKareler.basaSar();
    if (zilCalar) { finalKareler.el.classList.add('gizli'); zilCalar.classList.add('acik'); setTimeout(() => { finalKareler.el.classList.remove('gizli'); zilCalar.classList.remove('acik'); }, 520); }
    birKez(konfeti, 'patla', 1250);
    efektGoster('konfeti-yagmur', 4, { x: b.final.dugme.x - 300, y: 60, w: 600, h: 400 }, 1400, true);
    birKez(isik ?? undefined, 'acik', 2000);
    kinoPoz('kino-tezahurat');
    cerenPoz(can_ ? 'ceren-sevinc-2' : 'ceren-tezahurat');
    tepki(kino.el);
    tepki(ceren.el);
    sarsinti = 0.35;
    birKez(zilCalar ?? finalKareler.el, 'parla', 650);
    basariSayisi++;
    const n = kosuSayisi;
    setTimeout(() => { if (kosuSayisi === n) soyle(can_ ? 'k-can' : 'k-cinn', () => bitis(n)); }, 150);
    // Güvence: başka bir söz Kino'nun sevincini bölerse geri çağrı kaybolur; bitiş en geç 1,6 sn'de (ilk 15 dakika ölçümü:
    // bir koşuda zilden 'Sıradaki'ye 3,3 sn boş kalmıştı). bitis yalnız 'basari'dayken bir kez çalışır.
    const guvence = (t: number) => { if (konusuyor() && t < 4000) { setTimeout(() => guvence(t + 200), 200); return; } bitis(n); };
    setTimeout(() => guvence(1600), 1600);
  }
  function bitis(n: number) {
    if (kosuSayisi !== n) return;
    if (durum === 'kosu') { setTimeout(() => bitis(n), 100); return; }
    if (durum !== 'basari') return;
    durumYaz('bitti');
    ileri.hidden = false;
    el.yeniden(); // önce ödül görülsün, el sonra gelsin
    const odul = b.no !== SERBEST_NO && basariSayisi === 1;
    // Kamera, yıldız düğmeye varana kadar zilin yanında kalır (14 Aralık: hemen başa dönünce yıldız ekranın dışında doğuyor,
    // çocuk ödülünü hiç görmüyordu). Sonra kol yeniden çekilebilsin diye başa döner.
    setTimeout(() => {
      if (kosuSayisi !== n || durum !== 'bitti') return;
      kameraBasa = true;
      kok.classList.add('pk-kol-hazir');
      kinoPoz('kino-bekle-0');
      cerenPoz('ceren-bekle');
    }, odul ? 2300 : 500);
    // Bölüm sonu ödülü (yönetici 26 Kasım: ödül ve "sıradaki" tutarlı): bölümün yıldızı zilin üstünde parlar, "Sıradaki"
    // düğmesine uçar; düğme yıldızı yutup zıplar. Her ilk başarıda (ikinci hâl dahil), serbest parkurda yok.
    if (odul) yildizUcur();
    // İlk başarıda Ceren bilimi bir cümleyle söyler; sonra Oyun Odası'nda Kino sıradaki bölümü söyler ("Sırada kaykay var!"),
    // yoksa Ceren "bir daha ya da sıradaki".
    const sirada = ayar.siradakiDogrudan && !ikinci ? SIRADA[sn] : undefined;
    const sonra = () => { if (durum === 'bitti') sirayla(sirada ?? (ayar.haritaVar || sn < 6 ? 'c-sonraki' : 'c-tekrar')); };
    if (b.no === SERBEST_NO) sirayla(basariSayisi === 1 ? 'c-serbest-bitti' : 'c-tekrar');
    else if (basariSayisi === 1) sirayla(sn === 1 ? 'c-final' : (('c-bilim-' + sn) as Soz), sonra);
    ilerlemeKaydet();
  }
  /** Bölümün yıldızı: zilin üstünde belirir (patlama kareleri), "Sıradaki" düğmesine uçar. Çizimleri yoksa yok. */
  function yildizUcur() {
    if (!var_('yildiz-dolu')) return;
    const f = b.final.kutu;
    const k = { x: f.x + f.w / 2 - 70, y: f.y - 170, w: 140, h: 140 };
    // Çan kulesi ekranın tepesine dayanır, üstünde yer yok: yıldız kulenin boş alt gözünde, kırmızı düğmenin üstünde belirir.
    if (b.final.tur === 'can') k.y = f.y + f.h * 0.7 - 70;
    if (dizi('yildiz-patlama', 4).length) efektGoster('yildiz-patlama', 4, { x: k.x - 40, y: k.y - 40, w: 220, h: 220 }, 420);
    const y = ekle(resimEl('yildiz-dolu', 'pk-odul-yildiz'), k);
    efekt('pit', 0.8);
    if (AZ_HAREKET) { setTimeout(() => y.remove(), 900); return; }
    setTimeout(() => {
      const a = y.getBoundingClientRect(), h = ileri.getBoundingClientRect();
      if (!h.width) { y.remove(); return; }
      const dx = h.left + h.width / 2 - (a.left + a.width / 2), dy = h.top + h.height / 2 - (a.top + a.height / 2);
      const an = y.animate([{ translate: '0 0', scale: '1' }, { translate: dx * 0.5 + 'px ' + (dy * 0.5 - 60) + 'px', scale: '1.1', offset: 0.45 }, { translate: dx + 'px ' + dy + 'px', scale: '0.35' }], { duration: 700, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' });
      an.onfinish = () => { y.remove(); efekt('tik', 0.9); ileri.animate([{ scale: '1' }, { scale: '1.25' }, { scale: '1' }], { duration: 360, easing: 'ease-out' }); };
    }, 650);
  }
  function kacti() {
    // Bahçe: top göletine (ya da çiçek tarhına) düştüyse su sıçrar.
    if (sn >= 13 && sn <= 18 && motor.top.y > b.zeminY + 10) efektGoster('b-golet-sicrama', 3, { x: motor.top.x - 110, y: b.zeminY - 70, w: 220, h: 130 }, 600);
    durumYaz('kacti');
    kacmaSayisi++;
    deneme++;
    kinoPoz('kino-gul');
    cerenPoz('ceren-gul');
    for (const g of gorseller.values()) if (!g.yerinde) g.yuva?.classList.add('nabiz');
    const geri = () => setTimeout(() => sahneyiKur(), 400);
    // İlk kaçışta Kino güler, Ceren eksik parçayı söyler; sonrakilerde yalnız tepki ve parlayan yuva (aynı söz art arda yok).
    const eksikIlk = [...gorseller.values()].find((g) => !g.yerinde)?.bilgi.id;
    if (!eksikIlk && yay && yayAyar) kacanGuc.add(yay.guc);
    const ipucu = ipucuSozu(eksikIlk);
    if (kacmaSayisi === 1) soyle('k-hoppala', () => { soyle(ipucu); geri(); });
    else if (kacmaSayisi % 2 === 0) { efekt('pit', 0.6); geri(); }
    else soyle('k-hoppala', geri);
  }
  /** Kaçışın ipucu: eksik parçaya göre (yoksa yayın gerginliği), yoksa genel "boş yere parça koy". */
  function ipucuSozu(eksikId?: string): Soz {
    if (!eksikId && yay && yay.atislar >= 3) return 'c-yay-az';
    const ozel: Record<string, Soz> = { takoz: 'c-takoz', oluk: 'c-oluk', hortum: 'c-hortum', balon: 'c-hortum' };
    return (eksikId && ozel[eksikId]) || 'c-yeniden';
  }

  // Sonraki bölüm (bitince): uygulamanın ortak "ileri" düğmesi.
  const ileri = document.createElement('button');
  ileri.className = 'pk-nav pk-ileri';
  ileri.setAttribute('aria-label', 'Sıradaki parkur');
  ileri.innerHTML = dugmeCizimi('ileri');
  ileri.hidden = true;
  document.body.append(ileri);
  ileri.onclick = () => { sesiAc(); efekt('tik'); ayar.sonraki(); };
  function ilerlemeKaydet() {
    // Serbest parkur bölüm değil: ilerleme ve defter sayfası yazılmaz (yuvası düzenleyicide kaydedilir).
    if (b.no === SERBEST_NO) return;
    defterSayfasi();
    try {
      const k = 'minkino-parkur-v1';
      const v = JSON.parse(localStorage.getItem(k) || '{}') as { acik?: number; yildiz?: number[] };
      v.yildiz = [...new Set([...(v.yildiz ?? []), b.no])];
      if (!ikinci) v.acik = Math.max(v.acik ?? 1, Math.min(6, b.no + 1));
      localStorage.setItem(k, JSON.stringify(v));
    } catch { /* depolama yoksa ilerleme bu oturumda kalır */ }
  }

  /**
   * Deney Defteri (İngilizce oturumu, deney/src/defter/kayit.ts): bölüm bitince bir sayfa. Yıldız deney/src/dolap/yildiz.ts →
   * bolumYildizi (★ bitirdi; ★★ ilk denemede, yani top bu kurulumda hiç kaçmadan zile vardı; ★★★ ilk denemede ve gizli zil).
   * Parkurda parça sayısı yaşa göre sabit (çekmecedekiler), "az parça" bugün yok: azParca false. Gizli zil henüz yok.
   * Modüller gelmeden hiçbir şey yapılmaz.
   */
  let deneme = 0;
  function defterSayfasi() {
    const kayit = defterModulu['../defter/kayit.ts'] as { parkurSayfasi?: (v: object) => void } | undefined;
    const yildizM = dolapModulu['../dolap/yildiz.ts'] as { bolumYildizi?: (v: { ilkDeneme: boolean; azParca: boolean; gizliZil: boolean }) => number } | undefined;
    if (!kayit?.parkurSayfasi) return;
    const ilkDeneme = deneme === 0;
    const yildiz = yildizM?.bolumYildizi?.({ ilkDeneme, azParca: false, gizliZil: !!ikinci && yildizAlinan.size === ikinci.yildizlar.length }) ?? (ilkDeneme ? 2 : 1);
    const yerlesen = b.parcalar.filter((p) => eksik.has(p.id)).map((p) => p.cizim);
    try { kayit.parkurSayfasi({ bolum: b.no, yildiz, yerlesen, deneme, zil: b.final.tur }); } catch { /* defter yoksa parkur sürer */ }
    deneme = 0;
  }

  /** Kino'nun kısa ünlemi: aynı koşuda bir kez ve o an kimse konuşmuyorsa. */
  const kinoDedi = new Set<Soz>();
  function kinoTek(soz: Soz) { if (kinoDedi.has(soz) || konusuyor()) return; kinoDedi.add(soz); soyle(soz); }

  // Kino'nun bekleme döngüsü (göz kırpar), Ceren arada göz kırpar.
  const canli = window.setInterval(() => {
    if (kino.el.dataset.poz === 'kino-bekle-0') { kinoPoz('kino-bekle-1'); setTimeout(() => { if (kino.el.dataset.poz === 'kino-bekle-1') kinoPoz('kino-bekle-0'); }, 220); }
    if (ceren.el.dataset.poz === 'ceren-bekle' && var_('ceren-goz') && Math.random() < 0.4) { cerenPoz('ceren-goz'); setTimeout(() => { if (ceren.el.dataset.poz === 'ceren-goz') cerenPoz('ceren-bekle'); }, 200); }
  }, 2600);

  // ----- Çizim döngüsü -----
  let onceki = performance.now(), calisiyor = true;
  const kaykayMek = motor.mekanizma<Kaykay>('kaykay');
  const degirmenMek = motor.mekanizma<Degirmen>('degirmen');
  const muslukMek = motor.mekanizma<Musluk>('musluk');
  const korukMek = motor.mekanizma<Koruk>('koruk');
  // Mutfak: tahterevalliler oklavanın üstünde döner (çizim a0 açısında; dönme noktası oklavanın üstü), davlumbazın pervanesi
  // çalışırken döner (kareleri gelince onlar), top borunun içindeyken görünmez.
  const tahtalar = b.mekanizmalar.filter((x): x is Tahterevalli => x instanceof Tahterevalli);
  const oklavalar = new Map<string, HTMLElement>();
  // Serbest Parkur'da oklava masada yatar (düzenleyiciyle aynı: serbest-model.ts OKLAVA_DY).
  for (const tm of tahtalar) if (var_('m-tahterevalli-oklava') && gorseller.get(tm.id)) { const o = ekle(resimEl('m-tahterevalli-oklava', 'pk-oklava'), b.no === SERBEST_NO ? { ...tm.kutu, y: tm.kutu.y + OKLAVA_DY } : tm.kutu); oklavalar.set(tm.id, o); }
  for (const tm of tahtalar) { const g = gorseller.get(tm.id); if (g) g.el.style.transformOrigin = ((tm.pivot.x - tm.kutu.x) / tm.kutu.w) * 100 + '% ' + ((tm.pivot.y - tm.kutu.y) / tm.kutu.h) * 100 + '%'; }
  const davlumbazMek = b.mekanizmalar.find((x): x is Davlumbaz => x instanceof Davlumbaz);
  const pervane = davlumbazMek && gorseller.get(davlumbazMek.id) ? new Kareler(dizi('m-davlumbaz-pervane-don', 3), 'pk-poz', 'm-davlumbaz-pervane') : null;
  if (pervane && !pervane.bos) { pervane.el.style.cssText = 'left:0;top:0;width:100%;height:100%'; gorseller.get(davlumbazMek!.id)!.el.append(pervane.el); }
  // Bahçe: teleferiğin sepeti ip boyunca kayar (parçanın çizimi ipin üst ucunda); fıskiye fışkırırken parlar (kareleri gelince onlar).
  const teleferikler = b.mekanizmalar.filter((x): x is Teleferik => x instanceof Teleferik);
  const fiskiyeler = b.mekanizmalar.filter((x): x is Fiskiye => x instanceof Fiskiye);
  // Çatı Katı: sarkaç mil çevresinde döner (çizim aşağı sarkar hâlde, açı 0), asansör sepeti dikey kayar.
  const sarkaclar = b.mekanizmalar.filter((x): x is Sarkac => x instanceof Sarkac);
  const asansorler = b.mekanizmalar.filter((x): x is Asansor => x instanceof Asansor);
  for (const s of sarkaclar) { const g = gorseller.get(s.id); if (g) g.el.style.transformOrigin = ((s.mil.x - s.kutu.x) / s.kutu.w) * 100 + '% ' + ((s.mil.y - s.kutu.y) / s.kutu.h) * 100 + '%'; }
  // Gizli yıldızlar (ikinci hâl): topun yolunda parlar; top yanından geçince patlar, "pıt". Hepsi alınırsa bölüm ★★★.
  const yildizAlinan = new Set<number>();
  const yildizlar = (ikinci?.yildizlar ?? []).map((y) => ekle(resimEl('yildiz-dolu', 'pk-gizli-yildiz'), { x: y.x - 48, y: y.y - 48, w: 96, h: 96 }));
  function yildizlariKur() { yildizAlinan.clear(); for (const el of yildizlar) el.classList.remove('pk-gizli'); }
  function yildizAl(i: number) {
    yildizAlinan.add(i);
    const y = ikinci!.yildizlar[i];
    yildizlar[i].classList.add('pk-gizli');
    efektGoster('yildiz-patlama', 4, { x: y.x - 110, y: y.y - 110, w: 220, h: 220 }, 420);
    efekt('pit');
    if (yildizAlinan.size === ikinci!.yildizlar.length) { efekt('konfeti', 0.7); kinoPoz('kino-alkis', 800); }
  }
  function ciz() {
    if (!calisiyor) return;
    const simdi = performance.now();
    const dt = Math.min(0.05, (simdi - onceki) / 1000);
    onceki = simdi;
    if (durum === 'kosu') {
      // Kısa masada normal hızla takoz 0,2 sn'de geçiliyor. Top ve kaykay aynı anda yavaşlar.
      let hizCarpani = 1;
      if (oyunOdasiKaykay && kaykayMek?.durum === 'gidiyor' && sn === 2) {
        hizCarpani = motor.yerlesik.has(kaykayMek.takoz.id) ? 0.25 : 0.5;
      } else if (oyunOdasiKaykay && kaykayMek?.durum === 'dustu') {
        hizCarpani = 0.74;
      }
      motor.adim(dt * hizCarpani);
      for (const o of motor.olaylar.splice(0)) olay(o);
      const t = motor.top;
      if (ikinci) for (const i of yildizYakala(t, ikinci.yildizlar, yildizAlinan)) yildizAl(i);
      const hiz = t.temas && t.mod === 'serbest' ? Math.hypot(t.vx, t.vy) : 0;
      dongu('tikir', Math.min(1, hiz / 600) * 1.15, 0.85 + 0.6 * Math.min(1, hiz / 700));
      if (motor.sonuc === 'kacti') { donguleriKapat(); kacti(); }
      if (motor.sonuc === 'basari') { donguleriKapat(); durumYaz('basari'); }
    }
    const t = motor.top;
    // Kamera: kurarken başta (mega zincirde tutulan parçanın yuvasında), koşuda topu izler, sevinçte finalde.
    let hedef = kameraHedefX;
    if (durum === 'kosu' || durum === 'kacti') hedef = topDuragi(t.x); else sayfa = -1;
    if ((motor.finalCaldi || durum === 'basari' || durum === 'bitti') && !kameraBasa) hedef = finalDuragi();
    if (kameraBasa || durum === 'donus') hedef = 0;
    hedef = Math.max(0, Math.min(W - kamera.gw, hedef));
    kamera.hedefX = hedef;
    // Sayfa değişimi akıcı ama kuyruğu kısa: hedefe 3 px kalınca oturur (yavaş yaklaşırken kenarda ince parça ucu görünmesin).
    kamera.x += (hedef - kamera.x) * (1 - Math.exp(-dt * 4.5));
    if (Math.abs(hedef - kamera.x) < 3) kamera.x = hedef;
    kameraUygula(dt);
    karakterleriYerlestir();
    // Top: dönme kareleri varsa desen döner (parlak nokta yerinde), yoksa resim döner.
    const tx = ((t.x - b.topBasi.x) / W) * kok.clientWidth, ty = ((t.y - b.topBasi.y) / H) * kok.clientHeight;
    if (topK.bos) topK.el.style.transform = 'translate(' + tx + 'px,' + ty + 'px) rotate(' + t.aci + 'rad) scale(' + t.olcek + ')';
    else { topK.el.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + t.olcek + ')'; topK.goster(Math.floor((((t.aci % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (Math.PI / 3))); }
    topK.el.classList.toggle('huni-icinde', t.mod === 'tasiniyor' && t.sahip === 'huni');
    if (hizCizgisi) {
      const v = Math.hypot(t.vx, t.vy), hizli = durum === 'kosu' && t.mod === 'serbest' && v > 650;
      hizCizgisi.classList.toggle('acik', hizli);
      if (hizli) { yer({ x: t.x - 200, y: t.y - 30, w: 200, h: 60 }, hizCizgisi); hizCizgisi.style.rotate = Math.atan2(t.vy, t.vx) + 'rad'; }
    }
    motor.dominolar.ds.forEach((d, i) => { dominoEl[i].style.transform = 'rotate(' + d.aci + 'rad)'; });
    // Mekanizmaların görüntüsü.
    for (const tm of tahtalar) { const g = gorseller.get(tm.id); if (g) { g.el.style.rotate = (tm.aci - tm.a0) + 'rad'; oklavalar.get(tm.id)?.classList.toggle('pk-gizli', g.el.classList.contains('pk-gizli')); } }
    for (const s of sarkaclar) { const g = gorseller.get(s.id); if (g) g.el.style.rotate = -s.gorunum().aci! + 'rad'; }
    for (const a of asansorler) { const g = gorseller.get(a.id); if (g) g.el.style.translate = '0px ' + ((a.gorunum().dy ?? 0) / H) * kok.clientHeight + 'px'; }
    for (const tl of teleferikler) { const g = gorseller.get(tl.id); if (g) { const k = tl.kayma; g.el.style.translate = (k.x / W) * kok.clientWidth + 'px ' + (k.y / H) * kok.clientHeight + 'px'; } }
    for (const f of fiskiyeler) gorseller.get(f.id)?.el.classList.toggle('pk-fiskiriyor', f.fiskiriyor > 0.05);
    if (davlumbazMek) {
      const g = gorseller.get(davlumbazMek.id);
      g?.el.classList.toggle('pk-calisiyor', davlumbazMek.calisiyor);
      if (pervane && !pervane.bos && davlumbazMek.calisiyor) pervane.goster(Math.floor(davlumbazMek.donus * 2) % 3);
      topK.el.classList.toggle('pk-boruda', t.mod === 'tasiniyor' && t.sahip === davlumbazMek.id && t.y < davlumbazMek.agiz.y - 20);
    }
    if (kaykayMek) {
      const g = gorseller.get('kaykay')!;
      const px = (kaykayMek.x / W) * kok.clientWidth, py = (kaykayMek.dusus.y / H) * kok.clientHeight;
      const ozel = kaykayMek.durum === 'durdu' && kaykayDur ? 'dur' : kaykayMek.durum === 'dustu' && kaykayDus && !kaykayDus.bos ? 'dus' : '';
      // Düşüşte açı çizimde var. Yalnız tepsi, paten ve el arabası motorun açısıyla döner.
      const aci = ozel === 'dus' ? 0 : kaykayMek.dusus.aci;
      g.el.style.transform = 'translate(' + px + 'px,' + py + 'px) rotate(' + aci + 'rad)';
      if (kaykayMek.durum === 'gidiyor') {
        if (oyunOdasiKaykay) g.kareler?.ilerle(dt, 15, sn !== 2);
        else g.kareler?.ilerle(dt, 4 + kaykayMek.v / 60);
        dongu('kaykay', 0.6, 0.8 + kaykayMek.v / 900);
      } else dongu('kaykay', 0);
      g.el.dataset.kaykay = ozel;
      kaykayDur?.classList.toggle('acik', ozel === 'dur');
      kaykayDus?.el.classList.toggle('acik', ozel === 'dus');
      if (ozel === 'dus') kaykayDus!.ilerle(dt, 15, false);
    }
    if (yay && gorseller.get('yay')) {
      const g = gorseller.get('yay')!;
      if (g.kareler && !g.kareler.bos) g.kareler.goster(Math.round(yay.bas * 3));
      else g.el.style.transform = 'scaleY(' + (1 - 0.18 * yay.bas) + ')';
    }
    if (degirmenMek && cark) {
      cark.el.style.rotate = degirmenMek.aci + 'rad';
      const akiyor = !!muslukMek!.acik && muslukMek!.t >= 0.3 && motor.yerlesik.has('oluk');
      suAkis?.classList.toggle('acik', !!muslukMek!.acik && muslukMek!.t > 0.15);
      suSicrama?.classList.toggle('acik', akiyor);
      suTasma?.classList.toggle('acik', !!muslukMek!.acik && !motor.yerlesik.has('oluk') && muslukMek!.t > 0.3);
      if (suAkis) yuzde({ ...suKutu, h: motor.yerlesik.has('oluk') ? suKutu.h : 435 }, suAkis, W, H);
      dongu('su', muslukMek!.acik ? 0.5 : 0);
      muslukKareler?.goster(muslukMek!.acik ? 1 : 0);
    }
    if (korukMek && balonSis) {
      gorseller.get('koruk')?.kareler?.goster(korukMek.basildi ? 2 : 0);
      const s = korukMek.sisme;
      balonSis.el.classList.toggle('acik', s > 0);
      gorseller.get('balon')?.el.classList.toggle('sisiyor', s > 0);
      if (balonSis.bos) balonSis.el.style.transform = 'scale(' + (0.35 + 0.65 * s) + ')';
      // Son çizim, balon-it devreye girmeden önce dominoya ulaşır.
      else balonSis.goster(Math.min(9, Math.floor(10 * s / korukMek.itmeEsigi)));
      if (havaKacti?.el.classList.contains('acik')) havaKacti.ilerle(dt, 12, false);
    }
    sarsinti = Math.max(0, sarsinti - dt);
    if (denetim) denetimCiz(denetim);
    requestAnimationFrame(ciz);
  }

  // Çizimsiz denetim görünümü (yalnız test kipi): fiziğin çizgileri.
  let denetim: CanvasRenderingContext2D | null = null;
  if (!hazir && ayar.test) {
    const c = document.createElement('canvas');
    c.className = 'pk-denetim';
    c.width = W;
    c.height = H;
    kok.append(c);
    denetim = c.getContext('2d');
  }
  function denetimCiz(c: CanvasRenderingContext2D) {
    c.clearRect(0, 0, W, H);
    c.lineWidth = 4;
    const cizgi = (a: { x: number; y: number }, b_: { x: number; y: number }) => { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b_.x, b_.y); c.stroke(); };
    c.strokeStyle = '#6b4a2b';
    for (const [a, b_] of [...b.sabit, ...b.masalar]) cizgi(a, b_);
    c.strokeStyle = '#2b6cb0';
    for (const m of b.mekanizmalar) if (motor.yerlesik.has(m.id)) for (const [a, b_] of m.yuzeyler({ top: motor.top, olay() {}, dominolar: motor.dominolar, var: (id) => motor.yerlesik.has(id) })) cizgi(a, b_);
    if (degirmenMek) { c.strokeStyle = '#3a8ee8'; c.beginPath(); c.arc(degirmenMek.merkez.x, degirmenMek.merkez.y, degirmenMek.yaricap, 0, Math.PI * 2); c.stroke(); for (let k = 0; k < degirmenMek.kovaSayisi; k++) { const p = degirmenMek.kovaYeri(k); c.strokeRect(p.x - 20, p.y - 14, 40, 28); } }
    if (korukMek && korukMek.sisme > 0) { c.strokeStyle = '#e23a7a'; c.beginPath(); c.arc(balonOrta.x, balonOrta.y, 75 * korukMek.sisme, 0, Math.PI * 2); c.stroke(); }
    const t = motor.top;
    c.fillStyle = '#d33';
    c.beginPath(); c.arc(t.x, t.y, R * t.olcek, 0, Math.PI * 2); c.fill();
  }

  kok.addEventListener('pointerdown', (e) => {
    if (e.target !== kok && !(e.target as Element).classList.contains('pk-fon-yari')) return;
    const r = kok.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    efekt('pit', 0.5);
    efektGoster('kalp-parilti', 2, { x: x - 60, y: y - 60, w: 120, h: 120 }, 420);
  });

  /**
   * Bölümün yeni parçası (bağımsız denetim 3. tur: Parkur 2 açılışta Parkur 1'in aynısı gibi görünüyordu): çekmecedeki bölmesi
   * parlar ve zıplar, masadaki yuvası güçlü ışır; iPad'de (dünya ekrandan geniş) kamera Ceren tanıtırken yuvaya kayar, sonra başa
   * döner. 6 sn sonra (ya da parça konunca) vurgu söner.
   */
  function yeniParcayiGoster() {
    const id = eksik.has(b.yeni) && gorseller.has(b.yeni) ? b.yeni : [...eksik].pop();
    const g = id ? gorseller.get(id) : undefined;
    if (!id || !g) return;
    const bolme = bolmeler.get(id);
    bolme?.classList.add('pk-yeni');
    g.yuva?.classList.add('pk-yeni-yuva');
    setTimeout(() => { bolme?.classList.remove('pk-yeni'); g.yuva?.classList.remove('pk-yeni-yuva'); }, 6000);
    // Kamera kayması: çocuğun ilk dokunuşunda hemen başa döner (kol hep elinin altında). Test kipinde yok (betikli kol çekişi
    // kaymanın ortasına düşmesin).
    if (W > kamera.gw + 2 && !AZ_HAREKET && !ayar.test) {
      let dondu = false;
      const don = () => { if (dondu) return; dondu = true; if (durum === 'kur') kameraHedefX = 0; };
      kameraHedefX = yuvaDuragi(g.bilgi.kutu);
      kok.addEventListener('pointerdown', don, { once: true, capture: true });
      setTimeout(don, 2200);
    }
  }

  // ----- Başlangıç -----
  let basladi = false;
  async function basla() {
    if (basladi) return;
    basladi = true;
    sesiAc();
    // Hepsi yerindeyse (serbest parkur) çekmece açılmaz, kol hemen hazır.
    if (hepsiYerinde()) kok.classList.add('pk-kol-hazir');
    else {
      for (const g of gorseller.values()) if (!g.yerinde) g.yuva?.classList.add('nabiz');
      cekmeceAc();
    }
    davet();
    if (!ikinci && b.no !== SERBEST_NO && b.no > 1) yeniParcayiGoster();
    await sesleriYukle();
    if (b.no === SERBEST_NO) soyle('c-kol');
    else if (ikinci) ikinciIpucu(ikinci.taban);
    else if (b.no === 1) soyle('k-bos', () => soyle(eksik.size > 1 ? 'c-giris-iki' : 'c-giris-bir'));
    else soyle(('c-b' + b.no) as Soz);
  }
  requestAnimationFrame(ciz);
  if (AZ_HAREKET) kok.classList.add('az-hareket');

  function kapat() {
    calisiyor = false;
    el.kapat();
    clearInterval(canli);
    removeEventListener('resize', kameraOlc);
    clearTimeout(odaKonum.sayac);
    removeEventListener('scroll', kaymaSifirla);
    kok.removeEventListener('scroll', kaymaSifirla);
    kok.parentElement?.removeEventListener('scroll', kaymaSifirla);
    donguleriKapat();
    cekmece.remove();
    ileri.remove();
    sozuUnut();
  }
  return {
    motor, kapat, basla, kolCek,
    durum: () => durum,
    yerlestir: (id: string) => { if (gorseller.get(id) && !gorseller.get(id)!.yerinde) { gorseller.get(id)!.el.classList.remove('pk-gizli'); yerinePut(id); } },
    tekrarDinle: () => {
      sozuUnut();
      if (durum === 'bitti') soyle('c-tekrar');
      else if (hepsiYerinde()) soyle('c-kol');
      else if (b.no === SERBEST_NO) soyle('c-kol');
      else if (ikinci) ikinciIpucu(ikinci.taban);
      else if (b.no === 1) soyle(eksik.size > 1 ? 'c-giris-iki' : 'c-giris-bir');
      else soyle(('c-b' + b.no) as Soz);
    },
    hazir,
  };
}

export type Sahne = ReturnType<typeof sahneKur>;
