// Minkino Matematik · Mahalle Haritası — Elit Sürüm (SIFIR CSS yazı kutusu, yaşayan mahalle!)
//  - Her durak kendi çizimli ikonu + çizilmiş sayı madalyasıyla (`sayac-tabela.webp` + `rakam-N.webp`) durur.
//  - Duru ve Papyonlu Ördek dokunulabilir yaşayan mahalle sakinleridir.
//  - Şenlik Finali, meydanda parlayan çizimli taç düğmesiyle (`tac.webp`) açılır.
import {
  HAT1_SIRASI,
  HAT2_SIRASI,
  HAT3_SIRASI,
  HAT4_SIRASI,
  kayitOku,
  siradakiOyun,
  tr,
  type EkranId,
  type OyunId,
} from './durum';
import {
  dokunDugme,
  duraklariGoster,
  esnekVur,
  koy,
  notaUcur,
  rakamKutusu,
  resim,
} from './ortak-ui';
import { efektCal, sesliSoyle } from './ses';

interface DurakTanimi {
  id: OyunId;
  no: number;
  adTr: string;
  adEn: string;
  gorsel: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const DURAKLAR: DurakTanimi[] = [
  {
    id: 'dolmus',
    no: 1,
    adTr: 'Dolmuş',
    adEn: 'Minibus',
    gorsel: '/assets/matematik/dolmus/govde.webp',
    x: 64,
    y: 356,
    w: 236,
    h: 138,
  },
  {
    id: 'misir',
    no: 2,
    adTr: 'Mısır Makinesi',
    adEn: 'Popcorn Machine',
    gorsel: '/assets/matematik/misir/makine.webp',
    x: 344,
    y: 286,
    w: 138,
    h: 194,
  },
  {
    id: 'balon',
    no: 3,
    adTr: 'Balon Tezgâhı',
    adEn: 'Balloon Cart',
    gorsel: '/assets/matematik/ortak/balon-arabasi.webp',
    x: 82,
    y: 572,
    w: 184,
    h: 200,
  },
  {
    id: 'havalan',
    no: 4,
    adTr: 'Havalan!',
    adEn: 'Lift Off!',
    gorsel: '/assets/matematik/ortak/balon-buyuk.webp',
    x: 332,
    y: 534,
    w: 170,
    h: 206,
  },
  {
    id: 'gulumseyin',
    no: 5,
    adTr: 'Gülümseyin!',
    adEn: 'Say Cheese!',
    gorsel: '/assets/matematik/hat1/kino-kamera.webp',
    x: 544,
    y: 392,
    w: 174,
    h: 196,
  },
  {
    id: 'dans',
    no: 6,
    adTr: 'Dans',
    adEn: 'Dance',
    gorsel: '/assets/matematik/hat1/mino-dans-zipla.webp',
    x: 548,
    y: 626,
    w: 164,
    h: 196,
  },
  // Hat 2 · Piknik (Park bölgesi — 5 oyun eksiksiz canlı ve oynanabilir!)
  {
    id: 'yol',
    no: 7,
    adTr: 'Yol Tamiri',
    adEn: 'Road Repair',
    gorsel: '/assets/matematik/hat2/tas-altigen.webp',
    x: 786,
    y: 454,
    w: 132,
    h: 122,
  },
  {
    id: 'tepsi',
    no: 8,
    adTr: 'Babaanne’nin Tepsisi',
    adEn: 'Grandma’s Pastry Tray',
    gorsel: '/assets/matematik/hat2/borek-tepsi.webp',
    x: 822,
    y: 256,
    w: 162,
    h: 102,
  },
  {
    id: 'limonata',
    no: 9,
    adTr: 'Limonata',
    adEn: 'Lemonade',
    gorsel: '/assets/sef/tepsi/icecek/limon-surahi.webp',
    x: 1026,
    y: 222,
    w: 126,
    h: 126,
  },
  {
    id: 'tahterevalli',
    no: 10,
    adTr: 'Tahterevalli',
    adEn: 'Seesaw',
    gorsel: '/assets/matematik/hat2/sandik-5.webp',
    x: 984,
    y: 428,
    w: 132,
    h: 132,
  },
  {
    id: 'ucurtma',
    no: 11,
    adTr: 'Uçurtma',
    adEn: 'Symmetry Kite',
    gorsel: '/assets/matematik/hat2/ucurtma-govde.webp',
    x: 1184,
    y: 268,
    w: 142,
    h: 142,
  },
  // Hat 3 · Dere: Kuzuyu Getir (5 oyun eksiksiz canlı ve oynanabilir!)
  {
    id: 'cizmeler',
    no: 12,
    adTr: 'Çizmeler',
    adEn: 'Rain Boots',
    gorsel: '/assets/matematik/hat3/cizme-kirmizi.webp',
    x: 1296,
    y: 432,
    w: 94,
    h: 104,
  },
  {
    id: 'sal',
    no: 13,
    adTr: 'Sal',
    adEn: 'Stream Raft',
    gorsel: '/assets/matematik/hat3/tahta-sal.webp',
    x: 1412,
    y: 556,
    w: 124,
    h: 70,
  },
  {
    id: 'kopru',
    no: 14,
    adTr: 'Zıpzıp’ın Köprüsü',
    adEn: 'Zıpzıp’s Bridge',
    gorsel: '/assets/matematik/hat3/tahta-plank.webp',
    x: 1326,
    y: 292,
    w: 122,
    h: 62,
  },
  {
    id: 'merdiven',
    no: 15,
    adTr: 'Merdiven',
    adEn: 'Log Ladder',
    gorsel: '/assets/matematik/hat3/kutuk-blok.webp',
    x: 1428,
    y: 388,
    w: 110,
    h: 74,
  },
  {
    id: 'dal',
    no: 16,
    adTr: 'Dal Yolu',
    adEn: 'Branch Path',
    gorsel: '/assets/matematik/hat3/ok-sag.webp',
    x: 1434,
    y: 194,
    w: 96,
    h: 96,
  },
  // Hat 4 · Posta: Büyük Şenlik'e Davet (21 oyunun tamamı canlı ve oynanabilir!)
  {
    id: 'deste',
    no: 17,
    adTr: 'Deste',
    adEn: 'Ten Bundles',
    gorsel: '/assets/matematik/hat4/deste-paket.webp',
    x: 26,
    y: 196,
    w: 94,
    h: 78,
  },
  {
    id: 'mektup',
    no: 18,
    adTr: 'Mektup Ayırma',
    adEn: 'Mail Sorting',
    gorsel: '/assets/matematik/hat4/posta-torba.webp',
    x: 152,
    y: 120,
    w: 86,
    h: 92,
  },
  {
    id: 'kapi',
    no: 19,
    adTr: 'Kapı Numaraları',
    adEn: 'House Numbers',
    gorsel: '/assets/matematik/hat4/kapi-plaka.webp',
    x: 266,
    y: 198,
    w: 96,
    h: 64,
  },
  {
    id: 'paket',
    no: 20,
    adTr: 'Paket Sepeti',
    adEn: 'Parcel Basket',
    gorsel: '/assets/matematik/paket-terazisi/paket.webp',
    x: 392,
    y: 112,
    w: 98,
    h: 62,
  },
  {
    id: 'asansor',
    no: 21,
    adTr: 'Asansör Tamiri',
    adEn: 'Elevator Repair',
    gorsel: '/assets/matematik/asansor2/kabin-on.webp',
    x: 516,
    y: 184,
    w: 78,
    h: 98,
  },
];

export function haritaKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  duraklariGoster(0, 0);
  const kayit = kayitOku();
  const sira = siradakiOyun(kayit);
  const bitenSayisi = kayit.biten.length;

