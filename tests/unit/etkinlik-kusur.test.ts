/// <reference path="../../etkinlik/src/sanal.d.ts" />
/** Kitap oyunlarında çocuğu yanıltan kusurlar (24 Aralık, YR-10): her biri bir daha dönmesin. */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
vi.mock('../../etkinlik/src/ses', () => ({ efekt: () => {}, soyle: async () => {}, konusuyor: () => false }));
import { sonuc } from '../../etkinlik/src/gunes';
import { ornek, TUR as KIRK } from '../../etkinlik/src/kirk';
import { doldur, kaydir, PAY, TUR as KIZAK, type Zemin } from '../../etkinlik/src/kizak';
import { dereSozu } from '../../etkinlik/src/kopru';
import { ipucuPara } from '../../etkinlik/src/pazar';
import { yanlisSoz } from '../../etkinlik/src/saat';

const metin = JSON.parse(readFileSync('etkinlik/ses/metinler.json', 'utf8')) as Record<string, string>;

describe('kitap oyunları', () => {
  it('kızak: her yolda yalnız sözü söylenen zemin kazandırır; çukuru yalnız buz aşar', () => {
    const Z: Zemin[] = ['buz', 'tahta', 'hali'];
    for (const t of KIZAK) {
      const h = kaydir(doldur(t.yol, t.dogru)), hepsi: Zemin[][] = t.dogru.length === 1 ? Z.map((a) => [a]) : Z.flatMap((a) => Z.map((b) => [a, b])); expect(h.son).toBe('durdu');
      const kazanan = hepsi.filter((l) => { const r = kaydir(doldur(t.yol, l)); return r.son === 'durdu' && Math.abs(r.x - h.x) < PAY; }); expect(kazanan).toEqual([t.dogru]);
    }
    for (const z of Z) { expect(kaydir(doldur(KIZAK[1].yol, ['tahta', z])).son).toBe('cukur'); expect(kaydir(doldur(KIZAK[1].yol, ['buz', z])).son).not.toBe('cukur'); }
  });
  it('saat: doğru yerdeki yanlış saatte yalnız iş yeniden söylenir, başka yerde şaşkınlık', () => {
    expect(yanlisSoz(0, 6)).toBe('st-1'); expect(yanlisSoz(0, 3)).toBe('st-yatak'); for (const h of [2, 4, 5]) expect(yanlisSoz(2, h)).toBe('st-3'); expect(yanlisSoz(2, 9)).toBe('st-top');
    for (const h of [9, 10]) expect(yanlisSoz(3, h)).toBe('st-4'); expect(yanlisSoz(3, 12)).toBe('st-esne'); for (const h of [11, 1, 3]) expect(yanlisSoz(1, h)).toBe('st-ac');
  });
  it('güneş: her bırakışın bir karşılığı var; gece ufkun iki yanında da baykuşu uyandırır', () => {
    expect(sonuc('baykus', .005)).toBe('oldu'); expect(sonuc('baykus', 1.08)).toBe('oldu'); expect(sonuc('baykus', .5)).toBe('gu-parlak');
    expect(sonuc('horoz', .02)).toBe('gu-karanlik'); expect(sonuc('horoz', .1)).toBe('oldu'); expect(sonuc('horoz', .6)).toBe('gu-gec');
    expect(sonuc('camasir', .01)).toBe('gu-gece'); expect(sonuc('camasir', 1.08)).toBe('gu-gece'); expect(sonuc('camasir', .2)).toBe('gu-islak'); expect(sonuc('camasir', .5)).toBe('oldu');
  });
  it('pazar: masada para varken ipucu hep bir para gösterir', () => {
    const p = (...l: number[]): { d: number }[] => l.map((d) => ({ d }));
    expect(ipucuPara(p(5, 10), 4)?.d).toBe(5); expect(ipucuPara(p(1, 5, 1, 10, 1), 7)?.d).toBe(5); expect(ipucuPara(p(10, 1, 5), 12)?.d).toBe(10); expect(ipucuPara(p(), 3)).toBeUndefined();
  });
  it('köprü: Bulut taşa varmadan varmış gibi konuşulmaz', () => { expect(dereSozu(false, true)).toBe('kp-sag'); expect(dereSozu(false, false)).toBe('kp-2'); expect(dereSozu(true, true)).toBe('kp-tas'); expect(metin['kp-ekmek2']).not.toMatch(/beni taşı/i); });
  it('kırkayak: ipucu kuralı baştan okur', () => { KIRK.forEach((t, n) => { const boy = n === 2 ? 4 : 3; expect(ornek(n)).toEqual(Array.from({ length: boy }, (_, i) => i)); t.dizi.forEach((a, i) => expect(a).toBe(t.dizi[i % boy])); }); });
  it('sözler ekrandakine uyar', () => {
    for (const a of ['sk-corap', 'sk-eldiven']) expect(metin[a], a).not.toMatch(/tavşan|ördek/i); // son turda ördek de aranır
    expect(metin['kr-firca']).toMatch(/altındaki kapı/); expect(metin['c-kahve2']).not.toMatch(/kabuk/); expect(metin['kf-soru-cicek']).not.toMatch(/“cek”/); expect(metin['ro-2']).not.toMatch(/saksılar/);
  });
});
