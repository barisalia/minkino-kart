// Minik Doktor · bekleme odasının gizli sürprizleri (klinik/sirlar.ts) ve günün hastaları (klinik/gun.ts).
import { describe, expect, it } from 'vitest';
import { GUN_ANAHTARI, bugunIyilesti, gunAc, gunOku, gunYaz, gununSirasi, gunu } from '../../doktor/src/klinik/gun';
import { HALI, SIRLAR, SIR_SOZLERI, ardisik, bosDuvarMi, donusAcisi, halidaMi, sirOku, sirYaz, turTamam } from '../../doktor/src/klinik/sirlar';
import { PANO, TUM_VAKALAR, VAKALAR, VAKA_HASTASI, hastaninVakasi, sira, type VakaAdi } from '../../doktor/src/klinik/veri';

describe('gizli sürprizler', () => {
  it('on sürpriz, adlar tekil; sözlerde rakam yok', () => {
    expect(SIRLAR).toHaveLength(10);
    expect(new Set(SIRLAR).size).toBe(10);
    for (const s of Object.values(SIR_SOZLERI)) expect(s).not.toMatch(/\d/);
  });
  it('hızlı dokunuş sayacı: pencere içinde gereken sayıda olursa tamam ve sıfırlanır', () => {
    const g: number[] = [];
    expect(ardisik(g, 0, 3, 1300)).toBe(false);
    expect(ardisik(g, 400, 3, 1300)).toBe(false);
    expect(ardisik(g, 800, 3, 1300)).toBe(true);
    expect(g).toEqual([]);
    expect(ardisik(g, 1000, 3, 1300)).toBe(false);
    expect(ardisik(g, 2500, 3, 1300)).toBe(false);   // ilki pencereden düştü
    expect(ardisik(g, 2600, 3, 1300)).toBe(false);
    expect(ardisik(g, 2700, 3, 1300)).toBe(true);
  });
  it('halı turu: elipsin çevresinde tam tur sayılır; yarım tur ve merkezde titreme sayılmaz', () => {
    const tur = (oran: number, r = 0.8) => Array.from({ length: 40 }, (_, i) => { const a = (i / 39) * Math.PI * 2 * oran; return { x: HALI.x + Math.cos(a) * HALI.rx * r, y: HALI.y + Math.sin(a) * HALI.ry * r }; });
    expect(Math.abs(donusAcisi(tur(1)))).toBeCloseTo(Math.PI * 2, 1);
    expect(turTamam(tur(1))).toBe(true);
    expect(turTamam([...tur(1)].reverse())).toBe(true);
    expect(turTamam(tur(0.5))).toBe(false);
    expect(turTamam(tur(1, 0.15))).toBe(false);
    expect(halidaMi({ x: HALI.x, y: HALI.y })).toBe(true);
    expect(halidaMi({ x: HALI.x + HALI.rx + 5, y: HALI.y })).toBe(false);
  });
  it('boş duvar: panonun ve dolu kutuların dışında, üst 250 px', () => {
    expect(bosDuvarMi({ x: 300, y: 100 }, [PANO])).toBe(true);
    expect(bosDuvarMi({ x: PANO.sol + 10, y: 50 }, [PANO])).toBe(false);
    expect(bosDuvarMi({ x: 300, y: 400 }, [PANO])).toBe(false);
  });
  it('kayıt: yalnız bilinen sürprizler, bir kez; bozuk kayıt boş', () => {
    expect(sirOku(null)).toEqual([]);
    expect(sirOku('{bozuk')).toEqual([]);
    expect(sirOku(JSON.stringify({ bulunan: ['ola', 'uydurma', 'ola', 'kino-dans'] }))).toEqual(['ola', 'kino-dans']);
    expect(sirOku(sirYaz(['kapi-tik']))).toEqual(['kapi-tik']);
  });
});

