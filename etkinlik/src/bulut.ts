import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, kitapNoktasi, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Yağmuru Kim Yaptı: güneş denizi ısıtır, buhar bulut olur; bulut dağda üşür, yağmur dereden denize döner.
 * İkinci seferde bulut soğuk tepeye çıkarılırsa kar yağar, Kino kardan adama döner; güneş onu eritir, su yine denize akar.
 */
type Asama = 'gunes' | 'buhar' | 'it' | 'erit';
const BAS: Nokta = [1620, 450], DENIZ: Nokta = [560, 450], DOGUS: Nokta = [1000, 440], KIYI = 1010, DAG = 1800, SOGUK = 500, TEPE: Nokta = [2150, 420], YAMAC: Nokta = [2010, 590], SU = 975;
const KECI: Nokta = [1230, 1125], KINO: Nokta = [1560, 1435], KINO2: Nokta = [2085, 1420];
const CICEK: Nokta[] = [[2352, 1110], [1812, 1445], [1640, 985], [1255, 1450], [1490, 1115], [975, 1075]];
/** Derenin yolu: dağın eteğinden denize. */
const DERE: Nokta[] = [[2080, 850], [1930, 890], [1850, 950], [1930, 1055], [1800, 1155], [1480, 1230], [1160, 1270], [880, 1300]];

