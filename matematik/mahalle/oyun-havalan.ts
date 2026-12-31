// 1.4 Havalan! — Elit Sürüm (Ortak fizik: yükseklik = balon − yük, çekilebilir pembe kordon, canlı pencere komedisi!)
//  - Kiremit çatı + kuşlu baca (`cati-susu.webp`), beyaz çitli papatya bahçesi (`bahce-cicek.webp`), gezen bulutlar.
//  - Çizilmiş sayı plakası (`sayac-tabela.webp`), çekilebilir pembe halka kordon (`kordon-ip.webp` — Dolmuş hissi!).
//  - Kat kat çan sesiyle yükselir, mısır kovası parabolik uçuşla komşunun eline gider!
//  - 2 Pamuk (uçan notalar + flüt), 5 Bulut (uçan banyo köpükleri + gerçek ses), 8 Arda (uçan Zzz + horlama).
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
  kopukUcur,
  koy,
  kutlamaSac,
  notaUcur,
  olcekAl,
  parabolUcur,
  patlamaGoster,
  px,
  rakamKutusu,
  resim,
  sayacPlaka,
} from './ortak-ui';
import { efektCal, flutSesi, katCani, sesliSoyle } from './ses';

interface KomsuBilgi {
  adTr: string;
  adEn: string;
  sesAnahtar: string;
  bekleImg: string;
  alImg: string;
  komediTr: string;
  komediEn: string;
  efekt: (katMerkezX: number, katMerkezY: number) => void;
}

interface HavalanDurak {
  baslangicBalon: number;
  hedefKat: number;
  yuk: number; // ortak fizik: yükseklik = balon - yük
  sesAnahtar: string;
  baslikTr: string;
  baslikEn: string;
}

const PENCERE_CX = 1214;
const katY = (f: number) => 618 - (f - 1) * 143;

