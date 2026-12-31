import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { parmak, sinirla, yay } from './tatli';
import { golgeKoy, kareler, type Sayfa, type Tanim } from './sahne';

/**
 * Kafam Nerede? (2 yaş, Tatlı Adımlar): Kino'nun kafası kazağın içinde kalmış, Zıpzıp iki ayağını tek paçaya sokmuş, Lokum'un beresi burnuna inmiş.
 * Çocuk istediğinden başlar: kazağı aşağı çeker, önce gözler sonra baş çıkar, sonra eller; paçayı aşağı çeker, bereyi yukarı iter. Dokunmak da çekmek yerine geçer.
 */
type Kim = 'kino' | 'zipzip' | 'lokum';
const KIM: Kim[] = ['kino', 'zipzip', 'lokum'], X: Record<Kim, number> = { kino: 640, zipzip: 1385, lokum: 2075 }, YER = 1400, OLC = .93;
/** Çekme yönü (aşağı +1, yukarı -1), giyinmenin kaç adım sürdüğü. */
const YON: Record<Kim, number> = { kino: 1, zipzip: 1, lokum: -1 }, SON: Record<Kim, number> = { kino: 4, zipzip: 2, lokum: 2 };
function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni, ustune } = sozSirasi(s), golge = {} as Record<Kim, HTMLElement>; for (const k of KIM) golge[k] = golgeKoy(s, X[k], YER - 4, 470, 90, .2);
  const kisi: Record<Kim, TuvalKisi> = {
    kino: new TuvalKisi(s, { takili: 'kino-takili', gozler: 'kino-gozler', bas: 'kino-bas', tekkol: 'kino-tekkol', tamam: 'kino-tamam' }, 'takili', OLC),
    zipzip: new TuvalKisi(s, { tekpaca: 'zipzip-tekpaca', penguen: 'zipzip-penguen', ayak: 'zipzip-ayak', tamam: 'zipzip-tamam' }, 'tekpaca', OLC),
    lokum: new TuvalKisi(s, { kapali: 'lokum-kapali', gordu: 'lokum-gordu', tamam: 'lokum-tamam' }, 'kapali', OLC),
  };
  for (const k of KIM) kisi[k].koy(X[k], YER, 500); kisi.kino.poz('takili'); kisi.zipzip.poz('tekpaca'); kisi.lokum.poz('kapali');
  const adim: Record<Kim, number> = { kino: 0, zipzip: 0, lokum: 0 }, mesgul: Record<Kim, boolean> = { kino: true, zipzip: true, lokum: true }; let tutulan: Kim | null = null, taban = 0, gerilim = 0, dokundu = false;
  const tamam = (k: Kim): boolean => adim[k] >= SON[k], hepsi = (): boolean => KIM.every(tamam);
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'giyin', ...Object.fromEntries(KIM.map((k) => [k, String(adim[k])])), mesgul: KIM.filter((k) => mesgul[k]).join('+') }); };
  /** Zıplar, konunca yaylanır; gölgesi havadayken küçülür. */
  const hopla = async (k: Kim, h: number, ms = 460, a = 0): Promise<void> => { const q = kisi[k]; await kareler(s, ms, (t) => { const u = Math.sin(t * Math.PI); q.bas(-.04 * u, .05 * u, a * Math.sin(t * Math.PI * 2), -h * u); golge[k].style.scale = String(1 - .35 * u); }); golge[k].style.scale = '1'; await kareler(s, 260, (t) => q.bas(.07 * yay(t), -.1 * yay(t))); q.duz(); };
  /** Çekilen giysi esner; bırakılınca geri yaylanır. */
  const ger = (k: Kim, v: number): void => { gerilim = v; const u = v / 190; if (k === 'lokum') kisi[k].bas(-.05 * u, .1 * u); else kisi[k].bas(.07 * u, -.11 * u, k === 'zipzip' ? 3 * u : 0); };

  const isler: Record<Kim, () => Promise<void>> = {
    async kino() {
      const q = kisi.kino, n = adim.kino;
      if (n === 0) { efekt('lastik', 1, .8); q.poz('gozler'); s.sonra(130, () => efekt('gul2', 1, .7)); void yeni('tu-bak'); await kareler(s, 520, (t) => q.bas(.06 * yay(t), -.14 * yay(t), 4 * yay(t, 3))); q.duz(); }
      else if (n === 1) { efekt('lastik', 1.15, .8); await kareler(s, 170, (t) => q.bas(.08 * t, -.13 * t)); efekt('sok', 1, .9); q.poz('bas'); void yeni('bt-cee'); s.sars([[0, -9], [0, 5]], 240); await hopla('kino', 95); }
      else if (n === 2) { efekt('firla', 1.1, .7); q.poz('tekkol'); ustune('he-h-el'); await hopla('kino', 40, 320, 3); }
      else { efekt('firla', 1.3, .7); q.poz('tamam'); void yeni('bt-oldu'); efekt('gul1', 1, .6); await hopla('kino', 130, 520); }
    },
    async zipzip() {
      const q = kisi.zipzip;
      // Önce penguen gibi iki kez zıplar: iki ayak tek paçada. İkinci çekişte ayak kendi paçasından çıkar.
      if (adim.zipzip === 0) { efekt('lastik', .9, .7); void yeni('pt-hop'); for (const y of [-1, 1]) { q.poz('penguen'); efekt('hop', y < 0 ? 1 : 1.15, .8); const x0 = q.x, x1 = X.zipzip + (y < 0 ? 45 : 0); await kareler(s, 380, (t) => { const u = Math.sin(t * Math.PI); q.koy(x0 + (x1 - x0) * t, YER); q.bas(0, .03 * u, y * 6 * u, -85 * u); golge.zipzip.style.translate = `${q.x - X.zipzip}px 0`; }); q.poz('tekpaca'); efekt('lap', 1, .5); await kareler(s, 200, (t) => q.bas(.08 * yay(t), -.12 * yay(t))); } q.duz(); }
      else { efekt('lastik', 1.1, .8); await kareler(s, 150, (t) => q.bas(.06 * t, -.1 * t)); efekt('sok', 1.2, .9); q.poz('ayak'); efekt('gul2', 1, .7); golge.zipzip.style.scale = '.7'; await kareler(s, 980, (t) => q.bas(0, 0, 7 * Math.sin(t * Math.PI * 5) * (1 - t * .4), -14 * Math.abs(Math.sin(t * Math.PI * 5)))); golge.zipzip.style.scale = '1'; efekt('lap', .9, .7); q.poz('tamam'); void de('bt-oldu'); await hopla('zipzip', 90); }
    },
    async lokum() {
      const q = kisi.lokum;
      if (adim.lokum === 0) {
        efekt('kayma', 1.3, .5); q.poz('gordu'); void yeni('ba-hop'); efekt('gul2', 1.15, .7); await hopla('lokum', 45, 340); await s.bekle(420);
        // Bere yavaşça kayar, yine burnuna iner.
        await kareler(s, 260, (t) => q.bas(.03 * t, -.05 * t)); efekt('pof', 1.1, .8); q.poz('kapali'); void yeni('tu-karanlik'); await kareler(s, 460, (t) => q.bas(.05 * yay(t), -.12 * yay(t), 3 * yay(t, 3))); q.duz();
      } else { efekt('kayma', 1.4, .5); q.poz('gordu'); await hopla('lokum', 30, 260); efekt('sok', 1.3, .8); s.sonra(60, () => efekt('sok', 1.5, .7)); q.poz('tamam'); void yeni('bt-oldu'); efekt('gul2', 1.2, .7); await hopla('lokum', 110, 500); }
    },
  };
  async function ilerle(k: Kim): Promise<void> {
    if (mesgul[k] || tamam(k)) return; mesgul[k] = true; dokundu = true; gerilim = 0; yaz(); s.sirayla([]); await isler[k](); adim[k]++; mesgul[k] = false; yaz();
    if (hepsi()) await bitir(); else s.cagir();
  }
  async function bitir(): Promise<void> {
    if (s.bitti || KIM.some((k) => mesgul[k])) return; for (const k of KIM) mesgul[k] = true; yaz(); efekt('yasasin'); void de('ba-hop');
    for (let i = 0; i < 3; i++) { efekt('hop', .9 + i * .12, .7); await Promise.all(KIM.map(async (k, j) => { await s.bekle(j * 90); await hopla(k, 120 + (j === 1 ? 40 : 0), 420, j === 1 ? 3 : 0); })); }
    s.tamamla(); for (const k of KIM) mesgul[k] = false; yaz();
  }
  const kimde = (x: number, y: number): Kim | null => (y < 330 ? null : KIM.find((k) => Math.abs(x - X[k]) < 345) ?? null);
  parmak(s, {
    bas(x, y) {
      const k = kimde(x, y); if (!k || mesgul[k]) return false;
      if (tamam(k)) { mesgul[k] = true; efekt('hop', 1.1, .7); if (s.bitti) efekt('gul2', 1.1, .5); void hopla(k, 90, 400, 3).then(() => { mesgul[k] = false; if (hepsi() && !s.bitti) void bitir(); }); return false; }
      tutulan = k; taban = 0; gerilim = 0; efekt('al', 1, .7); return true;
    },
    sur(_x, _y, _dx, dy) {
      const k = tutulan; if (!k) return; if (mesgul[k] || tamam(k)) { taban = dy; return; }
      const v = sinirla((dy - taban) * YON[k], -50, 190); ger(k, v); if (v > 150) { taban = dy; void ilerle(k); }
    },
    kalk(_x, _y, _dx, _dy, dokunus) {
      const k = tutulan, v = gerilim; tutulan = null; if (!k || mesgul[k] || tamam(k)) return; if (dokunus || v > 55) { void ilerle(k); return; }
      gerilim = 0; efekt('boing', 1.2, .5); const u = v / 190; void kareler(s, 380, (t) => { if (!mesgul[k] && tutulan !== k) kisi[k].bas(.07 * u * yay(t), -.11 * u * yay(t)); }).then(() => s.cagir());
    },
  });
  s.cagir = () => { if (s.bitti || tutulan) return; s.sirayla(KIM.filter((k) => !tamam(k) && !mesgul[k]).map((k) => kisi[k].el.firstElementChild as HTMLElement)); };
  s.elYolu = () => { if (s.bitti || tutulan) return null; const k = KIM.find((q) => !tamam(q) && !mesgul[q]); if (!k) return null; const y = k === 'lokum' ? 800 : k === 'zipzip' ? 1100 : 1000; return [[X[k], y], [X[k], y + 200 * YON[k]]]; };
  // Beklerken dertleri sürer: Kino kazağın içinde sağa sola bakınır, Zıpzıp dengesini arar, Lokum elleriyle yoklar.
  let tur = 0; const kipir = (): void => {
    const k = KIM[tur++ % 3]; if (s.bitti || mesgul[k] || tutulan === k || tamam(k)) return; const n = adim[k]; if (dokundu && tur % 2) efekt(k === 'kino' ? 'hisir' : k === 'zipzip' ? 'hop' : 'titre', 1.1, .25);
    void kareler(s, 900, (t) => { if (mesgul[k] || tutulan === k || adim[k] !== n) return; const u = Math.sin(t * Math.PI), d = Math.sin(t * Math.PI * 4) * u; if (k === 'zipzip') kisi[k].bas(0, 0, 5 * d, -12 * Math.abs(d)); else kisi[k].bas(.015 * d, -.02 * Math.abs(d), (k === 'kino' ? 6 : 4) * d); }).then(() => { if (!mesgul[k] && tutulan !== k) kisi[k].duz(); });
  };
  s.her(700, kipir); yaz();
  return async () => { for (const k of KIM) mesgul[k] = false; yaz(); s.cagir(); await s.anlat('tu-bak'); };
}
export const kafamNerede: Tanim = { ad: 'Kafam Nerede?', klasor: 'giyin', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, yan: .5, enAz: [2130, 1130], bitisUst: true, kur };
