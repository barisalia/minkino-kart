import { efekt } from './ses';
import { belir, dokun, golgeKoy, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Duvara Dikkat: duvardaki deliğin şekli ne ise Kino da o duruşa girer. Kino'ya dokundukça duruşu değişir, pembe düğme
 * duvarı yürütür. Uymazsa duvar Kino'ya çarpar. Son ikisi aynı duruşun sağlı sollusudur.
 */
const DURUS = ['can', 'yildiz', 'ok', 'caydanlik', 'top', 'flamingo', 'caydanlik-', 'flamingo-'];
const SIRA = ['ok', 'top', 'flamingo', 'caydanlik-', 'caydanlik'];
const CX = 1010, ZEMIN = 1350, O = 1.06, DX = 1930, DO = 1.15, ALT = 34;
const ad = (d: string): string => d.replace(/-$/, ''), ters = (d: string): boolean => d.endsWith('-');

function kur(s: Sayfa): () => Promise<void> {
  const can = document.createElement('div'); Object.assign(can.style, { left: CX + 'px', top: ZEMIN + 'px', width: '0', height: '0', zIndex: '100' }); s.sahne.append(can);
  const r: Record<string, HTMLImageElement> = {}, ekle = (k: string, o = O): void => { const [w, h] = s.olcu(ad(k)), q = r[k] = s.resim(ad(k), can); Object.assign(q.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: -w * o / 2 + 'px', top: -h * o + 'px', opacity: '0', transformOrigin: '50% 100%', scale: ters(k) ? '-1 1' : '' }); };
  DURUS.forEach((k) => ekle(k)); ekle('can-sersem'); ekle('can-sevinc'); let simdi = 'can'; const poz = (k: string): void => { for (const q in r) r[q].style.opacity = q === k ? '1' : '0'; simdi = k; }; poz('can');
  // Kino'nun gölgesi yerde kalır, yalnız sağa sola gider; duvarınki duvarla yürür.
  const kinoGolge = golgeKoy(s, CX, ZEMIN - 4, 470, 90); golgeKoy(s, 560, 1432, 290, 299);
  const [dw, dh] = s.olcu('duvar'), DW = dw * DO, DH = dh * DO, duvar = document.createElement('div'); Object.assign(duvar.style, { left: DX - DW / 2 + 'px', top: ZEMIN + ALT - DH + 'px', width: DW + 'px', height: DH + 'px', zIndex: '200', visibility: 'hidden' }); s.sahne.append(duvar); const duvarGolge = s.resim('ortak/golge', duvar); duvarGolge.className = 'yer-golge'; Object.assign(duvarGolge.style, { position: 'absolute', maxWidth: 'none', left: '-30px', top: DH - 52 + 'px', width: DW + 60 + 'px', height: '96px' });
  const golge = document.createElement('div'); Object.assign(golge.style, { position: 'absolute', inset: '0', filter: 'drop-shadow(5px 0 0 #10201f) drop-shadow(-5px 0 0 #10201f) drop-shadow(0 5px 0 #10201f) drop-shadow(0 -5px 0 #10201f)' }); duvar.append(golge); const yuz = s.resim('duvar', golge); Object.assign(yuz.style, { position: 'absolute', left: '0', top: '0', width: DW + 'px', height: DH + 'px', maxWidth: 'none' });
  /** Duruşun kendi çizimi duvardan kesilir: delikten arkası gerçekten görünür. */
  const del = (k: string): void => { const [w, h] = s.olcu(ad(k)), o = O * 1.07, W = w * o, B = h * o, u = `url(../assets/etkinlik/duvar/${ad(k)}-delik.webp)`, g = 'linear-gradient(#000,#000)', st = yuz.style; golge.style.transform = ters(k) ? 'scaleX(-1)' : ''; for (const on of ['-webkit-mask', 'mask']) { st.setProperty(on + '-image', `${u},${g}`); st.setProperty(on + '-size', `${W}px ${B}px,100% 100%`); st.setProperty(on + '-position', `${(DW - W) / 2}px ${DH - ALT - B + h * O * .03}px,0 0`); st.setProperty(on + '-repeat', 'no-repeat'); } st.setProperty('-webkit-mask-composite', 'xor'); st.setProperty('mask-composite', 'exclude'); };
  const [bw, bh] = s.olcu('makine/dugme'), BO = 250 / bw, dugme = s.koy('makine/dugme', 560 - 125, 1440 - bh * BO, BO, 300);
  let n = 0, mesgul = true, yanlis = 0;
  const kay = (x0: number, x1: number, ms: number, e = 'linear'): Promise<void> => { duvar.style.left = x1 - DW / 2 + 'px'; return s.biter(duvar.animate([{ transform: `translateX(${x0 - x1}px)` }, { transform: 'none' }], { duration: ms, easing: e })); };
  async function gelsin(): Promise<void> { del(SIRA[n]); duvar.style.visibility = 'visible'; efekt('kayma', .8); await kay(3400, DX, 420, 'ease-out'); efekt('gum', 1.2); }
  function donus(): void { const i = DURUS.indexOf(simdi), k = DURUS[(i + 1) % DURUS.length] === 'can' ? DURUS[1] : DURUS[(i + 1) % DURUS.length]; poz(k); efekt('boing', 1 + DURUS.indexOf(k) * .07); r[k].animate([{ transform: 'scale(1.12,.82)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], { duration: 230 }); }
  async function yuru(): Promise<void> {
    mesgul = true; s.el.querySelector('.el')?.remove(); dugme.animate([{ scale: '1' }, { scale: '1.08 .86' }, { scale: '1' }], { duration: 200 }); efekt('tik', .8); const uydu = simdi === SIRA[n];
    if (uydu) {
      efekt('kos', .9); await kay(DX, CX, 760, 'ease-in-out'); efekt('lap'); s.tikSahne(CX + 330, 420, 180).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); yanlis = 0; efekt('yasasin', 1.1); const z = s.anlat('du-oldu' + (n + 1)); void s.biter(duvar.animate([{ scale: '1' }, { scale: '1.03' }, { scale: '1' }], { duration: 260 })); await Promise.all([z, s.bekle(950)]); n++; efekt('kayma'); await kay(CX, -700, 420, 'ease-in'); duvar.style.visibility = 'hidden';
      if (n === SIRA.length) { s.bitti = true; poz('can-sevinc'); const b = s.anlat('du-bitti'); efekt('gul1'); await s.biter(r['can-sevinc'].animate([{ transform: 'none' }, { transform: 'translateY(-170px) rotate(5deg)' }, { transform: 'none' }], { duration: 460, iterations: 2 })); s.tamamla(); await b; return; }
      await gelsin(); mesgul = false; s.cagir(); await s.anlat('du-' + (n + 1), true); return;
    }
    yanlis++; efekt('kos', .9); const x = CX + DW / 2 + r[simdi].offsetWidth * .32; await kay(DX, x, 420, 'ease-in'); efekt('gum', 1.3); efekt('boing', .8); const ay = simdi !== 'can' && ad(simdi) === ad(SIRA[n]), k = simdi; poz('can-sersem'); s.sonra(250, () => efekt('gul2')); void s.biter(duvar.animate([{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 420 })); const z = s.anlat(ay ? 'du-ters' : k === 'can' ? 'du-duz' : 'du-carpti');
    kinoGolge.animate([{ translate: '0 0' }, { translate: '-230px 0', scale: '.75' }, { translate: '-330px 0' }], { duration: 420, fill: 'forwards' });
    await s.biter(can.animate([{ transform: 'none' }, { transform: 'translate(-230px,-150px) rotate(-40deg)' }, { transform: 'translate(-330px,0) rotate(0deg)' }], { duration: 420, fill: 'forwards' })); efekt('in'); salla(r['can-sersem'], 6, 700); await Promise.all([Promise.race([z, s.bekle(1900)]), s.bekle(900)]); void kay(x, DX, 500, 'ease-in-out'); poz(k); kinoGolge.animate([{ translate: '-330px 0' }, { translate: '-160px 0', scale: '.8' }, { translate: '0 0' }], { duration: 400, fill: 'forwards' }); await s.biter(can.animate([{ transform: 'translate(-330px,0)' }, { transform: 'translate(-160px,-110px)' }, { transform: 'none' }], { duration: 400 })); can.getAnimations().forEach((q) => q.cancel()); efekt('hop'); mesgul = false; s.soru = 'du-' + (n + 1); s.cagir();
    if (yanlis >= 3) { mesgul = true; while (simdi !== SIRA[n]) { donus(); await s.bekle(420); } mesgul = false; dugme.classList.add('ipucu'); s.sonra(2100, () => dugme.classList.remove('ipucu')); void s.elGoster(s.ekranda(CX, 900), s.ekranda(560, 1330)); } else if (yanlis === 2) { can.classList.add('ipucu'); s.sonra(2100, () => can.classList.remove('ipucu')); }
  }
  dokun(s, (x, y) => {
    if (mesgul) return; if (Math.hypot(x - 560, y - 1340) < 190) { void yuru(); return; } if (Math.abs(x - CX) < 330 && y > 560 && y < 1480) { s.el.querySelector('.el')?.remove(); donus(); return; } if (Math.abs(x - DX) < DW / 2 + 40) { efekt('tik', .6); salla(duvar, 1.5); } else efekt('al'); s.cagir();
  });
  s.cagir = () => { if (!mesgul) s.sirayla([can, dugme]); };
  return async () => { const z = s.anlat('du-basla'); belir(can, 260); await gelsin(); mesgul = false; s.cagir(); await z; if (n === 0 && !mesgul && simdi === 'can') await s.anlat('du-1', true); else if (n === 0) s.soru = 'du-1'; };
}
export const duvar: Tanim = { ad: 'Duvara Dikkat!', klasor: 'duvar', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
