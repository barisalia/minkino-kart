import { describe, expect, it, vi } from 'vitest';
import giysin from '../../content/giysin.json';
import pazar from '../../content/pazar.json';
import { oyun, oyunMetni } from '../../src/dil/oyun';
import { FISLER, fisCumlesi } from '../../sef/src/pizza-tabagi';
import { kumpirAd } from '../../sef/src/kumpir-tarifi';
import { adlar, sekiller, tatlar } from '../../sef/src/bahce-ekmegi/tarif';
import { meyveler, meyveAdi, renkAdi } from '../../sef/src/smoothie/tarif';
import masalar from '../../sef/src/masa-sesleri.json';
import tarifler from '../../sef/src/tarif-adimlari.json';
import { doktorSozleri } from '../../doktor/src/ingilizce-sozler';
import { VAKA_ADI, OGRENDI, EVDE, ROZET_YAZI } from '../../doktor/src/veli/veli-ozet';

const sef = import.meta.glob<Record<string, string>>([
  '../../sef/src/*replik*.json', '../../sef/src/*siparisleri.json', '../../sef/src/corba-bitis-sesleri.json',
  '../../sef/src/tadim-kararlari.json', '../../sef/src/sebze-tercihleri.json',
], { eager: true, import: 'default' });
const pati = import.meta.glob<Record<string, { ad: string }>>('../../pati-yeni/cesitler.js', { eager: true, import: 'cesitler' });
const ceviri = (s: string) => oyun[s] ?? oyunMetni(s);

