// Minik Doktor · Y15 "Bulut'un Boynuzunda Bal" (sekiz adım; veri.ts başındaki senaryo). İskelet vaka-kit'te; burada yakın planın
// katmanları, el hareketleri ve Bulut'un tepkileri. Çizimler Astra'dan (assets/doktor/bal/; defter ve damga Dikenli Pati'den).
// Geliştirmede ?taslak ile geçici çizimler (doktor/araclar/yeni-vaka-taslak.ts -- bal).
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur, tohumVerildi } from '../vaka-kit/cesit';
import './bal.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { gizliKino } from '../vaka/gizli';
import { defterKur } from '../vaka/defter-ek';
import { eksikCizimleri, el, hop, ortala, pop, sure, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  ALETLER, BAL, BAL_DOSYALAR, BASLIK_RENK, BOYNUZ, DAMLA_HIZI, EFEKT, EFEKTLER, FOTO_MS, HASTA_DUGMESI, KAGIT_DESEN, KAGIT_KOPAR, KAGIT_UZUN,
  KAPANIS, KARE_MS, MASA, PAYLASILAN, SES_ADLARI, TAS_PAYI, YAKIN, ZORLUK, aciFarki, boynuzNoktasi, halkalar, soyleyis, yakin, type Asama,
  balCesitSec, bereli, MASA_POZLARI,
  DUSUNME_5,
} from './veri';

export const eksikCizimler = (): string[] => eksikCizimleri('bal', BAL_DOSYALAR, PAYLASILAN);
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  vakaBaslat(kok, yas, secenek, {
    oyun: 'bal', klasor: 'bal', dusunme: DUSUNME_5, dosyalar: BAL_DOSYALAR, paylasilan: PAYLASILAN,
    hasta: { ad: 'Bulut', kutu: MASA.bulut, bekleme: [BAL.masaBekle[0], BAL.masaBekle[1]], kirp: BAL.masaKirp, sevinc: [BAL.masaSevinc[0], BAL.masaSevinc[1]],
      // İlk poz hemen görünür, sonuncusu sonraki ekran yenilemesinde seçilir.
      // Dört geçişte ölçülen toplam 14 ms sapmayı dengele.
      son: MASA_POZLARI, sonKareMs: 1000 / 12 - 14 / (MASA_POZLARI.length - 1),
      yildizNoktalari: Object.fromEntries(MASA_POZLARI.map((ad, i) => [ad, { x: 560, y: [620, 552, 540, 607, 620][i] }])),
      dokunma: MASA.dokunma, dugme: HASTA_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [BAL.tas[0], BAL.spatula, BAL.cubuk, BAL.mezura], seritAletleri: [BAL.tas[0], BAL.spatula, BAL.cubuk],
    yakinFon: BAL.fon,
    sesler: [...SES_ADLARI, ...EFEKTLER],
    sozler: { giris: soz('bl-merhaba'), canta: soz('bl-uzadi'), son: soz('bl-son'), sonSonra: soz('kb-ilik') },
    kapanis: KAPANIS,
  }, I => kur(I));
}

