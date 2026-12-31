import { sinir, type Ciz } from './sahne';
import {
  dinle,
  mikrofonAc,
  mikrofonKapat,
  mikrofonTercihi,
  type Dinleme,
} from '../../../ingilizce/src/mikrofon';
import { sus } from '../ceren/ses';
import { baglam, muzikCikisi } from '../../../src/audio/motor';
import { muzikAyarUygula } from '../../../src/audio/muzik';

export function kavanoz(): Ciz {
  let buz = 0,
    yogun = 0,
    yuklu = false,
    kayma = -1;
  const secim = { id: '' };
  let kapakTabakta = false,
    acilmaAni = -1,
    kolCekisi = 0;
  const kapaliYer = { x: 449, y: 214 },
    tabakYeri = { x: 282, y: 389 };
  return (s) => {
    const c = s.ctx;
    if (!s.basili('buz-kolu')) kolCekisi = 0;
    const kolPayi = kayma >= 0 ? Math.sin(Math.PI * Math.min(1, kayma * 1.4)) : kolCekisi;
    c.save();
    c.translate(589.5, 367);
    c.rotate(0.54 + 0.72 * kolPayi);
    s.ciz('kizak-kolu', 0, -66, 31, 139);
    c.restore();
    s.ciz('kizak-uzun', 581, 264, 179, 304);
    s.ciz('buz-kasesi', tabakYeri.x, 419, 154, 45);
    s.ciz('kavanoz-acik', 449, 304, 199, 223);
    if (!s.bitti) s.ciz('kavanoz-kapak', kapaliYer.x, kapaliYer.y, 150, 44);
    if (!s.bitti) for (let i = 0; i < buz; i++) s.ciz('buz', 462 - i * 43, 181, 41, 41);
    if (yuklu || kayma >= 0) {
      const t = Math.max(0, kayma);
      const x = 605 + (462 - buz * 43 - 605) * t;
      const y = t < 0.73 ? 110 + (59 * t) / 0.73 : 169 + 12 * ((t - 0.73) / 0.27) ** 2;
      s.ciz('buz', x, y, 41, 41, -t * 0.18);
      if (kayma >= 0) {
        kayma += s.dt * 1.15;
        if (kayma >= 1) {
          buz++;
          kayma = -1;
          s.ses('cit');
        }
      }
    }
    yogun = kapakTabakta ? Math.max(0, yogun - s.dt * 0.9) : Math.min(buz, yogun + s.dt * 0.7);
    if (yogun) {
      const oran = sinir(yogun / 2);
      s.ciz('kavanoz-damla-bulutu', 449, 259 + 5 * oran, 45 + 80 * oran, 19 + 39 * oran, 0, oran);
      for (let i = 0; i < 11 * oran; i++) {
        const t = (s.zaman * 0.18 + i * 0.47) % 1;
        s.damla(405 + ((i * 31) % 91), 270 - t * 25, 6, '#e4f6ff', Math.sin(t * Math.PI) * 0.9);
      }
    }
    if (s.bitti) {
      if (kapakTabakta && yogun > 0 && acilmaAni >= 0) {
        const pay = sinir((s.zaman - acilmaAni) / 2.25);
        for (let i = 0; i < 2; i++) {
          const t = sinir((pay - i * 0.15) / 0.8);
          if (t > 0 && t < 1)
            s.ciz(
              'kavanoz-damla-bulutu',
              447 + (i ? -24 : 36) * t,
              215 - 74 * t,
              53 + 44 * t,
              26 + 11 * t,
              0,
              Math.sin(t * Math.PI) * 0.75
            );
        }
      }
      const tasi = () => {
        kapakTabakta = !kapakTabakta;
        acilmaAni = s.zaman;
        s.anlat(kapakTabakta ? 'ma-buz-acildi' : 'ma-buz-kapandi');
      };
      s.tasi(
        'kavanoz-kapak',
        kapakTabakta ? 'Buzlu kapağı yeniden kapat' : 'Buzlu kapağı tabağa al',
        kapakTabakta ? tabakYeri : kapaliYer,
        kapakTabakta ? kapaliYer : tabakYeri,
        150,
        44,
        tasi,
        secim,
        62,
        {
          sonucSonrasi: true,
          secilinceHalka: true,
          ekCiz: (p) => {
            s.ciz('buz', p.x - 30, p.y - 33, 41, 41);
            s.ciz('buz', p.x + 13, p.y - 33, 41, 41);
          },
        }
      );
      return;
    }
    if (buz < 2 && kayma < 0) {
      if (!yuklu)
        s.tasi(
          'buz',
          'Buzu kızağa koy',
          { x: 288, y: 380 },
          { x: 605, y: 110 },
          68,
          68,
          () => {
            yuklu = true;
          },
          secim,
          70
        );
      else {
        const birak = () => {
          yuklu = false;
          kayma = 0;
          s.ses('tik');
        };
        s.hedef({
          id: 'buz-kolu',
          ad: 'Kolu çek ve buzu kapağa bırak',
          x: 646,
          y: 267,
          w: 102,
          h: 143,
          ipucu: true,
          kay: (p, ilk) => {
            kolCekisi = sinir((p.y - ilk.y) / 54);
          },
          birak,
          sec: birak,
        });
      }
    }
    if (yogun > 1.98) s.bitir();
  };
}

