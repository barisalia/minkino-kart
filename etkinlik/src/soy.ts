import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay } from './tatli';
import { golgeKoy, kareler, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kabuğunu Soy (2 yaş, Tatlı Adımlar): çocuk muzun kabuğunu aşağı çeker, dilim dilim açılır. İçini Kino da Bulut da sever; kabuğu yalnız Bulut yer, Kino'ya verilirse geri tükürür.
 * Sonra mısır gelir. En son kocaman bir muz: her çekişte kıkırdar, kabuğu açılınca içinden Lokum çıkar.
 */
type Kim = 'kino' | 'bulut'; type Ne = 'muz' | 'misir' | 'dev';
const X: Record<Kim, number> = { kino: 600, bulut: 2110 }, MASA = 1085, YER: Nokta = [1360, 1400], AGIZ: Record<Kim, Nokta> = { kino: [600, 790], bulut: [2110, 800] };
function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni } = sozSirasi(s);
  const kisi: Record<Kim, TuvalKisi> = {
    kino: new TuvalKisi(s, Object.fromEntries(['bekler', 'kirp', 'guler', 'bende', 'acik', 'hap', 'cig', 'buzuk', 'titre', 'ferah'].map((d) => [d, 'limon/kino-' + d])), 'bekler').koy(X.kino, MASA, 300),
    bulut: new TuvalKisi(s, { bekler: 'bulut-bakar', acik: 'bulut-acik', cig: 'bulut-cigner' }, 'bekler', 1.04).koy(X.bulut, MASA, 300),
  }; kisi.kino.poz('bekler'); kisi.bulut.poz('bekler');
  // Masanın önü kişilerin üstüne gelir: fonun masadan aşağısı bir kez daha durur.
  const masa = s.resim('fon', s.sahne); Object.assign(masa.style, { position: 'absolute', zIndex: '400', clipPath: 'inset(66.1% 0 0 0)' }); s.yerlesince = () => { const f = (s.sahne.firstElementChild as HTMLElement).style; Object.assign(masa.style, { left: f.left, top: f.top, width: f.width, height: f.height }); };
  const golge = golgeKoy(s, YER[0], YER[1] - 8, 330, 480, .16);
  const dort = (ad: string): Record<string, string> => Object.fromEntries([0, 1, 2, 3].map((i) => [i, `${ad}-${i}`])), z = 500;
  const meyve: Record<Ne, TuvalKisi> = { muz: new TuvalKisi(s, dort('muz'), '0').koy(...YER, z), misir: new TuvalKisi(s, dort('misir'), '0').koy(...YER, z), dev: new TuvalKisi(s, dort('muz'), '0', 1.22).koy(...YER, z) };
  const ic = { muz: new Esya(s, 'muz-ic', 1, 620, [.5, .6]).goster(false), misir: new Esya(s, 'misir-ic', 1, 620, [.5, .6]).goster(false) }, kabuk = { muz: new Esya(s, 'muz-kabuk', 1, 610, [.5, .7]).goster(false), misir: new Esya(s, 'misir-kabuk', 1, 610, [.5, .7]).goster(false) };
  const lokum = new TuvalKisi(s, { var: 'lokum' }, 'yok', .94).koy(YER[0], YER[1] + 6, 640); for (const q of [meyve.misir, meyve.dev]) q.el.style.visibility = 'hidden';
  const SIRA: Ne[] = ['muz', 'misir', 'dev']; let no = 0, hal = 0, mesgul = true, tutulan: Esya | null = null, cekis = false, kendiCek = false, cy = 0, fx = 0, fy = 0; const kalan = new Set<'ic' | 'kabuk'>();
  const ne = (): Ne => SIRA[no], m = (): TuvalKisi => meyve[ne()], parca = (q: 'ic' | 'kabuk'): Esya => (q === 'ic' ? ic : kabuk)[ne() as 'muz' | 'misir'];
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : kalan.size ? 'ver' : 'soy', mesgul: mesgul ? '1' : '0', ne: ne(), hal: String(hal), kalan: [...kalan].join('+') }); };
  const serbest = (): void => { mesgul = false; yaz(); s.cagir(); };
  /** Çekilen kabuk gerilir: meyve öne eğilip uzar. */
  const ger = (q: number): void => { const y = hal % 2 ? 1 : -1; m().bas(-.03 * q, .05 * q, y * 3.5 * q, 0); };
  async function soyul(): Promise<void> {
    mesgul = true; hal++; m().poz(String(hal)); efekt('yapis', .9 + hal * .12); efekt('hisir', 1.2, .6); if (ne() === 'dev') { efekt('gul2', 1.15 + hal * .06, .8); }
    yaz(); await kareler(s, 460, (t) => { const a = yay(t, 1.8); m().bas(-.05 * a, .09 * a, (hal % 2 ? -5 : 5) * a, 0); }); m().duz();
    if (hal < 3) { serbest(); return; } if (ne() === 'dev') { await ceE(); return; }
    // İçi "pıt" diye çıkar, kabuğu masada kalır.
    await s.bekle(180); const h3 = s.olcu(ne() + '-3')[1], i = parca('ic'), k = parca('kabuk'), ust = YER[1] - h3; m().el.style.visibility = 'hidden'; k.goster().koy(YER[0], YER[1] - k.h * .3, 0); i.z(605).goster().koy(YER[0], ust + i.h * .6, 0); efekt('sok', 1.2);
    kalan.add('ic').add('kabuk'); void k.ez(.2); await i.git(YER[0] - 250, YER[1] - i.h * .42, 420, 130, -10); i.z(620); efekt('birak'); void k.git(YER[0] + 170, k.y, 260); await i.ez(.16); golge.style.opacity = '.0015'; void de('so-istiyorum'); kisi.kino.poz('bende'); s.sonra(900, () => { if (kisi.kino.simdi === 'bende') kisi.kino.poz('bekler'); }); serbest();
  }
  async function cigne(kim: Kim, kac: number): Promise<void> { for (let i = 0; i < kac; i++) { efekt('cigne', kim === 'bulut' ? 1.15 : .95, .8); await kareler(s, 250, (t) => { const a = Math.sin(t * Math.PI); kisi[kim].bas(.018 * a, -.03 * a); }); } kisi[kim].duz(); }
  async function ver(q: 'ic' | 'kabuk', kim: Kim): Promise<void> {
    mesgul = true; yaz(); const e = parca(q), k = kisi[kim], [ax, ay] = AGIZ[kim]; k.poz('acik'); await e.git(ax, ay, 230, 40, e.aci); void kareler(s, 130, (t) => e.bas(1 - .8 * t, 1 - .8 * t)); await s.bekle(120); e.goster(false).bas(); efekt('ham');
    if (kim === 'kino' && q === 'kabuk') {
      // Kabuk Kino'ya göre değil: yüzü buruşur, geri tükürür.
      k.poz('cig'); await cigne('kino', 2); k.poz('buzuk'); efekt('boing', .8, .6); await kareler(s, 750, (t) => k.bas(0, 0, Math.sin(t * 750 / 19) * 1.3, 0)); k.poz('titre'); efekt('tukur'); e.goster().koy(ax + 60, ay, 0); await e.git(YER[0] + 170, YER[1] - e.h * .3, 520, 260, 360); e.koy(e.x, e.y, 0); efekt('lap', 1.1); await e.ez(.22); efekt('gul2', 1.1, .6); k.duz(); k.poz('bekler'); serbest(); return;
    }
    kalan.delete(q); yaz(); k.poz('cig'); if (kim === 'bulut' && q === 'kabuk') void yeni('so-kitir'); await cigne(kim, 4); if (q === 'ic') { if (kim === 'kino') { void yeni('so-mmm'); k.poz('ferah'); } else efekt('gul1', 1.2, .7); }
    await kareler(s, 520, (t) => k.bas(0, .04 * Math.sin(t * Math.PI), 0, -20 * Math.sin(t * Math.PI))); k.duz(); await s.bekle(450); k.poz('bekler'); if (kalan.size) { serbest(); return; } await gelsin();
  }
  /** Sıradaki, yukarıdan masaya düşer. */
  async function gelsin(): Promise<void> {
    no++; hal = 0; yaz(); const q = m(); q.poz('0'); q.koy(YER[0], YER[1], z); q.el.style.visibility = 'visible'; golge.style.opacity = ''; const dev = ne() === 'dev'; efekt('firla', dev ? .7 : 1.1, .6);
    await kareler(s, 420, (t) => q.bas(0, 0, 0, -1500 * (1 - t * t))); efekt(dev ? 'gum' : 'gum-tahta', 1, .8); if (dev) s.sars([[0, 16], [-6, -9], [3, 4]], 300); else void yeni('so-misir'); for (const k of [kisi.kino, kisi.bulut]) void kareler(s, 460, (t) => k.bas(0, 0, 0, (dev ? -70 : -26) * Math.sin(t * Math.PI))).then(() => k.duz());
    await kareler(s, 460, (t) => q.bas(.08 * yay(t), -.16 * yay(t))); q.duz(); if (dev) efekt('gul2', 1.3, .7); serbest();
  }
  async function ceE(): Promise<void> {
    mesgul = true; m().el.style.visibility = 'hidden'; lokum.poz('var'); efekt('firla', 1.2); void yeni('so-cee'); s.sars([[0, 10], [0, -5]], 200); kisi.kino.poz('guler'); kisi.bulut.poz('acik'); await kareler(s, 760, (t) => { const a = yay(t, 1.9); lokum.bas(.09 * a, -.24 * a); }); efekt('gul1'); s.sonra(500, () => efekt('gul2', 1.2));
    await kareler(s, 2300, (t) => { const a = Math.sin(t * Math.PI * 7), b = Math.abs(a); lokum.bas(-.01 * b, .03 * b, 3 * a, 0); kisi.kino.bas(0, .02 * b, 0, -16 * b); kisi.bulut.bas(0, .02 * b, 0, -14 * (1 - b)); }); for (const k of [lokum, kisi.kino, kisi.bulut]) k.duz(); efekt('yasasin'); s.tamamla(); mesgul = false; yaz();
  }
  const kime = (x: number, y: number): Kim | null => (y > 1250 ? null : Math.abs(x - X.kino) < 380 ? 'kino' : Math.abs(x - X.bulut) < 380 ? 'bulut' : null);
  parmak(s, {
    bas(x, y) {
      if (mesgul || kendiCek) return false; if (s.bitti) { efekt('gul2', 1.2); void kareler(s, 500, (t) => lokum.bas(0, 0, 0, -50 * Math.sin(t * Math.PI))); return false; }
      if (kalan.size) { const l = [...kalan].map(parca).filter((e) => e.ustunde(x, y, 70)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)); if (!l[0]) return false; tutulan = l[0]; fx = tutulan.x - x; fy = tutulan.y - y; tutulan.z(900); efekt('al'); return true; }
      if (Math.abs(x - YER[0]) > 420 || y < 300) return false; cekis = true; cy = y; efekt('al', .9, .6); return true;
    },
    sur(x, y) {
      if (tutulan) { const vx = x + fx - tutulan.x; tutulan.koy(x + fx, sinirla(y + fy, 300, 1420), sinirla(vx * .4, -16, 16)); for (const k of ['kino', 'bulut'] as Kim[]) kisi[k].poz(kime(tutulan.x, tutulan.y) === k ? 'acik' : 'bekler'); return; }
      if (!cekis || mesgul) return; if (y < cy) cy = y; const q = (y - cy) / 210; ger(sinirla(q, 0, 1)); if (q >= 1) { cy = y; if (hal === 2) cekis = false; void soyul(); }
    },
    kalk(_x, _y, _dx, _dy, dokunus) {
      const e = tutulan; if (e) { tutulan = null; e.z(e === parca('ic') ? 620 : 610); const q = e === parca('ic') ? 'ic' : 'kabuk', k = dokunus ? (q === 'ic' ? 'kino' : 'bulut') : kime(e.x, e.y); if (k) { void ver(q, k); return; } mesgul = true; kisi.kino.poz('bekler'); kisi.bulut.poz('bekler'); void (async () => { await e.git(YER[0] + (q === 'ic' ? -250 : 170), YER[1] - e.h * (q === 'ic' ? .42 : .3), 260); efekt('birak'); await e.ez(.15); serbest(); })(); return; }
      if (!cekis) return; cekis = false; if (mesgul) return; if (dokunus || (_dy > 60)) { kendiCek = true; void kareler(s, 260, (t) => ger(t)).then(() => { kendiCek = false; void soyul(); }); } else { m().duz(); s.cagir(); }
    },
  });
  s.cagir = () => { if (mesgul || s.bitti || tutulan || cekis) return; s.sirayla(kalan.size ? [...kalan].map((q) => parca(q).el) : [m().el.firstElementChild as HTMLElement]); };
  s.elYolu = () => { if (mesgul || s.bitti || tutulan || cekis) return null; if (!kalan.size) return [[YER[0] + 40, 700], [YER[0] + 120, 1080]]; const q = kalan.has('ic') ? 'ic' : 'kabuk', e = parca(q); return [e.orta(), AGIZ[q === 'ic' ? 'kino' : 'bulut']]; };
  s.her(1500, () => { if (mesgul || s.bitti || tutulan || cekis || kalan.size) return; if (ne() === 'dev') { efekt('gul2', 1.35, .35); void kareler(s, 620, (t) => { if (!cekis && !mesgul) m().bas(0, 0, 3.5 * Math.sin(t * Math.PI * 4) * (1 - t)); }); } else void kareler(s, 480, (t) => { if (!cekis && !mesgul) m().bas(0, .03 * Math.sin(t * Math.PI)); }); });
  s.her(2900, () => { const k = kisi.kino; if (!mesgul && k.simdi === 'bekler') { k.poz('kirp'); s.sonra(130, () => { if (k.simdi === 'kirp') k.poz('bekler'); }); } });
  meyve.muz.poz('0'); yaz(); return async () => { serbest(); await s.anlat('so-muz'); };
}
export const kabukSoy: Tanim = { ad: 'Kabuğunu Soy', klasor: 'soy', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .75, yan: .5, enAz: [2200, 1010], bitisUst: true, kur };