export function havalanKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const renkHavuzu: BalonRengi[] = kayit.akan.balonRenkleri.length ? kayit.akan.balonRenkleri : ['kirmizi', 'mavi'];
  const maxKat = buyuk ? 8 : 5;

  const duraklar: HavalanDurak[] = buyuk
    ? [
        {
          baslangicBalon: 0,
          hedefKat: 4,
          yuk: 0,
          sesAnahtar: 'havalan_basla',
          baslikTr: 'Asansör bozuk! 4. kattaki Babaanne’ye balon tak, pembe halkayı çek!',
          baslikEn: 'The lift is broken! Attach balloons for Grandma on floor 4 and pull the pink ring!',
        },
        {
          baslangicBalon: 2,
          hedefKat: 8,
          yuk: 0,
          sesAnahtar: 'havalan_basla',
          baslikTr: 'Sepet 2. katta! 8. kattaki Arda Öğretmen’e kaç balon daha gerek?',
          baslikEn: 'Basket is at floor 2! How many more balloons to reach Mr. Arda on floor 8?',
        },
        {
          baslangicBalon: 7,
          hedefKat: 2,
          yuk: 0,
          sesAnahtar: 'havalan_in',
          baslikTr: 'Çok yükseğe çıktık! 2. kattaki Pamuk’a inmek için sepetteki balonları patlat!',
          baslikEn: 'Too high! Pop balloons on the basket to float down to Pamuk on floor 2!',
        },
      ]
    : [
        {
          baslangicBalon: 0,
          hedefKat: 2,
          yuk: 0,
          sesAnahtar: 'havalan_basla',
          baslikTr: 'Pamuk 2. katta! Sepete balon tak, pembe halkayı çek!',
          baslikEn: 'Pamuk is on floor 2! Attach balloons and pull the pink ring!',
        },
        {
          baslangicBalon: 2,
          hedefKat: 4,
          yuk: 0,
          sesAnahtar: 'havalan_basla',
          baslikTr: 'Sepet 2. katta! 4. kattaki Babaanne’ye çıkmak için balon ekle!',
          baslikEn: 'Basket is at floor 2! Add balloons to reach Grandma on floor 4!',
        },
        {
          baslangicBalon: 5,
          hedefKat: 2,
          yuk: 0,
          sesAnahtar: 'havalan_in',
          baslikTr: 'Sepet 5. katta! 2. kata inmek için sepetteki balonları patlat!',
          baslikEn: 'Basket is at floor 5! Pop balloons on the basket to float down to floor 2!',
        },
      ];

  let aktifDurak = 0;
  let takiliBalon = 0;
  let mevcutKat = 0;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  let pencereFxTimer = 0;
  const ipucu = ipucuYoneticisi(kok);

  // Dikey kayan apartman dünyası
  const dunya = document.createElement('div');
  dunya.className = 'hv-dunya';
  kok.append(dunya);

  dunya.append(resim('/assets/matematik/hat1/apartman-fon.webp', 'hv-apartman-fon'));
  dunya.append(resim('/assets/matematik/hat1/apartman-ust.webp', 'hv-apartman-ust'));

  // Hikâye kitabı mimari zenginleştirmeler: kuşlu kiremit çatı + papatyalı bahçe çiti + gezen bulutlar!
  const cati = resim('/assets/matematik/hat1/zengin/cati-susu.webp');
  koy(cati, 822, -834, 774, 256);
  cati.style.zIndex = '4';
  dunya.append(cati);

  const bahce = resim('/assets/matematik/hat1/zengin/bahce-cicek.webp');
  koy(bahce, 10, 682, 822, 168);
  bahce.style.zIndex = '2';
  dunya.append(bahce);

  // Meraklı çocuklar zemin kattaki bantlı bozuk asansöre dokunursa gıcırdayıp sallanır!
  const bozukAsansorBtn = document.createElement('button');
  bozukAsansorBtn.type = 'button';
  bozukAsansorBtn.setAttribute('aria-label', tr('Bozuk asansör', 'Broken elevator'));
  koy(bozukAsansorBtn, PENCERE_CX - 90, 742, 180, 142);
  bozukAsansorBtn.style.zIndex = '6';
  bozukAsansorBtn.addEventListener('click', () => {
    efektCal('gicir', 0.9, 0.95);
    dunya.animate(
      [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }],
      { duration: 220 },
    );
  });
  dunya.append(bozukAsansorBtn);

  const bulutYer = [
    { x: 110, y: 120, w: 230, h: 120, gecikme: '0s' },
    { x: 430, y: -260, w: 260, h: 132, gecikme: '-9s' },
    { x: 120, y: -620, w: 240, h: 124, gecikme: '-18s' },
  ];
  for (const bl of bulutYer) {
    const bImg = resim('/assets/matematik/balon/bulut.webp', 'bulut-gezer');
    koy(bImg, bl.x, bl.y, bl.w, bl.h);
    bImg.style.animationDelay = bl.gecikme;
    dunya.append(bImg);
  }

  // Pencere komedi FX katmanı (köpük, nota, Zzz)
  const fxKatmani = document.createElement('div');
  fxKatmani.className = 'katman';
  koy(fxKatmani, 0, -960, 1600, 1920);
  fxKatmani.style.zIndex = '16';
  dunya.append(fxKatmani);

  function fxTemizle() {
    window.clearInterval(pencereFxTimer);
    pencereFxTimer = 0;
    fxKatmani.replaceChildren();
  }

  const KOMSULAR: Record<number, KomsuBilgi> = {
    1: {
      adTr: 'Mila',
      adEn: 'Mila',
      sesAnahtar: 'havalan_mila',
      bekleImg: '/assets/matematik/asansor2/mila-komik.webp',
      alImg: '/assets/matematik/asansor2/mila-komik.webp',
      komediTr: 'Ben 1. kattayım, resim yapıyorum!',
      komediEn: 'I’m on floor 1, painting!',
      efekt: () => efektCal('kikir', 1.1, 0.9),
    },
    2: {
      adTr: 'Pamuk',
      adEn: 'Pamuk',
      sesAnahtar: 'havalan_pamuk',
      bekleImg: '/assets/matematik/hat1/pamuk-pencere-flut.webp',
      alImg: '/assets/matematik/hat1/pamuk-pencere-al.webp',
      komediTr: 'Flüt çalışıyordum! Hangi kattayız bir bak!',
      komediEn: 'I was practicing flute! Check which floor we’re on!',
      efekt: (cx, cy) => {
        flutSesi();
        for (let i = 0; i < 3; i++) {
          window.setTimeout(() => {
            if (!durduruldu) notaUcur(fxKatmani, cx - 50, cy + 960, -28 - i * 24);
          }, i * 220);
        }
      },
    },
    3: {
      adTr: 'Zıpzıp',
      adEn: 'Zıpzıp',
      sesAnahtar: 'havalan_zipzip',
      bekleImg: '/assets/matematik/asansor2/zipzip-komik.webp',
      alImg: '/assets/matematik/asansor2/zipzip-komik.webp',
      komediTr: '3. kattayım, çamaşırların arasındayım!',
      komediEn: 'I’m on floor 3, tangled in the laundry!',
      efekt: () => efektCal('yay', 1.2, 0.85),
    },
    4: {
      adTr: 'Babaanne',
      adEn: 'Grandma',
      sesAnahtar: 'havalan_babaanne',
      bekleImg: '/assets/matematik/hat1/babaanne-pencere-el.webp',
      alImg: '/assets/matematik/hat1/babaanne-pencere-al.webp',
      komediTr: '4. kattayım yavrum, mutfaktayım!',
      komediEn: 'I’m on floor 4, in the kitchen!',
      efekt: () => efektCal('kikir', 0.95, 0.85),
    },
    5: {
      adTr: 'Bulut',
      adEn: 'Bulut',
      sesAnahtar: 'havalan_bulut',
      bekleImg: '/assets/matematik/asansor2/bulut-komik.webp',
      alImg: '/assets/matematik/asansor2/bulut-komik.webp',
      komediTr: 'Hop! Ben 5. katta banyodayım!',
      komediEn: 'Oops! I’m in the bubble bath on floor 5!',
      efekt: (cx, cy) => {
        efektCal('sicrama', 1, 0.95);
        kopukUcur(fxKatmani, cx - 18, cy + 960 + 18, -32);
        pencereFxTimer = window.setInterval(() => {
          if (durduruldu) return fxTemizle();
          kopukUcur(fxKatmani, cx - 10 + Math.random() * 44, cy + 960 + 16, -42 + Math.random() * 55);
        }, 720);
      },
    },
    6: {
      adTr: 'Polly',
      adEn: 'Polly',
      sesAnahtar: 'havalan_polly',
      bekleImg: '/assets/matematik/asansor2/polly-komik.webp',
      alImg: '/assets/matematik/asansor2/polly-komik.webp',
      komediTr: '6. kattayım, yastıktan kale yaptım!',
      komediEn: 'Floor 6, I built a pillow castle!',
      efekt: () => efektCal('zil', 1.3, 0.85),
    },
    7: {
      adTr: 'Zıpzıp',
      adEn: 'Zıpzıp',
      sesAnahtar: 'havalan_zipzip',
      bekleImg: '/assets/matematik/asansor2/zipzip-komik.webp',
      alImg: '/assets/matematik/asansor2/zipzip-komik.webp',
      komediTr: '7. katta zıplıyorum!',
      komediEn: 'Bouncing on floor 7!',
      efekt: () => efektCal('yay', 1.1, 0.85),
    },
    8: {
      adTr: 'Arda Öğretmen',
      adEn: 'Mr. Arda',
      sesAnahtar: 'havalan_arda',
      bekleImg: '/assets/matematik/hat1/arda-pencere-horla.webp',
      alImg: '/assets/matematik/hat1/arda-pencere-uyan.webp',
      komediTr: 'Hırr… efendim? 8. kattayım, şenlik mi başladı?',
      komediEn: 'Zzz… huh? Floor 8 — did the festival start?',
      efekt: (cx, cy) => {
        efektCal('gicir', 0.78, 0.85);
        const zzz = resim('/assets/matematik/hat1/zengin/uyku-zzz.webp', 'zzz-ucan');
        koy(zzz, cx - 146, cy + 960 - 38, 108, 94);
        fxKatmani.append(zzz);
      },
    },
  };

  interface PencereSlot {
    kat: number;
    komsuImg: HTMLImageElement;
    pencereImg: HTMLImageElement;
    hedefIsaret: HTMLImageElement;
  }
  const pencereler = new Map<number, PencereSlot>();

  for (let kat = 1; kat <= maxKat; kat++) {
    const py = katY(kat);
    const komsu = KOMSULAR[kat];

    // Kat numarası (çizilmiş rakam + temiz yuvarlak plaka)
    const plaka = sayacPlaka(kat, 72, 58);
    koy(plaka, PENCERE_CX - 196, py + 34);
    dunya.append(plaka);

    const komsuImg = resim(komsu.bekleImg);
    koy(komsuImg, PENCERE_CX - 66, py - 2, 132, 122);
    komsuImg.hidden = true;
    dunya.append(komsuImg);

    const pencereImg = resim('/assets/matematik/hat1/pencere-kapali.webp');
    koy(pencereImg, PENCERE_CX - 104, py - 22, 208, 170);
    dunya.append(pencereImg);

    const hedefIsaret = resim('/assets/ortak/dugme/isaret/yildiz.webp', 'hv-kat-hedef');
    koy(hedefIsaret, PENCERE_CX + 118, py + 22, 66, 66);
    hedefIsaret.hidden = true;
    dunya.append(hedefIsaret);

    pencereler.set(kat, { kat, komsuImg, pencereImg, hedefIsaret });
  }

  // Kullanılmayan üst kat pencereleri de kapalı panjurlu (boş mavi kutu yok!)
  for (let kat = maxKat + 1; kat <= 9; kat++) {
    const kapali = resim('/assets/matematik/hat1/pencere-kapali.webp');
    koy(kapali, PENCERE_CX - 104, katY(kat) - 22, 208, 170);
    dunya.append(kapali);
  }

  // Sepet grubu (esnek salınımlı canlı sıcak hava sepeti!)
  const sepetGrup = document.createElement('div');
  sepetGrup.className = 'hv-sepet-grup';
  koy(sepetGrup, 470, 520, 340, 520);
  sepetGrup.style.zIndex = '10';
  dunya.append(sepetGrup);

  const sepetSallan = document.createElement('div');
  sepetSallan.className = 'katman hv-sepet-sallan';
  koy(sepetSallan, 0, 0, 340, 520);
  sepetGrup.append(sepetSallan);

  const buyukBalon = resim('/assets/matematik/ortak/balon-buyuk.webp');
  koy(buyukBalon, 64, 4, 212, 240);

  const kucukBalonKap = document.createElement('div');
  kucukBalonKap.className = 'katman';
  koy(kucukBalonKap, 0, 0, 340, 340);
  kucukBalonKap.style.zIndex = '12';

  const sepetArka = resim('/assets/matematik/hat1/sepet-arka.webp');
  koy(sepetArka, 46, 260, 248, 170);

  const kinoSepet = resim('/assets/matematik/hat1/kino-sepet-dur.webp');
  koy(kinoSepet, 54, 176, 176, 162);

  const misirKova = resim('/assets/matematik/misir/kutu.webp');
  koy(misirKova, 190, 218, 86, 118);

  const sepetOn = resim('/assets/matematik/hat1/sepet-on.webp');
  koy(sepetOn, 46, 314, 248, 116);

  sepetSallan.append(buyukBalon, sepetArka, kinoSepet, misirKova, sepetOn, kucukBalonKap);

  // Sabit sol kontroller: Balon Ekle (+1) + Çekilebilir Pembe Kordon (`kordon-ip.webp`) + Çizilmiş Sayı Plakası (`sayac-tabela.webp`)
  const kontrol = document.createElement('div');
  kontrol.className = 'katman';
  koy(kontrol, 0, 0, 1600, 960);
  kontrol.style.zIndex = '24';
  kok.append(kontrol);

  const ekleBtn = dokunDugme(
    balonResmi(renkHavuzu[0]),
    tr('Balon ekle (+1)', 'Add balloon (+1)'),
    () => balonEkle(),
    'vurgulu',
  );
  koy(ekleBtn, 72, 578, 124, 152);
  const artiIkon = resim('/assets/ortak/dugme/isaret/arti.webp');
  koy(artiIkon, 74, 96, 54, 54);
  ekleBtn.append(artiIkon);

  // Dolmuş'un meşhur pembe halkası gibi: aşağı çek veya dokun -> sepet havalanır!
  const kordonBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Havalan!', 'Lift off!'),
    undefined,
    'hv-kordon',
  );
  koy(kordonBtn, 224, 558, 106, 180);

  let kordonBasY: number | null = null;
  let kordonDy = 0;
  kordonBtn.addEventListener('pointerdown', (e) => {
    if (kordonBtn.disabled || mesgul) return;
    e.preventDefault();
    kordonBtn.setPointerCapture(e.pointerId);
    kordonBasY = e.clientY;
    kordonDy = 0;
    kordonBtn.style.transition = 'none';
  });
  kordonBtn.addEventListener('pointermove', (e) => {
    if (kordonBasY === null) return;
    kordonDy = Math.max(0, Math.min(58, (e.clientY - kordonBasY) / olcekAl()));
    kordonBtn.style.translate = `0 ${Math.round(kordonDy)}px`;
  });
  const kordonBirak = () => {
    if (kordonBasY === null) return;
    const cekildi = kordonDy >= 22 || kordonDy < 6;
    kordonBasY = null;
    kordonBtn.style.transition = '';
    kordonBtn.style.translate = '';
    if (cekildi) void havalan();
  };
  kordonBtn.addEventListener('pointerup', kordonBirak);
  kordonBtn.addEventListener('pointercancel', kordonBirak);
  kordonBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') void havalan();
  });

  // Çizilmiş sayı plakası slotu (SIFIR CSS kutu!)
  const sayacYuva = document.createElement('div');
  sayacYuva.className = 'katman';
  koy(sayacYuva, 98, 766, 196, 94);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 54, 276, 186, 248);
  duru.hidden = true;

  kontrol.append(ekleBtn, kordonBtn, sayacYuva, duru);

  const katIcinSepetTop = (kat: number) => (kat <= 0 ? 450 : katY(kat) - 210);

  function kamerayiAyarla(kat: number) {
    if (!buyuk) {
      const hedefPan = kat >= 5 ? 215 : kat === 4 ? 108 : 0;
      dunya.style.transform = `translateY(${Math.round(hedefPan)}px)`;
      return;
    }
    const hedefPan = kat <= 3 ? 0 : Math.min(770, (kat - 3) * 143 + 120);
    dunya.style.transform = `translateY(${Math.round(hedefPan)}px)`;
  }

  function sepetBalonlariniCiz() {
    kucukBalonKap.replaceChildren();
    for (let i = 0; i < takiliBalon; i++) {
      const renk = renkHavuzu[i % renkHavuzu.length];
      const b = dokunDugme(
        balonResmi(renk),
        tr('Balonu patlat (-1)', 'Pop balloon (-1)'),
        () => void balonCikar(i),
        'balon-suz',
      );
      const sira = Math.floor(i / 4);
      const sutun = i % 4;
      const bx = 24 + sutun * 74 + (sira % 2) * 18;
      const by = 60 - sira * 64;
      koy(b, bx, by, 76, 96);
      b.style.animationDelay = `${(i * 0.14).toFixed(2)}s`;

      // Sepete bağlanan görünür ip
      const ip = resim('/assets/matematik/balon/ip-0.webp');
      koy(ip, 24, 90, 28, 86);
      b.append(ip);
      kucukBalonKap.append(b);
    }

    sayacYuva.replaceChildren(sayacPlaka(takiliBalon, 196, 94, balonResmi(renkHavuzu[0])));

    ekleBtn.disabled = mesgul || takiliBalon >= maxKat;
    kordonBtn.disabled = mesgul;
    kordonBtn.classList.toggle('vurgulu', !mesgul && takiliBalon !== mevcutKat);
  }

  function balonEkle() {
    if (mesgul || takiliBalon >= maxKat) return;
    ipucu.gizle();
    takiliBalon++;
    efektCal('uc', 0.96 + takiliBalon * 0.05, 0.8);
    katCani(takiliBalon);
    esnekVur(sepetSallan, 0.65);
    sepetBalonlariniCiz();
  }

  async function balonCikar(idx: number) {
    if (mesgul || takiliBalon <= 0) return;
    ipucu.gizle();
    const btn = kucukBalonKap.querySelectorAll<HTMLElement>('button')[idx];
    const r = btn?.getBoundingClientRect();
    const sr = kok.getBoundingClientRect();
    const olcek = sr.width / 1600 || 1;
    takiliBalon--;
    if (r) {
      await patlamaGoster(kok, (r.left + r.width / 2 - sr.left) / olcek, (r.top + r.height / 2 - sr.top) / olcek, 114);
    } else {
      efektCal('pat1', 1, 0.9);
    }
    esnekVur(sepetSallan, 0.7);
    sepetBalonlariniCiz();
  }

  function pencereAc(kat: number, aldi = false) {
    const slot = pencereler.get(kat);
    if (!slot) return;
    const komsu = KOMSULAR[kat];
    slot.pencereImg.src = '/assets/matematik/hat1/pencere-acik.webp';
    koy(slot.pencereImg, PENCERE_CX - 122, katY(kat) - 22, 244, 170);
    slot.komsuImg.src = aldi ? komsu.alImg : komsu.bekleImg;
    slot.komsuImg.hidden = false;
    esnekVur(slot.komsuImg, 0.85);
  }

  function tumPencereleriKapat() {
    fxTemizle();
    for (const [kat, slot] of pencereler.entries()) {
      slot.pencereImg.src = '/assets/matematik/hat1/pencere-kapali.webp';
      koy(slot.pencereImg, PENCERE_CX - 104, katY(kat) - 22, 208, 170);
      slot.komsuImg.hidden = true;
      slot.hedefIsaret.hidden = true;
    }
  }

  async function havalan() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    efektCal('kol', 1.15, 0.9);
    kordonBtn.animate([{ translate: '0 0' }, { translate: '0 44px' }, { translate: '0 -8px' }, { translate: '0 0' }], {
      duration: 380,
      easing: 'ease-out',
    });
    sepetBalonlariniCiz();
    tumPencereleriKapat();

    const ayar = duraklar[aktifDurak];
    const eskiKat = mevcutKat;
    // Ortak fizik yasası: yükseklik = balon − yük
    const yeniKat = Math.max(0, Math.min(maxKat, takiliBalon - ayar.yuk));
    mevcutKat = yeniKat;

    efektCal('uc', 0.92, 0.92);
    sepetGrup.style.top = px(katIcinSepetTop(mevcutKat));
    kamerayiAyarla(mevcutKat);
    pencereler.get(ayar.hedefKat)!.hedefIsaret.hidden = false;

    // Kat kat yükseliş / iniş çanları!
    const adimSayi = Math.abs(yeniKat - eskiKat);
    if (adimSayi > 0) {
      const yon = yeniKat > eskiKat ? 1 : -1;
      const ara = Math.min(200, Math.floor(780 / adimSayi));
      for (let s = 1; s <= adimSayi; s++) {
        window.setTimeout(() => {
          if (!durduruldu) katCani(eskiKat + s * yon);
        }, s * ara);
      }
    }

    await bekle(940);
    if (durduruldu) return;

    if (mevcutKat === ayar.hedefKat) {
      // Mısır kovası parabolik uçuşla Kino'nun sepetinden komşunun penceresine uçar!
      pencereAc(mevcutKat, false);
      misirKova.hidden = true;
      await parabolUcur(
        dunya,
        '/assets/matematik/misir/kutu.webp',
        [705, katIcinSepetTop(mevcutKat) + 255],
        [PENCERE_CX, katY(mevcutKat) + 60],
        { w: 86, h: 118, yay: 95, sureMs: 380, don: 14 },
      );
      if (durduruldu) return;
      pencereAc(mevcutKat, true);
      kinoSepet.src = '/assets/matematik/hat1/kino-sepet-sevin.webp';
      esnekVur(kinoSepet, 1);
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      esnekVur(duru, 0.9);
      const komsu = KOMSULAR[mevcutKat];
      sesliSoyle(
        'havalan_tam',
        `Teşekkürler Kino! ${komsu.adTr} mısırını aldı!`,
        `Thank you Kino! ${komsu.adEn} got the popcorn!`,
      );
      kutlamaSac(kok);
      await bekle(1450);
      if (durduruldu) return;
      aktifDurak++;
      if (aktifDurak >= duraklar.length) {
        duraklariGoster(duraklar.length, duraklar.length);
        oyunTamamla('havalan');
        sesliSoyle('son', 'Harika! Şimdi fotoğraf zamanı!', 'Awesome! Time for a photo!');
        bitisCubugu(
          kok,
          () => {
            aktifDurak = 0;
            void durakBaslat();
          },
          {
            etiketTr: 'Gülümseyin!',
            etiketEn: 'Say Cheese!',
            git: () => git('gulumseyin'),
          },
        );
        mesgul = false;
        return;
      }
      mesgul = false;
      await durakBaslat();
      return;
    }

    // Yanlış kat -> Pencere açılır + komik efekt (köpük/nota/Zzz) + gerçek ElevenLabs ses!
    hataSayisi++;
    duru.src = '/assets/matematik/hat1/duru-goster.webp';
    duru.hidden = false;
    esnekVur(duru, 0.85);

    if (mevcutKat === 0) {
      efektCal('yay', 0.85, 0.85);
      esnekVur(sepetSallan, 1.1);
      sesliSoyle(
        'havalan_yukari',
        'Sepet yerden kalkmadı! Önce birkaç balon tak!',
        'The basket didn’t lift off! Attach some balloons first!',
      );
    } else {
      pencereAc(mevcutKat, false);
      const yanlisKomsu = KOMSULAR[mevcutKat];
      const hedefKomsu = KOMSULAR[ayar.hedefKat];
      yanlisKomsu.efekt(PENCERE_CX, katY(mevcutKat));
      const fark = Math.abs(ayar.hedefKat - mevcutKat);
      const asagida = ayar.hedefKat < mevcutKat;
      sesliSoyle(
        yanlisKomsu.sesAnahtar,
        `${yanlisKomsu.komediTr} ${hedefKomsu.adTr} ${fark} kat ${asagida ? 'aşağıda' : 'yukarıda'}!`,
        `${yanlisKomsu.komediEn} ${hedefKomsu.adEn} is ${fark} ${fark === 1 ? 'floor' : 'floors'} ${asagida ? 'down' : 'up'}!`,
      );
    }

    if (hataSayisi >= 2) {
      cerenYardimGoster(
        kok,
        `${ayar.hedefKat}. kat için sepette tam ${ayar.hedefKat + ayar.yuk} balon olmalı.`,
        `To reach floor ${ayar.hedefKat}, we need ${ayar.hedefKat + ayar.yuk} balloons on the basket.`,
      );
    }

    mesgul = false;
    sepetBalonlariniCiz();
  }

  async function durakBaslat() {
    const ayar = duraklar[aktifDurak];
    duraklariGoster(duraklar.length, aktifDurak);
    hataSayisi = 0;
    takiliBalon = ayar.baslangicBalon;
    mevcutKat = Math.max(0, takiliBalon - ayar.yuk);
    duru.hidden = true;
    kinoSepet.src = '/assets/matematik/hat1/kino-sepet-dur.webp';
    misirKova.hidden = false;

    tumPencereleriKapat();
    pencereAc(ayar.hedefKat, false);
    pencereler.get(ayar.hedefKat)!.hedefIsaret.hidden = false;

    sepetGrup.style.top = px(katIcinSepetTop(mevcutKat));
    kamerayiAyarla(ayar.hedefKat);
    sepetBalonlariniCiz();
    sesliSoyle(ayar.sesAnahtar, ayar.baslikTr, ayar.baslikEn);

    await bekle(1250);
    if (durduruldu) return;
    kamerayiAyarla(mevcutKat);

    if (takiliBalon < ayar.hedefKat) {
      ipucu.kur(135, 680, 0, -28, 3800);
    } else {
      ipucu.kur(600, 310, 0, -24, 3800);
    }
  }

  void durakBaslat();

  return () => {
    durduruldu = true;
    fxTemizle();
    ipucu.gizle();
  };
}
