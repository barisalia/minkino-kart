import { efekt } from './ses';
import { belir, golgeKoy, kutu, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Muzip Ayna: ayna bazı şeyleri yanlış gösterir (bıyıklı Can, donlu lamba…), çocuk bulup düzeltir. Sonra ayna hapşırır;
 * dökülen eşyalar aynadaki yerine konur: aynaya yakın olan aynada da yakın, uzak olan uzaktır.
 */
const M = 1360;
interface Sey { ad: string; yanlis?: string; x: number; y: number; h: number; doner?: boolean; /** gölgesinin eni */ g?: number }
const SEYLER: Sey[] = [
  { ad: 'kargo/bisiklet', x: 170, y: 1300, h: 330, g: 330 }, { ad: 'kargo/tablo', x: 830, y: 620, h: 250, doner: true }, { ad: 'lamba', yanlis: 'lamba-don', x: 490, y: 1235, h: 690, g: 200 }, { ad: 'kaktus', yanlis: 'kaktus-sapka', x: 735, y: 1250, h: 400, g: 190 },
  { ad: 'sandalye', x: 1215, y: 1250, h: 380, g: 230 }, { ad: 'can', yanlis: 'can-biyik', x: 985, y: 1300, h: 640, g: 240 }, { ad: 'ayi', yanlis: 'ayi-emzik', x: 600, y: 1375, h: 310, g: 230 }, { ad: 'kedi', yanlis: 'kedi-gozluk', x: 835, y: 1385, h: 280, g: 190 }, { ad: 'araba', x: 1140, y: 1385, h: 165, g: 260 },
];
const DOKULEN = ['araba', 'kaktus', 'sandalye', 'ayi'], TX = [910, 1210, 1510, 1810], TY = 1505, TB = 180;
interface Yansi { q: Sey; asil: HTMLDivElement; el: HTMLDivElement; dogru: HTMLImageElement; kotu: HTMLImageElement | null; yanlis: boolean; bos: boolean; w: number; o: number; golge: HTMLImageElement | null }

function kur(s: Sayfa): () => Promise<void> {
  const nokta = (x: number, y: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(Math.round(z)) }); s.sahne.append(e); return e; };
  const tek = (ad: string, ana: HTMLElement, o: number, ters: boolean): HTMLImageElement => { const r = s.resim(ad, ana), [w, h] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: -w * o / 2 + 'px', top: -h * o + 'px', transform: ters ? 'scaleX(-1)' : '' }); return r; };
  // w: dokunma ve taşıma eni; Kino'nun yanlara açılan kulakları arkasındaki sandalyeyi kapatmasın.
  const hepsi = SEYLER.map((q): Yansi => {
    const [w, h] = s.olcu(q.ad), o = q.h / h, asil = nokta(q.x, q.y, q.y), el = nokta(2 * M - q.x, q.y, q.y); tek(q.ad, asil, o, false); const dogru = tek(q.ad, el, o, true); let kotu: HTMLImageElement | null = null;
    if (q.yanlis) kotu = tek(q.yanlis, el, o, true); else if (q.doner) { kotu = tek(q.ad, el, o, true); kotu.style.transform = 'scale(-1,-1)'; } if (kotu) dogru.style.opacity = '0'; el.dataset.ad = q.ad;
    return { q, asil, el, dogru, kotu, yanlis: !!kotu, bos: false, w: w * o * (q.ad === 'can' ? .6 : 1), o, golge: q.g ? (golgeKoy(s, q.x, q.y - 8, q.g, 1200), golgeKoy(s, 2 * M - q.x, q.y - 8, q.g, 1200)) : null };
  });
  { const [cw, ch] = s.olcu('cerceve'), co = 1560 / ch; s.koy('cerceve', M - cw * co / 2, -15, co, 1450); }
  const al = (ad: string): Yansi => hepsi.find((y) => y.q.ad === ad)!;
  const [tw, th] = s.olcu('kopru/tepsi'), tepsi = s.koy('kopru/tepsi', M - 660, 1440, 1320 / tw, 1500); tepsi.style.height = th * 1320 / tw * .5 + 'px'; tepsi.style.visibility = 'hidden';
  const kart = {} as Record<string, HTMLImageElement>; DOKULEN.forEach((a, i) => { const [w, h] = s.olcu(a), o = TB / Math.max(w, h); kart[a] = s.koy(a, TX[i] - w * o / 2, TY - h * o, o, 1600); kart[a].style.visibility = 'hidden'; });
  let mesgul = true, tur = 1, yanlisSay = 0, bulunan = 0, konan = 0;
  const ikisi = (y: Yansi, aci = 7): void => { salla(y.asil, aci); if (!y.bos) salla(y.el, -aci); };
  const vurulan = (x: number, yy: number, ayna: boolean): Yansi | null => { let en: Yansi | null = null, az = 45; for (const y of hepsi) { if (ayna && y.bos) continue; const ox = ayna ? 2 * M - y.q.x : y.q.x, u = Math.max(0, Math.hypot(Math.max(0, Math.abs(x - ox) - y.w / 2), Math.max(0, Math.abs(yy - y.q.y + y.q.h / 2) - y.q.h / 2)) - (y.yanlis && ayna ? 12 : 0)) - y.q.y / 1000; if (u < az) { az = u; en = y; } } return en; };
  async function duzelt(y: Yansi): Promise<void> {
    mesgul = true; y.yanlis = false; bulunan++; yanlisSay = 0; y.el.classList.remove('ipucu'); efekt('pof'); await s.biter(y.el.animate([{ scale: '1' }, { scale: '1.25 .7' }, { scale: '.6 1.2' }], { duration: 190 })); y.kotu!.style.opacity = '0'; y.dogru.style.opacity = '1'; belir(y.el, 260); s.tikSahne(2 * M - y.q.x, y.q.y - y.q.h - 10, 130).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }); s.sonra(120, () => efekt(bulunan % 2 ? 'gul1' : 'gul2'));
    const soz = s.anlat('ay-' + y.q.ad.replace('kargo/', '')); if (bulunan < 6) { s.sonra(260, () => { mesgul = false; }); await soz; return; } await Promise.all([soz, s.bekle(700)]); await hapsir();
  }
  /** Ayna hapşırır, eşyalar tepsiye dökülür. */
  async function hapsir(): Promise<void> {
    tur = 2; mesgul = true; const soz = s.anlat('ay-hapsu'); for (const y of hepsi) void s.biter(y.el.animate([{ translate: '0 0' }, { translate: '22px 0' }, { translate: '-16px 0' }, { translate: '12px 0' }, { translate: '0 0' }], { duration: 420 })); efekt('ruzgar'); await s.bekle(420); efekt('pof'); tepsi.style.visibility = 'visible'; void s.biter(tepsi.animate([{ transform: 'translateY(220px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }));
    await Promise.all(DOKULEN.map(async (a, i) => { const y = al(a), ox = 2 * M - y.q.x; y.bos = true; await s.bekle(i * 90); if (y.golge) y.golge.style.visibility = 'hidden'; y.el.style.zIndex = '1700'; await s.biter(y.el.animate([{ transform: 'none' }, { transform: `translate(${(TX[i] - ox) * .5}px,-320px) rotate(160deg) scale(.8)` }, { transform: `translate(${TX[i] - ox}px,${TY - y.q.y}px) rotate(360deg) scale(${TB / Math.max(y.w, y.q.h)})` }], { duration: 620, easing: 'ease-in-out' })); y.el.style.visibility = 'hidden'; y.el.style.zIndex = String(y.q.y); kart[a].style.visibility = 'visible'; efekt('birak', 1 + i * .08); }));
    await soz; mesgul = false; s.cagir(); await s.anlat('ay-2', true);
  }
  async function koyBak(a: string, x: number, u: Ucan): Promise<void> {
    mesgul = true; const y = al(a), ox = 2 * M - y.q.x;
    if (Math.abs(x - ox) < 165) {
      await u.git(ox, y.q.y - y.q.h / 2, 1, 130); u.kaldir(); kart[a].style.visibility = 'hidden'; y.bos = false; y.el.style.visibility = 'visible'; if (y.golge) y.golge.style.visibility = 'visible'; konan++; yanlisSay = 0; efekt('in'); void s.biter(y.dogru.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }], { duration: 260 })); s.sonra(240, () => ikisi(y, 5)); s.tikSahne(ox, y.q.y - y.q.h - 10, 130).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' });
      const soz = s.anlat('ay-kondu' + konan); if (konan < DOKULEN.length) { await s.bekle(250); mesgul = false; await soz; return; }
      s.bitti = true; void s.biter(tepsi.animate([{ transform: 'none' }, { transform: 'translateY(220px)' }], { duration: 260, fill: 'forwards' })); await Promise.all([soz, s.bekle(500)]); const c = al('can'); efekt('pof'); c.dogru.style.opacity = '0'; c.kotu!.style.opacity = '1'; void s.anlat('ay-bitti'); s.sonra(200, () => efekt('yasasin'));
      for (const k of hepsi) for (const e of [k.asil, k.el]) void s.biter(e.animate([{ translate: '0 0' }, { translate: '0 -46px' }, { translate: '0 0' }], { duration: 420, iterations: 2, delay: (k.q.x % 5) * 50 })); await s.bekle(1300); s.tamamla(); return;
    }
    // yanlış yer: ayna eşyayı geri tükürür
    yanlisSay++; await u.git(x, y.q.y - y.q.h / 2, 1, 130); efekt('boing'); salla(al('can').asil, 6); salla(al('can').el, -6); s.sonra(150, () => efekt('gul1')); const soz = s.anlat('ay-yok'); await u.don(520); await Promise.race([soz, s.bekle(1500)]); mesgul = false;
    if (yanlisSay < 2) return; y.asil.classList.add('ipucu'); s.sonra(2050, () => y.asil.classList.remove('ipucu')); if (yanlisSay >= 3) { const b = kutu(kart[a]); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(ox, y.q.y - y.q.h / 2)); }
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul || tur < 2 || y < TY - TB - 60) return null; let en: string | null = null, az = 150; DOKULEN.forEach((a, i) => { const u = Math.abs(x - TX[i]); if (kart[a].style.visibility === 'visible' && u < az) { az = u; en = a; } }); return en; },
    cizim: (a) => ({ ad: a, en: al(a).w * s.oran, kaynak: kart[a], kalk: .7 }),
    tut: () => s.sahne.classList.add('tutuyor'), ust: (a) => { if (!a) s.sahne.classList.remove('tutuyor'); },
    birak: (a, x, y, u) => { if (x > M + 20 && y < TY - 60) void koyBak(a, x, u); else void u.don(); },
    bos: (_, x, y) => {
      if (mesgul) return; const ayna = x > M, v = vurulan(x, y, ayna); if (!v) { efekt('al'); s.cagir(); return; }
      if (ayna && v.yanlis) { void duzelt(v); return; } ikisi(v); efekt(v.q.ad === 'kedi' ? 'kopek' : v.q.ad === 'can' ? 'gul1' : v.q.ad === 'araba' ? 'korna' : 'tukur');
      if (tur === 1 && ayna) { yanlisSay++; void s.anlat('ay-ayni'); if (yanlisSay >= 2) { const k = hepsi.find((q) => q.yanlis)!; k.el.classList.add('ipucu'); s.sonra(2050, () => k.el.classList.remove('ipucu')); if (yanlisSay >= 3) { const p = s.ekranda(2 * M - k.q.x, k.q.y - k.q.h / 2); void s.elGoster(p, p); } } }
    },
  });
  s.surukle = () => tur !== 1; s.elNesne = () => (mesgul ? [] : hepsi.filter((y) => !y.yanlis && y.q.x > 300).map((y) => y.el)); // farkı kendisi bulur
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; if (tur === 1) s.sirayla(hepsi.filter((y) => y.q.x > 300).map((y) => y.el)); else s.sirayla(DOKULEN.filter((a) => kart[a].style.visibility === 'visible').map((a) => kart[a])); };
  return async () => { hepsi.forEach((y, i) => { belir(y.asil, 260, i * 45); belir(y.el, 260, i * 45); }); s.sahne.querySelectorAll('.yer-golge').forEach((g, i) => g.animate([{ scale: '0' }, { scale: '1' }], { duration: 260, delay: (i >> 1) * 45, fill: 'backwards' })); efekt('pof'); mesgul = false; s.sonra(700, () => s.cagir()); await s.anlat('ay-basla'); if (bulunan === 0 && !mesgul) await s.anlat('ay-1', true); else if (tur === 1) s.soru = 'ay-1'; };
}
export const ayna: Tanim = { ad: 'Muzip Ayna', klasor: 'ayna', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: 1, kur };
