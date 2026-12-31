// 3.5 Dal Yolu (Hat 3 · Dere: Kuzuyu Getir) — Yön, adım sayma, sıralı komut ve HAT 1 TEKRAR KUTUSU!
// 2. Rapor §6.5:
//  - Hat 1 Dans ipi (`dans-ipi.webp`) ve Tekrar Kutusu (`tekrar-kutusu.webp`) geri döner!
//  - Ok kartları (`ok-sag.webp`, `ok-yukari.webp`, `ok-asagi.webp`) ipe sırayla asılır, oynatılınca Lokum dallarda yürür!
//  - Durak 1 (Düz yol / tek dönüş), Durak 2 (Kırık dal engeli!), Durak 3 (Büyük: Tekrar Kutusuyla [sağa, yukarı] × 3 merdiven dalı; Küçük: Hazır komutların varış dalını bul!).
//  - Fazla adım -> Lokum dalın ucundan yaprak yığınına 'puf!' düşer (`puf-duman.webp` + `yaprak.webp`)!
//  - Eksik adım -> Lokum kuzuya uzanır ama yetişemez!
import { buyukMu, oyunTamamla, tr, type EkranId } from './durum';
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
  pufGoster,
  px,
  resim,
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

type Yon = 'sag' | 'yukari' | 'asagi';

const OK_SRC: Record<Yon, string> = {
  sag: '/assets/matematik/hat3/ok-sag.webp',
  yukari: '/assets/matematik/hat3/ok-yukari.webp',
  asagi: '/assets/matematik/hat3/ok-asagi.webp',
};

const OK_AD: Record<Yon, { tr: string; en: string }> = {
  sag: { tr: 'Sağa adım', en: 'Step right' },
  yukari: { tr: 'Yukarı dal', en: 'Climb up' },
  asagi: { tr: 'Aşağı dal', en: 'Step down' },
};

interface DalDurak {
  tip: 'komut' | 'tekrar' | 'tahmin';
  bas: [number, number]; // [col 0..4, row 0..2] (row 0 en alt, row 2 en üst!)
  hedef: [number, number];
  kiriklar: Array<[number, number]>;
  izinliYonler: Yon[];
  kancaSayisi: number;
  tekrarCarpan?: number; // Tekrar kutusunda komut dizisi ×3 oynar!
  hazirKomutlar?: Yon[]; // Küçük Durak 3: komutlar hazır, çocuk kuzuyu varış dalına koyar!
  baslikTr: string;
  baslikEn: string;
}

const COL_X = [264, 488, 712, 936, 1160];
const ROW_Y = [656, 514, 372];

