// Harf Kurabiyesi, "Ne yazarsan Zıpzıp o olur" (Barış, 31 Aralık 2026: "sağdaki oyunları geliştir").
// Çocuk hamurdan eksik harfi yapar, sözcüğü fırında pişirir, Zıpzıp'a yedirir. Zıpzıp yediği sözcüğe dönüşür; dönüşen
// Zıpzıp'ı çocuk kullanır: mum ışık taşır, kuş uçar, muz kayar, fil hortumunu uzatır, zil çalar, pil zıplar. Sahnedeki dert
// (karanlık, raftaki top, kaçan balon, sönük fener, sıkılan Duru) bununla çözülür. İşe yaramayan sözcük de tam oynar.
// Bölümler ve kurallar harf-firini-bolum.ts'te. Tasarım: ekip/uygulama/siparis-3112/turkce-oyun/1-TASARIM.md.
// Sahne 1672 × 941, her şey yüzdeyle yerleşir.
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { bosBekleyici, type Ipucu } from './bos-bekle';
import { An, azHareket, isikSac, kabaGore } from './canlanma';
import { sahneEfekti } from './canli-sahne';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import {
  bolumBitti, bolumBul, BOS_DIZI, CIG_EFEKTI, dizAl, dizKoy, DIZ_SESI, DERTLER, DONUSUMLER, gordu, harfKoy, harfSesi, HICKIRIK, ilkDizilis,
  KAYIT_ADI, kayitOku, kayitYaz, parlayanDizi, parlayanHarf, pisme, pismeSuresi, tamMi, TEKRAR_SESI, topSesi, verilenToplar, yedir as yedirKurali,
  type Dert, type Harf, type Pisme, type Seviye, type Sonuc, type Sozcuk, type Tepsi,
} from './harf-firini-bolum';
import { nokta } from './ipucu-eli';
import { dersSesSeviyesi, medyaSeviyesiniUygula } from './oyun-sesi';
import { surukleBirak } from './surukle-birak';
import { kalemYollari } from './yollar';
import './harf-firini.css';

type Oku = (id: string, sonra?: () => void) => void;
const cizimler = import.meta.glob<string>([
  '../../assets/alfabe/kurabiye/{firin,perde,alev,kanat,hortum,zipzip-*}.webp', '../../assets/hazirlik/meyve-tabagi/zipzip-*.webp',
  '../../assets/matematik/kurabiye/babaanne-mutfagi.webp', '../../assets/sef/bahce-ekmegi/{hamur-yumak,sicak}.webp',
  '../../assets/sef/kurabiye/firin-tepsisi.webp', '../../assets/etkinlik/kumiz/zipzip-kum.webp', '../../assets/alfabe/oda/{lamba,top,balon,fener}.webp',
  '../../assets/etkinlik/mama/duru-{bekler,sasir}.webp', '../../assets/etkinlik/cop/duru-gul.webp',
  '../../assets/alfabe/kesfet-efekt/pof-*.webp', '../../assets/ortak/dugme/{ileri,yeniden-dinle}.webp',
], { eager: true, query: '?url', import: 'default' });
const R = (yol: string) => cizimler['../../assets/' + yol + '.webp'];
const sesler = import.meta.glob<string>([
  '../../assets/hazirlik/meyve-tabagi/ses/{cigne,yut}.mp3', '../../assets/sef/ses/zil.mp3', '../../assets/doktor/vaka/ses/z-kikir.mp3',
  '../../assets/doktor/klinik/ses/kl-hik.mp3', '../../assets/doktor/zipzip-diz/ses/zk-topum.mp3', '../../assets/ingilizce/ses/efekt/elephant.mp3',
], { eager: true, query: '?url', import: 'default' });
const cizimVar = (yol: string) => !!R(yol);
export const harfFiriniHazir = () => ['alfabe/kurabiye/firin', 'alfabe/kurabiye/perde', 'alfabe/kurabiye/alev', 'alfabe/kurabiye/zipzip-mum'].every(cizimVar);

const G = 1672, Y = 941;
/** Zıpzıp'ın pozları: çizim, sahnedeki eni, yüz ortasının çizimdeki payı, üst kenarın yeri. */
type Poz = { yol: string; en: number; boy: number; orta: number; ust: number };
/** Kıyafetli pozda yanakların arası ve sahnedeki yeri. */
type Kiyafetli = Poz & { ara: number; yanakY: number };
const POZ: Record<string, Poz> = {};
for (const p of ['bekle', 'ac', 'cigne-0', 'cigne-1', 'sasir', 'hik', 'gul-0', 'gul-1', 'kirp']) POZ[p] = { yol: 'hazirlik/meyve-tabagi/zipzip-' + p, en: 378, boy: 432, orta: .47, ust: 62 };
/** Kıyafetlerin çizimdeki eni, boyu, yanakların ortası (x, y) ve arası: baş her kıyafette aynı ölçüye gelir. */
const KIYAFET: Record<Sozcuk, [yol: string, en: number, boy: number, x: number, y: number, ara: number]> = {
  MUM: ['alfabe/kurabiye/zipzip-mum', 787, 800, 392, 441, 307], KUM: ['etkinlik/kumiz/zipzip-kum', 875, 1262, 446, 440, 386],
  KUŞ: ['alfabe/kurabiye/zipzip-kus', 578, 900, 288, 445, 312], MUZ: ['alfabe/kurabiye/zipzip-muz', 790, 800, 394, 440, 307],
  FİL: ['alfabe/kurabiye/zipzip-fil', 890, 800, 444, 445, 311], ZİL: ['alfabe/kurabiye/zipzip-zil', 780, 900, 389, 435, 304],
  PİL: ['alfabe/kurabiye/zipzip-pil', 792, 800, 395, 441, 309],
};
// Muz, pil ve fil belden kesiktir ve hep masanın arkasında oynar: kıyafet görünsün diye biraz büyük ve yukarıda dururlar.
const YUKSEK = ['MUZ', 'PİL', 'FİL'];
for (const [soz, [yol, en, boy, x, y, ara]] of Object.entries(KIYAFET)) {
  const buyuk = YUKSEK.includes(soz), genis = buyuk ? 187 : 167, yanakY = buyuk ? 284 : 320, o = genis / ara;
  POZ[soz] = { yol, en: en * o, boy: boy * o, orta: x / en, ust: yanakY - y * o, ara: genis, yanakY } as Kiyafetli;
}
/** Dönüşüm anı: Zıpzıp kameranın önüne çıkar. Bu boyda kıyafetin kesik altı ekranın dışında kalır. */
const ONDE = { x: 836, y: 616, ara: 368 };
const DURU: Record<string, Omit<Poz, 'boy'>> = {
  bekler: { yol: 'etkinlik/mama/duru-bekler', en: 329, orta: .579, ust: 100 }, sasir: { yol: 'etkinlik/mama/duru-sasir', en: 358, orta: .536, ust: 100 },
  gul: { yol: 'etkinlik/cop/duru-gul', en: 434, orta: .58, ust: 100 },
};
const TEPSI = { x: 770, y: 690, en: 470 }, BUYUK = { x: 780, y: 500, en: 1420 }, KENAR = { x: 390, y: 728, en: 300 };
const TOP_YERI = [[1160, 700], [1345, 700], [1520, 700]], FIRIN = { x: 310, y: 452, en: 372 }, SECIM_X = [560, 905, 1250];
// Eşyanın iki yeri: lamba rafta ya da tezgâhta, top rafın bir ucunda, balon tavanda, fener masanın bir yanında, Zıpzıp öbür yanda. Raf üstü y=137, tezgâh y=313.
const LAMBA = [{ x: 750, y: 82 }, { x: 1545, y: 330 }], TOP = [{ x: 660, y: 82 }, { x: 860, y: 82 }], BALON = [{ x: 480, y: 132 }, { x: 1395, y: 132 }], FENER = [{ x: 1400, y: 528 }, { x: 1120, y: 508 }];
const TOP_MASADA = { x: 1400, y: 528 }, DURU_X = 1430, BALON_IP = { x: 18, y: 97 };
/** Hortumun boyu ve en çok uzaması; kalan yolu Zıpzıp yürür. */
const HORTUM = 230, UZAMA = 1.4;

const yer = (e: HTMLElement, x: number, y: number, en?: number) => {
  e.style.left = x / G * 100 + '%'; e.style.top = y / Y * 100 + '%';
  if (en !== undefined) e.style.width = en / G * 100 + '%';
};
const sinirla = (a: number, x: number, b: number) => Math.max(a, Math.min(b, x));
/** Hamurdan İ: kalın çizgide nokta gövdeye yapışmasın diye nokta yukarıda ayrı durur. */
const hamurYollari = (h: string) => h === 'İ' ? ['M50 31L50 100', 'M50 4L50.1 4'] : kalemYollari(h) ?? [];
const harfSvg = (h: string, sinif = '') => '<svg class="zf-harf ' + sinif + '" viewBox="0 8 100 106" aria-hidden="true">' +
  ['zf-hat', 'zf-ic', 'zf-parlak'].map(k => hamurYollari(h).map(d => '<path class="' + k + '" d="' + d + '"/>').join('')).join('') + '</svg>';
const resim = (yol: string, sinif: string) => '<img class="' + sinif + '" src="' + R(yol) + '" alt="" draggable="false">';


