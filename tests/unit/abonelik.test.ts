import { describe, expect, it } from 'vitest';
import { ERISIM, erisimTuru, kilitliMi, YENI_ABONELIK_MS, yeniAcildiMi } from '../../src/engine/erisim';
import { aynaDepo, aynala, geriYukle, type KaliciDepo } from '../../src/kabuk/kalici';
import { ayaBol, denemeGunu } from '../../src/abonelik/satin';
import { geriKarari, menuSayfasiMi } from '../../src/kabuk/yon';
import { INGILIZCE_MENUDE, KITAP_MENUDE, menuOyunlari, OYUNLAR, PATI_MENUDE } from '../../uygulama/src/oyunlar';
import { VIDEOLAR } from '../../src/video/videolar';

describe('erişim tablosu', () => {
  const ac = { etkin: true, premium: false };
  it('Barış\'ın varsayılanı: Kartlar, Mino\'nun Karpuzu ve Elektrikler Kesildi! ücretsiz, gerisi abonelikle', () => {
    // Barış 2026-11-16: eski oyunlar bütünüyle premium; ana oyun ve etkinliklerde başı ücretsiz
    for (const id of ['kartlar', 'pazar', 'canlan', 'macera', 'giysin', 'otobus', 'pasta', 'dedektif', 'macera/elektrik', 'giysin/kis'])
      expect(kilitliMi(id, ac), id).toBe(true);
    for (const id of ['pati', 'pati/gun-3', 'sef', 'restoran/gun-3', 'kino-ile-sen-sec/bir-gun', 'alfabe/harf-01', 'alfabe/harf-17', 'alfabe/harf-06', 'alfabe/harf-24', 'alfabe/hece-trambolin', 'matematik/sayi', 'hazirlik/gun-2', 'kitap/okul', 'kitap/doktor', 'kitap/kurabiye', 'film/mino-karpuz'])
      expect(kilitliMi(id, ac), id).toBe(false);
    for (const id of ['pati/gun-4', 'restoran/gun-4', 'kino-ile-sen-sec/firtina', 'alfabe/harf-02', 'alfabe/harf-03', 'alfabe/harf-04', 'alfabe/harf-05', 'alfabe/hece-pano', 'matematik/sekil', 'hazirlik/gun-3', 'kitap/cadir'])
      expect(kilitliMi(id, ac), id).toBe(true);
  });
  it('bilinmeyen içerik abonelikle', () => {
    expect(erisimTuru('film')).toBe('ucretsiz');
    expect(erisimTuru('film/yeni-bir-film')).toBe('abonelik');
    expect(erisimTuru('yeni-oyun')).toBe('abonelik');
  });
  it('web sitesinde (kilitler etkin değil) ve abonelikte her şey açık', () => {
    for (const id of [...Object.keys(ERISIM), 'macera/ege', 'film/kino-lutfen']) {
      expect(kilitliMi(id, { etkin: false, premium: false })).toBe(false);
      expect(kilitliMi(id, { etkin: true, premium: true })).toBe(false);
    }
  });
  it('ücretsiz çizgi film (Bisiklet) gerçekten listede var', () => {
    expect(VIDEOLAR.map((v) => v.id)).toContain('kino-bisiklet');
    expect(kilitliMi('izle/kino-bisiklet', { etkin: true, premium: false })).toBe(false);
  });
  it('menüdeki her oyun tabloda', () => {
    for (const k of OYUNLAR) expect(['ucretsiz', 'abonelik']).toContain(erisimTuru(k.id));
  });
});

describe('uygulama menüsü', () => {
  it('web ve uygulama: aynı kartlar, sıra korunur; Matematik ve Harf başta, İngilizce bayrakla Harf’in ardında; arşivdekiler (Dedektif, Otobüs) yok', () => {
    const beklenen = [
      ...(PATI_MENUDE ? ['pati'] : []), 'matematik', 'alfabe', ...(INGILIZCE_MENUDE ? ['ingilizce'] : []),
      'muzik-odasi', 'resim', 'sef', 'hazirlik', 'kartlar', 'canlan', 'macera', ...(KITAP_MENUDE ? ['kitap'] : []),
    ];
    for (const u of [menuOyunlari(false), menuOyunlari(true)]) {
      expect(u.map((k) => k.id)).toEqual(beklenen);
      for (const yok of ['giysin', 'okul', 'kino-ile-sen-sec', 'pazar', 'mino-giysin', 'kino-otobus', 'pasta', 'film', 'restoran', 'orman', 'dedektif', 'otobus']) expect(u.some((k) => k.id === yok), yok).toBe(false);
    }
  });
  it('Otobüs (eski oyun) bütünüyle premium', () => {
    const ac = { etkin: true, premium: false };
    expect(kilitliMi('otobus', ac)).toBe(true);
    expect(kilitliMi('pasta', ac)).toBe(true);
  });
});

