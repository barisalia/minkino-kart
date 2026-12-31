// Deneyler · Laboratuvar'ın ilk dakikaları (yönetici 26 Kasım: "Deneyler'in ilk 5 dakikası"; Doktor'un Klinik ölçümüyle aynı
// ölçüt). İlk açılışta çocuk dört istasyon arasında yönsüz kalmasın: tek istasyon önerilir (Top Parkuru 1: en kısa sürede ilk
// "vay", zincir zile gider), Kino 1 sn içinde yön veren sözü söyler, Kino'dan istasyona yıldız izi akar. Ertesi gün yeni bir şey:
// henüz açılmamış istasyon önerilir ("Bugün volkanı köpürtelim mi?"); hepsi açıldıysa en uzun zamandır açılmayan.
// DOM'suz; birim testi tests/unit/deney-lab-ilk.test.ts. Görünüm lab/main.ts'te.
import type { IstasyonId } from './hazir';

export const LAB_KAYIT_ANAHTARI = 'minkino-deney-lab-v1';
export type LabKaydi = {
  /** Laboratuvar'ın açıldığı günler (YYYY-MM-DD, son 14). */
  gunler: string[];
  /** İstasyonların en son açıldığı gün. */
  acilan: Partial<Record<IstasyonId, string>>;
};
export const bosKayit = (): LabKaydi => ({ gunler: [], acilan: {} });
const ISTASYON_SIRASI: readonly IstasyonId[] = ['parkur', 'volkan', 'pano', 'ceren'];

export function kayitTemiz(x: unknown): LabKaydi {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<LabKaydi>;
  const gun = (g: unknown): g is string => typeof g === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(g);
  const acilan: LabKaydi['acilan'] = {};
  for (const id of ISTASYON_SIRASI) if (gun(o.acilan?.[id])) acilan[id] = o.acilan![id];
  return { gunler: Array.isArray(o.gunler) ? o.gunler.filter(gun).slice(-14) : [], acilan };
}
export const gunAnahtari = (t = new Date()) => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');

export type LabSozu = 'k-lab-ceren-batar-yuzer' | 'k-lab-ceren-buz' | 'k-lab-ceren-renkler' | 'k-lab-ceren-miknatis' | 'k-lab-ceren-golge' | 'k-lab-ceren-tohum' | 'k-lab-ceren-rampa' | 'k-lab-ceren-muzik' | 'k-lab-ilk' | 'k-lab-yeni-parkur' | 'k-lab-yeni-volkan' | 'k-lab-yeni-pano' | 'k-lab-yeni-ceren' | 'k-lab-sirada-volkan' | 'k-lab-sirada-pano' | 'k-lab-sirada-ceren';
export type Oneri = { istasyon: IstasyonId; soz: LabSozu; tur: 'ilk' | 'yeni-gun' | 'donus' };

/**
 * Bugünün önerisi. Aynı gün dönüşte (yönetici 26 Kasım, ilk 15 dakika): çocuk bugün bir istasyon açtıysa Kino sıradaki hiç
 * açılmamış istasyonu söyler ("Şimdi volkanı köpürtelim!"); hepsi açılmışsa bugün açılmamış en eskiyi; bugün hepsi açıldıysa susar.
 * - İlk açılış (hiç gün yok ve hiçbir istasyon oynanmamış): Top Parkuru.
 * - Yeni gün: sıradaki hiç açılmamış açık istasyon (parkur, volkan, pano, ceren); hepsi açıldıysa en uzun zamandır açılmayan.
 * `oynandi`: kayıttan önce oynanmış istasyonlar (eski sürümden gelen çocuğun parkur ilerlemesi gibi) açılmış sayılır.
 */
export function bugununOnerisi(k: LabKaydi, bugun: string, acik: Record<IstasyonId, boolean>, oynandi: Partial<Record<IstasyonId, boolean>> = {}): Oneri | null {
  const acilmis = (id: IstasyonId) => !!k.acilan[id] || !!oynandi[id];
  const aday = ISTASYON_SIRASI.filter((id) => acik[id]);
  if (!aday.length) return null;
  if (k.gunler.includes(bugun)) {
    if (!aday.some((id) => k.acilan[id] === bugun)) return null;
    const siradaki = aday.find((id) => !acilmis(id) && id !== 'parkur');
    if (siradaki) return { istasyon: siradaki, soz: ('k-lab-sirada-' + siradaki) as LabSozu, tur: 'donus' };
    // Hepsi açılmışsa (3. gün ve sonrası; üç günlük ölçüm: dönüşte Kino susuyordu): bugün açılmamış, en uzun zamandır açılmayan
    // istasyon, kendi "bugün" sözüyle (Volkan'da yeni renk, Pano'da yeni devre, parkurda yeni tur var).
    const bugunAcilmamis = aday.filter((id) => k.acilan[id] !== bugun).sort((a, b) => (k.acilan[a] ?? '').localeCompare(k.acilan[b] ?? ''));
    return bugunAcilmamis.length ? { istasyon: bugunAcilmamis[0], soz: sozu(bugunAcilmamis[0]), tur: 'donus' } : null;
  }
  if (!k.gunler.length && !aday.some(acilmis)) return { istasyon: acik.parkur ? 'parkur' : aday[0], soz: acik.parkur ? 'k-lab-ilk' : sozu(aday[0]), tur: 'ilk' };
  const yeni = aday.find((id) => !acilmis(id));
  if (yeni) return { istasyon: yeni, soz: sozu(yeni), tur: 'yeni-gun' };
  const eski = [...aday].sort((a, b) => (k.acilan[a] ?? '').localeCompare(k.acilan[b] ?? ''))[0];
  return { istasyon: eski, soz: sozu(eski), tur: 'yeni-gun' };
}
const sozu = (id: IstasyonId): LabSozu => ('k-lab-yeni-' + id) as LabSozu;

/** Açılışta yazılacak kayıt (bugün eklenir). */
export const gunuIsle = (k: LabKaydi, bugun: string): LabKaydi => (k.gunler.includes(bugun) ? k : { ...k, gunler: [...k.gunler, bugun].slice(-14) });
/** İstasyon açılınca. */
export const acildi = (k: LabKaydi, id: IstasyonId, bugun: string): LabKaydi => ({ ...k, acilan: { ...k.acilan, [id]: bugun } });

/** İpucu zamanları (sn): Kino'nun sözü, yıldız izi, kararsız çocuğa iz yinelemesi, Ceren'in tek ipucu. */
export const ZAMAN = { soz: 0.4, iz: 1.1, yinele: 2.6, ceren: 7.5 } as const;
