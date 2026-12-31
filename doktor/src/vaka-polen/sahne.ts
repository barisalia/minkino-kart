// Minik Doktor · Y16 "Mila'nın Gözünde Polen" (sekiz adım; veri.ts başındaki senaryo). İskelet vaka-kit'te; burada yakın planın
// katmanları, el hareketleri ve Mila'nın tepkileri. Çizimler Astra'dan (assets/doktor/polen/; defter ve damga Dikenli Pati'den).
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur, tohumVerildi } from '../vaka-kit/cesit';
import './polen.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { konusuyor } from '../ses';
import { gizliKino } from '../vaka/gizli';
import { DEFTER } from '../vaka/a1';
import { defterKur } from '../vaka/defter-ek';
import { eksikCizimleri, el, hop, ortala, pop, sure, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  ALETLER, CICEKLER, DAMLA_MS, DAMLA_UST, EFEKT, EFEKTLER, GOZLUK_RENK, HASTA_DUGMESI, KAGIT_RENK, KAPANIS, KARE_MS, KATLAMA_KOSELERI, KATLAMA_YARICAP, MASA, MASKE_MS,
  PAYLASILAN, PLN, PLN_DOSYALAR, PUAR_MS, RULO_YOLU, SES_ADLARI, YAKIN, ZORLUK, damlaYeri, soyleyis, tulumdaMi, yakin, type Asama,
  polenCesitSec,
  DUSUNME_5, MASA_POZLARI, TEMAS,
} from './veri';

export const eksikCizimler = (): string[] => eksikCizimleri('polen', PLN_DOSYALAR, PAYLASILAN);
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  vakaBaslat(kok, yas, secenek, {
    oyun: 'polen', klasor: 'polen', dusunme: DUSUNME_5, dosyalar: PLN_DOSYALAR, paylasilan: PAYLASILAN,
    hasta: { ad: 'Mila', kutu: MASA.mila, bekleme: [PLN.masaBekle[0], PLN.masaBekle[1]], kirp: PLN.masaKirp, sevinc: [PLN.masaSevinc[0], PLN.masaSevinc[1]],
      son: MASA_POZLARI, sonKareMs: KARE_MS.poz,
      dokunma: MASA.dokunma, dugme: HASTA_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [PLN.puar, PLN.sise, PLN.maske, PLN.rulo[0]], seritAletleri: [PLN.puar, PLN.sise, PLN.maske],
    yakinFon: PLN.fon,
    sesler: [...SES_ADLARI, ...EFEKTLER],
    sozler: { giris: soz('ml-merhaba'), canta: '', son: soz('ml-son'), sonSonra: soz('km-uzak') },
    kapanis: KAPANIS,
  }, I => kur(I));
}

