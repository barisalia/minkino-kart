import type { Nokta } from '../vaka/veri';

/** Eşikler ekran pikselinde. Geri dönmüş uzun bir sürükleme, dokunma sayılmaz. */
export function kisaDokunus(ms: number, enUzak: number): boolean {
  return ms <= 450 && enUzak <= 14;
}

/** Yardım alanı 2048'lik sahnede gerçek iş noktalarının çevresidir.
 * Tepsiden ilk hedefe giden boş yol ve ayrı hedeflerin arası dahil değil. */
export function hedefeYakin(uc: Nokta, yol: readonly Nokta[]): boolean {
  return yol.some(p => Math.hypot(p.x - uc.x, p.y - uc.y) <= 200);
}
