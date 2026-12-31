import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { parmak, sinirla, yay, yumusak } from './tatli';
import { golgeKoy, kareler, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Tünelden Kim Çıktı? (2 yaş, Tatlı Adımlar): üç yolcu bekler, çocuk birini vagona bindirir, treni parmağıyla iter. Tren tepenin içine girer, içeriden kıkırdama gelir.
 * Öbür uçtan çıkan yolcu değişmiştir: Zıpzıp kurum içinde, Bulut'un başında yuva, Kino'nun omzunda Lokum. Dünya bir bütün kayar, kamera treni izler.
 */
type Kim = 'kino' | 'zipzip' | 'bulut';
const KIM: Kim[] = ['kino', 'zipzip', 'bulut'], YERI: Record<Kim, number> = { kino: 480, zipzip: 800, bulut: 1090 }, YAKA = 1500, RAY = 1338, T0 = 1610, LOKO = 575, TEPE = 2760, TEPE_EN = 2196, CIKIS = 5420, OTUR = RAY - 128;
function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni } = sozSirasi(s), dunya = document.createElement('div'); dunya.className = 'dunya'; Object.assign(dunya.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0' }); s.sahne.append(dunya);
  // Fon yan yana, biri aynada: ekler görünmez.
  const parca = [0, 1, 2].map((i) => { const r = s.resim('fon', dunya); Object.assign(r.style, { position: 'absolute', transform: i % 2 ? 'scaleX(-1)' : '', zIndex: '1' }); return r; });
  s.yerlesince = () => { const f = (s.sahne.firstElementChild as HTMLElement).style; parca.forEach((r, i) => Object.assign(r.style, { left: i * 2718 + 'px', top: f.top, width: '2720px', height: f.height })); };
  const tasi = (e: HTMLElement): HTMLElement => { dunya.append(e); return e; };
  const kisi = Object.fromEntries(KIM.map((k) => { const q = new TuvalKisi(s, k === 'kino' ? { var: 'file/kino-dur', oldu: 'kino-lokum' } : { var: k + '-var', oldu: k + '-oldu' }, 'var', k === 'kino' ? .62 : .95).koy(YERI[k], YAKA, 900); q.poz('var'); tasi(golgeKoy(s, YERI[k], YAKA - 8, 270, 880, .18)).dataset.kim = k; tasi(q.el); return [k, q]; })) as Record<Kim, TuvalKisi>;
  const golge = (k: Kim, v: boolean): void => { dunya.querySelector<HTMLElement>(`.yer-golge[data-kim=${k}]`)!.style.opacity = v ? '' : '.0015'; };
  const vagon = new TuvalKisi(s, { v: 'vagon' }, 'v').koy(T0, RAY, 510), loko = new TuvalKisi(s, { l: 'lokomotif' }, 'l').koy(T0 + LOKO, RAY, 520), tepe = s.koy('tepe', TEPE, RAY + 14 - 819, .95, 700); for (const q of [vagon, loko]) tasi(q.el); tasi(tepe); vagon.poz('v'); loko.poz('l');
  let T = T0, v = 0, kam = 0, mesgul = true, yolcu: Kim | null = null, giden = false, comel = 0, onceki = 0, sonX = 0, tutar = false, adim = 0; const oldu = new Set<Kim>();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : yolcu ? 'sur' : 'sec', mesgul: mesgul ? '1' : '0', yolcu: yolcu ?? '', oldu: [...oldu].join('+'), kam: String(Math.round(kam)), tren: String(Math.round(T)) }); };
  const kamera = (x: number): void => { kam = x; dunya.style.transform = `translateX(${-x}px)`; };
  function trenKoy(): void { const sal = Math.sin(T / 46) * Math.min(1, Math.abs(v) / .35); vagon.koy(T, RAY); loko.koy(T + LOKO, RAY); vagon.bas(0, 0, 0, -5 * Math.abs(sal)); loko.bas(0, 0, 0, -5 * Math.abs(Math.sin(T / 46 + 1)) * Math.min(1, Math.abs(v) / .35)); if (yolcu) { const k = kisi[yolcu]; k.koy(T - 10, OTUR, 500); k.bas(.05 * comel, -(yolcu === 'kino' && k.simdi === 'oldu' ? .36 : .25) * comel, 1.6 * sal, -9 * Math.abs(sal)); } }
  const izle = (): number => sinirla(T - 1250, 0, CIKIS - 1360);

  async function bin(k: Kim): Promise<void> {
    mesgul = true; yaz(); s.sirayla([]); const q = kisi[k], x0 = q.x; golge(k, false); efekt('hop', 1.1); q.el.style.zIndex = '950';
    await kareler(s, 560, (t) => { q.koy(x0 + (T - 10 - x0) * t, YAKA + (OTUR - YAKA) * t); q.bas(0, 0, 5 * Math.sin(t * Math.PI), -300 * 4 * t * (1 - t)); if (t > .6) q.el.style.zIndex = '500'; }); yolcu = k; comel = 0; efekt('gum-tahta', 1.1, .7); await kareler(s, 380, (t) => { const a = yay(t, 1.7); vagon.bas(.02 * a, -.07 * a); q.bas(.04 * a, -.08 * a); }); vagon.duz(); q.duz(); efekt('korna', 1.1, .7); mesgul = false; yaz(); s.cagir();
  }
  /** İtilen tren hızlanır; tünelin ağzına varınca gerisini kendisi gider. */
  const dongu = (an: number): void => {
    if (!s.yasiyor) return; requestAnimationFrame(dongu); const dt = Math.min(50, an - onceki); onceki = an; if (!yolcu || mesgul || giden) return;
    T = Math.max(T0, T + v * dt); v *= Math.exp(-dt / 900); if (Math.abs(v) < .02) v = 0; if (Math.abs(v) > .1 && T - adim > 150) { adim = T; efekt('tiktak', 1.5, .4); efekt('kos', .8, .35); } trenKoy(); kamera(kam + (izle() - kam) * .12); if (T + LOKO > TEPE - 60) { giden = true; void gec(); } if (v) yaz();
  };
  async function gec(): Promise<void> {
    mesgul = true; tutar = false; yaz(); const k = yolcu!; efekt('korna', .95, .8); const a = T, ic = TEPE + TEPE_EN / 2 - LOKO / 2; let ses = 0;
    await kareler(s, 1500, (t) => { T = a + (ic - a) * t; v = .9; comel = sinirla((T + 420 - TEPE) / 330, 0, 1); trenKoy(); kamera(kam + (izle() - kam) * .12); if (T - ses > 200) { ses = T; efekt('kos', .8, .35); } });
    // Karanlıkta bir şeyler olur: tepe hoplar, kıkırdama gelir.
    kisi[k].el.style.visibility = 'hidden'; void yeni('tu-karanlik'); void kareler(s, 500, () => kamera(kam + (ic - 1360 - kam) * .12)); await s.bekle(500); for (let i = 0; i < 3; i++) { efekt(k === 'zipzip' ? 'pof' : k === 'bulut' ? 'civciv' : 'boing', .9 + i * .15, .9); if (i === 1) efekt('gul2', 1.1, .7); tepe.style.transformOrigin = '50% 100%'; await kareler(s, 440, (t) => { const q = yay(t, 1.6); tepe.style.transform = `skewX(${(i % 2 ? 3 : -3) * q}deg) scale(${1 - .02 * q},${1 + .07 * q})`; }); } tepe.style.transform = '';
    kisi[k].poz('oldu'); kisi[k].el.style.visibility = 'visible'; void de('tu-geliyor'); efekt('korna', 1.05, .8); const b = T; ses = 0;
    await kareler(s, 1900, (t) => { T = b + (CIKIS - b) * (1 - (1 - t) ** 1.7); v = .9 * (1 - t); comel = 1 - sinirla((T - 400 - (TEPE + TEPE_EN - 200)) / 260, 0, 1); trenKoy(); kamera(kam + (izle() - kam) * .13); if (T - ses > 220) { ses = T; efekt('kos', .85, .35); } }); v = 0; comel = 0; trenKoy(); yaz();
    void yeni(k === 'kino' ? 'tu-cee' : 'tu-bak'); efekt(k === 'zipzip' ? 'hapsu' : k === 'bulut' ? 'civciv' : 'gul2', 1, .9); await kareler(s, 1700, (t) => { const q = Math.abs(Math.sin(t * Math.PI * 4)); kisi[k].bas(-.02 * q, .05 * q, 3 * Math.sin(t * Math.PI * 4), -34 * q); kamera(kam + (CIKIS - 1360 - kam) * .06); }); efekt('gul1', 1.1, .8); await s.bekle(500);
    // Tren ekrandan çıkar, kamera durağa döner, tren soldan gelir; yolcu yerine iner.
    const c = T, k0 = kam; efekt('korna2', 1.1, .5); await kareler(s, 850, (t) => { T = c + 2300 * t * t; v = .8; trenKoy(); }); efekt('ruzgar', 1.4, .6); await kareler(s, 900, (t) => kamera(k0 * (1 - yumusak(t)))); kamera(0);
    efekt('korna', 1.2, .4); ses = -9999; await kareler(s, 1300, (t) => { T = -900 + (T0 + 900) * (1 - (1 - t) ** 2); v = .8 * (1 - t); trenKoy(); if (T - ses > 240) { ses = T; efekt('kos', .85, .35); efekt('tiktak', 1.5, .3); } }); v = 0; trenKoy(); const q = kisi[k], x0 = q.x, y0 = q.y; yolcu = null; q.el.style.zIndex = '950'; efekt('hop'); await kareler(s, 520, (t) => { q.koy(x0 + (YERI[k] - x0) * t, y0 + (YAKA - y0) * t); q.bas(0, 0, -5 * Math.sin(t * Math.PI), -260 * 4 * t * (1 - t)); }); golge(k, true); q.el.style.zIndex = '900'; efekt('in'); await kareler(s, 360, (t) => q.bas(.06 * yay(t), -.1 * yay(t))); q.duz();
    oldu.add(k); giden = false; adim = 0; if (oldu.size === 3) { await bitir(); return; } mesgul = false; yaz(); s.cagir();
  }
  async function bitir(): Promise<void> { yaz(); efekt('gul1'); s.sonra(900, () => efekt('gul2', 1.1, .8)); await kareler(s, 2200, (t) => { KIM.forEach((k, i) => { const a = Math.abs(Math.sin(t * Math.PI * 5 + i * .9)) * Math.min(1, (1 - t) * 8); kisi[k].bas(-.02 * a, .04 * a, 0, -70 * a); }); loko.bas(0, .04 * Math.abs(Math.sin(t * Math.PI * 6))); }); loko.duz(); efekt('yasasin'); s.tamamla(); mesgul = false; yaz(); }

  parmak(s, {
    bas(x, y) {
      if (mesgul) return false; if (!yolcu) { const k = KIM.find((q) => Math.abs(YERI[q] - x) < 165 && y > 780); if (s.bitti) { if (k) { efekt('gul2', 1.1); void kareler(s, 480, (t) => kisi[k].bas(0, 0, 0, -80 * Math.sin(t * Math.PI))); } else efekt('korna', 1.1, .6); return false; } if (k && !oldu.has(k)) { void bin(k); return false; } if (k) { efekt('gul2', 1.2, .7); void kareler(s, 480, (t) => kisi[k].bas(0, 0, 0, -60 * Math.sin(t * Math.PI))); return false; } if (x > T0 - 340 && y > 700) { efekt('korna', 1.1, .7); void kareler(s, 420, (t) => loko.bas(0, -.08 * yay(t))); } return false; }
      if (y < 560) return false; tutar = true; sonX = x; return true;
    },
    sur(x) { if (!tutar || mesgul) return; const d = x - sonX; sonX = x; v = sinirla(v + d * .0045, 0, 1.15); },
    kalk(_x, _y, _dx, _dy, dokunus) { tutar = false; if (dokunus && yolcu && !mesgul) { v = 1.15; efekt('korna', 1.1, .7); } else if (yolcu && !mesgul) s.sonra(1500, () => s.cagir()); },
  });
  s.cagir = () => { if (mesgul || s.bitti || tutar || v) return; s.sirayla(yolcu ? [loko.el.firstElementChild as HTMLElement] : KIM.filter((k) => !oldu.has(k)).map((k) => kisi[k].el.firstElementChild as HTMLElement)); };
  s.elYolu = (): [Nokta, Nokta?] | null => { if (mesgul || s.bitti || tutar || v) return null; if (yolcu) { const x = Math.min(T + LOKO - kam, 2050); return [[x - 260, 1130], [x + 260, 1130]]; } const k = KIM.find((q) => !oldu.has(q))!; return [[YERI[k], 1160], [YERI[k], 1200]]; };
  s.her(2100, () => { if (mesgul || yolcu || s.bitti) return; const l = KIM.filter((k) => !oldu.has(k)), k = l[Math.floor(performance.now() / 2100) % l.length]; void kareler(s, 460, (t) => { if (!mesgul) kisi[k].bas(0, 0, 0, -38 * Math.sin(t * Math.PI)); }); });
  requestAnimationFrame(dongu); trenKoy(); kamera(0); yaz(); return async () => { mesgul = false; yaz(); s.cagir(); await s.anlat('tu-kim'); };
}
export const tuneldenKim: Tanim = { ad: 'Tünelden Kim Çıktı?', klasor: 'tunel', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: 1, yan: .5, enAz: [2200, 1420], bitisUst: true, kur };
