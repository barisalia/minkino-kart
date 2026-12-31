import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, Kisi, kitapNoktasi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';
import olcu from './olcu.json';

/** Sahnedeki parçayı kendisiyle taşır (kopya çıkmaz). Kısa dokunuş ayrı bir iştir: çevirmek, açıp bakmak. */
export interface Suru<T> {
  bul(x: number, y: number): T | null;
  kalk(q: T): void;
  tasi(q: T, dx: number, dy: number, x: number, y: number): void;
  birak(q: T, x: number, y: number): void;
  dokundu(q: T): void;
  bos(x: number, y: number): void;
}
export function surukle<T>(s: Sayfa, i: Suru<T>): () => T | null {
  let tut: T | null = null, no = -1, bas: Nokta = [0, 0], uzak = false; const { el } = s; s.surukle = true; const yer = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  el.addEventListener('pointerdown', (e) => {
    if (no !== -1 || !e.isPrimary || !s.basladi || s.bitti) return; s.el.querySelector('.el')?.remove(); const p = yer(e), q = i.bul(...p); if (q === null) { i.bos(...p); return; }
    if (!parmakYakala(e)) return; tut = q; no = e.pointerId; bas = p; uzak = false; efekt('al'); i.kalk(q);
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== no || tut === null) return; const [x, y] = yer(e), dx = x - bas[0], dy = y - bas[1]; uzak ||= Math.hypot(dx, dy) * s.oran > 14; if (uzak) i.tasi(tut, dx, dy, x, y); });
  const son = (e: PointerEvent): void => { if (e.pointerId !== no) return; const q = tut; no = -1; tut = null; s.sonIs = performance.now(); if (q === null) return; if (!uzak && e.type === 'pointerup') i.dokundu(q); else if (e.type === 'pointerup') i.birak(q, ...yer(e)); else i.birak(q, -9999, -9999); };
  birakmayiDinle(el, son); return () => tut;
}

/**
 * Kumdaki İzler: her cisim kuma tabanının biçimini basar. Dokununca öbür yüzü alta gelir; silindir dik durunca daire, yatınca dikdörtgen bırakır.
 * Topun düz yüzü yoktur, denize yuvarlanır; yengeç geri getirir. Son turda izler birleşip kumdan kedi olur.
 */
type Sekil = 'daire' | 'kare' | 'dikdortgen' | 'ucgen';
const YUZ: Record<string, [string, Sekil | null][]> = {
  kup: [['kup', 'kare']], koni: [['koni', 'daire']], top: [['top', null]], silindir: [['silindir-dik', 'daire'], ['silindir-yatik', 'dikdortgen']],
  tugla: [['tugla-yatik', 'dikdortgen'], ['tugla-dik', 'kare']], prizma: [['prizma-yatik', 'dikdortgen'], ['prizma-dik', 'ucgen']],
};
interface Iz { sekil: Sekil; x: number; y: number; w: number }
const iz = (sekil: Sekil, x: number, y: number, w: number): Iz => ({ sekil, x, y, w });
const TUR: { iz: Iz[]; blok: [string, number][] }[] = [
  { iz: [iz('daire', 990, 835, 340), iz('kare', 1470, 835, 320), iz('ucgen', 1950, 825, 360)], blok: [['prizma', 1], ['top', 0], ['kup', 0], ['koni', 0]] },
  { iz: [iz('kare', 980, 835, 310), iz('dikdortgen', 1470, 840, 460), iz('ucgen', 1970, 825, 360)], blok: [['silindir', 0], ['tugla', 0], ['top', 0], ['prizma', 0]] },
  { iz: [iz('ucgen', 1355, 665, 180), iz('ucgen', 1585, 665, 180), iz('daire', 1470, 835, 330), iz('dikdortgen', 1470, 1085, 430)], blok: [['prizma', 0], ['kup', 0], ['silindir', 1], ['tugla', 1]] },
];
const ORTA = 1470, SY = 1420, ZIP: Nokta = [500, 1290], DENIZ: Nokta = [1930, 480];
interface Blok { ad: string; yuz: number; x: number; el: HTMLDivElement; r: HTMLImageElement[]; g: HTMLImageElement; yok: boolean }

