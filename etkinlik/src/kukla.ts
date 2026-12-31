import './kukla.css';
import { efekt, konusuyor, kuklaSoz, kuklaSus } from './ses';
import { firlat, Kisi, kareler, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Çorap Kuklaları (3 yaş, Tatlı Adımlar): çocuk ipteki dört çoraptan ikisini Mino'nun ellerine geçirir, çoraplar canlanır.
 * İki kuklanın neyi aynıysa oyunları odur: ikizler aynı anda aynı şeyi yapar, yalnız rengi tutanlar itişir, yalnız deseni tutanlar
 * boy yarıştırır, hiçbir şeyi tutmayanlar burun çeker. Yanlış seçim yoktur; çocuk istediği an çorabı çekip değiştirir.
 */
type Cesit = 'cizgili' | 'benekli' | 'mavi';
type Yan = 'sol' | 'sag';
type Bag = 'ikiz' | 'renk' | 'desen' | 'hic';
type Yuz = 'duz' | 'acik' | 'kizgin';
/** Kuklanın duruşu: ortaya doğru kayma, yukarı kalkma, ortaya doğru eğilme, boy. */
interface Hal { dx?: number; dy?: number; aci?: number; boy?: number; en?: number }
const CORAP: Cesit[] = ['cizgili', 'mavi', 'benekli', 'cizgili'], IPX = [760, 1160, 1560, 1960];
const OZ: Record<Cesit, [string, string]> = { cizgili: ['kirmizi', 'cizgili'], benekli: ['kirmizi', 'benekli'], mavi: ['mavi', 'benekli'] };
const EL: Record<Yan, number> = { sol: 860, sag: 1860 }, DIP = 1000, TEZGAH = 937, MINO: Nokta = [1360, 1098];
const ipY = (x: number): number => 1134 - 49 * ((x - 1360) / 1360) ** 2;
const bagi = (a: Cesit, b: Cesit): Bag => { const r = OZ[a][0] === OZ[b][0], d = OZ[a][1] === OZ[b][1]; return r && d ? 'ikiz' : r ? 'renk' : d ? 'desen' : 'hic'; };

function kur(s: Sayfa): () => Promise<void> {
  let gosteri = 0, tekKez = 0, ikizSordu = 0; const gorulen = new Set<Bag>(), giyili: Record<Yan, number | null> = { sol: null, sag: null }, YANLAR: Yan[] = ['sol', 'sag'];
  const oteki = (y: Yan): Yan => y === 'sol' ? 'sag' : 'sol';

  // ── sahne: Mino tezgâhın arkasında, elleri iki yanında; ipte dört çorap ──
  const mino = new Kisi(s, 'mino', ['bakar', 'guler', 'sasar', 'gidik'], 1); mino.el.classList.add('kukla-mino'); mino.koy(...MINO, 1000);
  const minoYuz = (p: string, yan: Yan = 'sol'): void => { mino.el.classList.toggle('sagda', p === 'sasar' && yan === 'sag'); if (mino.simdi !== p) mino.poz(p).animate([{ transform: 'scale(1.03,.96)' }, { transform: 'none' }], { duration: 180 }); };
  const el = {} as Record<Yan, Kisi>;
  for (const y of YANLAR) { const k = new Kisi(s, '', ['pati-acik', 'pati-dar', ...(['cizgili', 'benekli', 'mavi'] as Cesit[]).flatMap((c) => ['duz', 'acik', 'kizgin'].map((p) => `${c}-${p}`))], 1); k.el.classList.add('kukla-el', y); k.el.dataset.yan = y; k.koy(EL[y], DIP, y === 'sol' ? 1500 : 1501); k.poz('pati-acik'); el[y] = k; }
  s.koy('tezgah', 0, TEZGAH, 1, 2000);
  const asili = CORAP.map((c, i) => { const y = ipY(IPX[i]), r = s.koy('corap-' + c, IPX[i] - 114, y - 20, 1.14, 2100); r.classList.add('asili'); r.dataset.corap = String(i); r.style.animationDelay = -i * 730 + 'ms'; s.koy('mandal', IPX[i] - 20 - 34, y - 78, 1.14, 2200); return r; });
  const lastik = document.createElement('div'); lastik.className = 'lastik'; lastik.style.zIndex = '1600'; lastik.style.visibility = 'hidden'; for (const a of ['sol', 'orta', 'sag']) s.resim('burun-' + a, lastik); s.sahne.append(lastik);
  const cesit = (y: Yan): Cesit => CORAP[giyili[y]!];
  const yaz = (hal: string): void => { Object.assign(s.sahne.dataset, { kukla: hal, sol: String(giyili.sol ?? ''), sag: String(giyili.sag ?? ''), gorulen: [...gorulen].join(' ') }); };

  // ── kukla hareketleri ──
  const son_: Record<Yan, Animation | null> = { sol: null, sag: null };
  const bicim = (y: Yan, h: Hal): string => { const k = y === 'sol' ? 1 : -1, b = h.boy ?? 1; return `translate(${(h.dx ?? 0) * k}px,${-(h.dy ?? 0)}px) rotate(${(h.aci ?? 0) * k}deg) scale(${h.en ?? 1 / Math.sqrt(b)},${b})`; };
  /** Kukla bulunduğu duruştan yenisine geçer. */
  function git(y: Yan, h: Hal, ms: number, easing = 'ease-in-out'): Promise<void> {
    const e = el[y].el, once = getComputedStyle(e).transform, sonra = bicim(y, h); son_[y]?.cancel(); e.style.transform = sonra;
    return s.biter(son_[y] = e.animate([{ transform: once === 'none' ? bicim(y, {}) : once }, { transform: sonra }], { duration: ms, easing }));
  }
  const yuz = (y: Yan, p: Yuz): void => { if (giyili[y] !== null) el[y].poz(`${cesit(y)}-${p}`); };
  const INCE: Record<Yan, number> = { sol: 1.17, sag: .93 };

  // ── gösteri: çocuk çorabı değiştirince yarıda kalabilir ──
  function gosteriBasla(): { no: number; ol: (p: Promise<unknown>) => Promise<void> } { const no = ++gosteri; kuklaSus(); lastik.style.visibility = 'hidden'; return { no, ol: async (p) => { await p; if (no !== gosteri || !s.yasiyor) await new Promise<never>(() => {}); } }; }
  /** Konuşurken ağzı açılıp kapanır. */
  async function konus(y: Yan, ad: string, kapali: Yuz = 'duz'): Promise<void> {
    const no = gosteri; let acik = true, sur = true; yuz(y, 'acik'); const n = s.her(140, () => { if (!sur || no !== gosteri) { clearInterval(n); return; } acik = !acik; yuz(y, acik ? 'acik' : kapali); });
    await kuklaSoz(ad, INCE[y]); sur = false; clearInterval(n); s.sonIs = performance.now(); if (no === gosteri) yuz(y, kapali);
  }
  const ikisine = (is: (y: Yan) => Promise<unknown>): Promise<unknown> => Promise.all(YANLAR.map(is));

  async function goster(): Promise<void> {
    const { no, ol } = gosteriBasla(), dolu = YANLAR.filter((y) => giyili[y] !== null); yaz('gosteri'); for (const y of dolu) { yuz(y, 'duz'); void git(y, {}, 200); }
    if (!dolu.length) { minoYuz('bakar'); yaz('hazir'); s.cagir(); void sor('ck-giydir', no); return; }
    if (dolu.length === 1) {
      const y = dolu[0]; minoYuz('sasar', y); if (!tekKez) { await ol(git(y, { dy: 26, aci: 5 }, 200)); await ol(konus(y, 'ck-k-merhaba')); }
      // Yanına bakar, arkadaşını arar.
      yuz(y, 'duz'); await ol(git(y, { aci: -9, dx: -20 }, 260)); await ol(s.bekle(160)); await ol(git(y, { aci: 12, dx: 60 }, 320)); await ol(konus(y, 'ck-k-nerede')); void git(y, {}, 260); minoYuz('bakar');
      yaz('hazir'); s.cagir(); if (tekKez++ < 2) await sor('ck-bir-daha', no); else s.soru = 'ck-bir-daha'; return;
    }
    const b = bagi(cesit('sol'), cesit('sag')); s.sahne.dataset.bag = b; await ol(s.bekle(180)); await ({ ikiz, renk, desen, hic })[b](ol);
    gorulen.add(b); yaz('gosteri'); void s.anlat('ck-' + b); await ol(ikisine((y) => git(y, {}, 340))); while (konusuyor()) await ol(s.bekle(60)); await ol(s.bekle(120));
    if (tamam()) { void son(); return; }
    yaz('hazir'); s.cagir(); const c = YANLAR.find((y) => giyili[y] !== null && cesit(y) === 'cizgili'); s.soru = 'ck-degistir';
    if (c && !gorulen.has('ikiz') && ikizSordu++ < 2) { void git(c, { dy: 20, aci: -6 }, 220); await ol(konus(c, 'ck-k-ikizim')); void git(c, {}, 240); } else await sor('ck-degistir', no);
  }
  const soruldu: Record<string, number> = {};
  async function sor(ad: string, no: number): Promise<void> { s.soru = ad; if ((soruldu[ad] = (soruldu[ad] ?? 0) + 1) > 2) return; while (konusuyor()) await s.bekle(60); if (no === gosteri && !tt.tutulan && !s.bitti) await s.anlat(ad, true); }
  type Ol = (p: Promise<unknown>) => Promise<void>;

  /** İkizler: her şeyi aynı anda, aynı adımla yapar. */
  async function ikiz(ol: Ol): Promise<void> {
    minoYuz('guler'); await ol(ikisine((y) => git(y, { dx: 90, dy: 20 }, 260))); await ol(ikisine((y) => konus(y, 'ck-k-ikiz')));
    const hop = ikisine((y) => konus(y, 'ck-k-hop'));
    for (let i = 0; i < 3; i++) { efekt('hop', 1 + .1 * i); const sag = i % 2 ? -1 : 1; await ol(ikisine((y) => git(y, { dx: 90 + (y === 'sol' ? 50 : -50) * sag, dy: 46, aci: (y === 'sol' ? 9 : -9) * sag, boy: 1.08 }, 190, 'ease-out'))); await ol(ikisine((y) => git(y, { dx: 90, dy: 0, boy: .9 }, 170, 'ease-in'))); }
    await ol(hop); efekt('kayma', 1.3); await ol(ikisine((y) => git(y, { dx: 90, dy: 30, en: -1 }, 230))); await ol(ikisine((y) => git(y, { dx: 90, dy: 30, en: 1 }, 230))); efekt('yasasin', 1.1, .6); await ol(ikisine((y) => git(y, { dx: 150, aci: 9, dy: 0 }, 220))); await ol(s.bekle(200));
  }
  /** Yalnız rengi tutanlar: sırayla öne atılır, sonra burun buruna itişir. */
  async function renk(ol: Ol): Promise<void> {
    const ilk = YANLAR.find((y) => cesit(y) === 'cizgili')!;
    for (const y of [ilk, oteki(ilk)]) { minoYuz('sasar', y); yuz(oteki(y), 'kizgin'); efekt('hop', y === 'sol' ? 1.15 : .9); void git(oteki(y), { dx: -46, aci: -13 }, 220); await ol(git(y, { dx: 170, dy: 24, aci: 8 }, 230, 'cubic-bezier(.3,1.5,.6,1)')); await ol(konus(y, OZ[cesit(y)][1] === 'cizgili' ? 'ck-k-cizgili' : 'ck-k-benekli', 'kizgin')); }
    YANLAR.forEach((y) => yuz(y, 'kizgin')); efekt('lap', .9); await ol(ikisine((y) => git(y, { dx: 176, aci: 8 }, 170, 'ease-in')));
    for (const [i, it] of [70, -80, 60, -50].entries()) { minoYuz('sasar', it > 0 ? 'sag' : 'sol'); efekt('lap', 1.1 + .08 * i, .7); await ol(ikisine((y) => git(y, { dx: 176 + (y === 'sol' ? it : -it), aci: 8 + (y === 'sol' ? it : -it) / 14 }, 230))); }
    efekt('boing'); minoYuz('guler'); await ol(ikisine((y) => git(y, { dx: -40, aci: -16 }, 200, 'ease-out'))); efekt('gul1', 1.1, .7); await ol(ikisine((y) => git(y, { dx: -20, aci: -8, en: -1 }, 200))); await ol(s.bekle(420));
  }
  /** Yalnız deseni tutanlar: sırayla boy uzatır, ikisi birden titrer ve akordeon gibi çöker. */
  async function desen(ol: Ol): Promise<void> {
    const ilk = YANLAR.find((y) => cesit(y) === 'benekli')!, boylar = [1.07, 1.12, 1.16, 1.19]; YANLAR.forEach((y) => yuz(y, 'kizgin'));
    for (const [i, boy] of boylar.entries()) {
      const y = i % 2 ? oteki(ilk) : ilk; minoYuz('sasar', y); efekt('kayma', 1 + .14 * i, .9); await ol(git(y, { dx: 60, boy, dy: 4 * i }, 260, 'cubic-bezier(.3,1.5,.6,1)'));
      if (i < 2) await ol(konus(y, OZ[cesit(y)][0] === 'mavi' ? 'ck-k-mavi' : 'ck-k-kirmizi', 'kizgin')); else await ol(s.bekle(120));
    }
    for (const y of YANLAR) el[y].poz(el[y].simdi).animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }], { duration: 70, iterations: 8, direction: 'alternate' });
    efekt('ip', 1.3, .7); await ol(ikisine((y) => git(y, { dx: 60, boy: 1.2, dy: 10 }, 560))); efekt('pof', .8); minoYuz('guler'); YANLAR.forEach((y) => yuz(y, 'acik'));
    await ol(ikisine((y) => git(y, { dx: 60, boy: .56, en: 1.2 }, 170, 'ease-in'))); await ol(s.bekle(300)); efekt('boing', 1.1); YANLAR.forEach((y) => yuz(y, 'duz')); await ol(ikisine((y) => git(y, { boy: 1.1 }, 200, 'ease-out'))); await ol(ikisine((y) => git(y, {}, 150))); efekt('gul2', 1.1, .6);
  }

  /** Kuklanın üstündeki bir nokta (boynunun dibinden ortaya ve yukarı), sahnede. */
  const yeri = (y: Yan, ox: number, oy: number): Nokta => { const m = new DOMMatrix(getComputedStyle(el[y].el).transform), k = y === 'sol' ? 1 : -1, p = m.transformPoint(new DOMPoint(ox * k, -oy)); return [EL[y] + p.x, DIP + p.y]; };
  const BURUN: Record<Yuz, Nokta> = { duz: [232, 503], acik: [224, 556], kizgin: [236, 498] }, AGIZ: Nokta = [172, 394], burnu = (y: Yan): Nokta => yeri(y, ...BURUN[(el[y].simdi.split('-')[1] ?? 'duz') as Yuz]);
  function lastikKoy([ax, ay]: Nokta, [bx, by]: Nokta): void { const u = Math.max(1, Math.hypot(bx - ax, by - ay)); Object.assign(lastik.style, { left: ax - 39 + 'px', top: ay - 37 + 'px', width: Math.max(141, u + 39 + 32) + 'px', transform: `rotate(${Math.atan2(by - ay, bx - ax)}rad) scaleY(${Math.max(.62, 1 - u / 2200)})`, visibility: 'visible' }); }
  /** Hiçbir şeyi tutmayanlar: mavi kukla öbürünün burnunu ısırıp çeker, burun lastik gibi uzar, bırakınca geri çarpar. */
  async function hic(ol: Ol): Promise<void> {
    const no = gosteri, a = YANLAR.find((y) => cesit(y) === 'cizgili')!, b = oteki(a); minoYuz('sasar', b); yuz(b, 'acik'); void git(a, { dx: 60, aci: 12 }, 260); await ol(git(b, { dx: -50, aci: -10 }, 260));
    await ol(git(b, { dx: 444, dy: 44 }, 200, 'ease-in')); efekt('ham'); yuz(a, 'kizgin'); let tut = true;
    const izle = kareler(s, 6000, () => { if (tut && no === gosteri) lastikKoy(burnu(a), yeri(b, ...AGIZ)); }); void izle;
    const soz = konus(a, 'ck-k-burnum', 'kizgin'); await ol(s.bekle(140));
    for (const [i, dx] of [250, 300, 90, 150, -50].entries()) { if (i % 2 === 0) efekt('lastik', 1 + .12 * i); await ol(git(b, { dx, dy: 44 - i * 5, aci: i % 2 ? 2 : -6 }, i % 2 ? 150 : 330, 'ease-out')); void git(a, { dx: 60 + i * 10, aci: 12 + i }, 160); }
    await ol(soz); await ol(s.bekle(140));
    // Bırakır: burun sahibine geri çarpar.
    tut = false; const uc = yeri(b, ...AGIZ), kok = burnu(a); efekt('boing', 1.2); void git(b, { dx: -70, aci: -16 }, 200, 'ease-out');
    await ol(kareler(s, 130, (t) => { if (no === gosteri) lastikKoy(kok, [uc[0] + (kok[0] - uc[0]) * t, uc[1] + (kok[1] - uc[1]) * t]); })); lastik.style.visibility = 'hidden'; efekt('lap', 1.2); yuz(a, 'acik'); minoYuz('guler');
    await ol(git(a, { dx: -60, aci: -18 }, 130, 'ease-out')); for (const c of [10, -8, 5]) await ol(git(a, { aci: c }, 110)); efekt('gul1', 1.05, .8); yuz(a, 'duz'); yuz(b, 'duz'); void git(b, {}, 200); await ol(git(a, {}, 140));
  }

  // ── çorap giydirme ──
  /** Elden çıkan çorap ipteki yerine döner. */
  async function ipe(i: number, x: number, y: number): Promise<void> { const r = s.koy('corap-' + CORAP[i], x - 114, y - 177, 1.14, 2300); efekt('hop', .9); await firlat(s, r, IPX[i] - x, ipY(IPX[i]) - 20 + 177 - y, 380, 120, 360); r.remove(); if (giyili.sol !== i && giyili.sag !== i) { asili[i].style.visibility = ''; salla(asili[i], 9, 460); } }
  async function giydir(y: Yan, i: number, u: Ucan): Promise<void> {
    const eski = giyili[y]; giyili[y] = i; const { ol } = gosteriBasla(); yaz('gosteri'); asili[i].style.visibility = 'hidden'; await u.git(EL[y], 660, .9, 150); u.kaldir(); if (eski !== null) void ipe(eski, EL[y], 640);
    if (giyili[y] !== i) return; const z = oteki(y); if (giyili[z] !== null) { yuz(z, 'duz'); void git(z, { aci: 8, dx: 20 }, 200); }
    el[y].poz('pati-dar'); efekt('hisir'); await ol(git(y, { boy: .7 }, 90)); yuz(y, 'acik'); efekt('boing', y === 'sol' ? 1.25 : 1.05); el[y].el.style.transform = bicim(y, { boy: .3, en: 1.15 });
    await ol(git(y, { boy: 1.14, dy: 14 }, 230, 'ease-out')); await ol(git(y, { boy: .96 }, 120)); void goster();
  }

  // ── bitiş: ikizler, burun çekme ve bir atışma görüldü ──
  const atisma = (): boolean => gorulen.has('renk') || gorulen.has('desen'), tamam = (): boolean => gorulen.has('ikiz') && gorulen.has('hic') && atisma();
  const eksik = (b: Bag): boolean => !gorulen.has(b) && !((b === 'renk' || b === 'desen') && atisma());
  async function son(): Promise<void> {
    if (s.bitti) return; s.bitti = true; gosteriBasla(); yaz('son'); YANLAR.forEach((y) => yuz(y, 'duz')); minoYuz('bakar'); mino.sira(1000); await mino.git([MINO[0], 1046], 320);
    await ikisine((y) => git(y, { dx: -170, dy: -30, aci: 20 }, 260));
    for (const [i, l] of ([['sol'], ['sag'], YANLAR] as Yan[][]).entries()) { await Promise.all(l.map((y) => git(y, { dx: -128, dy: -46, aci: 26 }, 150, 'ease-in'))); efekt('opucuk', 1 + .08 * i); minoYuz('gidik'); salla(mino.poz('gidik'), i === 2 ? 3 : i ? 5 : -5, 300); if (i === 2) break; await Promise.all(l.map((y) => git(y, { dx: -180, dy: -30, aci: 18 }, 170))); await s.bekle(110); }
    await s.anlat('ck-gidik'); efekt('yasasin'); minoYuz('guler'); void ikisine(async (y) => { yuz(y, 'acik'); for (let k = 0; k < 3; k++) { await git(y, { dx: -20, dy: 40, boy: 1.06, aci: k % 2 ? 7 : -7 }, 210, 'ease-out'); await git(y, { dx: -20 }, 190, 'ease-in'); } });
    const b = s.anlat('ck-bitti'); await s.bekle(900); s.tamamla(); await b;
  }

  s.cagir = () => {
    if (s.bitti || tt.tutulan || s.sahne.dataset.kukla !== 'hazir') return; const ipte = CORAP.map((_, i) => i).filter((i) => giyili.sol !== i && giyili.sag !== i), dolu = YANLAR.filter((y) => giyili[y] !== null);
    const iyi = dolu.length ? ipte.filter((i) => dolu.some((y) => eksik(bagi(CORAP[i], cesit(y))))) : ipte; s.sirayla((iyi.length ? iyi : ipte).map((i) => asili[i]));
  };
  const isikli = (y: Yan | null): void => { for (const k of YANLAR) el[k].el.classList.toggle('parlak', k === y); };
  const hangi = (x: number, y: number): Yan | null => y < TEZGAH + 70 ? x < 1360 ? 'sol' : 'sag' : null;
  let oncekiEl: Yan | undefined;
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => {
      if (y > TEZGAH + 90) { const i = IPX.findIndex((a) => Math.abs(x - a) < 180); return i >= 0 && giyili.sol !== i && giyili.sag !== i && asili[i].style.visibility !== 'hidden' ? String(i) : null; }
      if (tt.tutulan) return null; const e = YANLAR.find((a) => giyili[a] !== null && Math.abs(x - EL[a]) < 230 && y > 320); return e ? String(giyili[e]) : null;
    },
    cizim: (a) => ({ ad: 'corap-' + CORAP[+a], en: 200 * 1.32 * s.oran, kaynak: asili[+a], kalk: .45 }),
    tut: (a) => {
      const i = +a, y = YANLAR.find((k) => giyili[k] === i);
      oncekiEl = y;
      if (y) { gosteriBasla(); giyili[y] = null; asili[i].style.visibility = ''; el[y].poz('pati-acik'); efekt('pof', 1.3); void git(y, { boy: .8 }, 60).then(() => git(y, {}, 160)); const z = oteki(y); if (giyili[z] !== null) { yuz(z, 'acik'); void git(z, { aci: 10, dx: 40 }, 220); } minoYuz('sasar', y); yaz('elde'); }
      s.sirayla(YANLAR.filter((k) => giyili[k] === null).map((k) => el[k].poz(el[k].simdi)));
    },
    iptal: (a, u) => {
      u.kaldir();
      if (oncekiEl) {
        giyili[oncekiEl] = +a;
        asili[+a].style.visibility = 'hidden';
        void goster();
      } else s.cagir();
    },
    ust: (a, x, y) => isikli(a ? hangi(x, y) : null),
    birak: (a, x, y, u) => { const h = hangi(x, y); if (h) void giydir(h, +a, u); else void u.don().then(() => { if (s.sahne.dataset.kukla === 'elde') void goster(); else s.cagir(); }); },
    bos: (_, x, y) => { if (y < TEZGAH && Math.abs(x - 1360) < 280 && y > 480) { efekt('miyav', 1.1, .6); if (s.sahne.dataset.kukla === 'hazir') { minoYuz('guler'); s.sonra(900, () => { if (mino.simdi === 'guler' && s.sahne.dataset.kukla === 'hazir') minoYuz('bakar'); }); } } else for (const k of YANLAR) if (giyili[k] === null && Math.abs(x - EL[k]) < 200 && y > 480 && y < TEZGAH) { efekt('hop', 1.2, .6); salla(el[k].poz('pati-acik'), 9); } },
  });

  // Parlayan nesne, işareti bitince kendi sallanmasına döner.
  s.sahne.addEventListener('animationend', (e) => { if (e.animationName === 'cagir-sahne') (e.target as HTMLElement).classList.remove('sira', 'yerli'); });
  minoYuz('bakar'); yaz('hazir');
  s.elYolu = () => {
    if (s.bitti || s.sahne.dataset.kukla !== 'hazir') return null; const bosEl = YANLAR.find((y) => giyili[y] === null), ipte = CORAP.map((_, i) => i).filter((i) => giyili.sol !== i && giyili.sag !== i);
    const i = ipte.find((a) => YANLAR.some((y) => giyili[y] !== null && eksik(bagi(CORAP[a], cesit(y))))) ?? ipte[1] ?? ipte[0]; return [[IPX[i], 1280], [EL[bosEl ?? 'sag'], 760]];
  };
  return () => s.giris('ck-basla', 'ck-giydir');
}
export const corapKukla: Tanim = { ad: 'Çorap Kuklaları', klasor: 'kukla', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
