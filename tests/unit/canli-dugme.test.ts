import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { beklemeSuresi, ciftBasis, CIFT_BASIS, BOSTA, bostaOlur, CANLI_TABLO, GecisKapisi, turBul, type CanliTur } from '../../src/ui/canli-dugme';
import { AKIS, EZIK, HAREKET, oynatHareket, ucusKareleri, type Kare, type Oynatan, type UcanAd, type Ucus } from '../../src/ui/canli-dugme-hareket';
import olcu from '../../assets/ortak/dugme/katman/yer.json';
import cizimler from './canli-dugme-kabuk.json';

const TURLER = Object.keys(CANLI_TABLO) as CanliTur[];

describe('tablo', () => {
  it('bütün düğmeler yeşil ya da pembe, adı ve hareketi var', () => {
    for (const t of TURLER) {
      expect(['yesil', 'pembe'], t).toContain(CANLI_TABLO[t].renk);
      expect(CANLI_TABLO[t].ad.length, t).toBeGreaterThan(1);
      expect(HAREKET[t], t).toBeTruthy();
    }
    expect(TURLER.filter((t) => CANLI_TABLO[t].renk === 'pembe')).toEqual(expect.arrayContaining(['ev', 'kapat', 'kalp']));
  });
  it('yalnız ekran değiştiren ev ve geri bekler', () => {
    expect(TURLER.filter((t) => CANLI_TABLO[t].bekle)).toEqual(['ev', 'geri']);
  });
});

describe('geçiş kapısı', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('iş bekler, bir kez çalışır; beklerken gelen basış yutulur', () => {
    const k = new GecisKapisi(), is = vi.fn(), ikinci = vi.fn();
    expect(k.al(450, is)).toBe(true);
    expect(k.al(450, ikinci)).toBe(false);
    vi.advanceTimersByTime(449); expect(is).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(is).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(5000); expect(is).toHaveBeenCalledTimes(1); expect(ikinci).not.toHaveBeenCalled();
    expect(k.bekliyor).toBe(false);
    expect(k.al(260, ikinci)).toBe(true); vi.advanceTimersByTime(260); expect(ikinci).toHaveBeenCalledTimes(1);
  });
  it('düğme ekrandan kalkarsa ya da sayfa gizlenirse iş hemen çalışır', () => {
    const k = new GecisKapisi(), is = vi.fn(); let gorunur = true;
    k.al(450, is, () => gorunur); vi.advanceTimersByTime(100); expect(is).not.toHaveBeenCalled();
    gorunur = false; vi.advanceTimersByTime(40); expect(is).toHaveBeenCalledTimes(1);
    const b = vi.fn(); k.al(450, b); k.hemen(); expect(b).toHaveBeenCalledTimes(1); k.hemen(); vi.advanceTimersByTime(900); expect(b).toHaveBeenCalledTimes(1);
  });
  it('işin içinden yeni iş alınabilir, hata kapıyı kilitlemez', () => {
    const k = new GecisKapisi(), ic = vi.fn();
    k.al(100, () => { expect(k.al(100, ic)).toBe(true); }); vi.advanceTimersByTime(200); expect(ic).toHaveBeenCalledTimes(1);
    k.al(0, () => undefined); expect(k.bekliyor).toBe(false);
    expect(() => { k.al(0, () => { throw new Error('x'); }); }).toThrow(); expect(k.bekliyor).toBe(false);
  });
});

it('bekleme test kipinde, az harekette ve çizim hazır değilken yok; nitelikle değişir', () => {
  const d = { test: false, az: false, hazir: true };
  expect(beklemeSuresi('ev', d)).toBe(450); expect(beklemeSuresi('geri', d)).toBe(260); expect(beklemeSuresi('onay', d)).toBe(0);
  expect(beklemeSuresi('ev', { ...d, test: true })).toBe(0); expect(beklemeSuresi('ev', { ...d, az: true })).toBe(0); expect(beklemeSuresi('ev', { ...d, hazir: false })).toBe(0);
  expect(beklemeSuresi('geri', { ...d, ozel: '0' })).toBe(0); expect(beklemeSuresi('geri', { ...d, ozel: '' })).toBe(260); expect(beklemeSuresi('kapat', { ...d, ozel: 9999 })).toBe(700);
});

it('ekran değişir değişmez gelen ikinci geri basışı sayılmaz', () => {
  expect(ciftBasis(1000, 1000 + CIFT_BASIS - 1)).toBe(true); expect(ciftBasis(1000, 1000 + CIFT_BASIS)).toBe(false); expect(ciftBasis(-1e9, 0)).toBe(false);
});