export function dalYoluKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  const duraklar: DalDurak[] = buyuk
    ? [
        {
          tip: 'komut',
          bas: [0, 0],
          hedef: [3, 2], // 2. Rapor birebir örneği: 3 dal sağda, 2 dal yukarıda!
          kiriklar: [],
          izinliYonler: ['sag', 'yukari'],
          kancaSayisi: 5,
          baslikTr: 'Kuzu üç dal sağda, iki dal yukarıda! Ok kartlarını ipe sırayla as ve Lokum’u yürüt!',
          baslikEn: 'Lamb is three branches right and two up! Hang arrow cards on the rope and go!',
        },
        {
          tip: 'komut',
          bas: [0, 0],
          hedef: [3, 1],
          kiriklar: [
            [1, 0],
            [2, 2],
          ], // (1,0) kırık! Yukarı -> Sağa -> Sağa -> Sağa!
          izinliYonler: ['sag', 'yukari', 'asagi'],
          kancaSayisi: 4,
          baslikTr: 'Dikkat, kırık dal var! Kırık daldan kaçınacak okları ipe diz!',
          baslikEn: 'Watch out for broken branches! Program a safe arrow path to the lamb!',
        },
        {
          tip: 'tekrar',
          bas: [0, 0],
          hedef: [3, 2], // [Sağa, Yukarı] x 2? Wait: row 0..2 has 2 up steps! Let's do bas=[0,0], hedef=[2,2] with [sag, yukari] x 2!
          kiriklar: [
            [1, 0],
            [2, 1],
          ],
          izinliYonler: ['sag', 'yukari'],
          kancaSayisi: 2,
          tekrarCarpan: 2, // [Sağa, Yukarı] × 2 -> (0,0)->(1,0) wait (1,0) would hit kirik! Use [yukari, sag] x 2 -> (0,1)->(1,1)->(1,2)->(2,2)!
          baslikTr: 'Tekrar Kutusu! Basamak basamak çıkan yolu yalnız 2 okla kur — kutu iki kez tekrarlar!',
          baslikEn: 'Repeat Box! Build the stair path with just 2 arrows — the box repeats it twice!',
        },
      ]
    : [
        {
          tip: 'komut',
          bas: [0, 0],
          hedef: [3, 0], // Düz yol: 3 sağa adım!
          kiriklar: [],
          izinliYonler: ['sag'],
          kancaSayisi: 4,
          baslikTr: 'Kuzu tam üç dal ileride! İpe üç tane sağ ok as ve Lokum’u yürüt!',
          baslikEn: 'Lamb is three branches ahead! Hang three right arrows on the rope and go!',
        },
        {
          tip: 'komut',
          bas: [0, 0],
          hedef: [2, 1], // 2 sağa, 1 yukarı!
          kiriklar: [[2, 0]],
          izinliYonler: ['sag', 'yukari'],
          kancaSayisi: 3,
          baslikTr: 'Kuzu bir üst dala çıkmış! Kırık dala basmadan yukarı ve sağa okları as!',
          baslikEn: 'Lamb is one branch higher! Hang up and right arrows without hitting the cracked branch!',
        },
        {
          tip: 'tahmin',
          bas: [0, 0],
          hedef: [2, 1], // Hazır komut: Yukarı, Sağa, Sağa -> (2, 1)! Çocuk kuzuyu varış dalına dokunup koyar!
          kiriklar: [],
          izinliYonler: ['sag', 'yukari'],
          kancaSayisi: 3,
          hazirKomutlar: ['yukari', 'sag', 'sag'],
          baslikTr: 'Oklar ipe hazır asılı! Lokum hangi dala varacak? O dala dokunup kuzuyu yerleştir!',
          baslikEn: 'The arrows are already hung! Tap the exact branch where Lokum will arrive!',
        },
      ];

  // Büyük Durak 3'ü temiz merdiven koordinatına sabitle: bas=[0,0], hedef=[2,2], kırık=(1,0) -> [yukari, sag] × 2!
  if (buyuk) {
    duraklar[2].hedef = [2, 2];
    duraklar[2].kiriklar = [
      [1, 0],
      [2, 1],
    ];
  }

  let aktifDurak = 0;
  let komutlar: Yon[] = [];
  let tahminDal: [number, number] | null = null;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Ağaç Ev & Dallar Fonu (`agac-ev-fon.webp`)
  kok.append(resim('/assets/matematik/hat3/agac-ev-fon.webp', 'fon-meydan'));

  // Hat 1 Dans İpi (`dans-ipi.webp`) üstte komut ipi olarak durur!
  const ipImg = resim('/assets/matematik/hat1/dans-ipi.webp');
  koy(ipImg, 184, 54, 1232, 232);
  ipImg.style.zIndex = '9';
  kok.append(ipImg);

  // Hat 1 Tekrar Kutusu (`tekrar-kutusu.webp`) Büyük Durak 3'te komutları çerçeveler + '× 2' rozeti!
  const tekrarKutu = document.createElement('div');
  tekrarKutu.className = 'katman';
  koy(tekrarKutu, 548, 128, 356, 152);
  tekrarKutu.style.zIndex = '10';
  tekrarKutu.hidden = true;
  const tkImg = resim('/assets/matematik/hat1/tekrar-kutusu.webp');
  koy(tkImg, 0, 0, 356, 152);
  tkImg.style.objectFit = 'fill';
  const tkCarpi = document.createElement('div');
  tkCarpi.className = 'pk-etiket';
  koy(tkCarpi, 326, -14, 54, 54);
  tkCarpi.style.fontWeight = '900';
  tkCarpi.style.fontSize = '24px';
  tkCarpi.style.color = '#ff448a';
  tkCarpi.textContent = '×2';
  tekrarKutu.append(tkImg, tkCarpi);
  kok.append(tekrarKutu);

  const kancaKatman = document.createElement('div');
  kancaKatman.className = 'katman';
  koy(kancaKatman, 0, 0, 1600, 960);
  kancaKatman.style.zIndex = '14';
  kok.append(kancaKatman);

  const dalKatman = document.createElement('div');
  dalKatman.className = 'katman';
  koy(dalKatman, 0, 0, 1600, 960);
  dalKatman.style.zIndex = '11';
  kok.append(dalKatman);

  // Lokum (dallarda zıplar!) + Kuzu + Yaprak şapka komedisi
  const lokum = resim('/assets/matematik/uctu/lokum-hazir.webp', 'canli-nefes');
  koy(lokum, COL_X[0] - 58, ROW_Y[0] - 134, 116, 152);
  lokum.style.transition = 'left 0.42s ease-in-out, top 0.42s ease-in-out';
  lokum.style.zIndex = '17';
  kok.append(lokum);

  const yaprakSapka = resim('/assets/matematik/uctu/yaprak.webp');
  koy(yaprakSapka, 0, 0, 74, 56);
  yaprakSapka.hidden = true;
  yaprakSapka.style.zIndex = '18';
  kok.append(yaprakSapka);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 48, 520, 150, 202);
  duru.hidden = true;
  duru.style.zIndex = '16';
  kok.append(duru);

  // Alt ahşap komut kart tepsisi (`kurdele-tepsi.webp`) + Sağda Oynat (`oynat.webp`)
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 406, 796, 788, 148);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const kartKatman = document.createElement('div');
  kartKatman.className = 'katman';
  koy(kartKatman, 0, 0, 1600, 960);
  kartKatman.style.zIndex = '19';
  kok.append(kartKatman);

  const oynatBtn = dokunDugme(
    '/assets/ortak/dugme/oynat.webp',
    tr('Lokum’u yürüt!', 'Run branch commands!'),
    () => void yoluOynat(),
    'vurgulu',
  );
  koy(oynatBtn, 1252, 804, 132, 132);
  oynatBtn.style.zIndex = '22';
  kok.append(oynatBtn);

  function kirikMi(c: number, r: number): boolean {
    return duraklar[aktifDurak].kiriklar.some(([kc, kr]) => kc === c && kr === r);
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    tekrarKutu.hidden = ayar.tip !== 'tekrar';
    dalKatman.replaceChildren();
    kancaKatman.replaceChildren();
    kartKatman.replaceChildren();

    // 1. Dal ızgarasını çiz (tahta dal platformları + kırık dal uyarısı + Kuzu!)
    for (let r = 0; r <= 2; r++) {
      for (let c = 0; c <= 3; c++) {
        const x = COL_X[c];
        const y = ROW_Y[r];
        const kirik = kirikMi(c, r);
        const hedefMi = ayar.tip !== 'tahmin' && c === ayar.hedef[0] && r === ayar.hedef[1];
        const tahminSecili = ayar.tip === 'tahmin' && tahminDal?.[0] === c && tahminDal?.[1] === r;

        const dal = document.createElement(ayar.tip === 'tahmin' ? 'button' : 'div');
        if (dal instanceof HTMLButtonElement) {
          dal.type = 'button';
          dal.setAttribute('aria-label', tr(`Dal (${c + 1}, ${r + 1})`, `Branch (${c + 1}, ${r + 1})`));
          dal.addEventListener('click', () => {
            if (mesgul) return;
            tahminDal = [c, r];
            efektCal('tak', 1.2, 0.85);
            sahneyiCiz();
          });
        }
        dal.className = `dl-platform ${kirik ? 'kirik' : ''} ${tahminSecili ? 'secili' : ''}`;
        koy(dal, x - 72, y, 144, 34);
        const plank = resim('/assets/matematik/hat3/tahta-plank.webp');
        koy(plank, 0, 0, 144, 34);
        plank.style.objectFit = 'fill';
        if (kirik) plank.style.filter = 'grayscale(0.75) brightness(0.75)';
        dal.append(plank);
        dalKatman.append(dal);

        if (hedefMi || tahminSecili) {
          const kuzu = resim('/assets/matematik/hat1/kuzu-dur.webp', 'canli-nefes');
          koy(kuzu, x - 44, y - 92, 92, 102);
          dalKatman.append(kuzu);
        }
      }
    }

    // 2. İpteki ok kartları (dokunulunca çıkarılır — tahmin modunda sabit!)
    const gosterKomut = ayar.tip === 'tahmin' ? ayar.hazirKomutlar || [] : komutlar;
    const basKancaX = ayar.tip === 'tekrar' ? 616 : 390;
    const kancaAralik = ayar.tip === 'tekrar' ? 122 : 162;

    for (let i = 0; i < ayar.kancaSayisi; i++) {
      const kx = basKancaX + i * kancaAralik;
      const ky = 152;
      const yon = gosterKomut[i];
      if (yon) {
        const b = dokunDugme(OK_SRC[yon], tr('Oku çıkar', 'Remove arrow'), () => {
          if (mesgul || ayar.tip === 'tahmin') return;
          komutlar.splice(i, 1);
          efektCal('kay', 1.1, 0.8);
          sahneyiCiz();
        });
        koy(b, kx, ky, 98, 98);
        b.disabled = mesgul || ayar.tip === 'tahmin';
        kancaKatman.append(b);
      } else {
        const bos = document.createElement('div');
        bos.className = 'uc-yuva';
        koy(bos, kx, ky, 98, 98);
        kancaKatman.append(bos);
      }
    }

    // 3. Alt tepsi ok kartları (tahmin modunda gizli)
    if (ayar.tip !== 'tahmin') {
      const n = ayar.izinliYonler.length;
      const basX = 800 - ((n - 1) * 168) / 2;
      ayar.izinliYonler.forEach((yon, idx) => {
        const btn = dokunDugme(OK_SRC[yon], tr(OK_AD[yon].tr, OK_AD[yon].en), () => {
          if (mesgul || komutlar.length >= ayar.kancaSayisi) return;
          komutlar.push(yon);
          efektCal('tak', 1.15, 0.9);
          saySesi(komutlar.length);
          sahneyiCiz();
        });
        koy(btn, Math.round(basX + idx * 168 - 52), 816, 104, 104);
        btn.disabled = mesgul || komutlar.length >= ayar.kancaSayisi;
        kartKatman.append(btn);
      });
    }

    oynatBtn.disabled =
      mesgul || (ayar.tip === 'tahmin' ? tahminDal === null : komutlar.length === 0);
  }

  async function yoluOynat() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    yaprakSapka.hidden = true;
    oynatBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    const temel = ayar.tip === 'tahmin' ? ayar.hazirKomutlar || [] : komutlar;
    const tekrar = ayar.tekrarCarpan || 1;
    const adimlar: Yon[] = [];
    for (let t = 0; t < tekrar; t++) adimlar.push(...temel);

    let [c, r] = ayar.bas;
    let dustu = false;

    for (const yon of adimlar) {
      if (durduruldu) return;
      if (yon === 'sag') c++;
      else if (yon === 'yukari') r++;
      else if (yon === 'asagi') r--;

      // Dalın dışına taştı ya da kırık dala bastı -> YAPRAK YIĞININA PUF!
      if (c < 0 || c > 3 || r < 0 || r > 2 || kirikMi(c, r)) {
        dustu = true;
        const dx = COL_X[Math.max(0, Math.min(3, c))];
        const dy = ROW_Y[Math.max(0, Math.min(2, r))];
        lokum.style.left = px(dx - 58);
        lokum.style.top = px(dy - 40);
        await bekle(420);
        pufGoster(kok, dx, dy, 136);
        lokum.src = '/assets/matematik/uctu/lokum-uc-dus.webp';
        yaprakSapka.hidden = false;
        koy(yaprakSapka, dx - 34, dy - 70, 74, 56);
        efektCal('yay', 0.9, 1);
        efektCal('kikir', 1.05, 0.95);
        break;
      }

      lokum.style.left = px(COL_X[c] - 58);
      lokum.style.top = px(ROW_Y[r] - 134);
      efektCal('sicrama', 1.05, 0.85);
      await bekle(460);
    }

    if (durduruldu) return;

    const hedef = ayar.tip === 'tahmin' ? tahminDal : ayar.hedef;
    const vardi = !dustu && hedef !== null && c === hedef[0] && r === hedef[1];

    if (!vardi) {
      hataSayisi++;
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'dal_hata',
        dustu
          ? 'Puf! Lokum yaprak yığınına düştü ve yaprak şapkayla çıktı! Okları yeniden dizelim!'
          : 'Az kaldı! Lokum kuzuya yetişemedi — adım sayısını kontrol et!',
        dustu
          ? 'Poof! Lokum tumbled into the leaves with a leaf hat! Let’s adjust the arrows!'
          : 'So close! Lokum didn’t quite reach the lamb — check the step count!',
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          ayar.tip === 'tekrar'
            ? 'Önce Yukarı, sonra Sağa okunu kutuya as — iki kez tekrarlayınca kuzuya varır!'
            : 'Kuzuya giden her dal adımını tek tek sayıp ok as!',
          ayar.tip === 'tekrar'
            ? 'Hang Up then Right inside the repeat box — repeating twice reaches the lamb!'
            : 'Count each branch step toward the lamb one by one!',
        );
      }
      await bekle(1850);
      if (durduruldu) return;
      yaprakSapka.hidden = true;
      lokum.src = '/assets/matematik/uctu/lokum-hazir.webp';
      lokum.style.left = px(COL_X[ayar.bas[0]] - 58);
      lokum.style.top = px(ROW_Y[ayar.bas[1]] - 134);
      await bekle(480);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // KUZU KURTARILDI!!
    lokum.src = '/assets/matematik/uctu/lokum-alkis.webp';
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    esnekVur(lokum, 1.15);
    efektCal('zil', 1.1, 0.95);
    sesliSoyle('dal_tam', 'Yaşasın! Lokum kuzusuna kavuştu!', 'Hooray! Lokum reached the lamb!');
    kutlamaSac(kok);
    await bekle(1600);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('dal');
      sesliSoyle('son', 'Kuzu kurtuldu! Dere Finali başlıyor!', 'Lamb is rescued! Dere Finale begins!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Dere Finali!',
          etiketEn: 'Stream Finale!',
          git: () => git('final-dere'),
        },
      );
      mesgul = false;
      return;
    }

    mesgul = false;
    durakBaslat();
  }

  function durakBaslat() {
    const ayar = duraklar[aktifDurak];
    duraklariGoster(duraklar.length, aktifDurak);
    hataSayisi = 0;
    komutlar = [];
    tahminDal = null;
    duru.hidden = true;
    yaprakSapka.hidden = true;
    lokum.src = '/assets/matematik/uctu/lokum-hazir.webp';
    lokum.style.transition = 'none';
    lokum.style.left = px(COL_X[ayar.bas[0]] - 58);
    lokum.style.top = px(ROW_Y[ayar.bas[1]] - 134);
    void lokum.offsetWidth;
    lokum.style.transition = 'left 0.42s ease-in-out, top 0.42s ease-in-out';

    sahneyiCiz();
    sesliSoyle('dal_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(800, 860, 0, -240, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
