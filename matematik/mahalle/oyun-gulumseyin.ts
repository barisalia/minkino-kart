// 1.5 Gülümseyin, Çekiyorum! — Elit Sürüm (Fotoğraf kabini fonu, gerçek sürükle-bırak + tek dokunuş, Hata Hatırası!)
//  - Polaroid vizörün içinde şenlik fotoğraf kabini (`foto-kabin-fon.webp`) + her balonun ele inen görünür ipi.
//  - Havuzdan veya arkadaşlardan gerçek sürükle-bırak VEYA tek dokunuşla parabolik balon aktarımı!
//  - Çizilmiş sayı plakaları (`sayac-tabela.webp`), sıfır CSS yazı çubuğu!
//  - Eşit değilse komik kesik kadraj + mantar panoya uçarak asılan Polaroid Hata Hatırası (finalde korunur).
import {
  balonResmi,
  buyukMu,
  kayitOku,
  kayitYaz,
  oyunTamamla,
  tr,
  type BalonRengi,
  type EkranId,
} from './durum';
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
  ortaNokta,
  parabolUcur,
  resim,
  sayacPlaka,
} from './ortak-ui';
import { efektCal, notaCal, sesliSoyle } from './ses';

interface Arkadas {
  id: 'bulut' | 'lokum' | 'mino';
  ad: string;
  normalImg: string;
  sevinImg: string;
  balonlar: BalonRengi[];
}

interface FotoDurak {
  kisiler: Array<'bulut' | 'lokum' | 'mino'>;
  baslangic: number[];
  havuz: number;
  hedef: number;
  sesAnahtar: string;
  baslikTr: string;
  baslikEn: string;
}

const ARKADAS_TANIM: Record<'bulut' | 'lokum' | 'mino', { ad: string; normal: string; sevin: string }> = {
  bulut: {
    ad: 'Bulut',
    normal: '/assets/matematik/hat1/bulut-balon-tut.webp',
    sevin: '/assets/matematik/uctu/bulut-alkis.webp',
  },
  lokum: {
    ad: 'Lokum',
    normal: '/assets/matematik/uctu/lokum-hazir.webp',
    sevin: '/assets/matematik/uctu/lokum-alkis.webp',
  },
  mino: {
    ad: 'Mino',
    normal: '/assets/matematik/dolmus/mino-dur.webp',
    sevin: '/assets/matematik/uctu/mino-alkis.webp',
  },
};

