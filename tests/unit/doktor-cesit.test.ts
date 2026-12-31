import { describe, it, expect } from 'vitest';
import { BELIRGIN_UZAKLIK, belirginFarklar, farkliAlanlar, farkliKur, kitCesitSec, KIT_CESIT_SABIT, tohumlu, type Rast } from '../../doktor/src/vaka-kit/cesit';
import { ZORLUK as Z1, vakaCesitSec, vakaCesitSabit } from '../../doktor/src/vaka/veri';
import { ZORLUK as Z2, disCesitSec, disCesitSabit } from '../../doktor/src/vaka-dis/veri';
import { hapsuCesitSec } from '../../doktor/src/vaka-hapsu/veri';
import { kanatCesitSec } from '../../doktor/src/vaka-kanat/veri';
import { karinCesitSec } from '../../doktor/src/vaka-karin/veri';
import { kuzuCesitSec, yamaYeriC, kuzuCesitSabit, YAMA_TURLERI, YAMA_YERLERI } from '../../doktor/src/vaka-kuzu/veri';
import { bocekCesitSec } from '../../doktor/src/vaka-bocek/veri';
import { cingirakCesitSec, cingirakCesitSabit, dusmeYeri, dusmeYeriC } from '../../doktor/src/vaka-cingirak/veri';
import { hickirikCesitSec } from '../../doktor/src/vaka-hickirik/veri';
import { ZORLUK as Z12, usumeCesitSec } from '../../doktor/src/vaka-usume/veri';
import { ZORLUK as Z13, sakizCesitSec } from '../../doktor/src/vaka-sakiz/veri';
import { ZORLUK as Z14, kontrolCesitSec } from '../../doktor/src/vaka-kontrol/veri';
import { ZORLUK as Z15, balCesitSec } from '../../doktor/src/vaka-bal/veri';
import { ZORLUK as Z16, polenCesitSec } from '../../doktor/src/vaka-polen/veri';

// Minik Doktor · "aynı vaka iki kez birebir aynı geçmez" (DOKTOR-PLAN madde 11; doktor/src/vaka-kit/cesit.ts).
// Yönetici 26 Kasım: iki oynayış arasında en az 4 BELİRGİN fark. Ölçü belirginFarklar: animasyon fazları sayılmaz, yerler ancak
// BELIRGIN_UZAKLIK'tan çok kayınca sayılır; sıra, renk, sayı, seçim sayılır. Oyunda her vaka önceki kurulumunu saklar ve yenisini
// ondan farklı seçer (cesitKur → farkliKur). Kitteki vakalarda çanta düzeni (kit) en az 1, vakanın kendi alanları en az 3 fark verir;
// Dikenli Pati kit dışıdır, kendi alanlarıyla en az 4.
type Kur = (r: Rast) => Record<string, unknown>;
type Yas = '2-3' | '4' | '5+';
const YASLAR: readonly Yas[] = ['2-3', '4', '5+'];
/** [kit vakası mı, yaşa göre vakanın kendi kurulumu] */
const VAKALAR: Record<string, [boolean, (y: Yas) => Kur]> = {
  'Y1 Dikenli Pati': [false, y => r => ({ ...vakaCesitSec(r, y) })],
  'Y2 Mino’nun dişleri': [true, y => r => ({ ...disCesitSec(r, Z2[y].kirinti, Z2[y].temiz) })],
  'Y5 Pamuk’un hapşırığı': [true, y => r => ({ ...hapsuCesitSec(r, y) })],
  'Y6 Polly’nin kanadı': [true, y => r => ({ ...kanatCesitSec(r, y) })],
  'Y7 Lokum’un karnı': [true, y => r => ({ ...karinCesitSec(r, y) })],
  'Y8 Kuzu’nun dikişi': [true, () => r => ({ ...kuzuCesitSec(r) })],
  'Y9 Bulut’un uğur böceği': [true, () => r => ({ ...bocekCesitSec(r) })],
  'Y10 Mino’nun çıngırağı': [true, y => r => ({ ...cingirakCesitSec(r, y) })],
  'Y11 Zıpzıp’ın hıçkırığı': [true, () => r => ({ ...hickirikCesitSec(r) })],
  'Y12 Lokum’un üşümesi': [true, y => r => ({ ...usumeCesitSec(r, Z12[y].kar) })],
  'Y13 Polly’nin sakızı': [true, y => r => ({ ...sakizCesitSec(r, Z13[y].parca) })],
  'Y14 Pamuk’un kontrol günü': [true, y => r => ({ ...kontrolCesitSec(r, Z14[y].cak, Z14[y].zil) })],
  'Y15 Bulut’un boynuzunda bal': [true, y => r => ({ ...balCesitSec(r, Z15[y].damla) })],
  'Y16 Mila’nın gözünde polen': [true, y => r => ({ ...polenCesitSec(r, Z16[y].benek) })],
};
const kitKur: Kur = r => ({ ...kitCesitSec(r) });