function kur(I: Iskelet) {
  const Z = ZORLUK[I.yas];
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  const soyle = (ad: string) => I.soyle(soz(ad));
  const G = BAL.govde;
  // ?tohum verilirse kitin tohumlu kaynağı; yoksa test kipinde eski sabit dizi (akış testleri aynı kalır), oyunda Math.random
  const rast = tohumVerildi() ? I.rast : TEST_MODU ? ((t = 41) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648)() : Math.random;
  // her oynayışta değişen
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const { baslikRenk, desen, cerceve, sira } = cesitKur('bal', r => balCesitSec(r, Z.damla), rast, 3);
  const renk = BASLIK_RENK[baslikRenk];
  // İskelet masa yığınını seçimden önce kurar. Poz anahtarını ve gölgeyi koru.
  const kaynaklar = new Map(MASA_POZLARI.map(ad => [I.adres(ad), ad]));
  for (const kare of I.hub.querySelectorAll<HTMLImageElement>('.vk-zipzip > img')) {
    const ad = kaynaklar.get(kare.getAttribute('src') ?? '');
    if (ad && renk !== 'pembe') kare.src = I.adres(bereli(ad, renk)) ?? kare.src;
  }
  const HALKA = halkalar(Z.halka);

  // durum
  let yakalanan = 0, kacan = 0, damla: { boynuz: number; y: number } | null = null, damlaBekle = 0;
  const balKademe = [0, 0];           // 0 çok … 2 halkalarda parıltı, 3 temiz
  const surus = [0, 0]; let surusBas = -1, spatulaDolu = false, yaladi = 0;
  let kagitBoy = 0, kagitKoptu = false, yigildi = false, bastirma = 0, kagitIcinde = -1;
  const halkaTur = HALKA.map(() => 0); const halkaBitti = HALKA.map(() => false); const halkaAci: (number | null)[] = HALKA.map(() => null);
  const olculen = [false, false]; let mezuraBas = -1, kinoKulak = 0;
  const baslikli = [false, false]; let kulakPonpon = 0;
  let kapakYerde = false, kapakTur = 0, kapakAci: number | null = null, kapandi = false;
  let fotoMs = 0, cekildi = false;
  let ozelPoz = '', ozelSon = 0, pozSimdi = '';

  // katmanlar
  const y = I.yakin;
  const govdeY = yigin(Object.values(G), 'vk-fon vk-tam');
  const poz = (ad: string) => { if (ad !== pozSimdi) { pozSimdi = ad; govdeY.goster(ad); } };
  const ozel = (ad: string, ms: number) => { ozelPoz = ad; ozelSon = performance.now() + sure(ms); poz(ad); };
  const goster = (e: HTMLElement, acik: boolean) => e.classList.toggle('bl-yok', !acik);
  const balY = BAL.boynuzBal.map(k => yigin(k, 'vk-fon vk-tam'));
  const percemY = resim(BAL.percemBal, 'vk-fon vk-tam');
  const baslikY = BAL.baslikTakili.map(k => resim(k[baslikRenk], 'vk-fon vk-tam bl-yok'));
  const kulakPonponR = resim(BAL.baslik[baslikRenk], 'vk-katman bl-yok');
  const damlaR = resim(BAL.damla, 'vk-katman bl-yok');
  // masa: kavanoz (kapak sonra), kâğıt rulosu, kopan kâğıt, başlık sepeti, makine
  const kavanozY = yigin([BAL.kavanoz, BAL.kavanozKapali], 'vk-katman'); ortala(kavanozY.kutu, YAKIN.kavanoz, 300, 300);
  const kapakR = resim(BAL.kapak, 'vk-katman bl-yok'); ortala(kapakR, YAKIN.kavanozAgzi, 180, 180);
  const rulo = el('div', 'vk-katman bl-rulo'); ortala(rulo, YAKIN.rulo, 220, 300); rulo.append(resim(BAL.rulo, 'vk-tam'));
  const serit = resim(BAL.kagitSerit[desen], 'vk-katman bl-serit');
  const kagitYer = el('button', 'vk-katman bl-yer'); kagitYer.type = 'button'; kagitYer.setAttribute('aria-label', 'Kâğıt havlu'); ortala(kagitYer, YAKIN.kagitYeri, 220, 220); kagitYer.hidden = true;
  kagitYer.append(resim(BAL.kagit[desen], 'vk-tam'));
  const yiginR = resim(BAL.kagitYigin, 'vk-katman bl-yok'); ortala(yiginR, { x: 900, y: 900 }, 600, 300);
  const sepet = el('button', 'vk-katman bl-yer'); sepet.type = 'button'; sepet.setAttribute('aria-label', 'Boynuz başlığı'); ortala(sepet, { x: 1320, y: 780 }, 200, 200); sepet.hidden = true;
  sepet.append(resim(BAL.baslik[baslikRenk], 'vk-tam'));
  const kapakYer = el('button', 'vk-katman bl-yer'); kapakYer.type = 'button'; kapakYer.setAttribute('aria-label', 'Kavanoz kapağı'); ortala(kapakYer, { x: 520, y: 860 }, 200, 200); kapakYer.hidden = true;
  kapakYer.append(resim(BAL.kapak, 'vk-tam'));
  const kapakAlani = el('div', 'vk-katman bl-kapak-alani'); ortala(kapakAlani, YAKIN.kavanoz, 360, 360); kapakAlani.hidden = true;
  const makineYer = el('button', 'vk-katman bl-yer'); makineYer.type = 'button'; makineYer.setAttribute('aria-label', 'Fotoğraf makinesi'); ortala(makineYer, { x: 1330, y: 640 }, 220, 220); makineYer.hidden = true;
  makineYer.append(resim(BAL.makine, 'vk-tam'));
  y.append(govdeY.kutu, ...balY.map(b => b.kutu), percemY, ...baslikY, kulakPonponR, kavanozY.kutu, kapakR, rulo, serit, kagitYer, yiginR, sepet, kapakYer, kapakAlani, makineYer, damlaR);
  serit.style.display = 'none';
  // Kino'nun özel pozları
  const kinoOzel = I.kinoYakin ? yigin([BAL.kinoKulak, BAL.kinoYapisik], 'vk-katman bl-kino bl-yok') : null;
  if (kinoOzel && I.kinoYakin) I.kinoYakin.append(kinoOzel.kutu);
  let kinoSure: ReturnType<typeof setTimeout> | undefined;
  const kinoPoz = (ad: string, ms: number) => {
    if (!kinoOzel || !I.kinoYakin) return;
    clearTimeout(kinoSure);
    I.kinoYakin.classList.toggle('bl-yapisti', ad === BAL.kinoYapisik);
    kinoOzel.goster(ad);
    goster(kinoOzel.kutu, true);
    kinoSure = setTimeout(() => {
      I.kinoYakin?.classList.remove('bl-yapisti');
      goster(kinoOzel.kutu, false);
    }, sure(ms));
  };

  // şerit: tas, spatula, pamuklu çubuk, mezura (sırayla)
  const tasY = yigin(BAL.tas, 'vk-alet-yigin'), spatulaY = yigin([BAL.spatula, BAL.spatulaBalli], 'vk-alet-yigin'), cubukY = yigin([BAL.cubuk, BAL.cubukBalli], 'vk-alet-yigin');
  const kagitY = yigin([BAL.kagit[desen], BAL.kagitBalli], 'vk-alet-yigin'), mezuraY = yigin([BAL.mezura, BAL.mezuraAcik], 'vk-alet-yigin');
  const dokTas = I.dokDugmesi(0, BAL.tas[0], 'Bal tası'), dokSpatula = I.dokDugmesi(1, BAL.spatula, 'Spatula');
  const dokCubuk = I.dokDugmesi(2, BAL.cubuk, 'Pamuklu çubuk'), dokMezura = I.dokDugmesi(3, BAL.mezura, 'Ölçü şeridi');
  I.aletEkle('tas', ALETLER.tas, [tasY.kutu], BAL.tas[0]);
  I.aletEkle('spatula', ALETLER.spatula, [spatulaY.kutu], BAL.spatula);
  I.aletEkle('kagit', ALETLER.kagit, [kagitY.kutu], BAL.kagit[desen]);
  I.aletEkle('cubuk', ALETLER.cubuk, [cubukY.kutu], BAL.cubuk);
  I.aletEkle('mezura', ALETLER.mezura, [mezuraY.kutu], BAL.mezura);
  I.aletEkle('baslik', ALETLER.baslik, [resim(BAL.baslik[baslikRenk])], BAL.baslik[baslikRenk]);
  I.aletEkle('kapak', ALETLER.kapak, [resim(BAL.kapak)], BAL.kapak);
  I.aletEkle('makine', ALETLER.makine, [resim(BAL.makine)], BAL.makine);
  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => I.asamaGec(a);
  I.aletDugmesi(dokTas, 'tas', () => asama() === 'damla');
  I.aletDugmesi(dokSpatula, 'spatula', () => asama() === 'spatula');
  I.aletDugmesi(kagitYer, 'kagit', () => asama() === 'kagit' && kagitKoptu);
  I.aletDugmesi(dokCubuk, 'cubuk', () => asama() === 'cubuk');
  I.aletDugmesi(dokMezura, 'mezura', () => asama() === 'mezura');
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(DUSUNME_5[0], dokSpatula, [dokCubuk, dokMezura], () => boynuzNoktasi(BOYNUZ[0], 0.5));
  // 5+ "Önce hangisi?": sonraki aşamanın aleti önce seçilirse işe yaramaz, Kino sırayı söyler
  I.hangiAlet(DUSUNME_5[1], dokCubuk, [dokMezura], () => boynuzNoktasi(BOYNUZ[0], 0.5));
  I.aletDugmesi(sepet, 'baslik', () => asama() === 'baslik');
  I.aletDugmesi(kapakYer, 'kapak', () => asama() === 'kapak' && !kapakYerde);
  I.aletDugmesi(makineYer, 'makine', () => asama() === 'foto');
  const kullanildi = (b: HTMLElement) => b.classList.add('us-kullanildi');

  const balGoster = () => balKademe.forEach((k, i) => { goster(balY[i].kutu, k < 3); if (k < 3) balY[i].goster(BAL.boynuzBal[i][k]); });
  balGoster();

  // ——— 1 · damla
  const yeniDamla = () => { if (yakalanan >= Z.damla) return; damla = { boynuz: sira[(yakalanan + kacan) % sira.length], y: BOYNUZ[0].uc.y + 10 }; goster(damlaR, true); };
  // ——— 3 · kâğıt havlu: rulodan aşağı çek
  let ruloId = -1, ruloBas = 0;
  rulo.addEventListener('pointerdown', e => { if (e.button !== 0 || I.tutulan() || asama() !== 'kagit' || kagitKoptu) return; ruloId = e.pointerId; ruloBas = I.noktaya(e).y; try { rulo.setPointerCapture(e.pointerId); } catch { /* */ } serit.style.display = ''; });
  addEventListener('pointermove', e => {
    if (e.pointerId !== ruloId) return;
    kagitBoy = Math.max(0, I.noktaya(e).y - ruloBas);
    ortala(serit, { x: YAKIN.rulo.x, y: YAKIN.rulo.y + 120 + Math.min(kagitBoy, 640) / 2 }, 160, Math.max(10, Math.min(kagitBoy, 640)));
    if (kagitBoy >= KAGIT_UZUN && !yigildi) {
      // yanlış hamle: çok uzun çekildi; kâğıt ayaklara kadar yığılır
      yigildi = true; goster(yiginR, true); pop(yiginR, 240); ses(EFEKT.yigin, 0.8); ozel(G.kikir, 1400); soyle('bl-dolandi'); kinoTepki('sasir', 600, 14);
    }
  }, { signal: I.iptal });
  addEventListener('pointerup', e => {
    if (e.pointerId !== ruloId) return; ruloId = -1;
    if (kagitBoy >= KAGIT_KOPAR) {
      kagitKoptu = true; ses(EFEKT.cirt, 0.9); serit.style.display = 'none'; kagitYer.hidden = false; pop(kagitYer, 220); ziplat(kagitYer);
      if (yigildi) setTimeout(() => { if (I.calisiyor()) goster(yiginR, false); }, sure(900));
    } else { serit.style.display = 'none'; kagitBoy = 0; }
  }, { signal: I.iptal });
  addEventListener('pointercancel', e => { if (e.pointerId === ruloId) { ruloId = -1; serit.style.display = 'none'; kagitBoy = 0; } }, { signal: I.iptal });
  // ——— 7 · kapak: kavanozun üstünde daire çizerek çevir
  let kapakId = -1;
  kapakAlani.addEventListener('pointerdown', e => { if (e.button !== 0 || I.tutulan() || asama() !== 'kapak' || !kapakYerde || kapandi) return; kapakId = e.pointerId; kapakAci = null; try { kapakAlani.setPointerCapture(e.pointerId); } catch { /* */ } });
  addEventListener('pointermove', e => {
    if (e.pointerId !== kapakId || kapandi) return;
    const p = I.noktaya(e), a = Math.atan2(p.y - YAKIN.kavanoz.y, p.x - YAKIN.kavanoz.x);
    if (kapakAci !== null) {
      const d = Math.abs(aciFarki(kapakAci, a)); kapakTur += d / (Math.PI * 2);
      kapakR.style.rotate = `${Math.round(kapakTur * 360)}deg`;
      if (performance.now() % 300 < 30) ses(EFEKT.cevir, 0.5, 1 + kapakTur * 0.1);
      if (kapakTur >= Z.tur) {
        kapandi = true; kapakId = -1; kapakAlani.hidden = true; goster(kapakR, false); kavanozY.goster(BAL.kavanozKapali); ses(EFEKT.tik, 0.9); parilti(YAKIN.kavanozAgzi, 160);
        ozel(G.gulen, 900); kinoTepki('sevin', 600, 16);
        setTimeout(() => { if (!I.calisiyor()) return; gec('foto'); makineYer.hidden = false; ziplat(makineYer); }, sure(900));
      }
    }
    kapakAci = a;
  }, { signal: I.iptal });
  const kapakBirak = (e: PointerEvent) => { if (e.pointerId === kapakId) kapakId = -1; };
  addEventListener('pointerup', kapakBirak, { signal: I.iptal });
  addEventListener('pointercancel', kapakBirak, { signal: I.iptal });

  // defter ve gizli sürpriz
  const fotograf = bereli(BAL.polaroid[cerceve], renk);
  const defter = defterKur(I, bereli(BAL.cikartma, renk), () => void kutla(), 'bld');
  // Ortak defterdeki eski hasta portresinin üstünde bu turda çekilen fotoğraf durur.
  const portre = resim(fotograf, 'vk-katman');
  ortala(portre, { x: 504, y: 440 }, 500, 600);
  I.yakin.querySelector('.bld-defter > .vk-fon')?.after(portre);
  async function kutla() {
    soyle('bl-son'); kinoTepki('sevin', 800, 22);
    await new Promise(r => setTimeout(r, sure(600)));
    if (!I.calisiyor()) return;
    gec('kutlama'); void I.kutla();
  }
  const gizli = gizliKino(I, () => {
    // Kino beşlik ister; patisi boynuzdaki bala yapışır, "şlop" diye ayrılırlar
    kinoPoz(BAL.kinoYapisik, 1500); soyle('kb-yapis');
    setTimeout(() => { if (!I.calisiyor()) return; ses(EFEKT.slop, 0.9); ozel(G.kikir, 900); hop(govdeY.kutu, 12, 220); }, sure(1100));
  });

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'damla' ? [dokTas] : a === 'spatula' ? [dokSpatula] : a === 'kagit' ? (kagitKoptu ? [kagitYer] : [rulo]) : a === 'cubuk' ? [dokCubuk]
      : a === 'mezura' ? [dokMezura] : a === 'baslik' ? [sepet] : a === 'kapak' ? (kapakYerde ? [kapakAlani] : [kapakYer]) : a === 'foto' ? [makineYer] : defter.siradaki();
  };

  // Şaka alanından geçmek seçim değildir. Aynı sürüklemede kısa el titremelerine izin ver.
  let durak: { alet: Tutulan; yer: number; p: Nokta; bas: number } | undefined;
  function saka(h: Tutulan, uc: Nokta, an: number, birakti: boolean) {
    const yer = h.ad === 'baslik' && !kulakPonpon ? YAKIN.kulak.findIndex(k => yakin(uc, k, 80))
      : h.ad === 'mezura' && !kinoKulak && uc.x > YAKIN.kino.sol && uc.y > YAKIN.kino.ust ? 2
      : h.ad === 'spatula' && !yaladi && spatulaDolu && yakin(uc, YAKIN.agiz, 90) ? 3 : -1;
    if (yer < 0) { durak = undefined; return false; }
    if (!birakti) {
      if (durak?.alet !== h || durak.yer !== yer || !yakin(uc, durak.p, 14)) {
        durak = { alet: h, yer, p: { ...uc }, bas: an };
        return false;
      }
      if (an - durak.bas < 500) return false;
    }
    durak = undefined;
    if (yer === 3) {
      yaladi = an; spatulaDolu = false; spatulaY.goster(BAL.spatula); ozel(G.yalar, 1300); soyle('bl-tatli');
      setTimeout(() => { if (I.calisiyor()) soyle('kb-tabak'); }, sure(1400));
    } else if (yer === 2) {
      kinoKulak = an; kinoPoz(BAL.kinoKulak, 1600); ses(EFEKT.mezura, 0.8, 0.9); soyle('bl-kino-kulak'); ozel(G.kikir, 1400);
    } else {
      kulakPonpon = an;
      ortala(kulakPonponR, { x: yer ? 1145 : 655, y: 400 }, 152, 152);
      goster(kulakPonponR, true); ses(EFEKT.pof, 0.8); soyle('bl-ponpon'); ozel(G.kikir, 1400);
      I.birak(h);
      setTimeout(() => { if (I.calisiyor()) goster(kulakPonponR, false); }, sure(1600));
      return true;
    }
    return false;
  }

  function baslikTak(h: Tutulan, uc: Nokta) {
    const uca = BOYNUZ.findIndex((b, i) => !baslikli[i] && yakin(uc, b.uc, 70));
    if (uca >= 0) {
      baslikli[uca] = true; goster(baslikY[uca], true); pop(baslikY[uca], 200); ses(EFEKT.pof, 0.8, 1.1); I.birak(h); hop(govdeY.kutu, 8, 200);
      if (baslikli.every(Boolean)) { sepet.hidden = true; ozel(G.gulen, 900); setTimeout(() => { if (!I.calisiyor()) return; gec('kapak'); kapakYer.hidden = false; ziplat(kapakYer); }, sure(900)); }
    }
    return uca >= 0;
  }

  function kare(dt: number, an: number, h: Tutulan | null, uc: Nokta | null) {
    const a = asama();
    // 1 · damla düşer; tas altındaysa yakalar
    if (a === 'damla' && damla) {
      damla.y += DAMLA_HIZI * dt * (TEST_MODU ? 1.5 : 1);
      const x = BOYNUZ[damla.boynuz].uc.x; ortala(damlaR, { x, y: damla.y }, 50, 75);
      if (h && uc && h.ad === 'tas' && Math.abs(uc.x - x) <= TAS_PAYI && damla.y >= uc.y - 40 && damla.y <= uc.y + 60) {
        yakalanan++; damla = null; goster(damlaR, false); ses(EFEKT.pit, 0.8, 1 + yakalanan * 0.05);
        tasY.goster(BAL.tas[Math.min(2, Math.floor((yakalanan / Z.damla) * 3))]); kinoTepki('sevin', 300, 8);
        if (yakalanan >= Z.damla) { I.birak(h); kullanildi(dokTas); ozel(G.gulen, 800); setTimeout(() => { if (!I.calisiyor()) return; gec('spatula'); if (!I.soruAcik()) ziplat(dokSpatula); }, sure(700)); }
        else damlaBekle = an + sure(500);
      } else if (damla.y >= YAKIN.masaY) {
        kacan++; damla = null; goster(damlaR, false); ses(EFEKT.damlaKac, 0.6);
        void oynat([BAL.golcuk], { x, y: x === BOYNUZ[0].uc.x ? 825 : YAKIN.masaY }, 120, 60, 1200); damlaBekle = an + sure(500);
      }
    }
    if (a === 'damla' && !damla && yakalanan < Z.damla && an >= damlaBekle) yeniDamla();
    // 2 · spatula: dipten uca sür, kavanozda sıyır; ağza götürülürse yalar
    if (h && uc && a === 'spatula' && h.ad === 'spatula') {
      if (spatulaDolu && yakin(uc, YAKIN.kavanozAgzi, 110)) { spatulaDolu = false; spatulaY.goster(BAL.spatula); ses(EFEKT.siyir, 0.7); parilti(YAKIN.kavanozAgzi, 120); }
      saka(h, uc, an, false);
      if (!spatulaDolu) {
        const dipte = BOYNUZ.findIndex(b => yakin(uc, b.dip, 70));
        if (dipte >= 0 && surus[dipte] < Z.spatula) surusBas = dipte;
        if (surusBas >= 0 && yakin(uc, BOYNUZ[surusBas].uc, 70)) {
          const i = surusBas; surusBas = -1; surus[i]++; spatulaDolu = true; spatulaY.goster(BAL.spatulaBalli); ses(EFEKT.siyir, 0.8, 1.1);
          balKademe[i] = Math.min(2, Math.floor((surus[i] / Z.spatula) * 2)); balGoster();
          if (surus.every(s => s >= Z.spatula)) {
            setTimeout(() => { if (!I.calisiyor() || asama() !== 'spatula') return; I.birak(h); kullanildi(dokSpatula); gec('kagit'); ziplat(rulo); }, sure(200));
          }
        }
      }
    }
    // 3 · kâğıt: boynuza ve perçeme bastır-kaldır
    if (h && uc && a === 'kagit' && h.ad === 'kagit') {
      const hedefler = [BOYNUZ[0].uc, BOYNUZ[1].uc, YAKIN.percem].map((q, i) => (i < 2 ? boynuzNoktasi(BOYNUZ[i], 0.5) : q));
      const ic = hedefler.findIndex(q => yakin(uc, q, 80));
      if (ic !== kagitIcinde) {
        kagitIcinde = ic;
        if (ic >= 0) {
          bastirma++; kagitY.goster(BAL.kagitBalli); ses(EFEKT.bastir, 0.7, 1 + bastirma * 0.05); parilti(hedefler[ic], 110);
          if (ic === 2 || bastirma >= Z.bastir) goster(percemY, false);
          if (bastirma >= Z.bastir) { goster(percemY, false); I.birak(h); kagitYer.hidden = true; setTimeout(() => { if (!I.calisiyor()) return; gec('cubuk'); if (!I.soruAcik()) ziplat(dokCubuk); }, sure(700)); }
        }
      }
    }
    // 4 · pamuklu çubuk: halkalarda küçük daireler
    if (h && uc && a === 'cubuk' && h.ad === 'cubuk') {
      HALKA.forEach((hk, i) => {
        if (halkaBitti[i]) return;
        if (Math.hypot(uc.x - hk.p.x, uc.y - hk.p.y) > 55) { halkaAci[i] = null; return; }
        const aci = Math.atan2(uc.y - hk.p.y, uc.x - hk.p.x), once = halkaAci[i]; halkaAci[i] = aci;
        if (once === null) return;
        halkaTur[i] += Math.abs(aciFarki(once, aci)) / (Math.PI * 2);
        if (an % 400 < 25) { ses(EFEKT.gidik, 0.35, 1.3); ozel(G.gidik, 400); }
        if (halkaTur[i] >= 0.8) {
          halkaBitti[i] = true; cubukY.goster(BAL.cubukBalli); void oynat(BAL.halkaParilti, hk.p, 140, 140, KARE_MS.parilti); ses('e-cin', 0.5, 1 + i * 0.08);
          if (HALKA.filter((x, k) => x.boynuz === hk.boynuz && halkaBitti[k]).length === HALKA.filter(x => x.boynuz === hk.boynuz).length) { balKademe[hk.boynuz] = 3; balGoster(); }
          if (halkaBitti.every(Boolean)) {
            balKademe[0] = balKademe[1] = 3; balGoster(); I.birak(h); kullanildi(dokCubuk); soyle('bl-gidik');
            setTimeout(() => { if (!I.calisiyor()) return; gec('mezura'); ziplat(dokMezura); soyle('bl-uzadi'); }, sure(1000));
          }
        }
      });
    }
    // 5 · mezura: dibe koy, uca çek; Kino'nun kulağına götürülürse kulak "daha uzun"
    if (h && uc && a === 'mezura' && h.ad === 'mezura') {
      saka(h, uc, an, false);
      const dipte = BOYNUZ.findIndex((b, i) => !olculen[i] && yakin(uc, b.dip, 60));
      if (dipte >= 0) { mezuraBas = dipte; mezuraY.goster(BAL.mezuraAcik); }
      if (mezuraBas >= 0 && yakin(uc, BOYNUZ[mezuraBas].uc, 60)) {
        olculen[mezuraBas] = true; ses(EFEKT.mezura, 0.8); parilti(BOYNUZ[mezuraBas].uc, 130); mezuraBas = -1;
        if (olculen.every(Boolean)) {
          I.birak(h); kullanildi(dokMezura); ozel(G.gurur, 1400); soyle('bl-ayni'); kinoTepki('sevin', 700, 20);
          setTimeout(() => { if (!I.calisiyor()) return; gec('baslik'); sepet.hidden = false; ziplat(sepet); }, sure(1400));
        }
      }
    }
    // 6 · başlıklar: boynuz uçlarına; kulağa götürülürse ponponlu kulak
    if (h && uc && a === 'baslik' && h.ad === 'baslik') {
      if (!baslikTak(h, uc)) saka(h, uc, an, false);
    }
    // 7 · kapak: kavanozun ağzına bırak
    if (h && uc && a === 'kapak' && h.ad === 'kapak' && !kapakYerde && yakin(uc, YAKIN.kavanozAgzi, 100)) {
      kapakYerde = true; I.birak(h); kapakYer.hidden = true; goster(kapakR, true); ses(EFEKT.tik, 0.6); kapakAlani.hidden = false; ziplat(kapakAlani);
    }
    // 8 · fotoğraf: makine yüzün önünde FOTO_MS tutulur
    if (h && uc && a === 'foto' && h.ad === 'makine' && !cekildi) {
      if (yakin(uc, YAKIN.yuz, 150)) {
        if (fotoMs === 0) soyle('bl-cek');
        fotoMs += dt; poz(G.gulen);
        if (fotoMs >= FOTO_MS) {
          cekildi = true; I.birak(h); makineYer.hidden = true; ses(EFEKT.cek, 0.9); ses(EFEKT.flas, 0.7);
          void oynat(BAL.flas, YAKIN.yuz, 600, 600, KARE_MS.flas);
          void oynat([fotograf], { x: 1320, y: 560 }, 300, 360, 1300, { kay: -60 });
          ses(EFEKT.konfeti, 0.7); kinoTepki('sevin', 900, 24);
          setTimeout(() => { if (I.calisiyor()) { gec('defter'); defter.ac(); } }, sure(1500));
        }
      } else fotoMs = 0;
    }
    defter.kare(h, uc);
    // duruş
    if (an < ozelSon && ozelPoz) poz(ozelPoz);
    else if (a === 'foto' && fotoMs > 0) { /* gülüyor */ }
    else if (a === 'damla' || a === 'spatula') poz(an % 3000 < 140 ? G.kirp : G.endise);
    else poz(an % 3000 < 140 ? G.kirp : an % 1600 < 800 ? G.bekle0 : G.bekle1);
  }

  const durum = () => ({
    yakalanan, kacan, hedefDamla: Z.damla, damlaBoynuz: damla?.boynuz ?? -1, surus: [...surus], spatulaDolu, yaladi: yaladi > 0, kagitBoy: Math.round(kagitBoy), kagitKoptu, yigildi, bastirma,
    halka: halkaBitti.filter(Boolean).length, hedefHalka: HALKA.length, olculen: olculen.filter(Boolean).length, kinoKulak: kinoKulak > 0, baslikli: baslikli.filter(Boolean).length,
    kulakPonpon: kulakPonpon > 0, kapakYerde, kapakTur: Math.round(kapakTur * 100) / 100, kapandi, cekildi, baslik: BASLIK_RENK[baslikRenk], desen: KAGIT_DESEN[desen],
    ...defter.durum(), poz: pozSimdi, hedef: Z,
  });
  return {
    yaklasinca: () => { gec('damla'); ziplat(dokTas); damlaBekle = performance.now() + sure(600); },
    kare,
    kutlamaYeri: { x: YAKIN.yuz.x, y: YAKIN.yuz.y - 180 },
    siradaki,
    kinoSasirsin: () => false,
    bosDokunus: (p: Nokta) => { if (Math.abs(p.x - 900) < 300 && p.y > 120 && p.y < 900) { hop(govdeY.kutu, 8, 200); ses('e-hihi', 0.4, 1.2); } },
    kalkinca: (t: Tutulan, iptal: boolean) => {
      durak = undefined;
      if (!iptal && t.ad === asama() && ['baslik', 'mezura', 'spatula'].includes(t.ad)) {
        const uc = I.ucNoktasi(t);
        if (t.ad === 'baslik' && baslikTak(t, uc)) return true;
        return saka(t, uc, performance.now(), true);
      }
      defter.kalkinca(t); return false;
    },
    test: {
      durum, gizli: () => gizli.sayi(),
      damlaAlti: () => { const b = damla?.boynuz ?? sira[(yakalanan + kacan) % sira.length]; return I.ekrana({ x: BOYNUZ[b].uc.x, y: 560 }); },
      boynuzDibi: (i: number) => I.ekrana(BOYNUZ[i].dip), boynuzUcu: (i: number) => I.ekrana(BOYNUZ[i].uc), orta: (i: number) => I.ekrana(boynuzNoktasi(BOYNUZ[i], 0.5)),
      halka: (i: number) => I.ekrana(HALKA[i].p), percem: () => I.ekrana(YAKIN.percem), agiz: () => I.ekrana(YAKIN.agiz), yuz: () => I.ekrana(YAKIN.yuz),
      kavanoz: () => I.ekrana(YAKIN.kavanoz), kavanozAgzi: () => I.ekrana(YAKIN.kavanozAgzi), rulo: () => I.ekrana(YAKIN.rulo), kagit: () => I.ekrana(YAKIN.kagitYeri),
      kulak: (i: number) => I.ekrana(YAKIN.kulak[i]), kino: () => I.ekrana({ x: 1640, y: 900 }), sepet: () => I.ekrana({ x: 1320, y: 780 }),
      kapak: () => I.ekrana({ x: 520, y: 860 }), makine: () => I.ekrana({ x: 1330, y: 640 }), halkaSayisi: () => HALKA.length,
      ...defter.test,
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
