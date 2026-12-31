import { efekt } from './ses';
import { belir, dokun, golgeKoy, Kisi, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Kurabiyeyi Kim Yedi: papağanın her ipucunda, ipucuna uymayanlar evine gönderilir; sona kalan kurabiyeyi yiyendir.
 * Uyan birine dokununca o hayvan itiraz eder. İkinci turda ipucu üçtür, "var" ile "yok" karışık gelir.
 */
type Sey = 'sapka' | 'gozluk' | 'atki';
/** boy: sahnedeki boyu, y: halıda bastığı yer (iri olan arkada, ufak olan önde). */
const KIM: { ad: string; olan: Sey[]; ses: string; perde: number; boy: number; y: number }[] = [
  { ad: 'tilki', olan: ['sapka', 'gozluk'], ses: 'miyav', perde: .8, boy: 560, y: 1380 }, { ad: 'lokum', olan: ['sapka', 'atki'], ses: 'fare', perde: 1.1, boy: 510, y: 1420 }, { ad: 'kedi', olan: ['gozluk', 'atki'], ses: 'miyav', perde: 1.1, boy: 540, y: 1405 },
  { ad: 'bulut', olan: ['sapka'], ses: 'hop', perde: 1, boy: 570, y: 1400 }, { ad: 'arda', olan: ['gozluk'], ses: 'horul', perde: 1.4, boy: 700, y: 1290 }, { ad: 'kopek', olan: ['atki'], ses: 'hop', perde: 1.2, boy: 560, y: 1385 },
];
const TUR: { suclu: string; ipucu: [Sey, boolean][] }[] = [{ suclu: 'arda', ipucu: [['sapka', false], ['atki', false]] }, { suclu: 'lokum', ipucu: [['sapka', true], ['gozluk', false], ['atki', true]] }];
const yerX = (i: number): number => 535 + i * 330;

function kur(s: Sayfa): () => Promise<void> {
  // Papağanın tüneği yere basar; iki pozda direk aynı yerde kalsın diye küçük kaydırma.
  const PX = 1170, PY = 1225, PO = 780 / s.olcu('papagan')[1], KAY: Record<string, number> = { papagan: -12, 'papagan-bagir': -6 }, kus = document.createElement('div'); Object.assign(kus.style, { left: PX + 'px', top: PY + 'px', width: '0', height: '0', zIndex: '20' }); s.sahne.append(kus); golgeKoy(s, PX, PY - 14, 250, 19);
  const ky: Record<string, HTMLImageElement> = {}; for (const a of ['papagan', 'papagan-bagir']) { const r = ky[a] = s.resim(a, kus), [w, h] = s.olcu(a); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * PO + 'px', height: h * PO + 'px', left: -w * PO / 2 + KAY[a] + 'px', top: -h * PO + 'px', opacity: a === 'papagan' ? '1' : '0' }); }
  const bagir = (ms: number): void => { ky.papagan.style.opacity = '0'; ky['papagan-bagir'].style.opacity = '1'; efekt('karga', 1.5); void s.biter(kus.animate([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'none' }], { duration: 480, iterations: 2 })); s.sonra(ms, () => { ky.papagan.style.opacity = '1'; ky['papagan-bagir'].style.opacity = '0'; }); };
  // Pano: ipucu resimleri yan yana dizilir.
  const pano = document.createElement('div'), PA = 225; Object.assign(pano.style, { left: '1250px', top: '240px', width: '0', height: '0', zIndex: '18' }); s.sahne.append(pano); for (const a of ['sapka', 'gozluk', 'atki', 'ada/x', 'saklambac/tik', 'boru/pano']) s.resim(a);
  const [rw, rh] = s.olcu('makine/raf'), raf = s.koy('makine/raf', 500, 570, 400 / rw, 10); raf.style.height = rh * 400 / rw + 'px';
  const kav: Record<string, HTMLImageElement> = {}; const [dw, dh] = s.olcu('kavanoz-dolu'), KV = 300 / dh; for (const a of ['kavanoz-dolu', 'kavanoz-bos']) { kav[a] = s.koy(a, 690 - dw * KV / 2, (a === 'kavanoz-bos' ? 595 : 585) - s.olcu(a)[1] * KV, KV, 12); kav[a].style.opacity = a === 'kavanoz-dolu' ? '1' : '0'; }
  const kisi = KIM.map((q, i) => { const k = new Kisi(s, q.ad, q.ad === 'lokum' || q.ad === 'arda' ? ['', 'yakalandi'] : [''], q.boy / s.olcu(q.ad)[1]).golgeli(s.olcu(q.ad)[0] * q.boy / s.olcu(q.ad)[1] * .86); k.poz(''); k.koy(yerX(i), q.y); k.el.dataset.ad = q.ad; return k; });
  let n = 0, j = 0, mesgul = true, yanlis = 0, duran = KIM.map(() => true), kartlar: HTMLDivElement[] = [];
  const uyar = (i: number): boolean => { const [a, varMi] = TUR[n].ipucu[j]; return KIM[i].olan.includes(a) === varMi; }, kalan = (): number[] => KIM.map((_, i) => i).filter((i) => duran[i]), fazla = (): number[] => kalan().filter((i) => !uyar(i));
  function ipucu(): void {
    const [a, varMi] = TUR[n].ipucu[j], e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: j * (PA + 10) + 'px', top: '0', width: PA + 'px', height: PA + 'px' }); pano.append(e); kartlar.push(e);
    const tam = (r: HTMLElement, x: number, y: number, w: number, h: number): void => { Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x + 'px', top: y + 'px', width: w + 'px', height: h ? h + 'px' : 'auto' }); }; tam(s.resim('boru/pano', e), 0, 0, PA, PA);
    const [w, h] = s.olcu(a), o = 172 / Math.max(w, h); tam(s.resim(a, e), (PA - w * o) / 2, (PA - h * o) / 2, w * o, h * o); const m = s.resim(varMi ? 'saklambac/tik' : 'ada/x', e); if (varMi) tam(m, PA - 120, PA - 110, 130, 0); else tam(m, PA - 128, PA - 128, 125, 125); belir(e, 320); kartlar.slice(0, -1).forEach((k) => { k.style.opacity = '.55'; });
  }
  const soruAd = (): string => `hi-${TUR[n].ipucu[j][0]}-${TUR[n].ipucu[j][1] ? 'var' : 'yok'}`;
  async function sor(): Promise<void> { ipucu(); bagir(1500); mesgul = false; s.sonra(700, () => s.cagir()); await s.anlat(soruAd(), true); }
  async function calindi(ilk: boolean): Promise<void> {
    const dolu = kav['kavanoz-dolu'], bos = kav['kavanoz-bos']; dolu.style.opacity = '1'; bos.style.opacity = '0'; if (!ilk) { belir(dolu, 250); await s.bekle(350); }
    const soz = s.anlat(ilk ? 'hi-basla' : 'hi-yine'); for (let i = 0; i < 3; i++) { efekt('ham', 1 + i * .12); await s.biter(dolu.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], { duration: 170 })); }
    dolu.style.opacity = '0'; bos.style.opacity = '1'; kisi.forEach((k) => salla(k.el, 3)); await soz; s.acilis = 'yok'; await sor();
  }
  async function evine(i: number): Promise<void> { const k = kisi[i], x = i < 3 ? -300 : 3020; await k.zipla(80); const h = k.poz('').animate([{ translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }], { duration: 220, iterations: Infinity }); efekt('kos', 1.2); await k.git([x, k.y], 380 + Math.abs(x - k.x) * .42); h.cancel(); if (!duran[i]) k.gizle(); }
  /** Kalanlar boşluğu kapatır: papağanı örtmeden, halıda yan yana dizilir. */
  async function toplan(): Promise<void> { const l = kalan(), orta = l.length > 2 ? 1600 : 1740; efekt('kos', 1.1); await Promise.all(l.map(async (i, q) => { const k = kisi[i], h = k.poz('').animate([{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 200, iterations: 2 }); await k.git([orta + (q - (l.length - 1) / 2) * 410, k.y], 400); h.cancel(); })); }
  async function yolla(i: number): Promise<void> {
    duran[i] = false; yanlis = 0; efekt(KIM[i].ses, KIM[i].perde); efekt('hop'); kisi[i].el.classList.remove('ipucu'); const gitti = evine(i); if (fazla().length) return;
    mesgul = true; efekt('tik'); j++; if (j < TUR[n].ipucu.length) { await Promise.all([s.anlat('hi-iyi'), s.bekle(1300), gitti.then(toplan)]); await sor(); return; }
    // tek kişi kaldı: ağzı kurabiye dolu!
    await gitti; const c = kisi[KIM.findIndex((q) => q.ad === TUR[n].suclu)]; const cy = c.y; c.sira(1450); c.el.style.transition = 'scale .4s'; c.el.style.scale = '1.2'; await c.git([1640, 1420], 420); c.yere('yakalandi'); efekt('ham'); s.sonra(250, () => efekt('gegir')); s.sonra(600, () => efekt('gul2')); s.tikSahne(1912, 760, 150); await Promise.all([s.anlat('hi-oldu' + (n + 1)), s.bekle(1700)]); n++; j = 0; c.el.style.scale = '1'; c.sira(cy);
    s.sahne.querySelectorAll(':scope > img[src$="/tik.webp"]').forEach((q) => q.remove()); kartlar.forEach((e) => e.remove()); kartlar = [];
    if (n === TUR.length) {
      s.bitti = true; efekt('pof'); kav['kavanoz-dolu'].style.opacity = '1'; kav['kavanoz-bos'].style.opacity = '0'; belir(kav['kavanoz-dolu'], 350); const b = s.anlat('hi-bitti'); s.sonra(300, () => efekt('yasasin'));
      kisi.forEach((k, q) => { const y = KIM[q].y; if (k === c) { void k.git([yerX(q), y], 420); return; } k.koy(q < 3 ? -200 : 2920, y); void k.git([yerX(q), y], 620).then(() => k.zipla(70)); }); await s.bekle(1500); s.tamamla(); await b; return;
    }
    c.poz(''); duran = KIM.map(() => true); efekt('kos'); await Promise.all(kisi.map(async (k, q) => { if (k !== c) k.koy(q < 3 ? -200 : 2920, KIM[q].y); await k.git([yerX(q), KIM[q].y], 520); })); await calindi(false);
  }
  async function itiraz(i: number): Promise<void> {
    yanlis++; const k = kisi[i]; efekt(KIM[i].ses, KIM[i].perde); s.sonra(180, () => efekt('tukur')); void s.biter(k.el.animate([{ translate: '0 0' }, { translate: '-24px 0' }, { translate: '24px 0' }, { translate: '-16px 0' }, { translate: '0 0' }], { duration: 420 })); void s.biter(kartlar[j].animate([{ scale: '1' }, { scale: '1.3' }, { scale: '1' }, { scale: '1.2' }, { scale: '1' }], { duration: 800 }));
    await Promise.race([s.anlat('hi-dur'), s.bekle(1800)]); if (mesgul) return; s.soru = soruAd(); const d = fazla()[0]; if (yanlis < 2 || d === undefined) return; const q = kisi[d]; q.el.classList.add('ipucu'); s.sonra(2050, () => q.el.classList.remove('ipucu')); if (yanlis >= 3) { const p = s.ekranda(q.x, q.y - KIM[d].boy * .45); void s.elGoster([p[0], p[1] + 60], p); }
  }
  dokun(s, (x, y) => {
    if (mesgul) return; s.el.querySelector('.el')?.remove(); const i = kalan().find((q) => Math.abs(x - kisi[q].x) < 165 && y > KIM[q].y - KIM[q].boy - 30); if (i !== undefined) { if (uyar(i)) void itiraz(i); else void yolla(i); return; }
    if (Math.hypot(x - PX, y - PY + 570) < 260 || (x > 1270 && y < 520 && y > 210)) { bagir(1200); void s.anlat(soruAd(), true); } else if (Math.abs(x - 690) < 200 && y < 660) { efekt('tukur'); salla(kav['kavanoz-bos'], 6); } else { efekt('al'); s.cagir(); }
  });
  s.cagir = () => { if (!mesgul) s.sirayla(kalan().map((i) => kisi[i].el)); };
  return () => { s.acilis = 'sozlu'; return calindi(true); };
}
export const hirsiz: Tanim = { ad: 'Kurabiyeyi Kim Yedi?', klasor: 'hirsiz', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
