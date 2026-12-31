import './tahter.css';
import { efekt, konusuyor } from './ses';
import { golgeKoy, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Tahterevalli (3 yaş, Tatlı Adımlar): çocuk aileden istediğini iki uca oturtur; ikinci gelen birincinin omzuna çıkar.
 * Hangi ucun ineceği yalnız toplam ağırlıktan çıkar. Komiklik kişidedir: herkesin havaya kalkınca yaptığı ayrıdır, iki uçtakiler birlikte ayrı bir olay olur.
 * Soru, sayı ve yanlış yoktur. Umut Baba'nın karşısında tek kalınca uçup Baba'nın omzuna konar; iki çocuk bir büyükle denk gelir.
 */
type Kim = 'baba' | 'dede' | 'babaanne' | 'efe' | 'asya' | 'umut';
type Poz = 'bekler' | 'oturur' | 'havada';
const KIM: Kim[] = ['babaanne', 'efe', 'dede', 'baba', 'asya', 'umut'];
const AGIR: Record<Kim, number> = { baba: 5, dede: 4, babaanne: 4, efe: 2, asya: 2, umut: 1 };
/** Kalçadan üsttekinin oturduğu yere (omzun biraz üstü: gövdesi alttakinin başının ardında kalmasın) ve kalçadan çizimin altına kadar olan boy; kesimde aynı sayılar kullanılır (yeni/uc2_tahter.py). */
const OMUZ: Record<Kim, number> = { baba: 335, dede: 325, babaanne: 318, efe: 258, asya: 240, umut: 190 }, SARKAN: Record<Kim, number> = { baba: 236, dede: 226, babaanne: 214, efe: 170, asya: 158, umut: 120 }, BOY: Record<Kim, number> = { baba: 400, dede: 388, babaanne: 372, efe: 318, asya: 298, umut: 252 };
const PX = 1360, PY = 1206, KOL = 740, UST = 109, KALAS = 62, EN = 11.5 * Math.PI / 180, ARKA = 1006, ARKA_OLC = .8;
const GUL: Record<Kim, [string, number]> = { babaanne: ['gul-anne', .86], baba: ['gul-baba', 1], dede: ['gul-baba', .86], efe: ['gul1', 1], asya: ['gul2', 1.05], umut: ['gul-bebek', 1] };
const BUYUK = (a: Kim): boolean => AGIR[a] >= 4;

interface Adam { ad: Kim; k: Kisi; kap: HTMLElement; golge: HTMLElement; x: number; y: number; o: number; taraf: number; yol: { t0: number; ms: number; x: number; y: number; o: number; tepe: number; bitti: () => void } | null; ek: { t0: number; ms: number; is: (t: number) => { x?: number; y?: number; r?: number; sx?: number }; bitti: () => void } | null; elde: boolean }

function kur(s: Sayfa): () => Promise<void> {
  // ── tahta ──
  golgeKoy(s, PX, 1452, 420, 400, .16); const ayak = s.resim('ayak', s.sahne), [aw, ah] = s.olcu('ayak'); Object.assign(ayak.style, { left: PX - aw / 2 + 'px', top: PY - 18 + 'px', width: aw + 'px', height: ah + 'px', zIndex: '1100' });
  const tahta = document.createElement('div'); tahta.className = 'tahta'; Object.assign(tahta.style, { left: PX + 'px', top: PY + 'px' }); s.sahne.append(tahta);
  const [kw, kh] = s.olcu('kalas'), [mw, mh] = s.olcu('minder'); for (const y of [-1, 1]) { const m = s.resim('minder', tahta); Object.assign(m.style, { left: y * KOL - mw / 2 + 'px', top: -UST - 4 + 'px', width: mw + 'px', height: mh + 'px' }); m.dataset.uc = String(y); }
  const kalas = s.resim('kalas', tahta); Object.assign(kalas.style, { left: -kw / 2 + 'px', top: -kh / 2 + 'px', width: kw + 'px', height: kh + 'px' });

  // ── kişiler ──
  const adam = {} as Record<Kim, Adam>, uc: Record<number, Kim[]> = { [-1]: [], 1: [] };
  for (const ad of KIM) {
    const kap = document.createElement('div'); kap.className = 'adam'; s.sahne.append(kap); const k = new Kisi(s, ad, ['bekler', 'oturur', 'havada'], 1); kap.append(k.el); k.koy(0, 0); k.poz('bekler');
    adam[ad] = { ad, k, kap, golge: golgeKoy(s, 0, 0, BUYUK(ad) ? 250 : 200, 500, .2), x: 0, y: 0, o: ARKA_OLC, taraf: 0, yol: null, ek: null, elde: false };
  }
  const poz = (a: Adam, p: Poz): void => { if (a.k.simdi !== p) a.k.poz(p); };
  /** Birlikte sevinme: Dede'nin "havada" çiziminde başı açıktır; kasketi uçmadığı anlarda oturur duruşunda kalır. */
  const sevin = (a: Adam): void => poz(a, a.ad === 'dede' ? 'oturur' : 'havada');

  let aci = -EN, hiz = 0, dayali = -1, surum = 0, olay = false, sayac = 0, denkOldu = false, sallan = 0, oynadi = false, sonda = false, baktim = -1; const denenen = new Set<string>();
  const yuk = (y: number): number => uc[y].reduce((t, a) => t + (adam[a].yol ? 0 : AGIR[a]), 0);
  /** Sondaki toplu binişte aynı uçta yan yana da oturulur: içerdeki yerler. */
  const icte = new Map<Kim, number>();
  /** Kişinin tahtadaki yeri: kalçasının sahnedeki noktası. */
  const yer = (ad: Kim): Nokta => {
    const y = adam[ad].taraf, l = uc[y], i = l.indexOf(ad), kol = y * (icte.get(ad) ?? KOL); let ust = (icte.get(ad) ?? KOL) < KOL ? KALAS : UST; if (!icte.has(ad)) for (let n = 0; n < i; n++) ust += OMUZ[l[n]];
    const [c, d] = [Math.cos(aci), Math.sin(aci)], taban = Math.min(ust, UST); return [PX + c * kol + d * taban, PY + d * kol - c * taban - (ust - taban)];
  };
  /** Bekleyenler tahtanın arkasında, duvarın önünde durur; binen olunca ortaya toplanırlar. */
  const bekleyen = (ad: Kim): Nokta => { const l = KIM.filter((a) => !adam[a].taraf), i = l.indexOf(ad), dar = l.length < KIM.length, [a, b] = dar ? [900, 1820] : [500, 2220]; return [l.length < 2 ? PX : a + (b - a) * i / (l.length - 1), ARKA]; };
  const hedef = (a: Adam): [number, number, number] => a.taraf ? [yer(a.ad)[0], yer(a.ad)[1] + SARKAN[a.ad], 1] : [...bekleyen(a.ad), ARKA_OLC];
  const yaz = (): void => { Object.assign(s.sahne.dataset, { sol: uc[-1].join('+'), sag: uc[1].join('+'), egim: aci < -EN * .8 ? 'sol' : aci > EN * .8 ? 'sag' : Math.abs(aci) < EN * .4 ? 'denk' : 'gider', olay: olay ? '1' : '', sayac: String(sayac), yerler: KIM.map((a) => [a, Math.round(adam[a].x), Math.round(adam[a].y - adam[a].o * (adam[a].taraf ? SARKAN[a] + BOY[a] * .45 : BOY[a] * .8))].join(':')).join(',') }); };

  const gec = (a: Adam, ms: number, tepe: number): Promise<void> => new Promise((bitti) => { a.yol?.bitti(); a.yol = { t0: performance.now(), ms, x: a.x, y: a.y, o: a.o, tepe, bitti }; });
  const yap = (a: Adam, ms: number, is: NonNullable<Adam['ek']>['is']): Promise<void> => new Promise((bitti) => { a.ek?.bitti(); a.ek = { t0: performance.now(), ms, is, bitti }; });

  function kare(n: number, dt: number): void {
    // Tahta: ağır yana hızlanarak döner, yere değince azıcık seker; denkse ortada hafifçe sallanır.
    const a = yuk(-1), b = yuk(1), fark = b - a, dolu = a + b > 0;
    if (dolu) {
      if (fark) { hiz += Math.sign(fark) * (1.6 + Math.abs(fark) * 1.1) * dt; sallan = 0; } else { sallan += dt; const h = Math.sin(sallan * 3.1) * EN * .26; hiz += ((h - aci) * 34 - hiz * 7.5) * dt; }
      aci += hiz * dt;
      if (Math.abs(aci) >= EN) { const y = Math.sign(aci), v = Math.abs(hiz); aci = y * EN; hiz = v > .35 ? -hiz * .24 : 0; if (dayali !== y) { dayali = y; vurdu(y, v); } } else if (Math.abs(aci) < EN * .8) { if (dayali) efekt('gicir', fark ? 1.1 : .9, .5); dayali = 0; }
      if (!hiz && !fark) hiz = -Math.sign(aci) * .3;
    }
    tahta.style.transform = `rotate(${aci}rad)`;
    for (const ad of KIM) {
      const p = adam[ad]; if (p.elde) continue; const [hx, hy, ho] = hedef(p);
      if (p.yol) { const y = p.yol, t = Math.min(1, (n - y.t0) / y.ms), e = t * t * (3 - 2 * t); p.x = y.x + (hx - y.x) * e; p.y = y.y + (hy - y.y) * e - y.tepe * 4 * t * (1 - t); p.o = y.o + (ho - y.o) * e; if (t >= 1) { p.yol = null; y.bitti(); } }
      else if (p.taraf) { p.x = hx; p.y = hy; p.o = 1; }
      else { const h = Math.min(1, dt * 7); p.x += (hx - p.x) * h; p.y += (hy - p.y) * h; p.o += (ho - p.o) * h; }
      let ex = 0, ey = 0, r = p.taraf && !p.yol ? aci * 24 : 0, sx = 1; if (p.ek) { const k = p.ek, t = Math.min(1, (n - k.t0) / k.ms), v = k.is(t); ex = v.x ?? 0; ey = v.y ?? 0; r += v.r ?? 0; sx = v.sx ?? 1; if (t >= 1) { p.ek = null; k.bitti(); } }
      // Dönüşler gövdenin ortasından olur.
      const m = p.o * (p.taraf ? SARKAN[ad] + BOY[ad] * .4 : BOY[ad] * .8); p.kap.style.transform = `translate(${p.x + ex}px,${p.y + ey - m}px) rotate(${r}deg) scale(${p.o * sx},${p.o}) translateY(${m / p.o}px)`;
      const i = p.taraf ? uc[p.taraf].indexOf(ad) : 0; p.kap.style.zIndex = String(p.taraf ? 1300 - i * 2 : p.yol ? 1310 : 700 + Math.round(p.x / 100)); p.golge.style.opacity = p.taraf || p.yol ? '0' : '.2'; p.golge.style.transform = `translate(${p.x}px,${ARKA}px)`;
    }
    if (baktim !== surum && !olay && !sonda && !tt.tutulan && KIM.every((x) => !adam[x].yol) && (fark ? dayali === Math.sign(fark) : dolu && sallan > .55)) { baktim = surum; void sonuc(); }
    yaz();
  }
  /** Ağır uç yere vurunca bekleyenler vuruşun gücü kadar hoplar. */
  function vurdu(y: number, v: number): void {
    efekt('gum-tahta', 1.25 - Math.min(.45, yuk(y) * .05), Math.min(1, .35 + v * .35)); const h = Math.max(0, yuk(y) - 2) * 13 * Math.min(1.3, v); if (h < 12) return;
    KIM.filter((a) => !adam[a].taraf).forEach((a, i) => s.sonra(50 + i * 45, () => { if (!adam[a].taraf && !adam[a].yol) void yap(adam[a], 330, (t) => ({ y: -h * 4 * t * (1 - t) })); }));
  }

  // ── havaya kalkanın kendi işi ──
  /** Yükseklik iki ucun farkından gelir; ekranın üstünden taşmaz. */
  const yukseklik = (a: Adam, fark: number): number => Math.min(90 + fark * 62, Math.max(60, a.y - SARKAN[a.ad] - BOY[a.ad] - 250));
  async function ucar(a: Adam, fark: number, ses: boolean): Promise<void> {
    const h = yukseklik(a, fark), yay = (t: number): number => -h * 4 * t * (1 - t); poz(a, 'havada'); efekt('firla', AGIR[a.ad] > 3 ? .82 : 1.15, .8); if (ses) void s.anlat('tt-uc-' + a.ad);
    if (a.ad === 'umut') await yap(a, 900, (t) => ({ y: yay(t), r: Math.sin(t * Math.PI * 4) * 16 }));
    else if (a.ad === 'efe') await yap(a, 900, (t) => ({ y: yay(t), r: -360 * (t * t * (3 - 2 * t)) }));
    else if (a.ad === 'asya') { s.sonra(300, () => efekt('pervane', 1.2, .6)); await yap(a, 1700, (t) => ({ y: t < .2 ? -h * Math.sin(t / .2 * Math.PI / 2) : -h * (1 - ((t - .2) / .8) ** 1.2), sx: Math.cos(Math.max(0, t - .12) / .88 * Math.PI * 8) })); }
    else if (a.ad === 'babaanne') { const y = a.taraf; s.sonra(120, () => efekt('kayma', .9)); await yap(a, 1900, (t) => { const g = t < .35 ? (t / .35) ** 2 : t < .6 ? 1 : 1 - ((t - .6) / .4) ** .8; return { x: -y * 330 * g, y: Math.sin(Math.abs(aci)) * 330 * g, r: -y * 9 * Math.sin(Math.min(1, t / .35) * Math.PI) }; }); }
    else if (a.ad === 'dede') { kasketUcar(a); await yap(a, 1300, (t) => ({ y: yay(Math.min(1, t * 1.8)) * .4 })); }
    else await yap(a, 1500, (t) => ({ y: -8 * Math.abs(Math.sin(t * Math.PI * 7)), r: 5 * Math.sin(t * Math.PI * 7) * (1 - t) }));
    efekt('in', 1.1, .6); if (a.taraf) { poz(a, 'oturur'); efekt(...GUL[a.ad], .8); }
  }
  const kasket = s.resim('kasket', s.sahne), [cw, ch] = s.olcu('kasket'); Object.assign(kasket.style, { width: cw + 'px', height: ch + 'px', left: -cw / 2 + 'px', top: -ch + 'px', zIndex: '1320', opacity: '.005' });
  /** "havada" çiziminde Dede'nin başı açıktır; kasket ayrı uçar, başına geri konar. */
  function kasketUcar(a: Adam): void {
    const t0 = performance.now(), adim = (n: number): void => { if (!s.yasiyor) return; const t = Math.min(1, (n - t0) / 1300), on = a.k.simdi === 'havada' && t < 1; kasket.style.opacity = on ? '1' : '.005'; if (!on) return; kasket.style.transform = `translate(${a.x}px,${a.y - SARKAN.dede - BOY.dede + 99 - 260 * 4 * t * (1 - t)}px) rotate(${720 * t}deg)`; requestAnimationFrame(adim); }; requestAnimationFrame(adim);
  }

  // ── iki uç yerine oturunca ──
  async function sonuc(): Promise<void> {
    const no = surum, a = yuk(-1), b = yuk(1); if (!a || !b) { await s.bekle(250); if (no === surum && !konusuyor() && a + b) await s.anlat(a + b === AGIR.baba && !denenen.has('kaldir') && (uc[-1][0] ?? uc[1][0]) === 'baba' ? (denenen.add('kaldir'), 'tt-kaldir') : 'tt-karsi', true); if (no === surum) s.cagir(); return; }
    olay = true; const cift = [uc[-1].join('+'), uc[1].join('+')].sort().join('|'), yeni = !denenen.has(cift); denenen.add(cift); if (yeni) sayac++;
    if (a === b) {
      denkOldu = true; const l = [...uc[-1], ...uc[1]].map((x) => adam[x]), cocuk = [-1, 1].some((y) => uc[y].length === 2 && !uc[y].some(BUYUK)) && [-1, 1].some((y) => uc[y].length === 1); l.forEach(sevin); efekt('yasasin', 1, .6); const soz = s.anlat(cocuk ? 'tt-denk-cocuk' : 'tt-denk');
      await Promise.all(l.map((x, i) => yap(x, 1700, (t) => ({ r: Math.sin(t * Math.PI * 6 + i * Math.PI) * 6 })))); l.forEach((x) => { if (x.taraf) poz(x, 'oturur'); efekt(...GUL[x.ad], .5); }); await soz;
    } else {
      const asagi = a > b ? -1 : 1, yukari = -asagi, fark = Math.abs(a - b), l = uc[yukari].map((x) => adam[x]);
      if (l.length === 1 && l[0].ad === 'umut' && uc[asagi].length === 1 && uc[asagi][0] === 'baba') await omzaKon(l[0], asagi);
      else { const ust = l[l.length - 1]; await Promise.all(l.map((x) => ucar(x, fark, x === ust))); }
    }
    await bitsin(); olay = false; if (sayac >= 6 && denkOldu || sayac >= 9) { void son(); return; } if (no === surum) s.cagir();
  }
  const bitsin = async (): Promise<void> => { while (konusuyor()) await s.bekle(50); };
  /** Umut Baba'nın karşısında tek kalınca bir kavisle onun omzuna uçar. */
  async function omzaKon(u: Adam, y: number): Promise<void> {
    poz(u, 'havada'); efekt('firla', 1.3); void s.anlat('tt-uc-umut'); uc[-y].splice(0); uc[y].push('umut'); u.taraf = y; void yap(u, 1250, (t) => ({ r: y * 360 * t })); await gec(u, 1250, 430); efekt('pof', 1.2); poz(u, 'oturur'); salla(adam.baba.k.el, 4, 420); efekt('gul-bebek'); await bitsin(); await s.anlat('tt-kondu'); surum++; baktim = surum;
  }

  // ── binmek, inmek ──
  async function in_(a: Adam): Promise<void> { if (a.taraf) { const l = uc[a.taraf]; l.splice(l.indexOf(a.ad), 1); a.taraf = 0; } poz(a, 'bekler'); surum++; await gec(a, 420, 90); }
  async function bin(a: Adam, y: number): Promise<void> {
    const l = uc[y]; if (l.length === 2) { const g = adam[l[1]]; void in_(g); } const omuz = l.length === 1; a.taraf = y; l.push(a.ad); l.sort((p, q) => AGIR[q] - AGIR[p] || (p === a.ad ? 1 : -1)); surum++; poz(a, 'oturur');
    // Ağır olan sonradan gelirse alta geçer, hafif olan onun omzuna hoplar.
    for (const x of l) if (x !== a.ad && l.indexOf(x) === 1) void gec(adam[x], 420, 160); await gec(a, 300, 70); efekt('in'); if (a.taraf === y) salla(a.k.el, 3, 300); if (omuz && l.length === 2) { efekt('hop'); if (!denenen.has('omuz')) { denenen.add('omuz'); void s.anlat('tt-omuz'); } }
  }

  // ── son: herkes biner, denk gelir ──
  async function son(): Promise<void> {
    s.bitti = sonda = true; for (const x of KIM) if (adam[x].taraf) void in_(adam[x]); const soz = s.anlat('tt-herkes'); await s.bekle(520);
    const SIRA: [Kim, number, number | null][] = [['baba', -1, KOL], ['babaanne', 1, KOL], ['dede', -1, 400], ['efe', 1, 450], ['asya', 1, 220], ['umut', 1, null]];
    for (const [ad, y, kol] of SIRA) { const a = adam[ad]; a.taraf = y; if (kol) icte.set(ad, kol); if (ad === 'umut') uc[y] = ['babaanne', 'umut', ...uc[y].filter((x) => x !== 'babaanne')]; else uc[y].push(ad); poz(a, 'oturur'); efekt('hop', BUYUK(ad) ? .8 : 1.15); void gec(a, 380, 150); await s.bekle(230); }
    await soz; await s.bekle(500); efekt('yasasin'); const b = s.anlat('tt-bitti'); for (const x of KIM) { sevin(adam[x]); void yap(adam[x], 1500, (t) => ({ r: Math.sin(t * Math.PI * 6) * 5 })); } await s.bekle(1100); s.tamamla(); await b;
  }

  s.cagir = () => { if (s.bitti || olay || tt.tutulan) return; s.sirayla(KIM.filter((a) => !adam[a].taraf && !adam[a].yol).map((a) => adam[a].k.poz('bekler'))); };
  const altinda = (x: number, y: number): Kim | null => { let en: Kim | null = null, d = 1.05; for (const ad of KIM) { const a = adam[ad], u = a.o * (a.taraf ? SARKAN[ad] + BOY[ad] * .45 : BOY[ad] * .8), r = Math.hypot((x - a.x) / (BUYUK(ad) ? 165 : 145), (y - (a.y - u)) / (BOY[ad] * .72)) - (a.taraf ? .15 : 0); if (r < d) { d = r; en = ad; } } return en; };
  let isikli: Element | null = null; const parlat = (y: number): void => { const e = y ? tahta.querySelector(`[data-uc="${y}"]`) : null; if (e === isikli) return; isikli?.classList.remove('parlak'); isikli = e; e?.classList.add('parlak'); };
  const taraf = (x: number, y: number): number => y < 420 ? 0 : x < PX - 260 ? -1 : x > PX + 260 ? 1 : 0;
  let eskiTaraf = 0, eskiSira = -1;
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (olay || sonda) return null; if (tt.tutulan && taraf(x, y)) return null; return altinda(x, y); },
    cizim: (ad) => { const a = adam[ad as Kim]; return { ad: ad + '-havada', en: s.olcu(ad + '-havada')[0] * s.oran, kaynak: a.k.poz(a.k.simdi), kalk: .5 }; },
    tut: (ad) => { oynadi = true; const a = adam[ad as Kim]; eskiTaraf = a.taraf; if (a.taraf) { const l = uc[a.taraf]; eskiSira = l.indexOf(a.ad); l.splice(eskiSira, 1); a.taraf = 0; for (const x of l) void gec(adam[x], 260, 30); } a.elde = true; a.kap.style.visibility = a.golge.style.visibility = 'hidden'; surum++; },
    iptal: (ad, u) => {
      const a = adam[ad as Kim];
      u.kaldir();
      a.elde = false;
      a.kap.style.visibility = a.golge.style.visibility = '';
      if (eskiTaraf) {
        a.taraf = eskiTaraf;
        uc[eskiTaraf].splice(eskiSira, 0, a.ad);
        for (const x of uc[eskiTaraf]) void gec(adam[x], 260, 30);
      }
      yaz();
      s.cagir();
    },
    ust: (ad, x, y) => parlat(ad ? taraf(x, y) : 0),
    birak: (ad, x, y, u: Ucan) => { const a = adam[ad as Kim], t = taraf(x, y); u.kaldir(); a.elde = false; a.kap.style.visibility = a.golge.style.visibility = ''; a.x = x; a.o = 1; a.y = y + SARKAN[a.ad] + BOY[a.ad] * .4; if (t && !sonda) void bin(a, t); else { efekt('birak'); void in_(a).then(() => s.cagir()); } },
    bos: (_, x, y) => { if (y > 1000 && Math.abs(x - PX) < 900) { efekt('gicir', 1.2, .6); if (!olay) hiz += (x < PX ? -1 : 1) * .5; } },
  });

  for (const a of KIM) { const p = adam[a], [x, y, o] = hedef(p); Object.assign(p, { x, y, o }); } let once = 0;
  const don = (n: number): void => { if (!s.yasiyor) return; if (once) kare(n, Math.min(.04, Math.max(.001, (n - once) / 1000))); once = n; requestAnimationFrame(don); }; requestAnimationFrame(don); kare(performance.now(), .001);
  s.elYolu = () => { if (s.bitti || olay || sonda) return null; const a = (['baba', ...KIM] as Kim[]).find((k) => !adam[k].taraf && !adam[k].yol); return a ? [[adam[a].x, ARKA - 260], [PX + (uc[-1].length > uc[1].length ? KOL : -KOL), 1100]] : null; };
  return async () => { const soz = s.anlat('tt-basla', true); s.cagir(); await soz; const y = s.elYolu?.(); if (!oynadi && !s.elGosterildi && y?.[1]) void s.elGoster(s.ekranda(...y[0]), s.ekranda(...y[1])); };
}
export const tahter: Tanim = { ad: 'Tahterevalli', klasor: 'tahter', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
