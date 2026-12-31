import { renkler, sinir, type Ciz } from './sahne';
import { aynaMerkezi, perdeIzi, prizmaCam, prizmaTayfi } from './prizma-isigi';

export function prizma(): Ciz {
  let aci = -0.42,
    ilk = 0,
    sure = 0;
  let oncekiEgim = aci * 0.62,
    tayf = prizmaTayfi(oncekiEgim);
  return (s) => {
    const egim = aci * (aci < 0 ? 0.62 : 0.26);
    if (egim !== oncekiEgim) {
      oncekiEgim = egim;
      tayf = prizmaTayfi(egim);
    }
    const { giris, cikis, orta, sinirlar } = tayf;
    const ortada = Math.abs(orta - perdeIzi.orta) <= perdeIzi.tolerans;
    s.ciz('perde', 684, 320, 270, 178);
    s.ciz('isik-aynasi', aynaMerkezi[0], 399, 70, 46, -0.11);
    s.ciz('optik-stand', prizmaCam.x, 352, 144, 109);
    s.ciz('optik-kristal', prizmaCam.x, prizmaCam.y, prizmaCam.en, prizmaCam.boy, egim);
    s.serit('isin', [[35, 187], aynaMerkezi], 7, 0);
    s.serit('isin', [aynaMerkezi, giris, cikis], 7, 0);
    if (!s.onizleme) {
      const ilkS = sinirlar[0],
        sonS = sinirlar[renkler.length];
      const perdeX = perdeIzi.x;
      s.yelpaze('tayf-serit', [cikis[0], ilkS.cikis[1], sonS.cikis[1]], [perdeX, ilkS.y, sonS.y], 0.5);
      // Yalnız perdenin aydınlanan kısmına tayf düşer.
      const c = s.ctx;
      c.save();
      c.beginPath();
      c.rect(561, 244, 245, 140);
      c.clip();
      s.yelpaze('tayf-serit', [perdeX, ilkS.y, sonS.y], [perdeX + perdeIzi.en, ilkS.y - 2, sonS.y - 2]);
      c.restore();
    }
    if (!s.onizleme) {
      for (const [x, yon] of [
        [perdeIzi.x - 14, 1],
        [perdeIzi.x + perdeIzi.en + 14, -1],
      ]) {
        const boy = ortada ? 30 : 22;
        s.ciz('ibre', x - (boy / 2 - 4) * yon, perdeIzi.orta, boy, boy / 4, yon > 0 ? 0 : Math.PI);
      }
    }
    s.ciz('prizma-dugmesi', prizmaCam.x, 382, 24, 24, aci * 1.7);
    s.hareketIpucu({ x: 432, y: 389 }, { x: 482, y: 389 });
    const degis = (v: number) => {
      aci = sinir(v, -0.48, 0.48);
    };
    const adim = () => degis(aci > 0.38 ? -0.42 : aci + 0.14);
    s.hedef({
      id: 'cevir',
      sonucSonrasi: true,
      ad: 'Üçgen camı çevir',
      x: 450,
      y: 330,
      w: 225,
      h: 145,
      ipucu: true,
      bas: () => {
        ilk = aci;
      },
      kay: (p, q) => degis(ilk + (p.x - q.x) / 260),
      birak: (p, q) => {
        if (Math.abs(p.x - q.x) < 8) adim();
      },
      sec: adim,
    });
    if (ortada) {
      sure += s.dt;
      if (sure > 0.5) s.bitir();
    } else sure = 0;
  };
}

