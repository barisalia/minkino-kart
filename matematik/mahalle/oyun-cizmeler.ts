// 3.1 Çizmeler (Hat 3 · Dere: Kuzuyu Getir) — Çift (2), ikişer sayma ve Tek-Çift eşleme!
// 2. Rapor §6.1:
//  - Durak 1 (Herkese bir çift): Ayaklar görünür; tek tek gelen çizmelerden aynı renk eşini ayaklara giydir!
//  - Durak 2 (Ayaklar gizli): Arkadaşlar beyaz çitin arkasında, yalnız başları görünür! Çiftleri ikişer sayarak indir!
//  - Durak 3 (Tek mi çift mi?): Dağınık çizmeleri üst üste sürükleyip/dokunup eşleştir! Eşi olmayan tek çizme Dede'nin bastonuna gider!
//  - Çizmesi eksik kalan tek ayak üstünde zıplayıp çamura 'şlop' basar; fazla çizmeleri Mino kulaklarına geçirir!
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
  px,
  resim,
  sayacPlaka,
  surukleBagla,
  type SurukleHedef,
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

type CizmeRengi = 'kirmizi' | 'mavi' | 'sari';

const RENK_TR: Record<CizmeRengi, string> = { kirmizi: 'kırmızı', mavi: 'mavi', sari: 'sarı' };
const RENK_EN: Record<CizmeRengi, string> = { kirmizi: 'red', mavi: 'blue', sari: 'yellow' };
const CIZME_SRC: Record<CizmeRengi, string> = {
  kirmizi: '/assets/matematik/hat3/cizme-kirmizi.webp',
  mavi: '/assets/matematik/hat3/cizme-mavi.webp',
  sari: '/assets/matematik/hat3/cizme-sari.webp',
};

const DOSTLAR = [
  { ad: 'Lokum', hazir: '/assets/matematik/uctu/lokum-hazir.webp', sevin: '/assets/matematik/uctu/lokum-alkis.webp', renk: 'kirmizi' as CizmeRengi },
  { ad: 'Mino', hazir: '/assets/matematik/uctu/mino-hazir.webp', sevin: '/assets/matematik/uctu/mino-alkis.webp', renk: 'mavi' as CizmeRengi },
  { ad: 'Zıpzıp', hazir: '/assets/matematik/uctu/zipzip-hazir.webp', sevin: '/assets/matematik/uctu/zipzip-alkis.webp', renk: 'sari' as CizmeRengi },
  { ad: 'Bulut', hazir: '/assets/matematik/uctu/bulut-hazir.webp', sevin: '/assets/matematik/uctu/bulut-alkis.webp', renk: 'kirmizi' as CizmeRengi },
];

interface CizmeDurak {
  tip: 'esle' | 'cit' | 'tekCift';
  kisiSayisi: number;
  baslikTr: string;
  baslikEn: string;
}

