// Seferler (2. Rapor Bölüm 8) — Farklı hatlardan 3 oyunun kısa zinciri!
//  - Misafir Geldi: Dolmuş -> Babaanne'nin Tepsisi -> Limonata (inen kişi sayısı dilim ve bardak olur!)
//  - Balkon Konseri: Balon Tezgâhı -> Havalan! -> Dans (üretilen balon kata çıkar, sonra ipe dizilir!)
//  - Günlük zorunluluk ve ödül yoktur; dolmuş ne zaman gelinirse hazırdır.
import {
  SEFERLER,
  seferBaslat,
  seferBittiMi,
  seferDurumu,
  seferIptal,
  tr,
  type EkranId,
  type SeferId,
} from './durum';
import {
  bitisCubugu,
  duraklariGoster,
  esnekVur,
  koy,
  kutlamaSac,
  resim,
} from './ortak-ui';
import { efektCal, sesliSoyle } from './ses';

const OYUN_IKON: Record<string, string> = {
  dolmus: '/assets/matematik/dolmus/govde.webp',
  tepsi: '/assets/matematik/hat2/borek-tepsi.webp',
  limonata: '/assets/sef/tepsi/icecek/limon-surahi.webp',
  balon: '/assets/matematik/ortak/balon-arabasi.webp',
  havalan: '/assets/matematik/ortak/balon-buyuk.webp',
  dans: '/assets/matematik/hat1/mino-dans-zipla.webp',
  tahterevalli: '/assets/matematik/hat2/sandik-5.webp',
  yol: '/assets/matematik/hat2/tas-altigen.webp',
  cizmeler: '/assets/matematik/hat3/cizme-kirmizi.webp',
  sal: '/assets/matematik/hat3/tahta-sal.webp',
  kopru: '/assets/matematik/hat3/tahta-plank.webp',
  dal: '/assets/matematik/hat3/ok-sag.webp',
  deste: '/assets/matematik/hat4/deste-paket.webp',
  asansor: '/assets/matematik/asansor2/kabin-on.webp',
  gulumseyin: '/assets/matematik/hat1/kino-kamera.webp',
};

const SEFER_EV_SAHIBI: Record<SeferId, string> = {
  misafir: '/assets/matematik/uctu/babaanne-alkis.webp',
  konser: '/assets/matematik/uctu/zipzip-alkis.webp',
  paket: '/assets/matematik/hat1/duru-sevin.webp',
  yagmur: '/assets/matematik/uctu/kino-alkis.webp',
  fotograf: '/assets/matematik/uctu/lokum-alkis.webp',
};

