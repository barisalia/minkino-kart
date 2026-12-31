// 3.4 Merdiven (Hat 3 · Dere: Kuzuyu Getir) — Boyları sıralama, +1 basamak kurma ve ikişer büyüyen merdiven!
// 2. Rapor §6.4:
//  - Kütükler Köprü'den artan 1'lik parçalardır (`kutuk-blok.webp`).
//  - Durak 1 (Sırala): Karışık hazır sütunları iki sütuna dokunarak yer değiştirip küçükten büyüğe sırala! (Küçük: 1-3, Büyük: 1-5)
//  - Durak 2 (Eksik basamak): Boş yuvalara kütük dizerek (+1 / -1) eksik basamakları kur!
//  - Durak 3 (Ters): Küçük'te iniş merdiveni (3, 2, 1); Büyük'te Dede Hasan'ın ikişer büyüyen merdiveni (2, 4, 6, 8)!
//  - Fazla yüksek basamak -> Lokum burnunu kütük duvarına dayayıp kayar!
//  - Alçak basamak -> Lokum çukura düşer, yalnız kulak uçları görünür!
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
  px,
  rakamKutusu,
  resim,
} from './ortak-ui';
import { efektCal, saySesi, sesliSoyle } from './ses';

interface MerdivenDurak {
  tip: 'sirala' | 'kur';
  hedef: number[];
  baslangic: number[];
  sabit?: boolean[]; // kur modunda hangi sütunlar kilitli
  baslikTr: string;
  baslikEn: string;
}

const KUTUK_H = 52;
const ZEMIN_Y = 716;

