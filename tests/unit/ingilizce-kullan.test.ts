import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { UNITELER, yeniKelimeler, type Kelime } from '../../ingilizce/src/icerik';
import { dersPlani, hayvanPlani, type Adim } from '../../ingilizce/src/plan';
import { BOYALAR, KULLAN_CIZIMLERI, gruplar, kullanIsi, kullanSesMetinleri, type KullanIsi } from '../../ingilizce/src/adimlar/kullan-veri';

// Sözcüğü kullan (14 Aralık 2026): tanışılan iki üç sözcüğün ardından kısa iş (ingilizce/src/adimlar/kullan.ts)
const tohum = (s: number) => () => (s = (s * 48271) % 2147483647) / 2147483647;
const isler = (p: Adim[]) => p.flatMap((a) => (a.tip === 'kullan' ? [a.plan] : []));

describe('ingilizce · sözcüğü kullan', () => {
  it('sözcükler ikişer üçer gruplanır, tek sözcük yalnız kalmaz', () => {
    expect([2, 3, 4, 5, 6, 7].map((n) => gruplar(Array.from({ length: n }, (_, i) => i)).map((g) => g.length))).toEqual([[2], [3], [2, 2], [3, 2], [2, 2, 2], [2, 3, 2]]);
  });

  it('her yeni sözcük tam bir kez istenir; istenen hep raftadır; öncekiler yerinde durur; araç yalnız son işte kalkar', () => {
    for (const unite of UNITELER) for (const no of [0, 1] as const) for (const yas of ['2-3', '4', '5+'] as const) {
      const bilinen = no ? yeniKelimeler(unite, 0) : [];
      const plan = dersPlani({ unite, no, yas, bilinen, isinma: [], ilk: !no }, tohum(no + 7));
      const tanisilan = plan.flatMap((a) => (a.tip === 'tanis' ? [a.kelime.id] : []));
      const l = isler(plan);
      if (!l.length) continue;
      expect(l.flatMap((p) => p.hedefler.map((w) => w.id)).sort(), `${unite.id}-${no}`).toEqual([...tanisilan].sort());
      const yerlesen: string[] = [];
      for (const [i, p] of l.entries()) {
        const raf = p.secenekler.map((w) => w.id);
        expect(new Set(raf).size).toBe(raf.length);
        for (const w of p.hedefler) expect(raf).toContain(w.id);
        expect(p.onceki.map((w) => w.id).sort()).toEqual([...yerlesen].sort());
        // taşınan işte araçtaki şey rafta bir daha durmaz
        if (p.is !== 'boya' && p.is !== 'foto') for (const id of yerlesen) expect(raf).not.toContain(id);
        expect(p.son).toBe(i === l.length - 1);
        yerlesen.push(...p.hedefler.map((w) => w.id));
      }
    }
  });

  it('hayvan derslerinde iki iş var ve yalnız geçitte görülen hayvanlar istenir', () => {
    for (const no of [0, 1] as const) {
      const gorulen = new Set<string>();
      const plan = hayvanPlani({ no, yas: '4', ilk: !no, isinma: [] }, tohum(3));
      for (const a of plan) {
        if (a.tip === 'gecit') a.hayvanlar.forEach((w: Kelime) => gorulen.add(w.id));
        if (a.tip === 'kullan') for (const w of a.plan.secenekler) expect(gorulen.has(w.id), w.id).toBe(true);
      }
      expect(isler(plan)).toHaveLength(2);
    }
  });

  it('her işin çizimi ve sesi diskte; renk adasının her renginin boyası var', () => {
    for (const is of Object.keys(KULLAN_CIZIMLERI) as KullanIsi[]) for (const y of KULLAN_CIZIMLERI[is]) expect(existsSync(`assets/ingilizce/${y}.webp`), y).toBe(true);
    for (const s of kullanSesMetinleri()) expect(existsSync(`assets/ingilizce/ses/${s.id}.mp3`), s.id).toBe(true);
    for (const u of UNITELER.filter((x) => kullanIsi(x.id) === 'boya')) for (const no of [0, 1] as const) for (const w of yeniKelimeler(u, no)) expect(BOYALAR[w.id], w.id).toBeTruthy();
  });
});
