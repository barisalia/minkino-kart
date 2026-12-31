// Hat 3 Finali · Dere Finali ("Kuzu Kurtuldu!")
// 2. Rapor §6 sonu:
//  - "Kuzu kurtulur; Lokum onu kurdeleyle bileğine bağlar.
//     Ağaç evin balkonundan mahalle görünür: düzgün yol, uçurtma, köprü."
import { kayitOku, kayitYaz, tr, type EkranId } from './durum';
import {
  bitisCubugu,
  dokunDugme,
  duraklariGoster,
  esnekVur,
  koy,
  kutlamaSac,
  notaUcur,
  resim,
} from './ortak-ui';
import { efektCal, sesliSoyle } from './ses';

export function dereFinaliKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  duraklariGoster(0, 0);
  const kayit = kayitOku();
  kayit.hat3FinalIzlendi = true;
  kayitYaz(kayit);

  // 1. Güneşli Ağaç Ev & Mahalle Manzarası (`agac-ev-fon.webp`)
  kok.append(resim('/assets/matematik/hat3/agac-ev-fon.webp', 'fon-meydan'));

  // Uzakta gökyüzünde Hat 2 uçurtması süzülür!
  const ucurtma = resim('/assets/matematik/hat2/ucurtma-govde.webp', 'canli-nefes');
  koy(ucurtma, 260, 72, 146, 146);
  ucurtma.style.rotate = '-14deg';
  ucurtma.style.zIndex = '8';
  kok.append(ucurtma);

  // Sol altta kurtarılan Kuzu + Hat 1 Kurdelesiyle güvenle Lokum'un bileğine bağlı!
  const lokum = dokunDugme(
    '/assets/matematik/uctu/lokum-alkis.webp',
    'Lokum',
    () => {
      efektCal('yasasin', 1.05, 0.85);
      esnekVur(lokum, 1.12);
      notaUcur(kok, 660, 480, 0);
    },
    'canli-nefes',
  );
  koy(lokum, 578, 536, 168, 224);
  lokum.style.zIndex = '14';

  const kurdele = resim('/assets/matematik/ortak/kurdele.webp');
  koy(kurdele, 726, 642, 76, 56);
  kurdele.style.zIndex = '16';

  const kuzu = dokunDugme(
    '/assets/matematik/hat1/kuzu-dur.webp',
    tr('Kuzu', 'Lamb'),
    () => {
      efektCal('yay', 1.25, 0.85);
      esnekVur(kuzu, 1.15);
    },
    'canli-nefes',
  );
  koy(kuzu, 782, 616, 126, 142);
  kuzu.style.zIndex = '15';
  kok.append(lokum, kurdele, kuzu);

  // Kutlayan tüm Hat 3 ekibi (ayakları sıcak zemine tam basar!)
  const ekip = [
    { ad: 'Kino', src: '/assets/matematik/uctu/kino-alkis.webp', x: 196, y: 544, w: 158, h: 214 },
    { ad: 'Zıpzıp', src: '/assets/matematik/uctu/zipzip-alkis.webp', x: 374, y: 550, w: 152, h: 206 },
    { ad: 'Mino', src: '/assets/matematik/uctu/mino-alkis.webp', x: 928, y: 550, w: 152, h: 206 },
    { ad: 'Duru', src: '/assets/matematik/hat1/duru-sevin.webp', x: 1102, y: 550, w: 154, h: 206 },
  ];
  for (const a of ekip) {
    const btn = dokunDugme(
      a.src,
      a.ad,
      () => {
        efektCal('kikir', 1.05, 0.9);
        esnekVur(btn, 1.1);
        notaUcur(kok, a.x + a.w / 2, a.y + 8, -20 + Math.random() * 40);
      },
      'canli-nefes',
    );
    koy(btn, a.x, a.y, a.w, a.h);
    btn.style.zIndex = '12';
    kok.append(btn);
  }

  kutlamaSac(kok);
  efektCal('yasasin', 1, 0.9);
  sesliSoyle(
    'final_dere',
    'Yaşasın! Kuzu kurtuldu, Lokum onu kurdeleyle bileğine bağladı! Mahalle köprüyle büyüdü!',
    'Hooray! The lamb is safe and tied with Lokum’s ribbon! The bridge now connects the whole neighborhood!',
  );

  bitisCubugu(
    kok,
    () => dereFinaliKur(kok, git),
    {
      etiketTr: 'Mahalle Haritası',
      etiketEn: 'Neighborhood Map',
      git: () => git('harita'),
    },
  );

  return () => {
    /* temiz */
  };
}
