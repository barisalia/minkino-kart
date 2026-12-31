import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, golgeKoy, kareler, Kisi, kitapNoktasi, type Sayfa, type Tanim } from './sahne';

/**
 * Üfle! (3 yaş): parmak nereye basarsa pervane oraya döner, rüzgâr oraya eser. Tüy, balon, şapka uçar; kaya ile fil yerinden kıpırdamaz.
 * Hepsi denenince tüy geri gelir; çocuk onu filin hortumuna üfler, fil öyle bir hapşırır ki kaya bile uçar.
 */
type Sey = 'sapka' | 'balon' | 'tuy' | 'kaya' | 'fil';
/** Vantilatörün mili sahnede; kafanın mili çiziminde (KM, 180), motorun ortasındadır. */
const MIL: [number, number] = [1360, 1250], KAFA = .9, KM = 78;
/** Rüzgârın değdiği yer ve yarıçapı; kaç saniye üflenince ne olur. */
const HEDEF: Record<Sey, [number, number, number, number]> = { sapka: [560, 900, 330, .8], balon: [960, 700, 260, .7], fil: [1360, 700, 290, 1.3], tuy: [1800, 940, 240, .5], kaya: [2120, 1130, 330, 1.4] };
const SEYLER = Object.keys(HEDEF) as Sey[];

