// 4.5 Asansör Tamiri (Hat 4 · Posta) — İlk hattan beri bozuk olan asansörü çocuk onarır!
// 2. Rapor §7.5:
//  - Durak 1 (Panel): Rakam düğmelerini aşağıdan yukarı sıraya diz! Yanlış düğme kapıyı küvetteki Bulut'a açar!
//  - Durak 2 (İki düğme): Yalnız '+2 yukarı' (`yukari-2.webp`) ve '-1 aşağı' (`asagi-1.webp`) çalışır!
//      (Küçük: hedef 3, 3 basış; Büyük: hedef 5, 4 basış — 4 kez +2 basarsan 8. katta horlayan Arda Öğretmen!)
//  - Durak 3 (Dikey dolmuş): Asansör katlarda durur, binenler ve inenler görünür, kapı kapanır!
//      Çocuk asansör inmeden meydana o kadar sandalye (`sandalye.webp`) dizer! Fazla sandalyelere papyonlu ördekler kurulur!
import { buyukMu, kayitOku, kayitYaz, oyunTamamla, tr, type EkranId } from './durum';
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
  sayacPlaka,
  surukleBagla,
  type SurukleHedef,
} from './ortak-ui';
import { efektCal, katCani, saySesi, sesliSoyle } from './ses';