it('tür, resmin adresinden bulunur', () => {
  const h = new Map<string, CanliTur>([['./assets/geri-AbC123.webp', 'geri']]);
  expect(turBul('./assets/geri-AbC123.webp', h)).toBe('geri');
  expect(turBul('/assets/ortak/dugme/yeniden-dinle.webp', h)).toBe('dinle');
  expect(turBul('/assets/ortak/dugme/ses-kapali.webp?t=1', h)).toBe('sesKapali');
  expect(turBul('/assets/ortak/dugme/el.webp', h)).toBeNull(); expect(turBul('/assets/ortak/dugme/katman/ev.webp', h)).toBeNull(); expect(turBul(null, h)).toBeNull();
});

it('boştaki kıpırtı çocuk dokunurken, söz varken ve başka hareket sürerken olmaz; sonunda susar', () => {
  const d = { gizli: false, sonDokunus: 0, simdi: BOSTA.sessizlik, soz: false, hareketli: false, ustUste: 0 };
  expect(bostaOlur(d)).toBe(true);
  for (const k of [{ gizli: true }, { soz: true }, { hareketli: true }, { simdi: BOSTA.sessizlik - 1 }, { ustUste: BOSTA.ustUste }]) expect(bostaOlur({ ...d, ...k })).toBe(false);
});

interface Oynanan { el: string; k: Kare[]; bas: number; sure: number }
/** Hareketi sahte düğmede çalıştırır: oynatılan her şeyi, uçanları ve en geç bitişi toplar */
function dene(is: (o: Oynatan) => number) {
  const oynanan: Oynanan[] = [], ucan: { ad: UcanAd; u: Ucus }[] = [], sirada: [number, () => void][] = [];
  const parcalar = new Map<string, Element>();
  let simdi = 0, enGec = 0;
  const bitir = (ms: number) => { enGec = Math.max(enGec, simdi + ms); };
  const el = (ad: string) => { if (!parcalar.has(ad)) parcalar.set(ad, { ad, style: {} } as unknown as Element); return parcalar.get(ad)!; };
  const o: Oynatan = {
    isaret: el('isaret'), kapak: el('kapak'), parca: el,
    oyna(e, k, sure, gecikme = 0, yumus = AKIS) {
      const n = k.length - 1, sira = k.map((x) => x.offset).filter((x): x is number => typeof x === 'number');
      expect([...sira].sort((p, q) => p - q)).toEqual(sira); expect(sira.every((x) => x >= 0 && x <= 1)).toBe(true);
      oynanan.push({ el: (e as unknown as { ad: string }).ad, bas: simdi + gecikme, sure, k: k.map((v, i) => ({ ...v, offset: v.offset ?? i / n, easing: v.easing ?? (i === n - 1 ? yumus : AKIS) })) });
      bitir(sure + gecikme);
    },
    ucur(ad, u) { ucan.push({ ad, u: { ...u, gecikme: simdi + (u.gecikme ?? 0) } }); bitir((u.sure ?? 1100) + (u.gecikme ?? 0)); },
    sonra(ms, g) { sirada.push([simdi + ms, g]); },
  };
  const sure = is(o);
  while (sirada.length) { sirada.sort((p, q) => p[0] - q[0]); const [ne, g] = sirada.shift()!; simdi = ne; bitir(0); g(); }
  const son = new Map(oynanan.map((x) => [x.el, x.k[x.k.length - 1]]));
  return { son, sure, enGec, oynanan, ucan };
}
const yerinde = (k: Kare) => { const t = String(k.transform); return t === 'none' || /^translate\(0%,0%\) rotate\(-?(0|360)deg\) scale\(1,1\)$/.test(t); };

