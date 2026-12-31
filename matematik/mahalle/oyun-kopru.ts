// 3.3 Zıpzıp'ın Köprüsü (Hat 3 · Dere: Kuzuyu Getir) — Birimle uzunluk ölçme, ölçüyü taşıma ve birim değişimi!
// 2. Rapor §6.3:
//  - 1, 2, 3 boyluk tahtalar (Mısır Makinesi'yle aynı uzunluk dili!).
//  - Durak 1 (Yan yana): Tahtaları doğrudan dere aralığına uç uca ekle!
//  - Durak 2 (Ölç, taşı, kur): Dereye adım izi (`adim-izi.webp`) bas -> ölçü kartına geçer -> atölye perdesi kapanır -> tahtaları kur!
//  - Durak 3 (Ters / Birim değişimi): Küçük'te ortası eksik köprü; Büyük'te 6 minik Lokum adımı = 3 Kino tahtası (1 tahta = 2 minik iz)!
//  - Kısa köprü -> ucu suya iner, Zıpzıp 'cup' suya kayar (`kopru/sicrama-1.webp`)!
//  - Uzun köprü -> taşan uç tahterevalli olur, sepet Kino'nun kucağına fırlar!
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
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

interface KopruDurak {
  tip: 'direkt' | 'olcuTasi' | 'birim';
  hedefBirim: number; // gerçek Kino tahta birimi!
  izSayisi: number; // ölçü kartındaki iz sayısı (birim değişiminde 2× = 6!)
  basTahtalar?: Array<1 | 2 | 3>;
  baslikTr: string;
  baslikEn: string;
}

const BIRIM_PX = 104;
const GAP_X = 436;
const GAP_Y = 584;

