// İlk kuş ve hapşırma çizimlerinin dosya adlarında sayı yok.
export const KUS = Array.from({ length: 10 }, (_, i) => i ? 'gl-kus-' + i : 'gl-kus-golgesi');
export const KABUK = Array.from({ length: 10 }, (_, i) => 'by-kabuk-' + i);

// İki deney aynı pozu görür. Burun merkezi 520 × 440 çizimin kendi koordinatlarında.
export const HAPSU = [
  [218, 187, 100], [216, 185, 100], [221, 192, 100], [219, 150, 100], [224, 157, 130],
  [214, 199,  83], [213, 213, 100], [225, 182, 100], [217, 183, 100], [221, 173, 240],
].map(([x, y, ms], i) => ({ poz: i ? 'hapsu-' + i : 'hapsu', x, y, ms }));
export const HAPSU_CIZIMLERI = HAPSU.map(k => 'kino-gozluk-' + k.poz);
