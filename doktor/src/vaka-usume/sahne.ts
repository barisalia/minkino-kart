// Minik Doktor · Y12 "Lokum'un Üşümesi" (sekiz adım; veri.ts başındaki senaryo). İskelet (masa, kamera, aletler, kapanış)
// vaka-kit'te; burada yakın planın katmanları, el hareketleri ve Lokum'un tepkileri.
// Çizimler Astra'dan (assets/doktor/usume/; defter ve damga Dikenli Pati'den). Biri eksikse ekranda hiçbir görüntü olmaz;
// geliştirmede ?taslak ile geçici çizimler (doktor/araclar/yeni-vaka-taslak.ts).
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur, oynayisRast, tohumVerildi } from '../vaka-kit/cesit';
import './usume.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { gizliKino } from '../vaka/gizli';
import { defterKur } from '../vaka/defter-ek';
import { eksikCizimleri, el, hop, koy, ortala, pop, sure, titret, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  ALETLER, DESENLER, EFEKT, EFEKTLER, HASTA_DUGMESI, KAPANIS, KARE_MS, KULAK_FIRLAMA, MASA, PAYLASILAN, RENKLER, SES_ADLARI, UFLE_YOLU, USU, USU_DOSYALAR, YAKIN, ZORLUK,
  HIZLI_KARISTIR, aciFarki, ovmaAdimi, ovmaBaslangici, ovmaKademesi, patideMi, soyleyis, yakin, type Asama,
  usumeCesitSec, MASA_POZLARI, USU_SECIM,
  DUSUNME_5, SAYMA_5,
} from './veri';
import lokumPortre from '../../../assets/doktor/serbest/sb-portre-lokum.webp?url';
import { ELDE_OLCEK } from '../vaka/veri';
import { FINCAN_BUHARI } from '../vaka-kit/fincan';

// Fincan buharının açılma ve dağılma çizimleri arasına dört ıhlamur pozu girer.
const cay = import.meta.glob<string>('../../../assets/doktor/karin/cay-buhar-*.webp', { eager: true, query: '?url', import: 'default' });
const ORTAK_CIZIMLER = [...PAYLASILAN, ...FINCAN_BUHARI];

export const eksikCizimler = (): string[] => eksikCizimleri('usume', [...USU_DOSYALAR, ...USU_SECIM], ORTAK_CIZIMLER);
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  // Çanta, tepsi ve yakın planda aynı seçim. Önyükleme oynayış kaydına yazmaz.
  const rast = TEST_MODU && !tohumVerildi()
    ? ((t = 11) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648)()
    : oynayisRast(11);
  const sec = (r: () => number) => usumeCesitSec(r, ZORLUK[yas].kar);
  const kurulum = secenek.onyukle ? sec(rast) : cesitKur('usume', sec, rast, 3);
  const cantaAletleri = [USU.corapYun[kurulum.renk], USU.battaniye[kurulum.desen], USU.demlik, USU.kulaklik];
  const ekler = [kurulum.desen && DESENLER[kurulum.desen], kurulum.renk && RENKLER[kurulum.renk]].filter(Boolean);
  const kapanis = MASA_POZLARI.map(poz => ({ poz, katlar: ekler.map(ek => poz + '-' + ek) }));
  vakaBaslat(kok, yas, secenek, {
    oyun: 'usume', klasor: 'usume', dusunme: DUSUNME_5, sayma: SAYMA_5,
    dosyalar: [...USU_DOSYALAR, ...kapanis.flatMap(k => k.katlar)], paylasilan: ORTAK_CIZIMLER,
    hasta: { ad: 'Lokum', kutu: MASA.lokum, bekleme: [USU.masaBekle[0], USU.masaBekle[1]], kirp: USU.masaKirp, sevinc: [USU.masaSevinc[0], USU.masaSevinc[1]],
      son: USU.masaSon, sonKareMs: KARE_MS.titrek,
      dokunma: MASA.dokunma, dugme: HASTA_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri, seritAletleri: cantaAletleri.slice(0, 3),
    yakinFon: USU.fon,
    sesler: [...SES_ADLARI, ...EFEKTLER],
    sozler: { giris: soz('lu-merhaba'), canta: soz('lu-canta'), son: soz('lu-son') },
    kapanis: KAPANIS,
  }, I => {
    // Aynı yığındaki poz ve giysisi tek CSS seçicisiyle aynı karede değişir.
    const pozlar = I.hub.querySelectorAll<HTMLImageElement>('.vk-zipzip > img');
    for (const { poz, katlar } of kapanis) {
      if (!katlar.length) continue;
      const temel = Array.from(pozlar).find(im => im.getAttribute('src') === I.adres(poz));
      if (!temel) continue;
      const giysi = el('div', 'us-giysi vk-tam');
      for (const ad of katlar) giysi.append(I.resim(ad, 'vk-tam'));
      temel.after(giysi);
    }
    return kur(I, kurulum, rast);
  });
}

