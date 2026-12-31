// Minik Doktor · sağlık karnesi ve doktor rozetleri (doktor/src/karne/veri.ts).
import { describe, expect, it } from 'vitest';
import {
  BANTLAR, BANT_SECIMI, CIKARTMA_YUVALARI, CIKARTMA_CAP, KARNE_DOSYALAR, KARNE_ODA_KUTU, KITAP_KUTU, KARNE_SOZLERI, KARNE_TUVAL, PORTRE, ROZETLER, ROZET_YUVALARI, ROZET_CAP, SAYFALAR, SEKMELER, SEKME_BOYU,
  bantSec, cantaAcildi, damgala, dertleri, karneOku, karneYaz, rozetGoruldu, rozetler, vakaSonu, yeniRozetler,
} from '../../doktor/src/karne/veri';
import { GORUNEN_HASTALAR, GORUNEN_VAKALAR, HASTALAR, VAKALAR, type VakaAdi } from '../../doktor/src/klinik/veri';
import { SAHNE } from '../../doktor/src/vaka/veri';
import { hizaliOlcek } from '../../doktor/src/vaka-kit/yerlesim';

describe('karne sayfaları', () => {
  it('görünen altı hasta ve rozet sayfası (Pamuk yok); her hastanın en çok üç dert yuvası', () => {
    expect(SAYFALAR).toEqual([...GORUNEN_HASTALAR, 'rozet']);
    expect(SAYFALAR).not.toContain('pamuk');
    expect(dertleri('lokum')).toEqual(['lokum', 'lokum-kuzu', 'lokum-usume']);
    expect(dertleri('polly')).toEqual(['polly', 'polly-sakiz', 'polly-ses']);
    expect(dertleri('zipzip')).toEqual(['zipzip', 'zipzip-hickirik']);
    expect(dertleri('pamuk')).toEqual(['pamuk', 'pamuk-kontrol']);
    for (const h of HASTALAR) expect(dertleri(h).length).toBeLessThanOrEqual(CIKARTMA_YUVALARI.length);
  });
  it('sekmeler telefonda en az 64 pt, sahnede ve birbirine binmez', () => {
    expect(SEKME_BOYU * (390 / SAHNE.y)).toBeGreaterThanOrEqual(64);
    const xs = SAYFALAR.map(s => SEKMELER[s].x);
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(SEKME_BOYU);
    expect(xs[0] - SEKME_BOYU / 2).toBeGreaterThanOrEqual(150);
    expect(xs.at(-1)! + SEKME_BOYU / 2).toBeLessThanOrEqual(1900);
  });
  it('sol sayfa: portre ve çıkartmalar sol yarıda; sağ sayfa: bant seçimi sağ yarıda', () => {
    expect(PORTRE.x + PORTRE.cap / 2).toBeLessThan(SAHNE.g / 2);
    for (const p of CIKARTMA_YUVALARI) expect(p.x + CIKARTMA_CAP / 2).toBeLessThan(SAHNE.g / 2);
    for (const b of BANTLAR) expect(BANT_SECIMI[b].x).toBeGreaterThan(SAHNE.g / 2);
    expect(ROZET_YUVALARI).toHaveLength(ROZETLER.length);
    for (const p of ROZET_YUVALARI) expect(p.y + ROZET_CAP / 2).toBeLessThan(SEKMELER.rozet.y - SEKME_BOYU / 2 + 20);
  });
});

describe('rozetler', () => {
  const d = (iyilesen: VakaAdi[], o: Partial<{ seri: number; sirSayisi: number; cantaAcildi: boolean }> = {}) => rozetler({ iyilesen, seri: 0, sirSayisi: 0, cantaAcildi: false, ...o });
  it('sekiz rozet; koşullar', () => {
    expect(ROZETLER).toHaveLength(8);
    expect(d([])).toEqual([]);
    expect(d(['zipzip'])).toEqual(['ilk-hasta']);
    expect(d(['zipzip', 'mino'])).toEqual(['ilk-hasta', 'ilk-dis']);
    expect(d(['zipzip', 'bulut', 'mila'])).toEqual(['ilk-hasta', 'uc-hasta']);
    expect(d(['zipzip'], { seri: 3 })).toContain('cesur');
    expect(d(['zipzip'], { seri: 2 })).not.toContain('cesur');
    expect(d([], { sirSayisi: 5 })).toEqual(['kasif']);
    expect(d([], { cantaAcildi: true })).toEqual(['canta']);
    expect(d([...VAKALAR])).toEqual(expect.arrayContaining(['ilk-hasta', 'ilk-dis', 'uc-hasta', 'bes-hasta', 'on-hasta']));
    expect(d([...GORUNEN_VAKALAR])).toContain('on-hasta');   // Pamuk'suz tamamlanır
    expect(d(VAKALAR.slice(0, 9))).not.toContain('on-hasta');
  });
  it('yeni rozetler görülmemişler', () => { expect(yeniRozetler(['ilk-hasta'], ['ilk-hasta', 'canta'])).toEqual(['canta']); });
});

