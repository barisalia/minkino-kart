import { sinir, type Ciz } from './sahne';

export const finalZemini: Record<string, string> = {
  gokkusagi: 'hediyeden-once',
  bulut: 'yagmurdan-once',
  mutfak: 'limonatadan-once',
  uzay: 'ay-yuzeyi',
};
const alkisSonlari = [0.32, 0.5, 0.65, 0.88, 1.02, 1.37];
const ayAdimSonlari = [0.23, 0.5, 0.84, 1.09, 1.32, 1.65];
const kokuSonlari = [0.42, 0.7, 1.3, 1.625, 2.365, 2.945];
function hareketKaresi(sonlar: number[], sure: number) {
  const i = sonlar.findIndex((son) => sure < son);
  return i === -1 ? sonlar.length - 1 : i;
}

function dogumGunuIsigi(): Ciz {
  let ayar = 0, gorunen = 0, ilk = 0, bekledi = 0, kademe = 0, suruklendi = false;
  return (s) => {
    const x = 246, y = 361;
    gorunen += (ayar - gorunen) * (1 - Math.exp(-s.dt * 10));
    if (gorunen > 0.001) {
      const c = s.ctx;
      c.save();
      c.beginPath();
      c.rect(0, 0, 319 + 681 * gorunen, 400);
      c.clip();
      s.ciz('duvarda-renkler', 500, 281.25, 1000, 562.5, 0, Math.min(1, gorunen * 4));
      c.restore();
    }
    if (ayar === 1) {
      bekledi += s.dt;
      if (bekledi > 0.52) s.bitir();
    } else bekledi = 0;
    s.hareketIpucu({ x, y }, { x: x + 135, y });
    const cevir = (deger: number) => {
      ayar = sinir(deger);
      const yeni = Math.floor(ayar * 3 + 0.001);
      if (yeni !== kademe) s.ses(yeni === 3 ? 'pirilti' : 'tik');
      kademe = yeni;
    };
    s.hedef({
      id: 'hediye-ac', ad: 'Kino ile ışığı duvara yay', x, y, w: 148, h: 120, ipucu: true,
      bas: () => { ilk = ayar; suruklendi = false; },
      kay: (p, q) => {
        if (Math.hypot(p.x - q.x, p.y - q.y) > 8) suruklendi = true;
        cevir(ilk + (p.x - q.x) / 135);
      },
      birak: (p, q) => { if (!suruklendi && Math.hypot(p.x - q.x, p.y - q.y) < 9) cevir(ilk + 1 / 3); },
      sec: () => cevir(ayar + 1 / 3),
    });
  };
}

// Üç resimde de tekerlekler, saksılar ve saplar aynı piksellerde.
// Yalnız o anda sulanan başın çizimini değiştir. Diğer iki çiçek yerinde kalır.
const aycicekleri = [
  { x: 354, y: 189, yaricap: 79, bas: 0 },
  { x: 185, y: 225, yaricap: 69, bas: 0.93 },
  { x: 531, y: 209, yaricap: 75, bas: 2.04 },
] as const;

function bahceyiSula(s: Parameters<Ciz>[0], sure: number) {
  const gecis = (t: number) => {
    const p = sinir(t);
    return s.azHareket ? Number(p >= .5) : p * p * (3 - 2 * p);
  };
  const [orta, sol, sag] = aycicekleri;
  const bulutX = orta.x + (sol.x - orta.x) * gecis((sure - .34) / .59)
    + (sag.x - sol.x) * gecis((sure - 1.26) / .78);
  for (const { x, y, yaricap, bas } of aycicekleri) {
    const t = sure - bas;
    if (t < 0) continue;
    if (t >= .39) {
      const c = s.ctx;
      c.save();
      c.beginPath();
      c.rect(x - yaricap, y - yaricap, yaricap * 2, yaricap * 2);
      c.clip();
      s.ciz(t < .86 ? 'cicek-tomurcuk' : 'bahce-cicek', 500, 281.25, 1000, 562.5);
      c.restore();
    }
    // Damla kopunca bulutla birlikte sürüklenmez. Yaprağa gelince sona erer.
    for (let i = 0; i < (s.azHareket ? 3 : 12); i++) {
      const yol = (t - i * .029) / (.39 + (i % 3) * .063);
      if (yol < 0 || yol >= 1) continue;
      const dx = i === 0 ? 0 : (i * 37) % 119 - 59;
      const temas = y + (Math.abs(dx) > 31 ? 44 : -26);
      s.ciz('damla', x + dx, 104 + (temas - 104) * yol * yol, 10, 16, 0, sinir((1 - yol) * 6));
    }
  }
  s.ciz('bulutcuk', bulutX, 72, 172, 85, 0, sinir((2.99 - sure) / .47));
}