describe('"Artık Premium\'sun!" kutlaması', () => {
  const simdi = 1_800_000_000_000;
  const yeni = simdi - 60_000;
  const eski = simdi - YENI_ABONELIK_MS - 60_000;
  it('satın alınca hep kutlanır', () => {
    expect(yeniAcildiMi(false, true, 'satin-alma', undefined, simdi)).toBe(true);
    expect(yeniAcildiMi(null, true, 'satin-alma', undefined, simdi)).toBe(true);
  });
  it('hediye kodu mağazadan gelir: kapalıyken açılınca kutlanır', () => {
    expect(yeniAcildiMi(false, true, 'magaza', yeni, simdi)).toBe(true);
    expect(yeniAcildiMi(false, true, 'magaza', undefined, simdi)).toBe(true);
    // kodu kullanıp uygulamayı yeni kuran: kayıt yok, abonelik yeni başladı
    expect(yeniAcildiMi(null, true, 'magaza', yeni, simdi)).toBe(true);
  });
  it('eski abone kutlanmaz: güncelleme sonrası, yeni telefon, geri yükleme', () => {
    expect(yeniAcildiMi(true, true, 'magaza', eski, simdi)).toBe(false);
    expect(yeniAcildiMi(true, true, 'magaza', undefined, simdi)).toBe(false);
    expect(yeniAcildiMi(null, true, 'magaza', eski, simdi)).toBe(false);
    expect(yeniAcildiMi(null, true, 'magaza', undefined, simdi)).toBe(false);
    expect(yeniAcildiMi(false, true, 'magaza', eski, simdi)).toBe(false);
    expect(yeniAcildiMi(false, true, 'geri-yukle', yeni, simdi)).toBe(false);
  });
  it('kapanınca kutlanmaz', () => {
    expect(yeniAcildiMi(true, false, 'magaza', yeni, simdi)).toBe(false);
  });
});

describe('Android geri tuşu', () => {
  it('pencere kapanır, oyundan menüye, yalnız menüde çıkış', () => {
    expect(geriKarari({ pencereAcik: true, sayfaIsledi: false, menude: true })).toBe('pencere');
    expect(geriKarari({ pencereAcik: false, sayfaIsledi: true, menude: true })).toBe('yok');
    expect(geriKarari({ pencereAcik: false, sayfaIsledi: false, menude: true })).toBe('cik');
    expect(geriKarari({ pencereAcik: false, sayfaIsledi: false, menude: false })).toBe('menu');
  });
  it('ana menü sayfası kökte, oyunlar klasörde', () => {
    expect(menuSayfasiMi('/')).toBe(true);
    expect(menuSayfasiMi('/index.html')).toBe(true);
    for (const y of ['/pasta/', '/kartlar/index.html', '/film/']) expect(menuSayfasiMi(y), y).toBe(false);
  });
});

describe('abonelik planları', () => {
  it('deneme süresi gün olarak', () => {
    expect(denemeGunu('DAY', 7)).toBe(7);
    expect(denemeGunu('WEEK', 1)).toBe(7);
    expect(denemeGunu('D', 3)).toBe(3);
    expect(denemeGunu(undefined, 7)).toBeNull();
    expect(denemeGunu('DAY', 0)).toBeNull();
  });
  it('yıllık fiyatın aylığı', () => {
    // yıllık 1.799,99 TL → ayda 149,99 TL (aşağı yuvarlanır: aylık bedel hiçbir zaman fazla gösterilmez)
    expect(ayaBol(1799.99, 'TRY')).toMatch(/149,99/);
    expect(ayaBol(499, 'TRY')).toMatch(/41,58/);
    expect(ayaBol(0, 'TRY')).toBeNull();
  });
});

