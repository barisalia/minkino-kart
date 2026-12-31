// 4.4 Paket Sepeti (Hat 4 · Posta: Büyük Şenlik'e Davet) — İki sayıyı toplama (yük + kat) ve hafifleyen sepet hesabı!
// 2. Rapor §7.4:
//  - Tek fizik kuralı: yükseklik = balon − yük! (2'lik paket 4. kata -> 2 + 4 = 6 balon!)
//  - Durak 1 (Tart): Paketi Hat 2 terazisinde çuvallarla tart ve etiketle!
//  - Durak 2 (Topla): Etiketli paketi sepete koy, yük + kat kadar balon takıp doğru kata çıkar!
//  - Durak 3 (İki teslimat — 2. Rapor birebir 6 yaş senaryosu!):
//      Sepette iki paket (yeşil Pamuk'a 2. kat, mavi Babaanne'ye 4. kat)!
//      Pamuk ilk paketi alınca hafifleyen sepet kendiliğinden fırlar (Büyük'te 5. kat küvetteki Bulut'la burun buruna -> 1 balon patlatıp 4. kata iner)!
import { balonResmi, buyukMu, kayitOku, oyunTamamla, tr, type BalonRengi, type EkranId } from './durum';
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
  olcekAl,
  parabolUcur,
  patlamaGoster,
  px,
  rakamKutusu,
  resim,
  sayacPlaka,
} from './ortak-ui';
import { efektCal, flutSesi, katCani, saySesi, sesliSoyle } from './ses';

interface PaketVeri {
  id: string;
  agirlik: number;
  hedefKat: number;
  komsu: 'pamuk' | 'babaanne';
  renkFiltre: string;
  teslimEdildi: boolean;
}

const KOMSU_BILGI: Record<number, { ad: string; src: string; ses: string }> = {
  2: { ad: 'Pamuk', src: '/assets/matematik/hat1/pamuk-pencere-flut.webp', ses: 'havalan_pamuk' },
  4: { ad: 'Babaanne', src: '/assets/matematik/hat1/babaanne-pencere-el.webp', ses: 'havalan_babaanne' },
  5: { ad: 'Bulut', src: '/assets/matematik/asansor2/bulut-komik.webp', ses: 'havalan_bulut' },
  8: { ad: 'Arda Öğretmen', src: '/assets/matematik/hat1/arda-pencere-horla.webp', ses: 'havalan_arda' },
};