function kur(s: Sayfa): () => Promise<void> {
  const [hw, hh] = s.olcu('havlu'), HO = 1700 / hw; s.koy('havlu', ORTA - 850, SY + 45 - hh * HO, HO, 200);
  const zip = new Kisi(s, 'zipzip', ['bekler', 'gul', 'kum', 'sevinir'], 1), yengec = new Kisi(s, 'yengec', ['bekler', 'tasir'], 1); zip.poz('bekler'); zip.koy(...ZIP, 400); zip.golgeli(300); yengec.golgeli(300); zip.poz('gul').style.translate = '42px 0'; zip.poz('bekler'); yengec.poz('bekler');
  const kedi = document.createElement('div'); Object.assign(kedi.style, { left: ORTA + 'px', top: '1395px', width: '0', height: '0', zIndex: '320', visibility: 'hidden' }); s.sahne.append(kedi);
  const parca = (e: HTMLElement, ad: string): HTMLImageElement => { const [w, h] = s.olcu(ad), r = s.resim(ad, e); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h + 'px', opacity: '0' }); return r; };
  const kg = golgeKoy(s, ORTA - 50, 1390, 480, 300); kg.style.visibility = 'hidden'; const kd = parca(kedi, 'kedi'), kdm = parca(kedi, 'kedi-miyav'); for (const a of ['kum', 'hece/su', 'iz-daire', 'iz-kare', 'iz-dikdortgen', 'iz-ucgen']) s.resim(a);
  // Bütün cisimler baştan hazır durur; her turda dördü havluya gelir.
  const hepsi: Record<string, Blok> = {};
  for (const ad in YUZ) { const el = document.createElement('div'); Object.assign(el.style, { left: '0', top: SY + 'px', width: '0', height: '0', zIndex: '500', visibility: 'hidden' }); s.sahne.append(el); hepsi[ad] = { ad, yuz: 0, x: 0, el, yok: false, g: golgeKoy(s, 0, SY, 100, 205), r: YUZ[ad].map(([a]) => parca(el, a)) }; hepsi[ad].g.style.visibility = 'hidden'; }

  let n = 0, mesgul = true, yanlis = 0, oynadi = false, topDondu: Promise<void> = Promise.resolve(), secili: Blok | null = null, bloklar: Blok[] = [], izler: (Iz & { el: HTMLImageElement; tam: boolean })[] = [];
  const son = (): boolean => n === TUR.length - 1, taban = (b: Blok): Sekil | null => YUZ[b.ad][b.yuz][1];
  const yaz = (): void => { s.el.dataset.oyun = JSON.stringify({ n, mesgul, iz: izler.map(({ sekil, x, y, tam }) => ({ sekil, x, y, tam })), blok: bloklar.map((b) => ({ ad: b.ad, yuz: b.yuz, taban: taban(b), x: b.x, y: SY - s.olcu(YUZ[b.ad][b.yuz][0])[1] / 2, yok: b.yok })) }); };
  const serbest = (a: boolean): void => { mesgul = !a; yaz(); };
  const goster = (b: Blok): void => { b.r.forEach((r, i) => { r.style.opacity = i === b.yuz ? '1' : '0'; }); const en = s.olcu(YUZ[b.ad][b.yuz][0])[0] * (b.ad === 'top' ? .7 : 1.02); Object.assign(b.g.style, { width: en + 'px', height: en * .22 + 'px', left: b.x - en / 2 + 'px', top: SY - 6 - en * .11 + 'px' }); };
  /** Cismin gölgesi havluda bekler: cisim yerindeyken görünür, kalkınca küçülür, gidince kaybolur. */
  const golge = (b: Blok, o: number): void => { b.g.style.visibility = o ? 'visible' : 'hidden'; b.g.style.transform = `scale(${o})`; };
  const T = (x: number, y: number, o = 1): string => `translate(${x}px,${y}px) scale(${o})`;
  const oynat = (e: HTMLElement, kare: Keyframe[], ms: number, easing = 'ease-out'): Promise<void> => s.biter(e.animate(kare, { duration: ms, easing }));
  function puskur(x: number, y: number, en: number, z = 510): void {
    const [w, h] = s.olcu('kum'), o = en / w, e = s.koy('kum', x - en / 2, y - h * o * .8, o, z); e.style.transformOrigin = '50% 100%';
    void oynat(e, [{ transform: 'scale(.4,.2)', opacity: 1 }, { transform: 'scale(1.08)', opacity: 1, offset: .5 }, { transform: 'scale(1.2,.6)', opacity: 0 }], 430).then(() => e.remove());
  }
  async function don(b: Blok, ms = 360): Promise<void> {
    const m = new DOMMatrix(getComputedStyle(b.el).transform), kare: Keyframe[] = []; b.el.style.transform = ''; if (Math.hypot(m.e, m.f) < 4 && Math.abs(m.a - 1) < .02) return;
    for (let i = 0; i <= 14; i++) { const t = i / 14; kare.push({ transform: T(m.e * (1 - t), m.f * (1 - t) - 150 * 4 * t * (1 - t), m.a + (1 - m.a) * t) }); } await oynat(b.el, kare, ms, 'linear'); efekt('birak'); golge(b, 1); void oynat(b.el, [{ transform: 'scale(1.1,.88)' }, { transform: 'scale(.96,1.05)' }, { transform: 'none' }], 240);
  }

  /** Öbür yüzü alta gelir. Tek yüzü olanlar takla atıp yine aynı durur. */
  async function cevir(b: Blok): Promise<void> {
    b.el.style.transform = ''; golge(b, 1); secili = b; efekt('hop', 1.1); if (b.ad === 'top') { efekt('boing'); await oynat(b.el, [{ transform: 'none' }, { transform: 'translate(-46px,-90px) rotate(-90deg)' }, { transform: 'translateX(-60px) rotate(-150deg)' }, { transform: 'translate(-20px,-40px) rotate(-60deg)' }, { transform: 'none' }], 620); return; }
    const l = YUZ[b.ad].length; await oynat(b.el, [{ transform: 'none' }, { transform: `translateY(-90px) rotate(${l > 1 ? 45 : 180}deg) scale(.92)` }], 150);
    b.yuz = (b.yuz + 1) % l; goster(b); yaz(); await oynat(b.el, [{ transform: `translateY(-90px) rotate(${l > 1 ? -45 : 180}deg) scale(.92)` }, { transform: l > 1 ? 'none' : 'rotate(360deg)' }], 150, 'ease-in'); efekt('in'); void oynat(b.el, [{ transform: 'scale(1.12,.86)' }, { transform: 'scale(.95,1.06)' }, { transform: 'none' }], 240);
  }

  async function bas(b: Blok, z: (typeof izler)[number]): Promise<void> {
    serbest(false); secili = null; oynadi = true; const sek = taban(b), [w] = s.olcu(YUZ[b.ad][b.yuz][0]), [iw, ih] = s.olcu('iz-' + z.sekil), h = ih * z.w / iw, o = z.w * .9 / w, x = z.x - b.x, y = z.y + h * .42 - SY;
    golge(b, 0); b.el.style.zIndex = '900'; const once = getComputedStyle(b.el).transform; b.el.style.transform = T(x, y, o); await oynat(b.el, [{ transform: once === 'none' ? T(0, 0) : once }, { transform: T(x, y - 170, o) }], 190); await oynat(b.el, [{ transform: T(x, y - 170, o) }, { transform: T(x, y, o) }], 110, 'ease-in');
    efekt('gum', 1.25); puskur(z.x - z.w * .42, z.y + h * .5, 170); puskur(z.x + z.w * .42, z.y + h * .5, 170); await oynat(b.el, [{ transform: T(x, y, o) + ' scale(1.1,.86)' }, { transform: T(x, y, o) + ' scale(.96,1.05)' }, { transform: T(x, y, o) }], 220);
    if (sek === z.sekil) {
      z.tam = true; yanlis = 0; yaz(); z.el.style.opacity = '1'; const geri = don(b).then(() => { b.el.style.zIndex = '500'; }); z.el.animate([{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 320 }); if (son()) efekt('tik'); else s.tikSahne(z.x + z.w * .42, z.y - h * .42, 120);
      const bitti = izler.every((q) => q.tam); if (!bitti) { void s.anlat('kz-d-' + sek); await geri; serbest(true); s.cagir(); return; } await Promise.all([geri, s.anlat('kz-d-' + sek), s.bekle(500)]); await turBitti(); return;
    }
    // Kendi izini basar: iki biçim üst üste görünür, kum Zıpzıp'ın yüzüne sıçrar.
    yanlis++; const [kw, kh] = s.olcu('iz-' + sek), ko = z.w * (sek === 'dikdortgen' ? 1.2 : .95) / kw, k = s.koy('iz-' + sek, z.x - kw * ko / 2, z.y - kh * ko / 2, ko, 310); void oynat(k, [{ opacity: .8 }, { opacity: .8, offset: .82 }, { opacity: 0 }], 1900).then(() => k.remove());
    void don(b).then(() => { b.el.style.zIndex = '500'; }); const soz = s.anlat('kz-y-' + sek); efekt('tukur'); puskur(ZIP[0] + 30, ZIP[1] - 380, 330, 420); zip.yere('kum'); await s.bekle(850); efekt('tukur', 1.4); salla(zip.el, 6); await s.bekle(350); zip.poz('bekler'); serbest(true); s.cagir(); ipucu(z); await soz; if (!mesgul) s.soru = 'kz-' + (n + 1);
  }
  function ipucu(z: Iz): void {
    if (yanlis < 2) return; const b = bloklar.find((q) => !q.yok && taban(q) === z.sekil) ?? bloklar.find((q) => YUZ[q.ad].some(([, a]) => a === z.sekil)); if (!b) return; b.el.classList.add('ipucu'); s.sonra(2050, () => b.el.classList.remove('ipucu')); const don2 = taban(b) !== z.sekil; if (don2) s.sonra(1500, () => { if (!mesgul) void s.anlat('kz-cevir'); });
    if (yanlis >= 3) { const p = s.ekranda(b.x, SY - 110); void s.elGoster(don2 ? [p[0], p[1] + 50] : p, don2 ? p : s.ekranda(z.x, z.y)); }
  }
  /** Top iz bırakmaz: sekip denize yuvarlanır, yengeç başının üstünde geri getirir. */
  async function topGitti(b: Blok): Promise<void> {
    b.yok = true; secili = null; oynadi = true; golge(b, 0); yaz(); const m = new DOMMatrix(getComputedStyle(b.el).transform), x0 = m.e, y0 = m.f, x1 = DENIZ[0] - b.x, y1 = DENIZ[1] - SY, kare: Keyframe[] = []; b.el.style.transform = T(x1, y1, .6); b.el.style.zIndex = '900';
    // topun ortasında dönmesi için çizimin kendisi döner
    const r = b.r[0]; r.style.transformOrigin = '50% 50%'; r.animate([{ rotate: '0deg' }, { rotate: '1080deg' }], { duration: 1050, easing: 'ease-in' }); for (let i = 0; i <= 20; i++) { const t = i / 20, zip2 = Math.abs(Math.sin(t * Math.PI * 3)) * 120 * (1 - t); kare.push({ transform: T(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - zip2, 1 - .4 * t) }); }
    efekt('boing'); s.sonra(330, () => efekt('boing', 1.2)); s.sonra(660, () => efekt('boing', 1.4)); void s.anlat('kz-top'); zip.poz('gul'); s.sonra(400, () => efekt('gul1')); await oynat(b.el, kare, 1050, 'ease-in');
    const [w, sh] = s.olcu('hece/su'), e = s.koy('hece/su', DENIZ[0] - w / 2, DENIZ[1] - sh * .8, 1, 905); efekt('su'); b.el.style.visibility = 'hidden'; void oynat(e, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .6 }, { transform: 'scale(1.15)', opacity: 0 }], 460).then(() => e.remove()); await s.bekle(420); zip.poz('bekler');
    yengec.koy(DENIZ[0], DENIZ[1] + 60, 910); yengec.poz('tasir'); const yh = s.olcu('yengec-tasir')[1], git = async (x: number, y: number, ms: number): Promise<void> => { const sal = yengec.poz(yengec.simdi).animate([{ rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '-7deg' }], { duration: 230, iterations: Infinity }); await yengec.git([x, y], ms); sal.cancel(); };
    b.el.style.visibility = 'visible'; b.el.style.transform = ''; efekt('kos', 1.5); const tasi = b.el.animate([{ transform: T(yengec.x - b.x, yengec.y - SY - yh * .84) }, { transform: T(0, 30 - yh * .84) }], { duration: 950, fill: 'forwards' }); await git(b.x, SY + 30, 950); tasi.cancel();
    void oynat(b.el, [{ transform: T(0, 30 - yh * .84) }, { transform: 'none' }], 160, 'ease-in').then(() => { efekt('boing', 1.3); r.animate([{ scale: '1.12 .85' }, { scale: '.95 1.06' }, { scale: '1' }], { duration: 260 }); b.el.style.zIndex = '500'; golge(b, 1); b.yok = false; yaz(); });
    yengec.poz('bekler'); await s.bekle(170); void (async () => { await git(b.x + 200, SY + 55, 280); await s.bekle(500); efekt('kos', 1.6); await git(2900, SY - 20, 900); yengec.gizle(); })();
  }

  async function turBitti(): Promise<void> {
    efekt('yasasin'); if (son()) { await kediOl(); return; }
    void zip.zipla(110, 'sevinir'); await Promise.all([s.bekle(900), topDondu]); zip.poz('gul'); s.sahne.querySelectorAll(':scope > img[src$="/tik.webp"]').forEach((q) => q.remove()); efekt('hisir');
    await Promise.all([...izler.map((z) => oynat(z.el, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.1,.1)', opacity: 0 }], 300).then(() => z.el.remove())), ...bloklar.map(async (b, i) => { await s.bekle(i * 50); golge(b, 0); await oynat(b.el, [{ scale: '1' }, { scale: '0' }], 200, 'ease-in'); b.el.style.visibility = 'hidden'; })]);
    n++; await kurul(); serbest(true); s.cagir(); await s.anlat('kz-' + (n + 1), true);
  }
  /** İzler kumdan kediye dönüşür; kedi göz kırpar, miyavlar. */
  async function kediOl(): Promise<void> {
    s.bitti = true; void s.anlat('kz-bitti'); bloklar.forEach((b, i) => s.sonra(i * 40, () => { golge(b, 0); void oynat(b.el, [{ scale: '1' }, { scale: '0' }], 170, 'ease-in').then(() => { b.el.style.visibility = 'hidden'; }); })); await s.bekle(150); puskur(ORTA - 240, 1390, 400); puskur(ORTA + 240, 1390, 400); puskur(ORTA, 1100, 520); efekt('pof'); await s.bekle(170); izler.forEach((z) => { z.el.style.opacity = '0'; }); kedi.style.visibility = 'visible'; kg.style.visibility = 'visible'; kd.style.opacity = '1'; belir(kedi, 380); zip.yere('kum', false); await s.bekle(620);
    kd.style.opacity = '0'; kdm.style.opacity = '1'; efekt('miyav'); void oynat(kedi, [{ transform: 'none' }, { transform: 'scale(1.06,.95)' }, { transform: 'scale(.97,1.05)' }, { transform: 'none' }], 420); await s.bekle(500); efekt('gul2'); await zip.zipla(130, 'sevinir'); s.tamamla(); kd.style.opacity = '1'; kdm.style.opacity = '0'; await zip.zipla(90, 'sevinir');
  }
  /** Zıpzıp zıplar, her zıplayışta kumda bir iz belirir; sonra cisimler havluya gelir. */
  async function kurul(): Promise<void> {
    izler = TUR[n].iz.map((z) => { const [w, h] = s.olcu('iz-' + z.sekil), o = z.w / w, el = s.koy('iz-' + z.sekil, z.x - z.w / 2, z.y - h * o / 2, o, 300); el.style.opacity = '0'; return { ...z, el, tam: false }; });
    bloklar = TUR[n].blok.map(([ad, yuz], i, l) => { const b = hepsi[ad]; b.yuz = yuz; b.yok = false; b.x = ORTA + (i - (l.length - 1) / 2) * 390; Object.assign(b.el.style, { left: b.x + 'px', visibility: 'hidden', transform: '' }); goster(b); return b; }); yaz();
    for (const z of izler) { zip.poz('gul'); void zip.zipla(70, 'gul'); await s.bekle(190); efekt('gum', 1.4); z.el.style.opacity = son() ? '.42' : '1'; belir(z.el, 220); puskur(z.x, z.y + 90, 220); await s.bekle(110); } s.sonra(420, () => { if (zip.simdi === 'gul') zip.poz('bekler'); });
    bloklar.forEach((b, i) => s.sonra(i * 90, () => { b.el.style.visibility = 'visible'; golge(b, 1); belir(b.el, 280); efekt('birak', 1 + i * .08); })); await s.bekle(420);
  }

  const birak = (b: Blok, x: number, y: number): void => {
    if (b.ad === 'top') { if (y > SY - 260) void don(b); else topDondu = topGitti(b); return; }
    const z = izler.filter((q) => !q.tam).map((q) => ({ q, u: Math.hypot(x - q.x, y - q.y) })).filter(({ q, u }) => u < q.w * .5 + 110).sort((a, c) => a.u - c.u)[0]; if (z && !mesgul) void bas(b, z.q); else void don(b).then(() => { b.el.style.zIndex = '500'; });
  };
  const tutulan = surukle<Blok>(s, {
    bul: (x, y) => { if (mesgul) return null; const b = bloklar.filter((q) => !q.yok).sort((a, c) => Math.abs(x - a.x) - Math.abs(x - c.x))[0]; return b && Math.abs(x - b.x) < 180 && y > SY - s.olcu(YUZ[b.ad][b.yuz][0])[1] - 45 ? b : null; },
    kalk: (b) => { b.el.style.zIndex = '950'; b.el.classList.remove('sira', 'ipucu'); b.el.style.transform = T(0, -22, 1.06); golge(b, .85); },
    tasi: (b, dx, dy) => { b.el.style.transform = T(dx, dy - 40, 1.06); golge(b, Math.hypot(dx, dy) > 90 ? 0 : .8); },
    birak: (b, x, y) => birak(b, x, y - 60), dokundu: (b) => { b.el.style.zIndex = '500'; void cevir(b); },
    bos: (x, y) => {
      if (mesgul) return; const z = izler.find((q) => !q.tam && Math.hypot(x - q.x, y - q.y) < q.w * .6); if (z) { if (secili && !secili.yok) birak(secili, z.x, z.y); else { salla(z.el, 5); efekt('hisir'); void s.anlat('kz-a-' + z.sekil); } return; }
      if (Math.abs(x - ZIP[0]) < 190 && y > ZIP[1] - 640 && y < ZIP[1]) { efekt('hop'); void zip.zipla(60); void s.anlat('kz-' + (n + 1), true); return; } if (y > 600) { efekt('hisir', 1.3); puskur(x, y, 150); } else efekt('su', 1.3); s.cagir();
    },
  });
  s.cagir = () => { if (!mesgul && !tutulan()) s.sirayla(bloklar.filter((b) => !b.yok).map((b) => b.el)); };
  return async () => { yaz(); const soz = s.anlat('kz-basla'); await kurul(); serbest(true); s.cagir(); await soz; if (!oynadi && !n) await s.anlat('kz-1', true); else if (!n) s.soru = 'kz-1'; };
}
export const kumiz: Tanim = { ad: 'Kumdaki İzler', klasor: 'kumiz', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur: (s) => ('kumiz' in olcu ? kur(s) : () => {}) };
