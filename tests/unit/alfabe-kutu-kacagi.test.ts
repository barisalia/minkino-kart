import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import dersler from '../../alfabe/src/harfler.json';
import metinler from '../../alfabe/ses-metinleri.json';
import { harfinMi } from '../../alfabe/src/sozluk-secim';
import { CIPLAK_SESLER, KACAK_TABLOSU, kacakTuru, sozcukSayisi, type KacakNesne } from '../../alfabe/src/kutu-kacagi-secim';

// "Kutudaki Kaçak"ın sözcük tablosu ve seçim kuralı (alfabe/src/kutu-kacagi-secim.ts; tarif ekip/alfabe/KUTUDAKI-KACAK.md).
const metin = metinler as Record<string, string>;
const kucuk = (s: string) => s.toLocaleLowerCase('tr');
const kayitVar = (id: string) => existsSync('assets/alfabe/ses/' + id + '.mp3');
const UNLU = 'aeıioöuü';
const turlar = dersler.flatMap(d => [false, true].flatMap(zor => [0, 1, 2].map(gelis => ({ d, zor, gelis, ad: `${d.upper} ${zor ? 'zor' : 'kolay'} geliş ${gelis}` }))));

function nesneSaglam(s: KacakNesne) {
  const yol = decodeURIComponent(s.gorsel.split('?')[0]).replace(/^\//, '');
  expect(yol, s.ad).toMatch(/^assets\/.+\.webp$/);
  expect(existsSync(yol), yol).toBe(true);
  expect(yol.split('/').pop(), s.ad).toBe(s.kaynak + '.webp');
  expect(kayitVar(s.ses), s.ses).toBe(true);
  expect(s.kazanc, s.ses).toBeGreaterThan(.5);
  expect(s.kazanc, s.ses).toBeLessThanOrEqual(1.6);
}

describe('kutudaki kaçak', () => {
  it('29 harfin hepsi tabloda', () => {
    expect(dersler).toHaveLength(29);
    expect(Object.keys(KACAK_TABLOSU).sort()).toEqual(dersler.map(d => d.id).sort());
  });

  it.each(dersler.map(d => [d.upper, d] as const))('%s: tablodaki her sözcük harfin, kaydı yalnız adını söylüyor', (_, d) => {
    const { sozcukler, kacak } = KACAK_TABLOSU[d.id];
    expect(sozcukler.length).toBeGreaterThanOrEqual(3);
    expect(kucuk(sozcukler[0].ad)).toBe(kucuk(d.example));
    expect(new Set(sozcukler.map(s => kucuk(s.ad))).size).toBe(sozcukler.length);
    for (const s of sozcukler) {
      nesneSaglam(s);
      expect(harfinMi(d, s.ad), s.ad).toBe(true);
      expect(kucuk(metin[s.ses]).replace(/[.!]$/, ''), s.ses).toBe(kucuk(s.ad));
    }
    // Kaçak: adında harf hiç yok, cümlesi kendi adıyla başlar, aranan harfi söyler, "Evet" demez.
    nesneSaglam(kacak);
    expect(kucuk(kacak.ad)).not.toContain(d.lower);
    const cumle = metin[kacak.ses];
    expect(cumle.startsWith(kacak.ad + ', '), cumle).toBe(true);
    expect(cumle).not.toMatch(/evet/i);
    expect(cumle).toContain(d.lower === 'ğ' ? 'Adında yumuşak ge yok.' : `Biz ${d.upper} harfini arıyoruz.`);
  });

  it.each(turlar.map(t => [t.ad, t] as const))('%s: tur oynanabilir', (_, { d, zor, gelis }) => {
    for (const r of [0, .37, .5, .999]) {
      const t = kacakTuru(d.id, zor, gelis, () => r);
      expect(t.sozcukler).toHaveLength(sozcukSayisi(d.id, zor));
      expect(t.sozcukler.length).toBeGreaterThanOrEqual(3);
      expect(kucuk(t.sozcukler[0].ad)).toBe(kucuk(d.example));
      const adlar = [...t.sozcukler, t.kacak].map(s => s.ad);
      expect(new Set(adlar).size).toBe(adlar.length);
      expect(new Set([...t.sozcukler, t.kacak].map(s => s.gorsel)).size).toBe(adlar.length);
      expect(adlar.includes('Kurbağa') && adlar.includes('Kaplumbağa')).toBe(false);
      expect(adlar.includes('İp') && adlar.includes('İplik')).toBe(false);
      // Kolayda kaçak hep üçüncü; zorda ikinci ile beşinci çıkış arasında, turun içinde.
      if (!zor) expect(t.kacakSirasi).toBe(2);
      expect(t.kacakSirasi).toBeGreaterThanOrEqual(1);
      expect(t.kacakSirasi).toBeLessThanOrEqual(Math.min(4, t.sozcukler.length));
    }
  });

  it('zorda sözcük sayısı: Ü üç; G, I, İ, N, O, Ö, U, V dört; kalanı beş', () => {
    const say = (n: number) => dersler.filter(d => sozcukSayisi(d.id, true) === n).map(d => d.upper).join('');
    expect(say(3)).toBe('Ü');
    expect(say(4)).toBe('GIİNOÖUV');
    expect(say(5)).toHaveLength(20);
  });

  it('zorda kaçağın yeri gerçekten değişir', () => {
    const yerler = [0, .25, .5, .75].map(r => kacakTuru('21', true, 0, () => r).kacakSirasi);
    expect(yerler).toEqual([1, 2, 3, 4]);
  });

  it('her yeni gelişte örnek sözcükten sonrası değişir (sözcükler ya da sıraları)', () => {
    for (const d of dersler) for (const zor of [false, true]) {
      const sira = [0, 1, 2].map(g => kacakTuru(d.id, zor, g, () => 0).sozcukler.map(s => s.ad).join());
      expect(sira[1], d.upper + ' ' + zor).not.toBe(sira[0]);
      expect(sira[2], d.upper + ' ' + zor).not.toBe(sira[1]);
    }
  });

  it('küçük yaşa zor sözcükler kolayda çıkmaz; bozuk geliş sayısı ilk geliş sayılır', () => {
    const kolay = dersler.flatMap(d => [0, 1, 2, 3, 4, 5].flatMap(g => kacakTuru(d.id, false, g).sozcukler.map(s => s.ad)));
    for (const ad of ['Orangutan', 'Vantilatör', 'Çita']) expect(kolay).not.toContain(ad);
    for (const g of [-1, NaN, 1.5]) expect(kacakTuru('21', false, g).sozcukler).toEqual(kacakTuru('21', false, 0).sozcukler);
    expect(() => kacakTuru('99', false, 0)).toThrow();
  });

  it('çıplak ses yalnız sekiz ünlüde', () => {
    for (const d of dersler) {
      const beklenen = UNLU.includes(d.lower) ? 'mik-parca-' + d.lower.codePointAt(0)!.toString(16) : undefined;
      expect(kacakTuru(d.id, false, 0).ciplakSes, d.upper).toBe(beklenen);
      if (beklenen) { expect(kayitVar(beklenen)).toBe(true); expect(CIPLAK_SESLER[d.id].kazanc).toBeLessThanOrEqual(1.6); }
    }
  });
});
