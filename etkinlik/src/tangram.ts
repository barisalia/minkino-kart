import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Tangram: renkli parçalar gölgenin üstüne konur, dokununca 45° döner. Önce iç çizgileri belli tekne, sonra yalnız dış
 * gölgesiyle kedi. Kedinin üç ayrı doğru çözümü vardır, üçü de kabul edilir. Bitince tekne yüzer, kedi canlanır.
 */
type Tip = 'buyuk' | 'orta' | 'kucuk' | 'kare' | 'para';
type Renk = 'kirmizi' | 'yesil' | 'turuncu' | 'sari' | 'mavi' | 'turkuaz' | 'lacivert';
/** Parçanın yeri: ağırlık merkezi (birimle) ve saat yönünde 45°'lik dönüş. */
type Goz = [Tip, number, number, number];
interface Tas { ad: Renk; tip: Tip; el: HTMLDivElement; don: HTMLDivElement; x: number; y: number; r: number; ev: Nokta; yer: Goz | null }
interface Tur { u: number; x0: number; y0: number; boy: number; tepsi: [Renk, number, number][]; cozum: Goz[][] }
const K2 = Math.SQRT2, TIP: Record<Renk, Tip> = { kirmizi: 'buyuk', yesil: 'buyuk', turuncu: 'orta', sari: 'kucuk', mavi: 'kucuk', turkuaz: 'kare', lacivert: 'para' };
const DONEM: Record<Tip, number> = { buyuk: 8, orta: 8, kucuk: 8, kare: 2, para: 4 }, KENAR: Record<Tip, number> = { buyuk: 2 * K2, orta: 2, kucuk: K2, kare: K2, para: 2 };
/** Çizim, kesin çokgenden kontur payı kadar taşar (is/tangram-parca.py aynı payı kullanır). */
const PAY = .04;
/** Çizimin kutusu ve ağırlık merkezinin kutudaki yeri, birimle. */
function kutusu(t: Tip): [number, number, number, number] {
  if (t === 'kare') { const w = K2 + 2 * PAY; return [w, w, w / 2, w / 2]; }
  if (t === 'para') { const w = 3 + 2 * (1 + K2) * PAY, h = 1 + 2 * PAY; return [w, h, w / 2, h / 2]; }
  const L = KENAR[t], w = L + (2 + K2) * PAY; return [w, w, L / 3 + PAY, w - L / 3 - PAY];
}
const TEKNE: Goz[] = [['buyuk', 1.587, -.943, 6], ['kare', 2.121, .707, 0], ['kucuk', .943, .471, 4], ['kucuk', 3.3, .471, 2], ['orta', 3.197, -.667, 0]];
const KEDI: Goz[][] = [
  [['buyuk', .333, 2, 1], ['buyuk', 1.943, 3.057, 0], ['kare', 0, 0, 1], ['kucuk', -.667, -1, 5], ['kucuk', .667, -1, 1], ['orta', -.333, 3.333, 0], ['para', 3.328, 2.5, 2]],
  [['buyuk', .333, 0, 1], ['buyuk', 1.943, 3.057, 0], ['kare', 0, 2, 1], ['kucuk', -.667, -1, 5], ['kucuk', -.667, 3, 5], ['orta', .333, 3.333, 6], ['para', 3.328, 2.5, 2]],
  [['buyuk', .333, 0, 1], ['buyuk', 1.943, 3.057, 0], ['kare', 0, 2, 1], ['kucuk', -.667, -1, 5], ['kucuk', .667, 3, 1], ['orta', -.333, 3.333, 0], ['para', 3.328, 2.5, 2]],
];
const TUR: Tur[] = [
  { u: 132, x0: 1081, y0: 693, boy: 1, tepsi: [['sari', 500, 4], ['kirmizi', 930, 6], ['turkuaz', 1330, 1], ['turuncu', 1720, 0], ['mavi', 2130, 0]], cozum: [TEKNE] },
  { u: 125, x0: 1183, y0: 500, boy: .84, tepsi: [['sari', 409, 4], ['kirmizi', 629, 0], ['turkuaz', 974, 0], ['lacivert', 1278, 0], ['turuncu', 1645, 6], ['yesil', 1983, 6], ['mavi', 2204, 0]], cozum: KEDI },
];
const TEPSI_Y = 1290, KUM = 1062;
const mod = (a: number, b: number): number => ((a % b) + b) % b, ayni = (a: Goz, b: Goz): boolean => a[0] === b[0] && Math.hypot(a[1] - b[1], a[2] - b[2]) < .1 && mod(a[3] - b[3], DONEM[a[0]]) === 0;

