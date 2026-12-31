import { afterAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { bolumKartlari, bolumSirasi, deneyliKartlar, doktorluKartlar } from '../../uygulama/src/menu-bolumleri';
import { menuOyunlari, yasaGore } from '../../uygulama/src/oyunlar';
import { dilOku } from '../../src/dil/tercih';
import type { IcerikDosyasi } from '../../src/engine/types';
import kartKaynak from '../../content/kartlar.json';

const turkcePaketler = Object.values(import.meta.glob<IcerikDosyasi>('../../content/sorular/*/*.json', {
  eager: true, import: 'default',
})).filter(p => p.tema !== 'harfler');

afterAll(() => { vi.unstubAllGlobals(); vi.resetModules(); });

it('iOS paketinde Türkçe ve İngilizce izin metinleri birlikte bulunur', () => {
  const plist = readFileSync('ios/App/App/Info.plist', 'utf8');
  const diller = plist.match(/<key>CFBundleLocalizations<\/key>\s*<array>([\s\S]*?)<\/array>/)?.[1];
  const proje = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8');
  for (const dil of ['tr', 'en']) {
    expect(diller).toContain('<string>' + dil + '</string>');
    const yol = dil + '.lproj/InfoPlist.strings';
    expect(proje).toContain(yol);
    const metinler = readFileSync('ios/App/App/' + yol, 'utf8');
    for (const ad of ['NSMicrophoneUsageDescription', 'NSSpeechRecognitionUsageDescription', 'NSPhotoLibraryAddUsageDescription']) {
      expect(metinler).toContain('"' + ad + '"');
    }
  }
});

describe('Uygulama dili', () => {
  it('depolama yoksa veya dil tanımsızsa Türkçe açar', () => {
    expect(dilOku()).toBe('tr');
    vi.stubGlobal('localStorage', { getItem: () => 'fr' });
    expect(dilOku()).toBe('tr');
  });

  it('İngilizcede her yaşta üç bölüm gösterir ve kapalı içerikleri listeden çıkarır', () => {
    const kartlar = doktorluKartlar(deneyliKartlar(menuOyunlari(true), true), true);
    for (const ders of [false, true]) {
      expect(bolumSirasi(ders, true)).toEqual(['etkinlik', 'kitap', 'oyun']);
      for (const yas of [2, 3, 4, 5, 6]) {
        const liste = yasaGore(kartlar, yas);
        const ids = bolumSirasi(ders, true).flatMap(b => bolumKartlari(b, liste, ders, true).map(k => k.id));
        expect(ids).toEqual(expect.arrayContaining(['matematik', 'deney', 'muzik-odasi', 'hazirlik', 'canlan', 'kartlar', 'macera', 'doktor', 'sef', 'pati']));
        for (const id of ['alfabe', 'ingilizce', 'kino-ile-sen-sec']) expect(ids).not.toContain(id);
        expect(ids.includes('giysin')).toBe(false);
        expect(ids).not.toContain('pazar');
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
    expect(bolumSirasi(false, false)).toContain('film');
    expect(bolumKartlari('etkinlik', kartlar, false, false).map(k => k.id)).toEqual(expect.arrayContaining(['alfabe', 'ingilizce']));
  });

  it.each(['/sef/index.html', '/matematik/'])('ekrana gelen İngilizce ifadeyi ikinci kez çevirmiyor (%s)', async (pathname) => {
    vi.stubGlobal('location', { pathname, search: '' });
    vi.stubGlobal('localStorage', { getItem: (k: string) => k === 'minkino-dil' ? 'en' : null });
    vi.resetModules();
    try {
      const { metinCevir } = await import('../../src/dil');
      const { ortak } = await import('../../src/dil/ortak');
      const bolum = pathname.includes('sef') ? (await import('../../src/dil/oyun')).oyun : (await import('../../src/dil/etkinlik')).etkinlik;
      const metinler = Object.values({ ...bolum, ...ortak });
      expect(metinler.filter(s => metinCevir(s) !== s)).toEqual([]);
      expect(metinCevir('  Etkinlikler  ')).toBe('  Activities  ');
      expect(metinCevir('Make an orange sun')).toBe('Make an orange sun');
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('İngilizce kartların her yaşta doğru seçenekleri, okunabilir ipuçları ve geçerli resimleri var', async () => {
    vi.stubGlobal('localStorage', { getItem: (k: string) => k === 'minkino-dil' ? 'en' : null });
    vi.resetModules();
    const { KARTLAR, TEMALAR, tumIcerikDosyalari, refCoz } = await import('../../src/engine/katalog');
    const { dosyaDogrula } = await import('../../src/engine/dogrula');
    const { dogruIndeks } = await import('../../src/engine/soru');
    const dosyalar = tumIcerikDosyalari();
    expect(TEMALAR.map(t => t.ad)).toEqual(['Animals', 'Fruit and Vegetables', 'Vehicles', 'Colors and Shapes', 'Numbers']);
    expect(dosyalar).toHaveLength(20);
    expect(dosyalar.flatMap(dosyaDogrula)).toEqual([]);
    // ASCII ile yazılmış Türkçe cümleler de atlanamaz. Çevrilmeden kalan her alanı kaynağıyla karşılaştır.
    expect(dosyalar).toHaveLength(turkcePaketler.length);
    for (const tr of turkcePaketler) {
      const en = dosyalar.find(p => p.tema === tr.tema && p.yas === tr.yas)!;
      expect(en.sorular).toHaveLength(tr.sorular.length);
      tr.sorular.forEach((q, i) => {
        const yanit = en.sorular[i];
        for (const alan of ['soru_metni', 'soru_ses', 'ipucu', 'dogru_ses'] as const) {
          if (q[alan]) {
            expect(yanit[alan]).toBeTruthy();
            expect(yanit[alan]).not.toBe(q[alan]);
          }
        }
        for (const alan of ['kartlar', 'gosterge'] as const) {
          q[alan]?.forEach((g, j) => {
            const yazi = refCoz(g).yazi;
            if (yazi) expect(refCoz(yanit[alan]![j]).yazi).not.toBe(yazi);
          });
        }
      });
    }
    const turkce = /[ğüşıöçİĞÜŞÖÇ]/;
    for (const k of KARTLAR) {
      const tr = kartKaynak.kartlar.find(c => c.id === k.id)!;
      if (!['Pizza', 'Oval'].includes(tr.ad)) expect(k.ad).not.toBe(tr.ad);
      if (tr.ses) expect(k.ses).not.toBe(tr.ses);
      expect(k.tema).not.toBe('harfler');
      expect([k.ad, k.ses].join(' ')).not.toMatch(turkce);
    }
    const { ovgu, eslestiCumlesi, MINO, minoCumle, aciklamaParcalari } = await import('../../src/audio/cumleler');
    const { metin, seciliMetinler } = await import('../../src/audio/metin');
    expect(metin('yildiz', { yildiz: 'one' })).toBe('One star!');
    expect(metin('tema_kilitli', { kalan: 1 })).toBe('Collect one more card!');
    expect(eslestiCumlesi('Banana')[0]).toMatch(/^(You found it|A match|Super)!$/);
    expect(minoCumle(MINO.istek,'dondurma')).toBe('Can you find the ice cream?');
    expect(aciklamaParcalari({tip: 'BUL', soru_metni: '', kartlar: []}, {yazi:'BIKE'})).toEqual(['Bike!']);
    expect(seciliMetinler.menu_bolumleri).toEqual(['Activities', 'Books', 'Games']);
    for (const d of dosyalar) for (const s of d.sorular) {
      expect(ovgu(s)).toMatch(/^(Well done|Great|Great job|Bravo|Very good|Yes|Amazing)!$/);
      const icerik = [...s.kartlar, ...s.gosterge ?? []].map(g => refCoz(g).yazi);
      expect([s.soru_metni, s.soru_ses, s.ipucu, s.dogru_ses, ...icerik].join(' ')).not.toMatch(turkce);
      if (s.ipucu?.startsWith('It starts with')) {
        const yanit = refCoz(s.kartlar[dogruIndeks(s)]).yazi ?? refCoz(s.gosterge![0]).yazi;
        expect(s.ipucu).toBe(`It starts with ${yanit![0]}.`);
      }
    }
  });
});
