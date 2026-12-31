import { efekt } from './ses';
import { belir, firlat, golgeKoy, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Yüzünü Tak: Duru'nun başına bir iş gelir, çocuk gözünü ve ağzını takar. Göz başka, ağız başka şey söylerse yüz
 * gülünç olur ve düşer. Aynı olaya üzülen de kızan da olur: ikisi de kabul edilir. Sonuncuda göz korkar, ağız güler.
 */
type Duygu = 'mutlu' | 'uzgun' | 'kizgin' | 'korku';
const DUYGU: Duygu[] = ['mutlu', 'uzgun', 'kizgin', 'korku'];
const TUR: { olay: string[]; olur: Duygu[]; karisik?: [Duygu, Duygu] }[] = [{ olay: ['dondurma'], olur: ['uzgun', 'kizgin'] }, { olay: ['hediye'], olur: ['mutlu'] }, { olay: ['kule'], olur: ['kizgin', 'uzgun'] }, { olay: ['orumcek'], olur: ['korku', 'mutlu'] }, { olay: ['hediye', 'orumcek'], olur: [], karisik: ['korku', 'mutlu'] }];
/** Duru belden aşağısı ekranın altında kalacak boyda durur; ORTA: yüzün ortası, GOZY ve AGIZY: gözün ve ağzın yeri (çizimin oranında). */
const BO = 1, BX = 1330, YUZ = 300, OX = 640, YER = 1375, ORTA = .495, GOZY = .3, AGIZY = .4815, GEN = .54;
/** Göz çiziminde gözbebeği çizgisinin yüksekliği (kaşlar üstte kalır). */
const GOZ: Record<Duygu, number> = { mutlu: .77, uzgun: .51, kizgin: .545, korku: .635 }, TEK: Record<Duygu, number> = { mutlu: .32, uzgun: .3, kizgin: .3, korku: .29 };
const GY = [594, 792, 990, 1188], GX = 1948, AX = 2248, SIRA: [Duygu[], Duygu[]] = [['kizgin', 'mutlu', 'korku', 'uzgun'], ['uzgun', 'korku', 'mutlu', 'kizgin']];

function kur(s: Sayfa): () => Promise<void> {
  const [bw, bh] = s.olcu('bas'), W = bw * BO, H = bh * BO, kafa = document.createElement('div'); Object.assign(kafa.style, { left: BX - W * ORTA + 'px', top: YUZ + 'px', width: W + 'px', height: H + 'px', zIndex: '50', transformOrigin: '50% 100%' }); s.sahne.append(kafa);
  const b = s.resim('bas', kafa); Object.assign(b.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px' });
  const tak = {} as Record<string, HTMLImageElement>, raf = {} as Record<string, { el: HTMLImageElement; x: number; y: number; w: number; h: number }>;
  const goz: Nokta = [BX, YUZ + H * GOZY], agiz: Nokta = [BX, YUZ + H * AGIZY]; s.koy('pano', 1745, 440, 690 / s.olcu('pano')[0], 38); golgeKoy(s, 2090, 1446, 620, 37);
  for (const d of DUYGU) for (const t of ['goz', 'agiz']) {
    const ad = `${t}-${d}`, [w, h] = s.olcu(ad), en = t === 'goz' ? W * GEN : W * TEK[d], boy = h * en / w, r = tak[ad] = s.resim(ad, kafa);
    Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: en + 'px', height: boy + 'px', left: W * ORTA - en / 2 + 'px', top: (t === 'goz' ? H * GOZY - boy * GOZ[d] : H * AGIZY - boy / 2) + 'px', opacity: '0' });
    const i = SIRA[t === 'goz' ? 0 : 1].indexOf(d), rw = t === 'goz' ? 270 : 215, rh = h * rw / w, x = t === 'goz' ? GX : AX, y = GY[i], el = s.koy(ad, x - rw / 2, y - rh / 2, rw / w, 100); el.classList.add('yerde'); raf[ad] = { el, x, y, w: rw, h: rh };
  }
  const olay: Record<string, HTMLElement> = {}, OH: Record<string, number> = { dondurma: 480, hediye: 580, kule: 380, orumcek: 680 }, yer: Record<string, HTMLImageElement> = { hediye: golgeKoy(s, OX + 10, YER - 34, 470, 39), kule: golgeKoy(s, OX, YER - 30, 690, 39) }; for (const k in yer) yer[k].style.visibility = 'hidden';
  for (const o in OH) { const [w, h] = s.olcu(o), k = OH[o] / h, r = olay[o] = s.koy(o, OX - w * k / 2, o === 'orumcek' ? -80 : YER - OH[o], k, 40); r.style.visibility = 'hidden'; if (o === 'orumcek') r.style.transformOrigin = '50% 0'; }
  let n = 0, mesgul = true, yanlis = 0, g: Duygu | null = null, a: Duygu | null = null;
  const goster = (): void => { for (const d of DUYGU) { tak['goz-' + d].style.opacity = g === d ? '1' : '0'; tak['agiz-' + d].style.opacity = a === d ? '1' : '0'; } };
  const rafta = (ad: string): boolean => ad !== 'goz-' + g && ad !== 'agiz-' + a;
  const rafYaz = (): void => { for (const k in raf) { const v = rafta(k); if (v && raf[k].el.style.visibility === 'hidden') belir(raf[k].el, 240); raf[k].el.style.visibility = v ? 'visible' : 'hidden'; } };
  const ses = (d: Duygu): void => efekt(d === 'mutlu' ? 'gul1' : d === 'uzgun' ? 'miyav' : d === 'kizgin' ? 'tukur' : 'boing', d === 'uzgun' ? .7 : 1);
  /** Olay sahneye düşer. */
  async function gel(): Promise<void> {
    for (const o in olay) { olay[o].style.visibility = 'hidden'; if (yer[o]) yer[o].style.visibility = 'hidden'; } const l = TUR[n].olay;
    for (const o of l) { const r = olay[o]; r.style.visibility = 'visible'; if (o === 'orumcek') { efekt('ip'); r.style.zIndex = l.length > 1 ? '45' : '40'; await s.biter(r.animate([{ transform: 'translateY(-900px)' }, { transform: 'translateY(60px)', offset: .7 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' })); void s.biter(r.animate([{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-7deg' }, { rotate: '0deg' }], { duration: 1100 })); } else { await s.biter(r.animate([{ transform: 'translateY(-1300px) rotate(-14deg)' }, { transform: 'none' }], { duration: 330, easing: 'ease-in' })); if (yer[o]) yer[o].style.visibility = ''; efekt(o === 'kule' ? 'gum' : o === 'hediye' ? 'hop' : 'lap'); await s.biter(r.animate([{ transform: 'scale(1.12,.86)' }, { transform: 'scale(.96,1.05)' }, { transform: 'none' }], { duration: 240 })); } }
  }
  /** Takılan parça yüzden fırlar, rafına döner. */
  async function dus(t: 'goz' | 'agiz'): Promise<void> {
    const d = t === 'goz' ? g : a; if (!d) return; const ad = `${t}-${d}`, q = raf[ad], [hx, hy] = t === 'goz' ? goz : agiz, [w] = s.olcu(ad), k = q.w / w, r = s.koy(ad, hx - q.w / 2, hy - q.h / 2, k, 300); if (t === 'goz') g = null; else a = null; goster(); efekt('boing', t === 'goz' ? 1.2 : 1); await firlat(s, r, q.x - hx, q.y - hy, 520, 330, 360); r.remove(); rafYaz();
  }
  async function bak(): Promise<void> {
    if (!g || !a) return; mesgul = true; const t = TUR[n], tamam = t.karisik ? g === t.karisik[0] && a === t.karisik[1] : g === a && t.olur.includes(g); await s.bekle(260);
    if (tamam) {
      yanlis = 0; const d = t.karisik ? 'saka' : g!; s.tikSahne(BX + 345, YUZ + 170, 150).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1900, fill: 'forwards' }); ses(g!); s.sonra(260, () => efekt('yasasin', 1.1)); const soz = s.anlat('dy-oldu-' + d);
      void s.biter(kafa.animate(g === 'korku' ? [{ transform: 'none' }, { transform: 'translateX(-14px)' }, { transform: 'translateX(14px)' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(12px)' }, { transform: 'none' }] : g === 'mutlu' ? [{ transform: 'none' }, { transform: 'translateY(-60px) rotate(3deg)' }, { transform: 'none' }, { transform: 'translateY(-50px) rotate(-3deg)' }, { transform: 'none' }] : g === 'kizgin' ? [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'scale(1.06) rotate(2deg)' }, { transform: 'scale(1.06) rotate(-2deg)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'rotate(5deg) translateY(16px)' }, { transform: 'rotate(5deg) translateY(16px)' }, { transform: 'none' }], { duration: 900 })); for (const o of t.olay) salla(olay[o], 5, 700); await Promise.all([soz, s.bekle(1250)]); n++;
      if (n === TUR.length) { s.bitti = true; const z = s.anlat('dy-bitti'); efekt('gul2'); await s.biter(olay.orumcek.animate([{ transform: 'none' }, { transform: 'translateY(-120px)' }, { transform: 'translateY(30px)' }, { transform: 'none' }], { duration: 800 })); s.tamamla(); await z; return; }
      for (const o of t.olay) { const r = olay[o]; if (yer[o]) yer[o].style.visibility = 'hidden'; void s.biter(r.animate([{ transform: 'none' }, { transform: 'translateX(-1300px)' }], { duration: 260, easing: 'ease-in' })).then(() => { if (!TUR[n].olay.includes(o)) r.style.visibility = 'hidden'; }); } await s.bekle(250); g = a = null; goster(); rafYaz(); await gel(); mesgul = false; s.cagir(); await s.anlat('dy-' + (n + 1), true); return;
    }
    yanlis++; const ayni = g === a; ses(a!); s.sonra(350, () => efekt('gul2')); void s.biter(kafa.animate([{ transform: 'none' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 900 })); await Promise.all([s.anlat(t.karisik ? 'dy-ters' : ayni ? 'dy-degil' : 'dy-karisik'), s.bekle(1350)]);
    const [hg, ha]: [Duygu[], Duygu[]] = t.karisik ? [[t.karisik[0]], [t.karisik[1]]] : [t.olur, t.olur], gi = hg.includes(g!), ai = ha.includes(a!); await Promise.all([gi ? null : dus('goz'), ai && !(gi && !t.karisik) ? null : dus('agiz')]);
    mesgul = false; s.soru = 'dy-' + (n + 1); s.cagir(); if (yanlis < 2) return; const ad = g ? `agiz-${t.karisik ? t.karisik[1] : g}` : `goz-${t.karisik ? t.karisik[0] : a ?? t.olur[0]}`, q = raf[ad]; q.el.classList.add('ipucu'); s.sonra(2050, () => q.el.classList.remove('ipucu')); if (yanlis >= 3) void s.elGoster(s.ekranda(q.x, q.y), s.ekranda(...(ad.startsWith('goz') ? goz : agiz)));
  }
  async function koy(ad: string, u: Ucan): Promise<void> {
    const [t, d] = ad.split('-') as ['goz' | 'agiz', Duygu]; mesgul = true; await u.git(...(t === 'goz' ? goz : agiz), 1, 120); if ((t === 'goz' ? g : a)) await dus(t); if (t === 'goz') g = d; else a = d; u.kaldir(); goster(); rafYaz(); efekt('lap'); tak[ad].animate([{ scale: '1.2' }, { scale: '.94' }, { scale: '1' }], { duration: 240 }); mesgul = false; if (g && a) await bak(); else { ses(d); s.cagir(); }
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; let en: string | null = null, az = 95; for (const k in raf) { if (!rafta(k)) continue; const q = raf[k], u = Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w / 2), Math.max(0, Math.abs(y - q.y) - q.h / 2)); if (u < az) { az = u; en = k; } } return en; },
    cizim: (k) => ({ ad: k, en: (k.startsWith('goz') ? W * GEN : W * TEK[k.split('-')[1] as Duygu]) * s.oran, kaynak: raf[k].el, kalk: .6 }),
    tut: () => s.sahne.classList.add('tutuyor'), ust: (k) => { if (!k) s.sahne.classList.remove('tutuyor'); },
    birak: (k, x, y, u) => { if (Math.abs(x - BX) < W * .42 && y > YUZ - 40) void koy(k, u); else void u.don(); },
    bos: (_, x, y) => { if (mesgul) return; if (Math.abs(x - BX) < W * .4 && y > YUZ) { if (g && Math.abs(y - goz[1]) < 130) { void dus('goz').then(() => s.cagir()); return; } if (a && Math.abs(y - agiz[1]) < 110) { void dus('agiz').then(() => s.cagir()); return; } efekt('boing', 1.4); salla(kafa, 3); } else if (Math.abs(x - OX) < 300) { const o = olay[TUR[n].olay.at(-1)!]; efekt('hop'); salla(o, 7); } else { efekt('al'); s.cagir(); } },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(Object.keys(raf).filter((k) => rafta(k) && (k.startsWith('goz') ? !g : !a)).map((k) => raf[k].el)); };
  return async () => { const z = s.anlat('dy-basla'); await gel(); mesgul = false; s.cagir(); await z; if (n === 0 && !mesgul && !g && !a && !tutucu.tutulan) await s.anlat('dy-1', true); else if (n === 0) s.soru = 'dy-1'; };
}
export const duygu: Tanim = { ad: 'Yüzünü Tak', klasor: 'duygu', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