function kur(I: Iskelet) {
  const Z = ZORLUK[I.yas];
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  // Hızlı oynamada konuşanı kesme. Geride kalan şakayı sonraki işleme taşıma.
  let sozSirasi = 0;
  function soyle(ad: string) {
    const sira = ++sozSirasi, adim = I.asama();
    const dene = () => {
      if (sira !== sozSirasi || !I.calisiyor() || I.asama() !== adim) return;
      if (!TEST_MODU && konusuyor()) { setTimeout(dene, 70); return; }
      I.soyle(soz(ad));
    };
    dene();
  }
  const G = PLN.govde;
  // ?tohum verilirse kitin tohumlu kaynağı; yoksa test kipinde eski sabit dizi (akış testleri aynı kalır), oyunda Math.random
  const rast = tohumVerildi() ? I.rast : TEST_MODU ? ((t = 53) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648)() : Math.random;
  // her oynayışta değişen
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const { cicek, gozlukRenk, kagitRenk, benekler } = cesitKur('polen', r => polenCesitSec(r, Z.benek), rast, 3);

  // Masa yığını kurulunca her poza aynı turdaki aksesuarları bağla.
  // Birlikte zıplarlar, sahneye geri dönüldüğünde yeni renk seçilmez.
  const hasta = I.hub.querySelector<HTMLElement>('.vk-zipzip');
  const baslangic = [...PLN.masaBekle, PLN.masaKirp].map(I.adres);
  const bitis = MASA_POZLARI.map(I.adres);
  for (const kare of hasta?.querySelectorAll<HTMLImageElement>(':scope > img') ?? []) {
    const src = kare.getAttribute('src') ?? '';
    const ilk = baslangic.includes(src);
    if (!ilk && !bitis.includes(src)) continue;
    const aksesuar = el('div', 'vk-fon pl-masa');
    if (ilk) {
      const cicekR = resim(PLN.demet[cicek], 'vk-katman');
      ortala(cicekR, { x: 533, y: 606 }, 224, 224);
      aksesuar.append(cicekR);
    } else {
      const cerceve = resim(PLN.gozluk[gozlukRenk], 'vk-katman');
      const cicekR = resim(PLN.lale[kagitRenk], 'vk-katman');
      ortala(cerceve, { x: 560, y: 348 }, 358, 179);
      ortala(cicekR, { x: 516, y: 617 }, 176, 176);
      aksesuar.append(cerceve, cicekR);
    }
    kare.after(aksesuar);
  }

  // durum
  let vazoda = false, puflenen = 0, puarMs = 0, puarHedef = -1, kinoBiyik = 0;
  const gozDamla = [false, false]; let damlaMs = 0, damlaHedef: number | 'burun' | -1 = -1, burunSakasi = 0;
  let burunPuflendi = false;
  let maskeMs = 0, maskeBitti = false;
  let ruloYol = 0, ruloYon = 0, ruloDonus = 0, ruloKademe = 0, ruloOnce: Nokta | null = null;
  let perdeX: number = YAKIN.perde.acik, perdeKapali = false, saklandi = 0;
  let gozlukTakili = false, tersSakasi = 0, biyikMs = 0;
  let katlanan = 0, laleElde = false, yanlisAlet = 0;
  let sonRulo = 0, sonPerde = 0;
  let ozelPoz = '', ozelSon = 0, pozSimdi = '';

  // katmanlar
  const y = I.yakin;
  const govdeY = yigin(Object.values(G), 'vk-fon vk-tam');
  const poz = (ad: string) => { if (ad !== pozSimdi) { pozSimdi = ad; govdeY.goster(ad); } };
  const ozel = (ad: string, ms: number) => { ozelPoz = ad; ozelSon = performance.now() + sure(ms); poz(ad); };
  const goster = (e: HTMLElement, acik: boolean) => e.classList.toggle('pl-yok', !acik);
  // Geç gelen bir şaka, bir sonraki işlemin ya da defterin üzerine binmesin.
  const sonra = (ms: number, is: () => void) => {
    const adim = I.asama();
    setTimeout(() => { if (I.calisiyor() && I.asama() === adim) is(); }, sure(ms));
  };
  const parlaR = PLN.gozParla.map(a => resim(a, 'vk-fon vk-tam pl-yok'));
  const maskeR = resim(PLN.maskeTakili, 'vk-fon vk-tam pl-yok');
  const gozlukR = resim(PLN.gozlukTakili[gozlukRenk], 'vk-fon vk-tam pl-yok'), tersR = resim(PLN.gozlukTers, 'vk-fon vk-tam pl-yok');
  const benekR = benekler.map((p, i) => { const r = resim(PLN.benek[i % PLN.benek.length], 'vk-katman'); ortala(r, p, 70, 70); return r; });
  const tulumR = PLN.benek.map((ad, i) => {
    const r = resim(ad, 'vk-katman pl-tulum');
    ortala(r, { x: YAKIN.tulum.x + [86, 63, 107][i], y: YAKIN.tulum.y + [10, 47, 46][i] }, 38, 38);
    return r;
  });
  const vazo = resim(PLN.vazo, 'vk-katman'), doluVazo = resim(PLN.vazoDemet[cicek], 'vk-katman pl-yok');
  // İki tuvalin oranı farklı, sehpadaki taban çizgisi ortak.
  const taban = YAKIN.vazoTaban;
  // Boşta ağız (200,70)/400×500, doluda (247,450)/500×700. İkisi de y≈501.
  ortala(vazo, { x: taban.x, y: taban.y - 92.5 }, 148, 185);
  ortala(doluVazo, { x: taban.x + 2, y: taban.y - 224 }, 320, 448);
  const demetYer = el('button', 'vk-katman pl-yer'); demetYer.type = 'button'; demetYer.setAttribute('aria-label', 'Çiçek demeti');
  // 500'lük demet sapı (250,394). Üst taç, açık ağzın hemen altında kalır.
  ortala(demetYer, { x: YAKIN.eller.x, y: YAKIN.eller.y - 0.288 * 228 }, 228, 228);
  demetYer.append(resim(PLN.demet[cicek], 'vk-tam'));
  const perdeR = el('button', 'vk-katman pl-yer pl-perde');
  perdeR.type = 'button'; perdeR.setAttribute('aria-label', 'Pencere perdesi');
  // İki kanat kapanınca pencereyi örter. Fazla çekildiğinde üçüncü kıvrım açılır.
  for (let i = 0; i < 3; i++) {
    const kanat = resim(PLN.perde);
    kanat.style.left = 256 * i + 'px';
    perdeR.append(kanat);
  }
  const pencere = YAKIN.perde;
  const perdeKoy = () => {
    const sag = pencere.acik + 8;
    const sol = perdeX - 12 - 118 * Math.max(0, (perdeX - pencere.kapali) / (pencere.acik - pencere.kapali));
    // Üstte daralan kanatlar kornişte de örtüşür. Son kanat sadece fazla çekişte açılır.
    (perdeR.lastElementChild as HTMLElement).hidden = perdeX >= pencere.kapali;
    ortala(perdeR, { x: (sol + sag) / 2, y: pencere.ust - 21 + 198 }, sag - sol, 396);
  };
  perdeKoy();
  const gozlukYer = el('button', 'vk-katman pl-yer'); gozlukYer.type = 'button'; gozlukYer.setAttribute('aria-label', 'Çiçek gözlüğü'); ortala(gozlukYer, YAKIN.gozlukYeri, 280, 140); gozlukYer.hidden = true;
  gozlukYer.append(resim(PLN.gozluk[gozlukRenk], 'vk-tam'));
  const kagitY = yigin(PLN.kagit[kagitRenk], 'vk-katman'); ortala(kagitY.kutu, YAKIN.kagitYeri, 320, 320); goster(kagitY.kutu, false);
  const lale = resim(PLN.lale[kagitRenk], 'vk-katman pl-yok');
  const laleMerkez = { x: YAKIN.laleSap.x - 20, y: YAKIN.laleUc.y + 148 };
  ortala(lale, laleMerkez, 320, 320);
  const koseler = KATLAMA_KOSELERI.map((k, i) => {
    const b = el('button', 'vk-katman pl-kose'); b.type = 'button'; b.setAttribute('aria-label', 'Kâğıdın köşesi ' + (i + 1)); b.hidden = true;
    ortala(b, { x: YAKIN.kagitYeri.x + k.x * 0.8, y: YAKIN.kagitYeri.y + k.y * 0.8 }, 132, 132); return b;
  });
  y.append(govdeY.kutu, ...parlaR, maskeR, gozlukR, tersR, ...benekR, ...tulumR, vazo, doluVazo, demetYer, perdeR, gozlukYer, kagitY.kutu, ...koseler, lale);
  const kinoOzel = I.kinoYakin ? yigin([PLN.kinoHapsu, PLN.kinoBiyik, PLN.kinoKokla], 'vk-katman pl-kino pl-yok') : null;
  // Ortak 640×620 pozlarda ağız/burun (344,266). Önce masa çizgisine oturt.
  const kinoBurun = { x: 1730, y: YAKIN.masaY - (620 - 266) * 0.75 };
  if (kinoOzel && I.kinoYakin) {
    I.kinoYakin.classList.add('pl-doktor');
    ortala(I.kinoYakin, { x: kinoBurun.x - 18, y: YAKIN.masaY - 232.5 }, 480, 465);
    I.kinoYakin.append(kinoOzel.kutu);
  }
  let kinoSure: number | undefined;
  const kinoPoz = (ad: string, ms: number) => {
    if (!kinoOzel || !I.kinoYakin) return;
    clearTimeout(kinoSure);
    I.kinoYakin.classList.add('pl-ozel');
    kinoOzel.goster(ad); goster(kinoOzel.kutu, true);
    kinoSure = window.setTimeout(() => {
      I.kinoYakin?.classList.remove('pl-ozel');
      goster(kinoOzel.kutu, false);
    }, sure(ms));
  };
  I.iptal.addEventListener('abort', () => clearTimeout(kinoSure), { once: true });

  // şerit: puar, damla şişesi, jel maske, tüy rulosu
  const puarY = yigin([PLN.puar, PLN.puarSikili], 'vk-alet-yigin'), ruloY = yigin(PLN.rulo, 'vk-alet-yigin');
  const dokPuar = I.dokDugmesi(0, PLN.puar, 'Puar'), dokSise = I.dokDugmesi(1, PLN.sise, 'Göz damlası');
  const dokMaske = I.dokDugmesi(2, PLN.maske, 'Jel maske'), dokRulo = I.dokDugmesi(3, PLN.rulo[0], 'Tüy rulosu');
  I.aletEkle('demet', ALETLER.demet, [resim(PLN.demet[cicek])], PLN.demet[cicek]);
  I.aletEkle('puar', ALETLER.puar, [puarY.kutu], PLN.puar);
  I.aletEkle('sise', ALETLER.sise, [resim(PLN.sise)], PLN.sise);
  I.aletEkle('maske', ALETLER.maske, [resim(PLN.maske)], PLN.maske);
  I.aletEkle('rulo', ALETLER.rulo, [ruloY.kutu], PLN.rulo[0]);
  I.aletEkle('gozluk', ALETLER.gozluk, [resim(PLN.gozluk[gozlukRenk])], PLN.gozluk[gozlukRenk]);
  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => {
    // Bitmiş puar soluk kalır. Şişe seçilirken puarı tekrar denemek de şaka yapar.
    dokPuar.classList.toggle('pl-dene', a === 'damla');
    I.asamaGec(a);
  };
  I.aletDugmesi(demetYer, 'demet', () => asama() === 'vazo' && !vazoda);
  I.aletDugmesi(dokPuar, 'puar', () => asama() === 'puar' && puflenen < benekler.length);
  I.aletDugmesi(dokSise, 'sise', () => asama() === 'damla' && !gozDamla.every(Boolean));
  I.aletDugmesi(dokMaske, 'maske', () => asama() === 'maske' && !maskeBitti);
  I.aletDugmesi(dokRulo, 'rulo', () => asama() === 'rulo' && ruloKademe < Z.rulo);
  // Normal oyunda tek doğru araç parlar. Yanlış seçim derdi çözmeden Mila'yı gıdıklar.
  const saka = () => {
    if (I.tutulan() || !I.calisiyor()) return;
    yanlisAlet++;
    if (asama() === 'vazo') {
      void oynat(PLN.bulut, { x: YAKIN.eller.x, y: YAKIN.eller.y - 220 }, 310, 220, KARE_MS.bulut, { kay: 86 });
    } else {
      ozel(G.gidik, 2 * KARE_MS.poz);
      sonra(2 * KARE_MS.poz, () => ozel(G.kikir, 560));
      kinoPoz(PLN.kinoBiyik, 760);
    }
  };
  const yanlisHedef = () => ({ x: YAKIN.gozOrta.x, y: YAKIN.gozOrta.y - 220 });
  I.hangiAlet(DUSUNME_5[0], dokSise, [dokPuar, dokRulo], yanlisHedef, saka);
  I.hangiAlet(DUSUNME_5[1], demetYer, [dokPuar], yanlisHedef, saka);
  for (const b of [dokPuar, dokRulo]) b.addEventListener('pointerdown', e => {
    if (e.button || I.soruAcik() || I.tutulan() || !I.calisiyor()) return;
    if ((asama() === 'vazo' && !vazoda && b === dokPuar) || (asama() === 'damla' && !gozDamla.every(Boolean))) {
      e.stopImmediatePropagation();
      ses(EFEKT.puf); kinoTepki('sasir'); saka();
    }
  }, { capture: true });
  I.aletDugmesi(gozlukYer, 'gozluk', () => asama() === 'gozluk' && !gozlukTakili);
  const kullanildi = (b: HTMLElement) => b.classList.add('us-kullanildi');

  // ——— 6 · perde: tutamağı sola çek; Mila'ya kadar çekilirse saklanır
  let perdeId = -1, perdeFark = 0;
  const perdeSifirla = () => {
    perdeId = -1;
    if (!perdeKapali) { perdeX = pencere.acik; perdeKoy(); }
  };
  perdeR.addEventListener('pointerdown', e => {
    if (e.button !== 0 || perdeId !== -1 || I.tutulan() || asama() !== 'perde' || perdeKapali) return;
    perdeId = e.pointerId; perdeFark = I.noktaya(e).x - perdeX;
    try { perdeR.setPointerCapture(e.pointerId); } catch { /* örnek hareket */ }
  });
  function perdeSur(p: Nokta) {
    perdeX = Math.max(pencere.saka - 90, Math.min(pencere.acik, p.x - perdeFark));
    perdeKoy();
    const an = performance.now();
    if (an - sonPerde > 250) { sonPerde = an; ses(EFEKT.perde, 0.4, 1.1); }
    if (perdeX <= pencere.saka && (!saklandi || an - saklandi > 3000)) {
      saklandi = an; ses(EFEKT.saka, 0.8); ozel(G.saklan, 950);
      sonra(950, () => { if (!perdeKapali) { ozel(G.kikir, 600); soyle('ml-pit'); } });
    }
  }
  addEventListener('pointermove', e => {
    if (e.pointerId === perdeId) perdeSur(I.noktaya(e));
  }, { signal: I.iptal });
  addEventListener('pointerup', e => {
    if (e.pointerId !== perdeId) return;
    perdeSur(I.noktaya(e)); perdeId = -1;
    if (perdeX > pencere.kapali + 80 || perdeX <= pencere.saka) { perdeSifirla(); return; }
    perdeKapali = true; perdeX = pencere.kapali; perdeKoy();
    ses(EFEKT.vazo, 0.7); ozel(G.gulen, 900); kinoTepki('sevin', 600, 14);
    sonra(900, () => { gozlukYer.hidden = false; gec('gozluk'); ziplat(gozlukYer); });
  }, { signal: I.iptal });
  const iptalPerde = (e: PointerEvent) => { if (e.pointerId === perdeId) perdeSifirla(); };
  perdeR.addEventListener('lostpointercapture', iptalPerde);
  addEventListener('pointercancel', iptalPerde, { signal: I.iptal });
  addEventListener('blur', perdeSifirla, { signal: I.iptal });

  // ——— 8 · kâğıt: köşeleri sırayla ortaya sürükle
  function katla(i: number) {
    koseler[i].hidden = true;
    katlanan++; ses(EFEKT.katla, 0.8, 1 + katlanan * 0.08);
    kagitY.goster(PLN.kagit[kagitRenk][katlanan]);
    pop(kagitY.kutu, 200);
    if (katlanan < Z.katla) {
      koseler[katlanan].hidden = false; ziplat(koseler[katlanan]); return;
    }
    sonra(240, () => {
      goster(kagitY.kutu, false); goster(lale, true);
      ses(EFEKT.lale, 0.8); parilti(YAKIN.kagitYeri, 220);
      const dx = YAKIN.kagitYeri.x - laleMerkez.x, dy = YAKIN.kagitYeri.y - laleMerkez.y;
      lale.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0 0' }],
        { duration: sure(500), easing: 'ease-in-out' });
      sonra(500, () => {
        laleElde = true; poz(G.kokla); soyle('ml-lale'); ses(EFEKT.konfeti, 0.7);
        [-1, 0, 1].forEach((k, j) => sonra(j * 160, () => void oynat(PLN.konfeti,
          { x: YAKIN.gozOrta.x + k * 380, y: 220 }, 360, 360, KARE_MS.konfeti, { kay: -120 })));
        kinoTepki('sevin', 900, 24);
        sonra(2600, () => { gec('defter'); defter.ac(); });
      });
    });
  }
  koseler.forEach((b, i) => {
    let id = -1;
    b.addEventListener('pointerdown', e => {
      if (e.button !== 0 || id !== -1 || I.tutulan() || asama() !== 'kagit' || i !== katlanan) return;
      id = e.pointerId;
      try { b.setPointerCapture(id); } catch { /* örnek hareket */ }
    });
    const izle = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      if (yakin(I.noktaya(e), YAKIN.kagitYeri, KATLAMA_YARICAP)) { id = -1; katla(i); }
      else if (e.type === 'pointerup') id = -1;
    };
    b.addEventListener('pointermove', izle);
    b.addEventListener('pointerup', izle);
    for (const tur of ['pointercancel', 'lostpointercapture'] as const)
      b.addEventListener(tur, e => { if (e.pointerId === id) id = -1; });
    addEventListener('blur', () => { id = -1; }, { signal: I.iptal });
  });

  // defter ve gizli sürpriz
  const defter = defterKur(I, PLN.cikartma, () => void kutla(), 'pld');
  async function kutla() {
    kinoTepki('sevin', 800, 22);
    await new Promise(r => setTimeout(r, sure(600)));
    if (!I.calisiyor()) return;
    gec('kutlama'); void I.kutla();
  }
  const gizli = gizliKino(I, () => {
    // Kino vazodaki çiçeği koklar, o da hapşıramaz; Mila ile birlikte "hap… hap…" ve kıkırdama
    kinoPoz(PLN.kinoKokla, 1800); soyle('km-hap'); ozel(G.hap0, 900);
    sonra(1200, () => ozel(G.kikir, 900));
  }, undefined, ['giris', 'canta', 'defter', 'kutlama', 'son']);

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'vazo' ? [demetYer] : a === 'puar' ? [dokPuar] : a === 'damla' ? [dokSise] : a === 'maske' ? [dokMaske] : a === 'rulo' ? [dokRulo]
      : a === 'perde' ? [perdeR] : a === 'gozluk' ? [gozlukYer] : a === 'kagit' ? koseler.filter(b => !b.hidden) : defter.siradaki();
  };

  function maskeGoster(h: Tutulan, oturdu: boolean) {
    goster(maskeR, oturdu);
    h.kutu.style.visibility = oturdu ? 'hidden' : '';
    if (h.golge) h.golge.style.visibility = oturdu ? 'hidden' : '';
  }

  function yerlestir(h: Tutulan, uc: Nokta): boolean {
    if (h.ad === 'demet' && !vazoda && yakin(uc, YAKIN.vazo, TEMAS.vazo)) {
      vazoda = true; demetYer.hidden = true; I.birak(h);
      goster(vazo, false); goster(doluVazo, true); ses(EFEKT.vazo, 0.8);
      void oynat(PLN.bulut, { x: taban.x, y: taban.y - 450 }, 360, 240, KARE_MS.bulut, { kay: 40 });
      ozel(G.ohh, 1200); soyle('ml-oh');
      sonra(1200, () => { gec('puar'); ziplat(dokPuar); });
      return true;
    }
    if (h.ad !== 'gozluk' || gozlukTakili) return false;
    if (yakin(uc, YAKIN.burunAlti, TEMAS.biyik)) {
      if (tersSakasi && performance.now() - tersSakasi < 1600) return false;
      tersSakasi = performance.now(); gozlukYer.hidden = true; I.birak(h); goster(tersR, true);
      ses(EFEKT.biyik, 0.8); ozel(G.kikir, 1500); soyle('ml-biyik');
      sonra(1600, () => { goster(tersR, false); gozlukYer.hidden = false; ziplat(gozlukYer); });
      return true;
    }
    if (!yakin(uc, YAKIN.gozOrta, TEMAS.gozluk)) return false;
    gozlukTakili = true; gozlukYer.hidden = true; I.birak(h); goster(gozlukR, true);
    pop(gozlukR, 200); ses(EFEKT.gozluk, 0.8); ozel(G.gulen, 900); kinoTepki('sevin', 600, 16);
    sonra(900, () => {
      goster(kagitY.kutu, true); pop(kagitY.kutu, 240); koseler[0].hidden = false;
      gec('kagit'); ziplat(koseler[0]);
    });
    return true;
  }

  function damlat(uc: Nokta, yer: number | 'burun') {
    const hedef = yer === 'burun' ? YAKIN.burun : YAKIN.goz[yer];
    // Şişeyi değil, yalnız damlayı gözün merkezine indir. Son karesinde hedefte kaybolur.
    const damla = resim(PLN.damla, 'vk-katman');
    ortala(damla, hedef, 32, 48); I.etkiKati.append(damla);
    const dus = damla.animate([{ translate: (uc.x - hedef.x) + 'px ' + (uc.y + 24 - hedef.y) + 'px' }, { translate: '0 0' }],
      { duration: sure(260), easing: 'ease-in' });
    void dus.finished.then(() => damla.remove(), () => damla.remove());
    ses(EFEKT.damla, 0.8);
    if (yer === 'burun') {
      burunPuflendi = true;
      burunSakasi = performance.now();
      sonra(260, () => { ozel(G.hap0, 500); soyle('ml-hap'); });
      sonra(760, () => {
        ozel(G.hap1, 700);
        void oynat(PLN.bulut, YAKIN.burun, 250, 175, KARE_MS.bulut, { kayX: kinoBurun.x - YAKIN.burun.x, kay: YAKIN.burun.y - kinoBurun.y });
      });
      sonra(760 + PLN.bulut.length * KARE_MS.bulut, () => { kinoPoz(PLN.kinoHapsu, 900); ses(EFEKT.hapsu, 0.9); });
      sonra(2300, () => { soyle('ml-sen'); ozel(G.kikir, 1200); });
      return;
    }
    gozDamla[yer] = true;
    sonra(260, () => {
      ozel(G.kirp, 2 * KARE_MS.poz); ses(EFEKT.kirp, 0.6);
      sonra(2 * KARE_MS.poz, () => {
        goster(parlaR[yer], true); parilti(hedef, 120);
        sonra(390, () => goster(parlaR[yer], false));
      });
    });
  }

  let cantaSozu = false;
  function kare(dt: number, an: number, h: Tutulan | null, uc: Nokta | null) {
    const a = asama();
    // Çantayı hemen açan çocuk da Mila'nın ilk sözünü tam duysun.
    if (a === 'canta' && !cantaSozu) {
      cantaSozu = true;
      sonra(450, () => soyle('ml-hap'));
    }
    // Gözlüğü taşırken bıyık hizasından geçmek tek başına şakayı başlatmaz.
    const biyikta = h?.ad === 'gozluk' && uc && yakin(uc, YAKIN.burunAlti, TEMAS.biyik);
    biyikMs = biyikta ? biyikMs + dt : 0;
    if (h && uc && (a === 'vazo' || a === 'gozluk') && (!biyikta || biyikMs >= 140)) yerlestir(h, uc);
    // 2 · puar: benekte PUAR_MS tut → pof; Kino'ya tutulursa bıyıkları dalgalanır
    if (h && uc && a === 'puar' && h.ad === 'puar') {
      if (yakin(uc, kinoBurun, 148) && (!kinoBiyik || an - kinoBiyik > 3000)) { kinoBiyik = an; kinoPoz(PLN.kinoBiyik, 1400); ses(EFEKT.biyik, 0.8); ses(EFEKT.puf, 0.6); }
      const i = benekler.findIndex((p, k) => !benekR[k].classList.contains('pl-yok') && yakin(uc, p, TEMAS.puar));
      if (i !== puarHedef) { puarHedef = i; puarMs = 0; }
      if (i >= 0) {
        puarMs += dt; puarY.goster(PLN.puarSikili);
        if (puarMs >= PUAR_MS) {
          puarMs = 0; puarHedef = -1; puflenen++; goster(benekR[i], false); puarY.goster(PLN.puar); ses(EFEKT.puf, 0.8, 1 + puflenen * 0.05);
          void oynat(PLN.puf, benekler[i], 160, 160, KARE_MS.puf, { kay: 80 }); ozel(G.gidik, 400);
          if (puflenen >= benekler.length) {
            I.birak(h); kullanildi(dokPuar);
            sonra(700, () => { gec('damla'); if (!I.soruAcik()) ziplat(dokSise); });
          }
        }
      } else puarY.goster(PLN.puar);
    }
    // 3 · göz damlası: şişe gözün üstünde, uzakta; damla düşer. Burnun üstündeyse burna düşer (şaka)
    if (h && uc && a === 'damla' && h.ad === 'sise') {
      // Yanlış sürüklemede de şişenin ucu gözün üstünde kalsın. Damlatma
      // kararını ise gerçek tutuş verir, göze bastırmak işlem sayılmaz.
      const pay = Math.max(...YAKIN.goz.map(g => {
        const yan = Math.min(1, (115 - Math.abs(uc.x - g.x)) / 35);
        const dy = uc.y - g.y;
        return Math.max(0, Math.min(DAMLA_UST.en + dy, DAMLA_UST.en, 260 - dy)) * Math.max(0, yan);
      }));
      const kaydir = pay ? '0 -' + pay + 'px' : '';
      h.kutu.style.translate = kaydir;
      if (h.golge) h.golge.style.translate = kaydir;
      const yer = damlaYeri(uc);
      if (yer !== damlaHedef) { damlaHedef = yer; damlaMs = 0; burunPuflendi = false; }
      if (yer !== -1 && (yer === 'burun' ? !burunPuflendi && (!burunSakasi || an - burunSakasi > 3500) : !gozDamla[yer])) {
        damlaMs += dt;
        if (damlaMs >= DAMLA_MS) {
          damlaMs = 0; damlat(uc, yer);
          if (gozDamla.every(Boolean)) {
            I.birak(h); kullanildi(dokSise);
            sonra(1000, () => { gec('maske'); ziplat(dokMaske); });
          }
        }
      }
    }
    // 4 · Gözdeki büyük maske ve sürüklenen küçük maske aynı anda görünmez.
    if (h && uc && a === 'maske' && h.ad === 'maske' && !maskeBitti) {
      const oturdu = yakin(uc, YAKIN.gozOrta, TEMAS.maske);
      maskeGoster(h, oturdu);
      if (oturdu) {
        if (!maskeMs) void oynat(PLN.serin, { x: YAKIN.gozOrta.x, y: YAKIN.gozOrta.y - 140 }, 300, 200, KARE_MS.serin, { kay: 60 });
        maskeMs += dt;
        if (maskeMs >= MASKE_MS) {
          maskeBitti = true; I.birak(h); kullanildi(dokMaske); ses(EFEKT.serin, 0.8); ozel(G.ohh, 1400); soyle('ml-serin');
          sonra(1500, () => { goster(maskeR, false); gec('rulo'); ziplat(dokRulo); });
        }
      } else maskeMs = 0;
    }
    // 5 · İki temas arasındaki havada taşımayı rulo mesafesine sayma.
    if (h && uc && a === 'rulo' && h.ad === 'rulo') {
      if (!tulumdaMi(uc)) ruloOnce = null;
      else if (!ruloOnce) ruloOnce = uc;
      else {
        const dx = uc.x - ruloOnce.x, yon = Math.sign(dx);
        if (Math.abs(dx) > 2) {
          ruloYol += Math.abs(dx); ruloOnce = uc;
          if (ruloYon && yon !== ruloYon) ruloDonus++;
          ruloYon = yon;
          if (an - sonRulo > 300) { sonRulo = an; ses(EFEKT.rulo, 0.5, 1.1); }
          const ilerleme = Math.floor(ruloYol / RULO_YOLU * Z.rulo);
          const k = Math.min(Z.rulo, ruloDonus + 1, ilerleme);
          if (k > ruloKademe) {
            ruloKademe = k;
            tulumR.forEach((r, i) => goster(r, i >= Math.round(k * tulumR.length / Z.rulo)));
            ruloY.goster(PLN.rulo[Math.min(PLN.rulo.length - 1, k)]);
            parilti(uc, 110); ozel(G.gidik, 500);
            if (k === 1) soyle('ml-gidik');
            if (k === Z.rulo) {
              I.birak(h); kullanildi(dokRulo); ozel(G.gulen, 900);
              sonra(900, () => { gec('perde'); ziplat(perdeR); });
            }
          }
        }
      }
    }
    defter.kare(h, uc);
    // duruş
    if (laleElde) poz(G.kokla);
    else if (an < ozelSon && ozelPoz) poz(ozelPoz);
    else if (a === 'vazo') poz(vazoda ? G.ohh : h?.ad === 'demet' ? G.kisik : G.demetli);
    else if (a === 'puar' || a === 'damla') poz(an % 3000 < 140 ? G.kirp : G.kisik);
    else poz(an % 3000 < 140 ? G.kirp : an % 1600 < 800 ? G.bekle0 : G.bekle1);
  }

  // Tek dokunuşta da kit aynı gerçek araç ucunu kullanır. Uzak sürüklemede yardım başlamaz.
  const perdeNoktasi = (x: number) => ({ x: x - 40, y: (pencere.ust + pencere.alt) / 2 });
  function ornek(): Nokta[] {
    switch (asama()) {
      case 'vazo': return vazoda ? [] : [YAKIN.vazo];
      case 'puar': {
        const i = benekR.findIndex(r => !r.classList.contains('pl-yok'));
        return i < 0 ? [] : [benekler[i]];
      }
      case 'damla': {
        const i = gozDamla.indexOf(false);
        return i < 0 ? [] : [{ x: YAKIN.goz[i].x, y: YAKIN.goz[i].y - 200 }];
      }
      case 'maske': return maskeBitti ? [] : [YAKIN.gozOrta];
      case 'rulo': return ruloKademe >= Z.rulo ? [] :
        [-110, 110, -110, 110].map(dx => ({ x: YAKIN.tulum.x + dx, y: YAKIN.tulum.y }));
      case 'perde': return perdeKapali ? [] : [perdeNoktasi(pencere.kapali)];
      case 'gozluk': return gozlukTakili || gozlukYer.hidden ? [] : [YAKIN.gozOrta];
      case 'kagit': return katlanan >= Z.katla ? [] : [YAKIN.kagitYeri];
      case 'defter': return defter.durum().cikartma ? [DEFTER.damgaHedefi] : [DEFTER.yuvalar[1]];
      default: return [];
    }
  }

  const durum = () => ({
    vazoda, puflenen, hedefBenek: benekler.length, kinoBiyik: kinoBiyik > 0, gozDamla: gozDamla.filter(Boolean).length, burunSakasi: burunSakasi > 0, maskeBitti,
    ruloKademe, perdeKapali, saklandi: saklandi > 0, gozlukTakili, tersSakasi: tersSakasi > 0, katlanan, cicek: CICEKLER[cicek], gozluk: GOZLUK_RENK[gozlukRenk], kagit: KAGIT_RENK[kagitRenk],
    ...defter.durum(), laleElde, yanlisAlet, poz: pozSimdi, hedef: Z,
  });
  return {
    yaklasinca: () => { gec('vazo'); if (!I.soruAcik()) ziplat(demetYer); },
    kare,
    kutlamaYeri: { x: YAKIN.gozOrta.x, y: YAKIN.gozOrta.y - 200 },
    siradaki, ornek,
    ornekBekleme: () => asama() === 'maske' ? MASKE_MS + 120 : asama() === 'damla' ? DAMLA_MS + 70 : asama() === 'puar' ? PUAR_MS + 60 : 120,
    kinoSasirsin: () => false,
    bosDokunus: (p: Nokta) => { if (Math.abs(p.x - YAKIN.gozOrta.x) < 300 && p.y > 150 && p.y < 900) { hop(govdeY.kutu, 8, 200); ses('e-hihi', 0.4, 1.2); } },
    kalkinca: (t: Tutulan, iptal: boolean) => {
      defter.kalkinca(t);
      if (t.ad === 'puar') { puarMs = 0; puarHedef = -1; puarY.goster(PLN.puar); }
      if (t.ad === 'sise') {
        damlaMs = 0; damlaHedef = -1;
        t.kutu.style.translate = '';
        if (t.golge) t.golge.style.translate = '';
      }
      if (t.ad === 'maske' && !maskeBitti) { maskeMs = 0; maskeGoster(t, false); }
      if (t.ad === 'rulo') ruloOnce = null;
      if (t.ad === 'gozluk') biyikMs = 0;
      if (!iptal && (t.ad === 'demet' || t.ad === 'gozluk')) return yerlestir(t, I.ucNoktasi(t));
      return false;
    },
    test: {
      durum, gizli: () => gizli.sayi(),
      demet: () => I.ekrana(YAKIN.eller), vazo: () => I.ekrana(YAKIN.vazo), benek: (i: number) => I.ekrana(benekler[i]), benekSayisi: () => benekler.length,
      gozUstu: (i: number) => I.ekrana({ x: YAKIN.goz[i].x, y: YAKIN.goz[i].y - 200 }), burunUstu: () => I.ekrana({ x: YAKIN.burun.x, y: YAKIN.burun.y - 200 }),
      gozOrta: () => I.ekrana(YAKIN.gozOrta), burunAlti: () => I.ekrana(YAKIN.burunAlti), tulum: () => I.ekrana(YAKIN.tulum), kino: () => I.ekrana(kinoBurun),
      perde: () => I.ekrana(perdeNoktasi(perdeX)), perdeKapali: () => I.ekrana(perdeNoktasi(pencere.kapali)),
      perdeSaka: () => I.ekrana(perdeNoktasi(pencere.saka - 60)),
      gozluk: () => I.ekrana(YAKIN.gozlukYeri), kagitOrta: () => I.ekrana(YAKIN.kagitYeri),
      kose: (i: number) => I.ekrana({ x: YAKIN.kagitYeri.x + KATLAMA_KOSELERI[i].x * 0.8, y: YAKIN.kagitYeri.y + KATLAMA_KOSELERI[i].y * 0.8 }),
      ...defter.test,
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
