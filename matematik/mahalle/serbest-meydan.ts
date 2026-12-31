// Serbest Meydan (2. Rapor Bölüm 8) — Görevsiz keşif ve fizik oyuncak köşesi!
//  - "Dede Hasan'ın kasketi 1 balonla uçar, sepet 2 ister, karpuz 3 ister, sandık 5 ister, dolmuş 10 balonla ancak teker ucunda yükselir."
//  - Sıfır görev, sıfır hata: çocuk eşyayı seçer, Balon Arabası kolunu çekip kaç balonla havalandığını kendi keşfeder!
import { balonResmi, kayitOku, tr, type BalonRengi, type EkranId } from './durum';
import {
  dokunDugme,
  duraklariGoster,
  esnekVur,
  koy,
  kutlamaSac,
  olcekAl,
  patlamaGoster,
  pufGoster,
  px,
  resim,
  sayacPlaka,
} from './ortak-ui';
import { efektCal, katCani, saySesi, sesliSoyle } from './ses';

interface OyuncakEsya {
  id: string;
  adTr: string;
  adEn: string;
  agirlik: number;
  src: string;
  w: number;
  h: number;
  ses: () => void;
}

const ESYALAR: OyuncakEsya[] = [
  { id: 'kasket', adTr: 'Kasket', adEn: 'Cap', agirlik: 1, src: '/assets/matematik/uctu/kasket.webp', w: 146, h: 98, ses: () => efektCal('kikir', 1.2, 0.9) },
  { id: 'sepet', adTr: 'Piknik Sepeti', adEn: 'Picnic Basket', agirlik: 2, src: '/assets/matematik/hat2/sepet-2.webp', w: 172, h: 162, ses: () => efektCal('yay', 1.15, 0.8) },
  { id: 'karpuz', adTr: 'Karpuz', adEn: 'Watermelon', agirlik: 3, src: '/assets/matematik/bagaj/karpuz.webp', w: 184, h: 148, ses: () => efektCal('sicrama', 1.05, 0.85) },
  { id: 'sandik', adTr: 'Sandık', adEn: 'Crate', agirlik: 5, src: '/assets/matematik/hat2/sandik-5.webp', w: 196, h: 192, ses: () => efektCal('tak', 0.85, 0.95) },
  { id: 'dolmus', adTr: 'Dolmuş', adEn: 'Minibus', agirlik: 10, src: '/assets/matematik/dolmus/govde.webp', w: 390, h: 206, ses: () => efektCal('zil', 1, 0.95) },
];