function kur(s: Sayfa): () => Promise<void> {
  const oldu = new Set<Sey>(), sure: Record<Sey, number> = { sapka: 0, balon: 0, fil: 0, tuy: 0, kaya: 0 }; let mesgul = true, tutan = -1, parmak: [number, number] = [1360, 700], hedef: Sey | null = null, sonTuy = false, tx = 0, ty = 0;
  const fil = new Kisi(s, 'fil', ['dur', 'kulak', 'gidik', 'hapsu', 'guler'], .72).golgeli(560, 0, 4, .16); fil.poz('dur'); fil.koy(1360, 1010, 200);
  const kino = new Kisi(s, 'kino', ['sapkali', 'ruzgar', 'guler'], .78).golgeli(270); kino.poz('sapkali'); kino.koy(560, 1330, 400);
  const orta = (ad: string, x: number, alt: number, olc: number, z: number): HTMLImageElement => { const [w, h] = s.olcu(ad); return s.koy(ad, x - w * olc / 2, alt - h * olc, olc, z); };
  golgeKoy(s, 960, 1104, 300, 299, .2); orta('kutuk', 960, 1112, .8, 300); const balon = orta('balon', 960, 1056, .95, 301); balon.style.transformOrigin = '50% 100%';
  golgeKoy(s, 1800, 1104, 300, 299, .2); orta('kutuk', 1800, 1112, .8, 300); const TW = s.olcu('gidik/tuy')[0] * .6, TH = s.olcu('gidik/tuy')[1] * .6, tuy = s.koy('gidik/tuy', 1800 - TW / 2, 1066 - TH, .6, 320);
  const kayaG = golgeKoy(s, 2120, 1330, 520, 399, .18), kaya = document.createElement('div'); kaya.className = 'dunya'; Object.assign(kaya.style, { left: '2120px', top: '1335px', width: '0', height: '0', zIndex: '410', transformOrigin: '0 0' }); s.sahne.append(kaya);
  const ic = (ad: string, alt: number, olc: number): HTMLImageElement => { const r = s.resim(ad, kaya), [w, h] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: -w * olc / 2 + 'px', top: alt - h * olc + 'px', width: w * olc + 'px', height: h * olc + 'px' }); return r; };
  ic('kaya', 0, .86); const kayaUst = -s.olcu('kaya')[1] * .86 + 16, salyangoz = ic('salyangoz', kayaUst, .82); salyangoz.style.transformOrigin = '50% 96%'; salyangoz.style.transition = 'scale .16s,rotate .16s';
  /** Salyangoz kayaya yapışıktır: rüzgârda bayrak gibi yatar, kaya uçunca keyfi yerine gelir. */
  const salPoz = (p: 'dur' | 'tutunur' | 'ucar'): void => { Object.assign(salyangoz.style, p === 'tutunur' ? { scale: '1.22 .74', rotate: '7deg' } : p === 'ucar' ? { scale: '.96 1.1', rotate: '-8deg' } : { scale: '', rotate: '' }); };
  const sapka = s.koy('sapka', 0, 0, .78, 900); sapka.style.opacity = '0'; const [sw, sh] = s.olcu('sapka').map((n) => n * .78);
  golgeKoy(s, MIL[0], 1446, 330, 499, .2); const [aw] = s.olcu('pervane-ayak'); s.koy('pervane-ayak', MIL[0] - aw / 2 * KAFA, MIL[1] - 40 * KAFA, KAFA, 500);
  const kafa = document.createElement('div'); kafa.className = 'dunya'; Object.assign(kafa.style, { left: MIL[0] + 'px', top: MIL[1] + 'px', width: '0', height: '0', zIndex: '501', transformOrigin: '0 0' }); s.sahne.append(kafa);
  const [kw, kh] = s.olcu('pervane-kafa'); Object.assign(s.resim('pervane-kafa', kafa).style, { position: 'absolute', maxWidth: 'none', left: -KM * KAFA + 'px', top: -kh / 2 * KAFA + 'px', width: kw * KAFA + 'px', height: kh * KAFA + 'px' });
  // Kanatlar yuvarlak bir çizimdir: döner, sonra kafesin ağzı kadar yassıltılır.
  const agiz = document.createElement('div'), CAP = 300 * KAFA; Object.assign(agiz.style, { position: 'absolute', left: (199.4 - KM) * KAFA - CAP / 2 + 'px', top: -CAP / 2 + 'px', width: CAP + 'px', height: CAP + 'px', transform: 'scaleX(.397)' }); kafa.append(agiz);
  const kanat = s.resim('pervane-kanat', agiz); Object.assign(kanat.style, { width: '100%', height: '100%', maxWidth: 'none' }); let donme: Animation | null = null;
  /** Üflerken döner, bırakınca yavaşlayıp ilk durduğu yerde durur. */
  const dondur = (ac: boolean): void => { const aci = donme ? Number(donme.currentTime) / 420 * 360 % 360 : 0; donme?.cancel(); donme = ac ? kanat.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 420, iterations: Infinity }) : null; if (!ac) kanat.animate([{ rotate: aci + 'deg' }, { rotate: '720deg' }], { duration: 1500, easing: 'cubic-bezier(.2,.4,.3,1)' }); };
  const don = (x: number, y: number): number => { const a = Math.atan2(y - MIL[1], x - MIL[0]) * 180 / Math.PI, sol = x < MIL[0]; kafa.style.transform = `rotate(${a}deg)${sol ? ' scaleY(-1)' : ''}`; return a; }; don(1500, 1000);
  const [rw, rh] = s.olcu('ruzgar');
  /** Kafesin ağzından parmağa doğru akan bir rüzgâr çizgisi. */
  const es = (): void => { const a = Math.atan2(parmak[1] - MIL[1], parmak[0] - MIL[0]), u = Math.max(260, Math.hypot(parmak[0] - MIL[0], parmak[1] - MIL[1])), yan = (Math.random() - .5) * 170, r = s.koy('ruzgar', MIL[0] - rw * .3, MIL[1] - rh * .3, .6, 600), d = a * 180 / Math.PI, ters = Math.cos(a) < 0 ? ' scaleY(-1)' : ''; const p = (q: number): string => `translate(${Math.cos(a) * q - Math.sin(a) * yan}px,${Math.sin(a) * q + Math.cos(a) * yan}px) rotate(${d}deg)${ters}`; void s.biter(r.animate([{ transform: p(190), opacity: 0 }, { transform: p(190 + u * .3), opacity: 1, offset: .3 }, { transform: p(u + 60), opacity: 0 }], { duration: 420 + u * .25, fill: 'both' })).then(() => r.remove()); };

  // ── üflenen şey ne yapar ──
  const titre = (e: HTMLElement, aci: number, ms = 170): void => { if (!e.getAnimations().some((a) => a.id === 'esinti')) e.animate([{ transform: 'none' }, { transform: `rotate(${aci}deg)` }, { transform: 'none' }], { duration: ms, id: 'esinti' }); };
  const rahat = (): void => { if (oldu.has('sapka')) { if (kino.simdi === 'ruzgar') kino.poz('guler'); } if (fil.simdi === 'kulak') fil.poz('dur'); salPoz('dur'); };
  async function ol(k: Sey): Promise<void> {
    oldu.add(k); const z = s.anlat('uf-' + k);
    if (k === 'sapka') {
      kino.poz('ruzgar'); efekt('hop'); sapka.style.opacity = '1'; const y0 = 1330 - s.olcu('kino-sapkali')[1] * .78 + sh * .5;
      // Şapka döne döne uçar, filin başına konar.
      await kareler(s, 1300, (t) => { const x = 560 + (1360 - 560) * t, y = y0 + (400 - y0) * t - 320 * 4 * t * (1 - t) * .5; Object.assign(sapka.style, { left: x - sw / 2 + 'px', top: y - sh / 2 + 'px', rotate: 720 * t + 'deg' }); }); efekt('in'); kino.poz('guler');
    } else if (k === 'balon') { efekt('kayma'); await kareler(s, 1500, (t) => { balon.style.transform = `translate(${Math.sin(t * 9) * 60 - 160 * t}px,${-1300 * t * t}px) rotate(${Math.sin(t * 9) * 9}deg)`; }); balon.style.visibility = 'hidden'; }
    else if (k === 'tuy') { efekt('hisir'); await kareler(s, 1500, (t) => { tuy.style.transform = `translate(${Math.sin(t * 8) * 130 + 160 * t}px,${-1200 * t}px) rotate(${Math.sin(t * 8) * 34}deg)`; }); tuy.style.visibility = 'hidden'; }
    await z; if (oldu.size === SEYLER.length && !sonTuy) await tuyGelsin(); else if (!mesgul) { s.cagir(); void s.anlat('uf-1', true); }
  }
  async function tuyGelsin(): Promise<void> {
    mesgul = true; hedef = null; tx = 1880; ty = 560; Object.assign(tuy.style, { visibility: 'visible', transform: '', zIndex: '700' }); const z = s.anlat('uf-son', true);
    await kareler(s, 1700, (t) => tuyKoy(tx + Math.sin(t * 7) * 90 * (1 - t), -200 + (ty + 200) * t, Math.sin(t * 7) * 26)); sonTuy = true; mesgul = false; s.cagir(); await z; if (sonTuy && tx > 1840 && tutan < 0) void s.elGoster(s.ekranda(2200, 560), s.ekranda(tx, ty));
  }
  const tuyKoy = (x: number, y: number, a: number): void => { Object.assign(tuy.style, { left: x - TW / 2 + 'px', top: y - TH / 2 + 'px', transform: `rotate(${a}deg)` }); };
  /** Hortumun ucu. */
  const UC: [number, number] = [1425, 800];
  async function hapsir(): Promise<void> {
    sonTuy = false; s.bitti = true; birak(); const [x0, y0] = [tx, ty]; await kareler(s, 260, (t) => tuyKoy(x0 + (UC[0] - x0) * t, y0 + (UC[1] - y0) * t, 0)); fil.yere('gidik', false); fil.el.animate([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], { duration: 130, iterations: 10 });
    const z = s.anlat('uf-hapsu'); await s.bekle(1250); fil.yere('hapsu', false); efekt('fil'); efekt('ruzgar', 1.2); kino.poz('ruzgar'); salPoz('ucar'); s.sars([[0, -10], [0, 8]], 260);
    kayaG.animate([{ opacity: .2 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }); // Şapka tam Kino'nun başındaki yerine döner.
    const sx = parseFloat(sapka.style.left), sy = parseFloat(sapka.style.top), sx1 = 560 - sw / 2, sy1 = 1330 - s.olcu('kino-sapkali')[1] * .78 + 66 - sh / 2;
    await kareler(s, 1300, (t) => { kaya.style.transform = `translate(${1100 * t}px,${-760 * 4 * t * (1 - t) * .55 - 200 * t}px) rotate(${40 * t}deg)`; tuyKoy(UC[0] + 900 * t, UC[1] - 1150 * t, 600 * t); Object.assign(sapka.style, { left: sx + (sx1 - sx) * t + 'px', top: sy + (sy1 - sy) * t - 260 * Math.sin(t * Math.PI) + 'px', rotate: -720 * t + 'deg' }); });
    sapka.style.opacity = '0'; kino.poz('sapkali'); efekt('in'); void kino.zipla(40); fil.yere('guler', false); await z; efekt('yasasin', 1.1); const b = s.anlat('uf-bitti'); void kino.zipla(70); await s.bekle(1500); s.tamamla(); await b;
  }
  // ── parmak basılı kaldıkça rüzgâr eser ──
  const ustunde = (x: number, y: number): Sey | null => { let en: Sey | null = null, az = 1; for (const k of SEYLER) { const [a, b, r] = HEDEF[k], d = Math.hypot(x - a, y - b) / r; if (d < az) { az = d; en = k; } } return en; };
  let say = 0;
  s.her(50, () => {
    if (tutan < 0 || mesgul) return; s.sonIs = performance.now(); if (say++ % 3 === 0) es(); if (say % 22 === 1) efekt('ruzgar', .8);
    if (sonTuy) { const a = Math.atan2(parmak[1] - MIL[1], parmak[0] - MIL[0]), b = Math.atan2(ty - MIL[1], tx - MIL[0]), yakin = Math.hypot(parmak[0] - tx, parmak[1] - ty) < 420 || Math.abs(a - b) < .3; if (yakin) { tx -= 16; ty += (UC[1] - 60 - ty) * .05; } tuyKoy(tx, ty + Math.sin(say * .3) * 14, Math.sin(say * .4) * 20); if (tx < UC[0] + 60) void hapsir(); return; }
    if (hedef !== ustunde(...parmak)) { hedef = ustunde(...parmak); rahat(); } if (!hedef) return; const k = hedef, aci = parmak[0] < MIL[0] ? -5 : 5;
    if (k === 'sapka') { if (oldu.has(k)) kino.poz('ruzgar'); titre(kino.el, aci); } else if (k === 'balon' && !oldu.has(k)) titre(balon, aci * 5, 260); else if (k === 'tuy' && !oldu.has(k)) titre(tuy, aci * 4, 200); else if (k === 'fil') fil.poz('kulak'); else if (k === 'kaya') { salPoz('tutunur'); titre(salyangoz, 5, 120); }
    sure[k] += .05; if (!oldu.has(k) && sure[k] >= HEDEF[k][3]) void ol(k);
  });
  const birak = (): void => { if (tutan < 0) return; tutan = -1; hedef = null; dondur(false); if (!s.bitti) rahat(); };
  const nokta = (e: PointerEvent): [number, number] => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  const cevir = (e: PointerEvent): void => { parmak = nokta(e); if (parmak[1] > MIL[1] - 20) parmak[1] = MIL[1] - 20; don(...parmak); };
  s.el.addEventListener('pointerdown', (e) => { if (!e.isPrimary || !s.basladi || s.bitti || tutan >= 0 || !s.pencere.contains(e.target as Node)) return; if (!parmakYakala(e)) return; tutan = e.pointerId; say = 0; efekt('ruzgar', 1, .5); s.el.querySelector('.el')?.remove(); dondur(true); cevir(e); });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId === tutan) cevir(e); });
  birakmayiDinle(s.el, (e) => { if (e.pointerId === tutan) birak(); });
  const govde: Record<Sey, () => HTMLElement> = { sapka: () => kino.poz(kino.simdi), balon: () => balon, tuy: () => tuy, kaya: () => kaya, fil: () => fil.poz(fil.simdi) };
  s.cagir = () => { if (!mesgul && tutan < 0) s.sirayla(sonTuy ? [tuy] : SEYLER.filter((k) => !oldu.has(k)).map((k) => govde[k]())); };
  s.elYolu = () => { if (mesgul || tutan >= 0) return null; if (sonTuy) return [[2200, 560], [tx, ty]]; const k = (['balon', 'sapka', 'tuy', 'fil', 'kaya'] as Sey[]).find((a) => !oldu.has(a)); return k ? [[MIL[0], MIL[1]], [HEDEF[k][0], HEDEF[k][1]]] : null; };
  return async () => { mesgul = false; await s.giris('uf-basla', 'uf-1'); };
}
export const ufle: Tanim = { ad: 'Üfle!', klasor: 'ufle', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, bitisUst: true, kur };
