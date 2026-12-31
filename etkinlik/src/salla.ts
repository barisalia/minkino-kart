import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay } from './tatli';
import { golgeKoy, kareler, type Sayfa, type Tanim } from './sahne';

/**
 * Salla Salla! (2 yaş, Tatlı Adımlar): Zıpzıp salıncakta. Çocuk salıncağı yana çekip bırakır ya da dokunur, Kino iter. Az sallanınca Zıpzıp kıkırdar;
 * hızlanınca çizmesi fırlar, Kino'nun kafasına konar; en hızlısında salıncak direğin üstünden tam tur döner, Zıpzıp'ın başı döner.
 */
const MIL: [number, number] = [1400, 452], KINO: [number, number] = [560, 1405], G = 8.5;
function kur(s: Sayfa): () => Promise<void> {
  const { yeni, de } = sozSirasi(s);
  golgeKoy(s, KINO[0], KINO[1] - 6, 380, 490, .16); const gol = golgeKoy(s, MIL[0], 1392, 420, 200, .14), [dw] = s.olcu('direk'); s.koy('direk', MIL[0] - dw * .45, 390, .9, 300);
  const kap = document.createElement('div'); Object.assign(kap.style, { position: 'absolute', left: MIL[0] + 'px', top: '0', width: '0', height: '0', transformOrigin: '0 0' });
  // İpler direğin arkasında biter: direğin üstü kesiktir, yalnız tam turda açılır. İplerin boyu, resmin üst şeridi uzatılarak direğin arkasına kadar sürer.
  const kesim = document.createElement('div'); Object.assign(kesim.style, { position: 'absolute', left: '0', top: MIL[1] + 'px', width: '2720px', height: '1300px', overflow: 'hidden', zIndex: '290' }); s.sahne.append(kesim); kesim.append(kap);
  const ip = new Esya(s, 'zipzip-bekler', .92, 0, [.5, 0], kap).koy(0, -330); ip.el.style.clipPath = 'inset(0 0 96% 0)'; ip.bas(1, 10);
  const z = { bekler: new Esya(s, 'zipzip-bekler', .92, 1, [.5, 0], kap).koy(0, 0), guler: new Esya(s, 'zipzip-guler', .92, 2, [.5, 0], kap).koy(0, 0).goster(false) }, kino = new TuvalKisi(s, { iter: 'kino-iter', cizme: 'kino-cizme' }, 'iter', 1.12).koy(...KINO, 500), cizme = new Esya(s, 'cizme', 1, 800).goster(false); kino.poz('iter');
  let a = 0, w = 0, egim = 0, mesgul = true, tutar = false, asama = 0, once = 0, en = 0, izin = true, sonA = 0, sonT = 0, oto = false, isaret = 0, sessiz = 0;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'salla', mesgul: mesgul ? '1' : '0', asama: String(asama), aci: a.toFixed(2) }); };
  const ciz = (): void => { kap.style.transform = `rotate(${-a * 57.2958 + egim}deg)`; const y = Math.cos(a); gol.style.transform = `translateX(${Math.sin(a) * 800}px) scale(${.55 + .45 * Math.max(0, y)})`; gol.style.opacity = String(.2 * Math.max(.1, y)); };
  /** Bacaklar geride kalır: gövde hıza göre hafifçe yana yatar. */
  const govde = (): void => { const q = sinirla(-w * 1.5, -7, 7); egim = q * .35; for (const e of [z.bekler, z.guler]) { e.bas(1, 1 + Math.min(.03, Math.abs(w) * .008)); } };
  const dongu = (an: number): void => {
    if (!s.yasiyor) return; requestAnimationFrame(dongu); const dt = Math.min(40, an - once) / 1000; once = an; if (oto) return;
    if (!tutar) { w += (-G * Math.sin(a) - (Math.abs(a) > .95 && a * w > 0 ? 9 : .16) * w) * dt; a += w * dt; if (Math.abs(a) < .012 && Math.abs(w) < .03) a = w = 0; } const g = Math.sqrt(a * a + w * w / G); if (!tutar) en = Math.max(en, g); ciz(); govde();
    // Her geçişte ip gıcırdar.
    const yon = Math.sign(a); if (!tutar && yon && yon !== isaret) { isaret = yon; if (g > .12) { efekt('gicir', .8 + g * .35, Math.min(.6, g * .7)); if (g > .45) efekt('ruzgar', 1.6, .3); } }
    if (tutar || mesgul || !izin || s.bitti) return;
    if (asama === 0 && en > .28) { izin = false; asama = 1; yaz(); efekt('gul2'); s.sonra(900, () => { void de('sl-daha'); izin = true; en = 0; s.soru = 'sl-daha'; s.cagir(); }); }
    else if (asama === 1 && en > .62 && Math.abs(a) > .3 && a * w > 0) { izin = false; void cizmeUc(); }
    else if (asama === 2 && en > .62 && a > 0 && w > 1.2) { izin = false; void takla(); }
  };
  async function cizmeUc(): Promise<void> {
    asama = 2; mesgul = true; yaz(); z.bekler.goster(false); z.guler.goster(); const L = 760, x0 = MIL[0] + Math.sin(a) * L, y0 = MIL[1] + Math.cos(a) * L; cizme.goster().koy(x0, y0, 0); efekt('sok', 1.1); efekt('firla', 1, .7); const tx = KINO[0] - 8, ty = KINO[1] - 640;
    await kareler(s, 1050, (t) => cizme.koy(x0 + (tx - x0) * t, y0 + (ty - y0) * t - 1500 * t * (1 - t), -(720 + 180) * t)); cizme.goster(false); kino.poz('cizme'); efekt('boing', .9); efekt('lap', .8, .6); void kareler(s, 560, (t) => kino.bas(.09 * yay(t), -.2 * yay(t))).then(() => kino.duz()); await s.bekle(420); efekt('gul1', 1.1); await s.bekle(1100); void de('sl-daha'); mesgul = false; en = 0; izin = true; yaz(); s.cagir();
  }
  async function takla(): Promise<void> {
    asama = 3; mesgul = true; oto = true; let acik = false; const ac = (v: boolean): void => { if (v === acik) return; acik = v; kesim.style.overflow = v ? 'visible' : 'hidden'; ip.goster(!v); }; yaz(); void yeni('sl-uctu'); efekt('firla', .8); const a0 = a, tur = Math.PI * 4; let k = 0;
    await kareler(s, 2500, (t) => { a = a0 + (tur - a0) * (t < .85 ? t / .85 * .93 : .93 + .07 * Math.sin((t - .85) / .15 * Math.PI / 2)); w = 6; ac(Math.cos(a) < .45); ciz(); govde(); if (a / Math.PI > k + 1) { k++; efekt('ruzgar', 1.3 + k * .1, .7); if (k % 2) kino.bas(0, .06); else kino.duz(); } }); kino.duz(); a = 0; w = 1.1; oto = false; ac(false); efekt('gicir', .7, .7); s.sars([[8, 6], [-6, -4]], 220); await s.bekle(900); void yeni('sl-dondum');
    await kareler(s, 1700, (t) => { const q = Math.sin(t * Math.PI * 5) * (1 - t); egim = 6 * q; ciz(); kino.bas(0, .02 * Math.abs(q), 4 * q); }); kino.duz(); efekt('gul1'); await kareler(s, 900, (t) => kino.bas(0, .03 * Math.abs(Math.sin(t * Math.PI * 3)), 0, -40 * Math.abs(Math.sin(t * Math.PI * 3)))); kino.duz(); efekt('yasasin'); s.tamamla(); mesgul = false; yaz();
  }
  async function it(): Promise<void> {
    if (oto) return; efekt('hop', .9, .6); const guc = [1.25, 2.5, 3.2, 1.6][asama], x0 = KINO[0]; mesgul = true; await kareler(s, 240, (t) => { kino.koy(x0 + 330 * t, KINO[1]); kino.bas(0, 0, 0, -50 * Math.sin(t * Math.PI)); }); efekt('lap', .9, .8); if (!tutar) w = Math.max(w, 0) + guc; void kareler(s, 320, (t) => { kino.koy(x0 + 330 * (1 - t), KINO[1]); }).then(() => { mesgul = false; yaz(); }); if (w < 0) w = guc;
  }
  parmak(s, {
    bas(x, y) { if (mesgul || oto) return false; const zx = MIL[0] + Math.sin(a) * 560, zy = MIL[1] + Math.cos(a) * 560; if (x < 860 && y > 760) { void it(); return false; } if (Math.hypot(zx - x, zy - y) > 420) return false; tutar = true; w = 0; sonA = a; sonT = performance.now(); efekt('al', .9, .6); return true; },
    sur(x, y, dx, dy) { if (!tutar || Math.hypot(dx, dy) < 26) return; const q = sinirla(Math.atan2(x - MIL[0], Math.max(140, y - MIL[1])), -1.1, 1.1), an = performance.now(); w = w * .6 + .4 * sinirla((q - sonA) / Math.max(.008, (an - sonT) / 1000), -5, 5); a = q; sonA = q; sonT = an; if (Math.abs(q) > .5 && an - sessiz > 700) { sessiz = an; efekt('gicir', 1.1, .5); } },
    kalk(_x, _y, _dx, _dy, dokunus) { tutar = false; if (performance.now() - sonT > 90) w = 0; w = sinirla(w, -2.6, 2.6); if (dokunus) { void it(); return; } en = 0; efekt('kayma', 1.2, .5); },
  });
  s.cagir = () => { if (mesgul || s.bitti || tutar || !izin) return; s.sirayla([z[asama < 2 ? 'bekler' : 'guler'].el]); };
  s.elYolu = () => (mesgul || s.bitti || tutar || !izin || Math.abs(a) > .25 ? null : [[MIL[0], 1050], [MIL[0] + 420, 940]]);
  ciz(); requestAnimationFrame(dongu); yaz(); return async () => { mesgul = false; a = .1; yaz(); s.cagir(); await s.anlat('sl-salla'); };
}
export const sallaSalla: Tanim = { ad: 'Salla Salla!', klasor: 'salla', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, enAz: [2200, 1300], bitisUst: true, kur };
