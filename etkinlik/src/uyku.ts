import './uyku.css';
import { efekt, konusuyor } from './ses';
import { belir, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Dede Uyurken (2 yaş, Başlangıç): Dede koltukta horlar, çocuk yüzüne çıkartma yapıştırır. Yapıştığı yerin adını duyar, her yer başka davranır.
 * Beşinci çıkartmada Dede hapşırıp uyanır; Umut ayna tutar, çıkartmanın biri Umut'un burnuna geçer. Yanlış yer yoktur.
 */
type Yer = 'burun' | 'biyik' | 'yanak' | 'alin' | 'kulak' | 'goz' | 'cene' | 'yelek';
const CIK = ['ordek', 'kelebek', 'araba', 'yildiz', 'balik', 'cicek'] as const; type Cik = (typeof CIK)[number];
/** Dede'nin gövdesinin alt ortası ve yüzündeki yerler (alt ortaya göre). */
/** Gövdenin ekranın altına taşan payı (iki_uyku.py ile aynı). */
const UZUN = 44;
const DX = 1075, DY = 1534, KAGIT: Nokta = [2145, 860], GOZLER = [570, 861, 1152], BOY = 236;
const YUZ: [Yer, number, number, number, number][] = [['burun', 0, -661, 92, 84], ['goz', -160, -753, 104, 88], ['goz', 160, -753, 104, 88], ['yanak', -250, -640, 118, 104], ['yanak', 250, -640, 118, 104], ['biyik', 0, -575, 190, 66], ['cene', 0, -440, 250, 92], ['kulak', -401, -705, 100, 128], ['kulak', 401, -705, 100, 128], ['alin', 0, -1060, 330, 200], ['yelek', 0, -190, 470, 190]];
const bolge = (x: number, y: number): Yer => YUZ.map(([a, bx, by, rx, ry]) => [a, Math.hypot((x - bx) / rx, (y - by) / ry)] as const).reduce((a, b) => (b[1] < a[1] ? b : a))[0];

interface Parca { ad: Cik; el: HTMLImageElement; yer: Yer | null; x: number; y: number; yuva: number }

function kur(s: Sayfa): () => Promise<void> {
  const dede = document.createElement('div'); dede.className = 'uyuyan'; Object.assign(dede.style, { left: DX + 'px', top: DY + 'px' }); s.sahne.append(dede);
  const poz = {} as Record<string, HTMLImageElement>, [dw, dh] = s.olcu('dede-kapali');
  for (const p of ['kapali', 'horlar', 'tekgoz', 'saskin', 'guler', 'hapsu']) { const r = poz[p] = s.resim('dede-' + p, dede); Object.assign(r.style, { left: -dw / 2 + 'px', top: -dh + UZUN + 'px', width: dw + 'px', height: dh + 'px' }); }
  const dur = (p: string): void => { for (const k in poz) poz[k].style.opacity = k === p ? '1' : '.0015'; s.sahne.dataset.dede = p; };
  const kagit = s.resim('kagit', s.sahne), [kw, kh] = s.olcu('kagit'); kagit.className = 'cik-kagit'; Object.assign(kagit.style, { left: KAGIT[0] - kw / 2 + 'px', top: KAGIT[1] - kh / 2 + 'px', width: kw + 'px', height: kh + 'px' });
  const umut = new Kisi(s, 'umut', ['ayna', 'guler'], 1).golgeli(330);

  let hal: 'uyur' | 'bakar' | 'son' = 'uyur', soz = 0; const stok: Cik[] = [...CIK], yuzde: Parca[] = [], yuva: (Parca | null)[] = [null, null, null], duyuldu = new Set<Yer>();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { uyku: hal, yuzde: yuzde.map((p) => p.ad + ':' + p.yer).join(','), kagitta: yuva.map((p) => p?.ad ?? '').join(',') }); };
  const kagida = (p: Parca, i: number): void => { p.yer = null; p.yuva = i; yuva[i] = p; s.sahne.append(p.el); p.el.classList.remove('yapisik'); Object.assign(p.el.style, { left: KAGIT[0] - 150 + 'px', top: GOZLER[i] - 150 + 'px', width: '300px', height: '300px', zIndex: '1610' }); };
  const doldur = (): void => yuva.forEach((v, i) => { const ad = v ? null : stok.shift(); if (!ad) return; const el = s.resim(ad, s.sahne); el.classList.add('cikartma'); el.dataset.cik = ad; kagida({ ad, el, yer: null, x: 0, y: 0, yuva: i }, i); belir(el, 320); });

  // ── horultu: ağız açılır (içeri çeker), kapanır (ıslık çalar); çıkartmalar buna uyar ──
  const oyna = (p: Parca, k: Keyframe[], ms: number): void => { p.el.animate(k, { duration: ms, easing: 'ease-in-out', composite: 'add' }); };
  function nefes(ic: boolean): void {
    if (hal !== 'uyur' || !s.yasiyor) return; dur(ic ? 'horlar' : 'kapali'); if (!konusuyor()) efekt(ic ? 'dede-ic' : 'dede-dis', 1, .55);
    dede.animate([{ transform: 'none' }, { transform: ic ? 'scale(1.012,1.026)' : 'scale(1.004,.992)' }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' });
    for (const p of yuzde) {
      if (p.yer === 'burun') oyna(p, ic ? [{ transform: 'none' }, { transform: 'translateY(-46px) rotate(-14deg) scale(1.1)', offset: .55 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateY(22px) rotate(9deg) scale(.94)', offset: .4 }, { transform: 'none' }], 1150);
      else if (p.yer === 'biyik' && !ic) oyna(p, Array.from({ length: 13 }, (_, i) => ({ transform: i % 12 ? `translateX(${i % 2 ? 9 : -9}px) rotate(${i % 2 ? 5 : -5}deg)` : 'none' })), 900);
      else if (p.yer === 'cene') oyna(p, [{ transform: 'none' }, { transform: `translateY(${ic ? 30 : -8}px)`, offset: .3 }, { transform: `translateY(${ic ? 30 : 0}px)`, offset: .8 }, { transform: 'none' }], 1150);
      else if (p.yer === 'kulak') oyna(p, [{ transform: 'none' }, { transform: `rotate(${ic ? 16 : -16}deg)` }, { transform: 'none' }], 1200);
    }
  }
  let ic = false; s.her(1380, () => { if (s.basladi && hal === 'uyur') nefes(ic = !ic); });

  const kay = async (p: Parca, dx: number, dy: number, ms: number): Promise<void> => { const a = p.el.animate([{ translate: '0 0' }, { translate: `${dx}px ${dy}px` }], { duration: ms, easing: 'cubic-bezier(.5,0,.7,1)' }); p.x += dx; p.y += dy; await s.biter(a); yerles(p); };
  const yerles = (p: Parca): void => { Object.assign(p.el.style, { left: p.x - BOY / 2 + 'px', top: p.y - BOY / 2 + 'px', width: BOY + 'px', height: BOY + 'px' }); };

  /** Gözün üstüne konunca Dede tek gözüyle bize bakar; açılan gözdeki çıkartma yanağa kayar. */
  async function bak(p: Parca): Promise<void> {
    if (hal !== 'uyur') return; hal = 'bakar'; yaz(); dur('kapali'); if (p.x < 0) { await s.bekle(260); await kay(p, -90, 128, 300); p.yer = 'yanak'; }
    dur('tekgoz'); efekt('boing', 1.3, .6); await s.bekle(500); if (!duyuldu.has('goz')) { duyuldu.add('goz'); await bitsin(); await s.anlat('dh-sst'); } else await s.bekle(800); if (hal !== 'bakar') return; dur('kapali'); hal = 'uyur'; yaz();
  }
  const bitsin = async (): Promise<void> => { while (konusuyor()) await s.bekle(50); };
  async function yapis(p: Parca, x: number, y: number): Promise<void> {
    if (p.yer) yuzde.splice(yuzde.indexOf(p), 1); else yuva[p.yuva] = null;
    p.x = Math.max(-430, Math.min(430, x)); p.y = Math.max(-1130, Math.min(-150, y)); p.yer = bolge(p.x, p.y); yuzde.push(p); dede.append(p.el); p.el.classList.add('yapisik'); p.el.style.zIndex = ''; yerles(p); yaz();
    efekt('yapis'); p.el.animate([{ scale: '1.25' }, { scale: '.88', offset: .5 }, { scale: '1' }], { duration: 300, easing: 'ease-out' }); const no = ++soz, son = yuzde.length >= 5, a = p.yer; if (son) { hal = 'son'; yaz(); }
    const ad = s.anlat('dh-' + a);
    if (a === 'alin') s.sonra(420, () => { if (p.yer === 'alin' && p.y < -900) { efekt('kayma', 1.3, .5); void kay(p, 0, Math.min(170, -870 - p.y), 520).then(() => { if (p.yer === 'alin') { efekt('tik', .9); salla(p.el, 6, 300); } }); } });
    else if (a === 'yanak') { dede.animate([{ rotate: '0deg' }, { rotate: p.x < 0 ? '-2.2deg' : '2.2deg' }, { rotate: '0deg' }], { duration: 900, easing: 'ease-in-out' }); efekt('gul-baba', .86, .4); }
    else if (a === 'kulak') salla(p.el, 16, 700);
    if (son) { await ad; void bitir(); return; }
    if (a === 'goz') void bak(p); await s.bekle(500); if (hal === 'son') return; doldur(); yaz(); await ad; if (no === soz && yuzde.length === 3 && !konusuyor()) await s.anlat('dh-daha'); if (no === soz) s.cagir();
  }

  // ── uyanış ──
  async function bitir(): Promise<void> {
    s.bitti = true; dur('kapali'); for (const v of yuva) if (v) void s.biter(v.el.animate([{ translate: '0 0' }, { translate: '900px 0' }], { duration: 420, easing: 'ease-in', fill: 'forwards' })); void s.biter(kagit.animate([{ translate: '0 0' }, { translate: '900px 0' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }));
    efekt('dede-hapsu'); await s.biter(dede.animate([{ transform: 'none' }, { transform: 'scale(1.02,1.03) rotate(1.5deg)', offset: .35 }, { transform: 'scale(1.01,1.02)', offset: .5 }, { transform: 'scale(1.03,1.055) rotate(2deg)' }], { duration: 1050, easing: 'ease-in-out' }));
    dur('hapsu'); dede.animate([{ transform: 'scale(1.08,.9)' }, { transform: 'scale(.98,1.03)', offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    yuzde.forEach((p, i) => p.el.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${p.x * .5}px ${-150 - 30 * i}px`, rotate: `${i % 2 ? 160 : -160}deg`, offset: .45 }, { translate: '0 0', rotate: '0deg' }], { duration: 700, easing: 'ease-out' }));
    await s.bekle(760); dur('saskin'); efekt('boing', .9); await s.anlat('dh-uyandi');
    umut.koy(3100, 1500, 1700); umut.poz('ayna'); efekt('kos', 1.3); void s.anlat('dh-ayna'); for (let i = 1; i <= 5; i++) await umut.git([3100 - 200 * i, 1500], 190, 1440); aynaKur(); await s.bekle(650);
    dur('guler'); efekt('gul-baba', .86); dede.animate([{ transform: 'none' }, { transform: 'scale(1.02,.97)' }, { transform: 'none' }], { duration: 260, iterations: 5 }); await s.bekle(1500); await bitsin();
    // Çıkartmanın biri Dede'den kalkıp Umut'un burnuna konar.
    const p = yuzde.find((q) => q.yer === 'burun') ?? yuzde[yuzde.length - 1], [gx, gy] = UMUT_BURUN, o = 150 / BOY; efekt('sok'); aynam?.remove(); cam?.remove(); umut.poz('guler'); p.el.remove(); s.sahne.append(p.el); p.el.classList.remove('yapisik'); p.el.style.zIndex = '1720';
    const x0 = DX + p.x, y0 = DY + p.y, x1 = umut.x + gx, y1 = umut.y + gy; Object.assign(p.el.style, { left: x1 - BOY / 2 + 'px', top: y1 - BOY / 2 + 'px', scale: String(o) });
    await s.biter(p.el.animate([{ translate: `${x0 - x1}px ${y0 - y1}px`, scale: '1', rotate: '0deg' }, { translate: `${(x0 - x1) / 2}px ${(y0 - y1) / 2 - 260}px`, scale: '1.1', rotate: '200deg', offset: .5 }, { translate: '0 0', scale: String(o), rotate: '360deg' }], { duration: 700, easing: 'ease-in-out' })); efekt('yapis'); efekt('gul-bebek'); const b = s.anlat('dh-umut');
    for (let i = 0; i < 2; i++) { p.el.animate([{ translate: '0 0' }, { translate: '0 -60px' }, { translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.3,0,.6,1)' }); await umut.git([umut.x, umut.y], 380, umut.y - 60); }
    await b; efekt('gul-baba', .86); void s.anlat('dh-bitti'); await s.bekle(700); s.tamamla(); await bitsin();
  }
  /** Aynanın camında Dede'nin o anki yüzü görünür: aynı çizim, aynı çıkartmalar, küçük ve ters. */
  let aynam: HTMLElement | null = null, cam: HTMLElement | null = null;
  function aynaKur(): void {
    const [ax, ay, r] = AYNA, m = document.createElement('div'); aynam = m; m.className = 'ayna-cam'; Object.assign(m.style, { left: umut.x + ax - r + 'px', top: umut.y + ay - r + 'px', width: 2 * r + 'px', height: 2 * r + 'px' });
    const ic = document.createElement('div'); ic.className = 'uyuyan'; Object.assign(ic.style, { left: r + 'px', top: r + 'px', transform: `scale(${-r / 520},${r / 520}) translateY(760px)` }); m.append(ic); s.sahne.append(m);
    const yuz = s.resim('dede-guler', ic); Object.assign(yuz.style, { left: -dw / 2 + 'px', top: -dh + UZUN + 'px', width: dw + 'px', height: dh + 'px' }); for (const p of yuzde) { const k = p.el.cloneNode() as HTMLImageElement; k.classList.remove('sira', 'yerli', 'tutuldu'); ic.append(k); } belir(m, 260); const [cw, ch] = s.olcu('umut-cam'); cam = s.koy('umut-cam', umut.x - cw / 2, umut.y - ch, 1, 1715);
  }

  s.elYolu = () => { const i = s.bitti || hal !== 'uyur' ? -1 : yuva.findIndex((p) => p); return i < 0 ? null : [[KAGIT[0], GOZLER[i]], [DX, DY - 661]]; };
  s.cagir = () => { if (s.bitti || hal === 'son' || tt.tutulan) return; s.sirayla(yuva.filter((p): p is Parca => !!p).map((p) => p.el)); };
  const bul = (ad: string): Parca => [...yuva, ...yuzde].find((p): p is Parca => p?.ad === ad)!, ustunde = (x: number, y: number): boolean => Math.abs(x - DX) < 620 && y > 240;
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => {
      if (hal === 'son') return null; if (!tt.tutulan) { const p = [...yuzde].reverse().find((q) => Math.hypot(x - DX - q.x, y - DY - q.y) < 112); if (p) return p.ad; }
      const i = Math.abs(x - KAGIT[0]) < 300 ? GOZLER.findIndex((g) => Math.abs(y - g) < 150) : -1; return i < 0 ? null : yuva[i]?.ad ?? null;
    },
    cizim: (ad) => { const p = bul(ad); if (p.yer) efekt('sok'); return { ad, en: 270 * s.oran, kaynak: p.el, kalk: .56 }; },
    tut: () => {},
    ust: () => {},
    birak: (ad, x, y, u: Ucan) => { const p = bul(ad); if (hal === 'son' || !ustunde(x, y)) { void u.don().then(() => s.cagir()); return; } void yapis(p, x - DX, y - DY); u.kaldir(); },
    bos: (_, x, y) => { if (hal !== 'uyur' || !ustunde(x, y)) return; salla(dede, 1.4, 420); efekt('hisir', .8, .5); },
  });

  s.sahne.addEventListener('animationend', (e) => { if (e.animationName === 'cagir-sahne') (e.target as HTMLElement).classList.remove('sira', 'yerli'); });
  dur('kapali'); doldur(); yaz();
  return async () => {
    nefes(ic = true); await s.giris('dh-basla', 'dh-yapistir');
  };
}
/** Umut'un aynası (camın ortası, yarıçapı) ve burnu, ayağına göre. */
const AYNA: [number, number, number] = [-240, -506, 120], UMUT_BURUN: Nokta = [0, -576];
export const uyku: Tanim = { ad: 'Dede Uyurken', klasor: 'uyku', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