function kur(s: Sayfa): () => Promise<void> {
  s.surukle = true;
  const div = (z: number, ata: HTMLElement = s.sahne, x = 0, y = 0): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); ata.append(e); return e; };
  const es = (ad: string, ata: HTMLElement, x: number, y: number, w: number, z: number): HTMLImageElement => { const r = s.resim(ad, ata), h = w * s.olcu(ad)[1] / s.olcu(ad)[0]; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px', zIndex: String(z) }); return r; };
  /** Kesin çokgen: dönüş ağırlık merkezinde. */
  const sekil = (ad: Renk, ata: HTMLElement, u: number): HTMLImageElement => { const r = s.resim(ad, ata), [w, h, ox, oy] = kutusu(TIP[ad]); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * u + 'px', height: h * u + 'px', left: -ox * u + 'px', top: -oy * u + 'px' }); return r; };
  const kino = new Kisi(s, 'kino', ['dusunur', 'sasar', 'kaptan', 'sevinir'], 1), mino = new Kisi(s, 'mino', ['bakar', 'ziplar', 'guler', 'alkis'], 1); kino.poz('dusunur'); kino.koy(600, KUM, 60); mino.poz('bakar'); mino.koy(3000, KUM, 60); kino.golgeli(330); mino.golgeli(330);
  const YE = 190, yengec = es('yengec', s.sahne, 2300, KUM - 30, YE, 61); es('yilan/bulut', s.sahne, 1990, 330, 330, 1); const yengecAlt = golgeKoy(s, 2300, KUM + 38, 170, 60);
  const golge = div(10), tekne = div(40), kedi = div(45); let taslar: Tas[] = [], n = 0, mesgul = true, yanlis = 0;
  const T = (): Tur => TUR[n], yeri = (g: Goz): Nokta => [T().x0 + g[1] * T().u, T().y0 + g[2] * T().u];
  /** Konanlarla çelişmeyen çözümler; boş kalan yerleri bunlardan okunur. */
  const kalan = (): Goz[][] => { const k = taslar.flatMap((t) => (t.yer ? [t.yer] : [])); return T().cozum.filter((c) => k.every((g) => c.some((q) => ayni(q, g)))).map((c) => c.filter((q) => !k.some((g) => ayni(q, g)))); };
  const cevir = (t: Tas): void => { t.don.style.rotate = t.r * 45 + 'deg'; }, tasi = (t: Tas, x: number, y: number): void => { t.x = x; t.y = y; Object.assign(t.el.style, { left: x + 'px', top: y + 'px' }); };
  function kurul(): void {
    golge.replaceChildren(); taslar.forEach((t) => { if (!t.yer) t.el.remove(); }); yanlis = 0; const { u, cozum, tepsi, boy } = T(), renk: Record<Tip, Renk> = { buyuk: 'kirmizi', orta: 'turuncu', kucuk: 'sari', kare: 'turkuaz', para: 'lacivert' };
    // Teknede iç çizgiler belli (boş, beyaz parçalar), kedide yalnız koyu dış gölge.
    golge.style.transformOrigin = '1360px 850px'; golge.style.opacity = n ? '.42' : '.9'; for (const g of cozum[0]) { const [x, y] = yeri(g), e = div(1, golge, x, y); e.style.rotate = g[3] * 45 + 'deg'; sekil(renk[g[0]], e, u).style.filter = n ? 'brightness(0)' : 'saturate(0) brightness(3.4)'; }
    taslar = tepsi.map(([ad, x, r], i) => { const el = div(300 + i), don = div(1, el); don.style.transition = 'rotate .16s ease-out, scale .14s'; sekil(ad, don, u); don.style.scale = String(boy); el.dataset.ad = ad; el.classList.add('tas'); const t: Tas = { ad, tip: TIP[ad], el, don, x, y: TEPSI_Y, r, ev: [x, TEPSI_Y], yer: null }; cevir(t); tasi(t, x, TEPSI_Y); belir(el, 280, i * 70); return t; });
    s.sahne.dataset.tur = String(n + 1);
  }
  /** Yay çizip sekerek başka yere gider. */
  async function sek(t: Tas, x: number, y: number, h: number, ms: number): Promise<void> { const [a, b] = [t.x - x, t.y - y], k: Keyframe[] = []; for (let i = 0; i <= 12; i++) { const q = i / 12; k.push({ transform: `translate(${a * (1 - q)}px,${b * (1 - q) - h * 4 * q * (1 - q)}px) scale(${1 + .12 * Math.sin(q * Math.PI)})` }); } tasi(t, x, y); await s.biter(t.el.animate(k, { duration: ms })); efekt('boing', 1.2); }
  async function kac(t: Tas): Promise<void> {
    mesgul = true; yanlis++; efekt('boing', .9); kisi().yere(n ? 'ziplar' : 'sasar', false); await sek(t, (t.x + t.ev[0]) / 2 + (t.ev[0] > t.x ? 60 : -60), KUM + 60, 150, 300); void salla(yengec, 14, 300); await sek(t, ...t.ev, 110, 260); t.don.style.scale = String(T().boy); s.sonra(150, () => efekt('gul2'));
    await Promise.race([s.anlat('ta-kacti'), s.bekle(1300)]); kisi().poz(n ? 'bakar' : 'dusunur'); mesgul = false; s.cagir(); ipucu(t);
  }
  const kisi = (): Kisi => (n ? mino : kino);
  function ipucu(t: Tas): void {
    if (yanlis < 2) return; const g = kalan()[0]?.find((q) => q[0] === t.tip); if (!g) return; const [x, y] = yeri(g), e = div(280, s.sahne, x, y); e.style.rotate = g[3] * 45 + 'deg'; sekil(t.ad, e, T().u);
    void s.biter(e.animate([{ opacity: 0 }, { opacity: .8 }, { opacity: .15 }, { opacity: .8 }, { opacity: 0 }], { duration: 1900 })).then(() => e.remove()); if (yanlis >= 3) void s.elGoster(s.ekranda(...t.ev), s.ekranda(x, y));
  }
  /** Parçanın bırakıldığı yerde kendine uyan boş göz. */
  function gozu(t: Tas): { g: Goz; duz: boolean } | null {
    const u = T().u, l = kalan().flat().filter((g) => g[0] === t.tip).map((g) => { const [x, y] = yeri(g); return { g, d: Math.hypot(t.x - x, t.y - y), duz: mod(t.r - g[3], DONEM[t.tip]) === 0 }; }).filter((q) => q.d < u * .95).sort((a, b) => a.d - b.d + (a.duz === b.duz ? 0 : a.duz ? -u * .4 : u * .4)); return l[0] ?? null;
  }
  async function yerles(t: Tas, g: Goz): Promise<void> {
    t.yer = g; const [x, y] = yeri(g), a = [t.x - x, t.y - y]; tasi(t, x, y); t.don.style.scale = '1'; t.el.style.zIndex = String(100 + taslar.filter((q) => q.yer).length); t.el.classList.remove('parlak'); yanlis = 0; efekt('lap', 1.1); s.sonra(110, () => efekt('tik', .9 + taslar.filter((q) => q.yer).length * .09));
    void t.el.animate([{ transform: `translate(${a[0]}px,${a[1]}px) scale(1.08)` }, { transform: 'scale(.94)', offset: .6 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' }); if (taslar.some((q) => !q.yer)) { s.cagir(); if (n && taslar.filter((q) => !q.yer).length === 3) void s.anlat('ta-yarim'); return; } mesgul = true; await s.bekle(330); await (n ? canlan() : yuz());
  }
  function birak(t: Tas): void {
    const q = gozu(t), { u, x0, y0 } = T(); t.don.style.scale = '1';
    if (q?.duz) { void yerles(t, q.g); return; }
    // Yeri doğru, dönüşü değil: olduğu yerde bekler, dokundukça döner, tam gelince kendiliğinden oturur.
    if (q) { tasi(t, ...yeri(q.g)); t.el.classList.add('parlak'); efekt('birak'); void t.el.animate([{ transform: 'none' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'none' }], { duration: 380 }); void s.anlat('ta-don'); return; }
    const [w, h0, h1] = n ? [3.9, -2, 4] : [4.6, -2.9, 1.5]; if (t.x > x0 - 1.1 * u && t.x < x0 + w * u && t.y > y0 + h0 * u && t.y < y0 + h1 * u) { void kac(t); return; }
    t.ev = [Math.min(2330, Math.max(400, t.x)), Math.min(1330, Math.max(1180, t.y))]; efekt('birak'); t.don.style.scale = String(T().boy); void sek(t, ...t.ev, 30, 180); // boş kuma bırakıldı: orada durur
  }
  function dondur(t: Tas): void { t.r++; cevir(t); efekt('tik', 1.3 + mod(t.r, 8) * .05); if (t.y > KUM + 60) return; const q = gozu(t); if (q?.duz) s.sonra(170, () => { if (!t.yer) void yerles(t, q.g); }); }

  async function yuz(): Promise<void> {
    const { u, x0, y0 } = T(); golge.replaceChildren(); taslar.forEach((t) => { t.el.style.zIndex = t.yer![2] < 0 ? '1' : '6'; tekne.append(t.el); }); tekne.style.transformOrigin = `${x0 + 2.1 * u}px ${y0 + 1.2 * u}px`;
    const bh = 150, [bw, bb] = s.olcu('bayrak'), bay = es('bayrak', tekne, x0 + 2.53 * u + bh * bw / bb / 2 - 8, y0 - 2.83 * u - bh / 2 + 28, bh * bw / bb, 0); belir(bay, 300); efekt('hop', 1.3); const soz = s.anlat('ta-oldu1'); kino.yere('kaptan', false); await s.bekle(420);
    kino.sira(120); efekt('hop'); kino.el.animate([{ scale: '1' }, { scale: '.56' }], { duration: 560, fill: 'forwards' }); kino.el.querySelector('.yer-golge')?.remove(); await kino.git([x0 + 3.05 * u, y0 + .4 * u], 560, 330); kino.el.style.position = 'absolute'; tekne.append(kino.el); kino.sira(4); kino.yere('kaptan'); efekt('su');
    const su = es('sicrama', tekne, x0 + 2.1 * u, y0 + 1.2 * u, 560, 9); void s.biter(su.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1.1,0)' }], { duration: 560, fill: 'forwards' })).then(() => su.remove());
    const [dw, dh] = s.olcu('dalga'), dalga = es('dalga', s.sahne, 1360, y0 + 1.42 * u + 30, 3000, 50); const db = dh * 3000 / dw * .55; dalga.style.height = db + 'px'; dalga.style.top = y0 + .8 * u + 'px'; dalga.style.clipPath = `inset(0 0 ${Math.max(0, db - .72 * u)}px 0)`; /* altı denizin içinde biter */ dalga.animate([{ transform: 'translateX(-60px)' }, { transform: 'translateX(60px)' }, { transform: 'translateX(-60px)' }], { duration: 1500, iterations: Infinity, easing: 'ease-in-out' }); dalga.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    void s.biter(tekne.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 900, iterations: 3 })); await s.bekle(500); efekt('korna', 1.2); await s.biter(tekne.animate([{ transform: 'none' }, { transform: 'translateX(1950px)' }], { duration: 1900, easing: 'ease-in', fill: 'forwards' })); dalga.remove(); await Promise.race([soz, s.bekle(600)]);
    n = 1; efekt('kos', 1.2); await mino.git([2090, KUM], 650); mino.yere('bakar'); void es2(); const ses = s.anlat('ta-2a'); kurul(); belir(golge, 340); efekt('pof'); mesgul = false; s.cagir(); await ses; if (!s.bitti && n && !taslar.some((t) => t.yer)) await s.anlat('ta-2', true); else s.soru = 'ta-2';
  }
  /** Yengeç öbür yana koşar, Mino'ya yer açar. */
  async function es2(): Promise<void> { void s.biter(yengecAlt.animate([{ transform: 'none' }, { transform: 'translateX(-1850px)' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' })); await s.biter(yengec.animate([{ transform: 'none' }, { transform: 'translateX(-1850px)' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' })); yengec.style.left = 450 - YE / 2 + 'px'; yengec.getAnimations().forEach((a) => a.cancel()); }

  async function canlan(): Promise<void> {
    const { u, x0, y0 } = T(); s.bitti = true; golge.replaceChildren(); taslar.forEach((t) => kedi.append(t.el)); kedi.style.transformOrigin = `${x0 + 1.4 * u}px ${y0 + 4 * u}px`; efekt('pof', .8); golgeKoy(s, x0 + 1.35 * u, y0 + 4 * u, 4.6 * u, 9);
    const yuzu = es('yuz', kedi, x0, y0 + .12 * u, 1.62 * u, 400); belir(yuzu, 380); await s.bekle(420); efekt('miyav'); const kuyruk = taslar.find((t) => t.tip === 'para')!; kuyruk.el.style.transformOrigin = `0px ${u}px`; kuyruk.el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(13deg)' }, { transform: 'rotate(-11deg)' }, { transform: 'rotate(0deg)' }], { duration: 700, iterations: Infinity });
    void s.biter(kedi.animate([{ transform: 'none' }, { transform: 'scale(1.06,.9)' }, { transform: 'translateY(-70px) scale(.96,1.06)' }, { transform: 'scale(1.05,.93)' }, { transform: 'none' }], { duration: 620 })); mino.yere('ziplar', false); void mino.git([2130, KUM], 520, KUM - 190); const soz = s.anlat('ta-canli'); await s.bekle(760); mino.yere('guler'); efekt('gul1', 1.2);
    // Kino uzaktan teknesiyle geri gelir.
    tekne.style.zIndex = '8'; tekne.getAnimations().forEach((a) => a.cancel()); tekne.style.transform = 'translate(-560px,20px) scale(.5)'; void s.biter(tekne.animate([{ transform: 'translate(-1700px,20px) scale(.5)' }, { transform: 'translate(-560px,20px) scale(.5)' }], { duration: 1500, easing: 'ease-out' })); efekt('korna', 1.35); await s.bekle(700); mino.yere('alkis', false); s.tamamla(); await soz; await s.anlat('ta-bitti');
  }

  let tutulan: Tas | null = null, isaretci = -1, t0 = 0, kaydi = false, bas: Nokta = [0, 0], fark: Nokta = [0, 0];
  const yaricap = (t: Tas): number => Math.max(105, KENAR[t.tip] * T().u * (t.tip === 'para' ? .75 : .6));
  s.el.addEventListener('pointerdown', (e) => {
    if (isaretci !== -1 || !e.isPrimary || !s.basladi || s.bitti || mesgul || (e.target as HTMLElement).closest('button')) return; const p = kitapNoktasi(e.clientX, e.clientY), [x, y] = s.sahnede(...p);
    const q = taslar.filter((t) => !t.yer).map((t) => ({ t, d: Math.hypot(x - t.x, y - t.y) / yaricap(t) })).sort((a, b) => a.d - b.d)[0];
    if (!q || q.d > 1.15) { if (Math.abs(x - kisi().x) < 170 && y < KUM && y > KUM - 620) { efekt('gul1', n ? 1.3 : 1); void kisi().zipla(60); } else { efekt('al'); s.cagir(); } return; }
    if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); tutulan = q.t; isaretci = e.pointerId; t0 = performance.now(); kaydi = false; bas = p; fark = [q.t.x - x, q.t.y - y]; q.t.el.style.zIndex = '900'; q.t.el.classList.add('parlak'); efekt('al');
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== isaretci || !tutulan) return; const p = kitapNoktasi(e.clientX, e.clientY); if (!kaydi && Math.hypot(p[0] - bas[0], p[1] - bas[1]) < 14) return;
    if (!kaydi) { kaydi = true; tutulan.don.style.scale = '1.06'; if (n === 0 || tutulan.tip === 'para') void s.anlat('ta-ad-' + (tutulan.tip === 'kare' ? 'kare' : tutulan.tip === 'para' ? 'para' : 'ucgen')); } const [x, y] = s.sahnede(...p); tasi(tutulan, x + fark[0], y + fark[1] - 40);
  });
  const son = (e: PointerEvent): void => {
    if (e.pointerId !== isaretci) return; isaretci = -1; const t = tutulan; tutulan = null; s.sonIs = performance.now(); if (!t) return; t.el.classList.remove('parlak'); t.el.style.zIndex = '320';
    if (e.type !== 'pointerup') { t.don.style.scale = String(T().boy); void sek(t, ...t.ev, 30, 200); } else if (!kaydi) { if (performance.now() - t0 < 700) dondur(t); } else birak(t);
  };
  birakmayiDinle(s.el, son);
  s.cagir = () => { if (!mesgul && !tutulan) s.sirayla(taslar.filter((t) => !t.yer).map((t) => t.don)); };
  kurul();
  return async () => { efekt('su', 1.2); mesgul = false; s.sonra(700, () => s.cagir()); await s.anlat('ta-basla'); if (!n && !taslar.some((t) => t.yer)) await s.anlat('ta-1', true); else if (!n) s.soru = 'ta-1'; };
}
export const tangram: Tanim = { ad: 'Tangram', klasor: 'tangram', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
