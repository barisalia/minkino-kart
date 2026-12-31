import { describe, expect, it } from 'vitest';
import { akis, anahtar, panodakiler, SATIR, SUTUN, tepsi, type Parca, type Yas } from '../../deney/src/pano/devre';
import { DEVRELER, acikSayisi, asamaDuzeni, devreBitti, dogruYerlesim, gunuIsle, nesneKareleri, oturumDevreleri, panoKaydiTemiz, panoSayfaGirdileri } from '../../deney/src/pano/devreler';
import { duzen } from '../../deney/src/pano/devre';

// Deneyler · Mucit Panosu'nun 12 devresi (deney/src/pano/devreler.ts): her devre her yaşta çözülebilir, her tepsi parçası
// gerçekten gerekli, parçalar nesnelerin üstüne binmez; ilk iki devre bugünkü su ve ışık turlarıyla birebir; günlük açılış.
const YASLAR: Yas[] = ['minik', 'dort', 'bes'];

describe('Mucit Panosu · devreler', () => {
  it('en az 12 devre; su, ışık ve karışık (dinamo) var; kimlikler tekil', () => {
    expect(DEVRELER.length).toBeGreaterThanOrEqual(12);
    expect(new Set(DEVRELER.map((d) => d.id)).size).toBe(DEVRELER.length);
    expect(DEVRELER.filter((d) => d.asamalar.length === 1 && d.asamalar[0].tur === 'su').length).toBeGreaterThanOrEqual(5);
    expect(DEVRELER.filter((d) => d.asamalar.length === 1 && d.asamalar[0].tur === 'isik').length).toBeGreaterThanOrEqual(5);
    expect(DEVRELER.some((d) => d.asamalar.length === 2 && d.asamalar[1].nesne.dinamo)).toBe(true);
  });
  it('ilk iki devre bugünkü su ve ışık turlarıyla birebir aynı', () => {
    for (const yas of YASLAR) {
      for (const [n, tur] of [[0, 'su'], [1, 'isik']] as const) {
        const { dolu: _y, nesne: _n, ...yeni } = asamaDuzeni(DEVRELER[n].asamalar[0], yas);
        const { dolu: _e, ...eski } = duzen(tur, yas);
        const sira = (l: { i: number; j: number }[]) => [...l].sort((x, y) => x.i - y.i || x.j - y.j);
        expect({ ...yeni, sabit: sira(yeni.sabit) }).toEqual({ ...eski, sabit: sira(eski.sabit) });
      }
    }
  });
  for (const d of DEVRELER) for (const [n, a] of d.asamalar.entries()) {
    const ad = d.id + (d.asamalar.length > 1 ? ' aşama ' + (n + 1) : '');
    it(ad + ': yol panonun içinde, nesnelere ve birbirine binmez; şalter yatay bir parçada', () => {
      const nes = nesneKareleri(a.nesne).map(anahtar);
      const yol = a.yol.map(anahtar);
      expect(new Set([...nes, ...yol]).size).toBe(nes.length + yol.length);
      for (const k of [...a.yol, ...nesneKareleri(a.nesne)]) { expect(k.i).toBeGreaterThanOrEqual(0); expect(k.i).toBeLessThan(SUTUN); expect(k.j).toBeGreaterThanOrEqual(0); expect(k.j).toBeLessThan(SATIR); }
      // Kino'nun sözü 'Ampul yandı! Pervane dönüyor!': her ışık aşamasında ampul ve pervane var.
      if (a.tur === 'isik') { expect(a.nesne.ampul).toBeTruthy(); expect(a.nesne.pervane).toBeTruthy(); }
      if (a.tur === 'isik') { expect(a.salter).toBeTruthy(); const s = a.yol.find((x) => x.i === a.salter!.i && x.j === a.salter!.j)!; expect(s.tur).toBe('duz'); expect(s.aci).toBe(0); }
    });
    for (const yas of YASLAR) it(ad + ' · ' + yas + ': doğru doldurulunca hedefe ulaşır; boşluklar 1–3 ve yaşla artar; her tepsi parçası gerekli', () => {
      const z = asamaDuzeni(a, yas);
      expect(z.bosluk.length).toBeGreaterThanOrEqual(1);
      expect(z.bosluk.length).toBeLessThanOrEqual(3);
      expect(tepsi(z).length).toBe(z.bosluk.length);
      const tam = dogruYerlesim(z);
      const r = akis(z, panodakiler(z, tam));
      expect(r.ulasti, 'tam').toBe(true);
      expect(r.yol.length).toBe(a.yol.length);
      // Her tepsi parçası gerekli: biri yokken akış ulaşmaz.
      for (const b of z.bosluk) {
        const eksik = new Map(tam); eksik.delete(anahtar(b));
        expect(akis(z, panodakiler(z, eksik)).ulasti, anahtar(b) + ' yokken').toBe(false);
      }
      // Tepsideki parçalarla çözülebilir: tepsi türleri boşluk türleriyle aynı, her dirsek dört açıdan birinde doğru.
      expect(tepsi(z).map((x) => x.tur).sort()).toEqual(z.bosluk.map((x) => x.tur).sort());
      // Tepside 0°'de bırakılan parçalar yalnız çevrilmesi gerekmiyorsa hemen çalışır (çevirmeli boşluk varsa çalışmaz).
      const sifir = new Map<string, Parca>(z.bosluk.map((x) => [anahtar(x), { tur: x.tur, aci: 0 }]));
      expect(akis(z, panodakiler(z, sifir)).ulasti).toBe(z.bosluk.every((x) => x.aci === 0));
    });
    it(ad + ': yaşla zorlaşır (4 yaş en az 2-3 yaş kadar, 5+ en az 4 yaş kadar boşluk)', () => {
      const s = YASLAR.map((y) => asamaDuzeni(a, y).bosluk.length);
      expect(s[1]).toBeGreaterThanOrEqual(s[0]);
      expect(s[2]).toBeGreaterThanOrEqual(s[1]);
    });
  }
  it('karışık devre: ışık aşamasında su aşamasının deposu ve boruları panoda kalır, ışık aşamasının nesneleri ve yolu onlara binmez', () => {
    const dv = DEVRELER.find((d) => d.asamalar.length === 2)!;
    const [su, isik] = dv.asamalar;
    expect(isik.nesne.cark).toEqual(su.nesne.cark);
    const suKareleri = new Set([...nesneKareleri({ depo: su.nesne.depo }), ...su.yol].map(anahtar));
    for (const k of [...nesneKareleri({ ...isik.nesne, cark: undefined }), ...isik.yol]) expect(suKareleri.has(anahtar(k)), anahtar(k)).toBe(false);
  });
  it('2–3 yaşta ilk devrelerde çevirmesiz bir boşluk (dirsek çevirmek yok)', () => {
    for (const d of DEVRELER.slice(0, 4)) for (const a of d.asamalar) expect(asamaDuzeni(a, 'minik').bosluk.every((b) => b.aci === 0), d.id).toBe(true);
  });
});

