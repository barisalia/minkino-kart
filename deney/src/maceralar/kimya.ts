import { sinir, type Ciz, type Nokta } from './sahne';
import { BASIK, boyaKacisi, girdapR } from './sut-kacis';

const sutBoyalari = [
  {
    id: 'boya-mavi',
    renk: 'Mavi',
    ton: '#3478db',
    rafX: 111,
    x: 461,
    y: 420,
  },
  {
    id: 'boya-sari',
    renk: 'Sarı',
    ton: '#efc43b',
    rafX: 231,
    x: 459,
    y: 441,
  },
  {
    id: 'boya-damlasi',
    renk: 'Kırmızı',
    ton: '#e83232',
    rafX: 795,
    x: 543,
    y: 427,
  },
];

// Süt yüzeyi yandan görüldüğü için uzaklıkları ve akışı tabak düzleminde hesaplarız.
function tabakta(nokta: Nokta) {
  const dx = (nokta.x - 500) / 148, dy = (nokta.y - 435) / 37;
  const uzaklik = Math.max(1, Math.hypot(dx, dy));
  return { x: 500 + 148 * dx / uzaklik, y: 435 + 37 * dy / uzaklik };
}

const damlaR = 24;
/** Çizimler ve 600'lük karedeki yarıçapları. Aynı boya getirilince süt yolu üst üste oturur. */
const boyaKareleri = [['sut-damla', 100], ['sut-yayil-1', 146], ['sut-yayil-2', 201], ['sut-yayil-3', 273]] as const;
const boyaAdlari = boyaKareleri.map(([ad]) => ad);
const yumusak = (t: number) => t * t * (3 - 2 * t);

