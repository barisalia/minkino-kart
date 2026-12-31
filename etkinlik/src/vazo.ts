import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, Kisi, kitapNoktasi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';
import parcalar from './vazo-parca.json';

/**
 * Babaanne Duymasın: Mino vazoyu kırar. Parçaya dokununca çeyrek döner, sürükleyince gölgesine yapışır.
 * Ters tutulan parça tutmaz; Mino'nun üstüne bırakılan parça kafasına yapışır.
 */
type Ad = 'vazo' | 'tabak';
const TUR: { ad: Ad; o: number; yer: Nokta[]; don: number[] }[] = [
  { ad: 'vazo', o: .735, yer: [[2205, 1262], [890, 1262], [535, 1262], [1830, 1262]], don: [1, 2, 3, 2] },
  { ad: 'tabak', o: .72, yer: [[1875, 1290], [500, 1290], [1185, 1305], [2220, 1290], [845, 1290], [1530, 1305]], don: [2, 1, 3, 1, 2, 3] },
];
const CX = 1360, TABAN = 1165, KEDI: Nokta = [730, 1075], KO = .72;
/** Kuyruk solda durduğu için gövdenin çizim ortasından kayması; poz değişince Mino yerinde kalsın. */
const KAY: Record<string, number> = { '': 25, suclu: 21, iter: 8, mutlu: 8 };
interface Parca { el: HTMLImageElement; ad: string; x: number; y: number; w: number; h: number; hx: number; hy: number; ev: Nokta; don: number; kondu: boolean }