describe('Mucit Panosu · günlük açılış ve kayıt', () => {
  it('ilk gün iki devre (bugünkü su ve ışık); ertesi gün iki yenisi; on iki gün sonra hepsi', () => {
    let k = panoKaydiTemiz(null);
    expect(acikSayisi(k, '2026-11-26')).toBe(2);
    expect(oturumDevreleri(k, '2026-11-26').map((d) => d.id)).toEqual(['su-kisa', 'isik-kisa']);
    k = devreBitti(devreBitti(gunuIsle(k, '2026-11-26'), 'su-kisa'), 'isik-kisa');
    // Aynı gün yeniden: yeni devre yok, bitenler yeniden oynanır.
    expect(oturumDevreleri(k, '2026-11-26').map((d) => d.id)).toEqual(['su-kisa', 'isik-kisa']);
    expect(oturumDevreleri(k, '2026-11-27').map((d) => d.id)).toEqual(['su-duz', 'isik-yakin']);
    for (let g = 27; g <= 31; g++) k = gunuIsle(k, '2026-11-' + g);
    expect(acikSayisi(k, '2026-12-01')).toBe(12);
  });
  it('yarım kalan devre ertesi gün ilk sırada; bozuk kayıt temizlenir; defter sayfaları biten devreleri gösterir', () => {
    let k = devreBitti(gunuIsle(panoKaydiTemiz(null), '2026-11-26'), 'su-kisa');
    expect(oturumDevreleri(k, '2026-11-27').map((d) => d.id)).toEqual(['isik-kisa', 'su-duz']);
    expect(panoKaydiTemiz({ biten: ['su-kisa', 'yok', 3], gunler: ['x', '2026-11-26'] })).toEqual({ biten: ['su-kisa'], gunler: ['2026-11-26'] });
    k = devreBitti(k, 'dinamo');
    const s = panoSayfaGirdileri(k);
    expect(s).toHaveLength(DEVRELER.length);
    expect(s.filter((x) => x.dolu).map((x) => x.id)).toEqual(['pano-su-kisa', 'pano-dinamo']);
    expect(s.find((x) => x.id === 'pano-dinamo')!.tur).toBe('karisik');
  });
});
