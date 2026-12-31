import { cevir, ingilizce } from '../../src/dil';
import { sarkiSesiAyarla } from '../../src/audio/sarki-kayit';
/**
 * Bölüm 1: Mila'nın Sürpriz Doğum Günü (eski Ada'nın Doğum Günü → düz 2D Minkino kadrosu).
 * Mino ve arkadaşları (Zıpzıp, Lokum, Bulut, Polly) Mila'ya sürpriz parti hazırlar; çocuk sesiyle yardım eder:
 * balonları şişirir (üfleme) → saklanıp susar (sessizlik) → "Sürpriz!" diye bağırır (yüksek ses) →
 * şarkı söyler (perde) → mumları üfler (üfleme gücü) → pastayı dil şaklatarak keser (tık) → alkışla dans (ritim).
 * Her adım parmakla da oynanır; hiçbir adımda takılıp kalınmaz.
 */
import M from '../../content/macera.json';
import { efekt, konus, MACERA_SESI } from '../../src/audio/ses';
import { durum } from '../../src/engine/ilerleme';
import { h, svg, sure, TEST_MODU } from '../../src/ui/dom';
import { ISARET } from '../../src/ui/ortak-dugme';
import EL_RESMI from '../../assets/ortak/dugme/el.webp';
import '../../src/ui/ortak-dugme.css';
import { konfetiPatlat } from '../../src/ui/konfeti';
import { netlikOnYukle } from '../../src/ui/netlik';
import type { Ozellik } from '../../ses-testi/src/analiz';
import { Alkis, sesVar, Ufleme } from './gorev';
import { kulak } from './kulak';
import { davul, nota } from './sesler';
import { resimSesi, resimSesiHazirla } from '../../canlan/src/ses';
import { FIGURLER } from './oyuncu';
import { Sahne } from './sahne';
import odaYatay from '../dekor/kutlama-genis.webp';
import odaDikey from '../dekor/kutlama-dikey.webp';
import pencere from '../dekor/parti-pencere.webp';
import rafResmi from '../dekor/kutlama-raf.webp';
import { anlikFark, melodi, notaDegerlendir, REF_MIDI, referansBul, satirSonuMs, tepeNota, type Nota, type NotaSonucu } from './sarki';
import { dgAvatarUrl, dgKarakterAdi, DgMino, dgOnYukle, DgOyuncu, dgResim, type DgRol } from './dogumgunu-karakter';
import SOZSUZ from '../../assets/muzik/dogumgunu-sozsuz.mp3?url';
import './dogumgunu.css';

const D = M.dogumgunu;
const sec = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export interface BolumArayuz {
  /** alt yazı (Mino'nun söylediği) */
  yazi(t: string): void;
  /** görev ipucu (ekranın altında, kısa) */
  ipucu(t: string | null): void;
  /** büyük dokunma düğmesi (ör. "SÜRPRİZ!") — dokununca çözülür */
  dugme(etiket: string): Promise<void>;
  dugmeKaldir(): void;
  /** ilerleme noktaları */
  ilerleme(n: number, toplam: number): void;
  kapandiMi(): boolean;
}

/** Eski adları (Ada/Can/Elif/Deniz/Zeynep) yeni kadroya (Mila/Zıpzıp/Lokum/Bulut/Polly) çevirir; TR + EN */
const DG_TR_AD: Record<string, string> = {
  "Merhaba! Bugün arkadaşımız Ada'nın doğum günü!": "Merhaba! Bugün arkadaşımız Mila'nın doğum günü!",
  'Ada birazdan gelecek. Ona sürpriz bir parti hazırlayalım!': 'Mila birazdan gelecek. Ona sürpriz bir parti hazırlayalım!',
  'Şşş! Ada geliyor! Hemen saklanalım!': 'Şşş! Mila geliyor! Hemen saklanalım!',
  'Hiç ses çıkarma. Ada hiçbir şey duymasın.': 'Hiç ses çıkarma. Mila hiçbir şey duymasın.',
  'Eyvah! Ada bir ses duydu. Şşş!': 'Eyvah! Mila bir ses duydu. Şşş!',
  'İyi ki doğdun Ada!': 'İyi ki doğdun Mila!',
  "Hadi Ada'ya şarkı söyleyelim! Önce bir dinle.": "Hadi Mila'ya şarkı söyleyelim! Önce bir dinle.",
  'Ada dilek tutuyor. Şimdi mumları üfle!': 'Mila dilek tutuyor. Şimdi mumları üfle!',
  'Ada dilek tutuyor.': 'Mila dilek tutuyor.',
  'Harika bir parti oldu! Ada çok mutlu. Teşekkürler!': 'Harika bir parti oldu! Mila çok mutlu. Teşekkürler!',
};
const DG_EN_AD: Record<string, string> = {
  "Merhaba! Bugün arkadaşımız Ada'nın doğum günü!": "Hello! Today is our friend Mila's birthday!",
  'Ada birazdan gelecek. Ona sürpriz bir parti hazırlayalım!': "Mila will be here soon. Let's get a surprise party ready for her!",
  'Şşş! Ada geliyor! Hemen saklanalım!': "Shhh! Mila is coming! Let's hide quickly!",
  'Hiç ses çıkarma. Ada hiçbir şey duymasın.': "Don't make a sound. Mila shouldn't hear anything.",
  'Eyvah! Ada bir ses duydu. Şşş!': 'Uh oh! Mila heard a sound. Shhh!',
  'İyi ki doğdun Ada!': 'Happy birthday, Mila!',
  "Hadi Ada'ya şarkı söyleyelim! Önce bir dinle.": "Let's sing to Mila! First, listen.",
  'Ada dilek tutuyor. Şimdi mumları üfle!': 'Mila is making a wish. Now blow out the candles!',
  'Ada dilek tutuyor.': 'Mila is making a wish.',
  'Harika bir parti oldu! Ada çok mutlu. Teşekkürler!': 'What a wonderful party! Mila is so happy. Thank you!',
};

function dgMetin(t: string): { metin: string; degisti: boolean } {
  if (ingilizce() && DG_EN_AD[t]) return { metin: DG_EN_AD[t], degisti: true };
  if (DG_TR_AD[t]) return { metin: DG_TR_AD[t], degisti: true };
  return { metin: t, degisti: false };
}

/** Mila'nın arkadaşları (konuklar: Zıpzıp, Lokum, Bulut, Polly) */
const KONUKLAR: readonly Exclude<DgRol, 'ada'>[] = ['can', 'elif', 'deniz', 'zeynep'];
type KonukAd = (typeof KONUKLAR)[number];

