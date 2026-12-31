/** Sürüşün boyası hangi parçaya yazılır (saf karar, sıfır DOM). */
export interface SurusHali {
  /** Fırçanın ucundaki parça ve sürüşün şimdiye dek boyadığı. */
  alt?: number; kilit?: number;
  /** Parmak şimdi indi. */
  ilk: boolean;
  /** `alt` bu boyayı alır mı · boyası bitmiş mi · sıradaki tek iş o mu. */
  alir: boolean; dolu: boolean; oncelikli: boolean;
  /** Boş yer dururken de dolu yerlerin üstüne sürülür (iki yanını çocuğun seçtiği iş). */
  ustuste: boolean;
  /** Kilitli parçanın sürülmüş payı. */
  pay: number;
  /** Resimde boş yer ya da sıradaki tek iş var. */
  bosVar: boolean;
}
/**
 * Yeni basış eski sürüşü unutur: fırça hangi parçaya bastıysa orası boyanır. Taşma koruması yalnız süren sürüş içindir: kenardan taşan boya başladığı yerde
 * `kal`ır, öbür parçada ilerleyen (`dene`: kagit.ts yolu ölçer) oraya geçer. Boş yer dururken dolu parçaya ancak orada başlayan sürüş girer.
 */
export function surusYeri(s: SurusHali): 'kal' | 'dene' | 'gec' {
  if (s.alt === undefined || s.alt === s.kilit || !s.alir) return 'kal'; if (s.ilk) return 'gec';
  if (s.dolu && !s.oncelikli && (s.ustuste ? s.kilit !== undefined && s.pay >= 0.25 : s.kilit !== undefined || s.bosVar)) return 'kal';
  return s.kilit === undefined ? 'gec' : 'dene';
}
/** Tek dokunuşun boyası: parçanın üçte birine yakınını kaplar, üç ayrı yere basan çocuk parçayı doldurur. `uzakliklar`: boş noktaların dokunulan yere uzaklığı, `hepsi`: parçanın nokta sayısı, `yeter`: bitmesi için gereken pay. */
export function dokunusBoyu(uzakliklar: readonly number[], hepsi: number, yeter: number, enAz: number) { const l = [...uzakliklar].sort((a, b) => a - b); return l.length ? Math.max(enAz, l[Math.min(l.length, Math.ceil((hepsi * yeter) / 2.7)) - 1] + 1) : enAz; }
