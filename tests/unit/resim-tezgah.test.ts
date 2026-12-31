import { describe, expect, it } from 'vitest';
import { GOREVLER, Tezgah, damlaDegdi, degdi, gorevSec, kulakBoyasi, sonuc, type Boya, type Gorev } from '../../resim/src/boya-karistir/tezgah';
import { Karin } from '../../resim/src/boya-karistir/karin';
import { dokunusBoyu, surusYeri, type SurusHali } from '../../resim/src/boya-karistir/surus';
import { ANA_BOYALAR, karisimBul, type AnaBoya } from '../../resim/src/boya-karistir/renkler';
import { Palet, canliRenkleri, fircayaKaris } from '../../resim/src/boya-karistir/palet';
import { Akis, ustune } from '../../resim/src/boya-karistir/akis';
import { IZ_YARI, IZ_YUKARI, IzYolu, adimla, gecit, siradaki, type MasaOlcusu } from '../../resim/src/boya-karistir/yuruyus';

const id = (b?: Boya) => b && sonuc(b).id;
describe('Boya Karıştır · tezgâh', () => {
  it('iki kâsede iki ayrı renk yapılır, fırça hangisine batarsa o sürülür', () => {
    const t = new Tezgah(3);
    expect(t.dok(0, 'kirmizi')).toBe('dokuldu'); expect(t.dok(0, 'kirmizi')).toBe('ayni'); expect(t.dok(0, 'sari')).toBe('dokuldu'); expect(t.dok(0, 'mavi')).toBe('dolu');
    expect(t.batir(0)).toBe(false); expect(t.karistir(0).id).toBe('turuncu');
    t.dok(1, 'mavi'); t.dok(1, 'kirmizi'); expect(t.karistir(1).id).toBe('mor');
    expect(t.batir(0)).toBe(true); expect(t.boya(0)?.renk.id).toBe('turuncu'); expect(t.firca).toBeUndefined(); expect(t.boya(1)).toBeUndefined();
    t.batir(1); expect(t.boya(1)?.renk.id).toBe('mor'); expect(t.kalan).toEqual([2]);
  });
  it('kavanozdan alınan boya boyalı yerde karışır, kâseden alınan altını kapatır', () => {
    const t = new Tezgah(1);
    t.al('kirmizi'); expect(t.boya(0)).toMatchObject({ karisti: false }); t.al('kirmizi'); expect(t.boya(0)).toMatchObject({ karisti: false });
    t.al('beyaz'); expect(id(t.surunce(0))).toBe('pembe'); expect(t.boya(0)).toMatchObject({ karisti: true, renk: { id: 'pembe' } });
    t.al('mavi'); expect(t.boya(0)?.renk.id).toBe('lila'); t.al('sari'); expect(t.boya(0)?.renk.id).toBe('camur');
    t.dok(0, 'sari'); t.dok(0, 'mavi'); t.karistir(0); t.batir(0); expect(t.boya(0)?.renk.id).toBe('yesil');
  });
  it('yandan taşıp silinen boya unutulur: sonraki boya onunla karışmaz', () => {
    const t = new Tezgah(2); t.al('sari'); t.degdir(0); t.degdir(1); t.boya(1); t.unut(0); expect(t.yarim[0]).toBeUndefined();
    t.al('mavi'); expect(id(t.surunce(0))).toBe('mavi'); expect(t.boya(0)).toMatchObject({ karisti: false, renk: { id: 'mavi' } }); expect(id(t.parcalar[1])).toBe('sari');
  });
  it('yarım kalan yer boyasını saklar: aynı renkle sürer, başka kavanozla karışır, kâse rengiyle ona döner', () => {
    const t = new Tezgah(2); t.al('sari'); t.degdir(0); t.degdir(1); expect(t.kalan).toEqual([0, 1]); expect(id(t.boya(1)?.renk && t.parcalar[1])).toBe('sari'); expect(id(t.yarim[0])).toBe('sari');
    t.al('mavi'); expect(id(t.surunce(0))).toBe('yesil'); t.degdir(0); t.degdir(0); expect(id(t.yarim[0])).toBe('yesil'); expect(t.boya(0)).toMatchObject({ karisti: true, renk: { id: 'yesil' } }); expect(t.yarim[0]).toBeUndefined();
    const k = new Tezgah(1); k.al('sari'); k.degdir(0); k.dok(0, 'kirmizi'); k.dok(0, 'beyaz'); k.karistir(0); k.batir(0); expect(k.boya(0)).toMatchObject({ karisti: false, renk: { id: 'pembe' } });
  });
  it('kâğıt katlanınca boya boş yana geçer, iki yan boyalıysa karışır', () => {
    const t = new Tezgah(5), C = [[0, 1], [2, 3]] as const; expect(t.katlanir(C)).toBe(false);
    t.al('kirmizi'); t.boya(0); t.al('sari'); t.boya(1); t.al('mavi'); t.boya(3); expect(t.katlanir(C)).toBe(true);
    expect(t.katla(C)).toEqual([{ parca: 0, karisti: true }, { parca: 1, karisti: true }, { parca: 2, karisti: false }]);
    expect([id(t.parcalar[0]), id(t.parcalar[1]), id(t.parcalar[2]), id(t.parcalar[3])]).toEqual(['turuncu', 'turuncu', 'mavi', 'mavi']);
    expect(t.katlanir(C)).toBe(false); expect(t.katla(C)).toEqual([]);
  });
  it('hangi iki boya değerse değsin tabloda bir renk çıkar', () => {
    const hepsi: AnaBoya[][] = []; for (const a of ANA_BOYALAR) { hepsi.push([a]); for (const b of ANA_BOYALAR) { hepsi.push([a, b]); for (const c of ANA_BOYALAR) hepsi.push([a, b, c]); } }
    for (const a of hepsi) for (const b of hepsi) { const s = degdi(a, b)!; expect(karisimBul(s)).not.toBeNull(); expect(id(degdi(b, a))).toBe(id(s)); }
    expect(degdi(undefined, undefined)).toBeUndefined();
  });
  const CIFT = [[0, 1], [2, 3]] as const, kur = (g: Gorev, n = g.bas.length) => { const t = new Tezgah(n, g.hedef); t.oran = g.is === 'oran' || g.is === 'uc'; g.bas.forEach((b, p) => { t.parcalar[p] = b; }); return t; };
  it('5–6 yaş kanat: hazır kanadın eşine tek boya sürülür, katlanınca istenen renk çıkar; başka her boya başka renk verir', () => {
    for (const g of GOREVLER.kanat) {
      const t = kur(g), bos = [0, 1, 2, 3].filter((p) => !g.bas[p]); expect(bos.length).toBe(2); expect(t.kalan).toEqual([0, 1, 2, 3]); const cevap = bos.map((p) => t.gereken(p, p ^ 1)); for (const c of cevap) { expect(c).toHaveLength(1); expect(c[0]).not.toBe('beyaz'); } // boş kâğıtta beyaz görünmez
      expect(cevap[0]).not.toEqual(cevap[1]); // iki kanadın cevabı aynı değildir
      bos.forEach((p, i) => { t.al(cevap[i][0]); t.boya(p); }); t.katla(CIFT); expect(t.kalan).toEqual([]);
      for (const p of bos) for (const b of ANA_BOYALAR) { const y = kur(g); y.al(b); y.boya(p); y.katla(CIFT); expect(y.tutar(p)).toBe(b === y.hedef![p].find((x) => !g.bas[p ^ 1]!.includes(x))); y.geri(p); y.geri(p ^ 1, g.bas[p ^ 1]); expect(y.kalan).toEqual([0, 1, 2, 3]); }
    }
  });
  it('5–6 yaş ust: her yerin üstüne tek doğru boya vardır; yanlışta alttaki kat geri gelir', () => {
    for (const g of GOREVLER.ust) {
      const t = kur(g); expect(new Set(g.hedef!.map((b) => id(b))).size).toBe(3); expect(t.kalan).toEqual([0, 1, 2]);
      for (const p of [0, 1, 2]) {
        const [dogru, ...cok] = t.gereken(p); expect(cok).toEqual([]);
        for (const b of ANA_BOYALAR) if (b !== dogru) { t.al(b); const r = t.boya(p)!; expect(r.tuttu).toBe(false); expect(id(r.once)).toBe(id(g.bas[p])); t.geri(p, r.once); expect(t.kalan).toContain(p); }
        t.al(dogru); expect(t.boya(p)).toMatchObject({ tuttu: true, karisti: true }); expect(t.kalan).not.toContain(p);
      }
    }
  });
  it('5–6 yaş oran: aynı iki boyanın iki ayrı oranı; aynı boya iki kez dökülür, üç kez dökülmez', () => {
    for (const g of GOREVLER.oran) {
      const t = kur(g), [a, b, yuz] = g.hedef!; expect(new Set(a)).toEqual(new Set(b)); expect(new Set([id(a), id(b), id(yuz)]).size).toBe(3); expect(t.kalan).toEqual([0, 1]);
      expect(t.dok(0, a[0])).toBe('dokuldu'); expect(t.dok(0, a[0])).toBe('dokuldu'); expect(t.karisir(0)).toBe(false); expect(t.dok(0, a[0])).toBe('ayni'); expect(t.dok(0, a[2])).toBe('dokuldu'); expect(t.karisir(0)).toBe(true); expect(t.dok(0, a[0])).toBe('dolu'); t.karistir(0);
      expect(t.yarar(0)).toEqual([{ parca: 0 }]); t.batir(0); expect(t.boya(0)?.tuttu).toBe(true);
      // bire bir karışım ikisine de benzemez, bir damla daha isteyen yola çıkar
      const [x, y] = [b[0], b[1]]; t.dok(1, x); t.dok(1, y); t.karistir(1); expect(t.yarar(1)).toEqual([{ parca: 1, ekle: y }]); t.dok(1, y); t.karistir(1); t.batir(1); expect(t.boya(1)?.tuttu).toBe(true); expect(t.kalan).toEqual([]);
      const z = kur(g), dis = ANA_BOYALAR.find((v) => !a.includes(v))!; z.dok(0, a[0]); z.dok(0, dis); z.karistir(0); expect(z.yarar(0)).toEqual([]); z.bosalt(0); expect(z.kaseler[0].damlalar).toEqual([]); expect(z.alir(0)).toBe(true);
    }
  });
  it('5–6 yaş uc: gösterilen boyalar hep resimde olmayan bir renge götürür; aynı renk ve ikiz kâseler bilinir', () => {
    const t = kur(gorevSec('uc', 0), 3);
    for (const [p, i] of [[0, 0], [1, 1], [2, 0]] as const) {
      for (let n = 0; n < 3 && !(t.karisir(i) && !t.yapildi(t.kaseler[i].damlalar)); n++) { const b = t.yeniyeGiden(i); expect(b).toBeDefined(); expect(t.dok(i, b!)).toBe('dokuldu'); }
      t.karistir(i); expect(t.yapildi(t.kaseler[i].damlalar)).toBe(false); t.batir(i); t.boya(p); expect(t.yapildi(t.kaseler[i].damlalar)).toBe(true);
    }
    expect(t.kalan).toEqual([]); expect(new Set(t.parcalar.map((b) => id(b))).size).toBe(3);
    const k = kur(gorevSec('uc', 1), 3); for (const i of [0, 1] as const) { expect(k.ikiz).toBe(false); k.dok(i, i ? 'sari' : 'mavi'); k.dok(i, i ? 'mavi' : 'sari'); k.karistir(i); } expect(k.ikiz).toBe(true); k.dok(1, 'beyaz'); expect(k.ikiz).toBe(false); k.karistir(1); expect(k.ikiz).toBe(false);
  });
  it('5–6 yaş iki: aynı renge ayrı yollardan varılır, eksik kalan yolda sayılır, yabancı boya yoldan çıkarır', () => {
    for (const g of GOREVLER.iki) {
      const [x, y] = g.hedef![0]; // iki ana boya; üçüncüsü beyaz
      const surmek = (t: Tezgah, p: number, ...l: AnaBoya[]) => l.forEach((b) => { t.al(b); t.boya(p); });
      for (const yol of [[[x, 'beyaz'], [y]], [[y, 'beyaz'], [x]], [[x, y], [x, 'beyaz']], [[x, y, 'beyaz'], []]] as AnaBoya[][][]) { const t = kur(g); surmek(t, 0, ...yol[0]); surmek(t, 1, ...yol[1]); t.katla(CIFT); expect(t.tutar(0) && t.tutar(1)).toBe(true); expect(t.kalan).toEqual([2, 3]); }
      const t = kur(g); surmek(t, 2, x); surmek(t, 3, y); expect(t.gereken(2, 3)).toEqual(['beyaz']); t.katla(CIFT); expect(t.yolda(2)).toBe(true); expect(t.tutar(2)).toBe(false); surmek(t, 3, 'beyaz'); expect(t.katlanir(CIFT)).toBe(true); t.katla(CIFT); expect(t.tutar(2)).toBe(true);
      const c = kur(g), dis = ANA_BOYALAR.find((v) => !g.hedef![0].includes(v))!; surmek(c, 0, x); surmek(c, 1, dis); c.katla(CIFT); expect(c.yolda(0)).toBe(false); expect(c.tutar(0)).toBe(false);
    }
  });
  it('Kino\'nun kulağı: kâseden gelen boya kapatır, kavanozdan gelen karışır, hiç çamur olmaz; fırça boşalmaz', () => {
    const t = new Tezgah(3); t.dok(0, 'mavi'); t.dok(0, 'sari'); t.karistir(0); t.batir(0); const f = t.firca!;
    expect(id(kulakBoyasi(undefined, f))).toBe('yesil'); expect(id(kulakBoyasi(['kirmizi'], f))).toBe('yesil'); expect(t.firca).toBe(f);
    expect(id(kulakBoyasi(['kirmizi'], { damlalar: ['beyaz'], ust: true }))).toBe('pembe'); expect(id(kulakBoyasi(undefined, { damlalar: ['mavi'], ust: true }))).toBe('mavi');
    expect(id(kulakBoyasi(['kirmizi', 'mavi'], { damlalar: ['sari'], ust: true }))).toBe('sari'); expect(kulakBoyasi(undefined, { damlalar: ['kirmizi', 'sari', 'mavi'], ust: false })).toBeUndefined();
  });
  it('kulaktan sıçrayan damla dostun rengini görünür değiştirir, çamur yapmaz', () => {
    const l: AnaBoya[][] = [...ANA_BOYALAR.map((a) => [a]), ...ANA_BOYALAR.flatMap((a, i) => ANA_BOYALAR.slice(i + 1).map((b) => [a, b]))];
    for (const a of l) for (const b of l) for (const d of l) {
      const r = damlaDegdi([a, b], d, [1, 0]); if (id(a) === id(d) && id(b) === id(d)) { expect(r).toBeUndefined(); continue; }
      expect(r).toBeDefined(); expect(id(r!.boya)).not.toBe(id([a, b][r!.yer])); expect(id(r!.boya)).not.toBe('camur');
    }
    expect(damlaDegdi([['sari'], ['kirmizi']], ['mavi'], [0, 1])).toMatchObject({ yer: 0 }); expect(id(damlaDegdi([['sari'], ['kirmizi']], ['mavi'], [0, 1])!.boya)).toBe('yesil');
  });
  it('bukalemun: çocuğun kurduğu her renge yalayarak varılır, yanlışta sıfıra düşülmez', () => {
    const arkalar: AnaBoya[][] = []; for (const [i, a] of ANA_BOYALAR.entries()) for (const [j, b] of ANA_BOYALAR.entries()) { if (j <= i) continue; arkalar.push([a, b]); for (const [k, c] of ANA_BOYALAR.entries()) if (k > j) arkalar.push([a, b, c]); }
    expect(new Set(arkalar.map((a) => id(a))).size).toBe(arkalar.length); // her tarifin kendi rengi var
    for (const arka of arkalar) {
      const k = new Karin(arka); let son = ''; for (let n = 0; n < 3 && son !== 'tuttu'; n++) son = k.yala(k.eksik[0]); expect(son).toBe('tuttu'); expect(id(k.ic)).toBe(id(arka));
      for (const x of ANA_BOYALAR) for (const y of ANA_BOYALAR) for (const z of ANA_BOYALAR) { // rastgele basan çocuk da her yerden sonuca varır
        const r = new Karin(arka); for (const b of [x, y, z]) { const s = r.yala(b); if (s === 'tuttu') break; if (s === 'yanlis') { expect(r.hapsir()).toBe(b); expect(arka).not.toContain(b); } expect(r.ic.every((v) => arka.includes(v))).toBe(true); }
        if (id(r.ic.length ? r.ic : undefined) === id(arka)) continue; for (let n = 0; n < 3; n++) if (r.eksik.length) r.yala(r.eksik[0]); expect(id(r.ic)).toBe(id(arka));
      }
    }
    const t = new Karin(['kirmizi', 'sari']); expect(t.yala('kirmizi')).toBe('yolda'); expect(t.yala('kirmizi')).toBe('ayni'); expect(t.yala('mavi')).toBe('yanlis'); expect(t.hapsir()).toBe('mavi'); expect(t.ic).toEqual(['kirmizi']); expect(t.yala('sari')).toBe('tuttu');
    const m = new Karin(['kirmizi', 'sari']); expect(m.yala('mavi')).toBe('yanlis'); expect(m.hapsir()).toBe('mavi'); expect(m.ic).toEqual([]); expect(m.yala('sari')).toBe('yolda');
  });
  it('yeni basış hangi parçaya indiyse orası boyanır; taşma koruması yalnız süren sürüş içindir', () => {
    const hal = (s: Partial<SurusHali>): SurusHali => ({ ilk: false, alir: true, dolu: false, oncelikli: false, ustuste: false, pay: 0, bosVar: false, ...s });
    for (const ustuste of [false, true]) for (const pay of [0, 0.25, 0.6]) for (const bosVar of [false, true]) expect(surusYeri(hal({ alt: 2, kilit: 0, ilk: true, dolu: true, ustuste, pay, bosVar }))).toBe('gec'); // kurbağanın başı yarımken göbeğine basan çocuk göbeği boyar
    expect(surusYeri(hal({ alt: 2, kilit: 0, dolu: true, ustuste: true, pay: 0.3 }))).toBe('kal'); expect(surusYeri(hal({ alt: 2, kilit: 0, dolu: true }))).toBe('kal'); // aynı sürüş taşarsa başladığı yerde kalır
    expect(surusYeri(hal({ alt: 2, kilit: 0, dolu: true, ustuste: true, pay: 0.1 }))).toBe('dene'); expect(surusYeri(hal({ alt: 2, kilit: 0 }))).toBe('dene'); expect(surusYeri(hal({ alt: 2 }))).toBe('gec');
    expect(surusYeri(hal({ alt: 2, kilit: 0, ilk: true, alir: false }))).toBe('kal'); expect(surusYeri(hal({ kilit: 0, ilk: true }))).toBe('kal'); expect(surusYeri(hal({ alt: 2, dolu: true, bosVar: true }))).toBe('kal'); expect(surusYeri(hal({ alt: 2, dolu: true, bosVar: true, oncelikli: true }))).toBe('gec');
  });
  it('yalnız dokunan çocuk: üç ayrı yere basınca parça dolar', () => {
    for (const [en, boy] of [[20, 20], [40, 9], [12, 30], [8, 8]]) for (const yerler of [[[0.2, 0.2], [0.8, 0.5], [0.4, 0.9]], [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]], [[0.05, 0.9], [0.9, 0.1], [0.5, 0.5]]]) {
      const l = Array.from({ length: en * boy }, (_, i) => ({ x: (i % en) * 14, y: Math.floor(i / en) * 14, s: false })); let kac = 0;
      for (const [x, y] of yerler) { const u = (q: { x: number; y: number }) => Math.hypot(q.x - x * en * 14, q.y - y * boy * 14), r = dokunusBoyu(l.filter((q) => !q.s).map(u), l.length, 0.62, 50); for (const q of l) if (u(q) < r) q.s = true; kac++; if (l.filter((q) => q.s).length / l.length > 0.62) break; }
      expect(kac).toBeLessThanOrEqual(3); expect(l.filter((q) => q.s).length / l.length).toBeGreaterThan(0.62);
    }
  });
  it('hedefsiz turda üçüncü boya: her boya bir kez dökülür', () => {
    const t = new Tezgah(1); t.dok(0, 'kirmizi'); t.dok(0, 'sari'); t.karistir(0); expect(t.dok(0, 'beyaz')).toBe('dolu'); t.ucuncu = true; expect(t.dok(0, 'sari')).toBe('ayni'); expect(t.dok(0, 'beyaz')).toBe('dokuldu'); expect(t.karistir(0).id).toBe('seftali'); expect(t.dok(0, 'mavi')).toBe('dolu');
  });
});

