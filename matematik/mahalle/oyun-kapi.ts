// 4.3 Kapı Numaraları (Hat 4 · Posta) — Rakam sırası, tek-çift yakalar ve komşu tarifi!
// 2. Rapor §7.3:
//  - 5 sevimli mahalle evi (`posta-sokak-fon.webp`) + mavi kapı plakaları (`kapi-plaka.webp`)!
//  - Durak 1 (Sıra): Eksik kapı plakalarını sırayla as (Küçük: 1..5; Büyük: 6..10)!
//  - Durak 2 (İki yaka — Tek/Çift): Büyük'te TEK YAKA (1, 3, 5, 7, 9) — 4 gelirse yanlış yakaya gider! Küçük'te 2 ile 4'ün arası (1..5)!
//  - Durak 3 (Ters — Komşu tarifi): Plakalar tamamdır; komşu tarif eder ('5’ten bir sonraki ev!', '7 ile 9’un arası!') -> zarfı o kapıya ver!
//  - Yanlış plaka -> Dede Hasan Lokum'un simli zarfını açıp hapşırarak sim saçar!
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
  px,
  rakamKutusu,
  resim,
  surukleBagla,
  type SurukleHedef,
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

interface KapiDurak {
  tip: 'plaka' | 'tarif';
  hedefSayilar: number[]; // 5 evin gerçek kapı numaraları
  gizliIndeksler: number[]; // hangi evlerin plakası eksik
  havuz: number[]; // kutudaki plakalar (yanıltıcı tek/çift olabilir!)
  tarifHedefIdx?: number; // Durak 3'te zarfın gideceği kapı!
  baslikTr: string;
  baslikEn: string;
}

// 5 evin kapı üstü merkez X koordinatları (`posta-sokak-fon.webp` 2080×960 içinde tam piksel hizalı!)
const EV_X = [204, 502, 800, 1097, 1395];