export function serbestMeydanKur(kok: HTMLElement, _git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  duraklariGoster(0, 0);
  const kayit = kayitOku();
  const renkHavuzu: BalonRengi[] = kayit.akan.balonRenkleri.length ? kayit.akan.balonRenkleri : ['kirmizi', 'mavi', 'yesil'];

  let seciliEsya = ESYALAR[0];
  let balonlar: BalonRengi[] = [];
  let uctuBildirildi = false;

  // 1. Tam ekran canlı Minkino Meydanı!
  kok.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

  // Sol: Hat 1 Balon Arabası + Çekilebilir Kol
  const ARABA_X = 64;
  const ARABA_Y = 314;
  const araba = resim('/assets/matematik/ortak/balon-arabasi.webp');
  koy(araba, ARABA_X, ARABA_Y, 420, 452);
  araba.style.zIndex = '10';
  kok.append(araba);

  const kolBtn = dokunDugme(
    '/assets/matematik/balon/kol-sap.webp',
    tr('Balon ekle', 'Add balloon'),
    () => balonEkle(),
    'bt-kol vurgulu',
  );
  koy(kolBtn, ARABA_X + 340, ARABA_Y + 118, 74, 150);
  kolBtn.style.zIndex = '12';
  kok.append(kolBtn);

  // Merkez-sağ: Eşya ve bağlı balonların yükseleceği serbest alan
  const sahneGrup = document.createElement('div');
  sahneGrup.className = 'katman';
  koy(sahneGrup, 640, 440, 480, 260);
  sahneGrup.style.transition = 'top 0.68s cubic-bezier(0.22, 1.25, 0.36, 1), rotate 0.68s ease';
  sahneGrup.style.zIndex = '14';
  kok.append(sahneGrup);

  const balonKap = document.createElement('div');
  balonKap.className = 'katman';
  koy(balonKap, 0, -240, 480, 260);
  balonKap.style.zIndex = '16';

  const esyaKap = document.createElement('div');
  esyaKap.className = 'katman';
  koy(esyaKap, 0, 0, 480, 260);
  sahneGrup.append(esyaKap, balonKap);

  // Çizilmiş sayaç plakası
  const sayacKap = document.createElement('div');
  sayacKap.className = 'katman';
  koy(sayacKap, 178, 804, 196, 94);
  sayacKap.style.zIndex = '15';
  kok.append(sayacKap);

  // Sağda izleyen Duru (her keşifte sevinir!)
  const duru = resim('/assets/matematik/hat1/duru-dur.webp', 'canli-nefes');
  koy(duru, 1348, 492, 184, 246);
  duru.style.zIndex = '12';
  kok.append(duru);

  // Alt ahşap oyuncak tepsisi (`kurdele-tepsi.webp`)
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 466, 796, 868, 150);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const tepsiKatman = document.createElement('div');
  tepsiKatman.className = 'katman';
  koy(tepsiKatman, 0, 0, 1600, 960);
  tepsiKatman.style.zIndex = '18';
  kok.append(tepsiKatman);

  function yukseklikGuncelle() {
    const n = balonlar.length;
    const w = seciliEsya.agirlik;
    const oran = Math.min(1, n / w);

    // Kasket/karpuz/sandık ağırlığına ulaşınca göğe yükselir; Dolmuş 10 balonda teker ucunda eğilip kalkar!
    let hedefTop = 648 - seciliEsya.h;
    let aci = 0;
    if (n >= w) {
      hedefTop = seciliEsya.id === 'dolmus' ? 404 : Math.max(176, hedefTop - 210 - (n - w) * 32);
      aci = seciliEsya.id === 'dolmus' ? -8 : -4;
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      if (!uctuBildirildi) {
        uctuBildirildi = true;
        seciliEsya.ses();
        kutlamaSac(kok);
      }
    } else {
      hedefTop = hedefTop - Math.round(oran * 24);
      aci = n > 0 ? -Math.round(oran * 3) : 0;
      duru.src = '/assets/matematik/hat1/duru-dur.webp';
      uctuBildirildi = false;
    }

    sahneGrup.style.top = px(hedefTop);
    sahneGrup.style.rotate = `${aci}deg`;
  }

  function ciz() {
    esyaKap.replaceChildren();
    const ox = Math.round((480 - seciliEsya.w) / 2);
    if (seciliEsya.id === 'dolmus') {
      // Gerçek Dolmuş takımı: iç kabin + gövde + havada sallanan iki tekerlek!
      const ic = resim('/assets/matematik/dolmus/ic.webp');
      koy(ic, ox, 0, seciliEsya.w, seciliEsya.h);
      const gov = resim('/assets/matematik/dolmus/govde.webp');
      koy(gov, ox, 0, seciliEsya.w, seciliEsya.h);
      const t0 = resim('/assets/matematik/dolmus/teker.webp');
      koy(t0, ox + 81, 134, 64, 64);
      const t1 = resim('/assets/matematik/dolmus/teker.webp');
      koy(t1, ox + 280, 134, 64, 64);
      esyaKap.append(ic, gov, t0, t1);
    } else {
      const im = resim(seciliEsya.src);
      koy(im, ox, 0, seciliEsya.w, seciliEsya.h);
      esyaKap.append(im);
    }

    balonKap.replaceChildren();
    balonlar.forEach((renk, i) => {
      const b = dokunDugme(
        balonResmi(renk),
        tr('Balonu patlat', 'Pop balloon'),
        async () => {
          const r = b.getBoundingClientRect();
          const sr = kok.getBoundingClientRect();
          balonlar.splice(i, 1);
          await patlamaGoster(kok, (r.left + r.width / 2 - sr.left) / olcekAl(), (r.top + r.height / 2 - sr.top) / olcekAl(), 116);
          ciz();
        },
        'balon-suz',
      );
      const sira = Math.floor(i / 5);
      const sutun = i % 5;
      const bx = 56 + sutun * 74 + sira * 16;
      const by = 128 - sira * 68;
      koy(b, bx, by, 74, 92);
      const ip = resim('/assets/matematik/balon/ip-0.webp');
      koy(ip, 23, 88, 28, 126);
      b.append(ip);
      balonKap.append(b);
    });

    sayacKap.replaceChildren(sayacPlaka(balonlar.length, 196, 94, balonResmi(renkHavuzu[0])));
    kolBtn.disabled = balonlar.length >= 10;

    tepsiKatman.replaceChildren();
    ESYALAR.forEach((esya, i) => {
      const btn = dokunDugme(
        esya.src,
        tr(esya.adTr, esya.adEn),
        () => {
          seciliEsya = esya;
          balonlar = [];
          uctuBildirildi = false;
          efektCal('tak', 1.15, 0.85);
          ciz();
          esnekVur(esyaKap, 0.9);
        },
        seciliEsya.id === esya.id ? 'vurgulu' : '',
      );
      koy(btn, 502 + i * 164, 814, 134, 114);
      tepsiKatman.append(btn);
    });

    yukseklikGuncelle();
  }

  function balonEkle() {
    if (balonlar.length >= 10) return;
    kolBtn.classList.add('cekildi');
    window.setTimeout(() => kolBtn.classList.remove('cekildi'), 175);
    efektCal('kol', 1.05, 0.9);
    esnekVur(araba, 0.9);
    pufGoster(kok, ARABA_X + 196, ARABA_Y - 12, 114);
    balonlar.push(renkHavuzu[balonlar.length % renkHavuzu.length]);
    if (balonlar.length <= 7) saySesi(balonlar.length);
    else katCani(balonlar.length);
    ciz();
  }

  ciz();
  sesliSoyle(
    'serbest_basla',
    'Serbest Meydan! Bir eşya seç, kaç balonla uçacağını kendin keşfet!',
    'Free Playground! Pick any object and discover how many balloons lift it!',
  );

  return () => {
    /* temizlenecek zamanlayıcı yok */
  };
}