/** Konukların parti sırasındaki yerleri (x, alttan y, z) */
const YER_YATAY: Record<KonukAd, [number, number, number]> = {
  can: [25, 5, 7],
  elif: [14, 32, 4],
  deniz: [74, 16, 4],
  zeynep: [84, 4, 7],
};
const YER_GENIS: Record<KonukAd, [number, number, number]> = {
  can: [32, 6, 7],
  elif: [21, 32, 4],
  deniz: [68, 14, 4],
  zeynep: [76, 6, 7],
};
/** Saklanma yerleri (x, y, katman): koltuğun, masanın ve hediyelerin kenarından sevimlice gözükürler */
const SAKLI: Record<KonukAd, [number, number, number]> = {
  can: [25.5, 17, 2],
  elif: [31, 7, 5],
  deniz: [65, 7, 5],
  zeynep: [76, 12, 4],
};
/** Dik tablette iki yanda ikişer konuk, en altta Mino ve hediyeler. */
const YER_DIKEY: Record<KonukAd, [number, number, number]> = {
  can: [10.5, 20, 7],
  elif: [19.5, 42, 4],
  deniz: [82, 36, 4],
  zeynep: [89, 15, 7],
};
/** Flamanın iki kavisinde, çizimin sol üstünden itibaren bağlanma noktaları. */
const BALON_YER: [number, number][] = [
  [.065, .34], [.22, .65], [.39, .52], [.61, .52], [.78, .65], [.935, .34],
];
const BALON_TON = [0, 200, 60, 280, 130, 330];

