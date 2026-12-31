import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, Kisi, kitapNoktasi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * İtfaiyeye Yol Aç: arabalar yalnız ileri geri gider. Çocuk onları kaydırıp itfaiyenin önünü açar, kedi ağaçtan iner.
 * Takılınca araba korna çalar; çok uzarsa en kısa yolun ilk arabası parlar.
 */
interface Araba { ad: string; x: number; y: number; n: number; dik: boolean }
/** Kare boyu ve ızgaranın köşesi; üçüncü sıra fondaki çıkış yolunun hizasıdır. */
const C = 214, X0 = 719, Y0 = 227, EN = 6, BOY = 5;
const a = (ad: string, x: number, y: number, n: number, dik = false): Araba => ({ ad, x, y, n, dik });
/** İlk araba hep itfaiyedir ve üçüncü sıradadır. En az üç, sonra altı hamle (coz ile denetlendi). */
const TUR: Araba[][] = [
  [a('itfaiye', 0, 2, 2), a('pembe', 3, 1, 2, true), a('yesil', 5, 1, 2, true), a('mavi', 2, 4, 2), a('otobus', 1, 0, 3)],
  [a('itfaiye', 0, 2, 2), a('pembe', 2, 2, 2, true), a('yesil', 5, 0, 2, true), a('mavi', 5, 2, 2, true), a('otobus', 1, 0, 3), a('kamyon', 2, 4, 3)],
];

function dolu(l: Araba[]): Map<number, number> { const m = new Map<number, number>(); l.forEach((q, i) => { for (let k = 0; k < q.n; k++) m.set((q.y + (q.dik ? k : 0)) * EN + q.x + (q.dik ? 0 : k), i); }); return m; }
/** i numaralı araba kaç kare geri, kaç kare ileri gidebilir. */
function aralik(l: Araba[], i: number): [number, number] { const m = dolu(l), q = l[i], bos = (k: number): boolean => { const x = q.dik ? q.x : k, y = q.dik ? k : q.y; return x >= 0 && y >= 0 && x < EN && y < BOY && !m.has(y * EN + x); }, b = q.dik ? q.y : q.x; let g = 0, t = 0; while (bos(b - g - 1)) g++; while (bos(b + q.n + t)) t++; return [g, t]; }
const acik = (l: Araba[]): boolean => l[0].x + l[0].n + aralik(l, 0)[1] === EN;
/** En kısa çözümün ilk hamlesi ve uzunluğu. */
export function coz(l0: Araba[]): { i: number; d: number; boy: number } | null {
  const an = (l: Araba[]): string => l.map((q) => (q.dik ? q.y : q.x)).join(''), gor = new Set([an(l0)]); let kat: { l: Araba[]; ilk: [number, number] | null; boy: number }[] = [{ l: l0, ilk: null, boy: 0 }];
  while (kat.length) { const yeni: typeof kat = []; for (const { l, ilk, boy } of kat) { if (acik(l)) return ilk ? { i: ilk[0], d: ilk[1], boy } : { i: 0, d: 0, boy }; l.forEach((q, i) => { const [g, t] = aralik(l, i); for (let d = -g; d <= t; d++) { if (!d) continue; const y = l.map((r, k) => (k === i ? { ...q, [q.dik ? 'y' : 'x']: (q.dik ? q.y : q.x) + d } : r)), s = an(y); if (gor.has(s)) continue; gor.add(s); yeni.push({ l: y, ilk: ilk ?? [i, d], boy: boy + 1 }); } }); } kat = yeni; } return null;
}

