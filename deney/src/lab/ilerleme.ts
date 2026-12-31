// Deneyler · Laboratuvar rozetlerinin ilerlemesi (14 Aralık). Önceden yalnız Top Parkuru sayılıyordu; Pano, Volkan ve
// Ceren'in masası ne kadar oynanırsa oynansın gri kalıyordu. Her istasyonun kendi kaydı yalnız okunur. DOM'suz.
import { DEVRELER, PANO_ANAHTARI, panoKaydiTemiz } from '../pano/devreler';
import { BOYA, VOLKAN_RENK_ANAHTARI, volkanKaydiTemiz } from '../volkan/karisim';
import { DENEY_SIRASI } from '../ceren/kurallar';
import type { IstasyonId } from './hazir';

export type Yildiz = 0 | 1 | 2 | 3;
/** İlk iş bitince 1, yarısı bitince 2, hepsi bitince 3 yıldız: çocuk ilk başarısını odaya döner dönmez görür. */
export function rozetYildizi(biten: number, toplam: number): Yildiz {
  if (biten <= 0 || toplam <= 0) return 0;
  return biten >= toplam ? 3 : biten * 2 >= toplam ? 2 : 1;
}
export const PARKUR_BOLUMU = 6;
const coz = (ham: string | null): unknown => { try { return JSON.parse(ham || 'null'); } catch { return null; } };

/** İstasyonların biten işleri; oku: kayıt okuyucu (localStorage.getItem). */
export function istasyonYildizlari(oku: (k: string) => string | null): Record<IstasyonId, Yildiz> {
  const parkur = coz(oku('minkino-parkur-v1')) as { yildiz?: unknown[] } | null;
  const eskiRenk = coz(oku('minkino-volkan-v1'));
  const renkler = new Set([...volkanKaydiTemiz(coz(oku(VOLKAN_RENK_ANAHTARI))).renkler, ...(Array.isArray(eskiRenk) ? eskiRenk.filter((r) => typeof r === 'string' && r in BOYA) : [])]);
  const masa = coz(oku('minkino-ceren-masa-v1')) as Record<string, unknown> | null;
  return {
    parkur: rozetYildizi(Array.isArray(parkur?.yildiz) ? new Set(parkur.yildiz).size : 0, PARKUR_BOLUMU),
    pano: rozetYildizi(panoKaydiTemiz(coz(oku(PANO_ANAHTARI))).biten.length, DEVRELER.length),
    volkan: rozetYildizi(renkler.size, Object.keys(BOYA).length),
    ceren: rozetYildizi(DENEY_SIRASI.filter((id) => Number(masa?.[id]) > 0).length, DENEY_SIRASI.length),
  };
}
/** Çocuğun rozetlerde en son gördüğü yıldızlar: artan rozet bir kez parlayarak dolar. */
export const ROZET_ANAHTARI = 'minkino-deney-lab-rozet-v1';
export function yeniYildizlar(simdi: Record<IstasyonId, Yildiz>, gorulen: unknown): IstasyonId[] {
  const g = (gorulen && typeof gorulen === 'object' ? gorulen : {}) as Partial<Record<IstasyonId, number>>;
  return (Object.keys(simdi) as IstasyonId[]).filter((id) => simdi[id] > (Number(g[id]) || 0));
}
