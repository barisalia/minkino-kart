import { efekt } from './ses';
import { belir, firlat, Kisi, salla, Tutucu, type Sayfa, type Tanim } from './sahne';

/**
 * Yağmur mu Güneş mi? (3 yaş): yağmur, kar, güneş; yağmurluk, mont, mayo. Her giysi her havada giyilir: karda mayo titretir,
 * yağmurda mayo duş sanılır, güneşte yağmurluğun çizmesinden su akar. Sonunda gökyüzü çocuğundur: dokundukça hava döner, Kino'yu yeniden uydurur.
 */
const GIYSI = ['y', 'm', 's'] as const, HAVA = ['yagmur', 'kar', 'gunes'] as const;
type Giysi = (typeof GIYSI)[number];
type Hava = (typeof HAVA)[number];
const UYGUN: Record<Hava, Giysi> = { yagmur: 'y', kar: 'm', gunes: 's' };
/** Kino'nun ayak ortası; askıların kancası (x) ve üst kenarı; kalkınca Kino'nun üstündeki boyuna büyüyen eni ve üstüne oturduğu orta nokta. */
const KINO: [number, number] = [680, 1340], ASKI: Record<Giysi, number> = { y: 1460, m: 1842, s: 2206 }, AOLC = 1.2, USTTE = 483, EN: Record<Giysi, number> = { y: 565, m: 467, s: 519 }, ORTA: Record<Giysi, number> = { y: 924, m: 1011, s: 886 };
/** Gökyüzündeki güneş ya da bulut. */
const GOK: [number, number] = [1010, 375], YUZ: Record<Hava, [string, number]> = { yagmur: ['bulut/bulut-dolu', 245], kar: ['bulut/bulut-minik', 250], gunes: ['bulut/gunes', 240] };

