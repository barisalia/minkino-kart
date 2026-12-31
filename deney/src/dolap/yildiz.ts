/**
 * Top Parkuru bölüm sonu yıldızı (1.2 planı madde 4). Ölçüt Matematik/Deney oturumuyla kararlaştırılır (parkur onun);
 * öneri 3–4 yaş için bağışlayıcı:
 *   ★     bölüm bitti
 *   ★★    ilk denemede (top bir koşuda zile ulaştı) ya da az parçayla
 *   ★★★   ikisi birden ya da gizli zil
 */
export interface BolumSonucu {
  ilkDeneme: boolean;
  azParca: boolean;
  gizliZil: boolean;
}

export function bolumYildizi(s: BolumSonucu): 1 | 2 | 3 {
  if (s.gizliZil || (s.ilkDeneme && s.azParca)) return 3;
  if (s.ilkDeneme || s.azParca) return 2;
  return 1;
}