export function merdivenKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  const duraklar: MerdivenDurak[] = buyuk
    ? [
        {
          tip: 'sirala',
          hedef: [1, 2, 3, 4, 5],
          baslangic: [3, 1, 5, 2, 4],
          baslikTr: 'Ağaç eve çıkmak için kütük sütunlarını küçükten büyüğe sırala! İki sütuna dokunup yer değiştir!',
          baslikEn: 'Order the log columns from shortest to tallest! Tap two columns to swap them!',
        },
        {
          tip: 'kur',
          hedef: [1, 2, 3, 4, 5],
          baslangic: [1, 0, 3, 0, 5],
          sabit: [true, false, true, false, true],
          baslikTr: 'İki basamak eksik kalmış! Boş yuvalara kütük ekleyip merdiveni tamamla!',
          baslikEn: 'Two steps are missing! Stack logs into the gaps to finish the stairs!',
        },
        {
          tip: 'kur',
          hedef: [2, 4, 6, 8], // 2. Rapor birebir örneği: Dede Hasan'ın ikişer büyüyen merdiveni!
          baslangic: [2, 4, 0, 8],
          sabit: [true, true, false, true],
          baslikTr: 'Dede Hasan’ın merdiveni ikişer büyür: 2, 4, ?, 8! Eksik basamağa kaç kütük gerek?',
          baslikEn: 'Grandpa’s stairs grow by twos: 2, 4, ?, 8! How many logs belong in the gap?',
        },
      ]
    : [
        {
          tip: 'sirala',
          hedef: [1, 2, 3],
          baslangic: [2, 3, 1],
          baslikTr: 'Ağaç eve merdiven kuralım! Sütunlara dokunup küçükten büyüğe sırala!',
          baslikEn: 'Let’s build stairs to the treehouse! Tap two columns to order shortest to tallest!',
        },
        {
          tip: 'kur',
          hedef: [1, 2, 3, 4],
          baslangic: [1, 2, 0, 4], // 2. Rapor birebir örneği: 2 ile 4 arasındaki yuva boş -> 3 kütük!
          sabit: [true, true, false, true],
          baslikTr: '2 ile 4’ün arasındaki basamak boş kalmış! Kütük dizip merdiveni tamamla!',
          baslikEn: 'The step between 2 and 4 is missing! Stack logs to complete the staircase!',
        },
        {
          tip: 'sirala',
          hedef: [3, 2, 1], // 2. Rapor: Küçük Durak 3 iniş merdiveni!
          baslangic: [1, 3, 2],
          baslikTr: 'Şimdi iniş merdiveni! Büyükten küçüğe sırala: 3, 2, 1!',
          baslikEn: 'Now going down! Order from tallest to shortest: 3, 2, 1!',
        },
      ];

  let aktifDurak = 0;
  let sutunlar: number[] = [];
  let seciliSutun: number | null = null;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Ağaç Ev Fonu (`agac-ev-fon.webp`) + Balkonda Kuzu bekler!
  kok.append(resim('/assets/matematik/hat3/agac-ev-fon.webp', 'fon-meydan'));

  const balkonKuzu = resim('/assets/matematik/hat1/kuzu-dur.webp', 'canli-nefes');
  koy(balkonKuzu, 1344, 240, 88, 102);
  balkonKuzu.style.zIndex = '8';
  kok.append(balkonKuzu);

  const merdivenKatman = document.createElement('div');
  merdivenKatman.className = 'katman';
  koy(merdivenKatman, 0, 0, 1600, 960);
  merdivenKatman.style.zIndex = '12';
  kok.append(merdivenKatman);

  // Tırmanan Lokum + Sağda Duru
  const lokum = resim('/assets/matematik/uctu/lokum-hazir.webp', 'canli-nefes');
  koy(lokum, 134, ZEMIN_Y - 178, 132, 178);
  lokum.style.transition = 'left 0.45s ease-in-out, top 0.45s ease-in-out';
  lokum.style.zIndex = '18';
  kok.append(lokum);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 44, 496, 152, 206);
  duru.hidden = true;
  duru.style.zIndex = '16';
  kok.append(duru);

  // Sağda tırmanış başlatma kordonu (`kordon-ip.webp`)
  const tirmanBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Lokum’u çıkar!', 'Climb the stairs!'),
    () => void tirmanisiDene(),
    'hv-kordon vurgulu',
  );
  koy(tirmanBtn, 1378, 742, 110, 184);
  tirmanBtn.style.zIndex = '22';
  kok.append(tirmanBtn);

  function sutunX(idx: number, n: number): number {
    const aralik = n >= 5 ? 168 : 206;
    const bas = 696 - ((n - 1) * aralik) / 2;
    return Math.round(bas + idx * aralik);
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    const n = sutunlar.length;
    merdivenKatman.replaceChildren();

    sutunlar.forEach((boy, idx) => {
      const cx = sutunX(idx, n);
      const kilitli = ayar.tip === 'kur' && Boolean(ayar.sabit?.[idx]);
      const yukseklik = Math.max(1, boy) * KUTUK_H;
      const grupH = Math.max(76, yukseklik);

      // Sütun gövdesi (kütükler en alttan yukarı tam zemine oturarak dizilir!)
      const grup = document.createElement('button');
      grup.type = 'button';
      grup.className = `md-sutun ${seciliSutun === idx ? 'secili' : ''} ${kilitli ? 'kilitli' : ''}`;
      grup.setAttribute(
        'aria-label',
        ayar.tip === 'sirala'
          ? tr(`${idx + 1}. sütun (${boy} kütük)`, `Column ${idx + 1} (${boy} logs)`)
          : tr(`${idx + 1}. basamağa kütük ekle (+1)`, `Add log to step ${idx + 1} (+1)`),
      );
      koy(grup, cx - 64, ZEMIN_Y - grupH, 128, grupH);
      grup.disabled = mesgul || kilitli;

      if (boy === 0) {
        const bos = document.createElement('div');
        bos.className = 'uc-yuva aktif';
        koy(bos, 8, grupH - 64, 112, 60);
        grup.append(bos);
      } else {
        for (let k = 0; k < boy; k++) {
          const log = resim('/assets/matematik/hat3/kutuk-blok.webp');
          koy(log, 2, grupH - (k + 1) * KUTUK_H, 124, KUTUK_H + 4);
          log.style.objectFit = 'fill';
          grup.append(log);
        }
      }

      // Sütunun hemen altında net sayı madalyası (çocuk yüksekliği sayıyla görür!)
      const altSayi = document.createElement('div');
      altSayi.className = 'md-sayi';
      altSayi.append(rakamKutusu(boy, 34));
      koy(altSayi, cx - 24, ZEMIN_Y + 18, 48, 44);
      merdivenKatman.append(altSayi);

      grup.addEventListener('click', () => {
        if (mesgul || kilitli) return;
        ipucu.gizle();
        if (ayar.tip === 'sirala') {
          if (seciliSutun === null) {
            seciliSutun = idx;
            efektCal('tak', 1.2, 0.8);
            sahneyiCiz();
          } else if (seciliSutun === idx) {
            seciliSutun = null;
            sahneyiCiz();
          } else {
            const tmp = sutunlar[seciliSutun];
            sutunlar[seciliSutun] = sutunlar[idx];
            sutunlar[idx] = tmp;
            seciliSutun = null;
            efektCal('zil', 1.08, 0.85);
            sahneyiCiz();
          }
        } else {
          // Kur modu: sütuna dokununca +1 kütük eklenir! (en fazla 9)
          if (sutunlar[idx] < 9) {
            sutunlar[idx]++;
            efektCal('tak', 1.08 + sutunlar[idx] * 0.04, 0.9);
            if (sutunlar[idx] <= 7) saySesi(sutunlar[idx]);
            sahneyiCiz();
          }
        }
      });

      merdivenKatman.append(grup);

      // Kur modunda düzenlenebilir sütun altında kütük çıkar (-) düğmesi!
      if (ayar.tip === 'kur' && !kilitli) {
        const arti = dokunDugme('/assets/ortak/dugme/arti.webp', tr('Kütük ekle (+1)', 'Add log (+1)'), () => {
          if (mesgul || sutunlar[idx] >= 9) return;
          sutunlar[idx]++;
          efektCal('tak', 1.15, 0.9);
          if (sutunlar[idx] <= 7) saySesi(sutunlar[idx]);
          sahneyiCiz();
        });
        koy(arti, cx + 10, ZEMIN_Y + 74, 58, 58);
        arti.disabled = mesgul || sutunlar[idx] >= 9;

        const eksi = dokunDugme('/assets/ortak/dugme/eksi.webp', tr('Kütük çıkar (-1)', 'Remove log (-1)'), () => {
          if (mesgul || sutunlar[idx] <= 0) return;
          sutunlar[idx]--;
          efektCal('kay', 1.1, 0.8);
          sahneyiCiz();
        });
        koy(eksi, cx - 68, ZEMIN_Y + 74, 58, 58);
        eksi.disabled = mesgul || sutunlar[idx] <= 0;

        merdivenKatman.append(eksi, arti);
      }
    });

    tirmanBtn.disabled = mesgul;
  }

  async function tirmanisiDene() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    tirmanBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    const n = sutunlar.length;
    efektCal('kol', 1.1, 0.85);

    // Lokum soldan sağa basamak basamak çıkar — ilk hatalı basamakta komik tepki verir!
    for (let i = 0; i < n; i++) {
      if (durduruldu) return;
      const cx = sutunX(i, n);
      const boy = sutunlar[i];
      const hedefBoy = ayar.hedef[i];

      if (boy !== hedefBoy) {
        hataSayisi++;
        if (boy > hedefBoy) {
          // FAZLA YÜKSEK BASAMAK: Lokum kütük duvarına burnunu dayar ve kayar!
          lokum.style.left = px(cx - 118);
          lokum.style.top = px(ZEMIN_Y - Math.max(1, i > 0 ? sutunlar[i - 1] : 0) * KUTUK_H - 168);
          await bekle(460);
          lokum.src = '/assets/matematik/uctu/lokum-kay-a.webp';
          esnekVur(lokum, 1.1);
          efektCal('yay', 0.85, 1);
          efektCal('kikir', 1.05, 0.95);
          duru.src = '/assets/matematik/hat1/duru-goster.webp';
          duru.hidden = false;
          sesliSoyle(
            'merdiven_hata',
            `Ayy! Bu basamak çok yüksek (${boy}), Lokum burnunu dayadı! ${boy - hedefBoy} kütük fazla!`,
            `Whoa! That step is too tall (${boy}) — Lokum bumped his nose! ${boy - hedefBoy} too many!`,
          );
        } else {
          // ALÇAK BASAMAK: Lokum çukura düşer, kulak uçları görünür!
          lokum.style.left = px(cx - 64);
          lokum.style.top = px(ZEMIN_Y - boy * KUTUK_H - 94);
          await bekle(460);
          lokum.src = '/assets/matematik/uctu/lokum-kay-a.webp';
          efektCal('yay', 1.15, 0.95);
          efektCal('kikir', 1.05, 0.95);
          duru.src = '/assets/matematik/hat1/duru-goster.webp';
          duru.hidden = false;
          sesliSoyle(
            'merdiven_hata',
            `Hop! Bu basamak çok alçak (${boy}), Lokum çukura düştü! Tam ${hedefBoy} kütük olmalı!`,
            `Whoops! That step is too low (${boy}) — Lokum dropped in! Make it ${hedefBoy}!`,
          );
        }

        if (hataSayisi >= 2) {
          cerenYardimGoster(kok, `Sıra şöyle olmalı: ${ayar.hedef.join(', ')}!`, `The stair heights should be: ${ayar.hedef.join(', ')}!`);
        }

        await bekle(1850);
        if (durduruldu) return;
        lokum.src = '/assets/matematik/uctu/lokum-hazir.webp';
        lokum.style.left = px(134);
        lokum.style.top = px(ZEMIN_Y - 178);
        await bekle(480);
        mesgul = false;
        sahneyiCiz();
        return;
      }

      // Basamak doğru -> Lokum zıplayarak üstüne çıkar!
      lokum.style.left = px(cx - 64);
      lokum.style.top = px(ZEMIN_Y - boy * KUTUK_H - 168);
      efektCal('sicrama', 1 + i * 0.08, 0.8);
      await bekle(440);
    }

    // TÜM BASAMAKLAR DOĞRU -> AĞAÇ EVE ÇIKTI!!
    lokum.src = '/assets/matematik/uctu/lokum-alkis.webp';
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    efektCal('zil', 1.1, 0.95);
    sesliSoyle('merdiven_tam', 'Yaşasın! Merdiven tam oldu, Lokum ağaç eve çıktı!', 'Hooray! Perfect staircase — Lokum climbed right up!');
    kutlamaSac(kok);
    await bekle(1600);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('merdiven');
      sesliSoyle('son', 'Harika! Şimdi dallardan kuzuya gidelim — Dal Yolu!', 'Awesome! Now let’s reach the lamb on Branch Path!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Dal Yolu',
          etiketEn: 'Branch Path',
          git: () => git('dal'),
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
    seciliSutun = null;
    sutunlar = [...ayar.baslangic];
    duru.hidden = true;
    lokum.src = '/assets/matematik/uctu/lokum-hazir.webp';
    lokum.style.transition = 'none';
    lokum.style.left = px(134);
    lokum.style.top = px(ZEMIN_Y - 178);
    void lokum.offsetWidth;
    lokum.style.transition = 'left 0.45s ease-in-out, top 0.45s ease-in-out';

    sahneyiCiz();
    sesliSoyle('merdiven_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(sutunX(1, sutunlar.length), 620, 120, 0, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
