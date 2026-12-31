import { efekt } from './ses';
import { belir, dokun, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Zıp Zıp Kurbağa: taşlar kaç yaprak zıplanacağını söyler. İki ile üçü doğru sırada seçip yusufçuğa tam varılır;
 * timsahın olduğu yaprağa inilmez. Son turda ileri üç ve geri bir vardır.
 */
const YAPRAK: Nokta[] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [470 + i * 222, [1010, 860, 760, 800, 910, 960, 890, 780, 730][i]]);
const TUR: { hedef: number; timsah: number[]; tas: number[] }[] = [{ hedef: 5, timsah: [3], tas: [2, 3] }, { hedef: 7, timsah: [3, 5], tas: [2, 3] }, { hedef: 5, timsah: [2], tas: [-1, 3] }];

function kur(s: Sayfa): () => Promise<void> {
  const yuva = (ad: string, x: number, y: number, h: number, z: number, alt = 1): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); s.sahne.append(e); ekle(e, ad, h, alt); return e; };
  const ekle = (e: HTMLElement, ad: string, h: number, alt = 1): HTMLImageElement => { const [w, b] = s.olcu(ad), k = h / b, r = s.resim(ad, e); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * k + 'px', height: h + 'px', left: -w * k / 2 + 'px', top: -h * alt + 'px', transformOrigin: `50% ${alt * 100}%` }); return r; };
  const yaprak = YAPRAK.map(([x, y]) => yuva('yaprak', x, y, 125, y - 60, .5)); const timsah = [0, 1].map(() => { const e = yuva('timsah', 0, 0, 370, 900), y = ekle(e, 'timsah-yutar', 326); y.style.opacity = '0'; y.style.translate = '-6px 0'; e.style.visibility = 'hidden'; return e; });
  const kur = yuva('kurbaga', ...YAPRAK[0], 215, 1500), kr: Record<string, HTMLImageElement> = { kurbaga: kur.firstElementChild as HTMLImageElement, zipla: ekle(kur, 'kurbaga-zipla', 257), islak: ekle(kur, 'kurbaga-islak', 290) }; const poz = (k: string): void => { for (const q in kr) kr[q].style.opacity = q === k ? '1' : '0'; }; poz('kurbaga');
  const bocek = yuva('yusufcuk', 0, 0, 190, 1600, .5), su = yuva('cadir/sicrama', 0, 0, 210, 1550); su.style.visibility = 'hidden';
  const taslar = [2, 3, -1].map((v) => { const e = yuva(v === 2 ? 'tas2' : v === 3 ? 'tas3' : 'tas-geri', 0, 1290, 300, 1400, .5); return { v, e }; });
  let n = 0, yer = 0, mesgul = true, yanlis = 0, basti = 0;
  const ucus = bocek.firstElementChild!.animate([{ transform: 'translateY(0) rotate(-3deg)' }, { transform: 'translateY(-26px) rotate(4deg)' }, { transform: 'translateY(0) rotate(-3deg)' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' }); void ucus;
  const tasYer = (): void => { const l = TUR[n].tas, x = l.map((_, i) => 1360 + (i - (l.length - 1) / 2) * 460); for (const t of taslar) { const i = l.indexOf(t.v); t.e.style.visibility = i < 0 ? 'hidden' : 'visible'; if (i >= 0) t.e.style.left = x[i] + 'px'; } };
  async function git(e: HTMLElement, p: Nokta, ms: number, yay: number): Promise<void> { const x0 = parseFloat(e.style.left), y0 = parseFloat(e.style.top), k: Keyframe[] = []; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; for (let i = 0; i <= 16; i++) { const t = i / 16; k.push({ transform: `translate(${(x0 - p[0]) * (1 - t)}px,${(y0 - p[1]) * (1 - t) - yay * 4 * t * (1 - t)}px)` }); } await s.biter(e.animate(k, { duration: ms })); }
  /** Neşeyle sola, ilk yaprağa zıplar. */
  const basaDon = async (ms: number, yay: number): Promise<void> => { poz('zipla'); kr.zipla.style.scale = '-1 1'; await git(kur, ustu(0), ms, yay); kr.zipla.style.scale = ''; poz('kurbaga'); };
  const ustu = (i: number): Nokta => [YAPRAK[i][0], YAPRAK[i][1] + 14];
  function kurul(ilk = false): void {
    const t = TUR[n]; yaprak.forEach((e, i) => { const g = t.timsah.includes(i); e.style.visibility = g ? 'hidden' : 'visible'; }); timsah.forEach((e, i) => { const q = t.timsah[i]; e.style.visibility = q === undefined ? 'hidden' : 'visible'; if (q !== undefined) { e.style.left = YAPRAK[q][0] + 30 + 'px'; e.style.top = YAPRAK[q][1] + 70 + 'px'; e.style.zIndex = String(YAPRAK[q][1]); if (!ilk) { e.firstElementChild!.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.08)' }, { transform: 'none' }], { duration: 320 }); efekt('su', 1.2); } } }); tasYer();
    const h = YAPRAK[t.hedef]; if (ilk) { bocek.style.left = h[0] + 'px'; bocek.style.top = h[1] - 190 + 'px'; } else void git(bocek, [h[0], h[1] - 190], 700, 160);
  }
  kurul(true);
  async function zipla(v: number): Promise<void> {
    const t = TUR[n], tas = taslar.find((q) => q.v === v)!.e, h = yer + v; mesgul = true; basti++; s.el.querySelector('.el')?.remove(); tas.firstElementChild!.animate([{ scale: '1' }, { scale: '.86' }, { scale: '1' }], { duration: 180 }); efekt('tik'); if (h < 0) { efekt('geri'); salla(kur, 6); mesgul = false; s.cagir(); return; }
    poz('zipla'); kr.zipla.style.scale = v < 0 ? '-1 1' : ''; efekt('boing', v < 0 ? .8 : 1 + v * .06); const ms = 210 + Math.abs(v) * 130; for (let i = 1; i <= Math.abs(v); i++) { const g = yer + Math.sign(v) * i; s.sonra(ms * (i - .35) / Math.abs(v), () => { efekt('lap', 1 + i * .16); const y = yaprak[g]; if (y && i < Math.abs(v)) y.firstElementChild!.animate([{ scale: '1' }, { scale: '1.18 .8' }, { scale: '1' }], { duration: 260 }); }); }
    const disari = h > 8, p: Nokta = disari ? [Math.min(2330, YAPRAK[8][0] + 170), 900] : ustu(h); await git(kur, p, ms, 200 + Math.abs(v) * 50); kr.zipla.style.scale = '';
    if (disari) { await islan('zi-dustu', p); return; }
    if (t.timsah.includes(h)) { const k = timsah[t.timsah.indexOf(h)]; efekt('ham'); kur.style.visibility = 'hidden'; const [ac, yut] = [...k.children] as HTMLElement[], agiz = (kapali: boolean): void => { ac.style.opacity = kapali ? '0' : '1'; yut.style.opacity = kapali ? '1' : '0'; }; agiz(true); await s.biter(yut.animate([{ transform: 'none' }, { transform: 'scale(1.15,.7)' }, { transform: 'scale(.95,1.12)' }, { transform: 'none' }], { duration: 620 })); agiz(false); kur.style.visibility = 'visible'; efekt('tukur'); await islan('zi-timsah', p); return; }
    yer = h; poz('kurbaga'); kr.kurbaga.animate([{ transform: 'scale(1.18,.72)' }, { transform: 'scale(.95,1.07)' }, { transform: 'none' }], { duration: 240 }); yaprak[h].firstElementChild!.animate([{ translate: '0 0' }, { translate: '0 16px' }, { translate: '0 0' }], { duration: 300 }); efekt('kurbaga');
    if (h === t.hedef) { await oldu(); return; } mesgul = false; s.cagir();
    if (!olur(h)) { await s.anlat('zi-gecti'); if (!mesgul && yer === h) { mesgul = true; yanlis++; await basaDon(420, 340); yer = 0; efekt('hop'); mesgul = false; s.soru = 'zi-' + (n + 1); s.cagir(); ipucu(); } }
  }
  /** Kurbağa sırılsıklam başa döner. */
  async function islan(soz: string, p: Nokta): Promise<void> {
    yanlis++; poz('islak'); Object.assign(su.style, { left: p[0] + 'px', top: p[1] + 40 + 'px', visibility: 'visible' }); efekt('su'); su.firstElementChild!.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1.3,0)' }], { duration: 480, fill: 'forwards' }); const z = s.anlat(soz); s.sonra(300, () => efekt('gul2')); await git(kur, ustu(0), 620, 420); efekt('kurbaga', .8); salla(kur, 5, 500); await Promise.all([Promise.race([z, s.bekle(1500)]), s.bekle(900)]); su.style.visibility = 'hidden'; yer = 0; poz('kurbaga'); mesgul = false; s.soru = 'zi-' + (n + 1); s.cagir(); ipucu();
  }
  /** Buradan hedefe yol var mı; varsa ilk taş. */
  function yol(b: number): number | null { const t = TUR[n], k: [number, number | null][] = [[b, null]], gor = new Set([b]); while (k.length) { const [y, ilk] = k.shift()!; if (y === t.hedef) return ilk; for (const v of t.tas) { const h = y + v; if (h < 0 || h > 8 || t.timsah.includes(h) || gor.has(h)) continue; gor.add(h); k.push([h, ilk ?? v]); } } return null; }
  const olur = (b: number): boolean => yol(b) !== null;
  function ipucu(): void { if (yanlis < 2) return; const v = yol(yer); if (v === null) return; const e = taslar.find((t) => t.v === v)!.e; e.classList.add('ipucu'); s.sonra(2100, () => e.classList.remove('ipucu')); if (yanlis >= 3) { const p = s.ekranda(parseFloat(e.style.left), 1300); void s.elGoster([p[0], p[1] + 40], p); } }
  async function oldu(): Promise<void> {
    yanlis = 0; s.tikSahne(YAPRAK[yer][0] + 190, YAPRAK[yer][1] - 330, 160).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' }); efekt('yasasin'); const z = s.anlat('zi-oldu' + (n + 1)); void git(bocek, [YAPRAK[yer][0] - 20, YAPRAK[yer][1] - 300], 260, 0); void s.biter(bocek.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 500 })); s.sonra(200, () => efekt('gul1')); await Promise.all([z, s.bekle(1100)]); n++;
    if (n === TUR.length) { s.bitti = true; const b = s.anlat('zi-bitti'); // kurbağa yusufçuğun sırtına biner
      n--; (bocek.firstElementChild as HTMLElement).style.scale = '-1.5 1.5'; kur.style.zIndex = '1700'; efekt('kanat'); await git(kur, [parseFloat(bocek.style.left) - 20, parseFloat(bocek.style.top) + 20], 360, 120); const u: Keyframe[] = [{ transform: 'none' }, { transform: 'translate(-160px,-130px)' }, { transform: 'translate(80px,-260px)' }, { transform: 'translate(380px,-190px)' }]; void s.biter(kur.animate(u, { duration: 1700, easing: 'ease-in-out', fill: 'forwards' })); await s.biter(bocek.animate(u, { duration: 1700, easing: 'ease-in-out', fill: 'forwards' })); s.tamamla(); await b; return; }
    await basaDon(520, 420); efekt('hop'); yer = 0; kurul(); await s.bekle(400); mesgul = false; s.cagir(); await s.anlat('zi-' + (n + 1), true);
  }
  dokun(s, (x, y) => { if (mesgul) return; const t = taslar.find((q) => q.e.style.visibility !== 'hidden' && Math.hypot(x - parseFloat(q.e.style.left), y - 1290) < 185); if (t) { void zipla(t.v); return; } if (Math.hypot(x - YAPRAK[yer][0], y - YAPRAK[yer][1] + 90) < 140) { efekt('kurbaga'); salla(kr.kurbaga, 6); } else { const k = timsah.find((q) => q.style.visibility !== 'hidden' && Math.hypot(x - parseFloat(q.style.left), y - parseFloat(q.style.top) + 170) < 170); if (k) { efekt('ham', .8); salla(k.firstElementChild as HTMLElement, 5); } else efekt('al'); } s.cagir(); });
  s.cagir = () => { if (!mesgul) s.sirayla(taslar.filter((t) => t.e.style.visibility !== 'hidden').map((t) => t.e)); };
  return async () => { efekt('kurbaga'); yaprak.forEach((e, i) => belir(e, 220, i * 45)); taslar.forEach((t, i) => belir(t.e, 260, i * 90)); mesgul = false; s.sonra(600, () => s.cagir()); await s.anlat('zi-basla'); if (!basti) await s.anlat('zi-1', true); else if (!n) s.soru = 'zi-1'; };
}
export const kurbaga: Tanim = { ad: 'Zıp Zıp Kurbağa', klasor: 'kurbaga', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
