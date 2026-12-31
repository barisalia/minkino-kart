import { efekt } from './ses';
import { belir, dokun, kareler, Kisi, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Kim Çıktı? (3 yaş): çocuk istediği yumurtayı tıklatır; kabuk çatlar, içinden bakan gözler görünür, yavru çıkar.
 * Yavruyu annesine götürür; yanlış anne şaşırıp yavruyu geri yollar. Sonda dev yumurtadan Lokum çıkar.
 */
const YAVRU = ['tavuk', 'kaplumbaga', 'timsah'] as const;
type Hayvan = (typeof YAVRU)[number];
const YAVRUSU: Record<Hayvan, string> = { tavuk: 'civciv', kaplumbaga: 'kaplumbagacik', timsah: 'timsahcik' };
const ANNE: Record<Hayvan, [number, number]> = { tavuk: [600, 1000], kaplumbaga: [1330, 990], timsah: [2090, 960] };
/** Yumurtalar hiçbir zaman kendi annesinin önünde durmaz. */
const DIZI: Hayvan[][] = [['timsah', 'tavuk', 'kaplumbaga'], ['kaplumbaga', 'timsah', 'tavuk']];
const YX = [640, 1360, 2080], YY = 1440, OLC = .95, ANNEOLC = .8, DEVOLC = .62, DEVX = 1750;

function kur(s: Sayfa): () => Promise<void> {
  const dizi = DIZI[Math.floor(Math.random() * DIZI.length)], anne = {} as Record<Hayvan, Kisi>, yavru = {} as Record<Hayvan, Kisi>, vurus: Partial<Record<Hayvan, number>> = {};
  const cikti = new Set<Hayvan>(), evde = new Set<Hayvan>(); let mesgul = true, yanlis = 0, dev = -1;
  for (const h of YAVRU) { const [x, y] = ANNE[h]; anne[h] = new Kisi(s, h, ['bekler', 'sasar', 'sarilir'], ANNEOLC); if (h !== 'timsah') anne[h].golgeli(430, 0, 4, .16); anne[h].poz('bekler'); anne[h].koy(x, y, 200); }
  dizi.forEach((h, i) => { const y = YAVRUSU[h]; yavru[h] = new Kisi(s, '', [`yumurta-${h}`, `yumurta-${h}-catlak`, `${y}-cikar`, `${y}-dur`], OLC).golgeli(250); yavru[h].poz(`yumurta-${h}`); yavru[h].koy(YX[i], YY, 600); });
  const lokum = new Kisi(s, '', ['dev-yumurta', 'dev-yumurta-catlak', 'lokum-cikar'], DEVOLC).golgeli(400); lokum.poz('dev-yumurta'); lokum.koy(DEVX, 1470, 700); lokum.gizle();
  const yeri = (h: Hayvan): [number, number] => [yavru[h].x, YY - 190];
  /** Yumurta tıklanınca: sallanır, çatlar, açılır. */
  async function tikla(k: Kisi, n: number, catlak: string, cikar: string): Promise<void> {
    efekt(n === 1 ? 'kapi' : 'catla'); const el = k.poz(n >= 2 ? (n === 2 ? catlak : cikar) : k.simdi);
    if (n < 3) await s.biter(el.animate([{ transform: 'none' }, { transform: `rotate(${-6 - n * 3}deg)` }, { transform: `rotate(${6 + n * 3}deg)` }, { transform: `rotate(${-4 - n}deg)` }, { transform: 'none' }], { duration: 380 }));
    else { efekt('pof', .7); await s.biter(el.animate([{ transform: 'scale(1.1,.7)' }, { transform: 'scale(.92,1.14) translateY(-40px)', offset: .4 }, { transform: 'scale(1.05,.95)', offset: .75 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' })); }
  }
  async function vur(h: Hayvan): Promise<void> {
    mesgul = true; const n = vurus[h] = (vurus[h] ?? 0) + 1, y = YAVRUSU[h]; await tikla(yavru[h], n, `yumurta-${h}-catlak`, `${y}-cikar`); if (n < 3) { mesgul = false; return; }
    if (h === 'tavuk') efekt('kus'); await s.anlat('ym-cik-' + h); cikti.add(h); await yavru[h].zipla(120, `${y}-dur`); mesgul = false; s.cagir(); await s.anlat('ym-anne', true);
    if (cikti.size === 1 && !evde.size && !yanlis && !tutucu.tutulan && !mesgul) void s.elGoster(s.ekranda(...yeri(h)), s.ekranda(yavru[h].x, 760));
  }
  async function gotur(h: Hayvan, a: Hayvan, u: Ucan): Promise<void> {
    mesgul = true; const [ax, ay] = ANNE[a], k = anne[a], y = YAVRUSU[h]; await u.git(ax + 210, ay - 130, .8, 150);
    if (a !== h) {
      yanlis++; u.kaldir(); yavru[h].poz(`${y}-dur`); const [x0, y0] = [yavru[h].x, YY]; yavru[h].koy(ax + 230, ay + 60, 640); k.yere('sasar', false); efekt(a === 'tavuk' ? 'tavuk' : h === 'timsah' ? 'ham' : 'boing');
      if (h === 'timsah') yavru[h].poz(`${y}-dur`).animate([{ scale: '1' }, { scale: '1.12 .86' }, { scale: '.94 1.1' }, { scale: '1' }], { duration: 260, iterations: 3 });
      k.el.animate([{ translate: '0 0' }, { translate: '-16px -26px' }, { translate: '12px 0' }, { translate: '0 0' }], { duration: 420 }); await s.anlat('ym-yanlis-' + a);
      await yavru[h].git([x0, y0], 620, ay - 300); yavru[h].sira(600); yavru[h].yere(`${y}-dur`); k.poz('bekler'); mesgul = false; s.cagir();
      if (yanlis > 1) void s.elGoster(s.ekranda(...yeri(h)), s.ekranda(ANNE[h][0], ANNE[h][1] - 250)); await s.anlat('ym-anne', true); return;
    }
    yanlis = 0; u.kaldir(); yavru[h].gizle(); evde.add(h); k.yere('sarilir', false); efekt(h === 'tavuk' ? 'tavuk' : 'boing', .8); s.tikSahne(h === 'timsah' ? ax - 320 : ax + 220, ay - 560, 170).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
    await s.anlat('ym-sar-' + h); if (evde.size === 3) { await devGelsin(); return; } mesgul = false; s.cagir(); s.soru = cikti.size > evde.size ? 'ym-anne' : 'ym-1'; if (cikti.size === evde.size) await s.anlat('ym-1', true);
  }
  async function devGelsin(): Promise<void> {
    efekt('tukur'); lokum.koy(DEVX, 1470, 700); const z = s.anlat('ym-dev', true); const el = lokum.poz('dev-yumurta'), h = s.olcu('dev-yumurta')[1] * DEVOLC; el.style.transformOrigin = '50% 50%';
    await kareler(s, 1500, (t) => { const q = 1 - (1 - t) ** 2, d = -2100 * (1 - q); lokum.el.style.translate = d + 'px 0'; el.style.transform = `rotate(${d / (h * Math.PI) * 360}deg)`; }); lokum.el.style.translate = ''; el.style.transform = ''; el.style.transformOrigin = ''; efekt('gum', .6); lokum.yere('dev-yumurta', false);
    dev = 0; mesgul = false; s.cagir(); await z;
  }
  async function devVur(): Promise<void> {
    mesgul = true; await tikla(lokum, ++dev, 'dev-yumurta-catlak', 'lokum-cikar'); if (dev < 3) { mesgul = false; return; }
    s.bitti = true; for (const h of YAVRU) anne[h].el.animate([{ translate: '0 0' }, { translate: '0 -36px' }, { translate: '0 0' }], { duration: 360 }); await s.anlat('ym-lokum'); efekt('yasasin', 1.1); const z = s.anlat('ym-bitti'); void lokum.zipla(70); await s.bekle(1500); s.tamamla(); await z;
  }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => mesgul ? null : YAVRU.find((h) => cikti.has(h) && !evde.has(h) && Math.abs(x - yavru[h].x) < 230 && y > YY - 490 && y < YY + 60) ?? null,
    cizim: (h) => { const ad = `${YAVRUSU[h as Hayvan]}-dur`; return { ad, en: s.olcu(ad)[0] * OLC * s.oran, kaynak: yavru[h as Hayvan].el, kalk: .5 }; },
    tut: () => {}, ust: (h, x, y) => { for (const a of YAVRU) anne[a].el.classList.toggle('parlak', !!h && !evde.has(a) && ustunde(a, x, y)); },
    birak: (h, x, y, u) => { const a = YAVRU.find((k) => !evde.has(k) && ustunde(k, x, y)); if (!a || mesgul) void u.don(); else void gotur(h as Hayvan, a, u); },
  });
  const ustunde = (a: Hayvan, x: number, y: number): boolean => Math.abs(x - ANNE[a][0]) < 350 && y > 330 && y < 1060;
  dokun(s, (x, y) => {
    if (mesgul || tutucu.tutulan) return; if (dev >= 0) { if (Math.abs(x - DEVX) < 400 && y > 700) void devVur(); return; }
    const h = dizi.find((k, i) => !cikti.has(k) && Math.abs(x - YX[i]) < 230 && y > YY - 460); if (h) void vur(h);
  });
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; s.sirayla(dev >= 0 ? [lokum.poz(lokum.simdi)] : dizi.filter((h) => !evde.has(h)).map((h) => yavru[h].poz(yavru[h].simdi))); };
  s.elYolu = () => {
    if (mesgul) return null; if (dev >= 0) return [[DEVX, 1250]]; const h = dizi.find((k) => cikti.has(k) && !evde.has(k)); if (h) return [yeri(h), [ANNE[h][0], ANNE[h][1] - 250]];
    const i = dizi.findIndex((k) => !cikti.has(k)); return i < 0 ? null : [[YX[i], YY - 200]];
  };
  return async () => { dizi.forEach((h, i) => belir(yavru[h].poz(`yumurta-${h}`), 360, i * 160)); mesgul = false; await s.giris('ym-basla', 'ym-1'); };
}
export const yumurta: Tanim = { ad: 'Kim Çıktı?', klasor: 'yumurta', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, bitisUst: true, kur };