function kur(s: Sayfa): () => Promise<void> {
  let hava: Hava = 'yagmur', giyili: Giysi | null = null, mesgul = true, yanlis = 0, serbest = false, degisti = 0, sira = 0, oynar = false;
  const fon = {} as Record<'yagmur' | 'kar', HTMLElement>, kap = {} as Record<Hava, HTMLElement[]>, yuz = {} as Record<Hava, HTMLImageElement>, aski = {} as Record<Giysi, HTMLImageElement>;
  fon.yagmur = s.koy('fon-yagmur', 0, 0, 1, 2); fon.kar = s.koy('fon-kar', 0, 0, 1, 3);
  fon.yagmur.style.transition = fon.kar.style.transition = 'opacity .5s';
  for (const h of HAVA) { const [ad, en] = YUZ[h], [w, b] = s.olcu(ad), o = en / w; yuz[h] = s.koy(ad, GOK[0] - en / 2, GOK[1] - b * o / 2, o, 60); yuz[h].animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 2800, iterations: Infinity, easing: 'ease-in-out' }); }
  // Yağan şey yalnız bahçeye yağar: evin direğinde kesilir. Birkaçı Kino'nun önünden geçer.
  const yagdir = (h: 'yagmur' | 'kar', on: boolean, say: number): void => {
    const d = document.createElement('div'); d.className = 'dunya'; Object.assign(d.style, { left: '0', top: '0', width: '1140px', height: '1530px', overflow: 'hidden', pointerEvents: 'none', zIndex: on ? '1345' : '50' }); s.sahne.append(d); (kap[h] ??= []).push(d);
    const ad = h === 'yagmur' ? 'bulut/damla' : 'kartopu', [w, b] = s.olcu(ad), ms = h === 'yagmur' ? 1150 : 4600;
    for (let i = 0; i < say; i++) { const r = s.resim(ad, d), o = h === 'yagmur' ? .85 : [.95, .65, .8][i % 3], x = 40 + (i * (on ? 390 : 173) + (on ? 90 : 0)) % 1070, y1 = on ? 1430 : 1080 + (i * 97) % 260; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x + 'px', top: '0', width: w * o + 'px', height: b * o + 'px' }); r.animate(h === 'yagmur' ? [{ transform: 'translateY(120px)', opacity: 0 }, { transform: 'translateY(220px)', opacity: 1, offset: .08 }, { transform: `translateY(${y1}px)`, opacity: 1, offset: .96 }, { transform: `translateY(${y1}px) scale(1.3,.3)`, opacity: 0 }] : [{ transform: 'translate(0,120px)', opacity: 0 }, { transform: 'translate(34px,300px)', opacity: 1, offset: .16 }, { transform: 'translate(-34px,700px)', offset: .5 }, { transform: `translate(24px,${y1 - 40}px)`, opacity: 1, offset: .92 }, { transform: `translate(20px,${y1}px)`, opacity: 0 }], { duration: ms * (1 + (i % 4) * .12), delay: -ms * ((i * .37) % 1), iterations: Infinity }); }
  };
  yagdir('yagmur', false, 15); yagdir('yagmur', true, 3); yagdir('kar', false, 16); yagdir('kar', true, 3);
  const havaKoy = (h: Hava, ilk = false): void => {
    hava = h; fon.yagmur.style.opacity = h === 'yagmur' ? '1' : '0'; fon.kar.style.opacity = h === 'kar' ? '1' : '0';
    for (const k of HAVA) { yuz[k].style.visibility = k === h ? 'visible' : 'hidden'; kap[k]?.forEach((d) => { d.style.display = k === h ? '' : 'none'; }); } if (!ilk) { belir(yuz[h], 380); efekt(h === 'yagmur' ? 'su' : h === 'kar' ? 'ruzgar' : 'pof'); }
  };
  const kino = new Kisi(s, 'kino', ['dur', ...GIYSI.flatMap((g) => ['dur', 'sevinir', ...HAVA.filter((h) => UYGUN[h] !== g)].map((d) => `${g}-${d}`))], 1).golgeli(440, 0, 6, .2); kino.poz('dur'); kino.koy(...KINO);
  for (const g of GIYSI) { aski[g] = s.koy('aski-' + g, ASKI[g] - 150 * AOLC, USTTE, AOLC, 200); aski[g].style.transformOrigin = '50% 2%'; }
  const [bw, bh] = s.olcu('bulut/buhar'), buhar = [-150, 150].map((x) => { const r = s.koy('bulut/buhar', KINO[0] + x - bw / 2, 470 - bh, 1, 1341); r.style.opacity = '0'; return r; });
  /** Ayağının dibinden su ya da kar sıçrar. */
  const sicrat = (ad: string, n = 6): void => { const [w, b] = s.olcu(ad); for (let i = 0; i < n; i++) { const yon = (i - (n - 1) / 2) / n * 2, r = s.koy(ad, KINO[0] + yon * 190 - w / 2, KINO[1] - 50 - b / 2, .75, 1346); void firlat(s, r, yon * 260, 40, 620, 230 - Math.abs(yon) * 60, yon * 90, .5).then(() => r.remove()); } };
  let hal: Animation | null = null; const halBit = (): void => { hal?.cancel(); hal = null; buhar.forEach((r) => { r.getAnimations().forEach((a) => a.cancel()); }); };
  /** Havaya uymayan giysinin hareketi: titrer, ağırlaşır, buhar çıkarır, dans ederek köpürür. */
  const halde = (g: Giysi, h: Hava): void => {
    halBit(); const el = kino.poz(`${g}-${h}`), oyna = (k: Keyframe[], ms: number): void => { el.style.transformOrigin = '50% 99%'; hal = el.animate(k, { duration: ms, iterations: Infinity, easing: 'ease-in-out' }); };
    if (g === 's' && h === 'kar') oyna([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-5px)' }], 90);
    else if (g === 's') oyna([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }], 620);
    else if (g === 'm' && h === 'yagmur') oyna([{ transform: 'none' }, { transform: 'scale(1.05,.94)' }, { transform: 'none' }], 1300);
    else if (g === 'y' && h === 'kar') oyna([{ transform: 'rotate(-1.5deg)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(-1.5deg)' }], 900);
    else { oyna([{ transform: 'none' }, { transform: 'scale(1.015,.975)' }, { transform: 'none' }], 520); buhar.forEach((r, i) => r.animate([{ opacity: 0, transform: `translateY(60px) scaleX(${i ? 1 : -1})` }, { opacity: 1, offset: .35 }, { opacity: 0, transform: `translateY(-90px) scaleX(${i ? 1 : -1})` }], { duration: 1300, delay: i * 420, iterations: Infinity })); }
  };
  const HALSES: Record<string, string> = { 'm-yagmur': 'su', 'm-gunes': 'pof', 's-kar': 'hisir', 's-yagmur': 'gul1', 'y-kar': 'pof', 'y-gunes': 'su' };
  /** Kino havasına göre oynar: suya basar, kar saçar, simidiyle zıplar. */
  const oyna = async (): Promise<void> => { const g = giyili!; if (oynar) return; oynar = true; efekt(hava === 'gunes' ? 'boing' : 'hop'); await kino.zipla(130, `${g}-sevinir`); if (hava !== 'gunes') sicrat(hava === 'yagmur' ? 'bulut/damla' : 'kartopu'); efekt(hava === 'yagmur' ? 'su' : 'in'); oynar = false; };
  const soru = (): string => serbest ? (giyili === UYGUN[hava] ? 'hv-gok' : 'hv-uydur') : 'hv-' + hava;

  async function giydir(g: Giysi): Promise<void> {
    halBit(); if (giyili) { aski[giyili].style.visibility = 'visible'; belir(aski[giyili], 260); } giyili = g; aski[g].style.visibility = 'hidden'; kino.yere(g + '-dur'); await s.bekle(420); await uyar();
  }
  /** Üstündekiyle havayı karşılaştırır. */
  async function uyar(): Promise<void> {
    const g = giyili!; if (g !== UYGUN[hava]) {
      yanlis++; halde(g, hava); efekt(HALSES[`${g}-${hava}`]); await s.anlat(`hv-${g}-${hava}`); mesgul = false; s.cagir(); const z = s.anlat(soru(), true);
      if (yanlis > 1 && !tutucu.tutulan) { const d = UYGUN[hava]; void s.elGoster(s.ekranda(ASKI[d], 800), s.ekranda(KINO[0], 900)); } await z; return;
    }
    yanlis = 0; halBit(); const bitti = serbest && degisti > 0, soz = s.anlat(`hv-${g}-${hava}`); await oyna(); if (bitti) s.bitti = true; else s.tikSahne(KINO[0] + 365, 900, 160).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); await s.bekle(250); await oyna(); await soz;
    if (bitti) { efekt('yasasin', 1.1); const z = s.anlat('hv-bitti'); void oyna(); await s.bekle(1300); s.tamamla(); await z; return; }
    if (++sira < HAVA.length) { havaKoy(HAVA[sira]); aski[g].style.visibility = 'visible'; belir(aski[g], 260); giyili = null; kino.yere('dur'); } else serbest = true;
    mesgul = false; s.cagir(); const z = s.anlat(soru(), true); if (serbest && !degisti) void s.elGoster(s.ekranda(GOK[0], GOK[1] + 160), s.ekranda(...GOK)); await z;
  }
  async function cevir(): Promise<void> { mesgul = true; degisti++; halBit(); s.el.querySelector('.el')?.remove(); kino.poz(giyili + '-dur'); havaKoy(HAVA[(HAVA.indexOf(hava) + 1) % 3]); await s.bekle(650); await uyar(); }

  const gokte = (x: number, y: number): boolean => Math.hypot(x - GOK[0], y - GOK[1]) < 200, kinoda = (x: number, y: number): boolean => Math.abs(x - KINO[0]) < 400 && y > 340;
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => mesgul ? null : GIYSI.find((g) => g !== giyili && Math.abs(x - ASKI[g]) < 183 && y > 440 && y < 1110) ?? null,
    cizim: (g) => ({ ad: 'aski-' + g, en: EN[g as Giysi] * s.oran, kaynak: aski[g as Giysi], kalk: .5 }), tut: () => {}, ust: (a, x, y) => { kino.poz(kino.simdi).classList.toggle('parlak', !!a && kinoda(x, y)); },
    birak: (a, x, y, u) => { const g = a as Giysi; if (mesgul || x > 1150) { void u.don(); return; } mesgul = true; s.sirayla([]); void u.git(KINO[0], ORTA[g], 1, 220).then(() => { u.kaldir(); void giydir(g); }); },
    bos: (_, x, y) => { if (mesgul) return; if (serbest && gokte(x, y)) { void cevir(); return; } if (gokte(x, y)) { salla(yuz[hava]); efekt('tik'); return; } if (kinoda(x, y) && giyili === UYGUN[hava]) void oyna(); else if (kinoda(x, y)) { salla(kino.el, 2); efekt('boing'); } },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla([...(serbest ? [yuz[hava]] : []), ...(serbest && giyili === UYGUN[hava] ? [] : GIYSI.filter((g) => g !== giyili).map((g) => aski[g]))]); };
  havaKoy('yagmur', true);
  s.elYolu = () => (mesgul ? null : serbest && giyili === UYGUN[hava] ? [[GOK[0], GOK[1]]] : [[ASKI[UYGUN[hava]], 800], [KINO[0], 900]]);
  return async () => { mesgul = false; await s.giris('hv-basla', soru()); };
}
export const hava: Tanim = { ad: 'Yağmur mu Güneş mi?', klasor: 'hava', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