export function paketSepetiKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const renkHavuzu: BalonRengi[] = kayit.akan.balonRenkleri.length ? kayit.akan.balonRenkleri : ['kirmizi', 'mavi'];

  let aktifDurak = 0; // 0: Tart, 1: Topla (tek paket), 2: İki teslimat!
  let tartiCuval = 0;
  let tartiHedef = buyuk ? 3 : 2;
  let takiliBalon = 0;
  let mevcutKat = 0;
  let paketler: PaketVeri[] = [];
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  const sahneKatman = document.createElement('div');
  sahneKatman.className = 'katman';
  koy(sahneKatman, 0, 0, 1600, 960);
  sahneKatman.style.zIndex = '10';
  kok.append(sahneKatman);

    function paketGorseli(p: PaketVeri, w: number, h: number): HTMLElement {
      const kap = document.createElement('div');
      kap.className = 'katman';
      kap.style.width = px(w);
      kap.style.height = px(h);
      const im = resim('/assets/matematik/paket-terazisi/paket.webp');
      koy(im, 0, 0, w, h);
      if (p.renkFiltre) im.style.filter = p.renkFiltre;
      const etiket = document.createElement('div');
      etiket.className = 'pk-etiket';
      const cap = Math.round(h * 0.62);
      koy(etiket, Math.round(w - cap - 4), Math.round((h - cap) / 2), cap, cap);
      etiket.append(rakamKutusu(p.agirlik, Math.round(cap * 0.62)));
      kap.append(im, etiket);
      return kap;
    }

  // ==================== DURAK 1: PAKETİ TERAZİDE TART ====================
  function tartSahnesiniKur() {
    sahneKatman.replaceChildren();
    tartiCuval = 0;
    tartiHedef = buyuk ? 3 : 2;

    sahneKatman.append(resim('/assets/matematik/hat2/park-yol-fon.webp', 'fon-meydan'));

    const mesnet = resim('/assets/matematik/uctu/mesnet.webp');
    koy(mesnet, 736, 566, 126, 136);
    mesnet.style.zIndex = '11';

    const kalasGrup = document.createElement('div');
    kalasGrup.className = 'katman';
    koy(kalasGrup, 330, 412, 940, 210);
    kalasGrup.style.transformOrigin = '50% 178px';
    kalasGrup.style.transition = 'rotate 0.5s cubic-bezier(0.22, 1.3, 0.36, 1)';
    kalasGrup.style.zIndex = '12';

    const kalas = resim('/assets/matematik/uctu/kalas.webp');
    koy(kalas, 20, 152, 900, 52);
    const paket = resim('/assets/matematik/paket-terazisi/paket.webp');
    koy(paket, 78, 66, 168, 92);
    const cuvalKap = document.createElement('div');
    cuvalKap.className = 'katman';
    koy(cuvalKap, 588, 22, 310, 140);
    kalasGrup.append(kalas, paket, cuvalKap);

    const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
    koy(tepsiBg, 460, 796, 680, 146);
    tepsiBg.style.objectFit = 'fill';
    tepsiBg.style.zIndex = '14';

    const sayacKap = document.createElement('div');
    sayacKap.className = 'katman';
    koy(sayacKap, 134, 804, 196, 94);
    sayacKap.style.zIndex = '16';

    const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
    koy(duru, 84, 414, 174, 236);
    duru.hidden = true;
    duru.style.zIndex = '16';

    sahneKatman.append(mesnet, kalasGrup, tepsiBg, sayacKap, duru);

    const guncelle = () => {
      const fark = tartiHedef - tartiCuval;
      kalasGrup.style.rotate = fark > 0 ? '-12deg' : fark < 0 ? '12deg' : '0deg';
      cuvalKap.replaceChildren();
      for (let i = 0; i < tartiCuval; i++) {
        const c = dokunDugme('/assets/matematik/hat2/cuval-1.webp', tr('Çuval çıkar (-1)', 'Remove sack (-1)'), () => {
          if (mesgul) return;
          tartiCuval--;
          efektCal('kay', 1.1, 0.8);
          guncelle();
        });
        koy(c, 16 + i * 74, 44, 78, 94);
        cuvalKap.append(c);
      }
      sayacKap.replaceChildren(sayacPlaka(tartiCuval, 196, 94, '/assets/matematik/hat2/cuval-1.webp'));
    };

    const ekleBtn = dokunDugme('/assets/matematik/hat2/cuval-1.webp', tr('Çuval ekle (+1)', 'Add sack (+1)'), () => {
      if (mesgul || tartiCuval >= 5) return;
      tartiCuval++;
      efektCal('tak', 1.15, 0.9);
      saySesi(tartiCuval);
      guncelle();
    }, 'vurgulu');
    koy(ekleBtn, 744, 814, 112, 116);
    ekleBtn.style.zIndex = '19';

    const onayBtn = dokunDugme('/assets/ortak/dugme/onay.webp', tr('Tartıyı kontrol et!', 'Check weight!'), async () => {
      if (mesgul) return;
      mesgul = true;
      if (tartiCuval !== tartiHedef) {
        hataSayisi++;
        efektCal('yay', 0.92, 1);
        duru.hidden = false;
        sesliSoyle(
          'paket_hata',
          tartiCuval < tartiHedef ? 'Paket daha ağır! Bir çuval daha koy!' : 'Çuvallar ağır bastı! Bir çuvala dokunup çıkar!',
          tartiCuval < tartiHedef ? 'Parcel is heavier! Add another sack!' : 'Too many sacks! Tap a sack to remove it!',
        );
        await bekle(1500);
        mesgul = false;
        return;
      }
      // Etiketi pakete yapıştır -> Durak 2'ye geç!
      efektCal('zil', 1.1, 0.95);
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      kutlamaSac(kok);
      sesliSoyle('paket_tam', `Tam dengede! Paket tam ${tartiHedef} ağırlığında — şimdi sepete koyalım!`, `Balanced! The parcel weighs ${tartiHedef} — onto the balloon basket!`);
      await bekle(1600);
      if (durduruldu) return;
      aktifDurak = 1;
      mesgul = false;
      durakBaslat();
    }, 'vurgulu');
    koy(onayBtn, 1296, 804, 124, 124);
    onayBtn.style.zIndex = '20';

    sahneKatman.append(ekleBtn, onayBtn);
    guncelle();
    sesliSoyle(
      'paket_basla',
      'Önce paketi tartalım! Terazi dengelenene kadar çuval koy!',
      'First let’s weigh the parcel! Add sacks until the scale balances!',
    );
  }

  // ==================== DURAK 2 & 3: APARTMANDA BALONLU PAKET SEPETİ ====================
  function apartmanSahnesiniKur() {
    sahneKatman.replaceChildren();
    takiliBalon = 0;
    mevcutKat = 0;

    if (aktifDurak === 1) {
      // Durak 2 (2. Rapor: 2'lik paket 4. kata -> 6 balon; Büyük: 3'lük paket 4. kata -> 7 balon!)
      paketler = [
        {
          id: 'p1',
          agirlik: buyuk ? 3 : 2,
          hedefKat: 4,
          komsu: 'babaanne',
          renkFiltre: '',
          teslimEdildi: false,
        },
      ];
    } else {
      // Durak 3 (2. Rapor 6 yaş birebir senaryosu!):
      // Küçük: yeşil (2) Pamuk 2. kat + mavi (1) Babaanne 4. kat -> 5 balonla 2. kata varır, yeşil inince otomatik 4. kata çıkar!
      // Büyük: yeşil (3) Pamuk 2. kat + mavi (1) Babaanne 4. kat -> 6 balonla 2. kata varır, yeşil inince 5. kat Bulut'a fırlar -> 1 balon patlatıp 4. kata iner!
      paketler = [
        {
          id: 'yesil',
          agirlik: buyuk ? 3 : 2,
          hedefKat: 2,
          komsu: 'pamuk',
          renkFiltre: 'hue-rotate(92deg) saturate(1.1)',
          teslimEdildi: false,
        },
        {
          id: 'mavi',
          agirlik: 1,
          hedefKat: 4,
          komsu: 'babaanne',
          renkFiltre: 'hue-rotate(196deg) saturate(1.15)',
          teslimEdildi: false,
        },
      ];
    }

    // Apartman arka planı + Çatı + Bahçe (Hat 1 Havalan'la birebir ortak!)
    const fon = resim('/assets/matematik/hat1/apartman-fon.webp');
    koy(fon, -240, 0, 2080, 960);
    const cati = resim('/assets/matematik/hat1/zengin/cati-susu.webp');
    koy(cati, 956, -86, 740, 176);
    cati.style.zIndex = '4';
    const bahce = resim('/assets/matematik/hat1/zengin/bahce-cicek.webp');
    koy(bahce, -44, 682, 1020, 232);
    bahce.style.zIndex = '3';
    sahneKatman.append(fon, cati, bahce);

    // 5 Kat pencereleri (y=678, 535, 392, 249, 106 -> kat 1..5!)
    const katY = (k: number) => 678 - (k - 1) * 143;
    const komsuImgs: Record<number, HTMLImageElement> = {};
    for (let k = 1; k <= 5; k++) {
      const y = katY(k);
      const roz = sayacPlaka(k, 86, 62);
      koy(roz, 1468, y - 31, 86, 62);
      roz.style.zIndex = '8';
      sahneKatman.append(roz);

      const bilgi = KOMSU_BILGI[k];
      if (bilgi) {
        const im = resim(bilgi.src);
        koy(im, 1252, y - 108, 176, 160);
        im.style.zIndex = '7';
        // Hedef komşular pencerede el sallayarak bekler, Bulut yalnız 5. kata çıkınca görünür!
        const hedefMi = paketler.some((p) => p.hedefKat === k);
        im.hidden = !hedefMi;
        komsuImgs[k] = im;
        sahneKatman.append(im);
      }
    }

    // Kino'nun Balonlu Paket Sepeti!
    const sepetGrup = document.createElement('div');
    sepetGrup.className = 'katman';
    koy(sepetGrup, 488, 528, 360, 320);
    sepetGrup.style.transition = 'top 0.95s cubic-bezier(0.22, 1.18, 0.36, 1)';
    sepetGrup.style.zIndex = '12';
    sahneKatman.append(sepetGrup);

    const buyukBalon = resim('/assets/matematik/ortak/balon-buyuk.webp');
    koy(buyukBalon, 66, -184, 224, 244);
    const sepetArka = resim('/assets/matematik/hat1/sepet-arka.webp');
    koy(sepetArka, 44, 114, 268, 184);
    const kino = resim('/assets/matematik/hat1/kino-sepet-dur.webp');
    koy(kino, 84, 58, 134, 182);
    const paketYuva = document.createElement('div');
    paketYuva.className = 'katman';
    koy(paketYuva, 180, 110, 130, 110);
    const sepetOn = resim('/assets/matematik/hat1/sepet-on.webp');
    koy(sepetOn, 44, 172, 268, 126);
    const balonKap = document.createElement('div');
    balonKap.className = 'katman';
    koy(balonKap, -24, -76, 410, 210);
    balonKap.style.zIndex = '15';
    sepetGrup.append(buyukBalon, sepetArka, kino, paketYuva, sepetOn, balonKap);

    const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
    koy(duru, 54, 276, 182, 244);
    duru.hidden = true;
    duru.style.zIndex = '16';
    sahneKatman.append(duru);

    // Sol kontroller: Balon ekle (+1), Kordon (Havalan!), ve Çizilmiş Sayaçlar (Yük + Balon)!
    const ekleBtn = dokunDugme(
      balonResmi(renkHavuzu[0]),
      tr('Balon ekle (+1)', 'Add balloon (+1)'),
      () => {
        if (mesgul || takiliBalon >= 9) return;
        takiliBalon++;
        efektCal('uc', 1.15, 0.85);
        if (takiliBalon <= 7) saySesi(takiliBalon);
        else katCani(takiliBalon);
        ciz();
      },
      'vurgulu',
    );
    koy(ekleBtn, 94, 574, 118, 148);
    ekleBtn.style.zIndex = '19';

    const ucurBtn = dokunDugme(
      '/assets/matematik/hat1/zengin/kordon-ip.webp',
      tr('Sepeti havalandır!', 'Lift the basket!'),
      () => void sepetiDene(),
      'hv-kordon vurgulu',
    );
    koy(ucurBtn, 242, 558, 108, 184);
    ucurBtn.style.zIndex = '19';

    const sayacKap = document.createElement('div');
    sayacKap.className = 'katman';
    koy(sayacKap, 88, 774, 200, 92);
    sayacKap.style.zIndex = '18';

    sahneKatman.append(ekleBtn, ucurBtn, sayacKap);

    const kalanYuk = () => paketler.filter((p) => !p.teslimEdildi).reduce((s, p) => s + p.agirlik, 0);

    function ciz() {
      paketYuva.replaceChildren();
      paketler
        .filter((p) => !p.teslimEdildi)
        .forEach((p, i) => {
          const el = paketGorseli(p, 98, 56);
          el.style.left = px(8);
          el.style.top = px(32 - i * 48);
          paketYuva.append(el);
        });

      balonKap.replaceChildren();
      for (let i = 0; i < takiliBalon; i++) {
        const renk = renkHavuzu[i % renkHavuzu.length];
        const b = dokunDugme(
          balonResmi(renk),
          tr('Balonu patlat (-1)', 'Pop balloon (-1)'),
          async () => {
            if (mesgul) return;
            const r = b.getBoundingClientRect();
            const sr = kok.getBoundingClientRect();
            takiliBalon--;
            await patlamaGoster(kok, (r.left + r.width / 2 - sr.left) / olcekAl(), (r.top + r.height / 2 - sr.top) / olcekAl(), 110);
            ciz();
            // Havadayken balon patlatılırsa sepet anında yeni yüksekliğine iner!
            if (mevcutKat > 0) void sepetiDene();
          },
          'balon-suz',
        );
        const sira = Math.floor(i / 5);
        const sutun = i % 5;
        koy(b, 20 + sutun * 72 + sira * 18, 76 - sira * 52, 72, 90);
        balonKap.append(b);
      }

      sayacKap.replaceChildren(sayacPlaka(takiliBalon, 200, 92, balonResmi(renkHavuzu[0])));
      ekleBtn.disabled = mesgul || takiliBalon >= 9;
      ucurBtn.disabled = mesgul;
    }

    async function sepetiDene() {
      if (mesgul) return;
      mesgul = true;
      ipucu.gizle();
      duru.hidden = true;
      if (komsuImgs[5]) komsuImgs[5].hidden = true;

      const yuk = kalanYuk();
      const hesapKat = Math.max(0, Math.min(5, takiliBalon - yuk));
      mevcutKat = hesapKat;

      sepetGrup.style.top = px(hesapKat <= 0 ? 528 : Math.max(56, katY(hesapKat) - 195));
      katCani(Math.max(1, hesapKat));
      await bekle(960);
      if (durduruldu) return;

      // Bu katta teslim edilecek paket var mı?
      const teslim = paketler.find((p) => !p.teslimEdildi && p.hedefKat === hesapKat);
      if (teslim) {
        teslim.teslimEdildi = true;
        kino.src = '/assets/matematik/hat1/kino-sepet-sevin.webp';
        efektCal('zil', 1.15, 0.95);
        await parabolUcur(kok, '/assets/matematik/paket-terazisi/paket.webp', [680, katY(hesapKat) - 40], [1310, katY(hesapKat) - 56], {
          w: 96,
          h: 54,
          yay: 90,
          sureMs: 420,
        });
        if (durduruldu) return;
        ciz();

        // Başka paket kaldı mı? (Durak 3: ilk paket inince sepet hafifler ve KENDİLİĞİNDEN YÜKSELİR!!)
        const kalan = paketler.find((p) => !p.teslimEdildi);
        if (kalan) {
          sesliSoyle(
            'paket_hafif',
            'İlk paket indi! Sepet hafifleyince kendiliğinden yukarı fırlıyor!',
            'First parcel delivered! Lighter basket shoots straight up!',
          );
          await bekle(750);
          if (durduruldu) return;
          kino.src = '/assets/matematik/hat1/kino-sepet-dur.webp';
          mesgul = false;
          void sepetiDene(); // Yeni hafif yükseklikte otomatik kontrol (Küçük: tam 4. kat! Büyük: 5. kat Bulut!)
          return;
        }

        // TÜM PAKETLER TESLİM EDİLDİ!!
        duru.src = '/assets/matematik/hat1/duru-sevin.webp';
        duru.hidden = false;
        kutlamaSac(kok);
        sesliSoyle('paket_tam', 'Süper hesap! Bütün paketler tam katına ulaştı!', 'Super math! Every parcel reached the exact floor!');
        await bekle(1650);
        if (durduruldu) return;

        aktifDurak++;
        if (aktifDurak >= 3) {
          duraklariGoster(3, 3);
          oyunTamamla('paket');
          sesliSoyle('son', 'Şahane! Şimdi bozuk Asansör’ü onaralım!', 'Awesome! Now let’s repair the broken Elevator!');
          bitisCubugu(
            kok,
            () => {
              aktifDurak = 0;
              durakBaslat();
            },
            {
              etiketTr: 'Asansör Tamiri',
              etiketEn: 'Elevator Repair',
              git: () => git('asansor'),
            },
          );
          mesgul = false;
          return;
        }
        mesgul = false;
        durakBaslat();
        return;
      }

      // YANLIŞ KAT KOMEDİSİ (Bulut küvette / Pamuk flüt / Zeminde kalkmadı)!
      hataSayisi++;
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      const sonrakiHedef = paketler.find((p) => !p.teslimEdildi)?.hedefKat ?? 4;

      if (hesapKat === 5 && komsuImgs[5]) {
        komsuImgs[5].hidden = false;
        esnekVur(komsuImgs[5], 1.15);
        efektCal('kikir', 1.05, 0.95);
        sesliSoyle(
          'havalan_bulut',
          'Hop! Beşinci katta küvetteki Bulut’la burun buruna geldik! Babaanne bir kat aşağıda — bir balon patlat!',
          'Whoops! Fifth floor — Bulut’s bubble bath! Grandma is one floor down — pop a balloon!',
        );
      } else if (hesapKat === 2) {
        flutSesi();
        sesliSoyle('havalan_pamuk', 'İkinci katta Pamuk flüt çalışıyor! Hedef daha yukarıda — biraz daha balon tak!', 'Second floor — Pamuk is playing flute! Add more balloons to climb higher!');
      } else if (hesapKat <= 0) {
        efektCal('yay', 0.85, 1);
        sesliSoyle(
          'paket_hata',
          `Sepet yerden kalkmadı! Yük ${yuk}, hedef ${sonrakiHedef}. kat — toplam ${yuk + sonrakiHedef} balon gerek!`,
          `Basket stayed on the ground! Load ${yuk} + floor ${sonrakiHedef} needs ${yuk + sonrakiHedef} balloons!`,
        );
      } else {
        efektCal('yay', 1.05, 0.9);
        sesliSoyle(
          hesapKat < sonrakiHedef ? 'havalan_yukari' : 'havalan_asagi',
          hesapKat < sonrakiHedef
            ? `${hesapKat}. kattayız, biraz daha yukarı! Balon ekle!`
            : `${hesapKat}. kattayız, biraz fazla çıktık! Sepetteki bir balona dokunup patlat!`,
          hesapKat < sonrakiHedef
            ? `Floor ${hesapKat} — go a little higher! Add balloons!`
            : `Floor ${hesapKat} — too high! Tap a balloon on the basket to pop it!`,
        );
      }

      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          `${yuk} ağırlığındaki paketi ${sonrakiHedef}. kata çıkarmak için ${yuk + sonrakiHedef} balon tak!`,
          `Height = balloons − load! To lift load ${yuk} to floor ${sonrakiHedef}, tie ${yuk + sonrakiHedef} balloons!`,
        );
      }
      mesgul = false;
      ciz();
    }

    ciz();
    sesliSoyle(
      'paket_basla',
      aktifDurak === 1
        ? `${paketler[0].agirlik} ağırlığındaki paketi 4. kata çıkar! Paketin ağırlığı ile katı kadar balon tak!`
        : 'Sepette iki paket var! Önce 2. kattaki Pamuk’a çık, paket inince ne olacak izle!',
      aktifDurak === 1
        ? `Lift the weight-${paketler[0].agirlik} parcel to floor 4! Add balloons for load + floor!`
        : 'Two parcels aboard! Reach Pamuk on floor 2 first and watch the basket lighten!',
    );
  }

  function durakBaslat() {
    duraklariGoster(3, aktifDurak);
    hataSayisi = 0;
    if (aktifDurak === 0) tartSahnesiniKur();
    else apartmanSahnesiniKur();
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
