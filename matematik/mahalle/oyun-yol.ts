// 2.1 Yol Tamiri (Hat 2 · Piknik) — Şekil birleştirme, döndürme ve Dolmuş deneme sürüşü!
// 2. Rapor:
//  - Taşı çukura sürükle (veya dokun), dokunarak döndür, pembe halkayı çekip Dolmuş'u sür!
//  - Durak 1: Tek taşlar (kare + altıgen); Durak 2: Küçük taşlardan bileşik şekil (kare = 2 üçgen, altıgen = 2 yamuk!).
//  - Durak 3: Mino yolu ters taşla yamamış; çocuk eğri taşı döndürüp boşluğu tamamlar!
//  - Boşluk kalırsa Dolmuş hoplar ve yolcuların şapkaları (kasket + piknik şapkası) havada yer değiştirir!
//  - Taş eğri/tümsek kalırsa tavandaki karpuz yuvarlanıp Kino'ya kask olur (`kino-karpuz-0/1.webp`)!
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
  olcekAl,
  parabolUcur,
  pufGoster,
  px,
  resim,
} from './ortak-ui';
import { efektCal, sesliSoyle } from './ses';

type TasTip = 'kare' | 'altigen' | 'ucgen' | 'yamuk';

interface YuvaVerisi {
  id: string;
  cukurTip: 'kare' | 'altigen';
  x: number;
  y: number;
  w: number;
  h: number;
  // Parçalı yuvalarda (ör. 2 üçgen veya 2 yamuk) birden fazla slot bulunur!
  slotlar: Array<{
    kabul: TasTip;
    dogruAci: number; // derece (0, 90, 180, 270)
    dx: number;
    dy: number;
    sw: number;
    sh: number;
    tasId: number | null;
  }>;
}

interface TasVerisi {
  id: number;
  tip: TasTip;
  aci: number;
  yer: 'tepsi' | string; // 'tepsi' ya da `${yuvaId}:${slotIdx}`
}

interface YolDurak {
  yuvalar: Array<{
    id: string;
    cukurTip: 'kare' | 'altigen';
    x: number;
    y: number;
    parcali?: 'ucgen2' | 'yamuk2';
  }>;
  tepsiTaslari: Array<{ tip: TasTip; aci: number }>;
  onYuklu?: Array<{ yuvaId: string; slotIdx: number; tip: TasTip; aci: number }>;
  baslikTr: string;
  baslikEn: string;
}

const TAS_GORSEL: Record<TasTip, string> = {
  kare: '/assets/matematik/hat2/tas-kare.webp',
  altigen: '/assets/matematik/hat2/tas-altigen.webp',
  ucgen: '/assets/matematik/hat2/tas-ucgen.webp',
  yamuk: '/assets/matematik/hat2/tas-yamuk.webp',
};

const TAS_AD: Record<TasTip, { tr: string; en: string }> = {
  kare: { tr: 'Kare taş', en: 'Square stone' },
  altigen: { tr: 'Altıgen taş', en: 'Hexagon stone' },
  ucgen: { tr: 'Üçgen taş', en: 'Triangle stone' },
  yamuk: { tr: 'Yamuk taş', en: 'Trapezoid stone' },
};

function aciAdimi(tip: TasTip): number {
  if (tip === 'ucgen') return 90;
  if (tip === 'yamuk') return 180;
  if (tip === 'altigen') return 60;
  return 90;
}

function aciUygunMu(tip: TasTip, aci: number, dogru: number): boolean {
  const norm = ((aci % 360) + 360) % 360;
  const hedef = ((dogru % 360) + 360) % 360;
  if (tip === 'kare') return norm % 90 === 0;
  if (tip === 'altigen') return norm % 60 === 0;
  return norm === hedef;
}