// ---- hareketin geometrisi: tarayıcının hesabı, 728 ölçüsünde
type Nokta = readonly [number, number];
interface Durus { x: number; y: number; d: number; sx: number; sy: number }
const DUZ: Durus = { x: 0, y: 0, d: 0, sx: 1, sy: 1 };
function coz(t: unknown): Durus {
  const s = String(t ?? 'none'), n = (ad: string) => (new RegExp(`${ad}\\(([^)]*)\\)`).exec(s)?.[1] ?? '').split(',').map(parseFloat);
  if (s === 'none') return DUZ;
  const [x = 0, y = 0] = n('translate'), [d = 0] = n('rotate'), [sx = 1, sy = sx] = n('scale'), [xx] = n('scaleX');
  return { x: x || 0, y: y || 0, d: d || 0, sx: xx || sx || 1, sy: xx ? 1 : sy || sx || 1 };
}
const EGRI: Record<string, string> = { linear: 'cubic-bezier(0,0,1,1)', 'ease-in': 'cubic-bezier(.42,0,1,1)', 'ease-out': 'cubic-bezier(0,0,.58,1)', 'ease-in-out': 'cubic-bezier(.42,0,.58,1)', ease: 'cubic-bezier(.25,.1,.25,1)' };
function egri(ad: string, p: number): number {
  const s = EGRI[ad] ?? ad, v = (/\(([^)]*)\)/.exec(s)?.[1] ?? '').split(',').map(parseFloat);
  if (s.startsWith('steps')) return 0;
  if (s.startsWith('linear')) { const i = Math.min(v.length - 2, Math.floor(p * (v.length - 1))), k = p * (v.length - 1) - i; return v[i] + (v[i + 1] - v[i]) * k; }
  const b = (t: number, q: number, r: number) => 3 * (1 - t) ** 2 * t * q + 3 * (1 - t) * t * t * r + t ** 3;
  let a = 0, z = 1;
  for (let i = 0; i < 30; i++) { const m = (a + z) / 2; if (b(m, v[0], v[2]) < p) a = m; else z = m; }
  return b(a, v[1], v[3]);
}
function durus(l: Oynanan[], el: string, t: number): Durus {
  const a = l.filter((x) => x.el === el).pop();
  if (!a) return DUZ;
  const p = Math.min(1, Math.max(0, (t - a.bas) / a.sure)), i = Math.max(0, a.k.findIndex((k, j) => j > 0 && p <= k.offset!) - 1);
  const A = coz(a.k[i].transform), B = coz(a.k[i + 1].transform), o = a.k[i].offset!, g = a.k[i + 1].offset! - o, e = g > 0 ? egri(String(a.k[i].easing), (p - o) / g) : 1;
  return { x: A.x + (B.x - A.x) * e, y: A.y + (B.y - A.y) * e, d: A.d + (B.d - A.d) * e, sx: A.sx + (B.sx - A.sx) * e, sy: A.sy + (B.sy - A.sy) * e };
}
function uygula([px, py]: Nokta, d: Durus, [bx, by, w, h]: readonly number[], eksen = '50% 50%'): Nokta {
  const [ex, ey] = eksen.split(' ').map((v) => parseFloat(v) / 100), ox = bx + ex * w, oy = by + ey * h, a = (d.d * Math.PI) / 180;
  const x = (px - ox) * d.sx, y = (py - oy) * d.sy;
  return [ox + (d.x / 100) * w + x * Math.cos(a) - y * Math.sin(a), oy + (d.y / 100) * h + x * Math.sin(a) + y * Math.cos(a)];
}
const YER = olcu.yer as Record<string, number[]>, PARCA = olcu.parca as Partial<Record<CanliTur, string[]>>, CIZIM = cizimler as unknown as Record<string, { kabuk: Nokta[]; dolu: string[] }>;
const BUTUN = [0, 0, 728, 788], BOLUNEN: CanliTur[] = ['duraklat', 'menu', 'ucNokta', 'ozgur', 'ayni'];
/** t anında işaretin çizimindeki bir nokta düğmede nerededir */
function yeri(tur: CanliTur, ad: string, l: Oynanan[], n: Nokta, t: number): Nokta {
  if (BOLUNEN.includes(tur)) return uygula(uygula(n, durus(l, ad, t), YER[ad]), durus(l, 'isaret', t), BUTUN, '50% 46%');
  const ana = !['cubuk', 'dalga1', 'dalga2'].includes(ad);
  return uygula(n, durus(l, ana ? 'isaret' : ad, t), YER[ad], ana ? HAREKET[tur].eksen : ad === 'cubuk' ? undefined : '-90% 50%');
}
const noktalar = (ad: string): Nokta[] => CIZIM[ad].dolu.flatMap((s, i) => [...parseInt(s, 16).toString(2).padStart(52, '0')].flatMap((b, j): Nokta[] => (b === '1' ? [[j * 14 + 7, i * 14 + 7]] : [])));

/** Onaylı hareketler (ev, geri, dinle) ve okların bilerek çıkıp geri girmesi, ses çubuğunun dışarıdan gelmesi ölçülmez */
const SERBEST = new Set<string>(['ev', 'geri', 'ileri', 'onceki', 'sonraki', 'dinle', 'sesAcik', 'sesKapali gecis']);
const YUZ = 297, PAY = 5;

