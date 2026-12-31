// 3.2 Sal (Hat 3 · Dere: Kuzuyu Getir) — 5'i ve 10'u tamamlama, iki eşit sefer ve brandalı eksiltme!
// 2. Rapor §6.2:
//  - Hat 2 Tahterevalli eşya etiketleri geri döner (Karpuz 3, Sepet 2, Sandık 5, Çuval 1, her arkadaş 1)!
//  - Kırmızı su çizgisi Küçük'te 5, Büyük'te 10! Sal iskeleye bağlıyken batmaz; ip çözülünce sonuç görülür!
//  - Durak 1 (Tam yük), Durak 2 (İki eşit sefer), Durak 3 (Brandalı sal: su çizgisi gizli yükü gösterir, kalanı tamamla!).
//  - Fazla yük -> sal ağır ağır batar, Kino'nun başına kurbağa konar (`olcu/kurbaga-0.webp`)!
//  - Hafif yük -> akıntı salı ördeklere sürükler, ördekler sala kurulur (`hat1/ordek.webp`)!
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
  parabolUcur,
  px,
  rakamKutusu,
  resim,
  sayacPlaka,
  surukleBagla,
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

interface YukOge {
  id: number;
  ad: string;
  agirlik: number;
  src: string;
  w: number;
  h: number;
}

const YUK_SABLON = {
  sandik: () => ({ ad: 'Sandık (5)', agirlik: 5, src: '/assets/matematik/hat2/sandik-5.webp', w: 108, h: 108 }),
  karpuz: () => ({ ad: 'Karpuz (3)', agirlik: 3, src: '/assets/matematik/bagaj/karpuz.webp', w: 102, h: 86 }),
  sepet: () => ({ ad: 'Sepet (2)', agirlik: 2, src: '/assets/matematik/hat2/sepet-2.webp', w: 98, h: 92 }),
  cuval: () => ({ ad: 'Çuval (1)', agirlik: 1, src: '/assets/matematik/hat2/cuval-1.webp', w: 80, h: 90 }),
  lokum: () => ({ ad: 'Lokum (1)', agirlik: 1, src: '/assets/matematik/uctu/lokum-hazir.webp', w: 86, h: 112 }),
  mino: () => ({ ad: 'Mino (1)', agirlik: 1, src: '/assets/matematik/uctu/mino-hazir.webp', w: 86, h: 112 }),
  zipzip: () => ({ ad: 'Zıpzıp (1)', agirlik: 1, src: '/assets/matematik/uctu/zipzip-hazir.webp', w: 86, h: 112 }),
  bulut: () => ({ ad: 'Bulut (1)', agirlik: 1, src: '/assets/matematik/uctu/bulut-hazir.webp', w: 86, h: 112 }),
};

interface SalDurak {
  tip: 'tam' | 'ikiSefer' | 'branda';
  hedef: number;
  gizliYuk: number;
  seferSayisi: 1 | 2;
  iskele: Array<() => Omit<YukOge, 'id'>>;
  baslikTr: string;
  baslikEn: string;
}