describe('karne kaydı', () => {
  it('boş ve bozuk kayıt; yalnız bilinen hasta, bant ve rozet', () => {
    expect(karneOku(null)).toEqual({ s: 1, bant: {}, damga: [], seri: 0, canta: false, gorulenRozet: [], kontrol: [] });
    expect(karneOku('{bozuk').seri).toBe(0);
    const k = karneOku(JSON.stringify({ bant: { mino: 'bant-kalp', uydurma: 'bant-kalp', mila: 'bant-yok' }, damga: ['mino', 'mino', 'x', 'pamuk'], seri: 2.7, canta: true, gorulenRozet: ['canta', 'yok'], kontrol: ['bulut', 'bulut', 'yok'] }));
    expect(k).toEqual({ s: 1, bant: { mino: 'bant-kalp' }, damga: ['mino', 'pamuk'], seri: 2, canta: true, gorulenRozet: ['canta'], kontrol: ['bulut'] });
  });
  it('saf değişiklikler; seri yarıda bırakılınca sıfırlanır', () => {
    let k = karneOku(null);
    k = damgala(bantSec(k, 'bulut', 'bant-pati'), 'bulut');
    k = vakaSonu(vakaSonu(k, true), true);
    expect(k.seri).toBe(2);
    expect(vakaSonu(k, false).seri).toBe(0);
    k = rozetGoruldu(cantaAcildi(k), 'canta');
    expect(karneOku(karneYaz(k))).toEqual(k);
  });
});

describe('çizimler ve sözler', () => {
  it('12 yeni çizim (fon, rozet fonu, odadaki kitap, sekiz rozet); hepsinin tuvali var', () => {
    expect(KARNE_DOSYALAR).toHaveLength(12);
    for (const ad of KARNE_DOSYALAR) expect(KARNE_TUVAL[ad], ad).toBeDefined();
    expect(KARNE_ODA_KUTU.sol).toBeGreaterThanOrEqual(170);
    expect(KARNE_ODA_KUTU.sol + KARNE_ODA_KUTU.g).toBeLessThanOrEqual(1880);
  });
  it('sözlerde rakam yok', () => { for (const s of Object.values(KARNE_SOZLERI)) expect(s).not.toMatch(/\d/); });
  it('kitap çerçevesi her cihazda kenardan en az 24 px içeride; telefonda sekmeler kitabın altında', () => {
    for (const [en, boy] of [[1024, 768], [1366, 1024], [1180, 820], [844, 390], [932, 430], [667, 375], [1280, 800]]) {
      const o = hizaliOlcek(en, boy), k = KITAP_KUTU;
      const sol = o.sol + k.sol * o.s, sag = en - (o.sol + (k.sol + k.g) * o.s), ust = o.ust + k.ust * o.s, alt = boy - (o.ust + (k.ust + k.y) * o.s);
      expect(Math.min(sol, sag, ust, alt), `${en}x${boy}`).toBeGreaterThanOrEqual(24);
    }
    for (const s of SAYFALAR) expect(SEKMELER[s].y - SEKME_BOYU / 2).toBeGreaterThan(KITAP_KUTU.ust + KITAP_KUTU.y);
  });
});

describe('kontrol damgası', () => {
  it('bir kez basılır; eski kayıtta (alan yokken) de çalışır', async () => {
    const { kontrolDamgasi, karneOku: oku } = await import('../../doktor/src/karne/veri');
    const eski = { ...oku(null) }; delete (eski as { kontrol?: unknown }).kontrol;
    const k = kontrolDamgasi(kontrolDamgasi(eski, 'mila'), 'mila');
    expect(k.kontrol).toEqual(['mila']);
  });
});
