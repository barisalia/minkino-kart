import { efekt } from './ses';
import { belir, golgeKoy, Kisi, kutu, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Uçan Kedi: tahterevallinin havadaki ucuna bırakılan şeyin ağırlığı kediyi fırlatır.
 * Büyük olan ağır olmayabilir: koca balon kımıldatmaz, küçük halter uçurur, fil aya yollar.
 */
type Esya = 'tuy' | 'balon' | 'halter' | 'yastik' | 'karpuz' | 'gemi' | 'fil';
/** guc: 0 kımıldamaz · 1 alçak dal · 2 yüksek dal · 3 ay */
const ESYA: Record<Esya, { x: number; en: number; guc: number }> = {
  yastik: { x: 520, en: 270, guc: 0 }, halter: { x: 815, en: 200, guc: 1 }, tuy: { x: 1075, en: 128, guc: 0 }, balon: { x: 1340, en: 215, guc: 0 }, karpuz: { x: 1640, en: 215, guc: 2 }, gemi: { x: 1940, en: 240, guc: 0 }, fil: { x: 2235, en: 265, guc: 3 },
};
const ESYALAR = Object.keys(ESYA) as Esya[], DOGRU: Esya[] = ['halter', 'karpuz', 'fil'], TABAN = 1500;
const PX = 790, PY = 1060, BOY = 720, ACI = 15, SOL = PX - 290, SAG = PX + 290, KALK = Math.sin(ACI * Math.PI / 180) * 290;
/** Ağacın köşesi; dalların ve ayın oturulan yeri. */
const AX = 985, AY = -187, DAL: Record<number, [number, number]> = { 1: [1490, AY + 958], 2: [1490, AY + 580], 3: [942, 442] };

function kur(s: Sayfa): () => Promise<void> {
  const ay = s.koy('ay', 690, 140, 1, 20); s.koy('agac', AX, AY, 1, 30); golgeKoy(s, AX + 1146, AY + 1366, 420, 29);
  const [aw, ah] = s.olcu('ayak'), AYO = 1; s.koy('ayak', PX - aw * AYO / 2, PY - 12, AYO, 60); const YER = PY - 12 + ah * AYO; golgeKoy(s, PX, YER - 10, 330, 59);
  const [tw, th] = s.olcu('tahta'), kalas = s.koy('tahta', PX - BOY / 2, PY - 46, 1, 70); Object.assign(kalas.style, { width: BOY + 'px', height: th * BOY / tw + 'px', transformOrigin: `50% ${46 - 8}px`, rotate: -ACI + 'deg', transition: 'none' });
  const don = (a: number, ms: number, yay = 0): void => { const b = Number.parseFloat(kalas.style.rotate); kalas.style.rotate = a + 'deg'; void s.biter(kalas.animate([{ rotate: b + 'deg' }, { rotate: a + yay + 'deg', offset: .7 }, { rotate: a + 'deg' }], { duration: ms, easing: 'ease-in' })); };
  const ucY = (yukarida: boolean): number => PY - 38 + (yukarida ? -KALK : KALK) + 22;
  const odul: HTMLImageElement[] = [s.resim('kargo/yumak', s.sahne), s.resim('kedi/balik', s.sahne)];
  odul.forEach((r, i) => { const [w, h] = s.olcu(i ? 'kedi/balik' : 'kargo/yumak'), o = 150 / (i ? w : h) * (i ? 1.25 : 1), [x, y] = DAL[i + 1]; Object.assign(r.style, { left: x + 150 - w * o / 2 + 'px', top: y - h * o + 8 + 'px', width: w * o + 'px', height: h * o + 'px', zIndex: '35' }); });
  const kedi = new Kisi(s, 'kedi', ['otur', 'uc', 'esne', 'dustu', 'sevin'], 1); kedi.poz('otur'); kedi.koy(SOL, ucY(false), 80);
  const r = {} as Record<Esya, HTMLImageElement>, golge = {} as Record<Esya, HTMLImageElement>, yerde = (a: Esya, v: boolean): void => { golge[a].style.visibility = v ? 'visible' : 'hidden'; };
  const boy = (a: Esya): [number, number] => { const [w, h] = s.olcu(a); return [ESYA[a].en, h * ESYA[a].en / w]; };
  for (const a of ESYALAR) { const [w, h] = boy(a); r[a] = s.koy(a, ESYA[a].x - w / 2, TABAN - h, 1, 1000); Object.assign(r[a].style, { width: w + 'px', height: h + 'px' }); r[a].classList.add('yerde'); golge[a] = golgeKoy(s, ESYA[a].x, TABAN - 8, w * .92, 999); }
  let n = 0, mesgul = true, yanlis = 0;
  const bul = (x: number, y: number): Esya | null => { let en: Esya | null = null, az = 70; for (const a of ESYALAR) { const [w, h] = boy(a), u = Math.hypot(Math.max(0, Math.abs(x - ESYA[a].x) - w / 2), Math.max(0, Math.abs(y - TABAN + h / 2) - h / 2)); if (u < az) { az = u; en = a; } } return en; };
  const ustunde = (x: number, y: number): boolean => x > PX - 60 && x < SAG + 330 && y > 500 && y < 1240;
  const temiz = (e: HTMLElement): void => e.getAnimations().forEach((q) => { if (!(q instanceof CSSAnimation)) q.cancel(); });
  const isik = (): HTMLElement => (n < 2 ? odul[n] : ay);
  /** Eşya yerine döner. */
  const geri = async (a: Esya, dx: number, dy: number): Promise<void> => { temiz(r[a]); await s.biter(r[a].animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * .5}px,${dy * .5 - 130}px)`, offset: .5 }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' })); efekt('birak'); yerde(a, true); };
  async function dene(a: Esya, u: Ucan): Promise<void> {
    mesgul = true; const h = boy(a)[1], g = ESYA[a].guc; await u.git(SAG, ucY(true) - 190 - h / 2, 1, 130); u.kaldir(); r[a].classList.remove('tutuldu', 'yerde');
    const x0 = ESYA[a].x, y0 = TABAN, hx = SAG - x0, ust = ucY(true) - y0, alt = ucY(false) - y0; r[a].style.zIndex = '90';
    if (!g) { // hafif: tahta kımıldamaz
      yanlis++; const sure = a === 'tuy' ? 1100 : a === 'balon' || a === 'gemi' ? 700 : 330; if (a === 'tuy') efekt('ruzgar');
      await s.biter(r[a].animate(a === 'tuy' ? [{ transform: `translate(${hx}px,${ust - 190}px)` }, { transform: `translate(${hx - 70}px,${ust - 120}px) rotate(-30deg)`, offset: .35 }, { transform: `translate(${hx + 60}px,${ust - 50}px) rotate(25deg)`, offset: .7 }, { transform: `translate(${hx}px,${ust}px)` }] : [{ transform: `translate(${hx}px,${ust - 190}px)` }, { transform: `translate(${hx}px,${ust}px)` }], { duration: sure, easing: a === 'tuy' ? 'ease-in-out' : 'ease-in', fill: 'forwards' }));
      efekt('birak', 1.4); don(-ACI, 260, 1.4); await s.bekle(160); kedi.poz('esne'); efekt('miyav', .85); const soz = s.anlat('uk-hafif-' + a);
      if (a === 'balon') { efekt('ruzgar'); await s.biter(r[a].animate([{ transform: `translate(${hx}px,${ust}px)` }, { transform: `translate(${hx + 170}px,${ust - 1300}px) rotate(14deg)` }], { duration: 1200, easing: 'ease-in', fill: 'forwards' })); temiz(r[a]); r[a].style.zIndex = '1000'; belir(r[a]); yerde(a, true); }
      else { await s.bekle(700); r[a].style.zIndex = '1000'; await geri(a, hx, ust); }
      await soz; kedi.poz('otur');
    } else {
      await s.biter(r[a].animate([{ transform: `translate(${hx}px,${ust - 190}px)` }, { transform: `translate(${hx}px,${ust}px)` }], { duration: 210, easing: 'ease-in', fill: 'forwards' }));
      efekt('gum', g === 3 ? .7 : 1); don(ACI, 150, 2); void s.biter(r[a].animate([{ transform: `translate(${hx}px,${ust}px)` }, { transform: `translate(${hx}px,${alt}px)` }], { duration: 110, fill: 'forwards' }));
      if (g === 3) void s.biter(s.sars([[0, 16], [0, -10]], 260));
      kedi.koy(SOL, ucY(true), 80); kedi.poz('uc'); kedi.sira(95); efekt('boing', 1.15 - g * .1); if (g === 3) efekt('fil'); s.sonra(120, () => efekt('miyav', 1.25)); const [dx, dy] = DAL[g], dogru = a === DOGRU[n];
      await kedi.git([dx, dy], 620 + g * 130, g === 3 ? 180 : dy - 190, 1, g === 3 ? 0 : 340);
      kedi.yere(g === 3 ? 'otur' : 'otur');
      if (dogru) {
        yanlis = 0; const soz = s.anlat('uk-oldu' + (n + 1)); kedi.poz('sevin'); efekt('yasasin', 1.1); s.tikSahne(dx + (g === 3 ? 250 : -170), dy - 130, 160).style.zIndex = '96';
        if (n < 2) { const o = odul[n]; void s.biter(o.animate([{ transform: 'none' }, { transform: `translate(-150px,-60px) scale(1.15)`, offset: .6 }, { transform: `translate(-150px,-40px) scale(.2)` }], { duration: 620, fill: 'forwards' })).then(() => { o.style.visibility = 'hidden'; }); s.sonra(520, () => efekt('ham')); }
        await kedi.zipla(50, 'sevin'); n++;
        if (n === DOGRU.length) { s.bitti = true; await soz; const son = s.anlat('uk-bitti'); kedi.poz('esne'); efekt('horul'); void s.biter(ay.animate([{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 1500 })); await s.bekle(1500); s.tamamla(); await son; return; }
        await soz;
      } else {
        yanlis++; const soz = s.anlat(g < ESYA[DOGRU[n]].guc ? 'uk-az' : 'uk-cok'); await s.bekle(420); kedi.poz('uc'); efekt('kayma'); kedi.sira(95); await kedi.git([SOL - 10, YER + 30], 620, dy - 70, 1, -200); kedi.yere('dustu'); efekt('gum', 1.2); s.sonra(200, () => efekt('gul1')); await Promise.all([soz, s.bekle(1000)]);
      }
      // kedi yerine döner, tahta da
      r[a].style.zIndex = '1000'; void geri(a, hx, alt); s.sonra(200, () => don(-ACI, 260, 2)); kedi.poz('uc'); efekt('hop'); await kedi.git([SOL, ucY(false)], 560, Math.min(kedi.y, 700) - 120); kedi.sira(80); kedi.yere('otur');
    }
    r[a].classList.add('yerde'); mesgul = false; s.cagir(); await s.anlat('uk-' + (n + 1), true); if (yanlis < 2 || mesgul || tutucu.tutulan) return;
    const d = r[DOGRU[n]]; d.classList.add('ipucu'); s.sonra(2050, () => d.classList.remove('ipucu')); if (yanlis >= 3) { const b = kutu(d); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(SAG, ucY(true) - 60)); }
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => (mesgul ? null : bul(x, y)),
    cizim: (a) => ({ ad: a, en: ESYA[a as Esya].en * s.oran, kaynak: r[a as Esya], kalk: .7 }),
    tut: (a) => { yerde(a as Esya, false); s.sahne.classList.add('tutuyor'); kalas.classList.add('hedef'); },
    ust: (a) => { if (!a) { s.sahne.classList.remove('tutuyor'); kalas.classList.remove('hedef'); } },
    birak: (a, x, y, u) => { if (ustunde(x, y)) void dene(a as Esya, u); else void u.don().then(() => yerde(a as Esya, true)); },
    bos: (_, x, y) => { if (!mesgul && Math.abs(x - kedi.x) < 150 && y < kedi.y + 20 && y > kedi.y - 320) { efekt('miyav'); void kedi.zipla(50); } else { efekt('al'); s.cagir(); } },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) { s.sirayla(ESYALAR.map((a) => r[a])); void s.biter(isik().animate([{ scale: '1' }, { scale: '1.18' }, { scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 900 })); } };
  return async () => { ESYALAR.forEach((a, i) => belir(r[a], 260, i * 60)); mesgul = false; s.cagir(); await s.anlat('uk-basla'); if (n === 0 && !mesgul && !tutucu.tutulan) await s.anlat('uk-1', true); else if (n === 0) s.soru = 'uk-1'; };
}
export const ucan: Tanim = { ad: 'Uçan Mino', klasor: 'ucan', fon: 'fon', W: 2720, H: 1530, kart: 0, boyTam: true, yan: .5, kur };