export function kopru(): Ciz {
  const kurulu = [false, false];
  const islaklik = [0, 0];
  const hacim = [0.82, 0, 0.82];
  const mavi = [0, 0, 0.82];
  const kopruler = [0, 1].map(() => ({
    yukseklik: 0, tutus: 0, ilkYukseklik: 0, kisaKaldir: -2, suruklendi: false,
    biriken: 0, dusen: 0, dusenMavi: 0, damlaY: 0, hiz: 0, halkaAni: -2,
  }));
  const yuzey = (bardak: number) => 339 + 153 * (0.412 - 0.8 * hacim[bardak]);
  const karisim = (i: number) => {
    const oran = hacim[i] ? mavi[i] / hacim[i] : 0;
    const sari = [248, 213, 59],
      yesil = [108, 183, 73],
      maviRenk = [72, 170, 225];
    const [a, b] = oran < 0.5 ? [sari, yesil] : [yesil, maviRenk];
    const pay = oran < 0.5 ? oran * 2 : oran * 2 - 1;
    return 'rgb(' + a.map((v, n) => Math.round(v + (b[n] - v) * pay)).join(' ') + ')';
  };
  const secim = { id: '' };
  return (s) => {
    // Her köprü kendi ucundan ıslanır. İki kâğıt aynı anda veya farklı zamanlarda takılabilir.
    for (let i = 0; i < kurulu.length; i++) {
      if (!kurulu[i]) continue;
      const k = kopruler[i];
      const id = i === 0 ? 'kopru-sol' : 'kopru-sag';
      // Kısa dokunuş da aynı kaldırıp bırakma hareketini yapar. İptal edilen
      // bir sürüklemeden sonra kâğıt kendiliğinden camların ağzına oturur.
      const sure = s.zaman - k.kisaKaldir;
      const hedef = s.basili(id) ? k.tutus : sure < 1.35 ? 94 : 0;
      k.yukseklik += (hedef - k.yukseklik) * (1 - Math.exp(-s.dt * 15));
      const ucY = 351 - k.yukseklik;
      const yan = i * 2;
      if (k.dusen > 0) {
        k.hiz += 660 * s.dt;
        k.damlaY += k.hiz * s.dt;
        if (k.damlaY >= yuzey(1)) {
          hacim[1] += k.dusen;
          mavi[1] += k.dusenMavi;
          k.dusen = 0;
          k.halkaAni = s.zaman;
          s.ses('sip');
        }
      }
      if (ucY + 2 < yuzey(yan)) continue;
      islaklik[i] = sinir(islaklik[i] + s.dt * 0.65);
      const fark = hacim[yan] - hacim[1];
      const nereden = fark >= 0 ? yan : 1,
        nereye = fark >= 0 ? 1 : yan;
      if (ucY + 2 < yuzey(nereden)) continue;
      const aktar = Math.min(0.32, Math.abs(fark) * 1.45) * s.dt * sinir((islaklik[i] - 0.94) / 0.06);
      if (!aktar) continue;
      if (nereye === 1 && yuzey(1) - ucY > 5) {
        k.biriken += aktar;
        if (k.biriken >= 0.045 && !k.dusen) {
          k.dusen = Math.min(k.biriken, hacim[yan], Math.abs(fark) / 2);
          k.dusenMavi = k.dusen * mavi[yan] / hacim[yan];
          hacim[yan] -= k.dusen;
          mavi[yan] -= k.dusenMavi;
          k.biriken = 0;
          k.damlaY = ucY;
          k.hiz = 0;
        }
        continue;
      }
      k.biriken = 0;
      const boya = (aktar * mavi[nereden]) / hacim[nereden];
      hacim[nereden] -= aktar;
      hacim[nereye] += aktar;
      mavi[nereden] -= boya;
      mavi[nereye] += boya;
    }
    hacim.forEach((h, i) => s.bardak(340 + i * 160, 339, 153, karisim(i), h));
    kurulu.forEach((varMi, i) => {
      if (!varMi) return;
      const k = kopruler[i], x = 420 + i * 160, y = 291 - k.yukseklik;
      const damlaX = i === 0 ? 474 : 523, renk = i === 0 ? '#f8d53b' : '#48aae1';
      s.islananKagit(x, y, islaklik[i], i === 1);
      if (k.yukseklik > 2) s.ciz('pati-ipucu', x + 16, y - 31, 43, 49, 0, sinir(k.yukseklik / 18));
      if (k.biriken > 0 && yuzey(1) > y + 65) {
        const r = Math.min(5.2, 5.2 * Math.cbrt(k.biriken / 0.045));
        s.damla(damlaX, y + 59 + r * 0.45, r * 2.6, renk);
      }
      if (k.dusen > 0) s.damla(damlaX, k.damlaY, 13, renk);
      const halka = (s.zaman - k.halkaAni) / 0.39;
      if (halka < 1 && !s.azHareket) {
        s.renkli('yuzey-ak', '#ffffff', damlaX, yuzey(1), 8 + 26 * halka, 3 + 4 * halka, 0.8 * (1 - halka));
      }
      const id = i === 0 ? 'kopru-sol' : 'kopru-sag';
      const kaldir = () => { k.kisaKaldir = s.zaman; };
      if (Math.floor(s.zaman / 5.2) % 2 === 0 && kurulu.includes(false))
        s.hareketIpucu({ x, y: y - 46 }, { x, y: y - 121 });
      s.hedef({
        id, ad: (i === 0 ? 'Sarı' : 'Mavi') + ' kâğıt köprüyü kaldır',
        x, y: y - 46, w: 133, h: 83,
        bas: () => { k.ilkYukseklik = k.yukseklik; k.tutus = k.yukseklik; k.suruklendi = false; k.kisaKaldir = -2; },
        kay: (p, ilk) => {
          if (Math.abs(ilk.y - p.y) > 7) k.suruklendi = true;
          k.tutus = sinir(k.ilkYukseklik + ilk.y - p.y, 0, 108);
        },
        birak: () => { if (!k.suruklendi) kaldir(); },
        sec: kaldir,
      });
    });
    const ilkBos = kurulu.indexOf(false);
    const kur = (taraf: number) => {
      kurulu[taraf] = true;
      if (kurulu.includes(false)) s.anlat(taraf === 0 ? 'ma-kopru-sari' : 'ma-kopru-mavi');
    };
    if (ilkBos >= 0)
      s.tasi(
        'havlu',
        'Kâğıt köprü',
        { x: 500, y: 478 },
        { x: 420 + ilkBos * 160, y: 291 },
        145,
        83,
        () => kur(ilkBos),
        secim,
        72,
        {
          dururken: { ad: 'kagit-katli', en: 82, boy: 31 },
          digerHedef:
            !kurulu[0] && !kurulu[1]
              ? {
                  id: 'sag',
                  ad: 'Mavi bardaktan ortaya köprü kur',
                  nokta: { x: 580, y: 291 },
                  yerlesti: () => kur(1),
                }
              : undefined,
        }
      );
    if (ilkBos < 0 && islaklik.every((pay) => pay === 1) &&
        kopruler.every((k) => k.yukseklik < 3 && !k.dusen) &&
        Math.max(...hacim) - Math.min(...hacim) < 0.018)
      s.bitir();
  };
}
export function cark(): Ciz {
  const merkez = { x: 498, y: 247 };
  let hiz = 0,
    aci = 0,
    sure = 0,
    beyazlik = 0;
  let temasAni = 0,
    sonOrnek = 0,
    ilkHiz = 0,
    sonAci: number | undefined;
  return (s) => {
    hiz = Math.sign(hiz) * Math.max(0, Math.abs(hiz) - s.dt * 1.4);
    aci += hiz * s.dt;
    beyazlik += (sinir((Math.abs(hiz) - 4.5) / 9) - beyazlik) * (1 - Math.exp(-s.dt * 10));
    s.ciz('cark-ayagi', 498, 325, 208, 178);
    s.ciz('cark', 498, 247, 239, 239, aci);
    // Hızlanınca renkler göze tek açık renk görünür; aynı çarkın karışmış hâli üstünde belirir.
    s.ciz('cark-hizli', 498, 247, 239, 239, aci, beyazlik);
    s.hareketIpucu({ x: 404, y: 244 }, { x: 478, y: 153 });
    const cevir = (v: number) => {
      hiz = (Math.sign(hiz) || 1) * Math.min(22, Math.abs(hiz) + v);
      s.ses('vuu');
    };
    s.hedef({
      id: 'cark',
      sonucSonrasi: true,
      ad: 'Renk çarkını hızlandır',
      x: 498,
      y: 247,
      w: 249,
      h: 249,
      bas: (p) => {
        sonOrnek = temasAni = performance.now();
        ilkHiz = hiz;
        sonAci =
          Math.hypot(p.x - merkez.x, p.y - merkez.y) < 28
            ? undefined
            : Math.atan2(p.y - merkez.y, p.x - merkez.x);
      },
      kay: (p) => {
        if (Math.hypot(p.x - merkez.x, p.y - merkez.y) < 28) return;
        const simdi = performance.now();
        const yeniAci = Math.atan2(p.y - merkez.y, p.x - merkez.x);
        if (sonAci !== undefined) {
          const fark = Math.atan2(Math.sin(yeniAci - sonAci), Math.cos(yeniAci - sonAci));
          const itme = sinir(fark / (Math.max(12, simdi - sonOrnek) / 1000), -22, 22);
          if (Math.abs(itme) > 0.9) {
            hiz = 0.45 * hiz + 0.55 * itme;
            aci += fark * 0.4;
          }
        }
        sonAci = yeniAci;
        sonOrnek = simdi;
      },
      birak: (p, q) => {
        const yer = Math.hypot(p.x - q.x, p.y - q.y);
        const gecen = (performance.now() - temasAni) / 1000;
        if (yer < 12 && gecen > 0.45 && Math.hypot(q.x - merkez.x, q.y - merkez.y) < 42) hiz = 0;
        else if (yer < 12) cevir(10); // Beş saniyede bir dokunan çocuk da çarkı hızlandırabilsin; 5 ile hep yavaşlıyordu.
        else {
          // Bir çocuk çarkı çevresinden itebilir veya göbekten başlayarak kaydırabilir.
          const itme = sinir(yer / Math.max(0.15, gecen) / 11, 2, 22);
          const yon = Math.sign(hiz) || Math.sign(ilkHiz) || 1;
          const ivme = itme + (Math.sign(ilkHiz) === yon ? Math.abs(ilkHiz) * 0.65 : 0);
          hiz = yon * Math.min(22, Math.max(Math.abs(hiz), ivme));
          s.ses('vuu');
        }
      },
      sec: () => cevir(10),
      ipucu: true,
    });
    if (Math.abs(hiz) > 13) sure += s.dt;
    if (sure > 0.6) s.bitir();
  };
}
export function hortum(): Ciz {
  let egim = 0.1,
    su = 0,
    sure = 0;
  let sonuctaOynatti = false, gorunenYay = 0, saga = 0;
  return (s) => {
    su = s.basili('hortum') ? 1 : Math.max(0, su - s.dt);
    const y = 395 - egim * 210;
    const aci = -egim * 0.48,
      cos = Math.cos(aci),
      sin = Math.sin(aci);
    s.ciz('hortum-makarasi', 266, 455, 127, 116);
    const tut = { x: 312, y: 410 };
    const cx = tut.x + 38 * cos + 30 * sin,
      cy = tut.y + 38 * sin - 30 * cos;
    const ucX = cx - 75 * cos - 60 * sin,
      ucY = cy - 75 * sin + 60 * cos;
    const c = s.ctx;
    s.serit('hortum-yesil', s.egri([[279, 506], [313, 516], [ucX - 22, ucY + 15], [ucX, ucY]]), 12);
    if (!s.bitti && !s.onizleme) {
      s.ctx.save();
      s.ctx.globalAlpha = 1 - gorunenYay * 0.85;
      s.halka(576, 224, 38);
      s.ctx.restore();
    }
    s.ciz('damla-fis', cx, cy, 156, 132, aci);
    const agizX = cx + 65 * cos + 45 * sin,
      agizY = cy + 65 * sin - 45 * cos;
    const durak = s.bitti && !sonuctaOynatti;
    const uygunluk = sinir(1 - Math.abs(egim - 0.79) / 0.36);
    const isik = durak ? 1 : uygunluk * sinir(su * 3);
    gorunenYay += (isik - gorunenYay) * (1 - Math.exp(-s.dt * 8));
    if (su > 0 || durak) {
      for (let i = 0; i < 36; i++) {
        const t = (s.zaman * (0.66 + (i % 3) * 0.025) + i * 0.0497) % 1;
        const dx = 338 + saga, // Mila'nın önünde biter
          dy = y - agizY - 240 + 480 * t;
        const boy = (8.5 + (i % 3) * 3) * (0.7 + t * 0.5);
        s.ciz('damla', agizX + t * dx, agizY + (y - agizY) * t + 240 * t * (t - 1) + Math.sin(i * 17) * t * 31, boy, boy * 1.45, Math.atan2(dy, dx) - Math.PI / 2, 0.95 * sinir((1 - t) * 6));
      }
    }
    if (gorunenYay > 0.015) {
      // Yay su püskürdükçe tepesinden iki yana açılır.
      const merkezAci = Math.PI * (1.5 + saga / 750);
      const aciklik = gorunenYay * (Math.PI / 2 + 0.03);
      c.save();
      c.globalAlpha = gorunenYay;
      c.beginPath();
      c.moveTo(600, 339);
      c.arc(600, 339, 170, merkezAci - aciklik, merkezAci + aciklik);
      c.clip();
      c.translate(600, 339);
      c.rotate((saga / 750) * Math.PI);
      s.ciz('gokkusagi-yay', 0, -70, 284, 146, 0, gorunenYay);
      c.restore();
    }
    if (isik > 0.58) sure += s.dt;
    const sec = () => {
      if (s.bitti) sonuctaOynatti = true;
      egim = egim > 0.94 ? 0.78 : egim + 0.22;
      su = 2.4;
    };
    s.hareketIpucu({ x: 354, y: 411 }, { x: 363, y: 254 });
    s.hedef({
      id: 'hortum',
      sonucSonrasi: true,
      ad: 'Hortumu kaldır ve su püskürt',
      x: 360,
      y: 400,
      w: 220,
      h: 175,
      ipucu: true,
      bas: () => {
        if (s.bitti) sonuctaOynatti = true;
        su = 2.4;
        s.ses('su');
      },
      kay: (p, q) => {
        egim = sinir((414 - p.y) / 230);
        saga = sinir((p.x - q.x) * 0.7, -95, 95);
        su = 2;
      },
      birak: (p, q) => {
        if (Math.hypot(p.x - q.x, p.y - q.y) < 12) sec();
        else su = 1.15;
      },
      sec,
    });
    if (sure > 1) s.bitir();
  };
}
