// Ceren'in Deney Masası: her çizimin görünen sınırı ve tabanı (alfa ile ölçülür) → deney/src/ceren/taban.json.
// Kod nesneleri bununla masaya oturtur: görünen alt kenar zemin çizgisine, temas gölgesi tabanın genişliğinde.
// Yeni çizim gelince çalıştır: node scripts/deney-taban.mjs  (birim testi eksik ya da eski kaydı yakalar).
import sharp from 'sharp';
import { readdirSync, writeFileSync } from 'node:fs';

// İsteğe bağlı: node scripts/deney-taban.mjs <klasör> <çıktı.json> (Türkçe sınıfı: assets/alfabe/oda alfabe/src/oda-taban.json).
const KLASOR = process.argv[2] ?? 'assets/deney/ceren';
const CIKTI = process.argv[3] ?? 'deney/src/ceren/taban.json';
const cikti = {};
for (const f of readdirSync(KLASOR).filter((f) => f.endsWith('.webp')).sort()) {
  const { data, info } = await sharp(KLASOR + '/' + f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, dolu = (x, y) => data[(y * W + x) * 4 + 3] > 40;
  let y0 = -1, y1 = -1, x0 = W, x1 = -1;
  for (let y = 0; y < H; y++) { let v = false; for (let x = 0; x < W; x++) if (dolu(x, y)) { v = true; if (x < x0) x0 = x; if (x > x1) x1 = x; } if (v) { if (y0 < 0) y0 = y; y1 = y; } }
  // Taban: en alttaki %6'lık şeritte dolu genişlik (temas gölgesi bu kadar geniş).
  let b0 = W, b1 = -1;
  for (let y = Math.max(0, Math.round(y1 - H * 0.06)); y <= y1; y++) for (let x = 0; x < W; x++) if (dolu(x, y)) { if (x < b0) b0 = x; if (x > b1) b1 = x; }
  const o = (v, n) => +(v / n).toFixed(3);
  // [W, H, görünen x0, x1, y0, y1, taban x0, x1] (kesirler)
  cikti[f.replace('.webp', '')] = [W, H, o(x0, W), o(x1 + 1, W), o(y0, H), o(y1 + 1, H), o(b0, W), o(b1 + 1, W)];
}
writeFileSync(CIKTI, JSON.stringify(cikti).replace(/\],/g, '],\n') + '\n');
console.log(Object.keys(cikti).length, 'çizim ölçüldü');