export function yagmur(): Ciz {
  const kucukler = [
    { id: 'damla', x: 346, y: 204, ad: 'Soldaki damlayı birleştir' },
    { id: 'damla-sag', x: 637, y: 205, ad: 'Sağdaki damlayı birleştir' },
    { id: 'damla-ust', x: 497, y: 144, ad: 'Üstteki damlayı birleştir' },
  ];
  const birlesen = new Set<string>();
  let sonTemas = -2, yagis = 0;
  const secim = { id: '' };
  return (s) => {
    s.ciz('bulutcuk', 490, 180, 395, 160);
    s.ciz('fidan-saksisi', 494, 400, 92, 80);
    const adet = birlesen.size, gecen = s.zaman - sonTemas;
    if (adet < 3 || gecen < 0.38) {
      const salinim = s.azHareket ? 0 : Math.sin(gecen * 20) * Math.exp(-gecen * 7);
      const en = 43 + adet * 12;
      s.ciz('damla', 494, 251 + adet * 3, en * (1 + salinim * 0.12), (en + 16) * (1 - salinim * 0.1));
      for (const k of kucukler) {
        if (birlesen.has(k.id)) continue;
        s.tasi(k.id, k.ad, k, { x: 494, y: 255 }, 49, 62, () => {
          birlesen.add(k.id);
          sonTemas = s.zaman;
          s.ses('blup');
        }, secim, 57, { resim: 'damla', secilinceHalka: true });
      }
    } else {
      yagis += s.dt;
      const dusme = sinir(yagis / 0.57);
      if (dusme < 1) s.ciz('damla', 494, 260 + 92 * dusme * dusme, 79 - 24 * dusme, 79 - 23 * dusme);
      else if (yagis < 1) {
        const p = (yagis - 0.57) / 0.43;
        for (const yon of [-1, 1])
          s.ciz(
            'damla',
            494 + yon * (9 + 26 * p),
            368 - 24 * Math.sin(p * Math.PI),
            9,
            14,
            0.55 * yon,
            1 - p
          );
      }
      if (yagis > 0.45) {
        for (let i = 0; i < 24; i++) {
          const k = ((yagis - 0.45) * 0.85 + i * 0.047) % 1,
            x = 408 + ((i * 29) % 172);
          s.ciz('damla', x, 216 + 146 * k, 9, 15, 0, sinir(k * 7) * sinir((2.4 - yagis) * 2));
        }
      }
      const buyume = sinir((yagis - 0.57) * 0.85);
      s.ciz('filiz', 494, 368 - 36 * buyume, 63, 73 * buyume, 0, buyume);
      if (yagis > 2.42) s.bitir();
    }
  };
}

