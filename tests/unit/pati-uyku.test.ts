import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error düz JavaScript modülleri
import { kopekler, gorunumSecenekleri, ozgunBoya, renkUyar } from '../../pati-yeni/kopekler.js';
// @ts-expect-error düz JavaScript modülleri
import { aileler, cesitler } from '../../pati-yeni/cesitler.js';
// @ts-expect-error düz JavaScript modülleri
import { uykuCizimi } from '../../pati-yeni/uyku.js';
// @ts-expect-error düz JavaScript modülleri
import { uykuYerleri } from '../../pati-yeni/uyku-yerleri.js';

const ids = aileler.kopek.ids as string[];
const yer = (html: string) => /data-yer="([^"]+)"/.exec(html)?.[1] ?? '';

describe('uyuyan köpek', () => {
  it('elli köpeğin ellisi de sepetinde yatar, battaniyesinin yeri bellidir', () => {
    expect(ids.length).toBe(50);
    expect(ids.filter((id, i) => !uykuYerleri[yer(uykuCizimi(cesitler[id], kopekler[i]))])).toEqual([]);
  });
  it('Görünüm sayfasındaki her seçimde renk katı vardır ve battaniyenin yeri bellidir', () => {
    ids.forEach((id, i) => {
      const adaylar = [kopekler[i]];
      for (let tur = 0; tur < 3; tur++) for (const k of [...adaylar]) for (const s of gorunumSecenekleri(id, k)) {
        const yeni = { ...k, ...s.degisim };
        if (!adaylar.some(a => JSON.stringify(a) === JSON.stringify(yeni))) adaylar.push(yeni);
      }
      for (const k of adaylar) {
        const html = uykuCizimi(cesitler[id], k);
        expect(html, JSON.stringify(k)).toContain('cizili-uyku');
        expect(renkUyar(k)).toBe(true);
        expect(uykuYerleri[yer(html)], id).toBeTruthy();
      }
    });
  });
  it('ilk altı köpek kendi çizimiyle uyur; eski sürümde seçilmiş serbest renk yanlış renkle yatmaz', () => {
    for (let i = 0; i < 6; i++) {
      expect(ozgunBoya(kopekler[i])).toBe(true);
      expect(uykuCizimi(cesitler[ids[i]], kopekler[i])).not.toContain('renkli');
    }
    expect(uykuCizimi(cesitler[ids[0]], { ...kopekler[0], tuy: '#123456' })).toBe('');
    expect(uykuCizimi(cesitler[ids[0]], { ...kopekler[0], kulak: '#123456' })).toBe('');
  });
  it('yatan çizgi kareleri yerinde', () => {
    for (const k of ['bulut', 'tarcin', 'zeytin', 'pamuk', 'golge']) for (let i = 0; i < 6; i++)
      expect(existsSync(`assets/pati-yeni/uyku/renk/cizgi-${k}-${i}.webp`)).toBe(true);
    for (const k of ['findik-sarkik-kivrik', 'zeytin-dik', 'pamuk-sarkik-uzun', 'pamuk-dik-uzun', 'pamuk-dik-kivrik', 'golge-dik-kivrik', 'golge-sarkik-uzun', 'golge-sarkik-kivrik'])
      for (const i of [0, 1, 2]) expect(existsSync(`assets/pati-yeni/uyku/renk/cizgi-${k}-${i}.webp`)).toBe(true);
  });
});
