import { efekt } from './ses';
import { belir, golgeKoy, kutu, salla, Tutucu, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Uyandırma Makinesi: topun yolundaki üç boşluğa doğru parça konur, düğmeye basılır, top zile kadar gider.
 * Deneyip bakılır: yanlış parça topu düşürür, uyutur, havaya uçurur; parçalar yerinde kalır, çocuk birini değiştirir.
 */
type Par = 'kalas' | 'trambolin' | 'fan' | 'yastik';
const PAR: Record<Par, { x: number; w: number }> = { yastik: { x: 480, w: 250 }, fan: { x: 775, w: 180 }, kalas: { x: 1080, w: 300 }, trambolin: { x: 1420, w: 290 } };
const PARCALAR = Object.keys(PAR) as Par[], TABAN = 1462, R = 52, RAF = 560, RAF2 = 800, YER = 1300;
/** Yuvalar: parçanın alt ortası ve oradaki eni. */
const YUVA: { x: number; w: Record<Par, number>; alt: (p: Par) => number; dogru: Par; iz: [number, number, number, number] }[] = [
  { x: 1075, w: { kalas: 400, trambolin: 270, fan: 150, yastik: 270 }, alt: (p) => (p === 'kalas' ? RAF + 70 : RAF + 118), dogru: 'kalas', iz: [1075, RAF + 10, 230, 150] },
  { x: 1730, w: { kalas: 320, trambolin: 330, fan: 180, yastik: 300 }, alt: () => YER + 34, dogru: 'trambolin', iz: [1730, YER - 70, 300, 190] },
  { x: 1945, w: { kalas: 170, trambolin: 170, fan: 165, yastik: 170 }, alt: () => RAF2 + 6, dogru: 'fan', iz: [1945, RAF2 - 88, 175, 175] },
];
const ILK: Nokta = [470, RAF - R], CAN: Nokta = [2300, 640];

function kur(s: Sayfa): () => Promise<void> {
  /** Raf hep aynı kalınlıkta durur: kısa raf, çizimin iki ucunun birleşmesidir. */
  const raf = (x0: number, x1: number, y: number): void => { const [w, h] = s.olcu('raf'), o = 532 / w, F = 532, L = x1 - x0; for (const sol of [true, false]) { const e = s.koy('raf', sol ? x0 : x1 - F, y - h * o * .14, o, 20); e.style.clipPath = sol ? `inset(0 ${F - L / 2 - 1}px 0 0)` : `inset(0 0 0 ${F - L / 2 - 1}px)`; } };
  raf(360, 890, RAF); raf(1260, 1620, RAF); raf(1840, 2230, RAF2); raf(310, 650, 906);
  const [zw, zh] = s.olcu('can'), ZO = 250 / zh, zil = s.koy('can', CAN[0] - zw * ZO / 2, CAN[1] - 70, ZO, 30); zil.style.transformOrigin = '50% 0';
  const [dw, dh] = s.olcu('dugme'), DO = 250 / dw, dug = s.koy('dugme', 480 - 125, 700, DO, 30); dug.style.transformOrigin = '50% 100%'; golgeKoy(s, 2162, TABAN - 12, 480, 40); const DY = 700 + dh * DO / 2;
  const ayi = document.createElement('div'); Object.assign(ayi.style, { left: '2162px', top: TABAN + 'px', width: '0', height: '0', zIndex: '50' }); s.sahne.append(ayi); const yuz: Record<string, HTMLImageElement> = {};
  for (const a of ['ayi-uyur', 'ayi-sasar', 'ayi-pasta']) { const r = yuz[a] = s.resim(a, ayi), [w, h] = s.olcu(a), o = (a === 'ayi-pasta' ? 548 : a === 'ayi-sasar' ? 583 : 556) / h; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: -w * o / 2 + 'px', top: -h * o + 'px', opacity: a === 'ayi-uyur' ? '1' : '0' }); }
  const poz = (a: string): void => { for (const k in yuz) yuz[k].style.opacity = k === a ? '1' : '0'; };
  const iz = YUVA.map((q) => { const [x, y, w, h] = q.iz, ad = w > h * 1.2 ? 'yuva-en' : 'yuva-kare', [yw, yh] = s.olcu(ad), b = w * yh / yw, r = s.resim(ad, s.sahne); Object.assign(r.style, { left: x - w / 2 + 'px', top: y + h / 2 - b + 'px', width: w + 'px', height: b + 'px', zIndex: '15', opacity: '1' }); return r; });
  const top = s.koy('top', -R, -R, 2 * R / s.olcu('top')[0], 60), par = {} as Record<Par, HTMLImageElement>, yeri = {} as Record<Par, number>, dolu: (Par | null)[] = [null, null, null];
  const boy = (p: Par, w: number): number => { const [a, b] = s.olcu(p); return b * w / a; };
  /** Gölge: parçanın ortasından kayma ve gölgenin eni (parçanın enine göre). */
  const GOLGE: Record<Par, [number, number]> = { yastik: [0, .95], fan: [-.14, .85], kalas: [0, .95], trambolin: [0, .95] }, golge = {} as Record<Par, HTMLImageElement>;
  const diz = (p: Par): void => { const y = yeri[p], w = y < 0 ? PAR[p].w : YUVA[y].w[p], h = boy(p, w), x = y < 0 ? PAR[p].x : YUVA[y].x, alt = y < 0 ? TABAN : YUVA[y].alt(p); Object.assign(par[p].style, { left: x - w / 2 + 'px', top: alt - h + 'px', width: w + 'px', height: h + 'px', zIndex: y < 0 ? '70' : '25' }); const [ox, oe] = GOLGE[p], g = golge[p]; Object.assign(g.style, { left: x + w * ox - w * oe / 2 + 'px', top: alt - 8 - w * oe * .148 + 'px', width: w * oe + 'px', height: w * oe * .296 + 'px', zIndex: y < 0 ? '69' : '24', visibility: y < 0 || y === 1 ? '' : 'hidden' }); };
  for (const p of PARCALAR) { golge[p] = golgeKoy(s, 0, 0, 100, 24); par[p] = s.koy(p, 0, 0, 1, 70); yeri[p] = -1; diz(p); par[p].classList.add('yerde'); }
  let bx = 0, by = 0, ba = 0, mesgul = true, yanlis = 0;
  const topKoy = (x: number, y: number): void => { bx = x; by = y; top.style.transform = `translate(${x}px,${y}px) rotate(${ba}deg)`; }; topKoy(...ILK);
  /** Top düz yuvarlanır ya da yay çizer (yay: en üst noktanın ne kadar yukarıda olduğu). */
  const git = async (x: number, y: number, ms: number, yay = 0, kol = 'linear'): Promise<void> => {
    const [x0, y0, a0] = [bx, by, ba], k: Keyframe[] = []; ba += (x - x0) / R * 57;
    for (let i = 0; i <= 14; i++) { const t = i / 14; k.push({ transform: `translate(${x0 + (x - x0) * t}px,${y0 + (y - y0) * t - yay * 4 * t * (1 - t)}px) rotate(${a0 + (ba - a0) * t}deg)` }); }
    topKoy(x, y); await s.biter(top.animate(k, { duration: ms, easing: kol }));
  };
  const ez = (p: Par): void => { void s.biter(par[p].animate([{ scale: '1' }, { scale: '1.12 .72' }, { scale: '.95 1.12' }, { scale: '1' }], { duration: 320 })); };
  /** Top bir yuvaya gelir; yol sürerse null, yoksa ne olduğunu söyler. */
  async function yuva(i: number): Promise<string | null> {
    const p = dolu[i];
    if (i === 0) {
      if (p === 'kalas') { await git(1280, RAF - R, 400); return null; }
      if (p === 'yastik') { await git(1075, RAF - R + 4, 280); ez(p); efekt('lap', .7); efekt('horul'); return 'ma-yastik'; }
      if (p === 'trambolin') { await git(1060, RAF - R, 270); ez(p); efekt('boing'); await git(1060, -260, 430, 0, 'ease-out'); await s.bekle(260); await git(820, YER - R, 520, 0, 'ease-in'); efekt('gum'); await git(700, YER - R, 260, 60); return 'ma-zipla'; }
      if (p === 'fan') { await git(945, RAF - R, 230); efekt('gum', 1.3); salla(par[p], 8); await git(600, RAF - R, 420, 40); return 'ma-carpti'; }
      await git(960, RAF - R, 130); await git(1075, YER - R, 380, 0, 'ease-in'); efekt('gum'); await git(1190, YER - R, 280, 90); return 'ma-dustu';
    }
    if (i === 1) {
      await git(1600, RAF - R, 330); const ust = p ? YER + 34 - boy(p, YUVA[1].w[p]) * (p === 'trambolin' ? .72 : p === 'yastik' ? .6 : .9) - R : YER - R; await git(1725, ust, 420, 0, 'ease-in');
      if (p === 'trambolin') { ez(p); efekt('boing', 1.1); await git(2095, RAF2 - R, 780, 520); efekt('birak'); return null; }
      if (p === 'yastik') { ez(p); efekt('lap', .7); efekt('horul'); return 'ma-yastik'; }
      if (p === 'fan') { efekt('ruzgar'); efekt('gum', 1.2); await git(1480, YER - R, 480, 190); return 'ma-carpti'; }
      efekt('gum'); if (p) salla(par[p], 6); await git(1590, YER - R, 340, 80); return 'ma-yerde';
    }
    if (p === 'fan') { efekt('ruzgar'); salla(par.fan, 5, 600); await git(2235, RAF2 - R, 330, 0, 'ease-in'); await git(CAN[0] - 60, RAF2 - R - 25, 90); return null; }
    await git(2120, RAF2 - R, 260, 26); efekt('tukur'); if (p) salla(par[p], 6); return 'ma-durdu';
  }
  async function calistir(): Promise<void> {
    mesgul = true; s.el.querySelector('.el')?.remove(); efekt('tik', .8); void s.biter(dug.animate([{ scale: '1' }, { scale: '1.12 .8' }, { scale: '1' }], { duration: 220 })); await git(880, RAF - R, 480, 0, 'ease-in');
    let son: string | null = null, i = 0; for (; i < 3; i++) { son = await yuva(i); if (son) break; }
    if (!son) {
      s.bitti = true; efekt('zil'); void s.biter(zil.animate([{ rotate: '0deg' }, { rotate: '24deg' }, { rotate: '-20deg' }, { rotate: '14deg' }, { rotate: '-8deg' }, { rotate: '0deg' }], { duration: 900 })); s.tikSahne(CAN[0] - 10, CAN[1] - 130, 150); await s.bekle(180); poz('ayi-sasar'); efekt('gum'); void git(1900, YER - R, 700, 60); const soz = s.anlat('ma-oldu');
      await s.biter(ayi.animate([{ transform: 'none' }, { transform: 'translateY(-130px)' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 520 })); await s.bekle(500); efekt('pof'); poz('ayi-pasta'); efekt('yasasin'); void s.biter(ayi.animate([{ scale: '.7' }, { scale: '1.1' }, { scale: '1' }], { duration: 320 })); await soz;
      const b = s.anlat('ma-bitti'); await s.biter(ayi.animate([{ transform: 'none' }, { transform: 'translateY(-60px)' }, { transform: 'none' }], { duration: 420, iterations: 2 })); s.tamamla(); await b; return;
    }
    yanlis++; s.sonra(260, () => efekt('gul1')); await Promise.all([s.anlat(son), s.bekle(1000)]); efekt('geri'); await git(...ILK, 520, 180, 'ease-in-out'); efekt('birak'); mesgul = false; s.soru = 'ma-1'; const y = iz[i]; y.classList.add('ipucu'); s.sonra(2050, () => y.classList.remove('ipucu'));
    if (yanlis >= 3) { const d = YUVA[i].dogru, b = kutu(par[d]); par[d].classList.add('ipucu'); s.sonra(2050, () => par[d].classList.remove('ipucu')); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(YUVA[i].iz[0], YUVA[i].iz[1])); }
  }
  const yakin = (x: number, y: number): number => { let en = -1, az = 230; YUVA.forEach((q, i) => { const u = Math.hypot(x - q.iz[0], y - q.iz[1]); if (u < az) { az = u; en = i; } }); return en; };
  const cikar = (p: Par): void => { if (yeri[p] >= 0) { dolu[yeri[p]] = null; iz[yeri[p]].style.opacity = '1'; } yeri[p] = -1; };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; let en: string | null = null, az = 75; for (const p of PARCALAR) { const e = par[p], u = Math.hypot(Math.max(0, Math.abs(x - e.offsetLeft - e.offsetWidth / 2) - e.offsetWidth / 2), Math.max(0, Math.abs(y - e.offsetTop - e.offsetHeight / 2) - e.offsetHeight / 2)); if (u < az) { az = u; en = p; } } return en; },
    cizim: (p) => ({ ad: p, en: PAR[p as Par].w * s.oran, kaynak: par[p as Par], kalk: .65 }),
    tut: (p) => { golge[p as Par].style.visibility = 'hidden'; s.sahne.classList.add('tutuyor'); iz.forEach((e) => e.classList.add('hedef')); },
    ust: (a) => { if (!a) { for (const p of PARCALAR) if (yeri[p] < 0 || yeri[p] === 1) golge[p].style.visibility = ''; s.sahne.classList.remove('tutuyor'); iz.forEach((e) => e.classList.remove('hedef')); } },
    birak: (a, x, y, u) => {
      const p = a as Par, i = yakin(x, y); if (i < 0) { cikar(p); diz(p); par[p].classList.add('yerde'); void u.don(); return; }
      const eski = dolu[i]; if (eski && eski !== p) { cikar(eski); diz(eski); belir(par[eski], 260); } cikar(p); yeri[p] = i; dolu[i] = p; iz[i].style.opacity = '0'; diz(p); par[p].classList.remove('yerde'); u.kaldir(); par[p].classList.remove('tutuldu'); efekt('birak', .9); belir(par[p], 220); if (dolu.every(Boolean)) s.sonra(300, () => s.cagir());
    },
    bos: (_, x, y) => {
      if (mesgul) return; if (Math.abs(x - 480) < 170 && Math.abs(y - DY) < 160) { void calistir(); return; }
      if (Math.abs(x - 2162) < 280 && y > TABAN - 560) { efekt('horul'); salla(ayi, 3); } else if (Math.hypot(x - CAN[0], y - CAN[1]) < 130) { efekt('tik', 1.5); salla(zil, 5); } else { efekt('al'); s.cagir(); }
    },
  });
  s.her(2600, () => { if (!s.bitti && yuz['ayi-uyur'].style.opacity === '1') void yuz['ayi-uyur'].animate([{ scale: '1' }, { scale: '1.02 1.035' }, { scale: '1' }], { duration: 2200, easing: 'ease-in-out' }); });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(dolu.every(Boolean) ? [dug] : [...PARCALAR.filter((p) => yeri[p] < 0).map((p) => par[p]), dug]); };
  return async () => { PARCALAR.forEach((p, i) => belir(par[p], 260, i * 70)); belir(top, 300); efekt('horul'); mesgul = false; s.cagir(); await s.anlat('ma-basla'); if (!mesgul && !tutucu.tutulan && !dolu.some(Boolean)) await s.anlat('ma-1', true); else s.soru = 'ma-1'; };
}
export const makine: Tanim = { ad: 'Uyandırma Makinesi', klasor: 'makine', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