// Eski sahnenin açık izin penceresi yeni sahnenin mikrofonunu devralmasın.
let mikrofonIzniBekleniyor = false;
export function uflemeDestekleniyor() {
  return (
    typeof AudioContext !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    mikrofonTercihi()
  );
}
export function ruzgar(): Ciz {
  let hiz = 0,
    aci = 0,
    bas = 0;
  let hafifGoruldu = false,
    gucluGoruldu = false;
  let muzikSessiz = false;
  let dinliyor = false,
    dinleme: Dinleme | undefined;
  let mikrofonKullanilabilir = uflemeDestekleniyor();
  return (s) => {
    hiz = Math.max(0, hiz - s.dt * 1.6);
    aci += hiz * s.dt;
    s.ciz('cark-ayagi', 515, 327, 208, 178);
    s.ciz('yel', 515, 246, 231, 231, aci);
    for (let i = 0; i < 4 && hiz > 1; i++) {
      const x = 255 + ((s.zaman * (45 + 8 * hiz) + i * 55) % 185);
      s.serit('akinti-ak', [[x, 225 + i * 17], [x + 34 + hiz * 1.6, 224 + i * 17]], 9, 1, '#d9f4ff');
    }
    const ufle = (v: number) => {
      s.mikrofonuBirak?.();
      // Sıradaki esinti hep görülür: yavaş kaydıran çocuk güçlü rüzgârda, hızlı kaydıran hafif rüzgârda takılmaz.
      if (hafifGoruldu && !gucluGoruldu) v = Math.max(v, 16);
      else if (gucluGoruldu && !hafifGoruldu) v = Math.min(v, 8);
      hiz = v;
      if (v < 13) hafifGoruldu = true;
      else gucluGoruldu = true;
      s.ses('vuu');
      if (!hafifGoruldu || !gucluGoruldu) s.anlat(hafifGoruldu ? 'ma-ruzgar-guclu' : 'ma-ruzgar-hafif');
    };
    s.ciz('yelpaze', 300, 397, 103, 87, -0.08 - 0.8 * sinir(hiz / 15) * Math.sin(aci));
    s.hareketIpucu({ x: 296, y: 395 }, { x: 430, y: 297 });
    function dinlemeyiBitir() {
      if (s.mikrofonuBirak === dinlemeyiBitir) s.mikrofonuBirak = undefined;
      dinleme?.birak();
      dinleme = undefined;
      dinliyor = false;
      mikrofonKapat();
      if (muzikSessiz) {
        muzikSessiz = false;
        muzikAyarUygula();
      }
      document.removeEventListener('visibilitychange', gorunurluk);
      s.tamamlandi.signal.removeEventListener('abort', dinlemeyiBitir);
    }
    function gorunurluk() {
      if (document.hidden) dinlemeyiBitir();
    }
    async function nefesDinle() {
      if (dinliyor || mikrofonIzniBekleniyor) return;
      sus();
      dinliyor = true;
      s.mikrofonuBirak = dinlemeyiBitir;
      const kanal = muzikCikisi(),
        c = baglam();
      if (kanal && c) {
        muzikSessiz = true;
        kanal.gain.cancelScheduledValues(c.currentTime);
        kanal.gain.setTargetAtTime(0, c.currentTime, 0.04);
      }
      s.tamamlandi.signal.addEventListener('abort', dinlemeyiBitir, { once: true });
      document.addEventListener('visibilitychange', gorunurluk);
      mikrofonIzniBekleniyor = true;
      let izin = false;
      try {
        izin = await mikrofonAc();
      } finally {
        mikrofonIzniBekleniyor = false;
      }
      const dinlemeSuruyor = dinliyor && !s.tamamlandi.signal.aborted && !document.hidden;
      if (!izin || !dinlemeSuruyor) {
        mikrofonKullanilabilir = izin;
        dinlemeyiBitir();
        if (!izin && dinlemeSuruyor) s.anlat('ma-ruzgar-dokun');
        return;
      }
      let enYuksek = 0;
      dinleme = dinle({
        seviye: (_dolu, anlik) => {
          enYuksek = Math.max(enYuksek, anlik);
          hiz = Math.max(hiz, anlik * 22);
        },
        bitti: (esti) => {
          dinlemeyiBitir();
          if (esti && !s.bitti) ufle(sinir(4 + enYuksek * 18, 4, 22));
        },
      });
    }
    if (mikrofonKullanilabilir) {
      const nabiz = dinliyor ? 1.14 + 0.08 * Math.sin(s.zaman * 9) : 1;
      s.halka(691, 343, 34);
      s.ciz('nesne-mikrofon', 691, 343, 39 * nabiz, 45 * nabiz);
      s.hedef({
        id: 'ufle',
        ad: 'Mikrofonla üfle',
        x: 691,
        y: 343,
        w: 90,
        h: 90,
        sec: () => void nefesDinle(),
      });
    }
    s.hedef({
      id: 'ruzgar',
      ad: hafifGoruldu ? 'Güçlü rüzgâr estir' : 'Hafif rüzgâr estir',
      x: 405,
      y: 343,
      w: 345,
      h: 212,
      ipucu: true,
      bas: () => {
        bas = performance.now();
      },
      kay: (p, q) => {
        hiz = sinir(Math.abs(p.x - q.x) / (Math.max(50, performance.now() - bas) / 1000) / 65, 1, 22);
      },
      birak: (p, q) => {
        const dx = Math.abs(p.x - q.x);
        ufle(
          dx < 8
            ? hafifGoruldu
              ? 16
              : 5
            : sinir(dx / (Math.max(50, performance.now() - bas) / 1000) / 50, 2, 22)
        );
      },
      sec: () => ufle(hafifGoruldu ? 16 : 5),
    });
    if (hafifGoruldu && gucluGoruldu) s.bitir();
  };
}

