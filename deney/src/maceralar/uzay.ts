import { sinir, type Ciz } from './sahne';
export function roket(): Ciz {
  const baslangic = 442,
    ipY = 291;
  let hava = 0,
    hacim = 0,
    tur = 0,
    ucus = -1,
    varisAni = -1;
  let ilkMesafe = 0,
    sonMesafe = 0,
    sonPompa = -3,
    serbest = false;
  let piston = 0, altVurus = false, suruklendi = false;
  return (s) => {
    if (ucus >= 0) ucus = sinir(ucus + s.dt * 0.82);
    const menzil = 90 + 88 * hava;
    const hedefHacim = hava * (ucus < 0 ? 1 : Math.max(0, 1 - ucus * 1.3));
    hacim += (hedefHacim - hacim) * (1 - Math.exp(-s.dt * 11));
    const x = baslangic + (ucus < 0 ? 0 : (1 - (1 - ucus) ** 2) * menzil);
    for (const px of [72, 900]) s.ciz('ip-diregi', px, 375, 85, 192);
    for (const [a, b] of [
      [72, 108],
      [290, 900],
    ])
      s.serit('ip', [[a, ipY], [b, ipY]], 6, 0);

    // Ölçüt pipetin ortasıdır. Balon boşalırken uzunluğu değişse de birinci işaret kaymaz.
    for (const [iz, ad] of [
      [ilkMesafe, 'roket-ilk-iz'],
      [sonMesafe, 'roket-son-iz'],
    ] as const)
      if (iz) s.ciz(ad, iz + 5, 408, 30, 90); // ayağı yere basar

    const balonEn = 125 + hacim * 28;
    const govde = hacim < 0.31 ? 'roket-balon-sonuk' : hacim < 1.48 ? 'roket-balon-az' : 'roket-balon-dolu';
    const boyOrani = hacim < 0.31 ? 146 / 660 : hacim < 1.48 ? 176 / 660 : 236 / 660;
    const balonBoy = balonEn * boyOrani,
      balonUst = ipY + 10;
    const agiz = { x: x - balonEn / 2 + 2, y: balonUst + balonBoy * 0.51 };

    // Pipet ipe geçirilir. Hortum pompada kalır ve mandal açılınca balondan ayrılır.
    const soket = { x: 453, y: 428 };
    const geri = ucus < 0 ? 0 : sinir(ucus * 4);
    // Mandal açılınca hortum pompanın yanına, yere iner
    const ucX = (1 - geri) * agiz.x + geri * 556;
    const ucY = (1 - geri) * agiz.y + geri * 447;
    s.serit(
      'hortum-mavi',
      s.egri([[soket.x, soket.y], [soket.x + 98 - 58 * geri, soket.y + 4], [ucX - 58 + 13 * geri, ucY + 66 - 52 * geri], [ucX, ucY]]),
      9
    );
    if (ucus > 0 && ucus < 0.81) {
      const uflik = (s.zaman * 3) % 1;
      s.ciz('uflik', agiz.x - 24 - uflik * 12, agiz.y, 42 + uflik * 10, 28 + uflik * 7, 0, 1 - uflik * 0.7);
    }
    s.ciz(govde, x, balonUst + balonBoy / 2, balonEn, balonBoy);
    s.ciz('roket-pipet', x, ipY + 8.5, 121, 30);
    if (!s.basili('hava')) piston = 0;
    const basinc = Math.max(piston, Math.sin(Math.PI * sinir((s.zaman - sonPompa) / 0.47)));
    s.ciz('pompa-piston', 391, 395 + 16 * basinc, 44, 37);
    s.ciz('pompa-govde', 407, 432, 94, 44);

    const tekrarDolabilir = s.bitti && ucus === 1;
    if (ucus < 0 || tekrarDolabilir) {
      const doldur = () => {
        if (tekrarDolabilir) {
          serbest = true;
          hava = 0;
          hacim = 0;
          ucus = -1;
          varisAni = -1;
        }
        if (hava >= (tur ? 3 : 1)) return;
        hava++;
        sonPompa = s.zaman;
        s.ses('puf');
      };
      s.hedef({
        id: 'hava',
        ad: tekrarDolabilir ? 'Balonu yeniden doldur' : 'Balona hava doldur',
        x: 397,
        y: 414,
        w: 104,
        h: 90,
        // Balon yeterince doluysa sıra mandalda: el ve parıltı oraya geçer.
        ipucu: hava < (tur && !serbest ? 2 : 1),
        sonucSonrasi: true,
        bas: () => { altVurus = false; suruklendi = false; },
        kay: (p, q) => {
          const inis = p.y - q.y;
          if (Math.abs(inis) > 8) suruklendi = true;
          piston = sinir(inis / 39);
          if (piston > 0.88 && !altVurus) {
            altVurus = true;
            doldur();
          } else if (piston < 0.2) altVurus = false;
        },
        birak: (p, q) => {
          if (!suruklendi && Math.hypot(p.x - q.x, p.y - q.y) < 10) doldur();
          piston = 0;
        },
        sec: doldur,
      });
    }
    if (ucus < 0 && hava >= (tur && !serbest ? 2 : 1)) {
      s.ciz('mandal', agiz.x + 4, agiz.y + 3, 42, 32, 0.15);
      s.hedef({
        id: 'birak',
        ad: 'Mandalı bırak',
        x: agiz.x + 5,
        y: agiz.y,
        w: 90,
        h: 85,
        ipucu: true,
        sonucSonrasi: true,
        sec: () => {
          ucus = 0;
          s.ses('uc');
        },
      });
    }
    if (ucus !== 1) return;
    if (varisAni < 0) {
      varisAni = s.zaman;
      if (tur === 0) ilkMesafe = x;
      else sonMesafe = x;
      s.ses('ting');
    }
    if (s.zaman - varisAni < 0.85) return;
    if (tur === 0) {
      tur = 1;
      ucus = -1;
      varisAni = -1;
      hava = 0;
      s.anlat('ma-roket-ikinci');
    } else s.bitir();
  };
}
export function evre(): Ciz {
  let theta = 0.2,
    ilk = 0;
  let yorungedenTutuldu = false;
  const bulunan = new Set<number>(),
    muhurAni = [-9, -9, -9];
  let karsiyaCagirildi = false;
  return (s) => {
    // Loş tarafta da aydınlatmanın yönü görünür. Toptaki aydınlık yarı daima fenere bakar.
    // Demet uca doğru usulca söner, kenarı bıçak gibi kesilmez.
    // Dilimler tam piksele oturur ki aralarında çizgi görünmesin.
    const piksel = s.ctx.canvas.width / 1000;
    const kenar = (i: number) => Math.round((324 + i * 9.85) * piksel) / piksel;
    for (let i = 0; i < 40; i++) {
      s.ctx.save();
      s.ctx.beginPath();
      s.ctx.rect(kenar(i), 210, kenar(i + 1) - kenar(i), 202);
      s.ctx.clip();
      s.ciz('isik-demeti', 521, 311, 394, 197, 0, 0.62 * sinir((40 - i) / 24));
      s.ctx.restore();
    }
    s.ciz('fener-ayagi', 264, 384, 121, 100);
    s.ciz('fener', 270, 319, 152, 94);
    const cx = 540,
      cy = 303;
    s.ciz('cark-ayagi', cx, 369, 161, 135);
    s.ciz('yorunge', cx, cy, 304, 132);
    s.ciz('dunya', cx, cy, 51, 51);
    const orbX = cx + 149 * Math.cos(theta),
      orbY = cy + 61 * Math.sin(theta);
    s.ay(orbX, orbY, 19, 0);
    const x = 554,
      y = 137,
      r = 63;
    s.ciz('ay-gozlem-paneli', x, y, 290, 170);
    s.ciz('dunya', x - 114, y + 49, 26, 26);
    if (s.onizleme) return;
    // Topun aydınlık yarısının Dünya'dan görülen kesiti. Fener hep solda.
    const f = Math.cos(theta);
    s.ay(x, y, r, f, Math.sin(theta) < 0);
    const index = f > 0.88 ? 0 : Math.abs(f) < 0.23 ? 1 : f < -0.5 && f > -0.91 ? 2 : -1;
    if (index >= 0 && !bulunan.has(index)) {
      bulunan.add(index);
      muhurAni[index] = s.zaman;
      if (s.zaman > 0.5) s.ses('ting');
    }
    // Üç küçük gözlem mührü. Çocuk gördüğü şekli, renkleri ayırt edemese de tanır; bulduğu ay hoplayıp parlar.
    for (let i = 0; i < 3; i++) {
      const gecen = sinir((s.zaman - muhurAni[i]) / 0.5);
      const boy = 15 + (bulunan.has(i) ? 3 + Math.sin(gecen * Math.PI) * 9 : 0);
      s.ay(494 + i * 48, 439, boy, [1, 0, -0.62][i], false, bulunan.has(i) ? 1 : 0.32);
    }
    const ilerlet = () => {
      theta += Math.PI / 6;
    };
    s.hedef({
      id: 'yorunge',
      sonucSonrasi: true,
      ad: 'Ay topunu yörüngede dolaştır',
      x: 540,
      y: 302,
      w: 360,
      h: 143,
      ipucu: true,
      bas: (p) => {
        ilk = theta;
        const yariCap = Math.hypot((p.x - cx) / 149, (p.y - cy) / 61);
        yorungedenTutuldu = yariCap > 0.52;
      },
      kay: (p, q) => {
        if (yorungedenTutuldu) {
          // Elipsin üstündeki top parmağı izler. Ortadan başlanırsa yana çevirme de çalışır.
          theta = Math.atan2((p.y - cy) / 61, (p.x - cx) / 149);
        } else theta = ilk + (p.x - q.x) / 53;
      },
      birak: (p, q) => {
        if (Math.hypot(p.x - q.x, p.y - q.y) < 8) ilerlet();
      },
      sec: ilerlet,
    });
    if (bulunan.size === 3 && !s.bitti) {
      if (Math.cos(theta) > 0.985) {
        s.bitir();
      } else {
        if (!karsiyaCagirildi) {
          karsiyaCagirildi = true;
          s.anlat('ma-evre-karsiya');
        }
        s.halka(cx + 149, cy, 29);
        s.hareketIpucu({ x: orbX, y: orbY }, { x: cx + 149, y: cy });
        s.hedef({
          id: 'dolunay',
          ad: 'Ay topunu fenerin karşısına getir',
          x: cx + 149,
          y: cy,
          w: 84,
          h: 88,
          sec: () => {
            theta = 0;
            s.ses('cit');
          },
        });
      }
    }
  };
}
export function dusus(): Ciz {
  let ikinci = false,
    vakum = false,
    t = -1,
    pompa = 0;
  let cekmeAni = -2,
    elPayi = 0,
    ibre = 0;
  return (s) => {
    if (t >= 0) t += s.dt;
    const b = sinir(t < 0 ? 0 : t * t * 1.6),
      f = vakum ? b : sinir(t < 0 ? 0 : t * 0.49);
    const taban = ikinci ? 416 : 438;
    if (ikinci) s.ciz('hava-tupu', 518, 285, 490, 316);
    else s.ciz('ucus-kancasi', 518, 258, 547, 366);
    // Tüy ve top, bırakılana kadar kancaların tam altında iple asılı durur.
    if (!ikinci && t < 0) {
      s.serit('ip', [[404, 107], [404, 180]], 5, 0);
      s.serit('ip', [[632, 107], [632, 150]], 5, 0);
    }
    s.ciz('tuy', 404 + (!vakum && t >= 0 ? Math.sin(t * 6) * 11 : 0), 185 + (taban - 29 - 185) * f, 84, 89);
    s.ciz('top', 632, 185 + (taban - 38.5 - 185) * b, 77, 77);
    if (!ikinci && f === 1) {
      if (t < 2.7) return;
      ikinci = true;
      t = -1;
      s.anlat('ma-dusus-hava');
      return;
    }
    if (ikinci) {
      // Hortum haznenin sağındaki sarı vanayı pompaya bağlar. İbre her çekişte daha az basınç gösterir.
      s.serit(
        'hortum-mavi',
        [
          ...s.egri([[753, 159], [811, 159], [803, 204], [816, 244]]),
          ...s.egri([[816, 244], [834, 293], [906, 291], [906, 358]]).slice(1),
          ...s.egri([[906, 358], [906, 392], [899, 400], [883, 404]], 12).slice(1),
        ],
        8
      );
      const cekis = s.basili('pompa') ? elPayi : Math.sin(Math.PI * sinir((s.zaman - cekmeAni) / 0.62));
      s.ciz('pompa-piston', 820, 393 - 19 * cekis, 53, 43);
      s.ciz('pompa-govde', 838, 416, 101, 48);
      s.ciz('basinc-kadrani', 826, 412, 44, 44);
      ibre += (pompa - ibre) * (1 - Math.exp(-s.dt * 6));
      const aci = -0.25 - (ibre * (Math.PI - 0.5)) / 2;
      s.ciz('ibre', 826 + 9 * Math.cos(aci), 412 + 9 * Math.sin(aci), 24, 6, aci);
      if (!vakum) {
        const cek = () => {
          pompa++;
          cekmeAni = s.zaman;
          s.ses('puf');
          if (pompa === 2) vakum = true;
          s.anlat(vakum ? 'ma-dusus-birak' : 'ma-dusus-ibre');
        };
        s.hedef({
          id: 'pompa',
          ad: 'Kaptaki havayı pompanın kolunu çekerek çıkar',
          x: 826,
          y: 390,
          w: 120,
          h: 115,
          ipucu: true,
          bas: () => {
            elPayi = 0;
          },
          kay: (p, q) => {
            elPayi = sinir((q.y - p.y) / 43);
          },
          birak: (p, q) => {
            const tap = Math.hypot(p.x - q.x, p.y - q.y) < 14;
            if (tap || elPayi > 0.62) cek();
            elPayi = 0;
          },
          sec: cek,
        });
        return;
      }
    }
    if (t < 0) {
      s.halka(517, 306, 36);
      s.ciz('mandal', 517, 305, 49, 49, -0.34);
      s.hedef({
        id: 'birlikte',
        ad: vakum ? 'Havasız kapta tüyü ve topu bırak' : 'Tüyü ve topu bırak',
        x: 517,
        y: 306,
        w: 112,
        h: 103,
        sec: () => {
          t = 0;
          s.ses('cit');
        },
        ipucu: true,
      });
    }
    if (vakum && f === 1) s.bitir();
  };
}
export function parasut(): Ciz {
  const ucus = [-1, -1];
  const sureler = [1.12, 2.5];
  let sonInis = -1;
  return (s) => {
    s.ciz('ucus-kancasi', 521, 248, 563, 398);
    for (let i = 0; i < 2; i++) {
      const bas = ucus[i],
        p = bas < 0 ? 0 : sinir((s.zaman - bas) / sureler[i]);
      const w = i ? 172 : 96;
      const x = 393 + i * 252 + (i ? 12 : 5) * Math.sin(p * Math.PI * 2),
        ayakY = 232 + p * 207;
      const kubbeAlt = ayakY - 80,
        kubbeH = w * 0.46;
      if (bas < 0)
        s.serit('ip', [[397 + i * 248, 85], [x, kubbeAlt - kubbeH + 2]], 5, 0);
      for (const yon of [-1, 1]) {
        s.serit('ip', [[x + yon * w * 0.44, kubbeAlt - 4], [x + yon * 13, ayakY - 27]], 3.4, 0);
        s.serit('ip', [[x + yon * w * 0.14, kubbeAlt - 4], [x + yon * 13, ayakY - 27]], 3, 0);
      }
      s.ciz('kanopi', x, kubbeAlt - kubbeH / 2, w, kubbeH);
      // İki deneyde oyuncak ve askı noktaları aynı boyda; yalnız kubbe genişliği değişir.
      s.ciz('oyuncak-ayi', x, ayakY - 26, 53, 52);
      if (bas < 0) {
        s.hedef({
          id: 'kanopi-' + i,
          ad: i ? 'Geniş paraşütü bırak' : 'Dar paraşütü bırak',
          x,
          y: 169,
          w: 186,
          h: 171,
          ipucu: true,
          sec: () => {
            ucus[i] = s.zaman;
            s.ses('vuu');
          },
        });
      }
    }
    const ikisiAsili = ucus.every((t) => t < 0);
    const ikisiIndi = ucus.every((t, i) => t >= 0 && s.zaman - t >= sureler[i]);
    if (ikisiAsili || ikisiIndi) {
      // Ortak mandalla iki eş oyuncak aynı yükseklikten, aynı anda bırakılabilir.
      s.halka(519, 293, 34);
      s.ciz('mandal', 519, 292, 49, 49, -0.34);
      s.hedef({
        id: 'cift-mandal',
        ad: 'İki paraşütü aynı anda bırak',
        x: 519,
        y: 293,
        w: 100,
        h: 100,
        sonucSonrasi: true,
        sec: () => {
          ucus.fill(s.zaman);
          sonInis = -1;
          s.ses('cit');
        },
      });
    }
    if (ikisiIndi) {
      if (sonInis < 0) sonInis = s.zaman;
      if (s.zaman - sonInis > 0.35) s.bitir();
    }
  };
}