export function kopruKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  const duraklar: KopruDurak[] = buyuk
    ? [
        {
          tip: 'direkt',
          hedefBirim: 6,
          izSayisi: 6,
          baslikTr: 'Dereyi geçmek için köprü kur! 1, 2 ve 3 boyluk tahtaları uç uca diz!',
          baslikEn: 'Build a bridge across the stream! Line up 1, 2, and 3-unit planks!',
        },
        {
          tip: 'olcuTasi',
          hedefBirim: 5,
          izSayisi: 5,
          baslikTr: 'Önce derenin genişliğini adım izleriyle ölç, sonra atölyede o boyda köprü kur!',
          baslikEn: 'First measure the stream with pawprints, then build the exact length in the workshop!',
        },
        {
          tip: 'birim',
          hedefBirim: 3, // 2. Rapor birebir örneği: 6 minik Lokum adımı -> her tahta 2 iz kapatır -> 3 tahta!
          izSayisi: 6,
          baslikTr: 'Lokum aralığı 6 minik adımla ölçmüş! Ama 1 tahta 2 minik iz kapatır — kaç tahta gerek?',
          baslikEn: 'Lokum measured 6 tiny pawprints! Each plank covers 2 tiny prints — how many planks fit?',
        },
      ]
    : [
        {
          tip: 'direkt',
          hedefBirim: 4,
          izSayisi: 4,
          baslikTr: 'Zıpzıp karşıya geçsin! Tahtaları uç uca ekleyip dere aralığını tam kapat!',
          baslikEn: 'Help Zıpzıp cross! Connect planks end-to-end to bridge the exact stream gap!',
        },
        {
          tip: 'olcuTasi',
          hedefBirim: 4,
          izSayisi: 4,
          baslikTr: 'Önce dereye adım izi basıp ölç, sonra ölçtüğün boyda köprüyü kur!',
          baslikEn: 'Stamp pawprints to measure the gap, then build a bridge that exact length!',
        },
        {
          tip: 'direkt',
          hedefBirim: 5,
          izSayisi: 5,
          basTahtalar: [2], // 2'lik hazır parça var, 3 daha ekleyip 5'e tamamlar!
          baslikTr: 'Köprünün başı hazır! Kalan boşluğa tam uyan tahtayı ekleyip tamamla!',
          baslikEn: 'The bridge started! Add the exact plank to finish spanning the stream!',
        },
      ];

  let aktifDurak = 0;
  let tahtalar: Array<1 | 2 | 3> = [];
  let olculenIz = 0;
  let faz: 'olc' | 'kur' = 'kur';
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Minkino Deresi (`dere-sal-fon.webp`)
  kok.append(resim('/assets/matematik/hat3/dere-sal-fon.webp', 'fon-meydan'));

  // Atölye Modu perdesi (Durak 2 'kur' fazında dereyi gizler -> ölçüyü karttan taşır!)
  const atolyeFon = document.createElement('div');
  atolyeFon.className = 'kp-atolye';
  koy(atolyeFon, 0, 0, 1600, 960);
  atolyeFon.style.zIndex = '9';
  atolyeFon.hidden = true;
  kok.append(atolyeFon);

  // Sol: Ölçü Kartı (`tarif-karti.webp` — Durak 2 ve 3'te ölçülen izleri & birim ipucunu gösterir!)
  const olcuKart = document.createElement('div');
  olcuKart.className = 'katman';
  koy(olcuKart, 48, 126, 260, 326);
  olcuKart.style.zIndex = '16';
  olcuKart.hidden = true;
  kok.append(olcuKart);

  // Köprü / Adım İzi Katmanı
  const kopruKatman = document.createElement('div');
  kopruKatman.className = 'katman';
  koy(kopruKatman, 0, 0, 1600, 960);
  kopruKatman.style.zIndex = '13';
  kok.append(kopruKatman);

  // Sol kıyıda Zıpzıp + Sağ kıyıda Kino & Duru + Su sıçraması!
  const zipzip = resim('/assets/matematik/uctu/zipzip-hazir.webp', 'canli-nefes');
  koy(zipzip, 274, 418, 152, 206);
  zipzip.style.transition = 'left 1.3s ease-in-out, top 0.55s ease';
  zipzip.style.zIndex = '17';
  kok.append(zipzip);

  const kino = resim('/assets/matematik/uctu/kino-hazir.webp', 'canli-nefes');
  koy(kino, 1228, 394, 156, 210);
  kino.style.zIndex = '15';
  kok.append(kino);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1384, 406, 152, 204);
  duru.hidden = true;
  duru.style.zIndex = '16';
  kok.append(duru);

  const sicrama = resim('/assets/matematik/kopru/sicrama-1.webp');
  koy(sicrama, 680, 520, 210, 174);
  sicrama.hidden = true;
  sicrama.style.zIndex = '20';
  kok.append(sicrama);

  // Alt ahşap tepsi (`kurdele-tepsi.webp`) + Sayaç + Yürüt kordonu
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
  koy(sayacKap, 114, 804, 196, 94);
  sayacKap.style.zIndex = '16';
  kok.append(sayacKap);

  const deneBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Köprüyü dene!', 'Test the bridge!'),
    () => void kopruyuDene(),
    'hv-kordon vurgulu',
  );
  koy(deneBtn, 1372, 742, 110, 184);
  deneBtn.style.zIndex = '22';
  kok.append(deneBtn);

  function toplamBoy(): number {
    return tahtalar.reduce((s, n) => s + n, 0);
  }

  function olcuKartiniCiz() {
    const ayar = duraklar[aktifDurak];
    if (ayar.tip === 'direkt') {
      olcuKart.hidden = true;
      return;
    }
    olcuKart.hidden = false;
    olcuKart.replaceChildren();
    const bg = resim('/assets/matematik/hat2/tarif-karti.webp');
    koy(bg, 0, 0, 260, 326);
    bg.style.objectFit = 'fill';
    olcuKart.append(bg);

    const gosterSayi = ayar.tip === 'olcuTasi' ? olculenIz : ayar.izSayisi;
    if (ayar.tip === 'birim') {
      // Büyük Durak 3: 6 minik iz + görsel denklem [1 tahta = 2 iz]!
      for (let i = 0; i < 6; i++) {
        const iz = resim('/assets/matematik/hat3/adim-izi.webp');
        koy(iz, 36 + (i % 3) * 64, 86 + Math.floor(i / 3) * 52, 46, 46);
        olcuKart.append(iz);
      }
      // Altında görsel 1 tahta = 2 minik iz ipucu (sıfır yazı!)
      const p = resim('/assets/matematik/hat3/tahta-plank.webp');
      koy(p, 38, 224, 92, 28);
      const eq = document.createElement('span');
      eq.className = 'lm-arti';
      eq.textContent = '=';
      koy(eq, 138, 218, 28, 36);
      const i1 = resim('/assets/matematik/hat3/adim-izi.webp');
      koy(i1, 168, 218, 34, 34);
      const i2 = resim('/assets/matematik/hat3/adim-izi.webp');
      koy(i2, 204, 218, 34, 34);
      olcuKart.append(p, eq, i1, i2);
    } else if (buyuk) {
      const iz = resim('/assets/matematik/hat3/adim-izi.webp');
      koy(iz, 48, 146, 74, 74);
      const rk = rakamKutusu(gosterSayi, 74);
      rk.style.position = 'absolute';
      rk.style.left = '144px';
      rk.style.top = '146px';
      olcuKart.append(iz, rk);
    } else {
      for (let i = 0; i < gosterSayi; i++) {
        const iz = resim('/assets/matematik/hat3/adim-izi.webp');
        koy(iz, 52 + (i % 2) * 84, 102 + Math.floor(i / 2) * 82, 68, 68);
        olcuKart.append(iz);
      }
    }
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    const hedefPx = ayar.hedefBirim * BIRIM_PX;
    atolyeFon.hidden = !(ayar.tip === 'olcuTasi' && faz === 'kur');
    zipzip.hidden = !atolyeFon.hidden;
    kino.hidden = !atolyeFon.hidden;
    kopruKatman.replaceChildren();
    aracKatman.replaceChildren();
    olcuKartiniCiz();

    // 1. Köprü boşluğu rehber çizgisi (yalnız dere görünürken!)
    if (atolyeFon.hidden) {
      const hedefCizgi = document.createElement('div');
      hedefCizgi.className = 'kp-aralik';
      koy(hedefCizgi, GAP_X, GAP_Y + 42, hedefPx, 10);
      kopruKatman.append(hedefCizgi);
    }

    // 2a. ÖLÇME FAZI (Durak 2): Dere üstüne adım izi bas!
    if (faz === 'olc') {
      for (let i = 0; i < olculenIz; i++) {
        const iz = resim('/assets/matematik/hat3/adim-izi.webp');
        koy(iz, GAP_X + i * BIRIM_PX + 18, GAP_Y - 12, 68, 68);
        kopruKatman.append(iz);
      }
      const olcBtn = dokunDugme(
        '/assets/matematik/hat3/adim-izi.webp',
        tr('Adım iziyle ölç (+1)', 'Measure with pawprint (+1)'),
        () => {
          if (mesgul || olculenIz >= ayar.hedefBirim) return;
          olculenIz++;
          efektCal('tak', 1.15 + olculenIz * 0.04, 0.9);
          saySesi(olculenIz);
          if (olculenIz >= ayar.hedefBirim) {
            // Ölçü tamam -> atölyeye geç!
            sahneyiCiz();
            window.setTimeout(() => {
              if (durduruldu) return;
              faz = 'kur';
              efektCal('zil', 1.1, 0.85);
              sahneyiCiz();
            }, 650);
            return;
          }
          sahneyiCiz();
        },
        'vurgulu',
      );
      koy(olcBtn, 742, 814, 116, 116);
      aracKatman.append(olcBtn);
      sayacKap.replaceChildren(sayacPlaka(olculenIz, 196, 94, '/assets/matematik/hat3/adim-izi.webp'));
      deneBtn.disabled = true;
      return;
    }

    // 2b. KURMA FAZI: Uç uca eklenmiş tahtalar (dokunulunca son parça çıkar!)
    let curX = GAP_X;
    const baseY = GAP_Y;
    tahtalar.forEach((len, idx) => {
      const pw = len * BIRIM_PX;
      const btn = dokunDugme('/assets/matematik/hat3/tahta-plank.webp', tr('Tahtayı çıkar', 'Remove plank'), () => {
        if (mesgul) return;
        tahtalar.splice(idx, 1);
        efektCal('kay', 1.1, 0.8);
        sahneyiCiz();
      });
      koy(btn, curX, baseY, pw, 48);
      btn.querySelectorAll('img').forEach((im) => {
        im.style.objectFit = 'fill';
      });
      // Üstünde net birim sayısı madalyası
      const roz = document.createElement('div');
      roz.className = 'th-etiket';
      roz.append(rakamKutusu(len, 24));
      btn.append(roz);
      btn.disabled = mesgul;
      kopruKatman.append(btn);
      curX += pw;
    });

    // Alt rafta 1, 2, 3 boyluk tahta düğmeleri!
    const secenekler: Array<{ len: 1 | 2 | 3; w: number; x: number }> = [
      { len: 1, w: 108, x: 486 },
      { len: 2, w: 192, x: 658 },
      { len: 3, w: 268, x: 912 },
    ];
    for (const s of secenekler) {
      const btn = dokunDugme('/assets/matematik/hat3/tahta-plank.webp', tr(`${s.len} boyluk tahta`, `${s.len}-unit plank`), () => {
        if (mesgul || toplamBoy() + s.len > 9) return;
        tahtalar.push(s.len);
        efektCal('tak', 1.05 + s.len * 0.08, 0.9);
        const top = toplamBoy();
        if (top <= 7) saySesi(top);
        sahneyiCiz();
      });
      koy(btn, s.x, 844, s.w, 54);
      btn.querySelectorAll('img').forEach((im) => {
        im.style.objectFit = 'fill';
      });
      const roz = document.createElement('div');
      roz.className = 'th-etiket';
      roz.append(rakamKutusu(s.len, 26));
      btn.append(roz);
      btn.disabled = mesgul || toplamBoy() + s.len > 9;
      aracKatman.append(btn);
    }

    sayacKap.replaceChildren(sayacPlaka(toplamBoy(), 196, 94, '/assets/matematik/hat3/tahta-plank.webp'));
    deneBtn.disabled = mesgul || tahtalar.length === 0;
  }

  async function kopruyuDene() {
    if (mesgul || faz === 'olc') return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    sicrama.hidden = true;
    deneBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    // Atölyedeysek perdeyi kaldırıp köprüyü dereye indir!
    if (!atolyeFon.hidden) {
      atolyeFon.hidden = true;
      zipzip.hidden = false;
      kino.hidden = false;
      sahneyiCiz();
      await bekle(450);
    }

    const boy = toplamBoy();
    efektCal('kol', 1.1, 0.85);

    if (boy < ayar.hedefBirim) {
      // KISA KÖPRÜ KOMEDİSİ: Zıpzıp köprünün ucundan suya 'cup!' kayar!
      hataSayisi++;
      zipzip.style.left = px(GAP_X + boy * BIRIM_PX - 40);
      await bekle(850);
      if (durduruldu) return;
      zipzip.style.top = px(560);
      sicrama.hidden = false;
      koy(sicrama, GAP_X + boy * BIRIM_PX - 70, 504, 210, 174);
      esnekVur(sicrama, 1.2);
      efektCal('sicrama', 0.95, 1);
      efektCal('kikir', 1.05, 0.95);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'kopru_kisa',
        `Cup! Köprü kısa kaldı (${boy}), Zıpzıp dereye kaydı! Biraz daha tahta ekle!`,
        `Splash! Bridge was too short (${boy}) — Zıpzıp slid right in! Add more planks!`,
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(kok, `Dere aralığı tam ${ayar.hedefBirim} boyunda!`, `The stream gap is exactly ${ayar.hedefBirim} units long!`);
      }
      await bekle(1850);
      if (durduruldu) return;
      sicrama.hidden = true;
      zipzip.style.left = px(274);
      zipzip.style.top = px(396);
      await bekle(750);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    if (boy > ayar.hedefBirim) {
      // UZUN KÖPRÜ KOMEDİSİ: Taşan uç tahterevalli olur, piknik sepeti Kino'nun kucağına fırlar!
      hataSayisi++;
      zipzip.style.left = px(GAP_X + ayar.hedefBirim * BIRIM_PX + 20);
      await bekle(950);
      if (durduruldu) return;
      efektCal('yay', 0.9, 1);
      efektCal('kikir', 1.05, 0.95);
      await parabolUcur(kok, '/assets/matematik/hat2/sepet-2.webp', [GAP_X + boy * BIRIM_PX, 540], [1296, 444], {
        w: 112,
        h: 106,
        yay: 170,
        sureMs: 480,
        don: 360,
      });
      if (durduruldu) return;
      kino.src = '/assets/matematik/uctu/kino-sasir.webp';
      esnekVur(kino, 1.1);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'kopru_uzun',
        ayar.tip === 'birim'
          ? 'Hop! Her tahta 2 minik iz eder — 6 tahta çok uzun geldi, sepet fırladı! Yalnız 3 tahta kur!'
          : `Hop! Köprü çok uzun oldu (${boy}), taşan uç sepeti Kino’ya fırlattı! Bir tahtayı çıkar!`,
        ayar.tip === 'birim'
          ? 'Whoops! Each plank covers 2 tiny prints — 6 is way too long! Build 3 planks!'
          : `Whoops! Bridge was too long (${boy}) and launched the basket! Tap a plank to remove it!`,
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(kok, `Köprünün tam boyu ${ayar.hedefBirim} olmalı! Fazla tahtaya dokunup çıkar!`, `Bridge must be exactly ${ayar.hedefBirim} units! Tap extra planks to remove!`);
      }
      await bekle(1850);
      if (durduruldu) return;
      kino.src = '/assets/matematik/uctu/kino-hazir.webp';
      zipzip.style.left = px(274);
      await bekle(750);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // TAM BOY -> ZIPZIP KARŞI KIYIYA GÜVENLE KOŞAR!!
    zipzip.src = '/assets/matematik/uctu/zipzip-alkis.webp';
    zipzip.style.left = px(1068);
    efektCal('zil', 1.1, 0.95);
    await bekle(1250);
    if (durduruldu) return;

    kino.src = '/assets/matematik/uctu/kino-alkis.webp';
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    esnekVur(duru, 1);
    sesliSoyle('kopru_tam', 'Süper! Köprü tam oturdu, herkes karşı kıyıya geçti!', 'Super! The bridge fits perfectly — everyone crossed!');
    kutlamaSac(kok);
    await bekle(1550);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('kopru');
      sesliSoyle('son', 'Şahane! Şimdi ağaç eve Merdiven kuralım!', 'Awesome! Now let’s build the Ladder to the treehouse!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Merdiven',
          etiketEn: 'Ladder',
          git: () => git('merdiven'),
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
    tahtalar = ayar.basTahtalar ? [...ayar.basTahtalar] : [];
    olculenIz = 0;
    faz = ayar.tip === 'olcuTasi' ? 'olc' : 'kur';
    duru.hidden = true;
    sicrama.hidden = true;
    atolyeFon.hidden = true;
    zipzip.hidden = false;
    kino.hidden = false;
    zipzip.src = '/assets/matematik/uctu/zipzip-hazir.webp';
    kino.src = '/assets/matematik/uctu/kino-hazir.webp';
    zipzip.style.transition = 'none';
    zipzip.style.left = px(274);
    zipzip.style.top = px(396);
    void zipzip.offsetWidth;
    zipzip.style.transition = 'left 1.3s ease-in-out, top 0.55s ease';

    sahneyiCiz();
    sesliSoyle('kopru_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(760, 860, 0, -240, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
