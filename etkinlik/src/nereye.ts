import { efekt } from './ses';
import { belir, golgeKoy, kareler, Kisi, Tutucu, type Sayfa, type Tanim } from './sahne';

/**
 * Nereye Gider? (3 yaş): araba, gemi, uçak; yol, deniz, gök. Her taşıt her yere konur: gemi yolda kaykaya biner,
 * uçak yolda ayakkabıyla koşar, araba gökte balonlara asılır. Sonra Mino adaya gidecektir; gemi de olur uçak da.
 */
const TASIT = ['araba', 'gemi', 'ucak'] as const;
type Tasit = (typeof TASIT)[number];
type Yer = 'yol' | 'deniz' | 'gok';
const EVI: Record<Tasit, Yer> = { araba: 'yol', gemi: 'deniz', ucak: 'gok' }, OLC = .86;
/** Önde bekledikleri yer ve kendi yollarında durdukları yer (taşıtın alt ortası). */
const ONDE: Record<Tasit, [number, number]> = { araba: [2060, 1462], gemi: [640, 1462], ucak: [1350, 1462] }, DURAK: Record<Tasit, [number, number]> = { araba: [1330, 1176], gemi: [800, 862], ucak: [900, 560] };
const YERY: Record<Yer, number> = { yol: 1176, deniz: 862, gok: 560 }, ADA: [number, number] = [1940, 795];
/** Komik eşyalar: taşıtın alt ortasına göre yeri, büyütmesi, taşıtın önünde mi. */
const ESYA: Record<string, { ad: string; x: number; y: number; olc: number; on: boolean }[]> = {
  'araba-deniz': [{ ad: 'simit', x: 0, y: 40, olc: .95, on: true }, { ad: 'snorkel', x: 112, y: -152, olc: .8, on: true }],
  'ucak-deniz': [{ ad: 'simit', x: 0, y: 40, olc: .95, on: true }, { ad: 'snorkel', x: 104, y: -134, olc: .8, on: true }],
  'gemi-yol': [{ ad: 'kaykay', x: 0, y: 100, olc: 1, on: false }], 'ucak-yol': [{ ad: 'ayak-a', x: 0, y: 96, olc: .95, on: false }, { ad: 'ayak-b', x: 0, y: 96, olc: .95, on: false }],
  'araba-gok': [{ ad: 'balonlar', x: 0, y: -150, olc: .74, on: false }], 'gemi-gok': [{ ad: 'balonlar', x: 0, y: -190, olc: .74, on: false }],
};

