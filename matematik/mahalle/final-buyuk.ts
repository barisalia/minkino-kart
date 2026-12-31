// Büyük Şenlik (4 Hattın Ortak Büyük Finali — 2. Rapor §7 sonu!)
//  - Meydan dört hattın bütün izlerini taşır:
//    Hat 1: Balonlar, çocuğun dansı ve Hata Hatırası fotoğrafı!
//    Hat 2: Gökte uçurtma, sofrada börek ve limonata!
//    Hat 3: Kurtarılan Kuzu kendi davetiyesiyle sahnenin kenarında!
//    Hat 4: Festival sandalyeleri, ön sırada papyonlu ördekler, çalışan asansör ve gün batımında son seferini yapan Dolmuş!
import { balonResmi, kayitOku, kayitYaz, tr, type BalonRengi, type EkranId } from './durum';
import {
  bekle,
  bitisCubugu,
  dokunDugme,
  duraklariGoster,
  esnekVur,
  koy,
  kutlamaSac,
  notaUcur,
  px,
  resim,
} from './ortak-ui';
import { dansSesi, efektCal, sesliSoyle } from './ses';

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

export function buyukSenlikKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  duraklariGoster(0, 0);
  const kayit = kayitOku();
  kayit.hat4FinalIzlendi = true;
  kayitYaz(kayit);

  const cekirdek: BalonRengi[] =
    kayit.akan.dansCekirdegi.length >= 2 ? kayit.akan.dansCekirdegi : ['kirmizi', 'mavi'];
  let durduruldu = false;

  // 1. Tam ekran canlı Minkino Meydanı (sıcak gün batımı şenliği!)
  kok.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

  // Hat 2 Uçurtması gökyüzünde süzülür!
  const ucurtma = resim('/assets/matematik/hat2/ucurtma-govde.webp', 'canli-nefes');
  koy(ucurtma, 1344, 18, 128, 128);
  ucurtma.style.rotate = '14deg';
  ucurtma.style.zIndex = '7';
  kok.append(ucurtma);

  // Hat 1 Dans İpi + Çocuğun Dans Balonları + Ahşap Sahne!
  const ip = resim('/assets/matematik/hat1/dans-ipi.webp');
  koy(ip, 140, 62, 1320, 276);
  ip.style.zIndex = '6';
  const sahneDeck = resim('/assets/matematik/hat1/zengin/dans-sahne.webp');
  koy(sahneDeck, 290, 560, 1020, 198);
  sahneDeck.style.zIndex = '8';
  kok.append(ip, sahneDeck);

  // Sahnede çocuğun dansını oynayan Mino & Zıpzıp + tüm mahalle dostları!
  const mino = resim(MINO_POZ[cekirdek[0]]);
  koy(mino, 616, 434, 184, 246);
  mino.style.zIndex = '14';
  const zipzip = resim(ZIPZIP_POZ[cekirdek[0]]);
  koy(zipzip, 796, 434, 184, 246);
  zipzip.style.zIndex = '14';
  kok.append(mino, zipzip);

  const kancaX = [209, 385, 568, 746, 929, 1107].map((x) => 140 + x);
  for (let i = 0; i < 6; i++) {
    const r = cekirdek[i % cekirdek.length];
    const b = resim(balonResmi(r), 'balon-suz');
    koy(b, kancaX[i] - 38, 174, 76, 94);
    b.style.zIndex = '9';
    kok.append(b);
  }

  // Ön sırada Hat 4 sandalyeleri + Papyonlu Ördekler + Davetiyeli Kuzu!
  for (let i = 0; i < 3; i++) {
    const s = resim('/assets/matematik/hat4/sandalye.webp');
    koy(s, 396 + i * 112, 668, 86, 104);
    s.style.zIndex = '16';
    kok.append(s);
    if (i < 2) {
      const ord = dokunDugme('/assets/matematik/hat1/ordek-papyon.webp', tr('Papyonlu Ördek', 'Bow-tie Duck'), () => {
        efektCal('yay', 1.35, 0.85);
        esnekVur(ord, 1.15);
      });
      koy(ord, 402 + i * 112, 620, 78, 78);
      ord.style.zIndex = '17';
      kok.append(ord);
    }
  }

  // Kuzu kendi davetiyesiyle sahnenin sağ kenarında!
  const kuzu = dokunDugme('/assets/matematik/hat1/kuzu-dur.webp', tr('Davetiyeli Kuzu', 'Lamb with Invitation'), () => {
    efektCal('yay', 1.2, 0.85);
    esnekVur(kuzu, 1.15);
  }, 'canli-nefes');
  koy(kuzu, 1196, 608, 114, 128);
  kuzu.style.zIndex = '17';
  const kuzuDavet = resim('/assets/matematik/hat4/davetiye-kart.webp');
  koy(kuzuDavet, 1152, 668, 66, 52);
  kuzuDavet.style.rotate = '-14deg';
  kuzuDavet.style.zIndex = '18';
  kok.append(kuzu, kuzuDavet);

  // Alkışlayan mahalle dostları (Babaanne, Bulut, Lokum, Duru)
  const ekip = [
    { ad: 'Babaanne', src: '/assets/matematik/uctu/babaanne-alkis.webp', x: 432, y: 472, w: 122, h: 170 },
    { ad: 'Bulut', src: '/assets/matematik/uctu/bulut-alkis.webp', x: 966, y: 472, w: 122, h: 170 },
    { ad: 'Lokum', src: '/assets/matematik/uctu/lokum-alkis.webp', x: 1084, y: 482, w: 118, h: 162 },
    { ad: 'Duru', src: '/assets/matematik/hat1/duru-sevin.webp', x: 1326, y: 504, w: 136, h: 184 },
  ];
  for (const a of ekip) {
    const btn = dokunDugme(a.src, a.ad, () => {
      efektCal('kikir', 1.05, 0.9);
      esnekVur(btn, 1.1);
      notaUcur(kok, a.x + a.w / 2, a.y + 8, -20 + Math.random() * 40);
    }, 'canli-nefes');
    koy(btn, a.x, a.y, a.w, a.h);
    btn.style.zIndex = '13';
    kok.append(btn);
  }

  // Son seferini yapan Dolmuş (sol ön meydana parkedip şenliği selamlar!)
  const dolmus = document.createElement('div');
  dolmus.className = 'katman';
  koy(dolmus, -380, 624, 304, 162);
  dolmus.style.transition = 'left 2.4s cubic-bezier(0.22, 1.05, 0.36, 1)';
  dolmus.style.zIndex = '19';
  const ic = resim('/assets/matematik/dolmus/ic.webp');
  koy(ic, 0, 0, 304, 152);
  const gov = resim('/assets/matematik/dolmus/govde.webp');
  koy(gov, 0, 0, 304, 152);
  const t0 = resim('/assets/matematik/dolmus/teker.webp');
  koy(t0, 62, 102, 52, 52);
  const t1 = resim('/assets/matematik/dolmus/teker.webp');
  koy(t1, 218, 102, 52, 52);
  dolmus.append(ic, gov, t0, t1);
  kok.append(dolmus);

  kutlamaSac(kok);
  sesliSoyle(
    'final_buyuk',
    'Büyük Şenlik başladı! Dört hattın tamamını başardın — balonlar, uçurtma, köprü, çalışan asansör ve senin dansın!',
    'The Grand Festival is here! You completed all four lines — balloons, kite, bridge, working elevator, and your dance!',
  );

  void (async () => {
    await bekle(250);
    if (durduruldu) return;
    dolmus.style.left = px(48);
    for (let i = 0; i < 8; i++) {
      if (durduruldu) return;
      const r = cekirdek[i % cekirdek.length];
      mino.src = MINO_POZ[r];
      zipzip.src = ZIPZIP_POZ[r];
      esnekVur(mino, 0.88);
      esnekVur(zipzip, 0.88);
      dansSesi(r);
      await bekle(460);
    }
    if (durduruldu) return;
    efektCal('yasasin', 1, 0.9);
  })();

  bitisCubugu(
    kok,
    () => buyukSenlikKur(kok, git),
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