export function kapiNumaralariKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  const duraklar: KapiDurak[] = buyuk
    ? [
        {
          tip: 'plaka',
          hedefSayilar: [6, 7, 8, 9, 10],
          gizliIndeksler: [1, 3],
          havuz: [7, 9],
          baslikTr: 'Sokaktaki iki kapının numarası düşmüş! 6’dan 10’a sırayla plakaları as!',
          baslikEn: 'Two house numbers fell off! Hang the missing plaques in order from 6 to 10!',
        },
        {
          tip: 'plaka',
          hedefSayilar: [1, 3, 5, 7, 9], // 2. Rapor birebir örneği: TEK YAKA (4 gelirse yanlış yakaya gider!)
          gizliIndeksler: [2, 4],
          havuz: [4, 5, 9],
          baslikTr: 'Burası TEK numaralar yakası: 1, 3, ?, 7, ? — Çift sayı karışmadan plakaları as!',
          baslikEn: 'This is the ODD numbers side: 1, 3, ?, 7, ? — Hang only the odd plaques!',
        },
        {
          tip: 'tarif',
          hedefSayilar: [5, 6, 7, 8, 9],
          gizliIndeksler: [],
          havuz: [],
          tarifHedefIdx: 3, // 7 ile 9'un arası -> 8!
          baslikTr: 'Komşu pencereden tarif ediyor: “7 ile 9’un arasındaki eve davetiyeyi bırak!”',
          baslikEn: 'The neighbor calls out: “Deliver the invitation to the house BETWEEN 7 and 9!”',
        },
      ]
    : [
        {
          tip: 'plaka',
          hedefSayilar: [1, 2, 3, 4, 5],
          gizliIndeksler: [2, 4],
          havuz: [3, 5],
          baslikTr: 'Kapı numaraları eksik! 1’den 5’e sırayla eksik plakaları evlere as!',
          baslikEn: 'House numbers are missing! Hang the plaques in order from 1 to 5!',
        },
        {
          tip: 'plaka',
          hedefSayilar: [2, 3, 4, 5, 6],
          gizliIndeksler: [1, 3],
          havuz: [3, 5, 1],
          baslikTr: '2 ile 4’ün arası ve 4 ile 6’nın arası boş! Doğru numaraları as!',
          baslikEn: 'Between 2 and 4, and between 4 and 6 are blank! Hang the right numbers!',
        },
        {
          tip: 'tarif',
          hedefSayilar: [1, 2, 3, 4, 5],
          gizliIndeksler: [],
          havuz: [],
          tarifHedefIdx: 3, // 3'ten bir sonraki ev -> 4!
          baslikTr: 'Komşu tarif ediyor: “3’ten bir sonraki eve davetiyeyi bırak!” O kapıya dokun!',
          baslikEn: 'The neighbor says: “Deliver to the house RIGHT AFTER 3!” Tap that door!',
        },
      ];

  let aktifDurak = 0;
  let asili: Array<number | null> = [];
  let kutu: number[] = [];
  let seciliPlaka: number | null = null;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli 5 Evli Sokak Fonu (`posta-sokak-fon.webp`)
  kok.append(resim('/assets/matematik/hat4/posta-sokak-fon.webp', 'fon-meydan'));

  const evKatman = document.createElement('div');
  evKatman.className = 'katman';
  koy(evKatman, 0, 0, 1600, 960);
  evKatman.style.zIndex = '12';
  kok.append(evKatman);

  // Sokakta bisikletiyle dolaşan postacı Kino (`kino-bisiklet.webp` — 2. Rapor §7.3!) + Komedi (Sim hapşıran Dede Hasan!)
  const kino = resim('/assets/matematik/hat4/kino-bisiklet.webp', 'canli-nefes');
  koy(kino, 54, 542, 232, 206);
  kino.style.transition = 'left 1.15s cubic-bezier(0.22, 1.05, 0.36, 1)';
  kino.style.zIndex = '17';
  kok.append(kino);

  const dedeHapsir = resim('/assets/matematik/hat2/dede-kel-sasir.webp');
  koy(dedeHapsir, 714, 540, 174, 232);
  dedeHapsir.hidden = true;
  dedeHapsir.style.zIndex = '18';
  kok.append(dedeHapsir);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1384, 540, 166, 224);
  duru.hidden = true;
  duru.style.zIndex = '18';
  kok.append(duru);

  // Alt ahşap kutu (`kurdele-tepsi.webp`) + Yola çıkar kordonu
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 406, 796, 788, 148);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const kutuKatman = document.createElement('div');
  kutuKatman.className = 'katman';
  koy(kutuKatman, 0, 0, 1600, 960);
  kutuKatman.style.zIndex = '19';
  kok.append(kutuKatman);

  const surBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Davetiyeleri dağıt!', 'Deliver the invitations!'),
    () => void dagit(),
    'hv-kordon vurgulu',
  );
  koy(surBtn, 1372, 742, 110, 184);
  surBtn.style.zIndex = '22';
  kok.append(surBtn);

  function plakaElemani(n: number, w = 112, h = 76): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kp-plaka dokunulur';
    koy(btn, 0, 0, w, h);
    const bg = resim('/assets/matematik/hat4/kapi-plaka.webp', 'asil');
    koy(bg, 0, 0, w, h);
    bg.style.objectFit = 'fill';
    const ic = document.createElement('div');
    ic.className = 'kp-plaka-ic';
    const rk = rakamKutusu(n, !buyuk && n <= 6 ? 32 : 38);
    ic.append(rk);
    if (!buyuk && n >= 1 && n <= 6) {
      // 2. Rapor §7.3: Küçük seviyede rakamın altında somut nokta düzeni!
      const noktalar = document.createElement('div');
      noktalar.className = 'kp-noktalar';
      for (let d = 0; d < n; d++) {
        const dot = document.createElement('span');
        dot.className = 'kp-nokta';
        noktalar.append(dot);
      }
      ic.append(noktalar);
    }
    btn.append(bg, ic);
    return btn;
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    evKatman.replaceChildren();
    kutuKatman.replaceChildren();
    surBtn.hidden = ayar.tip === 'tarif';
    tepsiBg.hidden = ayar.tip === 'tarif';

    // 1. 5 evin üstündeki kapı plakaları (veya boş yuvalar!)
    const bosYuvalar: Array<{ idx: number; el: HTMLElement }> = [];
    const tarifKapilari: Array<{ idx: number; el: HTMLElement }> = [];
    const plakaTak = (hedefIdx: number, n: number) => {
      if (mesgul) return;
      asili[hedefIdx] = n;
      kutu = kutu.filter((x) => x !== n);
      seciliPlaka = null;
      efektCal('tak', 1.18, 0.9);
      if (n <= 7) saySesi(n);
      sahneyiCiz();
    };
    EV_X.forEach((ex, i) => {
      const val = asili[i];
      const sabit = !ayar.gizliIndeksler.includes(i);

      if (val !== null) {
        const pl = plakaElemani(val, 116, 76);
        pl.setAttribute('aria-label', `${tr('Ev', 'House')} ${val}`);
        koy(pl, ex - 54, 286, 108, 70);
        if (ayar.tip === 'tarif') {
          pl.addEventListener('click', () => void tarifKapisiSec(i));
          tarifKapilari.push({ idx: i, el: pl });
        } else if (!sabit) {
          pl.addEventListener('click', () => {
            if (mesgul) return;
            kutu.push(val);
            asili[i] = null;
            efektCal('kay', 1.1, 0.8);
            sahneyiCiz();
          });
        } else {
          pl.disabled = true;
        }
        evKatman.append(pl);
      } else {
        const yuva = document.createElement('button');
        yuva.type = 'button';
        yuva.className = `uc-yuva ${seciliPlaka !== null ? 'aktif' : ''}`;
        yuva.setAttribute('aria-label', `${i + 1}. ${tr('kapı yuvası', 'door slot')}`);
        koy(yuva, ex - 54, 286, 108, 70);
        yuva.addEventListener('click', () => {
          if (mesgul || seciliPlaka === null) return;
          plakaTak(i, seciliPlaka);
        });
        evKatman.append(yuva);
        bosYuvalar.push({ idx: i, el: yuva });
      }
    });

    // 2. Kutudaki plakalar (hem dokun-tıkla hem doğrudan ev kapısına sürükle-bırak!)
    if (ayar.tip === 'plaka') {
      const aralik = 156;
      const basX = 800 - ((kutu.length - 1) * aralik) / 2;
      kutu.forEach((n, idx) => {
        const pl = plakaElemani(n, 122, 82);
        pl.setAttribute('aria-label', `${tr('Plaka', 'Plaque')} ${n}`);
        if (seciliPlaka === n) pl.classList.add('vurgulu');
        koy(pl, Math.round(basX + idx * aralik - 61), 826, 122, 82);
        pl.disabled = mesgul;
        pl.addEventListener('click', () => {
          if (mesgul) return;
          seciliPlaka = seciliPlaka === n ? null : n;
          efektCal('tak', 1.2, 0.75);
          sahneyiCiz();
        });
        surukleBagla(
          kok,
          pl,
          (): SurukleHedef[] => bosYuvalar.map((y) => ({ el: y.el, onBirak: () => plakaTak(y.idx, n) })),
          { kilitli: () => mesgul, genislet: 34 },
        );
        kutuKatman.append(pl);
      });
    } else {
      // Durak 3 (Komşu tarifi): Parlak davetiye zarfı — doğrudan hedef kapıya sürükle ya da kapıya dokun!
      const zarf = resim('/assets/matematik/hat4/davetiye-kart.webp', 'canli-nefes');
      zarf.style.pointerEvents = 'auto';
      zarf.style.cursor = 'grab';
      koy(zarf, 718, 804, 164, 120);
      surukleBagla(
        kok,
        zarf,
        (): SurukleHedef[] => tarifKapilari.map((k) => ({ el: k.el, onBirak: () => void tarifKapisiSec(k.idx) })),
        { kilitli: () => mesgul, genislet: 46 },
      );
      kutuKatman.append(zarf);
    }

    surBtn.disabled = mesgul || asili.some((v) => v === null);
  }

  async function tarifKapisiSec(idx: number) {
    if (mesgul) return;
    mesgul = true;
    const ayar = duraklar[aktifDurak];
    kino.style.left = px(EV_X[idx] - 72);
    await bekle(950);
    if (durduruldu) return;

    if (idx !== ayar.tarifHedefIdx) {
      await yanlisKomedi();
      return;
    }
    await basariGec();
  }

  async function dagit() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    dedeHapsir.hidden = true;

    const ayar = duraklar[aktifDurak];
    kino.style.left = px(1240);
    await bekle(1050);
    if (durduruldu) return;

    const dogru = ayar.hedefSayilar.every((n, i) => asili[i] === n);
    if (!dogru) {
      await yanlisKomedi();
      return;
    }
    await basariGec();
  }

  async function yanlisKomedi() {
    hataSayisi++;
    efektCal('yay', 0.95, 1);
    efektCal('kikir', 1.05, 0.95);
    dedeHapsir.hidden = false;
    esnekVur(dedeHapsir, 1.15);
    kutlamaSac(kok); // Sim saçılması komedisi!
    duru.src = '/assets/matematik/hat1/duru-goster.webp';
    duru.hidden = false;
    sesliSoyle(
      'kapi_hapsir',
      'Hapşuu! Yanlış numaraya giden simli zarf Dede Hasan’ı hapşırttı! Sırayı kontrol edelim!',
      'Achoo! Wrong door — Grandpa sneezed glitter everywhere! Let’s check the order!',
    );
    if (hataSayisi >= 2) {
      cerenYardimGoster(
        kok,
        `Kapı sırası şöyle olmalı: ${duraklar[aktifDurak].hedefSayilar.join(', ')}!`,
        `The door sequence is: ${duraklar[aktifDurak].hedefSayilar.join(', ')}!`,
      );
    }
    await bekle(1900);
    if (durduruldu) return;
    dedeHapsir.hidden = true;
    kino.style.left = px(54);
    await bekle(750);
    mesgul = false;
    sahneyiCiz();
  }

  async function basariGec() {
    kino.src = '/assets/matematik/uctu/kino-alkis.webp';
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    efektCal('zil', 1.15, 0.95);
    sesliSoyle('kapi_tam', 'Süper! Bütün davetiyeler tam doğru kapıya ulaştı!', 'Super! Every invitation reached the exact door!');
    kutlamaSac(kok);
    await bekle(1600);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('kapi');
      sesliSoyle('son', 'Harika! Şimdi apartmana Paket Sepeti çıkaralım!', 'Awesome! Now let’s lift the Parcel Basket!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Paket Sepeti',
          etiketEn: 'Parcel Basket',
          git: () => git('paket'),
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
    seciliPlaka = null;
    duru.hidden = true;
    dedeHapsir.hidden = true;
    kino.src = '/assets/matematik/hat4/kino-bisiklet.webp';
    kino.style.transition = 'none';
    kino.style.left = px(54);
    void kino.offsetWidth;
    kino.style.transition = 'left 1.15s cubic-bezier(0.22, 1.05, 0.36, 1)';

    asili = ayar.hedefSayilar.map((n, i) => (ayar.gizliIndeksler.includes(i) ? null : n));
    kutu = [...ayar.havuz];

    sahneyiCiz();
    sesliSoyle('kapi_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(800, ayar.tip === 'tarif' ? 350 : 860, 0, -200, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