export function asansorTamiriKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  let aktifDurak = 0; // 0: Panel, 1: +2/-1 İki Düğme, 2: Dikey Dolmuş & Sandalyeler
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  const sahneKatman = document.createElement('div');
  sahneKatman.className = 'katman';
  koy(sahneKatman, 0, 0, 1600, 960);
  sahneKatman.style.zIndex = '10';
  kok.append(sahneKatman);

  // ==================== DURAK 1: ASANSÖR PANELİNİ AŞAĞIDAN YUKARI DİZ ====================
  function panelDuraginiKur() {
    sahneKatman.replaceChildren();
    const maxKat = buyuk ? 6 : 5;
    const gizliKatlar = buyuk ? [2, 4, 6] : [2, 4];
    const yerlesik: Record<number, number | null> = {};
    for (let k = 1; k <= maxKat; k++) yerlesik[k] = gizliKatlar.includes(k) ? null : k;
    let havuz = [...gizliKatlar].reverse();
    let seciliSayi: number | null = null;

    sahneKatman.append(resim('/assets/matematik/asansor2/fon.webp', 'fon-meydan'));

    // Sol: Claude'un Asansör Kabini + Komşu kapısı!
    const kabin = resim('/assets/matematik/asansor2/kabin-arka.webp');
    koy(kabin, 240, 210, 396, 512);
    const komsuImg = resim('/assets/matematik/asansor2/bulut-komik.webp');
    koy(komsuImg, 318, 332, 240, 286);
    komsuImg.hidden = true;
    komsuImg.style.zIndex = '12';
    const kabinOn = resim('/assets/matematik/asansor2/kabin-on.webp');
    koy(kabinOn, 240, 210, 396, 512);
    kabinOn.style.zIndex = '13';

    // Orta-Sağ: Asansör Paneli (`panel.webp`) — aşağıdan yukarı 1..maxKat!
    const panelKap = document.createElement('div');
    panelKap.className = 'katman';
    koy(panelKap, 764, 120, 272, 628);
    panelKap.style.zIndex = '12';
    const panelBg = resim('/assets/matematik/asansor2/panel.webp');
    koy(panelBg, 0, 0, 272, 628);
    panelBg.style.objectFit = 'fill';
    panelKap.append(panelBg);

    const slotKatman = document.createElement('div');
    slotKatman.className = 'katman';
    koy(slotKatman, 0, 0, 272, 628);
    panelKap.append(slotKatman);

    const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
    koy(tepsiBg, 460, 796, 680, 146);
    tepsiBg.style.objectFit = 'fill';
    tepsiBg.style.zIndex = '14';

    const havuzKatman = document.createElement('div');
    havuzKatman.className = 'katman';
    koy(havuzKatman, 0, 0, 1600, 960);
    havuzKatman.style.zIndex = '19';

    const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
    koy(duru, 1140, 412, 182, 244);
    duru.hidden = true;
    duru.style.zIndex = '16';

    const deneBtn = dokunDugme('/assets/matematik/asansor2/zil.webp', tr('Paneli dene!', 'Test elevator panel!'), async () => {
      if (mesgul) return;
      mesgul = true;
      duru.hidden = true;
      komsuImg.hidden = true;
      const tamDogru = Array.from({ length: maxKat }, (_, i) => i + 1).every((k) => yerlesik[k] === k);
      if (!tamDogru) {
        hataSayisi++;
        efektCal('yay', 0.92, 1);
        efektCal('kikir', 1.05, 0.95);
        komsuImg.hidden = false;
        esnekVur(komsuImg, 1.15);
        duru.hidden = false;
        sesliSoyle(
          'asansor_hata',
          'Hop! Yanlış düğme kapıyı küvetteki Bulut’a açtı! Rakamları aşağıdan yukarı sıraya diz!',
          'Whoops! Wrong button opened onto Bulut’s bath! Order numbers from bottom to top!',
        );
        if (hataSayisi >= 2) {
          cerenYardimGoster(kok, `En alttan 1’den başlayıp yukarı doğru ${maxKat === 6 ? '6’ya' : '5’e'} kadar diz!`, `Start at 1 at the bottom and count up to ${maxKat}!`);
        }
        await bekle(1850);
        komsuImg.hidden = true;
        mesgul = false;
        ciz();
        return;
      }
      efektCal('zil', 1.15, 0.95);
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      kutlamaSac(kok);
      sesliSoyle('asansor_tam', 'Süper! Düğme paneli tam sırasına oturdu!', 'Super! The floor buttons are in perfect order!');
      await bekle(1550);
      if (durduruldu) return;
      aktifDurak = 1;
      mesgul = false;
      durakBaslat();
    }, 'vurgulu');
    koy(deneBtn, 1272, 796, 132, 132);
    deneBtn.style.zIndex = '22';

    sahneKatman.append(kabin, komsuImg, kabinOn, panelKap, tepsiBg, havuzKatman, duru, deneBtn);

    function ciz() {
      slotKatman.replaceChildren();
      havuzKatman.replaceChildren();
      const adimY = Math.floor(540 / maxKat);
      const bosYuvalar: Array<{ k: number; el: HTMLElement }> = [];
      const dugmeTak = (k: number, n: number) => {
        if (mesgul) return;
        yerlesik[k] = n;
        havuz = havuz.filter((x) => x !== n);
        seciliSayi = null;
        efektCal('tak', 1.18, 0.9);
        saySesi(n);
        ciz();
      };

      for (let k = 1; k <= maxKat; k++) {
        // Aşağıdan yukarı (1 en altta, maxKat en üstte!)
        const sy = 564 - k * adimY;
        const val = yerlesik[k];
        const sabit = !gizliKatlar.includes(k);

        if (val !== null) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `as-dugme ${sabit ? 'sabit' : 'dokunulur'}`;
          btn.setAttribute('aria-label', `${k}. ${tr('kat düğmesi', 'floor button')} (${val})`);
          koy(btn, 92, sy, 88, 76);
          const bg = resim('/assets/matematik/asansor2/dugme.webp', 'asil');
          koy(bg, 0, 0, 88, 76);
          const rk = rakamKutusu(val, 42);
          rk.style.position = 'relative';
          rk.style.zIndex = '3';
          btn.append(bg, rk);
          btn.disabled = mesgul || sabit;
          btn.addEventListener('click', () => {
            if (mesgul || sabit) return;
            havuz.push(val);
            yerlesik[k] = null;
            efektCal('kay', 1.1, 0.8);
            ciz();
          });
          slotKatman.append(btn);
        } else {
          const yuva = document.createElement('button');
          yuva.type = 'button';
          yuva.className = `uc-yuva ${seciliSayi !== null ? 'aktif' : ''}`;
          yuva.setAttribute('aria-label', `${k}. ${tr('kat yuvası', 'floor slot')}`);
          koy(yuva, 92, sy, 88, 76);
          yuva.addEventListener('click', () => {
            if (mesgul || seciliSayi === null) return;
            dugmeTak(k, seciliSayi);
          });
          slotKatman.append(yuva);
          bosYuvalar.push({ k, el: yuva });
        }
      }

      const aralik = 152;
      const basX = 800 - ((havuz.length - 1) * aralik) / 2;
      havuz.forEach((n, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `as-dugme dokunulur ${seciliSayi === n ? 'vurgulu' : ''}`;
        btn.setAttribute('aria-label', `${tr('Düğme', 'Button')} ${n}`);
        koy(btn, Math.round(basX + i * aralik - 48), 824, 96, 86);
        const bg = resim('/assets/matematik/asansor2/dugme.webp', 'asil');
        koy(bg, 0, 0, 96, 86);
        const rk = rakamKutusu(n, 46);
        rk.style.position = 'relative';
        rk.style.zIndex = '3';
        btn.append(bg, rk);
        btn.addEventListener('click', () => {
          if (mesgul) return;
          seciliSayi = seciliSayi === n ? null : n;
          efektCal('tak', 1.2, 0.75);
          ciz();
        });
        surukleBagla(
          kok,
          btn,
          (): SurukleHedef[] => bosYuvalar.map((y) => ({ el: y.el, onBirak: () => dugmeTak(y.k, n) })),
          { kilitli: () => mesgul, genislet: 28 },
        );
        havuzKatman.append(btn);
      });
    }

    ciz();
    sesliSoyle(
      'asansor_basla',
      'Bozuk asansörü onarıyoruz! Rakam düğmelerini aşağıdan yukarı doğru sıraya tak!',
      'Time to repair the broken elevator! Fit the floor buttons in order from bottom to top!',
    );
  }

  // ==================== DURAK 2: YALNIZ +2 YUKARI VE -1 AŞAĞI (YAĞDANLIK BASIŞI!) ====================
  function ikiDugmeDuraginiKur() {
    sahneKatman.replaceChildren();
    const hedefKat = buyuk ? 5 : 3; // 2. Rapor birebir örnekleri: Küçük hedef 3 (3 basış), Büyük hedef 5 (4 basış)!
    const maxBas = buyuk ? 4 : 3;
    let kat = 0;
    let kalanBas = maxBas;

    sahneKatman.append(resim('/assets/matematik/asansor2/fon.webp', 'fon-meydan'));

    // Sol: Kat göstergesi (0..8) + Hareket eden mini kabin!
    const kule = document.createElement('div');
    kule.className = 'as-kule';
    koy(kule, 260, 118, 224, 650);
    kule.style.zIndex = '11';
    sahneKatman.append(kule);

    // Merkez: Büyük hedef kat plakası + Mevcut kat kabini + Horlayan Arda komedisi!
    const hedefPlaka = sayacPlaka(hedefKat, 220, 108, '/assets/ortak/dugme/isaret/yildiz.webp');
    koy(hedefPlaka, 690, 140, 220, 108);
    hedefPlaka.style.zIndex = '14';

    const kabin = resim('/assets/matematik/asansor2/kabin-arka.webp');
    koy(kabin, 636, 276, 324, 412);
    const arda = resim('/assets/matematik/hat1/arda-pencere-horla.webp');
    koy(arda, 706, 380, 188, 174);
    arda.hidden = true;
    arda.style.zIndex = '13';
    const kabinOn = resim('/assets/matematik/asansor2/kabin-on.webp');
    koy(kabinOn, 636, 276, 324, 412);
    kabinOn.style.zIndex = '14';

    const kalanPlakaKap = document.createElement('div');
    kalanPlakaKap.className = 'katman';
    koy(kalanPlakaKap, 1126, 268, 200, 96);
    kalanPlakaKap.style.zIndex = '15';

    const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
    koy(duru, 1138, 414, 182, 244);
    duru.hidden = true;
    duru.style.zIndex = '16';

    const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
    koy(tepsiBg, 460, 796, 680, 146);
    tepsiBg.style.objectFit = 'fill';
    tepsiBg.style.zIndex = '14';

    sahneKatman.append(hedefPlaka, kabin, arda, kabinOn, kalanPlakaKap, duru, tepsiBg);

    const arti2Btn = dokunDugme(
      '/assets/matematik/asansor2/yukari-2.webp',
      tr('2 kat yukarı (+2)', '2 floors up (+2)'),
      () => void bas(+2),
      'vurgulu',
    );
    koy(arti2Btn, 594, 814, 112, 112);
    arti2Btn.style.zIndex = '19';

    const eksi1Btn = dokunDugme(
      '/assets/matematik/asansor2/asagi-1.webp',
      tr('1 kat aşağı (-1)', '1 floor down (-1)'),
      () => void bas(-1),
    );
    koy(eksi1Btn, 888, 814, 112, 112);
    eksi1Btn.style.zIndex = '19';

    sahneKatman.append(arti2Btn, eksi1Btn);

    function ciz() {
      kule.replaceChildren();
      for (let k = 8; k >= 0; k--) {
        const satir = document.createElement('div');
        satir.className = `as-kat-satir ${k === hedefKat ? 'hedef' : ''} ${k === kat ? 'aktif' : ''}`;
        satir.append(rakamKutusu(k, 32));
        kule.append(satir);
      }
      kalanPlakaKap.replaceChildren(sayacPlaka(kalanBas, 200, 96, '/assets/matematik/asansor2/zil.webp'));
      arti2Btn.disabled = mesgul || kalanBas <= 0;
      eksi1Btn.disabled = mesgul || kalanBas <= 0 || kat <= 0;
    }

    async function bas(delta: number) {
      if (mesgul || kalanBas <= 0) return;
      kat = Math.max(0, Math.min(8, kat + delta));
      kalanBas--;
      katCani(Math.max(1, kat));
      esnekVur(kabinOn, 0.85);
      ciz();

      if (kalanBas > 0) return;

      // Basışlar bitti -> sonucu değerlendir!
      mesgul = true;
      ciz();
      await bekle(450);
      if (durduruldu) return;

      if (kat === hedefKat) {
        efektCal('zil', 1.15, 0.95);
        duru.src = '/assets/matematik/hat1/duru-sevin.webp';
        duru.hidden = false;
        kutlamaSac(kok);
        sesliSoyle('asansor_tam', `Tam ${hedefKat}. kat! İki düğmeyle harika ulaştın!`, `Floor ${hedefKat} on the dot! Awesome!`);
        await bekle(1550);
        if (durduruldu) return;
        aktifDurak = 2;
        mesgul = false;
        durakBaslat();
        return;
      }

      hataSayisi++;
      duru.hidden = false;
      if (kat >= 8) {
        arda.hidden = false;
        esnekVur(arda, 1.15);
        efektCal('kikir', 1.05, 0.95);
        sesliSoyle(
          'havalan_arda',
          'Hırr… 8. katta horlayan Arda Öğretmen çıktı! Yukarı ve aşağı düğmeyi birlikte kullan!',
          'Zzz… 8th floor — snoring Teacher Arda! Combine +2 up and -1 down!',
        );
      } else {
        efektCal('yay', 0.95, 1);
        sesliSoyle(
          'asansor_hata',
          `${kat}. katta kaldık, hedef ${hedefKat}. kat! Yeniden deneyelim!`,
          `Landed on floor ${kat}, target is ${hedefKat}! Let’s try again!`,
        );
      }
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          buyuk ? 'Üç kez +2 yukarı (6), sonra bir kez -1 aşağı basarsan tam 5. kata varırsın!' : 'İki kez +2 yukarı (4), sonra bir kez -1 aşağı = 3!',
          buyuk ? 'Press +2 three times (6), then -1 once to hit 5!' : 'Press +2 twice (4), then -1 once to hit 3!',
        );
      }
      await bekle(1850);
      if (durduruldu) return;
      arda.hidden = true;
      kat = 0;
      kalanBas = maxBas;
      mesgul = false;
      ciz();
    }

    ciz();
    sesliSoyle(
      'asansor_basla',
      `Yalnız +2 yukarı ve -1 aşağı çalışıyor! ${maxBas} basışta tam ${hedefKat}. kata ulaş!`,
      `Only +2 up and -1 down work! Reach floor ${hedefKat} in ${maxBas} presses!`,
    );
  }

  // ==================== DURAK 3: DİKEY DOLMUŞ (KAPALI KAPI + MEYDANA SANDALYE DİZ!) ====================
  function dikeyDolmusDuraginiKur() {
    sahneKatman.replaceChildren();
    // 2. Rapor birebir örneği: 5. kat +3 kişi, 4. kat +2 kişi, 2. kat -1 kişi = 4 sandalye! (Küçük: +2, +1 = 3 sandalye)
    const adimlar = buyuk
      ? [
          { kat: 5, binen: 3, inen: 0 },
          { kat: 4, binen: 2, inen: 0 },
          { kat: 2, binen: 0, inen: 1 },
        ]
      : [
          { kat: 4, binen: 2, inen: 0 },
          { kat: 2, binen: 1, inen: 0 },
        ];
    const hedefSandalye = adimlar.reduce((s, a) => s + a.binen - a.inen, 0);
    let sandalyeSayisi = 0;
    let gosteriBitti = false;

    sahneKatman.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

    // Sol: Çalışan Asansör Kabini + Kapanan Kapılar!
    const kabinKap = document.createElement('div');
    kabinKap.className = 'katman';
    koy(kabinKap, 86, 174, 344, 464);
    kabinKap.style.zIndex = '11';
    const kArka = resim('/assets/matematik/asansor2/kabin-arka.webp');
    koy(kArka, 0, 0, 344, 464);
    const yolcuKatman = document.createElement('div');
    yolcuKatman.className = 'katman';
    koy(yolcuKatman, 24, 118, 296, 260);
    const kapiSol = resim('/assets/matematik/asansor2/kapi-sol.webp');
    koy(kapiSol, 26, 66, 146, 346);
    kapiSol.style.transition = 'translate 0.45s ease';
    kapiSol.style.zIndex = '5';
    const kapiSag = resim('/assets/matematik/asansor2/kapi-sag.webp');
    koy(kapiSag, 172, 66, 146, 346);
    kapiSag.style.transition = 'translate 0.45s ease';
    kapiSag.style.zIndex = '5';
    const kOn = resim('/assets/matematik/asansor2/kabin-on.webp');
    koy(kOn, 0, 0, 344, 464);
    kOn.style.zIndex = '6';
    kabinKap.append(kArka, yolcuKatman, kapiSol, kapiSag, kOn);

    // Sağ meydan alanı: Sandalyelerin dizileceği alan + Papyonlu Ördek komedisi!
    const sandalyeKatman = document.createElement('div');
    sandalyeKatman.className = 'katman';
    koy(sandalyeKatman, 0, 0, 1600, 960);
    sandalyeKatman.style.zIndex = '14';

    const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
    koy(duru, 1368, 396, 176, 240);
    duru.hidden = true;
    duru.style.zIndex = '16';

    const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
    koy(tepsiBg, 460, 796, 680, 146);
    tepsiBg.style.objectFit = 'fill';
    tepsiBg.style.zIndex = '14';

    const sayacKap = document.createElement('div');
    sayacKap.className = 'katman';
    koy(sayacKap, 146, 804, 196, 94);
    sayacKap.style.zIndex = '16';

    const sandalyeEkleBtn = dokunDugme('/assets/matematik/hat4/sandalye.webp', tr('Sandalye ekle (+1)', 'Add chair (+1)'), () => {
      if (mesgul || !gosteriBitti || sandalyeSayisi >= 7) return;
      sandalyeSayisi++;
      efektCal('tak', 1.15, 0.9);
      saySesi(sandalyeSayisi);
      ciz();
    }, 'vurgulu');
    koy(sandalyeEkleBtn, 742, 812, 116, 116);
    sandalyeEkleBtn.style.zIndex = '19';

    const acBtn = dokunDugme('/assets/ortak/dugme/onay.webp', tr('Kapıyı aç!', 'Open elevator doors!'), () => void kapiyiAc(), 'vurgulu');
    koy(acBtn, 1272, 798, 128, 128);
    acBtn.style.zIndex = '22';

    sahneKatman.append(kabinKap, sandalyeKatman, duru, tepsiBg, sayacKap, sandalyeEkleBtn, acBtn);

    const dostSrc = [
      '/assets/matematik/uctu/lokum-hazir.webp',
      '/assets/matematik/uctu/mino-hazir.webp',
      '/assets/matematik/uctu/zipzip-hazir.webp',
      '/assets/matematik/uctu/bulut-hazir.webp',
      '/assets/matematik/uctu/pamuk-hazir.webp',
    ];

    function kapilariAyarla(acik: boolean) {
      kapiSol.style.translate = acik ? '-112px 0' : '0 0';
      kapiSag.style.translate = acik ? '112px 0' : '0 0';
    }

    function ciz(ordekFazla = false, oturanlar = false) {
      sandalyeKatman.replaceChildren();
      for (let i = 0; i < sandalyeSayisi; i++) {
        const sx = 508 + i * 136;
        const sb = dokunDugme('/assets/matematik/hat4/sandalye.webp', tr('Sandalyeyi kaldır (-1)', 'Remove chair (-1)'), () => {
          if (mesgul || !gosteriBitti) return;
          sandalyeSayisi--;
          efektCal('kay', 1.1, 0.8);
          ciz();
        });
        koy(sb, sx, 548, 112, 134);
        sb.disabled = mesgul || !gosteriBitti;
        sandalyeKatman.append(sb);

        if (oturanlar && i < hedefSandalye) {
          const d = resim(dostSrc[i % dostSrc.length]);
          koy(d, sx + 4, 466, 104, 142);
          sandalyeKatman.append(d);
        } else if (ordekFazla && i >= hedefSandalye) {
          // Fazla sandalyelere papyonlu ördekler kurulur!
          const ord = resim('/assets/matematik/hat1/ordek-papyon.webp');
          koy(ord, sx + 14, 492, 86, 86);
          esnekVur(ord, 1.15);
          sandalyeKatman.append(ord);
        }
      }
      sayacKap.replaceChildren(sayacPlaka(sandalyeSayisi, 196, 94, '/assets/matematik/hat4/sandalye.webp'));
      sandalyeEkleBtn.disabled = mesgul || !gosteriBitti || sandalyeSayisi >= 7;
      acBtn.disabled = mesgul || !gosteriBitti;
    }

    async function kapiyiAc() {
      if (mesgul || !gosteriBitti) return;
      mesgul = true;
      duru.hidden = true;
      kapilariAyarla(true);
      efektCal('zil', 1.05, 0.9);
      await bekle(480);
      if (durduruldu) return;

      if (sandalyeSayisi > hedefSandalye) {
        hataSayisi++;
        ciz(true, true);
        const kayit = kayitOku();
        kayit.hataHatiralari.papyonluOrdek = true;
        kayitYaz(kayit);
        efektCal('kikir', 1.05, 0.95);
        duru.hidden = false;
        sesliSoyle(
          'asansor_hata',
          `Hihihi! Fazla sandalyelere papyonlu ördekler kuruldu! İçeride tam ${hedefSandalye} kişi vardı!`,
          `Hehe! Bow-tie ducks took the extra chairs! There were ${hedefSandalye} friends inside!`,
        );
        await bekle(1900);
        if (durduruldu) return;
        kapilariAyarla(false);
        mesgul = false;
        ciz();
        return;
      }

      if (sandalyeSayisi < hedefSandalye) {
        hataSayisi++;
        efektCal('yay', 0.92, 1);
        efektCal('kikir', 1.05, 0.95);
        duru.hidden = false;
        sesliSoyle(
          'asansor_hata',
          `Sandalye az kaldı (${sandalyeSayisi})! İki kişi aynı sandalyeye sığamadı — biraz daha ekle!`,
          `Not enough chairs (${sandalyeSayisi})! Add more chairs for everyone inside!`,
        );
        if (hataSayisi >= 2) {
          cerenYardimGoster(kok, `Asansörden tam ${hedefSandalye} arkadaş inecek!`, `Exactly ${hedefSandalye} friends are riding down!`);
        }
        await bekle(1850);
        if (durduruldu) return;
        kapilariAyarla(false);
        mesgul = false;
        ciz();
        return;
      }

      // TAM DOĞRU SANDALYE -> ASANSÖR ONARILDI, BÜYÜK ŞENLİK AÇILDI!!
      ciz(false, true);
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      kutlamaSac(kok);
      efektCal('yasasin', 1, 0.9);
      duraklariGoster(3, 3);
      oyunTamamla('asansor');
      sesliSoyle(
        'asansor_tam',
        'Yaşasın! Asansör artık tıkır tıkır çalışıyor! Büyük Şenlik başlıyor!',
        'Hooray! The elevator works again! Time for the Grand Festival!',
      );
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Büyük Şenlik!',
          etiketEn: 'Grand Festival!',
          git: () => git('final-buyuk'),
        },
      );
      mesgul = false;
    }

    // Dikey dolmuş açılış gösterisi: her katta kapı açılır, binen/inen görünür, kapı kapanır!
    void (async () => {
      ciz();
      sesliSoyle(
        'asansor_dikey',
        'İyi izle! Asansöre kimler biniyor, kimler iniyor? Meydana o kadar sandalye diz!',
        'Watch closely! Count who gets in and out of the elevator, then set that many chairs!',
      );
      let iceride = 0;
      for (const a of adimlar) {
        if (durduruldu) return;
        await bekle(550);
        kapilariAyarla(true);
        katCani(a.kat);
        yolcuKatman.replaceChildren();
        const gosterSayi = a.binen > 0 ? a.binen : a.inen;
        for (let j = 0; j < gosterSayi; j++) {
          const im = resim(dostSrc[(iceride + j) % dostSrc.length]);
          koy(im, 20 + j * 82, 86, 94, 134);
          yolcuKatman.append(im);
        }
        iceride = Math.max(0, iceride + a.binen - a.inen);
        await bekle(950);
        if (durduruldu) return;
        kapilariAyarla(false);
        await bekle(480);
      }
      yolcuKatman.replaceChildren();
      gosteriBitti = true;
      ciz();
      ipucu.kur(800, 860, 0, -240, 3200);
    })();
  }

  function durakBaslat() {
    duraklariGoster(3, aktifDurak);
    hataSayisi = 0;
    if (aktifDurak === 0) panelDuraginiKur();
    else if (aktifDurak === 1) ikiDugmeDuraginiKur();
    else dikeyDolmusDuraginiKur();
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
