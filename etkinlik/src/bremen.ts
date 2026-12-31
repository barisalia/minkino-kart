import { efekt } from './ses';
import { belir, golgeKoy, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Mızıkacılar: dört arkadaş üst üste çıkıp pencereye yetişir. Ağır olan alta gelmezse alttaki ezilir, kule devrilir.
 * Kule kurulunca her hayvana dokunulur, hep birlikte bağırınca kurabiyeleri yiyen Zıpzıp kaçar.
 */
type Hayvan = 'esek' | 'kopek' | 'kedi' | 'horoz';
/** h boyu, sirt ayaktan sırta yükseklik, sx sırtın ortası ve ax ayakların ortası (çizimin ortasından), agir ağırlık sırası, ev beklediği yer. */
const H: Record<Hayvan, { h: number; sirt: number; sx: number; ax: number; agir: number; ev: Nokta; ses: string }> = {
  esek: { h: 700, sirt: 312, sx: -106, ax: -49, agir: 4, ev: [905, 1245], ses: 'esek' }, kopek: { h: 340, sirt: 200, sx: -65, ax: -11, agir: 3, ev: [615, 1440], ses: 'kopek' },
  kedi: { h: 290, sirt: 147, sx: -40, ax: -5, agir: 2, ev: [2135, 1430], ses: 'miyav' }, horoz: { h: 270, sirt: 130, sx: -26, ax: 40, agir: 1, ev: [1085, 1440], ses: 'horoz' },
};
const HAYVAN = Object.keys(H) as Hayvan[], KX = 1560, KY = 1405;

function kur(s: Sayfa): () => Promise<void> {
  const cam = document.createElement('div'); Object.assign(cam.style, { left: '1859px', top: '296px', width: '423px', height: '475px', overflow: 'hidden', zIndex: '10' }); s.sahne.append(cam); const zipzip: Record<string, HTMLImageElement> = {};
  for (const [a, h, ust, kay] of [['zipzip-yer', 440, 37, 0], ['yilan/zipzip-sasar', 600, 64, -62]] as [string, number, number, number][]) { const [w, b] = s.olcu(a), k = h / b, r = zipzip[a === 'zipzip-yer' ? 'yer' : 'sasar'] = s.resim(a, cam); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * k + 'px', height: h + 'px', left: 211 + kay - w * k / 2 + 'px', top: ust + 'px', opacity: a === 'zipzip-yer' ? '1' : '0' }); } s.koy('kafes', 2070 - s.olcu('kafes')[0] / 2, 240, 1, 11).style.pointerEvents = 'none'; s.resim('zipzip-kacar');
  const [mw, mh] = s.olcu('foto/minder'), MO = 660 / mw, minder = s.koy('foto/minder', KX - 330, KY - mh * MO * .6, MO, 20);
  const el = {} as Record<Hayvan, HTMLDivElement>, duz = {} as Record<Hayvan, HTMLImageElement>, ezik = {} as Record<Hayvan, HTMLImageElement>, golge = {} as Record<Hayvan, HTMLImageElement>;
  for (const a of HAYVAN) { const e = el[a] = document.createElement('div'); Object.assign(e.style, { left: H[a].ev[0] + 'px', top: H[a].ev[1] + 'px', width: '0', height: '0', zIndex: String(H[a].ev[1]) }); s.sahne.append(e); const gw = H[a].h * (a === 'horoz' ? .62 : a === 'esek' ? .74 : .95), g = golge[a] = s.resim('ortak/golge', e); g.className = 'yer-golge'; Object.assign(g.style, { position: 'absolute', maxWidth: 'none', width: gw + 'px', height: gw * .26 + 'px', left: H[a].ax - gw / 2 + 'px', top: -gw * .15 + 'px' }); for (const t of ['', '-ezik']) { const [w, b] = s.olcu(a + t), k = H[a].h / s.olcu(a)[1], r = s.resim(a + t, e); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * k + 'px', height: b * k + 'px', left: -w * k / 2 + 'px', top: -b * k + 'px', transformOrigin: '50% 100%', opacity: t ? '0' : '1' }); (t ? ezik : duz)[a] = r; } duz[a].classList.add('yerde'); }
  let kule: Hayvan[] = [], mesgul = true, yanlis = 0, konser = false, sustu = new Set<Hayvan>();
  const ustu = (): number => kule.reduce((y, a) => y - H[a].sirt, KY);
  const tasi = async (a: Hayvan, x: number, y: number, ms: number, yay: number, aci = 0): Promise<void> => { const e = el[a], x0 = parseFloat(e.style.left), y0 = parseFloat(e.style.top), k: Keyframe[] = []; e.style.left = x + 'px'; e.style.top = y + 'px'; for (let i = 0; i <= 14; i++) { const t = i / 14; k.push({ transform: `translate(${(x0 - x) * (1 - t)}px,${(y0 - y) * (1 - t) - yay * 4 * t * (1 - t)}px) rotate(${aci * t}deg)` }); } await s.biter(e.animate(k, { duration: ms })); };
  const bas = (a: Hayvan): void => { duz[a].animate([{ transform: 'scale(1.1,.84)' }, { transform: 'scale(.96,1.05)' }, { transform: 'none' }], { duration: 260 }); };
  const ciyak = (a: Hayvan, hiz = 1): void => efekt(H[a].ses, hiz);
  async function koy(a: Hayvan, u: Ucan): Promise<void> {
    mesgul = true; const y = ustu(), alt = kule.at(-1), x = alt ? parseFloat(el[alt].style.left) + H[alt].sx - H[a].ax : KX; await u.git(x, y - H[a].h / 2, 1, 150); u.kaldir(); Object.assign(el[a].style, { left: x + 'px', top: y + 'px', zIndex: String(1000 + kule.length) }); golge[a].style.visibility = alt ? 'hidden' : 'visible'; duz[a].classList.remove('yerde'); efekt('in'); bas(a); if (alt) bas(alt);
    if (alt && H[alt].agir < H[a].agir) { await devril(a, alt); return; }
    kule.push(a); minder.style.opacity = '0'; ciyak(a, 1.1); if (kule.length < 4) { if (H[kule[0]].agir < 5 - kule.length && kule.length === 1 && yanlis > 1) ipucu(); mesgul = false; s.cagir(); if (kule.length === 1) void s.anlat('br-sonra'); return; }
    yanlis = 0; s.tikSahne(1080, 620, 170).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' }); efekt('yasasin', 1.1); const z = s.anlat('br-kule'); await s.bekle(900); konser = true; mesgul = false; s.cagir(); await z; await s.anlat('br-2', true);
  }
  /** Ağır olan üste çıktı: alttaki ezilir, kule dağılır. */
  async function devril(a: Hayvan, alt: Hayvan): Promise<void> {
    yanlis++; duz[alt].style.opacity = '0'; ezik[alt].style.opacity = '1'; efekt('pof'); efekt('gegir', 1.2); const iner = H[alt].sirt - ezik[alt].offsetHeight * .72; el[a].style.top = parseFloat(el[a].style.top) + iner + 'px'; ezik[alt].animate([{ transform: 'scale(.8,1.6)' }, { transform: 'scale(1.12,.8)' }, { transform: 'none' }], { duration: 300 }); const z = s.anlat('br-ezildi'); s.sonra(350, () => efekt('gul1')); await s.bekle(800);
    const l = [...kule, a]; for (let i = 0; i < 2; i++) await Promise.all(l.map((q, j) => s.biter(el[q].animate([{ transform: 'none' }, { transform: `translateX(${(i ? -1 : 1) * 16 * (j + 1)}px) rotate(${(i ? -1 : 1) * 4}deg)` }, { transform: 'none' }], { duration: 190 })))); efekt('gum', .9); s.sonra(200, () => efekt('gul2'));
    await Promise.all(l.map((q, j) => { const [x, y] = H[q].ev; el[q].style.zIndex = String(y); golge[q].style.visibility = 'hidden'; return tasi(q, x, y, 480 + j * 70, 260, 360).then(() => { golge[q].style.visibility = 'visible'; duz[q].style.opacity = '1'; ezik[q].style.opacity = '0'; duz[q].classList.add('yerde'); bas(q); efekt('birak'); }); })); kule = []; minder.style.opacity = '1'; await Promise.race([z, s.bekle(600)]); mesgul = false; s.soru = 'br-1'; s.cagir(); ipucu();
  }
  function ipucu(): void { if (yanlis < 2) return; const a = HAYVAN.find((q) => !kule.includes(q))!; duz[a].classList.remove('yerde'); duz[a].classList.add('ipucu'); s.sonra(2100, () => { duz[a].classList.remove('ipucu'); if (!kule.includes(a)) duz[a].classList.add('yerde'); }); if (yanlis >= 3) void s.elGoster(s.ekranda(H[a].ev[0], H[a].ev[1] - H[a].h * .5), s.ekranda(KX, ustu() - 60)); }
  async function bagir(a: Hayvan): Promise<void> {
    ciyak(a); salla(duz[a], 5, 420); bas(a); if (sustu.has(a)) return; sustu.add(a); const g = sustu.size; zipzip.yer.animate([{ transform: 'none' }, { transform: `translateX(${-6 * g}px)` }, { transform: `translateX(${6 * g}px)` }, { transform: `translateX(${-6 * g}px)` }, { transform: 'none' }], { duration: 400 }); if (g < 4) { s.cagir(); return; }
    mesgul = true; s.bitti = true; await s.bekle(350); zipzip.yer.style.opacity = '0'; zipzip.sasar.style.opacity = '1'; const z = s.anlat('br-kacti'); HAYVAN.forEach((q, i) => s.sonra(i * 120, () => { ciyak(q, 1.1); salla(duz[q], 4, 500); })); await s.biter(zipzip.sasar.animate([{ transform: 'none' }, { transform: 'translateY(-20px)' }, { transform: 'none' }, { transform: 'translateY(-20px)' }, { transform: 'none' }], { duration: 600 })); zipzip.sasar.style.opacity = '0'; efekt('kos', 1.4);
    const [w, b] = s.olcu('zipzip-kacar'), k = 560 / b, r = s.koy('zipzip-kacar', 2060 - w * k / 2, 880, k, 1600); efekt('boing'); await s.biter(r.animate([{ transform: 'translateY(-620px) rotate(-30deg)' }, { transform: 'none', offset: .35 }, { transform: 'translate(-420px,-70px)', offset: .6 }, { transform: 'translate(-1230px,0)' }], { duration: 1250, fill: 'forwards' })); golgeKoy(s, 850, 1428, 430, 1599); s.tikSahne(2043, 400, 190); efekt('gul2'); await z; s.tamamla(); await s.anlat('br-bitti');
  }
  const hangi = (x: number, y: number, l: Hayvan[]): Hayvan | null => { let en: Hayvan | null = null, az = 70; for (const a of l) { const ax = parseFloat(el[a].style.left), ay = parseFloat(el[a].style.top), w = duz[a].offsetWidth / 2, u = Math.hypot(Math.max(0, Math.abs(x - ax) - w * .85), Math.max(0, Math.abs(y - ay + H[a].h / 2) - H[a].h * .42)) + Math.hypot(x - ax, y - ay + H[a].h / 2) * .08; if (u < az) { az = u; en = a; } } return en; };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => (mesgul || konser ? null : hangi(x, y, HAYVAN.filter((a) => !kule.includes(a)))),
    cizim: (a) => ({ ad: a, en: duz[a as Hayvan].offsetWidth * s.oran, kaynak: duz[a as Hayvan], kalk: .6 }),
    tut: () => s.sahne.classList.add('tutuyor'), ust: (a) => { if (!a) s.sahne.classList.remove('tutuyor'); },
    birak: (a, x, y, u) => { if (Math.abs(x - KX) < 360 && y > 300) void koy(a as Hayvan, u); else void u.don(); },
    bos: (_, x, y) => { if (mesgul) return; const a = hangi(x, y, kule); if (a) { if (konser) void bagir(a); else { ciyak(a); bas(a); } return; } if (x > 1840 && x < 2300 && y < 780) { efekt('ham'); salla(zipzip.yer, 4); } else efekt('al'); s.cagir(); },
  });
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; s.sirayla(konser ? kule.filter((a) => !sustu.has(a)).map((a) => el[a]) : [...HAYVAN.filter((a) => !kule.includes(a)).map((a) => el[a]), ...(kule.length ? [] : [minder])]); };
  return async () => { efekt('ham'); HAYVAN.forEach((a, i) => belir(el[a], 260, i * 90)); mesgul = false; s.sonra(600, () => s.cagir()); await s.anlat('br-basla'); if (!kule.length && !mesgul && !tutucu.tutulan) await s.anlat('br-1', true); else if (!konser) s.soru = 'br-1'; };
}
export const bremen: Tanim = { ad: 'Gece Mızıkacıları', klasor: 'bremen', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
