import { cevir } from '../../../src/dil/tercih';
// Ceren'in Deney Masası · Buz nerede çabuk erir? (yeni sahne; eski deneyin bilimi ve kayıtları).
// Akış: buzluktan üç buz küpü → çocuk her birini SÜRÜKLEYİP bir yere koyar: güneşli tabak, gölgedeki tabak (şemsiye), ılık su kabı.
// (4+) Tahmin: "Hangisi önce / en son erir?" yerlerden birine dokunur. Sonra çocuk kum saatini ÇEVİRİR (dokununca döner, kum akar),
// her çevirişte zaman geçer: buzlar kendi hızında küçülür (eski kural BUZ_ZAMANI). Ceren her değişimi söyler.
// Komik yanlış: buz Kino'ya götürülürse Kino yalar, dili üşür, titrer ("Brrr"); buz buzluğa döner.
// Gizli sürpriz: ılık sudaki buzun içinde donmuş küçük oyuncak balık var; buz eriyince balık suya çıkar, çocuk dokununca zıplar.
import gunesResim from '../../../assets/sef/smoothie/gunes.webp';
import tekrarResim from '../../../assets/ortak/dugme/yeniden-dene.webp?url';
import './erime.css';
import { anlariKur } from './buz-anlari';
import type { BuzYeri, YasKumesi } from '../deney-mantik';
import { BUZ_ADIM, buzPlani, erimeSirasi, type BuzHali } from '../deney-mantik';
import { buzMerkezi, BUZ_BOY, BUZ2_YER, BUZ2_YERLERI, KALIP, KALIPTAKI_BUZ, KALIP_BUZ_BOY, BUZ_YER, GUNES_LEKESI, KINO_BAS, KUM_SAATI, GOLGELIK, TUZLUK, TUZ_SALLAMA, balikliYer, bosYer, buz2Hali, buzAdimSozleri, buzHali, halSec, icinde, orta, acilisSozu, type Buz2Yeri } from './kurallar';
import { cizim, kareYap, parca, yer } from './cizimler';
import { TEST, fonNoktasi, halIstegi, kaydir, AZ_HAREKET, bekle, bitis, bosta, isaretle, konum, poz, salla, surukle, zipla, type Sahne } from './sahne';
import { efekt, onYukle, soyle } from './ses';

const YER_ADI: Record<BuzYeri, string> = { gunes: 'Güneşteki tabak', golge: 'Gölgedeki tabak', su: 'Ilık su kabı' };

