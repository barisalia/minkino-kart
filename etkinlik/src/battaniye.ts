import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay } from './tatli';
import { golgeKoy, kareler, type Sayfa, type Tanim } from './sahne';

/**
 * Kısa Battaniye (2 yaş, Tatlı Adımlar): Arda yatakta, battaniyesi minicik. Burnuna çekilince tüyü burnunu gıdıklar, hapşırıp uçurur; ayağına çekilince üşüyen gövdesi titrer.
 * Öbür yatakta kocaman bir yığın kıpırdar: altından Lokum çıkar. Kocaman olan Arda'yı, minicik olan Lokum'u örter; ikisi de uyur. Sıra çocuğundur.
 */
const EV: [number, number] = [1130, 880], YIGIN: [number, number] = [2040, 1205];
function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni } = sozSirasi(s);
  golgeKoy(s, 1020, 1226, 1560, 480, .09); golgeKoy(s, 2045, 1420, 860, 690, .11);
  const arda = new TuvalKisi(s, { titrer: 'arda-titrer', hapsu: 'arda-hapsu', uyur: 'arda-uyur' }, 'titrer').koy(1026, 1230, 500), lokum = new TuvalKisi(s, { bakar: 'lokum-bakar', uyur: 'lokum-uyur' }, 'bakar', .9).koy(2045, 1425, 700); arda.poz('titrer'); lokum.poz('bakar');
  const minik = new Esya(s, 'minik', 1, 600, [.5, .92]).koy(...EV), dev = new Esya(s, 'dev', .78, 600, [.5, 1]).koy(1325, 1010).goster(false), yigin = new Esya(s, 'yigin', .92, 900, [.5, .95]).koy(...YIGIN);
  let mesgul = true, tutulan: Esya | null = null, fx = 0, fy = 0, acik = false, ardaTamam = false, lokumTamam = false, deneme = 0, sagda = false;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : ardaTamam && lokumTamam ? 'son' : 'sec', mesgul: mesgul ? '1' : '0', acik: acik ? '1' : '0', arda: ardaTamam ? '1' : '0', lokum: lokumTamam ? '1' : '0', deneme: String(deneme) }); };
  const serbest = (): void => { mesgul = false; yaz(); s.cagir(); };
  const titre = (k: TuvalKisi, ms: number, guc = 1): Promise<void> => kareler(s, ms, (t) => k.bas(0, 0, Math.sin(t * ms / 17) * .5 * guc * (1 - t * .5), 0)).then(() => k.duz());

  async function burun(): Promise<void> {
    minik.z(600); await minik.git(655, 895, 220); efekt('birak'); void yeni('bt-hapsu');
    // Battaniye iki kez kabarır, üçüncüde uçar.
    await kareler(s, 1050, (t) => { const a = t < .42 ? Math.sin(t / .42 * Math.PI) * .5 : Math.sin((t - .42) / .58 * Math.PI / 2); minik.bas(1 - .05 * a, 1 + .3 * a); arda.bas(0, .03 * a, 1.2 * a); });
    arda.poz('hapsu'); efekt('hapsu', 1, .5); s.sars([[-14, 0], [9, 0], [-4, 0]], 300); minik.bas().z(1000); void kareler(s, 700, (t) => arda.bas(.02 * yay(t), -.07 * yay(t), -3 * yay(t))).then(() => arda.duz());
    await minik.git(1180, 260, 480, 60, 160); await minik.git(EV[0], EV[1], 760, -90, 360); minik.koy(EV[0], EV[1], 0).z(600); efekt('kus', 1.2, .3); arda.poz('titrer'); await minik.ez(.25);
  }
  async function ayak(): Promise<void> {
    minik.z(600); await minik.git(1560, 895, 220); efekt('birak'); efekt('titre', 1, .9); await titre(arda, 900, 1.6); efekt('titre', 1.15, .7); void titre(arda, 700, 2);
    await minik.git(EV[0], EV[1], 420); efekt('kayma', 1.3, .5); await minik.ez(.2);
  }
  async function orta(): Promise<void> { minik.z(600); await minik.git(EV[0], EV[1], 240); void minik.ez(.2); efekt('titre', 1.1, .7); await titre(arda, 700, 1.4); }
  async function kipirda(): Promise<void> { efekt('hisir', 1, .6); await kareler(s, 620, (t) => { const a = Math.sin(t * Math.PI * 4) * (1 - t); yigin.aci = 3 * a; yigin.bas(1 - .03 * Math.abs(a), 1 + .14 * Math.abs(a)); }); yigin.koy(yigin.x, yigin.y, 0).bas(); }
  /** Yığın kalkınca Lokum fırlar. */
  function cee(): void { if (acik) return; acik = true; yaz(); void yeni('bt-cee'); efekt('gul2', 1.1, .8); void kareler(s, 620, (t) => lokum.bas(.05 * yay(t), .1 * Math.sin(t * Math.PI) - .06 * yay(t), 0, -34 * Math.sin(t * Math.PI))).then(() => lokum.duz()); }
  async function ardaOrt(): Promise<void> {
    cee(); yigin.z(1000); await yigin.git(1325, 1010, 340, 150); yigin.goster(false); dev.goster(); efekt('pof-yastik'); s.sars([[0, 8], [0, -4]], 220); void yeni('bt-kocaman'); arda.poz('uyur');
    await kareler(s, 520, (t) => { const a = yay(t, 1.8); dev.bas(1 - .45 * Math.max(0, 1 - t * 4) + .03 * a, 1 - .3 * a); }); dev.bas(); void de('bt-oldu'); ardaTamam = true; efekt('gul1', .9, .5); await s.bekle(700);
  }
  async function lokumOrt(): Promise<void> {
    minik.z(900); await minik.git(2128, 1225, 260); efekt('pof-yastik', 1.3, .7); void yeni('bt-oldu'); await minik.ez(.25); lokum.poz('uyur'); lokumTamam = true; efekt('gul2', 1.2, .5); await s.bekle(700);
  }
  async function sonra(): Promise<void> {
    if (ardaTamam && lokumTamam) { await uyut(); return; }
    if (deneme === 2 && !acik) { void de('bt-nerede'); await kipirda(); s.soru = 'bt-nerede'; }
    serbest();
  }
  /** İkisi horlar, battaniyeler inip kalkar. */
  function nefes(): void { void kareler(s, 3200, (t) => { const a = Math.sin(t * Math.PI) ** 2, b = Math.sin(((t + .5) % 1) * Math.PI) ** 2; if (!mesgul) { dev.bas(1 + .008 * a, 1 + .1 * a); minik.bas(1 + .01 * b, 1 + .12 * b); arda.bas(0, .012 * a); lokum.bas(0, .012 * b); } }).then(nefes); }
  async function uyut(): Promise<void> { yaz(); mesgul = false; nefes(); efekt('horul', .85, .8); await s.bekle(1500); efekt('horul', 1.4, .6); await s.bekle(1700); efekt('yasasin', 1, .5); s.tamamla(); yaz(); }

  const birakildi = async (e: Esya, x: number, y: number, dokunus: boolean): Promise<void> => {
    mesgul = true; yaz();
    if (e === minik) {
      const lok = x > 1700 && y > 780; if (dokunus) { if (acik && (ardaTamam || deneme > 1)) await lokumOrt(); else { deneme++; sagda = !sagda; if (sagda) await burun(); else await ayak(); } }
      else if (acik && lok) await lokumOrt(); else if (lok || ardaTamam || y > 1240) { efekt('boing', 1.2, .6); if (lok && !acik) void kipirda(); await minik.git(EV[0], ardaTamam ? 1400 : EV[1], 420, 140); await minik.ez(.2); }
      else { deneme++; if (x < 900) await burun(); else if (x > 1390) await ayak(); else await orta(); }
    } else if (dokunus || (x < 1760 && x > 420 && y < 1180)) await ardaOrt();
    else if (x > 1720 && y < 1330) { await yigin.git(...YIGIN, 200); efekt('pof-yastik', 1, .7); void yigin.ez(.25); acik = false; await s.bekle(300); }
    else { cee(); yigin.z(1100); await yigin.git(sinirla(x, 560, 2200), 1465, 220); efekt('pof-yastik', .9, .8); await yigin.ez(.25); }
    await sonra();
  };
  parmak(s, {
    bas(x, y) {
      if (s.bitti) { if (!mesgul) { const a = x < 1700; efekt('horul', a ? .8 : 1.5); mesgul = true; void kareler(s, 700, (t) => { const q = Math.sin(t * Math.PI); (a ? dev : minik).bas(1, 1 + .5 * q); }).then(() => { mesgul = false; }); } return false; }
      if (mesgul) return false; const e = !ardaTamam && yigin.ustunde(x, y, 20) ? yigin : !lokumTamam && minik.ustunde(x, y, 60) ? minik : !ardaTamam && yigin.ustunde(x, y, 80) ? yigin : null; if (!e) return false;
      tutulan = e; fx = e.x - x; fy = e.y - y; e.z(1200); efekt('al'); return true;
    },
    sur(x, y) { const e = tutulan; if (!e) return; const vx = x + fx - e.x; e.koy(x + fx, sinirla(y + fy, 380, 1500), sinirla(vx * .35, -14, 14)); if (e === yigin && Math.hypot(e.x - YIGIN[0], e.y - YIGIN[1]) > 190) cee(); },
    kalk(_x, _y, _dx, _dy, dokunus) { const e = tutulan; if (!e) return; tutulan = null; e.aci = 0; void birakildi(e, e.x, e.y - e.h * .4, dokunus); },
  });
  s.cagir = () => { if (mesgul || s.bitti || tutulan) return; const l: HTMLElement[] = []; if (!lokumTamam) l.push(minik.el); if (!ardaTamam && (deneme > 1 || acik)) l.push(yigin.el); s.sirayla(l); };
  s.elYolu = () => { if (mesgul || s.bitti || tutulan) return null; const [mx, my] = minik.orta(), [yx, yy] = yigin.orta(); if (deneme < 2 && !acik) return [[mx, my], [deneme % 2 ? 1580 : 655, my]]; return !ardaTamam ? [[yx, yy], [1300, 850]] : [[mx, my], [2120, 1130]]; };
  s.her(1700, () => { if (mesgul || tutulan || s.bitti) return; if (!ardaTamam) { efekt('titre', 1, .35); void titre(arda, 500, .8); } if (!acik && deneme > 0) void kipirda(); });
  yaz(); return async () => { serbest(); await s.anlat('bt-minik'); };
}
export const kisaBattaniye: Tanim = { ad: 'Kısa Battaniye', klasor: 'battaniye', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .75, yan: .5, enAz: [2200, 1200], bitisUst: true, kur };
