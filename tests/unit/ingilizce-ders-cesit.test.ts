import { describe, expect, it } from 'vitest';
import {
  BULMA_OYUNLARI, DIGER_OYUNLAR, ISINMA_OYUNLARI, OLCU_SIRASI, isinmaAdaylari, isinmaCoz, isinmaKelimeleri, seviye1Sirasi, tumSiralar, ustSira,
} from '../../ingilizce/src/ders-cesit';
import { TUM_DERSLER, UNITELER, dersKelimeleri, kelimeBul, yeniKelimeler, type DersNo, type Kelime } from '../../ingilizce/src/icerik';
import { bosKayit, cevapIsle, dersBitir, tekrarSec, GUN_MS } from '../../ingilizce/src/ilerleme';
import { adimTipleri, dersPlani, type Adim } from '../../ingilizce/src/plan';

// Tekrarı kırma (1.2 planı madde 5; yönetici 25 Kasım 2026). Plandaki ölçüler:
//   · art arda oynanan iki dersin sırası aynı olmaz; her ada kendi sırasıyla akar
//   · ısınma her derste başka bir oyunla gelir; aynı ısınma sorusu iki derste üst üste gelmez (0)
function tohum(s: number) {
  let n = s;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}
const OYUNLAR = new Set<string>([...BULMA_OYUNLARI, ...DIGER_OYUNLAR]);
/** dersin akışı: ısınma dışındaki adımlar; art arda gelen aynı adımlar (dört tanışma, dört anlatım) tek sayılır */
const sira = (a: Adim[]) => a.map((x) => x.tip).filter((t, i, l) => t !== 'tekrar' && t !== l[i - 1]).join(' → ');
const plan = (uniteId: string, no: DersNo, r = 1) =>
  dersPlani({ unite: UNITELER.find((u) => u.id === uniteId)!, no, yas: '4', bilinen: [], isinma: [], ilk: false }, tohum(r + no));

describe('her adanın kendi ders sırası', () => {
  it('Seviye 1 sıraları kurala uyar: her ders bulma oyunuyla açılır, Kino\'ya Öğret ile şaka aynı derste değil, yedi oyunun hepsi', () => {
    const hepsi = tumSiralar();
    expect(hepsi.length).toBe(120);
    for (const s of hepsi) {
      for (const d of [s.d0, s.d1, s.d2]) {
        expect(BULMA_OYUNLARI).toContain(d[0]);
        expect(d.includes('ogret') && d.includes('sasirt')).toBe(false);
      }
      expect(new Set([...s.d0, ...s.d1, ...s.d2]).size).toBe(7);
    }
  });

  it('24 adanın her biri başka sırada; Çiftlik bugünkü sırada; komşu adaların aynı dersi aynı sırada değil', () => {
    const siralar = UNITELER.map((u) => seviye1Sirasi(u.id));
    expect(siralar[0]).toEqual(OLCU_SIRASI);
    expect(new Set(siralar.map((s) => JSON.stringify(s))).size).toBe(UNITELER.length);
    for (let i = 1; i < siralar.length; i++) {
      for (const d of ['d0', 'd1', 'd2'] as const) expect(siralar[i][d], `${UNITELER[i].id} ${d}`).not.toEqual(siralar[i - 1][d]);
    }
    // 1. dersin bulma oyunu adalara dağılır (hep Bul değil)
    expect(new Set(siralar.map((s) => s.d0[0])).size).toBe(3);
  });

  it('ölçü: art arda oynanan iki dersin sırası farklı (önerilen yol boyunca, 216 ders)', () => {
    const siralar = TUM_DERSLER.map((d) => sira(plan(d.unite.id, d.no)));
    let ayni = 0;
    for (let i = 1; i < siralar.length; i++) if (siralar[i] === siralar[i - 1]) ayni++;
    expect(ayni).toBe(0);
  });

  it('ölçü: bir adanın dersleri birbirinden, komşu adanın aynı numaralı dersinden farklı akar', () => {
    for (const [i, u] of UNITELER.entries()) {
      const dersler = ([0, 1, 2, 3, 4, 5, 6, 7, 8] as const).map((no) => sira(plan(u.id, no)));
      expect(new Set(dersler).size, u.id).toBe(9);
      if (!i) continue;
      const onceki = UNITELER[i - 1];
      // sohbet dersi (7.) ve uzun cümle dersi (8.) her adada aynı iskelettir; içerikleri adaya özeldir
      for (const no of [0, 1, 2, 3, 4, 5, 8] as const) {
        expect(sira(plan(u.id, no)), `${onceki.id} → ${u.id}, ${no + 1}. ders`).not.toBe(sira(plan(onceki.id, no)));
      }
    }
  });

  it('Seviye 2–3: dinleme ve kurma oyunları adaya göre yer değiştirir, iki ders aynı ikiliyi almaz', () => {
    for (const u of UNITELER) {
      const s = ustSira(u.id);
      expect(s.d3).not.toEqual(s.d4);
      expect(new Set([s.d3[0], s.d4[0]])).toEqual(new Set(['tarif', 'dogrumu']));
      expect(new Set([s.d3[1], s.d4[1]])).toEqual(new Set(['kur', 'posta']));
    }
  });
});

