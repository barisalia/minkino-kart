// 2.3 Limonata (Hat 2 · Piknik) — Resimli tarif, bardak ölçüsü ve İKİ KATI (2×) tarifi!
// 2. Rapor §2.3:
//  - Durak 1 (Tarif): Resimli karttaki kadar limon sık, şeker ve su ekle! (Küçük: yalnız limon ve su; Büyük: limon, şeker, su)
//  - Durak 2 (İki katı!): Kalabalık için BÜYÜK sürahi gelir ama kart küçük sürahinin tarifini gösterir -> 2× hesap!
//  - Durak 3 (Ters): Mino yarım bırakmıştır; sıkılmış limon geri alınmaz, çocuk eksikleri tamamlar!
//  - Şeker az -> ekşi surat dalgası sofranın bir ucundan öbür ucuna geçer!
//  - Şeker fazla -> 3 tatlı karınca bardağı sırtlayıp götürür (`karinca-bardak.webp`)!
//  - Su fazla -> sürahi taşar; su az -> herkese parmak kadar limonata düşer!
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
  parabolUcur,
  px,
  rakamKutusu,
  resim,
  sayacPlaka,
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

interface LimonataDurak {
  tip: 'tarif' | 'ikiKat' | 'ters';
  kartLimon: number;
  kartSeker: number; // 0 ise şeker gizli (Küçük D1)
  kartSu: number;
  carpan: 1 | 2; // Büyük D2'de 2× büyük sürahi!
  basLimon: number;
  basSeker: number;
  basSu: number;
  kartKapaliMi?: boolean;
  baslikTr: string;
  baslikEn: string;
}

const DOSTLAR = [
  { ad: 'lokum', hazir: '/assets/matematik/uctu/lokum-hazir.webp', eksi: '/assets/matematik/hat2/lokum-eksi.webp', sevin: '/assets/matematik/uctu/lokum-alkis.webp' },
  { ad: 'mino', hazir: '/assets/matematik/uctu/mino-hazir.webp', eksi: '/assets/matematik/hat2/mino-eksi.webp', sevin: '/assets/matematik/uctu/mino-alkis.webp' },
  { ad: 'zipzip', hazir: '/assets/matematik/uctu/zipzip-hazir.webp', eksi: '/assets/matematik/hat2/zipzip-eksi.webp', sevin: '/assets/matematik/uctu/zipzip-alkis.webp' },
  { ad: 'kino', hazir: '/assets/matematik/uctu/kino-hazir.webp', eksi: '/assets/matematik/uctu/kino-sasir.webp', sevin: '/assets/matematik/uctu/kino-alkis.webp' },
];

