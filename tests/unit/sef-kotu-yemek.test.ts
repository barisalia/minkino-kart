import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { mantiCizimi } from '../../sef/src/manti-tarifi';
import { servisLokmasi } from '../../sef/src/sis-pisme';
import { cigTart, kremaliTart, tartIstegi } from '../../sef/src/tart-tarifi';
import { lokmaTepkisi, pismeSozu, pismesiKotu, sofraYuzu, yalnizPismesiKotu } from '../../sef/src/pisme-hatasi';
import { bosMasa, type Masa } from '../../sef/src/tepsi-fisleri';

// Tatlı tezgâhları yüklenirken sayfaya ve hareket tercihine bakar.
vi.hoisted(() => { Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), document: { addEventListener() {}, documentElement: {} }, addEventListener() {} }); });
const varMi = (yol: string) => existsSync('assets/sef/' + yol + '.webp');

describe('Çiğ ve yanık yemeğin çizimi', () => {
  it('mantı süzüldüğü ana göre çiğ, pişmiş ya da dağılmış görünür', () => {
    expect([0, 2399, 2400, 8000, 8001].map(s => mantiCizimi(s))).toEqual(['kapali-cig', 'kapali-cig', 'kapali', 'kapali', 'kapali-fazla']);
    expect(mantiCizimi()).toBe('kapali');
    expect([5000, 8001].map(s => mantiCizimi(s, 'peynir'))).toEqual(['kapali', 'kapali-fazla-peynir']);
    expect(mantiCizimi(8001, 'havuc')).toBe('kapali-fazla');
    for (const c of ['kapali', 'kapali-cig', 'kapali-fazla', 'kapali-fazla-peynir']) expect(varMi('manti/' + c)).toBe(true);
  });
  it('az pişen şiş soslanınca da çiğ sebzeyle, filtresiz görünür', () => {
    for (const m of ['biber', 'kabak', 'mantar', 'misir', 'ananas', 'patlican']) for (const s of ['yogurt', 'domates', 'feslegen']) {
      expect(servisLokmasi(m, s, ['az', 'tam'])).toEqual({ ad: `${m}-taze-${s}`, renk: 'none' });
      expect(servisLokmasi(m, s, ['tam', 'tam'])).toEqual({ ad: `${m}-pismis-${s}`, renk: 'none' });
      expect(varMi(`sis/${m}-taze-${s}`) && varMi(`sis/${m}-pismis-${s}`)).toBe(true);
    }
    expect(servisLokmasi('biber', undefined, ['az', 'az']).ad).toBe('biber-taze');
    // Bir yüzü yanan şiş çiğ sayılmaz, kararır.
    expect(servisLokmasi('biber', 'yogurt', ['az', 'yanik'])).toMatchObject({ ad: 'biber-pismis-yogurt', renk: expect.stringContaining('brightness') });
  });
  it('kremalı tartın kabuğu çiğ, yanık ve pişmiş olarak ayrılır', () => {
    const tam = tartIstegi(), cig = tam.map(d => ({ ...d, cig: true }));
    expect(kremaliTart(false, cigTart(cig))).toContain('tart-kremali-cig');
    expect(kremaliTart(true, false)).toContain('tart-kremali-kavruk');
    expect(kremaliTart(false, cigTart(tam))).toMatch(/tart-kremali\.webp/);
  });
});