export function hediyeAc(id: string): Ciz {
  const isigiAc = id === 'gokkusagi' ? dogumGunuIsigi() : undefined;
  const secim = { id: '' };
  const kaplar = [
    { x: 487, y: 222, sol: 398, sag: 594, ad: 'sürahiye' },
    { x: 328, y: 363, sol: 268, sag: 392, ad: 'sol bardağa' },
    { x: 674, y: 363, sol: 610, sag: 735, ad: 'sağ bardağa' },
  ];
  const limonSikilan = new Set<number>();
  let etkinKap = 0;
  let basladi = false,
    sure = 0,
    inis = -1,
    alkis = 0,
    koku = 0;
  return (s) => {
    const minoyuCiz = () => {
      if (s.bitti || sure >= 2.18) koku += s.dt;
      const kare = s.azHareket ? Number(koku > 0) * 5 : hareketKaresi(kokuSonlari, koku % 6.7);
      // Kaynakta sabit iki ayak (202,508); 1672 px sahnede taban (1298,866).
      s.ciz('mino-cicek-' + kare, 779.4, 276.1, 412, 537.5);
    };
    if (s.bitti) {
      if (id === 'gokkusagi') {
        alkis += s.dt;
        const kare = s.azHareket ? 5 : hareketKaresi(alkisSonlari, alkis % 3.8);
        s.ciz('mila-alkis-' + kare, 694, 336, 265, 328);
      }
      if (id === 'bulut') minoyuCiz();
      return;
    }
    if (basladi) sure += s.dt;
    if (isigiAc) {
      isigiAc(s);
    } else if (id === 'bulut') {
      if (!basladi)
        s.tasi(
          'bulutcuk',
          'Bulutu çiçeklere taşı',
          { x: 576, y: 72 },
          { x: aycicekleri[0].x, y: 72 },
          172,
          85,
          () => {
            basladi = true;
            s.ses('su');
          },
          secim,
          85
        );
      else {
        bahceyiSula(s, sure);
        if (sure > 3.28) s.bitir();
      }
      minoyuCiz();
    } else if (id === 'mutfak') {
      const siradakiKap = kaplar.findIndex((_, n) => !limonSikilan.has(n));
      const kap = kaplar[basladi ? etkinKap : siradakiKap];
      for (let n = 0; n < kaplar.length; n++) {
        const pay = limonSikilan.has(n) ? 1 : basladi && n === etkinKap ? sinir((sure - 0.22) / 0.69) : 0;
        if (!pay) continue;
        const a = kaplar[n],
          c = s.ctx;
        c.save();
        c.beginPath();
        c.rect(a.sol, 0, a.sag - a.sol, 563);
        c.clip();
        s.ciz('renkli-limonata', 500, 281.25, 1000, 562.5, 0, pay);
        c.restore();
      }
      if (!kap) {
        s.bitir();
        return;
      }
      function limonuSik(n: number) {
        etkinKap = n;
        basladi = true;
        sure = 0;
        s.ses('blup');
      }
      if (!basladi) {
        const ikiBardakBos = limonSikilan.has(0) && limonSikilan.size === 1;
        s.tasi(
          'limon',
          'Taze limonu ' + kap.ad + ' sık',
          { x: 915, y: 461 },
          { x: kap.x, y: kap.y },
          82,
          74,
          () => limonuSik(siradakiKap),
          secim,
          67,
          ikiBardakBos
            ? {
                digerHedef: {
                  id: 'sag',
                  ad: 'Limonu sağ bardağa sık',
                  nokta: kaplar[2],
                  yerlesti: () => limonuSik(2),
                },
              }
            : {}
        );
      } else {
        s.ciz('limon', kap.x, kap.y - 40, 68, 63, -0.4);
        for (let j = 0; j < 3; j++) {
          const t = (sure * 1.5 + j / 3) % 1;
          s.damla(kap.x + j * 3, kap.y - 13 + t * 44, 9, '#ffe25b');
        }
        if (sure > 1.07) {
          limonSikilan.add(etkinKap);
          basladi = false;
        }
      }
    } else {
      const penceredeKino = (p: { x: number; y: number }) => s.ciz('kino-kask-yuz', p.x, p.y - 30, 37, 34);
      if (inis < 0)
        s.tasi(
          'ay-modulu',
          'Roketi Ay yüzeyine indir',
          { x: 152, y: 117 },
          { x: 159, y: 326 },
          177,
          246,
          () => {
            inis = s.zaman;
            s.ses('tak');
          },
          secim,
          99,
          { ekCiz: penceredeKino }
        );
      else {
        s.ciz('ay-modulu', 159, 326, 177, 246);
        const gecen = s.zaman - inis;
        if (gecen < 0.32) {
          penceredeKino({ x: 159, y: 326 });
          return;
        }
        const yuruyus = gecen - 0.32,
          p = sinir(yuruyus / 1.65);
        const yer = 455 + 45 * p,
          havada = s.azHareket ? 0 : Math.sin(p * Math.PI) * 31;
        const kare = hareketKaresi(ayAdimSonlari, yuruyus);
        s.ciz('kino-ay-adim-' + kare, 241 + 203 * p, yer - 113 - havada, 215, 269);
        if (p < 1) return;
        if (!basladi)
          s.tasi(
            'bayrak',
            'Bayrağı dik',
            { x: 819, y: 358 },
            { x: 662, y: 336 },
            163,
            257,
            () => {
              basladi = true;
              s.ses('pirilti');
            },
            secim,
            104
          );
        else {
          s.ciz('bayrak', 662, 336, 163, 257);
          if (sure > 0.3) s.bitir();
        }
      }
    }
  };
}
