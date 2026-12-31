import { efekt } from './ses';
import { belir, dokun, golgeKoy, Kisi, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Balığı Kim Yedi: altı kedi, üç özellik (renk, şapka, gözlük). Çocuk ipucuna uymayanları eve yollar; sona kalan hırsızdır.
 * Yanlış yollanan kedi gerçekten gider ve tabağa yeni balık gelir: balık yine yenirse hırsız kalanların arasındadır, kimse dokunmazsa giden hırsızdır.
 * Son vakada ipuçları tek cümlede gelir, hırsız doğrudan bulunur.
 */
type Kedi = 't-sg' | 't-s' | 't-g' | 'g-sg' | 'g-g' | 'g-s';
const KEDILER: Kedi[] = ['t-sg', 'g-g', 't-s', 'g-sg', 't-g', 'g-s'], OZ = { turuncu: (k: Kedi) => k[0] === 't', sapka: (k: Kedi) => k.includes('s'), gozluk: (k: Kedi) => k.slice(2).includes('g') };
type Ipucu = { ses: string; uyar: (k: Kedi) => boolean };
const VAKA: { hirsiz: Kedi; ipucu: Ipucu[]; tek?: boolean }[] = [
  { hirsiz: 't-s', ipucu: [{ ses: 'kd-sapkali', uyar: OZ.sapka }, { ses: 'kd-turuncu', uyar: OZ.turuncu }, { ses: 'kd-gozluksuz', uyar: (k) => !OZ.gozluk(k) }] },
  { hirsiz: 'g-g', ipucu: [{ ses: 'kd-sapkasiz', uyar: (k) => !OZ.sapka(k) }, { ses: 'kd-degil', uyar: (k) => !OZ.turuncu(k) }] },
  { hirsiz: 'g-sg', ipucu: [{ ses: 'kd-tek', uyar: (k) => k === 'g-sg' }], tek: true },
];
const XO = [-2.5, -1.5, -.5, .5, 1.5, 2.5];

function kur(s: Sayfa): () => Promise<void> {
  const O = .6, kedi = Object.fromEntries(KEDILER.map((k) => { const q = new Kisi(s, k, ['', 'balik', 'git'], O); q.poz(''); q.golgeli(250, -10, 14); return [k, q]; })) as Record<Kedi, Kisi>;
  const arya = new Kisi(s, 'arya', ['ara', 'bul'], .66); arya.poz('ara'); arya.golgeli(330, 0, 12); golgeKoy(s, 668, 898, 330, 29);
  const [bw, bh] = s.olcu('balik'), balik = s.koy('balik', 668 - 180, 800 - 180 * bh / bw, 360 / bw, 30), kilcik = s.koy('kilcik', 668 - 180, 800 - 180 * bh / bw, 360 / bw, 31); kilcik.style.opacity = '0';
  const yerler: Record<string, [number, number]> = {};
  s.yerlesince = () => { const a = Math.max(s.gor.x0, 60) + 620, b = Math.min(s.gor.x1, 2660) - 60, d = (b - a) / 6, m = (a + b) / 2; KEDILER.forEach((k, i) => { yerler[k] = [m + XO[i] * d, i % 2 ? 1180 : 1440]; if (!giden.has(k)) kedi[k].koy(...yerler[k]); }); arya.koy(s.gor.x0 + (s.gor.x1 - s.gor.x0 > 2400 ? 330 : 300), 1455); };
  let v = 0, i = 0, mesgul = true, yanlis = 0, yineDendi = false; const giden = new Set<Kedi>();
  const kalan = (): Kedi[] => KEDILER.filter((k) => !giden.has(k)), ip = (): Ipucu => VAKA[v].ipucu[i];
  const bul = (x: number, y: number): Kedi | null => { let en: Kedi | null = null, az = 1e9; for (const k of kalan()) { const q = kedi[k], u = Math.hypot(x - q.x, (y - (q.y - 190)) * .8); if (Math.abs(x - q.x) < 165 && y > q.y - 440 && y < q.y + 40 && u < az) { az = u; en = k; } } return en; };
  async function yolla(k: Kedi): Promise<void> {
    giden.add(k); const q = kedi[k]; q.poz('git').style.scale = '1 1'; efekt('miyav', .85 + Math.random() * .4);
    const z = q.el.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 230, iterations: Infinity }); await q.git([s.gor.x1 + 320, q.y], (s.gor.x1 + 320 - q.x) * .75); z.cancel(); if (giden.has(k)) q.gizle();
  }
  async function yakala(k: Kedi): Promise<void> {
    mesgul = true; const q = kedi[k]; arya.poz('bul'); efekt('gum', 1.3); q.poz('balik'); void q.zipla(70, 'balik'); const soz = s.anlat('kd-yakala' + (v + 1)); s.sonra(650, () => efekt('gegir')); s.sonra(900, () => { efekt('gul1'); efekt('gul2'); });
    s.tikSahne(q.x + 110, q.y - 60, 150).style.zIndex = '1600'; void arya.zipla(80, 'bul'); await Promise.all([soz, s.bekle(1500)]); s.sahne.querySelectorAll('img[src*="tik"]').forEach((t) => t.remove()); v++; i = 0; yanlis = 0;
    if (v === VAKA.length) { s.bitti = true; for (const x of KEDILER) { giden.delete(x); kedi[x].poz(x === k ? 'balik' : ''); kedi[x].koy(...yerler[x]); belir(kedi[x].el, 260); } balik.style.opacity = '1'; kilcik.style.opacity = '0'; belir(balik); const son = s.anlat('kd-bitti'); efekt('yasasin'); await Promise.all([arya.zipla(120, 'bul'), ...KEDILER.map((x, j) => s.bekle(j * 60).then(() => kedi[x].zipla(90)))]); s.tamamla(); await son; return; }
    arya.poz('ara'); await vaka();
  }
  /** Yeni balık gelir, göz açıp kapayınca kılçık kalır. */
  async function vaka(): Promise<void> {
    for (const k of KEDILER) { if (giden.has(k)) { giden.delete(k); kedi[k].el.getAnimations().forEach((a) => a.cancel()); kedi[k].koy(...yerler[k]); belir(kedi[k].el, 260); } kedi[k].poz(''); }
    kilcik.style.opacity = '0'; balik.style.opacity = '1'; belir(balik, 260); efekt('birak'); await s.bekle(620); efekt('ham'); balik.style.opacity = '0'; kilcik.style.opacity = '1'; salla(kilcik, 12); await s.bekle(260); mesgul = false; s.cagir(); if (v === 0) await s.anlat('kd-basla'); if (!giden.size && !mesgul) await s.anlat(ip().ses, true); else s.soru = ip().ses;
  }
  dokun(s, (x, y) => {
    const k = bul(x, y); if (!k) { if (Math.abs(x - arya.x) < 150 && y > arya.y - 560) { efekt('gul2'); void arya.zipla(60); } else { efekt('al'); s.cagir(); } return; } if (mesgul) { salla(kedi[k].el, 4); return; }
    const p = ip();
    if (VAKA[v].tek) { if (p.uyar(k)) void yakala(k); else void itiraz(k); return; }
    if (p.uyar(k)) { if (kalan().length === 1) void yakala(k); else void itiraz(k); return; }
    void yolla(k);
    if (kalan().some((q) => !p.uyar(q))) return;
    // Bu ipucuna uymayan kalmadı.
    yanlis = 0; if (i < VAKA[v].ipucu.length - 1) { i++; mesgul = true; efekt('tik'); void arya.zipla(50); s.sonra(420, () => { mesgul = false; s.cagir(); void s.anlat(ip().ses, true); }); } else { mesgul = true; s.sonra(520, () => void yakala(VAKA[v].hirsiz)); }
  });
  async function itiraz(k: Kedi): Promise<void> {
    yanlis++; mesgul = true;
    if (VAKA[v].tek) { efekt('miyav', .7); salla(kedi[k].el, 6, 520); s.sonra(420, () => efekt('gul2')); await s.anlat(ip().ses + '-yok'); } else await dene(k);
    mesgul = false; await s.anlat(ip().ses, true); if (yanlis < 2 || mesgul) return;
    const g = VAKA[v].tek ? [VAKA[v].hirsiz] : kalan().filter((q) => !ip().uyar(q)); for (const q of g) { kedi[q].el.classList.add('ipucu'); s.sonra(2050, () => kedi[q].el.classList.remove('ipucu')); }
    if (yanlis >= 3 && g[0]) { const q = kedi[g[0]], p = s.ekranda(q.x + 40, q.y - 150); void s.elGoster([p[0] + 50, p[1] + 70], p); }
  }
  /** Kalması gereken kedi yollandı: yeni balık gelir, kimin yediği görülür, kedi söylenerek döner. */
  async function dene(k: Kedi): Promise<void> {
    const hirsiz = k === VAKA[v].hirsiz, q = kedi[k], gitti = yolla(k); await s.bekle(420);
    kilcik.style.opacity = '0'; balik.style.opacity = '1'; belir(balik, 260); efekt('birak'); await s.bekle(620);
    if (hirsiz) { kalan().forEach((a, j) => s.sonra(j * 90, () => salla(kedi[a].el, 3, 420))); await Promise.all([s.anlat('kd-dokunmadi'), gitti]); }
    else { efekt('ham'); balik.style.opacity = '0'; kilcik.style.opacity = '1'; salla(kilcik, 12); s.sonra(300, () => efekt('gul2')); await Promise.all([yineDendi ? s.bekle(250) : s.anlat('kd-yine'), gitti]); yineDendi = true; }
    giden.delete(k); q.el.getAnimations().forEach((a) => a.cancel()); q.koy(s.gor.x1 + 320, yerler[k][1]); q.poz('git').style.scale = '-1 1'; efekt('miyav', .7);
    const z = q.el.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 230, iterations: Infinity }); await q.git(yerler[k], (s.gor.x1 + 320 - yerler[k][0]) * .5); z.cancel();
    if (hirsiz) { efekt('ham'); balik.style.opacity = '0'; kilcik.style.opacity = '1'; salla(kilcik, 12); q.poz('balik'); void q.zipla(50, 'balik'); s.sonra(380, () => { efekt('gegir'); efekt('gul1'); }); await s.bekle(900); }
    q.poz(''); void q.zipla(30, ''); await s.anlat(ip().ses + '-yok');
  }
  s.cagir = () => { if (!mesgul) s.sirayla(kalan().map((k) => kedi[k].el)); };
  return vaka;
}
export const kedi: Tanim = { ad: 'Balığı Kim Yedi?', klasor: 'kedi', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .95, yan: .35, kur };
