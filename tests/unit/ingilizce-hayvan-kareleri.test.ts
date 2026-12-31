import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HAYVAN_BOLUMLERI, HAYVAN_DERSI_1, HAYVAN_DERSI_2, kelimeBul } from '../../ingilizce/src/icerik';

// Hayvanların çizilmiş zıplama kareleri (Astra Paket 38, 23 Kasım 2026): ilki duran çizimin kendisi (kelime/<ad>), öbürleri -z1…z3.
// P38 teslim edildi. Duran görsel, dört hareket karesi ve sesler her hayvanda zorunlu.
import { abcBul, ornekKaydi, sesKaydi, sozKaydi } from '../../ingilizce/src/ekranlar/abc-veri';
const HAYVANLAR = [...HAYVAN_DERSI_1, ...HAYVAN_DERSI_2, ...HAYVAN_BOLUMLERI.flatMap((b) => b.hayvanlar)];
const kare = (id: string, n: number) => (n ? `assets/ingilizce/kelime/${id}-z${n}.webp` : `assets/ingilizce/kelime/${id}.webp`);

describe('hayvanların zıplama kareleri', () => {
  it('99 hayvan tanımlı ve tekrarsız', () => {
    expect(HAYVANLAR).toHaveLength(99);
    expect(new Set(HAYVANLAR).size).toBe(99);
    for (const id of HAYVANLAR) expect(kelimeBul(id), id).toBeTruthy();
  });

  it('her hayvanın dört hareket karesi var', () => {
    const yarim = HAYVANLAR.filter((id) => { const n = [0, 1, 2, 3].filter((i) => existsSync(kare(id, i))).length; return n !== 4; });
    expect(yarim).toEqual([]);
  });

  it('her hayvanın efekti, İngilizce adı ve yavaş okunuşu var', () => {
    for (const id of HAYVANLAR) {
      for (const dosya of ['efekt/' + id, 'en/w-' + id, 'en/w-' + id + '-yavas']) {
        expect(existsSync('assets/ingilizce/ses/' + dosya + '.mp3'), dosya).toBe(true);
      }
    }
  });

  it('P harfi pengueni gösterir, eski örnek cümleyi oynatmaz', () => {
    const p = abcBul('p')!;
    expect(p).toMatchObject({ soz: 'penguin', resim: 'kelime/penguin', tr: 'penguen' });
    expect(sesKaydi(p)).toBe('en/abc-ses-p');
    expect(sozKaydi(p)).toBe('en/w-penguin');
    expect(ornekKaydi(p)).toBe(sozKaydi(p));
  });

  it('duran çizimin -z0 kopyası pakete geri girmez', () => {
    expect(readdirSync('assets/ingilizce/kelime').filter((f) => f.endsWith('-z0.webp'))).toEqual([]);
  });
});
