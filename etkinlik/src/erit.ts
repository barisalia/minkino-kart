import './erit.css';
import { efekt, konusuyor } from './ses';
import { belir, firlat, golgeKoy, kareler, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Erit, Dondur (3 yaş, Tatlı Adımlar): çocuk güneşi ya da kar bulutunu alır, istediği şeyin üstünde tutar; su donar, buz erir.
 * Kaydırak ile altındaki birikinti ayrı ayrı değişir, ördek her inişte ikisinin o anki hâline uyar: dört hâl, dört ayrı iniş.
 * Kino'nun dondurması erir ya da dili yapışır, ördek üşür. Sıra çocuğundur; soru, sayı ve yanlış yoktur.
 */
type Alet = 'gunes' | 'kar';
type Hal = 'su' | 'buz';
type Yer = 'kay' | 'bir';
type Hedef = Yer | 'kino' | 'ordek';
const EV: Record<Alet, Nokta> = { gunes: [1175, 640], kar: [1565, 640] };
/** Kaydırağın sol üst köşesi. Yol noktaları çizimde ölçüldü: suyun orta çizgisi, düzlükten ağza kadar. */
const KAY: Nokta = [274, 462], KW = 1070, KH = 754;
const kay = (x: number, y: number): Nokta => [KAY[0] + x, KAY[1] + y];
const TEPE = kay(245, 74), YOL = [TEPE, kay(418, 96), kay(494, 180), kay(602, 340), kay(714, 500), kay(790, 582), kay(866, 638), kay(950, 694)], AGIZ = YOL[YOL.length - 1];
const BIR: Nokta = [1600, 1262], KINO: Nokta = [2232, 1262], GOVDE = 110;
/** Ördek olukta otururken karnı yolun üstüne gelsin diye ayağı bu kadar aşağıdadır; başını geriye, oluğun içine yaslar. */
const OTUR = 78, YASLI = -16;

function kur(s: Sayfa): () => Promise<void> {
  const hal: Record<Yer, Hal> = { kay: 'su', bir: 'buz' }, dolum: Record<Hedef, number> = { kay: 0, bir: 0, kino: 0, ordek: 0 }, uc: Record<Yer, Nokta> = { kay: [0, 0], bir: [0, 0] };
  const gorulen = new Set<string>(), soylendi = new Set<string>(), aletler = new Set<Alet>(); let inis = 0, basi = 0, oynadi = false, sonda = false;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { kay: hal.kay, bir: hal.bir, kino: kino.simdi, ordek: ord, inis: String(inis), gorulen: [...gorulen].join(',') }); };

  // ── park ──
  golgeKoy(s, KAY[0] + KW / 2, KAY[1] + KH - 30, 980, 800, .14);
  const kat = (yer: Yer, h: Hal, x: number, y: number, z: number): HTMLImageElement => { const r = s.koy(`${yer === 'kay' ? 'kaydirak' : 'birikinti'}-${h}`, x, y, 1, z); r.classList.add('hal'); return r; };
  const [bw, bh] = s.olcu('birikinti-su'), kose: Record<Yer, Nokta> = { kay: KAY, bir: [BIR[0] - bw / 2, BIR[1] - bh / 2] };
  const res: Record<Yer, Record<Hal, HTMLImageElement>> = { kay: { su: kat('kay', 'su', ...KAY, 900), buz: kat('kay', 'buz', ...KAY, 900) }, bir: { su: kat('bir', 'su', ...kose.bir, 850), buz: kat('bir', 'buz', ...kose.bir, 850) } };
  const goster = (y: Yer): void => { for (const h of ['su', 'buz'] as Hal[]) { const r = res[y][h], z = y === 'kay' ? 900 : 850; r.style.opacity = h === hal[y] ? '1' : '.005'; r.style.zIndex = String(z); r.style.clipPath = ''; } };
  const kino = new Kisi(s, 'kino', ['yer', 'eridi', 'yapisti'], 1).golgeli(300, 0, 6, .2); kino.koy(...KINO); kino.poz('yer');
  const ordek = new Kisi(s, 'ordek', ['bekler', 'yuzer', 'kayar', 'usur'], 1); ordek.el.style.transformOrigin = `0 ${-GOVDE}px`; ordek.koy(...TEPE, 1000); ordek.poz('bekler');
  const alet = {} as Record<Alet, Kisi>; for (const a of ['gunes', 'kar'] as Alet[]) { const k = new Kisi(s, '', [a], 1); k.el.classList.add('alet'); k.koy(...EV[a], 2200); k.poz(a); alet[a] = k; }
  const AB = s.olcu('gunes')[1] / 2;
  for (const a of ['su/sicrama', 'bulut/damla', 'bulut/kar', 'bulut/buhar']) s.resim(a);

  let ord: 'tepede' | 'iner' | 'golette' | 'tirmanir' = 'tepede', bekleyen = false, donuk = false;
  const yuz = (k: Kisi): HTMLElement => k.poz(k.simdi);
  const tepki = (e: HTMLElement, g = 1): Animation => e.animate([{ transform: 'none' }, { transform: `scale(${1 + .08 * g},${1 - .1 * g})` }, { transform: `scale(${1 - .04 * g},${1 + .07 * g})` }, { transform: 'none' }], { duration: 420 });
  const orta = (ad: string, x: number, y: number, z: number, o: number): HTMLImageElement => { const [w, h] = s.olcu(ad); return s.koy(ad, x - w * o / 2, y - h * o / 2, o, z); };
  function sicrat(x: number, y: number, n: number, guc = 1): void { for (let i = 0; i < n; i++) { const d = orta('bulut/damla', x, y, 1300, .5 + .4 * ((i * 7) % 5) / 5), a = (i + .5) / n * 2 - 1; void firlat(s, d, a * 230 * guc, 50, 430 + 45 * (i % 3), (130 + 80 * ((i * 3) % 4) / 3) * guc, a * 60).then(() => d.remove()); } }
  function dalga(x: number, y: number, o: number, ms: number): void { const [w, h] = s.olcu('su/sicrama'), r = s.koy('su/sicrama', x - w * o / 2, y - h * o * .8, o, 1290); r.style.transformOrigin = '50% 80%'; void s.biter(r.animate([{ transform: 'scale(.4,.1)' }, { transform: 'scale(1.05,1.15)', offset: .35 }, { transform: 'scale(1.1,.05)' }], { duration: ms, easing: 'ease-out', fill: 'forwards' })).then(() => r.remove()); }
  function buhar(x: number, y: number): void { const r = orta('bulut/buhar', x, y, 1310, .55); void s.biter(r.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'translateY(-60px)', opacity: 1, offset: .4 }, { transform: 'translateY(-190px) scale(1.15)', opacity: 0 }], { duration: 900, fill: 'forwards' })).then(() => r.remove()); }
  const birKez = (ad: string): Promise<void> => { if (soylendi.has(ad)) return Promise.resolve(); soylendi.add(ad); return s.anlat(ad); };
  const sozBitsin = async (enCok = 3200): Promise<void> => { for (let t = 0; t < enCok && konusuyor(); t += 50) await s.bekle(50); };

  // ── ördeğin inişi ──
  const boylar = YOL.slice(1).map((p, i) => Math.hypot(p[0] - YOL[i][0], p[1] - YOL[i][1])), toplam = boylar.reduce((a, b) => a + b);
  /** Yolun t kadarı (0–1): yer ve eğim. */
  const yolda = (t: number): [number, number, number] => { let u = t * toplam, i = 0; while (i < boylar.length - 1 && u > boylar[i]) u -= boylar[i++]; const [a, b] = [YOL[i], YOL[i + 1]], k = Math.min(1, u / boylar[i]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI]; };
  const dur = (): void => { ordek.el.style.rotate = ordek.el.style.scale = ''; };
  /** Kaydıraktan iner. Sulu kaydırakta yavaş, buzluda hızlıdır; üşümüşse kaskatı dönerek iner. */
  async function insin(): Promise<void> {
    if (sonda) return; if (ord !== 'tepede') { bekleyen = true; return; } bekleyen = false; ord = 'iner'; const k = hal.kay, kaskati = donuk; ordek.poz(kaskati ? 'usur' : 'kayar'); efekt('ordek', k === 'buz' ? 1.3 : 1); efekt(k === 'buz' ? 'buz-kay' : 'kayma');
    let egik = 0; await kareler(s, k === 'buz' ? 780 : 1650, (t) => { const e = k === 'buz' ? t * t : t * (.55 + .45 * t), [x, y, r] = yolda(e); egik += ((r > 12 ? YASLI : 0) - egik) * .16; ordek.koy(x, y + (kaskati ? GOVDE : OTUR) * Math.min(1, e * 7), 1000); ordek.el.style.rotate = (kaskati ? 360 * 2 * e : egik) + 'deg'; if (k === 'su' && Math.random() < .12) sicrat(x, y - 20, 1, .4); });
    const b = hal.bir, no = `${k}-${b}`; inis++; donuk = false; dur(); const ilk = !gorulen.has(no); gorulen.add(no); yaz();
    if (b === 'su') {
      const hizli = k === 'buz'; ordek.poz('kayar'); await ordek.git([BIR[0] + (hizli ? 120 : -170), BIR[1] + 10], hizli ? 760 : 430, AGIZ[1] - (hizli ? 235 : 90), 1, hizli ? 24 : 0); ordek.poz('yuzer'); efekt('su', hizli ? .75 : 1.1); efekt('lap'); dalga(ordek.x, BIR[1] + 30, hizli ? 2.1 : 1, hizli ? 900 : 560); sicrat(ordek.x, BIR[1] - 30, hizli ? 14 : 5, hizli ? 2.2 : 1); tepki(res.bir.su, hizli ? 1 : .4);
      if (hizli) { void islat(ilk); if (ilk) void s.anlat('er-r2'); } else if (ilk) void s.anlat('er-r1');
    } else if (k === 'su') {
      ordek.poz('kayar'); efekt('buz-kay', .85); if (ilk) void s.anlat('er-r3'); const [x0, y0] = [ordek.x, ordek.y]; await kareler(s, 2300, (t) => { const e = 1 - (1 - t) ** 2.4; ordek.koy(x0 + (BIR[0] + 170 - x0) * e, y0 + (BIR[1] + 20 - y0) * Math.min(1, t * 5), 1000); ordek.el.style.scale = `${Math.cos(e * Math.PI * 8)} 1`; }); dur(); salla(yuz(ordek), 9, 520); efekt('boing', 1.2, .6);
    } else {
      // İkisi de buz: ekranın bir ucundan çıkar, öbür ucundan girer.
      ordek.poz('kayar'); if (ilk) void s.anlat('er-r4'); const gec = (x0: number, x1: number, y0: number, y1: number, ms: number, yavas = false): Promise<void> => { efekt('buz-kay', 1.1); return kareler(s, ms, (t) => { const e = yavas ? 1 - (1 - t) ** 2.2 : t; ordek.koy(x0 + (x1 - x0) * e, y0 + (y1 - y0) * Math.min(1, t * 3), 2000); ordek.el.style.rotate = Math.sin(t * 22) * 5 + 'deg'; }); };
      await gec(ordek.x, 2950, ordek.y, BIR[1] + 40, 640); void kino.zipla(70, kino.simdi); await gec(-240, 2950, 1462, 1462, 1050); await gec(-240, BIR[0], 1462, BIR[1] + 20, 1350, true); dur(); salla(yuz(ordek), 8, 480); efekt('ordek', .8);
    }
    ord = 'golette'; await golette(2600); await tirman(); if (bitti()) void son(); else if (bekleyen) { await s.bekle(250); void insin(); } else void sor();
  }
  /** Birikintide kalır: suda yüzer, buzda kayar. Altındaki su donarsa ya da buz erirse o anda uyar. */
  async function golette(ms: number): Promise<void> {
    let h = hal.bir, x = ordek.x, hiz = h === 'su' ? 70 : 0, once = performance.now(), t = 0; const faz = Math.random() * 6; if (h === 'su') ordek.poz('yuzer');
    while (t < ms || dolum.bir > 0) {
      await kareler(s, 90, () => {
        const n = performance.now(), dt = Math.min(.05, (n - once) / 1000); once = n; x += hiz * dt; if (x > BIR[0] + 270) hiz = -Math.abs(hiz); else if (x < BIR[0] - 270) hiz = Math.abs(hiz); if (h === 'buz') hiz *= 1 - dt * .9;
        ordek.koy(x, BIR[1] + 14 + (h === 'su' ? Math.sin(n / 260 + faz) * 7 : 0), 1000); ordek.el.style.scale = Math.abs(hiz) < 20 ? ordek.el.style.scale : hiz < 0 ? '-1 1' : '1 1';
      }); t += 90;
      if (h !== hal.bir) { h = hal.bir; t = Math.min(t, ms - 1900); if (h === 'buz') { efekt('boing', 1.3); ordek.poz('kayar'); hiz = (hiz < 0 ? -1 : 1) * 520; tepki(yuz(ordek), 1.6); } else { efekt('su', 1.1); ordek.poz('yuzer'); dalga(x, BIR[1] + 30, 1, 560); sicrat(x, BIR[1] - 20, 5); hiz = 70; } efekt('ordek', 1.25); }
    }
    dur();
  }
  async function tirman(): Promise<void> { ord = 'tirmanir'; ordek.poz('bekler'); efekt('hop'); ordek.sira(1000); await ordek.git(TEPE, 760, TEPE[1] - 130, 1, -14); ordek.yere('bekler'); ord = 'tepede'; dolum.ordek = 0; yaz(); }

  // ── Kino ile dondurması ──
  async function islat(ilk: boolean): Promise<void> { await s.bekle(420); sicrat(KINO[0] - 40, KINO[1] - 470, 9, 1.2); salla(yuz(kino), 5, 500); efekt('lap', 1.2); if (ilk) { await sozBitsin(); await birKez('er-k-islak'); } }
  function kinoya(a: Alet): void {
    const e = kino.simdi, y = (p: string): HTMLElement => { const r = kino.poz(p); tepki(r); yaz(); return r; };
    if (a === 'gunes') { if (e === 'yer') { y('eridi'); efekt('lap', 1.3); sicrat(KINO[0] + 130, KINO[1] - 300, 4, .5); void s.anlat('er-k-eridi'); } else if (e === 'yapisti') { y('yer'); efekt('pof', 1.2); void s.anlat('er-k-oh'); } else { efekt('damla'); sicrat(KINO[0] + 130, KINO[1] - 290, 2, .4); salla(yuz(kino), 3); } }
    else if (e === 'yer') { y('yapisti'); efekt('dondu', 1.1); void s.anlat('er-k-yapisti'); } else if (e === 'eridi') { y('yer'); efekt('dondu', 1.1); void s.anlat('er-k-dondu'); } else { efekt('boing', 1.4, .6); void yuz(kino).animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 90, iterations: 6 }); }
  }
  function ordege(a: Alet): void {
    if (a === 'kar') { if (donuk) { salla(yuz(ordek), 6); return; } donuk = true; tepki(ordek.poz('usur')); efekt('dondu', 1.25); efekt('ordek', .75); void birKez('er-ordek-us'); s.sonra(4200, () => { if (donuk && ord === 'tepede') isin(); }); }
    else if (donuk) isin(); else { buhar(ordek.x, ordek.y - 200); efekt('ordek', 1.3); void ordek.zipla(80, 'bekler'); }
  }
  const isin = (): void => { donuk = false; efekt('ordek', 1.2); void ordek.zipla(70, 'bekler'); };

  // ── güneş ile kar bulutu ──
  /** Parmağın altındaki alet ya da bırakılıp işini bitiren alet. */
  let is: { a: Alet; x: number; y: number; h: Hedef | null; elde: boolean } | null = null; let kez = 0, sesli: Hedef | null = null;
  const kutuda = (x: number, y: number, x0: number, y0: number, x1: number, y1: number): boolean => x > x0 && x < x1 && y > y0 && y < y1;
  function nerede(x: number, y: number): Hedef | null {
    if (ord === 'tepede' && Math.hypot(x - TEPE[0], (y - TEPE[1] + 150) * .8) < 165) return 'ordek'; if (kutuda(x, y, KINO[0] - 210, 560, KINO[0] + 260, 1330)) return 'kino'; if (kutuda(x, y, BIR[0] - 520 + (y < 1050 ? 130 : 0), 860, BIR[0] + 460, 1480)) return 'bir';
    return kutuda(x, y, KAY[0] - 60, 480 + Math.max(0, x - 800) * .55, KAY[0] + KW + 10, 1330) ? 'kay' : null; // güneşin durduğu yer kaydıraktan sayılmaz
  }
  const ister = (a: Alet): Hal => a === 'gunes' ? 'su' : 'buz';
  function kare(dt: number, n: number): void {
    const h = is?.h ?? null;
    for (const y of ['kay', 'bir'] as Yer[]) {
      const yeni: Hal = hal[y] === 'su' ? 'buz' : 'su', var_ = h === y && is && ister(is.a) === yeni; if (!var_ && !dolum[y]) continue;
      if (var_ && !dolum[y]) { uc[y] = [Math.max(20, Math.min((y === 'kay' ? KW : bw) - 20, is!.x - kose[y][0])), Math.max(20, Math.min((y === 'kay' ? KH : bh) - 20, is!.y - kose[y][1]))]; res[y][yeni].style.zIndex = y === 'kay' ? '901' : '851'; res[y][yeni].style.opacity = '1'; }
      if (var_ && sesli !== y) { sesli = y; efekt(yeni === 'buz' ? 'dondu' : 'eridi'); }
      // Yarıyı geçen değişim kendi tamamlanır; geçmeyen geri çekilir.
      dolum[y] = Math.max(0, dolum[y] + dt * (var_ ? .95 : dolum[y] > .45 ? 1.3 : -1.6)); const [ax, ay] = uc[y]; res[y][yeni].style.clipPath = `circle(${dolum[y] * (y === 'kay' ? 1150 : 1060)}px at ${ax}px ${ay}px)`;
      if (dolum[y] >= 1) { dolum[y] = 0; hal[y] = yeni; goster(y); degisti(y); } else if (!dolum[y]) goster(y);
    }
    if (is && h && (h === 'kino' || h === 'ordek' ? true : ister(is.a) === hal[h] && !dolum[h])) {
      // Kino, ördek ve zaten o hâlde olan şey: biraz tutulunca tepki verir.
      kez += dt; if (kez > (h === 'kino' || h === 'ordek' ? .55 : .8) && kez < 90) { kez = 100; aletler.add(is.a); if (h === 'kino') kinoya(is.a); else if (h === 'ordek') ordege(is.a); else if (is.a === 'gunes') { buhar(is.x, is.y + 40); s.sonra(180, () => buhar((is?.x ?? BIR[0]) + 90, (is?.y ?? BIR[1]) + 60)); efekt('eridi', 1.3, .5); } else { salla(res[h].buz, 1.2, 300); efekt('dondu', 1.4, .6); } if (!is.elde) is = null; }
    } else if (kez < 90 || !h) kez = 0;
    if (!h) sesli = null;
    if (is?.a === 'kar' && n - sonKar > 130) { sonKar = n; const r = orta('bulut/kar', is.x + (Math.random() - .5) * 220, is.y + 90, 2400, .5 + Math.random() * .3); void firlat(s, r, (Math.random() - .5) * 60, 230, 620, 0, 90).then(() => r.remove()); }
    yaz();
  }
  let sonKar = 0;
  function degisti(y: Yer): void { aletler.add(hal[y] === 'buz' ? 'kar' : 'gunes'); if (is?.h === y) kez = 100; const ad = `er-${y}-${hal[y]}`; efekt('tik', hal[y] === 'buz' ? 1.4 : .9); tepki(res[y][hal[y]], .25); yaz(); const yeni = !soylendi.has(ad), soz = birKez(ad); if (ord === 'golette' && y === 'bir') return; void (async () => { if (yeni) await Promise.race([soz, s.bekle(2600)]); else await s.bekle(250); void insin(); })(); }
  /** Bırakılan alet işini havada bitirir, sonra yerine döner. */
  async function bitir(a: Alet, x: number, y: number, u: Ucan): Promise<void> {
    const h = nerede(x, y), ben = { a, x, y, h, elde: false }; if (h) { is = ben; if (h === 'kino' || h === 'ordek') { for (let t = 0; t < 800 && is === ben; t += 50) await s.bekle(50); } else { const once = hal[h]; if (once === ister(a)) { for (let t = 0; t < 1000 && is === ben; t += 50) await s.bekle(50); } else for (let t = 0; t < 1700 && is === ben && hal[h] === once; t += 50) await s.bekle(50); } }
    if (is === ben) is = null; await u.don(); s.cagir();
  }

  // ── sıra ──
  let sorulan = 0; async function sor(): Promise<void> { s.soru = 'er-1'; s.cagir(); if (sorulan >= 2) return; await sozBitsin(); if (!is && ord === 'tepede' && !sonda && !tt.tutulan) { sorulan++; await s.anlat('er-1', true); } }
  const bitti = (): boolean => aletler.size === 2 && (gorulen.size === 4 || (inis >= 5 && gorulen.size === 3) || (performance.now() - basi > 80000 && gorulen.size >= 2));
  async function son(): Promise<void> {
    if (sonda) return; sonda = true; await sozBitsin(4000); while (tt.tutulan) await s.bekle(80); s.bitti = true; is = null; s.sirayla([]); if (kino.simdi !== 'yer') { efekt('pof'); tepki(kino.poz('yer')); }
    efekt('yasasin'); const b = s.anlat('er-bitti'); void alet.gunes.zipla(60, 'gunes'); await s.bekle(260); void alet.kar.zipla(60, 'kar'); void kino.zipla(80, 'yer'); efekt('ordek', 1.2); await ordek.zipla(110, 'bekler'); await s.bekle(500); s.tamamla(); await b;
  }
  s.cagir = () => { if (s.bitti || sonda || tt.tutulan) return; s.sirayla([yuz(alet.gunes), yuz(alet.kar)]); };
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (sonda) return null; if (tt.tutulan && nerede(x, y)) return null; for (const a of ['gunes', 'kar'] as Alet[]) if (Math.hypot(x - EV[a][0], y - (EV[a][1] - AB)) < 205 && !yuz(alet[a]).classList.contains('tutuldu')) return a; return null; },
    cizim: (a) => ({ ad: a, en: s.olcu(a)[0] * s.oran, kaynak: yuz(alet[a as Alet]), kalk: .6 }),
    tut: (a) => { if (!oynadi) { oynadi = true; basi = performance.now(); } kez = 0; sesli = null; is = { a: a as Alet, x: EV[a as Alet][0], y: 300, h: null, elde: true }; s.sirayla([]); },
    ust: (a, x, y) => { if (!a) { if (is?.elde) is = null; return; } const h = nerede(x, y); if (is && is.h !== h) { kez = 0; sesli = null; } is = { a: a as Alet, x, y, h, elde: true }; },
    birak: (a, x, y, u) => { const oldu = kez >= 90; kez = 0; if (oldu) void u.don().then(() => s.cagir()); else void bitir(a as Alet, x, y, u); }, // elde tutarken işini yaptıysa bırakınca yinelemez
    bos: (_, x, y) => { if (sonda) return; const h = nerede(x, y); if (h === 'ordek') { if (!donuk) void insin(); else isin(); } else if (h === 'kino') { efekt('gul1', 1.1); void kino.zipla(50, kino.simdi); } else if (h === 'bir') { if (hal.bir === 'su') { efekt('damla'); sicrat(x, Math.max(y, 1160), 3, .6); } else { efekt('tik', 1.5); salla(res.bir.buz, 1, 260); } } else if (h === 'kay') { efekt('tik', 1.1); salla(res.kay[hal.kay], .8, 260); } },
  });

  goster('kay'); goster('bir'); yaz(); belir(alet.gunes.el, 420, 150); belir(alet.kar.el, 420, 300);
  let once = 0; const don = (n: number): void => { if (!s.yasiyor) return; if (once && s.basladi) kare(Math.min(.05, (n - once) / 1000), n); once = n; requestAnimationFrame(don); }; requestAnimationFrame(don);
  s.her(4200, () => { if (ord === 'tepede' && !donuk && !sonda && !konusuyor()) { efekt('ordek', 1, .45); tepki(yuz(ordek), .5); } });
  s.elYolu = () => { if (s.bitti || sonda) return null; const a: Alet = hal.bir === 'buz' ? 'gunes' : 'kar'; return [[EV[a][0], EV[a][1] - AB], [BIR[0], BIR[1] - 60]]; };
  return () => s.giris('er-basla', 'er-1');
}
export const eritDondur: Tanim = { ad: 'Erit, Dondur', klasor: 'erit', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