function kur(s: Sayfa): () => Promise<void> {
  s.surukle = true;
  const kedi = new Kisi(s, 'kedi', ['', 'suclu', 'iter', 'mutlu'], KO).golgeli(250, 0, 12); for (const k in KAY) kedi.poz(k).style.marginLeft = -KAY[k] * KO + 'px'; kedi.poz(''); kedi.koy(...KEDI, 120);
  const nine = new Kisi(s, 'nine', [''], .7); nine.poz(''); const masa = s.resim('fon', s.sahne); Object.assign(masa.style, { left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '60', clipPath: 'inset(1011px 0 0 0)', pointerEvents: 'none' });
  const [yw, yh] = s.olcu('yapiskan'), YO = 300 / yh, tup = s.koy('yapiskan', 2060 - yw * YO / 2, 1075 - 300, YO, 118), tupGolge = golgeKoy(s, 2060, 1066, 190, 88); golgeKoy(s, CX, TABAN - 12, 400, 85);
  let l: Parca[] = [], n = 0, mesgul = true, yanlis = 0, tut: Parca | null = null, isaretci = -1, dx = 0, dy = 0, bas: Nokta = [0, 0], t0 = 0, golge: HTMLImageElement | null = null, butun: HTMLImageElement | null = null;
  const yaz = (p: Parca): void => { p.el.style.left = p.x - p.w / 2 + 'px'; p.el.style.top = p.y - p.h / 2 + 'px'; p.el.style.rotate = p.don * 90 + 'deg'; };
  const gitsin = async (p: Parca, x: number, y: number, ms: number, yay = 0): Promise<void> => { const a = p.x - x, b = p.y - y; p.x = x; p.y = y; yaz(p); const k: Keyframe[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14; k.push({ translate: `${a * (1 - t)}px ${b * (1 - t) - yay * 4 * t * (1 - t)}px` }); } await s.biter(p.el.animate(k, { duration: ms, easing: yay ? 'linear' : 'ease-out' })); };
  function hazirla(): void {
    const { ad, o, yer, don } = TUR[n], [w, h] = s.olcu(ad), x0 = CX - w * o / 2, y0 = TABAN - h * o; butun = s.koy(ad, x0, y0, o, 100);
    golge = s.koy(ad, x0, y0, o, 90); Object.assign(golge.style, { filter: 'brightness(0)', opacity: '0', pointerEvents: 'none' });
    l = (parcalar[ad] as Nokta[]).map(([a, b], i) => { const d = `${ad}-${i + 1}`, [pw, ph] = s.olcu(d), el = s.koy(d, 0, 0, o, 200 + i), hx = x0 + a * w * o, hy = y0 + b * h * o; el.style.visibility = 'hidden'; const p: Parca = { el, ad: d, x: hx, y: hy, w: pw * o, h: ph * o, hx, hy, ev: yer[i], don: 0, kondu: false }; yaz(p); p.don = don[i]; return p; });
  }
  /** Mino iter, kırılır, parçalar masaya dağılır. */
  async function kir(): Promise<void> {
    const b = butun!; kedi.poz(''); kedi.koy(...KEDI, 120); await s.bekle(250); efekt('kos', 1.4); await kedi.git([CX - 470, 1075], 300); kedi.poz('iter'); await s.bekle(230); efekt('miyav', 1.3); await s.biter(kedi.el.animate([{ translate: '0 0' }, { translate: '70px 0' }, { translate: '0 0' }], { duration: 260 }));
    await s.biter(b.animate([{ transform: 'none' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(16deg)' }], { duration: 480 })); b.remove(); butun = null; efekt('gum', 1.2); efekt('tukur', 1.6); kedi.poz('suclu'); golge!.style.opacity = '.17';
    void s.biter(s.sars([[0, 16], [0, -10]], 240));
    await Promise.all(l.map((p, i) => { p.el.style.visibility = 'visible'; const r = p.don; p.el.animate([{ rotate: '0deg' }, { rotate: (r + 4) * 90 + 'deg' }], { duration: 560, easing: 'ease-out' }); return gitsin(p, ...p.ev, 520 + i * 30, 260); })); efekt('in');
    void kedi.git(KEDI, 320);
  }
  const dondur = (p: Parca): void => { const e = p.don; p.don = (e + 1) % 4; yaz(p); efekt('tik', 1.5); p.el.animate([{ rotate: e * 90 + 'deg' }, { rotate: (e + 1) * 90 + 10 + 'deg', offset: .75 }, { rotate: (e + 1) * 90 + 'deg' }], { duration: 230, easing: 'ease-out' }); if (p.don === 0) s.sonra(230, () => { if (!p.kondu) salla(p.el, 3, 260); }); };
  async function yapistir(p: Parca): Promise<void> {
    p.kondu = true; p.don = 0; p.el.classList.remove('yerde', 'ipucu'); p.el.style.zIndex = '100'; await gitsin(p, p.hx, p.hy, 150); efekt('lap'); p.el.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 220 }); salla(tup, 8, 260); yanlis = 0;
    if (l.every((q) => q.kondu)) void bitir();
  }
  async function birak(p: Parca): Promise<void> {
    const x = p.x, y = p.y - 0, u = Math.hypot(x - p.hx, y - p.hy), [kx, ky] = [kedi.x, kedi.y - 350];
    if (u < 165 && p.don === 0) { await yapistir(p); return; }
    const golgede = Math.abs(x - CX) < 420 && y < TABAN + 20; if (!golgede && Math.hypot(x - kx, y - ky) > 260) { efekt('birak'); if (y < 1100 || x < 380 || x > 2340 || y > 1440) await gitsin(p, ...p.ev, 260, 60); return; }
    mesgul = true;
    if (!golgede) { // kedinin kafasına yapışır
      p.el.style.zIndex = '130'; await gitsin(p, kx + 6, kedi.y - 405 - (p.don % 2 ? p.w : p.h) / 2, 140); efekt('lap'); kedi.poz('suclu'); efekt('miyav'); s.sonra(200, () => efekt('gul1')); const a = s.anlat('va-kedi'); for (let i = 0; i < 2; i++) { salla(p.el, 10, 420); await s.biter(salla(kedi.el, 8, 420)); } efekt('pof'); await gitsin(p, ...p.ev, 420, 260); await Promise.race([a, s.bekle(700)]); p.el.style.zIndex = '205'; mesgul = false; return;
    }
    yanlis++; const ters = u < 190; efekt('lap'); if (ters) await gitsin(p, p.hx, p.hy, 120); s.sonra(230, () => efekt('gul1')); kedi.poz('suclu'); const a = s.anlat(ters ? 'va-ters' : 'va-yanlis'); await s.biter(p.el.animate([{ translate: '0 0' }, { translate: '0 8px' }, { translate: '0 22px' }, { translate: '0 46px' }], { duration: 620 })); efekt('boing'); await gitsin(p, ...p.ev, 460, 200); efekt('birak'); await Promise.race([a, s.bekle(500)]); mesgul = false; s.soru = 'va-' + (n + 1); s.cagir(); if (yanlis >= 2) ipucu(p);
  }
  /** Parçanın gerçek yeri silik görünür; üçüncüde el götürür. */
  function ipucu(p: Parca): void {
    const r = s.koy(p.ad, p.hx - p.w / 2, p.hy - p.h / 2, TUR[n].o, 95); r.style.pointerEvents = 'none'; void s.biter(r.animate([{ opacity: 0 }, { opacity: .55, offset: .15 }, { opacity: .2, offset: .4 }, { opacity: .55, offset: .6 }, { opacity: 0 }], { duration: 2600, fill: 'forwards' })).then(() => r.remove());
    if (yanlis >= 3) { const don = (): void => { if (p.don && !p.kondu && tut !== p) { dondur(p); s.sonra(330, don); } }; don(); void s.elGoster(s.ekranda(p.x, p.y), s.ekranda(p.hx, p.hy)); }
  }
  async function bitir(): Promise<void> {
    mesgul = true; s.el.querySelector('.el')?.remove(); golge?.remove(); s.tikSahne(CX + 330, TABAN - 620, 160).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); efekt('yasasin', 1.1);
    nine.koy(1960, 1860, 40); kedi.poz(''); efekt('kapi'); const a = s.anlat('va-oldu' + (n + 1)); tup.style.visibility = tupGolge.style.visibility = 'hidden'; await nine.git([1960, 1240], 380); salla(nine.el, 3, 500); void kedi.zipla(50, 'mutlu'); n++;
    if (n === TUR.length) { s.bitti = true; await a; const b = s.anlat('va-bitti'); tup.style.visibility = 'visible'; tup.style.left = kedi.x - yw * YO / 2 + 'px'; tup.style.top = kedi.y - 705 + 'px'; efekt('lap'); efekt('miyav', 1.2); belir(tup, 260); s.sonra(300, () => efekt('gul2')); salla(tup, 14, 700); await s.biter(salla(kedi.el, 7, 700)); s.tamamla(); await b; return; }
    await Promise.all([a, s.bekle(700)]); void nine.git([1960, 1860], 340); efekt('kos'); await Promise.all(l.map((p) => s.biter(p.el.animate([{ translate: '0 0' }, { translate: '0 -1300px' }], { duration: 380, easing: 'ease-in', fill: 'forwards' })))); l.forEach((p) => p.el.remove());
    tup.style.visibility = tupGolge.style.visibility = 'visible'; belir(tup, 260); hazirla(); belir(butun!, 300); await s.hazir(); await kir(); basla(); await s.anlat('va-2', true);
  }
  function basla(): void { l.forEach((p) => p.el.classList.add('yerde')); mesgul = false; s.sonra(350, () => s.cagir()); }
  const { el } = s, yerde = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || tut) return; const [x, y] = yerde(e); let en: Parca | null = null, az = 60;
    for (const p of l) { if (p.kondu) continue; const [w, h] = p.don % 2 ? [p.h, p.w] : [p.w, p.h], u = Math.hypot(Math.max(0, Math.abs(x - p.x) - w / 2), Math.max(0, Math.abs(y - p.y) - h / 2)) + Math.hypot(x - p.x, y - p.y) * .05; if (u < az) { az = u; en = p; } }
    if (!en) { if (Math.hypot(x - kedi.x, y - kedi.y + 200) < 230) { efekt('miyav'); salla(kedi.el, 6); } else if (Math.hypot(x - 2060, y - 925) < 190) { efekt('pof', 1.4); salla(tup, 10); } else { efekt('al'); s.cagir(); } return; }
    if (!parmakYakala(e)) return; tut = en; isaretci = e.pointerId; bas = [x, y]; t0 = performance.now(); dx = en.x - x; dy = en.y - y; el.querySelector('.el')?.remove(); en.el.style.zIndex = '400'; en.el.style.scale = '1.08'; en.el.classList.remove('sira'); efekt('al');
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== isaretci || !tut) return; const [x, y] = yerde(e); if (Math.hypot(x - bas[0], y - bas[1]) < 26) return; tut.x = x + dx; tut.y = y + dy - 40; yaz(tut); });
  const son = (e: PointerEvent): void => { if (e.pointerId !== isaretci || !tut) return; const p = tut, [x, y] = yerde(e); tut = null; isaretci = -1; p.el.style.scale = ''; p.el.style.zIndex = '205'; s.sonIs = performance.now(); if (Math.hypot(x - bas[0], y - bas[1]) < 26) { if (performance.now() - t0 < 900) dondur(p); return; } void birak(p); };
  birakmayiDinle(el, son);
  s.cagir = () => { if (!mesgul && !tut) s.sirayla(l.filter((p) => !p.kondu).map((p) => p.el)); };
  for (const t of TUR) (parcalar[t.ad] as Nokta[]).forEach((_, i) => s.resim(`${t.ad}-${i + 1}`)); s.resim('tabak'); hazirla();
  return async () => { const a = s.anlat('va-basla'); await kir(); basla(); await a; if (n === 0 && !tut && l.every((p) => !p.kondu)) await s.anlat('va-1', true); else if (n === 0) s.soru = 'va-1'; };
}
export const vazo: Tanim = { ad: 'Babaanne Duymasın', klasor: 'vazo', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