function kur(s: Sayfa): () => Promise<void> {
  // Ağaç çıkış yolunun üstünde, Bulut minderiyle altında bekler; Kino istasyondan el eder, sonra kediyi indirir.
  const AH = 490, AX = 2236, AY = 580, agac = {} as Record<string, HTMLImageElement>; golgeKoy(s, AX, AY - 4, 330, 60); { const [w, h] = s.olcu('agac'), [pw, ph] = s.olcu('yavru'); agac.agac = s.koy('agac', AX - w * AH / h / 2, AY - AH, AH / h, 70); agac.yavru = s.koy('yavru', AX - 2 - pw / 2, AY - 188 - ph, 1, 71); for (const r of [agac.agac, agac.yavru]) r.style.transformOrigin = '50% 100%'; } // yavru kedi ağacın çatalında oturur
  const FY = 1235, bulut = new Kisi(s, 'bulut', ['tutar', 'sevinir'], .93), kino = new Kisi(s, 'kino', ['kosar'], 1), kurtaran = new Kisi(s, 'kino', ['yavru'], .97); bulut.poz('tutar'); kino.poz('kosar'); kurtaran.poz('yavru'); bulut.golgeli(210); kino.golgeli(260); kurtaran.golgeli(220);
  s.yerlesince = () => { bulut.koy(2135, FY, 900); kino.koy(Math.max(490, s.gor.x0 + 175), 1252, 900); if (kurtaran.el.style.visibility !== 'visible') { kurtaran.koy(Math.min(2345, s.gor.x1 - 160), FY + 10, 910); kurtaran.gizle(); } };
  const kediYerde = (a: boolean): void => { agac.yavru.style.opacity = a ? '0' : '1'; bulut.poz(a ? 'sevinir' : 'tutar'); if (a) kurtaran.koy(kurtaran.x, kurtaran.y, 910); else { kurtaran.gizle(); kino.koy(kino.x, kino.y, 900); } };
  let l: Araba[] = [], el: HTMLDivElement[] = [], n = 0, mesgul = true, hamle = 0, tutulan = -1, isaretci = -1, bas: Nokta = [0, 0], kay = 0, sinir: [number, number] = [0, 0], sonKorna = 0;
  const yer = (q: Araba): Nokta => [X0 + (q.x + (q.dik ? .5 : q.n / 2)) * C, Y0 + (q.y + (q.dik ? q.n / 2 : .5)) * C];
  const ciz = (i: number): void => { const [x, y] = yer(l[i]); el[i].style.left = x + 'px'; el[i].style.top = y + 'px'; };
  function kurul(): void { el.forEach((e) => e.remove()); l = TUR[n].map((q) => ({ ...q })); el = l.map((q, i) => { const e = document.createElement('div'); Object.assign(e.style, { width: '0', height: '0', zIndex: String(100 + i) }); s.sahne.append(e); const r = s.resim(q.ad, e), [w, h] = s.olcu(q.ad), k = Math.min((q.n * C - 26) / w, (C - 4) / h); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * k + 'px', height: h * k + 'px', left: -w * k / 2 + 'px', top: -h * k / 2 + 'px', rotate: q.dik ? '-90deg' : '0deg', filter: `drop-shadow(${q.dik ? '-10px 0' : '0 10px'} 0 rgba(30,45,60,.3))` }); return e; }); l.forEach((_, i) => ciz(i)); hamle = 0; }
  kurul(); for (const k of ['kamyon', 'otobus', 'mavi']) s.resim(k);
  Object.assign(window, { __itf: () => { const c = coz(l); if (!c) return null; const q = l[c.i], [x, y] = yer(q), d = c.boy ? c.d * C : 4 * C; return { a: [x, y], b: q.dik ? [x, y + d] : [x + d, y], boy: c.boy, mesgul }; } });
  const korna = (i: number): void => { if (performance.now() - sonKorna < 650) return; sonKorna = performance.now(); efekt(i ? (i % 2 ? 'korna' : 'korna2') : 'siren', 1 + (i % 3) * .12); };
  async function cik(): Promise<void> {
    mesgul = true; s.bitti = n === TUR.length - 1; efekt('siren'); kino.gizle(); const e = el[0], x0 = parseFloat(e.style.left), x1 = X0 + EN * C + 130; e.style.left = x1 + 'px'; await s.biter(e.animate([{ transform: `translateX(${x0 - x1}px)` }, { transform: 'none' }], { duration: 520 + (x1 - x0) * .25, easing: 'ease-in-out' })); efekt('in'); const z = s.anlat('it-oldu' + (n + 1)); s.tikSahne(1500, 420, 190).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 2000, fill: 'forwards' }); salla(agac.yavru, 3, 300); await s.bekle(250); kediYerde(true); efekt('miyav'); void bulut.zipla(80); void kurtaran.zipla(120); s.sonra(300, () => efekt('yasasin')); await Promise.all([z, s.bekle(1500)]); n++;
    if (n === TUR.length) { const b = s.anlat('it-bitti'); void kurtaran.zipla(80).then(() => kurtaran.zipla(80)); s.sonra(120, () => void bulut.zipla(90)); s.tamamla(); await b; return; }
    // kedi yine ağaca tırmanır
    efekt('miyav', 1.3); kediYerde(false); salla(agac.yavru, 4, 400); s.sonra(200, () => efekt('gul1')); kurul(); el.forEach((q, i) => belir(q, 260, i * 60)); s.sonra(300, () => efekt('korna')); await s.bekle(450); mesgul = false; s.cagir(); await s.anlat('it-2', true);
  }
  function birak(): void {
    const i = tutulan, q = l[i], d = Math.max(-sinir[0], Math.min(sinir[1], Math.round(kay / C))), eski = kay, acikti = i === 0 && acik(l) && kay > C * .4; tutulan = -1; el[i].style.zIndex = String(100 + i); kay = 0; el[i].style.transform = ''; if (acikti) { el[0].style.left = yer(l[0])[0] + eski + 'px'; void cik(); return; }
    if (q.dik) q.y += d; else q.x += d; ciz(i); const f = eski - d * C; void el[i].animate([{ transform: q.dik ? `translateY(${f}px)` : `translateX(${f}px)` }, { transform: 'none' }], { duration: 110 }); if (d) { hamle++; efekt('birak'); } else efekt('tik', .8);
    if (acik(l)) { efekt('siren', 1.2); el[0].classList.add('ipucu'); s.sonra(2000, () => el[0]?.classList.remove('ipucu')); void s.anlat('it-acik'); s.cagir(); return; } s.cagir(); const c = coz(l); if (c && hamle >= 6 && d) { const r = el[c.i]; r.classList.add('ipucu'); s.sonra(2100, () => r.classList.remove('ipucu')); if (hamle >= 10) { const [x, y] = yer(l[c.i]), m = c.d * C; void s.elGoster(s.ekranda(x, y), l[c.i].dik ? s.ekranda(x, y + m) : s.ekranda(x + m, y)); } }
  }
  const yerde = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || isaretci !== -1) return; const [x, y] = yerde(e); let i = dolu(l).get(Math.floor((y - Y0) / C) * EN + Math.floor((x - X0) / C)); if (x < X0 - 40 || x > X0 + EN * C || y < Y0 || y > Y0 + BOY * C) i = undefined;
    if (i === undefined) { const kim = [bulut, kino].find((k) => Math.abs(k.x - x) < 130 && y > k.y - 430 && y < k.y); if (kim) { efekt(kim === kino ? 'yasasin' : 'gul1'); void kim.zipla(60); } else if (x > 2010 && y < 600) { efekt('miyav'); salla(agac.yavru, 3); } else efekt('al'); s.cagir(); return; }
    if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); isaretci = e.pointerId; tutulan = i; bas = [x, y]; kay = 0; sinir = aralik(l, i); el[i].style.zIndex = '400'; el[i].animate([{ scale: '1' }, { scale: '1.06' }, { scale: '1' }], { duration: 160 }); efekt('al'); if (!sinir[0] && !sinir[1] && !(i === 0 && acik(l))) { korna(i); salla(el[i].firstElementChild as HTMLElement, 3, 260); }
  });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId !== isaretci || tutulan < 0) return; const [x, y] = yerde(e), q = l[tutulan], ham = q.dik ? y - bas[1] : x - bas[0], ust = tutulan === 0 && acik(l) ? 9 * C : sinir[1] * C; kay = Math.max(-sinir[0] * C, Math.min(ust, ham)); if (Math.abs(ham - kay) > 60) { if (performance.now() - sonKorna > 650) { korna(tutulan); const ilk = ham > kay ? (q.dik ? q.y : q.x) + sinir[1] + q.n : (q.dik ? q.y : q.x) - sinir[0] - 1, k = dolu(l).get(q.dik ? ilk * EN + q.x : q.y * EN + ilk); if (k !== undefined && ilk >= 0 && ilk < (q.dik ? BOY : EN)) { salla(el[k].firstElementChild as HTMLElement, 7, 420); s.sonra(180, () => efekt(k % 2 ? 'korna2' : 'korna', 1.25)); } } const t = Math.sign(ham - kay) * 10; kay += t; } el[tutulan].style.transform = q.dik ? `translateY(${kay}px)` : `translateX(${kay}px)`; if (tutulan === 0 && acik(l) && kay > 1.2 * C) son(e); });
  const son = (e: PointerEvent): void => { if (e.pointerId !== isaretci) return; isaretci = -1; s.sonIs = performance.now(); if (tutulan >= 0) birak(); }; birakmayiDinle(s.el, son);
  s.elIlk = () => { if (mesgul || tutulan >= 0) return null; const i = l.findIndex((_, k) => { const [g, t] = aralik(l, k); return g + t > 0; }); if (i < 0) return null; const [x, y] = yer(l[i]), d = aralik(l, i)[1] ? C : -C; return [[x, y], l[i].dik ? [x, y + d] : [x + d, y]]; }; // araba yalnız kendi yönünde kayar
  s.cagir = () => { if (!mesgul && tutulan < 0) s.sirayla(el.filter((_, i) => { const [g, t] = aralik(l, i); return g + t > 0; })); };
  return async () => { efekt('siren'); el.forEach((q, i) => belir(q, 260, i * 70)); mesgul = false; s.sonra(600, () => s.cagir()); await s.anlat('it-basla'); if (!n && !hamle && !mesgul && tutulan < 0) await s.anlat('it-1', true); else if (!n) s.soru = 'it-1'; };
}
export const itfaiye: Tanim = { ad: 'İtfaiyeye Yol Aç', klasor: 'itfaiye', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .5, bitisUst: true, kur };