describe('Konuğun servisten sonraki yüzü', () => {
  const masa = (m: Partial<Masa>): Masa => ({ ...bosMasa(), sunuldu: true, ...m });
  const manti = (sure: number) => masa({ tabaklar: { manti: true }, mantiServisi: { evre: 'sun', ic: 'peynir', kat: [4, 4, 4], tencerede: [0, 1, 2], sure, tabakta: [0, 1, 2], sos: 'domates', soslar: [0, 1, 2] } });
  it('çiğ ya da dağılmış mantıda beğenmedi, yalnız sos farkında tadım, tam isabette teşekkür', () => {
    expect(sofraYuzu(manti(500), ['manti'], 'peynir-manti', 1)).toBe('begenmedi');
    expect(sofraYuzu(manti(9000), ['manti'], 'peynir-manti', 1)).toBe('begenmedi');
    expect(sofraYuzu(manti(5000), ['manti'], 'peynir-manti', 2)).toBe('tadim');
    expect(sofraYuzu(manti(5000), ['manti'], 'peynir-manti', 3)).toBe('tesekkur');
  });
  it('çiğ kek, yanık tatlı ve yanık tavuk kötüdür; süs farkı değildir', () => {
    const kek = { cicekler: [null, null, null], meyveler: [null, null, null] };
    expect(pismesiKotu(masa({ tabaklar: { 'minik-kek': true }, kekServisi: { ...kek, cig: true } }), 'minik-kek', 'minik-kek')).toBe(true);
    expect(pismesiKotu(masa({ tabaklar: { 'minik-kek': true }, kekServisi: kek, tatliFazlaPisti: true }), 'minik-kek', 'minik-kek')).toBe(true);
    expect(pismesiKotu(masa({ tabaklar: { 'minik-kek': true }, kekServisi: kek }), 'minik-kek', 'minik-kek')).toBe(false);
    expect(pismesiKotu(masa({ tabaklar: { tavuk: true }, tavukPuani: 1 }), 'tavuk', 'x')).toBe(true);
    expect(pismesiKotu(masa({ tabaklar: { tavuk: true } }), 'tavuk', 'x')).toBe(false);
  });
  it('yumuşak omlet isteyene yumuşak omlet kötü değildir', () => {
    const omlet = masa({ tabaklar: { omlet: true }, omletServisi: { evre: 'sun', yumurta: 2, cirpma: 1, sure: 3000, icler: [] } as unknown as Masa['omletServisi'] });
    expect(pismesiKotu(omlet, 'omlet', 'anne-omleti')).toBe(false);
    expect(pismesiKotu(omlet, 'omlet', 'kino-omleti')).toBe(true);
  });
  it('salondaki konuk iki yıldızlı çiğ mantıda da yüz buruşturur, sos farkında buruşturmaz', () => {
    expect(lokmaTepkisi(manti(500), 'manti', 'peynir-manti', 2)).toBe(1);
    expect(lokmaTepkisi(manti(5000), 'manti', 'peynir-manti', 2)).toBe(2);
    expect(lokmaTepkisi(manti(5000), 'manti', 'peynir-manti', 3)).toBe(3);
  });
  it('süsü doğru çiğ ya da yanık tatlı, süsü yanlış olandan ayrılır', () => {
    const kek = (cig: boolean, meyve: 'cilek' | 'muz', fazla = false) => masa({ tabaklar: { 'minik-kek': true }, tatliFazlaPisti: fazla,
      kekServisi: { cig, cicekler: [{ tat: 'cilek', boy: 1 }, null, { tat: 'cilek', boy: 1 }], meyveler: [null, meyve, null] } });
    expect(yalnizPismesiKotu(kek(true, 'cilek'), 'minik-kek')).toBe(true);
    expect(yalnizPismesiKotu(kek(false, 'cilek', true), 'minik-kek')).toBe(true);
    expect(yalnizPismesiKotu(kek(true, 'muz'), 'minik-kek')).toBe(false);
    expect(yalnizPismesiKotu(kek(false, 'cilek'), 'minik-kek')).toBe(false);
    const tart = (cig: boolean) => masa({ tabaklar: { 'meyveli-tart': true }, tartDilimleri: tartIstegi().map(d => ({ ...d, cig })) });
    expect(yalnizPismesiKotu(tart(true), 'meyveli-tart')).toBe(true);
    expect(yalnizPismesiKotu(tart(false), 'meyveli-tart')).toBe(false);
  });
});

