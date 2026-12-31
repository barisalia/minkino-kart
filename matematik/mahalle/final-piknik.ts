// Hat 2 Finali · Piknik Finali — Sofrada herkes, gökte uçurtma ve Hat 3'e bağlanan Kuzu uçuşu!
// 2. Rapor §5 sonu:
//  - "Sofrada herkes, tabaklarda dilimler, bardaklarda limonata, gökte uçurtma.
//     Rüzgâr çıkar; uçurtmanın ipi kuzunun balonuna dolanır ve kuzu derenin karşısına,
//     Duru'nun ağaç evinin üstündeki dala konar. Kuzu oradan görünür, kimse ağlamaz: 'Yarın gidip alırız.'"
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
import { efektCal, sesliSoyle } from './ses';

export function piknikFinaliKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  duraklariGoster(0, 0);
  const kayit = kayitOku();
  kayit.hat2FinalIzlendi = true;
  kayitYaz(kayit);

  const kuyrukRenkler: BalonRengi[] =
    kayit.akan.dansCekirdegi.length >= 2 ? kayit.akan.dansCekirdegi : ['kirmizi', 'mavi'];
  let durduruldu = false;

  // 1. Güneşli Park Fonu + Sağda Dere Kıyısı Ağacı (`agac.webp`)
  kok.append(resim('/assets/matematik/hat2/park-yol-fon.webp', 'fon-meydan'));

  const agac = resim('/assets/matematik/uctu/agac.webp');
  koy(agac, 1188, 36, 420, 560);
  agac.style.zIndex = '6';
  kok.append(agac);

  // 2. Gökyüzünde Çocuğun Simetrik Uçurtması + Hat 1 Dans Kuyruğu!
  const ucurtma = document.createElement('div');
  ucurtma.className = 'katman';
  koy(ucurtma, 520, 56, 224, 224);
  ucurtma.style.transition = 'left 2.2s ease-in-out, top 2.2s ease-in-out, rotate 1.2s ease';
  ucurtma.style.rotate = '-12deg';
  ucurtma.style.zIndex = '11';
  const uImg = resim('/assets/matematik/hat2/ucurtma-govde.webp');
  koy(uImg, 0, 0, 224, 224);
  const y1 = resim('/assets/matematik/hat2/yama-kare.webp');
  koy(y1, 68, 62, 34, 34);
  const y2 = resim('/assets/matematik/hat2/yama-kare.webp');
  koy(y2, 122, 62, 34, 34);
  const y3 = resim('/assets/matematik/hat2/yama-yildiz.webp');
  koy(y3, 72, 116, 32, 32);
  const y4 = resim('/assets/matematik/hat2/yama-yildiz.webp');
  koy(y4, 120, 116, 32, 32);
  ucurtma.append(uImg, y1, y2, y3, y4);
  for (let i = 0; i < 3; i++) {
    const f = resim(balonResmi(kuyrukRenkler[i % kuyrukRenkler.length]));
    koy(f, 94 + (i % 2 === 0 ? -12 : 12), 206 + i * 28, 26, 32);
    ucurtma.append(f);
  }
  kok.append(ucurtma);

  // 3. Piknik Sofrası: Babaanne'nin Böreği + Limonata Sürahisi + Dolu Bardaklar + Piknik Sepeti!
  const tepsi = dokunDugme('/assets/matematik/hat2/borek-tepsi.webp', tr('Börek', 'Pastry'), () => {
    efektCal('kikir', 1.1, 0.9);
    esnekVur(tepsi, 1.12);
  });
  koy(tepsi, 524, 624, 236, 136);
  tepsi.style.zIndex = '13';

  const surahi = dokunDugme('/assets/sef/tepsi/icecek/limon-surahi.webp', tr('Limonata', 'Lemonade'), () => {
    efektCal('sicrama', 1.15, 0.9);
    esnekVur(surahi, 1.12);
  });
  koy(surahi, 788, 608, 128, 128);
  surahi.style.zIndex = '13';

  const bardak1 = resim('/assets/sef/tepsi/icecek/limon-dolu.webp');
  koy(bardak1, 926, 654, 54, 74);
  bardak1.style.zIndex = '13';
  const bardak2 = resim('/assets/sef/tepsi/icecek/limon-dolu.webp');
  koy(bardak2, 984, 658, 54, 74);
  bardak2.style.zIndex = '13';

  const sepet = resim('/assets/matematik/hat2/sepet-2.webp');
  koy(sepet, 372, 620, 128, 122);
  sepet.style.zIndex = '12';
  kok.append(sepet, tepsi, surahi, bardak1, bardak2);

  // 4. Sofra Arkadaşları (dokunulunca el sallar/sevinir!)
  const arkadaslar = [
    { ad: 'Babaanne', src: '/assets/matematik/uctu/babaanne-alkis.webp', x: 158, y: 454, w: 146, h: 202 },
    { ad: 'Mino', src: '/assets/matematik/uctu/mino-alkis.webp', x: 308, y: 468, w: 138, h: 190 },
    { ad: 'Zıpzıp', src: '/assets/matematik/uctu/zipzip-alkis.webp', x: 456, y: 468, w: 138, h: 190 },
    { ad: 'Bulut', src: '/assets/matematik/uctu/bulut-alkis.webp', x: 646, y: 454, w: 142, h: 196 },
    { ad: 'Duru', src: '/assets/matematik/hat1/duru-sevin.webp', x: 1038, y: 462, w: 144, h: 194 },
  ];
  for (const a of arkadaslar) {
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
    btn.style.zIndex = '10';
    kok.append(btn);
  }

  // Lokum + Balonlu Oyuncak Kuzu (rüzgâr çıkınca kuzu nazikçe karşı kıyıdaki ağacın dalına uçar!)
  const lokum = resim('/assets/matematik/uctu/lokum-alkis.webp', 'canli-nefes');
  koy(lokum, 846, 464, 146, 196);
  lokum.style.zIndex = '11';
  kok.append(lokum);

  const kuzuGrup = document.createElement('div');
  kuzuGrup.className = 'katman';
  koy(kuzuGrup, 956, 520, 128, 210);
  kuzuGrup.style.transition = 'left 2.4s cubic-bezier(0.32, 0.08, 0.24, 1), top 2.4s cubic-bezier(0.22, 1.08, 0.36, 1)';
  kuzuGrup.style.zIndex = '15';
  const kuzuBalon = resim(balonResmi('kirmizi'));
  koy(kuzuBalon, 30, 0, 68, 86);
  const kuzuIp = resim('/assets/matematik/balon/ip-0.webp');
  koy(kuzuIp, 52, 82, 24, 54);
  const kuzuImg = resim('/assets/matematik/hat1/kuzu-dur.webp');
  koy(kuzuImg, 14, 118, 100, 114);
  kuzuGrup.append(kuzuBalon, kuzuIp, kuzuImg);
  kok.append(kuzuGrup);

  kutlamaSac(kok);
  sesliSoyle(
    'piknik_final',
    'Yaşasın! Börekler, buz gibi limonata ve uçurtmamız! Rüzgâr kuzuyu karşı dala uçurdu — yarın gidip alırız!',
    'Hooray! Warm pastry, fresh lemonade, and our kite! The wind carried the lamb to the branch across the stream — we’ll fetch it tomorrow!',
  );

  // Nazik final hikâye animasyonu: rüzgâr çıkar, uçurtma süzülür, kuzu ağacın dalına güvenle konar!
  void (async () => {
    await bekle(1200);
    if (durduruldu) return;
    efektCal('uc', 1.05, 0.85);
    ucurtma.style.left = px(920);
    ucurtma.style.top = px(28);
    ucurtma.style.rotate = '14deg';

    lokum.src = '/assets/matematik/hat1/lokum-zipla-yetis.webp';
    kuzuImg.src = '/assets/matematik/hat1/kuzu-uc-0.webp';
    kuzuGrup.style.left = px(1338);
    kuzuGrup.style.top = px(152);

    // Kanat çırpar gibi kuzu uçuş kareleri (160ms)
    for (let i = 0; i < 12; i++) {
      if (durduruldu) return;
      kuzuImg.src = i % 2 === 0 ? '/assets/matematik/hat1/kuzu-uc-0.webp' : '/assets/matematik/hat1/kuzu-uc-1.webp';
      await bekle(190);
    }
    if (durduruldu) return;
    kuzuImg.src = '/assets/matematik/hat1/kuzu-dur.webp';
    lokum.src = '/assets/matematik/uctu/lokum-alkis.webp';
    efektCal('yasasin', 1, 0.85);
  })();

  bitisCubugu(
    kok,
    () => piknikFinaliKur(kok, git),
    {
      etiketTr: 'Serbest Meydan!',
      etiketEn: 'Free Playground!',
      git: () => git('serbest'),
    },
  );

  return () => {
    durduruldu = true;
  };
}
