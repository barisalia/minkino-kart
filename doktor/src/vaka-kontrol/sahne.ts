// Minik Doktor · Y14 "Pamuk'un Kontrol Günü" (sekiz adım; veri.ts başındaki senaryo). İskelet vaka-kit'te; burada yakın planın
// katmanları, el hareketleri ve Pamuk'un tepkileri. Çizimler Astra'dan (assets/doktor/kontrol/; defter ve damga Dikenli Pati'den).
// Geliştirmede ?taslak ile geçici çizimler (doktor/araclar/yeni-vaka-taslak.ts -- kontrol).
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur, tohumVerildi } from '../vaka-kit/cesit';
import './kontrol.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { gizliKino } from '../vaka/gizli';
import { defterKur } from '../vaka/defter-ek';
import { ortalamaHiz } from '../vaka-kit/ortak';
import { eksikCizimleri, el, hop, koy, ortala, pop, sure, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  ALETLER, CETVEL, EFEKT, EFEKTLER, HASTA_DUGMESI, KALP_ARASI, KAPANIS, KARE_MS, KON, KON_DOSYALAR, MADALYA_RENK, MASA, OYUNCAKLAR, PAYLASILAN, SES_ADLARI,
  TAKIP_HIZI, YAKIN, ZIPLA_YOLU, ZORLUK, boyDurumu, gozYonu, soyleyis, yakin, ziplamaBoyu, type Asama,
  kontrolCesitSec,
  DUSUNME_5,
} from './veri';

export const eksikCizimler = (): string[] => eksikCizimleri('kontrol', KON_DOSYALAR, PAYLASILAN);
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  vakaBaslat(kok, yas, secenek, {
    oyun: 'kontrol', klasor: 'kontrol', dusunme: DUSUNME_5, dosyalar: KON_DOSYALAR, paylasilan: PAYLASILAN,
    hasta: { ad: 'Pamuk', kutu: MASA.pamuk, bekleme: [KON.masaBekle[0], KON.masaBekle[1]], kirp: KON.masaKirp, sevinc: [KON.masaSevinc[0], KON.masaSevinc[1]],
      son: [...KON.masaSon, KON.masaSon[2], KON.masaSon[2]],
      dokunma: MASA.dokunma, dugme: HASTA_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [KON.steto, KON.cekic, KON.takip[0], KON.madalya[0]], seritAletleri: [KON.steto, KON.cekic, KON.takip[0]],
    yakinFon: KON.fon,
    sesler: [...SES_ADLARI, ...EFEKTLER],
    sozler: { giris: soz('pk-merhaba'), canta: soz('pk-cak'), son: soz('pk-son'), sonSonra: soz('kt-mesaj') },
    kapanis: KAPANIS,
  }, I => kur(I));
}

