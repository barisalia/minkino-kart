// 1.6 Dans — Elit Sürüm (Ahşap şenlik sahnesi, yazısız ikon kartlar, gerçek sürükle-bırak, hoparlör notaları, sersem yıldız!)
//  - Kırmızı = Zıpla (`kart-zipla.webp`), Mavi = Dön (`kart-don.webp`), Yeşil = Alkış (`kart-alkis.webp`) -> SIFIR YAZI!
//  - Kartı kancaya sürükle VEYA dokun -> balon esneyerek asılır, Mino hareketi gösterir!
//  - Her vuruşta hoparlörler titrer, müzik notaları fırlar, Pamuk ve Bulut yanlardan alkışla eşlik eder!
//  - Yanlış vuruş -> `dans-carpis.webp` (kuyruk buruna!) + baş üstünde dönen `sersem-yildiz.webp`!
import {
  balonResmi,
  buyukMu,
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
  notaUcur,
  olcekAl,
  resim,
} from './ortak-ui';
import { dansSesi, efektCal, sesliSoyle } from './ses';

interface DansDurak {
  tip: 'tamamla' | 'duzelt' | 'tekrar' | 'kendi';
  hedef: BalonRengi[];
  baslangic: Array<BalonRengi | null>;
  tekrarBoyu?: 2 | 3;
  gosteri?: BalonRengi[];
  sesAnahtar: string;
  baslikTr: string;
  baslikEn: string;
}

const IP_X = 140;
const IP_Y = 82;
const KANCA_X = [209, 385, 568, 746, 929, 1107].map((x) => IP_X + x);
const KANCA_Y = IP_Y + 112;

const HAREKET_AD: Record<BalonRengi, { tr: string; en: string; kart: string }> = {
  kirmizi: { tr: 'Zıpla', en: 'Jump', kart: '/assets/matematik/hat1/zengin/kart-zipla.webp' },
  mavi: { tr: 'Dön', en: 'Spin', kart: '/assets/matematik/hat1/zengin/kart-don.webp' },
  yesil: { tr: 'Alkış', en: 'Clap', kart: '/assets/matematik/hat1/zengin/kart-alkis.webp' },
};

const MINO_POZ: Record<BalonRengi, string> = {
  kirmizi: '/assets/matematik/hat1/mino-dans-zipla.webp',
  mavi: '/assets/matematik/hat1/mino-dans-don.webp',
  yesil: '/assets/matematik/hat1/mino-dans-alkis.webp',
};

const ZIPZIP_POZ: Record<BalonRengi, string> = {
  kirmizi: '/assets/matematik/hat1/zipzip-dans-zipla.webp',
  mavi: '/assets/matematik/hat1/zipzip-dans-don.webp',
  yesil: '/assets/matematik/uctu/zipzip-alkis.webp',
};

