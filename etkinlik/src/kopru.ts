import { efekt } from './ses';
import { belir, firlat, golgeKoy, Kisi, kutu, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Dondurmaya Giden Yol: iki dere, beş köprülük eşya. Dar dereye yeten her eşya olur; geniş derenin ortasında bir taş vardır: ya tek uzun
 * tahta ya da taşta buluşan iki kısa parça geçirir. Çocuk elindekini nerede harcadıysa sonrakini ona göre kurar. Boyu yetmeyen suya düşer,
 * ekmek Bulut'u taşımaz. Karşıda dondurmayı da çocuk yapar: topları kendi seçip dizer, dördüncü top Bulut'un başına devrilir.
 */
type Esya = 'tahta' | 'kutuk' | 'ekmek' | 'kalem' | 'cetvel';
type Top = 'pembe' | 'yesil' | 'kahve' | 'sari';
/** Kıyının üstü ve dünyadaki kıyılar, dereler, taş (soldan sağa). */
const YER = 895, UST = 40, KIYI: [string, number][] = [['kiyi-uzun', -1662], ['kiyi-orta', 1200], ['kiyi-tas', 3456], ['kiyi-uzun', 3786]], DERE1: Nokta = [800, 1200], DERE2: Nokta = [3064, 3786], TAS: Nokta = [3456, 3581];
const KAM = [-60, 2110], YURU = [0, 1, 2, 3].map((i) => 'kopru/bulut-yuru-' + i);
/** Boyları gerçek oranlarındadır; yakın kıyının çimeninde iki sırada yatarlar. */
const ESYA: Record<Esya, { boy: number; x: number; y: number }> = { tahta: { boy: 964, x: 880, y: 1306 }, kutuk: { boy: 667, x: 1810, y: 1306 }, ekmek: { boy: 754, x: 790, y: 1440 }, kalem: { boy: 500, x: 1500, y: 1440 }, cetvel: { boy: 297, x: 2010, y: 1440 } };
const ESYALAR = Object.keys(ESYA) as Esya[], TOPLAR: Top[] = ['pembe', 'yesil', 'kahve', 'sari'];
/** Dondurma arabası: tezgâhın sol ucu, eni; tezgâhta külahın ve dört topun yeri (sol uçtan). Toplar tezgâhın arkasından görünür. */
const ARABA = { x: 4890, w: 697, ust: 350 }, KAP = [176, 280, 384, 488], TOPEN = 116, ADIM = 62, KULAH: Nokta = [ARABA.x + 62, YER - 488], BO = 1.386, BX = ARABA.x - 190, KAFA: Nokta = [6, -500], AGIZ: Nokta = [34, -368];

/** İkinci derede sıradaki söz. Parça taşın ötesine konduysa Bulut daha kıyıdadır, taşa gelmiş gibi konuşulmaz. */
export const dereSozu = (tasta: boolean, sagHazir: boolean): string => (tasta ? 'kp-tas' : sagHazir ? 'kp-sag' : 'kp-2');

function kur(s: Sayfa): () => Promise<void> {
  const dunya = document.createElement('div'); dunya.className = 'dunya'; Object.assign(dunya.style, { left: '0', top: '0', width: '0', height: '0', zIndex: '100', transformOrigin: '0 0' }); s.sahne.append(dunya);
  let tx = 0, ty = 0, z = 1; const dun = (x: number, y: number): Nokta => [x * z + tx, y * z + ty], gerial = (x: number, y: number): Nokta => [(x - tx) / z, (y - ty) / z];
  const bak = async (kam: number, kat = 1, zemin = YER, ms = 0): Promise<void> => { const once = `translate(${tx}px,${ty}px) scale(${z})`; z = kat; tx = -kam * kat; ty = zemin - YER * kat; const son = `translate(${tx}px,${ty}px) scale(${z})`; dunya.style.transform = son; if (ms) await s.biter(dunya.animate([{ transform: once }, { transform: son }], { duration: ms, easing: 'ease-in-out' })); }; void bak(KAM[0]);
  const yerlestir = (ad: string, x: number, y: number, w: number, sira: number): HTMLImageElement => { const r = s.resim(ad, dunya), [a, b] = s.olcu(ad); Object.assign(r.style, { maxWidth: 'none', left: x + 'px', top: y + 'px', width: w + 'px', height: w * b / a + 'px', zIndex: String(sira) }); return r; };
  for (const [ad, x] of KIYI) yerlestir(ad, x, YER - UST, s.olcu(ad)[0], 2).style.height = s.olcu(ad)[1] * 1.1 + 'px';
  const cimen = s.koy('cimen', 0, 1223, 1, 900), GO = ARABA.w / s.olcu('araba-on')[0]; { const g = golgeKoy(s, 0, 0, 640, 5); dunya.append(g); Object.assign(g.style, { left: ARABA.x - 10 + 'px', top: YER - 32 + 'px', height: '84px' }); }
  yerlestir('semsiye', ARABA.x + 44, YER - 880, s.olcu('semsiye')[0] * GO, 5); yerlestir('araba-on', ARABA.x, YER + 4 - s.olcu('araba-on')[1] * GO, ARABA.w, 9); const kulah = yerlestir('kulah', KULAH[0] - 52, KULAH[1], 104, 7);

  const boy = (a: Esya): Nokta => { const [w, h] = s.olcu(a); return [ESYA[a].boy, h * ESYA[a].boy / w]; };
  const r = {} as Record<Esya, HTMLImageElement>; for (const a of ESYALAR) { const [w, h] = boy(a), d = ESYA[a]; r[a] = s.resim(a, s.sahne); Object.assign(r[a].style, { left: d.x - w / 2 + 'px', top: d.y - h / 2 + 'px', width: w + 'px', height: h + 'px', zIndex: '1100' }); r[a].classList.add('yerde'); }
  const mert = new Kisi(s, 'mert', ['dur', 'duser', 'islak', ...YURU, 'ye-pembe', 'ye-yesil', 'ye-kahve', 'ye-sari'], BO); dunya.append(mert.el); mert.poz('dur'); mert.golgeli(250, 0, 4); mert.koy(560, YER, 50);
  let dere = 0, mesgul = true, yanlis = 0, tas = false; const konan = new Map<Esya, 'tek' | 'sol' | 'sag'>(); let asama: 'kopru' | 'dondurma' = 'kopru';
  const bas = (y: 'sol' | 'sag'): boolean => [...konan].some(([a, k]) => dere === 1 && k === y && Number(r[a].dataset.dere) === 1);

  // ── dondurma ──
  const top_ = {} as Record<Top, HTMLImageElement>, [tw, th] = s.olcu('top-pembe'), TH = TOPEN * th / tw, yigin = document.createElement('div'); Object.assign(yigin.style, { left: KULAH[0] + 'px', top: KULAH[1] + 'px', width: '0', height: '0', zIndex: '8', transformOrigin: '0 0' }); dunya.append(yigin); const kule: HTMLImageElement[] = []; let kafada: HTMLImageElement | null = null;
  const kap = (i: number): Nokta => [ARABA.x + KAP[i], YER - ARABA.ust + 24]; TOPLAR.forEach((a, i) => { const [x, y] = kap(i); top_[a] = yerlestir('top-' + a, x - TOPEN / 2, y - TH, TOPEN, 6); });
  const topKoy = (a: string, e: HTMLElement, x: number, y: number, sira: number): HTMLImageElement => { const q = s.resim(a, e); q.dataset.top = a; Object.assign(q.style, { position: 'absolute', maxWidth: 'none', left: x - TOPEN / 2 + 'px', top: y - TH + 'px', width: TOPEN + 'px', zIndex: String(sira), bottom: 'auto', opacity: '1', animation: 'none', transformOrigin: '50% 100%' }); return q; };

  const bul = (x: number, y: number): string | null => {
    if (asama === 'dondurma') { const [a, b] = gerial(x, y), i = TOPLAR.findIndex((_, k) => { const [p, q] = kap(k); return Math.abs(a - p) < 53 && Math.abs(b - q + 45) < 110; }); return i < 0 ? null : 'top-' + TOPLAR[i]; }
    let en: Esya | null = null, az = 60; for (const a of ESYALAR) { if (konan.has(a) || r[a].classList.contains('tutuldu')) continue; const [w, h] = boy(a), d = ESYA[a], u = Math.hypot(Math.max(0, Math.abs(x - d.x) - w / 2), Math.max(0, Math.abs(y - d.y) - h / 2)); if (u < az) { az = u; en = a; } } return en;
  };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => (mesgul ? null : bul(x, y)),
    cizim: (a) => (a.startsWith('top-') ? { ad: a, en: TOPEN * z * s.oran, kaynak: document.createElement('i'), kalk: .7 } : { ad: a, en: ESYA[a as Esya].boy * s.oran, kaynak: r[a as Esya], kalk: 1.1 }),
    tut: () => { mert.el.classList.remove('parlak'); }, ust: () => {},
    birak: (a, x, y, u) => {
      if (a.startsWith('top-')) { void topBirak(a, x, y, u); return; } const [wx, wy] = gerial(x, y), [sol, sag] = dere ? DERE2 : DERE1, w = ESYA[a as Esya].boy; if (wx < sol - 230 || wx > sag + 230 || wy < 330 || wy > 1120) { void u.don(); return; }
      if (!dere || w > sag - sol + 60) { void dene(a as Esya, 'tek', u); return; } const y0: 'sol' | 'sag' = wx < (TAS[0] + TAS[1]) / 2 ? 'sol' : 'sag'; if (bas(y0)) { void u.don(); return; } void dene(a as Esya, y0, u);
    },
    bos: (_, x, y) => { const [a, b] = gerial(x, y); if (mesgul) return; if (Math.abs(a - mert.x) < 190 && b < YER && b > YER - 620) { if (asama === 'dondurma' && kule.length) { void ye(); return; } efekt('gul1'); void mert.zipla(80); } else if (asama === 'kopru' && b > YER + 30 && b < 1150 && (a < DERE1[1] ? a > DERE1[0] : a > DERE2[0] && a < DERE2[1])) efekt('su', 1.2); else { efekt('al'); s.cagir(); } },
  });
  /** Dört karelik yürüyüş; ayak hızı yola uyar. */
  const yuru = async (x: number, y = mert.y, hiz = 1.1): Promise<void> => { if (Math.abs(x - mert.x) < 6) return; let k = 0; mert.poz(YURU[0]); const say = s.her(110, () => { mert.poz(YURU[++k % YURU.length]); if (k % 2) efekt('in', 1.6); }); await mert.git([x, y], Math.max(140, Math.abs(x - mert.x) * hiz)); clearInterval(say); mert.poz('dur'); };
  const hop = async (x: number, y: number): Promise<void> => { mert.poz(YURU[1]); await mert.git([x, y], 260, Math.min(y, mert.y) - 80); mert.yere('dur', false); };
  /** Eşya kıyıdan kıyıya (ya da taşa) yatar; dünyaya geçer, kamerayla birlikte kayar. */
  const uclar = (a: Esya, y: 'tek' | 'sol' | 'sag'): Nokta => { const w = ESYA[a].boy, m = (TAS[0] + TAS[1]) / 2, [p, q] = dere ? DERE2 : DERE1, x = y === 'tek' ? (p + q - w) / 2 : y === 'sol' ? Math.max(m - 2 - w, p - 260) : m + 2; return [x, x + w]; };
  const yatir = async (a: Esya, y: 'tek' | 'sol' | 'sag', u: Ucan): Promise<void> => { const [w, h] = boy(a), [x] = uclar(a, y), [ex, ey] = dun(x + w / 2, YER - h / 2 + 8); await u.git(ex, ey, 1, 180); u.kaldir(); r[a].classList.remove('tutuldu', 'yerde'); dunya.append(r[a]); Object.assign(r[a].style, { left: x + 'px', top: YER - h + 8 + 'px', zIndex: '20', transform: '' }); r[a].dataset.dere = String(dere); efekt('birak'); efekt('gum', 1.3); await s.biter(r[a].animate([{ transform: 'translateY(-16px)' }, { transform: 'scale(1.02,.88)', offset: .6 }, { transform: 'none' }], { duration: 230 })); };
  const geri = async (a: Esya): Promise<void> => { const [w, h] = boy(a), d = ESYA[a]; r[a].getAnimations().forEach((q) => { if (!(q instanceof CSSAnimation)) q.cancel(); }); s.sahne.append(r[a]); Object.assign(r[a].style, { left: d.x - w / 2 + 'px', top: d.y - h / 2 + 'px', zIndex: '1100' }); r[a].classList.add('yerde'); await s.biter(r[a].animate([{ transform: 'translateY(420px) rotate(8deg)' }, { transform: 'translateY(-26px)', offset: .7 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' })); efekt('birak'); };
  async function dene(a: Esya, y: 'tek' | 'sol' | 'sag', u: Ucan): Promise<void> {
    mesgul = true; const [w, h] = boy(a), [p, q] = dere ? DERE2 : DERE1, sol = y === 'sag' ? TAS[1] : p, sag = y === 'sol' ? TAS[0] : q; await yatir(a, y, u); const [x0, x1] = uclar(a, y), yeter = x0 < sol - 8 && x1 > sag + 8, yumusak = a === 'ekmek' && w > sag - sol;
    const gidebilir = y !== 'sag' || tas; if (yeter && !yumusak) {
      konan.set(a, y); yanlis = 0;
      if (!gidebilir) { efekt('hop'); mert.yere('dur', false); mesgul = false; s.cagir(); await s.anlat(dereSozu(tas, true), true); return; }
      await gec(a, y); return;
    }
    // Yetmeyen kayar, ekmek çöker: Bulut suya düşer, başına balık konar.
    yanlis++; const bx = mert.x, by = mert.y; if (gidebilir) { if (y !== 'sag') await yuru(sol - 40, YER, .85); if (yumusak) { await hop(Math.max(x0 + 70, sol - 40), YER - h + 14); await yuru((sol + sag) / 2, YER - h + 14, 1.2); void s.biter(r[a].animate([{ transform: 'none' }, { transform: 'scale(.95,1.35) translateY(30px)' }], { duration: 300, fill: 'forwards' })); await mert.git([mert.x, YER + 20], 280); } else { mert.poz(YURU[1]); await mert.git([sol + 80, YER - h + 8], 200, YER - h - 60); } }
    efekt('kayma'); const dx = (sol + sag) / 2; void firlat(s, r[a], 0, 280, 460, -20, yumusak ? 8 : 20); if (gidebilir) { mert.poz('duser'); mert.sira(1); await mert.git([dx, 1195], 480, mert.y - 110, 1, 14); efekt('su'); mert.yere('islak', false); s.sonra(250, () => efekt('gul1')); } else { await s.bekle(420); efekt('su', 1.2); } r[a].style.zIndex = '0';
    const soz = s.anlat(yumusak ? (gidebilir ? 'kp-ekmek' : 'kp-ekmek2') : 'kp-kisa'); await Promise.all([soz, s.bekle(1300)]); void geri(a); if (gidebilir) { mert.poz(YURU[0]); efekt('hop'); mert.sira(50); await mert.git([Math.max(bx, y === 'sag' ? bx : sol - 190), by], 520, by - 150); mert.yere('dur'); }
    mesgul = false; s.cagir(); await s.anlat(dere ? dereSozu(tas, bas('sag')) : 'kp-1', true); if (yanlis < 2 || mesgul || tutucu.tutulan) return;
    const iyi = ESYALAR.filter((v) => !konan.has(v) && v !== 'ekmek'), g = dere ? (tas || bas('sol') ? (['cetvel', 'kalem', 'kutuk'] as Esya[]).find((v) => iyi.includes(v)) : (['tahta', 'kalem', 'kutuk'] as Esya[]).find((v) => iyi.includes(v))) : 'kalem'; if (!g) return; r[g].classList.add('ipucu'); s.sonra(2050, () => r[g].classList.remove('ipucu'));
    if (yanlis >= 3) { const b = kutu(r[g]), [hx, hy] = dun(dere ? (tas || bas('sol') ? 3690 : 3260) : 1000, YER); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(hx, hy)); }
  }
  const parcada = async (a: Esya, son: number): Promise<void> => { const [x0] = uclar(a, konan.get(a)!), h = boy(a)[1]; await yuru(Math.max(mert.x, x0 - 70)); await hop(Math.max(mert.x + 60, x0 + 60), YER - h + 14); await yuru(son, YER - h + 14); };
  /** Köprü tamamsa karşıya, yalnız sol parça varsa taşa kadar gider. */
  async function gec(a: Esya, y: 'tek' | 'sol' | 'sag'): Promise<void> {
    const m = (TAS[0] + TAS[1]) / 2, x1 = uclar(a, y)[1];
    if (y === 'sol') { await parcada(a, m - 40); tas = true; const b = [...konan].find(([v, k]) => k === 'sag' && r[v].dataset.dere === '1'); if (!b) { mert.yere('dur', false); mesgul = false; s.cagir(); await s.anlat('kp-tas', true); return; } a = b[0]; y = 'sag'; }
    if (y === 'sag') { const h = boy(a)[1], u1 = uclar(a, 'sag')[1]; await hop(m + 70, YER - h + 14); await yuru(Math.max(m + 80, u1 - 60), YER - h + 14); await hop(u1 + 110, YER); } else { await parcada(a, x1 - 60); await hop(x1 + 100, YER); }
    const [tx0, ty0] = dere ? [3420, YER - 230] : [1000, YER - 170], t = s.tikSahne(...dun(tx0, ty0), 170); efekt('yasasin', 1.1); void mert.zipla(90); const soz = s.anlat(dere ? (y === 'tek' ? 'kp-yetti' : 'kp-iki') : 'kp-oldu'); await s.bekle(1300); t.remove(); // Cümle sürerken yola çıkar: çocuk beklemez.
    if (!dere) { dere = 1; const kos = yuru(2760, YER, 1); await bak(KAM[1], 1, YER, 1200); await kos; mesgul = false; s.cagir(); await soz; if (!mesgul && !tutucu.tutulan) await s.anlat('kp-2', true); else s.soru = 'kp-2'; return; }
    await araba(soz);
  }
  async function araba(soz: Promise<void>): Promise<void> {
    for (const a of ESYALAR) if (!konan.has(a)) void s.biter(r[a].animate([{ transform: 'none' }, { transform: 'translateY(420px)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }));
    void s.biter(cimen.animate([{ transform: 'none' }, { transform: 'translateY(400px)' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' })); const kos = yuru(BX, YER, .95); await Promise.all([bak(ARABA.x - 980, 1.2, 1335, 1300), kos]); efekt('hop'); asama = 'dondurma'; [...TOPLAR.map((a) => top_[a]), kulah].forEach((e, i) => e.animate([{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 280, delay: i * 90 })); mesgul = false; s.cagir(); await soz; if (!kule.length && !mesgul) await s.anlat('kp-top', true); else if (kule.length < 3) s.soru = 'kp-top';
  }
  const sallan = (): void => { yigin.getAnimations().forEach((a) => a.cancel()); const g = kule.length * 1.3; yigin.animate([{ transform: `rotate(${-g}deg)` }, { transform: `rotate(${g}deg)` }], { duration: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); };
  /** (x, y): topun Bulut'un ayağına göre çıkış yeri. */
  async function kafaya(a: string, x: number, y: number): Promise<void> { kafada?.remove(); kafada = topKoy(a, mert.el, KAFA[0], KAFA[1], 30); s.sonra(520, () => { efekt('lap'); efekt('gul1'); }); void s.biter(kafada.animate([{ transform: `translate(${x - KAFA[0]}px,${y - KAFA[1]}px) rotate(20deg)` }, { transform: `translate(${(x - KAFA[0]) / 2}px,${Math.min(y - KAFA[1], 0) - 90}px) rotate(-170deg)`, offset: .5 }, { transform: 'rotate(-360deg) scale(1.15,.8)', offset: .85 }, { transform: 'rotate(-360deg)' }], { duration: 620, easing: 'ease-in' })); await s.anlat('kp-devril'); }
  async function topBirak(a: string, x: number, y: number, u: Ucan): Promise<void> {
    const [wx, wy] = gerial(x, y), dx = wx - mert.x, dy = wy - YER, uc = KULAH[1] - kule.length * ADIM; if (Math.abs(wx - KULAH[0]) < 105 && wy < KULAH[1] + 230 && wy > uc - 190) {
      mesgul = true; const [ex, ey] = dun(KULAH[0], uc - TH / 2 + 18); await u.git(ex, ey, 1, 130); u.kaldir(); kule.push(topKoy(a, yigin, 0, -kule.length * ADIM + 18, kule.length + 2)); efekt('lap', 1 + kule.length * .14); void s.biter(kule.at(-1)!.animate([{ transform: 'scale(1.25,.7)' }, { transform: 'scale(.93,1.1)', offset: .5 }, { transform: 'none' }], { duration: 300 })); sallan();
      if (kule.length > 3) { await s.bekle(420); kule.pop()!.remove(); efekt('kayma'); sallan(); await kafaya(a, KULAH[0] - mert.x, uc - YER); mesgul = false; await ye(); return; }
      mesgul = false; s.cagir(); if (kule.length === 3) await s.anlat('kp-kule', true); return;
    }
    if (Math.abs(dx) < 170 && dy < -300 && dy > -680 && !kafada) { u.kaldir(); mesgul = true; await kafaya(a, dx, dy); mesgul = false; s.cagir(); return; } void u.don();
  }
  /** Toplar birer birer Bulut'un ağzına uçar; sonuncusu külahıyla elinde kalır: hangi rengi seçtiyse o. */
  async function ye(): Promise<void> {
    if (mesgul || s.bitti) return; mesgul = true; s.bitti = true; mert.el.classList.remove('parlak'); const soz = s.anlat('kp-bitti'), son = kule[0].dataset.top!.slice(4);
    while (kule.length > 1) { const t = kule.pop()!, y0 = KULAH[1] - YER - kule.length * ADIM + 18, q = topKoy(t.dataset.top!, mert.el, AGIZ[0], AGIZ[1], 31), x0 = KULAH[0] - mert.x - AGIZ[0], dy = y0 - AGIZ[1]; t.remove(); sallan(); efekt('hop', 1.3); await s.biter(q.animate([{ transform: `translate(${x0}px,${dy}px)` }, { transform: `translate(${x0 / 2}px,${dy - 80}px) scale(.85) rotate(-60deg)`, offset: .5 }, { transform: 'scale(.35) rotate(-120deg)' }], { duration: 430, easing: 'ease-in' })); q.remove(); efekt('ham', 1.1 + kule.length * .1); await s.biter(mert.el.animate([{ scale: '1' }, { scale: '1.06 .93' }, { scale: '.97 1.04' }, { scale: '1' }], { duration: 300 })); await s.bekle(110); }
    kule.pop()!.remove(); kulah.style.visibility = 'hidden'; kafada?.remove(); efekt('hop'); mert.yere('ye-' + son); s.tikSahne(...dun(mert.x - 330, YER - 480), 200); efekt('yasasin'); void mert.zipla(100).then(() => mert.zipla(70)); s.tamamla(); await soz;
  }
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; if (asama === 'kopru') { s.sirayla(ESYALAR.filter((a) => !konan.has(a)).map((a) => r[a])); return; } mert.el.classList.toggle('parlak', kule.length > 2); s.sirayla(TOPLAR.map((a) => top_[a])); };
  (window as unknown as { __kp: () => unknown }).__kp = () => ({ mesgul, asama, dere, tas, konan: [...konan.keys()], kule: kule.length, esya: Object.fromEntries(ESYALAR.map((a) => [a, [ESYA[a].x, ESYA[a].y]])), yer: { tek: dun(dere ? 3400 : 1000, 800), sol: dun(3260, 800), sag: dun(3680, 800), kulah: dun(KULAH[0], KULAH[1] - 40), bulut: dun(mert.x, YER - 250), kafa: dun(mert.x, YER - 560) }, kap: TOPLAR.map((_, i) => dun(kap(i)[0], kap(i)[1] - 45)) });
  return async () => { ESYALAR.forEach((a, i) => belir(r[a], 260, i * 80)); mesgul = false; void mert.zipla(60); s.cagir(); await s.anlat('kp-1', true); };
}
export const kopru: Tanim = { ad: 'Dondurmaya Giden Yol', klasor: 'kopru', fon: 'dere-fon', W: 2720, H: 1530, kart: 0, ust: .9, kur };
