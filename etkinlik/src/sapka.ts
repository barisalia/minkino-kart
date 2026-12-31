import { efekt } from './ses';
import { belir, dokun, golgeKoy, Kisi, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Sihirbazın Şapkaları: tavşan şapkanın altına saklanır, şapkalar yer değiştirir. Son turda ördek de saklanır,
 * ikisi birden izlenir. Yanlış şapkadan kokulu çorap ya da yaylı boks eldiveni fırlar.
 */
type Sey = 'tavsan' | 'ordek';
const X = [760, 1360, 1960], TABAN = 1330, SW = 470;
/** degis: hangi iki yer değişir; ms: bir değişimin süresi. */
const TUR: { sey: Partial<Record<Sey, number>>; degis: [number, number][]; ms: number }[] = [
  { sey: { tavsan: 1 }, degis: [[1, 2], [0, 1], [0, 2]], ms: 620 },
  { sey: { tavsan: 0 }, degis: [[0, 2], [1, 2], [0, 1], [0, 2], [1, 2]], ms: 500 },
  { sey: { tavsan: 2, ordek: 0 }, degis: [[0, 1], [1, 2], [0, 2], [0, 1]], ms: 560 },
];

function kur(s: Sayfa): () => Promise<void> {
  const mert = new Kisi(s, 'mert', ['', 'sasir'], .72).golgeli(400, 0, 10); mert.poz('').style.marginLeft = '29px'; mert.koy(1360, 1128, 5);
  const orta = (ad: string, h: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: '0', top: TABAN + 'px', width: '0', height: '0', zIndex: String(z), visibility: 'hidden' }); s.sahne.append(e); const r = s.resim(ad, e), [w, b] = s.olcu(ad), k = h / b; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * k + 'px', height: h + 'px', left: -w * k / 2 + 'px', top: -h + 'px' }); return e; };
  const SH = s.olcu('sapka')[1] * SW / s.olcu('sapka')[0], sapka = X.map((x) => { const e = orta('sapka', SH, 100); e.style.left = x + 'px'; e.style.visibility = 'visible'; (e.firstElementChild as HTMLElement).style.transformOrigin = '88% 96%'; return e; });
  const golge = X.map((x) => golgeKoy(s, x, TABAN - 14, SW * .98, 50)), sey = { tavsan: orta('tavsan', 335, 60), ordek: orta('ordek', 285, 61) } as Record<Sey, HTMLDivElement>, sevinc = orta('tavsan-sevinc', 343, 120), surpriz = [orta('corap', 370, 62), orta('eldiven', 430, 63)];
  /** yer[i]: i numaralı şapkanın şimdiki sırası. */
  let yer = [0, 1, 2], n = 0, mesgul = true, yanlis = 0, aranan: Sey = 'tavsan', bulunan: Sey[] = [], sira = 0; const sakli: Partial<Record<Sey, number>> = {}, acik = new Set<number>();
  const ic = (i: number): HTMLElement => sapka[i].firstElementChild as HTMLElement;
  /** Ortadaki şapka yana devrilir: dik kalksa arkadaki Bulut'un yüzünü kapatır. Kalkınca gölge altındakinin eni kadar kalır. */
  const HAVA = (i: number): string => (yer[i] === 1 ? 'translate(0px,-90px) rotate(62deg)' : 'translate(30px,-330px) rotate(24deg)');
  const golgesi = (i: number, a: number, b: number, ms: number): void => { golge[i].animate([{ scale: String(a) }, { scale: String(b) }], { duration: ms, fill: 'forwards' }); };
  const kaldir = (i: number, ms = 260): Promise<void> => { acik.add(i); golgesi(i, 1, .62, ms); sapka[i].style.zIndex = yer[i] === 1 ? '95' : '100'; efekt('pof', 1.3); return s.biter(ic(i).animate([{ transform: 'none' }, { transform: HAVA(i) }], { duration: ms, easing: 'ease-out', fill: 'forwards' })); };
  const indir = async (i: number, ms = 220): Promise<void> => { if (!acik.delete(i)) return; const e = ic(i); golgesi(i, .62, 1, ms); await s.biter(e.animate([{ transform: HAVA(i) }, { transform: 'none' }], { duration: ms, easing: 'ease-in', fill: 'forwards' })); e.getAnimations().forEach((q) => q.cancel()); sapka[i].style.zIndex = '100'; efekt('lap'); e.animate([{ scale: '1.06 .9' }, { scale: '1' }], { duration: 130 }); };
  async function degis(a: number, b: number, ms: number): Promise<void> {
    const i = yer.indexOf(a), j = yer.indexOf(b); efekt('kayma', 1.2); const yap = (k: number, x0: number, x1: number, on: boolean): Promise<void> => { const e = sapka[k]; e.style.left = X[x1] + 'px'; e.style.zIndex = on ? '110' : '90'; const m = X[x1] - X[x0], kare: Keyframe[] = []; for (let q = 0; q <= 12; q++) { const t = q / 12, u = t * t * (3 - 2 * t), y = Math.sin(Math.PI * t); kare.push({ transform: `translate(${-m * (1 - u)}px,${y * (on ? 85 : -75)}px) scale(${1 + y * (on ? .1 : -.1)})` }); } const g = golge[k]; g.style.left = X[x1] - SW * .49 + 'px'; void s.biter(g.animate(kare.map((q) => ({ transform: String(q.transform).replace(/ scale.*/, '') })), { duration: ms })); return s.biter(e.animate(kare, { duration: ms })); };
    yer[i] = b; yer[j] = a; await Promise.all([yap(i, a, b, true), yap(j, b, a, false)]); sapka[i].style.zIndex = sapka[j].style.zIndex = '100';
  }
  /** Göster, kapat, karıştır. Yanlıştan sonra aynalı karıştırır: yer ezberlenmesin. */
  async function karistir(once?: Promise<void>): Promise<void> {
    const ayna = yanlis % 2 === 1, c = (q: number): number => (ayna ? 2 - q : q), t = TUR[n], yavas = Math.min(yanlis, 3) * 190; mesgul = true; bulunan = []; sevinc.style.visibility = 'hidden'; surpriz.forEach((q) => { q.style.visibility = 'hidden'; }); mert.poz(''); for (const k of Object.keys(sey) as Sey[]) { sey[k].style.visibility = 'hidden'; delete sakli[k]; }
    const l = (Object.entries(t.sey) as [Sey, number][]).map(([k, p]): [Sey, number] => [k, c(p)]); for (const [k, p] of l) { const i = yer.indexOf(p); sakli[k] = i; sey[k].style.left = X[p] + 'px'; void kaldir(i); await s.bekle(150); sey[k].style.visibility = 'visible'; sey[k].animate([{ transform: 'translateY(-60px)' }, { transform: 'none' }], { duration: 200 }); efekt(k === 'ordek' ? 'ordek' : 'hop'); await s.bekle(420); }
    await s.bekle(350 + yavas); await Promise.all(l.map(([, p]) => indir(yer.indexOf(p)))); for (const [k] of l) sey[k].style.visibility = 'hidden'; await s.bekle(140); void s.biter(mert.el.animate([{ rotate: '0deg' }, { rotate: '3deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 500 }));
    for (const [a, b] of t.degis) { await degis(c(a), c(b), t.ms + yavas); await s.bekle(50); } aranan = l.length > 1 ? 'ordek' : 'tavsan'; mesgul = false; s.cagir(); s.soru = l.length > 1 ? 'sk-3' : 'sk-' + (n + 1); if (yanlis >= 3) goster(); if (once) { await once; if (mesgul) return; } await s.anlat(s.soru, true);
  }
  const goster = (): void => { const i = sakli[aranan]!; s.sonra(250, () => { sapka[i].classList.add('ipucu'); void s.elGoster(s.ekranda(X[yer[i]], TABAN - 40), s.ekranda(X[yer[i]], TABAN - 160)); s.sonra(2100, () => sapka[i].classList.remove('ipucu')); }); };
  async function ac(i: number): Promise<void> {
    mesgul = true; s.el.querySelector('.el')?.remove(); const p = yer[i], k = (Object.keys(sakli) as Sey[]).find((q) => sakli[q] === i);
    if (k === aranan) {
      sey[k].style.left = X[p] + 'px'; sey[k].style.visibility = 'visible'; await kaldir(i, 200); efekt(k === 'ordek' ? 'ordek' : 'yasasin'); s.tikSahne(X[p] + 150, TABAN - 420, 150).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); bulunan.push(k); mert.poz('sasir');
      if (k === 'tavsan') { sey.tavsan.style.visibility = 'hidden'; sevinc.style.left = X[p] + 'px'; sevinc.style.visibility = 'visible'; void s.biter(sevinc.animate([{ transform: 'none' }, { transform: 'translateY(-130px)' }, { transform: 'none' }, { transform: 'translateY(-90px)' }, { transform: 'none' }], { duration: 800 })); } else void s.biter(sey.ordek.animate([{ transform: 'none' }, { transform: 'translateY(-90px) rotate(8deg)' }, { transform: 'none' }], { duration: 450 }));
      if (bulunan.length < Object.keys(sakli).length) { aranan = 'tavsan'; const z = s.anlat('sk-biri'); await s.bekle(600); mert.poz(''); mesgul = false; s.cagir(); await z; s.soru = 'sk-tavsan'; return; }
      yanlis = 0; const z = s.anlat('sk-oldu' + (n + 1)); await Promise.all([z, s.bekle(1150)]); n++;
      if (n === TUR.length) { s.bitti = true; const b = s.anlat('sk-bitti'); efekt('gul1'); for (const q of sapka.keys()) if (!acik.has(q)) void kaldir(q); void s.biter(mert.el.animate([{ translate: '0 0' }, { translate: '0 -50px' }, { translate: '0 0' }], { duration: 450, iterations: 2 })); await s.biter(sevinc.animate([{ transform: 'none' }, { transform: 'translateY(-150px) rotate(10deg)' }, { transform: 'none' }], { duration: 480, iterations: 2 })); s.tamamla(); await b; return; }
      sevinc.style.visibility = 'hidden'; sey.ordek.style.visibility = 'hidden'; await Promise.all([...acik].map((q) => indir(q))); mert.poz(''); await karistir(); return;
    }
    if (k) { // öbür arkadaş çıktı: yanlış sayılmaz, yerinde kalır
      sey[k].style.left = X[p] + 'px'; sey[k].style.visibility = 'visible'; await kaldir(i, 200); efekt('hop'); salla(sey[k], 8); await Promise.all([s.anlat('sk-oteki'), s.bekle(900)]); await indir(i); sey[k].style.visibility = 'hidden'; mesgul = false; s.cagir(); return;
    }
    yanlis++; const q = surpriz[sira++ % 2], c = q === surpriz[0]; q.style.left = X[p] + 'px'; q.style.visibility = 'visible'; await kaldir(i, 180); efekt(c ? 'tukur' : 'boing'); mert.poz('sasir'); void s.biter(q.animate(c ? [{ transform: 'scale(.6)' }, { transform: 'scale(1.15)' }, { transform: 'none' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }] : [{ transform: 'scaleY(.2)' }, { transform: 'scaleY(1.5)' }, { transform: 'scaleY(.8)' }, { transform: 'scaleY(1.2)' }, { transform: 'none' }], { duration: 700 })); if (!c) { s.sonra(120, () => efekt('gum', 1.4)); void s.biter(mert.el.animate([{ translate: '0 0' }, { translate: `${p === 1 ? 0 : p ? -60 : 60}px -34px`, rotate: '-4deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 520 })); } s.sonra(300, () => efekt('gul2'));
    await Promise.all([s.anlat(c ? 'sk-corap' : 'sk-eldiven'), s.bekle(1300)]); await indir(i); q.style.visibility = 'hidden'; const h = sakli[aranan]!; sey[aranan].style.left = X[yer[h]] + 'px'; sey[aranan].style.visibility = 'visible'; await kaldir(h); efekt('hop'); await s.bekle(600); await indir(h); sey[aranan].style.visibility = 'hidden'; await Promise.all([...acik].map((z) => indir(z))); await karistir();
  }
  dokun(s, (x, y) => {
    if (mesgul) return; const i = sapka.findIndex((_, k) => !acik.has(k) && Math.abs(x - X[yer[k]]) < SW * .55 && y > TABAN - SH - 70 && y < TABAN + 90); if (i >= 0) { void ac(i); return; } if (Math.abs(x - 1360) < 260 && y < 1000) { efekt('hop'); salla(mert.el, 3); } else efekt('al'); s.cagir();
  });
  s.cagir = () => { if (!mesgul) s.sirayla([...sapka.keys()].filter((i) => !acik.has(i)).sort((a, b) => yer[a] - yer[b]).map((i) => sapka[i])); };
  return async () => { const z = s.anlat('sk-basla'); X.forEach((_, i) => belir(sapka[i], 260, i * 90)); await s.bekle(350); await karistir(z); };
}
export const sapka: Tanim = { ad: 'Sihirbazın Şapkaları', klasor: 'sapka', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