export function dansKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  const duraklar: DansDurak[] = buyuk
    ? [
        {
          tip: 'tamamla',
          hedef: ['kirmizi', 'kirmizi', 'mavi', 'kirmizi', 'kirmizi', 'mavi'],
          baslangic: ['kirmizi', 'kirmizi', 'mavi', 'kirmizi', 'kirmizi', null],
          sesAnahtar: 'dans_basla',
          baslikTr: 'Zıpla, zıpla, dön! Son kancaya hangi balon gelmeli?',
          baslikEn: 'Jump, jump, spin! Which balloon goes on the last hook?',
        },
        {
          tip: 'duzelt',
          hedef: ['kirmizi', 'mavi', 'yesil', 'kirmizi', 'mavi', 'yesil'],
          baslangic: ['kirmizi', 'mavi', 'yesil', 'kirmizi', 'kirmizi', 'yesil'],
          sesAnahtar: 'dans_carpis',
          baslikTr: 'İpte bir balon sırayı bozuyor! Yanlış balonu bulup değiştir!',
          baslikEn: 'One balloon breaks the pattern! Find and fix it!',
        },
        {
          tip: 'tekrar',
          hedef: ['kirmizi', 'kirmizi', 'mavi', 'kirmizi', 'kirmizi', 'mavi'],
          baslangic: [null, null, null, null, null, null],
          tekrarBoyu: 3,
          gosteri: ['kirmizi', 'kirmizi', 'mavi'],
          sesAnahtar: 'dans_izle',
          baslikTr: 'Zıpzıp’ı izle! Aynı dansı tekrar kutusuna kur, sonra oynat!',
          baslikEn: 'Watch Zıpzıp! Put the matching moves in the repeat box, then play!',
        },
      ]
    : [
        {
          tip: 'tamamla',
          hedef: ['kirmizi', 'mavi', 'kirmizi', 'mavi', 'kirmizi', 'mavi'],
          baslangic: ['kirmizi', 'mavi', 'kirmizi', 'mavi', 'kirmizi', null],
          sesAnahtar: 'dans_basla',
          baslikTr: 'Kırmızı zıpla, mavi dön! Boş kancaya doğru balonu as!',
          baslikEn: 'Red jumps, blue spins! Hang the missing balloon!',
        },
        {
          tip: 'tamamla',
          hedef: ['kirmizi', 'mavi', 'kirmizi', 'mavi', 'kirmizi', 'mavi'],
          baslangic: ['kirmizi', 'mavi', null, 'mavi', 'kirmizi', 'mavi'],
          sesAnahtar: 'dans_basla',
          baslikTr: 'Ortadaki balon uçmuş! Eksik olanı yerine as!',
          baslikEn: 'The middle balloon flew away! Hang the missing one!',
        },
        {
          tip: 'kendi',
          hedef: ['kirmizi', 'mavi', 'kirmizi', 'mavi', 'kirmizi', 'mavi'],
          baslangic: [null, null, null, null, null, null],
          tekrarBoyu: 2,
          sesAnahtar: 'dans_basla',
          baslikTr: 'Şimdi kendi şenlik dansını kur! Kutuya iki balon koy, oynat!',
          baslikEn: 'Now make your own festival dance! Put two balloons in the box and play!',
        },
      ];

  let aktifDurak = 0;
  let kancalar: Array<BalonRengi | null> = [];
  let seciliRenk: BalonRengi = 'kirmizi';
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  let sonCekirdek: BalonRengi[] = buyuk ? ['kirmizi', 'kirmizi', 'mavi'] : ['kirmizi', 'mavi'];
  const ipucu = ipucuYoneticisi(kok);

  // 1. Tam ekran canlı Minkino Meydanı + Ahşap Şenlik Dans Sahnesi (`dans-sahne.webp`)!
  kok.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

  const sahneDeck = resim('/assets/matematik/hat1/zengin/dans-sahne.webp');
  koy(sahneDeck, 185, 578, 1230, 240);
  sahneDeck.style.zIndex = '6';
  kok.append(sahneDeck);

  // Yanlarda ritim tutan seyirci arkadaşlar (Pamuk + Bulut)
  const seyirciSol = resim('/assets/matematik/uctu/pamuk-alkis.webp', 'canli-nefes');
  koy(seyirciSol, 52, 540, 152, 206);
  seyirciSol.style.zIndex = '8';

  const seyirciSag = resim('/assets/matematik/uctu/bulut-alkis.webp', 'canli-nefes');
  koy(seyirciSag, 1396, 534, 156, 212);
  seyirciSag.style.animationDelay = '0.45s';
  seyirciSag.style.zIndex = '8';
  kok.append(seyirciSol, seyirciSag);

  // Dans ipi + Tekrar kutusu
  const ipImg = resim('/assets/matematik/hat1/dans-ipi.webp');
  koy(ipImg, IP_X, IP_Y, 1320, 289);
  ipImg.style.zIndex = '7';
  kok.append(ipImg);

  const tekrarKutu = resim('/assets/matematik/hat1/tekrar-kutusu.webp');
  tekrarKutu.hidden = true;
  tekrarKutu.style.objectFit = 'fill';
  tekrarKutu.style.zIndex = '8';
  kok.append(tekrarKutu);

  const kancaKatmani = document.createElement('div');
  kancaKatmani.className = 'katman';
  koy(kancaKatmani, 0, 0, 1600, 960);
  kancaKatmani.style.zIndex = '12';
  kok.append(kancaKatmani);

  // Sahne üstündeki dansçılar: Mino (sol) & Zıpzıp (sağ) + birleşik çarpışma karesi + sersem yıldız!
  const mino = resim('/assets/matematik/dolmus/mino-dur.webp', 'canli-nefes');
  koy(mino, 434, 380, 286, 370);
  mino.style.zIndex = '14';

  const zipzip = resim('/assets/matematik/dolmus/zipzip-dur.webp', 'canli-nefes');
  koy(zipzip, 880, 380, 286, 370);
  zipzip.style.animationDelay = '0.3s';
  zipzip.style.zIndex = '14';

  const carpis = resim('/assets/matematik/hat1/dans-carpis.webp');
  koy(carpis, 560, 366, 480, 412);
  carpis.hidden = true;
  carpis.style.zIndex = '18';

  const sersem = resim('/assets/matematik/hat1/zengin/sersem-yildiz.webp', 'sersem-donen');
  koy(sersem, 668, 304, 240, 134);
  sersem.hidden = true;

  const duru = resim('/assets/matematik/hat1/duru-goster.webp');
  koy(duru, 344, 466, 174, 232);
  duru.hidden = true;
  duru.style.zIndex = '20';

  kok.append(mino, zipzip, carpis, sersem, duru);

  // Alt kontrol şeridi: 3 YAZISIZ İKON KART (`kart-zipla/don/alkis.webp`) + Oynat + Tekrar İzle!
  const altKontrol = document.createElement('div');
  altKontrol.className = 'katman';
  koy(altKontrol, 0, 0, 1600, 960);
  altKontrol.style.zIndex = '22';
  kok.append(altKontrol);

  const paletDugmeleri: Record<BalonRengi, HTMLButtonElement> = {} as Record<BalonRengi, HTMLButtonElement>;
  const renkler: BalonRengi[] = ['kirmizi', 'mavi', 'yesil'];
  const kartX = [428, 594, 760];

  function kancaDuzenlenebilirMi(idx: number): boolean {
    const ayar = duraklar[aktifDurak];
    return ayar.tip === 'duzelt' || (ayar.tekrarBoyu ? idx < ayar.tekrarBoyu : ayar.baslangic[idx] === null);
  }

  function kancayaAs(idx: number, renk: BalonRengi) {
    if (mesgul || !kancaDuzenlenebilirMi(idx)) return;
    ipucu.gizle();
    kancalar[idx] = renk;
    tekrarKutusunuYansit();
    dansSesi(renk);
    kancalariCiz();
    // Balonun kancada esnek salınımı!
    const btn = kancaKatmani.querySelectorAll<HTMLElement>('button')[idx];
    btn?.animate(
      [
        { transform: 'scale(0.55) rotate(-14deg)' },
        { transform: 'scale(1.14) rotate(8deg)', offset: 0.55 },
        { transform: 'scale(1) rotate(0deg)' },
      ],
      { duration: 320, easing: 'ease-out' },
    );
  }

  function hedefKancaBul(clientX: number, clientY: number): number {
    const sr = kok.getBoundingClientRect();
    const sx = (clientX - sr.left) / olcekAl();
    const sy = (clientY - sr.top) / olcekAl();
    if (sy < KANCA_Y - 120 || sy > KANCA_Y + 190) return -1;
    let enIyi = -1;
    let enYakin = 110;
    for (let i = 0; i < 6; i++) {
      if (!kancaDuzenlenebilirMi(i)) continue;
      const dist = Math.abs(sx - KANCA_X[i]);
      if (dist < enYakin) {
        enYakin = dist;
        enIyi = i;
      }
    }
    return enIyi;
  }

  renkler.forEach((r, ri) => {
    const b = dokunDugme(
      HAREKET_AD[r].kart,
      tr(HAREKET_AD[r].tr, HAREKET_AD[r].en),
      undefined,
      'dn-kart-btn',
    );
    koy(b, kartX[ri], 804, 134, 134);

    // Hem sürükle-kancaya-bırak hem dokun-seç!
    let start: [number, number] | null = null;
    let moved = 0;
    let hayalet: HTMLImageElement | null = null;
    b.addEventListener('pointerdown', (e) => {
      if (mesgul) return;
      e.preventDefault();
      ipucu.gizle();
      b.setPointerCapture(e.pointerId);
      start = [e.clientX, e.clientY];
      moved = 0;
      seciliRenk = r;
      paletiGuncelle();
      dansSesi(r);
      mino.src = MINO_POZ[r];
      esnekVur(mino, 0.75);
      window.setTimeout(() => {
        if (!mesgul) mino.src = '/assets/matematik/dolmus/mino-dur.webp';
      }, 360);
    });
    b.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = (e.clientX - start[0]) / olcekAl();
      const dy = (e.clientY - start[1]) / olcekAl();
      moved = Math.max(moved, Math.hypot(dx, dy));
      if (moved > 18) {
        if (!hayalet) {
          hayalet = resim(balonResmi(r));
          hayalet.style.width = '92px';
          hayalet.style.height = '114px';
          hayalet.style.zIndex = '31';
          kok.append(hayalet);
        }
        const sr = kok.getBoundingClientRect();
        koy(hayalet, (e.clientX - sr.left) / olcekAl() - 46, (e.clientY - sr.top) / olcekAl() - 57);
        const aday = hedefKancaBul(e.clientX, e.clientY);
        kancaKatmani.querySelectorAll('.dn-kanca-hedef').forEach((el, k) => {
          el.classList.toggle('hedef-yaklas', k === aday);
        });
      }
    });
    const birak = (e: PointerEvent) => {
      if (!start) return;
      start = null;
      kancaKatmani.querySelectorAll('.hedef-yaklas').forEach((el) => el.classList.remove('hedef-yaklas'));
      if (hayalet) {
        hayalet.remove();
        hayalet = null;
        const hedef = hedefKancaBul(e.clientX, e.clientY);
        if (hedef >= 0) {
          kancayaAs(hedef, r);
        } else {
          efektCal('yay', 1.3, 0.5);
        }
      }
    };
    b.addEventListener('pointerup', birak);
    b.addEventListener('pointercancel', birak);
    b.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        seciliRenk = r;
        paletiGuncelle();
        dansSesi(r);
      }
    });

    paletDugmeleri[r] = b;
    altKontrol.append(b);
  });

  const oynatBtn = dokunDugme(
    '/assets/ortak/dugme/oynat.webp',
    tr('Dansı oynat!', 'Play the dance!'),
    () => void dansiOynat(),
  );
  koy(oynatBtn, 954, 808, 124, 124);
  altKontrol.append(oynatBtn);

  const izleBtn = dokunDugme(
    '/assets/ortak/dugme/yeniden-dinle.webp',
    tr('Zıpzıp’ı tekrar izle', 'Watch Zıpzıp again'),
    () => void zipzipGosterisi(),
  );
  koy(izleBtn, 1114, 824, 96, 96);
  izleBtn.hidden = true;
  altKontrol.append(izleBtn);

  function paletiGuncelle() {
    for (const r of renkler) {
      paletDugmeleri[r].classList.toggle('secili', seciliRenk === r);
    }
  }
  paletiGuncelle();

  let ritimKare = 0;
  function sahneRitimVur() {
    ritimKare ^= 1;
    sahneDeck.classList.remove('dn-sahne-titres');
    void sahneDeck.offsetWidth;
    sahneDeck.classList.add('dn-sahne-titres');
    notaUcur(kok, 245, 595, -24 + Math.random() * 48);
    notaUcur(kok, 1348, 595, -24 + Math.random() * 48);
    seyirciSol.src = ritimKare ? '/assets/matematik/uctu/pamuk-alkis.webp' : '/assets/matematik/uctu/pamuk-hazir.webp';
    seyirciSag.src = ritimKare ? '/assets/matematik/uctu/bulut-alkis.webp' : '/assets/matematik/uctu/bulut-hazir.webp';
    esnekVur(seyirciSol, 0.72);
    esnekVur(seyirciSag, 0.72);
  }

  function tekrarKutusunuYansit() {
    const ayar = duraklar[aktifDurak];
    if (!ayar.tekrarBoyu) return;
    const boy = ayar.tekrarBoyu;
    for (let i = boy; i < 6; i++) {
      kancalar[i] = kancalar[i % boy];
    }
  }

  function kancalariCiz(aktifVurus = -1) {
    kancaKatmani.replaceChildren();
    const ayar = duraklar[aktifDurak];

    if (ayar.tekrarBoyu) {
      tekrarKutu.hidden = false;
      const genislik = ayar.tekrarBoyu === 2 ? 364 : 548;
      koy(tekrarKutu, KANCA_X[0] - 88, KANCA_Y - 22, genislik, 178);
    } else {
      tekrarKutu.hidden = true;
    }

    for (let i = 0; i < 6; i++) {
      const r = kancalar[i];
      const duzenlenebilir = kancaDuzenlenebilirMi(i);
      const x = KANCA_X[i] - 48;
      const y = KANCA_Y;

      if (r) {
        const b = dokunDugme(
          balonResmi(r),
          `${i + 1}: ${tr(HAREKET_AD[r].tr, HAREKET_AD[r].en)}`,
          () => kancayaAs(i, seciliRenk),
          `${aktifVurus === i ? 'dn-aktif-vurus' : ''} ${duzenlenebilir ? '' : 'sabit'}`,
        );
        b.disabled = !duzenlenebilir || mesgul;
        if (ayar.tekrarBoyu && i >= ayar.tekrarBoyu) b.style.opacity = '0.82';
        koy(b, x, y, 96, 120);
        kancaKatmani.append(b);
      } else {
        const bos = document.createElement('button');
        bos.type = 'button';
        bos.className = 'dn-kanca-hedef';
        bos.disabled = !duzenlenebilir || mesgul;
        bos.setAttribute('aria-label', tr(`${i + 1}. kanca`, `Hook ${i + 1}`));
        koy(bos, x, y, 96, 120);
        bos.addEventListener('click', () => kancayaAs(i, seciliRenk));
        kancaKatmani.append(bos);
      }
    }

    const hepsiDolu = kancalar.every((x) => x !== null);
    oynatBtn.disabled = mesgul || !hepsiDolu;
    oynatBtn.classList.toggle('vurgulu', !oynatBtn.disabled);
  }

  async function zipzipGosterisi() {
    const ayar = duraklar[aktifDurak];
    if (!ayar.gosteri || mesgul) return;
    mesgul = true;
    kancalariCiz();
    carpis.hidden = true;
    sersem.hidden = true;
    mino.hidden = false;
    zipzip.hidden = false;
    sesliSoyle(
      'dans_izle',
      'Beni izle! Zıpla, zıpla, dön! Aynı dansı kutuya kur!',
      'Watch me! Jump, jump, spin! Put the same dance in the box!',
    );
    await bekle(380);
    for (const adim of ayar.gosteri) {
      if (durduruldu) return;
      zipzip.src = ZIPZIP_POZ[adim];
      esnekVur(zipzip, 0.95);
      sahneRitimVur();
      dansSesi(adim);
      await bekle(560);
    }
    zipzip.src = '/assets/matematik/dolmus/zipzip-dur.webp';
    mesgul = false;
    kancalariCiz();
  }

  async function dansiOynat() {
    if (mesgul || kancalar.some((x) => x === null)) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    carpis.hidden = true;
    sersem.hidden = true;
    mino.hidden = false;
    zipzip.hidden = false;

    const ayar = duraklar[aktifDurak];
    const dizi = kancalar as BalonRengi[];
    const gercek = ayar.tip === 'kendi' ? dizi : ayar.hedef;

    for (let i = 0; i < 6; i++) {
      if (durduruldu) return;
      kancalariCiz(i);
      const minoAdim = dizi[i];
      const zipAdim = gercek[i];

      if (minoAdim !== zipAdim) {
        // Kuyruk-burun çarpışma komedisi (`dans-carpis.webp` + dönen `sersem-yildiz.webp`)!
        hataSayisi++;
        mino.hidden = true;
        zipzip.hidden = true;
        carpis.hidden = false;
        sersem.hidden = false;
        efektCal('yay', 1.05, 1);
        efektCal('kikir', 1, 1);
        carpis.animate(
          [
            { transform: 'scale(0.82) rotate(-5deg)' },
            { transform: 'scale(1.08) rotate(3deg)', offset: 0.45 },
            { transform: 'scale(1) rotate(0deg)' },
          ],
          { duration: 420, easing: 'ease-out' },
        );
        sahneDeck.animate(
          [{ translate: '0 0' }, { translate: '-10px 4px' }, { translate: '10px -2px' }, { translate: '0 0' }],
          { duration: 280 },
        );

        duru.src = '/assets/matematik/hat1/duru-goster.webp';
        duru.hidden = false;
        esnekVur(duru, 0.9);
        sesliSoyle(
          'dans_carpis',
          'Hihi! Kuyruk buruna geldi! Sırayı bozan balonu değiştirelim!',
          'Haha! Tail bumped nose! Let’s swap the balloon that broke the pattern!',
        );

        if (hataSayisi >= 2) {
          cerenYardimGoster(
            kok,
            ayar.tip === 'tekrar'
              ? 'Zıpzıp: zıpla, zıpla, dön yapıyor → Kırmızı, Kırmızı, Mavi!'
              : `${i + 1}. kancada ${tr(HAREKET_AD[zipAdim].tr, HAREKET_AD[zipAdim].en)} balonu olmalı.`,
            ayar.tip === 'tekrar'
              ? 'Zıpzıp does: jump, jump, spin → Red, Red, Blue!'
              : `Hook ${i + 1} should be ${HAREKET_AD[zipAdim].en}.`,
          );
        }

        await bekle(1650);
        if (durduruldu) return;
        carpis.hidden = true;
        sersem.hidden = true;
        mino.hidden = false;
        zipzip.hidden = false;
        mino.src = '/assets/matematik/dolmus/mino-dur.webp';
        zipzip.src = '/assets/matematik/dolmus/zipzip-dur.webp';
        mesgul = false;
        kancalariCiz();
        return;
      }

      mino.src = MINO_POZ[minoAdim];
      zipzip.src = ZIPZIP_POZ[zipAdim];
      esnekVur(mino, 0.85);
      esnekVur(zipzip, 0.85);
      sahneRitimVur();
      dansSesi(minoAdim);
      await bekle(460);
    }

    if (ayar.tekrarBoyu) {
      sonCekirdek = dizi.slice(0, ayar.tekrarBoyu);
    }
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    esnekVur(duru, 1);
    sesliSoyle('dans_tam', 'Süper dans! Ritim tam oturdu!', 'Super dance! The rhythm is spot on!');
    kutlamaSac(kok);
    await bekle(1400);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('dans', (k) => {
        k.akan.dansCekirdegi = sonCekirdek;
        k.hataHatiralari.papyonluOrdek = true;
      });
      sesliSoyle('son', 'Şenlik Finali hazır! Haydi kutlayalım!', 'Festival Finale is ready! Let’s celebrate!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          void durakBaslat();
        },
        {
          etiketTr: 'Şenlik Finali!',
          etiketEn: 'Festival Finale!',
          git: () => git('final'),
        },
      );
      mesgul = false;
      return;
    }

    mesgul = false;
    void durakBaslat();
  }

  async function durakBaslat() {
    const ayar = duraklar[aktifDurak];
    duraklariGoster(duraklar.length, aktifDurak);
    hataSayisi = 0;
    duru.hidden = true;
    carpis.hidden = true;
    sersem.hidden = true;
    mino.hidden = false;
    zipzip.hidden = false;
    mino.src = '/assets/matematik/dolmus/mino-dur.webp';
    zipzip.src = '/assets/matematik/dolmus/zipzip-dur.webp';
    kancalar = [...ayar.baslangic];
    izleBtn.hidden = !ayar.gosteri;
    kancalariCiz();

    if (ayar.gosteri) {
      await bekle(360);
      await zipzipGosterisi();
    } else {
      sesliSoyle(ayar.sesAnahtar, ayar.baslikTr, ayar.baslikEn);
    }

    const ilkBos = kancalar.findIndex((x) => x === null);
    if (ilkBos >= 0) {
      ipucu.kur(KANCA_X[ilkBos], KANCA_Y + 62, 0, -26, 4200);
    }
  }

  void durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
