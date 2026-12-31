import { acilisHareketi } from './acilis-hareket';
import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, dugmeOlcu, kitapNoktasi, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Pizza Barışı: tekerlekli bıçak pizzanın çevresinde döner, bırakınca ortadan keser.
 * İki yarıda da her malzemeden eşit yoksa az alan küser; pizza yeniden birleşir.
 */
type Cesit = 'mantar' | 'sucuk' | 'zeytin';
/** Pizza 12 dilimlik; sayı malzemenin dilimi, kes doğru kesik (30°'lik adım). */
const TUR: { ne: Partial<Record<Cesit, number[]>>; kes: number }[] = [
  { ne: { mantar: [1, 2, 3, 10] }, kes: 2 }, { ne: { sucuk: [1, 4, 9, 10], zeytin: [6, 8] }, kes: 1 }, { ne: { mantar: [1, 6, 7, 11], sucuk: [0, 8, 9, 10], zeytin: [3, 5] }, kes: 4 },
];
const D = 990, CX = 1360, CY = 1010, EG = .74, RAD = Math.PI / 180, EN: Record<Cesit, number> = { mantar: 142, sucuk: 142, zeytin: 112 };

function kur(s: Sayfa): () => Promise<void> {
  const cocuk = { can: {} as Record<string, HTMLImageElement>, ece: {} as Record<string, HTMLImageElement> };
  for (const [a, x] of [['can', 850], ['ece', 1890]] as const) for (const d of ['bekler', 'yer', 'kusar']) { const [w, h] = s.olcu(`${a}-${d}`), o = .86; const r = cocuk[a][d] = s.koy(`${a}-${d}`, x - w * o / 2, 576 - h * o, o, 4); r.style.transformOrigin = '50% 100%'; }
  const yuz = (a: 'can' | 'ece', d: string): void => { for (const k in cocuk[a]) cocuk[a][k].style.opacity = k === d ? '1' : '0'; void s.biter(cocuk[a][d].animate([{ transform: 'scale(1.06,.93)' }, { transform: 'none' }], { duration: 260 })); };
  /** Dar ekranda köşe düğmeleri Kino'nun kulağına, Duru'nun çiçeğine binmesin: ikisi de gerektiği kadar içeri gelir. */
  const kay = { can: 0, ece: 0 }, solu = { can: {} as Record<string, number>, ece: {} as Record<string, number> };
  for (const a of ['can', 'ece'] as const) for (const k in cocuk[a]) solu[a][k] = Number.parseFloat(cocuk[a][k].style.left);
  s.yerlesince = () => {
    const { d, a } = dugmeOlcu(), pay = (a * 1.8 + 2 * d) / s.oran; kay.can = Math.max(0, s.gor.x0 + pay - 622); kay.ece = -Math.max(0, 2112 - s.gor.x1 + pay);
    for (const q of ['can', 'ece'] as const) for (const k in cocuk[q]) cocuk[q][k].style.left = solu[q][k] + kay[q] + 'px';
  };
  const kapsa = document.createElement('div'); Object.assign(kapsa.style, { left: CX - D / 2 + 'px', top: CY - D / 2 + 'px', width: D + 'px', height: D + 'px', transform: `scaleY(${EG})`, zIndex: '10' }); s.sahne.append(kapsa);
  const tam = (r: HTMLElement, en: number, x = D / 2, y = D / 2): void => { Object.assign(r.style, { position: 'absolute', left: x - en / 2 + 'px', top: y - en / 2 + 'px', width: en + 'px', height: en + 'px' }); };
  tam(s.resim('tahta', kapsa), D * 1.14);
  const yari: HTMLDivElement[] = [0, 1].map(() => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', inset: '0' }); kapsa.append(e); tam(s.resim('pizza', e), D); return e; });
  const [bw, bh] = s.olcu('bicak'), BO = .775, bicak = s.resim('bicak', s.sahne); Object.assign(bicak.style, { left: '0', top: '0', width: bw * BO + 'px', height: bh * BO + 'px', zIndex: '40', transformOrigin: '30.4% 30.6%' });
  for (const c of Object.keys(EN)) s.resim(c);
  let n = 0, mesgul = true, yanlis = 0, aci = 0, tutulu = -1, malzeme: { c: Cesit; d: number; r: HTMLImageElement[] }[] = [];
  /** Bıçağın durduğu yer; a derece, daire üstünde. */
  const bicakYer = (a: number, u = D / 2 + 70): string => { const x = CX + Math.cos(a * RAD) * u, y = CY + Math.sin(a * RAD) * u * EG, d0 = Math.atan2(y - CY, x - CX) / RAD, d = d0 > 25 && d0 < 155 ? (d0 <= 90 ? 25 : 155) : d0; return `translate(${x - bw * BO * .304}px,${y - bh * BO * .306}px) rotate(${(u < 0 ? d + 180 : d) - 45}deg)`; };
  const ayir = (uz: number): void => { const a = aci * RAD, nx = -Math.sin(a), ny = Math.cos(a); yari.forEach((e, i) => { const k = i ? -1 : 1; e.style.transform = `translate(${nx * uz * k}px,${ny * uz * k}px)`; }); };
  const kirp = (): void => {
    const a = aci * RAD, dx = Math.cos(a) * 900, dy = Math.sin(a) * 900, nx = -Math.sin(a) * 900, ny = Math.cos(a) * 900, p = (x: number, y: number): string => `${D / 2 + x}px ${D / 2 + y}px`;
    yari.forEach((e, i) => { const k = i ? -1 : 1; e.style.clipPath = `polygon(${p(-dx, -dy)},${p(dx, dy)},${p(dx + nx * k, dy + ny * k)},${p(-dx + nx * k, -dy + ny * k)})`; });
  };
  const koy = (a: number): void => { aci = a; kirp(); ayir(11); bicak.style.transform = bicakYer(a); };
  const diz = (): void => {
    for (const m of malzeme) m.r.forEach((q) => q.remove()); malzeme = [];
    for (const [c, l] of Object.entries(TUR[n].ne) as [Cesit, number[]][]) l.forEach((d) => {
      const a = (d * 30 + 15) * RAD, u = d % 2 ? 282 : 246, r = yari.map((e) => { const q = s.resim(c, e); tam(q, EN[c], D / 2 + Math.cos(a) * u, D / 2 + Math.sin(a) * u); q.style.rotate = c === 'mantar' ? (d * 67) % 50 - 25 + 'deg' : '0deg'; return q; });
      malzeme.push({ c, d, r }); r.forEach((q) => belir(q, 260, malzeme.length * 60)); s.sonra(malzeme.length * 60, () => efekt('birak', 1.3));
    });
  };
  /** Dilim, kesiğin artı yanında mı? */
  const hangi = (d: number): 0 | 1 => { const f = (((d * 30 + 15 - aci) % 360) + 360) % 360; return f < 180 ? 0 : 1; };
  async function kes(): Promise<void> {
    mesgul = true; const a = aci * RAD, nx = -Math.sin(a), sol = Math.abs(nx) < .01 ? (Math.cos(a) > 0 ? 1 : 0) : nx < 0 ? 0 : 1; // sol: Can'a gidecek yarı
    efekt('kayma', 1.1); s.sonra(230, () => efekt('cark', 1.6));
    const R = D / 2 + 70, kare = Array.from({ length: 13 }, (_, i) => ({ transform: bicakYer(aci, R * (1 - i / 6)).replace(/rotate\(.*\)/, '') + bicakYer(aci).match(/rotate\(.*\)/)![0] })); await s.biter(bicak.animate(kare, { duration: 430, easing: 'ease-in-out', fill: 'forwards' }));
    void s.biter(bicak.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' })); efekt('tik', .8);
    const git = (k: number, ms: number): Promise<unknown> => Promise.all(yari.map((e, i) => { const yon = i === sol ? -1 : 1, z = new DOMMatrix(getComputedStyle(e).transform); return s.biter(e.animate([{ transform: z.toString() }, { transform: `translate(${yon * 330 * k + (k ? 0 : (i ? -1 : 1) * nx * 11)}px,${k ? 0 : (i ? -1 : 1) * Math.cos(a) * 11}px)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' })); }));
    await git(1, 420);
    const say = (c: Cesit, y: number): number => malzeme.filter((m) => m.c === c && hangi(m.d) === y).length; const eksik = { can: null as Cesit | null, ece: null as Cesit | null };
    for (const c of Object.keys(TUR[n].ne) as Cesit[]) {
      const l = [malzeme.filter((m) => m.c === c && hangi(m.d) === sol), malzeme.filter((m) => m.c === c && hangi(m.d) !== sol)];
      for (let i = 0; i < Math.max(l[0].length, l[1].length); i++) { for (const q of l) q[i]?.r.forEach((g) => g.animate([{ scale: '1' }, { scale: '1.4' }, { scale: '1' }], { duration: 300 })); efekt('birak', 1 + i * .14); await s.bekle(230); }
      const f = say(c, sol) - say(c, 1 - sol); if (f < 0) eksik.can ??= c; if (f > 0) eksik.ece ??= c;
    }
    if (!eksik.can && !eksik.ece) {
      yanlis = 0; n++; const soz = s.anlat('es-oldu' + n); s.tikSahne(CX, CY - 60, 190).style.zIndex = '45'; efekt('yasasin', 1.1); yuz('can', 'yer'); yuz('ece', 'yer');
      for (let i = 0; i < 4; i++) s.sonra(250 + i * 330, () => { efekt('ham', 1 + i * .06); (['can', 'ece'] as const).forEach((q) => void cocuk[q].yer.animate([{ transform: 'none' }, { transform: 'scale(1.05,.94)' }, { transform: 'none' }], { duration: 260 })); });
      await Promise.all([soz, Promise.all(yari.map((e, i) => { const yon = i === sol ? -1 : 1, agiz = i === sol ? kay.can - 500 : kay.ece + 500; return s.biter(e.animate([{ transform: `translate(${yon * 330}px,0)`, opacity: 1 }, { transform: `translate(${agiz}px,-820px) scale(.2)`, opacity: 1, offset: .9 }, { transform: `translate(${agiz}px,-820px) scale(.1)`, opacity: 0 }], { duration: 1050, easing: 'ease-in', fill: 'forwards' })); })), s.bekle(1600)]);
      if (n === TUR.length) { s.bitti = true; efekt('gegir'); const son = s.anlat('es-bitti'); (['can', 'ece'] as const).forEach((q) => salla(cocuk[q].yer, 4, 900)); s.sonra(500, () => efekt('gul1')); await s.bekle(1200); s.tamamla(); await son; return; }
      s.sahne.querySelectorAll('img[src$="/tik.webp"]').forEach((q) => q.remove()); yuz('can', 'bekler'); yuz('ece', 'bekler'); yeni(); mesgul = false; s.cagir(); await s.anlat('es-' + (n + 1), true); return;
    }
    yanlis++; if (eksik.can) yuz('can', 'kusar'); if (eksik.ece) yuz('ece', 'kusar'); efekt('gegir', 1.6);
    for (const q of ['can', 'ece'] as const) if (eksik[q]) s.sonra(260, () => salla(cocuk[q].kusar, 3, 600));
    const az = eksik.can ? 'can' : 'ece'; await Promise.all([s.anlat(`es-az-${az}`), s.bekle(1300)]);
    yuz('can', 'bekler'); yuz('ece', 'bekler'); await git(0, 360); yari.forEach((e) => e.getAnimations().forEach((q) => q.cancel())); efekt('birak'); bicak.getAnimations().forEach((q) => q.cancel()); koy(aci); mesgul = false; s.cagir(); await s.anlat('es-' + (n + 1), true);
    if (yanlis < 2 || mesgul || tutulu >= 0) return;
    const g = TUR[n].kes * 30, h = [g, g - 180, g + 180].sort((p, q) => Math.abs(p - aci) - Math.abs(q - aci))[0];
    if (yanlis >= 3) { const u = D / 2 + 120, p = (z: number): [number, number] => s.ekranda(CX + Math.cos(z * RAD) * u, CY + Math.sin(z * RAD) * u * EG); void s.elGoster(p(aci), p(h)); } // el doğru yeri gösterir
    else for (const m of malzeme) m.r.forEach((q) => s.sonra(hangi2(m.d, g) ? 0 : 700, () => void q.animate([{ scale: '1' }, { scale: '1.3' }, { scale: '1' }], { duration: 500 })));
  }
  const hangi2 = (d: number, g: number): boolean => (((d * 30 + 15 - g) % 360) + 360) % 360 < 180;
  const yeni = (): void => { yari.forEach((e) => e.getAnimations().forEach((q) => q.cancel())); bicak.getAnimations().forEach((q) => q.cancel()); koy(n === 1 ? -120 : 0); diz(); void s.biter(kapsa.animate([{ transform: `scaleY(${EG}) scale(.2)` }, { transform: `scaleY(${EG}) scale(1.05)`, offset: .7 }, { transform: `scaleY(${EG})` }], { duration: 360, easing: 'ease-out' })); efekt('hop'); };
  const acisi = (x: number, y: number): number => Math.atan2((y - CY) / EG, x - CX) / RAD;
  let kaydi = false;
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || s.bitti || mesgul || tutulu >= 0) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); if ((e.target as HTMLElement).closest('button')) return;
    const r = Math.hypot(x - CX, (y - CY) / EG), fark = Math.abs(((acisi(x, y) - aci + 540) % 360) - 180);
    if (r > D * .3 && fark < 34) { if (!parmakYakala(e)) return; tutulu = e.pointerId; kaydi = false; efekt('al'); bicak.classList.add('parlak'); s.el.querySelector('.el')?.remove(); } else if (r < D / 2 + 60) { efekt('al', .8); s.cagir(); } else if (y < 560) { const a = Math.abs(x - 850 - kay.can) < 200 ? 'can' : Math.abs(x - 1890 - kay.ece) < 220 ? 'ece' : null; if (a) { efekt('gul1', a === 'can' ? 1 : 1.15); salla(cocuk[a].bekler, 4); } }
  });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId !== tutulu) return; const a = Math.round(acisi(...s.sahnede(...kitapNoktasi(e.clientX, e.clientY))) / 30) * 30; if (a !== aci && ((a - aci) % 360) !== 0) { kaydi = true; koy(a); efekt('tik', 1.5); } });
  const son = (e: PointerEvent): void => { if (e.pointerId !== tutulu) return; tutulu = -1; bicak.classList.remove('parlak'); s.sonIs = performance.now(); if (e.type === 'pointerup' && (kaydi || yerinde)) { yerinde = false; void kes(); } else { yerinde = true; s.cagir(); } };
  /** Kımıldatmadan ikinci kez dokununca olduğu yerden keser. */
  let yerinde = false;
  birakmayiDinle(s.el, son);
  s.cagir = () => { if (!mesgul && tutulu < 0) s.sirayla([bicak]); };
  koy(0); yuz('can', 'bekler'); yuz('ece', 'bekler'); diz();
  s.elIlk = () => { if (mesgul || tutulu >= 0) return null; const u = D / 2 + 120, p = (z: number): [number, number] => [CX + Math.cos(z * RAD) * u, CY + Math.sin(z * RAD) * u * EG]; return [p(aci), p(aci + 50)]; };
  return async () => {
    mesgul = false; s.cagir();
    // Kino çaktırmadan mantara uzanır, parmakları kenarda yürür; Duru görünce elini kaçırır. Mantara dokunmaz.
    void acilisHareketi(s, { ad: 'uzan', adet: 28, yerler: [{ duran: cocuk.can.bekler, ana: s.sahne, x: 965.2 + kay.can, y: 613.5, z: 12 }], tut: { 0: 4, 4: 4, 7: 4, 14: 2, 15: 6, 16: 2, 19: 4, 20: 6, 27: 8 }, is: (k) => { if (k === 11 || k === 13 || k === 15) efekt('tik', 1.7, .4); else if (k === 17) { efekt('hop', 1.3, .5); salla(cocuk.ece.bekler, 3, 500); } else if (k === 22) efekt('kayma', 1.5, .4); } });
    await s.anlat('es-basla'); if (n === 0 && !mesgul && tutulu < 0) await s.anlat('es-1', true); else if (n === 0) s.soru = 'es-1';
  };
}
export const esit: Tanim = { ad: 'Pizza Barışı', klasor: 'esit', fon: 'fon', W: 2720, H: 1530, kart: 0, boyTam: true, kur };
