// Canlı Resimde Bul sahneleri: A araba yıkama, B kapanmayan bavul, K dev karpuz (23 Aralık). Her sahnede kadro bir iş
// yapıyor; dokunulan her şeyin kendi hareketi var. Doğru olan işe karışır, yanlış olan kısa ve komik bir kaza çıkarır.
import { sahneEfekti as ses, type CanliSahne, type Parca } from './canli-sahne';

export interface Nesne {
  ad: string;
  /** Dokunma alanı bu parçayla birlikte hareket eder. */
  parca: Parca;
  /** Parçanın kutusunda yüzde: [sol, üst, sağ, alt] payı. */
  alan?: [number, number, number, number];
  tepki: () => Promise<void>;
  /** Ad yazısı bu kadar yukarıda durur: zıplayanın yüzünü örtmesin. */
  yaziUst?: number;
  /** Adından sonra karakterin sözü (kayıt adı). */
  soz?: string;
}
export interface CanliTanim {
  /** Aranan nesneler dizinin başındadır; kaçı doğru. */
  dogru: number; ustPay: number; gok: string; zemin: string;
  kur: (s: CanliSahne) => { nesneler: Nesne[]; son: () => Promise<void> };
}

const zipla = (p: Parca, boy = 60, sure = 520) => p.oyna([{}, { ox: 1.08, oy: .9, t: .14 }, { y: -boy, ox: .95, oy: 1.06, t: .5 }, { ox: 1.06, oy: .93, t: .84 }, {}], sure);
const salla = (p: Parca, d = 8, sure = 520) => p.oyna([{}, { d: -d }, { d }, { d: -d * .6 }, { d: d * .4 }, {}], sure);
/** Karakter olduğu yerde titrer: çizim dönmez, yalnız yana kayar. */
const titre = (p: Parca, x = 14, sure = 600) => p.oyna([{}, { x: -x }, { x }, { x: -x * .6 }, { x: x * .4 }, {}], sure);
const belir = (p: Parca, sure = 260) => p.oyna([{ s: .2, o: 0 }, { s: 1.12, o: 1, t: .7 }, { s: 1, o: 1 }], sure);

