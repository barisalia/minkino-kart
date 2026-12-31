import { efekt } from './ses';
import { belir, dokun, golgeKoy, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Su Yolu: boru parçaları dokundukça döner; su, musluktan duşa kadar kesintisiz yol bulmalı.
 * Açık kalan uçtan su fışkırır, altta uyuyan kedi sırılsıklam olur; çocuk sızan yeri görüp düzeltir.
 */
type Yon = 0 | 1 | 2 | 3; // sağ, aşağı, sol, yukarı
const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], K = 262, SUT = 4, GX = 836, GY = 366;
/** d düz boru, e dirsek, . boş */
const TUR = [
  { harita: ['eddd', 'e...', '....'], gir: 1, kirli: 'fil-kirli', temiz: 'fil-temiz', h: 430, golge: 350 },
  { harita: ['e.ed', 'dee.', 'de..'], gir: 2, kirli: 'cicek-solgun', temiz: 'cicek-mutlu', h: 500, golge: 200 },
  { harita: ['eded', 'dede', 'ede.'], gir: 0, kirli: 'ordek', temiz: 'ordek', h: 400, golge: 190 },
];
interface Parca { c: number; r: number; duz: boolean; don: number; el: HTMLDivElement; ic: HTMLDivElement; su: HTMLImageElement }

