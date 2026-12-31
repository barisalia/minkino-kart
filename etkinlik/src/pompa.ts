import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay, yumusak } from './tatli';
import { golgeKoy, kareler, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Pompala! (2 yaş, Tatlı Adımlar): yerde pörsük bir dinozor, üstünde uyuyan Bulut. Çocuk pompanın kolunu indirir (ya da dokunur), her basışta dinozor kabarır, Bulut yükselir.
 * Fazla şişince tıpa fırlar: dinozor "pfff" diye odada dolanır, Bulut sırtında. Pörsüyüp iner; ikinci şişirmede ekranın üstünden çıkıp gelir.
 */
/** Bulut'un dinozorun sırtındaki yeri, dinozorun alt ortasından; yatarken ve binerken. */
const SIRT: Nokta[] = [[-10, -165], [-60, -300], [-90, -470], [-60, -560]], EK = 170, ESIK = [0, 2, 5, 8], PATLA = 10, YER: Nokta = [1610, 1385], KINO = 640;
function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni, ustune } = sozSirasi(s), golge = golgeKoy(s, YER[0], YER[1] - 6, 1050, 400, .1); golgeKoy(s, KINO, 1400, 420, 690, .16);
  const hortum = new Esya(s, 'hortum', .72, 420, [.02, .6]), kino = new TuvalKisi(s, { yukari: 'kino-yukari', asagi: 'kino-asagi' }, 'yukari').koy(KINO, 1410, 700); kino.poz('yukari');
  const kap = document.createElement('div'); Object.assign(kap.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', zIndex: '600' }); s.sahne.append(kap);
  const dino = new TuvalKisi(s, { 0: 'dino-0', 1: 'dino-1', 2: 'dino-2', 3: 'dino-3' }, '0').koy(0, 0, 1), bulut = new TuvalKisi(s, { uyur: 'bulut-uyur', tutunur: 'bulut-tutunur', coskun: 'bulut-coskun' }, 'uyur').koy(0, 0, 2); kap.append(dino.el, bulut.el); dino.poz('0'); bulut.poz('uyur');
  let c = 0, dolu = 0, hal = 0, tur = 0, mesgul = true, hazir = true, basili = false, kabar = 0, kez = 0, elde = false, by = SIRT[0][1], bx = SIRT[0][0];
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'pompa', mesgul: mesgul ? '1' : '0', dolu: String(dolu), tur: String(tur), kol: c.toFixed(2) }); };
  const kapKoy = (x: number, y: number, a = 0, o = 1): void => { kap.style.transform = `translate(${x}px,${y}px) rotate(${a}deg) scale(${o})`; };
  const kol = (): void => { const as = c > .5; kino.poz(as ? 'asagi' : 'yukari'); kino.bas(0, as ? .15 * (1 - c) : -.13 * c); };
  /** Bulut hep sırta oturur: hal ve kabarma değişince yeni yerine yaylanır. */
  const bul = (): Nokta => { const [x, y] = SIRT[hal], u = hal < 3 ? SIRT[hal + 1] : [x, y - 60], p = hal < 3 ? (dolu - ESIK[hal]) / (ESIK[hal + 1] - ESIK[hal]) : (dolu - 8) / 2, k = sinirla(p, 0, 1) * .35; return [x + (u[0] - x) * k, y + (u[1] - y) * k + (bulut.simdi === 'uyur' ? 0 : EK)]; };
  /** Hortumun ucu dinozorun kuyruğundaki tıpaya takılıdır, dinozor kabardıkça gerilir; tıpa fırlayınca yere düşer. */
  let takili = 1, nabiz = 0; const HORTUM: Nokta = [728, 1372], TIPA: Nokta[] = [[-456, -113], [-457, -129], [-427, -242], [-437, -348]];
  function hortumCiz(): void {
    takili += ((kez < 0 ? 0 : 1) - takili) * .3; const k = hal < 3 ? sinirla((dolu - ESIK[hal]) / (ESIK[hal + 1] - ESIK[hal]), 0, 1) : (dolu - 8) / 2, [tx, ty] = TIPA[hal], dx = YER[0] + tx * (1 + .03 * k) - HORTUM[0], dy = YER[1] + ty * (1 + .1 * k + kabar * .1) - HORTUM[1];
    const ux = 370 + (dx - 370) * takili, uy = -50 + (dy + 50) * takili; hortum.koy(...HORTUM, Math.atan2(uy, ux) * 180 / Math.PI + 5).bas(Math.hypot(ux, uy) / 366, 1 + .3 * nabiz);
  }
  function dur(): void { const k = hal < 3 ? sinirla((dolu - ESIK[hal]) / (ESIK[hal + 1] - ESIK[hal]), 0, 1) : (dolu - 8) / 2; dino.bas(.03 * k + kabar * .05, .1 * k + kabar * .1); bulut.koy(bx, by); }
  // Bulut'un yeri her karede hedefine yaklaşır; basılınca hoplar.
  const surekli = (): void => { void kareler(s, 4000, () => { hortumCiz(); if (mesgul && kez < 0) return; const [x, y] = bul(); bx += (x - bx) * .22; by += (y - kabar * 60 - by) * .3; dur(); }).then(surekli); };
  async function bas(): Promise<void> {
    dolu++; kez++; hazir = false; efekt('hoh', .8 + dolu * .06, .9); efekt('pof', .9 + dolu * .05, .5);
    void kareler(s, 90, (t) => { nabiz = Math.sin(t * Math.PI); });
    const yeniHal = ESIK.filter((e) => dolu >= e).length - 1; if (yeniHal !== hal) { hal = yeniHal; dino.poz(String(hal)); efekt('blup', 1.1 - hal * .15); if (hal === 1 && !tur) void de('po-balon'); if (hal === 2) { bulut.poz('tutunur'); efekt('boing', 1.1, .7); void yeni('po-kocaman'); } if (hal === 3) efekt('gicir', 1.1, .8); }
    yaz(); if (dolu >= PATLA) { mesgul = true; c = 1; kol(); yaz(); void patla(); return; }
    await kareler(s, 420, (t) => { kabar = yay(t, 1.7); }); kabar = 0;
  }
  async function kendi(): Promise<void> { if (basili) return; basili = true; const c0 = c; await kareler(s, 170, (t) => { c = c0 + (1 - c0) * yumusak(t); kol(); }); if (hazir) void bas(); if (!mesgul) await kareler(s, 210, (t) => { c = 1 - yumusak(t); kol(); }); hazir = true; basili = false; yaz(); }
  async function patla(): Promise<void> {
    // Gerilir, titrer, tıpa fırlar.
    efekt('gicir', 1.4, 1); await kareler(s, 620, (t) => { kabar = .4 * t; dino.el.style.translate = Math.sin(t * 620 / 14) * 9 * t + 'px'; }); dino.el.style.translate = ''; kez = -1; efekt('patlak'); s.sars([[0, 16], [-8, -9], [4, 5]], 320); void yeni('po-puf'); bulut.poz('coskun'); void kareler(s, 260, (t) => { c = 1 - t; kol(); });
    const [x0, y0] = YER, son = tur === 1, ms = son ? 3900 : 3100; efekt('firla', .9); efekt('ruzgar', 1.5, .7); s.sonra(650, () => ustune('po-vuu')); golge.style.opacity = '.06';
    let g = 0; const yol: Nokta[] = son ? [[x0, y0], [2150, 700], [1500, 620], [800, 900], [1080, -180], [1650, -200], [1900, 600], [x0, y0]] : [[x0, y0], [2080, 900], [1650, 640], [1000, 760], [1150, 1120], [1800, 1060], [x0, 800], [x0, y0]];
    const n = yol.length - 1, nok = (u: number): Nokta => { const i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, [a, b, d, e] = [yol[Math.max(0, i - 1)], yol[i], yol[i + 1], yol[Math.min(n, i + 2)]]; return [0, 1].map((q) => .5 * (2 * b[q] + (d[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * f * f + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * f ** 3)) as Nokta; };
    await kareler(s, ms, (t) => {
      const [x, y] = nok(t), h = 3 - Math.min(3, Math.floor(t * 3.99)); if (h !== hal) { hal = h; dino.poz(String(h)); efekt('lap', 1 + (3 - h) * .2, .7); }
      const tit = Math.sin(t * ms / 26) * 7 * (1 - t * .5); kapKoy(x + tit, y + tit * .6, Math.sin(t * Math.PI * (son ? 6 : 4)) * 26 * Math.min(1, (1 - t) * 6), 1 - .3 * Math.sin(Math.min(1, t * 1.05) * Math.PI)); const [a, b] = SIRT[hal]; bx += (a - bx) * .3; by += (b + EK - by) * .3; bulut.koy(bx, by); dino.bas(.03 * tit / 7, -.05 * tit / 7); if (++g % 12 === 0) efekt('titre', 1.3, .25);
    });
    kapKoy(x0, y0); golge.style.opacity = ''; dolu = 0; efekt('gum', 1.1, .7); efekt('pof-yastik'); s.sars([[0, 12], [0, -6]], 260); bulut.poz('coskun'); void kino.bas(); await kareler(s, 620, (t) => { const a = yay(t, 1.8); dino.bas(.08 * a, -.3 * a); bulut.koy(SIRT[0][0], SIRT[0][1] + EK - 60 * Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t)); }); [bx, by] = [SIRT[0][0], SIRT[0][1] + EK]; kez = 0; kabar = 0; efekt('gul1');
    tur++; await s.bekle(500); if (tur === 1) { bulut.poz('tutunur'); void de('po-daha'); mesgul = false; hazir = true; yaz(); s.soru = 'po-daha'; s.cagir(); return; }
    efekt('gul2'); await kareler(s, 1500, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 4)); kino.bas(-.02 * a, .04 * a, 0, -26 * a); bulut.bas(0, .03 * a, 0, -34 * a); }); kino.duz(); bulut.duz(); efekt('yasasin'); s.tamamla(); mesgul = false; yaz();
  }
  let y0 = 0;
  parmak(s, {
    bas(x, y) { if (mesgul || basili) return false; if (s.bitti) { efekt('boing', 1.1); void kareler(s, 500, (t) => { kabar = yay(t); }).then(() => { kabar = 0; }); return false; } if (y < 420 || (x > 1050 && y < 700)) return false; elde = true; y0 = y; efekt('al', .9, .6); return true; },
    sur(_x, y) { if (mesgul || !elde) return; if (y < y0) y0 = y; c = sinirla((y - y0) / 190, 0, 1); kol(); if (c < .35) hazir = true; if (c > .93 && hazir) { void bas(); y0 = Math.max(y0, y - 190); } },
    kalk(_x, _y, _dx, _dy, dokunus) { elde = false; if (mesgul) return; if (dokunus || (hazir && c > .2)) { hazir = true; void kendi(); return; } const c0 = c; basili = true; void kareler(s, 200, (t) => { c = c0 * (1 - yumusak(t)); kol(); }).then(() => { hazir = true; basili = false; yaz(); }); },
  });
  s.cagir = () => { if (!mesgul && !s.bitti && !elde && !basili) s.sirayla([kino.el.firstElementChild as HTMLElement]); };
  s.elYolu = () => (mesgul || s.bitti || elde ? null : [[KINO, 960], [KINO, 1170]]);
  s.her(2600, () => { if (!mesgul && !s.bitti && bulut.simdi === 'uyur') { efekt('horul', 1.3, .35); void kareler(s, 1200, (t) => bulut.bas(0, .05 * Math.sin(t * Math.PI))).then(() => bulut.duz()); } });
  kapKoy(...YER); hortumCiz(); surekli(); yaz(); return async () => { mesgul = false; yaz(); s.cagir(); };
}
export const pompala: Tanim = { ad: 'Pompala!', klasor: 'pompa', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, yan: .5, enAz: [2200, 1400], bitisUst: true, kur };