function kur(s: Sayfa): () => Promise<void> {
  const el = {} as Record<Tasit, HTMLElement>, bos = {} as Record<Tasit, HTMLImageElement>, dolu = {} as Record<Tasit, HTMLImageElement>, golge = {} as Record<Tasit, HTMLElement>, esya: Record<string, HTMLImageElement> = {}, yer = {} as Record<Tasit, [number, number]>;
  const evde = new Set<Tasit>(), gelen = new Set<Tasit>(); let mesgul = true, yanlis = 0, yolcu = false;
  for (const t of TASIT) {
    const d = el[t] = document.createElement('div'); d.className = 'dunya'; Object.assign(d.style, { left: '0', top: '0', width: '0', height: '0' }); s.sahne.append(d); golge[t] = golgeKoy(s, ONDE[t][0], ONDE[t][1] - 4, 400, 390, .16);
    const parca = (ad: string, x: number, y: number, olc: number): HTMLImageElement => { const r = s.resim(ad, d), [w, h] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x - w * olc / 2 + 'px', top: y - h * olc + 'px', width: w * olc + 'px', height: h * olc + 'px' }); return r; };
    const ek = (on: boolean): void => { for (const k in ESYA) if (k.startsWith(t + '-')) for (const e of ESYA[k]) if (e.on === on) { const r = esya[`${k}-${e.ad}`] = parca(e.ad, e.x, e.y, e.olc); r.style.opacity = '0'; if (e.ad === 'balonlar') r.style.transformOrigin = '50% 100%'; } };
    ek(false); bos[t] = parca(t, 0, 0, OLC); dolu[t] = parca('mino-' + (t === 'araba' ? 'arabada' : t === 'gemi' ? 'gemide' : 'ucakta'), 0, 0, OLC); dolu[t].style.opacity = '0'; ek(true);
  }
  const koy = (t: Tasit, x: number, y: number, z = y): void => { yer[t] = [x, y]; el[t].style.translate = `${x}px ${y}px`; el[t].style.zIndex = String(Math.round(z)); };
  for (const t of TASIT) koy(t, ...ONDE[t], 1300);
  const mino = new Kisi(s, 'mino', ['bavul', 'sevinir'], .72).golgeli(230), kino = new Kisi(s, 'kino', ['ada'], .42).golgeli(130); mino.poz('bavul'); mino.koy(560, 1462, 1310); mino.gizle(); kino.poz('ada'); kino.koy(ADA[0] + 40, ADA[1], 640); kino.gizle();
  const SES: Record<Tasit, string> = { araba: 'korna', gemi: 'korna2', ucak: 'pervane' };
  /** Yerinde canlı durur: deniz ve gökte hafifçe inip kalkar. */
  const salin = (t: Tasit): void => { el[t].getAnimations().forEach((a) => a.cancel()); if (EVI[t] !== 'yol') el[t].animate([{ transform: 'none' }, { transform: `translateY(${EVI[t] === 'gok' ? -26 : -10}px) rotate(${EVI[t] === 'gok' ? -2 : 1.6}deg)` }, { transform: 'none' }], { duration: 2600, iterations: Infinity, easing: 'ease-in-out' }); };
  const goster = (t: Tasit, y: Yer, var_: boolean): void => { for (const e of ESYA[`${t}-${y}`] ?? []) { const r = esya[`${t}-${y}-${e.ad}`]; r.style.opacity = var_ && e.ad !== 'ayak-b' ? '1' : '0'; if (var_) belir(r, 280); } };
  const kos = async (t: Tasit, x1: number, y1: number, ms: number, yay = 0): Promise<void> => { const [x0, y0] = yer[t]; await kareler(s, ms, (q) => koy(t, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - yay * 4 * q * (1 - q), Number(el[t].style.zIndex))); };

  async function yerlesti(t: Tasit): Promise<void> {
    yanlis = 0; evde.add(t); golge[t].style.visibility = 'hidden'; const [x, y] = DURAK[t], z = EVI[t] === 'yol' ? 1160 : EVI[t] === 'deniz' ? 880 : 500; koy(t, ...yer[t], z);
    efekt(SES[t]); if (t === 'gemi') efekt('su'); const soz = s.anlat('nr-tam-' + t);
    // Kendi yolunda bir tur atar: sağdan çıkar, soldan girip durağına gelir.
    await kos(t, 3100, y, 1100); koy(t, -420, y, z); await kos(t, x, y, 1500); salin(t); s.tikSahne(x + 260, y - 270, 160).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); await soz;
    if (evde.size === 3) { await yolculuk(); return; } mesgul = false; s.cagir(); await s.anlat('nr-1', true);
  }
  async function komik(t: Tasit, y: Yer): Promise<void> {
    yanlis++; golge[t].style.visibility = 'hidden'; const [x] = yer[t], y0 = y === 'yol' ? YERY.yol - 40 : y === 'deniz' ? 945 : t === 'gemi' ? 725 : 670, park = [...evde].some((h) => EVI[h] === y), x0 = Math.max(park ? 1360 : 620, Math.min(1500, x)); await kos(t, x0, y0, 160); el[t].style.zIndex = y === 'yol' ? '1160' : '900'; goster(t, y, true); efekt(y === 'deniz' ? 'su' : y === 'gok' ? 'pof' : 'boing');
    let k = 0; const adim = t === 'ucak' && y === 'yol' ? s.her(130, () => { k ^= 1; esya['ucak-yol-ayak-a'].style.opacity = k ? '0' : '1'; esya['ucak-yol-ayak-b'].style.opacity = k ? '1' : '0'; }) : 0; if (adim) efekt('kos');
    const sal = el[t].animate(y === 'gok' ? [{ transform: 'none' }, { transform: 'translateY(-50px) rotate(-7deg)' }, { transform: 'translateY(-10px) rotate(7deg)' }, { transform: 'none' }] : y === 'deniz' ? [{ transform: 'none' }, { transform: 'translateY(26px) rotate(6deg)' }, { transform: 'translateY(-8px) rotate(-6deg)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateY(-18px) rotate(-3deg)' }, { transform: 'none' }], { duration: y === 'yol' ? 300 : 1200, iterations: Infinity });
    const soz = s.anlat(`nr-${t}-${y}`); await kos(t, x0 + (park ? 420 : 560), y0, 2300); await soz; if (adim) clearInterval(adim); sal.cancel();
    if (y === 'gok') { efekt('pof'); await s.biter(esya[`${t}-gok-balonlar`].animate([{ scale: '1', opacity: 1 }, { scale: '1.25', opacity: 0 }], { duration: 200, fill: 'forwards' })); }
    goster(t, y, false); esya[`${t}-gok-balonlar`]?.getAnimations().forEach((a) => a.cancel()); el[t].style.zIndex = '1300'; efekt('hop'); await kos(t, ...ONDE[t], 640, y === 'gok' ? 60 : 260); golge[t].style.visibility = 'visible'; efekt('in');
    mesgul = false; s.cagir(); if (yanlis > 1) { const [a, b] = DURAK[t]; void s.elGoster(s.ekranda(ONDE[t][0], ONDE[t][1] - 150), s.ekranda(a, b - 100)); } await s.anlat('nr-1', true);
  }
  // ── ikinci iş: Mino adaya gider ──
  async function yolculuk(): Promise<void> {
    yolcu = true; mino.koy(560, 1462, 1310); mino.yere('bavul'); kino.koy(ADA[0] + 40, ADA[1], 640); kino.yere('ada', false); mesgul = false; s.cagir(); await s.anlat('nr-ada', true);
    if (!mesgul && !tutucu.tutulan && !gelen.size) void s.elGoster(s.ekranda(560, 1280), s.ekranda(DURAK.gemi[0], DURAK.gemi[1] - 120));
  }
  async function bin(t: Tasit): Promise<void> {
    mesgul = true; mino.gizle(); el[t].getAnimations().forEach((a) => a.cancel()); bos[t].style.opacity = '0'; dolu[t].style.opacity = '1'; belir(dolu[t], 260); efekt(SES[t]);
    if (t === 'araba') {
      const z = s.anlat('nr-araba-ada'); await kos(t, 1870, YERY.yol, 1500); efekt('korna'); await s.biter(el[t].animate([{ transform: 'none' }, { transform: 'translateX(26px) rotate(3deg)' }, { transform: 'none' }], { duration: 320 })); await z; await kos(t, ...DURAK.araba, 1000);
      dolu[t].style.opacity = '0'; bos[t].style.opacity = '1'; mino.koy(560, 1462, 1310); mino.yere('bavul'); mesgul = false; s.cagir(); await s.anlat('nr-ada', true); return;
    }
    const hedef: [number, number] = t === 'gemi' ? [1430, 852] : [1500, 610], soz = s.anlat(`nr-${t}-ada`); await kos(t, ...hedef, 2100, t === 'ucak' ? 150 : 0); efekt(t === 'gemi' ? 'su' : 'in');
    dolu[t].style.opacity = '0'; bos[t].style.opacity = '1'; mino.koy(ADA[0] - 130, ADA[1] + 4, 650); mino.el.style.scale = '.58'; mino.yere('sevinir'); void mino.zipla(90); void kino.zipla(60); salin(t); await soz; gelen.add(t);
    s.bitti = true; efekt('yasasin', 1.1); const z = s.anlat('nr-bitti'); await s.bekle(500); void mino.zipla(90); await s.bekle(1200); s.tamamla(); await z;
  }
  const yerBul = (y: number): Yer => y < 650 ? 'gok' : y < 975 ? 'deniz' : 'yol';
  /** Parmağa en yakın taşıt; üst üste binen yerlerde (gemi ile önündeki araba) ortası yakın olan. */
  const tasitta = (x: number, y: number): Tasit | undefined => { const uz = (t: Tasit): number => Math.hypot(x - yer[t][0], (y - yer[t][1] + 160) * 1.3), t = [...TASIT].sort((a, b) => uz(a) - uz(b))[0]; return uz(t) < 330 ? t : undefined; };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => mesgul ? null : yolcu ? (Math.abs(x - 560) < 230 && y > 1000 ? 'mino' : null) : TASIT.find((t) => !evde.has(t) && Math.abs(x - ONDE[t][0]) < 290 && y > 1130) ?? null,
    cizim: (a) => a === 'mino' ? { ad: 'mino-bavul', en: s.olcu('mino-bavul')[0] * .72 * s.oran, kaynak: mino.el, kalk: .5 } : { ad: a, en: s.olcu(a)[0] * OLC * s.oran, kaynak: bos[a as Tasit], kalk: .6 },
    tut: (a) => { if (a !== 'mino') golge[a as Tasit].style.visibility = 'hidden'; }, ust: (a, x, y) => { const h = a === 'mino' ? tasitta(x, y) : undefined; for (const t of TASIT) bos[t].classList.toggle('parlak', h === t); },
    birak: (a, x, y, u) => {
      if (a === 'mino') { const t = tasitta(x, y); if (!t || mesgul) { void u.don(); return; } u.kaldir(); void bin(t); return; }
      const t = a as Tasit; if (mesgul || y > 1230) { void u.don().then(() => { golge[t].style.visibility = 'visible'; }); return; }
      mesgul = true; koy(t, x, y + s.olcu(t)[1] * OLC * .4); u.kaldir(); const h = yerBul(y); if (h === EVI[t]) void yerlesti(t); else void komik(t, h);
    },
    // Mino'yu sürüklemeyen çocuk taşıta dokunur.
    bos: (_, x, y) => { const t = yolcu && !mesgul ? tasitta(x, y) : undefined; if (t) void bin(t); },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(yolcu ? [mino.poz(mino.simdi), bos.araba, bos.gemi, bos.ucak] : TASIT.filter((t) => !evde.has(t)).map((t) => bos[t])); };
  s.elYolu = () => {
    if (mesgul) return null; if (yolcu) return [[560, 1280], [yer.gemi[0], yer.gemi[1] - 120]]; const t = (['ucak', 'araba', 'gemi'] as Tasit[]).find((q) => !evde.has(q)); return t ? [[ONDE[t][0], ONDE[t][1] - 150], [DURAK[t][0], DURAK[t][1] - 100]] : null;
  };
  return async () => { mesgul = false; await s.giris('nr-basla', 'nr-1'); };
}
export const nereye: Tanim = { ad: 'Nereye Gider?', klasor: 'nereye', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
