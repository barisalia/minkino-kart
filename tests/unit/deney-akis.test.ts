import { describe, expect, it } from 'vitest';
import bolumler from '../../deney/src/maceralar/bolumler.json';
import { DENEYLER, maceraMi, sec, siradaki, tamamla, type Gelis, type Makine } from '../../deney/src/lab/akis';

// Barış, 30 Aralık: "bazı başka deneyler vardı, gitmiş". Hiçbir deney odadan ulaşılmaz kalmasın.
describe('Deneyler sırası', () => {
  it('on altı macera deneyi ve Ceren masasının sekiz deneyi sırada, yineleme yok', () => {
    const id = DENEYLER.map((d) => d[1]) as string[];
    for (const b of bolumler) for (const d of b.deneyler) { expect(id, d.id).toContain(d.id); expect(maceraMi(d.id)).toBe(true); }
    for (const d of ['batar-yuzer', 'buz', 'renkler', 'miknatis', 'golge', 'tohum', 'rampa', 'muzik']) expect(id).toContain(d);
    expect(new Set(id).size).toBe(id.length);
  });
  it('makineye basıldıkça o makinenin bütün deneyleri birer kez gelir', () => {
    for (const m of ['parkur', 'volkan', 'pano', 'ceren'] as Makine[]) {
      const hepsi = DENEYLER.filter((d) => d[0] === m); let g: Gelis = {}; const gelen = new Set<string>();
      for (const _ of hepsi) { const s = siradaki(g, m)[1]; gelen.add(s); g = tamamla(g, s); }
      expect(gelen.size, m).toBe(hepsi.length);
    }
  });
  it('makinenin kendi ekranı macera deneyi seçmez', () => {
    const g = Object.fromEntries(DENEYLER.filter((d) => !maceraMi(d[1])).map((d) => [d[1], 1]));
    for (const m of ['parkur', 'volkan', 'pano', 'ceren'] as Makine[]) expect(maceraMi(sec(m, null, g))).toBe(false);
  });
});
