import { describe, it, expect } from 'vitest';
import { TUM_VAKALAR, KAYIT_ANAHTARI } from '../../doktor/src/klinik/veri';
import { KARNE_ANAHTARI, ROZETLER } from '../../doktor/src/karne/veri';
import { KONTROL_ANAHTARI } from '../../doktor/src/klinik/kontrol';
import { OYNAMA_ANAHTARI, OYUNUN_VAKASI, oynamaOku, oynamaYaz, oynandi } from '../../doktor/src/veli/oynama';
import { EVDE, OGRENDI, ROZET_YAZI, VAKA_ADI, veliOzeti, zamanYazisi } from '../../doktor/src/veli/veli-ozet';

// Minik Doktor · Büyükler için: oynama kaydı (veli/oynama.ts) ve görünüm modeli (veli/veli-ozet.ts).
const GUN = 86_400_000;
const simdi = new Date(2026, 10, 26, 15, 0).getTime();
const okuyucu = (k: Record<string, unknown>) => (a: string) => (a in k ? JSON.stringify(k[a]) : null);

describe('oynama kaydı', () => {
  it('her oyunun tek vakası var; tanınmayan oyun (oda, karne) sayılmaz', () => {
    expect(Object.keys(OYUNUN_VAKASI)).toHaveLength(TUM_VAKALAR.length);
    const k = oynamaOku(null);
    expect(oynandi(k, 'klinik', false, simdi)).toBe(k);
    expect(oynandi(k, 'karne', false, simdi)).toBe(k);
  });
  it('vaka sayısı artar, son zaman güncellenir; kontrol ayrı tutulur', () => {
    let k = oynamaOku(null);
    k = oynandi(k, 'disler', false, simdi - GUN);
    k = oynandi(k, 'disler', false, simdi);
    k = oynandi(k, 'disler', true, simdi);
    expect(k.vaka.mino).toEqual({ sayi: 2, son: simdi });
    expect(k.kontrol.mino).toEqual({ sayi: 1, son: simdi });
    expect(oynamaOku(oynamaYaz(k))).toEqual(k);
  });
  it('bozuk kayıt boş sayılır, geçersiz satır atılır', () => {
    expect(oynamaOku('{bozuk')).toEqual({ s: 1, vaka: {}, kontrol: {} });
    expect(oynamaOku(JSON.stringify({ vaka: { mino: { sayi: 0, son: 1 }, yok: { sayi: 2, son: 1 }, bulut: { sayi: 3, son: 5 } } })).vaka).toEqual({ bulut: { sayi: 3, son: 5 } });
  });
});

describe('zaman yazısı', () => {
  it('bugün, dün, gün önce, sonra tarih', () => {
    expect(zamanYazisi(simdi - 60_000, simdi)).toBe('bugün');
    expect(zamanYazisi(simdi - GUN, simdi)).toBe('dün');
    expect(zamanYazisi(simdi - 3 * GUN, simdi)).toBe('3 gün önce');
    expect(zamanYazisi(new Date(2026, 10, 2, 9).getTime(), simdi)).toBe('2 Kasım');
    expect(zamanYazisi(new Date(2025, 11, 30, 9).getTime(), simdi)).toBe('30 Aralık 2025');
  });
});