// ── A · Zıpzıp hortumu tutuyor, Lokum arabanın tepesinde köpürtüyor ──
function arabaYikama(s: CanliSahne) {
  const agac = s.parca('agac', 660, 1140, 20, { golge: .7 }).merkez(.5, 1);
  const top = s.parca('top', 800, 598, 22).merkez(.5, .5);
  const araba = s.parca('araba', 1230, 1300, 40, { pozlar: ['', 'temiz'], golge: 1.02 }).merkez(.5, 1);
  const lokum = s.parca('lokum', 1215, 748, 42, { pozlar: ['', 'sevinc'] });
  const zipzip = s.parca('zipzip', 2090, 1400, 50, { pozlar: ['', 'islak', 'birakti', 'sevinc', 'sasi'], golge: .7, kay: { '': { golge: -.12 }, islak: { cizim: .05, golge: -.12 } } });
  const su = s.parca('su', 0, 0, 44).merkez(1, .5);
  // Su, hortumun ağzından çıkar: ilk çizimin solundan %3, üstünden %60.
  su.tasi(zipzip.x - zipzip.w * .45 - su.w / 2, zipzip.y - zipzip.h * .4 + su.h / 2);
  const kova = s.parca('kova', 1640, 1450, 60, { golge: 1.05 });
  const ordek = s.parca('ordek', 830, 1450, 60, { golge: 1 });
  const ari = s.parca('ari', 1790, 690, 70);
  const sicrama = s.parca('sicrama', 1480, 1230, 45, { gizli: true }).merkez(.5, .5);
  const kopuk = s.parca('kopuk', 1230, 1000, 46, { gizli: true }).merkez(.5, .5);
  const dalga = s.parca('sicrama', 1230, 1030, 47, { gizli: true }).merkez(.5, .5);
  let topDalda = true;
  // Poz köpüğün arkasında değişir: köpük Lokum'u örter, sonra yukarı uçup dağılır (kuyruğun yön değiştirdiği görülmez).
  const kopukUcur = (ilk = 1.4) => void kopuk.oyna([{ s: ilk, o: 1 }, { y: -lokum.h * .8, s: .42, o: 1, t: .3 }, { x: -60, y: -lokum.h * 1.5, s: .36, o: 1, t: .7 },
    { x: 20, y: -lokum.h * 2.1, s: .3, o: 0 }], 1000, { fill: 'forwards' }).then(() => kopuk.goster(false));
  const kopukle = async (poz: '' | 'sevinc') => {
    if (lokum.poz === poz) return;
    kopuk.dur().tasi(lokum.x, lokum.y - lokum.h * .1).goster(true);
    await kopuk.oyna([{ s: .3 }, { s: 1.45, t: .8 }, { s: 1.4 }], 240, { fill: 'forwards' });
    lokum.dur().pozla(poz);
    kopukUcur();
  };
  // Hortumlu ve hortumsuz çizim arasında Zıpzıp'ı kendi sıçrattığı su örter.
  const hortumlu = (p: string) => p === '' || p === 'islak' || p === 'birakti';
  const islat = async (poz: '' | 'islak' | 'sevinc' | 'sasi') => {
    if (hortumlu(zipzip.poz) === hortumlu(poz)) { zipzip.dur().pozla(poz); return; }
    ses('su', .7); sicrama.dur().tasi(zipzip.x + 10, zipzip.y - zipzip.h * .06).katman(76).goster(true);
    await sicrama.oyna([{ s: .3 }, { s: 2.3, t: .85 }, { s: 2.25 }], 260, { fill: 'forwards' });
    zipzip.dur().pozla(poz);
    void sicrama.oyna([{ s: 2.25, o: 1 }, { s: 2.6, o: 0 }], 260, { fill: 'forwards' }).then(() => sicrama.goster(false));
  };
  const ov = () => lokum.dongu([{ x: -26 }, { x: 34 }, { x: -26 }], 900);
  const is = async () => {
    await Promise.all([kopukle(''), islat('')]);
    lokum.dur(); ov(); zipzip.dur().dongu([{}, { oy: 1.012 }, {}], 1500);
    su.goster(true).dongu([{ ox: 1, oy: 1 }, { ox: 1.05, oy: .9 }, { ox: .97, oy: 1.08 }, { ox: 1, oy: 1 }], 420);
  };
  const birak = () => { zipzip.dur(); su.dur().goster(false); };
  ari.dongu([{ y: 0 }, { x: -24, y: -26 }, { y: -6 }, { x: 22, y: -30 }, { y: 0 }], 2600);
  void is();
  return {
    nesneler: [
      { ad: 'Araba', yaziUst: 370, parca: araba, tepki: async () => {
        ses('korna2'); void lokum.dur().oyna([{}, { y: 80, t: .15 }, { y: -190, t: .4 }, { y: 44, t: .58 }, { y: -30, t: .75 }, {}], 1000);
        kopuk.dur().tasi(1500, 960).goster(true); void kopuk.oyna([{ s: .4, o: 1 }, { y: -170, s: 1.5, o: 1, t: .6 }, { y: -260, s: 1.7, o: 0 }], 900).then(() => kopuk.goster(false));
        await araba.oyna([{}, { oy: .86, ox: 1.05, t: .15 }, { y: -70, oy: 1.05, t: .35 }, { oy: .92, ox: 1.03, t: .55 }, { y: -22, t: .72 }, {}], 1000);
        lokum.dur(); ov();
      } },
      { ad: 'Arı', parca: ari, alan: [-14, -14, -14, -14], tepki: async () => {
        ses('kanat'); ari.dur();
        // Zıpzıp'ın burnuna konar: burun ayaktan yukarıda, kutunun ortasında.
        const bx = zipzip.x - ari.x, by = zipzip.y - zipzip.h * .62 - ari.y;
        await ari.oyna([{}, { x: -330, y: -170, d: -14, t: .25 }, { x: -120, y: 120, d: 10, t: .5 }, { x: 420, y: -60, d: -10, t: .74 }, { x: bx, y: by }], 1500, { fill: 'forwards' });
        birak(); await islat('sasi'); ses('hop'); await titre(zipzip, 14, 700); await s.dur(500);
        ses('kanat', .7); await ari.oyna([{ x: bx, y: by }, { x: bx * .4, y: by - 260 }, {}], 900); ari.dur();
        ari.dongu([{ y: 0 }, { x: -24, y: -26 }, { y: -6 }, { x: 22, y: -30 }, { y: 0 }], 2600); await is();
      } },
      { ad: 'Ağaç', parca: agac, alan: [15, 0, 4, 0], tepki: async () => {
        ses('hisir'); void agac.oyna([{}, { d: -4 }, { d: 4 }, { d: -3 }, { d: 2 }, {}], 900);
        if (!topDalda) return s.dur(900);
        topDalda = false; await salla(top, 10, 420); top.katman(58); ses('in');
        await top.oyna([{}, { x: 40, y: 850, d: 200, ox: 1.12, oy: .86, t: .4 }, { x: 110, y: 610, d: 320, t: .62 }, { x: 180, y: 850, d: 430, t: .84 }, { x: 210, y: 850, d: 480 }], 1500, { fill: 'forwards', easing: 'ease-in' });
        ses('boing', .7);
      } },
      { ad: 'Kova', parca: kova, soz: 'bul3-z-kova', tepki: async () => {
        birak(); zipzip.pozla(''); ses('hop');
        const kx = zipzip.x - kova.x, ky = zipzip.y - zipzip.h * .52 - kova.y; kova.katman(75);
        await kova.oyna([{}, { x: kx * .5, y: ky - 260, d: 120, t: .55 }, { x: kx, y: ky - kova.h, d: 180 }], 720, { fill: 'forwards' });
        ses('pof'); void titre(zipzip, 20, 1500);
        await kova.oyna([{ x: kx, y: ky - kova.h, d: 180 }, { x: kx - 24, y: ky - kova.h, d: 172 }, { x: kx + 24, y: ky - kova.h, d: 188 }, { x: kx, y: ky - kova.h, d: 180 }], 1500, { fill: 'forwards' });
        ses('hop'); await kova.oyna([{ x: kx, y: ky - kova.h, d: 180 }, { x: kx * .5, y: ky - 300, d: 300, t: .5 }, { d: 360 }], 640); kova.dur().katman(60);
        void zipla(kova, 20, 260); await is();
      } },
      { ad: 'Hortum', yaziUst: 350, parca: zipzip, alan: [62, 52, -6, -4], soz: 'bul3-z-hortum', tepki: async () => {
        birak(); zipzip.pozla('islak'); ses('su');
        const e = sicrama.dur().tasi(zipzip.x - zipzip.w * .08, zipzip.y - zipzip.h * .5).katman(76).goster(true);
        void e.oyna([{ s: .3, o: 1 }, { s: 1.25, o: 1, t: .4 }, { s: 1.5, o: 0 }], 800).then(() => e.goster(false));
        ses('gul1'); void kopukle('sevinc');
        await zipzip.oyna([{}, { x: 40, t: .12 }, { x: 14 }, { x: 34 }, { x: 10 }, {}], 1200);
        // Islanınca hortumu elinden bırakır: ellerine bakakalır, sonra yeniden alır.
        zipzip.dur().pozla('birakti'); ses('hop'); await zipzip.oyna([{ oy: .94, ox: 1.03 }, { oy: 1.03, ox: .99, t: .35 }, {}], 380); await s.dur(800); await is();
      } },
      { ad: 'Ördek', parca: ordek, tepki: async () => {
        ses('ordek'); await ordek.oyna([{}, { oy: .7, ox: 1.15, t: .12 }, { x: 90, y: -170, d: -12, t: .4 }, { x: 180, oy: .75, ox: 1.12, t: .6 }, { x: 90, y: -110, d: 10, t: .8 }, {}], 1300);
      } },
      { ad: 'Top', parca: top, tepki: async () => {
        if (topDalda) { ses('tukur'); void agac.oyna([{}, { d: 2 }, { d: -1 }, {}], 700); await top.oyna([{}, { y: 60, d: 50, t: .3 }, { y: -26, d: -40, t: .6 }, { y: 10, d: 12, t: .8 }, {}], 1000); return; }
        ses('boing', .7); await top.oyna([{ x: 210, y: 850, d: 480 }, { x: 230, y: 560, d: 600, t: .4 }, { x: 210, y: 850, d: 700, t: .8 }, { x: 210, y: 850, d: 720 }], 900, { fill: 'forwards' });
      } },
      { ad: 'Zıpzıp', yaziUst: 150, parca: zipzip, alan: [8, 0, 20, 10], tepki: async () => { birak(); await islat('sevinc'); ses('gul2'); await zipla(zipzip, 120, 700); await zipla(zipzip, 70, 500); await is(); } },
      { ad: 'Lokum', yaziUst: 130, parca: lokum, tepki: async () => { lokum.dur(); await kopukle('sevinc'); ses('gul1'); await zipla(lokum, 90, 600); await zipla(lokum, 50, 460); await is(); } },
    ] as Nesne[],
    son: async () => {
      birak(); lokum.dur(); ses('su');
      for (const [x, y] of [[960, 1180], [1520, 1220]]) {
        const e = sicrama.dur().tasi(x, y).katman(46).goster(true); await e.oyna([{ s: .3, o: 1 }, { s: 1.3, o: 1, t: .5 }, { s: 1.6, o: 0 }], 330);
      }
      sicrama.goster(false);
      // Köpüklü araba büyük suyun arkasında temizlenir; Lokum'un başındaki köpük de uçar.
      const zip = islat('sevinc'); dalga.goster(true); await dalga.oyna([{ s: .4 }, { s: 4, t: .85 }, { s: 3.9 }], 340, { fill: 'forwards' });
      araba.pozla('temiz'); lokum.pozla('sevinc'); kopuk.dur().tasi(lokum.x, lokum.y - lokum.h * .1).goster(true); kopukUcur(.6);
      void dalga.oyna([{ s: 3.9, o: 1 }, { s: 4.3, o: 0 }], 300, { fill: 'forwards' }).then(() => dalga.goster(false)); await zip; ses('zil');
      void zipzip.dongu([{}, { ox: 1.05, oy: .94, t: .15 }, { y: -110, t: .5 }, { ox: 1.05, oy: .94, t: .85 }, {}], 720);
      ses('korna2'); ses('yasasin');
      void lokum.oyna([{}, { y: 58, t: .15 }, { y: -100, t: .36 }, { y: 28, t: .6 }, {}], 1100);
      await araba.oyna([{}, { oy: .9, ox: 1.04, t: .15 }, { y: -46, t: .35 }, { oy: .95, t: .6 }, {}], 1100);
    },
  };
}