describe('İngilizce oyunlar', () => {
  it('dondurma topunu çevirirken kardan adamın İngilizce ses anahtarını korur', () => {
    expect(ceviri('Çilekli top')).toBe('Strawberry scoop');
    expect(ceviri('Smallest on top')).toBeUndefined();
  });

  it('tarifleri, siparişleri ve giysi yönergelerini eksiksiz çevirir', () => {
    const metinler = [
      ...Object.values(sef).flatMap(sozler => Object.values(sozler)), ...FISLER.map(fisCumlesi),
      ...Object.values(tarifler).flat(), ...Object.keys(masalar), ...Object.values(masalar).map(m => m.replik),
      ...Object.values(giysin.mino), ...Object.values(giysin.kino), ...Object.values(giysin.giysi),
      ...Object.values(giysin.yazi), ...['kis','ilkbahar','yaz','sonbahar'].map(k => giysin.yazi[k as keyof typeof giysin.yazi]+' ağacı'),
    ];
    expect(Object.keys(sef).length).toBeGreaterThan(15);
    expect(metinler.filter(tr => !oyun[tr])).toEqual([]);
    expect(doktorSozleri['zh-merhaba']).toContain('hiccups');
  });

  it('pazar isteklerinde ürünler ve sayılar aynı dilde kalır', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: (key: string) => key === 'minkino-dil' ? 'en' : null });
    try {
      const { metinCevir } = await import('../../src/dil');
      const { pazarCumleleri, doldur, urunAdi } = await import('../../pazar/src/istek');
      const { tartDoldur } = await import('../../pazar/src/tart');
      const sozler = pazarCumleleri();
      expect(sozler.filter(s => metinCevir(s) === s || metinCevir(s).includes('undefined'))).toEqual([]);
      expect(metinCevir(doldur('{Sayi} {urun} ver.', { sayi: 2, urun: 'cilek' }))).toBe('Two strawberries, please!');
      expect(metinCevir(tartDoldur('{Sayi} {urun} lütfen!', { sayi: 3, meyve: 'domates' }))).toBe('Three tomatoes, please!');
      expect(metinCevir('Bende bir havuç var. İki tane daha ver.')).toBe('I have one carrot. Two more, please!');
      expect(metinCevir('Kasaya iki lira koy.')).toBe('Put two lira in the till.');
      expect(metinCevir('Bir elma, iki havuç ver.')).toBe('One apple and two carrots, please.');
      expect(metinCevir('Yarım kilo patates lütfen!')).toBe('Half a kilo of potatoes, please!');
      const etiketler = [...Object.values(pazar.urunler).flat().map(urunAdi), ...pazar.musteriler, ...Object.keys(pazar.renkler)];
      expect(etiketler.filter(s => metinCevir(s) === s)).toEqual([]);
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('Bahçe Ekmeği, kumpir ve karışım tezgâhlarında malzeme adlarını da çevirir', () => {
    const etiketler = [
      'Bahçe Ekmeği tezgâhı', 'Una su ekle', 'Kâseye su dök', 'Son süsü geri al', 'Ekmeğim 2',
      ...sekiller.flatMap(s => [adlar[s]+' kalıbı', adlar[s]+' ekmeği']), ...tatlar.map(t => adlar[t]),
      ...Object.values(kumpirAd).flatMap(ad => [ad+' isteniyor', ad+' eklendi']),
    ];
    for (const a of meyveler) for (const b of meyveler) {
      const renk = renkAdi([a, b]);
      const ad = meyveAdi[a]+' ve '+meyveAdi[b]+' — '+renk;
      etiketler.push(ad, ad+' rengini dinle', ad+', meyve parçalı sürahide', ad+', pürüzsüz karışımını sürahiye al');
      if (a === b) etiketler.push('İki dilim '+meyveAdi[a]+' — '+renk+' rengini dinle');
    }
    expect(etiketler.filter(s => !ceviri(s) || /[çğıöşüİÇĞÖŞÜ]|undefined/.test(ceviri(s)))).toEqual([]);
    expect(ceviri('Una su ekle')).toBe('Add water to the flour');
    expect(ceviri('Yıldız ekmeği')).toBe('Star-shaped bread');
    expect(ceviri('Yıldız kalıbı')).toBe('Star cutter');
    expect(ceviri('Mısır isteniyor')).toBe('Corn requested');
    expect(ceviri('Turşu eklendi')).toBe('Pickle added');
    expect(ceviri('İki dilim Muz — Muz sarısı rengini dinle')).toBe('Hear the color for two slices of banana — Banana yellow');
  });

  it('doktorun vaka, veli ve rozet metinlerinde Türkçe kalmaz', () => {
    const metinler = [
      ...Object.values(VAKA_ADI), ...Object.values(OGRENDI), ...Object.values(EVDE),
      ...Object.values(OGRENDI).map(s => s.replace(/öğrendi\.$/, 'öğrenecek.')),
      ...Object.values(ROZET_YAZI).map(r => r.ad+': henüz değil. '+r.nasil),
    ];
    expect(metinler.filter(s => !ceviri(s) || /[çğıöşüİÇĞÖŞÜ]/.test(ceviri(s).replaceAll('Zıpzıp', '')))).toEqual([]);
    expect(ceviri('Yelpaze')).toBe('Fan');
    expect(ceviri('nane macunu')).toBe('Mint toothpaste');
    expect(ceviri('Jel maske')).toBe('Gel eye mask');
    expect(ceviri('son: 12 Aralık 2025')).toBe('Last played December 12, 2025');
  });

  it('Pati kataloğunun tüm sıralarında ve uykuda hayvan adlarını çevirir', () => {
    const hayvanlar = Object.values(pati).flatMap(katalog => Object.values(katalog));
    expect(hayvanlar.length).toBeGreaterThanOrEqual(300);
    const etiketler = hayvanlar.flatMap(h => [h.ad+' uyuyor', h.ad+', 2. sıra, 50 jeton', h.ad+' için su ver']);
    expect(etiketler.filter(s => !ceviri(s) || /[çğıöşüİÇĞÖŞÜ]|undefined/.test(ceviri(s)))).toEqual([]);
    expect(ceviri('Kestane Fındık uyuyor')).toBe('Chestnut Hazel is asleep');
  });

  it('tutarlar ve birleştirilmiş adlar çevrilirken İngilizce metni korur', () => {
    expect(oyunMetni('Tatlı dükkânını aç, 0 jeton')).toBe('Open dessert shop, 0 coins');
    expect(oyunMetni('Tüm uyanık kara hayvanlarını temizle, 10 jeton')).toBe('Clean all awake land pets for 10 coins');
    expect(oyunMetni('Kestane Fındık, 1 jeton')).toBe('Chestnut Hazel, 1 coin');
    expect(oyunMetni('Sebze Çorbası siparişi')).toBe('Vegetable Soup order');
    expect(oyunMetni('Make an orange sun')).toBeUndefined();
  });
});
