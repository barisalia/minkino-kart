// 2.2 Babaanne'nin Tepsisi (Hat 2 · Piknik) — Eşit bölme, yarı, satır × sütun (2 × 3 = 6)!
// 2. Rapor §2.2:
//  - Durak 1 (Ortadan): 2 arkadaş, 1 tahta bıçak, serbest yer! Ortadan kesilmezse büyük dilim arkasından yalnız kulaklar görünür!
//  - Durak 2 (Kişi kadar dilim): Bıçaklar eşit aralığa oturur; Büyük seviyede 6 kişi için yalnız 3 bıçak -> 1 yatay + 2 dikey = 2 × 3 = 6!
//  - Durak 3 (Ters): Mino yanlış kesmiş gelir; çocuk bıçak ekleyip çıkararak düzeltir!
//  - Dilim az -> iki arkadaş peyniri sakız gibi çekiştirir (`uzayan-peynir.webp`)!
//  - Dilim fazla -> dilimler düğme kadar kalır, Kino büyüteçle börek arar (`buyutec.webp`)!
import { buyukMu, kayitOku, oyunTamamla, tr, type EkranId } from './durum';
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
  px,
  resim,
  sayacPlaka,
} from './ortak-ui';
import { efektCal, sesliSoyle } from './ses';

interface TepsiDurak {
  tip: 'ortadan' | 'izgara' | 'ters';
  hedefDilim: number;
  maxBicak: number;
  basDikey: number;
  basYatay: number;
  misafirler: string[];
  baslikTr: string;
  baslikEn: string;
}

const MISAFIR_POZ: Record<string, { hazir: string; sevin: string }> = {
  lokum: { hazir: '/assets/matematik/uctu/lokum-hazir.webp', sevin: '/assets/matematik/uctu/lokum-alkis.webp' },
  mino: { hazir: '/assets/matematik/uctu/mino-hazir.webp', sevin: '/assets/matematik/uctu/mino-alkis.webp' },
  zipzip: { hazir: '/assets/matematik/uctu/zipzip-hazir.webp', sevin: '/assets/matematik/uctu/zipzip-alkis.webp' },
  bulut: { hazir: '/assets/matematik/uctu/bulut-hazir.webp', sevin: '/assets/matematik/uctu/bulut-alkis.webp' },
  pamuk: { hazir: '/assets/matematik/uctu/pamuk-hazir.webp', sevin: '/assets/matematik/uctu/pamuk-alkis.webp' },
  mila: { hazir: '/assets/matematik/uctu/mila-hazir.webp', sevin: '/assets/matematik/uctu/mila-alkis.webp' },
};

const TEPSI_X = 430;
const TEPSI_Y = 398;
const TEPSI_W = 740;
const TEPSI_H = 342;
// Böreğin tepsi içindeki gerçek hamur alanı (kenar kulplar hariç)
const IC_X = 116;
const IC_Y = 48;
const IC_W = 508;
const IC_H = 246;

