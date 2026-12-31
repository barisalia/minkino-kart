import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay } from './tatli';
import { golgeKoy, kareler, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Boyalı Patiler (2 yaş, Tatlı Adımlar): bomboş bir kâğıt, üç kâse boya. Lokum dokunulan kâseye atlar, patileri boyanır; kâğıtta parmağın gittiği yere zıplar, her inişte iki pati izi kalır.
 * Boya her zıplayışta azalır, izler solar; bitince yeni kâse gerekir. Üç renk de basılınca izler sırayla hoplar, kâğıt dans eder.
 */
type Renk = 'kirmizi' | 'sari' | 'mavi';
const RENK: Renk[] = ['kirmizi', 'sari', 'mavi'], KX = 462, KY: Record<Renk, number> = { kirmizi: 680, sari: 1000, mavi: 1320 }, ADIM = 215, DOLU = 9;
/** Kâğıdın içi: Lokum'un ayakları buradan çıkmaz. */
const K = { x0: 860, x1: 2340, y0: 700, y1: 1140 };
function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni } = sozSirasi(s), kap = {} as Record<Renk, Esya>; for (const r of RENK) for (const t of ['-2', '-3']) s.resim('iz-' + r + t).style.visibility = 'hidden'; // solan izin resmi önceden iner
  for (const r of RENK) { golgeKoy(s, KX, KY[r] - 8, 330, 90, .2); kap[r] = new Esya(s, 'kap-' + r, 1, 100, [.5, 1]).koy(KX, KY[r]); }
  const golge = golgeKoy(s, 0, 0, 250, 300, .22), lokum = new TuvalKisi(s, { dur: 'kime/lokum-bekler', zip: 'kime/lokum-zipla' }, 'dur', 1.1).koy(1560, 1020, 500); lokum.poz('dur');
  let mesgul = true, hedef: Nokta | null = null, renk: Renk | null = null, boya = 0, ziplar = false, basili = false, tek = 0; const izler: Esya[] = [], kullanilan = new Set<Renk>();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'boya', mesgul: mesgul ? '1' : '0', ziplar: ziplar ? '1' : '0', renk: renk ?? '', boya: String(boya), iz: String(izler.length), renkler: [...kullanilan].join('+') }); };
  const golgeYer = (x: number, y: number, k = 1): void => { Object.assign(golge.style, { left: x - 125 + 'px', top: y - 32 + 'px', scale: String(k) }); };
  function izBas(x: number, y: number, a: number): void {
    if (!renk || boya <= 0) return; const ton = boya > 6 ? '' : boya > 3 ? '-2' : '-3', r = a * Math.PI / 180;
    for (const yan of [-1, 1]) { const e = new Esya(s, 'iz-' + renk + ton, 1.05, 60 + izler.length % 30).koy(x + Math.cos(r) * 66 * yan - Math.sin(r) * 26 * yan, y + Math.sin(r) * 66 * yan + Math.cos(r) * 26 * yan - 12, a + yan * 7); izler.push(e); void kareler(s, 240, (t) => { const o = 1 + .35 * yay(t, 1.2); e.bas(o, o); }); }
    boya--;
  }
  async function zipla(x: number, y: number, ms: number, tepe: number): Promise<void> {
    const x0 = lokum.x, y0 = lokum.y, yon = x < x0 ? -1 : 1; lokum.poz('zip'); await kareler(s, ms, (t) => { const h = tepe * 4 * t * (1 - t); lokum.koy(x0 + (x - x0) * t, y0 + (y - y0) * t, 500 + Math.round(y0 + (y - y0) * t) / 10 | 0); lokum.bas(0, 0, yon * 5 * Math.sin(t * Math.PI), -h); golgeYer(lokum.x, lokum.y, 1 - .4 * Math.sin(t * Math.PI)); }); lokum.poz('dur'); lokum.duz();
  }
  const ezil = (): void => { void kareler(s, 260, (t) => { if (lokum.simdi === 'dur') lokum.bas(.09 * yay(t), -.13 * yay(t)); }).then(() => { if (lokum.simdi === 'dur') lokum.duz(); }); };
  /** Parmağa doğru küçük zıplayışlarla gider; parmak basılıysa peşinden gelir. */
  async function pesinde(): Promise<void> {
    if (ziplar) return; ziplar = true; yaz();
    while (hedef && !mesgul && s.yasiyor) {
      const dx = hedef[0] - lokum.x, dy = hedef[1] - lokum.y, d = Math.hypot(dx, dy); if (d < (basili ? 150 : 70)) { if (basili) { await s.bekle(60); continue; } if (izler.length && tek++ > 0) { hedef = null; break; } }
      const k = Math.min(1, ADIM / Math.max(d, 1)), nx = lokum.x + dx * k, ny = lokum.y + dy * k, a = d < 40 ? 0 : Math.atan2(dx, -dy) * 180 / Math.PI; efekt('hop', .95 + (tek++ % 3) * .1, .55); await zipla(nx, ny, 235, 95); ezil(); if (boya > 0) { efekt('lap', 1.1 + boya * .03, .7); izBas(nx, ny, a); } else efekt('adim-terlik', 1.1, .7);
      yaz(); if (d < ADIM && !basili) hedef = null; if (boya === 0 && renk) { renk = null; if (kullanilan.size === 3) { hedef = null; ziplar = false; await dans(); return; } hedef = null; }
    }
    ziplar = false; yaz(); if (!mesgul) s.cagir();
  }
  async function kaseye(r: Renk): Promise<void> {
    mesgul = true; hedef = null; while (ziplar) await s.bekle(40); yaz(); s.sirayla([]); efekt('firla', 1.2, .5); void yeni('pt-hop'); const d = Math.abs(lokum.x - KX); await zipla(KX, KY[r] - 40, 380 + d * .12, 230); lokum.el.style.zIndex = '700';
    // Şap! Kâse ezilir, damlalar pati izi olup etrafa sıçrar.
    efekt('surt', 1.3, .4); efekt('lap', .8); void yeni('pt-sap'); void kap[r].ez(.3); void kareler(s, 420, (t) => lokum.bas(.1 * yay(t), -.16 * yay(t))).then(() => lokum.duz()); renk = r; boya = DOLU; await s.bekle(420); if (!kullanilan.size) { void de('pt-boya'); efekt('gul2', 1.1, .7); }
    kullanilan.add(r); const y = sinirla(KY[r], K.y0 + 60, K.y1); efekt('hop', 1.1, .7); await zipla(K.x0 + 40, y, 400, 170); ezil(); efekt('lap', 1.2, .7); izBas(K.x0 + 40, y, 90); mesgul = false; yaz(); s.cagir();
  }
  async function dans(): Promise<void> {
    mesgul = true; yaz(); s.sirayla([]); await zipla(1580, 980, 420, 200); efekt('in'); void yeni('pt-bak'); golge.style.opacity = '.0015'; lokum.poz('zip');
    // İzler basıldıkları sırayla hoplar: kâğıtta bir dalga gezer, Lokum üstünde zıplar.
    const n = izler.length, ad = izler.map((e) => e.aci); let sonraki = 0; void kareler(s, 3600, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 6)); lokum.bas(-.02 * a, .04 * a, 6 * Math.sin(t * Math.PI * 6), -130 * a); });
    await kareler(s, 3600, (t) => { while (sonraki < 16 && t * 16 >= sonraki) { efekt('tik', .8 + [0, 2, 4, 5, 7, 9, 11, 12][sonraki % 8] * .07, .8); sonraki++; } izler.forEach((e, i) => { const u = t * 4 - i / n * 1.6, q = u > 0 ? Math.sin(u * Math.PI * 2) * Math.min(1, u * 3) * Math.min(1, (1 - t) * 5) : 0; e.aci = ad[i] + 16 * q; e.bas(1 + .3 * Math.max(0, q), 1 + .3 * Math.max(0, q)); }); });
    lokum.poz('dur'); lokum.duz(); golge.style.opacity = ''; efekt('yasasin'); s.tamamla(); mesgul = false; yaz();
  }
  const kase = (x: number, y: number): Renk | null => (x < 690 ? RENK.find((r) => Math.abs(y - (KY[r] - 100)) < 170) ?? null : null);
  parmak(s, {
    bas(x, y) {
      if (mesgul) return false; const r = kase(x, y); if (r) { if (s.bitti) { void kap[r].ez(.3); efekt('lap', 1); return false; } void kaseye(r); return false; } if (x < 690) return false;
      if (s.bitti) { efekt('hop', 1.1); void zipla(sinirla(x, K.x0, K.x1), sinirla(y, K.y0, K.y1), 420, 200).then(ezil); return false; }
      basili = true; tek = 0; hedef = [sinirla(x, K.x0, K.x1), sinirla(y + 40, K.y0, K.y1)]; void pesinde(); return true;
    },
    sur(x, y) { hedef = [sinirla(x, K.x0, K.x1), sinirla(y + 40, K.y0, K.y1)]; if (!ziplar && !mesgul) void pesinde(); },
    kalk() { basili = false; if (!ziplar) { hedef = null; if (!mesgul) s.cagir(); } },
  });
  s.cagir = () => { if (mesgul || s.bitti || basili || ziplar) return; s.sirayla(boya > 0 ? [lokum.el.firstElementChild as HTMLElement] : RENK.filter((r) => !kullanilan.has(r)).map((r) => kap[r].el)); };
  s.elYolu = () => { if (mesgul || s.bitti || basili || ziplar) return null; if (boya > 0) { const x = lokum.x < 1500 ? 2150 : 1000; return [[lokum.x, lokum.y - 120], [x, 860]]; } const r = RENK.find((q) => !kullanilan.has(q)) ?? 'sari'; return [[KX, KY[r] - 150], [KX, KY[r] - 110]]; };
  s.her(2200, () => { if (!mesgul && !ziplar && !s.bitti) void kareler(s, 500, (t) => { if (!ziplar && !mesgul) lokum.bas(0, .03 * Math.sin(t * Math.PI), 2.5 * Math.sin(t * Math.PI * 2)); }); });
  golgeYer(lokum.x, lokum.y); yaz(); return async () => { mesgul = false; yaz(); s.cagir(); };
}
export const boyaliPati: Tanim = { ad: 'Boyalı Patiler', klasor: 'pati', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .4, yan: .5, enAz: [2300, 760], bitisUst: true, kur };