describe('kalıcı kayıt aynası (Preferences)', () => {
  const sahte = () => {
    const yerel = new Map<string, string>();
    const kalici = new Map<string, string>();
    const y = { getItem: (k: string) => yerel.get(k) ?? null, setItem: (k: string, v: string) => void yerel.set(k, v), removeItem: (k: string) => void yerel.delete(k) };
    const p: KaliciDepo = {
      get: async (k) => kalici.get(k) ?? null,
      set: async (k, v) => void kalici.set(k, v),
      remove: async (k) => void kalici.delete(k),
      keys: async () => [...kalici.keys()],
    };
    return { yerel, kalici, y, p };
  };
  it('Minkino kayıtları iki yere yazılır, diğerleri yalnız yerele', async () => {
    const { yerel, kalici, y, p } = sahte();
    const d = aynaDepo(y, p);
    d.setItem('minkino-kartlar-v1', '{"a":1}');
    d.setItem('baska', 'x');
    await Promise.resolve();
    expect(yerel.get('minkino-kartlar-v1')).toBe('{"a":1}');
    expect(kalici.get('minkino-kartlar-v1')).toBe('{"a":1}');
    expect(kalici.has('baska')).toBe(false);
    d.removeItem('minkino-kartlar-v1');
    await Promise.resolve();
    expect(kalici.has('minkino-kartlar-v1')).toBe(false);
  });
  it('yerel silinmişse geri yükler; açılışta yerelde olanı ezmez', async () => {
    const { yerel, kalici, y, p } = sahte();
    kalici.set('minkino-pazar-v1', 'eski-kayit');
    kalici.set('minkino-pasta-v1', 'pasta');
    yerel.set('minkino-pasta-v1', 'yeni');
    // oyun açılışta varsayılan yazmış olsa bile (sayfa açılırken yoktu) kalıcıdaki kayıt geri gelir
    yerel.set('minkino-pazar-v1', 'varsayilan');
    const ilk = new Set(['minkino-pasta-v1']);
    expect(await geriYukle(y, p, (k) => ilk.has(k))).toBe(1);
    expect(yerel.get('minkino-pazar-v1')).toBe('eski-kayit');
    expect(yerel.get('minkino-pasta-v1')).toBe('yeni');
  });
  it('Minik Dostlarım eski kayıtlarını taşır, yeni yazımları ve geri yüklemeyi korur', async () => {
    const { yerel, kalici, y, p } = sahte();
    const kayitlar = new Map([
      ['pati-yeni-ilerleme-v1', '{"gun":4,"para":12}'],
      ['pati-yeni-kopek-v1', '["Boncuk"]'],
      ['pati-yeni-ikili-oynandi', '1'],
    ]);
    for (const [k, v] of kayitlar) yerel.set(k, v);
    yerel.set('pati-yeni-deneme', 'geçici');
    expect(await aynala([...yerel.keys()], y, p)).toBe(3);
    expect(kalici).toEqual(kayitlar);
    expect(await aynala([...yerel.keys()], y, p)).toBe(0);
    const ayna = aynaDepo(y, p);
    const ilerleme = 'pati-yeni-ilerleme-v1';
    ayna.setItem(ilerleme, '{"gun":5}');
    expect(kalici.get(ilerleme)).toBe('{"gun":5}');
    const yeni = sahte();
    expect(await geriYukle(yeni.y, p)).toBe(3);
    expect(yeni.yerel).toEqual(kalici);
    yeni.yerel.set(ilerleme, '{"gun":6}');
    expect(await geriYukle(yeni.y, p)).toBe(0);
    expect(yeni.yerel.get(ilerleme)).toBe('{"gun":6}');
  });

  it('açılışta Preferences yanıtı beklenirken değişen kaydı eski değerle ezmez', async () => {
    const { yerel, kalici, y, p } = sahte();
    const k = 'pati-yeni-ilerleme-v1';
    yerel.set(k, 'önce');
    const bekleyen = aynala([k], y, p);
    aynaDepo(y, p).setItem(k, 'sonra');
    await bekleyen;
    expect(kalici.get(k)).toBe('sonra');
  });

  it('aynadan önceki kayıtlar da kalıcıya yazılır', async () => {
    const { yerel, kalici, y, p } = sahte();
    yerel.set('minkino-canlan-v1', 'c');
    yerel.set('baska', 'b');
    expect(await aynala([...yerel.keys()], y, p)).toBe(1);
    expect(kalici.get('minkino-canlan-v1')).toBe('c');
    expect(await aynala([...yerel.keys()], y, p)).toBe(0);
  });
});