export function yolTamiriKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();

  const duraklar: YolDurak[] = buyuk
    ? [
        {
          yuvalar: [
            { id: 'y1', cukurTip: 'kare', x: 640, y: 598 },
            { id: 'y2', cukurTip: 'altigen', x: 930, y: 598 },
          ],
          tepsiTaslari: [
            { tip: 'kare', aci: 0 },
            { tip: 'altigen', aci: 30 }, // hafif eğri -> dokunup düzeltir!
            { tip: 'ucgen', aci: 0 },
          ],
          baslikTr: 'Piknik yolu bozuk! Taşları çukura koy, eğriyse dokunup döndür!',
          baslikEn: 'The picnic road has holes! Place the stones and tap to turn!',
        },
        {
          yuvalar: [
            { id: 'y1', cukurTip: 'kare', x: 610, y: 598, parcali: 'ucgen2' },
            { id: 'y2', cukurTip: 'altigen', x: 910, y: 598, parcali: 'yamuk2' },
          ],
          tepsiTaslari: [
            { tip: 'ucgen', aci: 0 },
            { tip: 'ucgen', aci: 90 },
            { tip: 'yamuk', aci: 0 },
            { tip: 'yamuk', aci: 0 },
          ],
          baslikTr: 'Büyük taşlar bitti! İki üçgenden kare, iki yamuktan altıgen yap!',
          baslikEn: 'No big stones left! Build a square from two triangles and a hexagon from two trapezoids!',
        },
        {
          yuvalar: [
            { id: 'y1', cukurTip: 'altigen', x: 610, y: 598, parcali: 'yamuk2' },
            { id: 'y2', cukurTip: 'kare', x: 930, y: 598, parcali: 'ucgen2' },
          ],
          tepsiTaslari: [
            { tip: 'yamuk', aci: 0 },
            { tip: 'ucgen', aci: 180 },
          ],
          // Mino bir yamuğu ters koymuş ve bir üçgeni eğri bırakmış!
          onYuklu: [
            { yuvaId: 'y1', slotIdx: 0, tip: 'yamuk', aci: 180 },
            { yuvaId: 'y2', slotIdx: 0, tip: 'ucgen', aci: 90 },
          ],
          baslikTr: 'Mino yolu ters yamamış! Eğri taşlara dokunup çevir, boşlukları doldur!',
          baslikEn: 'Mino patched the road sideways! Tap crooked stones to turn them and fill the gaps!',
        },
      ]
    : [
        {
          yuvalar: [
            { id: 'y1', cukurTip: 'kare', x: 640, y: 598 },
            { id: 'y2', cukurTip: 'altigen', x: 930, y: 598 },
          ],
          tepsiTaslari: [
            { tip: 'kare', aci: 0 },
            { tip: 'altigen', aci: 0 },
          ],
          baslikTr: 'Piknik yolu bozuk! Uygun taşları çukura yerleştir, dolmuşu sür!',
          baslikEn: 'The picnic road has holes! Fit the matching stones and drive the bus!',
        },
        {
          yuvalar: [{ id: 'y1', cukurTip: 'kare', x: 775, y: 598, parcali: 'ucgen2' }],
          tepsiTaslari: [
            { tip: 'ucgen', aci: 0 },
            { tip: 'ucgen', aci: 180 },
            { tip: 'altigen', aci: 0 },
          ],
          baslikTr: 'Kare taş kalmadı! İki üçgeni birleştirip kare çukuru doldur!',
          baslikEn: 'No square stone left! Fit two triangles together to fill the square hole!',
        },
        {
          yuvalar: [
            { id: 'y1', cukurTip: 'kare', x: 625, y: 598, parcali: 'ucgen2' },
            { id: 'y2', cukurTip: 'altigen', x: 925, y: 598 },
          ],
          tepsiTaslari: [{ tip: 'altigen', aci: 0 }],
          // Mino kare çukurun bir üçgenini doğru, birini 90° ters koymuş!
          onYuklu: [
            { yuvaId: 'y1', slotIdx: 0, tip: 'ucgen', aci: 0 },
            { yuvaId: 'y1', slotIdx: 1, tip: 'ucgen', aci: 90 },
          ],
          baslikTr: 'Mino bir taşı ters koymuş! Eğri taşa dokunup düzelt, diğer çukuru doldur!',
          baslikEn: 'Mino put one stone sideways! Tap it to turn it straight and fill the other hole!',
        },
      ];

  let aktifDurak = 0;
  let yuvalar: YuvaVerisi[] = [];
  let taslar: TasVerisi[] = [];
  let seciliTasId: number | null = null;
  let sonrakiTasId = 1;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Tam ekran canlı Minkino Park Yolu (`park-yol-fon.webp`)
  kok.append(resim('/assets/matematik/hat2/park-yol-fon.webp', 'fon-meydan'));

  // Katmanlar
  const cukurKatmani = document.createElement('div');
  cukurKatmani.className = 'katman';
  koy(cukurKatmani, 0, 0, 1600, 960);
  cukurKatmani.style.zIndex = '6';

  const dolmusKatmani = document.createElement('div');
  dolmusKatmani.className = 'katman';
  koy(dolmusKatmani, 0, 0, 1600, 960);
  dolmusKatmani.style.zIndex = '20';

  const tasKatmani = document.createElement('div');
  tasKatmani.className = 'katman';
  koy(tasKatmani, 0, 0, 1600, 960);
  tasKatmani.style.zIndex = '18';

  kok.append(cukurKatmani, dolmusKatmani, tasKatmani);

  // 2. Claude'un gerçek Dolmuş takımı + yolcu şapkaları + tavandaki Karpuz!
  const dolmusKap = document.createElement('div');
  dolmusKap.className = 'katman';
  koy(dolmusKap, 36, 404, 520, 290);
  dolmusKap.style.transition = 'left 1.55s cubic-bezier(0.4, 0, 0.2, 1)';
  dolmusKatmani.append(dolmusKap);

  const dolmusKasa = document.createElement('div');
  dolmusKasa.className = 'katman';
  koy(dolmusKasa, 0, 0, 520, 270);
  dolmusKasa.style.transformOrigin = '50% 90%';
  dolmusKap.append(dolmusKasa);

  const dIc = resim('/assets/matematik/dolmus/ic.webp');
  koy(dIc, 0, 0, 520, 266);
  const yolcu1 = resim('/assets/matematik/dolmus/mila-cam.webp');
  koy(yolcu1, 96, 34, 88, 84);
  const yolcu2 = resim('/assets/matematik/dolmus/bulut-cam.webp');
  koy(yolcu2, 198, 34, 88, 84);
  const sapka1 = resim('/assets/matematik/hat2/piknik-sapka.webp');
  koy(sapka1, 102, 8, 76, 42);
  sapka1.style.zIndex = '6';
  const sapka2 = resim('/assets/matematik/uctu/kasket.webp');
  koy(sapka2, 206, 12, 70, 38);
  sapka2.style.zIndex = '6';

  const sofor = resim('/assets/matematik/dolmus/kino-sur.webp');
  koy(sofor, 398, 34, 98, 96);
  const dGovde = resim('/assets/matematik/dolmus/govde.webp');
  koy(dGovde, 0, 0, 520, 266);
  const karpuz = resim('/assets/matematik/bagaj/karpuz.webp');
  koy(karpuz, 178, -58, 104, 82);
  karpuz.style.zIndex = '9';

  dolmusKasa.append(dIc, yolcu1, yolcu2, sapka1, sapka2, sofor, dGovde, karpuz);

  const teker0 = resim('/assets/matematik/dolmus/teker.webp');
  koy(teker0, 108, 172, 84, 84);
  const teker1 = resim('/assets/matematik/dolmus/teker.webp');
  koy(teker1, 374, 172, 84, 84);
  dolmusKap.append(teker0, teker1);

  // Komedi tepki karakterleri (Duru + Kino karpuz kasklı!)
  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 1340, 444, 188, 250);
  duru.hidden = true;
  duru.style.zIndex = '20';

  const kinoKarpuz = resim('/assets/matematik/bagaj/kino-karpuz-0.webp');
  koy(kinoKarpuz, 1170, 414, 210, 286);
  kinoKarpuz.hidden = true;
  kinoKarpuz.style.zIndex = '21';

  dolmusKatmani.append(duru, kinoKarpuz);

  // Alt ahşap taş tepsisi (`kurdele-tepsi.webp`) + Sağda çekilebilir pembe sürüş kordonu (`kordon-ip.webp`)!
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 356, 804, 888, 146);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '14';
  kok.append(tepsiBg);

  const surBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Dolmuşu sür!', 'Drive the bus!'),
    undefined,
    'hv-kordon vurgulu',
  );
  koy(surBtn, 1368, 742, 110, 184);
  surBtn.style.zIndex = '22';
  kok.append(surBtn);

  let ipBasY: number | null = null;
  let ipDy = 0;
  surBtn.addEventListener('pointerdown', (e) => {
    if (surBtn.disabled || mesgul) return;
    e.preventDefault();
    surBtn.setPointerCapture(e.pointerId);
    ipBasY = e.clientY;
    ipDy = 0;
    surBtn.style.transition = 'none';
  });
  surBtn.addEventListener('pointermove', (e) => {
    if (ipBasY === null) return;
    ipDy = Math.max(0, Math.min(54, (e.clientY - ipBasY) / olcekAl()));
    surBtn.style.translate = `0 ${Math.round(ipDy)}px`;
  });
  const ipBirak = () => {
    if (ipBasY === null) return;
    const cek = ipDy >= 20 || ipDy < 6;
    ipBasY = null;
    surBtn.style.transition = '';
    surBtn.style.translate = '';
    if (cek) void denemeSurusu();
  };
  surBtn.addEventListener('pointerup', ipBirak);
  surBtn.addEventListener('pointercancel', ipBirak);
  surBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') void denemeSurusu();
  });

  function yuvaKur(t: YolDurak['yuvalar'][number]): YuvaVerisi {
    const w = t.cukurTip === 'altigen' ? 196 : 168;
    const h = 168;
    if (t.parcali === 'ucgen2') {
      return {
        id: t.id,
        cukurTip: 'kare',
        x: t.x,
        y: t.y,
        w,
        h,
        slotlar: [
          { kabul: 'ucgen', dogruAci: 0, dx: 0, dy: 0, sw: w, sh: h, tasId: null },
          { kabul: 'ucgen', dogruAci: 180, dx: 0, dy: 0, sw: w, sh: h, tasId: null },
        ],
      };
    }
    if (t.parcali === 'yamuk2') {
      return {
        id: t.id,
        cukurTip: 'altigen',
        x: t.x,
        y: t.y,
        w,
        h,
        slotlar: [
          { kabul: 'yamuk', dogruAci: 0, dx: 0, dy: 0, sw: w, sh: Math.round(h / 2) + 2, tasId: null },
          { kabul: 'yamuk', dogruAci: 180, dx: 0, dy: Math.round(h / 2) - 2, sw: w, sh: Math.round(h / 2) + 2, tasId: null },
        ],
      };
    }
    return {
      id: t.id,
      cukurTip: t.cukurTip,
      x: t.x,
      y: t.y,
      w,
      h,
      slotlar: [{ kabul: t.cukurTip, dogruAci: 0, dx: 0, dy: 0, sw: w, sh: h, tasId: null }],
    };
  }

  function uygunSlotBul(tas: TasVerisi, sx: number, sy: number): { yuva: YuvaVerisi; slotIdx: number } | null {
    let enIyi: { yuva: YuvaVerisi; slotIdx: number } | null = null;
    let enYakin = 148;
    for (const yuva of yuvalar) {
      for (let si = 0; si < yuva.slotlar.length; si++) {
        const sl = yuva.slotlar[si];
        if (sl.tasId !== null && sl.tasId !== tas.id) continue;
        if (sl.kabul !== tas.tip) continue;
        const cx = yuva.x + sl.dx + sl.sw / 2;
        const cy = yuva.y + sl.dy + sl.sh / 2;
        const d = Math.hypot(sx - cx, sy - cy);
        if (d < enYakin) {
          enYakin = d;
          enIyi = { yuva, slotIdx: si };
        }
      }
    }
    return enIyi;
  }

  function tasiYerlestir(tas: TasVerisi, yuva: YuvaVerisi, slotIdx: number) {
    // Önce eski slotu temizle
    for (const y of yuvalar) {
      for (const s of y.slotlar) {
        if (s.tasId === tas.id) s.tasId = null;
      }
    }
    yuva.slotlar[slotIdx].tasId = tas.id;
    tas.yer = `${yuva.id}:${slotIdx}`;
    seciliTasId = null;
    efektCal('tak', 1.15, 0.95);
    sahneyiCiz();
  }

  function tasiTepsiyeAl(tas: TasVerisi) {
    for (const y of yuvalar) {
      for (const s of y.slotlar) {
        if (s.tasId === tas.id) s.tasId = null;
      }
    }
    tas.yer = 'tepsi';
    efektCal('kay', 1.1, 0.7);
    sahneyiCiz();
  }

  function sahneyiCiz() {
    cukurKatmani.replaceChildren();
    tasKatmani.replaceChildren();

    // 1. Çukurları çiz (yola oyulmuş çukur — sticker ışığı yok, taş seçilince hafif belirir!)
    for (const yuva of yuvalar) {
      const btn = dokunDugme(
        yuva.cukurTip === 'altigen' ? '/assets/matematik/hat2/cukur-altigen.webp' : '/assets/matematik/hat2/cukur-kare.webp',
        tr('Çukur', 'Pothole'),
        () => {
          if (mesgul || seciliTasId === null) return;
          const tas = taslar.find((t) => t.id === seciliTasId);
          if (!tas) return;
          const bosIdx = yuva.slotlar.findIndex((s) => s.tasId === null && s.kabul === tas.tip);
          if (bosIdx >= 0) {
            tasiYerlestir(tas, yuva, bosIdx);
          } else {
            efektCal('yay', 1.2, 0.65);
          }
        },
        seciliTasId !== null ? 'cukur-hedef hedef-acik' : 'cukur-hedef',
      );
      koy(btn, yuva.x, yuva.y, yuva.w, yuva.h);
      cukurKatmani.append(btn);
    }

    // 2. Yerleştirilmiş taşları çiz (dokununca döner, dışarı sürükleyince tepsiye döner!)
    for (const yuva of yuvalar) {
      yuva.slotlar.forEach((sl, si) => {
        if (sl.tasId === null) return;
        const tas = taslar.find((t) => t.id === sl.tasId);
        if (!tas) return;
        const duzgun = aciUygunMu(tas.tip, tas.aci, sl.dogruAci);
        const btn = dokunDugme(
          TAS_GORSEL[tas.tip],
          `${tr(TAS_AD[tas.tip].tr, TAS_AD[tas.tip].en)} (${tr('Döndür', 'Rotate')})`,
          undefined,
          duzgun ? '' : 'vurgulu',
        );
        const bx = yuva.x + sl.dx;
        const by = yuva.y + sl.dy + (duzgun ? 0 : -14); // Eğri taş tümsek gibi hafif yukarı kabarır!
        koy(btn, bx, by, sl.sw, sl.sh);
        btn.style.rotate = `${tas.aci}deg`;
        btn.style.zIndex = duzgun ? '19' : '21';

        let start: [number, number] | null = null;
        let moved = 0;
        btn.addEventListener('pointerdown', (e) => {
          if (mesgul) return;
          e.preventDefault();
          ipucu.gizle();
          btn.setPointerCapture(e.pointerId);
          start = [e.clientX, e.clientY];
          moved = 0;
          btn.classList.add('tutulu');
        });
        btn.addEventListener('pointermove', (e) => {
          if (!start) return;
          const dx = (e.clientX - start[0]) / olcekAl();
          const dy = (e.clientY - start[1]) / olcekAl();
          moved = Math.max(moved, Math.hypot(dx, dy));
          if (moved > 18) koy(btn, bx + dx, by + dy);
        });
        const drop = (e: PointerEvent) => {
          if (!start) return;
          start = null;
          btn.classList.remove('tutulu');
          if (moved < 18) {
            // Dokundu -> temizce döndür!
            tas.aci = (tas.aci + aciAdimi(tas.tip)) % 360;
            efektCal('kay', 1.15, 0.85);
            sahneyiCiz();
            return;
          }
          const sr = kok.getBoundingClientRect();
          const sx = (e.clientX - sr.left) / olcekAl();
          const sy = (e.clientY - sr.top) / olcekAl();
          if (sy > 780) {
            tasiTepsiyeAl(tas);
            return;
          }
          const hedef = uygunSlotBul(tas, sx, sy);
          if (hedef) {
            tasiYerlestir(tas, hedef.yuva, hedef.slotIdx);
          } else {
            sahneyiCiz();
          }
        };
        btn.addEventListener('pointerup', drop);
        btn.addEventListener('pointercancel', drop);
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            tas.aci = (tas.aci + aciAdimi(tas.tip)) % 360;
            efektCal('kay', 1.15, 0.85);
            sahneyiCiz();
          }
        });
        tasKatmani.append(btn);
      });
    }

    // 3. Tepsideki taşları çiz (sürükle-bırak + dokun-seç!)
    const tepsidekiler = taslar.filter((t) => t.yer === 'tepsi');
    const adim = tepsidekiler.length <= 3 ? 190 : 168;
    const basX = 800 - ((tepsidekiler.length - 1) * adim) / 2 - 58;
    tepsidekiler.forEach((tas, idx) => {
      const w = tas.tip === 'yamuk' || tas.tip === 'altigen' ? 132 : 114;
      const h = tas.tip === 'yamuk' ? 76 : 114;
      const homeX = basX + idx * adim;
      const homeY = 824 + (114 - h) / 2;

      const btn = dokunDugme(
        TAS_GORSEL[tas.tip],
        tr(TAS_AD[tas.tip].tr, TAS_AD[tas.tip].en),
        undefined,
        seciliTasId === tas.id ? 'vurgulu' : '',
      );
      koy(btn, homeX, homeY, w, h);
      btn.style.rotate = `${tas.aci}deg`;

      let start: [number, number] | null = null;
      let moved = 0;
      btn.addEventListener('pointerdown', (e) => {
        if (mesgul) return;
        e.preventDefault();
        ipucu.gizle();
        btn.setPointerCapture(e.pointerId);
        start = [e.clientX, e.clientY];
        moved = 0;
        btn.classList.add('tutulu');
        efektCal('tak', 1.25, 0.8);
      });
      btn.addEventListener('pointermove', (e) => {
        if (!start) return;
        const dx = (e.clientX - start[0]) / olcekAl();
        const dy = (e.clientY - start[1]) / olcekAl();
        moved = Math.max(moved, Math.hypot(dx, dy));
        koy(btn, homeX + dx, homeY + dy);
      });
      const drop = (e: PointerEvent) => {
        if (!start) return;
        start = null;
        btn.classList.remove('tutulu');
        if (moved < 18) {
          // Zaten seçiliyse döndür, değilse seç!
          if (seciliTasId === tas.id) {
            tas.aci = (tas.aci + aciAdimi(tas.tip)) % 360;
            efektCal('kay', 1.15, 0.85);
          } else {
            seciliTasId = tas.id;
            // Tek uygun boş slot varsa 3 yaş dostu olarak hemen yerleştirme değil seçili göster
          }
          sahneyiCiz();
          return;
        }
        const sr = kok.getBoundingClientRect();
        const sx = (e.clientX - sr.left) / olcekAl();
        const sy = (e.clientY - sr.top) / olcekAl();
        const hedef = uygunSlotBul(tas, sx, sy);
        if (hedef) {
          tasiYerlestir(tas, hedef.yuva, hedef.slotIdx);
        } else {
          efektCal('yay', 1.3, 0.5);
          sahneyiCiz();
        }
      };
      btn.addEventListener('pointerup', drop);
      btn.addEventListener('pointercancel', drop);
      tasKatmani.append(btn);
    });

    surBtn.disabled = mesgul;
  }

  async function denemeSurusu() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    kinoKarpuz.hidden = true;
    surBtn.disabled = true;

    efektCal('kol', 1.15, 0.9);
    efektCal('makine', 0.9, 0.85);

    // Tüm yuvaları sırayla kontrol et: boşluk mu var, tümsek mi var, dümdüz mü?
    let ilkBosX: number | null = null;
    let ilkTumsekX: number | null = null;
    for (const y of yuvalar) {
      for (const s of y.slotlar) {
        if (s.tasId === null) {
          if (ilkBosX === null) ilkBosX = y.x;
        } else {
          const t = taslar.find((x) => x.id === s.tasId);
          if (t && !aciUygunMu(t.tip, t.aci, s.dogruAci)) {
            if (ilkTumsekX === null) ilkTumsekX = y.x;
          }
        }
      }
    }

    const hedefX = ilkTumsekX !== null ? ilkTumsekX - 240 : ilkBosX !== null ? ilkBosX - 240 : 1060;
    dolmusKap.style.left = px(hedefX);
    teker0.animate([{ rotate: '0deg' }, { rotate: '720deg' }], { duration: 1450, easing: 'ease-in-out' });
    teker1.animate([{ rotate: '0deg' }, { rotate: '720deg' }], { duration: 1450, easing: 'ease-in-out' });
    dolmusKasa.animate([{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 2px' }], {
      duration: 210,
      iterations: 6,
    });
    pufGoster(kok, 70, 560, 108);

    await bekle(1420);
    if (durduruldu) return;

    if (ilkTumsekX !== null) {
      // TÜMSEK KOMEDİSİ: Karpuz tavandan yuvarlanıp Kino'nun başına kask olur!
      hataSayisi++;
      efektCal('yay', 0.85, 1);
      dolmusKasa.animate(
        [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -34px', rotate: '-6deg' }, { translate: '0 10px', rotate: '4deg' }, { translate: '0 0', rotate: '0deg' }],
        { duration: 560, easing: 'ease-out' },
      );
      karpuz.hidden = true;
      await parabolUcur(kok, '/assets/matematik/bagaj/karpuz.webp', [hedefX + 230, 340], [1265, 455], {
        w: 104,
        h: 82,
        yay: 140,
        sureMs: 480,
        don: 360,
      });
      if (durduruldu) return;
      sofor.hidden = true; // Kino araçtan inip karpuzla şaşırır (çift Kino olmasın!)
      kinoKarpuz.hidden = false;
      kinoKarpuz.src = '/assets/matematik/bagaj/kino-karpuz-0.webp';
      esnekVur(kinoKarpuz, 1.15);
      efektCal('kikir', 1, 1);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'yol_karpuz',
        'Ayy! Tümsekten karpuz yuvarlandı, Kino’ya kask oldu! Eğri taşa dokunup çevir!',
        'Oops! The watermelon rolled off the roof onto Kino’s head! Tap the crooked stone to turn it!',
      );
      await bekle(460);
      kinoKarpuz.src = '/assets/matematik/bagaj/kino-karpuz-1.webp';

      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          'Parlayan eğri taşa dokun, çukura tam oturana kadar çevir!',
          'Tap the glowing crooked stone until it fits smoothly into the hole!',
        );
      }

      await bekle(1650);
      if (durduruldu) return;
      kinoKarpuz.hidden = true;
      sofor.hidden = false;
      karpuz.hidden = false;
      dolmusKap.style.left = px(36);
      await bekle(1250);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    if (ilkBosX !== null) {
      // BOŞLUK KOMEDİSİ: Dolmuş hoplar, yolcuların şapkaları havada yer değiştirir!
      hataSayisi++;
      efektCal('yay', 0.92, 1);
      efektCal('kikir', 1.05, 0.95);
      dolmusKasa.animate(
        [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -44px', rotate: '5deg' }, { translate: '0 14px', rotate: '-4deg' }, { translate: '0 0', rotate: '0deg' }],
        { duration: 600, easing: 'ease-out' },
      );
      // Şapkalar havalanıp çapraz yer değiştirir!
      const s1Src = sapka1.src;
      const s2Src = sapka2.src;
      sapka1.animate(
        [{ translate: '0 0' }, { translate: '52px -110px', rotate: '180deg' }, { translate: '104px 0', rotate: '360deg' }],
        { duration: 560, easing: 'ease-in-out' },
      );
      sapka2.animate(
        [{ translate: '0 0' }, { translate: '-52px -120px', rotate: '-180deg' }, { translate: '-104px 0', rotate: '-360deg' }],
        { duration: 560, easing: 'ease-in-out' },
      );
      await bekle(560);
      sapka1.src = s2Src;
      sapka2.src = s1Src;

      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      esnekVur(duru, 0.9);
      sesliSoyle(
        'yol_hopla',
        'Hoppala! Boşluk kaldı, dolmuş zıpladı, şapkalar karıştı!',
        'Whoops! A gap made the bus bounce and swap everyone’s hats!',
      );

      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          'Tepsideki taşları çukura sürükleyip boşluğu tam kapatalım!',
          'Drag the stones from the tray to completely fill the pothole!',
        );
      }

      await bekle(1600);
      if (durduruldu) return;
      dolmusKap.style.left = px(36);
      await bekle(1250);
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // DÜMDÜZ YOL -> TAM BAŞARI!!
    sofor.src = '/assets/matematik/dolmus/kino-gul.webp';
    efektCal('zil', 1.05, 0.9);
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    esnekVur(duru, 1);
    sesliSoyle(
      'yol_tam',
      'Yol dümdüz oldu! Dolmuş parka güvenle vardı!',
      'Smooth road! The bus made it safely to the park!',
    );
    kutlamaSac(kok);
    await bekle(1550);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('yol');
      sesliSoyle('son', 'Harika! Şimdi Babaanne’nin Tepsisi zamanı!', 'Awesome! Time for Grandma’s Pastry Tray!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Babaanne’nin Tepsisi',
          etiketEn: 'Grandma’s Pastry Tray',
          git: () => git('tepsi'),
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
    seciliTasId = null;
    duru.hidden = true;
    kinoKarpuz.hidden = true;
    sofor.hidden = false;
    karpuz.hidden = false;
    sofor.src = '/assets/matematik/dolmus/kino-sur.webp';
    dolmusKap.style.transition = 'none';
    dolmusKap.style.left = px(36);
    void dolmusKap.offsetWidth;
    dolmusKap.style.transition = 'left 1.55s cubic-bezier(0.4, 0, 0.2, 1)';

    yuvalar = ayar.yuvalar.map(yuvaKur);
    taslar = ayar.tepsiTaslari.map((t) => ({
      id: sonrakiTasId++,
      tip: t.tip,
      aci: t.aci,
      yer: 'tepsi' as const,
    }));

    if (ayar.onYuklu) {
      for (const oy of ayar.onYuklu) {
        const y = yuvalar.find((u) => u.id === oy.yuvaId);
        if (!y || !y.slotlar[oy.slotIdx]) continue;
        const id = sonrakiTasId++;
        taslar.push({ id, tip: oy.tip, aci: oy.aci, yer: `${oy.yuvaId}:${oy.slotIdx}` });
        y.slotlar[oy.slotIdx].tasId = id;
      }
    }

    sahneyiCiz();
    sesliSoyle('yol_basla', ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(760, 860, 0, -140, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