describe('Boya Karıştır · akan boya', () => {
  const RENK: Record<string, [number, number, number]> = { kirmizi: [233, 53, 43], sari: [255, 209, 46], mavi: [31, 111, 224], turuncu: [255, 127, 31], yesil: [53, 184, 75], mor: [138, 71, 214] };
  const yuzey = (karisir = true) => new Akis(120, 120, 6, (b) => RENK[id(b)!], karisir), hepsi = { x: 0, y: 0, w: 120, h: 120 };
  const cizgi = (y: Akis, b: Boya, [x0, y0]: number[], [x1, y1]: number[], r = 14) => { y.basla(b); for (let i = 0; i <= 40; i++) y.daire(x0 + ((x1 - x0) * i) / 40, y0 + ((y1 - y0) * i) / 40, r); };
  const nokta = (v: ArrayLike<number>, x: number, y: number) => Array.from({ length: 4 }, (_, i) => v[(y * 120 + x) * 4 + i]);
  /** Çizgiye ve kenar yumuşaklığına değmeyen noktalarda görülen ayrı renkler. */
  const duzRenkler = (v: ArrayLike<number>) => { const s = new Map<string, number>(); for (let y = 1; y < 119; y++) for (let x = 1; x < 119; x++) { const n = nokta(v, x, y).join(); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => nokta(v, x + a, y + b).join() === n)) s.set(n, (s.get(n) ?? 0) + 1); } return [...s.keys()].sort(); };

  it('iki iz kesişince kesişim tek düz karışım rengidir, çizgi her yerde siyahtır', () => {
    for (const [a, b, c] of [['sari', 'mavi', 'yesil'], ['kirmizi', 'mavi', 'mor'], ['kirmizi', 'sari', 'turuncu']] as const) {
      const y = yuzey(); cizgi(y, [a], [15, 60], [105, 60]); cizgi(y, [b], [60, 15], [60, 105]); const v = y.goruntu(hepsi);
      expect(nokta(v, 25, 60)).toEqual([...RENK[a], 255]); expect(nokta(v, 60, 25)).toEqual([...RENK[b], 255]); expect(nokta(v, 60, 60)).toEqual([...RENK[c], 255]);
      expect(nokta(v, 46, 60)).toEqual([12, 10, 10, 255]); expect(nokta(v, 60, 46)).toEqual([12, 10, 10, 255]);
      expect(duzRenkler(v)).toEqual(['0,0,0,0', '12,10,10,255', [...RENK[a], 255].join(), [...RENK[b], 255].join(), [...RENK[c], 255].join()].sort());
      y.bitir(); expect(y.goruntu(hepsi)).toEqual(v); // iz bitince görüntü oynamaz
    }
  });
  it('aynı iz kendi üstünden geçince ne ton ne çizgi doğar', () => {
    const y = yuzey(); cizgi(y, ['mavi'], [15, 60], [105, 60]); for (let i = 0; i <= 40; i++) y.daire(60, 15 + (90 * i) / 40, 14); cizgi(y, ['mavi'], [20, 20], [100, 100]);
    const v = y.goruntu(hepsi); expect(nokta(v, 60, 60)).toEqual([...RENK.mavi, 255]); expect(nokta(v, 46, 60)).toEqual([...RENK.mavi, 255]); expect(duzRenkler(v)).toEqual(['0,0,0,0', '12,10,10,255', [...RENK.mavi, 255].join()].sort());
  });
  it('yalnız değişen pencere çizilir ve bütünüyle aynı görüntüyü verir', () => {
    const y = yuzey(), ekran = new Uint8ClampedArray(120 * 120 * 4), koy = () => { const p = y.degisen(); if (!p) return 0; const v = y.goruntu(p); for (let j = 0; j < p.h; j++) ekran.set(v.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((p.y + j) * 120 + p.x) * 4); return p.w * p.h; };
    for (const [b, d] of [[['sari'], (i: number) => [15 + i * 2, 60]], [['mavi'], (i: number) => [60, 15 + i * 2]], [['kirmizi'], (i: number) => [20 + i * 2, 20 + i * 2]]] as const) { y.basla(b as Boya); for (let i = 0; i < 44; i++) { const [a, c] = d(i); y.daire(a, c, 12 + (i % 5)); expect(koy()).toBeLessThan(50 * 50); } }
    expect(koy()).toBe(0); expect(ekran).toEqual(y.goruntu(hepsi));
  });
  it('serbest boyada kenar kendi renginin koyusudur, iki boyanın arasında çizgi yoktur', () => {
    const y = new Akis(120, 120, 6, (b) => RENK[id(b)!], true, () => [1, 2, 3]); cizgi(y, ['sari'], [15, 60], [105, 60]); cizgi(y, ['mavi'], [60, 15], [60, 105]); const v = y.goruntu(hepsi);
    expect(duzRenkler(v)).toEqual(['0,0,0,0', [...RENK.sari, 255].join(), [...RENK.mavi, 255].join(), [...RENK.yesil, 255].join()].sort()); expect(nokta(v, 60, 45)[0]).toBeGreaterThan(30); expect(nokta(v, 25, 47)).toEqual([1, 2, 3, 255]); expect(nokta(v, 25, 44)[3]).toBe(0);
  });
  it('boş yerler en yakın boyayla dolar, çocuğun sürdüğü yer aynen kalır', () => {
    const y = yuzey(); cizgi(y, ['sari'], [10, 20], [110, 20]); cizgi(y, ['mavi'], [10, 100], [110, 100]); const yaz = y.doluSatir(1), v = new Uint8ClampedArray(120 * 120 * 4); for (let j = 0; j < 120; j++) yaz(0, j, 120, v, j * 480);
    for (const x of [5, 60, 115]) { expect(nokta(v, x, 20)).toEqual([...RENK.sari, 255]); expect(nokta(v, x, 40)).toEqual([...RENK.sari, 255]); expect(nokta(v, x, 78)).toEqual([...RENK.mavi, 255]); expect(nokta(v, x, 119)).toEqual([...RENK.mavi, 255]); }
    expect(y.boyasi(60, 60)).toBeUndefined();
  });
  it('leke biçimi döner, küçülür, alttaki izle karışır; örten iz alttakini kapatır', () => {
    const k = { w: 20, h: 20, a: Array.from({ length: 400 }, (_, n) => (n % 20 > 2 && n % 20 < 17 && n > 60 && n < 340 ? 255 : 0)) };
    const y = yuzey(); cizgi(y, ['sari'], [15, 60], [105, 60]); y.basla(['kirmizi']); y.damga(k, 60, 60, 80, 80, Math.PI / 4); y.bitir(); expect(id(y.boyasi(60, 60))).toBe('turuncu'); expect(id(y.boyasi(60, 90))).toBe('kirmizi'); expect(y.boyasi(35, 35)).toBeUndefined();
    const o = yuzey(false); cizgi(o, ['sari'], [15, 60], [105, 60]); cizgi(o, ['mavi'], [60, 15], [60, 105]); expect(id(o.boyasi(60, 60))).toBe('mavi');
  });
  it('iz durunca ince kırıntı kalmaz, büyük alanlar durur', () => {
    const y = yuzey(); cizgi(y, ['sari'], [15, 60], [105, 60]); cizgi(y, ['mavi'], [15, 62], [105, 62]); expect(id(y.boyasi(60, 47))).toBe('sari'); y.topla(400);
    expect(id(y.boyasi(60, 47))).toBe('yesil'); expect(id(y.boyasi(60, 60))).toBe('yesil');
    const z = yuzey(); cizgi(z, ['sari'], [15, 60], [105, 60]); cizgi(z, ['mavi'], [60, 15], [60, 105]); z.topla(400); expect([id(z.boyasi(30, 60)), id(z.boyasi(60, 30)), id(z.boyasi(60, 60))]).toEqual(['sari', 'mavi', 'yesil']);
  });
  it('üçüncü ana renk çamur yapmaz, kendi rengi kalır', () => { expect(id(ustune(['sari', 'mavi'], ['kirmizi']))).toBe('kirmizi'); expect(id(ustune(['sari', 'mavi'], ['mavi']))).toBe('yesil'); expect(id(ustune(undefined, ['sari']))).toBe('sari'); });
});

