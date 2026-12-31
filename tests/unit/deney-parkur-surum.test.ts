// Deneyler · Top Parkuru, Deney-A1 bağlandı (23 Kasım akşamı, sürüm 1.1'den sonra; bir sonraki sürüme girer).
// - Harita ve altı bölümün hepsi açık (25 Kasım: Astra'nın beş düzeltmesi %100 boyda denetlenip bağlandı). Kusurlu çıkan eski
//   sürümler ekip/deney/a1-bekleyen/kusurlu/ altında arşivde; oyunda yoklar (KALITE-KURALLARI 16).
// - Çizimi eksik bölüm haritada kilitli durur ama yolu tıkamaz (harita.ts → etkinAcik): sıradaki hazır bölüm açılır.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dizi, var_ } from '../../deney/src/parkur/cizimler';
import { BOLUM_SAYISI, bolum } from '../../deney/src/parkur/bolumler';
import { etkinAcik } from '../../deney/src/parkur/ilerleme-kural';

// sahne.ts → bolumCizimleri ile aynı kural (sahne.ts tarayıcı nesnelerine dokunduğu için burada kaynaktan denetlenir).
const TEMEL = ['top', 'kol-taban', 'kol-sap', 'yuva', 'domino-kirmizi', 'domino-sari', 'domino-yesil', 'domino-mavi', 'zil', 'zil-calar', 'konfeti',
  'kino-bekle-0', 'kino-bekle-1', 'kino-saskin', 'kino-sevin', 'ceren-bekle', 'ceren-alkis', 'ceren-gul'];
const bolumCizimleri = (no: number) => {
  const b = bolum(no);
  return [...TEMEL, ...(no === 6 ? ['mega-fon-1', 'mega-fon-2', 'can-kulesi'] : [b.fon]), ...b.parcalar.map((p) => p.cizim)];
};
const hazir = (no: number) => bolumCizimleri(no).every(var_);
const HARITA = ['harita-fon', 'harita-kilit', 'yildiz-bos', 'yildiz-dolu', 'durak-1', 'durak-2', 'durak-3', 'durak-4', 'durak-5', 'durak-6',
  'harita-kino-0', 'harita-kino-1', 'harita-kino-2', 'harita-kino-3'];
/** 23 Kasım'da kusurlu çıkıp 25 Kasım'da düzeltilmiş hâliyle bağlanan kareler. */
const DUZELEN = ['can-sallan-0', 'can-sallan-2', 'can-sallan-4', 'ceren-tezahurat', 'parkur-fon-3', 'balon-it'];

describe('Deneyler · Deney-A1 bağlı', () => {
  it('testteki bölüm çizimi kuralı sahne.ts ile aynı', () => {
    const sahne = readFileSync('deney/src/parkur/sahne.ts', 'utf8');
    for (const ad of TEMEL) expect(sahne).toContain("'" + ad + "'");
    expect(sahne).toContain("tabanNo(b.no) === 6 ? ['mega-fon-1', 'mega-fon-2', 'can-kulesi'] : [b.fon]");
  });
  it('harita ve altı bölümün hepsi hazır', () => {
    expect(HARITA.every(var_)).toBe(true);
    const acik = Array.from({ length: BOLUM_SAYISI }, (_, i) => i + 1).filter(hazir);
    expect(acik).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('düzeltilen kareler oyunda; çanın altı karelik sallanması tam; bekleme klasöründe teslim kalmadı', () => {
    for (const ad of DUZELEN) expect(var_(ad), ad).toBe(true);
    expect(dizi('can-sallan', 6)).toHaveLength(6);
    expect(existsSync('ekip/deney/a1-bekleyen/assets/deney/parkur')).toBe(false);
  });
  it('A1 görünüşleri devrede: tepsisiz fon, iri kol, dönen top, çekmece', () => {
    for (const ad of ['parkur-fon-1b', 'kol-buyuk-sap', 'kol-buyuk-taban', 'cekmece-ic', 'cekmece-on', 'cekmece-bolme']) expect(var_(ad), ad).toBe(true);
    expect(dizi('top-don', 6)).toHaveLength(6);
  });
});

describe('Harita · çizimi eksik bölüm yolu tıkamaz', () => {
  it('kayıttaki açık durak hazırsa o; değilse sıradaki ilk hazır durak', () => {
    const h = (no: number) => no !== 3;
    expect(etkinAcik(1, h)).toBe(1);
    expect(etkinAcik(3, h)).toBe(4);
    expect(etkinAcik(3, () => false)).toBe(3);
    expect(etkinAcik(6, h)).toBe(6);
  });
});