export function tepsiKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const kisi = Math.max(3, Math.min(6, kayit.akan.kisiSayisi || 4));
  const tumKisiler = ['lokum', 'mino', 'zipzip', 'bulut', 'pamuk', 'mila'];

  const duraklar: TepsiDurak[] = buyuk
    ? [
        {
          tip: 'ortadan',
          hedefDilim: 2,
          maxBicak: 1,
          basDikey: 0,
          basYatay: 0,
          misafirler: ['lokum', 'mino'],
          baslikTr: 'Babaanne’nin böreği fırından çıktı! İki arkadaş için tam ortadan kes!',
          baslikEn: 'Grandma’s pastry is fresh! Slice it right down the middle for two friends!',
        },
        {
          tip: 'izgara',
          hedefDilim: 6,
          maxBicak: 3, // 2. Rapor tam örneği: 6 kişi, 3 bıçak -> 1 yatay + 2 dikey = 2 × 3 = 6!
          basDikey: 0,
          basYatay: 0,
          misafirler: tumKisiler.slice(0, 6),
          baslikTr: 'Altı arkadaş acıktı, elimizde yalnız üç bıçak var! Yatay ve dikey keserek altı dilim yap!',
          baslikEn: 'Six hungry friends and only three knives! Combine horizontal and vertical cuts for six slices!',
        },
        {
          tip: 'ters',
          hedefDilim: 6,
          maxBicak: 3,
          basDikey: 3, // Mino üçünü yan yana koymuş -> yalnız 4 dilim çıkmış!
          basYatay: 0,
          misafirler: tumKisiler.slice(0, 6),
          baslikTr: 'Mino üç bıçağı yan yana koymuş, yalnız dört dilim olmuş! Bir bıçağı çıkarıp yatay kes!',
          baslikEn: 'Mino put all three knives side by side and got only four slices! Remove one and cut sideways!',
        },
      ]
    : [
        {
          tip: 'ortadan',
          hedefDilim: 2,
          maxBicak: 1,
          basDikey: 0,
          basYatay: 0,
          misafirler: ['lokum', 'mino'],
          baslikTr: 'Babaanne’nin böreği sıcak sıcak geldi! İki arkadaş için tam ortadan ikiye böl!',
          baslikEn: 'Grandma’s warm pastry is here! Cut it right down the middle for two friends!',
        },
        {
          tip: 'izgara',
          hedefDilim: Math.min(4, kisi),
          maxBicak: 4,
          basDikey: 0,
          basYatay: 0,
          misafirler: tumKisiler.slice(0, Math.min(4, kisi)),
          baslikTr: `${Math.min(4, kisi)} arkadaş sofrada! Herkese bir dilim düşsün diye bıçakla kes!`,
          baslikEn: `${Math.min(4, kisi)} friends at the table! Slice enough equal pieces for everyone!`,
        },
        {
          tip: 'ters',
          hedefDilim: 4,
          maxBicak: 4,
          basDikey: 2, // 3 dilim kesilmiş, 4 arkadaş bekliyor!
          basYatay: 0,
          misafirler: tumKisiler.slice(0, 4),
          baslikTr: 'Mino böreği eksik kesmiş! Dört arkadaşa yetecek kadar dilim yapalım!',
          baslikEn: 'Mino didn’t cut enough slices! Let’s make four equal slices for four friends!',
        },
      ];

  let aktifDurak = 0;
  let dikeySayi = 0;
  let yataySayi = 0;
  let serbestOran = 0.5; // Durak 1 serbest bıçak konumu (0.12 .. 0.88)
  let serbestKondu = false;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Piknik Sofra Fonu (`piknik-sofra-fon.webp`)
  kok.append(resim('/assets/matematik/hat2/piknik-sofra-fon.webp', 'fon-meydan'));

  // Sol: Babaanne + Sağ: Duru
  const babaanne = resim('/assets/matematik/butun-yarim/babaanne-yarim-0.webp', 'canli-nefes');
  koy(babaanne, 34, 324, 242, 336);
  babaanne.style.zIndex = '11';
  kok.append(babaanne);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1348, 366, 184, 250);
  duru.hidden = true;
  duru.style.zIndex = '13';
  kok.append(duru);

  // Masa arkasında oturan misafirler katmanı
  const misafirKatman = document.createElement('div');
  misafirKatman.className = 'katman';
  koy(misafirKatman, 0, 0, 1600, 960);
  misafirKatman.style.zIndex = '8';
  kok.append(misafirKatman);

  // 2. Merkezde Babaanne'nin Altın Börek Tepsisi (`borek-tepsi.webp`)
  const tepsiKap = document.createElement('div');
  tepsiKap.className = 'katman';
  koy(tepsiKap, TEPSI_X, TEPSI_Y, TEPSI_W, TEPSI_H);
  tepsiKap.style.zIndex = '12';
  kok.append(tepsiKap);

  const tepsiImg = resim('/assets/matematik/hat2/borek-tepsi.webp');
  koy(tepsiImg, 0, 0, TEPSI_W, TEPSI_H);
  tepsiKap.append(tepsiImg);

  const kesimKatman = document.createElement('div');
  kesimKatman.className = 'katman';
  koy(kesimKatman, 0, 0, TEPSI_W, TEPSI_H);
  kesimKatman.style.zIndex = '15';
  tepsiKap.append(kesimKatman);

  // Durak 1 serbest kesim etkileşim alanı (börek üstüne dokun/sürükle -> bıçak tam oraya iner!)
  const serbestAlan = document.createElement('div');
  koy(serbestAlan, IC_X, IC_Y, IC_W, IC_H);
  serbestAlan.style.zIndex = '17';
  serbestAlan.style.cursor = 'ew-resize';
  serbestAlan.style.pointerEvents = 'auto';
  tepsiKap.append(serbestAlan);

  const serbestKonumAyarla = (clientX: number) => {
    const r = serbestAlan.getBoundingClientRect();
    const oran = Math.max(0.14, Math.min(0.86, (clientX - r.left) / r.width));
    serbestOran = oran;
    serbestKondu = true;
    sahneyiCiz();
  };
  let serbestSurukle = false;
  serbestAlan.addEventListener('pointerdown', (e) => {
    if (mesgul || duraklar[aktifDurak].tip !== 'ortadan') return;
    e.preventDefault();
    ipucu.gizle();
    serbestAlan.setPointerCapture(e.pointerId);
    serbestSurukle = true;
    efektCal('tak', 1.2, 0.75);
    serbestKonumAyarla(e.clientX);
  });
  serbestAlan.addEventListener('pointermove', (e) => {
    if (!serbestSurukle) return;
    serbestKonumAyarla(e.clientX);
  });
  const serbestBirak = () => {
    serbestSurukle = false;
  };
  serbestAlan.addEventListener('pointerup', serbestBirak);
  serbestAlan.addEventListener('pointercancel', serbestBirak);

  // Komedi katmanı: Uzayan peynir + Büyüteçli Kino + Eşitsiz dev dilim!
  const komediKatman = document.createElement('div');
  komediKatman.className = 'katman';
  koy(komediKatman, 0, 0, 1600, 960);
  komediKatman.style.zIndex = '24';
  komediKatman.hidden = true;
  kok.append(komediKatman);

  // Sol altta çizilmiş dilim sayaç plakası
  const sayacKap = document.createElement('div');
  sayacKap.className = 'katman';
  koy(sayacKap, 146, 804, 196, 94);
  sayacKap.style.zIndex = '16';
  kok.append(sayacKap);

  // Alt ahşap bıçak tepsisi (`kurdele-tepsi.webp`) + Sağda pembe servis kordonu (`kordon-ip.webp`)
  const altTepsi = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(altTepsi, 410, 796, 780, 148);
  altTepsi.style.objectFit = 'fill';
  altTepsi.style.zIndex = '14';
  kok.append(altTepsi);

  const aracKatman = document.createElement('div');
  aracKatman.className = 'katman';
  koy(aracKatman, 0, 0, 1600, 960);
  aracKatman.style.zIndex = '19';
  kok.append(aracKatman);

  const servisBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Böreği servis et!', 'Serve the pastry!'),
    () => void servisEt(),
    'hv-kordon vurgulu',
  );
  koy(servisBtn, 1372, 742, 110, 184);
  servisBtn.style.zIndex = '22';
  kok.append(servisBtn);

  function mevcutDilim(): number {
    if (duraklar[aktifDurak].tip === 'ortadan') return serbestKondu ? 2 : 1;
    return (dikeySayi + 1) * (yataySayi + 1);
  }

  function kullanilanBicak(): number {
    if (duraklar[aktifDurak].tip === 'ortadan') return serbestKondu ? 1 : 0;
    return dikeySayi + yataySayi;
  }

  function misafirleriCiz(mutlu = false) {
    const liste = duraklar[aktifDurak].misafirler;
    misafirKatman.replaceChildren();
    const aralik = liste.length <= 2 ? 220 : liste.length <= 4 ? 172 : 140;
    const basX = 800 - ((liste.length - 1) * aralik) / 2;
    liste.forEach((ad, i) => {
      const poz = MISAFIR_POZ[ad] || MISAFIR_POZ.lokum;
      const im = resim(mutlu ? poz.sevin : poz.hazir, 'canli-nefes');
      koy(im, Math.round(basX + i * aralik - 68), 214, 136, 186);
      im.style.animationDelay = `${(i * 0.22).toFixed(2)}s`;
      misafirKatman.append(im);
    });
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    serbestAlan.hidden = ayar.tip !== 'ortadan';
    kesimKatman.replaceChildren();
    aracKatman.replaceChildren();

    // 1. Tepsi üstündeki kesim çizgileri ve tahta bıçaklar
    if (ayar.tip === 'ortadan') {
      if (serbestKondu) {
        const cx = Math.round(IC_X + IC_W * serbestOran);
        const cizgi = document.createElement('div');
        cizgi.className = 'tp-kesim-dikey';
        koy(cizgi, cx - 3, IC_Y, 6, IC_H);
        const bicak = resim('/assets/matematik/butun-yarim/tahta-bicak.webp');
        koy(bicak, cx - 64, IC_Y - 56, 128, 38);
        bicak.style.rotate = '90deg';
        kesimKatman.append(cizgi, bicak);
      }
    } else {
      // Dikey kesimler (her biri dokunulunca çıkarılabilir!)
      for (let i = 1; i <= dikeySayi; i++) {
        const cx = Math.round(IC_X + (IC_W * i) / (dikeySayi + 1));
        const cizgi = document.createElement('div');
        cizgi.className = 'tp-kesim-dikey';
        koy(cizgi, cx - 3, IC_Y, 6, IC_H);
        kesimKatman.append(cizgi);

        const kaldirBtn = dokunDugme(
          '/assets/matematik/butun-yarim/tahta-bicak.webp',
          tr('Dikey bıçağı kaldır', 'Remove vertical knife'),
          () => {
            if (mesgul) return;
            dikeySayi = Math.max(0, dikeySayi - 1);
            efektCal('kay', 1.1, 0.8);
            sahneyiCiz();
          },
        );
        koy(kaldirBtn, cx - 56, IC_Y - 52, 112, 34);
        kaldirBtn.style.rotate = '90deg';
        kaldirBtn.disabled = mesgul;
        kesimKatman.append(kaldirBtn);
      }

      // Yatay kesimler (dokunulunca çıkarılabilir!)
      for (let j = 1; j <= yataySayi; j++) {
        const cy = Math.round(IC_Y + (IC_H * j) / (yataySayi + 1));
        const cizgi = document.createElement('div');
        cizgi.className = 'tp-kesim-yatay';
        koy(cizgi, IC_X, cy - 3, IC_W, 6);
        kesimKatman.append(cizgi);

        const kaldirBtn = dokunDugme(
          '/assets/matematik/butun-yarim/tahta-bicak.webp',
          tr('Yatay bıçağı kaldır', 'Remove horizontal knife'),
          () => {
            if (mesgul) return;
            yataySayi = Math.max(0, yataySayi - 1);
            efektCal('kay', 1.1, 0.8);
            sahneyiCiz();
          },
        );
        koy(kaldirBtn, IC_X - 96, cy - 17, 112, 34);
        kaldirBtn.disabled = mesgul;
        kesimKatman.append(kaldirBtn);
      }
    }

    // 2. Alt ahşap tepside kalan bıçaklar (yatay kes / dikey kes — dokun veya tepsiye sürükle!)
    const kalan = Math.max(0, ayar.maxBicak - kullanilanBicak());

    if (ayar.tip === 'ortadan') {
      // Tek tahta bıçak: dokununca ortaya iner, ya da böreğin üstünde kaydırılır
      const btn = dokunDugme(
        '/assets/matematik/butun-yarim/tahta-bicak.webp',
        tr('Ortadan kes', 'Cut in half'),
        () => {
          if (mesgul) return;
          serbestOran = 0.5;
          serbestKondu = true;
          efektCal('tak', 1.2, 0.9);
          sahneyiCiz();
        },
        !serbestKondu ? 'vurgulu' : '',
      );
      koy(btn, 692, 838, 216, 62);
      btn.disabled = mesgul;
      aracKatman.append(btn);
    } else {
      // Sol düğme: Dikey Kes (bıçak dikey durur!)
      const dikBtn = dokunDugme(
        '/assets/matematik/butun-yarim/tahta-bicak.webp',
        tr('Dikey kes', 'Cut vertically'),
        () => {
          if (mesgul || kalan <= 0 || dikeySayi >= 5) return;
          dikeySayi++;
          efektCal('tak', 1.15, 0.9);
          sahneyiCiz();
        },
        kalan > 0 ? 'vurgulu' : '',
      );
      koy(dikBtn, 608, 854, 114, 34);
      dikBtn.style.rotate = '90deg';
      dikBtn.disabled = mesgul || kalan <= 0 || dikeySayi >= 5;

      // Sağ düğme: Yatay Kes (bıçak yatay durur!)
      const yatBtn = dokunDugme(
        '/assets/matematik/butun-yarim/tahta-bicak.webp',
        tr('Yatay kes', 'Cut horizontally'),
        () => {
          if (mesgul || kalan <= 0 || yataySayi >= 3) return;
          yataySayi++;
          efektCal('tak', 1.25, 0.9);
          sahneyiCiz();
        },
        kalan > 0 ? 'vurgulu' : '',
      );
      koy(yatBtn, 868, 846, 152, 46);
      yatBtn.disabled = mesgul || kalan <= 0 || yataySayi >= 3;

      aracKatman.append(dikBtn, yatBtn);

      // Kalan bıçak sayısını gösteren çizilmiş plaka (tepsinin hemen sağında, temiz boşlukta!)
      const kalanPlaka = sayacPlaka(kalan, 156, 82, '/assets/matematik/butun-yarim/tahta-bicak.webp');
      koy(kalanPlaka, 1206, 826, 156, 82);
      aracKatman.append(kalanPlaka);
    }

    // Sol altta mevcut dilim sayısı plakası
    sayacKap.replaceChildren(sayacPlaka(mevcutDilim(), 196, 94));
    servisBtn.disabled = mesgul;
  }

  async function servisEt() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    komediKatman.hidden = true;
    komediKatman.replaceChildren();
    servisBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    const dilim = mevcutDilim();
    babaanne.src = '/assets/matematik/butun-yarim/babaanne-yarim-1.webp';

    // 1. Durak 1 eşitsiz kesim kontrolü!
    if (ayar.tip === 'ortadan') {
      if (!serbestKondu) {
        hataSayisi++;
        efektCal('yay', 0.95, 0.95);
        sesliSoyle('tepsi_az', 'Börek hâlâ bütün! İki arkadaş için ortadan keselim!', 'The pastry is still whole! Slice it down the middle for two friends!');
        await bekle(1250);
        babaanne.src = '/assets/matematik/butun-yarim/babaanne-yarim-0.webp';
        mesgul = false;
        sahneyiCiz();
        return;
      }
      if (Math.abs(serbestOran - 0.5) > 0.14) {
        // EŞİTSİZ YARI KOMEDİSİ: Dev dilim vs minik kırıntı + uzayan peynir!
        hataSayisi++;
        efektCal('yay', 0.88, 1);
        efektCal('kikir', 1.05, 0.95);
        komediKatman.hidden = false;
        const peynir = resim('/assets/matematik/hat2/uzayan-peynir.webp');
        koy(peynir, 490, 466, 620, 210);
        esnekVur(peynir, 1.15);
        komediKatman.append(peynir);
        duru.src = '/assets/matematik/hat1/duru-goster.webp';
        duru.hidden = false;
        sesliSoyle(
          'tepsi_az',
          'Ayy! Bir dilim kocaman, öbürü minicik kaldı! Tam ortadan eşit bölelim!',
          'Oops! One slice is huge and the other is tiny! Let’s slice right down the center!',
        );
        if (hataSayisi >= 2) {
          cerenYardimGoster(kok, 'Bıçağı tepsinin tam ortasına kaydır!', 'Slide the knife right to the exact middle of the tray!');
        }
        await bekle(1850);
        if (durduruldu) return;
        komediKatman.hidden = true;
        babaanne.src = '/assets/matematik/butun-yarim/babaanne-yarim-0.webp';
        mesgul = false;
        sahneyiCiz();
        return;
      }
    }

    // 2. Dilim AZ kaldı -> PEYNİR ÇEKİŞTİRME KOMEDİSİ!
    if (dilim < ayar.hedefDilim) {
      hataSayisi++;
      efektCal('yay', 0.85, 1);
      efektCal('kikir', 1, 0.95);
      komediKatman.hidden = false;
      const peynir = resim('/assets/matematik/hat2/uzayan-peynir.webp');
      koy(peynir, 470, 444, 660, 232);
      peynir.animate([{ scale: '0.88 1' }, { scale: '1.14 0.92' }, { scale: '1 1' }], {
        duration: 720,
        iterations: 2,
      });
      komediKatman.append(peynir);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'tepsi_az',
        `Dilim az kaldı (${dilim})! Arkadaşlar aynı böreği çekiştirince peynir sakız gibi uzadı!`,
        `Too few slices (${dilim})! Two friends pulled the same slice and stretched the cheese!`,
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          ayar.maxBicak === 3
            ? 'Üç bıçağın birini yatay, ikisini dikey koyarsan 2 × 3 = 6 dilim olur!'
            : `Toplam ${ayar.hedefDilim} dilim için bıçak ekle!`,
          ayar.maxBicak === 3
            ? 'Put 1 horizontal knife and 2 vertical knives to make 2 × 3 = 6 slices!'
            : `Add knives to reach ${ayar.hedefDilim} equal slices!`,
        );
      }
      await bekle(1950);
      if (durduruldu) return;
      komediKatman.hidden = true;
      babaanne.src = '/assets/matematik/butun-yarim/babaanne-yarim-0.webp';
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // 3. Dilim FAZLA kaldı -> DÜĞME KADAR BÖREK + BÜYÜTEÇLİ KİNO KOMEDİSİ!
    if (dilim > ayar.hedefDilim) {
      hataSayisi++;
      efektCal('yay', 1.2, 0.95);
      efektCal('kikir', 1.1, 0.95);
      komediKatman.hidden = false;
      const kino = resim('/assets/matematik/uctu/kino-dusun.webp');
      koy(kino, 610, 412, 220, 290);
      const buyutec = resim('/assets/ortak/dugme/isaret/buyutec.webp');
      koy(buyutec, 796, 488, 138, 138);
      buyutec.animate([{ rotate: '-10deg' }, { rotate: '12deg' }, { rotate: '-10deg' }], {
        duration: 620,
        iterations: 3,
      });
      komediKatman.append(kino, buyutec);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'tepsi_cok',
        `Ayy, ${dilim} tane minicik dilim oldu! Kino büyüteçle börek arıyor — bir bıçağa dokunup çıkar!`,
        `Whoops, ${dilim} tiny crumbs! Kino needs a magnifying glass — tap a knife to remove it!`,
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(kok, 'Tepsideki bir bıçağa dokunarak çıkarabilirsin!', 'Tap any knife on the tray to remove it!');
      }
      await bekle(1950);
      if (durduruldu) return;
      komediKatman.hidden = true;
      babaanne.src = '/assets/matematik/butun-yarim/babaanne-yarim-0.webp';
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // 4. TAM EŞİT SERVİS -> BAŞARI!!
    misafirleriCiz(true);
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    esnekVur(duru, 1);
    efektCal('zil', 1.08, 0.95);
    sesliSoyle(
      'tepsi_tam',
      `Tam ${ayar.hedefDilim} eşit dilim! Babaanne’nin böreği herkese yetti!`,
      `Exactly ${ayar.hedefDilim} equal slices! Everyone gets a warm piece!`,
    );
    kutlamaSac(kok);
    await bekle(1600);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('tepsi');
      sesliSoyle('son', 'Harika! Şimdi buz gibi Limonata yapalım!', 'Awesome! Now let’s make fresh Lemonade!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Limonata',
          etiketEn: 'Lemonade',
          git: () => git('limonata'),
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
    dikeySayi = ayar.basDikey;
    yataySayi = ayar.basYatay;
    serbestOran = 0.5;
    serbestKondu = false;
    duru.hidden = true;
    komediKatman.hidden = true;
    babaanne.src = '/assets/matematik/butun-yarim/babaanne-yarim-0.webp';

    misafirleriCiz(false);
    sahneyiCiz();
    sesliSoyle('tepsi_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(ayar.tip === 'ortadan' ? 800 : 640, ayar.tip === 'ortadan' ? 540 : 860, 0, -110, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