describe('Boya Karıştır · salyangozun yolu', () => {
  const TABLET: MasaOlcusu = { rafSonu: 703, rafOnu: 1006, on: 1094 }, TELEFON: MasaOlcusu = { rafSonu: 635, rafOnu: 993, on: 1022 }, GENIS: MasaOlcusu = { ...TABLET, on: 1032 };
  /** saka.ts'teki yürüyüşün aynısı: hızı yumuşak döner. */
  function yuru(k: { x: number; y: number }, n: { x: number; y: number }, m: MasaOlcusu, izle: (k: { x: number; y: number }) => void) {
    let vx = 0, vy = 0; for (let i = 0; i < 1500; i++) { const h = siradaki(k, n, m), dx = h.x - k.x, dy = h.y - k.y, u = Math.hypot(dx, dy); if (u < 12 && !h.ara) return k; const ist = Math.min(1, u / 60 + 0.25); vx += ((dx / (u || 1)) * ist - vx) * 0.15; vy += ((dy / (u || 1)) * ist - vy) * 0.15; k = adimla(k, k.x + vx * 7.4, k.y + vy * 7.4, m); izle(k); } throw new Error('varamadı ' + JSON.stringify([k, n]));
  }
  it('iz hiçbir kavanozu örtmez, masanın ön çizgisine binmez, her yere varır', () => {
    expect([TABLET, TELEFON, GENIS].map((m) => gecit(m).gecer)).toEqual([true, false, false]);
    const yerler = [[150, 946], [1324, 440], [480, 1060], [1500, 700], [645, 900], [1700, 960], [40, 300], [1100, 860], [315, 946], [1010, 1070], [760, 950], [1850, 1075]];
    for (const m of [TABLET, TELEFON, GENIS]) { let k = { x: 1010, y: gecit(m).alt }; for (const a of yerler) for (const b of yerler) for (const [x, y] of [a, b]) k = yuru(k, { x, y }, m, (q) => { const c = q.y - IZ_YUKARI; expect(c + IZ_YARI).toBeLessThanOrEqual(m.on); if (q.x - IZ_YARI < m.rafSonu) expect(c - IZ_YARI).toBeGreaterThanOrEqual(m.rafOnu); }); }
  });
  const git = (y: IzYolu, a: number[], b: number[]) => { const u = Math.hypot(b[0] - a[0], b[1] - a[1]), kac = Math.floor(u / 4), dx = (b[0] - a[0]) / u, dy = (b[1] - a[1]) / u; y.basla(); const l = []; for (let i = 0; i <= kac; i++) l.push(y.adim({ x: a[0] + dx * i * 4, y: a[1] + dy * i * 4 }, dx, dy, 30, () => true)); y.bitir(); return l; };
  it('eski izin az yanından yürüyen iz tam üstüne oturur, biraz ötesinden yürüyen yanına yaslanır, kesen iz yerinden oynamaz', () => {
    const ust = new IzYolu(); git(ust, [0, 0], [800, 0]); for (const n of git(ust, [800, 24], [0, 24]).slice(30, -30)) expect(Math.abs(n.y)).toBeLessThan(1);
    const yan = new IzYolu(); git(yan, [0, 0], [800, 0]); for (const n of git(yan, [800, 52], [0, 52]).slice(30, -30)) expect(Math.abs(n.y - 60)).toBeLessThan(1);
    const kes = new IzYolu(); git(kes, [0, 0], [800, 0]); for (const n of git(kes, [400, -300], [400, 300])) expect(n.x).toBeCloseTo(400, 5);
  });
  it('eski ucun az ötesinde duran iz o uca uzar', () => { const y = new IzYolu(); git(y, [0, 0], [800, 0]); y.basla(); let e; for (let x = 400; x <= 772; x += 4) y.adim({ x, y: 0 }, 1, 0, 30, () => true); e = y.bitir(); expect(e?.l.at(-1)?.x).toBeCloseTo(800, 0); });
});

