// 1.3 Balon Tezgâhı — Elit Sürüm (Dolmuş & Mısır kalıbında fizik, oyunculuk ve gerçek ses!)
//  - Kolu aşağı sürükle veya dokun -> araba esner, bacadan puf-duman.webp çıkar, balon şişip 1..N sayarak havalanır.
//  - Fazla balon -> Kuzu havalanır (160ms kuzu-uc-0/1), Lokum zıplayıp yetişmeye çalışır, Duru sesli söyler; çocuk patlatıp indirir.
//  - Eksik balon -> Mino eldiven şişirip uzatır, eldivenler parabolik uçuşla misafirlere gider!
//  - Büyük Durak 3 -> Çizilmiş ahşap kurdele-tepsi.webp + gerçek demet-5 / demet-2 / 1-balon kartları (SIFIR CSS kutusu!).
import {
  balonRenkAdi,
  balonResmi,
  buyukMu,
  kayitOku,
  kayitYaz,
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
  rakamKutusu,
  resim,
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

interface BalonVerisi {
  id: number;
  renk: BalonRengi;
  boyut: 1 | 2 | 5;
}

interface DurakAyar {
  hedef: number;
  perde: boolean;
  kurdeleLimiti?: number;
  sesAnahtar: string;
  baslikTr: string;
  baslikEn: string;
}

// 8 benzersiz Minkino misafiri (bekleme + alkış/sevinç pozu — balon gelince gerçekten alkışlarlar!)
const MISAFIRLER: ReadonlyArray<{ bekle: string; alkis: string }> = [
  { bekle: '/assets/matematik/dolmus/mila-dur.webp', alkis: '/assets/matematik/uctu/mila-alkis.webp' },
  { bekle: '/assets/matematik/dolmus/zipzip-dur.webp', alkis: '/assets/matematik/uctu/zipzip-alkis.webp' },
  { bekle: '/assets/matematik/dolmus/bulut-dur.webp', alkis: '/assets/matematik/uctu/bulut-alkis.webp' },
  { bekle: '/assets/matematik/dolmus/pamuk-dur.webp', alkis: '/assets/matematik/uctu/pamuk-alkis.webp' },
  { bekle: '/assets/matematik/dolmus/polly-dur.webp', alkis: '/assets/matematik/dolmus/polly-uc-0.webp' },
  { bekle: '/assets/matematik/uctu/babaanne-dur.webp', alkis: '/assets/matematik/uctu/babaanne-alkis.webp' },
  { bekle: '/assets/matematik/uctu/dede-dur.webp', alkis: '/assets/matematik/uctu/dede-alkis.webp' },
  { bekle: '/assets/matematik/uctu/kino-dur.webp', alkis: '/assets/matematik/uctu/kino-alkis.webp' },
];

function demetResmi(b: BalonVerisi): string {
  if (b.boyut === 5) return '/assets/matematik/hat1/zengin/demet-5.webp';
  if (b.boyut === 2) return '/assets/matematik/hat1/zengin/demet-2.webp';
  return balonResmi(b.renk);
}

export function balonTezgahiKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const dolmusKisi = Math.min(buyuk ? 7 : 5, Math.max(buyuk ? 5 : 3, kayit.akan.kisiSayisi));

  const duraklar: DurakAyar[] = buyuk
    ? [
        {
          hedef: Math.min(6, Math.max(5, dolmusKisi)),
          perde: false,
          sesAnahtar: 'balon_basla',
          baslikTr: 'Herkese bir balon! Kolu çek, sonra yeşil düğmeye bas!',
          baslikEn: 'One balloon for each friend! Pull the lever, then tap go!',
        },
        {
          hedef: 6,
          perde: true,
          sesAnahtar: 'balon_perde',
          baslikTr: 'İyi bak! Perde kapanmadan kaç arkadaş geldi?',
          baslikEn: 'Look closely! How many friends are here before the curtain closes?',
        },
        {
          hedef: 8,
          perde: false,
          kurdeleLimiti: 3,
          sesAnahtar: 'balon_kurdele',
          baslikTr: 'Sekiz balon, yalnız üç kurdele! Büyük demetleri seç!',
          baslikEn: 'Eight balloons, only three ribbons! Pick the big bundles!',
        },
      ]
    : [
        {
          hedef: Math.min(4, Math.max(3, dolmusKisi)),
          perde: false,
          sesAnahtar: 'balon_basla',
          baslikTr: 'Herkese bir balon! Kolu çek, sonra yeşil düğmeye bas!',
          baslikEn: 'One balloon for each friend! Pull the lever, then tap go!',
        },
        {
          hedef: 5,
          perde: false,
          sesAnahtar: 'balon_basla',
          baslikTr: 'Şimdi beş arkadaş bekliyor! Kolu çek, balon çıkar!',
          baslikEn: 'Five friends are waiting now! Pull the lever!',
        },
        {
          hedef: 4,
          perde: true,
          sesAnahtar: 'balon_perde',
          baslikTr: 'İyi bak! Perde kapanmadan kaç arkadaş geldi?',
          baslikEn: 'Look closely! How many friends are here before the curtain closes?',
        },
      ];

  let aktifDurak = 0;
  let seciliRenk: BalonRengi = kayit.akan.balonRenkleri[0] ?? 'kirmizi';
  let seciliDemet: 1 | 2 | 5 = 5;
  let balonlar: BalonVerisi[] = [];
  let sonrakiId = 1;
  let mesgul = false;
  let hataSayisi = 0;
  let kuzuModu = false;
  let kuzuTimer = 0;
  let lokumZiplaTimer = 0;
  let durduruldu = false;
  const secilenRenkler = new Set<BalonRengi>([seciliRenk]);
  const ipucu = ipucuYoneticisi(kok);

  // 1. Tam ekran taşmalı canlı Minkino Meydanı (SIFIR letterbox!)
  kok.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

  // Katmanlar
  const balonKatmani = document.createElement('div');
  balonKatmani.className = 'katman';
  koy(balonKatmani, 0, 0, 1600, 960);
  balonKatmani.style.zIndex = '6';

  const misafirKatmani = document.createElement('div');
  misafirKatmani.className = 'katman';
  koy(misafirKatmani, 0, 0, 1600, 960);
  misafirKatmani.style.zIndex = '8';

  const tepkiKatmani = document.createElement('div');
  tepkiKatmani.className = 'katman';
  koy(tepkiKatmani, 0, 0, 1600, 960);
  tepkiKatmani.style.zIndex = '14';

  const kontrolKatmani = document.createElement('div');
  kontrolKatmani.className = 'katman';
  koy(kontrolKatmani, 0, 0, 1600, 960);
  kontrolKatmani.style.zIndex = '18';

  kok.append(balonKatmani, misafirKatmani, tepkiKatmani, kontrolKatmani);

  // 2. Balon Arabası + Gerçek çekilebilir (sürükle veya dokun!) kol
  const ARABA_X = 76;
  const ARABA_Y = 314;
  const araba = resim('/assets/matematik/ortak/balon-arabasi.webp');
  koy(araba, ARABA_X, ARABA_Y, 440, 474);
  araba.style.transformOrigin = '50% 92%';
  kontrolKatmani.append(araba);

  const kolBtn = dokunDugme(
    '/assets/matematik/balon/kol-sap.webp',
    tr('Kolu çek', 'Pull the lever'),
    undefined,
    'bt-kol vurgulu',
  );
  koy(kolBtn, ARABA_X + 356, ARABA_Y + 124, 76, 154);
  kontrolKatmani.append(kolBtn);

  // Fiziksel aşağı-sürükleme VEYA tek dokunuş (Mısır Makinesi hissi!)
  let kolBasY: number | null = null;
  let kolAci = 0;
  kolBtn.addEventListener('pointerdown', (e) => {
    if (kolBtn.disabled || mesgul || kuzuModu) return;
    e.preventDefault();
    kolBtn.setPointerCapture(e.pointerId);
    kolBasY = e.clientY;
    kolAci = 0;
    kolBtn.style.transition = 'none';
  });
  kolBtn.addEventListener('pointermove', (e) => {
    if (kolBasY === null) return;
    const dy = (e.clientY - kolBasY) / olcekAl();
    kolAci = Math.max(0, Math.min(54, dy * 0.45));
    kolBtn.style.rotate = `${kolAci}deg`;
  });
  const kolBirak = () => {
    if (kolBasY === null) return;
    const cekildi = kolAci >= 22 || kolAci < 4; // Aşağı çektiyse veya tek dokunduysa!
    kolBasY = null;
    kolBtn.style.transition = '';
    kolBtn.style.rotate = '';
    if (cekildi) void kolCek();
  };
  kolBtn.addEventListener('pointerup', kolBirak);
  kolBtn.addEventListener('pointercancel', kolBirak);
  kolBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') void kolCek();
  });

  // 3 renk haznesi (kırmızı / mavi / yeşil)
  const renkDugmeleri: Record<BalonRengi, HTMLButtonElement> = {} as Record<BalonRengi, HTMLButtonElement>;
  const renkYer: Array<{ r: BalonRengi; x: number; y: number }> = [
    { r: 'kirmizi', x: ARABA_X + 104, y: ARABA_Y + 314 },
    { r: 'mavi', x: ARABA_X + 183, y: ARABA_Y + 314 },
    { r: 'yesil', x: ARABA_X + 261, y: ARABA_Y + 314 },
  ];
  for (const item of renkYer) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bt-renk-dugme';
    b.setAttribute('aria-label', balonRenkAdi(item.r));
    koy(b, item.x, item.y, 68, 68);
    b.addEventListener('click', () => {
      if (mesgul) return;
      seciliRenk = item.r;
      secilenRenkler.add(item.r);
      efektCal('tak', 1.18, 0.85);
      esnekVur(araba, 0.45);
      renkleriGuncelle();
    });
    renkDugmeleri[item.r] = b;
    kontrolKatmani.append(b);
  }
  function renkleriGuncelle() {
    for (const r of ['kirmizi', 'mavi', 'yesil'] as const) {
      renkDugmeleri[r].classList.toggle('secili-renk', seciliRenk === r);
    }
  }
  renkleriGuncelle();

  // Yeşil Gönder düğmesi (arabanın tam altında, sıfır çakışma)
  const gonderBtn = dokunDugme(
    '/assets/ortak/dugme/onay.webp',
    tr('Balonları gönder', 'Send balloons'),
    () => void balonlariGonder(),
  );
  koy(gonderBtn, ARABA_X + 162, 808, 120, 120);
  kontrolKatmani.append(gonderBtn);

  // Büyük Durak 3: Çizilmiş ahşap kurdele-tepsi.webp + gerçek demet-5 / demet-2 / 1-balon kartları!
  const kurdelePanel = document.createElement('div');
  kurdelePanel.className = 'katman bt-demet-secici';
  koy(kurdelePanel, 536, 788, 684, 154);
  kurdelePanel.hidden = true;
  kontrolKatmani.append(kurdelePanel);

  // 3. Lokum + Oyuncak Kuzu (sağda bekler, dokununca neşeyle zıplar!)
  const lokum = resim('/assets/matematik/dolmus/lokum-dur.webp', 'canli-nefes');
  koy(lokum, 1348, 520, 170, 236);
  const kuzu = resim('/assets/matematik/hat1/kuzu-dur.webp');
  koy(kuzu, 1226, 622, 132, 154);
  tepkiKatmani.append(lokum, kuzu);

  // Duru & Mino komedi slotları
  const duru = resim('/assets/matematik/hat1/duru-goster.webp');
  koy(duru, 536, 514, 196, 262);
  duru.hidden = true;

  const minoEldiven = resim('/assets/matematik/hat1/mino-eldiven.webp');
  koy(minoEldiven, 518, 480, 238, 308);
  minoEldiven.hidden = true;

  tepkiKatmani.append(duru, minoEldiven);

  const toplamBalon = () => balonlar.reduce((t, b) => t + b.boyut, 0);

  function kurdelePaneliniCiz() {
    const ayar = duraklar[aktifDurak];
    if (!ayar.kurdeleLimiti) {
      kurdelePanel.hidden = true;
      return;
    }
    kurdelePanel.hidden = false;
    kurdelePanel.replaceChildren();
    const kalan = Math.max(0, ayar.kurdeleLimiti - balonlar.length);

    // Çizilmiş ahşap tepsi zemini (SIFIR CSS beyaz kutusu!)
    const tepsi = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
    koy(tepsi, 0, 0, 684, 154);
    tepsi.style.objectFit = 'fill';
    kurdelePanel.append(tepsi);

    // Sol bölümde 3 gerçek pembe kurdele
    for (let i = 0; i < ayar.kurdeleLimiti; i++) {
      const k = resim('/assets/matematik/ortak/kurdele.webp');
      koy(k, 28 + i * 62, 54, 58, 46);
      k.style.opacity = i < kalan ? '1' : '0.22';
      kurdelePanel.append(k);
    }

    // Sağ bölümde 3 gerçek çizimli balon demeti (5 / 2 / 1) + çizimli rakam
    const demetler: Array<{ boyut: 5 | 2 | 1; src: string; x: number }> = [
      { boyut: 5, src: '/assets/matematik/hat1/zengin/demet-5.webp', x: 244 },
      { boyut: 2, src: '/assets/matematik/hat1/zengin/demet-2.webp', x: 392 },
      { boyut: 1, src: balonResmi(seciliRenk), x: 540 },
    ];
    for (const d of demetler) {
      const btn = dokunDugme(
        d.src,
        tr(`${d.boyut} balonluk demet`, `Bundle of ${d.boyut}`),
        () => {
          if (mesgul) return;
          seciliDemet = d.boyut;
          efektCal('tak', 1.15, 0.85);
          kurdelePaneliniCiz();
        },
        `bt-demet-btn ${seciliDemet === d.boyut ? 'secili vurgulu' : ''}`,
      );
      koy(btn, d.x, 18, 122, 122);
      const rk = rakamKutusu(d.boyut, 40);
      rk.style.position = 'absolute';
      rk.style.right = '2px';
      rk.style.bottom = '2px';
      rk.style.filter = 'drop-shadow(2px 0 white) drop-shadow(-2px 0 white) drop-shadow(0 2px white) drop-shadow(0 -2px white)';
      btn.append(rk);
      kurdelePanel.append(btn);
    }
  }

  let perdeEl: HTMLImageElement | null = null;
  let misafirKutulari: Array<{ el: HTMLImageElement; x: number; y: number }> = [];

  function misafirleriCiz(perdeKapali: boolean) {
    misafirKatmani.replaceChildren();
    misafirKutulari = [];
    const ayar = duraklar[aktifDurak];
    const adet = ayar.hedef;
    const basX = adet <= 4 ? 748 : adet <= 6 ? 658 : 596;
    const adim = adet <= 4 ? 126 : adet <= 6 ? 98 : 78;

    for (let i = 0; i < adet; i++) {
      const m = MISAFIRLER[i % MISAFIRLER.length];
      const im = resim(m.bekle, 'canli-nefes');
      const x = basX + i * adim;
      const y = 470 + (i % 2) * 14;
      koy(im, x, y, 148, 206);
      im.style.animationDelay = `${(i * 0.27).toFixed(2)}s`;
      misafirKatmani.append(im);
      misafirKutulari.push({ el: im, x: x + 74, y: y + 40 });
    }

    if (ayar.perde) {
      perdeEl = resim(perdeKapali ? '/assets/matematik/dolmus/perde-2.webp' : '/assets/matematik/dolmus/perde-0.webp');
      koy(perdeEl, basX - 28, 434, adim * adet + 126, 272);
      perdeEl.style.objectFit = 'fill';
      perdeEl.style.zIndex = '8';
      misafirKatmani.append(perdeEl);
    } else {
      perdeEl = null;
    }
  }

  function balonlariCiz() {
    balonKatmani.replaceChildren();
    const n = balonlar.length;
    const basX = 96;
    const aralik = n > 7 ? 76 : n > 5 ? 88 : 102;

    balonlar.forEach((b, idx) => {
      const demetMi = b.boyut > 1;
      const btn = dokunDugme(
        demetResmi(b),
        tr('Balonu patlat', 'Pop balloon'),
        () => void balonuPatlat(b.id),
        'balon-suz',
      );
      const w = demetMi ? 126 : 94;
      const h = demetMi ? 148 : 116;
      const bx = basX + idx * (demetMi ? 140 : aralik);
      const by = (demetMi ? 86 : 108) + (idx % 2) * 18;
      koy(btn, bx, by, w, h);
      btn.style.animationDelay = `${(idx * 0.17).toFixed(2)}s`;

      if (!demetMi) {
        const ip = resim('/assets/matematik/balon/ip-0.webp');
        koy(ip, 31, 110, 32, 92);
        btn.append(ip);
      } else {
        const rk = rakamKutusu(b.boyut, 42);
        rk.style.position = 'absolute';
        rk.style.right = '6px';
        rk.style.bottom = '10px';
        rk.style.filter = 'drop-shadow(2px 0 white) drop-shadow(-2px 0 white) drop-shadow(0 2px white) drop-shadow(0 -2px white)';
        btn.append(rk);
      }

      balonKatmani.append(btn);
    });

    // Arabanın mint ekranında çizilmiş rakam sayacı
    if (toplamBalon() > 0) {
      const sayac = rakamKutusu(toplamBalon(), 66);
      sayac.style.position = 'absolute';
      sayac.style.left = px(ARABA_X + 186);
      sayac.style.top = px(ARABA_Y + 132);
      balonKatmani.append(sayac);
    }

    const ayar = duraklar[aktifDurak];
    gonderBtn.disabled = mesgul || balonlar.length === 0 || kuzuModu;
    gonderBtn.classList.toggle('vurgulu', !gonderBtn.disabled && toplamBalon() >= ayar.hedef);
    kolBtn.disabled =
      mesgul ||
      kuzuModu ||
      toplamBalon() >= 10 ||
      (!!ayar.kurdeleLimiti && balonlar.length >= ayar.kurdeleLimiti);
    kurdelePaneliniCiz();
  }

  async function kolCek() {
    if (mesgul || kuzuModu) return;
    const ayar = duraklar[aktifDurak];
    if (ayar.kurdeleLimiti && balonlar.length >= ayar.kurdeleLimiti) return;
    if (toplamBalon() >= 10) return;

    ipucu.gizle();
    minoEldiven.hidden = true;
    duru.hidden = true;
    kolBtn.classList.add('cekildi');
    efektCal('kol', 1, 1);
    esnekVur(araba, 1.1);
    pufGoster(kok, ARABA_X + 206, ARABA_Y - 12, 128);

    const boyut: 1 | 2 | 5 = ayar.kurdeleLimiti ? seciliDemet : 1;
    balonlar.push({ id: sonrakiId++, renk: seciliRenk, boyut });
    secilenRenkler.add(seciliRenk);

    await bekle(175);
    kolBtn.classList.remove('cekildi');
    efektCal('uc', 1.12, 0.72);
    balonlariCiz();

    // Her tekli balonda canlı sesli sayma ("Bir!", "İki!", "Üç!"...)
    const top = toplamBalon();
    if (!ayar.kurdeleLimiti && top <= 7) {
      saySesi(top);
    } else {
      efektCal('zil', 0.9 + top * 0.05, 0.7);
    }

    // Bacadan esneyerek yükselme animasyonu
    const son = balonKatmani.querySelector<HTMLElement>('button:last-of-type');
    son?.animate(
      [
        { transform: 'translate(-90px, 165px) scale(0.32, 0.45)' },
        { transform: 'translate(0, -18px) scale(1.14, 0.9)', offset: 0.68 },
        { transform: 'translate(0, 0) scale(1, 1)' },
      ],
      { duration: 320, easing: 'ease-out' },
    );
  }

  async function balonuPatlat(id: number) {
    if (mesgul) return;
    const idx = balonlar.findIndex((b) => b.id === id);
    if (idx < 0) return;
    const el = balonKatmani.querySelectorAll<HTMLElement>('button')[idx];
    const rx = el ? parseFloat(el.style.left) + el.offsetWidth / 2 : 300;
    const ry = el ? parseFloat(el.style.top) + el.offsetHeight / 2 : 160;
    balonlar.splice(idx, 1);
    await patlamaGoster(kok, rx, ry, 126);
    balonlariCiz();
  }

  function kuzuAnimasyonuDurdur() {
    window.clearInterval(kuzuTimer);
    window.clearInterval(lokumZiplaTimer);
    kuzuTimer = 0;
    lokumZiplaTimer = 0;
  }

  async function kuzuHavalandir(fazla: number) {
    kuzuModu = true;
    hataSayisi++;
    efektCal('yay', 1.05, 0.95);
    efektCal('kikir', 1, 0.95);

    lokum.classList.remove('canli-nefes');
    lokum.src = '/assets/matematik/hat1/lokum-zipla-yetis.webp';
    koy(lokum, 1322, 444, 200, 296);

    duru.src = '/assets/matematik/hat1/duru-goster.webp';
    duru.hidden = false;
    esnekVur(duru, 0.9);
    sesliSoyle(
      'balon_fazla',
      fazla === 1 ? 'Bir balon fazla! Kuzudaki balona dokun, patlat!' : `${fazla} balon fazla! Kuzudaki balonlara dokun, patlat!`,
      fazla === 1 ? 'One balloon too many! Pop the extra balloon on Lamb!' : `${fazla} balloons too many! Pop the extra balloons on Lamb!`,
    );

    let kalanFazla = fazla;
    let kare = 0;
    kuzuAnimasyonuDurdur();
    kuzu.src = '/assets/matematik/hat1/kuzu-uc-0.webp';
    kuzu.classList.add('balon-suz');
    kuzuTimer = window.setInterval(() => {
      if (durduruldu) return kuzuAnimasyonuDurdur();
      kare = 1 - kare;
      kuzu.src = `/assets/matematik/hat1/kuzu-uc-${kare}.webp`;
    }, 160);

    // Lokum kuzuya yetişmek için neşeyle tekrar tekrar zıplar!
    const lokumHoplayis = () => {
      lokum.animate(
        [{ transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(-34px) scale(0.94,1.08)', offset: 0.45 }, { transform: 'translateY(0) scale(1.06,0.94)', offset: 0.85 }, { transform: 'translateY(0) scale(1,1)' }],
        { duration: 540, easing: 'ease-out' },
      );
    };
    lokumHoplayis();
    lokumZiplaTimer = window.setInterval(() => {
      if (durduruldu || !kuzuModu) return;
      lokumHoplayis();
    }, 1650);

    const kuzuKonumla = () => {
      const yukseklik = Math.min(345, 150 + kalanFazla * 56);
      koy(kuzu, 1216, 595 - yukseklik, 174, 210);
    };
    kuzuKonumla();

    const fazlaKap = document.createElement('div');
    fazlaKap.className = 'katman';
    koy(fazlaKap, 0, 0, 1600, 960);
    fazlaKap.style.zIndex = '22';
    tepkiKatmani.append(fazlaKap);

    const fazlaBalonlariCiz = () => {
      fazlaKap.replaceChildren();
      const kuzuTop = parseFloat(kuzu.style.top);
      const ipX = parseFloat(kuzu.style.left) + 116;
      for (let i = 0; i < kalanFazla; i++) {
        const bRenk = balonlar[balonlar.length - 1 - i]?.renk ?? seciliRenk;
        const b = dokunDugme(
          balonResmi(bRenk),
          tr('Fazla balonu patlat', 'Pop extra balloon'),
          async () => {
            if (mesgul) return;
            mesgul = true;
            const bx = parseFloat(b.style.left) + 48;
            const by = parseFloat(b.style.top) + 58;
            kalanFazla--;
            await patlamaGoster(kok, bx, by, 136);
            if (kalanFazla <= 0) {
              fazlaKap.remove();
              kuzuAnimasyonuDurdur();
              kuzu.classList.remove('balon-suz');
              kuzu.src = '/assets/matematik/hat1/kuzu-dur.webp';
              koy(kuzu, 1226, 622, 132, 154);
              esnekVur(kuzu, 1.1);
              lokum.src = '/assets/matematik/uctu/lokum-alkis.webp';
              koy(lokum, 1348, 520, 170, 236);
              esnekVur(lokum, 1.1);
              duru.src = '/assets/matematik/hat1/duru-sevin.webp';
              sesliSoyle('balon_tam', 'Tam oldu! Kuzu Lokum’un kucağına indi!', 'Just right! Lamb is back in Lokum’s arms!');
              kuzuModu = false;
              mesgul = false;
              await duragiBitir();
            } else {
              kuzuKonumla();
              esnekVur(kuzu, 0.7);
              fazlaBalonlariCiz();
              mesgul = false;
            }
          },
          'vurgulu balon-suz',
        );
        const ofsetX = (i - (kalanFazla - 1) / 2) * 78;
        koy(b, ipX - 48 + ofsetX, Math.max(46, kuzuTop - 116), 96, 118);
        fazlaKap.append(b);
      }
    };
    fazlaBalonlariCiz();
  }

  async function balonlariGonder() {
    if (mesgul || kuzuModu || balonlar.length === 0) return;
    mesgul = true;
    ipucu.gizle();
    gonderBtn.disabled = true;
    kolBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    if (perdeEl) {
      efektCal('araba', 1.4, 0.7);
      perdeEl.src = '/assets/matematik/dolmus/perde-1.webp';
      await bekle(115);
      perdeEl.src = '/assets/matematik/dolmus/perde-0.webp';
      await bekle(130);
    }

    const toplam = toplamBalon();
    const ucanSayisi = Math.min(toplam, ayar.hedef);

    const ucanKap = document.createElement('div');
    ucanKap.className = 'katman';
    koy(ucanKap, 0, 0, 1600, 960);
    ucanKap.style.zIndex = '19';
    tepkiKatmani.append(ucanKap);

    // Balonlar arabadan her misafirin eline parabolik uçuşla gider, misafir neşeyle zıplar!
    for (let i = 0; i < ucanSayisi; i++) {
      if (durduruldu) return;
      const hedef = misafirKutulari[i];
      const renk = balonlar[i % balonlar.length]?.renk ?? seciliRenk;
      const bSrc = balonResmi(renk);
      saySesi(i + 1);
      await parabolUcur(kok, bSrc, [ARABA_X + 210, 180], [hedef.x, hedef.y - 52], {
        w: 76,
        h: 94,
        yay: 110,
        sureMs: 260,
        don: 12,
      });
      const b = resim(bSrc, 'balon-suz');
      koy(b, hedef.x - 38, hedef.y - 98, 76, 94);
      ucanKap.append(b);
      hedef.el.src = MISAFIRLER[i % MISAFIRLER.length].alkis;
      esnekVur(hedef.el, 0.95);
      await bekle(65);
    }

    if (toplam === ayar.hedef) {
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      esnekVur(duru, 1);
      sesliSoyle('balon_tam', 'Tam oldu! Herkese bir balon düştü!', 'Just right! Everyone got a balloon!');
      await bekle(950);
      ucanKap.remove();
      mesgul = false;
      await duragiBitir();
      return;
    }

    if (toplam > ayar.hedef) {
      const fazla = toplam - ayar.hedef;
      balonKatmani.replaceChildren();
      mesgul = false;
      await kuzuHavalandir(fazla);
      ucanKap.remove();
      return;
    }

    // Eksik balon -> Mino eldiven şişirir, eldivenler parabolik uçuşla balonsuz arkadaşlara konar!
    const eksik = ayar.hedef - toplam;
    hataSayisi++;
    efektCal('kikir', 1, 1);
    duru.hidden = true;
    minoEldiven.hidden = false;
    esnekVur(minoEldiven, 1.05);

    sesliSoyle(
      'balon_eldiven',
      ayar.kurdeleLimiti && balonlar.length >= ayar.kurdeleLimiti
        ? 'Kurdele bitti, eldiven şişirdim! Büyük demeti dene.'
        : eksik === 1
          ? 'Bir balon eksik kaldı, eldiven şişirdim!'
          : `${eksik} balon eksik kaldı, eldiven şişirdim!`,
      ayar.kurdeleLimiti && balonlar.length >= ayar.kurdeleLimiti
        ? 'Out of ribbons, so I blew up gloves! Try a bigger bundle.'
        : eksik === 1
          ? 'One short, so I blew up a glove!'
          : `${eksik} short, so I blew up gloves!`,
    );

    for (let i = ucanSayisi; i < ayar.hedef; i++) {
      if (durduruldu) return;
      const hedef = misafirKutulari[i];
      await parabolUcur(
        kok,
        '/assets/matematik/ortak/eldiven-balon.webp',
        [635, 520],
        [hedef.x, hedef.y - 52],
        { w: 78, h: 100, yay: 95, sureMs: 220, don: -18 },
      );
      const eld = resim('/assets/matematik/ortak/eldiven-balon.webp', 'balon-suz');
      koy(eld, hedef.x - 39, hedef.y - 100, 78, 100);
      ucanKap.append(eld);
      efektCal('yay', 1.25, 0.55);
      esnekVur(hedef.el, 0.8);
    }

    const k = kayitOku();
    k.hataHatiralari.eldivenSayisi += eksik;
    kayitYaz(k);

    if (hataSayisi >= 2) {
      cerenYardimGoster(
        kok,
        ayar.kurdeleLimiti
          ? '5, 2 ve 1 demetlerini toplarsak tam 8 balon eder!'
          : `${ayar.hedef} arkadaş bekliyor; her biri için bir balon çekelim.`,
        ayar.kurdeleLimiti
          ? 'Bundles of 5, 2 and 1 make 8 balloons!'
          : `${ayar.hedef} friends are waiting; let’s make one balloon for each.`,
      );
    }

    await bekle(1750);
    ucanKap.remove();
    mesgul = false;
    balonlariCiz();
  }

  async function duragiBitir() {
    kutlamaSac(kok);
    await bekle(950);
    if (durduruldu) return;
    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('balon', (k) => {
        k.akan.balonRenkleri = [...secilenRenkler];
      });
      sesliSoyle('son', 'Harika! Şimdi Havalan! zamanı!', 'Awesome! Time to Lift Off!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          void durakBaslat();
        },
        {
          etiketTr: 'Havalan!',
          etiketEn: 'Lift Off!',
          git: () => git('havalan'),
        },
      );
      return;
    }
    void durakBaslat();
  }

  async function durakBaslat() {
    const ayar = duraklar[aktifDurak];
    duraklariGoster(duraklar.length, aktifDurak);
    balonlar = [];
    hataSayisi = 0;
    kuzuModu = false;
    kuzuAnimasyonuDurdur();
    duru.hidden = true;
    minoEldiven.hidden = true;
    lokum.classList.add('canli-nefes');
    lokum.src = '/assets/matematik/dolmus/lokum-dur.webp';
    koy(lokum, 1348, 520, 170, 236);
    kuzu.classList.remove('balon-suz');
    kuzu.src = '/assets/matematik/hat1/kuzu-dur.webp';
    koy(kuzu, 1226, 622, 132, 154);
    seciliDemet = 5;

    if (ayar.perde) {
      mesgul = true;
      misafirleriCiz(false);
      balonlariCiz();
      sesliSoyle('balon_perde', ayar.baslikTr, ayar.baslikEn);
      await bekle(1950);
      if (durduruldu) return;
      if (perdeEl) {
        efektCal('araba', 1.4, 0.7);
        perdeEl.src = '/assets/matematik/dolmus/perde-1.webp';
        await bekle(120);
        perdeEl.src = '/assets/matematik/dolmus/perde-2.webp';
      }
      mesgul = false;
    } else {
      misafirleriCiz(false);
      sesliSoyle(ayar.sesAnahtar, ayar.baslikTr, ayar.baslikEn);
    }

    balonlariCiz();
    ipucu.kur(ARABA_X + 394, ARABA_Y + 215, 0, 48, 4200);
  }

  void durakBaslat();

  return () => {
    durduruldu = true;
    kuzuAnimasyonuDurdur();
    ipucu.gizle();
  };
}
