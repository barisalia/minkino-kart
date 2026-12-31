import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay, yumusak } from './tatli';
import { golgeKoy, kareler, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Baloncuk! (2 yaş, Tatlı Adımlar): Mila'ya basılınca halkadan baloncuk büyür; basılı tutulursa daha da büyür. Baloncuk parmakla gezer, değdiğini içine alıp havalanır: ördek, şapka, Zıpzıp.
 * Dokununca patlar, içindeki düşer; şapka Zıpzıp'ın kafasına konar. Küçük baloncuk Zıpzıp'ın burnunda patlar. En son havaya bir sürü baloncuk kaçar, hepsi patlatılır.
 */
type Ne = 'ordek' | 'kep' | 'zipzip';
const MILA: Nokta = [560, 1420], HALKA: Nokta = [MILA[0] + 118, MILA[1] - 428], ZX = 2080, ZY = 1430, BOY: Record<Ne, number> = { ordek: 215, kep: 200, zipzip: 370 }, UST = 640;
/** Şapkanın Zıpzıp'ın kafasındaki yeri (ayak ortasından), duruşa göre. */
const KAFA: Record<string, Nokta> = { durur: [4, -575], tepede: [44, -440], iner: [8, -505], basar: [4, -480] };
function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni } = sozSirasi(s);
  golgeKoy(s, MILA[0], MILA[1] - 6, 400, 790, .16); const zGolge = golgeKoy(s, ZX, ZY - 8, 380, 590, .16), mila = new TuvalKisi(s, { bakar: 'mila-bakar', ufler: 'mila-ufler' }, 'bakar', 1.1).koy(...MILA, 800); mila.poz('bakar');
  const z = new TuvalKisi(s, Object.fromEntries(Object.keys(KAFA).map((d) => [d, 'birikinti/zipzip-' + d])), 'durur', .8).koy(ZX, ZY, 600); z.poz('durur');
  const ordek = new Esya(s, 'ordek', 1, 620, [.5, 1]).koy(1130, 1420), kep = new Esya(s, 'kep', 1, 630, [.5, 1]).koy(1580, 1440), GOL: Record<string, HTMLImageElement> = { ordek: golgeKoy(s, 1130, 1412, 260, 580, .16), kep: golgeKoy(s, 1580, 1432, 260, 580, .16) };
  const balon = new Esya(s, 'balon', 1, 1000).goster(false); new Esya(s, 'patlar', 1, 1001).koy(HALKA[0], HALKA[1]).goster(false); let r = 0, bx = 0, by = 0, hx = 0, hy = 0;
  let durum: 'bos' | 'ufler' | 'ucar' | 'dolu' = 'bos', ne: Ne | null = null, mesgul = true, son = false, basili = false, surer = false, u0 = 0, bekleyis = 0, kepli = false; const oldu = new Set<Ne>(), kucuk: { e: Esya; r: number; x: number; y: number; v: number; f: number; var: boolean }[] = [];
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : son ? 'son' : 'ufle', mesgul: mesgul ? '1' : '0', durum, balon: `${Math.round(bx)},${Math.round(by)}`, r: String(Math.round(r)), oldu: [...oldu].join('+'), kucuk: kucuk.filter((k) => k.var).map((k) => `${Math.round(k.x)},${Math.round(k.y)}`).join(' ') }); };
  const kalan = (): Ne[] => (['ordek', 'kep', 'zipzip'] as Ne[]).filter((n) => !oldu.has(n));
  const yeri = (n: Ne): Nokta => (n === 'zipzip' ? [z.x, z.y - 270] : n === 'ordek' ? [ordek.x, ordek.y - 125] : [kep.x, kep.y - 95]);
  const kepTak = (): void => { if (!kepli) return; const [a, b] = KAFA[z.simdi]; kep.koy(z.x + a, z.y + b + 74, -4); };
  /** İçindeki, baloncukla birlikte salınır. */
  const tasi = (n: Ne, x: number, y: number, a: number): void => { if (n === 'zipzip') { z.koy(x, y + 235); kepTak(); } else (n === 'ordek' ? ordek : kep).koy(x, y + (n === 'ordek' ? 125 : 95), a); };
  const ciz = (e: Esya, x: number, y: number, q: number, t: number): void => { const o = q * 2 / e.w, a = Math.sin(t / 210) * .025; e.koy(x, y).bas(o * (1 + a), o * (1 - a)); };
  function patlat(x: number, y: number, q: number, hiz = 1): void { efekt('patlak', hiz * 1.1, .8); const p = new Esya(s, 'patlar', 1, 1001).koy(x, y); void kareler(s, 260, (t) => { const o = q * 2 / p.w * (.7 + .55 * yumusak(t)); p.bas(o, o); p.el.style.opacity = String(1 - t * t); }).then(() => p.el.remove()); }

  // ── üfleme ──
  function uflet(): void { durum = 'ufler'; u0 = performance.now(); r = 24; mila.poz('ufler'); balon.goster(); efekt('hoh', 1.2, .8); yaz(); }
  function bitUfle(): void { durum = 'ucar'; bekleyis = performance.now(); [bx, by] = [HALKA[0] + r * .96, HALKA[1] - r * .3]; hx = bx + 160; hy = UST + 120; mila.poz('bakar'); efekt('blup', 1.5 - r / 420); if (r > 300) void yeni('ba-kocaman'); yaz(); s.cagir(); }
  async function bosPatla(): Promise<void> { mesgul = true; patlat(bx, by, r); balon.goster(false); durum = 'bos'; r = 0; yaz(); await s.bekle(260); mesgul = false; yaz(); s.cagir(); }
  function kap(n: Ne): void { ne = n; durum = 'dolu'; bekleyis = performance.now(); efekt('blup', .8); efekt('sok', 1.4, .5); if (n === 'zipzip') { z.poz('tepede'); zGolge.style.opacity = '.05'; efekt('gul1', 1.1, .7); void yeni('ba-hop'); } else GOL[n].style.opacity = '.05'; hx = sinirla(bx, 560, 2160); hy = UST + (n === 'zipzip' ? 60 : 0); yaz(); }
  async function dusur(): Promise<void> {
    const n = ne!; mesgul = true; patlat(bx, by, r, n === 'zipzip' ? .8 : 1); balon.goster(false); durum = 'bos'; ne = null; oldu.add(n); yaz(); const x0 = bx; void yeni('ba-dustu');
    if (n === 'zipzip') { z.poz('iner'); const y0 = z.y; await kareler(s, 430, (t) => { z.koy(x0, y0 + (ZY - y0) * t * t); kepTak(); }); zGolge.style.left = x0 - 190 + 'px'; zGolge.style.opacity = ''; z.poz('basar'); efekt('gum', 1.1, .7); s.sars([[0, 14], [0, -7]], 240); await kareler(s, 420, (t) => { z.bas(.08 * yay(t), -.15 * yay(t)); kepTak(); }); z.duz(); z.poz('durur'); kepTak(); efekt('gul1'); }
    else if (n === 'ordek') { const y0 = ordek.y, a0 = ordek.aci; await kareler(s, 400, (t) => ordek.koy(x0, y0 + (1420 - y0) * t * t, a0 * (1 - t))); GOL.ordek.style.left = x0 - 130 + 'px'; GOL.ordek.style.opacity = ''; efekt('ordek'); await ordek.ez(.35, 520); efekt('ordek', 1.25, .7); }
    else if (!oldu.has('zipzip') || z.simdi === 'durur') { // şapka Zıpzıp'ın kafasına konar
      const y0 = kep.y; efekt('firla', 1.3, .5); await kareler(s, 720, (t) => { const [a, b] = KAFA.durur; kep.koy(x0 + (z.x + a - x0) * t, y0 + (z.y + b + 74 - y0) * t - 1000 * t * (1 - t), 356 * t); }); kepli = true; kepTak(); efekt('boing', 1.2, .8); await kareler(s, 460, (t) => { z.bas(.05 * yay(t), -.09 * yay(t)); kep.koy(kep.x, z.y + KAFA.durur[1] * (1 - .09 * yay(t)) + 74, -4); }); z.duz(); kepTak(); efekt('gul2', 1.1, .8); GOL.kep.style.opacity = '.0015'; }
    await s.bekle(500); if (kalan().length) { mesgul = false; yaz(); s.cagir(); return; } await suru();
  }
  // ── son: bir sürü baloncuk ──
  async function suru(): Promise<void> {
    son = true; mila.poz('ufler'); efekt('hoh', 1.3); void de('ba-patlat');
    for (let i = 0; i < 9; i++) { const q = [105, 140, 90, 165, 120][i % 5], e = new Esya(s, 'balon', 1, 1000 + i); kucuk.push({ e, r: q, x: HALKA[0], y: HALKA[1], v: 0, f: i * 1.7, var: true }); const k = kucuk[i], tx = 760 + (i * 577) % 1560, ty = 420 + (i * 331) % 700; efekt('blup', 1.1 + (i % 4) * .12, .5); void kareler(s, 1300, (t) => { const u = yumusak(t); if (!k.var) return; k.x = HALKA[0] + (tx - HALKA[0]) * u; k.y = HALKA[1] + (ty - HALKA[1]) * u - 160 * Math.sin(t * Math.PI); k.v = t; }); await s.bekle(150); }
    mila.poz('bakar'); mesgul = false; bekleyis = performance.now(); yaz(); s.cagir();
  }
  async function bitir(): Promise<void> { if (mesgul) return; mesgul = true; for (const k of kucuk) if (k.var) { k.var = false; patlat(k.x, k.y, k.r, 1.3); k.e.el.remove(); await s.bekle(110); } efekt('gul1'); void kareler(s, 1500, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 4)); z.bas(-.02 * a, .03 * a, 0, -60 * a); if (kepli) kep.koy(kep.x, z.y + KAFA.durur[1] * (1 + .03 * a) + 74 - 60 * a, -4); mila.bas(0, .03 * a, 0, -34 * (1 - a) * Math.min(1, (1 - t) * 6)); }).then(() => { z.duz(); mila.duz(); kepTak(); }); await s.bekle(1500); efekt('yasasin'); s.tamamla(); mesgul = false; yaz(); }

  let once = 0, pit = 0; const dongu = (an: number): void => {
    if (!s.yasiyor) return; requestAnimationFrame(dongu); const dt = Math.min(50, an - once); once = an;
    if (durum === 'ufler') { const g = (an - u0) / 1000, enk = basili ? Math.min(1.5, g) : g; r = 40 + 215 * Math.min(1.45, enk) + 14 * Math.sin(an / 60); const tam = kalan().length === 1 && kalan()[0] === 'zipzip' ? 1.45 : .72; ciz(balon, HALKA[0] + r * .96, HALKA[1] - r * .3, r, an); mila.bas(0, -.02 * Math.sin(an / 90)); if ((!basili && g >= tam) || g >= 1.5) { mila.duz(); r = 40 + 215 * Math.min(1.45, enk); bitUfle(); } return; }
    if (durum === 'ucar' || durum === 'dolu') { if (an - pit > 900) { pit = an; efekt('blup', 1.5 + Math.random() * .3, .22); }
      // Çocuk tutmuyorsa baloncuk kendiliğinden en yakın eşyaya süzülür.
      if (durum === 'ucar' && !surer && an - bekleyis > 1500) { const l = kalan().filter((n) => n !== 'zipzip' || r > 300 || kalan().length === 1).map(yeri).sort((a, b) => Math.hypot(a[0] - bx, a[1] - by) - Math.hypot(b[0] - bx, b[1] - by))[0]; if (l) { hx += sinirla(l[0] - hx, -1, 1) * dt * .42; hy += sinirla(l[1] - hy, -1, 1) * dt * .3; } }
      const k = 1 - Math.exp(-dt / (surer ? 70 : 260)), sal = surer ? 0 : Math.sin(an / 620) * 26; bx += (hx - bx) * k; by += (hy + sal - by) * k; if (durum === 'dolu') r += ((BOY[ne!] ?? r) - r) * .12;
      ciz(balon, bx, by, r, an); if (ne) tasi(ne, bx, by, Math.sin(an / 500) * 9);
      if (durum === 'ucar' && !mesgul) for (const n of kalan()) { const [x, y] = yeri(n); if (Math.hypot(x - bx, y - by) < r + (n === 'zipzip' ? 130 : 50)) { if (n === 'zipzip' && r < 290) { void bosPatla(); efekt('hapsu', 1.3, .8); void kareler(s, 480, (t) => { z.bas(.03 * yay(t), -.06 * yay(t)); }).then(() => z.duz()); } else { surer = false; kap(n); } break; } }
      yaz(); return;
    }
    if (son && !s.bitti) { for (const k of kucuk) if (k.var) { const u = k.v; ciz(k.e, k.x + Math.sin(an / 700 + k.f) * 34 * u, k.y + Math.cos(an / 560 + k.f) * 26 * u, k.r, an + k.f * 300); } if (!mesgul && (kucuk.every((k) => !k.var) || an - bekleyis > 16000)) void bitir(); }
  };
  const milada = (x: number, y: number): boolean => x < 900 && y > 640;
  parmak(s, {
    bas(x, y) {
      if (mesgul) return false; if (s.bitti) { efekt('blup', 1.2); patlat(x, y, 110, 1.2); return false; }
      if (son) { const k = kucuk.filter((q) => q.var && Math.hypot(q.x - x, q.y - y) < q.r + 80).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (k) { k.var = false; k.e.el.remove(); patlat(k.x, k.y, k.r, 1 + kucuk.filter((q) => !q.var).length * .07); bekleyis = performance.now(); yaz(); } return false; }
      if (durum === 'bos' && (milada(x, y) || (['ordek', 'kep', 'zipzip'] as Ne[]).some((n) => Math.hypot(yeri(n)[0] - x, yeri(n)[1] - y) < 200))) { basili = true; uflet(); return true; }
      if ((durum === 'ucar' || durum === 'dolu') && Math.hypot(bx - x, by - y) < r + 70) { surer = true; hx = x; hy = y; return true; } return false;
    },
    sur(x, y) { if (surer) { hx = sinirla(x, 300, 2420); hy = sinirla(y, 330, durum === 'dolu' ? 1000 : 1350); } },
    kalk(_x, _y, _dx, _dy, dokunus) { basili = false; if (!surer) return; surer = false; bekleyis = performance.now(); if (dokunus && !mesgul) { if (durum === 'dolu') void dusur(); else if (durum === 'ucar') void bosPatla(); } },
  });
  s.cagir = () => { if (mesgul || s.bitti || basili || surer) return; if (son) s.sirayla(kucuk.filter((k) => k.var).slice(0, 3).map((k) => k.e.el)); else if (durum === 'bos') s.sirayla([mila.el.firstElementChild as HTMLElement]); };
  s.elYolu = () => { if (mesgul || s.bitti || basili || surer) return null; if (son) { const k = kucuk.find((q) => q.var); return k ? [[k.x, k.y - 40], [k.x, k.y]] : null; } if (durum === 'dolu') return [[bx, by - 40], [bx, by]]; if (durum === 'bos') return [[MILA[0], 1120], [MILA[0], 1160]]; return null; };
  s.her(2300, () => { if (!mesgul && z.simdi === 'durur' && !oldu.has('zipzip')) void kareler(s, 420, (t) => { if (z.simdi === 'durur') { z.bas(0, 0, 0, -30 * Math.sin(t * Math.PI)); if (kepli) kep.koy(kep.x, z.y + KAFA.durur[1] + 74 - 30 * Math.sin(t * Math.PI), -4); } }); });
  requestAnimationFrame(dongu); yaz(); return async () => { mesgul = false; yaz(); s.cagir(); await s.anlat('ba-sise'); };
}
export const baloncuk: Tanim = { ad: 'Baloncuk!', klasor: 'baloncuk', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, yan: .5, enAz: [2200, 1200], bitisUst: true, kur };
