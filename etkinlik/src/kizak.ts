import { efekt } from './ses';
import { belir, golgeKoy, Kisi, salla, Tutucu, uzaklik, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Zıpzıp'ın Kızağı: yolun boşluklarına zemin konur, sonra Zıpzıp tepeden bırakılır. Buz yavaşlatmaz, tahta biraz,
 * halı hemen durdurur. Kızağın nerede duracağı her karede hızdan ve zeminden hesaplanır; sonuç hiç önceden yazılmaz.
 */
export type Zemin = 'buz' | 'tahta' | 'hali'; export type Yol = (Zemin | 'kar' | 'cukur' | 'bos')[];
const SECENEK: Zemin[] = ['buz', 'tahta', 'hali'];
/** Bir karelik yolun tepeden gelen hızdan (100) götürdüğü pay. */
const BEDEL: Record<string, number> = { buz: 3, kar: 18, tahta: 34, hali: 130, cukur: 0, bos: 0 };
/** Yer çizgisi, düzlüğün başı, bir karenin eni, kızağın bekleyeceği yer, samanlığa değdiği yer. */
const Y0 = 1090, X0 = 975, T = 250, BAS = 400, TEPE = 763, SAMAN = X0 + 4 * T + 10;
/** Rampaya tırmanış hızdan bu kadar yer: çukuru yalnız buzdan hızla gelen kızak aşar, tahtada yavaşlayan içine düşer. */
const YOKUS = 25, RAMPA = 75, RH = 60, ACI = 40 * Math.PI / 180, YER = 6800, HIZ = 110;
/** Tepenin üst çizgisi: [x, y] (çizimden ölçülür). */
const PROFIL: [number, number][] = [[-60, 763], [256, 763], [324, 763], [359, 766], [393, 772], [427, 784], [460, 800], [495, 824], [529, 853], [563, 890], [597, 928], [632, 961], [666, 988], [700, 1010], [734, 1026], [769, 1040], [802, 1050], [837, 1059], [871, 1065], [905, 1069], [939, 1072], [989, 1090], [4000, 1090]];
const yuzey = (x: number): number => { const i = Math.max(1, PROFIL.findIndex((p) => p[0] >= x)), [a, b] = PROFIL[i - 1], [c, d] = PROFIL[i]; return b + (d - b) * Math.max(0, Math.min(1, (x - a) / (c - a))); };

export interface Kare { t: number; x: number; y: number; aci: number; yer: number }
/** Tepeden bırakılan kızağın bütün yolu. Enerji = hızın karesi; zemin gittikçe enerjiyi yer, çukur hız ister. */
export function kaydir(yol: Yol): { kare: Kare[]; son: 'durdu' | 'cukur' | 'saman'; x: number } {
  const dt = 1 / 120, kare: Kare[] = []; let t = 0, x = BAS, y = yuzey(BAS), E = 2.5, vx = 0, vy = 0, havada = false;
  for (let k = 0; k < 2400; k++) {
    t += dt; const yer = x < X0 ? -1 : Math.floor((x - X0) / T);
    if (havada) {
      vy += YER * dt; x += vx * dt; y += vy * dt; const kenar = X0 + (yol.indexOf('cukur') + 1) * T; kare.push({ t, x, y, aci: Math.atan2(vy, vx) * .7, yer });
      if (y >= Y0 && x >= kenar - 18) { havada = false; x = Math.max(x, kenar + 1); y = Y0; E = Math.max(0, E - 10); } else if (y > Y0 + 20) { return { kare, son: 'cukur', x }; }
      continue;
    }
    const v = HIZ * Math.sqrt(Math.max(E, 0)), egim = Math.atan2(yuzey(x + 14) - yuzey(x - 14), 28), dx = v * Math.cos(egim) * dt, x1 = x + dx;
    if (yer < 0) { E = Math.max(2.5, 100 * (yuzey(x1) - TEPE) / (Y0 - TEPE) + 2.5 * (1 - (yuzey(x1) - TEPE) / (Y0 - TEPE))); x = x1; y = yuzey(x); kare.push({ t, x, y, aci: egim, yer }); continue; }
    if (yol[yer] === 'cukur') { const u = x1 - X0 - yer * T; x = x1; if (u >= RAMPA) { havada = true; E = Math.max(0, E - YOKUS); const v = HIZ * Math.sqrt(E); y = Y0 - RH; vx = v * Math.cos(ACI); vy = -v * Math.sin(ACI); } else y = Y0 - RH * (u / RAMPA) ** 1.3; kare.push({ t, x, y, aci: -ACI * Math.min(1, u / RAMPA * 1.4), yer }); continue; }
    E -= BEDEL[yol[yer] ?? 'kar'] * dx / T; x = x1; y = Y0; kare.push({ t, x, y, aci: 0, yer });
    if (x >= SAMAN) return { kare, son: 'saman', x }; if (E <= .15) return { kare, son: 'durdu', x };
  }
  return { kare, son: 'durdu', x };
}
/** Yolun dört karesi; boşlara konacak doğru zemin ve Duru'nun kızağın duracağı yere uzaklığı. */
export const TUR: { yol: Yol; dogru: Zemin[]; ara: number }[] = [
  { yol: ['bos', 'kar', 'kar', 'kar'], dogru: ['hali'], ara: 385 },
  { yol: ['bos', 'cukur', 'bos', 'kar'], dogru: ['buz', 'hali'], ara: 300 },
  { yol: ['bos', 'kar', 'bos', 'kar'], dogru: ['tahta', 'tahta'], ara: -345 },
];
export const doldur = (yol: Yol, l: (Zemin | null)[]): Yol => { let i = 0; return yol.map((z) => (z === 'bos' ? l[i++] ?? 'bos' : z)); };
export const PAY = 110;
const SES: Record<string, [string, number]> = { buz: ['kayma', 1.7], tahta: ['ip', .7], hali: ['hisir', .8], kar: ['kayma', 1], cukur: ['hop', 1] };
const TEPSI = 1320, TOLC = 1.45, tepsiX = (i: number): number => 1360 + (i - 1) * 490;

function kur(s: Sayfa): () => Promise<void> {
  // Tepe karın üstünde durur; eteği yolun başına iner.
  const [ew, eh] = s.olcu('tepe'), SX = 2215, SY = Y0 - 46, SO = 1.1; Object.assign(golgeKoy(s, X0 - ew / 2, Y0 + 14, ew * 1.03, 11).style, { height: '64px', top: Y0 - 16 + 'px' }); ([[800, 1030, 1.15], [1225, 1036, .95]] as const).forEach(([x, y, o]) => { const [cw, ch] = s.olcu('kayak/cam'); golgeKoy(s, x, y - 8, 190 * o, 8); s.koy('kayak/cam', x - cw * o / 2, y - ch * o, o, 9); }); s.koy('tepe', X0 - ew, Y0 + 18 - eh, 1, 12);
  { const [bw, bh] = s.olcu('kayak/bulutcuk'), b = s.koy('kayak/bulutcuk', 1330 - bw * .7, 335 - bh * .7, 1.4, 2); b.animate([{ transform: 'none' }, { transform: 'translateX(70px)' }, { transform: 'none' }], { duration: 16000, iterations: Infinity, easing: 'ease-in-out' }); }
  const [aw, ah] = s.olcu('saman'), saman = s.koy('saman', SX - aw * SO / 2, SY - ah * SO, SO, 28); saman.style.transformOrigin = '50% 100%'; golgeKoy(s, SX, SY - 16, aw * SO * 1.1, 27);
  /** Yere serili kare: ortası kızağın yoluna gelir. */
  const karo = (ad: string, i: number, z: number, x = 0, en = T * 1.06, ust = -1): HTMLImageElement => { const o = en / s.olcu(ad)[0], r = s.koy(ad, X0 + i * T + x + (x ? 0 : (T - en) / 2), Y0 - (ust < 0 ? s.olcu(ad)[1] * o / 2 + 8 : ust), o, z); r.style.visibility = 'hidden'; return r; };
  const yuva = [0, 1, 2, 3].map((i) => karo('yuva', i, 14, 0, T * .74)), CW = T - RAMPA, cukur = karo('cukur', 1, 14, RAMPA, CW, 58), [rw, rh] = s.olcu('rampa'), rampa = s.koy('rampa', X0 + T - 45, Y0 + 14 - rh * (RAMPA + 48) / rw, (RAMPA + 48) / rw, 19); rampa.style.visibility = 'hidden';
  const tepsi = Object.fromEntries(SECENEK.map((a, i) => { const o = T * TOLC / s.olcu(a)[0], [w, h] = s.olcu(a), r = s.koy(a, tepsiX(i) - w * o / 2, TEPSI - h * o / 2, o, 60); r.dataset.ad = a; return [a, r]; })) as Record<Zemin, HTMLImageElement>;
  const zip = new Kisi(s, 'zipzip', ['hazir', 'kayar', 'iter', 'sevinir', 'saman', 'cukur'], { hazir: 1.15, kayar: 1.15, iter: 1.15, sevinir: 1.15, saman: SO, cukur: 1 }), duru = new Kisi(s, 'duru', ['dur', 'sevinir', 'guler'], 1.15); zip.golgeli(330); duru.golgeli(250, 58);
  let n = 0, mesgul = true, yanlis = 0, konan: (Zemin | null)[] = [], taslar: (HTMLImageElement | null)[] = [];
  const tur = (): (typeof TUR)[number] => TUR[n], boslar = (): number[] => tur().yol.flatMap((z, i) => (z === 'bos' ? [i] : [])), hedef = (): number => kaydir(doldur(tur().yol, tur().dogru)).x, dolu = (): boolean => konan.every(Boolean);
  const kizakKoy = (x: number, y: number, aci = 0): void => { zip.koy(x, y + 8, 50); zip.el.style.rotate = `${aci - .06}rad`; };
  const basa = (): void => { zip.poz('hazir'); kizakKoy(BAS, yuzey(BAS), Math.atan2(yuzey(BAS + 60) - yuzey(BAS - 60), 120)); };

  function tas(k: number, z: Zemin | null): void { taslar[k]?.remove(); taslar[k] = null; konan[k] = z; const i = boslar()[k]; if (!z) return; const r = karo(z, i, 18); r.style.visibility = 'visible'; taslar[k] = r; }
  function turKur(anim: boolean): void {
    taslar.forEach((r) => r?.remove()); const b = boslar(); konan = b.map(() => null); taslar = b.map(() => null); yanlis = 0;
    yuva.forEach((r, i) => { r.style.visibility = b.includes(i) ? 'visible' : 'hidden'; if (anim && b.includes(i)) belir(r, 300, i * 90); }); const c = tur().yol.includes('cukur'); for (const r of [cukur, rampa]) { r.style.visibility = c ? 'visible' : 'hidden'; if (anim && c) belir(r, 320, 160); }
  }
  const duruYer = (): [number, number] => [hedef() + tur().ara, Y0 - 58];
  const kareBul = (x: number, y: number): number => { let en = -1, az = 130; boslar().forEach((i, k) => { const u = uzaklik([X0 + i * T, Y0 - 130, T, 270], x, y) + Math.abs(x - X0 - (i + .5) * T) * .2; if (u < az) { az = u; en = k; } }); return en; };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => {
      if (mesgul) return null; const i = SECENEK.findIndex((_a, j) => Math.abs(x - tepsiX(j)) < 240 && Math.abs(y - TEPSI) < 125); if (i >= 0) return SECENEK[i]; if (tutucu.tutulan) return null;
      const k = Math.abs(y - Y0) < 100 ? kareBul(x, y) : -1, z = k >= 0 ? konan[k] : null; if (k < 0 || !z) return null; tas(k, null); return z; // konan zemin geri alınabilir
    },
    cizim: (a) => ({ ad: a, en: T * s.oran * 1.25, kaynak: tepsi[a as Zemin], kalk: .6 }),
    tut: (a) => { efekt(...SES[a]); s.sahne.classList.add('tutuyor'); boslar().forEach((i, k) => { if (!konan[k]) yuva[i].classList.add('hedef'); }); },
    ust: (a, x, y) => { const k = a ? kareBul(x, y) : -1; boslar().forEach((i, q) => yuva[i].classList.toggle('ustunde', q === k)); if (!a) { s.sahne.classList.remove('tutuyor'); yuva.forEach((r) => r.classList.remove('hedef', 'ustunde')); } },
    birak: (a, x, y, u) => { const k = kareBul(x, y); if (k < 0) void u.don(); else void koyZemin(a as Zemin, k, u); },
    bos: (_, x, y) => {
      if (Math.abs(x - zip.x) < 190 && Math.abs(y - zip.y + 200) < 250) { if (mesgul) return; if (dolu()) void kay(); else { efekt('gul1'); void zip.zipla(34); if (!mesgul) { s.sirayla(SECENEK.map((q) => tepsi[q])); void s.anlat('kz2-bos'); } } }
      else if (Math.abs(x - duru.x) < 150 && y < duru.y && y > duru.y - 460) { efekt('gul2'); void duru.zipla(50); } else { efekt('al'); if (!mesgul) s.cagir(); }
    },
  });
  async function koyZemin(a: Zemin, k: number, u: Ucan): Promise<void> {
    tas(k, a); const r = taslar[k] as HTMLImageElement; r.style.visibility = 'hidden'; await u.git(X0 + (boslar()[k] + .5) * T, Y0 - 8, 1 / 1.25, 120); u.kaldir(); tepsi[a].classList.remove('tutuldu'); if (taslar[k] !== r) return;
    r.style.visibility = 'visible'; efekt(a === 'hali' ? 'pof' : 'in', a === 'buz' ? 1.6 : 1); r.style.transformOrigin = '50% 50%'; r.animate([{ transform: 'scale(1.08,.7)' }, { transform: 'scale(.97,1.12)', offset: .5 }, { transform: 'none' }], { duration: 300 }); if (dolu()) { s.cagir(); s.soru = 'kz2-dokun'; void s.anlat('kz2-dokun', true); }
  }
  // ── kayış: hesaplanan yol gerçek zamanında oynar ──
  const tikKoy = (x: number, y: number): void => { void s.tikSahne(x, y, 160).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); };
  async function kay(): Promise<void> {
    mesgul = true; s.el.querySelector('.el')?.remove(); const yol = doldur(tur().yol, konan), { kare, son, x } = kaydir(yol), h = hedef(); void s.anlat('kz2-kay'); await zip.zipla(46, 'hazir'); zip.poz('kayar'); efekt('ruzgar', 1.1);
    const t0 = performance.now(); let yer = -9, i = 0; while (i < kare.length - 1) { const t = (performance.now() - t0) / 1150; while (i < kare.length - 1 && kare[i].t < t) i++; const q = kare[i]; kizakKoy(q.x, q.y, q.aci); if (q.yer !== yer) { yer = q.yer; if (yer >= 0) efekt(...SES[yol[yer] ?? 'kar']); } await s.bekle(16); }
    if (son === 'saman') await samanda(); else if (son === 'cukur') await cukurda(); else if (Math.abs(x - h) < PAY) { await oldu(); return; } else await yarida(x);
    duru.poz('dur'); efekt('hop'); zip.poz('hazir'); zip.el.style.rotate = ''; await zip.git([BAS, yuzey(BAS) + 8], 720, TEPE - 190, 1, -14); basa(); zip.yere('hazir', false); mesgul = false; yanlis++; s.soru = 'kz2-' + (n + 1); s.cagir();
    if (yanlis < 2) { await s.anlat('kz2-degis'); return; }
    // İkinci yanlışta uymayan zemin sallanır, doğrusu tepside parlar; üçüncüde el gösterir.
    const k = konan.findIndex((z, q) => z !== tur().dogru[q]); if (k < 0) return; const r = taslar[k]; if (r) salla(r, 7, 700); const d = tur().dogru[k], e = tepsi[d]; e.classList.add('ipucu'); s.sonra(2050, () => e.classList.remove('ipucu')); void s.anlat('kz2-ipucu-' + d);
    if (yanlis >= 3) s.sonra(900, () => { if (!mesgul && !tutucu.tutulan) void s.elGoster(s.ekranda(tepsiX(SECENEK.indexOf(d)), TEPSI), s.ekranda(X0 + (boslar()[k] + .5) * T, Y0 - 8)); });
  }
  /** Hızı bitti: iner, dili dışarıda kızağı biraz iter; önünde çukur varsa içine yuvarlanır. */
  async function yarida(x: number): Promise<void> {
    zip.yere('iter'); if (tur().yol[1] === 'cukur' && x < X0 + T) { for (let i = 1; i <= 2; i++) { efekt('hisir', 1.2); await zip.git([x + i * 34, Y0 + 8], 340, Y0 - 8); await s.bekle(90); } efekt('hop'); await cukurda(); return; }
    duru.yere('guler', false); s.sonra(300, () => efekt('gul2')); const soz = s.anlat('kz2-az'); for (let i = 1; i <= 3; i++) { efekt('hisir', 1.2); await zip.git([x + i * 26, Y0 + 8], 360, Y0 - 8); await s.bekle(110); } await Promise.all([soz, s.bekle(300)]);
  }
  async function samanda(): Promise<void> {
    saman.style.visibility = 'hidden'; zip.poz('saman'); zip.el.style.rotate = ''; zip.koy(SX, SY + 8, 28); zip.yere('saman', false); efekt('gum'); s.sonra(120, () => efekt('hisir', .8)); duru.yere('guler', false); s.sonra(420, () => efekt('gul2')); const soz = s.anlat('kz2-cok');
    await s.biter(zip.el.animate([0, 5, -5, 5, -4, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 900, iterations: 2 })); await soz; saman.style.visibility = 'visible'; salla(saman, 4);
  }
  async function cukurda(): Promise<void> {
    const cx = X0 + T + RAMPA + CW / 2; zip.el.style.rotate = ''; zip.poz('cukur'); await zip.git([cx, Y0 + 78], 260); zip.yere('cukur', false); efekt('pof'); s.sonra(140, () => efekt('boing', .8)); duru.yere('guler', false); s.sonra(420, () => efekt('gul2')); await Promise.all([s.anlat('kz2-cukur'), s.biter(zip.el.animate([0, 6, -6, 4, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1300 }))]);
  }
  async function oldu(): Promise<void> {
    yanlis = 0; const soz = s.anlat('kz2-oldu' + (n + 1)), son = n === TUR.length - 1; if (son) s.bitti = true; efekt('yasasin'); zip.yere('sevinir'); duru.poz('sevinir'); tikKoy(zip.x, Y0 - 570); for (let i = 0; i < 2; i++) await Promise.all([zip.zipla(80, 'sevinir'), duru.zipla(95, 'sevinir')]); s.sonra(100, () => efekt('gul1'));
    if (son) { const b = soz.then(() => s.anlat('kz2-bitti')); await zip.zipla(110, 'sevinir'); s.tamamla(); await b; return; }
    await soz; n++; efekt('hop'); zip.poz('hazir'); duru.poz('dur'); turKur(true); await Promise.all([zip.git([BAS, yuzey(BAS) + 8], 760, TEPE - 190, 1, -14), duru.git(duruYer(), 700, Y0 - 200)]); basa(); duru.yere('dur', false); mesgul = false; s.cagir(); await s.anlat('kz2-' + (n + 1), true);
  }
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; s.sirayla(dolu() ? [zip.el] : SECENEK.map((a) => tepsi[a])); };
  if (import.meta.env.DEV) (window as unknown as { __kizak: unknown }).__kizak = () => ({ n, mesgul, konan, dogru: tur().dogru, tepsi: Object.fromEntries(SECENEK.map((a, i) => [a, [tepsiX(i), TEPSI]])), yer: boslar().map((i) => [X0 + (i + .5) * T, Y0 - 8]), zip: [zip.x, zip.y - 150] });
  turKur(false); basa(); duru.poz('dur'); duru.koy(...duruYer(), 30);
  return async () => { turKur(true); SECENEK.forEach((a, i) => belir(tepsi[a], 300, i * 90)); efekt('hop'); void duru.zipla(50); mesgul = false; s.cagir(); await s.anlat('kz2-basla'); if (n === 0 && !dolu() && !mesgul) await s.anlat('kz2-1', true); else if (n === 0 && !dolu()) s.soru = 'kz2-1'; };
}
export const kizak: Tanim = { ad: "Zıpzıp'ın Kızağı", klasor: 'kizak', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .46, kur };