// ── B · Baba taşan bavulun üstünde oturuyor, Kino itiyor ──
function bavulKapanmiyor(s: CanliSahne) {
  const bisiklet = s.parca('bisiklet', 2110, 1190, 30, { golge: .95 }).merkez(.18, .98);
  const balon = s.parca('balon', 2230, 860, 28).merkez(.5, 1);
  const semsiye = s.parca('semsiye', 560, 1080, 24, { pozlar: ['', 'acik'], golge: .8 });
  semsiye.govde.style.rotate = '9deg'; // duvara yaslı durur
  const bavul = s.parca('bavul', 1330, 1360, 40, { pozlar: ['', 'kapali'], golge: 1.02 }).merkez(.5, 1);
  const otur = bavul.y - bavul.h * .86;
  // Baba kapağın önüne sarkan bacaklarıyla oturur; kutusunun altı ayaklarıdır.
  const baba = s.parca('baba', 1360, otur + 250, 46, { pozlar: ['', 'ucus'] }).merkez(.5, 1);
  const kino = s.parca('kino', 760, 1400, 50, { pozlar: ['', 'saskin', 'sevinc'], golge: .75 });
  const corap = s.parca('corap', 1735, 1310, 44).merkez(.5, 0);
  const sapka = s.parca('sapka', 1880, 1460, 60, { golge: 1 });
  const is = () => {
    baba.pozla('').dongu([{}, { y: 26, oy: .97 }, { y: 4 }, { y: 26, oy: .97 }, {}], 1300);
    bavul.dongu([{}, { oy: .955, ox: 1.012 }, { oy: .995 }, { oy: .955, ox: 1.012 }, {}], 1300);
    kino.pozla('').dongu([{}, { x: 20, d: 2 }, { x: 4 }, { x: 20, d: 2 }, {}], 1300);
  };
  const birak = () => { baba.dur(); bavul.dur(); kino.dur(); };
  balon.dongu([{ d: -3 }, { d: 4, y: -10 }, { d: -3 }], 2800); is();
  const kafa = (p: Parca) => p.y - p.h;
  return {
    nesneler: [
      { ad: 'Bavul', parca: bavul, alan: [0, 12, 0, 0], soz: 'bul3-b-ucus', tepki: async () => {
        birak(); await bavul.oyna([{}, { oy: .78, ox: 1.05 }], 260, { fill: 'forwards' });
        ses('boing'); baba.pozla('ucus'); kino.pozla('saskin'); void bavul.oyna([{ oy: .78, ox: 1.05 }, { oy: 1.16, ox: .97, t: .25 }, { oy: .94, t: .5 }, { oy: 1.04, t: .75 }, {}], 900);
        await baba.oyna([{}, { y: -340, d: -14, t: .4 }, { y: -350, d: 12, t: .52 }, { y: 0 }], 1500); ses('pof');
        await bavul.oyna([{}, { oy: .84, ox: 1.04, t: .3 }, { oy: 1.05, t: .65 }, {}], 460); bavul.dur(); is();
      } },
      { ad: 'Balon', parca: balon, alan: [-6, 0, -6, 34], tepki: async () => {
        ses('kayma', .7); balon.dur();
        void bisiklet.oyna([{}, { d: -20, t: .35 }, { d: -23, t: .6 }, {}], 1700);
        // İpin ucu gidonla birlikte kalkar: bisiklet arka tekerleğinin üstünde döner.
        await balon.oyna([{}, { x: -160, y: -87, d: 5, t: .35 }, { x: -187, y: -95, d: -4, t: .6 }, {}], 1700); ses('hop');
        void zipla(bisiklet, 24, 300); balon.dongu([{ d: -3 }, { d: 4, y: -10 }, { d: -3 }], 2800);
      } },
      { ad: 'Bisiklet', parca: bisiklet, tepki: async () => {
        ses('zil'); balon.dur(); void balon.oyna([{}, { x: -70, d: 9, t: .25 }, { x: 80, d: -11, t: .6 }, {}], 1300).then(() => balon.dongu([{ d: -3 }, { d: 4, y: -10 }, { d: -3 }], 2800));
        await bisiklet.oyna([{}, { x: -70, d: 3, t: .25 }, { x: 80, d: -4, t: .6 }, {}], 1300);
      } },
      { ad: 'Baba', parca: baba, alan: [0, 0, 0, 22], tepki: async () => {
        birak(); baba.pozla('ucus'); ses('gul2'); await zipla(baba, 110, 640); ses('pof', .6);
        void bavul.oyna([{}, { oy: .86, ox: 1.03 }, {}], 320); await zipla(baba, 60, 480); is();
      } },
      { ad: 'Çorap', parca: corap, soz: 'bul3-k-corap', tepki: async () => {
        kino.dur().pozla('saskin'); ses('boing', .6); corap.katman(75);
        const kx = kino.x - corap.x, ky = kino.y - 415 - (corap.y - corap.h); // şaşkın Kino'nun burnuna asılır
        await corap.oyna([{}, { x: kx * .45, y: -620, d: -230, t: .55 }, { x: kx, y: ky, d: -360 }], 900, { fill: 'forwards' });
        ses('lap'); await kino.oyna([{}, { d: -5 }, { d: 5 }, { d: -4 }, {}], 900); await s.dur(500);
        ses('hop'); await corap.oyna([{ x: kx, y: ky }, { x: kx * .5, y: -560, d: 200, t: .5 }, { d: 360 }], 760); corap.dur().katman(44); is();
      } },
      { ad: 'Şapka', parca: sapka, tepki: async () => {
        baba.dur(); ses('kayma'); sapka.katman(75);
        const bx = baba.x - sapka.x, by = kafa(baba) + baba.h * .1 - sapka.y;
        await sapka.oyna([{}, { x: bx * .4, y: by - 160, d: 380, t: .6 }, { x: bx, y: by, d: 720 }], 950, { fill: 'forwards' });
        ses('pof', .6); void baba.oyna([{}, { oy: .94, t: .4 }, {}], 300);
        // Şapka gözlerine iner, sonra geri fırlar.
        await sapka.oyna([{ x: bx, y: by }, { x: bx, y: by + baba.h * .13, d: 6 }, { x: bx, y: by + baba.h * .13, d: -6 }, { x: bx, y: by + baba.h * .13 }], 1100, { fill: 'forwards' });
        ses('hop'); await sapka.oyna([{ x: bx, y: by }, { x: bx * .4, y: by - 200, d: -300, t: .45 }, { d: -360 }], 800); sapka.dur().katman(60); is();
      } },
      { ad: 'Şemsiye', parca: semsiye, alan: [-20, 0, -20, 0], tepki: async () => {
        await salla(semsiye, 6, 300); semsiye.pozla('acik').katman(72); ses('pof'); await belir(semsiye, 240);
        void s.dur(300).then(() => ses('ruzgar'));
        await semsiye.oyna([{}, { x: 60, y: -300, d: 12, t: .3 }, { x: -30, y: -430, d: -12, t: .55 }, { x: 40, y: -200, d: 9, t: .8 }, {}], 2400);
        ses('hop'); semsiye.pozla('').katman(24); await zipla(semsiye, 30, 300);
      } },
      { ad: 'Kino', parca: kino, tepki: async () => { kino.dur().pozla('sevinc'); ses('gul1'); await zipla(kino, 120, 660); await zipla(kino, 70, 500); is(); } },
    ] as Nesne[],
    son: async () => {
      birak(); baba.pozla('ucus'); ses('boing', .7);
      await baba.oyna([{}, { y: -260, t: .5 }, { y: 0 }], 800, { easing: 'ease-in' });
      ses('gum'); bavul.pozla('kapali'); const fark = bavul.h * .14; baba.tasi(baba.x, baba.y + fark);
      void bavul.oyna([{ oy: .86, ox: 1.05 }, { oy: 1.04 }, {}], 460); kino.pozla('sevinc'); ses('yasasin');
      kino.dongu([{}, { ox: 1.05, oy: .94, t: .15 }, { y: -110, t: .5 }, { ox: 1.05, oy: .94, t: .85 }, {}], 720);
      await baba.oyna([{}, { y: -50, t: .3 }, { t: .6 }, { y: -26, t: .8 }, {}], 1000);
    },
  };
}