export function seferlerKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  duraklariGoster(0, 0);

  // 1. Tam ekran güneşli Minkino Meydanı
  kok.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

  const aktif = seferDurumu();
  const kutlama = aktif !== null && seferBittiMi();

  if (kutlama && aktif) {
    // SEFER TAMAMLANDI KUTLAMASI!
    const tanim = SEFERLER.find((s) => s.id === aktif.id) || SEFERLER[0];
    const sahneDeck = resim('/assets/matematik/hat1/zengin/dans-sahne.webp');
    koy(sahneDeck, 276, 598, 1048, 208);
    sahneDeck.style.zIndex = '5';
    kok.append(sahneDeck);

    // 3 tamamlanan durak ikonu üstte yeşil onay madalyasıyla parlar!
    tanim.zincir.forEach((oid, i) => {
      const kart = document.createElement('div');
      kart.className = 'sf-rozet';
      koy(kart, 360 + i * 330, 174, 220, 184);
      kart.style.zIndex = '12';
      const im = resim(OYUN_IKON[oid]);
      koy(im, 34, 22, 152, 134);
      const tik = resim('/assets/ortak/dugme/isaret/onay.webp');
      koy(tik, 162, -16, 66, 66);
      kart.append(im, tik);
      kok.append(kart);

      if (i < 2) {
        const ok = resim('/assets/ortak/dugme/isaret/ileri.webp');
        koy(ok, 598 + i * 330, 232, 74, 74);
        ok.style.zIndex = '12';
        kok.append(ok);
      }
    });

    // Alkışlayan mahalle dostları
    const dostlar = [
      { src: '/assets/matematik/uctu/babaanne-alkis.webp', x: 460 },
      { src: '/assets/matematik/uctu/kino-alkis.webp', x: 640 },
      { src: '/assets/matematik/uctu/zipzip-alkis.webp', x: 820 },
      { src: '/assets/matematik/hat1/duru-sevin.webp', x: 1000 },
    ];
    dostlar.forEach((d, i) => {
      const im = resim(d.src, 'canli-nefes');
      koy(im, d.x, 490, 146, 204);
      im.style.zIndex = '14';
      im.style.animationDelay = `${(i * 0.16).toFixed(2)}s`;
      kok.append(im);
    });

    kutlamaSac(kok);
    efektCal('yasasin', 1, 0.9);
    sesliSoyle(
      'sefer_bitti',
      `Harika! ${tanim.adTr} seferinin üç durağını da tamamladın!`,
      `Awesome! You completed all three stops of ${tanim.adEn}!`,
    );

    const tekrarId = aktif.id;
    seferIptal();

    bitisCubugu(
      kok,
      () => {
        seferBaslat(tekrarId);
        git(tanim.zincir[0]);
      },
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

  // 2. SEFER SEÇİM PANOSU (2 büyük çizimli 3-duraklı rota kartı, sıfır yazı duvarı!)
  seferIptal();

  const bilet = resim('/assets/matematik/hat2/sefer-bilet.webp', 'canli-nefes');
  koy(bilet, 696, 62, 208, 112);
  bilet.style.zIndex = '10';
  kok.append(bilet);

  // Üstte 2, altta 3 ferah çizimli sefer kartı (5 seferin tamamı — 2. Rapor §8!)
  SEFERLER.forEach((sefer, idx) => {
    const ustSira = idx < 2;
    const kartW = ustSira ? 696 : 478;
    const kartH = 264;
    const kartX = ustSira ? 84 + idx * 736 : 56 + (idx - 2) * 504;
    const kartY = ustSira ? 214 : 548;

    const kart = document.createElement('button');
    kart.type = 'button';
    kart.className = 'sf-kart dokunulur vurgulu';
    kart.setAttribute('aria-label', tr(sefer.adTr, sefer.adEn));
    koy(kart, kartX, kartY, kartW, kartH);
    kart.style.zIndex = '14';

    const hostW = ustSira ? 114 : 84;
    const hostH = ustSira ? 168 : 132;
    const host = resim(SEFER_EV_SAHIBI[sefer.id], 'canli-nefes');
    koy(host, 16, Math.round((kartH - hostH) / 2), hostW, hostH);
    kart.append(host);

    const kutuW = ustSira ? 132 : 92;
    const kutuH = ustSira ? 138 : 102;
    const adimStep = ustSira ? 174 : 120;
    const basX = ustSira ? 148 : 112;
    const kutuY = Math.round((kartH - kutuH) / 2);

    sefer.zincir.forEach((oid, sIdx) => {
      const ix = basX + sIdx * adimStep;
      const kutu = document.createElement('div');
      kutu.className = 'sf-adim';
      koy(kutu, ix, kutuY, kutuW, kutuH);
      const im = resim(OYUN_IKON[oid]);
      koy(im, 10, 10, kutuW - 20, kutuH - 20);
      kutu.append(im);
      kart.append(kutu);

      if (sIdx < 2) {
        const okBoy = ustSira ? 34 : 24;
        const ok = resim('/assets/ortak/dugme/isaret/ileri.webp');
        koy(ok, ix + kutuW + 4, Math.round((kartH - okBoy) / 2), okBoy, okBoy);
        kart.append(ok);
      }
    });

    kart.addEventListener('click', () => {
      efektCal('zil', 1.15, 0.95);
      esnekVur(kart, 0.95);
      seferBaslat(sefer.id);
      git(sefer.zincir[0]);
    });

    kok.append(kart);
  });

  sesliSoyle(
    'sefer_sec',
    'Sefer zamanı! Bir üçlü yolculuk seç: Misafir Geldi mi, Balkon Konseri mi?',
    'Trip time! Pick a three-stop journey: Guests Arrived or Balcony Concert?',
  );

  return () => {
    /* temiz */
  };
}