  // 1. Mahalle ana fonu + Hat 1 kalıcı şenlik ilerleme katmanı
  kok.append(resim(new URL('./harita-fon.webp', import.meta.url).href, 'harita-katman'));

  const senlikKatman = resim('/assets/matematik/mahalle/harita-hat1-senlik.webp', 'harita-katman');
  senlikKatman.style.opacity = kayit.hat1FinalIzlendi || bitenSayisi >= 4 ? '1' : bitenSayisi >= 2 ? '0.62' : '0';
  kok.append(senlikKatman);

  // Hat 2 Piknik kalıcı mahalle katmanı (Hat 2 ilerledikçe park canlanır: yol, terazi, uçurtma!)
  const hat2Biten = HAT2_SIRASI.filter((id) => kayit.biten.includes(id)).length;
  const piknikKatman = resim('/assets/matematik/mahalle/harita-hat2-piknik.webp', 'harita-katman');
  piknikKatman.style.opacity =
    kayit.hat2FinalIzlendi || hat2Biten >= 3 ? '1' : hat2Biten >= 1 ? '0.72' : '0';
  kok.append(piknikKatman);

  // Hat 3 Dere kalıcı mahalle katmanı (köprü + kütük merdiven!)
  const hat3Biten = HAT3_SIRASI.filter((id) => kayit.biten.includes(id)).length;
  const dereKatman = resim('/assets/matematik/mahalle/harita-hat3-dere.webp', 'harita-katman');
  dereKatman.style.opacity =
    kayit.hat3FinalIzlendi || hat3Biten >= 3 ? '1' : hat3Biten >= 1 ? '0.72' : '0';
  kok.append(dereKatman);

