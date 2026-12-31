/**
 * Parçanın içinde kalan, dışarıdan yürüyerek varılamayan noktalar (göz, ağız, burun). `es`: yarım resimde parçanın öbür
 * yarısı; ikisi tek parça sayılır, aradaki kesim kenar değildir. Yalnız parçanın bir nokta geniş kutusunda yürünür:
 * kutunun dışı zaten dışarıdır.
 */
export function delikler(no: Int16Array, W: number, H: number, p: number, es: number) {
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0, n = 0; y < H; y++) for (let x = 0; x < W; x++, n++) if (no[n] === p || no[n] === es) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  if (x1 < 0) return new Int32Array(0);
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(W - 1, x1 + 1); y1 = Math.min(H - 1, y1 + 1);
  const dis = new Uint8Array(W * H), yigin = new Int32Array((x1 - x0 + 1) * (y1 - y0 + 1)); let k = 0;
  const gir = (n: number) => { if (!dis[n] && no[n] !== p && no[n] !== es) { dis[n] = 1; yigin[k++] = n; } };
  for (let x = x0; x <= x1; x++) { gir(y0 * W + x); gir(y1 * W + x); } for (let y = y0; y <= y1; y++) { gir(y * W + x0); gir(y * W + x1); }
  while (k) { const n = yigin[--k], x = n % W, y = (n - x) / W; if (x > x0) gir(n - 1); if (x < x1) gir(n + 1); if (y > y0) gir(n - W); if (y < y1) gir(n + W); }
  const l: number[] = []; for (let y = y0; y <= y1; y++) for (let n = y * W + x0, s = y * W + x1; n <= s; n++) if (!dis[n] && no[n] !== p && no[n] !== es) l.push(n);
  return Int32Array.from(l);
}