function kur(s: Sayfa): () => Promise<void> {
  const yesil = s.resim('fon-yesil', s.sahne); Object.assign(yesil.style, { left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '1', maskImage: 'linear-gradient(to left,#000 45%,transparent 55%)', maskSize: '220% 100%', maskPosition: '0% 0' });
  const gunes = new Kisi(s, 'gunes', [''], 1.25), bulut = new Kisi(s, 'bulut', ['minik', 'oksur', 'dolu', 'usur', 'hapsu'], 1.2), keci = new Kisi(s, 'keci', ['yer', 'eridi', 'sevin', 'bak'], 1.08), kino = new Kisi(s, 'kino', ['kova', 'sevin', 'havuc', 'kardan', 'islak'], 1.08);
  const GB = s.olcu('gunes')[1] * 1.25 / 2, BB = s.olcu('bulut-dolu')[1] * 1.2 / 2, cicek = CICEK.map(([x, y], i) => { const k = new Kisi(s, 'cicek' + (i % 3 + 1), ['solgun', 'acik'], 1); k.golgeli(110, -57); k.poz('solgun'); k.koy(x + 57, y); return k; });
  /** Güneş ile bulut ortasından tutulur; Kisi ayağından durur. */
  const koyG = (x: number, y: number): void => gunes.koy(x, y + GB, 30), koyB = (x: number, y: number): void => bulut.koy(x, y + BB, 40), ortaB = (): Nokta => [bulut.x, bulut.y - BB], ortaG = (): Nokta => [gunes.x, gunes.y - GB];
  keci.golgeli(230); kino.golgeli(330);
  gunes.poz(''); koyG(...BAS); keci.poz('yer'); keci.koy(...KECI); kino.poz('kova'); kino.koy(...KINO); bulut.poz('minik'); koyB(...DOGUS); bulut.gizle();
  const tumsek = s.koy('tumsek', KINO2[0] - s.olcu('tumsek')[0] / 2, KINO2[1] + 40 - s.olcu('tumsek')[1], 1, KINO2[1] + 5); Object.assign(tumsek.style, { visibility: 'hidden', transformOrigin: '50% 100%' }); for (const a of ['buhar', 'damla', 'kar']) s.resim(a);
  let asama: Asama = 'gunes', tur = 0, mesgul = true, yanlis = 0, isaretci = -1, tutulan: 'gunes' | 'bulut' | null = null, dx = 0, dy = 0, hedef: Nokta = [0, 0], titrer: Animation | null = null;
  const titre = (ac: boolean): void => { if (ac === !!titrer) return; if (ac) titrer = bulut.el.animate([{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 110, iterations: Infinity }); else { titrer?.cancel(); titrer = null; } };
  const kaydir = async (k: Kisi, koy: (x: number, y: number) => void, orta: Nokta, hedefN: Nokta, ms: number): Promise<void> => { const [a, b] = orta; koy(...hedefN); await s.biter(k.el.animate([{ transform: `translate(${a - hedefN[0]}px,${b - hedefN[1]}px)` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' })); };
  /** Damla ya da kar tanesi, bulutun altından yere. */
  function yagdir(ad: 'damla' | 'kar', adet: number, ms: number, yer: number, en: number): void {
    for (let i = 0; i < adet; i++) s.sonra(i * ms / adet, () => { const [bx, by] = ortaB(), w = s.olcu(ad)[0], x = bx + ((i * 61) % 100 / 100 - .5) * en, r = s.koy(ad, x - w / 2, by + 60, 1, 35), yol = yer - by - 60 - s.olcu(ad)[1] + (i % 5) * 16; void s.biter(r.animate(ad === 'damla' ? [{ transform: 'scale(.3)' }, { transform: 'translateY(40px)', offset: .15, easing: 'ease-in' }, { transform: `translateY(${yol}px)`, offset: .92 }, { transform: `translateY(${yol + 30}px) scale(1.4,.1)` }] : [{ transform: 'scale(.3)' }, { transform: `translate(${i % 2 ? 46 : -46}px,${yol / 2}px) rotate(120deg)`, offset: .5 }, { transform: `translate(0,${yol}px) rotate(240deg)` }], { duration: ad === 'damla' ? 560 : 1150, easing: 'linear' })).then(() => r.remove()); if (i % 4 === 0) efekt(ad === 'damla' ? 'tik' : 'pof', ad === 'damla' ? 1.7 + i % 3 * .2 : 2); });
  }
  /** Su dere boyunca denize gider. */
  async function dereAk(adet = 3): Promise<void> { efekt('su', .9); await Promise.all(Array.from({ length: adet }, async (_, i) => { await s.bekle(i * 230); const [w, h] = s.olcu('damla'), r = s.koy('damla', DERE[0][0] - w / 2, DERE[0][1] - h, 1, 34); await s.biter(r.animate(DERE.map(([x, y], q) => ({ transform: `translate(${x - DERE[0][0]}px,${y - DERE[0][1] - (q % 2) * 14}px) rotate(${q % 2 ? 78 : 96}deg)` })), { duration: 1250, easing: 'ease-in-out' })); r.remove(); efekt('su', 1.4); })); }
  const soru = (): string => (asama === 'gunes' ? (tur ? 'bl-3' : 'bl-1') : asama === 'it' ? (tur ? 'bl-4' : 'bl-2') : 'bl-5');
  const cagirSor = async (): Promise<void> => { mesgul = false; s.sahne.dataset.asama = asama; s.cagir(); await s.anlat(soru(), true); };

  // ── güneş ──
  async function buharla(): Promise<void> {
    mesgul = true; asama = 'buhar'; yanlis = 0; await kaydir(gunes, koyG, ortaG(), DENIZ, 220); efekt('in', 1.3); void s.biter(gunes.poz('').animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 2600, easing: 'ease-in-out' })); const soz = s.anlat(tur ? 'bl-buhar2' : 'bl-buhar'); mesgul = false;
    bulut.poz('minik'); koyB(...DOGUS); bulut.gizle(); for (let i = 0; i < 3; i++) {
      for (let q = 0; q < 3; q++) s.sonra(q * 170, () => { const [w, h] = s.olcu('buhar'), x = 420 + q * 115, r = s.koy('buhar', x - w / 2, SU - h, 1, 32), [cx, cy] = ortaB(); void s.biter(r.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'translateY(-90px) scale(1) rotate(8deg)', opacity: 1, offset: .4 }, { transform: `translate(${cx - x}px,${cy - SU + 90}px) scale(.35) rotate(-14deg)`, opacity: 1 }], { duration: 760, easing: 'ease-in-out' })).then(() => r.remove()); }); efekt('hisir', 1.3);
      await s.bekle(780); while (tutulan === 'bulut' || mesgul) await s.bekle(120); if (!i) koyB(...DOGUS); bulut.el.style.scale = ['.7', '1.1', '1'][i]; buyu(i === 2 ? 'dolu' : 'minik', i ? '.7' : '0'); efekt('pof', 1.3 - i * .2);
    } mesgul = true; birak(); await soz; asama = 'it'; await cagirSor();
  }
  const buyu = (d: string, bas: string): void => { void s.biter(bulut.poz(d).animate([{ scale: bas }, { scale: '1.12', offset: .6 }, { scale: '1' }], { duration: 320, easing: 'ease-out' })); };
  async function yanlisGunes(): Promise<void> {
    mesgul = true; yanlis++; const [x] = ortaG(); salla(gunes.el, 6);
    if (Math.abs(x - KECI[0]) < 270) { keci.yere('eridi', false); efekt('lap'); s.sonra(300, () => efekt('gul2')); await Promise.all([s.anlat('bl-dondurma'), s.bekle(1500)]); efekt('pof'); keci.yere('yer', false); } else { cicek.forEach((c) => salla(c.el, 5)); efekt('ruzgar', 1.2); await Promise.all([s.anlat(asama === 'erit' ? 'bl-kino-nerede' : 'bl-sicak'), s.bekle(1000)]); }
    const git: Nokta = asama === 'erit' ? KINO2 : DENIZ; if (yanlis >= 2) void s.elGoster(s.ekranda(...ortaG()), s.ekranda(git[0], asama === 'erit' ? 520 : git[1])); mesgul = false; s.soru = soru(); s.cagir();
  }
  async function erit(): Promise<void> {
    mesgul = true; s.bitti = true; await kaydir(gunes, koyG, ortaG(), [KINO2[0] - 90, 470], 240); efekt('in', 1.3); const k = kino.poz('kardan'); void s.biter(gunes.poz('').animate([{ scale: '1' }, { scale: '1.14' }, { scale: '1' }], { duration: 600, iterations: 2 })); efekt('lap', .8);
    void s.biter(tumsek.animate([{ transform: 'none' }, { transform: 'scale(1.15,0)' }], { duration: 1300, fill: 'forwards' })); await s.biter(k.animate([{ transform: 'none' }, { transform: 'scale(1.07,.9) rotate(-3deg)' }, { transform: 'scale(1.12,.78) rotate(3deg)' }], { duration: 1200, easing: 'ease-in' })); kino.golgeli(330); kino.yere('islak', false); efekt('su'); s.sonra(200, () => efekt('gul1')); keci.poz('sevin');
    const b = s.anlat('bl-bitti'); await dereAk(4); void kino.zipla(110, 'islak').then(() => kino.zipla(80)); void keci.zipla(90); cicek.forEach((c, i) => s.sonra(i * 80, () => void c.zipla(40))); efekt('yasasin'); await s.bekle(900); s.tamamla(); await b;
  }
  // ── bulut ──
  async function oksur(): Promise<void> { mesgul = true; yanlis++; const o = bulut.el.style.scale; titre(false); bulut.poz('oksur'); efekt('tukur', 1.4); s.sonra(260, () => efekt('tukur', 1.6)); salla(bulut.el, 8, 500); await Promise.all([s.anlat('bl-oksur'), s.bekle(900)]); bulut.poz('minik'); await kaydir(bulut, koyB, ortaB(), DOGUS, 260); bulut.el.style.scale = o; mesgul = false; }
  async function hapsir(yer: Nokta): Promise<{ soz: Promise<void> }> { titre(false); await kaydir(bulut, koyB, ortaB(), yer, 300); bulut.poz('usur'); titre(true); const soz = s.anlat('bl-hapsu'); await s.bekle(1300); titre(false); bulut.yere('hapsu', false); efekt('tukur', .7); efekt('pof', .8); void s.biter(bulut.el.animate([{ translate: '0 0' }, { translate: '-46px 0' }, { translate: '0 0' }], { duration: 260 })); return { soz }; /* sıradaki cümle hapşırık bitince başlar */ }
  const erisin = (ms: number): void => { void s.biter(bulut.el.animate([{ scale: '1' }, { scale: '.25', opacity: 1, offset: .9 }, { scale: '0', opacity: 0 }], { duration: ms, easing: 'ease-in' })).then(() => bulut.gizle()); };
  async function yagmur(): Promise<void> {
    mesgul = true; yanlis = 0; const h = await hapsir(YAMAC); yagdir('damla', 26, 1700, 960, 330); erisin(2100); await Promise.all([s.bekle(450), h.soz]); efekt('su', .8); const soz = s.anlat('bl-yagdi');
    void s.biter(yesil.animate([{ maskPosition: '0% 0' }, { maskPosition: '100% 0' }], { duration: 1900, easing: 'ease-in-out', fill: 'forwards' })).then(() => { yesil.style.maskImage = 'none'; }); cicek.forEach((c, i) => s.sonra(500 + i * 230, () => { c.golgeli(120); c.koy(...CICEK[i]); c.yere('acik', false); efekt('hop', 1.2 + i * .1); }));
    s.sonra(900, () => { kino.poz('sevin'); void kino.zipla(110); keci.poz('sevin'); void keci.zipla(80); efekt('yasasin', 1.1); }); await Promise.all([soz, s.bekle(2300)]); await Promise.all([dereAk(3), s.anlat('bl-dondu')]);
    tur = 1; asama = 'gunes'; keci.poz('yer'); void kaydir(gunes, koyG, ortaG(), BAS, 700); efekt('kos', 1.2); await kino.git(KINO2, 620, KINO2[1] - 130); kino.yere('havuc'); await Promise.all([s.anlat('bl-kar'), s.bekle(900)]); await cagirSor();
  }
  async function kar(): Promise<void> {
    mesgul = true; yanlis = 0; const h = await hapsir(TEPE); yagdir('kar', 26, 2000, KINO2[1], 420); erisin(2500); await h.soz; const soz = s.anlat('bl-kar-yagdi'); await s.bekle(700); tumsek.style.visibility = 'visible'; kino.golgeli(0); /* gölge karın altında kalır */ void s.biter(tumsek.animate([{ transform: 'scale(.4,0)' }, { transform: 'none' }], { duration: 1500, easing: 'ease-out' })); salla(kino.el, 3, 600); await s.bekle(1500); await soz;
    efekt('pof'); kino.yere('kardan'); belir(kino.el, 320); s.sonra(300, () => efekt('gul2')); keci.poz('bak'); await Promise.all([s.anlat('bl-kardan'), s.bekle(1300)]); asama = 'erit'; await cagirSor();
  }
  /** Bulut tepeye varmadan bırakıldı: kar değil yağmur yağar, Kino ıslanır. */
  async function islat(): Promise<void> {
    mesgul = true; yanlis++; await hapsir([KINO2[0], 640]); yagdir('damla', 16, 900, KINO2[1] - 330, 300); await s.bekle(600); kino.yere('islak', false); efekt('su'); s.sonra(250, () => efekt('gul2')); await Promise.all([s.anlat('bl-islak'), s.bekle(1500)]); bulut.poz('dolu'); await kaydir(bulut, koyB, ortaB(), [1330, 620], 420); kino.yere('havuc', false);
    if (yanlis >= 2) void s.elGoster(s.ekranda(...ortaB()), s.ekranda(...TEPE)); await cagirSor();
  }
  function bak(birakildi: boolean): void {
    const [x, y] = ortaB(), serin = x > DAG - 60 && y < SOGUK + 60; if (asama !== 'it') return; const d = serin ? 'usur' : 'dolu'; if (bulut.simdi !== d) bulut.poz(d); titre(serin && !birakildi);
    if (x < DAG) return; if (tur === 0) { birak(); void yagmur(); } else if (y < SOGUK) { birak(); void kar(); } else if (birakildi) void islat();
  }
  // ── parmak ──
  const { el } = s, yerde = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), birak = (): void => { isaretci = -1; tutulan = null; gunes.el.style.scale = ''; };
  function sur(): void { if (!s.yasiyor || tutulan !== 'bulut') return; const [x, y] = ortaB(); koyB(x + (hedef[0] - x) * .16, y + (hedef[1] - y) * .16); if (asama === 'buhar' && x > DOGUS[0] + 170) { birak(); void oksur(); return; } bak(false); requestAnimationFrame(sur); }
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || isaretci !== -1) return; const [x, y] = yerde(e), [gx, gy] = ortaG(), [bx, by] = ortaB(), gorunur = asama === 'buhar' || asama === 'it'; el.querySelector('.el')?.remove();
    if (gorunur && bulut.el.style.visibility !== 'hidden' && Math.hypot((x - bx) * .8, y - by) < 240) { if (!parmakYakala(e)) return; tutulan = 'bulut'; dx = bx - x; dy = by - y; hedef = [bx, by]; efekt('al', .8); requestAnimationFrame(sur); } else if (Math.hypot(x - gx, y - gy) < 250) { if (asama === 'buhar' || asama === 'it') { salla(gunes.el, 6); efekt('gul1', 1.3); s.cagir(); return; } if (!parmakYakala(e)) return; tutulan = 'gunes'; dx = gx - x; dy = gy - y; gunes.el.style.scale = '1.1'; efekt('al'); } else { if (Math.hypot(x - KECI[0], y - KECI[1] + 270) < 260) { salla(keci.el, 4); efekt('koyun', 1.3); } else if (Math.abs(x - kino.x) < 180 && y > 900) { salla(kino.el, 4); efekt('kopek', 1.2); } s.cagir(); return; }
    isaretci = e.pointerId;
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== isaretci) return; const [x, y] = yerde(e), hx = Math.max(470, Math.min(2230, x + dx)), hy = Math.max(430, Math.min(720, y + dy)); if (tutulan === 'gunes') koyG(hx, hy); else hedef = [hx, hy]; });
  const son = (e: PointerEvent): void => {
    if (e.pointerId !== isaretci) return; const t = tutulan; if (t === 'bulut' && asama === 'it') koyB(...hedef); birak(); s.sonIs = performance.now(); efekt('birak'); if (t === 'bulut') { if (asama === 'buhar') { koyB(...DOGUS); return; } bak(true); titre(false); if (!mesgul) s.cagir(); return; }
    const [x] = ortaG(); if (asama === 'erit' ? x > KINO2[0] - 300 : x < KIYI) void (asama === 'erit' ? erit() : buharla()); else if (Math.hypot(x - BAS[0], ortaG()[1] - BAS[1]) < 60) s.cagir(); else void yanlisGunes();
  };
  birakmayiDinle(el, son);
  s.elIlk = () => { if (mesgul || isaretci !== -1) return null; const [x, y] = asama === 'it' ? ortaB() : ortaG(); return [[x, y], [x + (x < 1360 ? 170 : -170), y]]; }; // yalnız itme hareketi, nereye olduğunu söylemez
  s.cagir = () => { if (!mesgul && isaretci === -1) s.sirayla([asama === 'it' ? bulut.el : gunes.el]); };
  return async () => { s.acilis = 'sozlu'; cicek.forEach((c, i) => s.sonra(i * 90, () => salla(c.el, 4))); await Promise.all([s.anlat('bl-basla'), s.bekle(1100)]); salla(kino.el, 3); efekt('tik', 1.8); await Promise.all([s.anlat('bl-kova'), s.bekle(900)]); s.acilis = 'yok'; await cagirSor(); };
}
export const bulut: Tanim = { ad: 'Yağmuru Kim Yaptı?', klasor: 'bulut', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
