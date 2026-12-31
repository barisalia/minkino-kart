import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, golgeKoy, kareler, kitapNoktasi, Kisi, type Sayfa, type Tanim } from './sahne';

/**
 * Ses Kutusu (3 yaş): üç kutuda üç ses saklı. Kutuya dokununca ses çıkar (istediği kadar), kutu birine götürülünce ses ona geçer.
 * Sahibi bulursa sesi geri gelir; başkası alırsa o sesin işini yapar (Baba öter, araba horlar), sonra kendi sesi incecik çıkar, kutu yerine döner.
 * Sesi kapalıyken de oynanır: her ses kutuyu kendi gibi kıpırdatır, kutudan kendi işareti (tüy, uyku balonu, tepe lambası) çıkar.
 */
type Ses = 'horul' | 'horoz' | 'siren';
type Kim = 'baba' | 'horoz' | 'kino';
const SAHIP: Record<Ses, Kim> = { horul: 'baba', horoz: 'horoz', siren: 'kino' }, KENDI: Record<Kim, Ses> = { baba: 'horul', horoz: 'horoz', kino: 'siren' };
const ISARET: Record<Ses, string> = { horul: 'balon', horoz: 'tuy', siren: 'lamba' };
/** Yeri (ayak), sakin duruşu, her sesteki duruşu, sesin girdiği yer. */
const KISI: Record<Kim, { x: number; y: number; sakin: string; ses: Record<Ses, string>; bas: [number, number]; golge: [number, number]; olc: number | Record<string, number> }> = {
  baba: { x: 690, y: 1040, sakin: 'uyur', ses: { horul: 'horlar', horoz: 'horoz', siren: 'ziplar' }, bas: [600, 515], golge: [540, -6], olc: 1 },
  horoz: { x: 1330, y: 1026, sakin: 'gunes/horoz-durur', ses: { horul: 'gunes/horoz-uyur', horoz: 'gunes/horoz-oter', siren: 'ses/horoz-siren' }, bas: [1260, 598], golge: [300, -62], olc: { 'gunes/horoz-durur': .8, 'gunes/horoz-uyur': .8, 'gunes/horoz-oter': .8, 'ses/horoz-siren': 1 } },
  kino: { x: 1925, y: 1040, sakin: 'dur', ses: { horul: 'uyur', horoz: 'horoz', siren: 'siren' }, bas: [1900, 595], golge: [540, -6], olc: 1 },
};
const KIMLER = Object.keys(KISI) as Kim[], YER = [690, 1330, 1970], TABAN = 1434;