describe('ısınma', () => {
  it('oyun: dersin oyunlarında yok, bir önceki ısınmadan farklı', () => {
    for (let sayac = 0; sayac < 12; sayac++) {
      for (const onceki of [undefined, ...ISINMA_OYUNLARI]) {
        const ders = ['tanis', 'balon', 'sasirt', 'eksik', 'soyle'];
        const [secilen] = isinmaAdaylari(ders, onceki, sayac);
        expect(['balon', 'sasirt', 'eksik']).not.toContain(secilen);
        expect(secilen).not.toBe(onceki);
      }
    }
    // Ovala, Bul'un sahneli hâlidir: Ovala'lı derste ısınma Bul olmaz
    for (let sayac = 0; sayac < 6; sayac++) expect(isinmaAdaylari(['ovala'], undefined, sayac)[0]).not.toBe('bul');
  });

  it('kelimeler: bir önceki ısınmanın kelimesi üst üste sorulmaz; yeni kelime yoksa ısınma kısalır', () => {
    expect(isinmaKelimeleri(['cat', 'dog', 'cow', 'pig'], ['cat', 'dog'])).toEqual(['cow', 'pig']);
    expect(isinmaKelimeleri(['cat', 'dog', 'cow'], ['cat', 'dog'])).toEqual(['cow']);
    expect(isinmaKelimeleri(['cat', 'dog'], ['cat', 'dog'])).toEqual([]);
  });

  it('kayıt bozuksa sıfırdan başlar', () => {
    expect(isinmaCoz('{')).toEqual({ kelimeler: [], sayac: 0 });
    expect(isinmaCoz(JSON.stringify({ oyun: 'balon', kelimeler: ['cat', 3], sayac: -2 }))).toEqual({ oyun: 'balon', kelimeler: ['cat'], sayac: 0 });
  });

  it('ölçü: çocuk 60 dersi art arda oynar; ısınma sorusu üst üste 0 kez tekrar eder, oyun her derste başka ve dersin oyunlarında yok', () => {
    let k = bosKayit();
    let simdi = Date.UTC(2026, 10, 25, 9);
    let gecmis = { oyun: undefined as string | undefined, kelimeler: [] as string[], sayac: 0 };
    const kelimeler = (ids: string[]) => ids.map((id) => kelimeBul(id)).filter((w): w is Kelime => !!w);
    // Çiftlik'in ilk üç dersi hayvan dersleridir (kendi planı); kelimeleri öğrenilmiş sayılır
    for (const no of [0, 1, 2] as const) k = dersBitir(k, `ciftlik-${no + 1}`, 3, yeniKelimeler(UNITELER[0], no).map((w) => w.id), simdi);
    const yol = TUM_DERSLER.filter((d) => !(d.unite.id === 'ciftlik' && d.no <= 2) && d.no <= 5).slice(0, 60);
    let isinmali = 0, tekrarEden = 0, ayniOyun = 0, derstekiOyun = 0;
    for (const [i, d] of yol.entries()) {
      const calisilan = dersKelimeleri(d.unite, d.no).map((w) => w.id);
      const bilinen = kelimeler(k.cikartmalar.filter((id) => !calisilan.includes(id)));
      const secilen = isinmaKelimeleri(tekrarSec(k, simdi, 8, calisilan), gecmis.kelimeler);
      const adimlar = dersPlani({ unite: d.unite, no: d.no, yas: '4', bilinen, isinma: kelimeler(secilen), ilk: false, isinmaGecmisi: gecmis }, tohum(i + 5));
      const t = adimlar.find((a) => a.tip === 'tekrar');
      if (t?.tip === 'tekrar') {
        isinmali++;
        const sorulan = t.sorular.map((q) => q.hedef.id);
        const oyun = t.oyun?.tip ?? 'bul';
        if (sorulan.some((id) => gecmis.kelimeler.includes(id))) tekrarEden++;
        if (oyun === gecmis.oyun) ayniOyun++;
        const ders = adimTipleri(adimlar.filter((a) => a !== t)).map((x) => (x === 'ovala' ? 'bul' : x));
        if (ders.includes(oyun)) derstekiOyun++;
        gecmis = { oyun, kelimeler: sorulan, sayac: gecmis.sayac + 1 };
        // çocuk ısınmada birini bilir, birini bilemez (bilemediği kutu 1'de kalır, yine vadesi gelir)
        sorulan.forEach((id, j) => { k = cevapIsle(k, id, j === 0, simdi); });
      }
      k = dersBitir(k, `${d.unite.id}-${d.no + 1}`, 3, d.no <= 2 ? calisilan : [], simdi);
      if (i % 2) simdi += GUN_MS;
    }
    expect(isinmali).toBeGreaterThan(40);
    expect(tekrarEden).toBe(0);
    expect(ayniOyun).toBe(0);
    expect(derstekiOyun).toBe(0);
  });

  it('ısınma oyunları sırayla döner: derste Bul ve Kino varken altı ısınmada kalan dört oyunun hepsi gelir', () => {
    let onceki: string | undefined;
    const gorulen = new Set<string>();
    for (let sayac = 0; sayac < 6; sayac++) {
      const [o] = isinmaAdaylari(['tanis', 'bul', 'ogret', 'soyle'], onceki, sayac);
      gorulen.add(o); onceki = o;
    }
    expect(gorulen).toEqual(new Set(['balon', 'besle', 'eksik', 'sasirt']));
    for (const o of gorulen) expect(OYUNLAR.has(o) || o === 'sasirt').toBe(true);
  });
});