describe('belirgin fark ölçüsü', () => {
  it('fazlar sayılmaz; küçük kayma sayılmaz, büyük kayma sayılır; sıra ve renk sayılır', () => {
    expect(belirginFarklar({ beklemeFazi: 0, kinoFazi: 0 }, { beklemeFazi: 900, kinoFazi: 400 })).toEqual([]);
    expect(belirginFarklar({ p: { x: 0, y: 0 } }, { p: { x: BELIRGIN_UZAKLIK - 1, y: 0 } })).toEqual([]);
    expect(belirginFarklar({ p: { x: 0, y: 0 } }, { p: { x: BELIRGIN_UZAKLIK, y: 0 } })).toEqual(['p']);
    expect(belirginFarklar({ l: [{ x: 0, y: 0 }, { x: 500, y: 0 }] }, { l: [{ x: 20, y: 0 }, { x: 510, y: 0 }] })).toEqual([]);
    expect(belirginFarklar({ l: [{ x: 0, y: 0 }, { x: 500, y: 0 }] }, { l: [{ x: 500, y: 0 }, { x: 0, y: 0 }] })).toEqual(['l']);
    expect(belirginFarklar({ renk: 0, sira: [0, 1] }, { renk: 1, sira: [1, 0] })).toEqual(['renk', 'sira']);
  });
});

describe('her oynayış öncekinden en az 4 belirgin farklı (madde 11)', () => {
  for (const [ad, [kitte, f]] of Object.entries(VAKALAR)) {
    it(`${ad}: üç yaşta, 80 rastgele önceki oynayışın hepsine göre en az 4 belirgin fark`, () => {
      for (const y of YASLAR) {
        const kur = f(y), gerek = kitte ? 3 : 4;
        for (let t = 0; t < 80; t++) {
          const onceki = kur(tohumlu(7000 + t)), yeni = farkliKur(kur, tohumlu(300 + t), onceki, gerek);
          let n = belirginFarklar(onceki, yeni).length;
          if (kitte) { const ko = kitKur(tohumlu(9000 + t)), kk = farkliKur(kitKur, tohumlu(500 + t), ko, 1); expect(belirginFarklar(ko, kk), 'kit: çanta düzeni değişir').toEqual(['cantaSirasi']); n += 1; }
          expect(n, `${ad} ${y} · önceki tohum ${7000 + t}: ${belirginFarklar(onceki, yeni).join(', ')}`).toBeGreaterThanOrEqual(4);
        }
        // önceki yokken (ilk oynayış) ilk aday; aynı tohum aynı kurulumu verir (yeniden üretilebilir)
        expect(farkliKur(kur, tohumlu(7), null, gerek)).toEqual(kur(tohumlu(7)));
        expect(farkliAlanlar(kur(tohumlu(7)), kur(tohumlu(7)))).toEqual([]);
      }
    });
  }
});

describe('seçimler oyunun kurallarına uyar', () => {
  it('kit: çanta düzeni dört yuvanın bir sırası; test kipinin sabit seçimi değişmedi', () => {
    for (let t = 0; t < 30; t++) expect([...kitCesitSec(tohumlu(t)).cantaSirasi].sort()).toEqual([0, 1, 2, 3]);
    expect(KIT_CESIT_SABIT).toEqual({ cantaSirasi: [0, 1, 2, 3], beklemeFazi: 0, kinoFazi: 0 });
  });
  it('Y1: mikrop sayısı, diken sayısı yaşa uyar', () => {
    for (const y of ['2-3', '4', '5+'] as const) for (let t = 0; t < 20; t++) {
      const c = vakaCesitSec(tohumlu(t), y);
      expect(c.dikenler).toHaveLength(Z1[y].diken);
      expect([...c.mikropSirasi].sort()).toEqual([...vakaCesitSabit(y).mikropSirasi].sort());
    }
  });
  it('Y2: kırıntı sayısı yaşa uyar; baştan temiz diş kırıntılı dişlerden değil, fırçalanacak diş yeterli', () => {
    for (const y of ['2-3', '4', '5+'] as const) for (let t = 0; t < 30; t++) {
      const z = Z2[y], c = disCesitSec(tohumlu(t), z.kirinti, z.temiz);
      expect(c.kirintiYerleri).toHaveLength(z.kirinti);
      expect(new Set(c.kirintiYerleri).size).toBe(z.kirinti);
      expect(12 - c.temizDisler.length).toBeGreaterThanOrEqual(z.temiz - c.temizDisler.length);
    }
    expect(disCesitSabit(3).temizDisler).toEqual([]);
  });
  it('Y8: yama dizilişi yamaların yerlerini karıştırır, sabit seçimde yerler aynı', () => {
    for (const t of YAMA_TURLERI) expect(yamaYeriC(kuzuCesitSabit(), t)).toEqual(YAMA_YERLERI[t]);
    const c = kuzuCesitSec(tohumlu(5));
    expect(new Set(YAMA_TURLERI.map(t => JSON.stringify(yamaYeriC(c, t)))).size).toBe(3);
  });
  it('Y10: sabit seçimde düşme yeri eskisiyle aynı', () => {
    for (let n = 0; n < 4; n++) expect(dusmeYeriC(cingirakCesitSabit('4'), n)).toEqual(dusmeYeri(n));
    expect(cingirakCesitSec(tohumlu(3), '4').zipla).toBeGreaterThanOrEqual(3);
  });
});