describe('Çiğ ve yanık yemekte konuğun sözü', () => {
  const masa = (m: Partial<Masa>): Masa => ({ ...bosMasa(), sunuldu: true, ...m });
  const mucver = (sikma: number, kizarma: 0 | 1 | 2, tur = 0) => masa({ tabaklar: { mucver: { tarifId: 'mucver', yildiz: 2, istekPuani: 3, pisirmePuani: 2, tercih: { tarifId: 'mucver', tur, garnitur: 'yogurt', kizarma, sikma } } as never } });
  it('suyu sıkılmayan mücver her siparişte kötü sayılır, iyi sıkılan sayılmaz', () => {
    for (const tur of [0, 1, 2, 3]) {
      expect(pismesiKotu(mucver(0, 0, tur), 'mucver', 'corba-sofrasi')).toBe(true);
      expect(pismesiKotu(mucver(54, 1, tur), 'mucver', 'corba-sofrasi')).toBe(true);
      expect(pismesiKotu(mucver(55, 1, tur), 'mucver', 'corba-sofrasi')).toBe(false);
    }
    expect(lokmaTepkisi(mucver(0, 0), 'mucver', 'corba-sofrasi', 2)).toBe(1);
    expect(sofraYuzu(mucver(0, 0), ['mucver'], 'corba-sofrasi', 2)).toBe('begenmedi');
  });
  it('makarna ve krepte arkadaşlar siparişi yinelemez, ne yapılacağını söyler', () => {
    const makarna = (k: string[]) => masa({ tabaklar: { makarna: { tarifId: 'makarna', yildiz: 2, makarna: { porsiyon: { kivamlar: k } } } as never } });
    const krep = (kizarma: string) => masa({ tabaklar: { krep: { tarifId: 'krep', yildiz: 2, tercih: { tarifId: 'krep', porsiyon: { kizarma } } } as never } });
    for (const kim of ['zipzip', 'seftali'] as const) {
      expect(pismeSozu(makarna(['tam', 'sert', 'sert']), 'makarna', kim)).toMatch(/sert kalmış/);
      expect(pismeSozu(makarna(['yumusan', 'tam', 'tam']), 'makarna', kim)).toMatch(/yumuşamış/);
      expect(pismeSozu(makarna(['tam', 'tam', 'tam']), 'makarna', kim)).toBeUndefined();
    }
    expect(pismeSozu(krep('erken'), 'krep', 'bulut')).toMatch(/Krebim.*çiğ/);
    for (const k of ['fazla', 'yanik']) expect(pismeSozu(krep(k), 'krep', 'bulut')).toMatch(/krebim fazla kızarmış/);
    expect(pismeSozu(krep('iyi'), 'krep', 'bulut')).toBeUndefined();
  });
  it('çiğ tartta Dede ile Babaanne için söz vardır; başka kaydı olan yanık tartta eski söz kalır', () => {
    const tart = tartIstegi().map(d => ({ ...d, cig: true }));
    expect(pismeSozu(masa({ tabaklar: { 'meyveli-tart': true }, tartDilimleri: tart }), 'meyveli-tart', 'dede')).toMatch(/Dede Hasan’ın tartı.*çiğ/);
    expect(pismeSozu(masa({ tabaklar: { 'meyveli-tart': true }, tartDilimleri: tart }), 'meyveli-tart', 'babaanne')).toMatch(/tartı.*çiğ/);
    const yanik = masa({ tabaklar: { 'meyveli-tart': true }, tartDilimleri: tartIstegi(), tatliFazlaPisti: true });
    expect(pismeSozu(yanik, 'meyveli-tart', 'babaanne')).toMatch(/yanmış/);
    expect(pismeSozu(yanik, 'meyveli-tart', 'dede')).toBeUndefined();
  });
  it('çiğ kekte Baba ile Dede, yanık kekte Baba kendi yemeğinin adıyla konuşur', () => {
    const kek = (m: Partial<Masa>, cig = false) => masa({ tabaklar: { 'minik-kek': true }, kekFisi: 'cilek', kekServisi: { cig, cicekler: [{ tat: 'cilek' }, { tat: 'cilek' }], meyveler: ['cilek'] } as never, ...m });
    expect(pismeSozu(kek({}, true), 'minik-kek', 'baba')).toMatch(/Kekimin içi.*çiğ/);
    expect(pismeSozu(kek({}, true), 'minik-kek', 'dede')).toMatch(/Dede Hasan’ın kekinin.*çiğ/);
    expect(pismeSozu(kek({ tatliFazlaPisti: true }), 'minik-kek', 'baba')).toMatch(/kekimin tepesi.*yanmış/);
    expect(pismeSozu(kek({ tatliFazlaPisti: true }), 'minik-kek', 'dede')).toBeUndefined();
    expect(pismeSozu(kek({}), 'minik-kek', 'baba')).toBeUndefined();
  });
  it('her yeni sözün kaydı ve İngilizcesi vardır', async () => {
    const { default: sozler } = await import('../../sef/src/salon-replikleri.json');
    const adlar = Object.keys(sozler).filter(k => /-(kurabiye|kek|tart|makarna|krep)-(cig|yanik|sert|yumusak)$/.test(k));
    expect(adlar).toHaveLength(13);
    for (const a of adlar) expect(existsSync(`assets/sef/salon/${a}.mp3`), a).toBe(true);
  });
});

describe('On yeme karesi', () => {
  const konuklar = ['kino', 'anne', 'baba', 'dede', 'lokum', 'mino', 'babaanne', 'seftali', 'tavsan', 'zipzip', 'bulut'] as const;
  it('her konukta on kare ve on süre vardır', async () => {
    const { yemeKaresi, yemeOlcusu } = await import('../../sef/src/yeme-kareleri');
    for (const k of konuklar) {
      const { sure, uc } = yemeOlcusu(k);
      expect(sure).toHaveLength(10); expect(sure.every(ms => ms >= 60 && ms <= 650)).toBe(true);
      expect(uc.every(n => n > .2 && n < .8)).toBe(true);
      for (let i = 0; i < 10; i++) { expect(yemeKaresi(k, i), k + i).toBeTruthy(); expect(varMi(`salon/yeme/${k}-${i}`)).toBe(true); }
    }
  });
  it('kötü lokmada sevinme karesi oynamaz, yüz ekşi kalır', async () => {
    const { ISIRMA, catallaYenir, sonYemeKaresi } = await import('../../sef/src/yeme-kareleri');
    expect([1, 2, 3].map(sonYemeKaresi)).toEqual([ISIRMA + 1, 8, 9]);
    expect(catallaYenir('mucver') && !catallaYenir('corba') && !catallaYenir('pizza') && !catallaYenir('durum')).toBe(true);
    for (const k of konuklar.slice(0, 7)) for (const t of ['', '-kapali', '-konus']) expect(varMi(`sofra-tepki/${k}-eksi${t}`)).toBe(true);
  });
});
