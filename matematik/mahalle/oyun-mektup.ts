// 4.2 Mektup Ayırma (Hat 4 · Posta) — Sınıflama, iki özellik (renk × pul şekli) ve gizli kuralı bulma!
// 2. Rapor §7.2:
//  - Durak 1 (Renge göre): Şerit rengine göre Meydan (kırmızı), Park (mavi), Dere (yeşil) torbalarına ayır!
//  - Durak 2 (İki özellik): Şerit rengi × pul şekli (yıldız, kare, daire) eşleşen gözü seç!
//  - Durak 3 (Gizli kural — 2. Rapor birebir örneği!): Dolu torbadaki mektupların renkleri karışık ama hepsinin pulu YILDIZ!
//  - Yanlış torba -> posta borusu (`posta-boru.webp`) 'ptu!' diye geri tükürür, zarf Kino'nun yüzüne pul gibi yapışır!
import { buyukMu, oyunTamamla, tr, type EkranId } from './durum';
import {
  bekle,
  bitisCubugu,
  cerenYardimGoster,
  duraklariGoster,
  esnekVur,
  ipucuYoneticisi,
  koy,
  kutlamaSac,
  parabolUcur,
  resim,
  surukleBagla,
  type SurukleHedef,
} from './ortak-ui';
import { efektCal, sesliSoyle } from './ses';

type SeritRenk = 'kirmizi' | 'mavi' | 'yesil';
type PulSekil = 'yildiz' | 'kare' | 'daire';

interface Zarf {
  id: number;
  renk: SeritRenk;
  pul: PulSekil;
}

const RENK_HEX: Record<SeritRenk, string> = {
  kirmizi: '#ff635b',
  mavi: '#4dbbff',
  yesil: '#56d18f',
};

const RENK_AD: Record<SeritRenk, [string, string]> = {
  kirmizi: ['kırmızı', 'red'],
  mavi: ['mavi', 'blue'],
  yesil: ['yeşil', 'green'],
};

const PUL_AD: Record<PulSekil, [string, string]> = {
  yildiz: ['yıldız', 'star'],
  kare: ['kare', 'square'],
  daire: ['daire', 'circle'],
};

const PUL_SRC: Record<PulSekil, string> = {
  yildiz: '/assets/matematik/hat2/yama-yildiz.webp',
  kare: '/assets/matematik/hat2/yama-kare.webp',
  daire: '/assets/matematik/hat2/yama-daire.webp',
};