export function cizmelerKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const kisi = Math.max(2, Math.min(4, kayit.akan.kisiSayisi || (buyuk ? 4 : 2)));

  const duraklar: CizmeDurak[] = buyuk
    ? [
        {
          tip: 'esle',
          kisiSayisi: 3,
          baslikTr: 'Dere kıyısı çamurlu! Her arkadaşın iki ayağına aynı renk çizme giydir!',
          baslikEn: 'The stream bank is muddy! Put a matching pair of boots on each friend!',
        },
        {
          tip: 'cit',
          kisiSayisi: kisi,
          baslikTr: `Arkadaşlar çitin arkasında! ${kisi} arkadaşa kaç çift çizme gerek? İkişer sayarak indir!`,
          baslikEn: `Friends are behind the fence! Count by twos and drop enough boot pairs for ${kisi} friends!`,
        },
        {
          tip: 'tekCift',
          kisiSayisi: 3, // 7 çizme = 3 çift + 1 TEK! (2. Rapor birebir örneği!)
          baslikTr: 'Sandıkta 7 çizme var! Aynı renkleri eşleştirip çift yap — eşi olmayan tek çizme kime kalır?',
          baslikEn: 'There are 7 boots! Match pairs of the same color — spot the odd leftover boot!',
        },
      ]
    : [
        {
          tip: 'esle',
          kisiSayisi: 2,
          baslikTr: 'Dere kıyısı çamurlu! İki arkadaşa aynı renk birer çift çizme giydir!',
          baslikEn: 'The bank is muddy! Give each of the two friends a matching pair of boots!',
        },
        {
          tip: 'cit',
          kisiSayisi: 3,
          baslikTr: 'Çitin arkasında üç baş görünüyor! Herkese birer çift çizme indir!',
          baslikEn: 'Three heads peek over the fence! Drop one pair of boots for each friend!',
        },
        {
          tip: 'tekCift',
          kisiSayisi: 2, // 3 çizme + sandıktan eksik 1 eş bulunup 2 çift tamamlanır!
          baslikTr: 'Üç çizme var ama birinin eşi eksik! Aynı renk eşi bulup iki çifti tamamla!',
          baslikEn: 'Three boots here, one is missing its mate! Find the matching boot to make two pairs!',
        },
      ];

  let aktifDurak = 0;
  // Durak 1 (esle): her arkadaşın sol/sağ ayağındaki renk
  let ayakGiysi: Array<[CizmeRengi | null, CizmeRengi | null]> = [];
  let tepsiTekler: Array<{ id: number; renk: CizmeRengi }> = [];
  let seciliTekId: number | null = null;
  // Durak 2 (cit): indirilen çift sayısı
  let secilenCift = 0;
  // Durak 3 (tekCift): eşleştirilmiş çift sayısı + yerde kalan tekler
  let eslenenCiftler: CizmeRengi[] = [];
  let tekKalanlar: Array<{ id: number; renk: CizmeRengi }> = [];
  let seciliEsId: number | null = null;
  let dedeBastonTek = false;

  let sonrakiId = 1;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Çamurlu Dere Kıyısı (`dere-camur-fon.webp`)
  kok.append(resim('/assets/matematik/hat3/dere-camur-fon.webp', 'fon-meydan'));

  const sahneKatman = document.createElement('div');
  sahneKatman.className = 'katman';
  koy(sahneKatman, 0, 0, 1600, 960);
  sahneKatman.style.zIndex = '10';
  kok.append(sahneKatman);

  // Durak 2 çiti (`tahta-cit.webp`)
  const citImg = resim('/assets/matematik/hat3/tahta-cit.webp');
  koy(citImg, 250, 444, 780, 178);
  citImg.style.zIndex = '13';
  citImg.hidden = true;
  kok.append(citImg);

  // Durak 3: Dede Hasan (tek kalan çizmeyi bastonuna geçirir!)
  const dede = resim('/assets/matematik/uctu/dede-dur.webp', 'canli-nefes');
  koy(dede, 1136, 356, 178, 246);
  dede.style.transform = 'scaleX(-1)';
  dede.style.zIndex = '11';
  dede.hidden = true;
  kok.append(dede);

  const bastonCizme = resim('/assets/matematik/hat3/cizme-sari.webp');
  koy(bastonCizme, 1118, 490, 68, 74);
  bastonCizme.style.rotate = '-18deg';
  bastonCizme.style.zIndex = '15';
  bastonCizme.hidden = true;
  kok.append(bastonCizme);

  // Sağda Duru + Komedi (fazla çizmeler Mino'nun kulaklarında!)
  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1368, 404, 174, 238);
  duru.hidden = true;
  duru.style.zIndex = '16';
  kok.append(duru);

  const komediKatman = document.createElement('div');
  komediKatman.className = 'katman';
  koy(komediKatman, 0, 0, 1600, 960);
  komediKatman.style.zIndex = '24';
  komediKatman.hidden = true;
  kok.append(komediKatman);

  // Alt ahşap raf (`kurdele-tepsi.webp`) + Sol sayaç plakası + Sağda yürütme kordonu (`kordon-ip.webp`)
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 356, 796, 888, 148);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const aracKatman = document.createElement('div');
  aracKatman.className = 'katman';
  koy(aracKatman, 0, 0, 1600, 960);
  aracKatman.style.zIndex = '19';
  kok.append(aracKatman);

  const sayacKap = document.createElement('div');
  sayacKap.className = 'katman';
  koy(sayacKap, 116, 806, 196, 92);
  sayacKap.style.zIndex = '16';
  kok.append(sayacKap);

  const yurutBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Çamura yürü!', 'Walk through the mud!'),
    () => void camuraYuru(),
    'hv-kordon vurgulu',
  );
  koy(yurutBtn, 1372, 742, 110, 184);
  yurutBtn.style.zIndex = '22';
  kok.append(yurutBtn);

  function sahneyiCiz(mutlu = false) {
    const ayar = duraklar[aktifDurak];
    sahneKatman.replaceChildren();
    aracKatman.replaceChildren();
    citImg.hidden = ayar.tip !== 'cit';
    dede.hidden = !(ayar.tip === 'tekCift' && buyuk);
    bastonCizme.hidden = !dedeBastonTek;

    // 1. Arkadaşlar sırası + sürükle-bırak ayak hedefleri
    const ayakYuvalari: Array<{ kisi: number; ayak: 0 | 1; el: HTMLElement }> = [];
    const cizmeGiydir = (kisi: number, ayak: 0 | 1, tekId: number) => {
      if (mesgul) return;
      const tek = tepsiTekler.find((t) => t.id === tekId);
      if (!tek) return;
      tepsiTekler = tepsiTekler.filter((t) => t.id !== tek.id);
      ayakGiysi[kisi][ayak] = tek.renk;
      seciliTekId = null;
      efektCal('tak', 1.18, 0.9);
      sahneyiCiz();
    };
    const n = ayar.kisiSayisi;
    const aralik = n <= 2 ? 230 : n === 3 ? 196 : 168;
    const basX = (ayar.tip === 'tekCift' && buyuk ? 540 : 620) - ((n - 1) * aralik) / 2;

    for (let i = 0; i < n; i++) {
      const d = DOSTLAR[i];
      const fx = Math.round(basX + i * aralik);
      const fy = ayar.tip === 'cit' ? 326 : 362;

      const kap = document.createElement('div');
      kap.className = 'katman';
      koy(kap, fx - 76, fy, 156, 224);

      const im = resim(mutlu ? d.sevin : d.hazir, 'canli-nefes');
      koy(im, 4, 0, 148, 200);
      kap.append(im);

      // Durak 1: Her arkadaşın iki ayağında çizme yuvası (dokununca seçili çizme giyilir!)
      if (ayar.tip === 'esle') {
        const [solR, sagR] = ayakGiysi[i] || [null, null];
        ([0, 1] as const).forEach((ayakIdx) => {
          const r = ayakIdx === 0 ? solR : sagR;
          const ax = ayakIdx === 0 ? 18 : 80;
          if (r) {
            const cb = dokunDugme(CIZME_SRC[r], tr('Çizmeyi çıkar', 'Remove boot'), () => {
              if (mesgul) return;
              ayakGiysi[i][ayakIdx] = null;
              tepsiTekler.push({ id: sonrakiId++, renk: r });
              efektCal('kay', 1.1, 0.8);
              sahneyiCiz();
            });
            koy(cb, ax, 152, 58, 66);
            if (ayakIdx === 0) cb.style.transform = 'scaleX(-1)';
            kap.append(cb);
          } else {
            const yuva = document.createElement('button');
            yuva.type = 'button';
            yuva.className = `uc-yuva ${seciliTekId !== null ? 'aktif' : ''}`;
            yuva.setAttribute('aria-label', `${d.ad} ${tr('ayak', 'foot')}`);
            koy(yuva, ax, 156, 56, 58);
            yuva.addEventListener('click', () => {
              if (mesgul || seciliTekId === null) return;
              cizmeGiydir(i, ayakIdx, seciliTekId);
            });
            kap.append(yuva);
            ayakYuvalari.push({ kisi: i, ayak: ayakIdx, el: yuva });
          }
        });
      }

      // Durak 3: Eşleşmiş çiftler arkadaşların ayağına otomatik oturur!
      if (ayar.tip === 'tekCift' && eslenenCiftler[i]) {
        const r = eslenenCiftler[i];
        const b1 = resim(CIZME_SRC[r]);
        koy(b1, 20, 154, 54, 62);
        b1.style.transform = 'scaleX(-1)';
        const b2 = resim(CIZME_SRC[r]);
        koy(b2, 78, 154, 54, 62);
        kap.append(b1, b2);
      }

      sahneKatman.append(kap);
    }

    // 2. Durak 2 (Çit arkasında gizli ayaklar): Çitin önünde dizilen çift çizmeler!
    if (ayar.tip === 'cit') {
      for (let c = 0; c < secilenCift; c++) {
        const renk: CizmeRengi = c % 3 === 0 ? 'kirmizi' : c % 3 === 1 ? 'mavi' : 'sari';
        const ciftBtn = document.createElement('button');
        ciftBtn.type = 'button';
        ciftBtn.className = 'dokunulur';
        ciftBtn.setAttribute('aria-label', tr('Çift çizmeyi geri koy', 'Put pair back'));
        koy(ciftBtn, 320 + c * 156, 614, 120, 96);
        const l1 = resim(CIZME_SRC[renk], 'asil');
        koy(l1, 6, 6, 54, 68);
        l1.style.transform = 'scaleX(-1)';
        const l2 = resim(CIZME_SRC[renk], 'asil');
        koy(l2, 58, 6, 54, 68);
        ciftBtn.append(l1, l2);
        ciftBtn.addEventListener('click', () => {
          if (mesgul) return;
          secilenCift = Math.max(0, secilenCift - 1);
          efektCal('kay', 1.1, 0.8);
          sahneyiCiz();
        });
        sahneKatman.append(ciftBtn);
      }
    }

    // 3. Alt raftaki kontroller
    if (ayar.tip === 'esle') {
      const aralikT = Math.min(118, 760 / Math.max(1, tepsiTekler.length));
      const basT = 800 - ((tepsiTekler.length - 1) * aralikT) / 2;
      tepsiTekler.forEach((tek, idx) => {
        const btn = dokunDugme(
          CIZME_SRC[tek.renk],
          tr(`${RENK_TR[tek.renk]} çizme`, `${RENK_EN[tek.renk]} boot`),
          () => {
            if (mesgul) return;
            seciliTekId = seciliTekId === tek.id ? null : tek.id;
            efektCal('tak', 1.2, 0.75);
            sahneyiCiz();
          },
          seciliTekId === tek.id ? 'vurgulu' : '',
        );
        koy(btn, Math.round(basT + idx * aralikT - 44), 818, 88, 102);
        btn.disabled = mesgul;
        surukleBagla(
          kok,
          btn,
          (): SurukleHedef[] => ayakYuvalari.map((y) => ({ el: y.el, onBirak: () => cizmeGiydir(y.kisi, y.ayak, tek.id) })),
          { kilitli: () => mesgul, genislet: 28 },
        );
        aracKatman.append(btn);
      });
      const giyili = ayakGiysi.reduce((acc, [a, b]) => acc + (a ? 1 : 0) + (b ? 1 : 0), 0);
      sayacKap.replaceChildren(sayacPlaka(giyili, 196, 92, CIZME_SRC.kirmizi));
    } else if (ayar.tip === 'cit') {
      // Rafta mandallı 3 renk çift çizme (+1 çift = +2 çizme!)
      (['kirmizi', 'mavi', 'sari'] as CizmeRengi[]).forEach((r, idx) => {
        const btn = dokunDugme(
          CIZME_SRC[r],
          tr('1 çift çizme indir (+2)', 'Drop 1 pair of boots (+2)'),
          () => {
            if (mesgul || secilenCift >= 5) return;
            secilenCift++;
            efektCal('tak', 1.15, 0.9);
            const tekSayi = secilenCift * 2;
            if (tekSayi <= 7) saySesi(tekSayi);
            else efektCal('zil', 1.05, 0.8);
            sahneyiCiz();
          },
          secilenCift < ayar.kisiSayisi ? 'vurgulu' : '',
        );
        koy(btn, 534 + idx * 212, 814, 118, 110);
        // Yanına eş ikinci çizme görseli ekle (çift olduğu anında okunur!)
        const ikiz = resim(CIZME_SRC[r]);
        koy(ikiz, 48, 8, 66, 78);
        btn.append(ikiz);
        btn.disabled = mesgul || secilenCift >= 5;
        aracKatman.append(btn);
      });
      // Sayaç toplam tek çizme sayısını (2, 4, 6, 8) gösterir -> ikişer sayma!
      sayacKap.replaceChildren(sayacPlaka(secilenCift * 2, 196, 92, CIZME_SRC.mavi));
    } else {
      // Durak 3 (Tek mi Çift mi?): İki aynı renk çizmeye sırayla dokun -> ÇİFT olur! Son tek kalırsa Dede'nin bastonuna tıkla!
      const aralikT = Math.min(108, 780 / Math.max(1, tekKalanlar.length));
      const basT = 800 - ((tekKalanlar.length - 1) * aralikT) / 2;
      tekKalanlar.forEach((tek, idx) => {
        const btn = dokunDugme(
          CIZME_SRC[tek.renk],
          tr(`Eşleştir (${RENK_TR[tek.renk]})`, `Pair boot (${RENK_EN[tek.renk]})`),
          () => {
            if (mesgul) return;
            if (seciliEsId === null) {
              seciliEsId = tek.id;
              efektCal('tak', 1.2, 0.75);
              sahneyiCiz();
              return;
            }
            if (seciliEsId === tek.id) {
              seciliEsId = null;
              sahneyiCiz();
              return;
            }
            const onceki = tekKalanlar.find((x) => x.id === seciliEsId);
            if (onceki && onceki.renk === tek.renk) {
              // EŞLEŞTİ -> 1 ÇİFT OLDU!!
              tekKalanlar = tekKalanlar.filter((x) => x.id !== onceki.id && x.id !== tek.id);
              eslenenCiftler.push(tek.renk);
              seciliEsId = null;
              efektCal('zil', 1.15, 0.9);
              if (tekKalanlar.length === 1 && buyuk) {
                // Eşi olmayan tek çizme Dede Hasan'ın bastonuna gider!
                dedeBastonTek = true;
                bastonCizme.src = CIZME_SRC[tekKalanlar[0].renk];
                tekKalanlar = [];
                esnekVur(dede, 1.08);
                efektCal('kikir', 1.05, 0.95);
              }
              sahneyiCiz();
            } else {
              efektCal('yay', 1.1, 0.75);
              seciliEsId = tek.id;
              sahneyiCiz();
            }
          },
          seciliEsId === tek.id ? 'vurgulu' : '',
        );
        koy(btn, Math.round(basT + idx * aralikT - 44), 818, 88, 102);
        btn.disabled = mesgul;
        surukleBagla(
          kok,
          btn,
          (): SurukleHedef[] => ayakYuvalari.map((y) => ({ el: y.el, onBirak: () => cizmeGiydir(y.kisi, y.ayak, tek.id) })),
          { kilitli: () => mesgul, genislet: 28 },
        );
        aracKatman.append(btn);
      });
      sayacKap.replaceChildren(sayacPlaka(eslenenCiftler.length * 2, 196, 92, CIZME_SRC.sari));
    }

    yurutBtn.disabled = mesgul;
  }

  async function camuraYuru() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    komediKatman.hidden = true;
    komediKatman.replaceChildren();
    yurutBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    let hataMesajTr = '';
    let hataMesajEn = '';
    let fazlaMi = false;

    if (ayar.tip === 'esle') {
      const eksik = ayakGiysi.some(([a, b]) => !a || !b);
      const farkliRenk = ayakGiysi.some(([a, b]) => a && b && a !== b);
      if (eksik) {
        hataMesajTr = 'Şlop! Çizmesi eksik kalan arkadaş tek ayak üstünde zıplayıp çamura bastı!';
        hataMesajEn = 'Squelch! A friend hopped on one foot right into the mud! Put on both boots!';
      } else if (farkliRenk) {
        hataMesajTr = 'Hihi! Bir ayak başka renk, öbür ayak başka renk olmuş! Aynı renk çiftleri eşle!';
        hataMesajEn = 'Hehe! Mismatched colors! Match the same color on both feet!';
      }
    } else if (ayar.tip === 'cit') {
      if (secilenCift < ayar.kisiSayisi) {
        hataMesajTr = 'Şlop! Çizmeler yetmedi, bir arkadaş çamura tek ayak bastı! Bir çift daha indir!';
        hataMesajEn = 'Squelch! Not enough pairs — drop one more pair of boots!';
      } else if (secilenCift > ayar.kisiSayisi) {
        fazlaMi = true;
        hataMesajTr = 'Hihihi! Fazla çizmeleri Mino kulaklarına geçirdi! Fazla çiftlere dokunup geri koy!';
        hataMesajEn = 'Hehe! Mino put the extra boots on his ears! Tap extra pairs to return them!';
      }
    } else {
      if (eslenenCiftler.length < ayar.kisiSayisi) {
        hataMesajTr = 'Henüz bütün çiftler eşleşmedi! Aynı renk iki çizmeye dokunup çift yap!';
        hataMesajEn = 'Not all pairs are matched yet! Tap two boots of the same color to pair them!';
      }
    }

    if (hataMesajTr) {
      hataSayisi++;
      efektCal('yay', 0.92, 1);
      efektCal('kikir', 1.05, 0.95);
      komediKatman.hidden = false;
      if (fazlaMi) {
        // FAZLA ÇİZME KOMEDİSİ: Mino kulaklarında iki çizme!
        const mino = resim('/assets/matematik/hat2/mino-eksi.webp');
        koy(mino, 690, 424, 200, 260);
        const k1 = resim(CIZME_SRC.kirmizi);
        koy(k1, 694, 360, 74, 84);
        k1.style.rotate = '-28deg';
        const k2 = resim(CIZME_SRC.mavi);
        koy(k2, 814, 360, 74, 84);
        k2.style.rotate = '28deg';
        komediKatman.append(mino, k1, k2);
      } else {
        // EKSİK ÇİZME KOMEDİSİ: Çamur sıçraması + tek ayak zıplayan Lokum (çift Lokum olmasın diye sıradaki gizlenir!)
        const ilkDost = sahneKatman.firstElementChild as HTMLElement | null;
        if (ilkDost) ilkDost.style.opacity = '0';
        const lokum = resim('/assets/matematik/hat1/lokum-zipla-yetis.webp');
        koy(lokum, 864, 464, 178, 224);
        lokum.animate([{ translate: '0 0' }, { translate: '0 -42px' }, { translate: '0 0' }], {
          duration: 420,
          iterations: 3,
        });
        const puf = resim('/assets/matematik/uctu/toz-a.webp');
        koy(puf, 876, 646, 152, 92);
        komediKatman.append(lokum, puf);
      }
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle('cizme_hata', hataMesajTr, hataMesajEn);
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          ayar.tip === 'cit'
            ? `Çitin arkasında ${ayar.kisiSayisi} arkadaş var; herkese 1 çift = toplam ${ayar.kisiSayisi * 2} çizme!`
            : 'Aynı renk iki çizmeyi birleştirip her arkadaşa bir çift verelim!',
          ayar.tip === 'cit'
            ? `There are ${ayar.kisiSayisi} friends behind the fence — ${ayar.kisiSayisi} pairs = ${ayar.kisiSayisi * 2} boots!`
            : 'Pair two boots of the same color for every friend!',
        );
      }
      await bekle(1850);
      if (durduruldu) return;
      komediKatman.hidden = true;
      sahneKatman.querySelectorAll<HTMLElement>('*').forEach((el) => {
        el.style.opacity = '';
      });
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // TAM BAŞARI!! HERKES ÇAMURDAN KURU KURU GEÇER!
    sahneyiCiz(true);
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    esnekVur(duru, 1);
    efektCal('zil', 1.1, 0.95);
    sesliSoyle(
      'cizme_tam',
      dedeBastonTek
        ? 'Harika! Üç çift tamam, tek kalan çizme de Dede’nin bastonuna tam oldu!'
        : 'Süper! Herkesin çizmeleri tam çift oldu, çamurdan güvenle geçiyoruz!',
      dedeBastonTek
        ? 'Awesome! Three pairs matched, and the one odd boot fits Grandpa’s cane!'
        : 'Super! Every pair is ready, let’s cross the muddy bank!',
    );
    kutlamaSac(kok);
    await bekle(1600);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('cizmeler');
      sesliSoyle('son', 'Şahane! Şimdi Sal ile dereyi geçelim!', 'Awesome! Now let’s cross the stream on the Raft!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Sal',
          etiketEn: 'Raft',
          git: () => git('sal'),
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
    seciliTekId = null;
    secilenCift = 0;
    seciliEsId = null;
    eslenenCiftler = [];
    dedeBastonTek = false;
    duru.hidden = true;
    komediKatman.hidden = true;

    ayakGiysi = Array.from({ length: ayar.kisiSayisi }, () => [null, null]);
    tepsiTekler = [];
    tekKalanlar = [];

    if (ayar.tip === 'esle') {
      const renkler: CizmeRengi[] = ['kirmizi', 'mavi', 'sari'];
      const havuz: CizmeRengi[] = [];
      for (let i = 0; i < ayar.kisiSayisi; i++) {
        const r = renkler[i % renkler.length];
        havuz.push(r, r);
      }
      // Karışık sıraya diz
      const karisik = havuz.map((r, idx) => ({ r, s: (idx * 3 + 1) % havuz.length })).sort((a, b) => a.s - b.s);
      tepsiTekler = karisik.map((x) => ({ id: sonrakiId++, renk: x.r }));
    } else if (ayar.tip === 'tekCift') {
      const liste: CizmeRengi[] = buyuk
        ? ['kirmizi', 'mavi', 'sari', 'kirmizi', 'mavi', 'sari', 'sari'] // 7 çizme = 3 çift + 1 TEK sarı!
        : ['kirmizi', 'mavi', 'kirmizi', 'mavi']; // Küçük: 2 tam çift oluşturur
      tekKalanlar = liste.map((renk) => ({ id: sonrakiId++, renk }));
    }

    sahneyiCiz();
    sesliSoyle('cizme_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(760, 860, 0, -240, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
