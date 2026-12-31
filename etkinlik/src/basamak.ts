import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay, yumusak } from './tatli';
import { golgeKoy, kareler, type Sayfa, type Tanim } from './sahne';

/**
 * Basamak Basamak (3 yaş, Minik Ustalar): Kino ağaç eve yetişemiyor. Çocuk karışık duran kütükleri kısadan uzuna dizer, kütükler merdiven olur.
 * Yüksek kütüğe sıçrayan elleriyle asılı kalır, popo üstü düşer. Sonra kısa bacaklı Lokum gelir: ona dört basamak gerekir. En son Arda gelir, boyu zaten yeter.
 */
const YER = 1290, DOSEME = 700, SOL = 1660, KENAR = 13;
/** Bir seferde çıkabildiği en yüksek basamak. */
const BOY = { kino: 215, lokum: 165 };
type Ad = keyof typeof BOY;
function kur(s: Sayfa): () => Promise<void> {
  const { yeni } = sozSirasi(s), kutuk = [1, 2, 3, 4].map((n) => new Esya(s, 'kutuk-' + n, 1, 300, [.5, 1])), golge = kutuk.map(() => golgeKoy(s, 0, YER - 6, 250, 120, .2));
  const boy = kutuk.map((k) => k.h - KENAR), kisi = { kino: new TuvalKisi(s, { uzanir: 'kino-uzanir', zipla: 'kino-zipla', asili: 'kino-asili', oturur: 'kino-oturur' }, 'uzanir'), lokum: new TuvalKisi(s, { bakar: 'lokum-bakar', zipla: 'lokum-zipla' }, 'bakar') }, arda = new TuvalKisi(s, { adim: 'arda-adim', durur: 'arda-durur' }, 'adim');
  const dur = { kino: 'uzanir', lokum: 'bakar' }, ayak = { kino: golgeKoy(s, 0, YER - 4, 250, 130, .2), lokum: golgeKoy(s, 0, YER - 4, 230, 130, .2) };
  let sira: number[] = [2, 0, 1], yuva: number[] = [], kim: Ad = 'kino', mesgul = true, tut = -1, sonuc = 0, tx = 0, ty = 0, sonDokunus = 0;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'basamak', mesgul: mesgul ? '1' : '0', kim, sira: sira.join(''), yuva: yuva.join(','), kez: String(sonuc) }); };
  const yerlestir = (): void => { yuva = kim === 'kino' ? [900, 1155, 1410] : [770, 1000, 1230, 1460]; };
  const golgeYer = (i: number, x: number, k = 1): void => { golge[i].style.left = x - 125 + 'px'; golge[i].style.scale = String(k); };
  const kisiKoy = (a: Ad, x: number, y: number, z = 600): void => { kisi[a].koy(x, y, z); const g = ayak[a]; g.style.left = x - g.offsetWidth / 2 + 'px'; g.style.opacity = y > YER - 60 ? '' : '.0015'; };
  const kay = (i: number, x: number): Promise<void> => { const x0 = kutuk[i].x; return kareler(s, 260, (t) => { if (tut === i) return; const q = x0 + (x - x0) * yumusak(t); kutuk[i].koy(q, YER - 26 * Math.sin(t * Math.PI)); golgeYer(i, q); }); };
  const baslangic = (): number => (kim === 'kino' ? 480 : 420);
  const tamam = (): boolean => sira.every((v, i) => v === i);

  async function sicra(a: Ad, x: number, y: number, ms: number, tepe: number): Promise<void> { const k = kisi[a], x0 = k.x, y0 = k.y; k.poz('zipla'); await kareler(s, ms, (t) => { kisiKoy(a, x0 + (x - x0) * t, y0 + (y - y0) * t - tepe * 4 * t * (1 - t)); k.bas(-.03 * Math.sin(t * Math.PI), .05 * Math.sin(t * Math.PI)); }); kisiKoy(a, x, y); }
  async function kon(a: Ad, ses: number): Promise<void> { efekt('tik', ses, 1); efekt('gum-tahta', 1.2 + ses * .2, .35); await kareler(s, 170, (t) => kisi[a].bas(.08 * yay(t), -.13 * yay(t))); kisi[a].duz(); }

  /** Yetişemedi: yüksek kenara asılıp bacaklarını sallar, alçaksa göğsüyle çarpar; ikisinde de popo üstü düşer. */
  async function asil(a: Ad, x: number, ust: number, i: number): Promise<void> {
    const k = kisi[a], kino = a === 'kino', as = kino && YER - ust > 500, y1 = as ? ust + 482 : YER - 90; await sicra(a, x, y1, 340, as ? 40 : 130);
    if (as) { efekt('lap', .9); k.poz('asili'); } else { efekt('gum-tahta', .8); efekt('boing', 1.1, .6); }
    if (i >= 0) void kareler(s, 700, (t) => { kutuk[i].aci = 5 * yay(t, 2.5, 3); kutuk[i].ciz(); });
    void yeni(kino ? 'ha-yetismez' : 'lim-yetismedi');
    if (as) { efekt('gicir', 1.2, .5); await kareler(s, 1500, (t) => k.bas(0, .02 * Math.sin(t * 40), 7 * Math.sin(t * Math.PI * 7))); } else await kareler(s, 260, (t) => k.bas(-.16 * Math.sin(t * Math.PI), .1 * Math.sin(t * Math.PI)));
    k.duz(); efekt('kayma', 1.3, .6); const y0 = k.y; await kareler(s, 300, (t) => kisiKoy(a, x - 60 * t, y0 + (YER - y0) * t * t)); k.poz(kino ? 'oturur' : 'bakar'); efekt('pof', .8); efekt('boing', .8, .6); s.sars([[0, 9], [0, -5]], 180); await kareler(s, 620, (t) => k.bas(.16 * yay(t, 2), -.2 * yay(t, 2))); k.duz(); if (kino) { efekt('gul2'); await s.bekle(500); }
  }
  /** Kütüklerin üstünden döşemeye kadar gider; basamak yüksekse asılı kalır ve başa döner. */
  async function tirman(): Promise<void> {
    mesgul = true; yaz(); s.sirayla([]); const a = kim; let y = YER, dustu = false; sonuc++;
    for (let i = 0; i <= sira.length; i++) {
      const son = i === sira.length, ust = son ? DOSEME : YER - boy[sira[i]], x = son ? SOL + 170 : yuva[i], fark = y - ust;
      if (fark > BOY[a]) { await asil(a, son ? SOL + 40 : x - 190, ust, son ? -1 : sira[i]); dustu = true; break; }
      efekt('hop', .9 + i * .12, .8); await sicra(a, x, ust, 330, Math.max(70, fark * .35)); await kon(a, .8 + i * .16); if (!son) void kareler(s, 200, (t) => kutuk[sira[i]].bas(1 + .03 * yay(t), 1 - .04 * yay(t))); y = ust; if (i === 0 && tamam()) void yeni('kyd-yukari');
    }
    if (dustu) { await sicra(a, baslangic(), YER, 420, 130); await kon(a, .7); kisi[a].poz(dur[a]); mesgul = false; yaz(); s.cagir(); return; }
    efekt('in'); for (let q = 0; q < 2; q++) { await sicra(a, kisi[a].x, DOSEME, 330, 110); await kon(a, 1.2 + q * .2); } if (a === 'kino') await lokumGelir(); else await ardaGelir();
  }
  async function lokumGelir(): Promise<void> {
    kisi.kino.poz('zipla'); await s.bekle(250); kim = 'lokum'; yerlestir(); await sicra('kino', 2100, DOSEME, 380, 90); await kon('kino', 1); void yeni('bt-nerede'); await s.bekle(500);
    // Lokum zıplayarak gelir, dördüncü kütük gökten iner, sıra yeniden karışır.
    kisiKoy('lokum', -200, YER); for (const x of [10, 215, 420]) { efekt('hop', 1.3, .7); await sicra('lokum', x, YER, 300, 90); await kon('lokum', 1.2); } kisi.lokum.poz('bakar');
    sira = [1, 3, 0, 2]; efekt('ruzgar', 1.2, .5); void Promise.all([0, 1, 2].map((v) => kay(v, yuva[sira.indexOf(v)]))); const k = kutuk[3]; k.goster().koy(yuva[1], -40); golge[3].style.opacity = ''; await kareler(s, 460, (t) => { k.koy(yuva[1], -40 + (YER + 40) * t * t); golgeYer(3, yuva[1], .4 + .6 * t); }); efekt('gum'); s.sars([[0, 12], [0, -7]], 220); await k.ez(.12); void yeni('hm-uzun'); await s.bekle(350); mesgul = false; yaz(); s.cagir();
  }
  async function ardaGelir(): Promise<void> {
    await sicra('lokum', 1800, DOSEME, 200, 40); void yeni('tu-bak'); arda.poz('adim'); arda.koy(-420, YER, 700); const X = 500, k0 = sira.map((v) => kutuk[v].x);
    // Arda kocaman adımlarla gelir; her adımında kütükler zıplaya zıplaya yana kayar, çimende ona yer açılır.
    for (let i = 0; i < 3; i++) { const x0 = arda.x, x1 = [-90, 210, X][i]; await kareler(s, 430, (t) => { arda.koy(x0 + (x1 - x0) * yumusak(t), YER - 80 * Math.sin(t * Math.PI)); arda.bas(0, 0, 4 * Math.sin(t * Math.PI)); }); arda.duz(); efekt('gum', 1.1, .7); s.sars([[0, 8], [0, -4]], 150); sira.forEach((v, n) => void kareler(s, 260, (t) => { const q = k0[n] + 50 * (i + yumusak(t)); kutuk[v].koy(q, YER - 34 * Math.sin(t * Math.PI)); golgeYer(v, q); })); void kareler(s, 260, (t) => { for (const a of ['kino', 'lokum'] as Ad[]) kisi[a].bas(0, 0, 0, -40 * Math.sin(t * Math.PI)); }); }
    arda.poz('durur'); efekt('boing'); void yeni('hm-uzun'); await kareler(s, 520, (t) => arda.bas(-.05 * yay(t), .08 * yay(t))); arda.duz(); await s.bekle(250); efekt('gul1'); efekt('yasasin');
    await kareler(s, 1500, (t) => { const u = Math.abs(Math.sin(t * Math.PI * 4)); kisi.kino.bas(0, .03 * u, 0, -70 * u); kisi.lokum.bas(0, .03 * (1 - u), 0, -70 * (1 - u)); arda.bas(0, .015 * u); }); for (const k of [kisi.kino, kisi.lokum, arda]) k.duz(); s.tamamla(); mesgul = false; yaz();
  }
  /** Kütük komşusuyla yer değiştirir; sıra tuttuysa bekleyen hemen tırmanır. */
  function degis(i: number, j: number): void { if (i === j) return; const a = sira[i], b = sira[j]; sira[i] = b; sira[j] = a; if (tut !== b) void kay(b, yuva[i]); efekt('surt', 1.2, .5); yaz(); }
  async function birakildi(v: number): Promise<void> { mesgul = true; tut = -1; kutuk[v].z(300); await kutuk[v].git(yuva[sira.indexOf(v)], YER, 190); golgeYer(v, yuva[sira.indexOf(v)]); efekt('gum-tahta', 1.4 - v * .2); await kutuk[v].ez(.1, 260); kutuk[v].aci = 0; kutuk[v].ciz(); mesgul = false; yaz(); if (tamam()) { await s.bekle(200); void tirman(); } else s.cagir(); }
  parmak(s, {
    bas(x, y) {
      if (mesgul) return false; if (s.bitti) { for (const a of ['kino', 'lokum'] as Ad[]) if (Math.hypot(kisi[a].x - x, kisi[a].y - 200 - y) < 230) { efekt('hop', a === 'kino' ? 1 : 1.3); void kareler(s, 420, (t) => kisi[a].bas(0, 0, 0, -110 * Math.sin(t * Math.PI))).then(() => kisi[a].duz()); } return false; }
      if (Math.abs(kisi[kim].x - x) < 170 && y > YER - 480) { void tirman(); return false; }
      const v = sira.find((q) => Math.abs(kutuk[q].x - x) < 128 && y > YER - kutuk[q].h - 90 && y < YER + 110); if (v === undefined) return false;
      tut = v; tx = x - kutuk[v].x; ty = y; kutuk[v].z(700); efekt('al', 1.3 - v * .15); if (v === 0) void yeni('hm-kisa'); else if (v === (kim === 'kino' ? 2 : 3)) void yeni('hm-uzun'); return true;
    },
    sur(x, y) { if (tut < 0) return; const v = tut, q = sinirla(x - tx, 560, 1600); kutuk[v].koy(q, YER - sinirla(ty - y + 26, 26, 150), sinirla((q - kutuk[v].x) * .25, -7, 7)); golgeYer(v, q, .85); let i = sira.indexOf(v); const j = yuva.reduce((e, u, n) => (Math.abs(u - q) < Math.abs(yuva[e] - q) ? n : e), 0); while (i !== j) { const n = i + Math.sign(j - i); degis(i, n); i = n; } },
    kalk(_x, _y, _dx, _dy, dokunus) { const v = tut; if (v < 0) return; if (dokunus) { const an = performance.now(); if (an - sonDokunus < 250) { void birakildi(v); return; } sonDokunus = an; const i = sira.indexOf(v), j = i < sira.length - 1 ? i + 1 : i - 1; degis(i, j); } void birakildi(v); },
  });
  s.cagir = () => { if (mesgul || s.bitti || tut >= 0) return; s.sirayla(sira.map((v) => kutuk[v].el)); };
  /** El, yanlış duran ilk kütüğü kendi yerine götürür. */
  s.elYolu = () => { if (mesgul || s.bitti || tut >= 0) return null; const i = sira.findIndex((v, n) => v !== n); if (i < 0) return null; const n = sira.indexOf(i), y = YER - boy[i] / 2; return [[yuva[n], y], [yuva[i], y]]; };
  s.her(2600, () => { if (mesgul || s.bitti || tut >= 0) return; const k = kisi[kim]; void kareler(s, 620, (t) => { if (!mesgul) k.bas(0, .03 * Math.sin(t * Math.PI), 0, -46 * Math.abs(Math.sin(t * Math.PI * 2))); }).then(() => { if (!mesgul) k.duz(); }); });
  yerlestir(); sira.forEach((v, i) => { kutuk[v].koy(yuva[i], YER); golgeYer(v, yuva[i]); }); kutuk[3].koy(0, -40).goster(false); golge[3].style.opacity = '.0015'; kisi.kino.poz('uzanir'); kisiKoy('kino', 1700, YER); kisi.lokum.poz('bakar'); kisiKoy('lokum', -400, YER); arda.poz('adim'); arda.koy(-600, YER, 200); yaz();
  /* Dert: Kino döşemeye asılır, tırmanamaz; düşünce kütüklerin yanına gelir. */
  return async () => { await s.bekle(250); await asil('kino', 1700, DOSEME, -1); s.sirayla([]); kisi.kino.poz('uzanir'); for (const x of [1290, 885, baslangic()]) { efekt('hop', 1, .7); await sicra('kino', x, YER, 300, 520); await kon('kino', 1); } kisi.kino.poz('uzanir'); mesgul = false; yaz(); s.cagir(); };
}
export const basamakBasamak: Tanim = { ad: 'Basamak Basamak', klasor: 'basamak', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .45, yan: .5, enAz: [2300, 1200], kur };