function kur(s: Sayfa): () => Promise<void> {
  const mer = (c: number, r: number): [number, number] => [GX + (c + .5) * K, GY + (r + .5) * K], Z = 1445;
  const nokta = (x: number, y: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); s.sahne.append(e); return e; };
  const tam = (r: HTMLElement, x: number, y: number, w: number, h: number): void => { Object.assign(r.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', maxWidth: 'none' }); };
  const boru = (ad: string, duz: boolean, ana: HTMLElement): HTMLImageElement => {
    // Kesimde ikisi de aynı kalınlıkta ve sahne boyunda (is/boru-parca.py): dirseğin iki ucu karenin kenarından 3 taşar.
    const r = s.resim(ad, ana), [w, h] = s.olcu(duz ? 'duz' : 'dirsek'), y = K / 2 + 3;
    if (duz) tam(r, -w / 2, -h / 2, w, h); else tam(r, -y, y - h, w, h); return r;
  };
  const musluk = nokta(0, 0, 30); boru('duz', true, musluk); const musSu = boru('duz-su', true, musluk); musSu.style.opacity = '0';
  const vana = nokta(0, 0, 40), vr = s.resim('vana', vana); tam(vr, -112, -112, 224, 224);
  const [dw, dh] = s.olcu('dus'), DO = 300 / dw, dus = s.koy('dus', GX + SUT * K - 6, mer(0, 0)[1] - dh * DO * .2, DO, 28); dus.style.transform = 'scaleX(-1)';
  const DUS = GX + SUT * K + 138, [sw, sh] = s.olcu('su'), dokul = s.koy('su', DUS - 150, mer(0, 0)[1] + 225, 300 / sw, 60); dokul.style.height = '380px'; dokul.style.transform = 'scaleY(-1)'; dokul.style.opacity = '0';
  const [kw, kh] = s.olcu('kedi-uyur'), KO = 1, kedi = nokta(1320, Z, 70), uyur = s.resim('kedi-uyur', kedi), islak = s.resim('kedi-islak', kedi), [iw, ih] = s.olcu('kedi-islak');
  tam(uyur, -kw * KO / 2, -kh * KO, kw * KO, kh * KO); tam(islak, -iw * KO / 2, -ih * KO, iw * KO, ih * KO); islak.style.opacity = '0'; kedi.style.transformOrigin = '0 0';
  const alan = nokta(DUS + 10, Z, 50), yuz: Record<string, HTMLImageElement> = {}; for (const t of TUR) for (const a of [t.kirli, t.temiz]) if (!yuz[a]) { const [w, h] = s.olcu(a), o = 1; yuz[a] = s.resim(a, alan); tam(yuz[a], -w * o / 2, -h * o, w * o, h * o); yuz[a].style.opacity = '0'; }
  golgeKoy(s, 1320, Z - 10, 330, 69); const golge = golgeKoy(s, DUS + 10, Z - 12, 350, 49);
  const goster = (a: string): void => { const g = TUR.find((t) => t.kirli === a || t.temiz === a)!.golge; Object.assign(golge.style, { width: g + 'px', height: g * .296 + 'px', left: DUS + 10 - g / 2 + 'px', top: Z - 12 - g * .148 + 'px' }); for (const k in yuz) yuz[k].style.opacity = k === a ? '1' : '0'; };
  let n = 0, mesgul = true, yanlis = 0, parca: Parca[] = [], basla = performance.now();
  const uclar = (p: Pick<Parca, 'duz' | 'don'>): Yon[] => (p.duz ? (p.don % 2 ? [1, 3] : [0, 2]) : [(2 + p.don) % 4, (1 + p.don) % 4]) as Yon[];
  const bul = (c: number, r: number): Parca | undefined => parca.find((p) => p.c === c && p.r === r);
  /** Suyu götüren doğru dizilim. */
  const coz = (c = 0, r = TUR[n].gir, gel = 2, gecti: Parca[] = []): [Parca, number][] | null => {
    if (c === SUT) return r === 0 ? [] : null; const p = bul(c, r); if (!p || gecti.includes(p)) return null;
    for (let d = 0; d < (p.duz ? 2 : 4); d++) { const u = uclar({ duz: p.duz, don: d }); if (!u.includes(gel as Yon)) continue; const git = u.find((q) => q !== gel)!, y = coz(c + D[git][0], r + D[git][1], (git + 2) % 4, [...gecti, p]); if (y) return [[p, d], ...y]; }
    return null;
  };
  const tamMi = ([p, d]: [Parca, number]): boolean => p.don % (p.duz ? 2 : 4) === d;
  const isaret = (p: Parca): void => { p.el.dataset.don = String(p.don % (p.duz ? 2 : 4)); p.ic.style.rotate = p.don * 90 + 'deg'; };
  function kurTur(): void {
    parca.forEach((p) => p.el.remove()); parca = []; const t = TUR[n], [, gy] = mer(0, t.gir); for (const e of [musluk, vana]) { e.style.top = gy + 'px'; } musluk.style.left = GX - K / 2 + 'px'; vana.style.left = GX - K / 2 - 70 + 'px'; goster(t.kirli); musSu.style.opacity = '0'; dokul.style.opacity = '0';
    t.harita.forEach((l, r) => [...l].forEach((h, c) => {
      if (h === '.') return; const [x, y] = mer(c, r), el = nokta(x, y, 20); el.className = 'boru'; el.dataset.yer = c + ',' + r; tam(s.resim('pano', el), -K / 2 + 2, -K / 2 + 2, K - 4, K - 4);
      const ic = document.createElement('div'); Object.assign(ic.style, { position: 'absolute', width: '0', height: '0' }); el.append(ic); const duz = h === 'd'; boru(duz ? 'duz' : 'dirsek', duz, ic); const su = boru(duz ? 'duz-su' : 'dirsek-su', duz, ic); su.style.opacity = '0';
      parca.push({ c, r, duz, don: (c + r) % 4, el, ic, su });
    }));
    coz()!.forEach(([p, d], i) => { p.don = i % 4 === 3 && n ? d : d + (p.duz ? 1 : 1 + i % 3); }); parca.forEach((p, i) => { isaret(p); belir(p.el, 260, i * 35); }); basla = performance.now();
  }
  function dondur(p: Parca): void { p.don++; isaret(p); efekt('cark', 1 + (p.don % 4) * .07); p.ic.animate([{ rotate: (p.don - 1) * 90 + 'deg' }, { rotate: p.don * 90 + 12 + 'deg', offset: .7 }, { rotate: p.don * 90 + 'deg' }], { duration: 190, easing: 'ease-out' }); p.el.animate([{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 190 }); p.el.style.zIndex = '22'; s.sonra(200, () => { p.el.style.zIndex = '20'; }); }
  async function ac(): Promise<void> {
    mesgul = true; s.el.querySelector('.el')?.remove(); parca.forEach((p) => p.el.classList.remove('ipucu')); efekt('geri'); await s.biter(vana.animate([{ rotate: '0deg' }, { rotate: '270deg' }], { duration: 420, easing: 'ease-out' }));
    efekt('su', .8); musSu.style.opacity = '1'; let c = 0, r = TUR[n].gir, gel = 2, sonX = GX, sonY = mer(0, r)[1], k = 0; const dolu: Parca[] = [];
    for (;;) {
      if (c === SUT && r === 0 && gel === 2) { await oldu(); return; }
      const p = bul(c, r), u = p && uclar(p); if (!p || !u!.includes(gel as Yon)) break;
      const git = u!.find((q) => q !== gel)!; p.su.style.opacity = '1'; void p.su.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130 }); p.el.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 200 }); efekt('lap', 1 + Math.min(k++, 8) * .08); dolu.push(p); await s.bekle(150);
      const [x, y] = mer(c, r); sonX = x + D[git][0] * K / 2; sonY = y + D[git][1] * K / 2; c += D[git][0]; r += D[git][1]; gel = (git + 2) % 4;
    }
    // Açık uçtan fışkırır, kedinin başına dökülür.
    yanlis++; const fis = s.koy('su', sonX - 130, sonY - 220, 260 / sw, 80); efekt('su', 1.1); void s.biter(fis.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.15)' }, { transform: 'scale(.95)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 620 }));
    const dam = s.koy('su', sonX - 75, sonY - 60, 150 / sw, 81); dam.style.transformOrigin = '50% 50%'; await s.biter(dam.animate([{ transform: 'none' }, { transform: `translate(${(1320 - sonX) * .5}px,-90px) scale(1.1)`, offset: .35 }, { transform: `translate(${1320 - sonX}px,${Z - 190 - sonY}px) scale(1.9)` }], { duration: 480, easing: 'ease-in' })); dam.remove();
    uyur.style.opacity = '0'; islak.style.opacity = '1'; efekt('su', .7); efekt('miyav', 1.2); void s.biter(kedi.animate([{ transform: 'scale(1.1,.7)' }, { transform: 'translateY(-90px)' }, { transform: 'none' }], { duration: 380 })); s.sonra(260, () => efekt('gul1')); const soz = s.anlat('bo-sizdi' + (1 + yanlis % 2));
    await s.bekle(520); void s.biter(kedi.animate([{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 480 })); await Promise.all([soz, s.bekle(650)]);
    void s.biter(fis.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 })).then(() => fis.remove()); musSu.style.opacity = '0'; dolu.forEach((p) => { p.su.style.opacity = '0'; }); mesgul = false; s.sonra(1600, () => { if (!s.bitti) { islak.style.opacity = '0'; uyur.style.opacity = '1'; efekt('horul', 1.3); } });
    s.soru = 'bo-' + (n + 1); if (yanlis < 2) { s.cagir(); return; }
    const yol = coz()!.find((q) => !tamMi(q)); if (!yol) return; const e = yol[0].el; e.classList.add('ipucu'); s.sonra(2050, () => e.classList.remove('ipucu'));
    if (yanlis >= 3) { const [x, y] = mer(yol[0].c, yol[0].r); void s.elGoster(s.ekranda(x, y + 60), s.ekranda(x, y)); }
  }
  async function oldu(): Promise<void> {
    const t = TUR[n]; dokul.style.opacity = '1'; const ak = dokul.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], { duration: 200 }); efekt('su', .9); await s.biter(ak); const dal = dokul.animate([{ transform: 'scaleY(-1)' }, { transform: 'scale(1.08,-1.05)' }, { transform: 'scaleY(-1)' }], { duration: 260, iterations: 6 });
    goster(t.temiz); yanlis = 0; const soz = s.anlat('bo-oldu' + (n + 1)); efekt(n === 0 ? 'fil' : n === 1 ? 'yasasin' : 'ordek'); s.tikSahne(DUS + 190, Z - t.h + 30, 150).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1900, fill: 'forwards' });
    await s.biter(alan.animate([{ transform: 'none' }, { transform: 'scale(1.1,.88)' }, { transform: 'translateY(-60px) scale(.95,1.08)' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: 700 })); n++;
    if (n === TUR.length) { s.bitti = true; s.sonra(250, () => efekt('yasasin')); await s.biter(alan.animate([{ rotate: '0deg' }, { rotate: '-8deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { duration: 500, iterations: 2 })); dal.cancel(); dokul.style.opacity = '0'; s.tamamla(); await soz; void s.anlat('bo-bitti'); return; }
    await Promise.all([soz, s.bekle(700)]); dal.cancel(); efekt('kayma'); void s.biter(golge.animate([{ transform: 'none' }, { transform: 'translateX(900px)' }], { duration: 360, easing: 'ease-in' })); await s.biter(alan.animate([{ transform: 'none' }, { transform: 'translateX(900px)' }], { duration: 360, easing: 'ease-in' })); kurTur(); void s.biter(golge.animate([{ transform: 'translateX(900px)' }, { transform: 'none' }], { duration: 400, easing: 'ease-out' })); void s.biter(alan.animate([{ transform: 'translateX(900px)' }, { transform: 'none' }], { duration: 400, easing: 'ease-out' })); mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('bo-' + (n + 1), true);
  }
  dokun(s, (x, y) => {
    if (mesgul) return; const c = Math.floor((x - GX) / K), r = Math.floor((y - GY) / K), p = bul(c, r); if (p) { dondur(p); return; }
    const vy = mer(0, TUR[n].gir)[1]; if (x < GX + 10 && Math.abs(x - (GX - K / 2 - 70)) < 170 && Math.abs(y - vy) < 150) { void ac(); return; }
    if (Math.abs(x - 1320) < 200 && y > Z - 260) { efekt('miyav'); salla(kedi, 5); } else if (Math.abs(x - DUS) < 210 && y > Z - 500) { efekt(n === 0 ? 'fil' : n === 2 ? 'ordek' : 'hisir'); salla(alan, 5); } else { efekt('al'); s.cagir(); }
  });
  s.cagir = () => { if (!mesgul) s.sirayla(performance.now() - basla > 9000 ? [vana] : [...parca.slice(0, 5).map((p) => p.el), vana]); };
  kurTur(); parca.forEach((p) => p.el.getAnimations().forEach((a) => a.cancel())); void sh;
  return async () => { parca.forEach((p, i) => belir(p.el, 240, i * 45)); basla = performance.now(); mesgul = false; s.cagir(); await s.anlat('bo-basla'); if (n === 0 && !mesgul) await s.anlat('bo-1', true); else if (n === 0) s.soru = 'bo-1'; };
}
export const boru: Tanim = { ad: 'Su Yolu', klasor: 'boru', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
