// 2.5 Uçurtma (Hat 2 · Piknik) — Ayna simetrisi, yön eşleme ve Hat 1 dans kurdeleli uçurtma!
// 2. Rapor §2.5:
//  - Sol kanat hazır, sağ kanat aynalanır (Durak 1: Tamamla, Durak 2: Üçgen yönü de eşleşmeli, Durak 3: Eğri uçurtmadaki hatayı bul!).
//  - Eksik yama -> uçurtma yan yatıp Dede Hasan'ın kasketini kapar ve ağaca asar (`dede-sag-kel-sasir.webp` + `kasket.webp`)!
//  - Yanlış yama / yanlış yön -> uçurtma fırıldak gibi döner, Kino şaşırır (`kino-sasir.webp` + `sersem-yildiz.webp`)!
//  - Kuyruk fiyonkları çocuğun Hat 1 Dans'ta kurduğu çekirdekle dizilir (`dansCekirdegi`)!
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
  px,
  resim,
} from './ortak-ui';
import { efektCal, sesliSoyle } from './ses';

type YamaTip = 'kare' | 'ucgen' | 'daire' | 'yildiz';

interface SlotTanim {
  id: string;
  // Sol kanat koordinatları (uçurtma tuvali 620x620 içinde; dikey çıta tam x=310!)
  solX: number;
  solY: number;
  boyut: number;
  tip: YamaTip;
  solAci: number; // 0, 90, 180, 270 (dik ikizkenar üçgen için gerçek dikey ayna dönüşü!)
}

interface Yerlesim {
  tip: YamaTip;
  aci: number;
}

interface UcurtmaDurak {
  slotlar: SlotTanim[];
  tepsi: Array<{ tip: YamaTip; aci: number }>;
  onYukluSag?: Record<string, Yerlesim>;
  sesAnahtar: string;
  baslikTr: string;
  baslikEn: string;
}

const YAMA_SRC: Record<YamaTip, string> = {
  kare: '/assets/matematik/hat2/yama-kare.webp',
  ucgen: '/assets/matematik/hat2/yama-ucgen.webp',
  daire: '/assets/matematik/hat2/yama-daire.webp',
  yildiz: '/assets/matematik/hat2/yama-yildiz.webp',
};

const YAMA_AD: Record<YamaTip, { tr: string; en: string }> = {
  kare: { tr: 'Kare yama', en: 'Square patch' },
  ucgen: { tr: 'Üçgen yama', en: 'Triangle patch' },
  daire: { tr: 'Daire yama', en: 'Circle patch' },
  yildiz: { tr: 'Yıldız yama', en: 'Star patch' },
};

// 45-45-90 dik üçgenin (0°: dik açı sol-alt) dikey eksene göre kesin ayna yansıması:
// 0° (sol-alt) <-> 270° (sağ-alt), 90° (sol-üst) <-> 180° (sağ-üst)!
function aynaAci(tip: YamaTip, solAci: number): number {
  if (tip !== 'ucgen') return 0;
  const norm = ((solAci % 360) + 360) % 360;
  const harita: Record<number, number> = { 0: 270, 90: 180, 180: 90, 270: 0 };
  return harita[norm] ?? 0;
}

function aciEslesirMi(tip: YamaTip, solAci: number, sagAci: number): boolean {
  if (tip !== 'ucgen') return true;
  const hedef = aynaAci(tip, solAci);
  return ((sagAci % 360) + 360) % 360 === hedef;
}

