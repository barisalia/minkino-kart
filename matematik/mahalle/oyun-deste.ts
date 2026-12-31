// 4.1 Deste (Hat 4 · Posta: Büyük Şenlik'e Davet) — Onluk/beşlik deste, birlik, 2×5 tepsi ve makasla bozma!
// 2. Rapor §7.1:
//  - 2×5 tepsi (Küçük: 1×5 beşlik deste), Hat 1 Kurdelesi (`kurdele.webp`) yalnız DOLU tepsiyi bağlar!
//  - Durak 1 (Bağla ve gönder): Sipariş Büyük: 13 (1 deste + 3 tek), Küçük: 7 (1 beşlik + 2 tek)!
//  - Durak 2 (Kısıt): Torbaya en çok 6 parça sığar! Büyük: 24 = 2 deste + 4 tek (6 parça!); Küçük: 12 = 2 beşlik + 2 tek!
//  - Durak 3 (Ters — Makas!): Elde yalnız 1 deste var (10 veya 5), sipariş 8 (veya 3)! Makasla (`makas.webp`) kurdeleyi kesip boz!
//  - Fazla davetiye -> papyonlu ördekler kapar (finalde kalır!); eksik davetiye -> Mino çöp adamlı kart uzatır (`cop-adam-kart.webp`)!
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
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

interface DesteDurak {
  tip: 'bagla' | 'kisit' | 'makas';
  hedef: number;
  desteBoyu: 5 | 10;
  maxParca?: number;
  basDeste: number;
  basTek: number;
  baslikTr: string;
  baslikEn: string;
}