  // Hat 4 Posta kalıcı mahalle katmanı (çalışan cam asansör + şenlik fener ve bayrakları!)
  const hat4Biten = HAT4_SIRASI.filter((id) => kayit.biten.includes(id)).length;
  const postaKatman = resim('/assets/matematik/mahalle/harita-hat4-posta.webp', 'harita-katman');
  postaKatman.style.opacity =
    kayit.hat4FinalIzlendi || hat4Biten >= 3 ? '1' : hat4Biten >= 1 ? '0.72' : '0';
  kok.append(postaKatman);

  // Üstte süzülen bulut (yaşayan mahalle hissi)
  const bulut = resim('/assets/matematik/balon/bulut.webp', 'bulut-gezer');
  koy(bulut, 920, 44, 210, 108);
  bulut.style.opacity = '0.88';
  kok.append(bulut);

  // Meydan kenarında yaşayan dokunulabilir karakterler: Duru + Papyonlu Ördek!
  const duruBtn = dokunDugme(
    '/assets/matematik/hat1/duru-dur.webp',
    'Duru',
    () => {
      efektCal('kikir', 1.05, 0.9);
      esnekVur(duruBtn, 1);
      notaUcur(kok, 835, 650, 22);
    },
    'canli-nefes',
  );
  koy(duruBtn, 764, 636, 136, 182);
  kok.append(duruBtn);

  const ordekBtn = dokunDugme(
    kayit.hat1FinalIzlendi || kayit.hataHatiralari.papyonluOrdek
      ? '/assets/matematik/hat1/ordek-papyon.webp'
      : '/assets/matematik/hat1/ordek.webp',
    tr('Ördek', 'Duck'),
    () => {
      efektCal('yay', 1.35, 0.8);
      esnekVur(ordekBtn, 1.1);
    },
  );
  koy(ordekBtn, 912, 718, 96, 96);
  kok.append(ordekBtn);

  // 2. Hat 1'in 6 tıklanabilir durağı (çizilmiş madalya numarası, SIFIR yazılı CSS kapsülü!)
  for (const d of DURAKLAR) {
    const bitti = kayit.biten.includes(d.id);
    const sirada = sira === d.id;
    const dugme = dokunDugme(
      d.gorsel,
      `${d.no}. ${tr(d.adTr, d.adEn)}`,
      () => {
        efektCal('zil', 1.08, 0.9);
        git(d.id);
      },
      `harita-durak ${bitti ? 'bitti' : ''} ${sirada ? 'siradaki vurgulu' : ''}`,
    );
    dugme.dataset.durak = d.id;
    koy(dugme, d.x, d.y, d.w, d.h);

    if (bitti) {
      dugme.append(resim('/assets/ortak/dugme/isaret/onay.webp', 'harita-durak-tik'));
    }

    const madalya = document.createElement('div');
    madalya.className = 'harita-durak-madalya';
    madalya.append(
      resim('/assets/matematik/hat1/zengin/sayac-tabela.webp', 'plaka'),
      rakamKutusu(d.no, 26),
    );
    dugme.append(madalya);
    kok.append(dugme);
  }