// ── K · Dede soldan, Duru sağdan itiyor: karpuz yerinden kıpırdamıyor ──
function devKarpuz(s: CanliSahne) {
  const arabasi = s.parca('el-arabasi', 2320, 1130, 26, { olc: .8, golge: .9 }).merkez(.2, 1);
  // Kuş el arabasının kenarına tüner.
  const kus = s.parca('kus', 2270, 1130 - arabasi.h + 14, 30, { pozlar: ['', 'ucan'] });
  const karpuz = s.parca('karpuz', 1340, 1340, 40, { pozlar: ['', 'yarim'], golge: .95 }).merkez(.5, .5);
  const dede = s.parca('dede', 800, 1380, 50, { pozlar: ['', 'sevinc', 'dustu'], golge: .8 });
  const duru = s.parca('duru', 1890, 1380, 50, { pozlar: ['', 'sevinc', 'saskin'], golge: .8 });
  const kapli = s.parca('kaplumbaga', 1500, 1452, 64, { pozlar: ['', 'kabuk'], golge: 1 }).merkez(.5, .6);
  const havuc = s.parca('havuc', 500, 1360, 32, { pozlar: ['', 'isirik'] });
  const is = () => {
    dede.pozla('').dongu([{}, { x: 18, d: 1.5 }, { x: 2 }, { x: 18, d: 1.5 }, {}], 1200);
    duru.pozla('').dongu([{}, { x: -18, d: -1.5 }, { x: -2 }, { x: -18, d: -1.5 }, {}], 1200);
    karpuz.dongu([{}, { ox: .97, oy: 1.03 }, {}, { ox: .97, oy: 1.03 }, {}], 1200);
  };
  const birak = () => { dede.dur(); duru.dur(); karpuz.dur(); };
  is();
  return {
    nesneler: [
      { ad: 'Karpuz', parca: karpuz, tepki: async () => {
        // Karpuz fırıl fırıl döner, iki yandan iten iki kişi de sırtüstü kalır.
        birak(); ses('kayma'); dede.pozla('dustu'); duru.pozla('saskin'); void zipla(dede, 70, 420); void zipla(duru, 60, 420);
        await karpuz.oyna([{}, { x: 150, d: 100, t: .28 }, { x: -140, d: -90, t: .66 }, { x: 0, d: 0 }], 1700); ses('gum', .6);
        await s.dur(400); is();
      } },
      { ad: 'Kaplumbağa', parca: kapli, alan: [-6, -10, -6, -4], tepki: async () => {
        kapli.pozla('kabuk'); ses('hop'); await zipla(kapli, 40, 300); ses('kayma', .7);
        await kapli.oyna([{}, { x: -260, ox: -1, t: .25 }, { x: -330, ox: 1, t: .5 }, { x: -120, ox: -1, t: .75 }, { x: 0, ox: 1 }], 1700); await s.dur(350);
        kapli.pozla(''); await belir(kapli, 200);
      } },
      { ad: 'Kuş', parca: kus, alan: [-14, -10, -14, -10], tepki: async () => {
        kus.pozla('ucan').katman(80); ses('kus');
        await kus.oyna([{}, { x: 90, y: -300, d: -10, t: .22 }, { x: 90, y: -310, ox: -1, d: 8, t: .27 }, { x: -900, y: -420, ox: -1, d: 4, t: .58 }, { x: -900, y: -410, d: -6, t: .63 }, { x: -200, y: -220, d: 6, t: .88 }, {}], 2300);
        kus.pozla('').katman(30); void zipla(kus, 24, 260);
      } },
      { ad: 'Havuç', parca: havuc, soz: 'bul3-d-havuc', tepki: async () => {
        ses('hisir'); await salla(havuc, 7, 420); ses('in');
        await havuc.oyna([{}, { y: 60, oy: .7, t: .4 }, { y: 90, oy: .02, o: 0 }], 380, { fill: 'forwards' }); await s.dur(260);
        ses('gegir'); await s.dur(380); havuc.pozla('isirik'); ses('pof', .7);
        await havuc.oyna([{ y: 90, oy: .02, o: 1 }, { y: -90, oy: 1.12, o: 1, t: .55 }, { y: 0, oy: 1, o: 1 }], 420, { fill: 'forwards' });
        dede.dur().pozla('sevinc'); await zipla(dede, 24, 400); await s.dur(700); is();
      } },
      { ad: 'El arabası', parca: arabasi, tepki: async () => {
        // Tünediği yer devrilince kuş havalanır, araba durunca geri konar.
        ses('tukur'); kus.pozla('ucan'); void kus.oyna([{}, { x: -20, y: -190, d: -8, t: .3 }, { x: 10, y: -230, d: 6, t: .6 }, { x: 0, y: -150, t: .85 }, {}], 1900).then(() => kus.pozla(''));
        await arabasi.oyna([{}, { d: 34, t: .3 }, { d: 27, t: .42 }, { d: 32, t: .6 }, { d: -4, t: .85 }, {}], 1300); ses('gum', .5);
      } },
      { ad: 'Dede', parca: dede, soz: 'bul3-d-ters', tepki: async () => { dede.dur().pozla('sevinc'); ses('gul2'); await zipla(dede, 60, 560); await zipla(dede, 34, 420); await s.dur(500); is(); } },
      { ad: 'Duru', parca: duru, tepki: async () => { duru.dur().pozla('sevinc'); ses('gul1'); await zipla(duru, 120, 660); await zipla(duru, 70, 480); is(); } },
    ] as Nesne[],
    son: async () => {
      birak(); await karpuz.oyna([{}, { ox: .86, oy: 1.1 }, { ox: 1.12, oy: .9 }, { ox: .84, oy: 1.12 }], 700, { fill: 'forwards' });
      ses('gum'); karpuz.dur().pozla('yarim'); void belir(karpuz, 260); dede.pozla('sevinc'); duru.pozla('sevinc'); ses('yasasin');
      duru.dongu([{}, { ox: 1.05, oy: .94, t: .15 }, { y: -110, t: .5 }, { ox: 1.05, oy: .94, t: .85 }, {}], 720);
      kus.pozla('ucan'); void kus.oyna([{}, { x: -40, y: -200, ox: -1, t: .12 }, { x: -930, y: -260, ox: -1, t: .5 }, { x: -930, y: -230, ox: -1, t: .72 }, { x: -900, y: -240, t: .77 }, {}], 2400).then(() => kus.pozla(''));
      await zipla(dede, 70, 600); await zipla(dede, 40, 460);
    },
  };
}

export const CANLI: Record<string, CanliTanim> = {
  '01': { dogru: 3, ustPay: .72, gok: '#7fd3fd', zemin: '#fedbc3', kur: arabaYikama },
  '02': { dogru: 4, ustPay: .72, gok: '#fef574', zemin: '#fda654', kur: bavulKapanmiyor },
  '14': { dogru: 3, ustPay: .72, gok: '#70cffd', zemin: '#e3985d', kur: devKarpuz },
};
