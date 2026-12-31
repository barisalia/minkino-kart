import { efekt } from './ses';
import { belir, golgeKoy, kutu, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Akıllı Karga: fıstık kavanozun dibindeki suda yüzer, karganın gagası yetişmez. İçine atılan taş suyu yükseltir;
 * ördek yüzer, sünger suyu içer. Çok taş atılırsa kavanoz taşar, karga sırılsıklam olur.
 */
type Esya = 'tas-buyuk' | 'tas-buyuk2' | 'tas-orta' | 'tas-kucuk' | 'ordek' | 'sunger';
/** x yeri, w eni, su: kavanozda suyu kaç basamak yükselttiği, d: dipteki yeri */
const ESYA: Record<Esya, { x: number; w: number; su: number; d: [number, number] }> = {
  'tas-buyuk': { x: 500, w: 255, su: 3, d: [1385, 0] }, 'tas-buyuk2': { x: 790, w: 255, su: 3, d: [1600, 0] }, 'tas-orta': { x: 1060, w: 215, su: 2, d: [1490, 120] }, 'tas-kucuk': { x: 1850, w: 160, su: 1, d: [1620, 150] }, ordek: { x: 2045, w: 185, su: 0, d: [1610, 0] }, sunger: { x: 2268, w: 200, su: -2, d: [1400, 0] },
};
const ESYALAR = Object.keys(ESYA) as Esya[], TABAN = 1460, KX = 1500, KALT = 1335, KBOY = 770, BAS = [3, 1], YETER = 8, DOLU = 9;
const dosya = (e: Esya): string => (e === 'tas-buyuk2' ? 'tas-buyuk' : e);

function kur(s: Sayfa): () => Promise<void> {
  const [kw, kh] = s.olcu('kavanoz'), KO = KBOY / kh, KEN = kw * KO, KUST = KALT - KBOY, IC = KEN * .455, DIP = KALT - KBOY * .035, BIRIM = 65;
  const pencere = document.createElement('div'); Object.assign(pencere.style, { left: KX - IC + 'px', top: KUST + 40 + 'px', width: 2 * IC + 'px', height: DIP - KUST - 40 + 'px', zIndex: '30', overflow: 'hidden', borderRadius: '0 0 26px 26px' }); s.sahne.append(pencere); const PUST = KUST + 40;
  const ic = (ad: string, w: number): HTMLImageElement => { const r = s.resim(ad, pencere), [a, b] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: b * w / a + 'px', left: '0', top: '0' }); return r; };
  const su = ic('su', 2 * IC + 8); su.style.height = DIP - KUST + 'px'; su.style.left = '-4px'; su.style.zIndex = '5'; su.style.opacity = '.78';
  const fistik = ic('fistik', 190); fistik.style.zIndex = '4'; const fh = s.olcu('fistik')[1] * 190 / s.olcu('fistik')[0];
  s.koy('kavanoz', KX - KEN / 2, KUST, KO, 40).style.pointerEvents = 'none';
  const KARX = KX - KEN / 2 - 10, KARY = KUST + 20, kus = document.createElement('div'); Object.assign(kus.style, { left: KARX + 'px', top: KARY + 'px', width: '0', height: '0', zIndex: '50' }); s.sahne.append(kus); const yuz: Record<string, HTMLImageElement> = {};
  /** Ayakların ortası, çizimin eni içinde. */ const AYAK: Record<string, number> = { karga: .571, 'karga-egil': .456, 'karga-mutlu': .512, 'karga-islak': .553 };
  for (const a in AYAK) { const r = yuz[a] = s.resim(a, kus), [w, h] = s.olcu(a), o = .57; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: -w * o * AYAK[a] + 'px', top: -h * o + 'px', opacity: a === 'karga' ? '1' : '0' }); }
  const poz = (a: string): void => { for (const k in yuz) yuz[k].style.opacity = k === a ? '1' : '0'; };
  golgeKoy(s, KX, KALT - 4, KEN * 1.12, 20); const r = {} as Record<Esya, HTMLImageElement>, yer = {} as Record<Esya, HTMLImageElement>, boy = (e: Esya): number => { const [w, h] = s.olcu(dosya(e)); return h * ESYA[e].w / w; };
  for (const e of ESYALAR) { const h = boy(e); yer[e] = golgeKoy(s, ESYA[e].x, TABAN - 8, ESYA[e].w * 1.12, 90); r[e] = s.koy(dosya(e), ESYA[e].x - ESYA[e].w / 2, TABAN - h, 1, 100); Object.assign(r[e].style, { width: ESYA[e].w + 'px', height: h + 'px' }); r[e].classList.add('yerde'); } s.resim('sunger-sis'); s.resim('boru/su');
  let n = 0, seviye = BAS[0], mesgul = true, yanlis = 0, kullanilan: Esya[] = [], yuzen: HTMLImageElement | null = null;
  const suY = (l: number): number => DIP - PUST - 60 - l * BIRIM;
  const koyu = (l: number): void => { su.style.transform = `translateY(${suY(l)}px)`; fistik.style.transform = `translate(${IC - 95}px,${suY(l) - fh * .62}px)`; if (yuzen) yuzen.style.transform = `translate(${IC + 70}px,${suY(l) - yuzen.offsetHeight * .74}px)`; };
  const yuksel = async (l: number, ms = 480): Promise<void> => { const e = seviye; seviye = l; const l0 = [su, fistik, ...(yuzen ? [yuzen] : [])].map((q) => q.style.transform); koyu(l); await Promise.all([su, fistik, ...(yuzen ? [yuzen] : [])].map((q, i) => s.biter(q.animate([{ transform: l0[i] }, { transform: q.style.transform + ` translateY(${l > e ? -26 : 20}px)`, offset: .6 }, { transform: q.style.transform + ` translateY(${l > e ? 10 : -8}px)`, offset: .82 }, { transform: q.style.transform }], { duration: ms, easing: 'ease-out' })))); };
  koyu(seviye);
  /** Karga kavanoza eğilir; gagası fıstığa değerse alır. */
  async function egil(): Promise<void> { poz('karga-egil'); efekt('karga', 1.2); await s.biter(kus.animate([{ transform: 'none' }, { transform: 'translate(52px,50px) rotate(16deg)' }, { transform: 'translate(52px,30px) rotate(12deg)' }, { transform: 'translate(52px,50px) rotate(16deg)' }, { transform: 'none' }], { duration: 620 })); if (!s.bitti) poz('karga'); }
  const sicrat = (x: number, y: number, en: number): void => { const [w] = s.olcu('boru/su'), e = s.koy('boru/su', x - en / 2, y - en * .8, en / w, 45); void s.biter(e.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .6 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 460 })).then(() => e.remove()); };
  const geriKoy = (e: Esya): void => { yer[e].style.visibility = ''; r[e].style.visibility = 'visible'; r[e].classList.remove('tutuldu'); r[e].classList.add('yerde'); belir(r[e], 260); };
  async function sifirla(): Promise<void> { pencere.querySelectorAll('.atilan').forEach((q) => q.remove()); yuzen = null; kullanilan.forEach(geriKoy); kullanilan = []; await yuksel(BAS[n], 420); }
  async function at(e: Esya, u: Ucan): Promise<void> {
    mesgul = true; const b = ESYA[e], h = boy(e); await u.git(KX + (e === 'ordek' ? 70 : 0), KUST - h / 2 - 10, 1, 170); u.kaldir(); r[e].style.visibility = yer[e].style.visibility = 'hidden'; r[e].classList.remove('yerde'); kullanilan.push(e);
    const w = Math.min(b.w * .92, 235), hh = h * w / b.w, t = ic(dosya(e), w); t.className = 'atilan'; t.style.zIndex = '6'; if (e !== 'ordek') t.style.opacity = '.88'; const y0 = -hh, ust = suY(seviye);
    const x = e === 'ordek' ? IC + 70 : b.d[0] - KX + IC - w / 2, dipY = DIP - PUST - hh - 4 - b.d[1]; await s.biter(t.animate([{ transform: `translate(${e === 'ordek' ? x : IC - w / 2}px,${y0}px)` }, { transform: `translate(${x}px,${ust - hh * .5}px)` }], { duration: 200, easing: 'ease-in', fill: 'forwards' }));
    efekt('su', b.su === 3 ? .75 : b.su === 2 ? .95 : 1.25); sicrat(PUST ? KX - IC + x + w / 2 : KX, PUST + ust, 130 + Math.max(b.su, 0) * 55);
    if (e === 'ordek') { yuzen = t; t.getAnimations().forEach((q) => q.cancel()); koyu(seviye); efekt('ordek'); void s.biter(t.animate([{ rotate: '0deg' }, { rotate: '14deg' }, { rotate: '-12deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { duration: 900 })); salla(kus, 3); await s.anlat('kr2-ordek'); mesgul = false; s.cagir(); return; }
    void s.biter(t.animate([{ transform: `translate(${x}px,${ust - hh * .5}px)` }, { transform: `translate(${x}px,${dipY}px)` }], { duration: 420, easing: 'ease-in', fill: 'forwards' })).then(() => { if (b.su > 0) efekt('gum', 1.5); });
    if (e === 'sunger') {
      await s.bekle(260); const sis = ic('sunger-sis', 235); sis.className = 'atilan'; sis.style.zIndex = '6'; const sh = s.olcu('sunger-sis')[1] * 235 / s.olcu('sunger-sis')[0]; sis.style.transform = `translate(${x}px,${DIP - PUST - sh - 6}px)`; t.remove(); efekt('gegir', 1.3); belir(sis, 420); await yuksel(Math.max(0, seviye + b.su), 600); const soz = s.anlat('kr2-sunger'); s.sonra(200, () => efekt('gul1')); await s.bekle(700);
      const c = s.koy('sunger-sis', KX - 120, KUST - 60, 235 / s.olcu('sunger-sis')[0], 60); sis.remove(); efekt('boing'); await s.biter(c.animate([{ transform: 'translateY(300px) scale(.8)' }, { transform: 'translateY(-200px)', offset: .5 }, { transform: 'translate(900px,700px) rotate(200deg)' }], { duration: 760 })); c.remove(); await soz; yanlis++; mesgul = false; s.cagir(); ipucuVer(); return;
    }
    await s.bekle(120); const yeni = seviye + b.su; if (yeni >= DOLU) { await tas(); return; } await yuksel(yeni);
    if (yeni >= YETER) { await aldi(); return; } const soz = s.anlat(kullanilan.length % 2 ? 'kr2-yukseldi' : 'kr2-az'); await egil(); mesgul = false; s.cagir(); await soz;
  }
  /** Kavanoz taşar. */
  async function tas(): Promise<void> {
    yanlis++; await yuksel(9.3, 300); efekt('su', .7); for (const [x, e] of [[KX - KEN / 2 + 20, 300], [KX + KEN / 2 - 20, 300], [KX, 380]]) sicrat(x, KUST + 60, e); poz('karga-islak'); efekt('miyav', .5); efekt('karga', .8); void s.biter(kus.animate([{ transform: 'none' }, { transform: 'translate(-50px,-90px) rotate(-20deg)' }, { transform: 'none' }], { duration: 420 })); s.sonra(300, () => efekt('gul2'));
    const soz = s.anlat('kr2-tasti'); await s.bekle(1000); salla(kus, 8, 500); await Promise.all([soz, s.bekle(550)]); poz('karga'); efekt('geri'); await sifirla(); mesgul = false; s.cagir(); s.soru = 'kr2-' + (n + 1); ipucuVer();
  }
  function ipucuVer(): void {
    if (yanlis < 2) return; const kalan = ESYALAR.filter((e) => ESYA[e].su > 0 && !kullanilan.includes(e) && seviye + ESYA[e].su < DOLU), d = kalan.sort((a, b) => ESYA[b].su - ESYA[a].su)[0]; if (!d) return; r[d].classList.add('ipucu'); s.sonra(2050, () => r[d].classList.remove('ipucu')); if (yanlis >= 3) { const b = kutu(r[d]); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(KX, KUST - 30)); }
  }
  async function aldi(): Promise<void> {
    yanlis = 0; const soz = s.anlat('kr2-oldu' + (n + 1)); poz('karga-egil'); await s.biter(kus.animate([{ transform: 'none' }, { transform: 'translate(62px,95px) rotate(24deg)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' })); fistik.style.opacity = '0'; efekt('ham'); poz('karga-mutlu'); kus.getAnimations().forEach((q) => q.cancel()); efekt('yasasin', 1.1); s.tikSahne(KX + KEN / 2 + 150, KUST + 120, 160).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 2000, fill: 'forwards' });
    await s.biter(kus.animate([{ transform: 'translate(40px,60px)' }, { transform: 'translate(0,-70px) rotate(-8deg)' }, { transform: 'none' }], { duration: 560 })); n++;
    if (n === BAS.length) { s.bitti = true; await soz; const b = s.anlat('kr2-bitti'); efekt('karga', 1.3); await s.biter(kus.animate([{ transform: 'none' }, { transform: 'translateY(-110px) rotate(6deg)' }, { transform: 'none' }], { duration: 420, iterations: 2 })); s.tamamla(); await b; return; }
    await Promise.all([soz, s.bekle(700)]); efekt('kanat'); poz('karga'); await sifirla(); fistik.style.opacity = '1'; belir(fistik, 300); efekt('lap'); mesgul = false; s.cagir(); await s.anlat('kr2-' + (n + 1), true);
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul || y < TABAN - 330) return null; let en: string | null = null, az = 70; for (const e of ESYALAR) { if (kullanilan.includes(e)) continue; const u = Math.hypot(Math.max(0, Math.abs(x - ESYA[e].x) - ESYA[e].w / 2), Math.max(0, Math.abs(y - TABAN + boy(e) / 2) - boy(e) / 2)); if (u < az) { az = u; en = e; } } return en; },
    cizim: (e) => ({ ad: dosya(e as Esya), en: ESYA[e as Esya].w * s.oran, kaynak: r[e as Esya], kalk: .7 }),
    tut: () => s.sahne.classList.add('tutuyor'), ust: (a) => { if (!a) s.sahne.classList.remove('tutuyor'); },
    birak: (e, x, y, u) => { if (Math.abs(x - KX) < KEN / 2 + 90 && y < KALT + 40) void at(e as Esya, u); else void u.don(); },
    bos: (_, x, y) => { if (mesgul) return; if (Math.hypot(x - KARX, y - KARY + 150) < 220) void egil(); else if (Math.abs(x - KX) < KEN / 2 && y > KUST) { efekt('tik', 1.6); void s.biter(fistik.animate([{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '-10deg' }, { rotate: '0deg' }], { duration: 500 })); } else { efekt('al'); s.cagir(); } },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(ESYALAR.filter((e) => !kullanilan.includes(e)).map((e) => r[e])); };
  return async () => { ESYALAR.forEach((e, i) => belir(r[e], 260, i * 60)); void egil(); mesgul = false; s.sonra(700, () => s.cagir()); await s.anlat('kr2-basla'); if (n === 0 && !mesgul && !tutucu.tutulan && !kullanilan.length) await s.anlat('kr2-1', true); else if (n === 0) s.soru = 'kr2-1'; };
}
export const karga: Tanim = { ad: 'Akıllı Karga', klasor: 'karga', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
