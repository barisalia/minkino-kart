import { efekt } from './ses';
import { firlat, golgeKoy, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Karışık Hayvanlar (3 yaş): üç hayvanın başı karışmış. Çocuk bir başı başka gövdeye takar, iki baş yer değiştirir.
 * Yanlış baş da takılır: inek başlı ördek möö deyip paytak yürür. Üçü düzelince bir hapşırık başları yeniden karıştırır.
 */
const HAYVAN = ['inek', 'ordek', 'koyun'] as const;
type Hayvan = (typeof HAYVAN)[number];
type Yuz = 'dur' | 'sasar' | 'guler';
const YER = 1262, X: Record<Hayvan, number> = { inek: 600, ordek: 1270, koyun: 1938 };
/** Gövdede papyonun üstü, başta çenenin altı (çizimin oranında); üç hayvanda da aynı yerdedir, her baş her gövdeye oturur. */
const BOYUN: Nokta = [690 / 900, 215 / 700], UC: Nokta = [.5, 520 / 560];
/** Başların iki karışık dizilişi: gövde → üstündeki baş. */
const KARISIK: Record<Hayvan, Hayvan>[] = [{ inek: 'ordek', ordek: 'koyun', koyun: 'inek' }, { inek: 'koyun', ordek: 'inek', koyun: 'ordek' }];

interface Govde { ad: Hayvan; el: HTMLElement; poz: [HTMLImageElement, HTMLImageElement]; boyun: Nokta; kutu: number[] }
interface Bas { ad: Hayvan; el: HTMLElement; yuz: Record<Yuz, HTMLImageElement>; w: number; h: number }

/** "Hapşuu"nun cümledeki yeri (ms). */
const HAPSU = 3380;

function kur(s: Sayfa): () => Promise<void> {
  const govde = {} as Record<Hayvan, Govde>, bas = {} as Record<Hayvan, Bas>, takili = { ...KARISIK[0] };
  let tur = 0, mesgul = true, yanlis = 0;
  for (const ad of HAYVAN) {
    const el = document.createElement('div'), [w, h] = s.olcu(`govde-${ad}-a`); el.className = 'dunya';
    Object.assign(el.style, { left: X[ad] + 'px', top: YER + 'px', width: '0', height: '0', zIndex: '200' }); golgeKoy(s, X[ad], YER - 6, w * .74, 84); s.sahne.append(el);
    const poz = (['a', 'b'] as const).map((p) => { const r = s.resim(`govde-${ad}-${p}`, el), [pw, ph] = s.olcu(`govde-${ad}-${p}`); Object.assign(r.style, { left: -pw / 2 + 'px', top: -ph + 'px', width: pw + 'px', height: ph + 'px', maxWidth: 'none', opacity: p === 'a' ? '1' : '0' }); return r; }) as [HTMLImageElement, HTMLImageElement];
    govde[ad] = { ad, el, poz, boyun: [(BOYUN[0] - .5) * w, (BOYUN[1] - 1) * h], kutu: [X[ad] - w / 2, YER - h - 260, w * 1.12, h + 300] };
  }
  for (const ad of HAYVAN) {
    const el = document.createElement('div'), [w, h] = s.olcu(`bas-${ad}-dur`), yuz = {} as Bas['yuz']; el.className = 'dunya'; el.dataset.bas = ad;
    for (const y of ['dur', 'sasar', 'guler'] as const) { const r = yuz[y] = s.resim(`bas-${ad}-${y}`, el); Object.assign(r.style, { left: '0', top: '0', width: w + 'px', height: h + 'px', maxWidth: 'none' }); }
    Object.assign(el.style, { width: w + 'px', height: h + 'px', transformOrigin: `${UC[0] * 100}% ${UC[1] * 100}%` }); bas[ad] = { ad, el, yuz, w, h };
  }
  const yuz = (b: Hayvan, y: Yuz): void => { for (const k in bas[b].yuz) bas[b].yuz[k as Yuz].style.opacity = k === y ? '1' : '0'; };
  const nerede = (b: Hayvan): Hayvan => HAYVAN.find((g) => takili[g] === b)!;
  /** Başı gövdenin boynuna oturtur; baş gövdeyle birlikte yürür. */
  const tak = (g: Hayvan, b: Hayvan): void => { takili[g] = b; const q = bas[b], [x, y] = govde[g].boyun; Object.assign(q.el.style, { left: x - UC[0] * q.w + 'px', top: y - UC[1] * q.h + 'px' }); govde[g].el.append(q.el); yuz(b, g === b ? 'guler' : 'dur'); };
  /** Başın sahnedeki orta noktası, o gövdeye takılıyken. */
  const orta = (g: Hayvan, b: Hayvan): Nokta => [X[g] + govde[g].boyun[0] + (.5 - UC[0]) * bas[b].w, YER + govde[g].boyun[1] + (.5 - UC[1]) * bas[b].h];
  const adim = (g: Hayvan, k: number): void => { govde[g].poz[0].style.opacity = k ? '0' : '1'; govde[g].poz[1].style.opacity = k ? '1' : '0'; };
  /** Gövde birkaç adım yürüyüp döner, üstündeki baş kendi sesini çıkarır. */
  async function yuru(g: Hayvan, uzun = 1): Promise<void> {
    const b = takili[g], dogru = b === g; yuz(b, dogru ? 'guler' : 'sasar'); efekt(b);
    let k = 0; const say = s.her(150, () => adim(g, ++k % 2)), d = 70 * uzun, egim = dogru ? 3 : 8;
    bas[b].el.animate([{ rotate: '0deg' }, { rotate: `${egim}deg` }, { rotate: `${-egim}deg` }, { rotate: '0deg' }], { duration: 450, iterations: 2 });
    await s.biter(govde[g].el.animate([{ transform: 'none' }, { transform: `translate(${d}px,-16px) rotate(${egim / 2}deg)` }, { transform: `translate(${d * .3}px,0)` }, { transform: `translate(${-d * .7}px,-16px) rotate(${-egim / 2}deg)` }, { transform: 'none' }], { duration: 1050, easing: 'ease-in-out' }));
    clearInterval(say); adim(g, 0); if (!dogru) yuz(b, 'dur');
  }
  /** Bir baş, havadan uçup öbür gövdeye konar. */
  async function ucur(b: Hayvan, nereye: Hayvan, ms = 520): Promise<void> {
    const q = bas[b], [x0, y0] = orta(nerede(b), b), [x1, y1] = orta(nereye, b); s.sahne.append(q.el); Object.assign(q.el.style, { left: x0 - q.w / 2 + 'px', top: y0 - q.h / 2 + 'px', zIndex: '400' }); yuz(b, 'sasar');
    q.el.style.transformOrigin = '50% 50%'; await firlat(s, q.el, x1 - x0, y1 - y0, ms, 260, 360 * Math.sign(x1 - x0 || 1)); q.el.getAnimations().forEach((a) => a.cancel()); q.el.style.transformOrigin = `${UC[0] * 100}% ${UC[1] * 100}%`; q.el.style.zIndex = '';
  }
  async function degistir(b: Hayvan, g: Hayvan, u: Ucan): Promise<void> {
    mesgul = true; const eskiG = nerede(b), oteki = takili[g]; await u.git(...orta(g, b), 1, 130); u.kaldir();
    const uc = ucur(oteki, eskiG); efekt('boing'); tak(g, b); await uc; tak(eskiG, oteki); efekt('lap');
    // Tik, baş yerine oturur oturmaz papyonun yanında çıkar.
    for (const h of new Set([g, eskiG])) if (takili[h] === h) s.tikSahne(X[h] - 60, YER - 170, 170).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' });
    const tamam = g === b || oteki === eskiG; if (tamam) yanlis = 0; else yanlis++;
    const soyle = g === b ? 'hy-tam-' + b : `hy-${b}-${g}`, z = s.anlat(soyle); void s.bekle(280).then(() => yuru(eskiG)); await yuru(g);
    if (HAYVAN.every((h) => takili[h] === h)) { await Promise.race([z, s.bekle(900)]); await (tur++ ? son() : hapsu()); return; }
    // Söz sürerken çocuk sıradaki başı alabilir.
    mesgul = false; s.cagir(); await z; if (yanlis >= 2 && !mesgul && !tutucu.tutulan && !s.bitti) { const h = HAYVAN.find((q) => takili[q] !== q)!; void s.elGoster(s.ekranda(...orta(nerede(h), h)), s.ekranda(...orta(h, h))); }
  }
  /** Koyun hapşırır, başlar yine karışır. */
  async function hapsu(): Promise<void> {
    const z = s.anlat('hy-hapsu'); yanlis = 0; const h = KARISIK[1], k = govde.koyun.el; yuz('koyun', 'sasar');
    // "Ha... ha..." derken gerilir, hapşırınca başlar uçar.
    k.animate([{ transform: 'none' }, { transform: 'translateX(-14px) rotate(-3deg)' }, { transform: 'none' }], { duration: 760, delay: 1950, iterations: 2 }); await Promise.race([z, s.bekle(HAPSU)]); efekt('pof');
    govde.koyun.el.animate([{ transform: 'none' }, { transform: 'translateX(-40px) rotate(-6deg)' }, { transform: 'translateX(60px) rotate(7deg)' }, { transform: 'none' }], { duration: 500 });
    await Promise.all(HAYVAN.map((g, i) => s.bekle(i * 90).then(() => ucur(h[g], g, 640)))); for (const g of HAYVAN) tak(g, h[g]); efekt('boing'); mesgul = false; s.cagir(); await z; if (!mesgul && !tutucu.tutulan && HAYVAN.every((g) => takili[g] === h[g])) await s.anlat('hy-yine', true); else s.soru = 'hy-yine';
  }
  async function son(): Promise<void> {
    s.bitti = true; efekt('yasasin', 1.1); const z = s.anlat('hy-bitti'); for (const g of HAYVAN) { void yuru(g, 1.6); await s.bekle(420); } await s.bekle(900); s.tamamla(); await z;
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; let en: Hayvan | null = null, az = 60; for (const g of HAYVAN) { const b = takili[g], [ox, oy] = orta(g, b), u = Math.max(Math.abs(x - ox) - bas[b].w / 2, Math.abs(y - oy) - bas[b].h / 2); if (u < az && g !== b) { az = u; en = b; } } return en; },
    cizim: (b) => ({ ad: `bas-${b}-sasar`, en: bas[b as Hayvan].w * s.oran, kaynak: bas[b as Hayvan].el, kalk: .55 }),
    tut: () => s.sahne.classList.add('tutuyor'),
    ust: (b, x, y) => { if (!b) s.sahne.classList.remove('tutuyor'); for (const g of HAYVAN) govde[g].poz[0].classList.toggle('parlak', !!b && takili[g] !== b && icinde(g, x, y)); },
    birak: (b, x, y, u) => { const g = HAYVAN.find((q) => icinde(q, x, y)); if (!g || takili[g] === b || takili[g] === g) void u.don(); else void degistir(b as Hayvan, g, u); },
    bos: (_, x, y) => { const g = HAYVAN.find((q) => icinde(q, x, y)); if (!g) return; if (!mesgul) void yuru(g, .5); else if (bas[takili[g]].el.parentElement === govde[g].el) { efekt(takili[g]); salla(bas[takili[g]].el, 7); } },
  });
  const icinde = (g: Hayvan, x: number, y: number): boolean => { const [a, b, w, h] = govde[g].kutu; return x > a && x < a + w && y > b && y < b + h; };
  for (const g of HAYVAN) tak(g, takili[g]);
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(HAYVAN.filter((g) => takili[g] !== g).map((g) => bas[takili[g]].el)); };
  s.elYolu = () => { const h = mesgul ? undefined : HAYVAN.find((q) => takili[q] !== q); return h ? [orta(nerede(h), h), orta(h, h)] : null; };
  return async () => { mesgul = false; s.sonra(500, () => HAYVAN.forEach((g, i) => s.sonra(i * 520, () => { if (!s.dokundu) void yuru(g, .6); }))); await s.giris('hy-basla', 'hy-1'); };
}
export const hayvan: Tanim = { ad: 'Karışık Hayvanlar', klasor: 'hayvan', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