function kur(s: Sayfa): () => Promise<void> {
  interface Kutu { ses: Ses; x: number; el: HTMLElement; ic: HTMLElement; kapali: HTMLImageElement; acik: HTMLImageElement; im: HTMLImageElement; golge: HTMLImageElement; mesgul: boolean; bos: boolean; tik?: HTMLElement; har: number; dx: number; dy: number }
  const kisi = {} as Record<Kim, Kisi>, tur: Record<Kim, number> = { baba: 0, horoz: 0, kino: 0 }, misafir: Record<Kim, Kutu | null> = { baba: null, horoz: null, kino: null }, buldu = new Set<Kim>();
  let serbest = false, sonda = false, karisik = 0, dinledi = false, tasidi = false, secili: Kutu | null = null, isBekle = false;
  let tut: { k: Kutu; id: number; x: number; y: number; bx: number; by: number; yol: number; t0: number } | null = null;
  for (const a of KIMLER) { const q = KISI[a], c = new Kisi(s, a === 'horoz' ? '' : a, [q.sakin, ...Object.values(q.ses)], q.olc).golgeli(q.golge[0], q.golge[1], 0, .17); c.el.dataset.kim = a; c.poz(q.sakin); c.koy(q.x, q.y); kisi[a] = c; }
  // Hiçbir kutu kendi sahibinin tam önünde durmaz.
  const dizi: Ses[] = Math.random() < .5 ? ['siren', 'horul', 'horoz'] : ['horoz', 'siren', 'horul'];
  const kutular = dizi.map((ses, i): Kutu => {
    const golge = golgeKoy(s, YER[i], TABAN - 6, 306, 1200, .14), el = document.createElement('div'), ic = document.createElement('div'); el.className = 'dunya'; el.dataset.ses = ses; el.dataset.hal = 'kapali'; ic.className = 'dunya'; el.append(ic); s.sahne.append(el);
    Object.assign(el.style, { left: YER[i] + 'px', top: TABAN + 'px', width: '0', height: '0', zIndex: '1300' }); Object.assign(ic.style, { left: '0', top: '0', width: '0', height: '0', transformOrigin: '0 0' });
    const r = 'abc'[i], [kapali, acik] = [`kutu-${r}`, `kutu-acik-${r}`].map((a) => { const m = s.resim(a, ic), [w, h] = s.olcu(a).map((v) => v * .9); Object.assign(m.style, { left: -w / 2 + 'px', top: 3.6 - h + 'px', width: w + 'px', height: h + 'px' }); return m; }); acik.style.opacity = '0';
    const [w, h] = s.olcu(ISARET[ses]), im = s.koy(ISARET[ses], -w / 2, -h / 2, 1, 2600); im.style.opacity = '0'; im.style.pointerEvents = 'none';
    return { ses, x: YER[i], el, ic, kapali, acik, im, golge, mesgul: false, bos: false, har: 0, dx: 0, dy: 0 };
  });
  const yer = (k: Kutu, dx: number, dy: number): void => { k.dx = dx; k.dy = dy; k.el.style.transform = `translate(${dx}px,${dy}px)`; const u = Math.hypot(dx, dy); k.golge.style.opacity = String(Math.max(0, .2 - u / 900)); k.el.style.zIndex = u > 2 ? '2000' : '1300'; };
  /** Kutu kendi gider; parmak yeniden tutarsa bırakır. */
  async function git(k: Kutu, dx: number, dy: number, ms: number): Promise<boolean> { const n = ++k.har, x0 = k.dx, y0 = k.dy; await kareler(s, ms, (t) => { if (k.har !== n) return; const e = 1 - (1 - t) ** 2; yer(k, x0 + (dx - x0) * e, y0 + (dy - y0) * e); }); return k.har === n; }
  const kapak = (k: Kutu, acik: boolean): void => { k.acik.style.opacity = acik ? '1' : '0'; k.kapali.style.opacity = acik ? '0' : '1'; k.el.dataset.hal = acik ? 'acik' : k.bos ? 'bos' : 'kapali'; };

  /** Sesin kıpırtısı: horoz hoplar, horultu şişip iner, siren titrer. */
  const kipir = (ses: Ses, g = 1): [Keyframe[], KeyframeAnimationOptions] => ses === 'horoz' ? [[{ transform: 'none' }, { transform: `scale(${1 + .07 * g},${1 - .1 * g})`, offset: .12 }, { transform: `translateY(${-70 * g}px) scale(.96,1.05)`, offset: .32 }, { transform: 'none', offset: .5 }, { transform: `translateY(${-44 * g}px)`, offset: .68 }, { transform: 'none', offset: .84 }, { transform: 'none' }], { duration: 1050, easing: 'ease-in-out' }]
    : ses === 'horul' ? [[{ transform: 'none' }, { transform: `scale(${1 + .14 * g},${1 + .1 * g})`, offset: .5 }, { transform: `scale(${1 - .04 * g},${1 - .05 * g})`, offset: .85 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }]
      : [Array.from({ length: 17 }, (_, i) => ({ transform: i % 16 ? `rotate(${(i % 2 ? 4.5 : -4.5) * g}deg)` : 'none' })), { duration: 1150 }];
  const kipirda = (e: HTMLElement, ses: Ses, g = 1): Animation => { const [a, o] = kipir(ses, g); return e.animate(a, o); };
  /** Kutudan işaret çıkar: tüy salınır, balon şişer, lamba yanıp söner. */
  function isaret(k: Kutu, ms: number): void {
    const x = k.x + k.dx, y = TABAN + k.dy - 235, t = (dy: number, c = '') => `translate(${x}px,${y + dy}px) ${c}`, ust = -118;
    const orta: Keyframe[] = k.ses === 'horoz' ? [0, 24, -24, 24, -24, 0].map((r) => ({ transform: t(ust, `rotate(${r}deg) scale(.72)`), opacity: 1 })) : k.ses === 'horul' ? [.5, .86, .5, .86].map((c) => ({ transform: t(ust, `scale(${c})`), opacity: 1 })) : Array.from({ length: 9 }, (_, i) => ({ transform: t(ust, `scale(${i % 2 ? .84 : .68})`), opacity: 1 }));
    k.im.getAnimations().forEach((a) => a.cancel()); k.im.animate([{ transform: t(90, 'scale(.2)'), opacity: 1 }, ...orta, { transform: t(90, 'scale(.2)'), opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
  }
  /** Kutu açılır, sesini çalar, kapanır. */
  async function dinle(k: Kutu): Promise<void> {
    const n = ++k.har, ilk = !dinledi; dinledi = true; kapak(k, true); efekt('kapiac', 1.4); efekt(k.ses); isaret(k, 1450); k.ic.getAnimations().forEach((a) => a.cancel()); kipirda(k.ic, k.ses);
    await s.bekle(1450); if (k.har !== n || k.mesgul) return; kapak(k, false);
    if (s.bitti || tut || secili !== k) return; s.sirayla(KIMLER.map((a) => kisi[a].poz(kisi[a].simdi)));
    if (ilk && !tasidi) { const o = KISI[SAHIP[k.ses]]; void s.elGoster(s.ekranda(k.x, TABAN - 150), s.ekranda(o.x, o.y - 260)); } if (!serbest) await s.anlat('sz-kim', ilk);
  }
  const birakSec = (): void => { if (secili) { const k = secili; secili = null; k.kapali.classList.remove('parlak'); } };
  function sec(k: Kutu): void { birakSec(); secili = k; k.kapali.classList.add('parlak'); }

  /** Sesi alan kişinin hareketi. */
  function oyna(a: Kim, ses: Ses): void {
    const c = kisi[a], e = c.el; e.getAnimations().forEach((n) => n.cancel()); c.poz(KISI[a].ses[ses]); belirt(a);
    if (ses === 'siren' && a !== 'baba') { const y = a === 'horoz' ? 80 : 60; e.animate([0, -y, y * .8, -y * .7, y * .5, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? -26 : 0}px)` })), { duration: 1500, easing: 'ease-in-out' }); }
    else if (ses === 'siren') e.animate([{ transform: 'none' }, { transform: 'translateY(-54px)' }, { transform: 'none' }, { transform: 'translateY(-34px)' }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
    else if (ses === 'horoz') e.animate([{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: .15 }, { transform: 'scale(.97,1.08) translateY(-16px)', offset: .4 }, { transform: 'scale(.97,1.08) translateY(-16px)', offset: .75 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' });
    else e.animate([{ transform: 'none' }, { transform: 'scale(1.05,1.06)' }, { transform: 'scale(.98,.96)' }, { transform: 'scale(1.05,1.06)' }, { transform: 'none' }], { duration: 2600, easing: 'ease-in-out' });
  }
  const belirt = (a: Kim): void => { kisi[a].el.querySelectorAll<HTMLElement>('img:not(.yer-golge)').forEach((r) => { if (r.style.opacity === '1') r.animate([{ scale: '1.06 .92' }, { scale: '.97 1.05' }, { scale: '1' }], { duration: 260 }); }); };
  /** Sesten sonraki hâli: sesini bulduysa onunla kalır, bulmadıysa sakin durur. */
  const dinlen = (a: Kim): void => { const q = KISI[a]; kisi[a].poz(buldu.has(a) && !serbest && a !== 'horoz' ? q.ses[KENDI[a]] : q.sakin); };
  /** İşaret iki nokta arasında uçar. */
  const uc = (k: Kutu, x0: number, y0: number, x1: number, y1: number, b0: number, b1: number, ms: number): Promise<void> => { k.im.getAnimations().forEach((a) => a.cancel()); return s.biter(k.im.animate([{ transform: `translate(${x0}px,${y0}px) scale(${b0})`, opacity: 1 }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 70}px) scale(${Math.max(b0, b1)}) rotate(12deg)`, opacity: 1 }, { transform: `translate(${x1}px,${y1}px) scale(${b1})`, opacity: 1 }], { duration: ms, easing: 'ease-in-out' })); };
  /** Ses kutusuna döner. */
  async function iade(a: Kim): Promise<void> { const k = misafir[a]; if (!k) return; misafir[a] = null; const [x, y] = KISI[a].bas; kapak(k, true); await uc(k, x, y, k.x, TABAN - 300, .9, .3, 420); k.bos = false; kapak(k, false); efekt('kapi', 1.3); k.mesgul = false; }

  async function ver(k: Kutu, a: Kim): Promise<void> {
    birakSec(); tasidi = true; k.mesgul = true; if (misafir[a]) void iade(a); const n = ++tur[a], q = KISI[a], ok = (): boolean => tur[a] === n && s.yasiyor, dogru = SAHIP[k.ses] === a;
    k.ic.getAnimations().forEach((m) => m.cancel()); misafir[a] = k; await git(k, q.x - k.x, q.y + 95 - TABAN, 170); kapak(k, true); efekt('kapiac', 1.4);
    await uc(k, q.x, q.y - 190, q.bas[0], q.bas[1], .4, .9, 330); k.bos = true; kapak(k, false); void git(k, 0, 0, 360); if (!ok()) return;
    if (dogru && !serbest) { misafir[a] = null; buldu.add(a); }
    oyna(a, k.ses); efekt(k.ses); await s.bekle(1250); if (!ok()) return;
    if (dogru && !serbest) {
      k.tik = s.tikSahne(k.x, TABAN - 110, 156); await s.anlat(`sz-${a}-${k.ses}`); if (ok()) dinlen(a);
      if (buldu.size === 3) { await hepsi(); return; } if (!s.yasiyor || tut || isBekle) return; s.cagir(); await s.anlat('sz-sirada', true); return;
    }
    await s.anlat(`sz-${a}-${k.ses}`); if (!ok()) return; void iade(a); dinlen(a); belirt(a); efekt('pof');
    if (serbest) { karisik++; if (karisik >= 2 && !sonda) await bitir(); return; }
    // Kendi sesi kutuda kaldığı için incecik çıkar: kimin sesini aradığını da söyler.
    await s.bekle(380); if (!ok()) return; const z = KENDI[a]; efekt(z, buldu.has(a) ? 1 : 1.75); kipirda(kisi[a].el, z, .45); await s.bekle(900); if (!ok() || tut) return; s.cagir(); await s.anlat('sz-baska', true);
  }
  /** Üç ses de yerini bulunca birlikte bağırırlar; sonra sesler kutulara döner, çocuk istediğini istediğine verir. */
  async function hepsi(): Promise<void> {
    isBekle = true; s.sirayla([]); birakSec(); await s.anlat('sz-hep');
    for (let i = 0; i < 2; i++) for (const a of ['kino', 'horoz', 'baba'] as Kim[]) { oyna(a, KENDI[a]); efekt(KENDI[a]); await s.bekle(i ? 260 : 620); }
    await s.bekle(1300); serbest = true;
    await Promise.all(kutular.map(async (k, i) => { const a = SAHIP[k.ses], [x, y] = KISI[a].bas; await s.bekle(i * 130); dinlen(a); k.tik?.remove(); kapak(k, true); await uc(k, x, y, k.x, TABAN - 300, .9, .3, 460); k.bos = false; kapak(k, false); efekt('kapi', 1.3); k.mesgul = false; }));
    isBekle = false; s.cagir(); await s.anlat('sz-karistir', true);
  }
  async function bitir(): Promise<void> { sonda = true; s.bitti = true; s.sirayla([]); efekt('yasasin'); const z = s.anlat('sz-bitti'); KIMLER.forEach((a, i) => s.sonra(i * 200, () => { if (!misafir[a]) kipirda(kisi[a].el, 'horoz', .6); })); await s.bekle(1300); s.tamamla(); await z; }

  s.cagir = () => { if (tut || s.bitti || isBekle) return; const l = kutular.filter((k) => !k.mesgul); if (secili) { s.sirayla(KIMLER.map((a) => kisi[a].poz(kisi[a].simdi))); return; } s.sirayla(l.map((k) => k.kapali)); l.forEach((k, i) => s.sonra(i * 420, () => { if (!k.mesgul && tut?.k !== k && k.el.dataset.hal === 'kapali') kipirda(k.ic, k.ses, .6); })); };
  const nokta = (e: PointerEvent): [number, number] => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  const kimde = (x: number, y: number): Kim | null => { if (y < 330 || y > 1110) return null; const a = KIMLER.reduce((p, q) => Math.abs(KISI[q].x - x) < Math.abs(KISI[p].x - x) ? q : p); return Math.abs(KISI[a].x - x) < 370 ? a : null; };
  /** Kişiye boş elle dokununca kendi sesi: bulduysa gür, bulmadıysa incecik. */
  function durt(a: Kim): void { if (misafir[a]) { belirt(a); return; } const z = KENDI[a]; efekt(z, buldu.has(a) && !serbest ? 1 : 1.75); kipirda(kisi[a].el, z, .45); }
  let hedef: Kim | null = null, isikli: HTMLElement | null = null; const isik = (a: Kim | null): void => { if (a === hedef) return; isikli?.classList.remove('parlak'); hedef = a; isikli = a && kisi[a].poz(kisi[a].simdi); isikli?.classList.add('parlak'); };
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || tut || isBekle || (sonda && document.body.dataset.durum !== 'bitti') || !s.pencere.contains(e.target as Node)) return; const [x, y] = nokta(e);
    const k = kutular.find((q) => Math.abs(q.x + q.dx - x) < 200 && y > TABAN + q.dy - 310 && y < TABAN + q.dy + 90);
    if (k) { if (k.mesgul) { kipirda(k.ic, 'siren', .5); efekt('tik'); return; } if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); if (secili && secili !== k) birakSec(); tut = { k, id: e.pointerId, x, y, bx: k.dx, by: k.dy, yol: 0, t0: performance.now() }; return; }
    const a = kimde(x, y); if (!a) return; if (secili) { void ver(secili, a); return; } durt(a);
  });
  s.el.addEventListener('pointermove', (e) => {
    if (!tut || e.pointerId !== tut.id) return; s.sonIs = performance.now(); const [x, y] = nokta(e), { k } = tut, once = tut.yol; tut.yol = Math.max(once, Math.hypot(x - tut.x, y - tut.y)); if (tut.yol < 16) return;
    if (once < 16) { k.har++; birakSec(); kapak(k, false); k.im.getAnimations().forEach((m) => m.cancel()); efekt('al'); efekt(k.ses); kipirda(k.ic, k.ses, .8); }
    yer(k, tut.bx + x - tut.x, tut.by + y - tut.y); isik(kimde(x, y));
  });
  const birak = (e: PointerEvent): void => {
    if (!tut || e.pointerId !== tut.id) return; const { k, yol } = tut, [x, y] = nokta(e); tut = null; isik(null); s.sonIs = performance.now();
    if (yol < 16) { if (e.type === 'pointerup') { sec(k); void dinle(k); } return; }
    const a = e.type === 'pointerup' ? kimde(x, y) : null; if (a) { void ver(k, a); return; }
    void git(k, 0, 0, 320).then((ok) => { if (ok) { efekt('birak'); if (!s.bitti) s.cagir(); } });
  };
  birakmayiDinle(s.el, birak);
  s.elYolu = () => {
    if (tut || isBekle || s.bitti) return null; const k = secili ?? kutular.find((q) => !q.mesgul && !(buldu.has(SAHIP[q.ses]) && !serbest)); if (!k) return null; if (!dinledi && !tasidi) return [[k.x, TABAN - 150]];
    const o = KISI[SAHIP[k.ses]]; return [[k.x, TABAN - 150], [o.x, o.y - 260]];
  };
  return () => s.giris('sz-basla', 'sz-1');
}
export const seskutu: Tanim = { ad: 'Ses Kutusu', klasor: 'ses', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
