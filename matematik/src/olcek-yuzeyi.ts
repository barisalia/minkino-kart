/** Dikdörtgen ölçü kabının kesitinde, eğim boyunca yatay kalan su yüzeyi.
 * s bir kap genişliği boyunca yüzeyin yükselişidir (kap yüksekliği cinsinden).
 * Düşük kenar solda; sol üst dudaktan taşmadan sığan alan. */
export function tasmaSiniri(s: number) {
  return s <= 1 ? 1 - s / 2 : 1 / (2 * s);
}

export function siviKesiti(doluluk: number, egim: number) {
  if (doluluk <= 0) return 'inset(100% 0 0)';
  if (egim === 0) return 'inset(' + (1 - doluluk) * 100 + '% 0 0)';
  const koseler = [[0, 0], [1, 0], [1, 1], [0, 1]];
  // y = h + egim*x doğrusunun altında istenen alanı bırak.
  // Birim karenin iki ucundan taşan üçgenleri katlamak integrali verir.
  const kare = (a: number) => Math.max(0, a) ** 2;
  let alt = -egim, ust = 1;
  for (let i = 0; i < 18; i++) {
    const h = (alt + ust) / 2;
    const kalan = (kare(1-h) - kare(1-h-egim) - kare(-h) + kare(-h-egim)) / (2 * egim);
    if (kalan > doluluk) alt = h;
    else ust = h;
  }
  const h = (alt + ust) / 2;
  const noktalar: string[] = [];
  const ekle = (x: number, y: number) => noktalar.push((100*x).toFixed(3)+'% '+(100*y).toFixed(3)+'%');
  for (let i = 0; i < koseler.length; i++) {
    const [x, y] = koseler[i], [xx, yy] = koseler[(i+1)%4];
    const a = y - h - egim*x, b = yy - h - egim*xx;
    if (a >= 0) ekle(x, y);
    if ((a >= 0) !== (b >= 0)) {
      const t = a / (a-b);
      ekle(x+t*(xx-x), y+t*(yy-y));
    }
  }
  return 'polygon('+noktalar.join(',')+')';
}