export async function buz(s: Sahne, kume: YasKumesi, gelis: number, masaya: () => void) {
  // İkinci hâl (tek gelişlerde): tuz yarışı. Uygulamada tuzluk çizimi gelmeden açılmaz.
  const hal = halIstegi() ?? (TEST || cizim('bz-tuzluk') ? halSec('buz', gelis) : 1);
  if (hal === 2) return buz2(s, kume, gelis, masaya);
  const plan = buzPlani(kume, gelis);
  // Gizli sürprizin yeri her oynayışta değişir: balık ılık sudaki ya da güneşteki buzda saklı.
  // Gizli sürpriz: buzun içinde donmuş oyuncak tekne (çizimi gelince; yeri gelişe göre ılık su ya da güneş). Çizim yokken
  // ılık su kâsesinden buhar bulutu yükselir. Canlı hayvan yok (yönetici, 26 Kasım: sıcak suda balık yanlış mesaj).
  const TEKNE = !!cizim('bz-oyuncak-tekne');
  const BALIKLI_YER = TEKNE ? balikliYer(gelis) : 'su';
  const SURPRIZ_SOZU = TEKNE ? 'cm-tekne' : 'cm-buhar';
  const { kok } = s;
  onYukle(['cm-acilis-bz', 'bz-giris', 'bz-koy', 'bz-tahmin-ilk', 'bz-tahmin-son', 'cm-kum', 'cm-kino-buz', 'bz-kuculuyor', 'bz-su-eridi', 'cm-tekne', 'cm-buhar', 'bz-gunes-eridi', 'bz-golge-duruyor', 'bz-sonuc', 'bz-neden', 'bakalim']);
  kok.dataset.deney = 'buz';
  const gunes = new Image();
  gunes.alt=''; gunes.src=gunesResim; gunes.className='cm-bz-gunes';
  kok.append(yer(gunes,{x:547,y:531,w:126,h:126}),

    Object.assign(yer(document.createElement('i'), GUNES_LEKESI), { className: 'cm-gunes-lekesi' }),
    yer(parca('bz-golgelik', 'cm-semsiye'), GOLGELIK),
  );
  const yerler = Object.fromEntries((['gunes', 'golge', 'su'] as const).map((y) => {
    const el = yer(parca(y === 'su' ? 'bz-ilik-su-kabi' : 'bz-tabak', 'cm-buz-yeri', YER_ADI[y], true), BUZ_YER[y]);
    el.dataset.yer = y;
    kok.append(el);
    return [y, el];
  })) as Record<BuzYeri, HTMLButtonElement>;
  const buzluk = yer(parca('bz-kalip', 'cm-buzluk'), KALIP);
  kok.append(buzluk);
  const kupler = [0, 1, 2].map((i) => {
    const el = parca('bz-buz-tam', 'cm-buz', 'Buz küpü', true);
    konum(el, KALIPTAKI_BUZ(i), { w: KALIP_BUZ_BOY, h: KALIP_BUZ_BOY });
    kok.append(el);
    return el;
  });
  kok.dataset.adim = 'giris';
  await soyle(acilisSozu('buz', gelis));
  if (!s.canli()) return;

  // ----- Koy: her yere bir buz -----
  kok.dataset.adim = 'koy';
  void soyle('bz-koy');
  const dolu: BuzYeri[] = [];
  const nerede = new Map<HTMLElement, BuzYeri>();
  const durdur = bosta(kok, () => { const y = (['gunes', 'golge', 'su'] as const).find((x) => bosYer(dolu, x)); if (y) isaretle(yerler[y], true); void soyle('bz-koy'); });
  await new Promise<void>((coz) => {
    const kapat = surukle(kok, {
      ogeler: kupler,
      izin: () => s.canli(),
      dokununca: () => { const y = (['gunes', 'golge', 'su'] as const).find((x) => bosYer(dolu, x)); return y && orta(BUZ_YER[y]); },
      birak: async (el, p) => {
        if (icinde(p, KINO_BAS)) {
          // Komik yanlış: Kino buzu yalar, dili üşür.
          poz(s.kino, 'kino-gozluk', 'brr', 1600);
          efekt('brr');
          s.kino.animate([{ translate: '0 0' }, { translate: '-1% 0' }, { translate: '1% 0' }, { translate: '-1% 0' }, { translate: '0 0' }], { duration: AZ_HAREKET ? 1 : 500, iterations: 2 });
          void soyle('cm-kino-buz');
          return false;
        }
        const y = (['gunes', 'golge', 'su'] as const).find((x) => icinde(p, BUZ_YER[x]));
        if (!y || !bosYer(dolu, y)) { efekt('boing'); return false; }
        dolu.push(y); nerede.set(el, y);
        isaretle(yerler[y], false);
        konum(el, buzMerkezi(BUZ_YER[y], y === 'su'), { w: BUZ_BOY, h: BUZ_BOY });
        (el as HTMLButtonElement).disabled = true;
        el.dataset.yer = y;
        efekt(y === 'su' ? 'blup' : 'singir');
        zipla(el);
        if (dolu.length === 3) { kapat(); coz(); }
        return true;
      },
    });
  });
  durdur();
  buzluk.classList.add('cm-sonuk');
  if (!s.canli()) return;

  // ----- Tahmin (4+) -----
  let tahmin: BuzYeri | undefined;
  if (plan.tahmin) {
    kok.dataset.adim = 'tahmin';
    void soyle(plan.soru === 'ilk' ? 'bz-tahmin-ilk' : 'bz-tahmin-son');
    // Son buzu bırakan dokunuşun 'click'i aynı görevde gelir: tahmin onu seçim saymasın diye bir tur beklenir.
    await new Promise((r) => setTimeout(r, 0));
    Object.values(yerler).forEach((e) => { e.disabled = false; e.classList.add('cm-secilir'); });
    tahmin = await new Promise<BuzYeri>((coz) => {
      for (const [y, e] of Object.entries(yerler) as [BuzYeri, HTMLButtonElement][]) e.onclick = () => { efekt('tik'); zipla(e); coz(y); };
      // Buz küpü yerin üstünde durur: küpe dokunmak da o yeri seçer.
      for (const [k, y] of nerede) { (k as HTMLButtonElement).disabled = false; k.onclick = () => { efekt('tik'); zipla(yerler[y]); coz(y); }; }
    });
    Object.values(yerler).forEach((e) => { e.onclick = null; e.disabled = true; e.classList.remove('cm-secilir'); });
    for (const k of nerede.keys()) { k.onclick = null; (k as HTMLButtonElement).disabled = true; }
    yerler[tahmin].classList.add('cm-bz-tahmin');
    await soyle('bakalim');
  }
  if (!s.canli()) return;

  // ----- Zaman: kum saatini çevir -----
  kok.dataset.adim = 'zaman';
  const kum = yer(parca('bz-kum-saati', 'cm-kum', 'Kum saati', true), KUM_SAATI);
  buzluk.remove();
  kok.append(kum);
  zipla(kum);
  void soyle('cm-kum');
  // Kum saati her an duyar: Ceren konuşurken gelen dokunuş kaybolmaz, bir sonraki adım için saklanır (en çok bir tane,
  // çocuk görmeden iki adım atlanmasın).
  let tiklandi = false, uyan: (() => void) | null = null;
  kum.onclick = () => { tiklandi = true; uyan?.(); };
  const kumBekle = async () => { if (!tiklandi) await new Promise<void>((coz) => { uyan = coz; }); uyan = null; tiklandi = false; };
  for (let adim = 1; adim <= BUZ_ADIM && s.canli(); adim++) {
    kok.dataset.zaman = String(adim - 1);
    isaretle(kum, true);
    const dur = bosta(kok, () => { isaretle(kum, true); void soyle('cm-kum'); });
    await kumBekle();
    dur(); isaretle(kum, false);
    efekt('kum');
    await kum.animate([{ rotate: '0deg', translate: '0 0' }, { translate: '0 -22%', offset: 0.5 }, { rotate: '180deg', translate: '0 0' }], { duration: AZ_HAREKET ? 1 : 560, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => undefined);
    if(!s.canli())return;
    await bekle(500);
    if (!s.canli()) return;
    kok.dataset.zaman = String(adim);
    for (const [el, y] of nerede) {
      const h = buzHali(y, adim);
      // Buz küçüldükçe çatırdar (her değişimde bir kez).
      if (h !== el.dataset.hal && (h === 'yarim' || h === 'az')) efekt('cit');
      el.dataset.hal = h;
      if (h === 'yok') { el.classList.add('cm-eridi'); if (y === BALIKLI_YER && !kok.dataset.surpriz) surprizCikar(el); }
      else if (h === 'su') { el.classList.add('cm-bz-birikti'); kareYap(el, 'bz-su-birikintisi'); el.dataset.hal = 'su'; efekt('sip'); if (y === BALIKLI_YER && !kok.dataset.surpriz) surprizCikar(el, false); }
      else kareYap(el, 'bz-buz-' + h);
      if (h !== 'tam') el.animate([{ scale: '1.08' }, { scale: '1' }], { duration: AZ_HAREKET ? 1 : 300 });
    }
    for (const soz of buzAdimSozleri(adim, BALIKLI_YER, SURPRIZ_SOZU)) { if (!s.canli()) return; await soyle(soz); }
  }
  if (!s.canli()) return;

  // ----- Sonuç -----
  kok.dataset.adim = 'sonuc';
  // Buhar sonuca kadar; "neden?" kartlarının üstünde dolaşmasın.
  kok.querySelectorAll('.cm-buhar').forEach((b) => b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: AZ_HAREKET ? 1 : 500, fill: 'forwards' }).finished.then(() => b.remove(), () => b.remove()));
  const sira = erimeSirasi();
  if (tahmin) {
    const dogru = tahmin === (plan.soru === 'ilk' ? sira[0] : sira[sira.length - 1]);
    poz(s.kino, 'kino-gozluk', dogru ? 'sevinc' : 'saskin', 1400);
    if (!dogru) salla(s.kino);
  }
  await soyle('bz-sonuc');
  if (plan.neden && s.canli()) await soyle('bz-neden');
  if (!s.canli()) return;
  kum.onclick = null;
  await bitis(s, 'bz-cikartma', masaya);
  if(s.canli()) zamanTekrari(s, kum, nerede, buzHali, 'gunes', BALIKLI_YER);

  /** Gizli sürpriz: buz eriyince içindeki oyuncak tekne çıkar ve yüzer; çizimi yokken ılık sudan buhar bulutu yükselir. Dokununca oynar. */
  function surprizCikar(buzEl: HTMLElement, sil = true) {
    const o = orta(BUZ_YER[BALIKLI_YER]);
    efekt('blup');
    if (TEKNE) {
      const t = parca('bz-oyuncak-tekne', 'cm-tekne', 'Oyuncak tekne', true);
      konum(t, { x: o.x, y: o.y - 30 }, { w: 150, h: 110 });
      kok.append(t);
      if (sil) buzEl.classList.add('cm-eridi');
      t.animate([{ translate: '0 60%', opacity: 0 }, { translate: '0 -20%', opacity: 1, offset: 0.6 }, { translate: '0 0', opacity: 1 }], { duration: AZ_HAREKET ? 1 : 700, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      t.classList.add('cm-yuzuyor');
      kok.dataset.surpriz = 'tekne';
      t.onclick = () => { efekt('blup'); zipla(t); poz(s.kino, 'kino-gozluk', 'sevinc', 1000); };
      return;
    }
    if (sil) buzEl.classList.add('cm-eridi');
    // Buhar: üç yumuşak bulut kâseden yükselir; dokununca dağılır, yerine yenisi gelir.
    const bulut = document.createElement('button');
    bulut.type = 'button'; bulut.className = 'cm-parca cm-buhar'; bulut.setAttribute('aria-label', 'Buhar');
    for (let k = 0; k < 3; k++) { const p = document.createElement('i'); p.style.setProperty('--k', String(k)); bulut.append(p); }
    konum(bulut, { x: o.x, y: BUZ_YER[BALIKLI_YER].y - 110 }, { w: 220, h: 200 });
    kok.append(bulut);
    kok.dataset.surpriz = 'buhar';
    bulut.onclick = () => {
      efekt('puf'); poz(s.kino, 'kino-gozluk', 'sevinc', 1000);
      bulut.classList.remove('cm-dagil'); void bulut.offsetWidth; bulut.classList.add('cm-dagil');
      kok.dataset.surpriz = 'ufledi';
    };
  }
}

const YER2_ADI: Record<Buz2Yeri, string> = { duz: 'Tuzsuz tabak', tuz: 'Tuzlu tabak', su: 'Ilık su kabı' };
/** İkinci hâlde erime sırası: ılık su, tuzlu tabak, tuzsuz tabak. */
export const BUZ2_SIRA: readonly Buz2Yeri[] = ['su', 'tuz', 'duz'];

/**
 * Buz · ikinci hâl "erime yarışı": güneş ve şemsiye yok; iki tabak ve ılık su yan yana. Çocuk üç buzu koyar, sonra tuzluğu
 * ortadaki tabağın üstünde SALLAR (el hareketi: tuz serp; tuz taneleri buza düşer). 4+ "hangisi önce erir?" tahmini.
 * Kum saatiyle zaman geçer: ılık su yine birinci, tuzlu buz tuzsuzdan önce erir (tuz buzun erime noktasını düşürür).
 */
export async function buz2(s: Sahne, kume: YasKumesi, gelis: number, masaya: () => void) {
  const plan = buzPlani(kume, gelis);
  const { kok } = s;
  onYukle(['cm-bz2-giris', 'bz-koy', 'cm-bz2-tuz', 'cm-bz2-tahmin', 'cm-kum', 'cm-kino-buz', 'cm-bz2-su', 'bz-kuculuyor', 'cm-bz2-sonuc', 'bakalim']);
  kok.dataset.deney = 'buz'; kok.dataset.hal = '2';
  const yerler = Object.fromEntries(BUZ2_YERLERI.map((y) => {
    const el = yer(parca(y === 'su' ? 'bz-ilik-su-kabi' : 'bz-tabak', 'cm-buz-yeri', YER2_ADI[y], true), BUZ2_YER[y]);
    el.dataset.yer = y;
    kok.append(el);
    return [y, el];
  })) as Record<Buz2Yeri, HTMLButtonElement>;
  const buzluk = yer(parca('bz-kalip', 'cm-buzluk'), KALIP);
  kok.append(buzluk);
  const kupler = [0, 1, 2].map((i) => {
    const el = parca('bz-buz-tam', 'cm-buz', 'Buz küpü', true);
    konum(el, KALIPTAKI_BUZ(i), { w: KALIP_BUZ_BOY, h: KALIP_BUZ_BOY });
    kok.append(el);
    return el;
  });
  kok.dataset.adim = 'giris';
  await soyle('cm-bz2-giris');
  if (!s.canli()) return;
  // ----- Koy -----
  kok.dataset.adim = 'koy';
  void soyle('bz-koy');
  const dolu = new Set<Buz2Yeri>();
  const nerede = new Map<HTMLElement, Buz2Yeri>();
  const durdur = bosta(kok, () => { const y = BUZ2_YERLERI.find((x) => !dolu.has(x)); if (y) isaretle(yerler[y], true); void soyle('bz-koy'); });
  await new Promise<void>((coz) => {
    const kapat = surukle(kok, {
      ogeler: kupler,
      izin: () => s.canli(),
      dokununca: () => { const y = BUZ2_YERLERI.find((x) => !dolu.has(x)); return y && orta(BUZ2_YER[y]); },
      birak: (el, p) => {
        if (icinde(p, KINO_BAS)) { poz(s.kino, 'kino-gozluk', 'brr', 1600); efekt('brr'); salla(s.kino); void soyle('cm-kino-buz'); return false; }
        const y = BUZ2_YERLERI.find((x) => icinde(p, BUZ2_YER[x]));
        if (!y || dolu.has(y)) { efekt('boing'); return false; }
        dolu.add(y); nerede.set(el, y);
        isaretle(yerler[y], false);
        konum(el, buzMerkezi(BUZ2_YER[y], y === 'su'), { w: BUZ_BOY, h: BUZ_BOY });
        (el as HTMLButtonElement).disabled = true;
        el.dataset.yer = y;
        efekt(y === 'su' ? 'blup' : 'singir'); zipla(el);
        if (dolu.size === 3) { kapat(); coz(); }
        return true;
      },
    });
  });
  durdur();
  buzluk.remove();
  if (!s.canli()) return;
  // ----- Tuz serp: tuzluğu ortadaki tabağın üstünde salla -----
  kok.dataset.adim = 'tuz';
  const tuzluk = yer(parca('bz-tuzluk', 'cm-bz-tuzluk', 'Tuzluk', true), TUZLUK);
  kok.append(tuzluk); zipla(tuzluk);
  void soyle('cm-bz2-tuz');
  isaretle(yerler.tuz, true);
  const hedef = BUZ2_YER.tuz;
  const durT = bosta(kok, () => { isaretle(tuzluk, true); void soyle('cm-bz2-tuz'); });
  await new Promise<void>((coz) => {
    const dinle = new AbortController();
    let tut: number | undefined, sallama = 0, yon = 0, sonX = 0;
    const bitir = () => { dinle.abort(); coz(); };
    tuzluk.addEventListener('pointerdown', (e) => { if(!e.isPrimary || tut !== undefined)return; tut=e.pointerId; sonX = fonNoktasi(kok, e).x; try { tuzluk.setPointerCapture(e.pointerId); } catch { /* */ } isaretle(tuzluk, false); }, { signal: dinle.signal });
    tuzluk.addEventListener('pointermove', (e) => {
      if (e.pointerId !== tut) return;
      const p = fonNoktasi(kok, e);
      konum(tuzluk, p, { w: TUZLUK.w, h: TUZLUK.h });
      const ustunde = p.x > hedef.x - 40 && p.x < hedef.x + hedef.w + 40 && p.y < hedef.y + 20 && p.y > hedef.y - 300;
      tuzluk.style.rotate = ustunde ? '160deg' : '';
      const dx = p.x - sonX;
      if (ustunde && Math.abs(dx) > 18) {
        const y2 = Math.sign(dx);
        if (y2 !== yon) { yon = y2; sallama++; efekt('tikir'); tuzTanesi(p.x, p.y + 60); kok.dataset.tuz = String(sallama); }
        sonX = p.x;
      } else if (!ustunde) sonX = p.x;
      if (sallama >= TUZ_SALLAMA) { tut = undefined; tuzluk.style.rotate = ''; bitir(); }
    }, { signal: dinle.signal });
    for(const olay of ['pointerup','pointercancel','lostpointercapture'] as const){
      tuzluk.addEventListener(olay,e=>{
        if(e.pointerId!==tut)return;
        tut=undefined;tuzluk.style.rotate='';
        yer(tuzluk,TUZLUK);
      }, {signal:dinle.signal});
    }
    // klavye: tuzluğa basmak tuzu bir kerede serper
    tuzluk.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { for (let i = 0; i < 5; i++) tuzTanesi(orta(hedef).x - 40 + i * 20, hedef.y - 40); bitir(); } }, { signal: dinle.signal });
  });
  durT(); isaretle(yerler.tuz, false);
  efekt('ting');
  nerede.forEach((y, el) => { if (y === 'tuz') el.classList.add('cm-tuzlu'); });
  kok.dataset.tuz = 'serpildi';
  await kaydir(tuzluk, { x: orta(hedef).x, y: hedef.y - 150 }, orta(TUZLUK), 400, 40);
  tuzluk.remove();
  if (!s.canli()) return;
  // ----- Tahmin (4+): hangisi önce erir? -----
  let tahmin: Buz2Yeri | undefined;
  if (plan.tahmin) {
    kok.dataset.adim = 'tahmin';
    void soyle('cm-bz2-tahmin');
    await new Promise((r) => setTimeout(r, 0));
    Object.values(yerler).forEach((e) => { e.disabled = false; e.classList.add('cm-secilir'); });
    tahmin = await new Promise<Buz2Yeri>((coz) => {
      for (const [y, e] of Object.entries(yerler) as [Buz2Yeri, HTMLButtonElement][]) e.onclick = () => { efekt('tik'); zipla(e); coz(y); };
      for (const [k, y] of nerede) { (k as HTMLButtonElement).disabled = false; k.onclick = () => { efekt('tik'); zipla(yerler[y]); coz(y); }; }
    });
    Object.values(yerler).forEach((e) => { e.onclick = null; e.disabled = true; e.classList.remove('cm-secilir'); });
    for (const k of nerede.keys()) { k.onclick = null; (k as HTMLButtonElement).disabled = true; }
    yerler[tahmin].classList.add('cm-bz-tahmin');
    kok.dataset.tahmin = tahmin;
    await soyle('bakalim');
  }
  if (!s.canli()) return;
  // ----- Zaman -----
  kok.dataset.adim = 'zaman';
  const kum = yer(parca('bz-kum-saati', 'cm-kum', 'Kum saati', true), KUM_SAATI);
  kok.append(kum); zipla(kum);
  void soyle('cm-kum');
  const eridi = (h: BuzHali) => h === 'su' || h === 'yok';
  // Kum saati her an duyar: Ceren konuşurken gelen dokunuş kaybolmaz, bir sonraki adım için saklanır (en çok bir tane,
  // çocuk görmeden iki adım atlanmasın).
  let tiklandi = false, uyan: (() => void) | null = null;
  kum.onclick = () => { tiklandi = true; uyan?.(); };
  const kumBekle = async () => { if (!tiklandi) await new Promise<void>((coz) => { uyan = coz; }); uyan = null; tiklandi = false; };
  for (let adim = 1; adim <= BUZ_ADIM && s.canli(); adim++) {
    kok.dataset.zaman = String(adim - 1);
    isaretle(kum, true);
    const dur = bosta(kok, () => { isaretle(kum, true); void soyle('cm-kum'); });
    await kumBekle();
    dur(); isaretle(kum, false);
    efekt('kum');
    await kum.animate([{ rotate: '0deg', translate: '0 0' }, { translate: '0 -22%', offset: 0.5 }, { rotate: '180deg', translate: '0 0' }], { duration: AZ_HAREKET ? 1 : 560, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => undefined);
    if(!s.canli())return;
    await bekle(500);
    if (!s.canli()) return;
    kok.dataset.zaman = String(adim);
    for (const [el, y] of nerede) {
      const h = buz2Hali(y, adim);
      if (h !== el.dataset.hal && (h === 'yarim' || h === 'az')) efekt('cit');
      el.dataset.hal = h;
      if (h === 'yok') el.classList.add('cm-eridi');
      else if (h === 'su') { el.classList.add('cm-bz-birikti'); kareYap(el, 'bz-su-birikintisi'); efekt('sip'); }
      else kareYap(el, 'bz-buz-' + h);
      if (h !== 'tam') el.animate([{ scale: '1.08' }, { scale: '1' }], { duration: AZ_HAREKET ? 1 : 300 });
    }
    // Ceren yarışın iki anını söyler: ılık sudaki buz bitti; tuzlu buz eridi, tuzsuz hâlâ duruyor.
    if (buz2Hali('su', adim) === 'yok' && buz2Hali('su', adim - 1) !== 'yok') await soyle('cm-bz2-su');
    if (eridi(buz2Hali('tuz', adim)) && !eridi(buz2Hali('tuz', adim - 1))) { zipla(yerler.tuz); await soyle('cm-bz2-sonuc'); }
  }
  if (!s.canli()) return;
  kok.dataset.adim = 'sonuc';
  if (tahmin) {
    const dogru = tahmin === BUZ2_SIRA[0];
    poz(s.kino, 'kino-gozluk', dogru ? 'sevinc' : 'saskin', 1400);
    if (!dogru) salla(s.kino);
  }
  if (!s.canli()) return;
  kum.onclick = null;
  await bitis(s, 'bz-cikartma', masaya);
  if(s.canli()) zamanTekrari(s, kum, nerede, buz2Hali, 'tuz');

  /** Tuz tanesi: kodla çizilen küçük beyaz nokta, tuzluktan tabağa düşer. */
  function tuzTanesi(x: number, y: number) {
    const t = document.createElement('i');
    t.className = 'cm-tuz-tanesi';
    const bas = { x: x + (Math.random() - 0.5) * 30, y };
    konum(t, bas, { w: 10, h: 10 });
    kok.append(t);
    if (AZ_HAREKET) { setTimeout(() => t.remove(), 300); return; }
    void kaydir(t, bas, { x: bas.x, y: hedef.y + 50 }, 480, 0, 'ease-in').then(() => t.remove());
  }
}

