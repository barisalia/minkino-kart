// Minik Doktor · kontrol ziyareti (doktor/src/klinik/kontrol.ts): zamanlama, aynı gün kuralı, kayıt.
import { describe, expect, it } from 'vitest';
import {
  KONTROL_ARASI_GUN, KONTROL_HASTALARI, KONTROL_VAKASI, TESEKKUR_SOZLERI, bugunKontrolEdildi, gunFarki, iyilesmeleriYaz, kontrolOku, kontrolYapildi,
  kontrolYaz, kontrolZamani,
} from '../../doktor/src/klinik/kontrol';

const bos = kontrolOku(null);

describe('kontrol ziyareti', () => {
  it('dört hasta (Pamuk gizli), her biri ilk vakasıyla; her birinin teşekkür sözü var', () => {
    expect(KONTROL_HASTALARI).toEqual(['zipzip', 'mino', 'bulut', 'mila']);
    for (const h of KONTROL_HASTALARI) { expect(KONTROL_VAKASI[h]).toBe(h); expect(TESEKKUR_SOZLERI[h].length).toBeGreaterThan(5); }
  });
  it('gün farkı ay ve yıl dönümünde doğru', () => {
    expect(gunFarki('2026-11-25', '2026-11-27')).toBe(2);
    expect(gunFarki('2026-11-30', '2026-12-01')).toBe(1);
    expect(gunFarki('2026-12-31', '2027-01-02')).toBe(2);
  });
  it('iyileşme günü bir kez yazılır; iyileşmemiş hastaya yazılmaz', () => {
    let k = iyilesmeleriYaz(bos, ['bulut', 'lokum'], '2026-11-25');
    expect(k.iyilesme).toEqual({ bulut: '2026-11-25' });
    k = iyilesmeleriYaz(k, ['bulut', 'mila'], '2026-11-27');
    expect(k.iyilesme).toEqual({ bulut: '2026-11-25', mila: '2026-11-27' });
  });
  it(`${KONTROL_ARASI_GUN} gün dolmadan gelmez; dolunca gelir; modül desteklemiyorsa gelmez`, () => {
    const k = iyilesmeleriYaz(bos, ['bulut'], '2026-11-25');
    expect(kontrolZamani(k, 'bulut', '2026-11-26', ['bulut'], [], true)).toBe(false);
    expect(kontrolZamani(k, 'bulut', '2026-11-27', ['bulut'], [], true)).toBe(true);
    expect(kontrolZamani(k, 'bulut', '2026-11-27', ['bulut'], [], false)).toBe(false);
    expect(kontrolZamani(k, 'lokum', '2026-11-27', ['bulut', 'lokum'], [], true)).toBe(false);
  });
  it('aynı gün hem vaka hem kontrol olmaz: bugün vakası iyileşen gelmez; kontrolü bugün yapılan dinlenir', () => {
    const k = iyilesmeleriYaz(bos, ['bulut'], '2026-11-20');
    expect(kontrolZamani(k, 'bulut', '2026-11-27', ['bulut', 'bulut-bocek'], ['bulut-bocek'], true)).toBe(false);
    const y = kontrolYapildi(k, 'bulut', '2026-11-27');
    expect(bugunKontrolEdildi(y, 'bulut', '2026-11-27')).toBe(true);
    expect(bugunKontrolEdildi(y, 'bulut', '2026-11-28')).toBe(false);
    expect(kontrolZamani(y, 'bulut', '2026-11-28', ['bulut'], [], true)).toBe(false);   // bir kez
  });
  it('gizli hasta kontrole gelmez; eski kaydı silinmez', () => {
    const eski = kontrolOku('{"iyilesme":{"pamuk":"2026-11-20"},"yapilan":{}}');
    expect(iyilesmeleriYaz(eski, ['pamuk'], '2026-11-27').iyilesme).toEqual({ pamuk: '2026-11-20' });
    expect(kontrolZamani(eski, 'pamuk', '2026-11-27', ['pamuk'], [], true)).toBe(false);
  });
  it('kayıt gidip gelir; bozuk ve yabancı alanlar atılır', () => {
    const k = kontrolYapildi(iyilesmeleriYaz(bos, ['mila'], '2026-11-25'), 'mila', '2026-11-27');
    expect(kontrolOku(kontrolYaz(k))).toEqual(k);
    expect(kontrolOku('{"iyilesme":{"mila":"dün","lokum":"2026-11-01","bulut":"2026-11-02"}}')).toEqual({ s: 1, iyilesme: { bulut: '2026-11-02' }, yapilan: {} });
    expect(kontrolOku('bozuk')).toEqual(bos);
  });
});
