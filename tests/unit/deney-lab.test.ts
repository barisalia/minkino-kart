// Deneyler · Kino'nun Laboratuvarı (deney/src/lab/hazir.ts): kapılar, istasyonlar, ilerleme rozeti ve giriş yönlendirmesi.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ISTASYONLAR, ISTASYON_ACIK, ISTASYON_ADRESI, LAB_CIZIMLERI, eksikLabCizimleri, istasyonCizimleri, labHazir } from '../../deney/src/lab/hazir';
import { istasyonYildizlari, rozetYildizi, yeniYildizlar } from '../../deney/src/lab/ilerleme';
import { cerenMasasiAcik } from '../../deney/src/ceren/hazir';
import { kilitliMi } from '../../src/engine/erisim';
import maceralar from '../../deney/src/maceralar/bolumler.json';

describe('Laboratuvar · kapılar', () => {
  it('dört istasyon, seçenek A düzeninde (sol üst parkur, sağ üst volkan, sol alt pano, sağ alt Ceren)', () => {
    expect(ISTASYONLAR.map((i) => i.id)).toEqual(['parkur', 'volkan', 'pano', 'ceren']);
    const ist = Object.fromEntries(ISTASYONLAR.map((i) => [i.id, i.kutu]));
    expect(ist.parkur.x).toBeLessThan(ist.volkan.x);
    expect(ist.parkur.y).toBeLessThan(ist.pano.y);
    expect(ist.volkan.y).toBeLessThan(ist.ceren.y);
    expect(new Set(ISTASYONLAR.map((i) => i.rozet))).toEqual(new Set([0, 1, 2, 3]));
  });
  it('çizimler gelmeden laboratuvar kapalı (Deneyler bugünkü gibi Top Parkuru\'nu açar); hepsi gelince açık', () => {
    expect(labHazir(() => false)).toBe(false);
    expect(eksikLabCizimleri(() => false)).toEqual(LAB_CIZIMLERI);
    expect(labHazir()).toBe(true);
    const eksik = LAB_CIZIMLERI[3];
    expect(labHazir((a) => a !== eksik)).toBe(false);
  });
  it('her istasyonun kaidesi ve cihazı zorunlu', () => {
    for (const i of ISTASYONLAR) for (const ad of istasyonCizimleri(i.id)) expect(LAB_CIZIMLERI).toContain(ad);
    expect(LAB_CIZIMLERI).toContain('lab-fon');
  });
  it('oyunu hazır olan istasyon açık: Top Parkuru, Mucit Panosu ve Köpük Volkanı (çizimleri tam); Ceren masası çizimleri gelince', () => {
    expect(ISTASYON_ACIK).toEqual({ parkur: true, pano: true, volkan: true, ceren: cerenMasasiAcik() });
    expect(ISTASYON_ADRESI.parkur).toBe('./?ekran=parkur');
  });
  it('rozet ilk biten işte 1, yarıda 2, hepsinde 3 yıldız', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((n) => rozetYildizi(n, 6))).toEqual([0, 1, 1, 2, 2, 2, 3]);
    expect(rozetYildizi(1, 12)).toBe(1);
  });
  it('dört rozet de kendi istasyonunun kaydından dolar; bozuk kayıt sıfır sayılır', () => {
    const kayit: Record<string, string> = {
      'minkino-parkur-v1': JSON.stringify({ yildiz: [1, 2, 3] }),
      'minkino-deney-pano-v1': JSON.stringify({ biten: [], gunler: [] }),
      'minkino-volkan-renk-v1': JSON.stringify({ oyun: 2, renkler: ['mor', 'yesil'] }),
      'minkino-volkan-v1': JSON.stringify(['mor', 'turuncu', 'kirmizi', 'yok-boyle-renk']),
      'minkino-ceren-masa-v1': JSON.stringify({ 'batar-yuzer': 3, buz: 0 }),
    };
    expect(istasyonYildizlari((k) => kayit[k] ?? null)).toEqual({ parkur: 2, pano: 0, volkan: 2, ceren: 1 });
    expect(istasyonYildizlari(() => '{bozuk')).toEqual({ parkur: 0, pano: 0, volkan: 0, ceren: 0 });
  });
  it('artan rozet bir kez parlar', () => {
    const simdi = { parkur: 2, pano: 0, volkan: 1, ceren: 1 } as const;
    expect(yeniYildizlar(simdi, null)).toEqual(['parkur', 'volkan', 'ceren']);
    expect(yeniYildizlar(simdi, { parkur: 2, volkan: 1 })).toEqual(['ceren']);
    expect(yeniYildizlar(simdi, simdi)).toEqual([]);
  });
});

describe('Laboratuvar · giriş', () => {
  const giris = readFileSync('deney/src/giris.ts', 'utf8');
  it('Deneyler ve her maceranın ilk deneyi ücretsiz, sonraki deneyler ve eski istasyonlar Premium', () => {
    const ucretsiz = { etkin: true, premium: false };
    expect(kilitliMi('deney', ucretsiz)).toBe(false);
    for (const b of maceralar) {
      expect(b.deneyler.map(d => kilitliMi('deney/' + d.id, ucretsiz))).toEqual([false, true, true, true]);
    }
    for (const istasyon of ['lab', ...ISTASYONLAR.map(i => i.id)]) {
      expect(kilitliMi('deney/' + istasyon, ucretsiz)).toBe(true);
    }
  });
  it('laboratuvar çizimleri hazırsa ya da test kipinde açılır, parkur adresleri doğrudan parkura gider', () => {
    expect(giris).toContain("const parkurAdresi = p.get('ekran') === 'parkur' || p.get('ekran') === 'serbest' || p.has('bolum') || p.has('harita');");
    expect(giris).toContain("const lab = !parkurAdresi && (labHazir() || (p.has('test') && p.has('lab')));");
  });
  it('parkurun ev düğmesi laboratuvar varsa oraya, yoksa ana menüye döner', () => {
    const parkur = readFileSync('deney/src/parkur/main.ts', 'utf8');
    expect(parkur).toContain('else if (labHazir()) labaDon(); else anaMenuyeDon();');
  });
});