export function limonataKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const kisi = Math.max(3, Math.min(6, kayit.akan.kisiSayisi || 4));

  const duraklar: LimonataDurak[] = buyuk
    ? [
        {
          tip: 'tarif',
          kartLimon: 2,
          kartSeker: 1,
          kartSu: 3,
          carpan: 1,
          basLimon: 0,
          basSeker: 0,
          basSu: 0,
          baslikTr: 'Resimli tarife bak: 2 limon sık, 1 şeker ve 3 bardak su ekle!',
          baslikEn: 'Follow the recipe card: squeeze 2 lemons, add 1 sugar and 3 cups of water!',
        },
        {
          tip: 'ikiKat',
          kartLimon: 2,
          kartSeker: 1,
          kartSu: 3,
          carpan: 2, // 2. Rapor tam örneği: Büyük sürahi = 2× (4 limon, 2 şeker, 6 su)!
          basLimon: 0,
          basSeker: 0,
          basSu: 0,
          baslikTr: 'Kalabalık için İKİ KAT büyük sürahi geldi! Tarifteki her şeyden iki kat koy!',
          baslikEn: 'A DOUBLE-SIZE pitcher for the crowd! Put twice as much of every ingredient!',
        },
        {
          tip: 'ters',
          kartLimon: 2,
          kartSeker: 1,
          kartSu: 3,
          carpan: 2, // Hedef 4, 2, 6 — Mino 4 limon, 1 şeker, 3 su koymuş (2. Rapor birebir örneği!)
          basLimon: 4,
          basSeker: 1,
          basSu: 3,
          baslikTr: 'Mino büyük sürahiyi yarım bırakmış! 4 limon tamam ama şeker ve su eksik — tamamla!',
          baslikEn: 'Mino left the big pitcher half-done! 4 lemons are in, finish the missing sugar and water!',
        },
      ]
    : [
        {
          tip: 'tarif',
          kartLimon: 2,
          kartSeker: 0, // Küçük Durak 1: yalnız limon ve su (2. Rapor!)
          kartSu: Math.min(4, kisi),
          carpan: 1,
          basLimon: 0,
          basSeker: 0,
          basSu: 0,
          baslikTr: `Limonata yapalım! Karttaki gibi 2 limon sık ve ${Math.min(4, kisi)} bardak su ekle!`,
          baslikEn: `Let’s make lemonade! Squeeze 2 lemons and pour ${Math.min(4, kisi)} cups of water!`,
        },
        {
          tip: 'tarif',
          kartLimon: 2,
          kartSeker: 1,
          kartSu: 3,
          carpan: 1,
          basLimon: 0,
          basSeker: 0,
          basSu: 0,
          baslikTr: 'Şimdi şekerli limonata! 2 limon, 1 şeker ve 3 bardak su ekle!',
          baslikEn: 'Now sweet lemonade! Add 2 lemons, 1 sugar cube, and 3 cups of water!',
        },
        {
          tip: 'ters',
          kartLimon: 3,
          kartSeker: 1,
          kartSu: 4,
          carpan: 1,
          basLimon: 3,
          basSeker: 0,
          basSu: 2, // Mino limonları sıkmış ama 1 şeker ve 2 su eksik bırakmış!
          baslikTr: 'Mino limonları sıkmış ama şekeri ve suyu eksik bırakmış! Eksikleri tamamla!',
          baslikEn: 'Mino squeezed the lemons but forgot some sugar and water! Finish the pitcher!',
        },
      ];

  let aktifDurak = 0;
  let limon = 0;
  let seker = 0;
  let su = 0;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Piknik Sofra Fonu (`piknik-sofra-fon.webp`)
  kok.append(resim('/assets/matematik/hat2/piknik-sofra-fon.webp', 'fon-meydan'));

  // Masa arkasında oturan arkadaşlar (ekşi surat dalgası için tek tek erişilebilir!)
  const dostImglar: HTMLImageElement[] = [];
  DOSTLAR.forEach((d, i) => {
    const im = resim(d.hazir, 'canli-nefes');
    koy(im, 456 + i * 176, 214, 134, 182);
    im.style.zIndex = '8';
    im.style.animationDelay = `${(i * 0.2).toFixed(2)}s`;
    dostImglar.push(im);
    kok.append(im);
  });

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1364, 344, 178, 244);
  duru.hidden = true;
  duru.style.zIndex = '14';
  kok.append(duru);

  // 2. Sol: Resimli Tarif Kartı (`tarif-karti.webp` + dinamik ikonlar & rakamlar!)
  const kartKap = document.createElement('div');
  kartKap.className = 'katman';
  koy(kartKap, 62, 232, 266, 370);
  kartKap.style.zIndex = '13';
  kok.append(kartKap);

  // 3. Merkez-Sol: Limon Sıkacağı (`limon-sikacak.webp`) + Merkez: Sürahi (`surahi.webp` / `limon-surahi.webp`)!
  const sikacakImg = resim('/assets/sef/tepsi/icecek/limon-sikacak.webp');
  koy(sikacakImg, 396, 514, 188, 184);
  sikacakImg.style.zIndex = '13';
  kok.append(sikacakImg);

  const surahiKap = document.createElement('div');
  surahiKap.className = 'katman';
  koy(surahiKap, 640, 412, 320, 314);
  surahiKap.style.transformOrigin = '50% 90%';
  surahiKap.style.transition = 'scale 0.45s cubic-bezier(0.22, 1.3, 0.36, 1)';
  surahiKap.style.zIndex = '14';
  kok.append(surahiKap);

  const surahiImg = resim('/assets/matematik/surahi/surahi-bos.webp');
  koy(surahiImg, 0, 0, 300, 300);
  surahiKap.append(surahiImg);

  // Sürahi yanındaki su seviyesi çizgileri (çocuk her su bardağında çizginin yükseldiğini görür!)
  const olcekCizgi = document.createElement('div');
  olcekCizgi.className = 'lm-olcek';
  koy(olcekCizgi, 294, 62, 30, 210);
  surahiKap.append(olcekCizgi);

  // Sağ masa üstü: Canlı eklenen malzeme sayaçları (3 mini plaka: limon, şeker, su!)
  const durumKap = document.createElement('div');
  durumKap.className = 'katman';
  koy(durumKap, 1020, 434, 290, 276);
  durumKap.style.zIndex = '13';
  kok.append(durumKap);

  // Komedi katmanı: Karıncalar bardağı taşır / Taşan sürahi / Parmak kadar bardak!
  const komediKatman = document.createElement('div');
  komediKatman.className = 'katman';
  koy(komediKatman, 0, 0, 1600, 960);
  komediKatman.style.zIndex = '25';
  komediKatman.hidden = true;
  kok.append(komediKatman);

  // Alt ahşap malzeme tepsisi (`kurdele-tepsi.webp`) + Sağda servis kordonu (`kordon-ip.webp`)
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 356, 796, 888, 148);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const malzemeKatman = document.createElement('div');
  malzemeKatman.className = 'katman';
  koy(malzemeKatman, 0, 0, 1600, 960);
  malzemeKatman.style.zIndex = '19';
  kok.append(malzemeKatman);

  const tattirBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Limonatayı tattır!', 'Taste the lemonade!'),
    () => void limonatayiTattir(),
    'hv-kordon vurgulu',
  );
  koy(tattirBtn, 1372, 742, 110, 184);
  tattirBtn.style.zIndex = '22';
  kok.append(tattirBtn);

  function hedefHesapla() {
    const ayar = duraklar[aktifDurak];
    return {
      limon: ayar.kartLimon * ayar.carpan,
      seker: ayar.kartSeker * ayar.carpan,
      su: ayar.kartSu * ayar.carpan,
    };
  }

  function kartiCiz() {
    const ayar = duraklar[aktifDurak];
    kartKap.replaceChildren();

    const bg = resim('/assets/matematik/hat2/tarif-karti.webp');
    koy(bg, 0, 0, 266, 370);
    bg.style.objectFit = 'fill';
    kartKap.append(bg);

    // 2× büyük sürahi uyarısı (iki mini sürahi ikonu yan yana — sıfır yazı!)
    if (ayar.carpan === 2) {
      const ikiz = document.createElement('div');
      ikiz.className = 'lm-ikiz-rozet';
      koy(ikiz, 52, -32, 162, 68);
      const s1 = resim('/assets/sef/tepsi/icecek/limon-surahi.webp');
      koy(s1, 14, 6, 52, 52);
      const arti = document.createElement('span');
      arti.textContent = '+';
      arti.className = 'lm-arti';
      const s2 = resim('/assets/sef/tepsi/icecek/limon-surahi.webp');
      koy(s2, 96, 6, 52, 52);
      ikiz.append(s1, arti, s2);
      kartKap.append(ikiz);
    }

    const satirlar: Array<{ src: string; n: number }> = [
      { src: '/assets/sef/tepsi/icecek/limon-yarim.webp', n: ayar.kartLimon },
    ];
    if (ayar.kartSeker > 0) {
      satirlar.push({ src: '/assets/matematik/hat2/seker-kupu.webp', n: ayar.kartSeker });
    }
    satirlar.push({ src: '/assets/sef/tepsi/icecek/bardak.webp', n: ayar.kartSu });

    satirlar.forEach((s, i) => {
      const sy = 96 + i * 86;
      const im = resim(s.src);
      koy(im, 42, sy, 66, 66);
      const r = rakamKutusu(s.n, 58);
      r.style.position = 'absolute';
      r.style.left = '144px';
      r.style.top = `${sy + 4}px`;
      kartKap.append(im, r);
    });
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    const hedef = hedefHesapla();

    // Sürahi görseli ve 2× ölçeği
    surahiKap.style.scale = ayar.carpan === 2 ? '1.16' : '0.96';
    surahiImg.src =
      limon > 0 || su > 0
        ? '/assets/sef/tepsi/icecek/limon-surahi.webp'
        : '/assets/matematik/surahi/surahi-bos.webp';

    // Su bardak çizgileri
    olcekCizgi.replaceChildren();
    const maxCizgi = Math.max(hedef.su + 1, su);
    for (let i = 1; i <= maxCizgi; i++) {
      const cubuk = document.createElement('div');
      cubuk.className = 'lm-cizgi';
      if (i === hedef.su) cubuk.classList.add('hedef');
      if (i <= su) cubuk.classList.add('dolu');
      olcekCizgi.append(cubuk);
    }

    // Sağ masa sayaçları (çizilmiş plaka, sıfır yazı!)
    durumKap.replaceChildren();
    const goster: Array<{ src: string; n: number; y: number }> = [
      { src: '/assets/sef/tepsi/icecek/limon-yarim.webp', n: limon, y: 0 },
    ];
    if (ayar.kartSeker > 0) {
      goster.push({ src: '/assets/matematik/hat2/seker-kupu.webp', n: seker, y: 92 });
    }
    goster.push({ src: '/assets/sef/tepsi/icecek/bardak.webp', n: su, y: ayar.kartSeker > 0 ? 184 : 96 });
    for (const g of goster) {
      const p = sayacPlaka(g.n, 188, 80, g.src);
      koy(p, 0, g.y, 188, 80);
      durumKap.append(p);
    }

    // Alt tepsi malzemeleri: Limon sık, Şeker at (varsa), Su dök + Temizle
    malzemeKatman.replaceChildren();
    const ogeler: Array<{ src: string; etiket: string; tikla: () => void; kapali?: boolean }> = [
      {
        src: '/assets/sef/tepsi/icecek/limon-yarim.webp',
        etiket: tr('Limon sık (+1)', 'Squeeze lemon (+1)'),
        tikla: () => void limonSik(),
        kapali: limon >= 8,
      },
    ];
    if (ayar.kartSeker > 0) {
      ogeler.push({
        src: '/assets/matematik/hat2/seker-kupu.webp',
        etiket: tr('Şeker ekle (+1)', 'Add sugar (+1)'),
        tikla: () => void sekerEkle(),
        kapali: seker >= 6,
      });
    }
    ogeler.push({
      src: '/assets/sef/tepsi/icecek/bardak.webp',
      etiket: tr('Bardak su ekle (+1)', 'Add cup of water (+1)'),
      tikla: () => void suEkle(),
      kapali: su >= 9,
    });
    // Durak 3'te Mino'nun sıktığı limonlar silinmez, ama şeker/su fazla kaçarsa sıfırlama düğmesi!
    if (ayar.tip !== 'ters' || seker > ayar.basSeker || su > ayar.basSu) {
      ogeler.push({
        src: '/assets/ortak/dugme/yeniden-dene.webp',
        etiket: tr('Sürahiyi yenile', 'Reset pitcher'),
        tikla: () => {
          if (mesgul) return;
          limon = ayar.basLimon;
          seker = ayar.basSeker;
          su = ayar.basSu;
          efektCal('kay', 1.1, 0.8);
          sahneyiCiz();
        },
      });
    }

    const aralik = 180;
    const basX = 800 - ((ogeler.length - 1) * aralik) / 2;
    ogeler.forEach((o, i) => {
      const btn = dokunDugme(o.src, o.etiket, o.tikla);
      koy(btn, Math.round(basX + i * aralik - 56), 814, 112, 112);
      btn.disabled = mesgul || Boolean(o.kapali);
      malzemeKatman.append(btn);
    });

    tattirBtn.disabled = mesgul;
  }

  async function limonSik() {
    if (mesgul || limon >= 8) return;
    mesgul = true;
    ipucu.gizle();
    efektCal('tak', 1.25, 0.85);
    await parabolUcur(kok, '/assets/sef/tepsi/icecek/limon-yarim.webp', [580, 840], [490, 540], {
      w: 88,
      h: 88,
      yay: 110,
      sureMs: 320,
      don: -30,
    });
    if (durduruldu) return;
    sikacakImg.src = '/assets/sef/tepsi/icecek/limon-sikacak-yari.webp';
    esnekVur(sikacakImg, 1.15);
    efektCal('kay', 1.3, 0.75);
    await bekle(160);
    sikacakImg.src = '/assets/sef/tepsi/icecek/limon-sikacak.webp';
    limon++;
    if (limon <= 7) saySesi(limon);
    esnekVur(surahiKap, 0.85);
    mesgul = false;
    sahneyiCiz();
  }

  async function sekerEkle() {
    if (mesgul || seker >= 6) return;
    mesgul = true;
    ipucu.gizle();
    await parabolUcur(kok, '/assets/matematik/hat2/seker-kupu.webp', [740, 840], [786, 466], {
      w: 72,
      h: 72,
      yay: 130,
      sureMs: 340,
      don: 180,
    });
    if (durduruldu) return;
    seker++;
    efektCal('tak', 1.35, 0.85);
    if (seker <= 7) saySesi(seker);
    esnekVur(surahiKap, 0.9);
    mesgul = false;
    sahneyiCiz();
  }

  async function suEkle() {
    if (mesgul || su >= 9) return;
    mesgul = true;
    ipucu.gizle();
    await parabolUcur(kok, '/assets/sef/tepsi/icecek/bardak.webp', [920, 840], [790, 444], {
      w: 82,
      h: 96,
      yay: 120,
      sureMs: 340,
      don: -36,
    });
    if (durduruldu) return;
    su++;
    efektCal('sicrama', 1.15, 0.85);
    if (su <= 7) saySesi(su);
    esnekVur(surahiKap, 0.92);
    mesgul = false;
    sahneyiCiz();
  }

  async function limonatayiTattir() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    komediKatman.hidden = true;
    komediKatman.replaceChildren();
    tattirBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    const hedef = hedefHesapla();

    // 1. SU FAZLA -> TAŞMA KOMEDİSİ!
    if (su > hedef.su) {
      hataSayisi++;
      efektCal('yay', 0.9, 1);
      efektCal('kikir', 1.05, 0.95);
      komediKatman.hidden = false;
      const dokul = resim('/assets/sef/tepsi/icecek/limon-dokuluyor.webp');
      koy(dokul, 636, 412, 336, 336);
      esnekVur(dokul, 1.15);
      komediKatman.append(dokul);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'limon_tasti',
        'Şlop! Su çok fazla kaçtı, sürahi taşıp masa örtüsünü kaydırak yaptı!',
        'Splash! Too much water overflowed the pitcher across the picnic table!',
      );
      await bekle(1850);
      if (durduruldu) return;
      komediKatman.hidden = true;
      su = Math.max(ayar.basSu, hedef.su - 1);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // 2. ŞEKER FAZLA -> 3 KARINCA BARDAĞI SIRTLAYIP GÖTÜRÜR!!
    if (ayar.kartSeker > 0 && seker > hedef.seker) {
      hataSayisi++;
      efektCal('kikir', 1.1, 1);
      efektCal('yay', 1.18, 0.9);
      komediKatman.hidden = false;
      const karinca = resim('/assets/matematik/hat2/karinca-bardak.webp');
      koy(karinca, 520, 488, 224, 304);
      karinca.animate(
        [{ translate: '0 0' }, { translate: '220px -10px' }, { translate: '440px 0' }],
        { duration: 1850, easing: 'linear', fill: 'forwards' },
      );
      komediKatman.append(karinca);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'limon_karinca',
        'Hihihi! Şeker çok tatlı kaçınca karıncalar bardağı sırtlayıp götürdü!',
        'Hehe! Too much sugar — the ants lifted the lemonade glass and marched off!',
      );
      await bekle(1950);
      if (durduruldu) return;
      komediKatman.hidden = true;
      seker = ayar.basSeker;
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // 3. ŞEKER AZ veya LİMON FAZLA -> EKŞİ SURAT DALGASI SOFRADAN GEÇER!!
    if ((ayar.kartSeker > 0 && seker < hedef.seker) || limon > hedef.limon) {
      hataSayisi++;
      efektCal('yay', 1.25, 0.95);
      efektCal('kikir', 1.05, 0.95);
      // Dalga soldan sağa her arkadaşa sırayla vurur!
      for (let i = 0; i < dostImglar.length; i++) {
        dostImglar[i].src = DOSTLAR[i].eksi;
        dostImglar[i].animate(
          [{ scale: '1 1' }, { scale: '0.88 1.12', rotate: '-8deg' }, { scale: '1.08 0.9', rotate: '8deg' }, { scale: '1 1' }],
          { duration: 480 },
        );
        await bekle(180);
        if (durduruldu) return;
      }
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'limon_eksi',
        'Brrr! Çok ekşi oldu, ekşi surat dalgası bütün sofrayı dolaştı!',
        'Brrr! Way too sour — a sour-face wave swept across the whole table!',
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          ayar.carpan === 2
            ? `İki katı büyük sürahi: ${hedef.limon} limon, ${hedef.seker} şeker, ${hedef.su} bardak su!`
            : `Tarifteki sayılar: ${hedef.limon} limon, ${hedef.seker} şeker, ${hedef.su} bardak su!`,
          ayar.carpan === 2
            ? `Double pitcher needs ${hedef.limon} lemons, ${hedef.seker} sugar, and ${hedef.su} water!`
            : `Recipe needs ${hedef.limon} lemons, ${hedef.seker} sugar, and ${hedef.su} water!`,
        );
      }
      await bekle(1750);
      if (durduruldu) return;
      dostImglar.forEach((im, i) => {
        im.src = DOSTLAR[i].hazir;
      });
      if (limon > hedef.limon) limon = ayar.basLimon;
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // 4. LİMON VEYA SU EKSİK -> PARMAK KADAR YARIM BARDAK!
    if (limon < hedef.limon || su < hedef.su) {
      hataSayisi++;
      efektCal('yay', 0.95, 0.9);
      komediKatman.hidden = false;
      const azBardak = resim('/assets/sef/tepsi/icecek/limon-yarim-bardak.webp');
      koy(azBardak, 738, 512, 124, 170);
      esnekVur(azBardak, 1.1);
      komediKatman.append(azBardak);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'limon_eksi',
        limon < hedef.limon
          ? 'Limon biraz az kaldı! Tarifteki kadar limon sıkalım!'
          : 'Su az kaldı, herkese parmak kadar limonata düştü! Biraz daha su ekle!',
        limon < hedef.limon
          ? 'Needs more lemons! Squeeze as many as the recipe shows!'
          : 'Too little water — tiny sip for everyone! Pour a bit more water!',
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          `Hedef: ${hedef.limon} limon${hedef.seker ? `, ${hedef.seker} şeker` : ''} ve ${hedef.su} bardak su!`,
          `Target: ${hedef.limon} lemons${hedef.seker ? `, ${hedef.seker} sugar` : ''}, and ${hedef.su} cups of water!`,
        );
      }
      await bekle(1750);
      if (durduruldu) return;
      komediKatman.hidden = true;
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // 5. TAM TARİF -> FERAH LİMONATA ŞÖLENİ!!
    dostImglar.forEach((im, i) => {
      im.src = DOSTLAR[i].sevin;
      esnekVur(im, 0.95);
    });
    komediKatman.hidden = false;
    for (let i = 0; i < 4; i++) {
      const b = resim('/assets/sef/tepsi/icecek/limon-dolu.webp');
      koy(b, 488 + i * 176, 368, 70, 96);
      esnekVur(b, 1.1);
      komediKatman.append(b);
    }
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    efektCal('zil', 1.1, 0.95);
    sesliSoyle(
      'limon_tam',
      'Mmmh! Tam kıvamında buz gibi limonata! Herkes bayıldı!',
      'Mmm! Perfectly refreshing lemonade! Everyone loves it!',
    );
    kutlamaSac(kok);
    await bekle(1650);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('limonata');
      sesliSoyle('son', 'Süper! Şimdi Tahterevalli zamanı!', 'Super! Time for the Seesaw!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Tahterevalli',
          etiketEn: 'Seesaw',
          git: () => git('tahterevalli'),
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
    limon = ayar.basLimon;
    seker = ayar.basSeker;
    su = ayar.basSu;
    duru.hidden = true;
    komediKatman.hidden = true;
    komediKatman.replaceChildren();
    dostImglar.forEach((im, i) => {
      im.src = DOSTLAR[i].hazir;
    });

    kartiCiz();
    sahneyiCiz();
    sesliSoyle('limon_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(560, 860, 0, -240, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