function kur(I: Iskelet, kurulum: ReturnType<typeof usumeCesitSec>, rast: () => number) {
  const Z = ZORLUK[I.yas];
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  const soyle = (ad: string) => I.soyle(soz(ad));
  const B = USU.bas;
  const { karlar, renk, desen, fincanRengi, firlayanKulak } = kurulum;

  // ——————————————————————————— durum
  let karKalan = karlar.length, ov = ovmaBaslangici(), patiKademe = 0;
  let islakCikti = false, corapGiydi = false, corapKulakta = false, corapKulakOldu = false, battaniyede = false, ceeOldu = false;
  let dalAtildi = false, dokulen = 0, tur = 0, kasikAci: number | null = null, aciToplam = 0, yaprakUctu = false;
  let ufle = 0, ufleBas: number | null = null as number | null, icti = false, kendiUfledi = false, kendiUfleme = 0;
  let kulaklikTakildi = false, kulakFirladi = 0, kulakDisarda = false, isindi = false;
  let temas = 0, sonIsik = 0, sonKaristir = 0, sonTitreme = 0;
  let ozelYuz = '', ozelSon = 0, basSimdi = '';

  // ——————————————————————————— yakın plan katmanları
  const y = I.yakin;
  const lokum = el('div', 'vk-fon vk-soluk');
  let disKulak = firlayanKulak;
  const basY = yigin([...Object.values(B), ...USU.kulakFirla], 'vk-fon vk-tam');
  let ilkOmuz = 0;
  const basGoster = (ad: string) => {
    const poz = kulakDisarda ? USU.kulakFirla[disKulak] : ad;
    if (poz !== basSimdi) { basSimdi = poz; basY.goster(poz); }
  };
  const yuz = (ad: string, ms: number) => { ozelYuz = ad; ozelSon = performance.now() + sure(ms); basGoster(ad); };
  const patiY = yigin(USU.pati, 'vk-fon vk-tam');
  const corapAyak = yigin(USU.corapAyakta, 'vk-fon vk-tam us-yok'); corapAyak.goster(USU.corapAyakta[renk]);
  const battaniyeOmuz = yigin(USU.battaniyeOmuz, 'vk-fon vk-tam us-yok'); battaniyeOmuz.goster(USU.battaniyeOmuz[desen]);
  const battaniyeBas = resim(USU.battaniyeBas, 'vk-fon us-yok');
  const kulaklikBasta = resim(USU.kulaklikBasta, 'vk-fon us-yok');
  const corapKulak = resim(renk === 0 ? USU.corapKulak : USU.corapYun[renk], 'vk-katman us-kulak-corap us-yok');
  const goster = (e: HTMLElement, acik: boolean) => e.classList.toggle('us-yok', !acik);
  // kar taneleri: her biri dokunulup süpürülür
  const karlarEl = karlar.map(p => {
    const b = el('button', 'vk-katman us-kar'); b.type = 'button'; b.setAttribute('aria-label', 'Kar tanesi');
    ortala(b, p, 120, 120); b.append(resim(USU.kar[Math.floor(rast() * USU.kar.length) % USU.kar.length], 'vk-tam'));
    // Dokunma tek taneyi, aynı parmağın aşağı hareketi yolundakileri silker.
    const silk = () => {
      if (I.tutulan() || asama() !== 'kar' || b.hidden || I.soruAcik()) return;
      b.hidden = true; karKalan--;
      void oynat(USU.karErir, { x: p.x, y: p.y + 60 }, 160, 120, KARE_MS.erir, { kay: -60 });
      ses(EFEKT.fis, 0.7, 1 + (karlar.length - karKalan) * 0.05); kinoTepki('sevin', 300, 8);
      if (p.y < 300) { hop(lokum, 12, 200); ses(EFEKT.pirr, 0.6, 1.3); }
      if (karKalan <= 0) { yuz(B.kikir, 700); gec('ov'); patiAlani.hidden = false; ziplat(patiAlani); }
    };
    b.addEventListener('pointerdown', e => { if (e.button === 0) silk(); });
    addEventListener('pointermove', e => {
      if (asama() === 'kar' && (e.buttons & 1) && e.movementY > 0 && yakin(I.noktaya(e), p, 64)) silk();
    }, { signal: I.iptal });
    return b;
  });
  // dokunma alanları: patiler (ovma), ıslak çorap, kulak (fırlayan), pati (sıcaklık)
  const alan = (sinif: string, etiket: string, k: { sol: number; ust: number; g: number; y: number }) => { const b = el('button', 'vk-katman us-alan ' + sinif); b.type = 'button'; b.setAttribute('aria-label', etiket); koy(b, k); b.hidden = true; return b; };
  const patiAlani = alan('us-pati', 'Lokum\'un patileri', { sol: YAKIN.pati.x - YAKIN.pati.rx, ust: YAKIN.pati.y - YAKIN.pati.ry, g: YAKIN.pati.rx * 2, y: YAKIN.pati.ry * 2 });
  const islak = alan('us-islak', 'Islak çorap', { sol: YAKIN.ayak[0].x - 120, ust: YAKIN.ayak[0].y - 110, g: 240, y: 200 });
  islak.append(resim(USU.corapIslak, 'vk-tam'));
  // Fırlayan kulak, kulaklığın dışına ve üstüne uzanıyor.
  const kulakKutu = (i: number) => i === 0
    ? { sol: 460, ust: 90, g: 330, y: 320 }
    : { sol: 1010, ust: 65, g: 365, y: 345 };
  const kulakAlani = alan('us-kulak', 'Fırlayan kulak', kulakKutu(disKulak));
  const sicakAlani = alan('us-sicak', 'Lokum\'un patisi', { sol: YAKIN.pati.x - 180, ust: YAKIN.pati.y - 110, g: 360, y: 220 });
  // masa: fincan, ıhlamur dalı, kaşık, demlik (masada duran; demlik şeritten de gelir)
  const fincanY = yigin([USU.fincan[fincanRengi], USU.fincanDolu[fincanRengi]], 'vk-katman us-fincan'); ortala(fincanY.kutu, YAKIN.fincan, 260, 260);
  // Fincan ağzı (160,120)/400. Dökülme çizgisinin dolu kısmı y=9…290.
  const agiz = { x: YAKIN.fincan.x - 26, y: YAKIN.fincan.y - 52 };
  const ibrikUcu = { x: agiz.x, y: agiz.y - 168 };
  const akis = yigin(USU.dokulme, 'vk-katman us-akis us-yok');
  ortala(akis.kutu, { x: agiz.x, y: ibrikUcu.y + 85 }, 120, 180);
  const buhar = el('div', 'vk-katman us-buhar');
  koy(buhar, { sol: 0, ust: 0, g: 2048, y: 1152 });
  const kareler = FINCAN_BUHARI.map(ad => {
    const im = resim(ad, 'vk-katman');
    ortala(im, { x: agiz.x, y: agiz.y - 82 }, 200, 300);
    return im;
  });
  const orta = Object.keys(cay).sort().map((ad, i) => {
    const im = el('img', 'vk-katman'); im.alt = ''; im.src = cay[ad];
    ortala(im, { x: agiz.x, y: agiz.y - 129 - 6 * i }, 144, 192);
    return im;
  });
  kareler.splice(5, 0, ...orta);
  for (const im of kareler) { im.hidden = true; buhar.append(im); }
  let dumanBas = 0, duman = -1;
  function buharGoster(an: number, elde: boolean) {
    const i = !dumanBas || icti || elde || ufle >= Z.ufle ? -1 : Math.floor((an - dumanBas) / KARE_MS.buhar) % kareler.length;
    if (duman === i) return;
    if (duman >= 0) kareler[duman].hidden = true;
    duman = i;
    if (i >= 0) kareler[i].hidden = false;
  }
  const yaprak = el('div', 'vk-katman vk-tam us-yaprak us-yok');
  yaprak.append(resim(USU.yaprak, 'vk-tam'));
  function yaprakFirlat() {
    if (!I.kinoYakin) return;
    yaprakUctu = true;
    // Burunla birlikte hareket etsin. Kino'nun kutusu dar ekranlarda yukarı alınır.
    const kino = I.kinoYakin;
    const kutu = kino.getBoundingClientRect(), sahne = I.sahne.getBoundingClientRect();
    const oran = 2048 / sahne.width;
    const x = kutu.width * oran * .537, yy = kutu.height * oran * .43;
    const dx = agiz.x - (kutu.left - sahne.left) * oran - x;
    const dy = agiz.y - (kutu.top - sahne.top) * oran - yy;
    ortala(yaprak, { x, y: yy }, 98, 98); kino.append(yaprak); goster(yaprak, true);
    yaprak.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: dx / 2 + 'px -420px' }, { translate: '0 0' }],
      { duration: sure(520), easing: 'ease-out' });
    setTimeout(() => {
      if (!I.calisiyor()) return;
      goster(yaprak, false); ses(EFEKT.hapsu, 0.8); kinoTepki('sasir', 900, 26);
    }, sure(1050));
  }
  const dalYer = el('button', 'vk-katman us-masa'); dalYer.type = 'button'; dalYer.setAttribute('aria-label', 'Ihlamur dalı'); ortala(dalYer, YAKIN.dalYeri, 200, 200); dalYer.append(resim(USU.ihlamur, 'vk-tam')); dalYer.hidden = true;
  const kasikYer = el('button', 'vk-katman us-masa'); kasikYer.type = 'button'; kasikYer.setAttribute('aria-label', 'Kaşık'); ortala(kasikYer, YAKIN.kasikYeri, 220, 220); kasikYer.append(resim(USU.kasik, 'vk-tam')); kasikYer.hidden = true;
  const fincanDugme = el('button', 'vk-katman us-masa us-fincan-dugme'); fincanDugme.type = 'button'; fincanDugme.setAttribute('aria-label', 'Fincan'); ortala(fincanDugme, YAKIN.fincan, 260, 260); fincanDugme.hidden = true;
  lokum.append(basY.kutu, battaniyeOmuz.kutu, patiY.kutu, corapAyak.kutu, kulaklikBasta, battaniyeBas, corapKulak);
  y.append(lokum, ...karlarEl,
    patiAlani, islak, kulakAlani, sicakAlani, fincanY.kutu, akis.kutu, buhar, dalYer, kasikYer, fincanDugme);
  // şerit: yün çorap, battaniye, demlik, kulaklık
  const dokCorap = I.dokDugmesi(0, USU.corapYun[renk], 'Yün çorap'), dokBattaniye = I.dokDugmesi(1, USU.battaniye[desen], 'Battaniye');
  const dokDemlik = I.dokDugmesi(2, USU.demlik, 'Demlik'), dokKulaklik = I.dokDugmesi(3, USU.kulaklik, 'Kulaklık');
  // eldeki aletler
  const demlikY = yigin([USU.demlik, USU.demlikEgik], 'vk-alet-yigin');
  I.aletEkle('corap', ALETLER.corap, [resim(USU.corapYun[renk])], USU.corapYun[renk]);
  I.aletEkle('battaniye', ALETLER.battaniye, [resim(USU.battaniye[desen])], USU.battaniye[desen]);
  I.aletEkle('demlik', ALETLER.demlik, [demlikY.kutu], USU.demlik);
  I.aletEkle('dal', ALETLER.dal, [resim(USU.ihlamur)], USU.ihlamur);
  I.aletEkle('kasik', ALETLER.kasik, [resim(USU.kasik)], USU.kasik);
  const fincanElY = yigin([USU.fincanDolu[fincanRengi]], 'vk-alet-yigin');
  I.aletEkle('fincan', ALETLER.fincan, [fincanElY.kutu], USU.fincanDolu[fincanRengi]);
  I.aletEkle('kulaklik', ALETLER.kulaklik, [resim(USU.kulaklik)], USU.kulaklik);

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => I.asamaGec(a);

  // ——————————————————————————— 2 · ovma (parmak patilerde sağa sola)
  let ovId = -1, ovSon: Nokta | null = null;
  patiAlani.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'ov') return;
    ovId = e.pointerId; ovSon = I.noktaya(e); try { patiAlani.setPointerCapture(e.pointerId); } catch { /* */ }
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== ovId || !ovSon || asama() !== 'ov') return;
    const p = I.noktaya(e), once = ovSon, dx = p.x - once.x; ovSon = p;
    if (!patideMi(p) || !patideMi(once)) return;
    ov = ovmaAdimi(ov, dx);
    const k = ovmaKademesi(ov, Z.ovYolu, Z.ov);
    if (ov.yol >= Z.ovYolu / 3 && !patiKademe) patiY.goster(USU.pati[1]);
    if (k > patiKademe) {
      patiKademe = k; patiY.goster(USU.pati[k === Z.ov ? 2 : 1]);
      void oynat(USU.isilti, { x: YAKIN.pati.x + (rast() - 0.5) * 300, y: YAKIN.pati.y - 40 }, 160, 160, KARE_MS.isilti);
      ses(EFEKT.ov, 0.7, 1 + k * 0.1); yuz(B.kikir, 500);
      if (k === 1) soyle('lu-gidik');
      if (k >= Z.ov) { ovId = -1; patiAlani.hidden = true; ses('e-cin', 0.6, 1.2); kinoTepki('sevin', 600, 20); gec('corap'); islak.hidden = false; ziplat(islak); }
    }
  }, { signal: I.iptal });
  const ovBirak = (e: PointerEvent) => { if (e.pointerId === ovId) { ovId = -1; ovSon = null; } };
  addEventListener('pointerup', ovBirak, { signal: I.iptal });
  addEventListener('pointercancel', ovBirak, { signal: I.iptal });

  // ——————————————————————————— 3a · ıslak çorabı çekip çıkar (sürükle)
  let islakId = -1, islakBas: Nokta | null = null;
  islak.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'corap' || islakCikti) return;
    islakId = e.pointerId; islakBas = I.noktaya(e); try { islak.setPointerCapture(e.pointerId); } catch { /* */ }
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== islakId || !islakBas) return;
    const p = I.noktaya(e), d = Math.hypot(p.x - islakBas.x, p.y - islakBas.y);
    islak.style.translate = `${p.x - islakBas.x}px ${p.y - islakBas.y}px`;
    if (d > 160) {
      islakId = -1; islakCikti = true; islak.hidden = true; islak.style.translate = '';
      ses(EFEKT.slop, 0.9); void oynat([USU.birikinti], { x: YAKIN.ayak[0].x - 140, y: YAKIN.ayak[0].y - 29 }, 300, 120, 2200);
      ziplat(dokCorap);
    }
  }, { signal: I.iptal });
  const islakBirak = (e: PointerEvent) => { if (e.pointerId === islakId) { islakId = -1; islak.style.translate = ''; } };
  addEventListener('pointerup', islakBirak, { signal: I.iptal });
  addEventListener('pointercancel', islakBirak, { signal: I.iptal });

  // ——————————————————————————— 7b · fırlayan kulağı yerine it
  kulakAlani.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'kulaklik' || !kulakDisarda) return;
    kulakDisarda = false; kulakAlani.hidden = true; basGoster(B.gulen);
    ses(EFEKT.tak, 0.7, 1.2); hop(lokum, 8, 160);
    if (kulakFirladi < KULAK_FIRLAMA[I.yas]) setTimeout(() => { if (I.calisiyor()) kulakFirlat(); }, sure(700));
    else { yuz(B.gulen, 600); kinoTepki('sevin', 600, 18); gec('sicak'); sicakAlani.hidden = false; ziplat(sicakAlani); }
  });
  function kulakFirlat() {
    disKulak = kulakFirladi === 0 ? firlayanKulak : 1 - firlayanKulak;
    koy(kulakAlani, kulakKutu(disKulak));
    kulakFirladi++; kulakDisarda = true; basGoster(B.gulen);
    ses(EFEKT.pirr, 0.7, 1.1); kulakAlani.hidden = false; ziplat(kulakAlani);
  }

  // ——————————————————————————— 8 · sıcaklık: patiye basılı tut
  let sicakId = -1, sicakBas = 0;
  sicakAlani.addEventListener('pointerdown', e => {
    if (e.button !== 0 || sicakId >= 0 || I.tutulan() || asama() !== 'sicak' || isindi) return;
    sicakId = e.pointerId; sicakBas = performance.now();
    try { sicakAlani.setPointerCapture(e.pointerId); } catch { /* pencere de bırakmayı dinliyor */ }
  });
  const sicakBirak = (e: PointerEvent) => { if (e.pointerId === sicakId) sicakId = -1; };
  sicakAlani.addEventListener('lostpointercapture', sicakBirak);
  addEventListener('pointermove', e => {
    if (e.pointerId !== sicakId) return;
    const p = I.noktaya(e);
    if (Math.abs(p.x - YAKIN.pati.x) > 180 || Math.abs(p.y - YAKIN.pati.y) > 110) sicakBirak(e);
  }, { signal: I.iptal });
  addEventListener('blur', () => {
    sicakId = ovId = islakId = ufleId = -1; islak.style.translate = '';
  }, { signal: I.iptal });
  addEventListener('pointerup', sicakBirak, { signal: I.iptal });
  addEventListener('pointercancel', sicakBirak, { signal: I.iptal });

  // ——————————————————————————— 6a · üfle: buharın üstünde parmak yukarı kayar
  const ufleAlani = alan('us-ufle', 'Buhar', { sol: YAKIN.fincan.x - 160, ust: YAKIN.fincan.y - 360, g: 320, y: 320 });
  y.append(ufleAlani);
  let ufleId = -1;
  ufleAlani.addEventListener('pointerdown', e => { if (e.button !== 0 || I.tutulan() || asama() !== 'ic' || ufle >= Z.ufle) return; ufleId = e.pointerId; ufleBas = I.noktaya(e).y; try { ufleAlani.setPointerCapture(e.pointerId); } catch { /* */ } });
  addEventListener('pointermove', e => {
    if (e.pointerId !== ufleId || ufleBas === null) return;
    const yy = I.noktaya(e).y;
    if (ufleBas - yy >= UFLE_YOLU) {
      ufle++; ufleBas = null; ufleId = -1; ses(EFEKT.ufle, 0.6, 1 + ufle * 0.1);
      buhar.style.opacity = String(1 - ufle / Z.ufle);
      if (ufle >= Z.ufle) { ufleId = -1; ufleAlani.hidden = true; ziplat(fincanDugme); }
    }
  }, { signal: I.iptal });
  const ufleBirak = (e: PointerEvent) => { if (e.pointerId === ufleId) { ufleId = -1; ufleBas = null; } };
  addEventListener('pointerup', ufleBirak, { signal: I.iptal });
  addEventListener('pointercancel', ufleBirak, { signal: I.iptal });

  // ——————————————————————————— 5 · masa: dal ve kaşık (sırayla)
  I.aletDugmesi(dalYer, 'dal', () => asama() === 'ihlamur' && !dalAtildi);
  I.aletDugmesi(kasikYer, 'kasik', () => asama() === 'ihlamur' && dokulen >= 1 && tur < Z.tur, () => { kasikAci = null; });
  I.aletDugmesi(fincanDugme, 'fincan', () => asama() === 'ic' && !icti);
  I.aletDugmesi(dokCorap, 'corap', () => asama() === 'corap' && islakCikti && !corapGiydi);
  I.aletDugmesi(dokBattaniye, 'battaniye', () => asama() === 'battaniye');
  I.aletDugmesi(dokDemlik, 'demlik', () => asama() === 'ihlamur' && dalAtildi && dokulen < 1);
  I.aletDugmesi(dokKulaklik, 'kulaklik', () => asama() === 'kulaklik' && !kulaklikTakildi);
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(DUSUNME_5[0], dokKulaklik, [dokCorap, dokBattaniye], () => YAKIN.bas);
  // 5+ sayma (vaka-kit/sayma.ts): kar adımında önce kar taneleri sayılır, sonra süpürülür
  I.sayma(SAYMA_5[0], () => karlar.map(p => ({ ortasi: p, yaricap: 64 })), i => hop(karlarEl[i], 10, 180));

  // ——————————————————————————— defter ve gizli sürpriz
  const defter = defterKur(I, USU.cikartma, () => void kutla(), 'usd');
  // Kapalı defter fonunun basılı portresini kapat, sağ sayfa ve damga hedeflerine dokunma.
  const defterFon = y.querySelector<HTMLImageElement>('.usd-defter .vk-fon')!;
  const portre = el('img', 'vk-katman'); portre.alt = ''; portre.src = lokumPortre;
  ortala(portre, { x: 526, y: 441 }, 512, 512);
  defterFon.after(portre);
  defterFon.parentElement!.style.borderImage = 'url("' + defterFon.src + '") 6 / 1200px / 1200px stretch';
  async function kutla() {
    kinoTepki('sevin', 800, 22);
    await new Promise(r => setTimeout(r, sure(600)));
    if (!I.calisiyor()) return;
    gec('kutlama'); void I.kutla();
  }
  const kinoTitrek = I.kinoYakin ? yigin(USU.kinoTitrek, 'vk-tam us-kino-ust us-yok') : null;
  if (kinoTitrek && I.kinoYakin) I.kinoYakin.append(kinoTitrek.kutu);
  const gizli = gizliKino(I, () => {
    // Kino da üşür, titrer; Lokum battaniyesinin yarısını Kino'ya uzatır
    soyle('ku-brr'); ses(EFEKT.takir, 0.7, 1.2);
    if (kinoTitrek) {
      goster(kinoTitrek.kutu, true); kinoTitrek.goster(USU.kinoTitrek[0]);
      setTimeout(() => kinoTitrek.goster(USU.kinoTitrek[1]), sure(KARE_MS.titrek));
      setTimeout(() => goster(kinoTitrek.kutu, false), sure(2 * KARE_MS.titrek));
    }
    setTimeout(() => { if (I.calisiyor() && asama() !== 'defter') { soyle('lu-son'); yuz(B.gulen, 900); } }, sure(900));
  }, undefined, ['giris', 'canta', 'defter', 'kutlama', 'son']);

  // Aynı şakayı kulaklık sırasında da göster, doğru seçeneği çocuğun elinden alma.
  function kulakCorabi(p: Nokta) {
    ortala(corapKulak, { x: p.x + (p.x < 900 ? -22 : 22), y: p.y + 107 }, renk === 0 ? 195 : 230, renk === 0 ? 260 : 230);
    corapKulakta = true; corapKulakOldu = true; goster(corapKulak, true);
    corapKulak.animate([{ rotate: '-10deg' }, { rotate: '12deg' }, { rotate: '-8deg' }, { rotate: '0deg' }], { duration: sure(900) });
    soyle('lu-kulak-corap'); yuz(B.kikir, 900); kinoTepki('sasir', 700, 16);
    setTimeout(() => { goster(corapKulak, false); corapKulakta = false; }, sure(1600));
  }
  const yanlisSecim = (e: PointerEvent) => e.button === 0 && asama() === 'kulaklik' && !kulaklikTakildi && !I.soruAcik() && !I.tutulan();
  // Başın üzerinden omza geçerken örtüyü bırakma. Duraklama aynı tutuşta,
  // ilk sabit noktaya göre ölçülür, yavaş sürükleme bekleme sayılmaz.
  let basDuragi: { tutus: Tutulan; nokta: Nokta; baslangic: number } | undefined;
  function cee(h: Tutulan, uc: Nokta, birakti: boolean) {
    if (ceeOldu || !yakin(uc, YAKIN.bas, 170)) {
      basDuragi = undefined;
      return false;
    }
    if (!birakti) {
      const an = performance.now();
      if (basDuragi?.tutus !== h || !yakin(uc, basDuragi.nokta, 14)) {
        basDuragi = { tutus: h, nokta: { ...uc }, baslangic: an };
        return false;
      }
      if (an - basDuragi.baslangic < 500) return false;
    }
    basDuragi = undefined;
    ceeOldu = true;
    void I.yerineKoy(h, uc, .15, 120);
    goster(battaniyeBas, true);
    setTimeout(() => {
      if (!I.calisiyor()) return;
      goster(battaniyeBas, false);
      if (asama() !== 'battaniye') return;
      yuz(B.cee, 900); soyle('lu-cee'); kinoTepki('sasir', 700, 16);
    }, sure(900));
    return true;
  }
  dokBattaniye.addEventListener('pointerdown', e => {
    if (yanlisSecim(e) && !corapKulakta) ziplat(dokKulaklik);
  });
  dokCorap.addEventListener('pointerdown', e => {
    if (yanlisSecim(e) && !corapKulakta && battaniyeBas.classList.contains('us-yok')) kulakCorabi(YAKIN.kulak[firlayanKulak]);
  });
  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'kar' ? karlarEl.filter(b => !b.hidden).slice(0, 1) : a === 'ov' ? [patiAlani] : a === 'corap' ? (islakCikti ? [dokCorap] : [islak]) : a === 'battaniye' ? [dokBattaniye]
      : a === 'ihlamur' ? (!dalAtildi ? [dalYer] : dokulen < 1 ? [dokDemlik] : [kasikYer]) : a === 'ic' ? (ufle < Z.ufle ? [ufleAlani] : [fincanDugme]) : a === 'kulaklik' ? (kulakDisarda ? [kulakAlani] : [dokKulaklik])
      : a === 'sicak' ? [sicakAlani] : defter.siradaki();
  };

  // Omuz ve ayak, daha yukarıda yapılan şakaların yolunda. Üzerinden geçmek yeterli değil.
  function giysi(h: Tutulan, uc: Nokta, dt: number, birakti: boolean) {
    const corap = h.ad === 'corap';
    const hedef = corap ? YAKIN.ayak.some(p => yakin(uc, p, 165))
      : Math.abs(uc.x - YAKIN.omuz.x) <= 265 && Math.abs(uc.y - YAKIN.omuz.y) <= 140;
    temas = hedef ? temas + dt : 0;
    if (!hedef || (!birakti && temas < 185)) return false;
    temas = 0;
    // İki uç ayrı ayrı taşınabilir. Tam ortadan örtülürse iki omuz birden kapanır.
    const taraf = Math.abs(uc.x - YAKIN.omuz.x) < 85 ? 0 : Math.sign(uc.x - YAKIN.omuz.x);
    if (!corap && taraf && (!ilkOmuz || ilkOmuz === taraf)) {
      ilkOmuz = taraf;
      battaniyeOmuz.kutu.style.clipPath = taraf < 0 ? 'inset(0 1198px 0 0)' : 'inset(0 0 0 950px)';
      goster(battaniyeOmuz.kutu, true);
      void I.yerineKoy(h, uc, .2, 120); ses(EFEKT.sar, .65);
      parilti({ x: YAKIN.omuz.x - taraf * 172, y: 575 }, 130);
      return true;
    }
    void I.yerineKoy(h, uc, .18, 115);
    h.kaynak.classList.add('us-kullanildi');
    kinoTepki('sevin', 600, 18);
    if (corap) {
      corapGiydi = true; goster(corapAyak.kutu, true); goster(corapKulak, false); corapKulakta = false;
      ses(EFEKT.sar, 0.8); yuz(B.gulen, 700); gec('battaniye'); ziplat(dokBattaniye);
    } else {
      battaniyeOmuz.kutu.style.clipPath = '';
      battaniyede = true; goster(battaniyeOmuz.kutu, true); goster(battaniyeBas, false);
      ses(EFEKT.sar, 0.9, 0.9); yuz(B.ohh, 800); soyle('ku-isin');
      dalYer.hidden = false; kasikYer.hidden = false; gec('ihlamur'); ziplat(dalYer);
    }
    return true;
  }

  // ——————————————————————————— her karede
  function kare(dt: number, an: number, h: Tutulan | null, uc: Nokta | null) {
    buharGoster(an, h?.ad === 'fincan');
    const a = asama();
    // 3b · yün çorap ayağa; kulağa götürülürse kulağın ucunda sallanır
    if (h && uc && a === 'corap' && h.ad === 'corap') {
      const kulak = YAKIN.kulak.find(p => yakin(uc, p, 160));
      if (!giysi(h, uc, dt, false) && kulak && !corapKulakta) kulakCorabi(kulak);
      if (!kulak && corapKulakta) goster(corapKulak, false);
      const asili = !!kulak && corapKulakta && !corapKulak.classList.contains('us-yok');
      h.kutu.style.visibility = asili ? 'hidden' : '';
      if (h.golge) h.golge.style.visibility = asili ? 'hidden' : '';
    }
    // 4 · battaniye omuzlara; başa çekilirse "Ce-e!"
    if (h && uc && a === 'battaniye' && h.ad === 'battaniye') {
      if (!giysi(h, uc, dt, false)) cee(h, uc, false);
    }
    // 5 · ıhlamur: dal fincana, demlik eğilir (su dökülür), kaşıkla tur
    if (h && uc && a === 'ihlamur') {
      if (h.ad === 'dal' && yakin(uc, YAKIN.fincan, 150)) {
        dalAtildi = true; dalYer.hidden = true; I.birak(h); ses(EFEKT.fis, 0.6, 0.8); pop(fincanY.kutu, 180); ziplat(dokDemlik);
      } else if (h.ad === 'demlik') {
        const ustunde = yakin(uc, { x: YAKIN.fincan.x, y: YAKIN.fincan.y - 120 }, 170);
        demlikY.goster(ustunde ? USU.demlikEgik : USU.demlik);
        goster(akis.kutu, ustunde);
        if (ustunde) {
          // Eğim çizimin içinde. Ağız tam akış başına otururken gölge de aynı yere gelir.
          const x = ibrikUcu.x - h.a.g * h.a.uc[0], y = ibrikUcu.y - h.a.y * h.a.uc[1];
          h.kutu.style.transform = `translate3d(${x}px,${y}px,0) scale(${ELDE_OLCEK})`;
          if (h.golge) h.golge.style.transform = `translate3d(${x + 18}px,${y + 32}px,0) scale(${ELDE_OLCEK})`;
          akis.goster(USU.dokulme[Math.floor(dokulen * 1400 / KARE_MS.dokulme) % USU.dokulme.length]);
          dokulen = Math.min(1, dokulen + dt / 1400);
          if (dokulen >= 1) {
            goster(akis.kutu, false); I.birak(h); fincanY.goster(USU.fincanDolu[fincanRengi]);
            dumanBas = an; ses(EFEKT.dok, 0.8); dokDemlik.classList.add('us-kullanildi'); ziplat(kasikYer);
          }
        }
      } else if (h.ad === 'kasik') {
        const dx = uc.x - YAKIN.fincan.x, dy = uc.y - YAKIN.fincan.y;
        const r = Math.hypot(dx, dy);
        if (r < 20 || r > 170) { kasikAci = null; return; }
        const aci = Math.atan2(dy, dx);
        if (kasikAci !== null) {
          const d = aciFarki(kasikAci, aci);
          aciToplam += d;
          if (Math.abs(d) / Math.max(1, dt) > HIZLI_KARISTIR && !yaprakUctu) yaprakFirlat();
          if (Math.abs(d) > 0.025 && an - sonKaristir > 400) { sonKaristir = an; ses(EFEKT.karistir, 0.4, 1.1); }
          if (Math.abs(aciToplam) >= Math.PI * 2) { tur++; aciToplam -= Math.sign(aciToplam) * Math.PI * 2; parilti(YAKIN.fincan, 180); }
          if (tur >= Z.tur) { kasikYer.hidden = true; I.birak(h); ses('e-cin', 0.6, 1.2); gec('ic'); fincanDugme.hidden = false; ufleAlani.hidden = false; ziplat(ufleAlani); }
        }
        kasikAci = aci;
      }
    }
    // 6 · üfle (fincanın üstünde yukarı) ve içir (fincanı ağza götür)
    if (h && uc && a === 'ic' && h.ad === 'fincan' && yakin(uc, YAKIN.agiz, 160)) {
      if (ufle < Z.ufle) {
        // yanlış hamle: üflemeden içirme; Lokum kendisi üfler, yanakları balon
        if (!kendiUfledi) { kendiUfledi = true; kendiUfleme++; I.birak(h); yuz(B.sisik, 1100); soyle('lu-fuu'); ses(EFEKT.ufle, 0.8, 1.3); kinoTepki('sasir', 700, 14); setTimeout(() => { kendiUfledi = false; }, sure(2000)); }
      } else {
        icti = true; fincanDugme.hidden = true; ufleAlani.hidden = true; I.birak(h);
        ortala(fincanY.kutu, { x: YAKIN.agiz.x + 26, y: YAKIN.agiz.y + 52 }, 260, 260);
        yuz(B.yudum, 900); ses(EFEKT.yudum, 0.9); setTimeout(() => {
          if (!I.calisiyor()) return;
          ortala(fincanY.kutu, YAKIN.fincan, 260, 260); fincanY.goster(USU.fincan[fincanRengi]);
          soyle('lu-ohh'); yuz(B.ohh, 900);
        }, sure(900));
        setTimeout(() => {
          if (!I.calisiyor()) return;
          // Tamamlanan iki giysi bu soruda yeniden dokunulabilir seçenek.
          for (const b of [dokCorap, dokBattaniye]) b.classList.remove('us-kullanildi');
          gec('kulaklik'); if (!I.soruAcik()) ziplat(dokKulaklik);
        }, sure(1400));
      }
    }
    // 7a · kulaklık başa (kulakların üstüne); sonra kulak fırlar
    if (h && uc && a === 'kulaklik' && h.ad === 'kulaklik' && yakin(uc, YAKIN.bas, 200)) {
      for (const b of [dokCorap, dokBattaniye]) b.classList.add('us-kullanildi');
      goster(battaniyeBas, false); goster(corapKulak, false); kulaklikTakildi = true; I.birak(h); goster(kulaklikBasta, true); pop(kulaklikBasta, 220);
      ses(EFEKT.sar, 0.8, 1.2); yuz(B.gulen, 700); dokKulaklik.classList.add('us-kullanildi');
      setTimeout(() => { if (I.calisiyor()) kulakFirlat(); }, sure(800));
    }
    // 8 · sıcaklık: patiye basılı tutuldukça göğse yayılır
    if (a === 'sicak' && !isindi && sicakId >= 0) {
      if (an - sonIsik > 360) { sonIsik = an; void oynat(USU.sicaklik, YAKIN.pati, 370, 370, KARE_MS.sicaklik, { kay: 190 }); }
      if (an - sicakBas >= Z.sicakMs) {
        isindi = true; sicakAlani.hidden = true; yuz(B.sicak, 1600); soyle('lu-isindim'); ses(EFEKT.sicak, 0.8); ses(EFEKT.konfeti, 0.8);
        [0, 1, 2].forEach(i => setTimeout(() => void oynat(USU.konfeti, { x: 900 + (i - 1) * 380, y: 260 }, 360, 360, KARE_MS.konfeti, { kay: -120 }), sure(i * 140)));
        kinoTepki('sevin', 1000, 28);
        setTimeout(() => { if (I.calisiyor()) { gec('defter'); defter.ac(); } }, sure(1500));
      }
    }
    defter.kare(h, uc);
    // yüz: özel tepki, yoksa titreme (ısınana dek), sonra sakin
    if (an < ozelSon && ozelYuz) basGoster(ozelYuz);
    else if (!battaniyede) basGoster(an - sonTitreme < KARE_MS.titrek ? B.titrek1 : B.titrek0);
    else basGoster(an % 3200 < 140 ? B.kirp : isindi || icti ? B.gulen : B.ohh);
    if (!battaniyede && an - sonTitreme > 1400) { sonTitreme = an; ses(EFEKT.takir, 0.25, 1.4); titret(lokum); }
  }

  const durum = () => ({
    kar: karlar.length - karKalan, hedefKar: karlar.length, pati: patiKademe, islak: islakCikti, corap: corapGiydi, corapKulak: corapKulakOldu, battaniye: battaniyede,
    dal: dalAtildi, dokulen: Math.round(dokulen * 100) / 100, tur, yaprak: yaprakUctu, ufle, icti, kendiUfledi: kendiUfleme > 0, kulaklik: kulaklikTakildi, kulakDisarda, kulakFirladi, isindi,
    renk: RENKLER[renk], desen: DESENLER[desen], ...defter.durum(), bas: basSimdi, hedef: Z,
  });
  return {
    yaklasinca: () => { gec('kar'); if (!I.soruAcik()) ziplat(karlarEl[0]); },
    kare,
    kutlamaYeri: { x: YAKIN.agiz.x, y: YAKIN.agiz.y - 160 },
    siradaki,
    kinoSasirsin: () => false,
    bosDokunus: (p: Nokta) => { if (Math.abs(p.x - 900) < 400 && p.y < 940) { hop(lokum, 8, 200); ses('e-hihi', 0.4, 1.2); } },
    kalkinca: (t: Tutulan, iptal: boolean) => {
      defter.kalkinca(t); temas = 0;
      if (t.ad === 'corap') {
        t.kutu.style.visibility = '';
        if (t.golge) t.golge.style.visibility = '';
        goster(corapKulak, false); corapKulakta = false;
      }
      if (t.ad === 'demlik') { demlikY.goster(USU.demlik); goster(akis.kutu, false); }
      if (t.ad === 'kasik') kasikAci = null;
      if (t.ad === 'battaniye') {
        basDuragi = undefined;
        if (iptal || asama() !== 'battaniye') return false;
        const uc = I.ucNoktasi(t);
        return giysi(t, uc, 0, true) || cee(t, uc, true);
      }
      if (!iptal && t.ad === 'corap') return giysi(t, I.ucNoktasi(t), 0, true);
      return false;
    },
    test: {
      durum, gizli: () => gizli.sayi(),
      kar: (i: number) => I.ekrana(karlar[i]), pati: () => I.ekrana({ x: YAKIN.pati.x, y: YAKIN.pati.y }), islak: () => I.ekrana({ x: YAKIN.ayak[0].x, y: YAKIN.ayak[0].y - 10 }),
      ayak: () => I.ekrana(YAKIN.ayak[0]), kulak: (i = 0) => I.ekrana(YAKIN.kulak[i]), omuz: () => I.ekrana(YAKIN.omuz), bas: () => I.ekrana(YAKIN.bas),
      fincan: () => I.ekrana(YAKIN.fincan), fincanUstu: () => I.ekrana({ x: YAKIN.fincan.x, y: YAKIN.fincan.y - 150 }), dal: () => I.ekrana(YAKIN.dalYeri),
      kasik: () => I.ekrana(YAKIN.kasikYeri), agiz: () => I.ekrana(YAKIN.agiz), firlayanKulak: () => I.ekrana(YAKIN.kulak[disKulak]),
      ...defter.test,
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