/** Bitirdikten sonra çocuk aynı üç buzu başa sarıp yan yana gözlemleyebilir.
 * Asıl turdaki tahmin ve kazanılan çıkartma değişmez. */
function zamanTekrari<Y extends string>(s: Sahne, kum: HTMLElement, nerede: Map<HTMLElement,Y>,
    hal: (konum:Y, adim:number)=>BuzHali, ilk:Y, tekneninYeri?:Y) {
  const {kok}=s;
  const tekne=kok.querySelector<HTMLElement>('.cm-tekne, .cm-buhar');
  const geri = new Image();
  geri.alt=''; geri.src=tekrarResim; geri.className='cm-bz-geri';
  kum.append(geri);
  kum.setAttribute('aria-label',cevir('Erimeyi yeniden izle','Watch the ice melt again'));
  let adim=BUZ_ADIM;
  const inceleme=anlariKur(s,nerede,hal,ilk,an=>goster(an,false));
  kum.onclick=()=>{if(!inceleme.tutuluyor())goster((adim+1)%(BUZ_ADIM+1),true);};
  function goster(an:number,saat:boolean){
    if(!s.canli())return;
    adim=an;
    inceleme.ciz(an);
    kok.dataset.incele=String(adim);
    geri.hidden=adim!==BUZ_ADIM;
    for (const k of kok.querySelectorAll('.cm-bz-tahmin')) k.classList.remove('cm-bz-tahmin');
    if(!adim) {poz(s.kino,'kino-gozluk','bekle');poz(s.ceren,'ceren-onluk','bekle');}
    if(adim===BUZ_ADIM) poz(s.kino,'kino-gozluk','sevinc',1500);
    kum.setAttribute('aria-label',geri.hidden?cevir('Bir sonraki an','See what happens next'):cevir('Erimeyi yeniden izle','Watch the ice melt again'));
    if(saat)efekt(adim?'kum':'sayfa');
    if(saat&&!AZ_HAREKET) kum.querySelector('img')?.animate([{rotate:'0deg'},{rotate:'180deg'}],{duration:370});
    if(tekne && tekneninYeri){
      const durum=hal(tekneninYeri,adim);
      tekne.hidden=durum!=='su'&&durum!=='yok';
    }
    for (const [el,y] of nerede) {
      const h=hal(y,adim);
      el.classList.toggle('cm-eridi',h==='yok');
      if(el instanceof HTMLButtonElement)el.disabled=h==='yok';
      el.classList.toggle('cm-bz-birikti',h==='su');
      const degisti=el.dataset.hal!==h;
      el.dataset.hal=h;
      if(degisti&&h!=='yok')kareYap(el,h==='su'?'bz-su-birikintisi':'bz-buz-'+h);
      if(degisti&&h!=='yok'&&saat&&!AZ_HAREKET)el.animate([{opacity:.48},{opacity:1}],{duration:230});
    }
    if(!saat)return;
    if(!adim) void soyle('cm-kum');
    else if(adim===BUZ_ADIM) void soyle(tekneninYeri?'bz-sonuc':'cm-bz2-sonuc');
  };
}
