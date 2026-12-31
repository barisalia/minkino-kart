import { existsSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { RAFLAR, rafBoyu, rafiVar, rafMasasi, rafSirasi, rafTurlari, type RafAdi } from '../../doktor/src/karne/raf-veri';
import { VAKALAR } from '../../doktor/src/klinik/veri';

describe('Minik Doktor · Rafta ne eksik?', () => {
  it('açık olan on bir hikâyenin ayrı ayrı çizilmiş dört eşyası var', () => {
    expect(Object.keys(RAFLAR).sort()).toEqual([...VAKALAR, 'zipzip-hickirik'].sort());
    for (const v of [...VAKALAR, 'zipzip-hickirik'] as const) {
      expect(rafiVar(v)).toBe(true);
      const ids = RAFLAR[v].map(o => o.id);
      expect(new Set(ids).size).toBe(4);
      for (const id of ids) expect(existsSync('assets/doktor/' + id + '.webp'), id).toBe(true);
    }
    expect(rafiVar('lokum-usume')).toBe(false);
  });
  it('Mino’nun eski rafındaki stetoskop büyüteç olur, sırası değişmez', () => {
    const eski = ['cingirak/eldiven', 'cingirak/cin-steto', 'cingirak/cingirak-top'];
    expect(rafSirasi('mino-cingirak','4',eski)?.map(e => e.id)).toEqual([eski[0], 'vaka/buyutec', eski[2]]);
    expect(rafSirasi('mino-cingirak','4',[eski[0],eski[1],'vaka/buyutec'])).toBeUndefined();
  });
  for (const yas of ['2-3','4','5+'] as const) {
    it(yas + ' yaşta çocuk kendi rafını yeniden bulur, saklanan nesne değişebilir', () => {
      for (const v of Object.keys(RAFLAR) as RafAdi[]) {
        const raf = RAFLAR[v].slice().reverse().slice(0, rafBoyu(yas));
        const ids = raf.map(n=>n.id);
        expect(rafSirasi(v,yas,ids)).toEqual(raf);
        for (const bozuk of [false, null, 2, {}, ids.slice(1), ids.concat('başka'), ids.map(()=>ids[0]), ['?',...ids.slice(1)]]) {
          expect(rafSirasi(v,yas,bozuk)).toBeUndefined();
        }
        const kayiplar = new Set<string>();
        for (const sabit of [0,.33,.72,.95]) {
          const t = rafTurlari(v,yas,()=>sabit,ids);
          expect(t[0].raf).toEqual(raf);
          kayiplar.add(t[0].kayip[0].id);
          for (const [i,tur] of t.entries()) {
            for (const k of tur.kayip) {
              expect(tur.raf).toContain(k);
              expect(tur.masa).toContain(k);
              if (i) expect(t[i-1].kayip).not.toContain(k);
            }
          }
          const masa = rafMasasi(v,raf,()=>sabit);
          expect(masa[0]).not.toBe(raf[0]);
          expect(new Set(masa)).toEqual(new Set(yas === '2-3' ? raf : RAFLAR[v]));
        }
        expect(kayiplar.size).toBeGreaterThan(1);
      }
    });
    it(yas + ' yaşında her kayıp tekil ve geri konabilir, yanlış seçenekler rafı tekrarlamaz', () => {
      let tohum = 19;
      const rnd = () => (tohum = tohum*48271 % 2147483647) / 2147483647;
      for (const v of Object.keys(RAFLAR) as RafAdi[]) {
        for (let i = 0; i < 20; i++) {
          const turlar = rafTurlari(v, yas, rnd);
          expect(turlar).toHaveLength(3);
          for (const [i,t] of turlar.entries()) {
            expect(t.raf).toHaveLength(yas === '2-3' ? 2 : yas === '4' ? 3 : 4);
            expect(t.kayip).toHaveLength(yas === '5+' && i ? 2 : 1);
            if (i) for (const hedef of t.kayip) expect(turlar[i-1].kayip).not.toContain(hedef);
            expect(t.masa).toHaveLength(yas === '2-3' ? 2 : 3);
            expect(new Set(t.masa.map(o => o.tr)).size).toBe(t.masa.length);
            expect(new Set(t.masa.map(o => o.en)).size).toBe(t.masa.length);
            expect(t.masa.filter(o => t.raf.includes(o)).map(o => o.id).sort()).toEqual(t.kayip.map(o => o.id).sort());
          }
        }
      }
    });
  }
});