export function desteKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const desteBoyu: 5 | 10 = buyuk ? 10 : 5;

  const duraklar: DesteDurak[] = buyuk
    ? [
        {
          tip: 'bagla',
          hedef: 13, // 2. Rapor birebir örneği: 13 = 1 deste + 3 tek!
          desteBoyu: 10,
          basDeste: 0,
          basTek: 0,
          baslikTr: 'Büyük Şenlik için 13 davetiye gerek! Tepsiyi 10’a doldurup kurdeleyle bağla, 3 tek ekle!',
          baslikEn: 'We need 13 invitations! Fill the 10-tray, tie it with a ribbon, and add 3 single cards!',
        },
        {
          tip: 'kisit',
          hedef: 24, // 2. Rapor birebir örneği: 24 = 2 deste + 4 tek = tam 6 parça!
          desteBoyu: 10,
          maxParca: 6,
          basDeste: 0,
          basTek: 0,
          baslikTr: 'Sipariş 24 davetiye ama torbaya en çok 6 parça sığar! 2 deste ve 4 tek koy!',
          baslikEn: 'Order is 24, but only 6 items fit in the bag! Pack 2 ten-bundles and 4 single cards!',
        },
        {
          tip: 'makas',
          hedef: 8, // 2. Rapor birebir örneği: elde yalnız 1 deste (10) var, sipariş 8 -> makasla kes!
          desteBoyu: 10,
          basDeste: 1,
          basTek: 0,
          baslikTr: 'Elimizde yalnız 10’luk deste var ama sipariş 8! Makasla kurdeleyi kesip 8 tane gönder!',
          baslikEn: 'We only have a bundle of 10, but need 8! Snip the ribbon with scissors and pack 8!',
        },
      ]
    : [
        {
          tip: 'bagla',
          hedef: 7, // 1 beşlik deste + 2 tek!
          desteBoyu: 5,
          basDeste: 0,
          basTek: 0,
          baslikTr: '7 davetiye hazırla! 5’li tepsiyi doldurup kurdeleyle bağla, 2 tek ekle!',
          baslikEn: 'Prepare 7 invitations! Fill the 5-tray, tie with ribbon, and add 2 single cards!',
        },
        {
          tip: 'kisit',
          hedef: 12, // 2 beşlik deste + 2 tek = 4 parça!
          desteBoyu: 5,
          maxParca: 5,
          basDeste: 0,
          basTek: 0,
          baslikTr: 'Sipariş 12 davetiye! Torbaya iki 5’lik deste ve 2 tek kart koy!',
          baslikEn: 'Order is 12! Put two 5-bundles and 2 single cards into the bag!',
        },
        {
          tip: 'makas',
          hedef: 3, // Elde 1 beşlik deste var, sipariş 3 -> makasla kes!
          desteBoyu: 5,
          basDeste: 1,
          basTek: 0,
          baslikTr: 'Elimizde 5’lik deste var ama yalnız 3 davetiye gerek! Makasla kesip 3 tane koy!',
          baslikEn: 'We have a 5-bundle but only need 3! Snip with scissors and pack 3!',
        },
      ];

  let aktifDurak = 0;
  let tepsiKart = 0;
  let torbaDeste = 0;
  let torbaTek = 0;
  let eldeDeste = 0;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Minkino Postanesi Fonu (`posta-ofis-fon.webp`)
  kok.append(resim('/assets/matematik/hat4/posta-ofis-fon.webp', 'fon-meydan'));

  // Sol üstte Hedef Sipariş Plakası (pencere dışı mint duvarda!)
  const hedefKap = document.createElement('div');
  hedefKap.className = 'katman';
  koy(hedefKap, 286, 126, 224, 108);
  hedefKap.style.zIndex = '15';
  kok.append(hedefKap);

  // Merkez-Sol: 2×5 (veya 1×5) Tepsi Alanı!
  const tepsiKutu = document.createElement('div');
  tepsiKutu.className = 'ds-tepsi';
  koy(tepsiKutu, 344, 396, 520, 260);
  tepsiKutu.style.zIndex = '12';
  kok.append(tepsiKutu);

  // Sağ: Posta Torbası (`posta-torba.webp`) + İçindeki Desteler/Tekler!
  const torbaKap = document.createElement('div');
  torbaKap.className = 'katman';
  koy(torbaKap, 944, 336, 356, 360);
  torbaKap.style.zIndex = '12';
  const torbaImg = resim('/assets/matematik/hat4/posta-torba.webp');
  koy(torbaImg, 12, 40, 326, 316);
  const torbaIc = document.createElement('div');
  torbaIc.className = 'katman';
  koy(torbaIc, 0, 0, 356, 360);
  torbaIc.style.zIndex = '4';
  torbaKap.append(torbaImg, torbaIc);
  kok.append(torbaKap);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1348, 364, 178, 244);
  duru.hidden = true;
  duru.style.zIndex = '16';
  kok.append(duru);

  // Komedi Katmanı (Papyonlu ördekler veya Mino'nun çöp adam kartı!)
  const komediKatman = document.createElement('div');
  komediKatman.className = 'katman';
  koy(komediKatman, 0, 0, 1600, 960);
  komediKatman.style.zIndex = '25';
  komediKatman.hidden = true;
  kok.append(komediKatman);

  // Alt ahşap tepsi + Sayaç + Gönder kordonu
  const altTepsi = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(altTepsi, 356, 796, 888, 148);
  altTepsi.style.objectFit = 'fill';
  altTepsi.style.zIndex = '14';
  kok.append(altTepsi);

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

  const gonderBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Davetiyeleri yolla!', 'Send invitations!'),
    () => void yolla(),
    'hv-kordon vurgulu',
  );
  koy(gonderBtn, 1372, 742, 110, 184);
  gonderBtn.style.zIndex = '22';
  kok.append(gonderBtn);

  function toplamTorba(): number {
    return torbaDeste * desteBoyu + torbaTek;
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    hedefKap.replaceChildren(sayacPlaka(ayar.hedef, 224, 108, '/assets/matematik/hat4/davetiye-kart.webp'));

    // 1. 2×5 (veya 1×5) Tepsi gözleri!
    tepsiKutu.replaceChildren();
    tepsiKutu.hidden = ayar.tip === 'kisit';
    if (!tepsiKutu.hidden) {
      if (ayar.tip === 'makas' && eldeDeste > 0) {
        // Kesilmeye hazır bağlı deste tepsinin tam ortasında parlar!
        const hazirPaket = resim('/assets/matematik/hat4/deste-paket.webp', 'canli-nefes');
        koy(hazirPaket, 170, 56, 180, 148);
        const etiket = document.createElement('div');
        etiket.className = 'pk-etiket';
        koy(etiket, 316, 46, 56, 56);
        etiket.append(rakamKutusu(ayar.desteBoyu, 32));
        tepsiKutu.append(hazirPaket, etiket);
      } else {
        const gozSayi = ayar.desteBoyu;
        for (let i = 0; i < gozSayi; i++) {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const goz = document.createElement('div');
          goz.className = 'ds-goz';
          koy(goz, 22 + col * 96, gozSayi === 5 ? 74 : 24 + row * 112, 86, 98);
          if (i < tepsiKart) {
            const k = resim('/assets/matematik/hat4/davetiye-kart.webp');
            koy(k, 4, 14, 76, 68);
            goz.append(k);
          }
          tepsiKutu.append(goz);
        }
      }
    }

    // 2. Torbadaki desteler ve tekler (dokunulunca çıkarılabilir!)
    torbaIc.replaceChildren();
    for (let i = 0; i < torbaDeste; i++) {
      const db = dokunDugme('/assets/matematik/hat4/deste-paket.webp', tr('Desteyi çıkar', 'Remove bundle'), () => {
        if (mesgul) return;
        torbaDeste--;
        efektCal('kay', 1.1, 0.8);
        sahneyiCiz();
      });
      koy(db, 48 + i * 92, 6, 102, 88);
      db.disabled = mesgul;
      torbaIc.append(db);
    }
    for (let j = 0; j < torbaTek; j++) {
      const tb = dokunDugme('/assets/matematik/hat4/davetiye-kart.webp', tr('Tek kart çıkar (-1)', 'Remove card (-1)'), () => {
        if (mesgul) return;
        torbaTek--;
        efektCal('kay', 1.1, 0.8);
        sahneyiCiz();
      });
      koy(tb, 40 + (j % 5) * 56, 118 + Math.floor(j / 5) * 54, 62, 52);
      tb.disabled = mesgul;
      torbaIc.append(tb);
    }

    // 3. Alt tepsi araçları (durağa göre)
    aracKatman.replaceChildren();
    if (ayar.tip === 'bagla') {
      const kartaKoy = () => {
        if (mesgul || tepsiKart >= ayar.desteBoyu) return;
        tepsiKart++;
        efektCal('tak', 1.15, 0.9);
        if (tepsiKart <= 7) saySesi(tepsiKart);
        sahneyiCiz();
      };
      const kartBtn = dokunDugme(
        '/assets/matematik/hat4/davetiye-kart.webp',
        tr('Tepsiye kart koy (+1)', 'Add card to tray (+1)'),
        kartaKoy,
        tepsiKart < ayar.desteBoyu && torbaDeste === 0 ? 'vurgulu' : '',
      );
      koy(kartBtn, 466, 822, 118, 98);
      surukleBagla(kok, kartBtn, () => [{ el: tepsiKutu, onBirak: kartaKoy }], { kilitli: () => mesgul, genislet: 36 });

      const bagla = () => {
        if (mesgul) return;
        if (tepsiKart < ayar.desteBoyu) {
          // Eksik tepsiden kurdele kayar, kartlar saçılır!
          efektCal('yay', 0.92, 1);
          tepsiKart = 0;
          esnekVur(tepsiKutu, 1.1);
          sesliSoyle('deste_kaydi', `Tepsi dolmadan kurdele tutmaz! Tam ${ayar.desteBoyu} kart dizip bağla!`, `Ribbon slips unless the tray is full (${ayar.desteBoyu})!`);
          sahneyiCiz();
          return;
        }
        tepsiKart = 0;
        torbaDeste++;
        efektCal('zil', 1.15, 0.95);
        esnekVur(torbaKap, 1.1);
        sahneyiCiz();
      };
      const baglaBtn = dokunDugme(
        '/assets/matematik/ortak/kurdele.webp',
        tr('Kurdeleyle deste bağla!', 'Tie bundle with ribbon!'),
        bagla,
        tepsiKart === ayar.desteBoyu ? 'vurgulu' : '',
      );
      koy(baglaBtn, 690, 820, 124, 102);
      surukleBagla(kok, baglaBtn, () => [{ el: tepsiKutu, onBirak: bagla }], { kilitli: () => mesgul, genislet: 36 });

      const tekKoy = () => {
        if (mesgul || torbaTek >= 9) return;
        torbaTek++;
        efektCal('tak', 1.25, 0.9);
        saySesi(Math.min(7, torbaTek));
        sahneyiCiz();
      };
      const tekBtn = dokunDugme('/assets/matematik/hat4/davetiye-kart.webp', tr('Torbaya tek kart ekle (+1)', 'Add single card to bag (+1)'), tekKoy);
      koy(tekBtn, 954, 822, 118, 98);
      surukleBagla(kok, tekBtn, () => [{ el: torbaKap, onBirak: tekKoy }], { kilitli: () => mesgul, genislet: 36 });

      aracKatman.append(kartBtn, baglaBtn, tekBtn);
    } else if (ayar.tip === 'kisit') {
      const parca = torbaDeste + torbaTek;
      const maxP = ayar.maxParca || 6;

      const desteKoy = () => {
        if (mesgul || parca >= maxP) return;
        torbaDeste++;
        efektCal('zil', 1.05, 0.9);
        sahneyiCiz();
      };
      const desteEkle = dokunDugme('/assets/matematik/hat4/deste-paket.webp', tr(`Hazır deste ekle (+${ayar.desteBoyu})`, `Add bundle (+${ayar.desteBoyu})`), desteKoy, 'vurgulu');
      koy(desteEkle, 558, 816, 136, 110);
      desteEkle.disabled = mesgul || parca >= maxP;
      surukleBagla(kok, desteEkle, () => [{ el: torbaKap, onBirak: desteKoy }], { kilitli: () => mesgul || parca >= maxP, genislet: 36 });

      const tekEkleIs = () => {
        if (mesgul || parca >= maxP) return;
        torbaTek++;
        efektCal('tak', 1.2, 0.9);
        sahneyiCiz();
      };
      const tekEkle = dokunDugme('/assets/matematik/hat4/davetiye-kart.webp', tr('Tek kart ekle (+1)', 'Add single card (+1)'), tekEkleIs);
      koy(tekEkle, 856, 822, 122, 98);
      tekEkle.disabled = mesgul || parca >= maxP;
      surukleBagla(kok, tekEkle, () => [{ el: torbaKap, onBirak: tekEkleIs }], { kilitli: () => mesgul || parca >= maxP, genislet: 36 });

      aracKatman.append(desteEkle, tekEkle);
    } else {
      // Makas durağı: eldeki 10'luk desteyi makasla kes -> tek tek torbaya at!
      if (eldeDeste > 0) {
        const makasBtn = dokunDugme('/assets/matematik/hat4/makas.webp', tr('Makasla desteyi boz!', 'Snip bundle open with scissors!'), () => {
          if (mesgul) return;
          eldeDeste = 0;
          tepsiKart = ayar.desteBoyu;
          efektCal('tak', 1.4, 0.95);
          esnekVur(tepsiKutu, 1.12);
          sahneyiCiz();
        }, 'vurgulu');
        koy(makasBtn, 728, 814, 144, 112);
        aracKatman.append(makasBtn);
      } else {
        const tekAktar = dokunDugme('/assets/matematik/hat4/davetiye-kart.webp', tr('Torbaya tek kart koy (+1)', 'Move 1 card to bag'), () => {
          if (mesgul || tepsiKart <= 0) return;
          tepsiKart--;
          torbaTek++;
          efektCal('tak', 1.2, 0.9);
          if (torbaTek <= 7) saySesi(torbaTek);
          sahneyiCiz();
        }, tepsiKart > 0 ? 'vurgulu' : '');
        koy(tekAktar, 736, 820, 128, 102);
        tekAktar.disabled = mesgul || tepsiKart <= 0;
        aracKatman.append(tekAktar);
      }
    }

    sayacKap.replaceChildren(sayacPlaka(toplamTorba(), 196, 94, '/assets/matematik/hat4/deste-paket.webp'));
    gonderBtn.disabled = mesgul;
  }

  async function yolla() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    komediKatman.hidden = true;
    komediKatman.replaceChildren();
    gonderBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    const top = toplamTorba();

    if (top > ayar.hedef) {
      // FAZLA DAVETİYE -> PAPYONLU ÖRDEKLER KAPAR!!
      hataSayisi++;
      const k = kayitOku();
      k.hataHatiralari.papyonluOrdek = true;
      kayitYaz(k);
      efektCal('yay', 1.2, 0.95);
      efektCal('kikir', 1.05, 0.95);
      komediKatman.hidden = false;
      for (let i = 0; i < Math.min(3, top - ayar.hedef); i++) {
        const ord = resim('/assets/matematik/hat1/ordek-papyon.webp');
        koy(ord, 880 + i * 114, 520, 122, 122);
        esnekVur(ord, 1.15);
        komediKatman.append(ord);
      }
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'deste_fazla',
        `Hihihi! ${top - ayar.hedef} fazla davetiyeyi papyonlu ördekler kaptı! Fazla kartları çıkar!`,
        `Hehe! Bow-tie ducks snatched the ${top - ayar.hedef} extra invitations! Take the extras out!`,
      );
      await bekle(1850);
      if (durduruldu) return;
      komediKatman.hidden = true;
      mesgul = false;
      sahneyiCiz();
      return;
    }

    if (top < ayar.hedef) {
      // EKSİK DAVETİYE -> MİNO ÇÖP ADAMLI KART ÇİZİP UZATIR!!
      hataSayisi++;
      efektCal('yay', 0.92, 1);
      efektCal('kikir', 1.05, 0.95);
      komediKatman.hidden = false;
      const mino = resim('/assets/matematik/uctu/mino-hazir.webp');
      koy(mino, 560, 444, 184, 240);
      const kart = resim('/assets/matematik/hat4/cop-adam-kart.webp');
      koy(kart, 738, 464, 224, 178);
      esnekVur(kart, 1.15);
      komediKatman.append(mino, kart);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'deste_eksik',
        `Davetiye az kaldı (${top})! Mino hemen çöp adamlı kart çizdi — ${ayar.hedef} tane olsun!`,
        `Too few invitations (${top})! Mino hastily scribbled a stick-figure card — reach ${ayar.hedef}!`,
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(kok, `Hedef ${ayar.hedef} davetiye! Şu an torbada ${top} tane var!`, `Target is ${ayar.hedef}! Currently ${top} in the bag!`);
      }
      await bekle(1900);
      if (durduruldu) return;
      komediKatman.hidden = true;
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // TAM SİPARİŞ -> BAŞARI!!
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    efektCal('zil', 1.15, 0.95);
    sesliSoyle('deste_tam', `Tam ${ayar.hedef} davetiye! Harika desteledin!`, `Exactly ${ayar.hedef} invitations! Awesome bundling!`);
    kutlamaSac(kok);
    await bekle(1600);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('deste');
      sesliSoyle('son', 'Süper! Şimdi Mektup Ayırma zamanı!', 'Super! Now let’s sort the Mail!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Mektup Ayırma',
          etiketEn: 'Mail Sorting',
          git: () => git('mektup'),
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
    tepsiKart = 0;
    torbaDeste = 0;
    torbaTek = 0;
    eldeDeste = ayar.basDeste;
    duru.hidden = true;
    komediKatman.hidden = true;
    sahneyiCiz();
    sesliSoyle('deste_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(560, 860, 0, -240, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