describe('günün hastaları', () => {
  it('gün biçimi', () => { expect(gunu(new Date(2026, 10, 5))).toBe('2026-11-05'); });
  it('günün sırası: aynı gün aynı, başka gün başka; hepsi bir kez; ilk oyunda değişmez', () => {
    const a = gununSirasi(TUM_VAKALAR, '2026-11-25', false), b = gununSirasi(TUM_VAKALAR, '2026-11-25', false), c = gununSirasi(TUM_VAKALAR, '2026-11-26', false);
    expect(a).toEqual(b); expect(a).not.toEqual(c);
    expect([...a].sort()).toEqual([...TUM_VAKALAR].sort());
    expect(gununSirasi(TUM_VAKALAR, '2026-11-25', true)).toEqual([...TUM_VAKALAR]);
  });
  it('karışık sırada da bir hastanın ikinci derdi ilkinden önce sıraya girmez', () => {
    const acik = [...VAKALAR] as VakaAdi[];
    for (let g = 1; g <= 30; g++) {
      const d = gununSirasi(TUM_VAKALAR, `2026-12-${String(g).padStart(2, '0')}`, false);
      const s = sira(acik, ['zipzip'], d);
      expect(s).toHaveLength(2);
      for (const v of s) expect(hastaninVakasi(VAKA_HASTASI[v], acik, ['zipzip'])).toBe(v);
    }
  });
  it('hediye: yeni günde dünkü son iyileşen gelir; aynı günde gelmez; kayıt bugüne geçer', () => {
    let k = gunOku(null);
    expect(gunAc(k, '2026-11-25')).toEqual({ kayit: { s: 1, gun: '2026-11-25', bugun: [], gunSayisi: 1 }, hediye: null });
    k = gunAc(k, '2026-11-25').kayit;
    k = bugunIyilesti(bugunIyilesti(bugunIyilesti(k, 'mino'), 'bulut'), 'mino');
    expect(k.bugun).toEqual(['bulut', 'mino']);
    expect(gunAc(k, '2026-11-25').hediye).toBeNull();
    const ertesi = gunAc(k, '2026-11-26');
    expect(ertesi.hediye).toBe('mino');
    expect(ertesi.kayit).toEqual({ s: 1, gun: '2026-11-26', bugun: [], gunSayisi: 2 });
    expect(gunAc(ertesi.kayit, '2026-11-27').hediye).toBeNull();
    expect(gunOku(gunYaz(k))).toEqual(k);
    expect(gunOku('{bozuk')).toEqual({ s: 1, gun: '', bugun: [] });
    expect(GUN_ANAHTARI).toMatch(/^minkino-doktor-/);
  });
});

describe('"Yarın kim gelecek?"', () => {
  it('ertesi gün ay ve yıl dönümünde doğru', async () => {
    const g = await import('../../doktor/src/klinik/gun');
    expect(g.yarinGunu('2026-11-26')).toBe('2026-11-27');
    expect(g.yarinGunu('2026-11-30')).toBe('2026-12-01');
    expect(g.yarinGunu('2026-12-31')).toBe('2027-01-01');
  });
  it('yalnız bugün vaka bittiyse, günde bir kez; ilk dört gün her gün, sonra üç günde bir', async () => {
    const g = await import('../../doktor/src/klinik/gun');
    const k = (n: number, bugun: string[] = ['zipzip']) => ({ s: 1 as const, gun: '2026-11-26', bugun, gunSayisi: n });
    expect(g.yarinGosterilir(k(1, []), '2026-11-26')).toBe(false);
    for (const n of [1, 2, 3, 4]) expect(g.yarinGosterilir(k(n), '2026-11-26'), String(n)).toBe(true);
    expect([5, 6, 7, 8, 9].map(n => g.yarinGosterilir(k(n), '2026-11-26'))).toEqual([false, true, false, false, true]);
    const sonra = g.yarinSozu(k(2), '2026-11-26', 'mino');
    expect(g.yarinGosterilir(sonra, '2026-11-26')).toBe(false);
    expect(sonra.soz).toEqual({ gun: '2026-11-27', hasta: 'mino' });
  });
  it('yeni gün: gün sayısı artar, söz yalnız kendi gününde geçerli; söz verilen hasta sıranın başına', async () => {
    const g = await import('../../doktor/src/klinik/gun');
    const dun = g.yarinSozu({ s: 1, gun: '2026-11-26', bugun: ['zipzip'], gunSayisi: 1 }, '2026-11-26', 'mila');
    const yarin = g.gunAc(dun, '2026-11-27').kayit;
    expect(yarin.gunSayisi).toBe(2); expect(yarin.soz).toEqual({ gun: '2026-11-27', hasta: 'mila' });
    expect(g.gunAc(dun, '2026-11-29').kayit.soz).toBeUndefined();
    expect(g.gunOku(g.gunYaz(yarin))).toEqual(yarin);
    const hastasi = (v: string) => v.split('-')[0];
    expect(g.sozuOneAl(['zipzip', 'mino', 'mila', 'bulut', 'mila-polen'], 'mila', hastasi)).toEqual(['mila', 'mila-polen', 'zipzip', 'mino', 'bulut']);
  });
});
