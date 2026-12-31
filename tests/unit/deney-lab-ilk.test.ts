import { describe, expect, it } from 'vitest';
import { acildi, bosKayit, bugununOnerisi, gunuIsle, kayitTemiz } from '../../deney/src/lab/ilk';

// Deneyler · Laboratuvar'ın ilk dakikaları (deney/src/lab/ilk.ts): tek öneri, yön veren söz, ertesi gün yeni istasyon.
const hepsi = { parkur: true, volkan: true, pano: true, ceren: true };

describe('Laboratuvar · ilk açılış ve günlük öneri', () => {
  it('ilk açılışta Top Parkuru önerilir, Kino "Hoş geldin" der', () => {
    expect(bugununOnerisi(bosKayit(), '2026-11-26', hepsi)).toEqual({ istasyon: 'parkur', soz: 'k-lab-ilk', tur: 'ilk' });
  });
  it('aynı gün ikinci gelişte: bugün hiçbir istasyon açılmadıysa öneri yok', () => {
    const k = gunuIsle(bosKayit(), '2026-11-26');
    expect(bugununOnerisi(k, '2026-11-26', hepsi)).toBeNull();
  });
  it('aynı gün dönüşte (parkur bugün açıldı): Kino sıradaki açılmamış istasyonu söyler; hepsi açıldıysa susar', () => {
    let k = acildi(gunuIsle(bosKayit(), '2026-11-26'), 'parkur', '2026-11-26');
    expect(bugununOnerisi(k, '2026-11-26', hepsi)).toEqual({ istasyon: 'volkan', soz: 'k-lab-sirada-volkan', tur: 'donus' });
    k = acildi(k, 'volkan', '2026-11-26');
    expect(bugununOnerisi(k, '2026-11-26', hepsi)).toEqual({ istasyon: 'pano', soz: 'k-lab-sirada-pano', tur: 'donus' });
    k = acildi(acildi(k, 'pano', '2026-11-26'), 'ceren', '2026-11-26');
    expect(bugununOnerisi(k, '2026-11-26', hepsi)).toBeNull();
    // 3. gün: hepsi önceden açılmış; parkur bugün açıldı. Dönüşte bugün açılmamış en eskisi (volkan, 26'da açıldı) kendi sözüyle.
    let u = gunuIsle(k, '2026-11-28');
    u = acildi(u, 'parkur', '2026-11-28');
    expect(bugununOnerisi(u, '2026-11-28', hepsi)).toEqual({ istasyon: 'volkan', soz: 'k-lab-yeni-volkan', tur: 'donus' });
  });
  it('ertesi gün henüz açılmamış istasyon önerilir: parkurdan sonra volkan, sonra pano, sonra Ceren masası', () => {
    let k = acildi(gunuIsle(bosKayit(), '2026-11-26'), 'parkur', '2026-11-26');
    expect(bugununOnerisi(k, '2026-11-27', hepsi)).toEqual({ istasyon: 'volkan', soz: 'k-lab-yeni-volkan', tur: 'yeni-gun' });
    k = acildi(gunuIsle(k, '2026-11-27'), 'volkan', '2026-11-27');
    expect(bugununOnerisi(k, '2026-11-28', hepsi)!.istasyon).toBe('pano');
    k = acildi(gunuIsle(k, '2026-11-28'), 'pano', '2026-11-28');
    expect(bugununOnerisi(k, '2026-11-29', hepsi)!.istasyon).toBe('ceren');
    k = acildi(gunuIsle(k, '2026-11-29'), 'ceren', '2026-11-29');
    // Hepsi açıldı: en uzun zamandır açılmayan (parkur, 26'sı).
    expect(bugununOnerisi(k, '2026-11-30', hepsi)).toEqual({ istasyon: 'parkur', soz: 'k-lab-yeni-parkur', tur: 'yeni-gun' });
  });
  it('kapalı istasyon önerilmez; eski sürümden parkur ilerlemesi olan çocuğa ilk açılışta volkan önerilir', () => {
    const k = acildi(gunuIsle(bosKayit(), '2026-11-26'), 'parkur', '2026-11-26');
    expect(bugununOnerisi(k, '2026-11-27', { ...hepsi, volkan: false })!.istasyon).toBe('pano');
    expect(bugununOnerisi(bosKayit(), '2026-11-26', hepsi, { parkur: true })).toEqual({ istasyon: 'volkan', soz: 'k-lab-yeni-volkan', tur: 'yeni-gun' });
  });
  it('bozuk kayıt temizlenir; gün listesi en çok 14', () => {
    expect(kayitTemiz({ gunler: ['x', '2026-11-26'], acilan: { parkur: 3, volkan: '2026-11-25' } })).toEqual({ gunler: ['2026-11-26'], acilan: { volkan: '2026-11-25' } });
    let k = bosKayit();
    for (let g = 1; g <= 20; g++) k = gunuIsle(k, '2026-12-' + String(g).padStart(2, '0'));
    expect(k.gunler).toHaveLength(14);
  });
});
