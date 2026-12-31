// Hat 1 Finali · Meydan Şenliği — Elit İnteraktif Kutlama Sürümü!
//  - Canlı Minkino Meydanı (`meydan-zengin.webp`) + ahşap sahne (`dans-sahne.webp`) + ritimle titreyen hoparlörler.
//  - Panoda çocuğun çektiği gerçek Hata Hatırası bozuk fotoğrafı!
//  - Her komşuya (Babaanne, Pamuk, Bulut, Duru, Lokum, Kuzu, Papyonlu Ördek) veya ipteki balonlara dokununca canlı tepki!
import {
  balonResmi,
  kayitOku,
  kayitYaz,
  tr,
  type BalonRengi,
  type EkranId,
} from './durum';
import {
  bekle,
  bitisCubugu,
  dokunDugme,
  duraklariGoster,
  esnekVur,
  koy,
  kutlamaSac,
  notaUcur,
  resim,
} from './ortak-ui';
import { dansSesi, efektCal, flutSesi, sesliSoyle } from './ses';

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

export function senlikFinaliKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  duraklariGoster(0, 0);
  const kayit = kayitOku();
  kayit.hat1FinalIzlendi = true;
  kayitYaz(kayit);

  const renkler = kayit.akan.balonRenkleri.length ? kayit.akan.balonRenkleri : (['kirmizi', 'mavi'] as BalonRengi[]);
  const cekirdek = kayit.akan.dansCekirdegi.length >= 2 ? kayit.akan.dansCekirdegi : (['kirmizi', 'mavi'] as BalonRengi[]);

  let durduruldu = false;

  // 1. Tam ekran canlı Minkino Meydanı + Ahşap Şenlik Sahnesi!
  kok.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

  const sahneDeck = resim('/assets/matematik/hat1/zengin/dans-sahne.webp');
  koy(sahneDeck, 276, 606, 1048, 208);
  sahneDeck.style.zIndex = '5';
  kok.append(sahneDeck);

  const ip = resim('/assets/matematik/hat1/dans-ipi.webp');
  koy(ip, 140, 72, 1320, 289);
  ip.style.zIndex = '6';
  kok.append(ip);

  // Ön ortada Mino & Zıpzıp çocuğun dansını oynar (ayakları ahşap sahneye tam basar!)
  const mino = resim(MINO_POZ[cekirdek[0]]);
  koy(mino, 604, 474, 206, 266);
  mino.style.zIndex = '14';
  const zipzip = resim(ZIPZIP_POZ[cekirdek[0]]);
  koy(zipzip, 796, 474, 206, 266);
  zipzip.style.zIndex = '14';
  kok.append(mino, zipzip);

  // İpteki balonlar dokunulabilir! Dokununca o adımı canlı oynatır!
  const kancaX = [209, 385, 568, 746, 929, 1107].map((x) => 140 + x);
  for (let i = 0; i < 6; i++) {
    const r = cekirdek[i % cekirdek.length];
    const b = dokunDugme(
      balonResmi(r),
      tr('Dans adımı', 'Dance move'),
      () => {
        mino.src = MINO_POZ[r];
        zipzip.src = ZIPZIP_POZ[r];
        esnekVur(mino, 0.9);
        esnekVur(zipzip, 0.9);
        esnekVur(b, 1.1);
        dansSesi(r);
        notaUcur(kok, kancaX[i], 210, -18 + Math.random() * 36);
      },
      'balon-suz',
    );
    koy(b, kancaX[i] - 42, 184, 84, 104);
    b.style.animationDelay = `${(i * 0.18).toFixed(2)}s`;
    b.style.zIndex = '10';
    kok.append(b);
  }

  // Sol: Balon Arabası
  const araba = resim('/assets/matematik/ortak/balon-arabasi.webp');
  koy(araba, 14, 464, 218, 234);
  araba.style.zIndex = '8';
  kok.append(araba);

  // Sağ: Hata Hatırası Mantar Panosu (`foto-pano.webp`)
  const panoKap = document.createElement('div');
  panoKap.className = 'katman';
  koy(panoKap, 1204, 336, 354, 248);
  panoKap.style.zIndex = '8';
  const panoBg = resim('/assets/matematik/hat1/foto-pano.webp');
  koy(panoBg, 0, 0, 354, 248);
  panoKap.append(panoBg);

  if (kayit.hataHatiralari.bozukFoto) {
    const bf = kayit.hataHatiralari.bozukFoto;
    const mini = document.createElement('div');
    mini.className = 'gl-mini-foto';
    koy(mini, 92, 62, 174, 122);
    mini.style.rotate = '-4deg';
    mini.style.background = '#fff0f6';
    const adlar = bf.kisiler && bf.kisiler.length === bf.dagilim.length ? bf.kisiler : ['bulut', 'lokum', 'mino'];
    const n = bf.dagilim.length || 1;
    const adim = 158 / n;
    bf.dagilim.forEach((d, idx) => {
      const fark = d - bf.hedef;
      const im = resim(
        adlar[idx] === 'bulut'
          ? '/assets/matematik/hat1/bulut-balon-tut.webp'
          : adlar[idx] === 'lokum'
            ? '/assets/matematik/uctu/lokum-hazir.webp'
            : '/assets/matematik/dolmus/mino-dur.webp',
      );
      koy(im, Math.round(idx * adim + (adim - 52) / 2 + 8), fark > 0 ? -44 : fark < 0 ? 80 : 20, 52, 68);
      mini.append(im);
    });
    panoKap.append(mini);
  } else {
    const mini = document.createElement('div');
    mini.className = 'gl-mini-foto';
    koy(mini, 92, 62, 174, 122);
    mini.style.rotate = '3deg';
    mini.style.background = '#f0fff6';
    ['/assets/matematik/uctu/bulut-alkis.webp', '/assets/matematik/uctu/lokum-alkis.webp', '/assets/matematik/uctu/mino-alkis.webp'].forEach((s, idx) => {
      const im = resim(s);
      koy(im, idx * 54 + 6, 22, 52, 68);
      mini.append(im);
    });
    panoKap.append(mini);
  }
  kok.append(panoKap);

  // Dokunulabilir komşular + Papyonlu Ördek + Kuzu (ayakları ahşap sahneye ve meydana tam basar!)
  const kalabalik: Array<{ ad: string; src: string; x: number; y: number; w: number; h: number; ses: () => void }> = [
    { ad: 'Babaanne', src: '/assets/matematik/uctu/babaanne-alkis.webp', x: 422, y: 518, w: 126, h: 174, ses: () => efektCal('kikir', 0.92, 0.9) },
    { ad: 'Pamuk', src: '/assets/matematik/uctu/pamuk-alkis.webp', x: 518, y: 528, w: 118, h: 164, ses: () => flutSesi() },
    { ad: 'Bulut', src: '/assets/matematik/uctu/bulut-alkis.webp', x: 966, y: 518, w: 126, h: 174, ses: () => efektCal('sicrama', 1.1, 0.85) },
    { ad: 'Duru', src: '/assets/matematik/hat1/duru-sevin.webp', x: 1064, y: 528, w: 116, h: 158, ses: () => efektCal('kikir', 1.1, 0.95) },
    { ad: 'Lokum', src: '/assets/matematik/uctu/lokum-alkis.webp', x: 1324, y: 552, w: 142, h: 194, ses: () => efektCal('yasasin', 1.05, 0.75) },
    { ad: 'Kuzu', src: '/assets/matematik/hat1/kuzu-dur.webp', x: 1464, y: 650, w: 98, h: 114, ses: () => efektCal('yay', 1.2, 0.85) },
    { ad: 'Ördek', src: '/assets/matematik/hat1/ordek-papyon.webp', x: 168, y: 660, w: 108, h: 108, ses: () => efektCal('yay', 1.4, 0.85) },
  ];
  for (const k of kalabalik) {
    const btn = dokunDugme(
      k.src,
      k.ad,
      () => {
        k.ses();
        esnekVur(btn, 1.1);
        notaUcur(kok, k.x + k.w / 2, k.y + 10, -24 + Math.random() * 48);
      },
      'canli-nefes',
    );
    koy(btn, k.x, k.y, k.w, k.h);
    btn.style.zIndex = '12';
    kok.append(btn);
  }

  kutlamaSac(kok, renkler.map((r) => balonResmi(r)));
  sesliSoyle(
    'final_senlik',
    `Meydan Şenliği başladı! ${kayit.akan.kisiSayisi} misafir, balonlar ve senin dansın!`,
    `The Square Festival is on! ${kayit.akan.kisiSayisi} guests, balloons, and your dance!`,
  );

  // Çocuğun dansını ritimle canlı oynat (hoparlörler titrer, notalar uçar!)
  void (async () => {
    for (let tur = 0; tur < 2; tur++) {
      for (let i = 0; i < 6; i++) {
        if (durduruldu) return;
        const r = cekirdek[i % cekirdek.length];
        mino.src = MINO_POZ[r];
        zipzip.src = ZIPZIP_POZ[r];
        esnekVur(mino, 0.85);
        esnekVur(zipzip, 0.85);
        sahneDeck.classList.remove('dn-sahne-titres');
        void sahneDeck.offsetWidth;
        sahneDeck.classList.add('dn-sahne-titres');
        notaUcur(kok, 290, 610, -20 + Math.random() * 40);
        notaUcur(kok, 1295, 610, -20 + Math.random() * 40);
        dansSesi(r);
        await bekle(460);
      }
    }
    if (durduruldu) return;
    efektCal('yasasin', 1, 0.9);
  })();

  bitisCubugu(
    kok,
    () => senlikFinaliKur(kok, git),
    {
      etiketTr: 'Mahalle Haritası',
      etiketEn: 'Neighborhood Map',
      git: () => git('harita'),
    },
  );

  return () => {
    durduruldu = true;
  };
}