export function ucurtmaKur(kok: HTMLElement, git: (hedef: EkranId) => void): () => void {
  kok.replaceChildren();
  const buyuk = buyukMu();
  const kayit = kayitOku();
  const kuyrukRenkler: BalonRengi[] =
    kayit.akan.dansCekirdegi.length >= 2 ? kayit.akan.dansCekirdegi : ['kirmizi', 'mavi'];

  const duraklar: UcurtmaDurak[] = buyuk
    ? [
        {
          slotlar: [
            { id: 's1', solX: 204, solY: 124, boyut: 80, tip: 'kare', solAci: 0 },
            { id: 's2', solX: 146, solY: 268, boyut: 84, tip: 'daire', solAci: 0 },
            { id: 's3', solX: 214, solY: 374, boyut: 80, tip: 'yildiz', solAci: 0 },
          ],
          tepsi: [
            { tip: 'kare', aci: 0 },
            { tip: 'daire', aci: 0 },
            { tip: 'yildiz', aci: 0 },
            { tip: 'ucgen', aci: 0 },
          ],
          sesAnahtar: 'ucurtma_basla',
          baslikTr: 'Uçurtmanın sağ kanadını solun aynısı yap, sonra ipi bırak!',
          baslikEn: 'Mirror the left wing on the right side of the kite, then launch!',
        },
        {
          slotlar: [
            { id: 's1', solX: 204, solY: 124, boyut: 80, tip: 'kare', solAci: 0 },
            { id: 's2', solX: 142, solY: 268, boyut: 84, tip: 'ucgen', solAci: 0 },
            { id: 's3', solX: 212, solY: 374, boyut: 80, tip: 'ucgen', solAci: 90 },
          ],
          tepsi: [
            { tip: 'kare', aci: 0 },
            { tip: 'ucgen', aci: 0 }, // dokunup 270°'ye çevirir!
            { tip: 'ucgen', aci: 90 }, // dokunup 180°'ye çevirir!
          ],
          sesAnahtar: 'ucurtma_basla',
          baslikTr: 'Bu kez üçgenlerin yönüne dikkat! Aynadaki gibi dönmesi için dokunup çevir!',
          baslikEn: 'Watch which way the triangles point! Tap to rotate them into a true mirror!',
        },
        {
          slotlar: [
            { id: 's1', solX: 204, solY: 124, boyut: 80, tip: 'yildiz', solAci: 0 },
            { id: 's2', solX: 142, solY: 268, boyut: 84, tip: 'ucgen', solAci: 0 },
            { id: 's3', solX: 212, solY: 374, boyut: 80, tip: 'kare', solAci: 0 },
          ],
          tepsi: [
            { tip: 'yildiz', aci: 0 },
            { tip: 'kare', aci: 0 },
          ],
          // Hazır ama eğri uçurtma: s1'de yanlış yama (daire), s2'de üçgen ters yönde!
          onYukluSag: {
            s1: { tip: 'daire', aci: 0 },
            s2: { tip: 'ucgen', aci: 90 },
            s3: { tip: 'kare', aci: 0 },
          },
          sesAnahtar: 'ucurtma_basla',
          baslikTr: 'Bu uçurtma eğri uçuyor! Yanlış yamayı çıkar, ters üçgeni çevirip düzelt!',
          baslikEn: 'This kite flies crooked! Swap the wrong patch and turn the triangle to fix it!',
        },
      ]
    : [
        {
          slotlar: [
            { id: 's1', solX: 204, solY: 124, boyut: 82, tip: 'kare', solAci: 0 },
            { id: 's2', solX: 192, solY: 326, boyut: 86, tip: 'daire', solAci: 0 },
          ],
          tepsi: [
            { tip: 'kare', aci: 0 },
            { tip: 'daire', aci: 0 },
          ],
          sesAnahtar: 'ucurtma_basla',
          baslikTr: 'Uçurtmanın iki yanı ayna gibi eş olmalı! Sağ kanada aynı yamaları koy!',
          baslikEn: 'Both wings must match like a mirror! Place the matching patches on the right wing!',
        },
        {
          slotlar: [
            { id: 's1', solX: 204, solY: 124, boyut: 82, tip: 'kare', solAci: 0 },
            { id: 's2', solX: 148, solY: 274, boyut: 86, tip: 'ucgen', solAci: 0 },
          ],
          tepsi: [
            { tip: 'kare', aci: 0 },
            { tip: 'ucgen', aci: 270 }, // Küçük seviyede ayna yönünde hazır gelir, ama dokunup çevirebilir!
            { tip: 'yildiz', aci: 0 },
          ],
          sesAnahtar: 'ucurtma_basla',
          baslikTr: 'Şimdi üçgenli uçurtma! Sağ kanadı solun aynısı yapıp gökyüzüne bırak!',
          baslikEn: 'Now a triangle kite! Mirror the left wing and launch it into the sky!',
        },
        {
          slotlar: [
            { id: 's1', solX: 204, solY: 124, boyut: 82, tip: 'yildiz', solAci: 0 },
            { id: 's2', solX: 192, solY: 326, boyut: 86, tip: 'kare', solAci: 0 },
          ],
          tepsi: [{ tip: 'yildiz', aci: 0 }],
          // Hazır uçurtmada üst yama yanlış (daire)!
          onYukluSag: {
            s1: { tip: 'daire', aci: 0 },
            s2: { tip: 'kare', aci: 0 },
          },
          sesAnahtar: 'ucurtma_basla',
          baslikTr: 'Uçurtmada bir yama farklı kalmış! Yanlışı bul, yerine yıldızı koy!',
          baslikEn: 'One patch doesn’t match! Spot the wrong patch and swap in the star!',
        },
      ];

  let aktifDurak = 0;
  let tepsiYamalari: Array<{ id: number; tip: YamaTip; aci: number }> = [];
  let sagYerlesim: Record<string, { id: number; tip: YamaTip; aci: number } | null> = {};
  let seciliTepsiId: number | null = null;
  let sonrakiId = 1;
  let mesgul = false;
  let hataSayisi = 0;
  let durduruldu = false;
  const ipucu = ipucuYoneticisi(kok);

  // 1. Güneşli Minkino Parkı (`park-yol-fon.webp`) + Sağda Büyük Ağaç & Dede Hasan + Solda Kino!
  kok.append(resim('/assets/matematik/hat2/park-yol-fon.webp', 'fon-meydan'));

  const agac = resim('/assets/matematik/uctu/agac.webp');
  koy(agac, 1188, 12, 430, 580);
  agac.style.zIndex = '4';
  const agacKasket = resim('/assets/matematik/uctu/kasket.webp');
  koy(agacKasket, 1272, 188, 92, 62);
  agacKasket.hidden = true;
  agacKasket.style.zIndex = '9';
  kok.append(agac, agacKasket);

  // Solda Kino + sersem yıldızlar (fırıldak komedisi!)
  const kino = resim('/assets/matematik/uctu/kino-hazir.webp', 'canli-nefes');
  koy(kino, 128, 438, 186, 250);
  kino.style.zIndex = '11';
  const sersem = resim('/assets/matematik/hat1/zengin/sersem-yildiz.webp');
  koy(sersem, 134, 346, 174, 108);
  sersem.hidden = true;
  sersem.style.zIndex = '16';
  kok.append(kino, sersem);

  // Sağda Dede Hasan (yan yatan uçurtma kasketini kapıp ağaca asar!)
  const dede = resim('/assets/matematik/uctu/dede-dur.webp', 'canli-nefes');
  koy(dede, 1148, 430, 186, 256);
  dede.style.zIndex = '11';
  dede.style.transform = 'scaleX(-1)';
  kok.append(dede);

  const duru = resim('/assets/matematik/hat1/duru-goster.webp', 'canli-nefes');
  koy(duru, 28, 466, 152, 206);
  duru.hidden = true;
  duru.style.zIndex = '13';
  kok.append(duru);

  // 2. Merkezde Büyük Simetri Uçurtması (`ucurtma-govde.webp` 620x620) + Hat 1 Dans Kuyruğu!
  const ucurtmaKap = document.createElement('div');
  ucurtmaKap.className = 'katman';
  koy(ucurtmaKap, 490, 92, 620, 620);
  ucurtmaKap.style.transformOrigin = '50% 45%';
  ucurtmaKap.style.transition = 'top 0.9s cubic-bezier(0.22, 1.15, 0.36, 1), left 0.8s ease, rotate 0.65s ease, scale 0.65s ease';
  ucurtmaKap.style.zIndex = '14';
  kok.append(ucurtmaKap);

  const govde = resim('/assets/matematik/hat2/ucurtma-govde.webp');
  koy(govde, 0, 0, 620, 620);
  ucurtmaKap.append(govde);

  // Kuyruk kurdeleleri — çocuğun Hat 1 Dans örüntüsünden gelir (.katman ile tam alt uca kilitli!)
  const kuyruk = document.createElement('div');
  kuyruk.className = 'katman';
  koy(kuyruk, 276, 566, 68, 170);
  kuyruk.style.pointerEvents = 'none';
  kuyruk.style.zIndex = '1';
  const ip = resim('/assets/matematik/balon/ip-0.webp');
  koy(ip, 20, -10, 28, 165);
  kuyruk.append(ip);
  for (let i = 0; i < 3; i++) {
    const renk = kuyrukRenkler[i % kuyrukRenkler.length];
    const fiyonk = resim(balonResmi(renk));
    koy(fiyonk, i % 2 === 0 ? 6 : 26, 26 + i * 44, 34, 42);
    fiyonk.style.rotate = i % 2 === 0 ? '-18deg' : '18deg';
    kuyruk.append(fiyonk);
  }
  ucurtmaKap.append(kuyruk);

  const solKatman = document.createElement('div');
  solKatman.className = 'katman';
  koy(solKatman, 0, 0, 620, 620);
  solKatman.style.zIndex = '5';

  const sagKatman = document.createElement('div');
  sagKatman.className = 'katman';
  koy(sagKatman, 0, 0, 620, 620);
  sagKatman.style.zIndex = '8';

  ucurtmaKap.append(solKatman, sagKatman);

  // Alt ahşap yama tepsisi (`kurdele-tepsi.webp`) + Sağda çekilebilir fırlatma ipi (`kordon-ip.webp`)
  const tepsiBg = resim('/assets/matematik/hat1/zengin/kurdele-tepsi.webp');
  koy(tepsiBg, 386, 796, 828, 148);
  tepsiBg.style.objectFit = 'fill';
  tepsiBg.style.zIndex = '15';
  kok.append(tepsiBg);

  const tepsiKatman = document.createElement('div');
  tepsiKatman.className = 'katman';
  koy(tepsiKatman, 0, 0, 1600, 960);
  tepsiKatman.style.zIndex = '20';
  kok.append(tepsiKatman);

  const ucurBtn = dokunDugme(
    '/assets/matematik/hat1/zengin/kordon-ip.webp',
    tr('Uçurtmayı uçur!', 'Fly the kite!'),
    () => void ucurtmayiDene(),
    'hv-kordon vurgulu',
  );
  koy(ucurBtn, 1372, 742, 110, 184);
  ucurBtn.style.zIndex = '22';
  kok.append(ucurBtn);

  function sagSlotX(sl: SlotTanim): number {
    // 620 genişlikli uçurtma dikey çıtası tam x=310!
    return 620 - sl.solX - sl.boyut;
  }

  function yamayiKoy(tepsiItem: { id: number; tip: YamaTip; aci: number }, slotId: string) {
    // Slotta eski yama varsa tepsiye geri dön!
    const eski = sagYerlesim[slotId];
    if (eski) tepsiYamalari.push(eski);
    tepsiYamalari = tepsiYamalari.filter((x) => x.id !== tepsiItem.id);
    sagYerlesim[slotId] = tepsiItem;
    seciliTepsiId = null;
    efektCal('tak', 1.18, 0.95);
    sahneyiCiz();
  }

  function sahneyiCiz() {
    const ayar = duraklar[aktifDurak];
    solKatman.replaceChildren();
    sagKatman.replaceChildren();
    tepsiKatman.replaceChildren();

    // 1. Sol kanat sabit model yamaları + Sağ kanat ayna yuvaları
    for (const sl of ayar.slotlar) {
      const solImg = resim(YAMA_SRC[sl.tip]);
      koy(solImg, sl.solX, sl.solY, sl.boyut, sl.boyut);
      solImg.style.rotate = `${sl.solAci}deg`;
      solKatman.append(solImg);

      const rx = sagSlotX(sl);
      const yerlesik = sagYerlesim[sl.id];

      if (!yerlesik) {
        // Boş ayna yuvası (dokununca seçili yamayı yerleştirir)
        const yuva = document.createElement('button');
        yuva.type = 'button';
        yuva.className = 'uc-yuva';
        yuva.setAttribute('aria-label', tr('Sağ kanat yuvası', 'Right wing slot'));
        koy(yuva, rx, sl.solY, sl.boyut, sl.boyut);
        if (seciliTepsiId !== null) yuva.classList.add('aktif');
        yuva.addEventListener('click', () => {
          if (mesgul || seciliTepsiId === null) return;
          const item = tepsiYamalari.find((x) => x.id === seciliTepsiId);
          if (item) yamayiKoy(item, sl.id);
        });
        sagKatman.append(yuva);
      } else {
        // Yerleşik sağ kanat yaması — üçgense dokununca 90° döner; değilse veya dışarı sürükleyince tepsiye çıkar!
        const btn = dokunDugme(
          YAMA_SRC[yerlesik.tip],
          `${tr(YAMA_AD[yerlesik.tip].tr, YAMA_AD[yerlesik.tip].en)} (${
            yerlesik.tip === 'ucgen' ? tr('Döndür', 'Rotate') : tr('Çıkar', 'Remove')
          })`,
        );
        koy(btn, rx, sl.solY, sl.boyut, sl.boyut);
        btn.style.rotate = `${yerlesik.aci}deg`;

        let bas: [number, number] | null = null;
        let mesafe = 0;
        btn.addEventListener('pointerdown', (e) => {
          if (mesgul) return;
          e.preventDefault();
          ipucu.gizle();
          btn.setPointerCapture(e.pointerId);
          bas = [e.clientX, e.clientY];
          mesafe = 0;
          btn.classList.add('tutulu');
        });
        btn.addEventListener('pointermove', (e) => {
          if (!bas) return;
          const dx = (e.clientX - bas[0]) / olcekAl();
          const dy = (e.clientY - bas[1]) / olcekAl();
          mesafe = Math.max(mesafe, Math.hypot(dx, dy));
          if (mesafe > 18) koy(btn, rx + dx, sl.solY + dy);
        });
        const birak = () => {
          if (!bas) return;
          bas = null;
          btn.classList.remove('tutulu');
          if (mesafe < 18) {
            if (yerlesik.tip === 'ucgen') {
              // 90° döndürerek aynalama!
              yerlesik.aci = (yerlesik.aci + 90) % 360;
              efektCal('kay', 1.15, 0.85);
              sahneyiCiz();
            } else {
              // Tepsiye çıkar!
              sagYerlesim[sl.id] = null;
              tepsiYamalari.push(yerlesik);
              efektCal('kay', 1.05, 0.75);
              sahneyiCiz();
            }
            return;
          }
          // Dışarı sürüklendiyse tepsiye al
          sagYerlesim[sl.id] = null;
          tepsiYamalari.push(yerlesik);
          efektCal('kay', 1.05, 0.75);
          sahneyiCiz();
        };
        btn.addEventListener('pointerup', birak);
        btn.addEventListener('pointercancel', birak);
        sagKatman.append(btn);
      }
    }

    // 2. Tepsideki yamalar (gerçek sürükle-bırak + tek dokunuş!)
    const n = tepsiYamalari.length;
    const aralik = 128;
    const basX = 800 - ((n - 1) * aralik) / 2;
    tepsiYamalari.forEach((item, idx) => {
      const tx = Math.round(basX + idx * aralik - 48);
      const ty = 816;
      const btn = dokunDugme(
        YAMA_SRC[item.tip],
        tr(YAMA_AD[item.tip].tr, YAMA_AD[item.tip].en),
        undefined,
        seciliTepsiId === item.id ? 'vurgulu' : '',
      );
      koy(btn, tx, ty, 96, 96);
      btn.style.rotate = `${item.aci}deg`;
      btn.disabled = mesgul;

      let bas: [number, number] | null = null;
      let mesafe = 0;
      btn.addEventListener('pointerdown', (e) => {
        if (mesgul) return;
        e.preventDefault();
        ipucu.gizle();
        btn.setPointerCapture(e.pointerId);
        bas = [e.clientX, e.clientY];
        mesafe = 0;
        btn.classList.add('tutulu');
      });
      btn.addEventListener('pointermove', (e) => {
        if (!bas) return;
        const dx = (e.clientX - bas[0]) / olcekAl();
        const dy = (e.clientY - bas[1]) / olcekAl();
        mesafe = Math.max(mesafe, Math.hypot(dx, dy));
        if (mesafe > 12) koy(btn, tx + dx, ty + dy);
      });
      const birak = (e: PointerEvent) => {
        if (!bas) return;
        bas = null;
        btn.classList.remove('tutulu');
        if (mesafe < 14) {
          seciliTepsiId = seciliTepsiId === item.id ? null : item.id;
          efektCal('tak', 1.22, 0.75);
          sahneyiCiz();
          return;
        }
        const sr = kok.getBoundingClientRect();
        const sx = (e.clientX - sr.left) / olcekAl() - 490;
        const sy = (e.clientY - sr.top) / olcekAl() - 92;
        // En yakın sağ kanat slotunu bul
        let hedef: SlotTanim | null = null;
        let enYakin = 135;
        for (const sl of ayar.slotlar) {
          const cx = sagSlotX(sl) + sl.boyut / 2;
          const cy = sl.solY + sl.boyut / 2;
          const d = Math.hypot(sx - cx, sy - cy);
          if (d < enYakin) {
            enYakin = d;
            hedef = sl;
          }
        }
        if (hedef) {
          yamayiKoy(item, hedef.id);
        } else {
          efektCal('kay', 0.95, 0.55);
          sahneyiCiz();
        }
      };
      btn.addEventListener('pointerup', birak);
      btn.addEventListener('pointercancel', birak);
      tepsiKatman.append(btn);
    });

    ucurBtn.disabled = mesgul;
  }

  async function ucurtmayiDene() {
    if (mesgul) return;
    mesgul = true;
    ipucu.gizle();
    duru.hidden = true;
    sersem.hidden = true;
    agacKasket.hidden = true;
    ucurBtn.disabled = true;

    const ayar = duraklar[aktifDurak];
    let eksikVar = false;
    let yanlisVar = false;

    for (const sl of ayar.slotlar) {
      const y = sagYerlesim[sl.id];
      if (!y) {
        eksikVar = true;
      } else if (y.tip !== sl.tip || !aciEslesirMi(sl.tip, sl.solAci, y.aci)) {
        yanlisVar = true;
      }
    }

    efektCal('uc', 1.1, 0.9);

    if (eksikVar) {
      // EKSİK KANAT KOMEDİSİ: Uçurtma yan yatıp Dede Hasan'ın kasketini kapar ve ağaca asar!!
      hataSayisi++;
      ucurtmaKap.style.left = px(670);
      ucurtmaKap.style.top = px(-10);
      ucurtmaKap.style.rotate = '34deg';
      ucurtmaKap.style.scale = '0.72';
      await bekle(620);
      if (durduruldu) return;
      dede.src = '/assets/matematik/hat2/dede-kel-sasir.webp';
      esnekVur(dede, 1.1);
      efektCal('yay', 0.95, 1);
      efektCal('kikir', 1, 0.95);
      await parabolUcur(kok, '/assets/matematik/uctu/kasket.webp', [1215, 435], [1316, 214], {
        w: 92,
        h: 62,
        yay: 110,
        sureMs: 460,
        don: 360,
      });
      if (durduruldu) return;
      agacKasket.hidden = false;
      esnekVur(agacKasket, 1.15);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'ucurtma_sapka',
        'Ayy! Sağ kanat eksik kaldı, uçurtma yan yatıp Dede’nin kasketini ağaca astı!',
        'Oops! A missing patch made the kite tilt and hang Grandpa’s cap on the tree!',
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          'Sol kanattaki her şeklin tam karşısına aynı şekli yerleştir!',
          'Place the matching shape directly across from each shape on the left wing!',
        );
      }
      await bekle(1750);
      if (durduruldu) return;
      ucurtmaKap.style.left = px(490);
      ucurtmaKap.style.top = px(92);
      ucurtmaKap.style.rotate = '0deg';
      ucurtmaKap.style.scale = '1';
      dede.src = '/assets/matematik/uctu/dede-dur.webp';
      agacKasket.hidden = true;
      mesgul = false;
      sahneyiCiz();
      return;
    }

    if (yanlisVar) {
      // YANLIŞ YAMA / YÖN KOMEDİSİ: Uçurtma fırıldak gibi döner, Kino başı dönerek şaşırır!
      hataSayisi++;
      efektCal('yay', 1.15, 1);
      efektCal('kikir', 1.05, 0.95);
      ucurtmaKap.animate(
        [{ rotate: '0deg', scale: 1 }, { rotate: '540deg', scale: 0.94 }, { rotate: '1080deg', scale: 1 }],
        { duration: 920, easing: 'ease-in-out' },
      );
      await bekle(520);
      if (durduruldu) return;
      kino.src = '/assets/matematik/uctu/kino-sasir.webp';
      sersem.hidden = false;
      esnekVur(kino, 1.1);
      duru.src = '/assets/matematik/hat1/duru-goster.webp';
      duru.hidden = false;
      sesliSoyle(
        'ucurtma_firildak',
        'Vızzz! Yama eşleşmedi, uçurtma fırıldak gibi döndü! Aynadaki gibi düzeltelim!',
        'Whirrr! The patches didn’t mirror, so the kite spun like a pinwheel! Let’s fix it!',
      );
      if (hataSayisi >= 2) {
        cerenYardimGoster(
          kok,
          'Yanlış yamaya dokunup çıkar, üçgenin yönü tersse dokunarak ayna gibi çevir!',
          'Tap a wrong patch to remove it, or tap a triangle to rotate it like a mirror!',
        );
      }
      await bekle(1750);
      if (durduruldu) return;
      kino.src = '/assets/matematik/uctu/kino-hazir.webp';
      sersem.hidden = true;
      mesgul = false;
      sahneyiCiz();
      return;
    }

    // TAM SİMETRİ -> UÇURTMA GÖKLERE SÜZÜLÜR!!
    ucurtmaKap.style.top = px(-118);
    ucurtmaKap.style.rotate = '-8deg';
    kino.src = '/assets/matematik/uctu/kino-gul.webp';
    dede.src = '/assets/matematik/uctu/dede-alkis.webp';
    duru.src = '/assets/matematik/hat1/duru-sevin.webp';
    duru.hidden = false;
    efektCal('zil', 1.08, 0.95);
    sesliSoyle(
      'ucurtma_tam',
      'Harika simetri! Uçurtmamız gökyüzünde süzülüyor!',
      'Perfect symmetry! Our kite is soaring high in the sky!',
    );
    kutlamaSac(kok);
    await bekle(1650);
    if (durduruldu) return;

    aktifDurak++;
    if (aktifDurak >= duraklar.length) {
      duraklariGoster(duraklar.length, duraklar.length);
      oyunTamamla('ucurtma');
      sesliSoyle('son', 'Yaşasın! Büyük Piknik Finali zamanı!', 'Hooray! Time for the Picnic Finale!');
      bitisCubugu(
        kok,
        () => {
          aktifDurak = 0;
          durakBaslat();
        },
        {
          etiketTr: 'Piknik Finali!',
          etiketEn: 'Picnic Finale!',
          git: () => git('final-piknik'),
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
    seciliTepsiId = null;
    duru.hidden = true;
    sersem.hidden = true;
    agacKasket.hidden = true;
    kino.src = '/assets/matematik/uctu/kino-hazir.webp';
    dede.src = '/assets/matematik/uctu/dede-sag-kasket.webp';
    ucurtmaKap.style.transition = 'none';
    ucurtmaKap.style.left = px(490);
    ucurtmaKap.style.top = px(92);
    ucurtmaKap.style.rotate = '0deg';
    ucurtmaKap.style.scale = '1';
    void ucurtmaKap.offsetWidth;
    ucurtmaKap.style.transition = 'top 0.9s cubic-bezier(0.22, 1.15, 0.36, 1), left 0.8s ease, rotate 0.65s ease, scale 0.65s ease';

    tepsiYamalari = ayar.tepsi.map((t) => ({ id: sonrakiId++, tip: t.tip, aci: t.aci }));
    sagYerlesim = {};
    for (const sl of ayar.slotlar) {
      const on = ayar.onYukluSag?.[sl.id];
      sagYerlesim[sl.id] = on ? { id: sonrakiId++, tip: on.tip, aci: on.aci } : null;
    }

    sahneyiCiz();
    sesliSoyle(ayar.sesAnahtar, ayar.baslikTr, ayar.baslikEn);
    ipucu.kur(760, 860, 90, -340, 4200);
  }

  durakBaslat();

  return () => {
    durduruldu = true;
    ipucu.gizle();
  };
}