export function sut(): Ciz {
  let sutAni = -1,
    sabunAni = -1,
    sabun = { x: 500, y: 432 };
  let renklerCagrildi = false,
    sabunCagrildi = false;
  const damlalar = new Map<string, Nokta & { an: number }>();
  let kacis = new Map<string, Nokta>();
  const secim = { id: '' };
  return (s) => {
    const c = s.ctx;
    // Boyalar daha süt dökülürken, her karede bir tane hazırlanır; damlarken takılmaz.
    sutBoyalari.some((r) => s.boyaHazirla(boyaAdlari, r.ton));
    const sutPayi = sutAni < 0 ? 0 : sinir((s.zaman - sutAni) / 1.22);
    const dolu = sutPayi === 1;

    s.ciz(dolu ? 'sut-tabagi' : 'sut-tabagi-bos', 500, 443, 443, 184);
    if (!dolu) {
      if (sutAni < 0) {
        s.tasi(
          'sutluk',
          'Tabağa süt dök',
          { x: 787, y: 433 },
          { x: 486, y: 421 },
          99,
          118,
          () => {
            sutAni = s.zaman;
            s.ses('su');
          },
          secim,
          77
        );
      } else {
        const yayilma = sinir((sutPayi - 0.18) / 0.76);
        c.save();
        c.beginPath();
        c.ellipse(431 + 69 * yayilma, 439, 1 + 203 * yayilma, 1 + 76 * yayilma, 0, 0, Math.PI * 2);
        c.clip();
        s.ciz('sut-tabagi', 500, 443, 443, 184);
        c.restore();
        const egim = -0.94 * sinir(sutPayi / 0.2) * sinir((1 - sutPayi) / 0.2);
        const sutlukX = 483,
          sutlukY = 326;
        if (sutPayi > 0.13 && sutPayi < 0.89) {
          // Süt, sürahinin sola bakan ağzından çıkar ve görünür yüzeye ulaşır.
          const dx = -32,
            dy = -45;
          const ax = sutlukX + dx * Math.cos(egim) - dy * Math.sin(egim);
          const ay = sutlukY + dx * Math.sin(egim) + dy * Math.cos(egim);
          s.serit('akinti-ak', [[ax, ay], [ax - 7, ay + 13], [ax - 10, ay + 32], [ax - 10, 436]], 12, 1, '#fffdf5');
        }
        s.ciz('sutluk', sutlukX, sutlukY, 101, 114, egim);
      }
      return;
    }

    if (!renklerCagrildi) {
      renklerCagrildi = true;
      s.anlat('ma-sut-boya');
    }
    const damlaSuresi = sabunAni < 0 ? 0 : s.zaman - sabunAni;
    const ak = sinir((damlaSuresi - 0.52) / 1.94);
    const yayilma = 1 - (1 - ak ** 1.2) ** 2;
    c.save();
    c.beginPath();
    c.ellipse(500, 435, 171, 47, 0, 0, Math.PI * 2);
    c.clip();
    for (const [id, d] of damlalar) {
      const i = sutBoyalari.findIndex((r) => r.id === id);
      const dokum = sinir((s.zaman - d.an - 0.35) / 0.28);
      if (!dokum) continue;
      const son = kacis.get(id) ?? d;
      const r = damlaR * (0.3 + 0.7 * yumusak(dokum)) + (girdapR - damlaR) * yayilma;
      const taraf = i === 1 ? -1 : 1;
      const aci = s.azHareket ? 0 : -taraf * (2.1 * yayilma + 0.1 * Math.max(0, damlaSuresi - 0.52));
      c.save();
      c.translate(d.x + (son.x - d.x) * yayilma, d.y + (son.y - d.y) * yayilma);
      c.scale(taraf, BASIK);
      c.rotate(taraf * aci);
      // Alttaki kare, üstteki tam görününceye kadar durur; boya hiç saydamlaşmaz.
      const sira = 3 * yayilma, kare = Math.min(2, Math.floor(sira)), gecis = sira - kare;
      for (const [n, alfa] of [
        [kare, 1 - yumusak(sinir((gecis - 0.8) / 0.2))],
        [kare + 1, yumusak(sinir(gecis / 0.8))],
      ]) {
        const [ad, yaricap] = boyaKareleri[n];
        s.boya(ad, sutBoyalari[i].ton, (600 * r) / yaricap, alfa);
      }
      c.restore();
    }
    c.restore();

    let hazir = true;
    for (const renk of sutBoyalari) {
      const damla = damlalar.get(renk.id);
      if (!damla) {
        hazir = false;
        s.tasi(
          renk.id,
          renk.renk + ' gıda boyasını damlat',
          { x: renk.rafX, y: 445 },
          { x: renk.x, y: renk.y },
          59,
          93,
          (nokta) => {
            damlalar.set(renk.id, { ...tabakta(nokta), an: s.zaman });
            s.ses('sip');
          },
          secim,
          48,
          {
            secilinceHalka: true,
            kabulElipsi: { x: 500, y: 432, rx: 169, ry: 51 },
          }
        );
      } else if (s.zaman - damla.an < 0.55) {
        hazir = false;
        const t = sinir((s.zaman - damla.an) / 0.42);
        s.ciz(renk.id, damla.x, damla.y - 83, 36, 61, Math.PI);
        if (t < 1) s.damla(damla.x, damla.y - 53 + 53 * t * t, 13, renk.ton);
      }
    }
    if (!hazir) return;
    if (!sabunCagrildi) {
      sabunCagrildi = true;
      s.anlat('ma-sut-sabun');
    }
    const sabunuDamlat = (p: Nokta) => {
      sabun = tabakta(p);
      sabunAni = s.zaman;
      const idler = sutBoyalari.map((r) => r.id);
      const yerler = boyaKacisi(idler.map((id) => damlalar.get(id)!), sabun);
      kacis = new Map(idler.map((id, i) => [id, yerler[i]]));
      s.ses('sip');
    };
    if (sabunAni < 0) {
      s.tasi(
        'damlalik',
        'Bir damla sabunu süte dokundur',
        { x: 770, y: 445 },
        { x: 485, y: 432 },
        63,
        126,
        sabunuDamlat,
        secim,
        44,
        {
          aci: 0.78,
          kabulElipsi: { x: 500, y: 435, rx: 169, ry: 47 },
          digerHedef: {
            id: 'sag',
            ad: 'Sabunu tabağın sağ kenarına damlat',
            nokta: { x: 588, y: 430 },
            yerlesti: sabunuDamlat,
          },
        }
      );
    } else if (damlaSuresi < 0.52) {
      s.ciz('damlalik', sabun.x, sabun.y - 110, 51, 111);
      s.damla(sabun.x, sabun.y - 56 + 56 * (damlaSuresi / 0.52) ** 2, 13, '#8eddea');
    }
    if (ak >= 1) s.bitir();
  };
}