describe('hareketler', () => {
  it('özgür boyada yalnız fırça ve hazır boya izi hareket eder', () => {
    const { oynanan, son } = dene(HAREKET.ozgur.goster);
    expect(PARCA.ozgur).toEqual(['ozgur-kagit', 'ozgur-iz', 'ozgur-firca']);
    expect(son.has('ozgur-kagit')).toBe(false);
    const iz = oynanan.find(h => h.el === 'ozgur-iz')!;
    expect(iz.k[0].clipPath).toEqual(iz.k.at(-1)?.clipPath);
    expect(iz.k.some(k => k.clipPath !== iz.k[0].clipPath)).toBe(true);
    expect(durus(oynanan, 'ozgur-firca', iz.sure * .28).x).toBeLessThan(-60);
  });

  it('iki kelebek gövdelerini oynatmadan aynı anda kanat çırpar', () => {
    const { oynanan, son, sure } = dene(HAREKET.ayni.goster);
    expect(son.has('ayni-govde')).toBe(false);
    for (const yan of ['sol', 'sag']) {
      const kanat = (n: number) => durus(oynanan, `ayni-${yan}-${n}`, sure / 4);
      expect(kanat(1)).toEqual(kanat(2));
      expect(kanat(1).sx).toBeLessThan(.7);
      expect(kanat(1).x).toBeCloseTo((yan === 'sol' ? 50 : -50) * (1 - kanat(1).sx));
    }
  });

  for (const t of TURLER) for (const ad of ['goster', 'bosta', 'gecis'] as const) {
    const h = HAREKET[t][ad];
    if (!h) continue;
    const basili = ad === 'goster';
    it(`${t} ${ad}: bütün parçalar yerine döner, bildirilen sürede biter`, () => {
      const r = dene((o) => oynatHareket(o, h, basili ? String(EZIK.transform) : 'none'));
      if (basili) expect(r.son.has('isaret'), 'ezilen işaret').toBe(true);
      for (const [el, s] of r.son) if (!el.startsWith('toz') && el !== 'kino') expect(yerinde(s), `${el} ${String(s.transform)}`).toBe(true);
      for (const el of ['toz0', 'toz1', 'kino', 'kapi-acik']) if (r.son.has(el)) expect(r.son.get(el)!.opacity, el).toBe(0);
      expect(r.enGec).toBeLessThanOrEqual(r.sure + 60);
      expect(r.sure).toBeLessThanOrEqual(2200);
    });
    if (!PARCA[t] || SERBEST.has(t) || SERBEST.has(`${t} ${ad}`)) continue;
    it(`${t} ${ad}: işaret yüzün içinde kalır, kesilmez`, () => {
      const r = dene((o) => oynatHareket(o, h, basili ? String(EZIK.transform) : 'none'));
      let en = 0, ne = 0;
      for (let ms = 0; ms <= r.sure; ms += 8) for (const p of PARCA[t]!) for (const n of CIZIM[p].kabuk) {
        const [x, y] = yeri(t, p, r.oynanan, n, ms), u = Math.hypot(x - 364, y - 364);
        if (u > en) { en = u; ne = ms; }
      }
      expect(en, `${ne} ms`).toBeLessThanOrEqual(YUZ - PAY);
    });
    it(`${t} ${ad}: uçan parçalar işaretin üstüne binmez, birbirine değmez`, () => {
      const r = dene((o) => oynatHareket(o, h, basili ? String(EZIK.transform) : 'none'));
      const yol = r.ucan.filter((x) => x.ad !== 'bulut').map(({ ad: a, u }) => ({ a, u, k: ucusKareleri(u) }));
      const konum = ({ u, k }: (typeof yol)[number], ms: number) => {
        const p = (ms - u.gecikme!) / (u.sure ?? 1100);
        if (p <= 0 || p >= 0.9) return null;
        const i = Math.floor(p * 12), f = p * 12 - i, A = coz(k[i].transform), B = coz(k[i + 1].transform), m = (q: number, w: number) => q + (w - q) * f;
        return { x: u.x + (m(A.x, B.x) / 100) * u.boy, y: u.y + (m(A.y, B.y) / 100) * u.boy, r: (m(A.sx, B.sx) * u.boy) / 2 };
      };
      const hata: string[] = [];
      for (let ms = 0; ms <= r.sure; ms += 24) {
        const s = yol.map((y) => ({ y, p: konum(y, ms) })).filter((v) => v.p);
        s.forEach((v, i) => s.slice(i + 1).forEach((w) => { if (Math.hypot(v.p!.x - w.p!.x, v.p!.y - w.p!.y) < (v.p!.r + w.p!.r) * 0.72) hata.push(`${ms} ms: iki ${v.y.a} (${v.y.u.x},${v.y.u.y}) (${w.y.u.x},${w.y.u.y})`); }));
        const yildiz = s.filter((v) => v.y.a === 'yildiz');
        if (!yildiz.length) continue;
        const n = PARCA[t]!.flatMap((p) => noktalar(p).map((q) => yeri(t, p, r.oynanan, q, ms)));
        for (const v of yildiz) { const ic = n.filter(([x, y]) => Math.hypot(x - v.p!.x, y - v.p!.y) < v.p!.r * 0.95).length; if (ic > 1) hata.push(`${ms} ms: yıldız (${v.y.u.x},${v.y.u.y}) işarete ${ic} kare biniyor`); }
      }
      expect(hata).toEqual([]);
    });
  }
});