export function salKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  const duraklar: SalDurak[] = buyuk
    ? [
        {
          tip: 'tam',
          hedef: 10,
          gizliYuk: 0,
          seferSayisi: 1,
          iskele: [YUK_SABLON.sandik, YUK_SABLON.karpuz, YUK_SABLON.sepet, YUK_SABLON.lokum, YUK_SABLON.mino, YUK_SABLON.zipzip],
          baslikTr: 'Kırmızı su çizgisi 10! Salı tam 10 ağırlığına getirip karşıya geç!',
          baslikEn: 'The red waterline is 10! Load the raft to exactly 10 and cross!',
        },
        {
          tip: 'ikiSefer',
          hedef: 10,
          gizliYuk: 0,
          seferSayisi: 2, // Toplam 20 yük = 2 tam 10'luk sefer! (5+3+2=10 ve 5+3+1+1=10)
          iskele: [
            YUK_SABLON.sandik,
            YUK_SABLON.sandik,
            YUK_SABLON.karpuz,
            YUK_SABLON.karpuz,
            YUK_SABLON.sepet,
            YUK_SABLON.lokum,
            YUK_SABLON.mino,
          ],
          baslikTr: 'Herkes ve her şey İKİ TAM SEFERDE geçecek! İki sefer de tam 10 olsun!',
          baslikEn: 'Cross in TWO EXACT TRIPS! Load exactly 10 for each trip!',
        },
        {
          tip: 'branda',
          hedef: 10,
          gizliYuk: 6, // Branda altında 6 yük var -> 4 ekle!
          seferSayisi: 1,
          iskele: [YUK_SABLON.karpuz, YUK_SABLON.sepet, YUK_SABLON.cuval, YUK_SABLON.lokum, YUK_SABLON.mino],
          baslikTr: 'Salın üstünde branda var, su çizgisi 6’yı gösteriyor! 10’a tamamlamak için kaç eklemeli?',
          baslikEn: 'A tarp hides cargo at waterline 6! How much more reaches 10?',
        },
      ]
    : [
        {
          tip: 'tam',
          hedef: 5,
          gizliYuk: 0,
          seferSayisi: 1,
          // 2. Rapor birebir örneği: Kırmızı çizgi 5; Karpuz (3) + Lokum + Mino + Zıpzıp!
          iskele: [YUK_SABLON.karpuz, YUK_SABLON.lokum, YUK_SABLON.mino, YUK_SABLON.zipzip],
          baslikTr: 'Kırmızı çizgi 5! İskeleden tam 5’lik yük bindir, sonra ipi çöz!',
          baslikEn: 'The red waterline is 5! Load exactly 5 onto the raft, then cast off!',
        },
        {
          tip: 'ikiSefer',
          hedef: 5,
          gizliYuk: 0,
          seferSayisi: 2, // Toplam 10 = 5 + 5! (Karpuz 3 + Sepet 2, sonra 2+1+1+1=5)
          iskele: [YUK_SABLON.karpuz, YUK_SABLON.sepet, YUK_SABLON.sepet, YUK_SABLON.lokum, YUK_SABLON.mino, YUK_SABLON.zipzip],
          baslikTr: 'İki seferde herkes geçecek! Her seferde tam 5’lik yük bindir!',
          baslikEn: 'Two trips across! Load exactly 5 on each trip!',
        },
        {
          tip: 'branda',
          hedef: 5,
          gizliYuk: 3, // 2. Rapor birebir örneği: branda altında 3 var -> 2 tamamla!
          seferSayisi: 1,
          iskele: [YUK_SABLON.sepet, YUK_SABLON.lokum, YUK_SABLON.mino, YUK_SABLON.zipzip],
          baslikTr: 'Sal brandayla örtülü, su çizgisi 3’ü gösteriyor! 5’e tamamlamak için kaç eklemeli?',
          baslikEn: 'The raft has a tarp at waterline 3! Add the rest to reach 5!',
        },
      ];

  let aktifDurak = 0;
  let kalanSefer = 1;
  let iskeleOgeler: YukOge[] = [];
  let salOgeler: YukOge[] = [];
  let sonrakiId = 1;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Minkino Deresi Fonu (`dere-sal-fon.webp`)
  kok.append(resim('/assets/matematik/hat3/dere-sal-fon.webp', 'fon-meydan'));

  // 2. Yüzen Tahta Sal Grubu (merkezde iskeleye bağlı başlar, çözülünce sağ kıyıya süzülür!)
  const salKap = document.createElement('div');
  salKap.className = 'katman';
  koy(salKap, 468, 474, 420, 210);
  salKap.style.transition = 'left 1.45s cubic-bezier(0.32, 0.08, 0.24, 1), top 0.55s ease';
  salKap.style.zIndex = '12';
  kok.append(salKap);

  const salImg = resim('/assets/matematik/hat3/tahta-sal.webp');
  koy(salImg, 10, 128, 400, 74);
  salImg.style.zIndex = '4';
  salKap.append(salImg);

  // Durak 3 brandası (`sal-branda.webp`)
  const brandaImg = resim('/assets/matematik/hat3/sal-branda.webp');
  koy(brandaImg, 22, 34, 174, 106);
  brandaImg.style.zIndex = '6';
  brandaImg.hidden = true;
  salKap.append(brandaImg);

  const salYukKatman = document.createElement('div');
  salYukKatman.className = 'katman';
  koy(salYukKatman, 0, 0, 420, 146);
  salYukKatman.style.zIndex = '8';
  salKap.append(salYukKatman);

  // Kino salın ucunda kürek bekler + Komedi: Başına kurbağa konar!
  const kino = resim('/assets/matematik/uctu/kino-hazir.webp', 'canli-nefes');
  koy(kino, 324, 14, 96, 124);
  kino.style.zIndex = '5';
  salKap.append(kino);

  const kurbaga = resim('/assets/matematik/olcu/kurbaga-0.webp');
  koy(kurbaga, 342, -28, 66, 56);
  kurbaga.style.zIndex = '10';
  kurbaga.hidden = true;
  salKap.append(kurbaga);

  // Salın yanındaki dikey SU ÇİZGİSİ GÖSTERGESİ (kırmızı hedef çizgisi!)
  const suOlcek = document.createElement('div');
  suOlcek.className = 'sl-olcek';
  koy(suOlcek, 908, 444, 48, 224);
  suOlcek.style.zIndex = '15';
  kok.append(suOlcek);

  // Komedi: Hafif salda sala kurulan ördekler!
  const ordek1 = resim('/assets/matematik/hat1/ordek.webp');
  koy(ordek1, 96, 44, 82, 82);
  ordek1.hidden = true;
  ordek1.style.zIndex = '11';
  const ordek2 = resim('/assets/matematik/hat1/ordek.webp');
  koy(ordek2, 186, 44, 82, 82);
  ordek2.hidden = true;
  ordek2.style.zIndex = '11';
  salKap.append(ordek1, ordek2);

  // Sağ kıyıda bekleyen Duru
  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1344, 344, 174, 238);
  duru.hidden = true;
  duru.style.zIndex = '15';
  kok.append(duru);

  // Alt ahşap iskele tepsisi (`kurdele-tepsi.webp`) + Sayaç plakası + İpi çöz kordonu
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 356, 796, 888, 148);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const iskeleKatman = document.createElement('div');
  iskeleKatman.className = 'katman';
  koy(iskeleKatman, 0, 0, 1600, 960);
  iskeleKatman.style.zIndex = '19';
  kok.append(iskeleKatman);

  const sayacKap = document.createElement('div');
  sayacKap.className = 'katman';
  koy(sayacKap, 114, 804, 196, 94);
  sayacKap.style.zIndex = '16';
  kok.append(sayacKap);

  const cozBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Salın ipini çöz!', 'Cast off the raft!'),
    () => void saliGonder(),
    'hv-kordon vurgulu',
  );
  koy(cozBtn, 1372, 742, 110, 184);
  cozBtn.style.zIndex = '22';
  kok.append(cozBtn);

  function toplamYuk(): number {
    return duraklar[aktifDurak].gizliYuk + salOgeler.reduce((s, o) => s + o.agirlik, 0);
  }

  function ogeEtiketliDugme(o: YukOge, etiket: string, tikla: () => void): HTMLButtonElement {
    const btn = dokunDugme(o.src, etiket, tikla);
    if (o.agirlik >= 2) {
      const roz = document.createElement('div');
      roz.className = 'th-etiket';
      roz.append(rakamKutusu(o.agirlik, 26));
      btn.append(roz);
    }
    return btn;
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    const yuk = toplamYuk();
    brandaImg.hidden = ayar.gizliYuk <= 0;

    // Sal üstündeki yükler (dokunulunca iskeleye geri iner)
    salYukKatman.replaceChildren();
    const basSalX = ayar.gizliYuk > 0 ? 196 : 24;
    const step = Math.min(72, (ayar.gizliYuk > 0 ? 128 : 284) / Math.max(1, salOgeler.length));
    salOgeler.forEach((o, i) => {
      const btn = ogeEtiketliDugme(o, tr('Saldan indir', 'Remove from raft'), () => {
        if (mesgul) return;
        salOgeler.splice(i, 1);
        iskeleOgeler.push(o);
        efektCal('kay', 1.1, 0.8);
        sahneyiCiz();
      });
      koy(btn, Math.round(basSalX + i * step), Math.round(136 - o.h), o.w, o.h);
      btn.disabled = mesgul;
      salYukKatman.append(btn);
    });

    // Su çizgisi göstergesi (her 1 ağırlık 1 çubuk doldurur, hedef kırmızı yanar!)
    suOlcek.replaceChildren();
    const maxCizgi = ayar.hedef + 2;
    for (let i = 1; i <= maxCizgi; i++) {
      const c = document.createElement('div');
      c.className = 'lm-cizgi';
      if (i === ayar.hedef) c.classList.add('hedef');
      if (i <= yuk) c.classList.add('dolu');
      suOlcek.append(c);
    }

    // Alt iskeledeki bekleyen yükler
    iskeleKatman.replaceChildren();
    const n = iskeleOgeler.length;
    const aralik = Math.min(118, 790 / Math.max(1, n));
    const basX = 800 - ((n - 1) * aralik) / 2;
    iskeleOgeler.forEach((o, i) => {
      const bindir = () => {
        if (mesgul) return;
        const idx = iskeleOgeler.findIndex((x) => x.id === o.id);
        if (idx < 0) return;
        iskeleOgeler.splice(idx, 1);
        salOgeler.push(o);
        efektCal('tak', 1.15, 0.9);
        const y = toplamYuk();
        if (y <= 7) saySesi(y);
        else efektCal('zil', 1.05, 0.8);
        esnekVur(salKap, 0.85);
        sahneyiCiz();
      };
      const btn = ogeEtiketliDugme(o, tr('Sala bindir', 'Load onto raft'), bindir);
      koy(btn, Math.round(basX + i * aralik - 48), 812, 96, 112);
      btn.disabled = mesgul;
      surukleBagla(kok, btn, () => [{ el: salKap, onBirak: bindir }], { kilitli: () => mesgul, genislet: 46 });
      iskeleKatman.append(btn);
    });

    sayacKap.replaceChildren(sayacPlaka(yuk, 196, 94, '/assets/matematik/hat3/tahta-sal.webp'));
    cozBtn.disabled = mesgul;
  }

  async function saliGonder() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    kurbaga.hidden = true;
    ordek1.hidden = true;
    ordek2.hidden = true;
    cozBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    const yuk = toplamYuk();
    efektCal('kol', 1.1, 0.85);

    if (yuk > ayar.hedef) {
      // FAZLA YÜK KOMEDİSİ: Sal derenin ortasında ağır ağır batar, Kino'nun başına kurbağa konar!
      hataSayisi++;
      salKap.style.left = px(610);
      salKap.style.top = px(564);
      efektCal('sicrama', 0.85, 1);
      await bekle(950);
      if (durduruldu) return;
      await parabolUcur(kok, '/assets/matematik/olcu/kurbaga-0.webp', [860, 680], [975, 520], {
        w: 66,
        h: 56,
        yay: 140,
        sureMs: 460,
      });
      if (durduruldu) return;
      kurbaga.hidden = false;
      kino.src = '/assets/matematik/uctu/kino-sasir.webp';
      esnekVur(kurbaga, 1.15);
      efektCal('kikir', 1.05, 0.95);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'sal_batti',
        `Glup glup! Yük ${yuk} oldu, kırmızı çizgiyi (${ayar.hedef}) aştı! Kino’nun başına kurbağa kondu!`,
        `Glub glub! Load is ${yuk}, over the red line (${ayar.hedef})! A frog hopped onto Kino’s head!`,
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(kok, `Kırmızı çizgi ${ayar.hedef}! Fazla yüklere dokunup indir!`, `Red line is ${ayar.hedef}! Tap extra cargo to unload!`);
      }
      await bekle(1900);
      if (durduruldu) return;
      kurbaga.hidden = true;
      kino.src = '/assets/matematik/uctu/kino-hazir.webp';
      salKap.style.left = px(468);
      salKap.style.top = px(474);
      await bekle(850);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    if (yuk < ayar.hedef) {
      // HAFİF YÜK KOMEDİSİ: Akıntı salı ördeklerin yanına sürükler, ördekler sala kurulur!
      hataSayisi++;
      salKap.style.left = px(640);
      salKap.style.top = px(444);
      efektCal('yay', 1.15, 0.95);
      await bekle(950);
      if (durduruldu) return;
      ordek1.hidden = false;
      ordek2.hidden = false;
      esnekVur(ordek1, 1.1);
      esnekVur(ordek2, 1.1);
      efektCal('kikir', 1.05, 0.95);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'sal_hafif',
        `Yük yalnız ${yuk} kaldı! Hafif salı ördekler kaptı — kırmızı çizgiye (${ayar.hedef}) kadar ekle!`,
        `Only ${yuk} aboard! The ducks hopped onto the light raft — load up to ${ayar.hedef}!`,
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(kok, `Şu an ${yuk}, hedef ${ayar.hedef}! ${ayar.hedef - yuk} tane daha ekleyelim!`, `Add ${ayar.hedef - yuk} more to go from ${yuk} to ${ayar.hedef}!`);
      }
      await bekle(1850);
      if (durduruldu) return;
      ordek1.hidden = true;
      ordek2.hidden = true;
      salKap.style.left = px(468);
      salKap.style.top = px(474);
      await bekle(850);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // TAM ÇİZGİDE -> SAL KARŞI KIYIYA GÜVENLE VARIR!!
    kino.src = '/assets/matematik/uctu/kino-gul.webp';
    salKap.style.left = px(824);
    salKap.style.top = px(478);
    efektCal('zil', 1.1, 0.95);
    await bekle(1350);
    if (durduruldu) return;

    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    esnekVur(duru, 1);
    kutlamaSac(kok);

    kalanSefer--;
    if (kalanSefer > 0) {
      sesliSoyle('sal_tam', 'İlk sefer tamam! Sal geri dönüyor, şimdi kalanları da tam çizgide geçir!', 'First trip done! The raft is back — load the second exact trip!');
      await bekle(1450);
      if (durduruldu) return;
      salOgeler = [];
      kino.src = '/assets/matematik/uctu/kino-hazir.webp';
      salKap.style.left = px(468);
      salKap.style.top = px(474);
      await bekle(1150);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    sesliSoyle('sal_tam', `Tam ${ayar.hedef}! Sal dereyi güvenle geçti!`, `Exactly ${ayar.hedef}! The raft crossed safely!`);
    await bekle(1550);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('sal');
      sesliSoyle('son', 'Harika! Şimdi Zıpzıp’ın Köprüsü’nü kuralım!', 'Awesome! Now let’s build Zıpzıp’s Bridge!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Zıpzıp’ın Köprüsü',
          etiketEn: 'Zıpzıp’s Bridge',
          git: () => git('kopru'),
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
    kalanSefer = ayar.seferSayisi;
    duru.hidden = true;
    kurbaga.hidden = true;
    ordek1.hidden = true;
    ordek2.hidden = true;
    kino.src = '/assets/matematik/uctu/kino-hazir.webp';
    salKap.style.transition = 'none';
    salKap.style.left = px(468);
    salKap.style.top = px(474);
    void salKap.offsetWidth;
    salKap.style.transition = 'left 1.45s cubic-bezier(0.32, 0.08, 0.24, 1), top 0.55s ease';

    iskeleOgeler = ayar.iskele.map((fn) => ({ ...fn(), id: sonrakiId++ }));
    salOgeler = [];
    sahneyiCiz();
    sesliSoyle('sal_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(760, 860, -80, -280, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