export function gulumseyinKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const renkHavuzu: BalonRengi[] = kayit.akan.balonRenkleri.length ? kayit.akan.balonRenkleri : ['kirmizi', 'mavi'];

  const duraklar: FotoDurak[] = buyuk
    ? [
        {
          kisiler: ['bulut', 'lokum', 'mino'],
          baslangic: [0, 0, 0],
          havuz: 9,
          hedef: 3,
          sesAnahtar: 'foto_basla',
          baslikTr: 'Dokuz balonu üç arkadaşa eşit paylaştır, sonra fotoğrafı çek!',
          baslikEn: 'Share nine balloons equally among three friends, then snap!',
        },
        {
          kisiler: ['bulut', 'lokum', 'mino'],
          baslangic: [0, 0, 0],
          havuz: 12,
          hedef: 4,
          sesAnahtar: 'foto_basla',
          baslikTr: 'On iki balon var! Herkese dörder balon ver, fotoğrafa sığsınlar!',
          baslikEn: 'Twelve balloons! Give four to each friend so everyone fits!',
        },
        {
          kisiler: ['bulut', 'lokum', 'mino'],
          baslangic: [6, 2, 1],
          havuz: 0,
          hedef: 3,
          sesAnahtar: 'foto_aktar',
          baslikTr: 'Balonlar karışık! Çok olandan alıp az olana ver, herkes eşit olsun!',
          baslikEn: 'Mixed up! Move balloons from the friend with more to make everyone equal!',
        },
      ]
    : [
        {
          kisiler: ['lokum', 'mino'],
          baslangic: [0, 0],
          havuz: 4,
          hedef: 2,
          sesAnahtar: 'foto_basla',
          baslikTr: 'Dört balonu Lokum ile Mino’ya eşit paylaştır, sonra çek!',
          baslikEn: 'Share four balloons equally between Lokum and Mino, then snap!',
        },
        {
          kisiler: ['bulut', 'lokum', 'mino'],
          baslangic: [0, 0, 0],
          havuz: 6,
          hedef: 2,
          sesAnahtar: 'foto_basla',
          baslikTr: 'Altı balonu üç arkadaşa eşit paylaştır!',
          baslikEn: 'Share six balloons equally among three friends!',
        },
        {
          kisiler: ['lokum', 'mino'],
          baslangic: [3, 1],
          havuz: 0,
          hedef: 2,
          sesAnahtar: 'foto_aktar',
          baslikTr: 'Lokum’un balonları fazla! Birini Mino’ya aktar!',
          baslikEn: 'Lokum has too many! Pass a balloon to Mino!',
        },
      ];

  let aktifDurak = 0;
  let arkadaslar: Arkadas[] = [];
  let havuzBalonlari: BalonRengi[] = [];
  let seciliKaynak: number | 'havuz' | null = null;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  let panoFotoSayisi = 0;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Tam ekran canlı Minkino Meydanı
  kok.append(resim('/assets/matematik/hat1/zengin/meydan-zengin.webp', 'fon-meydan'));

  // Sol üstte Hata Hatırası mantar panosu (`foto-pano.webp`)
  const panoKap = document.createElement('div');
  panoKap.className = 'katman';
  koy(panoKap, 36, 98, 376, 264);
  panoKap.style.zIndex = '10';
  const panoImg = resim('/assets/matematik/hat1/foto-pano.webp');
  koy(panoImg, 0, 0, 376, 264);
  const panoFotolar = document.createElement('div');
  panoFotolar.className = 'katman';
  koy(panoFotolar, 24, 52, 328, 188);
  panoKap.append(panoImg, panoFotolar);
  kok.append(panoKap);

  // Sol altta fotoğrafçı Kino + Deklanşör düğmesi
  const kinoKamera = resim('/assets/matematik/hat1/kino-kamera.webp', 'canli-nefes');
  koy(kinoKamera, 54, 470, 290, 326);
  kinoKamera.style.zIndex = '12';
  kok.append(kinoKamera);

  const cekBtn = dokunDugme(
    '/assets/ortak/dugme/kamera.webp',
    tr('Fotoğrafı çek!', 'Take the photo!'),
    () => void fotografCek(),
  );
  koy(cekBtn, 138, 796, 122, 122);
  cekBtn.style.zIndex = '20';
  kok.append(cekBtn);

  // Merkez-sağ Polaroid Vizör Çerçevesi + İçinde Şenlik Fotoğraf Kabini (`foto-kabin-fon.webp`)!
  const CERCEVE_X = 466;
  const CERCEVE_Y = 114;
  const CERCEVE_W = 980;
  const CERCEVE_H = 551;

  const vizor = document.createElement('div');
  vizor.className = 'katman';
  koy(vizor, CERCEVE_X + 98, CERCEVE_Y + 38, 784, 444);
  vizor.style.overflow = 'hidden';
  vizor.style.zIndex = '11';
  kok.append(vizor);

  // Vizör içi fotoğraf kabini perdesi (sürekli tam oturan arka katman, altta sıfır boşluk!)
  const kabinFon = resim('/assets/matematik/hat1/zengin/foto-kabin-fon.webp');
  koy(kabinFon, 0, 0, 784, 444);
  kabinFon.style.objectFit = 'fill';

  const vizorIcerik = document.createElement('div');
  vizorIcerik.className = 'katman';
  koy(vizorIcerik, 4, 4, 776, 424);
  vizor.append(kabinFon, vizorIcerik);

  const cerceveImg = resim('/assets/matematik/hat1/kamera-cerceve.webp');
  koy(cerceveImg, CERCEVE_X, CERCEVE_Y, CERCEVE_W, CERCEVE_H);
  cerceveImg.style.zIndex = '15';
  kok.append(cerceveImg);

  // Alt havuz (dağıtılacak balonlar — SIFIR CSS yazı ipucu!)
  const havuzKap = document.createElement('div');
  havuzKap.className = 'katman';
  koy(havuzKap, 466, 706, 980, 210);
  havuzKap.style.zIndex = '18';
  kok.append(havuzKap);

  // Duru komedi tepki slotu
  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1388, 594, 186, 248);
  duru.hidden = true;
  duru.style.zIndex = '22';
  kok.append(duru);

  const flas = document.createElement('div');
  flas.className = 'gl-flas';
  kok.append(flas);

  let arkadasKartlari: HTMLElement[] = [];

  function arkadasTop(fark: number, komediAn: boolean): number {
    if (!komediAn) return Math.max(24, Math.min(234, 130 - fark * 26));
    if (fark > 0) return -168 - Math.min(2, fark - 1) * 26;
    if (fark < 0) return 316 + Math.min(2, -fark - 1) * 14;
    return 130;
  }

  /** Verilen sahne X koordinatına düşen arkadaş indeksini bulur (sürükle-bırak için) */
  function hedefArkadasBul(clientX: number, clientY: number): number {
    const sr = vizor.getBoundingClientRect();
    if (clientY < sr.top - 70 || clientY > sr.bottom + 80) return -1;
    if (clientX < sr.left - 40 || clientX > sr.right + 40) return -1;
    const oran = Math.max(0, Math.min(0.999, (clientX - sr.left) / sr.width));
    return Math.floor(oran * arkadaslar.length);
  }

  function sahneyiCiz(komediAn = false, mutlu = false) {
    vizorIcerik.replaceChildren();
    arkadasKartlari = [];
    const ayar = duraklar[aktifDurak];
    const n = arkadaslar.length;
    const sutunGen = 776 / n;

    arkadaslar.forEach((ark, idx) => {
      const cx = sutunGen * (idx + 0.5);
      const fark = ark.balonlar.length - ayar.hedef;
      const topY = arkadasTop(fark, komediAn);

      const kart = document.createElement('div');
      kart.className = 'katman gl-arkadas';
      koy(kart, cx - 108, topY, 216, 266);

      // Balon demeti + görünür ipler (her balon arkadaşın patisine iner!)
      const bSayi = ark.balonlar.length;
      ark.balonlar.forEach((renk, bi) => {
        const yayX = (bi - (bSayi - 1) / 2) * (bSayi > 4 ? 26 : 36);
        const yayY = -62 - Math.floor(bi / 3) * 26 + Math.abs(bi - (bSayi - 1) / 2) * 5;
        const ip = resim('/assets/matematik/balon/ip-0.webp');
        koy(ip, 94 + yayX * 0.72, yayY + 56, 24, 96);
        kart.append(ip);
        const bImg = resim(balonResmi(renk), 'balon-suz');
        koy(bImg, 78 + yayX, yayY, 58, 72);
        bImg.style.animationDelay = `${((idx + bi) * 0.16).toFixed(2)}s`;
        kart.append(bImg);
      });

      const seciliMi = seciliKaynak === idx;
      const hedefMi = seciliKaynak !== null && seciliKaynak !== idx;
      const btn = dokunDugme(
        mutlu ? ark.sevinImg : ark.normalImg,
        `${ark.ad} (${bSayi})`,
        undefined,
        seciliMi || hedefMi ? 'vurgulu' : '',
      );
      koy(btn, 14, 18, 188, 244);

      // Arkadaştan arkadaşa sürükle-bırak + tek dokunuş!
      let surukBas: [number, number] | null = null;
      let surukMesafe = 0;
      let ucanHayalet: HTMLImageElement | null = null;
      btn.addEventListener('pointerdown', (e) => {
        if (mesgul) return;
        e.preventDefault();
        btn.setPointerCapture(e.pointerId);
        surukBas = [e.clientX, e.clientY];
        surukMesafe = 0;
      });
      btn.addEventListener('pointermove', (e) => {
        if (!surukBas || havuzBalonlari.length > 0 || ark.balonlar.length === 0) return;
        const dx = (e.clientX - surukBas[0]) / olcekAl();
        const dy = (e.clientY - surukBas[1]) / olcekAl();
        surukMesafe = Math.max(surukMesafe, Math.hypot(dx, dy));
        if (surukMesafe > 16) {
          if (!ucanHayalet) {
            ucanHayalet = resim(balonResmi(ark.balonlar[ark.balonlar.length - 1]));
            ucanHayalet.style.width = '78px';
            ucanHayalet.style.height = '96px';
            ucanHayalet.style.zIndex = '31';
            kok.append(ucanHayalet);
          }
          const sr = kok.getBoundingClientRect();
          koy(
            ucanHayalet,
            (e.clientX - sr.left) / olcekAl() - 39,
            (e.clientY - sr.top) / olcekAl() - 48,
          );
          ucanHayalet.style.rotate = `${Math.max(-16, Math.min(16, dx / 18))}deg`;
        }
      });
      const birak = (e: PointerEvent) => {
        if (!surukBas) return;
        surukBas = null;
        if (ucanHayalet) {
          ucanHayalet.remove();
          ucanHayalet = null;
          const hedefIdx = hedefArkadasBul(e.clientX, e.clientY);
          if (hedefIdx >= 0 && hedefIdx !== idx) {
            void balonAktar(idx, hedefIdx);
            return;
          }
          efektCal('yay', 1.25, 0.55);
          return;
        }
        void arkadasaDokun(idx);
      };
      btn.addEventListener('pointerup', birak);
      btn.addEventListener('pointercancel', birak);
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') void arkadasaDokun(idx);
      });
      kart.append(btn);

      // Çizilmiş pastel sayı plakası (`sayac-tabela.webp` + `rakam-N.webp` — SIFIR CSS kutusu!)
      const plaka = sayacPlaka(bSayi, 74, 56);
      koy(plaka, 71, 206);
      plaka.style.zIndex = '10';
      kart.append(plaka);

      vizorIcerik.append(kart);
      arkadasKartlari.push(kart);
    });

    // Havuz balonları (hem sürükle-bırak hem tek dokunuş!)
    havuzKap.replaceChildren();
    if (havuzBalonlari.length > 0) {
      const basX = Math.max(16, (980 - havuzBalonlari.length * 78) / 2);
      havuzBalonlari.forEach((renk, idx) => {
        const b = dokunDugme(
          balonResmi(renk),
          tr('Balonu arkadaşa ver', 'Give balloon to a friend'),
          undefined,
          `balon-suz ${seciliKaynak === 'havuz' && idx === 0 ? 'vurgulu' : ''}`,
        );
        const homeX = basX + idx * 78;
        const homeY = 34 + (idx % 2) * 14;
        koy(b, homeX, homeY, 74, 92);
        b.style.animationDelay = `${(idx * 0.14).toFixed(2)}s`;

        let start: [number, number] | null = null;
        let moved = 0;
        b.addEventListener('pointerdown', (e) => {
          if (mesgul) return;
          e.preventDefault();
          ipucu.gizle();
          b.setPointerCapture(e.pointerId);
          start = [e.clientX, e.clientY];
          moved = 0;
          b.classList.add('tutulu');
          b.classList.remove('balon-suz');
          efektCal('tak', 1.2, 0.8);
        });
        b.addEventListener('pointermove', (e) => {
          if (!start) return;
          const dx = (e.clientX - start[0]) / olcekAl();
          const dy = (e.clientY - start[1]) / olcekAl();
          moved = Math.max(moved, Math.hypot(dx, dy));
          koy(b, homeX + dx, homeY + dy);
          b.style.rotate = `${Math.max(-16, Math.min(16, dx / 20))}deg`;
        });
        const drop = (e: PointerEvent) => {
          if (!start) return;
          start = null;
          b.classList.remove('tutulu');
          b.style.rotate = '';
          if (moved >= 18) {
            const hedef = hedefArkadasBul(e.clientX, e.clientY);
            if (hedef >= 0) {
              const alinan = havuzBalonlari.splice(idx, 1)[0];
              arkadaslar[hedef].balonlar.push(alinan);
              seciliKaynak = havuzBalonlari.length > 0 ? 'havuz' : null;
              efektCal('uc', 1.18, 0.82);
              sahneyiCiz();
              esnekVur(arkadasKartlari[hedef], 0.85);
              return;
            }
          }
          seciliKaynak = 'havuz';
          koy(b, homeX, homeY);
          b.classList.add('balon-suz');
          efektCal('yay', 1.3, 0.5);
          sahneyiCiz();
        };
        b.addEventListener('pointerup', drop);
        b.addEventListener('pointercancel', drop);
        havuzKap.append(b);
      });
    }

    cekBtn.disabled = mesgul || havuzBalonlari.length > 0;
    cekBtn.classList.toggle('vurgulu', !cekBtn.disabled);
  }

  async function balonAktar(kaynakIdx: number, hedefIdx: number) {
    if (mesgul || kaynakIdx === hedefIdx || arkadaslar[kaynakIdx].balonlar.length === 0) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    const renk = arkadaslar[kaynakIdx].balonlar.pop()!;
    const bas = arkadasKartlari[kaynakIdx] ? ortaNokta(arkadasKartlari[kaynakIdx], kok) : ([760, 320] as [number, number]);
    const son = arkadasKartlari[hedefIdx] ? ortaNokta(arkadasKartlari[hedefIdx], kok) : ([1040, 320] as [number, number]);
    efektCal('uc', 1.2, 0.85);
    await parabolUcur(kok, balonResmi(renk), [bas[0], bas[1] - 75], [son[0], son[1] - 75], {
      w: 72,
      h: 90,
      yay: 95,
      sureMs: 280,
      don: 16,
    });
    arkadaslar[hedefIdx].balonlar.push(renk);
    seciliKaynak = null;
    mesgul = false;
    sahneyiCiz();
    if (arkadasKartlari[hedefIdx]) esnekVur(arkadasKartlari[hedefIdx], 0.9);
  }

  async function arkadasaDokun(idx: number) {
    if (mesgul) return;
    ipucu.gizle();
    duru.hidden = true;

    if (havuzBalonlari.length > 0) {
      mesgul = true;
      const renk = havuzBalonlari.shift()!;
      const son = arkadasKartlari[idx] ? ortaNokta(arkadasKartlari[idx], kok) : ([860, 320] as [number, number]);
      efektCal('uc', 1.15, 0.8);
      await parabolUcur(kok, balonResmi(renk), [950, 760], [son[0], son[1] - 70], {
        w: 70,
        h: 88,
        yay: 110,
        sureMs: 240,
        don: 12,
      });
      arkadaslar[idx].balonlar.push(renk);
      seciliKaynak = havuzBalonlari.length > 0 ? 'havuz' : null;
      mesgul = false;
      sahneyiCiz();
      if (arkadasKartlari[idx]) esnekVur(arkadasKartlari[idx], 0.85);
      return;
    }

    if (seciliKaynak === null || seciliKaynak === 'havuz') {
      if (arkadaslar[idx].balonlar.length === 0) {
        efektCal('yay', 0.9, 0.7);
        return;
      }
      seciliKaynak = idx;
      efektCal('tak', 1.2, 0.85);
      sahneyiCiz();
      return;
    }

    if (seciliKaynak === idx) {
      seciliKaynak = null;
      sahneyiCiz();
      return;
    }

    await balonAktar(seciliKaynak, idx);
  }

  function panoyaFotoAs(bozuk: boolean) {
    const ayar = duraklar[aktifDurak];
    const mini = document.createElement('div');
    mini.className = 'gl-mini-foto';
    const x = (panoFotoSayisi % 2) * 146 + 6;
    const y = Math.floor(panoFotoSayisi / 2) * 52 + 6;
    koy(mini, x, y, 162, 114);
    mini.style.rotate = `${panoFotoSayisi % 2 === 0 ? -5 : 4}deg`;
    mini.style.background = bozuk ? '#fff0f6' : '#f2fff7';

    const n = arkadaslar.length;
    const adim = 152 / n;
    arkadaslar.forEach((a, i) => {
      const fark = a.balonlar.length - ayar.hedef;
      const im = resim(bozuk ? a.normalImg : a.sevinImg);
      const my = bozuk ? (fark > 0 ? -48 : fark < 0 ? 78 : 22) : 22;
      koy(im, Math.round(i * adim + (adim - 52) / 2 + 5), my, 52, 68);
      mini.append(im);
    });

    panoFotolar.append(mini);
    // Panodaki fotoğrafa dokununca kıkırdayarak zıplar!
    mini.style.pointerEvents = 'auto';
    mini.style.cursor = 'pointer';
    mini.addEventListener('click', () => {
      efektCal('kikir', 1.08, 0.9);
      mini.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.38) rotate(0deg)', offset: 0.45 }, { transform: 'scale(1)' }],
        { duration: 520, easing: 'ease-out' },
      );
    });
    // Vizörden panoya uçarak raptiyelenme animasyonu!
    mini.animate(
      [
        { transform: 'translate(660px, 140px) scale(2.1) rotate(8deg)', opacity: 0.7 },
        { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      ],
      { duration: 480, easing: 'cubic-bezier(0.2, 1.15, 0.3, 1)' },
    );
    panoFotoSayisi++;
  }

  async function fotografCek() {
    if (mesgul || havuzBalonlari.length > 0) return;
    mesgul = true;
    ipucu.gizle();
    seciliKaynak = null;
    cekBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    const esitMi = arkadaslar.every((a) => a.balonlar.length === ayar.hedef);

    esnekVur(kinoKamera, 1.15);
    efektCal('tak', 1.6, 1);
    notaCal(880, 0.08, 'sine', 0.14);
    flas.classList.remove('cak');
    void flas.offsetWidth;
    flas.classList.add('cak');

    if (esitMi) {
      sahneyiCiz(false, true);
      panoyaFotoAs(false);
      duru.src = '/assets/matematik/hat1/duru-sevin.webp';
      duru.hidden = false;
      esnekVur(duru, 0.95);
      sesliSoyle(
        'foto_tam',
        'Şahane fotoğraf! Herkes eşit balonla tam sığdı!',
        'Awesome photo! Everyone fits with equal balloons!',
      );
      kutlamaSac(kok);
      await bekle(1450);
      if (durduruldu) return;
      aktifDurak++;
      if (aktifDurak >= duraklar.length) {
        duraklariGoster(duraklar.length, duraklar.length);
        oyunTamamla('gulumseyin');
        sesliSoyle('son', 'Şahane! Şimdi Dans zamanı!', 'Awesome! Time to Dance!');
        bitisCubugu(
          kok,
          () => {
            aktifDurak = 0;
            panoFotolar.replaceChildren();
            panoFotoSayisi = 0;
            durakBaslat();
          },
          {
            etiketTr: 'Dans!',
            etiketEn: 'Dance!',
            git: () => git('dans'),
          },
        );
        mesgul = false;
        return;
      }
      mesgul = false;
      durakBaslat();
      return;
    }

    // Eşit değil -> Komik kesik fotoğraf + Hata Hatırası panoya uçar!
    hataSayisi++;
    sahneyiCiz(true, false);
    panoyaFotoAs(true);
    efektCal('yay', 1.05, 0.95);
    efektCal('kikir', 1, 1);

    const azOlan = arkadaslar.reduce((min, a) => (a.balonlar.length < min.balonlar.length ? a : min), arkadaslar[0]);
    duru.src = '/assets/matematik/hat1/duru-goster.webp';
    duru.hidden = false;
    esnekVur(duru, 0.9);
    sesliSoyle(
      'foto_bozuk',
      `Hihi! ${azOlan.ad === 'Mino' ? 'Mino’nun' : `${azOlan.ad}’un`} yalnız kulak uçları çıktı! Balonları eşitleyelim!`,
      `Haha! Only ${azOlan.ad}’s ear tips fit! Let’s make the balloons equal!`,
    );

    const guncel = kayitOku();
    guncel.hataHatiralari.bozukFoto = {
      kisiler: arkadaslar.map((a) => a.id),
      dagilim: arkadaslar.map((a) => a.balonlar.length),
      renkler: [...renkHavuzu],
      hedef: ayar.hedef,
      tarih: Date.now(),
    };
    kayitYaz(guncel);

    if (hataSayisi >= 2) {
      cerenYardimGoster(
        kok,
        `Herkeste tam ${ayar.hedef} balon olmalı; çok olan arkadaştan az olana balon aktar.`,
        `Everyone needs ${ayar.hedef} balloons; pass a balloon from the friend with more.`,
      );
    }

    await bekle(1650);
    if (durduruldu) return;
    mesgul = false;
    sahneyiCiz(false, false);
  }

  function durakBaslat() {
    const ayar = duraklar[aktifDurak];
    duraklariGoster(duraklar.length, aktifDurak);
    hataSayisi = 0;
    seciliKaynak = ayar.havuz > 0 ? 'havuz' : null;
    duru.hidden = true;

    arkadaslar = ayar.kisiler.map((id, i) => ({
      id,
      ad: ARKADAS_TANIM[id].ad,
      normalImg: ARKADAS_TANIM[id].normal,
      sevinImg: ARKADAS_TANIM[id].sevin,
      balonlar: Array.from({ length: ayar.baslangic[i] }, (_, bi) => renkHavuzu[(i + bi) % renkHavuzu.length]),
    }));

    havuzBalonlari = Array.from({ length: ayar.havuz }, (_, i) => renkHavuzu[i % renkHavuzu.length]);
    sahneyiCiz();
    sesliSoyle(ayar.sesAnahtar, ayar.baslikTr, ayar.baslikEn);

    if (ayar.havuz > 0) {
      ipucu.kur(760, 440, 0, -26, 4200);
    } else {
      ipucu.kur(690, 400, 220, 0, 4200);
    }
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