export function dongu(): Ciz {
  // Çizilmiş derenin ortasını izler; denize girdikten sonra damla suya karışır.
  const dereYolu = [
    [909, 230],
    [850, 256],
    [845, 269],
    [856, 285],
    [839, 298],
    [775, 311],
    [758, 327],
    [768, 341],
    [793, 361],
    [780, 375],
    [692, 386],
    [641, 395],
    [629, 407],
    [637, 431],
    [621, 441],
    [546, 450],
    [481, 460],
    [453, 473],
    [427, 483],
    [394, 486],
  ];
  const adimlar = [
    { resim: 'dongu-buhar', ad: 'Yükselen buharın yönünü göster', x: 301, y: 219, en: 86, boy: 77 },
    { resim: 'bulutcuk', ad: 'Bulutu gökyüzüne yerleştir', x: 554, y: 126, en: 168, boy: 86 },
    { resim: 'dongu-yagis', ad: 'Yağmuru tepenin üstüne getir', x: 880, y: 159, en: 102, boy: 92 },
    { resim: 'dongu-dere', ad: 'Dereyi denize bağla', x: 465, y: 464, en: 104, boy: 85 },
  ];
  const deniz = { x: 213, y: 466 },
    tezgah = { x: 874, y: 462 },
    secim = { id: '' };
  const duraklar = [deniz, ...adimlar, deniz];
  let basladi = false,
    tamamlanan = 0,
    hareket = 1;
  return (s) => {
    const c = s.ctx;
    const akiyor = tamamlanan === adimlar.length;
    if (akiyor) hareket = sinir(hareket + s.dt / 3.1);
    const pay = (akiyor ? hareket : 0) * (dereYolu.length - 1);
    const k = Math.min(dereYolu.length - 2, Math.floor(pay));
    const [ax, ay] = dereYolu[k],
      [bx, by] = dereYolu[k + 1];
    const suX = ax + (bx - ax) * (pay - k),
      suY = ay + (by - ay) * (pay - k);
    if (!akiyor || hareket < 1) {
      c.save();
      c.beginPath();
      c.rect(0, akiyor ? suY : 0, 1000, 563);
      c.clip();
      s.ciz('dere-yatagi', 678.83, 358.55, 458.13, 255.38);
      c.restore();
    }
    // Çocuk her bir bağlantıyı kurunca yolun o kısmı görünür.
    if (basladi) {
      for (let i = 0; i < Math.min(tamamlanan, 3); i++) {
        const a = duraklar[i],
          b = duraklar[i + 1];
        // iki durak arası küçük damlalarla döşenir, dalga dalga parlar
        const adet = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 17);
        for (let j = 1; j < adet; j++) {
          const t = j / adet,
            k = 1 - t;
          const x = k * k * a.x + k * t * (a.x + b.x) + t * t * b.x,
            y = k * k * a.y + k * t * (a.y + b.y - 48) + t * t * b.y;
          const canli = s.azHareket ? 1 : 1 + 0.22 * Math.sin(s.zaman * 5 - j);
          s.ciz('damla', x, y, 8 * canli, 12 * canli);
        }
      }
    }
    for (let i = 0; i < tamamlanan; i++) {
      const a = adimlar[i];
      if (i === 2) {
        for (let j = 0; j < 8; j++) {
          const t = (s.zaman * 0.65 + j * 0.153) % 1;
          s.ciz(
            'damla',
            a.x - 33 + ((j * 37) % 73),
            a.y + 9 + t * 69,
            8,
            15,
            0,
            sinir(t * 8) * sinir((1 - t) * 7)
          );
        }
      }
      if (i < 3) s.ciz(a.resim, a.x, a.y, a.en, a.boy);
    }
    if (!basladi) {
      s.halka(deniz.x, deniz.y, 42);
      s.hedef({
        id: 'durak-0',
        ad: 'Denize dokun',
        x: deniz.x,
        y: deniz.y,
        w: 120,
        h: 108,
        sec: () => {
          basladi = true;
          s.ses('blup');
          s.anlat('ma-dongu-1');
        },
      });
      return;
    }
    if (akiyor) {
      if (hareket < 0.97) s.ciz('damla', suX, suY - 8, 17, 24);
      if (hareket === 1) s.bitir();
      return;
    }
    const a = adimlar[tamamlanan];
    if (!s.basili(a.resim)) s.halka(tezgah.x, tezgah.y, 58);
    s.tasi(
      a.resim,
      a.ad,
      tezgah,
      { x: a.x, y: a.y },
      94,
      78,
      () => {
        tamamlanan++;
        hareket = 0;
        if (tamamlanan < adimlar.length) s.anlat('ma-dongu-' + (tamamlanan + 1));
      },
      secim,
      83
    );
  };
}
