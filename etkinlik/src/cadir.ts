import { efekt } from './ses';
import { belir, golgeKoy, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Çadır Akıtıyor: deliklere uyan yama yapıştırılır, yağmur kesilir. İkinci turda tek yama yetmez: iki yarım daire
 * bir daire, iki üçgen bir kare, iki kare bir dikdörtgen olur. Yanlış yama kayar, Emre ıslanır.
 */
type Bicim = 'kare' | 'yarim' | 'ucgen' | 'dik';
/** Deliğin bir gözü: hangi biçim, ortası, dönüşü, genişliği. */
interface Goz { b: Bicim; x: number; y: number; r: number; w: number; dolu: boolean; el: HTMLElement; delik: number }
const G = (b: Bicim, x: number, y: number, w: number, delik: number, r = 0): Omit<Goz, 'dolu' | 'el'> => ({ b, x, y, w, r, delik });
const TUR: { goz: Omit<Goz, 'dolu' | 'el'>[]; tepsi: Bicim[] }[] = [
  { goz: [G('dik', 760, 620, 480, 0, -8), G('yarim', 1400, 560, 420, 1, 180), G('kare', 1980, 640, 310, 2, 12)], tepsi: ['kare', 'ucgen', 'yarim', 'dik'] },
  { goz: [G('yarim', 720, 527, 400, 0), G('yarim', 720, 727, 400, 0, 180), G('ucgen', 1360, 620, 330, 1), G('ucgen', 1360, 620, 330, 1, 180), G('kare', 1848, 620, 270, 2), G('kare', 2112, 620, 270, 2)], tepsi: ['kare', 'ucgen', 'yarim', 'ucgen', 'kare', 'yarim'] },
];
const TX = 1120, TY = 1320;

function kur(s: Sayfa): () => Promise<void> {
  const koy = (ad: string, x: number, y: number, w: number, z: number, r = 0): HTMLImageElement => { const e = s.resim(ad, s.sahne), h = s.olcu(ad)[1] / s.olcu(ad)[0] * w; Object.assign(e.style, { maxWidth: 'none', width: w + 'px', height: h + 'px', left: x - w / 2 + 'px', top: y - h / 2 + 'px', zIndex: String(z), rotate: r + 'deg' }); return e; };
  const EK = 620 / s.olcu('emre')[0], emre = {} as Record<string, HTMLImageElement>; for (const a of ['emre', 'emre-islak', 'emre-uyandi']) { const [w, h] = s.olcu(a), o = a === 'emre' ? EK : EK * 1.2; emre[a] = koy(a, 650, 1420 - h * o / 2, w * o, 500); emre[a].style.transformOrigin = '50% 100%'; emre[a].style.opacity = a === 'emre' ? '1' : '0'; } let simdi = 'emre'; const poz = (a: string): void => { emre[simdi].style.opacity = '0'; emre[a].style.opacity = '1'; simdi = a; golge.style.scale = a === 'emre' ? '1 .7' : '.68 .7'; };
  const golge = golgeKoy(s, 650, 1408, 680, 499); golge.style.scale = '1 .7';
  const nefes = emre.emre.animate([{ transform: 'none' }, { transform: 'scale(1.015,1.04)' }, { transform: 'none' }], { duration: 2200, iterations: Infinity, easing: 'ease-in-out' }); void nefes;
  const su = s.resim('sicrama', s.sahne); Object.assign(su.style, { maxWidth: 'none', width: '560px', left: '370px', top: '1060px', zIndex: '600', visibility: 'hidden', transformOrigin: '50% 100%' });
  let goz: Goz[] = [], tepsi: { b: Bicim; el: HTMLImageElement; x: number; kul: boolean }[] = [], yamalar: HTMLImageElement[] = [], n = 0, mesgul = true, yanlis = 0, konan = 0; const damla: HTMLImageElement[] = [];
  const delikAcik = (d: number): boolean => goz.some((g) => g.delik === d && !g.dolu);
  /** Açık her delikten durmadan damla düşer. */
  function yagdir(d: number): void { if (!s.el.isConnected || s.bitti) return; if (!delikAcik(d) || damla.length > 5) { s.sonra(500, () => yagdir(d)); return; } const l = goz.filter((g) => g.delik === d && !g.dolu), q = l[Math.floor(Math.random() * l.length)], e = koy('damla', q.x + (Math.random() - .5) * 90, q.y + 40, 62, 300); damla.push(e); const yol = 1215 - q.y; void s.biter(e.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1)', offset: .25, easing: 'ease-in' }, { transform: `translateY(${yol}px)` }], { duration: 760 })).then(() => { e.remove(); damla.splice(damla.indexOf(e), 1); const p = koy('sicrama', parseFloat(e.style.left) + 31, 1225, 130, 300); void s.biter(p.animate([{ transform: 'scale(.2)' }, { transform: 'none' }, { transform: 'scale(1.1,0)' }], { duration: 260 })).then(() => p.remove()); if (s.basladi && !mesgul) efekt('tik', 1.9 + d * .15); }); s.sonra(900 + d * 170, () => yagdir(d)); }
  /** Delik: kenarı siyah mürekkep, içinden dışarıdaki gece görünür. Manzara bütün deliklerde aynı yerde durur. */
  function delikAc(g: Omit<Goz, 'dolu' | 'el'>): HTMLElement {
    const kenar = koy(g.b, g.x, g.y, g.w + 18, 19, g.r); kenar.style.filter = 'brightness(0)'; yamalar.push(kenar);
    const w = g.w + 2, h = s.olcu(g.b)[1] / s.olcu(g.b)[0] * w, e = document.createElement('div'), ic = document.createElement('div'), maske = `url("${kenar.src}") 0 0 / 100% 100% no-repeat`;
    Object.assign(e.style, { left: g.x - w / 2 + 'px', top: g.y - h / 2 + 'px', width: w + 'px', height: h + 'px', zIndex: '20', rotate: g.r + 'deg', mask: maske, webkitMask: maske, overflow: 'hidden' }); Object.assign(ic.style, { position: 'absolute', left: '50%', top: '50%', rotate: -g.r + 'deg', transformOrigin: '0 0' });
    Object.assign(s.resim('dis', ic).style, { position: 'absolute', maxWidth: 'none', width: '2000px', left: 360 - g.x + 'px', top: 60 - g.y + 'px' }); e.append(ic); s.sahne.append(e); return e;
  }
  function kurul(): void {
    goz.forEach((g) => g.el.remove()); yamalar.forEach((e) => e.remove()); tepsi.forEach((t) => t.el.remove()); yamalar = []; const t = TUR[n];
    goz = t.goz.map((g) => ({ ...g, dolu: false, el: delikAc(g) })); const ara = Math.min(290, 1230 / t.tepsi.length);
    tepsi = t.tepsi.map((b, i) => { const x = TX + ara * (i + .5), w = (b === 'dik' ? 250 : b === 'yarim' ? 235 : 205) * (t.tepsi.length > 4 ? .95 : 1), e = koy(b, x, TY, w, 450); e.classList.add('yerde'); return { b, el: e, x, kul: false }; });
  }
  kurul(); [0, 1, 2].forEach((d) => s.sonra(300 + d * 260, () => yagdir(d)));
  async function yapis(i: number, g: Goz, u: Ucan): Promise<void> {
    mesgul = true; const t = tepsi[i]; await u.git(g.x, g.y, g.w / parseFloat(t.el.style.width), 120); u.kaldir(); t.kul = true; konan++; t.el.style.visibility = 'hidden'; g.dolu = true; const e = koy(g.b, g.x, g.y, g.w + 22, 40, g.r); yamalar.push(e); efekt('lap'); efekt('in', 1.2); e.animate([{ scale: '1.2' }, { scale: '.95' }, { scale: '1' }], { duration: 220 });
    if (delikAcik(g.delik)) { mesgul = false; s.cagir(); void s.anlat('ca-yarim'); return; } yanlis = 0; s.tikSahne(g.x + 170, g.y - 210, 140); efekt('yasasin', 1.15);
    if (goz.some((q) => !q.dolu)) { mesgul = false; s.cagir(); void s.anlat('ca-kesildi'); return; } await oldu();
  }
  async function kay(i: number, g: Goz, u: Ucan): Promise<void> {
    mesgul = true; yanlis++; const t = tepsi[i]; await u.git(g.x, g.y, 1.15, 120); u.kaldir(); t.el.style.visibility = 'hidden'; const e = koy(t.b, g.x, g.y, parseFloat(t.el.style.width) * 1.15, 60); efekt('lap'); await s.bekle(220); efekt('kayma'); await s.biter(e.animate([{ transform: 'none' }, { transform: 'translateY(60px) rotate(25deg)', offset: .4 }, { transform: 'translateY(640px) rotate(80deg)' }], { duration: 480, easing: 'ease-in', fill: 'forwards' })); e.remove(); t.el.style.visibility = 'visible'; belir(t.el, 240);
    efekt('su'); su.style.visibility = 'visible'; su.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1.1,0)' }], { duration: 520, fill: 'forwards' }); poz('emre-islak'); s.sonra(350, () => efekt('gul2')); salla(emre['emre-islak'], 3, 500); await Promise.all([Promise.race([s.anlat('ca-kaydi'), s.bekle(1700)]), s.bekle(1100)]); su.style.visibility = 'hidden'; poz('emre'); efekt('horul'); mesgul = false; s.soru = 'ca-' + (n + 1); s.cagir(); ipucu();
  }
  async function oldu(): Promise<void> {
    n++; if (n === TUR.length) { s.bitti = true; await s.bekle(350); poz('emre-uyandi'); efekt('horoz'); const z = s.anlat('ca-bitti'); void s.biter(emre['emre-uyandi'].animate([{ transform: 'none' }, { transform: 'translateY(-60px) scale(1.04)' }, { transform: 'none' }], { duration: 420, iterations: 2 })); s.sonra(300, () => efekt('gul1')); await s.bekle(1100); s.tamamla(); await z; return; }
    await Promise.all([s.anlat('ca-oldu1'), s.bekle(1100)]); s.sahne.querySelectorAll<HTMLElement>(':scope > img[src$="tik.webp"]').forEach((e) => { e.style.opacity = '0'; }); efekt('gum', .8); kurul(); goz.forEach((g, i) => { belir(g.el, 260, g.delik * 160); s.sonra(g.delik * 160, () => i % 2 || efekt('pof', 1.2)); }); await s.bekle(500); mesgul = false; s.cagir(); await s.anlat('ca-2', true);
  }
  function ipucu(): void { if (yanlis < 2) return; const g = goz.find((q) => !q.dolu && tepsi.some((t) => !t.kul && t.b === q.b)); if (!g) return; const t = tepsi.find((q) => !q.kul && q.b === g.b)!; t.el.classList.remove('yerde'); t.el.classList.add('ipucu'); s.sonra(2100, () => { t.el.classList.remove('ipucu'); t.el.classList.add('yerde'); }); if (yanlis >= 3) void s.elGoster(s.ekranda(t.x, TY), s.ekranda(g.x, g.y)); }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; const l = tepsi.map((t, i): [number, number] => [t.kul ? 1e9 : Math.hypot(x - t.x, (y - TY) * .8), i]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 170 ? String(l[1]) : null; },
    cizim: (i) => ({ ad: tepsi[+i].b, en: parseFloat(tepsi[+i].el.style.width) * s.oran, kaynak: tepsi[+i].el, kalk: .5 }),
    tut: () => s.sahne.classList.add('tutuyor'), ust: (i) => { if (!i) s.sahne.classList.remove('tutuyor'); },
    birak: (i, x, y, u) => { const t = tepsi[+i], yakin = (f: (g: Goz) => boolean): Goz | undefined => goz.filter((g) => !g.dolu && f(g)).map((g): [number, Goz] => [Math.hypot(x - g.x, y - g.y), g]).filter((q) => q[0] < 330).sort((a, b) => a[0] - b[0])[0]?.[1], herhangi = yakin(() => true); if (!herhangi) { void u.don(); return; } const g = yakin((q) => q.b === t.b && q.delik === herhangi.delik); if (g) void yapis(+i, g, u); else void kay(+i, herhangi, u); },
    bos: (_, x, y) => { if (x < 960 && y > 1100) { efekt('horul', 1.2); salla(emre[simdi], 3); } else efekt('al'); s.cagir(); },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(tepsi.filter((t) => !t.kul).map((t) => t.el)); };
  return async () => { efekt('horul'); tepsi.forEach((t, i) => belir(t.el, 260, i * 80)); mesgul = false; s.sonra(600, () => s.cagir()); await s.anlat('ca-basla'); if (!konan && !mesgul && !tutucu.tutulan) await s.anlat('ca-1', true); else if (!n) s.soru = 'ca-1'; };
}
export const cadir: Tanim = { ad: 'Çadır Akıtıyor', klasor: 'cadir', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
