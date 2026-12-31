import goz from '../../assets/ortak/dugme/goz.webp';
import sesAcik from '../../assets/ortak/dugme/ses-acik.webp';
import { efekt } from './ses';
import { belir, firlat, golgeKoy, Kisi, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Pasta Dükkânı: müşterinin istediği pasta alttan üste dizilir. Önce resme bakarak, sonra kapanan resmi akılda tutarak,
 * en son yalnız sözle. Yanlış kat kayar, müşterinin burnuna krema sıçrar. Doğru pastayı müşteri yer, kremadan bıyığı olur.
 */
type Parca = 'cikolata' | 'visne' | 'limon' | 'nane' | 'krema' | 'kiraz' | 'mum' | 'yildiz';
type Kim = 'duru' | 'dede' | 'zipzip';
type Balon = 'pasta' | 'goz' | 'ses';
const ISARET: Record<string, string> = { goz, 'ses-acik': sesAcik };
const TUR: { kim: Kim; pasta: Parca[]; raf: Parca[]; siparis: 'acik' | 'kapanir' | 'sozle' }[] = [
  { kim: 'duru', pasta: ['visne', 'cikolata', 'kiraz'], raf: ['cikolata', 'kiraz', 'visne', 'mum', 'limon'], siparis: 'acik' },
  { kim: 'dede', pasta: ['limon', 'cikolata', 'krema', 'mum'], raf: ['krema', 'nane', 'mum', 'cikolata', 'kiraz', 'limon'], siparis: 'kapanir' },
  { kim: 'zipzip', pasta: ['cikolata', 'visne', 'mum'], raf: ['yildiz', 'limon', 'visne', 'mum', 'nane', 'cikolata'], siparis: 'sozle' },
];
/** En alttaki kattaki genişlik; yukarı çıktıkça katlar küçülür. Süs krema yuvasıyla üst yüzün ortasına oturur. */
const EN: Record<Parca, number> = { cikolata: 330, visne: 330, limon: 330, nane: 330, krema: 330, kiraz: 168, mum: 168, yildiz: 168 }, DARAL = [1, .86, .73, .62];
const SUS: Parca[] = ['kiraz', 'mum', 'yildiz'];
/** Üstüne gelen kat, çizim boyunun ne kadarında durur: katın üst yüzünün ortası. Süs biraz daha geride oturur. */
const yan = (p: Parca): number => (p === 'krema' ? .34 : .62), susYeri = (p: Parca): number => (p === 'krema' ? .5 : .77);
/** i. parçanın pastadaki genişliği. */
const eni = (l: Parca[], i: number): number => (SUS.includes(l[i]) ? EN[l[i]] * (l[i - 1] === 'krema' ? .74 : 1) : EN[l[i]] * DARAL[i]);
/** Fondaki yerler: tezgâhın arka kenarı, tabağın ayağı, camekânın tabanı ve iki ucu, müşterinin durduğu yer. */
const TEZGAH = 852, CX = 1500, AYAK_ALTI = 922, AYAK_EN = 440, RAF_Y = 1232, RAF0 = 965, RAF1 = 2450, MX = 590, MY = 1440;

function kur(s: Sayfa): () => Promise<void> {
  const nokta = (x: number, y: number, z: number, ata: HTMLElement = s.sahne): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); ata.append(e); return e; };
  const boy = (p: Parca, w = EN[p]): number => w * s.olcu(p)[1] / s.olcu(p)[0];
  /** i. parçanın altı, pastanın tabanından ne kadar yukarıda. */
  const alt = (l: Parca[], i: number): number => { let y = 0; for (let k = 0; k < i; k++) y += boy(l[k], eni(l, k)) * (k === i - 1 && SUS.includes(l[i]) ? susYeri(l[k]) : yan(l[k])); return y; };
  const parca = (kap: HTMLElement, l: Parca[], i: number): HTMLImageElement => { const p = l[i], w = eni(l, i), h = boy(p, w), r = s.resim(p, kap); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -alt(l, i) - h + 'px', transformOrigin: '50% 100%' }); return r; };

  // Mino tezgâhın arkasında: kutunun alt kenarı tezgâhın arka kenarıdır.
  const arka = document.createElement('div'); Object.assign(arka.style, { left: '1660px', top: '0', width: '840px', height: TEZGAH + 'px', overflow: 'hidden', zIndex: '4' }); s.sahne.append(arka);
  const mino = new Kisi(s, 'mino', ['bekler', 'sevinir', 'sasar', 'kikir'], 1); mino.el.style.position = 'absolute'; arka.append(mino.el); mino.poz('bekler'); mino.koy(430, TEZGAH + 330, 5);
  const tepki = (d: string, ms: number): void => { mino.yere(d, false); s.sonra(ms, () => { if (mino.simdi === d && !s.bitti) mino.poz('bekler'); }); };
  const kisi = Object.fromEntries((['duru', 'dede', 'zipzip'] as const).map((k) => [k, new Kisi(s, k, ['bekler', 'krema', 'doydu'], 1)])) as Record<Kim, Kisi>;
  const ayakBoy = AYAK_EN * s.olcu('ayak')[1] / s.olcu('ayak')[0]; s.koy('ayak', CX - AYAK_EN / 2, AYAK_ALTI - ayakBoy, AYAK_EN / s.olcu('ayak')[0], 18); golgeKoy(s, CX, AYAK_ALTI - 18, AYAK_EN * .5, 17); for (const k of Object.values(kisi)) k.golgeli(400);
  const PY = AYAK_ALTI - ayakBoy * .7, pasta = nokta(CX, PY, 20); pasta.className = 'yigin';

  // Balon: içinde pasta resmi, resim kapanınca göz, yalnız sözle istenince hoparlör.
  const BE = 540, BX = 792, BY = 276, balon = nokta(BX, BY, 610), BB = BE * s.olcu('balon')[1] / s.olcu('balon')[0]; Object.assign(s.resim('balon', balon).style, { position: 'absolute', maxWidth: 'none', width: BE + 'px', height: BB + 'px' });
  balon.style.transformOrigin = '35px 400px'; balon.style.visibility = 'hidden';
  const ic = nokta(BE * .5, BB * .7, 1, balon); ic.style.transform = 'scale(.68)';
  const isaret = (yol: string): HTMLImageElement => { const r = s.resim('balon', balon); r.src = ISARET[yol]; Object.assign(r.style, { position: 'absolute', width: '210px', left: BE * .5 - 105 + 'px', top: BB * .44 - 105 + 'px', opacity: '0' }); return r; };
  const goz = isaret('goz'), hoparlor = isaret('ses-acik');
  const goster = (b: Balon): void => { ic.style.visibility = b === 'pasta' ? 'inherit' : 'hidden'; goz.style.opacity = b === 'goz' ? '1' : '0'; hoparlor.style.opacity = b === 'ses' ? '1' : '0'; if (b === 'pasta') belir(ic, 260); else belir(b === 'goz' ? goz : hoparlor, 260); };

  s.resim('damla'); // burna sıçrayan krema önceden yüklenir
  let n = 0, konan = 0, yanlis = 0, mesgul = true, kapanis = 0, raf: { p: Parca; el: HTMLImageElement; alt: HTMLImageElement; x: number; kul: boolean }[] = [];
  function rafDiz(): void {
    raf.forEach((q) => { q.el.remove(); q.alt.remove(); }); const l = TUR[n].raf, ara = (RAF1 - RAF0) / l.length;
    raf = l.map((p, i) => { const w = SUS.includes(p) ? EN[p] : 232, h = boy(p) * w / EN[p], x = RAF0 + ara * (i + .5), el = s.koy(p, x - w / 2, RAF_Y - h, w / s.olcu(p)[0], 30); el.classList.add('raf'); el.dataset.p = p; const ge = Math.max(w, Math.min(w * 1.1, ara - 3)), alt = golgeKoy(s, x, RAF_Y - 7, ge, 29, 32 / ge); belir(el, 260, i * 70); belir(alt, 260, i * 70); return { p, el, alt, x, kul: false }; });
  }
  /** Kapanan resim balona dokununca kısa süre yeniden görünür. */
  function bak(ms: number): void { if (TUR[n].siparis !== 'kapanir') return; clearTimeout(kapanis); goster('pasta'); efekt('pof', 1.4); kapanis = s.sonra(ms, () => { if (!s.bitti && TUR[n]?.siparis === 'kapanir') { goster('goz'); efekt('pof', .9); } }); }
  async function gelsin(): Promise<void> {
    const t = TUR[n], k = kisi[t.kim]; konan = 0; yanlis = 0; if (n || !raf.length) rafDiz(); ic.replaceChildren(); t.pasta.forEach((_, i) => parca(ic, t.pasta, i));
    k.poz('bekler'); k.koy(-320, MY, 600); efekt('zil', 1.2); efekt('kos', 1.1);
    const h = k.el.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 230, iterations: Infinity }); await k.git([MX, MY], 900); h.cancel(); k.yere('bekler');
    balon.style.visibility = 'visible'; goster(t.siparis === 'sozle' ? 'ses' : 'pasta'); belir(balon, 320); efekt('hop', 1.3); s.sahne.dataset.tur = String(n + 1); mesgul = false; s.cagir();
    if (t.siparis === 'kapanir') kapanis = s.sonra(5200, () => { if (n === 1 && !s.bitti) { goster('goz'); efekt('pof', .9); void s.anlat('pa-bak'); } });
    await s.anlat('pa-' + (n + 1), true);
  }
  async function dene(i: number, u: Ucan): Promise<void> {
    mesgul = true; const t = TUR[n], { p, el } = raf[i], l = [...t.pasta.slice(0, konan), p]; await u.git(CX, PY - alt(l, konan) - boy(p, eni(l, konan)) / 2, eni(l, konan) / EN[p], 120); u.kaldir(); el.style.visibility = raf[i].alt.style.visibility = 'hidden'; const r = parca(pasta, l, konan);
    if (p !== t.pasta[konan]) { await kaysin(i, r); return; }
    raf[i].kul = true; konan++; yanlis = 0; efekt('lap', 1 + konan * .08); s.sonra(90, () => efekt('in', 1 + konan * .1));
    r.animate([{ transform: 'translateY(-40px) scale(.96,1.06)' }, { transform: 'scale(1.1,.8)', offset: .4 }, { transform: 'scale(.97,1.05)', offset: .7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    [...pasta.children].slice(0, -1).forEach((q) => (q as HTMLElement).animate([{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: .35 }, { transform: 'none' }], { duration: 380 }));
    if (konan < t.pasta.length) { tepki('sevinir', 700); mesgul = false; s.cagir(); return; }
    await yesin();
  }
  async function kaysin(i: number, r: HTMLImageElement): Promise<void> {
    yanlis++; const t = TUR[n], k = kisi[t.kim], [kw, kh] = s.olcu('damla'); tepki('sasar', 1700); efekt('kayma');
    s.sonra(330, () => { // krema damlası müşterinin burnuna uçar
      const d = s.koy('damla', CX - 330, 640, 120 / kw, 700); d.style.height = 120 * kh / kw + 'px';
      void firlat(s, d, MX + 20 - (CX - 270), MY - 560 - 670, 430, 190, -300).then(() => { d.remove(); efekt('lap', 1.3); k.yere('krema', false); salla(k.el, 4, 520); s.sonra(260, () => efekt('gul2')); });
    });
    await s.biter(r.animate([{ transform: 'none' }, { transform: 'translate(-34px,-6px) rotate(-6deg)', offset: .25 }, { transform: 'translate(-150px,18px) rotate(-20deg)', offset: .5 }, { transform: 'translate(-520px,560px) rotate(-150deg)' }], { duration: 760, easing: 'ease-in', fill: 'forwards' })); r.remove(); efekt('pof', .8);
    raf[i].el.style.visibility = raf[i].alt.style.visibility = 'visible'; belir(raf[i].el, 260); const soz = s.anlat('pa-kaydi'), [tur, kac] = [n, konan]; await Promise.all([Promise.race([soz, s.bekle(2200)]), s.bekle(1300)]); k.poz('bekler'); mesgul = false; s.cagir(); ipucu(); if (t.siparis === 'sozle') { await soz; if (!s.bitti && !mesgul && n === tur && konan === kac) await s.anlat('pa-3', true); }
  }
  function ipucu(): void {
    const t = TUR[n], q = raf.find((e) => !e.kul && e.p === t.pasta[konan]); if (!q) return;
    if (t.siparis === 'kapanir') bak(3200);
    if (t.siparis !== 'sozle') void ic.children[konan]?.animate([{ scale: '1' }, { scale: '1.14' }, { scale: '1' }, { scale: '1.14' }, { scale: '1' }], { duration: 1100, delay: 250 }); // sıradaki kat balonda kımıldar
    if (yanlis >= 2) { q.el.classList.add('ipucu'); s.sonra(2050, () => q.el.classList.remove('ipucu')); }
    if (yanlis >= 3) void s.elGoster(s.ekranda(q.x, RAF_Y - 70), s.ekranda(CX, PY - 200));
  }
  async function yesin(): Promise<void> {
    mesgul = true; s.sahne.dataset.tur = ''; clearTimeout(kapanis); const t = TUR[n], k = kisi[t.kim]; tepki('sevinir', 2200); const tik = s.tikSahne(CX + 290, PY - 330, 160); efekt('yasasin', 1.1);
    void s.biter(balon.animate([{ scale: '1' }, { scale: '0' }], { duration: 220, easing: 'ease-in' })).then(() => { balon.style.visibility = 'hidden'; }); void mino.zipla(60, 'sevinir'); await s.bekle(520);
    const l = [...pasta.children] as HTMLElement[]; for (let i = l.length - 1; i >= 0; i--) {
      const dy = MY - 530 - (PY - alt(t.pasta, i)); await s.biter(l[i].animate([{ transform: 'none' }, { transform: `translate(${(MX + 50 - CX) * .5}px,${dy - 170}px) scale(.8)`, offset: .5 }, { transform: `translate(${MX + 50 - CX}px,${dy}px) scale(.22)` }], { duration: 300, easing: 'ease-in', fill: 'forwards' })); l[i].remove();
      efekt('ham', 1 + (l.length - i) * .07); void k.el.animate([{ scale: '1' }, { scale: '1.07 .94' }, { scale: '1' }], { duration: 200 });
    }
    k.yere('doydu'); efekt('gegir', t.kim === 'dede' ? .8 : 1.1); s.sonra(420, () => efekt('gul1', t.kim === 'dede' ? .8 : 1.1)); n++; const soz = s.anlat('pa-oldu' + n);
    if (n === TUR.length) { await Promise.all([Promise.race([soz, s.bekle(2600)]), s.bekle(1300)]); await son(); return; }
    await Promise.all([soz, s.bekle(1300)]); tik.remove(); efekt('kos', 1.15); void k.git([-340, MY], 620).then(() => k.gizle()); await s.bekle(320); await gelsin();
  }
  async function son(): Promise<void> {
    s.bitti = true; raf.forEach((q) => { q.el.style.visibility = q.alt.style.visibility = 'hidden'; }); const soz = s.anlat('pa-bitti'); mino.yere('kikir', false); efekt('yasasin');
    ([['duru', 1000], ['dede', 1400]] as const).forEach(([a, x], i) => { const k = kisi[a]; k.poz('doydu'); k.koy(x, 2400, 640 + i); s.sonra(i * 170, () => { efekt('hop', 1 + i * .15); void k.git([x, 1462 - i * 6], 520).then(() => k.zipla(50)); }); }); s.sonra(420, () => void kisi.zipzip.zipla(80)); s.sonra(600, () => efekt('gul1'));
    await s.bekle(1400); s.tamamla(); await soz;
  }
  const balonda = (x: number, y: number): boolean => balon.style.visibility === 'visible' && x > BX && x < BX + BE && y < BY + BB;
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul || y < 1000) return null; const l = raf.map((q, i): [number, number] => [q.kul ? 1e9 : Math.abs(x - q.x), i]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 150 ? String(l[1]) : null; },
    cizim: (i) => ({ ad: raf[+i].p, en: EN[raf[+i].p] * s.oran, kaynak: raf[+i].el, kalk: .6 }),
    tut: (i) => { if (TUR[n].siparis === 'sozle') void s.anlat('pa-ad-' + raf[+i].p); },
    ust: () => {},
    birak: (i, x, y, u) => { if (mesgul || Math.abs(x - CX) > 440 || y > 1070) void u.don(); else void dene(+i, u); },
    bos: (_, x, y) => {
      if (mesgul) return; const t = TUR[n], k = kisi[t.kim];
      if (balonda(x, y) || (Math.abs(x - MX) < 230 && y > 560)) { salla(k.el, 3); if (t.siparis === 'kapanir') bak(2800); else if (t.siparis === 'sozle') { salla(hoparlor, 8); void s.anlat('pa-3', true); } else { efekt('al'); belir(ic, 240); } } else if (x > 1800 && y < TEZGAH) { efekt('gul1', 1.3); tepki('kikir', 900); } else { efekt('al'); s.cagir(); }
    },
  });
  s.tekrarDinle = () => { if (!mesgul && TUR[n]?.siparis === 'kapanir') bak(3200); return false; };
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla([...raf.filter((q) => !q.kul).map((q) => q.el), ...(TUR[n].siparis === 'acik' ? [] : [goz.style.opacity === '1' ? goz : hoparlor])]); };
  return async () => { s.acilis = 'sozlu'; rafDiz(); mino.yere('sevinir', false); efekt('zil'); const soz = s.anlat('pa-basla'); s.sonra(900, () => mino.poz('bekler')); await Promise.race([soz, s.bekle(1500)]); await soz; s.acilis = 'yok'; await gelsin(); };
}
export const pasta: Tanim = { ad: 'Pasta Dükkânı', klasor: 'pasta', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