export function lahana(): Ciz {
  const secim = { id: '' };
  let limon = false,
    toz = false,
    sol = 0,
    sag = 0;
  return (s) => {
    sol = sinir(sol + (limon ? s.dt : 0));
    sag = sinir(sag + (toz ? s.dt : 0));
    s.bardak(383, 331, 140, `hsl(${275 + 76 * sol} ${66 + 7 * sol}% ${60 - 5 * sol}%)`, 0.75);
    s.bardak(623, 331, 140, 'hsl(' + (275 - 99 * sag) + ' 66% 59%)', 0.75);
    if (!limon)
      s.tasi(
        'limon',
        'Limonu ilk bardağa sık',
        { x: 315, y: 455 },
        { x: 383, y: 270 },
        95,
        79,
        () => (limon = true),
        secim,
        71
      );
    else if (sol < 0.92) {
      s.ciz('limon', 383, 215, 78, 63, -0.45);
      s.damla(380, 241 + ((sol * 2) % 1) * 50, 12, '#ffdf60');
    }
    if (!toz)
      s.tasi(
        'karbonat',
        'Karbonatı öteki bardağa dök',
        { x: 665, y: 456 },
        { x: 623, y: 267 },
        123,
        79,
        () => (toz = true),
        secim,
        71
      );
    else if (sag < 0.92) {
      s.ciz('karbonat', 657, 222, 100, 62, -0.55);
      for (let j = 0; j < 9; j++)
        s.tane(617 + (j % 3) * 6, 239 + ((sag * 1.5 + j / 9) % 1) * 57, 6, '#fff8df', 1, j);
    }
    if (sol >= 1 && sag >= 1) s.bitir();
  };
}
export function gaz(): Ciz {
  let sirke = false,
    dolum = 0,
    takili = false,
    karisti = false,
    gazSuresi = 0,
    ilerle = 0,
    eg = 0;
  const secim = { id: '' };
  return (s) => {
    if (karisti) {
      gazSuresi += s.dt;
      ilerle = sinir((gazSuresi - 0.22) * 0.59);
    }
    if (sirke) dolum = sinir(dolum + s.dt * 1.1);
    if (dolum < 1) {
      if (dolum > 0) {
        s.sivi(535, 419 - dolum * 40, 420, 340, 40, 33, '#ffe6a2');
      }
      s.ciz('sise-bos', 535, 336, 145, 182);
      if (!sirke) {
        s.tasi(
          'sirke-surahisi',
          'Sirkeyi şişeye dök',
          { x: 322, y: 393 },
          { x: 535, y: 241 },
          92,
          100,
          () => {
            sirke = true;
            s.ses('su');
          },
          secim,
          76
        );
      } else {
        s.ciz('sirke-surahisi', 574, 190, 90, 96, -0.55);
        s.serit('akinti-ak', [[538, 189], [535, 205], [535, 247]], 8, 1, '#ffdf8c');
      }
      return;
    }
    s.ciz('sise', 535, 336, 145, 182);
    if (!takili) {
      s.tasi(
        'mandalina-balonu',
        'Karbonatlı balonu şişenin ağzına geçir',
        { x: 700, y: 438 },
        { x: 535, y: 243 },
        106,
        60,
        () => {
          takili = true;
          s.ses('cit');
        },
        secim,
        74
      );
      return;
    }
    const w = 45 + ilerle * 135,
      h = 45 + ilerle * 105;
    // Ağzı şişeye geçirilen balon aynı noktadan doğrulur; gövdesi gaz çıktıkça şişer.
    const dogrulma = sinir(ilerle / 0.24),
      sislik = sinir((ilerle - 0.27) / 0.32);
    if (dogrulma < 1) {
      const aci = -0.38 + eg + 1.6 * dogrulma;
      s.ciz(
        'mandalina-balonu',
        535 - 33 * Math.cos(aci),
        245 - 33 * Math.sin(aci),
        74,
        42,
        aci,
        1 - dogrulma
      );
    }
    if (dogrulma > 0 && sislik < 1)
      s.ciz('balon-yari-dik', 535, 246 - h / 2, w, h, 0, dogrulma * (1 - sislik));
    if (sislik > 0) s.ciz('balon-dik', 535, 246 - h / 2, w, h, 0, sislik);
    if (karisti) {
      const etkinlik = sinir(gazSuresi / 0.36) * sinir((4.2 - gazSuresi) / 1.9);
      for (let i = 0; i < Math.floor(16 * etkinlik); i++) {
        const t = (gazSuresi * 0.87 + i * 0.077) % 1;
        s.tane(508 + ((i * 17) % 54), 416 - t * 41, 3.4 + t * 4.6, '#fff5d5', 1, i);
      }
      // Kabarcıklar sıvıdan yüzeye çıkar. Balona geçen gaz baş boşluğunda görünmez.
      const kabarma = sinir(gazSuresi / 1.18) * sinir((5.1 - gazSuresi) / 2.8);
      if (kabarma > 0) {
        const kare = kabarma < 0.32 ? 'gaz-kopuk-ilk' : kabarma < 0.73 ? 'gaz-kopuk-orta' : 'gaz-kopuk-dolu';
        const yukseklik = 4 + 15 * kabarma;
        s.ciz(kare, 535, 380 - yukseklik / 2, 71, yukseklik, 0, sinir(kabarma * 5));
      }
    }
    const dok = () => {
      karisti = true;
      s.ses('kabarcik');
    };
    if (!karisti)
      s.hedef({
        id: 'kaldir',
        ad: 'Balonu kaldır ve karbonatı dök',
        x: 511,
        y: 224,
        w: 150,
        h: 112,
        ipucu: true,
        kay: (p, q) => {
          eg = sinir((q.y - p.y) / 75);
        },
        birak: (p, q) => {
          if (q.y - p.y > 25 || Math.abs(q.y - p.y) < 8) dok();
        },
        sec: dok,
      });
    if (ilerle >= 1) s.bitir();
  };
}
export function karisim(): Ciz {
  const adlar = ['yag', 'tuz', 'kum'],
    secim = { id: '' };
  const kaplar = ['yag-agzi-acik', 'tuz', 'kum'];
  const dokenKap = ['yag-doker', 'tuz-kase-yatik', 'kum-kurek-yatik'];
  const dokulmeAni = [-1, -1, -1],
    sonKaristirma = [-8, -8, -8],
    oran = [0, 0, 0];
  let karistirma = 0;
  return (s) => {
    adlar.forEach((ad, i) => {
      const x = 320 + 180 * i;
      const eklendi = dokulmeAni[i] >= 0;
      const dokum = eklendi ? sinir((s.zaman - dokulmeAni[i]) / 0.85) : 0;
      const yeniden = 1 - sinir((s.zaman - sonKaristirma[i]) / 2.4);
      if (eklendi && dokum > 0.35) oran[i] = sinir(oran[i] + s.dt * (i === 1 ? karistirma : 0.9));
      s.bardak(x, 332, 140, '#a6def3', 0.74);
      if (i === 0 && dokum > 0.25) {
        const t = oran[i] * (1 - 0.87 * yeniden),
          y = 304 - 16 * t;
        if (yeniden > 0) {
          for (let j = 0; j < 18; j++) {
            const px = x - 31 + ((j * 23) % 62) + 3 * Math.sin(s.zaman * 5 + j);
            const py = 305 + (12 + ((j * 13) % 57)) * yeniden;
            s.tane(px, py, 5 + 2 * (j % 3), '#ffcf5c', 1, j);
          }
        }
        s.renkli('yuzey-ak', '#ffcf5c', x, 304, 88, 10);
        s.sivi(x, y, 304, 278, 46, 44, '#ffcf5c');
      }
      if (i === 1 && dokum > 0.25)
        for (let j = 0; j < Math.floor(15 * sinir((dokum - 0.25) / 0.7)); j++)
          s.tane(x - 28 + ((j * 13) % 51), 318 + ((j * 7) % 48), 6, '#ffffff', 1 - oran[i], j);
      if (i === 2 && dokum > 0.25) {
        const t = oran[i] * (1 - yeniden),
          sol = x - 36,
          taban = 389;
        for (let j = 0; j < Math.floor(40 * sinir((dokum - 0.25) / 0.7)); j++) {
          const px = sol + ((j * 17) % 72),
            yer = taban - 5 * Math.cos((px - x) / 42);
          const bas = 312 + ((j * j * 7 + j * 31) % 55);
          s.tane(px, bas + (yer - bas) * t, 5 + (j % 2), '#e0b06a', 1, j);
        }
        if (t > 0.35) {
          const boy = 19 * ((t - 0.35) / 0.65);
          s.renkli('kum-yigini', '#ffffff', x, taban + 3 - boy / 2, 74, boy);
        }
        s.ciz('bardak', x, 332, 105, 140);
      }
      if (!eklendi)
        s.tasi(
          ad,
          ['Yağı suya dök', 'Tuzu suda çöz', 'Kumu suya dök'][i],
          { x, y: 459 },
          { x, y: 286 },
          112,
          83,
          () => {
            dokulmeAni[i] = s.zaman;
            s.ses(i === 0 ? 'su' : 'cit');
          },
          secim,
          63,
          { resim: kaplar[i] }
        );
      else if (dokum < 1) {
        // Kabın açık dudağı bardağın üzerinde kalır. Akışın sonu su yüzeyine ulaşır.
        s.ciz(dokenKap[i], x + 43, 213, 102, 75);
        const agizY = i === 1 ? 225 : i === 2 ? 248 : 237;
        if (i === 0) {
          const sonY = agizY + (304 - agizY) * sinir(dokum * 3);
          s.serit('akinti-ak', [[x - 5, agizY], [x - 7, agizY + 12], [x - 7, sonY]], 8, 1, '#ffcf5c');
        } else {
          for (let j = 0; j < 15; j++) {
            const p = (dokum * 2.4 + j / 15) % 1;
            if (p > dokum * 3) continue;
            s.tane(x - 3 + 5 * Math.sin(j * 13), agizY + (310 - agizY) * p * p, 5.5, i === 1 ? '#fffbea' : '#e0b06a', 1, j);
          }
        }
      } else {
        s.ciz(kaplar[i], x, 448, 67, 49);
      }
      if (s.bitti) {
        if (yeniden > 0.65) s.ciz('karisim-kasigi', x + 22 + 12 * Math.sin(s.zaman * 12), 296, 88, 68, -0.15);
        s.hedef({
          id: 'yeniden-karistir-' + ad,
          ad: ['Yağlı suyu yeniden karıştır', 'Tuzlu suyu yeniden karıştır', 'Kumlu suyu yeniden karıştır'][
            i
          ],
          x,
          y: 335,
          w: 119,
          h: 151,
          sonucSonrasi: true,
          sec: () => {
            sonKaristirma[i] = s.zaman;
            s.ses('kasik');
          },
        });
      }
    });
    if (dokulmeAni[1] >= 0 && s.zaman - dokulmeAni[1] >= 0.85 && oran[1] < 1) {
      const baslat = () => {
        if (karistirma === 0) s.ses('kasik');
        karistirma = 0.85;
      };
      s.ciz('karisim-kasigi', 530 + Math.sin(oran[1] * 16) * 10, 288, 100, 77, -0.2);
      s.hedef({
        id: 'karistir',
        ad: 'Kaşığı çevir ve tuzu karıştır',
        x: 530,
        y: 288,
        w: 131,
        h: 107,
        sec: baslat,
        kay: baslat,
        ipucu: true,
      });
    }
    if (oran.every((o) => o === 1)) s.bitir();
  };
}