describe('Boya Karıştır · çanaklar ve serbest boyama', () => {
  it('karışım çanakta birikir: kavanoz rengi ve var olan renk yeni çanak istemez, beşincisi en eskisinin yerine geçer', () => {
    const p = new Palet(); expect(p.ekle(['kirmizi'])).toBeUndefined(); expect(p.ekle(['kirmizi', 'kirmizi'])).toBeUndefined();
    expect(p.ekle(['kirmizi', 'sari'])).toEqual({ yer: 0, yeni: true }); expect(p.ekle(['sari', 'kirmizi'])).toEqual({ yer: 0, yeni: false });
    p.ekle(['sari', 'mavi']); p.ekle(['kirmizi', 'mavi']); p.ekle(['kirmizi', 'beyaz']); expect(p.yerler.map(id)).toEqual(['turuncu', 'yesil', 'mor', 'pembe']);
    expect(p.ekle(['mavi', 'beyaz'])).toEqual({ yer: 0, yeni: true }); expect(p.ekle(['sari', 'beyaz'])).toEqual({ yer: 1, yeni: true }); expect(p.dolu).toBe(4);
  });
  it('yıkanmayan fırça sıradaki kavanozla karışır, üç ana renkte kahverengi olur ve öyle kalır', () => {
    let f: Boya = fircayaKaris(undefined, ['sari']); expect(id(f)).toBe('sari'); f = fircayaKaris(f, ['mavi']); expect(id(f)).toBe('yesil'); f = fircayaKaris(f, ['kirmizi']); expect(id(f)).toBe('camur'); expect(id(fircayaKaris(f, ['beyaz']))).toBe('camur');
  });
  it('canlı, her yerinde en çok hangi renk varsa onu alır; birden çok renk kullanıldıysa tek renk çıkmaz', () => {
    const K: Boya = ['kirmizi'], S: Boya = ['sari'], M: Boya = ['mavi'];
    expect(canliRenkleri([[{ boya: K, kac: 9 }, { boya: S, kac: 2 }], [{ boya: S, kac: 5 }], [{ boya: M, kac: 3 }]]).map(id)).toEqual(['kirmizi', 'sari', 'mavi']);
    expect(canliRenkleri([[{ boya: K, kac: 9 }, { boya: S, kac: 2 }], [{ boya: K, kac: 5 }, { boya: S, kac: 4 }], [{ boya: K, kac: 3 }]]).map(id)).toEqual(['kirmizi', 'sari', 'kirmizi']);
    expect(canliRenkleri([[{ boya: K, kac: 9 }], [], []]).map(id)).toEqual(['kirmizi', 'kirmizi', 'kirmizi']); expect(canliRenkleri([[{ boya: K, kac: 9 }, { boya: M, kac: 1 }], [], []]).map(id)).toEqual(['kirmizi', 'mavi', 'kirmizi']); expect(canliRenkleri([[], [], []])).toEqual([]);
  });
});
