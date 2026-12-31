// 2.4 Tahterevalli (Hat 2 · Piknik) — Eşitlik, tartma ve Hat 1 Balon Arabası'nın parka gelişi!
// 2. Rapor:
//  - Tek fizik: yükseklik/ağırlık = eşya − balon (her arkadaş ve çuval 1, sepet 2, karpuz 3, sandık 5).
//  - Durak 1: Karpuzu (3) arkadaşlarla tart, ağırlık etiketi karpuza yapışsın!
//  - Durak 2: Sandık/karpuz karşısına çuval ve arkadaş ekleyip dengele!
//  - Durak 3: Eklenecek çuval kalmaz -> Hat 1 Balon Arabası parka gelir! Ağır sandığa (5) balon bağlayıp (-1) eşitle!
//  - Takoz çekilince ağır taraf "güm" diye iner, hafif taraf ağacın dalındaki kuş yuvasına fırlar; 5 balon bağlanan sandık havada sallanır!
import {
  balonResmi,
  buyukMu,
  kayitOku,
  oyunTamamla,
  tr,
  type BalonRengi,
  type EkranId,
} from './durum';
import {
  bekle,
  bitisCubugu,
  cerenYardimGoster,
  dokunDugme,
  duraklariGoster,
  esnekVur,
  ipucuYoneticisi,
  koy,
  kutlamaSac,
  olcekAl,
  parabolUcur,
  patlamaGoster,
  pufGoster,
  px,
  resim,
  sayacPlaka,
} from './ortak-ui';
import { efektCal, katCani, sesliSoyle } from './ses';

interface AgirlikOge {
  id: number;
  tur: 'karpuz' | 'sepet' | 'sandik' | 'cuval' | 'lokum' | 'mino' | 'zipzip' | 'bulut';
  deger: number;
  src: string;
  alkisSrc?: string;
  sabit: boolean;
  etiketli: boolean;
  w: number;
  h: number;
}

interface TeraziDurak {
  tip: 'tart' | 'dengele' | 'balon';
  solBas: Array<Omit<AgirlikOge, 'id'>>;
  sagBas: Array<Omit<AgirlikOge, 'id'>>;
  tepsi: Array<Omit<AgirlikOge, 'id'>>;
  balonArabaVar: boolean;
  sesAnahtar: string;
  baslikTr: string;
  baslikEn: string;
}

const OGE = {
  karpuz: (sabit = true, etiketli = true): Omit<AgirlikOge, 'id'> => ({
    tur: 'karpuz',
    deger: 3,
    src: '/assets/matematik/bagaj/karpuz.webp',
    sabit,
    etiketli,
    w: 112,
    h: 90,
  }),
  sepet: (sabit = true): Omit<AgirlikOge, 'id'> => ({
    tur: 'sepet',
    deger: 2,
    src: '/assets/matematik/hat2/sepet-2.webp',
    sabit,
    etiketli: true,
    w: 112,
    h: 104,
  }),
  sandik: (sabit = true): Omit<AgirlikOge, 'id'> => ({
    tur: 'sandik',
    deger: 5,
    src: '/assets/matematik/hat2/sandik-5.webp',
    sabit,
    etiketli: true,
    w: 122,
    h: 120,
  }),
  cuval: (): Omit<AgirlikOge, 'id'> => ({
    tur: 'cuval',
    deger: 1,
    src: '/assets/matematik/hat2/cuval-1.webp',
    sabit: false,
    etiketli: false,
    w: 84,
    h: 92,
  }),
  lokum: (sabit = false): Omit<AgirlikOge, 'id'> => ({
    tur: 'lokum',
    deger: 1,
    src: '/assets/matematik/uctu/lokum-hazir.webp',
    alkisSrc: '/assets/matematik/uctu/lokum-alkis.webp',
    sabit,
    etiketli: false,
    w: 98,
    h: 132,
  }),
  mino: (sabit = false): Omit<AgirlikOge, 'id'> => ({
    tur: 'mino',
    deger: 1,
    src: '/assets/matematik/uctu/mino-hazir.webp',
    alkisSrc: '/assets/matematik/uctu/mino-alkis.webp',
    sabit,
    etiketli: false,
    w: 98,
    h: 132,
  }),
  zipzip: (sabit = false): Omit<AgirlikOge, 'id'> => ({
    tur: 'zipzip',
    deger: 1,
    src: '/assets/matematik/uctu/zipzip-hazir.webp',
    alkisSrc: '/assets/matematik/uctu/zipzip-alkis.webp',
    sabit,
    etiketli: false,
    w: 98,
    h: 132,
  }),
  bulut: (sabit = false): Omit<AgirlikOge, 'id'> => ({
    tur: 'bulut',
    deger: 1,
    src: '/assets/matematik/uctu/bulut-hazir.webp',
    alkisSrc: '/assets/matematik/uctu/bulut-alkis.webp',
    sabit,
    etiketli: false,
    w: 98,
    h: 132,
  }),
};