export function mektupAyirmaKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  let aktifDurak = 0; // 0: Renk, 1: İki Özellik (renk × pul), 2: Gizli Kural (hepsi yıldız pul!)
  let kuyruk: Zarf[] = [];
  let sonrakiId = 1;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Postane Tezgâhı (`posta-ofis-fon.webp`) + Posta Borusu (`posta-boru.webp`) + Kino!
  kok.append(resim('/assets/matematik/hat4/posta-ofis-fon.webp', 'fon-meydan'));

  const boru = resim('/assets/matematik/hat4/posta-boru.webp');
  koy(boru, 248, 132, 236, 220);
  boru.style.zIndex = '11';
  kok.append(boru);

  const kino = resim('/assets/matematik/uctu/kino-hazir.webp', 'canli-nefes');
  koy(kino, 188, 412, 184, 246);
  kino.style.zIndex = '12';
  const yuzZarf = resim('/assets/matematik/hat4/davetiye-kart.webp');
  koy(yuzZarf, 222, 466, 108, 86);
  yuzZarf.style.rotate = '-12deg';
  yuzZarf.style.zIndex = '16';
  yuzZarf.hidden = true;
  kok.append(kino, yuzZarf);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1368, 396, 174, 238);
  duru.hidden = true;
  duru.style.zIndex = '16';
  kok.append(duru);

  // Hedef torbalar / ızgara katmanı
  const hedefKatman = document.createElement('div');
  hedefKatman.className = 'katman';
  koy(hedefKatman, 0, 0, 1600, 960);
  hedefKatman.style.zIndex = '14';
  kok.append(hedefKatman);

  // Alt tepsi: Sıradaki mektup!
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 460, 796, 680, 146);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const zarfKatman = document.createElement('div');
  zarfKatman.className = 'katman';
  koy(zarfKatman, 0, 0, 1600, 960);
  zarfKatman.style.zIndex = '19';
  kok.append(zarfKatman);

  function zarfElemani(z: Zarf, w = 156, h = 116): HTMLElement {
    const kap = document.createElement('div');
    kap.className = 'mk-zarf';
    kap.style.width = `${w}px`;
    kap.style.height = `${h}px`;
    const im = resim('/assets/matematik/hat4/davetiye-kart.webp');
    koy(im, 0, 0, w, h);
    const serit = document.createElement('div');
    serit.className = 'mk-serit';
    serit.style.background = RENK_HEX[z.renk];
    koy(serit, 8, h - 24, w - 16, 16);
    const pul = resim(PUL_SRC[z.pul]);
    koy(pul, w - 50, 12, 38, 38);
    kap.append(im, serit, pul);
    return kap;
  }

  async function secimiDene(dogruMu: boolean) {
    if (mesgul || kuyruk.length === 0) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;

    if (!dogruMu) {
      // YANLIŞ TORBA KOMEDİSİ: Posta borusu 'ptu!' diye geri tükürür, zarf Kino'nun yüzüne yapışır!!
      hataSayisi++;
      efektCal('yay', 1.25, 1);
      efektCal('kikir', 1.05, 0.95);
      esnekVur(boru, 1.15);
      await parabolUcur(kok, '/assets/matematik/hat4/davetiye-kart.webp', [438, 212], [276, 500], {
        w: 108,
        h: 86,
        yay: 80,
        sureMs: 420,
        don: 360,
      });
      if (durduruldu) return;
      kino.src = '/assets/matematik/uctu/kino-sasir.webp';
      yuzZarf.hidden = false;
      esnekVur(yuzZarf, 1.15);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'mektup_ptu',
        'Ptu! Yanlış torba — boru zarfı Kino’nun yüzüne tükürdü! Şeridine ve puluna dikkat et!',
        'Ptooey! Wrong bag — the chute spat it onto Kino’s nose! Check stripe and stamp!',
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          aktifDurak === 2
            ? 'Gizli kural: İçerideki bütün mektupların pulu YILDIZ!'
            : 'Zarfın alt şerit rengini ve sağ üst pul şeklini torbayla eşleştir!',
          aktifDurak === 2
            ? 'Secret rule: every letter inside the bag has a STAR stamp!'
            : 'Match the stripe color and stamp shape with the bag!',
        );
      }
      await bekle(1750);
      if (durduruldu) return;
      yuzZarf.hidden = true;
      kino.src = '/assets/matematik/uctu/kino-hazir.webp';
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // DOĞRU TORBA -> ZARF HAVALANIP TORBAYA UÇAR!
    kuyruk.shift();
    efektCal('zil', 1.15, 0.9);
    if (kuyruk.length === 0) {
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      kutlamaSac(kok);
      sesliSoyle('mektup_tam', 'Süper! Bütün mektuplar tam doğru torbaya ayrıldı!', 'Super! Every single letter sorted into the right bag!');
      await bekle(1550);
      if (durduruldu) return;
      aktifDurak++;
      if (aktifDurak >= 3) {
        duraklariGoster(3, 3);
        oyunTamamla('mektup');
        sesliSoyle('son', 'Harika! Şimdi Kapı Numaraları’nı asalım!', 'Awesome! Now let’s hang the House Numbers!');
        bitisCubugu(
          kok,
          () => {
            aktifDurak = 0;
            durakBaslat();
          },
          {
            etiketTr: 'Kapı Numaraları',
            etiketEn: 'House Numbers',
            git: () => git('kapi'),
          },
        );
        mesgul = false;
        return;
      }
      mesgul = false;
      durakBaslat();
      return;
    }

    mesgul = false;
    sahneyiCiz();
  }

  function sahneyiCiz() {
    hedefKatman.replaceChildren();
    zarfKatman.replaceChildren();
    const siradaki = kuyruk[0];
    const surukleHedefler: SurukleHedef[] = [];

    if (aktifDurak === 0) {
      // DURAK 1: RENGE GÖRE TORBALAR (Küçük 2, Büyük 3!)
      const renkler: SeritRenk[] = buyuk ? ['kirmizi', 'mavi', 'yesil'] : ['kirmizi', 'mavi'];
      const aralik = renkler.length === 2 ? 360 : 284;
      const basX = 830 - ((renkler.length - 1) * aralik) / 2;
      renkler.forEach((r, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dokunulur';
        btn.setAttribute('aria-label', tr(`${RENK_AD[r][0]} posta torbası`, `${RENK_AD[r][1]} mailbag`));
        koy(btn, Math.round(basX + i * aralik - 118), 388, 236, 250);
        const bg = resim('/assets/matematik/hat4/posta-torba.webp', 'asil');
        koy(bg, 0, 0, 236, 250);
        const rozet = document.createElement('div');
        rozet.className = 'mk-torba-renk';
        rozet.style.background = RENK_HEX[r];
        koy(rozet, 78, 128, 80, 64);
        btn.append(bg, rozet);
        const sec = () => void secimiDene(siradaki?.renk === r);
        btn.addEventListener('click', sec);
        surukleHedefler.push({ el: btn, onBirak: sec });
        hedefKatman.append(btn);
      });
    } else if (aktifDurak === 1) {
      // DURAK 2: İKİ ÖZELLİK (RENK × PUL ŞEKLİ RAFI!)
      const renkler: SeritRenk[] = buyuk ? ['kirmizi', 'mavi'] : ['kirmizi', 'mavi'];
      const pullar: PulSekil[] = buyuk ? ['yildiz', 'kare', 'daire'] : ['yildiz', 'kare'];
      const aralikX = 248;
      const basX = 840 - ((pullar.length - 1) * aralikX) / 2;

      renkler.forEach((r, ri) => {
        pullar.forEach((p, pi) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mk-goz dokunulur';
          btn.setAttribute('aria-label', tr(`${RENK_AD[r][0]} ${PUL_AD[p][0]}`, `${RENK_AD[r][1]} ${PUL_AD[p][1]}`));
          koy(btn, Math.round(basX + pi * aralikX - 96), 252 + ri * 212, 192, 174);
          const ser = document.createElement('div');
          ser.className = 'mk-serit';
          ser.style.background = RENK_HEX[r];
          koy(ser, 16, 134, 160, 24);
          const pulImg = resim(PUL_SRC[p]);
          koy(pulImg, 54, 26, 84, 84);
          btn.append(pulImg, ser);
          const sec = () => void secimiDene(siradaki?.renk === r && siradaki?.pul === p);
          btn.addEventListener('click', sec);
          surukleHedefler.push({ el: btn, onBirak: sec });
          hedefKatman.append(btn);
        });
      });
    } else {
      // DURAK 3: GİZLİ KURAL! (Sol torbada 3 yıldız pullu örnek var -> Yıldızlılar sola, diğerleri sağa!)
      const ornekler: Zarf[] = [
        { id: 901, renk: 'kirmizi', pul: 'yildiz' },
        { id: 902, renk: 'mavi', pul: 'yildiz' },
        { id: 903, renk: 'yesil', pul: 'yildiz' },
      ];
      ornekler.forEach((oz, i) => {
        const el = zarfElemani(oz, 118, 86);
        koy(el, 452 + i * 124, 246, 118, 86);
        hedefKatman.append(el);
      });

      const solTorba = document.createElement('button');
      solTorba.type = 'button';
      solTorba.className = 'dokunulur vurgulu';
      solTorba.setAttribute('aria-label', tr('Yıldız pullu özel torba', 'Special star-stamp bag'));
      koy(solTorba, 514, 386, 250, 260);
      const sb1 = resim('/assets/matematik/hat4/posta-torba.webp', 'asil');
      koy(sb1, 0, 0, 250, 260);
      solTorba.append(sb1);
      const solSec = () => void secimiDene(siradaki?.pul === 'yildiz');
      solTorba.addEventListener('click', solSec);
      surukleHedefler.push({ el: solTorba, onBirak: solSec });

      const sagTorba = document.createElement('button');
      sagTorba.type = 'button';
      sagTorba.className = 'dokunulur';
      sagTorba.setAttribute('aria-label', tr('Diğer mektuplar torbası', 'Other letters bag'));
      koy(sagTorba, 926, 386, 250, 260);
      const sb2 = resim('/assets/matematik/hat4/posta-torba.webp', 'asil');
      koy(sb2, 0, 0, 250, 260);
      const xPul = resim(PUL_SRC.kare);
      koy(xPul, 88, 128, 72, 72);
      sagTorba.append(sb2, xPul);
      const sagSec = () => void secimiDene(siradaki?.pul !== 'yildiz');
      sagTorba.addEventListener('click', sagSec);
      surukleHedefler.push({ el: sagTorba, onBirak: sagSec });

      hedefKatman.append(solTorba, sagTorba);
    }

    // Alt tepside sıradaki zarf — hem dokun-tıkla hem doğrudan torbaya sürükle-bırak!
    if (siradaki) {
      const zEl = zarfElemani(siradaki, 168, 120);
      zEl.style.pointerEvents = 'auto';
      zEl.style.cursor = 'grab';
      koy(zEl, 716, 808, 168, 120);
      surukleBagla(kok, zEl, () => surukleHedefler, { kilitli: () => mesgul, genislet: 28 });
      zarfKatman.append(zEl);
    }
  }

  function durakBaslat() {
    duraklariGoster(3, aktifDurak);
    hataSayisi = 0;
    duru.hidden = true;
    yuzZarf.hidden = true;
    kino.src = '/assets/matematik/uctu/kino-hazir.webp';

    if (aktifDurak === 0) {
      kuyruk = buyuk
        ? [
            { id: sonrakiId++, renk: 'kirmizi', pul: 'yildiz' },
            { id: sonrakiId++, renk: 'mavi', pul: 'kare' },
            { id: sonrakiId++, renk: 'yesil', pul: 'daire' },
          ]
        : [
            { id: sonrakiId++, renk: 'kirmizi', pul: 'yildiz' },
            { id: sonrakiId++, renk: 'mavi', pul: 'kare' },
            { id: sonrakiId++, renk: 'kirmizi', pul: 'daire' },
          ];
      sesliSoyle('mektup_basla', 'Zarfların şerit rengine bakıp doğru mahalle torbasına at!', 'Sort each envelope into the mailbag matching its stripe color!');
    } else if (aktifDurak === 1) {
      kuyruk = [
        { id: sonrakiId++, renk: 'kirmizi', pul: 'yildiz' },
        { id: sonrakiId++, renk: 'mavi', pul: 'kare' },
        { id: sonrakiId++, renk: 'kirmizi', pul: buyuk ? 'daire' : 'kare' },
      ];
      sesliSoyle('mektup_basla', 'Şimdi iki özellik! Hem şerit rengi hem pul şekli aynı gözü seç!', 'Two clues now! Match BOTH stripe color AND stamp shape!');
    } else {
      kuyruk = [
        { id: sonrakiId++, renk: 'mavi', pul: 'yildiz' },
        { id: sonrakiId++, renk: 'kirmizi', pul: 'kare' },
        { id: sonrakiId++, renk: 'yesil', pul: 'yildiz' },
      ];
      sesliSoyle('mektup_basla', 'Gizli kuralı bul! Üstteki üç mektubun ortak özelliği ne? Uyanları sol torbaya at!', 'Find the secret rule! What do the three sample letters share? Sort the rest!');
    }

    sahneyiCiz();
    ipucu.kur(800, 840, -140, -240, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