function kur(I: Iskelet) {
  const Z = ZORLUK[I.yas];
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  const soyle = (ad: string) => I.soyle(soz(ad));
  const G = KON.govde;
  // ?tohum verilirse kitin tohumlu kaynağı; yoksa test kipinde eski sabit dizi (akış testleri aynı kalır), oyunda Math.random
  const rast = tohumVerildi() ? I.rast : TEST_MODU ? ((t = 29) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648)() : Math.random;
  // her oynayışta değişen
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const { oyuncak, madalya, cakYerleri, zilYanlari } = cesitKur('kontrol', r => kontrolCesitSec(r, Z.cak, Z.zil), rast, 3);

  // durum
  // şakaların son anı (başta çok eski: ilk şaka hemen olur) ve sayısı
  let cakilan = 0, burunAni = -1e9, burunSayi = 0, boyOldu = false, tuyEzildi = 0, zipladi = 0, comelAni = -1e9, comelSayi = 0, havada = false;
  let kalpMs = 0, kalpKademe = 0, sonAtis = 0, kinoKalpAni = -1e9, kinoKalpSayi = 0;
  const dizTamam = YAKIN.diz.map(() => false); let dirsekSakasi = 0, sonDirsek = -1e9, cekicIcinde = -1;
  let gozYan = '', gozGecis = 0, sonGozYan = '', gozHiz = 0, gozOnce: { x: number; an: number } | null = null, sersem = 0, sersemSon = 0;
  let zilSirasiNo = 0, madalyaTakili = false;
  let ozelPoz = '', ozelSon = 0, pozSimdi = '';

  // katmanlar
  const y = I.yakin;
  const govdeY = yigin(Object.values(G), 'vk-fon vk-tam');
  const poz = (ad: string) => { if (ad !== pozSimdi) { pozSimdi = ad; govdeY.goster(ad); } };
  const ozel = (ad: string, ms: number) => { ozelPoz = ad; ozelSon = performance.now() + sure(ms); poz(ad); };
  const goster = (e: HTMLElement, acik: boolean) => e.classList.toggle('kn-yok', !acik);
  const madalyaY = yigin([KON.madalyaGogus[madalya]], 'vk-fon vk-tam kn-yok');
  // 1 · beşlik patisi (görünmez dokunma alanı; patinin kendisi gövde karesinde) ve burun (şaka)
  const cakDugme = el('button', 'vk-katman kn-alan'); cakDugme.type = 'button'; cakDugme.setAttribute('aria-label', 'Beşlik'); cakDugme.hidden = true;
  const burun = el('button', 'vk-katman kn-alan'); burun.type = 'button'; burun.setAttribute('aria-label', 'Pamuk’un burnu'); ortala(burun, YAKIN.burun, 140, 120);
  // 2 · boy cetvelinin kayan işareti
  const isaret = el('button', 'vk-katman kn-isaret'); isaret.type = 'button'; isaret.setAttribute('aria-label', 'Boy işareti'); isaret.append(resim(KON.isaret, 'vk-tam'));
  let isaretY: number = CETVEL.baslangic;
  const isaretKoy = (yy: number) => { isaretY = yy; ortala(isaret, { x: CETVEL.x, y: yy }, 240, 128); };
  isaretKoy(CETVEL.baslangic);
  // 3 · zıplatma alanı
  const zipAlani = el('div', 'vk-katman kn-zipla'); koy(zipAlani, YAKIN.govde); zipAlani.hidden = true;
  // 7 · zil
  const zil = el('button', 'vk-katman kn-zil'); zil.type = 'button'; zil.setAttribute('aria-label', 'Zil'); zil.hidden = true;
  const zilY = yigin([KON.zil, ...KON.zilCal], 'vk-tam'); zil.append(zilY.kutu);
  y.append(govdeY.kutu, madalyaY.kutu, burun, isaret, zipAlani, cakDugme, zil);
  // Kino'nun özel pozları (yakın planda Kino'nun üstünde, aynı kutu)
  const kinoOzel = I.kinoYakin ? yigin([KON.kinoCak, KON.kinoKalp], 'vk-katman kn-kino kn-yok') : null;
  if (kinoOzel && I.kinoYakin) I.kinoYakin.append(kinoOzel.kutu);
  const kinoPoz = (ad: string | null, ms = 1200) => {
    if (!kinoOzel) return;
    if (ad) { kinoOzel.goster(ad); goster(kinoOzel.kutu, true); setTimeout(() => goster(kinoOzel.kutu, false), sure(ms)); } else goster(kinoOzel.kutu, false);
  };

  // şerit: stetoskop, çekiç, takip oyuncağı, madalya
  const dokSteto = I.dokDugmesi(0, KON.steto, 'Stetoskop'), dokCekic = I.dokDugmesi(1, KON.cekic, 'Refleks çekici');
  const dokTakip = I.dokDugmesi(2, KON.takip[oyuncak], 'Oyuncak'), dokMadalya = I.dokDugmesi(3, KON.madalya[madalya], 'Madalya');
  const cekicY = yigin([KON.cekic, KON.cekicVur], 'vk-alet-yigin');
  I.aletEkle('steto', ALETLER.steto, [resim(KON.steto)], KON.steto);
  I.aletEkle('cekic', ALETLER.cekic, [cekicY.kutu], KON.cekic);
  I.aletEkle('takip', ALETLER.takip, [resim(KON.takip[oyuncak])], KON.takip[oyuncak]);
  I.aletEkle('madalya', ALETLER.madalya, [resim(KON.madalya[madalya])], KON.madalya[madalya]);
  I.aletDugmesi(dokSteto, 'steto', () => asama() === 'kalp');
  I.aletDugmesi(dokCekic, 'cekic', () => asama() === 'refleks');
  I.aletDugmesi(dokTakip, 'takip', () => asama() === 'goz');
  I.aletDugmesi(dokMadalya, 'madalya', () => asama() === 'bravo');
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(DUSUNME_5[0], dokCekic, [dokSteto, dokTakip], () => YAKIN.diz[0], () => hop(govdeY.kutu, 8, 180));
  // 5+ "Önce hangisi?": sonraki aşamanın aleti önce seçilirse işe yaramaz, Kino sırayı söyler
  I.hangiAlet(DUSUNME_5[1], dokSteto, [dokMadalya], () => YAKIN.gogus, () => hop(govdeY.kutu, 8, 180));

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => I.asamaGec(a);

  // ——— 1 · beşlik
  const cakGoster = () => {
    const p = cakYerleri[cakilan]; ortala(cakDugme, p, 240, 240); cakDugme.hidden = false; ziplat(cakDugme);
    ozel(G.cak, 60_000);
  };
  cakDugme.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'cak') return;
    const p = cakYerleri[cakilan]; cakilan++; cakDugme.hidden = true;
    ses(EFEKT.cak, 0.9, 1 + cakilan * 0.08); void oynat(KON.yildiz, p, 240, 240, KARE_MS.yildiz, { kay: -60 }); parilti(p, 140); kinoTepki('sevin', 400, 12);
    ozel(G.gulen, 500);
    if (cakilan >= cakYerleri.length) { setTimeout(() => { if (!I.calisiyor()) return; gec('boy'); ziplat(isaret); }, sure(500)); }
    else setTimeout(() => { if (I.calisiyor() && asama() === 'cak') cakGoster(); }, sure(450));
  });
  burun.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() === 'giris' || asama() === 'canta' || performance.now() - burunAni < 3000) return;
    burunAni = performance.now(); burunSayi++; ses(EFEKT.hap, 0.8);
    ozel(G.hap, 1400); setTimeout(() => { if (I.calisiyor()) { soyle('pk-hap'); ozel(G.kikir, 900); } }, sure(500));
  });

  // ——— 2 · boy: işareti rayda aşağı sürükle
  let isaretId = -1, isaretFark = 0;
  isaret.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'boy' || boyOldu) return;
    isaretId = e.pointerId; isaretFark = I.noktaya(e).y - isaretY; try { isaret.setPointerCapture(e.pointerId); } catch { /* */ }
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== isaretId) return;
    const yy = Math.max(CETVEL.ust, Math.min(CETVEL.alt, I.noktaya(e).y - isaretFark));
    if (Math.abs(yy - isaretY) > 6 && performance.now() % 200 < 30) ses(EFEKT.kay, 0.3, 1.2);
    isaretKoy(yy);
    if (boyDurumu(yy) === 'ezik') poz(G.tuyEzik);
  }, { signal: I.iptal });
  addEventListener('pointerup', e => {
    if (e.pointerId !== isaretId) return;
    isaretId = -1;
    const d = boyDurumu(isaretY);
    if (d === 'ezik') {
      // yanlış hamle: perçem ezildi; "pof" diye kabarır, işareti yukarı iter
      tuyEzildi++; ses(EFEKT.pof, 0.8); ozel(G.tuyKabar, 1300); soyle('pk-tuy'); kinoTepki('sasir', 600, 14);
      isaret.animate([{ translate: '0 0' }, { translate: '0 -60px' }, { translate: '0 0' }], { duration: sure(300) });
      isaretKoy(CETVEL.baslangic + 40);
    } else if (d === 'tamam') {
      boyOldu = true; isaretKoy(300 - 40); ses(EFEKT.oturdu, 0.8); void oynat([KON.boyParilti], { x: CETVEL.x + 120, y: 260 }, 400, 200, 500); parilti({ x: CETVEL.x, y: 260 }, 160);
      ozel(G.gulen, 900); kinoTepki('sevin', 700, 20); setTimeout(() => { if (I.calisiyor()) soyle('kt-boy'); }, sure(300));
      setTimeout(() => { if (!I.calisiyor()) return; gec('zipla'); zipAlani.hidden = false; ziplat(zipAlani); }, sure(1200));
    }
  }, { signal: I.iptal });
  addEventListener('pointercancel', e => { if (e.pointerId === isaretId) isaretId = -1; }, { signal: I.iptal });

  // ——— 3 · zıpla: Pamuk'un üstünde yukarı kaydır
  let zipId = -1, zipBas: Nokta | null = null;
  zipAlani.addEventListener('pointerdown', e => { if (e.button !== 0 || I.tutulan() || asama() !== 'zipla' || havada) return; zipId = e.pointerId; zipBas = I.noktaya(e); try { zipAlani.setPointerCapture(e.pointerId); } catch { /* */ } });
  addEventListener('pointermove', e => {
    if (e.pointerId !== zipId || !zipBas || havada) return;
    const p = I.noktaya(e), yukari = zipBas.y - p.y;
    if (yukari >= ZIPLA_YOLU) { zipId = -1; void zipla(yukari); zipBas = null; }
    else if (-yukari >= ZIPLA_YOLU && performance.now() - comelAni > 2500) {
      // yanlış hamle: aşağı kaydırma; Pamuk çömelir, kıkırdar
      comelAni = performance.now(); comelSayi++; zipId = -1; zipBas = null; ses(EFEKT.comel, 0.8); ozel(G.comel, 1200); soyle('pk-asagi'); kinoTepki('sevin', 500, 10);
    }
  }, { signal: I.iptal });
  const zipBirak = (e: PointerEvent) => { if (e.pointerId === zipId) { zipId = -1; zipBas = null; } };
  addEventListener('pointerup', zipBirak, { signal: I.iptal });
  addEventListener('pointercancel', zipBirak, { signal: I.iptal });
  async function zipla(yol: number) {
    havada = true; const boy = ziplamaBoyu(yol);
    ozel(G.comel, 140); ses(EFEKT.zipla, 0.8, 1 + zipladi * 0.06);
    await new Promise(r => setTimeout(r, sure(120)));
    ozel(G.havada, 600);
    await govdeY.kutu.animate([{ translate: '0 0' }, { translate: `0 ${-boy}px`, offset: 0.5 }, { translate: '0 0' }], { duration: sure(560), easing: 'ease-in-out' }).finished.catch(() => undefined);
    if (!I.calisiyor()) return;
    ses(EFEKT.in, 0.7); zipladi++; havada = false;
    if (zipladi === 1 || zipladi === Z.zipla) soyle('pk-hop');
    if (zipladi >= Z.zipla) {
      zipAlani.hidden = true; ozel(G.nefes0, 900);
      setTimeout(() => { if (!I.calisiyor()) return; gec('kalp'); if (!I.soruAcik()) ziplat(dokSteto); }, sure(600));
    } else ozel(G.gulen, 400);
  }

  // defter ve gizli sürpriz
  const defter = defterKur(I, KON.cikartma, () => void kutla(), 'knd');
  async function kutla() {
    soyle('pk-saglikliyim'); kinoTepki('sevin', 800, 22);
    await new Promise(r => setTimeout(r, sure(600)));
    if (!I.calisiyor()) return;
    gec('kutlama'); void I.kutla();
  }
  const gizli = gizliKino(I, () => {
    // Kino da kontrol olmak ister: beşlik ister, Pamuk çakar
    kinoPoz(KON.kinoCak, 1600); soyle('kt-cak');
    setTimeout(() => { if (!I.calisiyor()) return; ozel(G.cak, 700); ses(EFEKT.cak, 0.9, 1.1); parilti({ x: 1400, y: 700 }, 160); }, sure(1000));
    setTimeout(() => { if (I.calisiyor()) ozel(G.kikir, 800); }, sure(1500));
  });

  // ——— 7 · kulak testi
  const zilGoster = () => { const yan = zilYanlari[zilSirasiNo]; ortala(zil, YAKIN.zil[yan], 220, 220); zilY.goster(KON.zil); zil.hidden = false; pop(zil, 200); ziplat(zil); };
  zil.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'kulak' || zil.hidden) return;
    const yan = zilYanlari[zilSirasiNo]; zilSirasiNo++; zil.hidden = true;
    ses(EFEKT.zil, 0.8, yan ? 1.08 : 0.95); void oynat(KON.zilCal, YAKIN.zil[yan], 220, 220, KARE_MS.cal); void oynat(KON.sesHalka, YAKIN.zil[yan], 400, 400, KARE_MS.halka);
    setTimeout(() => { if (!I.calisiyor()) return; ses(EFEKT.kulak, 0.6); ozel(yan ? G.kulakSag : G.kulakSol, 1000); if (zilSirasiNo === 1 || zilSirasiNo === Z.zil) soyle('pk-zil'); }, sure(250));
    if (zilSirasiNo >= Z.zil) setTimeout(() => { if (!I.calisiyor()) return; gec('bravo'); ziplat(dokMadalya); }, sure(1300));
    else setTimeout(() => { if (I.calisiyor() && asama() === 'kulak') zilGoster(); }, sure(1200));
  });

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'cak' ? [cakDugme] : a === 'boy' ? [isaret] : a === 'zipla' ? [zipAlani] : a === 'kalp' ? [dokSteto] : a === 'refleks' ? [dokCekic]
      : a === 'goz' ? [dokTakip] : a === 'kulak' ? (zil.hidden ? [] : [zil]) : a === 'bravo' ? [dokMadalya] : defter.siradaki();
  };

  function kare(dt: number, an: number, h: Tutulan | null, uc: Nokta | null) {
    const a = asama();
    // 4 · stetoskop göğüste: hızlı kalp, tutuldukça yavaşlar
    if (h && uc && a === 'kalp' && h.ad === 'steto') {
      if (uc.x > YAKIN.kino.sol && uc.y > YAKIN.kino.ust && an - kinoKalpAni > 3000) {
        // yanlış hamle: stetoskop Kino'ya; Kino'nun kalbi de atar, utangaç güler
        kinoKalpAni = an; kinoKalpSayi++; kinoPoz(KON.kinoKalp, 1400); ses(EFEKT.kalp, 0.8, 1.2); setTimeout(() => ses(EFEKT.kalp, 0.8, 1.2), sure(260)); ses('e-hihi', 0.5, 1.3);
      }
      if (yakin(uc, YAKIN.gogus, 130)) {
        kalpMs += dt;
        const k = Math.min(3, Math.floor((kalpMs / Z.kalpMs) * 3));
        if (k > kalpKademe) { kalpKademe = k; if (k === 1) soyle('pk-kalp'); }
        if (an - sonAtis >= sure(KALP_ARASI[kalpKademe])) {
          sonAtis = an; ses(EFEKT.kalp, 0.9, 1.15 - kalpKademe * 0.06); void oynat(KON.kalp, { x: YAKIN.gogus.x + 150, y: YAKIN.gogus.y - 80 }, 240, 240, KARE_MS.kalp);
        }
        poz(kalpKademe < 2 ? (an % 600 < 300 ? G.nefes0 : G.nefes1) : G.sakin);
        if (kalpMs >= Z.kalpMs) {
          I.birak(h); ozel(G.sakin, 1200); parilti(YAKIN.gogus, 200); kinoTepki('sevin', 600, 16);
          setTimeout(() => { if (I.calisiyor()) soyle('kt-kalp'); }, sure(300));
          setTimeout(() => { if (!I.calisiyor()) return; gec('refleks'); if (!I.soruAcik()) ziplat(dokCekic); }, sure(1600));
        }
      }
    }
    // 5 · refleks: çekicin ucu dize girince tık, bacak tekme atar; dirseğe girerse pati kalkar (şaka)
    if (h && uc && a === 'refleks' && h.ad === 'cekic') {
      const d = YAKIN.diz.findIndex(p => yakin(uc, p, 80)), ds = YAKIN.dirsek.findIndex(p => yakin(uc, p, 80));
      const icinde = d >= 0 ? d : ds >= 0 ? 10 + ds : -1;
      if (icinde !== cekicIcinde) {
        cekicIcinde = icinde;
        if (d >= 0 && !dizTamam[d]) {
          dizTamam[d] = true; cekicY.goster(KON.cekicVur); setTimeout(() => cekicY.goster(KON.cekic), sure(160));
          ses(EFEKT.tik, 0.9); void oynat([KON.tik], YAKIN.diz[d], 200, 200, 300); ses(EFEKT.tekme, 0.7, 1.1);
          ozel(d ? G.tekmeSag : G.tekmeSol, 600); setTimeout(() => { if (I.calisiyor()) ozel(G.kikir, 500); }, sure(600));
          if (dizTamam.every(Boolean)) { I.birak(h); setTimeout(() => { if (!I.calisiyor()) return; kinoTepki('sevin', 600, 16); gec('goz'); ziplat(dokTakip); }, sure(1200)); }
        } else if (ds >= 0 && an - sonDirsek > 2500) {
          sonDirsek = an; dirsekSakasi++; ses(EFEKT.tik, 0.8, 1.2); ses(EFEKT.boing, 0.7); ozel(G.dirsek, 1300); soyle('pk-dirsek'); kinoTepki('sasir', 600, 14);
        }
      }
    }
    // 6 · göz takibi: oyuncak gözlerin önünde iki yana; çok hızlı → başı döner
    if (h && uc && a === 'goz' && h.ad === 'takip' && uc.y > 220 && uc.y < 720) {
      if (gozOnce) gozHiz = ortalamaHiz(gozHiz, Math.abs(uc.x - gozOnce.x) / Math.max(1, an - gozOnce.an), an - gozOnce.an);
      gozOnce = { x: uc.x, an };
      if (an < sersemSon) { /* başı dönüyor: sayılmaz */ }
      else if (gozHiz > TAKIP_HIZI) {
        sersem++; sersemSon = an + sure(1400); gozHiz = 0; ses(EFEKT.sersem, 0.8); ozel(G.sersem, 1400);
        void oynat(KON.sersemYildiz, { x: YAKIN.bas.x, y: YAKIN.percem.y - 40 }, 400, 200, KARE_MS.sersem * 5); soyle('pk-sersem'); kinoTepki('sasir', 600, 14);
      } else {
        const yon = gozYonu(uc.x);
        if (an >= ozelSon) poz(yon === 'sol' ? G.gozSol : yon === 'sag' ? G.gozSag : G.gozOrta);
        if (yon !== 'orta' && yon !== sonGozYan) {
          if (sonGozYan) { gozGecis++; ses(EFEKT.vizz, 0.4, 1 + gozGecis * 0.06); parilti(uc, 90); }
          sonGozYan = yon;
          if (gozGecis >= Z.goz) { I.birak(h); ozel(G.gulen, 900); kinoTepki('sevin', 600, 16); setTimeout(() => { if (!I.calisiyor()) return; gec('kulak'); zilGoster(); }, sure(900)); }
        }
        gozYan = yon;
      }
    }
    // 8 · madalya göğse
    if (h && uc && a === 'bravo' && h.ad === 'madalya' && !madalyaTakili && yakin(uc, YAKIN.gogus, 120)) {
      madalyaTakili = true; I.birak(h); goster(madalyaY.kutu, true); pop(madalyaY.kutu, 260); ses(EFEKT.madalya, 0.9); parilti(YAKIN.gogus, 260);
      ozel(G.gurur, 2400); soyle('pk-saglikliyim'); ses(EFEKT.konfeti, 0.8);
      [0, 1, 2].forEach(i => setTimeout(() => void oynat(KON.konfeti, { x: 900 + (i - 1) * 380, y: 220 }, 360, 360, KARE_MS.konfeti, { kay: -120 }), sure(i * 140)));
      kinoTepki('sevin', 1000, 28);
      setTimeout(() => { if (I.calisiyor()) { gec('defter'); defter.ac(); } }, sure(1800));
    }
    defter.kare(h, uc);
    // duruş
    if (an < ozelSon && ozelPoz) poz(ozelPoz);
    else if (a === 'goz' && h?.ad === 'takip') { /* gözler yukarıda */ }
    else if (a === 'kalp' && h?.ad === 'steto' && uc && yakin(uc, YAKIN.gogus, 130)) { /* nefes yukarıda */ }
    else if (a === 'zipla' && zipladi >= Z.zipla) poz(an % 600 < 300 ? G.nefes0 : G.nefes1);
    else poz(an % 3000 < 140 ? G.kirp : an % 1600 < 800 ? G.bekle0 : G.bekle1);
  }

  const durum = () => ({
    cakilan, hedefCak: cakYerleri.length, burunSakasi: burunSayi > 0, boyOldu, tuyEzildi, zipladi, comeldi: comelSayi > 0, kalpKademe, kalpMs: Math.round(kalpMs), kinoKalbi: kinoKalpSayi > 0,
    diz: dizTamam.filter(Boolean).length, dirsekSakasi, gozGecis, sersem, gozYan, zil: zilSirasiNo, zilYanlari, madalyaTakili,
    oyuncak: OYUNCAKLAR[oyuncak], madalya: MADALYA_RENK[madalya], ...defter.durum(), poz: pozSimdi, hedef: Z,
  });
  return {
    yaklasinca: () => { gec('cak'); cakGoster(); },
    kare,
    kutlamaYeri: { x: YAKIN.gogus.x, y: YAKIN.gogus.y - 200 },
    siradaki,
    kinoSasirsin: () => false,
    bosDokunus: (p: Nokta) => { if (Math.abs(p.x - 900) < 260 && p.y > 260 && p.y < 940 && asama() !== 'zipla') { hop(govdeY.kutu, 8, 200); ses('e-hihi', 0.4, 1.25); } },
    kalkinca: (t: Tutulan) => { defter.kalkinca(t); return false; },
    test: {
      durum, gizli: () => gizli.sayi(),
      cak: () => I.ekrana(cakYerleri[Math.min(cakilan, cakYerleri.length - 1)]), burun: () => I.ekrana(YAKIN.burun),
      isaret: () => I.ekrana({ x: CETVEL.x, y: isaretY }), boyHedef: () => I.ekrana({ x: CETVEL.x, y: 300 }), boyEzik: () => I.ekrana({ x: CETVEL.x, y: 300 + 90 }),
      govde: () => I.ekrana({ x: 900, y: 700 }), gogus: () => I.ekrana(YAKIN.gogus), kino: () => I.ekrana({ x: 1640, y: 900 }),
      diz: (i: number) => I.ekrana(YAKIN.diz[i]), dirsek: (i: number) => I.ekrana(YAKIN.dirsek[i]), gozYani: (i: number) => I.ekrana({ x: i ? 1160 : 640, y: 460 }),
      zil: () => I.ekrana(YAKIN.zil[zilYanlari[Math.min(zilSirasiNo, zilYanlari.length - 1)]]),
      ...defter.test,
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
