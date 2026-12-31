import './cee.css';
import { efekt, konusuyor } from './ses';
import { dokun, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Ce-e! (2 yaş, Başlangıç): aile ipteki çarşafların arkasına saklanır, ayakları görünür. Çocuk çarşafa dokunur, saklanan "Ce-e!" der.
 * Görünmeyenin yok olmadığını oyunla yaşar; aile sözcüklerini duyar. Sonda Umut çarşaftan çarşafa kaçar, çarşafı başına geçirip yürür.
 */
type Kim = 'anne' | 'baba' | 'dede' | 'babaanne' | 'efe' | 'asya' | 'umut';
const YERLER = [760, 1360, 1960], YER = 1400, ON = 1454, IP = [322, 342, 322], RENK = ['mavi', 'sari', 'pembe'], TURLAR: Kim[][] = [['anne', 'efe', 'asya'], ['dede', 'baba', 'babaanne']];
const GUL: Record<Kim, [string, number]> = { anne: ['gul-anne', 1], babaanne: ['gul-anne', .86], baba: ['gul-baba', 1], dede: ['gul-baba', .86], efe: ['gul1', 1], asya: ['gul2', 1.05], umut: ['gul-bebek', 1] };
/** Sondaki aile resmi: büyükler arkada, küçükler önde. */
const RESIM: Record<Kim, Nokta> = { dede: [600, 1356], baba: [1030, 1350], anne: [1690, 1354], babaanne: [2136, 1358], efe: [800, ON], asya: [1846, ON], umut: [1360, ON] };
const GOLGE: Record<Kim, number> = { baba: 420, anne: 360, dede: 400, babaanne: 360, efe: 330, asya: 290, umut: 270 };

function kur(s: Sayfa): () => Promise<void> {
  const kisi = {} as Record<Kim, Kisi>; for (const a of Object.keys(RESIM) as Kim[]) kisi[a] = new Kisi(s, a, ['sakli', 'cee'], 1).golgeli(GOLGE[a]);
  const carsaf = YERLER.map((x, i) => {
    const acik = s.koy(`carsaf-${RENK[i]}-acik`, x - 300, IP[i], 1, 1450), toplu = s.koy(`carsaf-${RENK[i]}-toplu`, x - 300 - 128, IP[i] - 6, 1, 500);
    for (const r of [acik, toplu]) r.classList.add('carsaf', 'salin'); acik.style.animationDelay = -i * 900 + 'ms'; acik.style.visibility = 'hidden'; return { acik, toplu, kapali: false };
  });
  const hayalet = RENK.map((r) => { const k = new Kisi(s, '', [`hayalet-${r}-a`, `hayalet-${r}-b`], 1).golgeli(330); return k; });
  let tur = -1, kac = 0, soz = 0, umutYeri = -1, yuruyen = -1, mesgul = true; const arkada: (Kim | null)[] = [null, null, null], acildi = new Set<number>(), oynar = new Set<Kim>();
  const yaz = (hal: string): void => { mesgul = hal !== 'hazir'; Object.assign(s.sahne.dataset, { cee: hal, tur: String(tur), kapali: carsaf.map((c, i) => c.kapali ? i : '').join(''), umut: String(umutYeri), yuruyen: yuruyen < 0 ? '' : String(Math.round(hayalet[yuruyen].x)) }); };
  const guldur = (k: Kim): void => efekt(...GUL[k], .85);

  // ── çarşaf ──
  async function kapat(i: number): Promise<void> {
    const c = carsaf[i]; if (c.kapali) return; c.kapali = true; c.acik.style.visibility = 'visible'; c.toplu.style.visibility = 'hidden';
    await s.biter(c.acik.animate([{ transform: 'translateX(-190px) scaleX(.36)' }, { transform: 'translateX(12px) scaleX(1.05)', offset: .75 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.6,.4,1)' }));
  }
  async function ac(i: number): Promise<void> {
    const c = carsaf[i]; if (!c.kapali) return; c.kapali = false; efekt('kayma', 1.15 + .08 * i, .9);
    await s.biter(c.acik.animate([{ transform: 'none' }, { transform: 'translateX(-210px) scaleX(.34)' }], { duration: 210, easing: 'ease-in' })); if (c.kapali) return;
    c.acik.style.visibility = 'hidden'; c.toplu.style.visibility = 'visible'; void c.toplu.animate([{ transform: 'scaleX(1.18) rotate(2deg)' }, { transform: 'scaleX(.92) rotate(-1.5deg)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  }

  // ── kişiler ──
  /** Hoplaya hoplaya koşar. */
  async function kos(k: Kisi, x: number, y: number, ms: number): Promise<void> { const n = Math.max(2, Math.round(ms / 170)), x0 = k.x, y0 = k.y; for (let i = 1; i <= n; i++) await k.git([x0 + (x - x0) * i / n, y0 + (y - y0) * i / n], ms / n, Math.min(y0, y) - 46, 1, i % 2 ? 4 : -4); }
  /** Eller yüzde bekler, sonra kollar açılır: ce-e! */
  async function ceE(a: Kim, bekle = 420): Promise<void> {
    if (oynar.has(a)) return; oynar.add(a); const k = kisi[a]; salla(k.poz('sakli'), 2.5, bekle); await s.bekle(bekle); k.poz('cee'); guldur(a); efekt('hop', 1.1, .7);
    await k.git([k.x, k.y], 330, k.y - 90); await k.git([k.x, k.y], 230, k.y - 34); oynar.delete(a);
  }
  const rahat = async (): Promise<void> => { while (konusuyor() || oynar.size) await s.bekle(60); };

  /** Eskiler çarşafların arkasından kaçar, yeniler koşup gelir; çocuk kimin geldiğini görür. */
  async function yeniTur(): Promise<void> {
    tur++; yaz('degisir'); acildi.clear(); const eski = arkada.filter((a): a is Kim => !!a), yeni = TURLAR[tur] ?? ['umut'];
    if (eski.length) { for (const a of eski) kisi[a].poz('sakli'); efekt('ruzgar', 1.2, .6); await Promise.all(YERLER.map(async (_, i) => { await s.bekle(110 * i); await kapat(i); })); void s.anlat(tur === 1 ? 'ce-yine' : 'ce-umut-gel'); efekt('kos', 1, .8); }
    const giden = eski.map(async (a, i) => { await s.bekle(120 * (eski.length - 1 - i)); await kos(kisi[a], 3150, YER, 900); kisi[a].gizle(); });
    const gelen = yeni.map(async (a, i) => { const k = kisi[a], h = yeni.length === 1 ? 1 : i; if (eski.length) { k.poz('cee'); k.koy(-420 - (yeni.length - 1 - i) * 60, YER, 800 + i); await s.bekle(420 + (yeni.length - 1 - i) * 150); await kos(k, YERLER[h], YER, 620 + 260 * h); } k.poz('sakli'); arkada[h] = a; salla(carsaf[h].acik, 1.6, 380); });
    if (yeni.length === 1) { arkada[0] = arkada[2] = null; umutYeri = 1; }
    await Promise.all([...giden, ...gelen]); await rahat(); yaz('hazir'); s.soru = tur < 2 ? 'ce-ac' : 'ce-umut-nerede'; s.cagir(); if (tur === 2) void s.anlat('ce-umut-nerede', true);
  }

  async function dokunCarsaf(i: number): Promise<void> {
    if (tur === 2) { void umutKacar(i); return; }
    const a = arkada[i]!; acildi.add(i); yaz(acildi.size === 3 ? 'gosteri' : 'hazir'); const no = ++soz; void ac(i); void ceE(a); await s.bekle(440); if (no === soz) void s.anlat('ce-' + a);
    if (acildi.size < 3) { await s.bekle(500); if (no === soz) s.cagir(); return; }
    await s.bekle(400); await rahat(); await s.bekle(250); void yeniTur();
  }

  // ── Umut: çarşaftan çarşafa kaçar, sonuncusunu başına geçirir ──
  async function umutKacar(i: number): Promise<void> {
    const kapali = [0, 1, 2].filter((k) => carsaf[k].kapali && k !== i); yaz('gosteri'); const u = kisi.umut;
    if (kapali.length) {
      void ac(i); if (umutYeri === i) { const h = kapali[kac++ % kapali.length]; umutYeri = h; efekt('kos', 1.4); guldur('umut'); await s.bekle(170); await kos(u, YERLER[h], YER, 420 + Math.abs(h - i) * 170); u.poz('sakli'); } else await s.bekle(300);
      void s.anlat('ce-yok'); await s.bekle(500); salla(carsaf[umutYeri].acik, 3, 600); efekt('gul-bebek', 1.1, .6); yaz('hazir'); s.cagir(); return;
    }
    // Son çarşaf Umut'un başına düşer, çarşaf yürümeye başlar.
    const c = carsaf[i], y = hayalet[i]; efekt('kayma', .9); await s.biter(c.acik.animate([{ transform: 'none' }, { transform: 'translateY(60px) scale(.92,.98)', offset: .3 }, { transform: 'translateY(420px) scale(.72,.52)' }], { duration: 330, easing: 'ease-in', fill: 'forwards' })); c.kapali = false; c.acik.style.visibility = 'hidden'; u.gizle(); umutYeri = -1;
    y.koy(YERLER[i], YER + 20, 1500); y.poz(`hayalet-${RENK[i]}-a`); efekt('pof'); await s.biter(y.el.animate([{ transform: 'scale(1.18,.72)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], { duration: 360 })); yuruyen = i; void s.anlat('ce-hayalet'); await y.git([y.x, ON], 220); yaz('hazir'); s.soru = 'ce-hayalet-ac'; void yurut(y, i);
  }
  async function yurut(y: Kisi, i: number): Promise<void> {
    let yon = y.x > 1360 ? -1 : 1, adim = 0;
    while (s.yasiyor && yuruyen === i) {
      if (y.x > 1980) yon = -1; if (y.x < 740) yon = 1; y.poz(`hayalet-${RENK[i]}-${adim++ % 2 ? 'a' : 'b'}`); efekt(adim % 2 ? 'birak' : 'tik', 1.3, .35); await y.git([y.x + yon * 74, ON], 250, ON - 16, 1, yon * 5); s.sahne.dataset.yuruyen = String(Math.round(y.x)); if (adim === 9 || adim % 24 === 0) { s.cagir(); if (!konusuyor()) void s.anlat('ce-hayalet-ac', true); }
    }
  }
  async function son(): Promise<void> {
    const i = yuruyen, y = hayalet[i], u = kisi.umut; yuruyen = -1; s.bitti = true; yaz('son'); const c = carsaf[i], x = Math.min(2060, Math.max(660, y.x)); efekt('pof', 1.2); y.gizle(); c.acik.getAnimations().forEach((a) => { if (!(a instanceof CSSAnimation)) a.cancel(); });
    // Çarşaf havalanıp ipine döner.
    c.acik.style.visibility = 'visible'; c.acik.style.zIndex = '1600'; void s.biter(c.acik.animate([{ transform: `translate(${x - YERLER[i]}px,380px) scale(.8,.45)` }, { transform: `translate(${(x - YERLER[i]) / 2}px,-160px) scale(.7,.6) rotate(10deg)`, offset: .55 }, { transform: 'translateX(-210px) scaleX(.36)' }], { duration: 620, easing: 'ease-in-out' })).then(() => { c.acik.style.visibility = 'hidden'; c.toplu.style.visibility = 'visible'; });
    u.koy(x, ON, 1520); const b = s.anlat('ce-umut'); await ceE('umut', 60); await b; efekt('kos', 1, .8);
    if (Math.abs(x - 1360) > 40) void kos(u, 1360, ON, 420); const gel = (Object.keys(RESIM) as Kim[]).filter((a) => a !== 'umut');
    await Promise.all(gel.map(async (a, n) => { const k = kisi[a], [hx, hy] = RESIM[a], sol = hx < 1360; k.poz('sakli'); k.koy(sol ? -420 : 3140, hy, hy); await s.bekle(70 * n); await kos(k, hx, hy, 820); })); u.poz('sakli'); u.sira(1520); await s.bekle(320);
    efekt('yasasin'); void s.anlat('ce-bitti'); for (const a of Object.keys(RESIM) as Kim[]) { const k = kisi[a]; void (async () => { for (let n = 0; n < 3; n++) { k.poz('cee'); await k.git([k.x, k.y], 340, k.y - 80 + 20 * n); } })(); } guldur('umut'); await s.bekle(900); s.tamamla(); await rahat();
  }

  s.elYolu = () => { if (s.bitti || mesgul) return null; if (yuruyen >= 0) return [[hayalet[yuruyen].x, 1120]]; const i = carsaf.findIndex((c) => c.kapali); return i < 0 ? null : [[YERLER[i], 900]]; };
  s.cagir = () => { if (s.bitti || mesgul) return; s.sirayla(yuruyen >= 0 ? [hayalet[yuruyen].el] : carsaf.filter((c) => c.kapali).map((c) => c.acik)); };
  dokun(s, (x, y) => {
    s.el.querySelector('.el')?.remove(); if (s.bitti || mesgul) return;
    if (yuruyen >= 0) { const k = hayalet[yuruyen]; if (Math.abs(x - k.x) < 330 && y > 820) void son(); return; }
    const i = YERLER.findIndex((a) => Math.abs(x - a) < 300); if (i < 0) return;
    if (carsaf[i].kapali) { if (y > 280) void dokunCarsaf(i); } else if (arkada[i] && tur < 2) { efekt('hop', 1.3, .5); void ceE(arkada[i]!, 300); }
  });

  // Parlayan nesne, işareti bitince kendi sallanmasına döner.
  s.sahne.addEventListener('animationend', (e) => { if (e.animationName === 'cagir-sahne') (e.target as HTMLElement).classList.remove('sira', 'yerli'); });
  // Açılışta herkes ortadadır, saklandıklarını çocuk görür.
  TURLAR[0].forEach((a, i) => { const k = kisi[a]; k.koy(YERLER[i], YER, 800 + i); k.poz('cee'); }); for (const c of carsaf) c.toplu.style.visibility = 'visible'; yaz('bas');
  return async () => {
    const b = s.anlat('ce-basla'); await s.bekle(700); for (const a of TURLAR[0]) kisi[a].poz('sakli'); await s.bekle(260); efekt('ruzgar', 1.2, .6); await Promise.all(YERLER.map(async (_, i) => { await s.bekle(130 * i); await kapat(i); }));
    TURLAR[0].forEach((a, i) => { arkada[i] = a; }); tur = 0; yaz('hazir'); s.soru = 'ce-ac'; s.cagir(); await b; if (acildi.size) return; await s.anlat('ce-ac', true);
  };
}
export const ceE: Tanim = { ad: 'Ce-e!', klasor: 'cee', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