  // 3. Şenlik Finali: Meydanın altında çizimli pembe-yeşil şenlik tacı (`tac.webp`)!
  const finalHazir = bitenSayisi >= HAT1_SIRASI.length;
  const finalBtn = dokunDugme(
    '/assets/ortak/dugme/tac.webp',
    tr('Şenlik Finali', 'Festival Finale'),
    () => {
      efektCal('yasasin', 1, 0.85);
      git('final');
    },
    finalHazir ? 'siradaki vurgulu' : '',
  );
  finalBtn.dataset.durak = 'final';
  koy(finalBtn, 774, 820, 114, 114);
  kok.append(finalBtn);

  // 4. Serbest Meydan (görevsiz oyuncak keşif köşesi — parkın alt çayırında!) + Piknik Finali (dere kıyısında Kuzu!)
  const serbestBtn = dokunDugme(
    '/assets/matematik/hat2/sepet-2.webp',
    tr('Serbest Meydan', 'Free Playground'),
    () => {
      efektCal('zil', 1.18, 0.85);
      git('serbest');
    },
    kayit.biten.includes('tahterevalli') ? 'siradaki vurgulu' : '',
  );
  serbestBtn.dataset.durak = 'serbest';
  koy(serbestBtn, 1020, 628, 128, 120);
  kok.append(serbestBtn);

  const piknikFinalHazir = hat2Biten >= HAT2_SIRASI.length;
  const piknikFinalBtn = dokunDugme(
    '/assets/matematik/hat1/kuzu-dur.webp',
    tr('Piknik Finali', 'Picnic Finale'),
    () => {
      efektCal('yasasin', 1, 0.85);
      git('final-piknik');
    },
    piknikFinalHazir ? 'siradaki vurgulu' : '',
  );
  piknikFinalBtn.dataset.durak = 'final-piknik';
  koy(piknikFinalBtn, 1188, 618, 114, 126);
  kok.append(piknikFinalBtn);

  const dereFinalHazir = hat3Biten >= HAT3_SIRASI.length;
  const dereFinalBtn = dokunDugme(
    '/assets/matematik/ortak/kurdele.webp',
    tr('Dere Finali', 'Stream Finale'),
    () => {
      efektCal('yasasin', 1, 0.85);
      git('final-dere');
    },
    dereFinalHazir ? 'siradaki vurgulu' : '',
  );
  dereFinalBtn.dataset.durak = 'final-dere';
  koy(dereFinalBtn, 1344, 676, 110, 88);
  kok.append(dereFinalBtn);

  // Büyük Şenlik (4 hattın büyük yıldızı — üst caddede!)
  const buyukFinalHazir = hat4Biten >= HAT4_SIRASI.length;
  const buyukFinalBtn = dokunDugme(
    '/assets/ortak/dugme/yildiz.webp',
    tr('Büyük Şenlik!', 'Grand Festival!'),
    () => {
      efektCal('yasasin', 1, 0.9);
      git('final-buyuk');
    },
    buyukFinalHazir ? 'siradaki vurgulu' : '',
  );
  buyukFinalBtn.dataset.durak = 'final-buyuk';
  koy(buyukFinalBtn, 624, 84, 88, 88);
  kok.append(buyukFinalBtn);

  // 5. Seferler (3'lü zincir yolculuklar — üst çayırdaki sarı bilet!)
  const seferBtn = dokunDugme(
    '/assets/matematik/hat2/sefer-bilet.webp',
    tr('Seferler (3’lü Yolculuk)', 'Trips (3-Stop Journeys)'),
    () => {
      efektCal('zil', 1.15, 0.9);
      git('seferler');
    },
  );
  seferBtn.dataset.durak = 'seferler';
  koy(seferBtn, 742, 116, 152, 82);
  kok.append(seferBtn);

  if (bitenSayisi === 0) {
    sesliSoyle(
      'harita_hosgeldin',
      'Minkino Mahallesi’ne hoş geldin! Şenlik için bir durak seç!',
      'Welcome to Minkino Neighborhood! Pick a festival stop!',
    );
  } else if (finalHazir && !kayit.hat1FinalIzlendi) {
    sesliSoyle(
      'harita_final',
      'Bütün hazırlıklar tamam! Haydi Şenlik Finali’ne!',
      'Everything is ready! Let’s go to the Festival Finale!',
    );
  }

  return () => {
    /* temizlenecek zamanlayıcı yok */
  };
}
