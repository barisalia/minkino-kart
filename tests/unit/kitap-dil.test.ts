import { afterEach, expect, it, vi } from 'vitest';
import type { Dil } from '../../src/dil/tercih';

async function raf(dil: Dil) {
  // Uygulamada dil değiştirildiğinde sayfa yeniden yüklenir.
  vi.resetModules();
  vi.stubGlobal('localStorage', { getItem: (ad: string) => ad === 'minkino-dil' ? dil : null });
  return (await import('../../kitap/src/kitaplar')).KITAPLAR;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('İngilizce kitaplar Türkçe raf sırasını, resimlerin sayfa numaralarını ve konuşmacıları korur', async () => {
  const tr = await raf('tr');
  const en = await raf('en');
  expect(tr.filter(k => k.icerik).map(k => k.id)).toEqual(['okul','kurabiye','alisveris','ustkat','cadir','kumkale','ucurtma','doktor','dizim']);
  expect(en.map(k => k.id)).toEqual(['okul','kurabiye','ucurtma','doktor']);
  expect(en.find(k => k.id === 'okul')?.baslik).toBe('Kino Starts School');
  for (const [i, kitap] of tr.filter(k => en.some(e => e.id === k.id)).entries()) {
    const a = kitap.icerik;
    const b = en[i].icerik;
    expect(en[i].baslik).not.toBe(kitap.baslik);
    expect(!!b).toBe(!!a);
    if (!a || !b) continue;
    expect(b.id).toBe(kitap.id);
    expect(b.baslik).toBe(en[i].baslik);
    expect(b.sayfalar.map(s => s.no)).toEqual(a.sayfalar.map(s => s.no));
    b.sayfalar.forEach((sayfa, j) => {
      expect(sayfa.ad.trim()).toBeTruthy();
      expect(sayfa.ad).not.toBe(a.sayfalar[j].ad);
    });
    const kaynak = [a.kapak, ...a.sayfalar];
    for (const [no, sayfa] of [b.kapak, ...b.sayfalar].entries()) {
      const s = kaynak[no];
      expect(sayfa.satirlar.map(r => r.kim), `${b.id} / ${no}`).toEqual(s.satirlar.map(r => r.kim));
      expect(sayfa.tarif).not.toBe(s.tarif);
      for (const [j, satir] of sayfa.satirlar.entries()) {
        expect(satir.metin.trim()).toBeTruthy();
        expect(satir.metin).not.toBe(s.satirlar[j].metin);
        expect(satir.metin.match(/\[[^\]]+\]/g)).toEqual(s.satirlar[j].metin.match(/\[[^\]]+\]/g));
        if (s.satirlar[j].not) {
          expect(satir.not?.trim()).toBeTruthy();
          expect(satir.not).not.toBe(s.satirlar[j].not);
        }
      }
    }
    expect(!!b.arkaKapak).toBe(!!a.arkaKapak);
    if (a.arkaKapak) expect(b.arkaKapak).not.toBe(a.arkaKapak);
    expect(b.ebeveyn.baslik).not.toBe(a.ebeveyn.baslik);
    expect(b.ebeveyn.sorular).toHaveLength(a.ebeveyn.sorular.length);
    b.ebeveyn.sorular.forEach((soru, j) => expect(soru).not.toBe(a.ebeveyn.sorular[j]));
    expect(b.ebeveyn.not).not.toBe(a.ebeveyn.not);
  }
});

it('okul kitabında resme dokununca gelen sözleri ve konuşmacıları İngilizce gösterir', async () => {
  const tr = (await raf('tr')).find(k => k.id === 'okul')!.canli!;
  const en = (await raf('en')).find(k => k.id === 'okul')!.canli!;
  const replikler = (kitap: typeof en) => Object.entries(kitap).flatMap(([no, sayfa]) =>
    sayfa.anlar.flatMap(an => [...an.adimlar, ...(an.sirali ?? []).flat()].flatMap(adim =>
      adim.soz ? [{ no, id: an.id, ...adim.soz }] : [])));
  const kimNerede = ({ no, id, kim }: ReturnType<typeof replikler>[number]) => [no, id, kim];
  expect(replikler(en).map(kimNerede)).toEqual(replikler(tr).map(kimNerede));
  const { etiketsiz, KARAKTERLER } = await import('../../kitap/src/metin');
  expect(replikler(en).map(({ kim, metin }) => [KARAKTERLER[kim].ad, etiketsiz(metin)])).toEqual([
    ['Mom', 'Tea?'],
    ['Lokum', 'Shhh!'],
    ['Kino', 'Don’t be scared, Lamb. Look.'],
    ['Children', 'Again! Again!'],
    ['Kino', 'First we play…'],
  ]);
});