describe('Büyükler için görünüm modeli', () => {
  it('her vakanın adı, tek cümlelik "ne öğrendi" satırı ve evde oyunu var', () => {
    for (const v of TUM_VAKALAR) {
      expect(VAKA_ADI[v]).toBeTruthy();
      for (const t of [OGRENDI[v], EVDE[v]]) {
        expect(t.split(/[.!?](\s|$)/).filter(x => x && x.trim()).length, `${v}: tek cümle`).toBe(1);
        expect(t.length, v).toBeLessThanOrEqual(120);
        expect(t, v).not.toMatch(/(^|[^a-zçğıöşü])hap([^a-zçğıöşü]|$)|iğne|ilaç/i);   // "hap" sözcüğü yok ("hapşırmak" serbest)
      }
      expect(OGRENDI[v]).toMatch(/öğrendi\.$/);
    }
    for (const r of ROZETLER) expect(ROZET_YAZI[r].ad).toBeTruthy();
  });
  it('boş kayıt: oynanan yok, sıradakiler odada açık olanlar, başlangıç önerisi', () => {
    const oz = veliOzeti({ oku: okuyucu({}), simdi, yas: 4, hazir: ['zipzip', 'mino', 'bulut'] });
    expect(oz.bos).toBe(true);
    expect(oz.oynanan).toEqual([]);
    expect(oz.siradaki.map(s => s.vaka)).toEqual(['zipzip', 'mino', 'bulut']);
    expect(oz.toplamVaka).toBe(3);
    expect(oz.rozetSayisi).toBe(0);
    expect(oz.bugun.baslik).toBe('Başlarken');
    expect(oz.yasYazi).toBe('4 yaş');
  });
  it('gizli hasta: eski kayıttaki Pamuk satırlarda, sayılarda, önerilerde yok', () => {
    const oz = veliOzeti({
      oku: okuyucu({
        [KAYIT_ANAHTARI]: { s: 1, iyilesen: ['zipzip', 'pamuk'] },
        [OYNAMA_ANAHTARI]: { s: 1, vaka: { pamuk: { sayi: 4, son: simdi } }, kontrol: { pamuk: { sayi: 1, son: simdi } } },
        [KARNE_ANAHTARI]: { s: 1, bant: { pamuk: 'bant-kalp' }, damga: ['pamuk'], seri: 0, canta: false, gorulenRozet: [], kontrol: ['pamuk'] },
      }),
      simdi, yas: 4,
    });
    expect(oz.oynanan.map(s => s.vaka)).toEqual(['zipzip']);
    expect(oz.kontroller).toEqual([]);
    expect(oz.karne).toMatchObject({ damga: 0, bant: 0, kontrolDamgasi: 0 });
    expect(oz.siradaki.some(s => s.hasta === 'pamuk')).toBe(false);
    expect(oz.siradaki).toHaveLength(15); expect(oz.toplamVaka).toBe(16); expect(oz.iyilesen).toBe(1); expect(oz.toplamOynama).toBe(1);
    expect(JSON.stringify([oz.oynanan, oz.siradaki, oz.bugun])).not.toContain('Pamuk');
  });
  it('oynanan vakalar en son oynanan önce; sayı, son zaman, rozetler, karne ve kontroller', () => {
    const oz = veliOzeti({
      oku: okuyucu({
        [KAYIT_ANAHTARI]: { s: 1, iyilesen: ['zipzip', 'mino', 'bulut'] },
        [OYNAMA_ANAHTARI]: { s: 1, vaka: { zipzip: { sayi: 3, son: simdi - 2 * GUN }, mino: { sayi: 1, son: simdi - 60_000 } }, kontrol: { zipzip: { sayi: 1, son: simdi - GUN } } },
        [KARNE_ANAHTARI]: { s: 1, bant: { zipzip: 'bant-kalp' }, damga: ['zipzip', 'mino'], seri: 3, canta: false, gorulenRozet: [], kontrol: ['zipzip'] },
        [KONTROL_ANAHTARI]: { s: 1, iyilesme: {}, yapilan: { mila: '2026-11-20' } },
      }),
      simdi, yas: 5, hazir: ['zipzip', 'mino', 'bulut', 'mila'],
    });
    expect(oz.oynanan.map(s => [s.vaka, s.sayi, s.son])).toEqual([['mino', 1, 'bugün'], ['zipzip', 3, '2 gün önce'], ['bulut', 1, null]]);
    expect(oz.siradaki.map(s => s.vaka)).toEqual(['mila']);
    expect(oz.iyilesen).toBe(3);
    expect(oz.toplamOynama).toBe(1 + 3 + 1 + 1 + 1);       // üç vaka + iki kontrol (mila'nınki eski kayıttan, en az bir)
    expect(oz.kontroller.map(k => [k.hasta, k.son])).toEqual([['zipzip', 'dün'], ['mila', '6 gün önce']]);
    expect(oz.rozetler.filter(r => r.kazanildi).map(r => r.id)).toEqual(['ilk-hasta', 'ilk-dis', 'uc-hasta', 'cesur']);
    expect(oz.karne).toEqual({ damga: 2, bant: 1, kontrolDamgasi: 1, sir: 0 });
    expect(oz.bugun).toEqual({ baslik: VAKA_ADI.mino, metin: EVDE.mino });
  });
});