export function harfFiriniKur(alan: HTMLElement, oku: Oku, zor: boolean, bolumNo?: number): () => void {
  const an = new An(), seviye: Seviye = zor ? 'zor' : 'kolay';
  let kapali = false, kayit = kayitOku(dersKaydiniOku(KAYIT_ADI));
  const sira = bolumBul(seviye, bolumNo ?? kayit.bolum, cizimVar) ?? bolumBul(seviye, 0)!;
  // Mum da gezen bölümde balon hep pencerenin üstündedir: alev balona değmesin.
  const { bolum } = sira, lamba = LAMBA[sira.yer], topYeri = TOP[sira.yer], balonYeri = BALON[bolum.duzen === 'zincir' ? 0 : sira.yer], fenerYeri = FENER[sira.yer];
  const dertler = new Set<Dert>(bolum.tepsiler.map(t => t.dert)), duruVar = dertler.has('duru'), isiksiz = dertler.has('karanlik') || dertler.has('fener');
  const EV = duruVar ? 930 : dertler.has('fener') ? (sira.yer ? 720 : 800) : 1090, YEM = { x: Math.max(700, EV - 185), y: 560, en: 330 }, SAG = duruVar ? 1040 : 1480;

  const kok = document.createElement('section');
  kok.className = 'zf-oyun'; kok.setAttribute('aria-label', 'Harf Kurabiyesi');
  kok.innerHTML = '<div class="zf-sahne" data-evre="giris" data-bolum="' + seviye + '-' + sira.no + '">' + resim('matematik/kurabiye/babaanne-mutfagi', 'zf-fon') + (isiksiz ? resim('alfabe/kurabiye/perde', 'zf-perde') : '') +
    (dertler.has('karanlik') ? '<button type="button" class="zf-lamba" aria-label="Lamba" disabled>' + resim('alfabe/oda/lamba', '') + '</button>' : '') +
    (duruVar ? '<span class="zf-duru"><img alt="" draggable="false"></span>' : '') +
    (dertler.has('balon') ? '<span class="zf-esya zf-balon">' + resim('alfabe/oda/balon', '') + '</span>' : '') +
    '<button type="button" class="zf-zipzip" aria-label="Zıpzıp"><span class="zf-govde">' + resim('alfabe/kurabiye/kanat', 'zf-kanat zf-kanat-sol') + resim('alfabe/kurabiye/kanat', 'zf-kanat zf-kanat-sag') +
    '<img class="zf-poz" alt="" draggable="false">' + resim('alfabe/kurabiye/alev', 'zf-alev') + resim('alfabe/kurabiye/hortum', 'zf-hortum') + '</span></button>' +
    (dertler.has('top') ? '<span class="zf-esya zf-topu">' + resim('alfabe/oda/top', '') + '</span>' : '') +
    resim('matematik/kurabiye/babaanne-mutfagi', 'zf-fon zf-masa') +
    (dertler.has('fener') ? '<span class="zf-esya zf-fener">' + resim('alfabe/oda/fener', '') + '</span>' : '') +
    '<button type="button" class="zf-firin" aria-label="Fırın">' + resim('alfabe/kurabiye/firin', '') + '<span class="zf-pisen"></span></button>' +
    '<div class="zf-karanlik"></div>' +
    '<button type="button" class="zf-tepsi" aria-label="Tepsi">' + resim('sef/kurabiye/firin-tepsisi', '') + '<span class="zf-gozler"></span></button>' +
    '<button type="button" class="zf-dinle at-ses" aria-label="Yeniden dinle"><img src="' + R('ortak/dugme/yeniden-dinle') + '" alt="" draggable="false"></button>' +
    '<p class="zf-durum" role="status"></p></div>';
  alan.replaceChildren(kok);
  const s = <T extends HTMLElement>(sec: string) => kok.querySelector<T>(sec)!;
  const sahne = s('.zf-sahne'), zipzip = s<HTMLButtonElement>('.zf-zipzip'), govde = s('.zf-govde'), pozResmi = s<HTMLImageElement>('.zf-poz'), alev = s('.zf-alev'), hortum = s('.zf-hortum');
  const kanatlar = [s('.zf-kanat-sol'), s('.zf-kanat-sag')];
  const tepsi = s<HTMLButtonElement>('.zf-tepsi'), gozler = s('.zf-gozler'), firin = s<HTMLButtonElement>('.zf-firin'), pisen = s('.zf-pisen');
  const karanlik = s('.zf-karanlik'), durum = s('.zf-durum'), dinle = s<HTMLButtonElement>('.zf-dinle');
  const lambaEl = kok.querySelector<HTMLButtonElement>('.zf-lamba'), topEl = kok.querySelector<HTMLElement>('.zf-topu'), balonEl = kok.querySelector<HTMLElement>('.zf-balon'), fenerEl = kok.querySelector<HTMLElement>('.zf-fener'), duruEl = kok.querySelector<HTMLElement>('.zf-duru');
  if (isiksiz) yer(s('.zf-perde'), 270, 172, 566);
  if (lambaEl) yer(lambaEl, lamba.x, lamba.y, 128);
  if (fenerEl) yer(fenerEl, fenerYeri.x, fenerYeri.y, 200);
  yer(firin, FIRIN.x, FIRIN.y, FIRIN.en); yer(tepsi, TEPSI.x, TEPSI.y, TEPSI.en);
  const evre = (e: string) => { sahne.dataset.evre = e; };
  const evrede = (e: string) => !kapali && sahne.dataset.evre === e;
  const sakin = () => azHareket();

  // ---- Zıpzıp: poz, yer (zx yüzünün ortası, zy pozun yerinden kayma), boy
  let zx = EV, zy = 0, olcek = 1, poz = '';
  const pozu = () => POZ[poz];
  const yerles = () => yer(zipzip, zx, pozu().ust + zy, pozu().en);
  function pozla(ad: string) {
    if (poz !== ad) { poz = ad; pozResmi.src = R(POZ[ad].yol); zipzip.dataset.poz = ad; }
    zipzip.style.setProperty('--orta', -pozu().orta * 100 + '%'); yerles();
  }
  pozla('bekle');
  // Bu bölümde çıkabilecek pozlar önceden çözülür: ilk gösterimde takılma olmasın.
  const onceden = [...Object.values(POZ).map(p => p.yol), ...(duruVar ? Object.values(DURU).map(d => d.yol) : []), 'alfabe/kesfet-efekt/pof-0', 'alfabe/kesfet-efekt/pof-1', 'ortak/dugme/ileri'];
  void Promise.all(onceden.map(y => { const r = new Image(); r.src = R(y); return r.decode().catch(() => {}); }));

  /** Kare kare ilerleyen kısa hareket; ekran kapanınca durur. */
  function gecis(ms: number, adim: (o: number) => void, son?: () => void, sursun: () => boolean = () => true) {
    const t0 = performance.now();
    const k = () => { if (kapali || !sursun()) return; const o = Math.min(1, (performance.now() - t0) / ms); adim(o); if (o < 1) requestAnimationFrame(k); else son?.(); };
    k();
  }
  const yumusak = (o: number) => o < .5 ? 2 * o * o : 1 - (2 - 2 * o) ** 2 / 2;
  let yurume = 0;
  /** Zıpzıp'ı götürür; tepe verilirse zıplayarak gider. Yeni yürüyüş öncekini bitirir. */
  function git(x: number, y: number, ms: number, tepe = 0, son?: () => void) {
    const n = ++yurume, x0 = zx, y0 = zy;
    gecis(ms, o => { zx = x0 + (x - x0) * yumusak(o); zy = y0 + (y - y0) * yumusak(o) - tepe * 4 * o * (1 - o); yerles(); }, son, () => n === yurume);
  }
  const hopla = (e: Element, boy = 14, sure = 360) => sakin() ? undefined : an.hareket(e, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(0) scale(1.04,.95)', offset: .15 }, { transform: 'translateY(-' + boy + '%) scale(.98,1.03)', offset: .5 }, { transform: 'translateY(0) scale(1.05,.94)', offset: .8 }, { transform: 'none' }], { duration: sure, easing: 'ease-out' });
  // Kesik alt kenar masanın üstüne çıkmasın: günlük pozlar az zıplar.
  const zipla = (boy = 5.5, sure = 420) => hopla(govde, Math.min(boy, 5.5), sure);
  const salla = (aci = 6) => { if (!sakin()) an.hareket(govde, [0, -aci, aci, -aci * .8, aci * .8, -aci * .35, 0].map(d => ({ transform: 'rotate(' + d + 'deg)' })), { duration: 420 }); };
  const odaTitre = (guc = 5) => { if (!sakin()) an.hareket(sahne, [0, -guc, guc, -guc * .7, guc * .7, 0].map(d => ({ translate: d + 'px 0' })), { duration: 320 }); };

  // ---- Duru
  let duruPoz = '';
  function duru(ad: 'bekler' | 'sasir' | 'gul') {
    if (!duruEl || duruPoz === ad) return;
    duruPoz = ad; const d = DURU[ad]; (duruEl.firstElementChild as HTMLImageElement).src = R(d.yol); duruEl.dataset.poz = ad;
    yer(duruEl, DURU_X, d.ust, d.en); duruEl.style.translate = -d.orta * 100 + '% 0';
  }
  duru('bekler');
  const duruHopla = (boy = 4) => { if (duruEl) hopla(duruEl.firstElementChild!, boy, 420); };

  // ---- Eşyalar: top ve balon
  type Esya = { el: HTMLElement | null; x: number; y: number; en: number; aci: number };
  const top: Esya = { el: topEl, ...topYeri, en: 130, aci: 0 }, balon: Esya = { el: balonEl, ...balonYeri, en: 230, aci: 0 };
  const koy = (e: Esya) => { if (e.el) { yer(e.el, e.x, e.y, e.en); e.el.style.rotate = e.aci + 'deg'; } };
  koy(top); koy(balon);
  function ucur(e: Esya, h: { x: number; y: number }, tepe: number, ms: number, son?: () => void, tur = 0) {
    const x0 = e.x, y0 = e.y, a0 = e.aci;
    gecis(ms, o => { e.x = x0 + (h.x - x0) * o; e.y = y0 + (h.y - y0) * o * o - tepe * 4 * o * (1 - o); e.aci = a0 + tur * o; koy(e); }, () => { e.aci %= 360; son?.(); });
  }
  /** Top masaya düşer, iki kez sekip durur. */
  function topMasaya(son?: () => void) {
    if (!topEl) { son?.(); return; }
    topEl.classList.add('zf-onde');
    ucur(top, TOP_MASADA, 70, 460, () => { sahneEfekti('gum', .7); ucur(top, TOP_MASADA, 58, 330, () => { sahneEfekti('gum', .3); ucur(top, TOP_MASADA, 20, 220, son); }); }, 300);
  }
  let balonBagli = 0;

  // ---- Işık ve sürekli hareketler. Karanlık katmanında bir delik: fırın masayı aydınlatır, mum olunca delik alevle gezer.
  const isik = { x: 880, y: 640, r: 470, k: 0 }, hedefIsik = { x: 880, y: 640, r: 470, k: .82 };
  let karanlikMi = false, hiz = 0, kare = 0, alevEgim = 0, alevItme = 0, ucuyor = false, faz = 0, sonKare = performance.now();
  /** Hortumun ucunun gitmek istediği yer (sahne birimi); yoksa kendi hâlinde sallanır. */
  let hortumHedef: { x: number; y: number } | undefined;
  const hortumUc = { aci: 0, boy: 1, x: 0, y: 0 }, burun = () => ({ x: zx, y: pozu().ust + zy + pozu().boy * .533 });
  const isikYeri = (x: number, y: number, r: number, k = .82) => Object.assign(hedefIsik, { x, y, r, k });
  const masaIsigi = () => dertler.has('fener') ? isikYeri(1010, 560, 690, .78) : isikYeri(zor ? 1000 : 940, 620, zor ? 640 : 580);
  masaIsigi();
  function herKare() {
    const t = performance.now(), dt = Math.min(50, t - sonKare); sonKare = t;
    for (const a of ['x', 'y', 'r'] as const) isik[a] += (hedefIsik[a] - isik[a]) * .16;
    isik.k += ((karanlikMi ? hedefIsik.k : 0) - isik.k) * .16;
    if (isiksiz) {
      sahne.classList.toggle('zf-los', karanlikMi);
      const dalga = sakin() ? 1 : 1 + Math.sin(t / 170) * .012 + Math.sin(t / 67) * .008;
      karanlik.style.setProperty('--x', isik.x / G * 100 + '%'); karanlik.style.setProperty('--y', isik.y / Y * 100 + '%');
      karanlik.style.setProperty('--r', isik.r * dalga / G * 100 + 'cqi'); karanlik.style.opacity = isik.k < .01 ? '0' : String(isik.k);
    }
    // Nefes: gövde hafifçe açılır kapanır.
    const n = sakin() ? 0 : Math.sin(t / 620) * .008;
    pozResmi.style.scale = (1 - n * .5) + ' ' + (1 + n); govde.style.scale = String(olcek);
    if (duruEl) (duruEl.firstElementChild as HTMLElement).style.scale = '1 ' + (1 + (sakin() ? 0 : Math.sin(t / 700 + 1) * .008));
    hiz *= .8; alevItme *= .93;
    if (poz === 'MUM') {
      alevEgim += (sinirla(-26, -hiz * 1.5, 26) + alevItme - alevEgim) * .2;
      alev.style.transform = 'translate(-50%,-94%) rotate(' + (alevEgim + (sakin() ? 0 : Math.sin(t / 140) * 3)) + 'deg) scale(' + (1 + (sakin() ? 0 : Math.sin(t / 95) * .05)) + ',' + (1 + (sakin() ? 0 : Math.sin(t / 120 + 1) * .08)) + ')';
    }
    if (poz === 'KUŞ') {
      faz += dt / (ucuyor ? 62 : 300);
      const a = sakin() ? 0 : ucuyor ? Math.sin(faz) * 30 + 6 : Math.sin(faz) * 5 - 4;
      kanatlar[0].style.rotate = a + 'deg'; kanatlar[1].style.rotate = -a + 'deg';
      if (balonBagli) {
        // Kanadın ucu balonun ipini tutar.
        const w = pozu().en * olcek, kok_ = { x: zx + balonBagli * w * .25, y: pozu().ust + zy + pozu().boy * (1 - olcek) + pozu().boy * olcek * .66 }, r = (a + 22) * Math.PI / 180;
        const ip = { x: kok_.x + balonBagli * Math.cos(r) * w * .8, y: kok_.y - Math.sin(r) * w * .8 };
        balon.x += (ip.x - BALON_IP.x - balon.x) * .3; balon.y = Math.max(104, balon.y + (ip.y - BALON_IP.y - balon.y) * .3); balon.aci = -hiz * .6; koy(balon);
      }
    }
    if (balonEl && !balonBagli) { balon.aci = sakin() ? 0 : Math.sin(t / 900) * 4; balonEl.style.rotate = balon.aci + 'deg'; balonEl.style.translate = '-50% calc(-50% + ' + (sakin() ? 0 : Math.sin(t / 760) * .35) + 'cqi)'; }
    if (poz === 'FİL') {
      const b = burun(); let aci = sakin() ? 0 : Math.sin(t / 520) * 9, boy = 1;
      if (hortumHedef) { const dx = hortumHedef.x - b.x, dy = hortumHedef.y - b.y; aci = Math.atan2(-dx, dy) * 180 / Math.PI; boy = sinirla(.55, Math.hypot(dx, dy) / HORTUM, UZAMA); }
      let fark = (aci - hortumUc.aci) % 360; if (fark > 180) fark -= 360; if (fark < -180) fark += 360;
      hortumUc.aci += fark * .3; hortumUc.boy += (boy - hortumUc.boy) * .3;
      const r = hortumUc.aci * Math.PI / 180; hortumUc.x = b.x - Math.sin(r) * HORTUM * hortumUc.boy; hortumUc.y = b.y + Math.cos(r) * HORTUM * hortumUc.boy;
      hortum.style.transform = 'translate(-50%,0) rotate(' + hortumUc.aci + 'deg) scale(' + (1.12 - hortumUc.boy * .12) + ',' + hortumUc.boy + ')';
      filBak();
    }
    kare = requestAnimationFrame(herKare);
  }

  // ---- Ses sırası: aynı anda iki söz çalmaz. Klasörlü adlar başka oyunların kayıtlarıdır, kendi çalarında çalar.
  let sonSoz: string[] = [], calan: HTMLAudioElement | undefined;
  const sus = () => { if (calan) { calan.onended = calan.onerror = null; calan.pause(); calan = undefined; } };
  function kisaSes(yol: string, sonra?: () => void) {
    const adres = sesler['../../assets/' + yol + '.mp3'], seviyesi = dersSesSeviyesi('efekt');
    if (!adres || !seviyesi) { if (sonra) an.sonra(300, sonra); return undefined; }
    const a = new Audio(adres); medyaSeviyesiniUygula(a, seviyesi * .8);
    if (sonra) { let oldu = false; const bir = () => { if (!oldu && !kapali) { oldu = true; sonra(); } }; a.onended = a.onerror = bir; a.play().catch(() => an.sonra(300, bir)); } else void a.play().catch(() => { /* efekt eksikse oyun sürer */ });
    return a;
  }
  const soyle = (ids: string[], sonra?: () => void, hatirla = true) => {
    if (kapali) return;
    if (hatirla) sonSoz = ids;
    sus(); const [ilk, ...kalan] = ids;
    if (!ilk) { sonra?.(); return; }
    const devam = () => { if (!kapali) soyle(kalan, sonra, false); };
    if (ilk.includes('/')) calan = kisaSes(ilk, devam); else oku(ilk, devam);
  };
  /** Söz yarıda kesilse de (çocuk yeniden dinlerse) akış sürer. */
  const soyleVeSur = (ids: string[], sonra: () => void, enGec: number) => { let oldu = false; const bir = () => { if (!oldu) { oldu = true; sonra(); } }; soyle(ids, bir); an.sonra(enGec, bir); };
  /** Kıkırdama gibi bir ses sürüyorsa bitmesini bekler (en çok 2 sn). */
  const sustugunda = (is: () => void, kalan = 20) => { if (kalan && calan && !calan.paused && !calan.ended) an.sonra(100, () => sustugunda(is, kalan - 1)); else is(); };
  dinle.onclick = () => soyle(sonSoz);

  // ---- Tepsi
  let tepsiNo = 0, tepsimiz: Tepsi = bolum.tepsiler[0], dizilis = ilkDizilis(tepsimiz), pisti: Pisme | '' = '', pisirme = 0, bosaGiden = 0, donusum = 0;
  /** İleri oku geldikten sonra oyun açık kalır: çocuk öbür harfi de deneyebilir. Dert, yeni harf seçilince geri gelir. */
  let ileriVar = false, dertBitti = false;
  const okunanlar = new Set<Sozcuk>();
  const goz = (i: number) => gozler.children[i] as HTMLElement;
  const gozYazisi = (yazi: string) => [...yazi].map((h, i) => '<span class="zf-goz' + (h === '_' ? ' zf-bos' : '') + '" data-i="' + i + '">' + (h === '_' ? '' : harfSvg(h)) + '</span>').join('');
  const gozleriYaz = (yazi = dizilis) => { gozler.innerHTML = gozYazisi(yazi); };
  const tasi = (e: HTMLElement, h: { x: number; y: number; en: number }, sure = 420) => {
    e.style.transition = sakin() ? 'none' : 'left ' + sure + 'ms cubic-bezier(.3,.8,.3,1),top ' + sure + 'ms cubic-bezier(.3,.8,.3,1),width ' + sure + 'ms cubic-bezier(.3,.8,.3,1)';
    yer(e, h.x, h.y, h.en); an.sonra(sure + 30, () => { e.style.transition = ''; });
  };
  const dus = (e: Element, i: number) => { if (!sakin()) an.hareket(e, [{ transform: 'translate(-50%,-190%)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,-58%)', offset: .78 }, { transform: 'translate(-50%,-50%)' }], { duration: 520, delay: i * 120, easing: 'ease-in', fill: 'backwards' }); };

  // ---- 0) Son bölümde tepsiyi çocuk seçer.
  let secenekler: HTMLButtonElement[] = [];
  function tepsiSun() {
    evre('tepsi'); durum.textContent = 'Bir tepsi seç.'; toplariKaldir(); tepsi.classList.add('zf-gizli');
    secenekler = bolum.tepsiler.map((t, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'zf-secim'; b.dataset.no = String(i); b.setAttribute('aria-label', 'Tepsi ' + (i + 1));
      b.innerHTML = resim('sef/kurabiye/firin-tepsisi', '') + '<span class="zf-gozler">' + gozYazisi(ilkDizilis(t)) + '</span>'; yer(b, SECIM_X[i], 730, 310);
      b.onclick = () => {
        if (!evrede('tepsi')) return;
        evre('hazir'); bekle.sifirla(); dertTazele(i); tepsiAl(i); sahneEfekti('lap');
        yer(tepsi, SECIM_X[i], 730, 310); tepsi.classList.remove('zf-gizli'); secenekler.forEach(x => x.remove()); secenekler = []; tasi(tepsi, TEPSI);
        an.sonra(420, () => harfleriSun());
      };
      sahne.append(b); dus(b, i); return b;
    });
    bekle.sifirla(); bekle.kur();
  }
  function tepsiAl(no: number) { if (no !== tepsiNo || bolum.duzen === 'sec') bosaGiden = 0; tepsiNo = no; tepsimiz = bolum.tepsiler[no]; dizilis = ilkDizilis(tepsimiz); gozler.dataset.renk = ''; gozleriYaz(); }

  // ---- 1) Hangi harf? Hamur topu dokununca konuşur; tepsiye götürülen ya da ikinci kez dokunulan seçilir.
  let toplar: HTMLButtonElement[] = [];
  const toplariKaldir = () => { toplar.forEach(t => t.remove()); toplar = []; };
  function topKoy(liste: Harf[]) {
    toplariKaldir();
    toplar = liste.map((h, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'zf-top'; b.dataset.harf = h; b.setAttribute('aria-label', h + ' hamuru');
      b.innerHTML = resim('sef/bahce-ekmegi/hamur-yumak', '') + harfSvg(h, 'zf-yazi');
      yer(b, TOP_YERI[i][0] - (liste.length > 2 ? 40 : 0), TOP_YERI[i][1], 158);
      const sec = () => { if (evrede('sec')) harfSec(h, b); };
      b.onclick = () => {
        if (!evrede('sec')) return;
        hopla(b.firstElementChild!); hopla(b.lastElementChild!); sahneEfekti('lap', .5);
        if (b.dataset.dendi) { sec(); return; }
        b.dataset.dendi = '1'; soyle([topSozu(h)], undefined, false);
      };
      surukleBirak(b, () => [tepsi], sec);
      sahne.append(b); dus(b, i);
      return b;
    });
  }
  const topSozu = (h: Harf) => topSesi(seviye, tepsimiz, dizilis, h) ?? '';
  function harfleriSun() {
    evre('sec'); pozla('bekle'); gozler.dataset.renk = ''; gozleriYaz(); const liste = verilenToplar(tepsimiz, dizilis); topKoy(liste);
    durum.textContent = tamMi(dizilis) ? 'Tepsi hazır. Pişir ya da harfi değiştir.' : 'Tepside bir harf eksik. Hamuru seç.';
    const sozler = liste.map(topSozu); sonSoz = sozler; bekle.sifirla(); bekle.kur();
    // Toplar kendini tanıtır; çocuk beklemek zorunda değil. Ok geldikten sonra susarlar.
    const tanit = (i: number) => {
      if (!evrede('sec') || i >= toplar.length) return;
      hopla(toplar[i].firstElementChild!, 20); hopla(toplar[i].lastElementChild!, 20); toplar[i].dataset.dendi = '1';
      soyle([sozler[i]], () => tanit(i + 1), false);
    };
    if (!dertBitti) an.sonra(700, () => { if (!ceken) tanit(0); });
  }

  // ---- 2) Hamuru harfin yolunda çek
  let ciz: { h: Harf; ses?: string; yeni: string; svg: SVGSVGElement; yollar: SVGPathElement[]; ornek: DOMPoint[][]; k: number; i: number; iz: string[]; uc: SVGCircleElement; kay: { x: number; y: number }; top: HTMLImageElement } | undefined;
  function harfSec(h: Harf, b: HTMLButtonElement) {
    dertTazele(tepsiNo);
    evre('ciz'); durum.textContent = 'Hamuru çek, ' + h + ' harfini yap.';
    // Hazır sözcükte eski harf yerini yenisine bırakır.
    const ses = harfSesi(tepsimiz, dizilis, h), yeni = harfKoy(tepsimiz, dizilis, h), taban = dizilis === tepsimiz.hazir ? tepsimiz.kalip : dizilis, i = taban.indexOf('_');
    gozleriYaz(taban); b.remove(); toplar.forEach(t => { t.classList.add('zf-geride'); t.disabled = true; });
    tasi(tepsi, { ...BUYUK, x: BUYUK.x - (i > 1 ? 45 : 0) }); isikYeri(836, 500, 1150, .5);
    const g = goz(i), yol = kalemYollari(h); g.classList.remove('zf-bos'); g.classList.add('zf-cizilen');
    g.innerHTML = '<svg class="zf-harf zf-ciz" viewBox="0 8 100 106">' + yol.map(d => '<path class="zf-kilavuz' + (zor ? ' zf-silik' : '') + '" d="' + d + '"/>').join('') +
      ['zf-hat', 'zf-ic', 'zf-parlak'].map(k => yol.map(() => '<path class="' + k + '"/>').join('')).join('') +
      '<circle class="zf-uc" r="1"/></svg><img class="zf-kalem" src="' + R('sef/bahce-ekmegi/hamur-yumak') + '" alt="" draggable="false">';
    const svg = g.querySelector('svg')!, yollar = [...svg.querySelectorAll<SVGPathElement>('.zf-kilavuz')];
    const ornek = yollar.map(y => { const u = y.getTotalLength(), n = Math.max(2, Math.ceil(u / 1.6)); return Array.from({ length: n + 1 }, (_, j) => y.getPointAtLength(u * j / n)); });
    ciz = { h, ses, yeni, svg, yollar, ornek, k: 0, i: 0, iz: yollar.map(() => ''), uc: svg.querySelector('.zf-uc')!, kay: { x: 0, y: 0 }, top: g.querySelector('.zf-kalem')! };
    ucuKoy();
    if (kayit.bolum === 0 && !pisirme) soyle(['yazalim-hedef-nesne']); else if (ses) sonSoz = [ses];
    bekle.sifirla(); bekle.kur();
  }
  function ucuKoy() {
    if (!ciz) return;
    const o = ciz.ornek[ciz.k]; if (!o) return;
    const p = o[ciz.i], hepsi = ciz.ornek.reduce((t, x) => t + x.length, 0), gecen = ciz.ornek.slice(0, ciz.k).reduce((t, x) => t + x.length, 0) + ciz.i;
    const x = p.x + ciz.kay.x, y = p.y + ciz.kay.y;
    ciz.uc.setAttribute('cx', String(x)); ciz.uc.setAttribute('cy', String(y));
    ciz.top.style.left = x + '%'; ciz.top.style.top = (y - 8) / 106 * 100 + '%'; ciz.top.style.width = 40 - gecen / hepsi * 17 + '%';
  }
  let kaymaSesi = 0;
  function cizimHareketi(e: PointerEvent) {
    if (!ciz || !evrede('ciz')) return;
    const m = ciz.svg.getScreenCTM(); if (!m) return;
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), pay = zor ? 13 : 19;
    const once = ciz.i, o = ciz.ornek[ciz.k];
    // Parmağın önündeki birkaç adımdan en yakını: hızlı çeken parmak takılmaz, yol da atlanmaz.
    let hedef = -1;
    for (let j = ciz.i; j < Math.min(o.length, ciz.i + 22); j++) if (Math.hypot(o[j].x - q.x, o[j].y - q.y) < pay) hedef = j; else if (hedef >= 0) break;
    if (hedef <= ciz.i) return;
    for (let j = ciz.i; j <= hedef; j++) {
      const p = o[j]; let dx = (q.x - p.x) * .28, dy = (q.y - p.y) * .28; const b = Math.hypot(dx, dy); if (b > 3) { dx *= 3 / b; dy *= 3 / b; }
      ciz.kay.x += (dx - ciz.kay.x) * .12; ciz.kay.y += (dy - ciz.kay.y) * .12;
      ciz.iz[ciz.k] += (ciz.iz[ciz.k] ? 'L' : 'M') + (p.x + ciz.kay.x).toFixed(1) + ' ' + (p.y + ciz.kay.y).toFixed(1);
    }
    ciz.i = hedef;
    ciz.svg.querySelectorAll<SVGPathElement>('.zf-hat,.zf-ic,.zf-parlak').forEach((y, j) => { const n = j % ciz!.yollar.length; if (n === ciz!.k) y.setAttribute('d', ciz!.iz[n]); });
    if (performance.now() - kaymaSesi > 330 && ciz.i !== once) { kaymaSesi = performance.now(); sahneEfekti('kayma', .22); }
    if (ciz.i >= o.length - 2) { ciz.k++; ciz.i = 0; if (ciz.k >= ciz.ornek.length) { harfBitti(); return; } sahneEfekti('lap', .5); }
    ucuKoy();
  }
  let ceken = false;
  sahne.addEventListener('pointerdown', e => { if (!evrede('ciz') || !ciz || (e.target as Element).closest('.zf-dinle,.zf-ileri')) return; ceken = true; bekle.dur(); e.preventDefault(); cizimHareketi(e); }, true);
  sahne.addEventListener('pointermove', e => { if (ceken) for (const o of e.getCoalescedEvents?.() ?? [e]) cizimHareketi(o); }, true);
  const birakti = () => { if (!ceken) return; ceken = false; if (evrede('ciz')) bekle.kur(); };
  window.addEventListener('pointerup', birakti); window.addEventListener('pointercancel', birakti);
  function harfBitti() {
    if (!ciz) return;
    const { top: kalem, svg, ses, yeni } = ciz; ciz = undefined; ceken = false; evre('hazir'); bekle.sifirla();
    if (!sakin()) an.hareket(kalem, [{ scale: '1', opacity: 1 }, { scale: '.1', opacity: 0 }], { duration: 180, fill: 'forwards' }); else kalem.remove();
    svg.querySelectorAll('.zf-kilavuz').forEach(k => k.remove());
    dizilis = yeni; sahneEfekti('lap');
    [0, 1, 2].forEach(i => an.sonra(120 + i * 110, () => { hopla(goz(i), 16, 420); sahneEfekti('tik', .3); }));
    if (ses) soyle([ses]);
    an.sonra(820, () => { tasi(tepsi, TEPSI, 520); if (dertler.has('fener')) masaIsigi(); else isikYeri(620, 640, 500); });
    an.sonra(1400, () => { if (!tamMi(dizilis)) harfleriSun(); else if (tepsimiz.diz) dizBasla(); else firinaCagir(); });
  }

  // ---- 2b) Zor 3: harfler karışır, sözcüğü çocuk dizer.
  let dizi = BOS_DIZI;
  function dizBasla() {
    evre('diz'); dizi = BOS_DIZI; toplariKaldir(); gozler.dataset.renk = ''; dizGoster(); durum.textContent = 'Harfler karıştı. Sözcüğü diz.';
    odaTitre(3); sahneEfekti('boing', .6); tepsimiz.diz!.forEach((h, i) => dizHarfi(h, i)); if (poz !== 'bekle') pozla('bekle'); zipla();
    // Hangi sözcüğü dizeceğini duyar.
    sonSoz = [DONUSUMLER[tepsimiz.cozen[0]].ses]; an.sonra(650, () => { if (evrede('diz') && dizi === BOS_DIZI) soyle(sonSoz); });
    bekle.sifirla(); bekle.kur();
  }
  function dizGoster() {
    gozleriYaz(dizi);
    // İki kez boşa gidince sıradaki doğru harfin izi gözünde görünür.
    const y = parlayanDizi(tepsimiz, dizi, bosaGiden); if (y?.is === 'koy') goz(y.goz).innerHTML = harfSvg(y.harf, 'zf-izi');
  }
  function dizHarfi(h: Harf, i: number) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'zf-top zf-dizilecek'; b.dataset.harf = h; b.setAttribute('aria-label', h + ' harfi');
    b.innerHTML = resim('sef/bahce-ekmegi/hamur-yumak', '') + harfSvg(h, 'zf-yazi'); yer(b, TOP_YERI[i][0] - 40, TOP_YERI[i][1], 158);
    b.onclick = () => { if (evrede('diz')) yerlestir(b, h, dizi.indexOf('_')); };
    surukleBirak(b, () => [tepsi], () => {
      const r = b.getBoundingClientRect(), x = r.left + r.width / 2, yakin = [0, 1, 2].filter(g => dizi[g] === '_').sort((p, q) => Math.abs(ortasi(p) - x) - Math.abs(ortasi(q) - x))[0];
      if (evrede('diz') && yakin !== undefined) yerlestir(b, h, yakin);
    });
    sahne.append(b); dus(b, i); toplar.push(b);
  }
  const ortasi = (i: number) => { const r = goz(i).getBoundingClientRect(); return r.left + r.width / 2; };
  function yerlestir(b: HTMLButtonElement, h: Harf, g: number) {
    const yeni = dizKoy(tepsimiz, dizi, h, g); if (yeni === dizi) return;
    dizi = yeni; b.remove(); toplar = toplar.filter(t => t !== b); dizGoster(); hopla(goz(dizi.indexOf(h)), 14); sahneEfekti('lap'); soyle([DIZ_SESI[h]!], undefined, false); bekle.sifirla(); bekle.kur();
    if (!tamMi(dizi)) return;
    evre('hazir'); bekle.sifirla(); dizilis = dizi; an.sonra(900, () => { [0, 1, 2].forEach(i => an.sonra(i * 90, () => hopla(goz(i), 14))); sahneEfekti('tik', .4); }); an.sonra(1500, firinaCagir);
  }
  function dizdenAl(x: number) {
    const i = [0, 1, 2].filter(g => dizi[g] !== '_').sort((p, q) => Math.abs(ortasi(p) - x) - Math.abs(ortasi(q) - x))[0]; if (i === undefined) return;
    const h = dizi[i] as Harf; dizi = dizAl(dizi, i); dizGoster(); sahneEfekti('lap', .5); dizHarfi(h, tepsimiz.diz!.indexOf(h)); bekle.sifirla(); bekle.kur();
  }

  // ---- 3) Fırın
  let pisBas = 0, ikinci = false, cigSayisi = 0;
  function firinaCagir() { evre('firina'); durum.textContent = 'Tepsiyi fırına koy.'; bekle.sifirla(); bekle.kur(); }
  const firinaGirer = () => evrede('firina') || (evrede('sec') && tamMi(dizilis));
  function firinaKoy() {
    if (!firinaGirer()) return;
    if (evrede('sec')) { dertTazele(tepsiNo); toplariKaldir(); }
    evre('pisiyor'); bekle.sifirla(); durum.textContent = 'Pişiyor…'; ikinci = pisirme++ > 0; const sure = pismeSuresi(ikinci) * 1000;
    tasi(tepsi, { x: FIRIN.x, y: FIRIN.y + 40, en: 250 }, 380); isikYeri(330, 470, 480);
    an.sonra(360, () => {
      tepsi.classList.add('zf-gizli'); sahneEfekti('gum'); pisen.dataset.renk = '';
      pisen.innerHTML = [...dizilis].map(h => harfSvg(h)).join(''); firin.classList.add('zf-yaniyor'); pisBas = performance.now();
      [...pisen.children].forEach((e, i) => { if (!sakin()) an.hareket(e, [{ transform: 'scale(.55,.5)' }, { transform: 'scale(.74,.62)', offset: .3 }, { transform: 'scale(.8,.92)', offset: .55 }, { transform: 'scale(1.1,.98)', offset: .85 }, { transform: 'scale(1)' }], { duration: sure, delay: i * 90, easing: 'ease-in-out', fill: 'both' }); });
      an.sonra(sure + 180, () => { if (!evrede('pisiyor') || !pisBas) return; kisaSes('sef/ses/zil'); hopla(firin.firstElementChild!, 4, 300); durum.textContent = 'Pişti! Fırından çıkar.'; firin.classList.add('zf-pisti'); bekle.kur(); });
      let tuttu = false;
      const renk = () => {
        if (!evrede('pisiyor')) return;
        pisen.dataset.renk = pisme((performance.now() - pisBas) / 1000, zor, ikinci);
        if (pisen.dataset.renk === 'yanik' && !tuttu) { tuttu = true; sahneEfekti('ruzgar', .3); buhar(FIRIN.x, 150, () => evrede('pisiyor')); }
        an.sonra(200, renk);
      }; renk();
    });
  }
  function firindanAl() {
    if (!evrede('pisiyor') || !pisBas || performance.now() - pisBas < 350) return;
    const hal = pisme((performance.now() - pisBas) / 1000, zor, ikinci);
    // İki kez üst üste çiğ çıkaran çocuk aynı döngüde kalmaz: fırın pişene kadar yalnız kıpırdar.
    if (hal === 'cig' && cigSayisi >= 2) { hopla(firin.firstElementChild!, 3, 260); sahneEfekti('tik', .5); return; }
    cigSayisi = hal === 'cig' ? cigSayisi + 1 : 0; pisti = hal; pisBas = 0; evre('yedir'); bekle.sifirla();
    firin.classList.remove('zf-yaniyor', 'zf-pisti'); pisen.innerHTML = ''; tepsi.classList.remove('zf-gizli');
    gozler.dataset.renk = pisti; gozleriYaz(); tasi(tepsi, TEPSI, 480); sahneEfekti('kayma', .4);
    if (dertler.has('fener')) masaIsigi(); else isikYeri(940, 520, 520);
    pozla('ac'); durum.textContent = 'Zıpzıp’a yedir!';
    an.sonra(500, () => { if (evrede('yedir')) bekle.kur(); });
  }
  firin.onclick = () => { if (firinaGirer()) firinaKoy(); else firindanAl(); };

  // ---- 4) Yedir
  const agiz = (e: Element) => { const a = kabaGore(sahne, e), z = kabaGore(sahne, zipzip); return { dx: z.x + z.w * .36 - a.cx, dy: z.y + z.h * .56 - a.cy, h: a.h }; };
  function yedir() {
    if (!evrede('yedir')) return;
    evre('yiyor'); bekle.sifirla(); pozla('ac'); tasi(tepsi, YEM, 300);
    [0, 1, 2].forEach(i => an.sonra(330 + i * 330, () => {
      const e = goz(i).firstElementChild as HTMLElement | null; if (!e) return;
      const { dx, dy, h } = agiz(e);
      // Kâğıtta harfin izi kalır: yenen sözcük sonda oradan okunur.
      const iz = e.cloneNode(true) as HTMLElement; iz.classList.add('zf-izi'); goz(i).prepend(iz);
      pozla('ac');
      if (sakin()) e.remove();
      else void an.hareket(e, [{ transform: 'none' }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - h * .7) + 'px) rotate(-30deg) scale(.95)', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-70deg) scale(.25)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).finished.then(() => e.remove(), () => {});
      an.sonra(290, () => sahneEfekti('lap', .7));
    }));
    an.sonra(1420, () => {
      const c = kisaSes('hazirlik/meyve-tabagi/ses/cigne');
      for (let i = 0; i < 9; i++) an.sonra(i * 105, () => pozla('cigne-' + i % 2));
      an.sonra(960, () => { c?.pause(); kisaSes('hazirlik/meyve-tabagi/ses/yut'); pozla('sasir'); zipla(3, 320); duru('sasir'); tasi(tepsi, KENAR, 420); });
      an.sonra(1640, sonucuOyna);
    });
  }
  tepsi.onclick = e => { if (firinaGirer()) firinaKoy(); else if (evrede('yedir')) yedir(); else if (evrede('diz') && e.detail) dizdenAl(e.clientX); };
  surukleBirak(tepsi, () => firinaGirer() ? [firin] : evrede('yedir') ? [zipzip] : [], () => { if (firinaGirer()) firinaKoy(); else yedir(); });
  // Çizim ekranında tepsi sürüklenmez: parmak hamuru çeker.
  tepsi.addEventListener('pointerdown', e => { if (!firinaGirer() && !evrede('yedir')) e.stopImmediatePropagation(); }, true);

  function pof(degis: () => void, onde = false) {
    sahneEfekti('pof'); const z = kabaGore(sahne, onde ? sahne : zipzip), b = onde ? z.w * .62 : z.w * 1.25;
    const p = an.ekle(sahne, document.createElement('img')); p.className = 'zf-pof'; p.alt = ''; p.src = R('alfabe/kesfet-efekt/pof-0');
    Object.assign(p.style, { width: b + 'px', left: z.cx + 'px', top: z.y + z.h * (onde ? .52 : .42) + 'px' });
    an.hareket(p, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .35 }, { transform: 'translate(-50%,-50%) scale(1.12)', opacity: 0 }], { duration: 560, easing: 'ease-out', fill: 'forwards' });
    an.sonra(170, () => { p.src = R('alfabe/kesfet-efekt/pof-1'); degis(); }); an.sonra(570, () => an.kaldir(p));
  }
  /** Eski hâline döner: kıyafet, kanat, hortum ve uçuş biter. */
  function kendin() { olcek = 1; ucuyor = false; hortumHedef = undefined; balonBagli = 0; govde.style.rotate = ''; zipzip.classList.remove('zf-ucan', 'zf-onde'); zy = 0; pozla('bekle'); }

  // ---- 5) Sonuç
  let sonuc: Sonuc;
  function sonucuOyna() {
    sonuc = yedirKurali(bolum, tepsiNo, dizilis, pisti || 'altin', donusum);
    if (sonuc.olay === 'donusum') { pof(() => ondeGoster(sonuc.sozcuk!), true); return; }
    if (sonuc.olay === 'cig') { cigOl(sonuc.sozcuk); return; }
    hicki(sonuc.olay === 'yanik');
  }
  /** Çiğ kurabiye: küçücük dönüşür, geğirir, söner. */
  function cigOl(soz?: Sozcuk) {
    evre('cig'); durum.textContent = 'Çiğ kalmış! Biraz daha pişsin.';
    const son = () => { sahneEfekti(CIG_EFEKTI); salla(9); an.sonra(620, () => pof(() => { kendin(); duru('bekler'); an.sonra(450, geriGelsin); })); };
    if (!soz) { pozla('hik'); an.sonra(500, son); return; }
    pof(() => { olcek = .42; pozla(soz); zipla(); an.sonra(260, () => sahneEfekti('boing', .5)); an.sonra(1150, son); });
  }
  /** Yanık kurabiyenin dumanı: fırının ya da Zıpzıp'ın üstünden çıkar. */
  function buhar(x: number, y: number, sursun: () => boolean = () => false) {
    const b = an.ekle(sahne, document.createElement('img')); b.className = 'zf-buhar'; b.alt = ''; b.src = R('sef/bahce-ekmegi/sicak'); yer(b, x, y, 118);
    an.hareket(b, [{ opacity: 0, transform: 'translate(-50%,40%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: .25 }, { opacity: 1, transform: 'translate(-50%,-6%) scale(1.04)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,-22%) scale(1.1)' }], { duration: 2100, fill: 'forwards' });
    an.sonra(2150, () => { an.kaldir(b); if (sursun()) buhar(x, y, sursun); });
  }
  /** Sözcük olmayan diziliş ya da yanık: hıçkırır, harfleri geri tükürür. */
  function hicki(yanik: boolean) {
    evre('hicki'); pozla('hik'); durum.textContent = yanik ? 'Yanmış! Yeniden pişir.' : 'Bu bir sözcük değil.'; let n = 0;
    if (!yanik) bosaGiden++;
    if (yanik) buhar(zx + 6, 14);
    const hik = () => { sus(); calan = kisaSes(HICKIRIK.ses); zipla(5.5, 300); duruHopla(2); if (++n < 3) an.sonra(760, hik); else an.sonra(700, () => { sahneEfekti(HICKIRIK.efekt); salla(4); tukur(); an.sonra(620, () => { pozla('bekle'); geriGelsin(); }); }); };
    hik();
  }
  /** Harfler ağızdan tepsiye geri uçar. */
  function tukur() {
    tasi(tepsi, TEPSI, 300); gozler.dataset.renk = ''; an.sonra(310, () => {
      gozleriYaz(); if (sakin()) return;
      [0, 1, 2].forEach(i => { const e = goz(i).firstElementChild; if (!e) return; const { dx, dy, h } = agiz(e); an.hareket(e, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-80deg) scale(.25)' }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .5 - h * .8) + 'px) rotate(-200deg) scale(.9)', offset: .5 }, { transform: 'rotate(-360deg)' }], { duration: 380, delay: i * 70, easing: 'ease-out', fill: 'backwards' }); });
    });
  }
  /** Yedirmeden sonra tepsi, kuralın söylediği yerden sürer. */
  function geriGelsin() {
    gozler.dataset.renk = ''; pisti = ''; tasi(tepsi, TEPSI, 420); masaIsigi(); if (zx !== EV) git(EV, 0, 420);
    if (sonuc.sonra === 'firin') { gozleriYaz(); an.sonra(500, firinaCagir); return; }
    if (sonuc.sonra === 'diz') { an.sonra(500, dizBasla); return; }
    dizilis = tepsimiz.kalip; gozleriYaz(); an.sonra(300, harfleriSun);
  }

  // ---- 6) Dönüşen Zıpzıp çocuğun oyuncağıdır: yedi sözcük, yedi hareket.
  let soz: Sozcuk = 'MUM', say = 0, yol = 0, mesgul = false, yon = 0;
  const NE_YAP: Record<Sozcuk, string> = { MUM: 'Zıpzıp mum oldu!', KUM: 'Zıpzıp kum oldu! Silkele onu.', KUŞ: 'Zıpzıp kuş oldu! Uçur onu.', MUZ: 'Zıpzıp muz oldu! Kaydır onu.', FİL: 'Zıpzıp fil oldu! Hortumunu çek.', ZİL: 'Zıpzıp zil oldu! Salla onu.', PİL: 'Zıpzıp pil oldu! Dokun, zıplasın.' };
  /** Dönüşen Zıpzıp önce kameranın önünde, önü açık ve kocaman görünür; sonra aşağı dalar, masanın arkasından çıkıp oyuncağa döner. */
  function ondeGoster(yeni: Sozcuk) {
    soz = yeni; say = yol = yon = 0; mesgul = true; const d = DONUSUMLER[soz], p = POZ[soz] as Kiyafetli, boy = ONDE.ara / p.ara;
    kayit = gordu(kayit, soz); dersKaydiniYaz(KAYIT_ADI, kayitYaz(kayit)); if (!sonuc.cozdu) bosaGiden++;
    evre('donustu'); durum.textContent = NE_YAP[soz]; zipzip.classList.add('zf-onde'); ucuyor = soz === 'KUŞ';
    const boyla = (o: number) => { olcek = o; zx = ONDE.x; zy = ONDE.y + (soz === 'MUM' ? 40 : 0) - (p.ust + p.boy * .9 - (p.boy * .9 - (p.yanakY - p.ust)) * o); yerles(); govde.style.scale = String(o); };
    pozla(soz); boyla(boy);
    if (!sakin()) gecis(340, o => boyla(boy * (o < .6 ? .55 + o / .6 * .51 : 1.06 - (o - .6) / .4 * .06)));
    if (soz === 'MUM' && !sakin()) an.hareket(alev, [{ opacity: 0, scale: '.1' }, { opacity: 1, scale: '1.3', offset: .7 }, { opacity: 1, scale: '1' }], { duration: 420 });
    if (soz === 'KUŞ') sahneEfekti('kanat'); else if (soz === 'KUM') sahneEfekti('hisir'); else if (soz === 'PİL') sahneEfekti('boing', .5); else if (soz === 'ZİL') an.sonra(420, () => sahneEfekti('zil', .6));
    an.sonra(480, () => salla(soz === 'ZİL' ? 7 : 3.5));
    soyle([d.ses], () => { if (d.ek && (evrede('donustu') || evrede('oyna') || evrede('bitti'))) calan = kisaSes(d.ek); });
    an.sonra(1500, () => git(ONDE.x, zy + 1000, 380, 0, () => { zipzip.classList.remove('zf-onde'); ucuyor = false; olcek = 1; zx = EV; zy = 440; yerles(); git(EV, 0, 360, 0, ol); }));
  }
  function ol() {
    mesgul = false; evre('oyna'); hopla(govde, 5.5, 460);
    if (soz === 'KUŞ') { mesgul = true; ucuyor = true; an.sonra(200, () => { sahneEfekti('kanat'); git(zx, -78, 420, 0, () => { zipzip.classList.add('zf-ucan'); git(zx, -40, 300, 0, () => { mesgul = false; }); }); }); }
    // Zil masanın üstüne sıçrar: gövdesi ve tokmağı bütünüyle görünsün.
    if (soz === 'ZİL') { mesgul = true; an.sonra(200, () => git(zx, -112, 240, 0, () => { zipzip.classList.add('zf-ucan'); git(zx, -30, 240, 0, () => { sahneEfekti('zil', .6); hopla(govde, 0, 260); mesgul = false; }); })); }
    hareketIsigi(); if (lambaEl) lambaEl.disabled = !(soz === 'MUM' && karanlikMi);
    bekle.sifirla(); an.sonra(700, () => { if (evrede('oyna')) bekle.kur(); });
  }
  const mumluMu = () => soz === 'MUM' && tepsimiz.dert === 'karanlik';
  function hareketIsigi() {
    if (!karanlikMi) return;
    if (soz === 'MUM') isikYeri(zx, 165, (zor ? 235 : 300) + (lambaEl?.classList.contains('zf-goruldu') ? 90 : 0), .93); else if (dertler.has('fener')) isikYeri((zx + fenerYeri.x) / 2, 380, 660, .78); else isikYeri(zx, 300, 330);
  }
  /** Hareket bitti: dert çözüldüyse sevinç ve okuma, çözülmediyse silkinip eski hâline döner. */
  function oyunBitti(ara = 500) {
    evre('bitti'); bekle.sifirla(); tut = null;
    if (sonuc.cozdu) { an.sonra(ara, () => { zipla(); duru('gul'); duruHopla(5); sus(); calan = kisaSes('doktor/vaka/ses/z-kikir'); }); an.sonra(ara + 1000, sonOku); return; }
    an.sonra(ara, () => { salla(8); an.sonra(480, () => pof(() => { kendin(); duru('bekler'); an.sonra(420, geriGelsin); })); });
  }

  let tut: number | null = null, tx = 0, ty = 0, bx = 0, by = 0, oynadi = false;
  const sahnede = (e: PointerEvent) => { const k = sahne.getBoundingClientRect(); return { x: (e.clientX - k.left) / k.width * G, y: (e.clientY - k.top) / k.height * Y }; };
  zipzip.addEventListener('pointerdown', e => {
    if (evrede('yedir')) { yedir(); return; }
    if (!evrede('oyna') || tut !== null) return;
    const p = sahnede(e); tut = e.pointerId; tx = p.x; ty = p.y; bx = zx; by = zy; oynadi = false; zipzip.setPointerCapture(tut); bekle.dur();
    if (soz === 'FİL') hortumHedef = p; else if (soz !== 'KUŞ' && !mesgul) yurume++;
    if (soz === 'MUM') alevItme = p.x < zx ? 9 : -9;
  });
  zipzip.addEventListener('pointermove', e => {
    if (e.pointerId !== tut || !evrede('oyna')) return;
    const p = sahnede(e), dx = p.x - tx, dy = p.y - ty; if (!oynadi && Math.hypot(dx, dy) < 14) return;
    oynadi = true;
    if (soz === 'FİL') { hortumHedef = p; return; }
    if (mesgul) { tx = p.x; ty = p.y; bx = zx; by = zy; return; }
    HAREKET[soz].surukle?.(dx, dy);
  });
  for (const o of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) zipzip.addEventListener(o, e => {
    if (e.pointerId !== tut) return; tut = null; hortumHedef = undefined; if (soz === 'FİL' && evrede('oyna')) git(zx, 0, 260);
    if (!evrede('oyna')) return;
    if (!mesgul) { if (!oynadi && o === 'pointerup') HAREKET[soz].dokun(); else HAREKET[soz].birak?.(); }
    if (evrede('oyna')) bekle.kur();
  });
  // Klavyeyle de oynanır.
  zipzip.onclick = e => { if (e.detail) return; if (evrede('yedir')) yedir(); else if (evrede('oyna') && !mesgul) HAREKET[soz].dokun(); };
  const kaydi = (yeni: number, yenY = zy) => { const vx = yeni - zx; hiz += vx * .12; yol += Math.hypot(vx, yenY - zy); zx = yeni; zy = yenY; yerles(); return vx; };
  const egil = () => { govde.style.rotate = sinirla(-9, hiz * .4, 9) + 'deg'; };

  // -- MUM: ışık onunla gezer; karanlıkta lambayı bulup dokununca oda aydınlanır. Aydınlıkta alevle oynanır.
  function mumBak() {
    if (!mumluMu()) { if (yol > 900 || say >= 3) oyunBitti(200); return; }
    hareketIsigi();
    if (Math.abs(zx - lamba.x) < 290 && !lambaEl!.classList.contains('zf-goruldu')) { lambaEl!.classList.add('zf-goruldu'); hareketIsigi(); sahneEfekti('tik', .5); hopla(lambaEl!.firstElementChild!, 8); }
  }
  if (lambaEl) lambaEl.onclick = () => {
    // Karanlıkta görünmeyen lamba yakılmaz: önce ışık yaklaşmalı.
    if (!evrede('oyna') || !mumluMu() || Math.abs(zx - lamba.x) > 330) return;
    sahneEfekti('tik'); lambaEl.classList.add('zf-yandi'); lambaEl.disabled = true; karanlikMi = false; hedefIsik.r = 1500; govde.style.rotate = '';
    const l = kabaGore(sahne, lambaEl); isikSac(an, sahne, l.cx, l.cy, { uzaklik: l.w * .8 });
    // Lambanın önünden çekilir: oda aydınlanınca ikisi de görünsün.
    git(lamba.x < 1000 ? lamba.x + 300 : lamba.x - 300, 0, 520); oyunBitti(420);
  };

  // -- KUŞ: havada sürüklenir, balonun ipini kapar; Duru'nun önünde uçuş gösterisi yapar.
  let kanatSesi = 0;
  function kusBak() {
    if (performance.now() - kanatSesi > 420) { kanatSesi = performance.now(); sahneEfekti('kanat', .5); }
    if (tepsimiz.dert === 'balon') {
      const ip = { x: balon.x + BALON_IP.x, y: balon.y + BALON_IP.y }, m = { x: zx, y: pozu().ust + zy + pozu().boy * .45 };
      if (Math.abs(ip.x - m.x) < 270 && Math.abs(ip.y - m.y) < 250) kapti();
    } else if (yol > 1500 || say >= 3) inis();
  }
  function kapti() {
    balonBagli = balon.x < zx ? -1 : 1; sahneEfekti('lap'); balonEl!.style.translate = ''; mesgul = true; evre('bitti'); bekle.sifirla(); tut = null;
    git(zx, 40, 300, 0, inis);
  }
  function inis() {
    evre('bitti'); bekle.sifirla(); tut = null; mesgul = true; govde.style.rotate = '';
    git(EV, balonBagli ? 30 : -78, 700, 0, () => { zipzip.classList.remove('zf-ucan'); git(EV, 0, 420, 0, () => { ucuyor = false; oyunBitti(120); }); });
  }

  // -- MUZ: yana fırlatılır, masa boyunca kayar, arkaya düşer, yalnız kulakları görünür; sonra yine çıkar.
  function kay(y: number) {
    if (mesgul) return;
    if (zx <= 740) y = 1; else if (zx >= SAG - 20) y = -1;
    mesgul = true; say++; sahneEfekti('kayma'); const x = y < 0 ? 720 : SAG;
    if (!sakin()) an.hareket(govde, [{ transform: 'none' }, { transform: 'rotate(' + -y * 7 + 'deg)', offset: .18 }, { transform: 'rotate(' + y * 24 + 'deg)', offset: .8 }, { transform: 'rotate(' + y * 14 + 'deg)' }], { duration: 760 });
    an.sonra(130, () => git(x, 0, 620, 0, () => git(x + y * 18, 385, 260, 26, () => {
      sahneEfekti('gum'); odaTitre(4); duru('gul'); duruHopla(4);
      // Kulaklar kıpırdar, sonra başı geri çıkar.
      an.sonra(260, () => { if (!sakin()) an.hareket(govde, [0, -5, 5, -4, 4, 0].map(d => ({ transform: 'rotate(' + d + 'deg)' })), { duration: 460 }); });
      an.sonra(860, () => { sahneEfekti('boing', .7); git(x, 0, 380, 40, () => { mesgul = false; if (say >= (sonuc.cozdu ? 2 : 1)) { git(EV, 0, 400); oyunBitti(250); } else bekle.kur(); }); });
    })));
  }

  // -- FİL: hortumun ucu parmağı izler; topu raftan alır ya da Duru'yu gıdıklar.
  const hortumIsi = () => tepsimiz.dert === 'top' ? { x: top.x, y: top.y + 42 } : { x: DURU_X - 108, y: 318 };
  function filBak() {
    if (!hortumHedef || !evrede('oyna')) return;
    // Hortum yetmezse Zıpzıp yürür; yukarı uzanırken hedefin altına girer.
    const b = burun(), dx = hortumHedef.x - b.x, yukari = hortumHedef.y < b.y - 60 - zy, pay = yukari ? 36 : HORTUM * 1.2, h = hortumIsi();
    // Yukarı uzanırken çömelip gerinir, hortumu uzar.
    zy += ((yukari ? 74 : 0) - zy) * .1; yerles();
    if (Math.abs(dx) > pay) { const x = sinirla(560, zx + (dx - Math.sign(dx) * pay) * .14, SAG); hiz += (x - zx) * .1; zx = x; yerles(); }
    if (Math.hypot(hortumUc.x - h.x, hortumUc.y - h.y) < 74) hortumDegdi();
  }
  function hortumDegdi() {
    evre('bitti'); bekle.sifirla(); tut = null; sahneEfekti('lap');
    if (tepsimiz.dert !== 'top') {
      duru('gul'); duruHopla(6); const h = hortumIsi(), t0 = performance.now();
      gecis(1100, () => { const t = performance.now() - t0; hortumHedef = { x: h.x + Math.sin(t / 70) * 16, y: h.y + Math.cos(t / 90) * 26 }; }, () => { hortumHedef = undefined; git(EV, 0, 400); oyunBitti(200); });
      return;
    }
    // Top hortumun ucuna yapışır, masaya iner.
    const bas = { x: hortumUc.x, y: hortumUc.y }, son = { x: EV - 205, y: 390 }; topEl!.classList.add('zf-onde'); git(EV, 0, 800);
    gecis(850, o => { const e = yumusak(o); hortumHedef = { x: bas.x + (son.x - bas.x) * e, y: bas.y + (son.y - bas.y) * e - 60 * Math.sin(Math.PI * e) }; top.x = hortumUc.x; top.y = hortumUc.y - 20 + 50 * e; top.aci = e * 90; koy(top); },
      () => { hortumHedef = undefined; topMasaya(() => oyunBitti(100)); });
  }

  // -- ZİL: sağa sola sallandıkça çalar, oda titrer, raftaki top kayıp başına düşer.
  function cal(y: number) {
    say++; sahneEfekti('zil'); odaTitre(5 + say); if (duruEl) { duru(say > 1 ? 'gul' : 'sasir'); duruHopla(4); }
    const dustu = say >= 3;
    if (tepsimiz.dert === 'top' && !dustu) { const x = top.x + 26; ucur(top, { x, y: topYeri.y }, 14, 220, undefined, 40); }
    if (!dustu) return;
    mesgul = true; evre('bitti'); bekle.sifirla(); tut = null; const x = zx;
    gecis(500, o => { govde.style.rotate = y * 10 * Math.cos(o * 12) * (1 - o) + 'deg'; }, () => { govde.style.rotate = ''; });
    if (tepsimiz.dert !== 'top') { git(EV, zy, 500); oyunBitti(700); return; }
    ucur(top, { x, y: 32 }, 46, 620, () => { sahneEfekti('boing'); hopla(govde, 3, 300); topMasaya(() => { git(EV, zy, 350); oyunBitti(150); }); }, 260);
  }

  // -- PİL: dokundukça zıplar; raftaki topa üçüncüde çarpar, fenere varınca feneri yakar.
  const pilHedefi = () => tepsimiz.dert === 'top' ? Math.max(720, top.x) : tepsimiz.dert === 'fener' ? fenerYeri.x - 225 : EV + (say % 2 ? 90 : -90);
  /** Yay gibi çöker, sonra fırlar: kesik altı masanın arkasında, kulakları ekranda kalır. */
  const yaylan = (firla: () => void) => { git(zx, 105, 170, 0, firla); if (!sakin()) an.hareket(govde, [{ transform: 'none' }, { transform: 'scale(1.07,.86)', offset: .16 }, { transform: 'scale(.95,1.03)', offset: .5 }, { transform: 'scale(1.05,.92)', offset: .84 }, { transform: 'none' }], { duration: 600, easing: 'ease-in-out' }); };
  function ziplaPil() {
    if (mesgul) return;
    mesgul = true; say++; const h = pilHedefi(), kalan = Math.max(1, 4 - say), sonuncu = say >= 3, dert = tepsimiz.dert, x = dert === 'duru' ? h : zx + (h - zx) / kalan;
    sahneEfekti('boing'); yaylan(() => git(x, 0, 430, 0, () => { hopla(govde, 0, 260); mesgul = false; if (dert === 'fener') pilBak(); else if (sonuncu && dert === 'duru') { git(EV, 0, 350); oyunBitti(300); } else bekle.kur(); }));
    if (duruEl) an.sonra(260, () => { duru(say > 1 ? 'gul' : 'sasir'); duruHopla(5); });
    if (dert === 'top' && sonuncu) an.sonra(400, () => { evre('bitti'); bekle.sifirla(); sahneEfekti('gum'); odaTitre(8); topMasaya(() => { git(EV, 0, 450); oyunBitti(250); }); });
  }
  function pilBak() {
    hareketIsigi(); if (tepsimiz.dert !== 'fener' || !evrede('oyna') || Math.abs(zx - pilHedefi()) > 90) return;
    evre('bitti'); bekle.sifirla(); tut = null; govde.style.rotate = '';
    yaylan(() => git(pilHedefi(), 0, 400, 0, () => {
      sahneEfekti('tik'); fenerEl!.classList.add('zf-yandi'); hopla(fenerEl!.firstElementChild!, 10); karanlikMi = false; isikYeri(fenerYeri.x, fenerYeri.y, 1500, 0);
      const f = kabaGore(sahne, fenerEl!); isikSac(an, sahne, f.x + f.w * .22, f.cy + f.h * .1, { uzaklik: f.w * .6 }); oyunBitti(420);
    }));
  }

  // -- KUM: üç dokunuşta silkelenir.
  function silkele() { sahneEfekti('hisir'); salla(); say++; if (say > 1) duru('gul'); duruHopla(3); if (say >= 3) { sahneEfekti('tukur', .6); oyunBitti(420); } }
  let silkeYolu = 0;

  type Oyuncak = { surukle?: (dx: number, dy: number) => void; dokun: () => void; birak?: () => void };
  const dogrul = () => { govde.style.rotate = ''; };
  const HAREKET: Record<Sozcuk, Oyuncak> = {
    MUM: { surukle: dx => { const [en, cok] = mumluMu() ? lamba.x < 1000 ? [lamba.x + 235, 1480] : [600, lamba.x - 225] : [600, duruVar ? SAG : 1480]; kaydi(sinirla(en, bx + dx, cok)); egil(); mumBak(); }, dokun: () => { say++; alevItme = 16; sahneEfekti('ruzgar', .25); duruHopla(3); an.sonra(420, () => { if (evrede('oyna')) mumBak(); }); }, birak: dogrul },
    KUM: { surukle: dx => { const x = EV + sinirla(-60, dx * .5, 60), v = x - zx; kaydi(x); egil(); silkeYolu += Math.abs(v); if (silkeYolu > 110) { silkeYolu = 0; silkele(); } }, dokun: silkele, birak: () => { dogrul(); git(EV, 0, 200); } },
    KUŞ: { surukle: (dx, dy) => { kaydi(sinirla(230, bx + dx, duruVar ? 980 : 1450), sinirla(-85, by + dy, 190)); egil(); kusBak(); }, dokun: () => { say++; mesgul = true; const h = tepsimiz.dert === 'balon' ? sinirla(230, balon.x + (balon.x < zx ? 180 : -180), 1450) : EV + (say % 2 ? -200 : 120); git(zx + (h - zx) * .5, -60, 520, 30, () => { mesgul = false; if (evrede('oyna')) kusBak(); }); }, birak: dogrul },
    MUZ: { surukle: dx => { kaydi(sinirla(720, bx + dx, SAG)); egil(); if (Math.abs(dx) > 130) { dogrul(); kay(Math.sign(dx)); } }, dokun: () => kay(zx > EV - 40 ? -1 : 1), birak: () => { dogrul(); if (!mesgul && Math.abs(zx - bx) > 24) kay(Math.sign(zx - bx)); } },
    FİL: { dokun: () => { const h = hortumIsi(); mesgul = true; say++; const b = { x: hortumUc.x, y: hortumUc.y }; gecis(900, o => { hortumHedef = { x: b.x + (h.x - b.x) * yumusak(o) * (say > 1 ? 1 : .6), y: b.y + (h.y - b.y) * yumusak(o) * (say > 1 ? 1 : .6) }; }, () => { mesgul = false; if (say < 2) hortumHedef = undefined; }, () => evrede('oyna')); } },
    ZİL: { surukle: dx => {
      const v = kaydi(EV + sinirla(-125, dx * .7, 125)); govde.style.rotate = sinirla(-20, hiz * 1.1, 20) + 'deg';
      if (Math.abs(v) < .5) return; const y = Math.sign(v); if (y !== yon) { yon = y; yol = 0; } else if (yol > 70 && yol < 1e6) { yol = 1e6; cal(y); }
    }, dokun: () => { mesgul = true; const y = say % 2 ? -1 : 1; gecis(480, o => { govde.style.rotate = y * 17 * Math.sin(o * Math.PI * 2) + 'deg'; }, () => { govde.style.rotate = ''; mesgul = !evrede('oyna'); if (evrede('oyna')) bekle.kur(); }); cal(y); }, birak: () => { dogrul(); git(EV, zy, 260); } },
    PİL: { surukle: dx => { kaydi(sinirla(700, bx + dx, SAG)); egil(); pilBak(); }, dokun: ziplaPil, birak: () => { dogrul(); if (evrede('oyna')) ziplaPil(); } },
  };

  // ---- 7) Kâğıttaki izler sırayla parlar, sözcük birlikte okunur.
  function sonOku() {
    durum.textContent = soz; tasi(tepsi, dertler.has('fener') && sira.yer ? TEPSI : soz === 'ZİL' ? { x: 836, y: 690, en: 500 } : { x: 836, y: 662, en: 550 }, 480); const d = DONUSUMLER[soz], tekrar = okunanlar.size > 0 && !okunanlar.has(soz); okunanlar.add(soz); donusum++;
    // Zil masanın üstünde durur; tepsi gövdesini örtmesin diye biraz geriye çekilir.
    if (soz === 'ZİL') git(zx, -48, 400);
    an.sonra(500, () => sustugunda(() => {
      [...gozler.children].forEach((g, i) => an.sonra(60 + i * 480, () => { g.classList.add('zf-okunan'); hopla(g, 14, 420); sahneEfekti('tik', .3); }));
      soyleVeSur(tekrar ? [TEKRAR_SESI, d.ses] : [d.son], surdur, 7000);
    }));
  }
  function surdur() {
    if (kapali) return;
    if (sonuc.sonra === 'tepsi' && bolum.duzen === 'zincir') { an.sonra(300, () => pof(() => { kendin(); git(EV, 0, 400); tepsiAl(tepsiNo + 1); tasi(tepsi, TEPSI, 420); an.sonra(500, () => { evre('giris'); an.sonra(dertAc(tepsimiz.dert), harfleriSun); }); })); return; }
    if (sonuc.sonra === 'tepsi') { an.sonra(300, () => pof(() => { kendin(); git(EV, 0, 400); an.sonra(420, tepsiSun); })); return; }
    dertBitti = true; ileriGelsin(); evre('son'); bekle.sifirla(); bekle.kur();
    // Ok bir kez geldiyse kalır; tepsi yeniden boşalır, isteyen öbür harfi de dener.
    an.sonra(2200, () => {
      if (!evrede('son')) return;
      const bagliydi = !!balonBagli;
      pof(() => {
        kendin(); git(EV, 0, 400); if (bagliydi) ucur(balon, balonYeri, 0, 900);
        an.sonra(450, () => { pisti = ''; if (bolum.duzen === 'sec') { tepsiSun(); return; } if (bolum.duzen === 'zincir' || tepsiNo) tepsiAl(0); dizilis = ilkDizilis(tepsimiz); gozler.dataset.renk = ''; tasi(tepsi, TEPSI, 420); harfleriSun(); });
      });
    });
  }
  function ileriGelsin() {
    if (ileriVar) return;
    ileriVar = true; kayit = bolumBitti(kayit, sira); dersKaydiniYaz(KAYIT_ADI, kayitYaz(kayit));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'zf-ileri'; b.setAttribute('aria-label', 'Devam');
    b.innerHTML = '<img src="' + R('ortak/dugme/ileri') + '" alt="" draggable="false">'; b.onclick = () => { kapat(); yeni = harfFiriniKur(alan, oku, zor); };
    sahne.append(b); if (!sakin()) an.hareket(b.firstElementChild!, [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  }

  // ---- Dertler: açılışta olan biten sözsüz de anlaşılır. Dönen sayı, harflerin geleceği an (ms).
  function dertAc(d: Dert): number {
    const { ses } = DERTLER[d], de = () => { pozla('sasir'); zipla(); if (ses) soyle([ses]); };
    if (d === 'karanlik') { an.sonra(450, () => { sahneEfekti('tik'); karanlikMi = true; masaIsigi(); de(); }); return 1700; }
    if (d === 'fener') { fenerEl!.classList.add('zf-yandi'); an.sonra(650, () => { sahneEfekti('tik'); fenerEl!.classList.remove('zf-yandi'); hopla(fenerEl!.firstElementChild!, 8); karanlikMi = true; masaIsigi(); de(); }); return 2100; }
    if (d === 'top') {
      Object.assign(top, TOP_MASADA); koy(top); topEl!.classList.add('zf-onde');
      an.sonra(300, () => { sahneEfekti('boing'); topRafa(); }); an.sonra(1000, de); return 2100;
    }
    if (d === 'balon') {
      // Balon Zıpzıp'ın yanından kaçıp tavana çıkar.
      if (bolum.duzen === 'tek') { balon.x = EV + (sira.yer ? 210 : -240); balon.y = 270; koy(balon); an.sonra(350, () => { sahneEfekti('ruzgar', .4); balonKacsin(); }); } else hopla(balonEl!.firstElementChild!, 10, 700);
      an.sonra(900, de); return 2000;
    }
    an.sonra(400, () => { duru('sasir'); duruHopla(2); pozla('sasir'); }); an.sonra(1300, () => duru('bekler')); return 1500;
  }
  const topRafa = () => ucur(top, topYeri, 150, 640, () => { topEl!.classList.remove('zf-onde'); sahneEfekti('gum', .4); ucur(top, topYeri, 18, 220); }, -360);
  const balonKacsin = () => { const x0 = balon.x, y0 = balon.y; gecis(1100, o => { const e = yumusak(o); balon.x = x0 + (balonYeri.x - x0) * e; balon.y = y0 + (balonYeri.y - y0) * e; koy(balon); }); };
  /** Çözülmüş bölüm yeniden oynanırsa dert de geri gelir. */
  function dertTazele(no: number) {
    if (!dertBitti && bolum.duzen !== 'sec') return;
    dertBitti = false; const d = bolum.tepsiler[no].dert;
    if (d === 'karanlik' || d === 'fener') { sahneEfekti('tik'); karanlikMi = true; lambaEl?.classList.remove('zf-yandi', 'zf-goruldu'); fenerEl?.classList.remove('zf-yandi'); masaIsigi(); }
    if (d === 'top') topRafa();
    duru('bekler');
  }

  // ---- Yardım: beyaz ve pembe hat yalnız o an kullanılacak şeyde; beş saniye durana el yolu gösterir.
  const ileriDugmesi = () => ileriVar ? [s('.zf-ileri')] : [];
  function seciliToplar(): HTMLElement[] { const p = parlayanHarf(tepsimiz, dizilis, bosaGiden), b = p && toplar.find(t => t.dataset.harf === p); return b ? [b] : toplar; }
  const siradaki = (): HTMLElement[] => {
    switch (sahne.dataset.evre) {
      case 'tepsi': return [...ileriDugmesi(), ...secenekler];
      case 'sec': return [...ileriDugmesi(), ...(tamMi(dizilis) ? [tepsi] : []), ...seciliToplar()];
      case 'diz': { const y = parlayanDizi(tepsimiz, dizi, bosaGiden); return y?.is === 'al' ? [tepsi] : y ? toplar.filter(t => t.dataset.harf === y.harf) : toplar; }
      case 'firina': return [tepsi]; case 'pisiyor': return firin.classList.contains('zf-pisti') ? [firin] : [];
      case 'yedir': return [tepsi]; case 'oyna': return mesgul ? [] : soz === 'MUM' && lambaEl?.classList.contains('zf-goruldu') && mumluMu() && Math.abs(zx - lamba.x) < 330 ? [lambaEl] : [zipzip];
      case 'son': return ileriDugmesi(); default: return [];
    }
  };
  const davetKes = dokunDaveti(sahne, siradaki, { ilk: 700, ara: 1900, dursun: () => tut !== null || ceken });
  const ekranda = (x: number, y: number) => { const k = sahne.getBoundingClientRect(); return nokta(k.left + x / G * k.width, k.top + y / Y * k.height); };
  function oyunIpucu(): Ipucu {
    if (mesgul) return;
    const b = ekranda(zx, 300);
    switch (soz) {
      case 'MUM': return mumluMu() ? { nereden: zipzip, nereye: ekranda(lamba.x, 285) } : { nereden: b, nereye: ekranda(zx - 260, 300) };
      case 'KUŞ': return { nereden: zipzip, nereye: tepsimiz.dert === 'balon' ? ekranda(balon.x + (balon.x < zx ? 150 : -150), 230) : ekranda(zx - 300, 200) };
      case 'MUZ': return { nereden: b, nereye: ekranda(zx > EV - 40 ? zx - 320 : zx + 320, 300) };
      case 'FİL': { const h = hortumIsi(); return { nereden: ekranda(hortumUc.x, hortumUc.y - 20), nereye: ekranda(h.x, h.y) }; }
      case 'ZİL': return { nereden: ekranda(zx - 130, 330), nereye: ekranda(zx + 130, 330) };
      case 'PİL': return tepsimiz.dert === 'fener' ? { nereden: b, nereye: ekranda(pilHedefi(), 300) } : { nereden: zipzip };
      default: return { nereden: zipzip };
    }
  }
  const bekle = bosBekleyici(() => { if (evrede('ciz')) soyle(['yazalim-yol'], undefined, false); else if (evrede('sec') && !ileriVar) soyle(sonSoz, undefined, false); }, [12000, 16000], () => {
    if (evrede('ciz') && ciz) {
      const o = ciz.ornek[ciz.k], p = o[Math.min(o.length - 1, ciz.i + 26)], m = ciz.svg.getScreenCTM(); if (!m) return;
      const q = new DOMPoint(p.x, p.y).matrixTransform(m); return { nereden: ciz.uc, nereye: nokta(q.x, q.y) };
    }
    if (evrede('oyna') && siradaki()[0] !== lambaEl) return oyunIpucu();
    const h = siradaki()[0]; if (!h) return;
    if (evrede('sec') && !ileriVar) return h === tepsi ? { nereden: tepsi, nereye: firin } : { nereden: h, nereye: tepsi };
    if (evrede('diz')) { const y = parlayanDizi(tepsimiz, dizi, bosaGiden); return y?.is === 'al' ? { nereden: goz(y.goz) } : { nereden: h, nereye: goz(y?.goz ?? dizi.indexOf('_')) }; }
    if (evrede('firina')) return { nereden: tepsi, nereye: firin };
    if (evrede('yedir')) return { nereden: tepsi, nereye: zipzip };
    return { nereden: h };
  });

  // ---- Açılış
  gozleriYaz(); if (bolum.duzen === 'sec') tepsi.classList.add('zf-gizli');
  herKare();
  an.sonra(dertAc(tepsimiz.dert), () => { pozla('bekle'); if (bolum.duzen === 'sec') tepsiSun(); else harfleriSun(); });
  const kirpma = window.setInterval(() => { if (poz !== 'bekle' || kapali) return; pozla('kirp'); an.sonra(130, () => { if (poz === 'kirp') pozla('bekle'); }); }, 3400);

  let yeni: (() => void) | undefined;
  function kapat() {
    if (kapali) return; kapali = true; an.durdur(); sus(); davetKes(); bekle.kapat(); cancelAnimationFrame(kare); clearInterval(kirpma);
    window.removeEventListener('pointerup', birakti); window.removeEventListener('pointercancel', birakti);
  }
  return () => { kapat(); yeni?.(); };
}