export function tahterevalliKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const renkHavuzu: BalonRengi[] = kayit.akan.balonRenkleri.length ? kayit.akan.balonRenkleri : ['kirmizi', 'mavi'];

  const duraklar: TeraziDurak[] = buyuk
    ? [
        {
          tip: 'tart',
          solBas: [OGE.karpuz(true, false)],
          sagBas: [],
          tepsi: [OGE.lokum(), OGE.mino(), OGE.zipzip(), OGE.bulut()],
          balonArabaVar: false,
          sesAnahtar: 'terazi_basla',
          baslikTr: 'Karpuz kaç arkadaş ağırlığında? Sağ tarafa arkadaş oturt, takozu çek!',
          baslikEn: 'How many friends equal the watermelon? Seat friends on the right, then pull the wedge!',
        },
        {
          tip: 'dengele',
          solBas: [OGE.sandik(true), OGE.sepet(true)], // 5 + 2 = 7
          sagBas: [OGE.karpuz(true, true)], // 3 -> 4 eksik!
          tepsi: [OGE.cuval(), OGE.cuval(), OGE.cuval(), OGE.lokum(), OGE.mino()],
          balonArabaVar: false,
          sesAnahtar: 'terazi_basla',
          baslikTr: 'Sol taraf ağır! Sağ tarafa çuval ve arkadaş ekleyip tahterevalliyi dengele!',
          baslikEn: 'Left side is heavy! Add sacks and friends on the right to balance!',
        },
        {
          tip: 'balon',
          solBas: [OGE.sandik(true)], // 5
          sagBas: [OGE.lokum(true), OGE.mino(true)], // 2 -> 1 çuval + 2 balon VEYA 3 balon!
          tepsi: [OGE.cuval()],
          balonArabaVar: true,
          sesAnahtar: 'terazi_balon',
          baslikTr: 'Balon Arabası parka geldi! Ağır sandığa balon bağla, her balon 1 azaltır!',
          baslikEn: 'The Balloon Cart is here! Tie balloons to the heavy crate — each lifts 1!',
        },
      ]
    : [
        {
          tip: 'tart',
          solBas: [OGE.karpuz(true, false)], // 3
          sagBas: [],
          tepsi: [OGE.lokum(), OGE.mino(), OGE.zipzip(), OGE.bulut()],
          balonArabaVar: false,
          sesAnahtar: 'terazi_basla',
          baslikTr: 'Karpuzu tartalım! Sağ tarafa arkadaşları oturt, sonra pembe takozu çek!',
          baslikEn: 'Let’s weigh the watermelon! Seat friends on the right, then pull the wedge!',
        },
        {
          tip: 'dengele',
          solBas: [OGE.sandik(true)], // 5
          sagBas: [OGE.sepet(true)], // 2 -> 3 eksik!
          tepsi: [OGE.cuval(), OGE.cuval(), OGE.lokum(), OGE.mino()],
          balonArabaVar: false,
          sesAnahtar: 'terazi_basla',
          baslikTr: 'Sandık ağır geldi! Sağ tarafa çuval ve arkadaş ekleyip eşitle!',
          baslikEn: 'The crate is heavy! Add sacks and friends to balance both sides!',
        },
        {
          tip: 'balon',
          solBas: [OGE.sandik(true)], // 5
          sagBas: [OGE.lokum(true), OGE.mino(true)], // 2 -> 3 balon gerekir!
          tepsi: [],
          balonArabaVar: true,
          sesAnahtar: 'terazi_balon',
          baslikTr: 'Eklenecek çuval kalmadı! Sandığa balon bağla, her balon 1 hafifletir!',
          baslikEn: 'No more sacks! Tie balloons to the crate — each balloon lifts 1!',
        },
      ];

  let aktifDurak = 0;
  let solOgeler: AgirlikOge[] = [];
  let sagOgeler: AgirlikOge[] = [];
  let tepsiOgeler: AgirlikOge[] = [];
  let solBalonlar: BalonRengi[] = [];
  let sonrakiId = 1;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Canlı Park Çayırı (`park-yol-fon.webp`) + Sağda Büyük Park Ağacı ve Kuş Yuvası (`uctu/agac.webp`, `yuva.webp`)!
  kok.append(resim('/assets/matematik/hat2/park-yol-fon.webp', 'fon-meydan'));

  const agac = resim('/assets/matematik/uctu/agac.webp');
  koy(agac, 1140, 26, 470, 624);
  agac.style.zIndex = '4';
  const yuva = resim('/assets/matematik/uctu/yuva.webp');
  koy(yuva, 1265, 224, 152, 92);
  yuva.style.zIndex = '5';
  const kus = resim('/assets/matematik/uctu/kus-bak.webp', 'canli-nefes');
  koy(kus, 1304, 168, 78, 74);
  kus.style.zIndex = '6';
  kok.append(agac, yuva, kus);

  // Katmanlar
  const sahneKatman = document.createElement('div');
  sahneKatman.className = 'katman';
  koy(sahneKatman, 0, 0, 1600, 960);
  sahneKatman.style.zIndex = '10';
  kok.append(sahneKatman);

  // 2. Tahterevalli Düzeneği (merkez x=790, y=580)
  const mesnet = resim('/assets/matematik/uctu/mesnet.webp');
  koy(mesnet, 728, 566, 126, 136);
  mesnet.style.zIndex = '11';
  sahneKatman.append(mesnet);

  // Dönen kalas grubu (ortadan döner!)
  const kalasGrup = document.createElement('div');
  kalasGrup.className = 'katman';
  koy(kalasGrup, 320, 410, 940, 220);
  kalasGrup.style.transformOrigin = '50% 180px';
  kalasGrup.style.transition = 'rotate 0.62s cubic-bezier(0.22, 1.28, 0.36, 1)';
  kalasGrup.style.zIndex = '12';
  sahneKatman.append(kalasGrup);

  const kalas = resim('/assets/matematik/uctu/kalas.webp');
  koy(kalas, 20, 152, 900, 52);
  kalasGrup.append(kalas);

  const solKefe = document.createElement('div');
  solKefe.className = 'katman';
  koy(solKefe, 36, -60, 320, 240);

  const sagKefe = document.createElement('div');
  sagKefe.className = 'katman';
  koy(sagKefe, 584, -60, 320, 240);

  const balonKefe = document.createElement('div');
  balonKefe.className = 'katman';
  koy(balonKefe, 20, -250, 360, 240);
  balonKefe.style.zIndex = '16';

  kalasGrup.append(solKefe, sagKefe, balonKefe);

  // Çekilebilir Pembe/Ahşap Takoz (`destek.webp` — çekince tahterevalli serbest kalır!)
  const takozBtn = dokunDugme(
    '/assets/matematik/uctu/destek.webp',
    tr('Takozu çek ve dene!', 'Pull the wedge and test!'),
    () => void dengeyiDene(),
    'vurgulu',
  );
  koy(takozBtn, 728, 684, 132, 114);
  takozBtn.style.zIndex = '18';
  sahneKatman.append(takozBtn);

  // Hat 1 Balon Arabası (Durak 3'te parka girer!)
  const arabaKap = document.createElement('div');
  arabaKap.className = 'katman';
  koy(arabaKap, 22, 344, 290, 314);
  arabaKap.style.zIndex = '19';
  arabaKap.hidden = true;
  const arabaBtn = dokunDugme(
    '/assets/matematik/ortak/balon-arabasi.webp',
    tr('Sandığa balon bağla (-1)', 'Tie balloon to crate (-1)'),
    () => balonBagla(),
    'vurgulu',
  );
  koy(arabaBtn, 0, 0, 276, 298);
  arabaKap.append(arabaBtn);
  sahneKatman.append(arabaKap);

  // Alt tepsi (`kurdele-tepsi.webp`) + Duru + Ağaca fırlayan Lokum
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 356, 796, 888, 150);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const tepsiKatman = document.createElement('div');
  tepsiKatman.className = 'katman';
  koy(tepsiKatman, 0, 0, 1600, 960);
  tepsiKatman.style.zIndex = '20';
  kok.append(tepsiKatman);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 54, 434, 184, 246);
  duru.hidden = true;
  duru.style.zIndex = '22';

  const yuvaLokum = resim('/assets/matematik/uctu/lokum-yuva-sasir.webp');
  koy(yuvaLokum, 1260, 118, 164, 152);
  yuvaLokum.hidden = true;
  yuvaLokum.style.zIndex = '22';

  const toz = resim('/assets/matematik/uctu/toz-a.webp');
  koy(toz, 350, 620, 168, 108);
  toz.hidden = true;
  toz.style.zIndex = '21';

  kok.append(duru, yuvaLokum, toz);

  const solNet = () => Math.max(0, solOgeler.reduce((t, o) => t + o.deger, 0) - solBalonlar.length);
  const sagNet = () => sagOgeler.reduce((t, o) => t + o.deger, 0);

  function balonBagla() {
    if (mesgul || solBalonlar.length >= 6) return;
    ipucu.gizle();
    const r = renkHavuzu[solBalonlar.length % renkHavuzu.length];
    solBalonlar.push(r);
    efektCal('uc', 1.05 + solBalonlar.length * 0.05, 0.85);
    katCani(solBalonlar.length);
    esnekVur(arabaBtn, 0.9);
    pufGoster(kok, 154, 336, 102);
    sahneyiCiz();
  }

  async function balonPatlat(idx: number) {
    if (mesgul) return;
    const btn = balonKefe.querySelectorAll<HTMLElement>('button')[idx];
    const r = btn?.getBoundingClientRect();
    const sr = kok.getBoundingClientRect();
    solBalonlar.splice(idx, 1);
    if (r) {
      await patlamaGoster(kok, (r.left + r.width / 2 - sr.left) / olcekAl(), (r.top + r.height / 2 - sr.top) / olcekAl(), 116);
    } else {
      efektCal('pat1', 1, 0.9);
    }
    sahneyiCiz();
  }

  function sagTarafaEkle(oge: AgirlikOge) {
    if (mesgul || sagOgeler.length >= 6) return;
    ipucu.gizle();
    const idx = tepsiOgeler.indexOf(oge);
    if (idx < 0) return;
    tepsiOgeler.splice(idx, 1);
    sagOgeler.push(oge);
    efektCal('tak', 1.15, 0.9);
    katCani(sagNet());
    sahneyiCiz();
    esnekVur(sagKefe, 0.7);
  }

  function sagTaraftanCikar(oge: AgirlikOge) {
    if (mesgul || oge.sabit) return;
    const idx = sagOgeler.indexOf(oge);
    if (idx < 0) return;
    sagOgeler.splice(idx, 1);
    tepsiOgeler.push(oge);
    efektCal('kay', 1.1, 0.8);
    sahneyiCiz();
  }

  function sahneyiCiz(mutlu = false) {
    solKefe.replaceChildren();
    sagKefe.replaceChildren();
    balonKefe.replaceChildren();
    tepsiKatman.replaceChildren();

    // Sol kefe öğeleri (sandık, karpuz, sepet — ağırlık plakalı!)
    solOgeler.forEach((o, i) => {
      const im = resim(mutlu && o.alkisSrc ? o.alkisSrc : o.src);
      const x = 32 + i * 116;
      const y = 216 - o.h;
      koy(im, x, y, o.w, o.h);
      solKefe.append(im);
      if (o.etiketli) {
        const plaka = sayacPlaka(o.deger, 64, 48);
        koy(plaka, x + Math.round((o.w - 64) / 2), y + o.h - 46);
        solKefe.append(plaka);
      }
    });

    // Sol kefeye bağlı Hat 1 balonları (her biri -1!)
    solBalonlar.forEach((renk, bi) => {
      const b = dokunDugme(
        balonResmi(renk),
        tr('Balonu patlat', 'Pop balloon'),
        () => void balonPatlat(bi),
        'balon-suz',
      );
      const bx = 36 + (bi % 3) * 76 + Math.floor(bi / 3) * 24;
      const by = 88 - Math.floor(bi / 3) * 66;
      koy(b, bx, by, 76, 94);
      const ip = resim('/assets/matematik/balon/ip-0.webp');
      koy(ip, 24, 90, 28, 124);
      b.append(ip);
      balonKefe.append(b);
    });

    // Sağ kefe öğeleri (sabit değilse dokunup tepsiye geri alınabilir!)
    sagOgeler.forEach((o, i) => {
      const adim = sagOgeler.length > 3 ? 64 : 84;
      const x = 18 + i * adim;
      const y = 218 - o.h;
      if (o.sabit || mutlu) {
        const im = resim(mutlu && o.alkisSrc ? o.alkisSrc : o.src);
        koy(im, x, y, o.w, o.h);
        sagKefe.append(im);
      } else {
        const btn = dokunDugme(o.src, tr('Geri al', 'Remove'), () => sagTaraftanCikar(o));
        koy(btn, x, y, o.w, o.h);
        sagKefe.append(btn);
      }
      if (o.etiketli) {
        const plaka = sayacPlaka(o.deger, 62, 46);
        koy(plaka, x + Math.round((o.w - 62) / 2), y + o.h - 46);
        sagKefe.append(plaka);
      }
    });

    // Alt tepsi öğeleri (sürükle-bırak VEYA tek dokunuşla sağ kefeye yerleşir!)
    const n = tepsiOgeler.length;
    tepsiBg.hidden = n === 0;
    const adim = n <= 4 ? 172 : 146;
    const basX = 800 - ((n - 1) * adim) / 2 - 48;
    tepsiOgeler.forEach((o, i) => {
      const homeX = basX + i * adim;
      const homeY = 812 + Math.max(0, 122 - o.h);
      const btn = dokunDugme(o.src, tr('Tahterevalliye koy', 'Place on seesaw'));
      koy(btn, homeX, homeY, o.w, o.h);

      let start: [number, number] | null = null;
      let moved = 0;
      btn.addEventListener('pointerdown', (e) => {
        if (mesgul) return;
        e.preventDefault();
        ipucu.gizle();
        btn.setPointerCapture(e.pointerId);
        start = [e.clientX, e.clientY];
        moved = 0;
        btn.classList.add('tutulu');
        efektCal('tak', 1.2, 0.8);
      });
      btn.addEventListener('pointermove', (e) => {
        if (!start) return;
        const dx = (e.clientX - start[0]) / olcekAl();
        const dy = (e.clientY - start[1]) / olcekAl();
        moved = Math.max(moved, Math.hypot(dx, dy));
        koy(btn, homeX + dx, homeY + dy);
        btn.style.rotate = `${Math.max(-14, Math.min(14, dx / 22))}deg`;
      });
      const drop = (e: PointerEvent) => {
        if (!start) return;
        start = null;
        btn.classList.remove('tutulu');
        btn.style.rotate = '';
        const sr = kok.getBoundingClientRect();
        const sy = (e.clientY - sr.top) / olcekAl();
        if (moved < 18 || sy < 720) {
          sagTarafaEkle(o);
          return;
        }
        efektCal('yay', 1.3, 0.5);
        sahneyiCiz();
      };
      btn.addEventListener('pointerup', drop);
      btn.addEventListener('pointercancel', drop);
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') sagTarafaEkle(o);
      });
      tepsiKatman.append(btn);
    });

    const ayar = duraklar[aktifDurak];
    arabaKap.hidden = !ayar.balonArabaVar;
    arabaBtn.disabled = mesgul || solBalonlar.length >= 6;
    takozBtn.disabled = mesgul;
  }

  async function dengeyiDene() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    yuvaLokum.hidden = true;
    takozBtn.disabled = true;

    // Takoz kenara kayar!
    efektCal('kol', 1.15, 0.9);
    takozBtn.animate([{ translate: '0 0' }, { translate: '0 64px', opacity: 0.3 }], {
      duration: 280,
      fill: 'forwards',
    });
    await bekle(240);
    if (durduruldu) return;

    const sol = solNet();
    const sag = sagNet();

    if (sol === sag) {
      // TAM DENGE!!
      // Durak 1 ise karpuza kalıcı ağırlık etiketi (3) yapışır!
      if (duraklar[aktifDurak].tip === 'tart') {
        solOgeler.forEach((o) => {
          o.etiketli = true;
        });
      }
      sahneyiCiz(true);
      kalasGrup.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '0deg' }], {
        duration: 920,
        easing: 'ease-in-out',
      });
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      esnekVur(duru, 1);
      sesliSoyle(
        'terazi_tam',
        duraklar[aktifDurak].tip === 'tart'
          ? 'Tam dengede! Karpuz tam üç arkadaş ağırlığında!'
          : 'Harika! İki taraf da tam dengede!',
        duraklar[aktifDurak].tip === 'tart'
          ? 'Perfect balance! The watermelon equals three friends!'
          : 'Awesome! Both sides are perfectly balanced!',
      );
      kutlamaSac(kok);
      await bekle(1550);
      if (durduruldu) return;

      aktifDurak++;
      if (aktifDurak >= duraklar.length) {
        duraklariGoster(duraklar.length, duraklar.length);
        oyunTamamla('tahterevalli');
        sesliSoyle('son', 'Süper! Serbest Meydan açıldı — şimdi Uçurtma zamanı!', 'Super! Free Playground unlocked — now Symmetry Kite!');
        bitisCubugu(
          kok,
          () => {
            aktifDurak = 0;
            durakBaslat();
          },
          {
            etiketTr: 'Uçurtma!',
            etiketEn: 'Symmetry Kite!',
            git: () => git('ucurtma'),
          },
        );
        mesgul = false;
        return;
      }

      mesgul = false;
      durakBaslat();
      return;
    }

    // DENGESİZ KOMEDİ!!
    hataSayisi++;
    const solAgir = sol > sag;
    kalasGrup.style.rotate = solAgir ? '-18deg' : '18deg';
    efektCal('yay', 0.78, 1);
    efektCal('kikir', 1, 0.95);

    // Toz bulutu ağır inen tarafta patlar!
    toz.hidden = false;
    koy(toz, solAgir ? 330 : 1090, 624, 168, 108);
    toz.animate([{ scale: 0.4, opacity: 1 }, { scale: 1.2, opacity: 0 }], { duration: 640, fill: 'forwards' });

    if (solAgir) {
      // Sağdaki arkadaş kuş yuvasına fırlar (kalastan görünmez olur — çift karakter YOK!)
      const ucan = sagKefe.firstElementChild as HTMLElement | null;
      if (sagOgeler.length > 0) {
        if (ucan) ucan.style.opacity = '0';
        await parabolUcur(kok, '/assets/matematik/uctu/lokum-uc-yukari.webp', [1090, 440], [1335, 196], {
          w: 118,
          h: 138,
          yay: 180,
          sureMs: 520,
          don: 24,
        });
        if (durduruldu) return;
        yuvaLokum.hidden = false;
        esnekVur(yuvaLokum, 1.1);
        kus.src = '/assets/matematik/uctu/kus-gul.webp';
      }
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'terazi_uc',
        duraklar[aktifDurak].balonArabaVar
          ? 'Güm! Sol taraf hâlâ ağır! Sandığa biraz daha balon bağla!'
          : 'Güm! Sol taraf ağır geldi, sağ tarafa biraz daha ekle!',
        duraklar[aktifDurak].balonArabaVar
          ? 'Boom! Left side is still heavy! Tie more balloons to the crate!'
          : 'Boom! Left side was heavier — add more on the right!',
      );
    } else {
      // Sağ ağır (veya 5 balon bağlanan sandık sıfırlanıp havalandı!)
      if (solBalonlar.length >= 5) {
        solKefe.animate([{ translate: '0 0' }, { translate: '0 -130px' }], { duration: 600, fill: 'forwards' });
      }
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'terazi_uc',
        solBalonlar.length > 0
          ? 'Hop! Çok balon bağladın, sandık havalandı! Bir balona dokun, patlat!'
          : 'Güm! Sağ taraf ağır geldi, birini çıkaralım!',
        solBalonlar.length > 0
          ? 'Whoops! Too many balloons — the crate floated! Tap a balloon to pop it!'
          : 'Boom! Right side is too heavy — let’s take one off!',
      );
    }

    if (hataSayisi >= 2) {
      cerenYardimGoster(
        kok,
        duraklar[aktifDurak].balonArabaVar
          ? `Sol taraf ${sol}, sağ taraf ${sag}! Eşit olana kadar balon bağla veya patlat.`
          : `Sol taraf ${sol}, sağ taraf ${sag}! İki taraf aynı sayı olunca dengelenir.`,
        duraklar[aktifDurak].balonArabaVar
          ? `Left is ${sol}, right is ${sag}! Tie or pop balloons until both sides match.`
          : `Left is ${sol}, right is ${sag}! Balance happens when both sides are equal.`,
      );
    }

    await bekle(1850);
    if (durduruldu) return;
    kalasGrup.style.rotate = '0deg';
    solKefe.getAnimations().forEach((a) => a.cancel());
    takozBtn.getAnimations().forEach((a) => a.cancel());
    yuvaLokum.hidden = true;
    sagKefe.querySelectorAll<HTMLElement>('*').forEach((el) => {
      el.style.opacity = '';
    });
    toz.hidden = true;
    kus.src = '/assets/matematik/uctu/kus-bak.webp';
    mesgul = false;
    sahneyiCiz();
  }

  function durakBaslat() {
    const ayar = duraklar[aktifDurak];
    duraklariGoster(duraklar.length, aktifDurak);
    hataSayisi = 0;
    duru.hidden = true;
    yuvaLokum.hidden = true;
    sagKefe.querySelectorAll<HTMLElement>('*').forEach((el) => {
      el.style.opacity = '';
    });
    toz.hidden = true;
    kalasGrup.style.rotate = '0deg';
    takozBtn.getAnimations().forEach((a) => a.cancel());

    solOgeler = ayar.solBas.map((o) => ({ ...o, id: sonrakiId++ }));
    sagOgeler = ayar.sagBas.map((o) => ({ ...o, id: sonrakiId++ }));
    tepsiOgeler = ayar.tepsi.map((o) => ({ ...o, id: sonrakiId++ }));
    solBalonlar = [];

    sahneyiCiz();
    sesliSoyle(ayar.sesAnahtar, ayar.baslikTr, ayar.baslikEn);
    if (ayar.balonArabaVar) {
      ipucu.kur(160, 480, 0, -24, 4000);
    } else {
      ipucu.kur(760, 860, 120, -220, 4000);
    }
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
