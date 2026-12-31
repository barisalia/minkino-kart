import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { bozukDizilisler, KOPRU_DISI, kopruAdaylari, kopruOturumu, OTURUM_SOZCUK, secenekler, tersSesi } from '../../alfabe/src/hece-koprusu-secim';
import type { HavuzSozcugu } from '../../alfabe/src/sozcuk-havuzu';

// "Lokum'un Hece Köprüsü"nün sözcük seçimi (alfabe/src/hece-koprusu-secim.ts).
const s = (id: string, heceler: string[], pano = true): HavuzSozcugu =>
  ({ id, ad: id, harf: id[0], gorsel: '', ses: '', heceler, heceSesleri: [], pano, ders: true });
const havuz = [
  s('ana', ['a', 'na']), s('nane', ['na', 'ne']), s('tane', ['ta', 'ne']), s('anten', ['an', 'ten']),
  s('etek', ['e', 'tek']), s('domates', ['do', 'ma', 'tes']), s('elma', ['el', 'ma']), s('kuş', ['kuş'], false),
  s('televizyon', ['te', 'le', 'viz', 'yon']),
];
const harfler = (...h: string[]) => new Set(h);
const ANET = harfler('a', 'n', 'e', 't');

describe('köprü sözcük seçimi', () => {
  it('4 yaş yalnız iki heceli sözcük alır', () => {
    const ad = kopruAdaylari(havuz, harfler(...'abcçdefgğhıijklmnoöprsştuüvyz'), '4');
    expect(ad.every(x => x.heceler.length === 2)).toBe(true);
    expect(ad.map(x => x.id)).toContain('elma');
  });
  it('5+ iki ve üç heceli alır; tek ve dört heceli girmez', () => {
    const ad = kopruAdaylari(havuz, harfler(...'abcçdefgğhıijklmnoöprsştuüvyz'), '5+').map(x => x.id);
    expect(ad).toContain('domates');
    expect(ad).toContain('elma');
    expect(ad).not.toContain('kuş');
    expect(ad).not.toContain('televizyon');
  });
  it('yalnız bitirilen harflerle kurulan sözcükler gelir', () => {
    expect(kopruAdaylari(havuz, ANET, '5+').map(x => x.id).sort()).toEqual(['ana', 'anten', 'nane', 'tane']);
    expect(kopruAdaylari(havuz, harfler('a', 'n'), '4').map(x => x.id)).toEqual(['ana']);
    expect(kopruAdaylari(havuz, harfler('e', 't'), '4')).toEqual([]);
  });
  it('panoya girmeyen (tek heceli) sözcük köprüye de girmez', () => {
    expect(kopruAdaylari([s('kuşu', ['ku', 'şu'], false)], harfler('k', 'u', 'ş'), '4')).toEqual([]);
  });
  it('bozuk sırası ayıp, kaba ya da başka anlamlı olan sözcük gelmez; 4 yaşta tanıdık olmayan da gelmez', () => {
    const hepsi = harfler(...'abcçdefgğhıijklmnoöprsştuüvyz');
    const ek = [s('kedi', ['ke', 'di']), s('etek2', ['e', 'tek']), s('nota', ['no', 'ta'])];
    expect(kopruAdaylari(ek, hepsi, '4')).toEqual([]);
    expect(kopruAdaylari(ek, hepsi, '5+').map(x => x.id)).toEqual(['nota']);
  });
  it('oturumda 3 sözcük, hiçbiri iki kez yok; önce uzunlar, sonra hiç görülmeyenler', () => {
    const ad = kopruAdaylari(havuz, ANET, '5+');
    const gorulen = { ana: 4, nane: 2 };
    for (let tur = 0; tur < 20; tur++) {
      const o = kopruOturumu(ad, gorulen);
      expect(o).toHaveLength(OTURUM_SOZCUK);
      expect(new Set(o.map(x => x.id)).size).toBe(OTURUM_SOZCUK);
      expect(o.map(x => x.id).slice(0, 2).sort()).toEqual(['anten', 'tane']);
      expect(o[2].id).toBe('nane');
    }
    expect(kopruOturumu(kopruAdaylari(havuz, harfler(...'abcçdefgğhıijklmnoöprsştuüvyz'), '5+'), {})[0].id).toBe('domates');
  });
  it('seçim: çocuğun önüne iki resim gelir; tek sözcük kalınca seçim yok', () => {
    const [ana, nane, , , , domates] = havuz;
    expect(secenekler([ana, nane, domates]).map(x => x.id)).toEqual(['ana', 'domates']);
    expect(secenekler([ana, nane]).map(x => x.id)).toEqual(['ana', 'nane']);
    expect(secenekler([ana])).toEqual([ana]);
    expect(secenekler([])).toEqual([]);
  });
  it('bozuk dizilişler: doğrusu yok, aynısı iki kez yok', () => {
    expect(bozukDizilisler(['ce', 'viz'])).toEqual([['viz', 'ce']]);
    expect(bozukDizilisler(['do', 'ma', 'tes'])).toHaveLength(5);
    expect(bozukDizilisler(['civ', 'civ'])).toEqual([]);
  });
  it('köprüye giren her bozuk sözün Ceren kaydı ve metni var; dışarıda bırakılanın kaydı yok', () => {
    const metin = JSON.parse(readFileSync('alfabe/ses-metinleri.json', 'utf8')) as Record<string, string>;
    const kayitlar = Object.keys(metin).filter(k => k.startsWith('kopru-ters-'));
    expect(kayitlar.length).toBeGreaterThan(90);
    for (const k of kayitlar) expect(existsSync('assets/alfabe/ses/' + k + '.mp3'), k).toBe(true);
    const liste = JSON.parse(readFileSync('ekip/alfabe/sozcuk-havuzu.json', 'utf8')).sozcukler as { sozcuk: string; heceler: { hece: string }[] }[];
    for (const w of liste) {
      const h = w.heceler.map(x => x.hece);
      if (h.length < 2 || h.length > 3) continue;
      for (const d of bozukDizilisler(h)) expect(kayitlar.includes(tersSesi(d)), d.join('')).toBe(!KOPRU_DISI.has(w.sozcuk));
    }
  });
  it('havuzdaki her hece Türk alfabesinin harflerinden: hiçbir sözcük ulaşılamaz kalmaz', () => {
    const liste = JSON.parse(readFileSync('ekip/alfabe/sozcuk-havuzu.json', 'utf8')).sozcukler as { heceler: { hece: string }[] }[];
    const abc = harfler(...'abcçdefgğhıijklmnoöprsştuüvyz');
    for (const k of liste) for (const h of k.heceler) for (const c of h.hece.toLocaleLowerCase('tr')) expect(abc.has(c), h.hece).toBe(true);
  });
});
