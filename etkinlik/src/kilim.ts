import { efekt } from './ses';
import { belir, firlat, golgeKoy, Kisi, salla, Tutucu, uzaklik, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Babaanne'nin Kilimi: desen hem yana hem aşağıya aynı kuralla gider. Doğru motif ilmeğe oturur, yanlış motif sökülür,
 * yumağı Lokum'un başına dolanır. Son kilimde sütun şekli, satır rengi söyler. Bitince kilim uçar, Babaanne üstünde.
 */
type Motif = 'yildiz-kirmizi' | 'yildiz-mavi' | 'goz-kirmizi' | 'goz-mavi' | 'koc' | 'insan' | 'agac' | 'kus';
const ETIKET: Record<Motif, string> = { 'yildiz-kirmizi': 'Kırmızı yıldız', 'yildiz-mavi': 'Mavi yıldız', 'goz-kirmizi': 'Kırmızı göz', 'goz-mavi': 'Mavi göz', koc: 'Koçboynuzu', insan: 'Eli belinde', agac: 'Ağaç', kus: 'Kuş' };
/** Her motifin kendi tınısı vardır: kural kulaktan da duyulur. */
const TINI: Record<Motif, number> = { 'yildiz-kirmizi': 1, 'goz-mavi': 1.35, 'yildiz-mavi': 1.7, 'goz-kirmizi': .8, koc: 1, insan: 1.3, agac: 1.65, kus: .8 };
const YUMAK: Record<Motif, string> = { 'yildiz-kirmizi': 'yumak-kirmizi', 'goz-kirmizi': 'yumak-kirmizi', 'yildiz-mavi': 'yumak-mavi', 'goz-mavi': 'yumak-mavi', koc: 'yumak-yesil', insan: 'yumak-kirmizi', agac: 'yumak-yesil', kus: 'yumak-mavi' };
const SUT = 4, SAT = 3, C = 195;
const ABC: Motif[] = ['koc', 'insan', 'agac'], SEKIL = ['yildiz', 'goz'], RENK = ['kirmizi', 'mavi', 'kirmizi'];
const TUR: { kural: (r: number, c: number) => Motif; bos: [number, number][]; sec: Motif[] }[] = [
  { kural: (r, c) => ((r + c) % 2 ? 'goz-mavi' : 'yildiz-kirmizi'), bos: [[0, 3], [1, 1], [2, 3]], sec: ['goz-mavi', 'koc', 'yildiz-kirmizi'] },
  { kural: (r, c) => ABC[(r + c) % 3], bos: [[0, 3], [1, 1], [2, 0], [2, 2]], sec: ['insan', 'kus', 'koc', 'agac'] },
  { kural: (r, c) => `${SEKIL[c % 2]}-${RENK[r]}` as Motif, bos: [[0, 1], [1, 2], [1, 3], [2, 0], [2, 3]], sec: ['goz-kirmizi', 'yildiz-mavi', 'goz-mavi', 'yildiz-kirmizi'] },
];
/** Tezgâh: ortası ve ayağı; içindeki kilimin sol üst köşesi. */
const TX = 1360, TALT = 1322, KX = TX - SUT * C / 2, KY = 457, SEHPA = 1343, ZEMIN = 1430;

interface Goz { r: number; c: number; e: HTMLImageElement | null; dogru: Motif; dolu: boolean }

function kur(s: Sayfa): () => Promise<void> {
  const [tw, th] = s.olcu('tezgah'); s.koy('tezgah', TX - tw / 2, TALT - th, 1, 10); for (const k of [-1, 1]) golgeKoy(s, TX + k * (tw / 2 - 85), TALT - 22, 250, 9);
  const [pw, ph] = s.olcu('sehpa'), sehpaUst = SEHPA - 24; Object.assign(golgeKoy(s, TX, sehpaUst + ph, pw * 1.04, 59).style, { height: '56px', top: sehpaUst + ph - 40 + 'px' }); s.koy('sehpa', TX - pw / 2, sehpaUst, 1, 60);
  // Kilim: motifler ve iki ucundaki saçak bir arada durur; tezgâhtan birlikte çıkar.
  const kilimEl = document.createElement('div'); Object.assign(kilimEl.style, { left: KX + 'px', top: KY + 'px', width: SUT * C + 'px', height: SAT * C + 'px', zIndex: '20', transformOrigin: '50% 50%' }); s.sahne.append(kilimEl);
  const [sw, sh] = s.olcu('sacak'), so = SUT * C / sw, sacak = [false, true].map((alt) => { const r = s.resim('sacak', kilimEl); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: '0', width: SUT * C + 'px', height: sh * so + 'px', top: (alt ? SAT * C - 6 : 6 - sh * so) + 'px', scale: alt ? '1 1' : '1 -1', zIndex: '0', visibility: 'hidden' }); return r; });
  const babaanne = new Kisi(s, 'babaanne', ['dur', 'sevinir', 'sasar'], 1), lokum = new Kisi(s, 'lokum', ['bakar', 'alkis', 'dolandi', 'dolandi-mavi', 'dolandi-yesil'], 1); babaanne.golgeli(430, 30); lokum.golgeli(370);
  babaanne.poz('dur'); babaanne.koy(2175, ZEMIN - 5, 40); lokum.poz('bakar'); lokum.koy(545, ZEMIN + 15, 45);
  const orta = (ad: string, x: number, y: number, z: number): HTMLImageElement => { const [w, h] = s.olcu(ad), r = s.koy(ad, x - w / 2, y - h / 2, 1, z); r.style.visibility = 'hidden'; return r; };
  const yumak = Object.fromEntries(['yumak-kirmizi', 'yumak-mavi', 'yumak-yesil'].map((a) => [a, orta(a, 0, 0, 80)])) as Record<string, HTMLImageElement>, tarak = orta('tarak', 0, 0, 30), rulo = [0, 1].map(() => orta('rulo', TX, 0, 55));
  // Seçenekler sehpanın üstünde durur; bütün motifler baştan yüklenir.
  const tabla = Object.fromEntries((Object.keys(ETIKET) as Motif[]).map((m) => { const [w, h] = s.olcu(m), r = s.koy(m, 0, SEHPA - h * C / w, C / w, 65); r.style.visibility = 'hidden'; r.dataset.ad = m; r.ariaLabel = ETIKET[m]; return [m, r]; })) as Record<Motif, HTMLImageElement>;
  const ucan = document.createElement('div'); Object.assign(ucan.style, { left: TX + 'px', top: '900px', width: '0', height: '0', zIndex: '90', visibility: 'hidden' }); s.sahne.append(ucan);

  let n = 0, mesgul = true, yanlis = 0, gozler: Goz[] = [];
  const tur = (): (typeof TUR)[number] => TUR[n], tx = (i: number): number => TX + (i - (tur().sec.length - 1) / 2) * 228;
  const orta_ = (g: Goz): Nokta => [KX + (g.c + .5) * C, KY + (g.r + .5) * C];
  function dik(g: Goz, m: Motif): HTMLImageElement { const r = s.resim(m, kilimEl); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: g.c * C + 'px', top: g.r * C + 'px', width: C + 'px', height: C + 'px', zIndex: '1' }); g.e = r; return r; }
  function kilimKur(anim: boolean): void {
    gozler.forEach((g) => g.e?.remove()); gozler = []; Object.assign(kilimEl.style, { visibility: 'visible', clipPath: '', opacity: '1' }); kilimEl.getAnimations().forEach((a) => a.cancel());
    for (let r = 0; r < SAT; r++) for (let c = 0; c < SUT; c++) { const bos = tur().bos.some(([a, b]) => a === r && b === c), g: Goz = { r, c, e: null, dogru: tur().kural(r, c), dolu: !bos }; gozler.push(g); if (!bos) { const e = dik(g, g.dogru); if (anim) { belir(e, 260, (r * SUT + c) * 32); } } }
    if (anim) { for (let i = 0; i < 5; i++) s.sonra(i * 100, () => efekt('tik', .8 + i * .12)); }
    for (const m in tabla) tabla[m as Motif].style.visibility = 'hidden';
    tur().sec.forEach((m, i) => { const e = tabla[m]; Object.assign(e.style, { left: tx(i) - C / 2 + 'px', visibility: 'visible' }); if (anim) belir(e, 300, 200 + i * 70); });
  }
  const hopla = (e: HTMLElement | null, h = 26, ms = 280): void => { e?.animate([{ transform: 'none' }, { transform: `translateY(-${h}px) scale(1.06)` }, { transform: 'none' }], { duration: ms }); };
  const gozBul = (x: number, y: number): Goz | null => { let en: Goz | null = null, az = 90; for (const g of gozler) if (!g.dolu) { const u = uzaklik([KX + g.c * C, KY + g.r * C, C, C], x, y) + Math.hypot(x - orta_(g)[0], y - orta_(g)[1]) * .3; if (u < az) { az = u; en = g; } } return en; };
  const komsu = (g: Goz): Goz[] => gozler.filter((q) => q.dolu && (q.r === g.r || q.c === g.c));
  /** Boş gözün ışığı: oraya düşecek motifin yerini, yanındaki ilmekler hoplayarak söyler. */
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; const i = tur().sec.findIndex((_m, j) => Math.abs(x - tx(j)) < 114 && y > SEHPA - C - 60 && y < SEHPA + 100); return i < 0 ? null : tur().sec[i]; },
    cizim: (a) => ({ ad: a, en: C * s.oran * 1.12, kaynak: tabla[a as Motif], kalk: .6 }),
    tut: (a) => { efekt('tik', TINI[a as Motif]); },
    ust: (a, x, y) => { const g = a ? gozBul(x, y) : null; for (const q of gozler) if (q.e) q.e.classList.toggle('parlak', false); if (g) komsu(g).filter((q) => Math.abs(q.r - g.r) + Math.abs(q.c - g.c) === 1).forEach((q) => q.e?.classList.add('parlak')); },
    birak: (a, x, y, u) => { const g = gozBul(x, y); if (!g) void u.don(); else void tak(a as Motif, g, u); },
    bos: (_, x, y) => {
      if (Math.abs(x - lokum.x) < 200 && y > ZEMIN - 540) { efekt('gul2'); void lokum.zipla(50); } else if (Math.abs(x - babaanne.x) < 210 && y > 580) { efekt('al'); salla(babaanne.el, 3); }
      else { const g = gozler.find((q) => q.dolu && uzaklik([KX + q.c * C, KY + q.r * C, C, C], x, y) === 0); if (g) { efekt('tik', TINI[g.dogru]); hopla(g.e); } else { efekt('al'); if (!mesgul) s.cagir(); } }
    },
  });
  async function tak(m: Motif, g: Goz, u: Ucan): Promise<void> {
    mesgul = true; const e = dik(g, m); e.style.visibility = 'hidden'; await u.git(...orta_(g), 1, 120); u.kaldir(); tabla[m].classList.remove('tutuldu'); e.style.visibility = '';
    if (m !== g.dogru) { await sok(m, g, e); return; }
    g.dolu = true; yanlis = 0; efekt('in', 1.1); belir(e, 260); void lokum.zipla(30);
    // İki yöndeki eşleri aynı tınıyla selam verir.
    komsu(g).filter((q) => q.dogru === m && q !== g).forEach((q, i) => s.sonra(120 + i * 130, () => { efekt('tik', TINI[m]); hopla(q.e); }));
    if (gozler.every((q) => q.dolu)) await bitti(); else { await s.bekle(260); mesgul = false; s.cagir(); }
  }
  /** Yanlış motif sökülür: yumağı seker, Lokum'un başına dolanır. */
  async function sok(m: Motif, g: Goz, e: HTMLImageElement): Promise<void> {
    yanlis++; efekt('boing'); await s.biter(salla(e, 14, 380)); const y = yumak[YUMAK[m]], [w, h] = s.olcu(YUMAK[m]), [x, yy] = orta_(g); efekt('ip', .8);
    void s.biter(e.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.1,.2)', opacity: 1, offset: .7 }, { transform: 'scale(1.2,0)', opacity: 0 }], { duration: 320, fill: 'forwards' })).then(() => e.remove()); g.e = null;
    y.getAnimations().forEach((a) => a.cancel()); Object.assign(y.style, { left: x - w / 2 + 'px', top: yy - h / 2 + 'px', visibility: 'visible' }); belir(y, 200);
    await firlat(s, y, lokum.x - x, ZEMIN - 520 - yy, 620, 210, -760, .9); y.style.visibility = 'hidden'; efekt('pof'); lokum.yere(YUMAK[m] === 'yumak-kirmizi' ? 'dolandi' : YUMAK[m].replace('yumak', 'dolandi')); babaanne.poz('sasar'); s.sonra(260, () => efekt('gul2')); void s.biter(lokum.el.animate([0, 7, -7, 6, -5, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 900 }));
    await Promise.all([s.anlat('kl-sok' + (yanlis % 2 + 1)), s.bekle(1150)]); lokum.yere('bakar', false); babaanne.poz('dur'); mesgul = false; s.soru = 'kl-' + (n + 1); s.cagir();
    if (yanlis >= 2) { await kuraliGoster(g); if (yanlis >= 3 && !mesgul && !tutucu.tutulan && !g.dolu) { const i = tur().sec.indexOf(g.dogru); void s.elGoster(s.ekranda(tx(i), SEHPA - C / 2), s.ekranda(...orta_(g))); } }
  }
  /** Önce satır, sonra sütun baştan sona ses verir; boş göze gelince motifin sehpadaki eşi hoplar. */
  async function kuraliGoster(g: Goz): Promise<void> {
    for (const l of [gozler.filter((q) => q.r === g.r), gozler.filter((q) => q.c === g.c)]) { for (const q of l) { if (mesgul || tutucu.tutulan || g.dolu) return; if (q.dolu) { efekt('tik', TINI[q.dogru]); hopla(q.e, 34); } else if (q === g) { efekt('al', TINI[q.dogru]); hopla(tabla[q.dogru], 40, 340); } await s.bekle(230); } await s.bekle(160); }
  }
  async function bitti(): Promise<void> {
    const son = n === TUR.length - 1, soz = s.anlat('kl-oldu' + (n + 1)); babaanne.yere('sevinir', false); lokum.yere('alkis', false); if (son) s.bitti = true;
    // Kirkit sıraları sıkıştırır.
    const [kw, kh] = s.olcu('tarak'); tarak.style.visibility = 'visible';
    for (let r = 0; r < SAT; r++) { Object.assign(tarak.style, { left: KX - 40 + 'px', top: KY + (r + 1) * C - kh * .9 + 'px' }); efekt('gum', 1.5 + r * .15); gozler.filter((g) => g.r === r).forEach((g) => s.sonra(g.c * 55, () => hopla(g.e, 18, 220))); await s.biter(tarak.animate([{ transform: 'translateY(-50px)' }, { transform: `translate(${(SUT * C - kw + 80) * .5}px,10px)`, offset: .5 }, { transform: `translate(${SUT * C - kw + 80}px,-50px)` }], { duration: 430 })); }
    tarak.style.visibility = 'hidden'; efekt('yasasin'); void babaanne.zipla(50); void lokum.zipla(70); s.tikSahne(TX, KY + SAT * C / 2, 230).animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 1200, fill: 'forwards' });
    gozler.forEach((g) => s.sonra((g.r + g.c) * 60, () => hopla(g.e, 30, 300))); await Promise.all([soz, s.bekle(900)]);
    if (son) { await uc(); return; }
    // Biten kilim tezgâhtan sıçrar, havada sarılır; rulosu önde, yerde birikir.
    const [rw, rh] = s.olcu('rulo'), hx = n ? 1985 : 735, hy = 1506; efekt('hop'); for (const q of sacak) q.style.visibility = 'visible';
    await s.biter(kilimEl.animate([{ transform: 'none' }, { transform: 'translateY(-46px) scale(1.04)', offset: .35 }, { transform: 'translateY(60px) scale(.62,.4) rotate(-8deg)' }], { duration: 460, easing: 'ease-in' }));
    kilimEl.style.visibility = 'hidden'; for (const q of sacak) q.style.visibility = 'hidden'; const r = rulo[n]; Object.assign(r.style, { left: hx - rw * .36 + 'px', top: hy - rh * .72 + 'px', width: rw * .72 + 'px', height: rh * .72 + 'px', visibility: 'visible' }); efekt('sayfa', .8);
    await s.biter(r.animate([{ transform: `translate(${TX - hx}px,${KY + SAT * C / 2 + 60 - hy}px) scale(1.3) rotate(${n ? 0 : 20}deg)` }, { transform: `translate(${(TX - hx) * .5}px,-820px) scale(1.15) rotate(${n ? 190 : -170}deg)`, offset: .45 }, { transform: `rotate(${n ? 360 : -360}deg)` }], { duration: 640, easing: 'ease-in' }));
    efekt('gum', 1.2); salla(r, 5, 300); Object.assign(golgeKoy(s, hx, hy, rw * .72, 54).style, { height: '50px', top: hy - 38 + 'px' });
    n++; yanlis = 0; babaanne.yere('dur', false); lokum.yere('bakar', false); kilimKur(true); await s.bekle(500); mesgul = false; s.cagir(); await s.anlat('kl-' + (n + 1), true);
  }
  /** Son kilim yatar, havalanır; Babaanne ile Lokum üstüne biner. */
  async function uc(): Promise<void> {
    for (const m in tabla) tabla[m as Motif].style.visibility = 'hidden'; efekt('ruzgar'); for (const q of sacak) q.style.visibility = 'visible'; const binis = ucus(); await s.biter(kilimEl.animate([{ transform: 'none' }, { transform: 'translateY(-40px) rotate(-3deg)', offset: .3 }, { transform: 'translateY(250px) perspective(2200px) rotateX(64deg) scale(.95)' }], { duration: 620, easing: 'ease-in-out', fill: 'forwards' }));
    ucan.append(kilimEl); Object.assign(kilimEl.style, { position: 'absolute', left: -SUT * C / 2 + 'px', top: -SAT * C / 2 + 'px' }); kilimEl.getAnimations().forEach((a) => a.cancel()); kilimEl.style.transform = 'perspective(2200px) rotateX(64deg) scale(.95)'; ucan.style.visibility = 'visible'; ucan.style.top = KY + SAT * C / 2 + 250 + 'px';
    babaanne.gizle(); lokum.gizle(); binis.forEach((r) => { r.style.visibility = 'visible'; belir(r, 300); }); efekt('hop'); s.sonra(200, () => efekt('gul2')); await s.bekle(420);
    const soz = s.anlat('kl-bitti'), D = s.gor.x1 - s.gor.x0; efekt('ruzgar'); s.sonra(900, () => efekt('gul1'));
    await s.biter(ucan.animate([[0, 0, 0], [D * .2, -200, -8], [D * .75, -330, -10]].map(([x, y, a]) => ({ transform: `translate(${x}px,${y}px) rotate(${a}deg)` })), { duration: 1000, easing: 'ease-in', fill: 'forwards' }));
    efekt('ruzgar', 1.2); await s.biter(ucan.animate([[-D * .8, -420, 9], [-D * .15, -230, 5], [0, -140, 0]].map(([x, y, a]) => ({ transform: `translate(${x}px,${y}px) rotate(${a}deg)` })), { duration: 1300, easing: 'ease-out', fill: 'forwards' }));
    void s.biter(ucan.animate([[0, -140, 0], [24, -180, 2.5], [0, -140, 0], [-24, -175, -2.5], [0, -140, 0]].map(([x, y, a]) => ({ transform: `translate(${x}px,${y}px) rotate(${a}deg)` })), { duration: 2600, iterations: Infinity, easing: 'ease-in-out' })); efekt('yasasin'); s.tamamla(); await soz;
  }
  const binenler = (['lokum-ucar', 'babaanne-ucar'] as const).map((ad) => { const [w, h] = s.olcu(ad), r = s.resim(ad, ucan); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: (ad === 'lokum-ucar' ? 200 : -170) - w / 2 + 'px', top: 40 - h + 'px', width: w + 'px', height: h + 'px', zIndex: '25', visibility: 'hidden', transformOrigin: '50% 100%' }); return r; });
  const ucus = (): HTMLImageElement[] => binenler;
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(tur().sec.map((m) => tabla[m])); };
  if (import.meta.env.DEV) (window as unknown as { __kilim: unknown }).__kilim = () => { const g = gozler.find((q) => !q.dolu); return { n, mesgul, kalan: gozler.filter((q) => !q.dolu).length, g: g ? { yer: orta_(g), al: [tx(tur().sec.indexOf(g.dogru)), SEHPA - C / 2], ters: [tx(tur().sec.findIndex((m) => m !== g.dogru)), SEHPA - C / 2] } : null }; };
  kilimKur(false);
  return async () => { kilimKur(true); await s.bekle(500); mesgul = false; s.cagir(); await s.anlat('kl-basla'); if (n === 0 && !gozler.some((g) => tur().bos.some(([r, c]) => r === g.r && c === g.c) && g.dolu)) await s.anlat('kl-1', true); else if (n === 0) s.soru = 'kl-1'; };
}
export const kilim: Tanim = { ad: 'Babaanne\'nin Kilimi', klasor: 'kilim', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .95, kur };