export async function dogumGunu(kok: HTMLElement, ui: BolumArayuz, omur: AbortSignal): Promise<void> {
  const iptal = Symbol('doğum günü kapandı');
  function kontrol() {
    if (omur.aborted) throw iptal;
  }
  function gorev(kur: (bitti: () => void) => void) {
    kontrol();
    return new Promise<void>((coz, red) => {
      const dur = () => red(iptal);
      omur.addEventListener('abort', dur, { once: true });
      kur(() => {
        omur.removeEventListener('abort', dur);
        coz();
      });
    });
  }
  const bekle = (ms: number) => gorev((bitti) => setTimeout(bitti, sure(ms)));
  let kayit: HTMLAudioElement | undefined;
  const yas = durum.i.yas ?? 4;
  const dikey = innerWidth / innerHeight < 0.8;
  const genis = innerWidth / innerHeight > 1.8;
  const YER = dikey ? YER_DIKEY : genis ? YER_GENIS : YER_YATAY;
  const adaYer: [number, number] = [50, 42];
  const ADA_Z = dikey ? 5 : 4;

  dgOnYukle();
  const sahne = new Sahne('');
  sahne.el.classList.add('dg-sahne');
  netlikOnYukle(odaYatay, odaDikey);
  const odaEl = sahne.dunya.querySelector<HTMLElement>('.mc-oda')!;
  odaEl.style.setProperty('--resim', `url("${odaYatay}")`);
  odaEl.style.setProperty('--resim-dikey', `url("${odaDikey}")`);
  sahne.dunya.classList.add('mc-dikey-var');
  kok.append(sahne.el);

  const gorevYaz = (ad: string | null) => {
    if (ad) sahne.el.dataset.dgGorev = ad;
    else delete sahne.el.dataset.dgGorev;
  };

  // --------------------------------------------------------------- düz 2D dekor (çilek yok, kirazlı pasta!)
  // Pencere ile rafın oranı sabit. Duvardan ayrı oldukları için perde ve saksı kırpılmaz.
  odaEl.append(h('img.dg-pencere', { src: pencere, alt: '' }), h('img.dg-raf', { src: rafResmi, alt: '' }));
  const flama = sahne.koy(dgResim('flama', 'mc-flama'), { x: 50, y: 0, w: 74, z: 1 });
  const esik = { x: genis ? 87 : 89, y: dikey ? 43 : 32 };
  const kapi = sahne.koy(h('div.mc-kapi', {}, dgResim('kapi', '', 'Kapı')), { ...esik, w: dikey ? 17 : 22, z: 1 });
  // Lokum oturma minderinin üstünde durur, ayakları minderin üst çizgisinde.
  sahne.koy(dgResim('koltuk', '', 'Koltuk'), { x: YER.elif[0], y: YER.elif[1] - 6.5, w: 35, z: 3 });
  sahne.koy(dgResim('hediye', '', 'Hediyeler'), { x: dikey ? 89 : genis ? 85 : 94, y: dikey ? 1.5 : 4, w: dikey ? 9 : 17, z: 5 });
  // Tabağı ve dilimleri masanın aynı yüzeyine oturt. Dar ekranda iki yanda ayak payı bırak.
  const masaEn = dikey ? Math.min(67.5, 68 * innerWidth / (.75 * innerHeight)) : 67.5;
  const masaUstu = 2 + masaEn * .32;
  sahne.koy(dgResim('masa', '', 'Masa'), { x: 50, y: 2, w: masaEn, z: 6 });
  const pasta = sahne.koy(h('div.mc-pasta', {}, dgResim('pasta', 'mc-pasta-resim', 'Pasta')), { x: 50, y: masaUstu, w: 37.8, z: 7 });

  // Düz 2D Minkino kadrosu: Mila, Zıpzıp, Lokum, Bulut, Polly ve Mino
  const ada = new DgOyuncu('ada', dikey);
  const konuklar = KONUKLAR.map((ad) => new DgOyuncu(ad, dikey));
  const oy = { ada };
  const konukAd = KONUKLAR;
  for (const k of konuklar) {
    k.el.classList.add('gizli');
    sahne.dunya.append(k.el);
  }
  oy.ada.el.classList.add('gizli');
  sahne.dunya.append(oy.ada.el);

  const mino = new DgMino();
  const minoKutu = sahne.koy(h('div.mc-mino', {}, mino.el), { x: genis ? 21 : 12, y: 0, w: 30, z: 10 });
  resimSesiHazirla('zil');
  resimSesiHazirla('patla');
  resimSesiHazirla('duduk');
  resimSesiHazirla('yasasin');
  resimSesiHazirla('kikir');

  const soyle = async (t: string) => {
    if (ui.kapandiMi()) return;
    const { metin, degisti } = dgMetin(t);
    ui.yazi(metin);
    mino.konus(true);
    try {
      await konus(metin, degisti ? { ...MACERA_SESI.ceren, cihazSesi: false } : MACERA_SESI.ceren);
    } finally {
      mino.konus(false);
    }
  };
  const adaSoyle = async (t: string) => {
    kontrol();
    const { metin, degisti } = dgMetin(t);
    ui.yazi(metin);
    oy.ada.konusSesli(true);
    try {
      await konus(metin, degisti ? { ...MACERA_SESI.mila, cihazSesi: false } : MACERA_SESI.mila);
    } finally {
      oy.ada.konusSesli(false);
    }
  };
  const efektCal = (ad: string, sus = 1200) => {
    if (omur.aborted) return;
    kulak.sustur(sus);
    void resimSesi(ad);
  };
  const dalga = (ilk: DgOyuncu, yukseklik = 18) => {
    void ilk.sevin(yukseklik);
    const x = (k: DgOyuncu) => Number(k.el.style.getPropertyValue('--x')) || 50;
    [...konuklar, oy.ada]
      .filter((k) => k !== ilk && !k.el.classList.contains('gizli'))
      .sort((a, b) => Math.abs(x(a) - x(ilk)) - Math.abs(x(b) - x(ilk)))
      .slice(0, 2)
      .forEach((k, i) => setTimeout(() => void (i === 0 ? k.sevin(yukseklik * 0.45, 700) : k.kipir()), 160 + i * 150));
  };
  const konfeti = (x = 50, y = 40, adet = 90) => {
    const [px, py] = sahne.noktaEkran(x, y);
    konfetiPatlat(kok, px, py, adet);
  };

  // rAF döngüsü
  const tikler = new Set<(dt: number) => void>();
  let onceki = performance.now();
  let raf = requestAnimationFrame(function d(t) {
    const dt = Math.min(0.1, (t - onceki) / 1000);
    onceki = t;
    tikler.forEach((f) => f(dt));
    raf = requestAnimationFrame(d);
  });
  let temizlendi = false;
  const temizle = () => {
    if (temizlendi) return;
    temizlendi = true;
    omur.removeEventListener('abort', temizle);
    cancelAnimationFrame(raf);
    tikler.clear();
    kayit?.pause();
    dokunma = null;
    kulak.dinle(null);
    mino.kapat();
    oy.ada.kapat();
    konuklar.forEach((k) => k.kapat());
  };

  omur.addEventListener('abort', temizle, { once: true });
  const balonSayisi = { 3: 3, 4: 4, 5: 5, 6: 6 }[yas] ?? 4;
  const kontrollu = yas >= 5;

  try {
    // =============================================================== 0. Açılış
    minoKutu.classList.add('giris');
    await bekle(700);
    mino.tepki('zipla');
    await soyle(D.merhaba);
    // arkadaşlar kapıdan tek tek gelir: Zıpzıp, Lokum, Bulut, Polly
    for (const [i, k] of konuklar.entries()) {
      const [x, y, z] = YER[konukAd[i]];
      efektCal('zil', 900);
      kapi.classList.add('acik');
      await bekle(450);
      k.koy(esik.x, esik.y);
      k.katman = 2;
      k.el.classList.remove('gizli');
      k.el.classList.add('kapida');
      await bekle(250);
      k.el.classList.remove('kapida');
      k.katman = z;
      await k.git(x, y, 900);
      kapi.classList.remove('acik');
      k.poz('selam', 750);
      void k.figur('selam', 1, 520).then(() => k.figur('selam', -1, 520));
      await bekle(560);
      await k.balon(M.tepki.selam, 900);
    }
    // D.arkadaslar söylenmez: eski kayıt artık olmayan konuğu sayıyor. 18 Ocak'ta "Arkadaşları da geldi: Zıpzıp, Lokum, Bulut ve Polly!" kaydedilince cümle iki haritaya, content/macera-anlatici.json'a ve buraya geri konur.
    await soyle(D.surpriz_plan);
    if (ui.kapandiMi()) return;

    // =============================================================== 1. Balonlar
    await soyle(kulak.acik || ingilizce() ? D.balon_giris : D.balon_giris_dokun);
    if (kontrollu) await soyle(D.balon_cizgi);
    for (let n = 0; n < balonSayisi && !ui.kapandiMi(); n++) {
      ui.ilerleme(n, balonSayisi);
      await balonSisir(n);
    }
    ui.ilerleme(balonSayisi, balonSayisi);
    ui.ipucu(null);
    await soyle(D.balon_bitti);

    // =============================================================== 2. Saklan, sus
    mino.tepki('sasir');
    await soyle(D.saklan);
    for (const [i, k] of konuklar.entries()) {
      const [x, y, z] = SAKLI[konukAd[i]];
      k.katman = z;
      k.poz('saklaniyor');
      k.el.classList.add('comeldi');
      void k.git(x, y, 600);
    }
    minoKutu.classList.add('sakli');
    await bekle(700);
    await sahne.isik(false, 1000);
    efektCal('zil', 1600);
    await bekle(1300);
    await soyle(D.sessiz);
    await sessizBekle();

    // =============================================================== 3. SÜRPRİZ!
    kapi.classList.add('acik');
    oy.ada.koy(esik.x, esik.y);
    oy.ada.katman = 2;
    oy.ada.el.classList.remove('gizli');
    oy.ada.el.classList.add('karanlikta');
    await bekle(700);
    await oy.ada.git(adaYer[0], adaYer[1], 1600);
    kapi.classList.remove('acik');
    oy.ada.katman = ADA_Z;
    await soyle(D.surpriz_simdi);
    await surprizBekle();
    oy.ada.el.classList.remove('karanlikta');
    await sahne.isik(true, 250);
    minoKutu.classList.remove('sakli');
    efektCal('duduk', 900);
    sahne.titret(1);
    oy.ada.poz('saskin', 1500);
    void oy.ada.zipla(30);
    mino.tepki('zipla');
    konfeti(50, 35, 140);
    for (const [i, k] of konuklar.entries()) {
      const [x, y, z] = YER[konukAd[i]];
      k.katman = z;
      k.poz('normal');
      k.el.classList.remove('comeldi');
      k.sapkaTak();
      setTimeout(() => void k.git(x, y, 450).then(() => k.figur('zipla', 1, 560)), i * 90);
    }
    efektCal('yasasin', 2000);
    await bekle(900);
    oy.ada.sapkaTak();
    await adaSoyle(M.ada.vay);
    await soyle(D.iyi_ki);

    // =============================================================== 4. Şarkı
    await sarkiSoyle();

    // =============================================================== 5. Mumlar
    await mumlar();

    // =============================================================== 6. Pastayı kes
    await pastaKes();

    // =============================================================== 7. Dans
    await dans();

    await sahne.kamera(50, 50, 1, 900);
    oy.ada.poz('normal');
    await adaSoyle(M.ada.tesekkur);
    oy.ada.poz('mutlu');
    konfeti(50, 30, 160);
    efektCal('yasasin', 2000);
    await soyle(D.son);
  } catch (e) {
    if (e !== iptal) throw e;
  } finally {
    gorevYaz(null);
    temizle();
  }

  // ================================================================= sahne yardımcıları

  /**
   * Balon: öne gelir, üfledikçe şişer, dolunca uçup flamaya asılır. 5-6 yaş: çizgiyi geçerse patlar.
   * KİLİTLİ (Barış onaylı): algılama katı (`new Ufleme(kulak.ayar, 0.5)`), kısa dokunuş akışı korunur.
   */
  async function balonSisir(n: number) {
    const hedef = 1;
    // yatay ekranda şişen balon iri durur, asılınca flamadaki boyuna iner
    const BALON_EN = genis ? 16 : 19;
    const ton = BALON_TON[n % BALON_TON.length];
    const govde = h('div.mc-balon-govde', { style: `--ton:${ton}deg` }, dgResim('balon', '', 'Balon'));
    const hazir = h('span.mc-balon-hazir', { 'aria-hidden': 'true' }, svg(ISARET.onay));
    const balon = sahne.koy(h('div.mc-balon', {}, govde, hazir), { x: 50, y: 56, w: BALON_EN, z: 11 });
    const goster = h('span.mc-balon-dokun', { 'aria-hidden': 'true' }, h('img', { src: EL_RESMI, alt: '', draggable: 'false' }));
    if (!kulak.acik) sahne.dunya.append(goster);
    const isaret = h('i.mc-olcer-isaret');
    const olcer = kontrollu ? sahne.koy(h('div.mc-olcer', {}, h('i.mc-olcer-yesil'), isaret), { x: dikey ? 30 : innerWidth > innerHeight * 1.6 ? 38.5 : 35, y: dikey ? 38 : 39.5, w: dikey ? 9 : 13, z: 11 }) : null;
    const u = new Ufleme(kulak.ayar, 0.5);
    let dolu = 0;
    let patladi = false;
    let nefes = 0;
    let basildi = 0;
    gorevYaz('balon');
    ui.ipucu(kontrollu ? 'Üfle, yeşilde dur!' : 'Balona üfle');
    const ALT = 0.7;
    const UST = 1.4;
    const OLCEK = UST / 0.96;
    olcer?.style.setProperty('--alt-sinir', (100 * ALT) / OLCEK + '%');
    olcer?.style.setProperty('--ust-sinir', (100 * UST) / OLCEK + '%');
    await gorev((coz) => {
      const bitir = () => {
        tikler.delete(tik);
        coz();
      };
      const tik = (dt: number) => {
        if (ui.kapandiMi()) return bitir();
        u.tik(dt);
        if (nefes > 0 && (nefes -= dt) <= 0) u.birak();
        if (u.aktif) dolu += dt * (0.6 + u.guc * 0.5) * (yas <= 3 ? 1.3 : 1) * (kontrollu && dolu >= ALT ? 0.45 : 1);
        balon.style.setProperty('--s', String(0.53 + Math.min(dolu, 1.25) * 0.48));
        goster.hidden = u.aktif;
        balon.classList.toggle('birak', kontrollu && dolu >= ALT && dolu <= UST);
        isaret.style.setProperty('--p', String(Math.min(1, dolu / OLCEK)));
        olcer?.classList.toggle('hedefte', dolu >= ALT && dolu <= UST);
        govde.classList.toggle('sisiyor', u.aktif);
        if (kontrollu && dolu > UST) {
          patladi = true;
          return bitir();
        }
        if (kontrollu ? dolu >= ALT && !u.aktif : dolu >= hedef) bitir();
      };
      tikler.add(tik);
      kulak.dinle((o) => u.kare(o));
      dokunma = {
        bas: () => {
          nefes = 0;
          basildi = performance.now();
          u.bas();
        },
        birak: () => {
          const kalan = 0.5 - (performance.now() - basildi) / 1000;
          if (kalan > 0) nefes = kalan;
          else u.birak();
        },
      };
    });
    gorevYaz(null);
    kulak.dinle(null);
    dokunma = null;
    olcer?.remove();
    goster.remove();
    hazir.remove();
    if (ui.kapandiMi()) return;
    if (patladi) {
      balon.classList.add('patladi');
      sahne.titret(0.8);
      sahne.parilti(50, 40, 18, '#ff9ec4');
      efektCal('patla', 800);
      void konuklar[n % 4].balon(M.tepki.vay, 900);
      await bekle(450);
      balon.remove();
      await soyle(D.balon_patladi);
      return balonSisir(n);
    }
    const [x, y] = BALON_YER[n % BALON_YER.length];
    const olcek = (0.52 * 19) / BALON_EN;
    const askiX = 50 + 100 * (x - .5) * flama.offsetWidth / sahne.dunya.clientWidth;
    const askiY = 100 - 100 * (flama.offsetTop + y * flama.offsetHeight + olcek * balon.offsetHeight) / sahne.dunya.clientHeight;
    efekt.secim();
    balon.classList.add('asiliyor');
    balon.style.setProperty('--s', String(olcek));
    balon.style.setProperty('--x', String(askiX));
    balon.style.setProperty('--y', String(askiY));
    balon.style.zIndex = '2';
    const k = konuklar[n % 4];
    dalga(k, 18);
    await bekle(900);
    balon.classList.add('asili');
    sahne.parilti(askiX, askiY + 4, 9);
    if (n < balonSayisi - 1) void soyle(D.balon_asildi[n % D.balon_asildi.length]);
  }

  /** Sessizlik: Mila kapıya yaklaşırken ses çıkmamalı */
  async function sessizBekle() {
    const hedef = { 3: 3, 4: 4, 5: 5, 6: 6 }[yas] ?? 4;
    let gecen = 0;
    let gurultu = 0;
    let uyari = 0;
    let dokunuyor = false;
    ui.ipucu('Şşş… sessiz ol');
    const halka = h('div.mc-sessiz', {}, h('i'));
    sahne.on.append(halka);
    await gorev((coz) => {
      const kare = (o: Ozellik) => {
        if (dokunuyor) return;
        if (o.db - kulak.ayar.taban + kulak.ayar.duyarlilik > 12) gurultu += kulak.ayar.kare;
        else gurultu = Math.max(0, gurultu - kulak.ayar.kare * 2);
        if (gurultu > 0.15) {
          gurultu = 0;
          gecen = Math.max(0, gecen - 1.2);
          const k = sec(konuklar);
          void k.kipir();
          void k.balon('hihi', 900);
          if (performance.now() - uyari > 5000) {
            uyari = performance.now();
            efektCal('kikir', 900);
            void soyle(D.kim_var);
          }
        }
      };
      const mikVar = kulak.acik && !TEST_MODU;
      const tik = (dt: number) => {
        if (!mikVar && !dokunuyor && TEST_MODU) return;
        if (dokunuyor || gurultu === 0) gecen += dt;
        halka.style.setProperty('--p', String(Math.min(1, gecen / hedef)));
        if (Math.floor(gecen * 2) !== Math.floor((gecen - dt) * 2)) davul(false, 0.08 + (gecen / hedef) * 0.12);
        if (gecen >= hedef) {
          tikler.delete(tik);
          coz();
        }
      };
      tikler.add(tik);
      kulak.dinle(kare);
      dokunma = { bas: () => (dokunuyor = true), birak: () => (dokunuyor = false) };
      if (!mikVar) ui.ipucu('Parmağını basılı tut, sessizce bekle');
    });
    kulak.dinle(null);
    dokunma = null;
    halka.remove();
    ui.ipucu(null);
  }

  /** "SÜRPRİZ!": yüksek bir ses (ya da büyük pembe düğme) */
  async function surprizBekle() {
    kontrol();
    let yuksek = 0;
    let deneme = 0;
    gorevYaz('surpriz');
    const dugme = ui.dugme('SÜRPRİZ!');
    await Promise.race([
      dugme,
      new Promise<void>((coz) => {
        kulak.dinle((o) => {
          const ust = o.db - kulak.ayar.taban + kulak.ayar.duyarlilik;
          if (ust > 24) yuksek += kulak.ayar.kare;
          else if (ust > 12 && yuksek === 0) {
            deneme++;
            if (deneme === 60) void soyle(D.surpriz_yine);
          }
          if (yuksek > 0.18) coz();
        });
      }),
    ]);
    gorevYaz(null);
    kontrol();
    kulak.dinle(null);
    ui.dugmeKaldir();
  }

  /** Karaoke: sözsüz kayıt çalar (yeni sözlü Mila şarkısı gelene dek eski "Ada" kaydı çalmaz), ekranda Mi-la yazar */
  async function sarkiSoyle() {
    await sahne.kamera(50, 58, 1.08, 900);
    const satir = yas <= 3 ? 2 : 4;
    const notalar = melodi(satir);
    const YAVAS = yas <= 4 ? 1.6 : 1.35;
    const VURUS = 0.6 * YAVAS;
    const kisa = (n: Nota) => (n.sureMs ?? 600) * YAVAS < 330;
    const heceGoster = (n: Nota) => {
      if (n.satir >= 2 && n.hece === 'A') return 'Mi';
      if (n.satir >= 2 && n.hece === 'da') return 'la';
      return n.hece;
    };
    const panel = h('div.mc-karaoke');
    const heceEl = notalar.map((n) => h(`span.mc-hece${n.midi === tepeNota(notalar).midi && yas >= 6 ? '.tepe' : ''}`, { style: `--h:${(n.midi - 58) / 16}` }, heceGoster(n)));
    const satirlar: HTMLElement[] = [];
    notalar.forEach((n, i) => {
      satirlar[n.satir] ??= h('div.mc-satir');
      satirlar[n.satir].append(heceEl[i]);
    });
    const top = h('i.mc-top');
    panel.append(...satirlar, top);
    sahne.on.append(panel);

    const hece = (i: number) => {
      heceEl.forEach((e, k) => e.classList.toggle('simdi', k === i));
      const r = heceEl[i].getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      top.style.transform = `translate(${r.left - p.left + r.width / 2}px, ${r.top - p.top - 14}px)`;
    };

    const kayitCal = async () => {
      kontrol();
      const bitis = satirSonuMs(satir);
      const muzikKutusu = async () => {
        for (const [i, n] of notalar.entries()) {
          if (ui.kapandiMi()) return;
          hece(i);
          nota(n.midi, ((n.sureMs ?? 500) / 1000) * 0.95, 0.22);
          await bekle(n.sureMs ?? 500);
        }
      };
      if (TEST_MODU) return muzikKutusu();
      // ISTEK-13: Yeni Mila şarkısı üretilene dek yalnızca sözsüz kayıt çalar (eski "Ada" sözlü kaydı çalmaz)
      const ses = new Audio(SOZSUZ);
      kayit = ses;
      sarkiSesiAyarla(ses);
      kulak.sustur(bitis + 800);
      const calindi = await ses.play().then(() => true, () => false);
      if (omur.aborted) {
        ses.pause();
        return;
      }
      if (!calindi) return muzikKutusu();
      let simdi = -1;
      let yedekBas = -1;
      const yedekSaateGec = (t: number) => {
        if (yedekBas >= 0) return;
        yedekBas = performance.now() - t;
        ses.pause();
      };
      let durak = 0;
      let denendi = false;
      let sonT = -1;
      await gorev((coz) => {
        const bitir = () => {
          tikler.delete(izle);
          ses.pause();
          coz();
        };
        const izle = () => {
          if (ui.kapandiMi()) return bitir();
          sarkiSesiAyarla(ses);
          let t = yedekBas >= 0 ? performance.now() - yedekBas : ses.currentTime * 1000;
          if (yedekBas < 0) {
            if (ses.error) yedekSaateGec(t);
            else if (document.hidden) {
              durak = 0;
              denendi = false;
            } else if ((ses.paused || t === sonT) && !ses.ended) {
              if (ses.paused && !denendi) {
                denendi = true;
                void ses.play().catch(() => {
                  yedekSaateGec(t);
                });
              }
              if (!durak) durak = performance.now();
              else if (performance.now() - durak > 1200) yedekSaateGec(t);
            } else {
              sonT = t;
              durak = 0;
              denendi = false;
            }
            if (yedekBas >= 0) t = performance.now() - yedekBas;
          }
          let k = -1;
          notalar.forEach((n, j) => {
            if (t >= (n.basMs ?? 0)) k = j;
          });
          if (k >= 0 && k !== simdi) {
            hece((simdi = k));
            if (yedekBas >= 0) nota(notalar[k].midi, ((notalar[k].sureMs ?? 500) / 1000) * 0.95, 0.22);
          }
          if (t >= bitis + 250 || (yedekBas < 0 && ses.ended)) bitir();
        };
        tikler.add(izle);
      });
    };

    await soyle(D.sarki_giris);
    konuklar.forEach((k) => k.sallan(true));
    await kayitCal();
    if (ui.kapandiMi()) return;
    heceEl.forEach((e) => e.classList.remove('simdi'));
    konuklar.forEach((k) => k.sallan(false));

    await soyle(D.sarki_sen);
    for (const s of ['3', '2', '1']) {
      ui.ipucu(s);
      davul(true, 0.18);
      await bekle(VURUS * 1000);
    }
    ui.ipucu('Söyle!');
    const sonuclar: NotaSonucu[] = [];
    let referans: number | null = null;
    const refPerdeler: number[] = [];
    let perdeler: number[] = [];
    let sesliKare = 0;
    let kareSay = 0;
    let dokunusVar = false;
    let simdiki: Nota | null = null;
    let tepkiZamani = 0;
    konuklar.forEach((k) => k.sallan(true));
    kulak.dinle((o) => {
      if (!simdiki) return;
      kareSay++;
      if (sesVar(o, kulak.ayar, 10)) sesliKare++;
      if (o.perde !== null && sesVar(o, kulak.ayar, 10)) {
        perdeler.push(o.perde);
        if (simdiki.satir === 0 && simdiki.midi === REF_MIDI) refPerdeler.push(o.perde);
        if (referans && yas >= 4 && !kisa(simdiki) && performance.now() - tepkiZamani > 1400) {
          const f = anlikFark(o.perde, referans, simdiki.midi, REF_MIDI);
          if (Math.abs(f) > 4.5) {
            tepkiZamani = performance.now();
            const k = sec(konuklar);
            k.poz('saskin', 1100);
            void k.balon(f > 0 ? M.tepki.tiz : M.tepki.kalin, 1000);
          }
        }
      }
    });
    dokunma = { bas: () => (dokunusVar = true), birak: () => undefined };
    const tolerans = yas >= 6 ? 2.5 : 3.5;
    for (const [i, n] of notalar.entries()) {
      if (ui.kapandiMi()) break;
      simdiki = n;
      perdeler = [];
      sesliKare = 0;
      kareSay = 0;
      dokunusVar = false;
      hece(i);
      await bekle((n.sureMs ?? 600) * YAVAS);
      if (!referans) referans = referansBul(refPerdeler);
      const oran = kareSay ? sesliKare / kareSay : 0;
      const r = dokunusVar
        ? 'dogru'
        : notaDegerlendir({ perdeler, sesli: TEST_MODU ? 1 : oran, midi: n.midi, referans, tolerans, yalnizSes: yas <= 4 || i < 2 || kisa(n), refMidi: REF_MIDI });
      sonuclar.push(r);
      heceEl[i].classList.add(r === 'dogru' || r === 'ses' ? 'iyi' : r === 'sessiz' ? 'bos' : 'kacti');
      if (r === 'dogru' && n === tepeNota(notalar) && yas >= 6) {
        const k = sec(konuklar);
        k.poz('alkis', 1000);
        void k.balon(M.tepki.vay, 1000);
      }
      if (notalar[i + 1] && notalar[i + 1].satir !== n.satir) {
        simdiki = null;
        await bekle(VURUS * 1000);
      }
    }
    simdiki = null;
    kulak.dinle(null);
    dokunma = null;
    ui.ipucu(null);
    konuklar.forEach((k) => k.sallan(false));
    const iyi = sonuclar.filter((r) => r === 'dogru' || r === 'ses').length;
    konuklar.forEach((k, i) =>
      setTimeout(() => {
        k.poz('alkis', 1400);
        void k.zipla(iyi / sonuclar.length > 0.6 ? 24 : 12);
      }, i * 120),
    );
    efektCal('yasasin', 2000);
    if (iyi / Math.max(1, sonuclar.length) > 0.6) konfeti(50, 30, 80);
    panel.classList.add('bitti');
    await soyle(D.sarki_bitti);
    panel.remove();
  }

  /** Mumlar: yaş kadar mum; üfleme gücüne göre (veya kısa dokunuşla) teker teker söner */
  async function mumlar() {
    const adet = Math.max(3, Math.min(6, yas));
    const mumKutu = h('div.mc-mumlar');
    const mumlar: { el: HTMLElement; alev: HTMLElement; sondu: boolean }[] = [];
    for (let i = 0; i < adet; i++) {
      const alev = h('div.mc-alev', {}, dgResim('alev'));
      const el = h('div.mc-mum', { style: `--i:${i};--n:${adet}` }, alev, dgResim('mum', 'mc-mum-resim'));
      mumKutu.append(el);
      mumlar.push({ el, alev, sondu: false });
    }
    pasta.append(mumKutu);
    const alcak = innerHeight <= 460 && innerWidth > innerHeight;
    await sahne.kamera(50, alcak ? 50 : 72, alcak ? 1.28 : 1.7, 1100);
    oy.ada.poz('dilek');
    await soyle(kulak.acik || ingilizce() ? D.mum_giris : D.mum_giris_dokun);
    gorevYaz('mumlar');
    ui.ipucu('Mumlara üfle');
    const u = new Ufleme(kulak.ayar, 0.8);
    let biriken = 0;
    let nefes = 0;
    let basildi = 0;
    const goster = h('span.mc-balon-dokun', { 'aria-hidden': 'true' }, h('img', { src: EL_RESMI, alt: '', draggable: 'false' }));
    if (!kulak.acik) mumKutu.append(goster);
    await gorev((coz) => {
      const tik = (dt: number) => {
        u.tik(dt);
        if (nefes > 0 && (nefes -= dt) <= 0) u.birak();
        goster.hidden = u.aktif;
        const acik = mumlar.filter((m) => !m.sondu);
        for (const m of acik) m.alev.style.setProperty('--g', String(u.guc));
        if (!u.aktif) {
          biriken = Math.max(0, biriken - dt);
          return;
        }
        biriken += dt * (0.8 + u.guc * 1.6);
        if (biriken > 0.28 && acik.length) {
          biriken = 0;
          const kac = u.guc > 0.55 ? 2 : 1;
          for (const m of acik.slice(0, kac)) {
            m.sondu = true;
            m.el.classList.add('sondu');
          }
          nota(84 - acik.length, 0.3, 0.12);
          if (mumlar.every((m) => m.sondu)) {
            tikler.delete(tik);
            coz();
          }
        }
      };
      tikler.add(tik);
      kulak.dinle((o) => u.kare(o));
      dokunma = {
        bas: () => {
          nefes = 0;
          basildi = performance.now();
          u.bas();
        },
        birak: () => {
          const kalan = 0.4 - (performance.now() - basildi) / 1000;
          if (kalan > 0) nefes = kalan;
          else u.birak();
        },
      };
    });
    gorevYaz(null);
    goster.remove();
    kulak.dinle(null);
    dokunma = null;
    ui.ipucu(null);
    await bekle(600);
    oy.ada.poz('mutlu');
    dalga(oy.ada, 20);
    efektCal('yasasin', 2000);
    konfeti(50, 45, 110);
    sahne.parilti(50, 32, 20);
    await soyle(D.mum_bitti);
    mumKutu.classList.add('kalkti');
    await bekle(500);
    mumKutu.remove();
  }

  /** Pasta kesme: üstten düz 2D kirazlı pasta, 6 arkadaş (Mila, Zıpzıp, Lokum, Bulut, Polly, Mino) */
  async function pastaKes() {
    const kimler: { ad: DgRol | 'mino'; oyuncu: DgOyuncu | null }[] = [
      { ad: 'ada', oyuncu: oy.ada },
      ...KONUKLAR.map((ad, i) => ({ ad, oyuncu: konuklar[i] })),
      { ad: 'mino', oyuncu: null },
    ];
    const adet = kimler.length;

    const aci = (i: number) => -90 + (i * 360) / adet;
    const rad = (d: number) => (d * Math.PI) / 180;
    const dilimler = Array.from({ length: adet }, (_, i) => {
      const a0 = aci(i);
      const a1 = aci(i + 1);
      const noktalar = ['50% 50%'];
      for (let k = 0; k <= 10; k++) {
        const a = rad(a0 + ((a1 - a0) * k) / 10);
        noktalar.push(`${(50 + 72 * Math.cos(a)).toFixed(2)}% ${(50 + 72 * Math.sin(a)).toFixed(2)}%`);
      }
      const orta = rad((a0 + a1) / 2);
      const ic = h('div.mc-kd-ic', { style: `clip-path:polygon(${noktalar.join(',')})` }, dgResim('pasta-ust', '', ''));
      const dis = h('div.mc-kd', { style: `--dx:${(Math.cos(orta) * 9).toFixed(2)}%;--dy:${(Math.sin(orta) * 9).toFixed(2)}%` }, ic);
      return { dis, orta };
    });
    const bicakImg = dgResim('bicak', 'mc-kb-resim', 'Pasta spatulası');
    const bicak = h('div.mc-kb', {}, bicakImg);
    const pastaUst = h('div.mc-kesim-pasta', {}, ...dilimler.map((d) => d.dis), bicak);
    const kirintilar = h('div.mc-kesim-kirinti', {}, ...Array.from({ length: 9 }, (_, i) => h('i', { style: `--i:${i}` })));
    const tabakEl = kimler.map((k) => {
      const yuz = h(`div.mc-avatar${k.ad === 'mino' ? '.mino' : ''}`, { style: `--resim:url("${dgAvatarUrl(k.ad)}")` });
      const ad = dgKarakterAdi(k.ad);
      return h(
        'button.mc-kesim-yer',
        {
          type: 'button',
          'aria-label': cevir(ad + ' için bir dilim', 'A slice for ' + ad),
          'data-konuk': k.ad,
          'aria-pressed': 'false',
        },
        yuz,
        h('div.mc-kesim-tabakcik'),
      );
    });
    const yakin = h('div.mc-kesim', {}, h('div.mc-kesim-servis', {}, kirintilar, pastaUst), h('div.mc-kesim-tabaklar', {}, ...tabakEl));
    await sahne.kamera(50, 70, 1.35, 800);
    sahne.on.append(yakin);
    await bekle(60);
    yakin.classList.add('acik');
    await bekle(700);
    await soyle(D.kes_giris);
    gorevYaz('kesim');
    ui.ipucu('Dilini şaklat: tık tık!');

    // Boş tabaklarda sırayla gezen beyaz + pembe tıklanabilir hat (15 Aralık Ana Kuralı)
    let parlaIdx = 0;
    const parlaGuncelle = () => {
      const boslar = tabakEl.filter((el) => !el.classList.contains('dolu'));
      tabakEl.forEach((el) => delete el.dataset.dgParla);
      if (boslar.length) {
        boslar[parlaIdx % boslar.length].dataset.dgParla = '1';
        parlaIdx++;
      }
    };
    parlaGuncelle();
    const parlaTimer = window.setInterval(parlaGuncelle, 1200);

    const kes = async (cizgi: number) => {
      bicak.style.setProperty('--a', `${aci(cizgi) + 45}deg`);
      bicak.classList.add('gorunur');
      await bekle(170);
      bicakImg.animate(
        [{ transform: 'translate(-5%, -93%) scale(1)' }, { transform: 'translate(-5%, -93%) scale(0.9) translateY(4%)', offset: 0.45 }, { transform: 'translate(-5%, -93%) scale(1)' }],
        { duration: sure(260), easing: 'ease-in-out' },
      );
      efekt.cevir();
      await bekle(130);
      dilimler[(cizgi + adet - 1) % adet].dis.classList.add('kesik');
      dilimler[cizgi % adet].dis.classList.add('kesik');
    };
    const tasi = async (i: number, yer: number) => {
      const d = dilimler[i];
      d.dis.classList.add('kalkti');
      await bekle(280);
      const r = pastaUst.getBoundingClientRect();
      const tabakcik = tabakEl[yer].querySelector('.mc-kesim-tabakcik')!;
      const t = tabakcik.getBoundingClientRect();
      const olcek = Math.min(0.65, (t.width * 1.32) / r.width);
      const cx = r.left + r.width / 2 + Math.cos(d.orta) * r.width * 0.3 * olcek;
      const cy = r.top + r.height / 2 + Math.sin(d.orta) * r.height * 0.3 * olcek;
      const dx = t.left + t.width / 2 - cx;
      const dy = t.top + t.height * 0.18 - cy;
      await d.dis
        .animate(
          [
            { transform: 'translate(var(--dx), var(--dy)) scale(1)' },
            { transform: `translate(calc(var(--dx) + ${dx * 0.5}px), calc(var(--dy) + ${dy * 0.5 - r.height * 0.12}px)) scale(0.7)`, offset: 0.5 },
            { transform: `translate(${dx}px, ${dy}px) scale(${olcek})` },
          ],
          { duration: sure(560), easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'forwards' },
        )
        .finished.catch(() => undefined);
      kontrol();
      d.dis.remove();
      tabakcik.append(dgResim('dilim', '', 'Dilim'));
      tabakEl[yer].classList.remove('bekliyor');
      tabakEl[yer].classList.add('dolu');
      tabakEl[yer].setAttribute('aria-pressed', 'true');
      delete tabakEl[yer].dataset.dgParla;
      parlaGuncelle();
      nota(72 + i * 2, 0.35, 0.18);
      void kimler[yer].oyuncu?.figur('zipla', 1, 520);
    };

    const a = new Alkis({
      ...kulak.ayar,
      get taban() {
        return kulak.ayar.taban;
      },
      duyarlilik: kulak.ayar.duyarlilik + 6,
    });
    let kesilen = 0;
    let mesgul = false;
    let kesTik: ((dt: number) => void) | null = null;
    try {
      await gorev((coz) => {
        const tikla = async (secim?: number) => {
          if (mesgul || kesilen >= adet) return;
          const bos = (el: HTMLElement) => !el.classList.contains('dolu');
          const yer = secim !== undefined && bos(tabakEl[secim]) ? secim : tabakEl.findIndex(bos);
          if (yer === -1) return;
          mesgul = true;
          tabakEl[yer].classList.add('bekliyor');
          const i = kesilen++;
          if (i === 0) await kes(0);
          if (i < adet - 1) await kes(i + 1);
          bicak.classList.remove('gorunur');
          await tasi(i, yer);
          mesgul = false;
          if (kesilen === adet) coz();
        };
        const paylas = (yer?: number) =>
          void tikla(yer).catch((e) => {
            if (e !== iptal) throw e;
          });
        const bas = () => paylas();
        tabakEl.forEach((el, i) => {
          el.onclick = () => paylas(i);
        });
        a.onAlkis = bas;
        kesTik = () => a.tik();
        tikler.add(kesTik);
        kulak.dinle((o) => a.kare(o));
        dokunma = { bas, birak: () => undefined };
      });
    } finally {
      clearInterval(parlaTimer);
      gorevYaz(null);
    }
    kulak.dinle(null);
    if (kesTik) tikler.delete(kesTik);
    for (const el of tabakEl) el.onclick = null;
    dokunma = null;
    ui.ipucu(null);
    kirintilar.classList.add('gorunur');
    efektCal('yasasin', 2000);
    await soyle(D.kes_bitti);
    yakin.classList.remove('acik');
    pasta.replaceChildren(); // boş pasta ayağı kalkar: Mila'nın yüzü dansta ve finalde açık kalır
    sahne.koy(h('div.mc-dilimler', {}, dgResim('dilim', '', 'Dilim'), dgResim('dilim', '', 'Dilim')), { x: 50, y: masaUstu, w: masaEn, z: 7 });
    adaYer[1] = 24;
    oy.ada.koy(adaYer[0], adaYer[1]);
    await bekle(500);
    yakin.remove();
    konuklar.forEach((k, i) => setTimeout(() => k.poz('alkis', 1200), i * 110));
    await sahne.kamera(50, 50, 1, 900);
  }

  /** Dans: her alkış bir müzik vuruşu + koreografi */
  async function dans() {
    const herkes = [oy.ada, ...konuklar];
    const evler = new Map<DgOyuncu, [number, number]>([
      [oy.ada, adaYer],
      ...konuklar.map((k, i) => [k, [YER[konukAd[i]][0], YER[konukAd[i]][1]]] as [DgOyuncu, [number, number]]),
    ]);
    const yon = (k: DgOyuncu): 1 | -1 => ((evler.get(k)?.[0] ?? 50) < 50 ? -1 : 1);
    const topu = h('div.mc-disko-topu', {}, h('i.mc-dt-top'));
    const spotlar = h('div.mc-spotlar', {}, h('i'), h('i'), h('i'), h('i'));
    const isiltilar = h('div.mc-isiltilar', {}, ...Array.from({ length: 14 }, (_, i) => h('i', { style: `--i:${i};--x:${(i * 37) % 100};--y:${(i * 53) % 70}` })));
    sahne.on.prepend(spotlar, isiltilar, topu);
    await bekle(40);
    topu.classList.add('indi');
    await soyle(D.dans_giris);
    spotlar.classList.add('acik');
    isiltilar.classList.add('acik');
    sahne.los(true);
    gorevYaz('dans');
    ui.ipucu('Alkışla!');
    const a = new Alkis(kulak.ayar);
    const RENK = ['#ff7eb6', '#43d17a', '#63c5ff', '#a876f5', '#ff9e64', '#ff6da8'];
    const AKOR = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
    const BAS = [48, 53, 55, 48];
    const HEDEF = 12;
    let n = 0;
    let dansTik: ((dt: number) => void) | null = null;
    const topla = (hedef: 'ada' | 'ev') => {
      konuklar.forEach((k) => {
        const [x, y] = evler.get(k)!;
        void k.git(hedef === 'ada' ? x + (adaYer[0] - x) * 0.35 : x, y, 420);
      });
    };
    await gorev((coz) => {
      const vur = () => {
        if (n >= HEDEF) return;
        n++;
        ui.ilerleme(n, HEDEF);
        const olcu = Math.floor((n - 1) / 2) % AKOR.length;
        davul(n % 2 === 1, 0.35);
        nota(BAS[olcu], 0.4, 0.14);
        AKOR[olcu].forEach((m, i) =>
          setTimeout(() => {
            if (!omur.aborted) nota(m + 12, 0.35, 0.08);
          }, i * 60),
        );
        sahne.diskoRenk(RENK[n % RENK.length]);
        topu.classList.remove('parla');
        void topu.offsetWidth;
        topu.classList.add('parla');
        mino.tepki('dans', 0.8);
        if (n === HEDEF) {
          herkes.forEach((k, i) => setTimeout(() => void k.figur('takla', yon(k), 700), i * 70));
          setTimeout(coz, sure(1100));
          return;
        }
        if (n === 5) topla('ada');
        if (n === 9) topla('ev');
        if (n % 4 === 0) {
          [...herkes]
            .sort((p, q) => evler.get(p)![0] - evler.get(q)![0])
            .forEach((k, i) =>
              setTimeout(() => {
                k.poz('dans', 600);
                void k.figur('zipla', 1, 520);
              }, i * 110),
            );
          return;
        }
        const figur = FIGURLER[(n - 1) % (FIGURLER.length - 1)];
        herkes.forEach((k, i) =>
          setTimeout(() => {
            k.poz((['dans', 'alkis', 'dans2'] as const)[n % 3], 600);
            void k.figur(figur, yon(k), 640);
          }, (i * 37) % 110),
        );
      };
      a.onAlkis = vur;
      dansTik = () => a.tik();
      tikler.add(dansTik);
      kulak.dinle((o) => a.kare(o));
      dokunma = { bas: vur, birak: () => undefined };
    });
    gorevYaz(null);
    kulak.dinle(null);
    if (dansTik) tikler.delete(dansTik);
    dokunma = null;
    ui.ipucu(null);
    sahne.diskoRenk(null);
    konfeti(30, 30, 120);
    konfeti(70, 30, 120);
    efektCal('yasasin', 2200);
    spotlar.classList.remove('acik');
    isiltilar.classList.remove('acik');
    sahne.los(false);
    topu.classList.remove('indi');
    setTimeout(() => {
      spotlar.remove();
      isiltilar.remove();
      topu.remove();
    }, 1400);
  }
}

/** Sahneye dokunma (her adımın parmak karşılığı) — bölüm ekranı bağlar */
export let dokunma: { bas: () => void; birak: () => void } | null = null;
