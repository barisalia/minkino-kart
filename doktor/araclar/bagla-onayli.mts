/**
 * Minik Doktor · onaylı bağlama (Harf): Y5–Y11 vaka parçaları ve Doktor-Uzatma çizimleri YALNIZ %100 boyda denetlenip onaylanınca
 * oyuna girer. Kusurlu kare bekletme listesinde kalır; onaydan sonra yeniden teslim edilen kare (kaynağı denetim anından yeni)
 * kendiliğinden bekletilir, yeniden bakılmadan bağlanmaz.
 *
 *   npx tsx doktor/araclar/bagla-onayli.mts <paket> [--denetle]
 *   paket: y5 … y11 (vaka parçaları; bağlamayı doktor/araclar-vaka/bagla.mts yapar, yalnız onaylı adlarla)
 *          uzatma-y2, uzatma-y5 … uzatma-y10 (doktor/araclar/uzatma-liste.ts; kaynak ekip/doktor/<yN>/uzatma/)
 *
 * Onay dosyası: doktor/araclar/onay/<paket>.json
 *   { "denetim": "2026-11-25T18:00:00+03:00", "onayli": ["ad", …], "bekle": { "ad": "neden (Astra'ya yazıldı)" } }
 * Kaynakta olup onay dosyasında adı geçmeyen kare "denetlenmedi" diye yazılır ve bağlanmaz.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { UZATMA } from './uzatma-liste';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [paket, ...kalan] = process.argv.slice(2).filter(a => a !== '--');
const DENETLE = kalan.includes('--denetle');
const VAKA = ['y5', 'y6', 'y7', 'y8', 'y9', 'y10', 'y11'];
const uzatma = paket?.startsWith('uzatma-') ? UZATMA[paket.slice(7)] : undefined;
if (!paket || (!VAKA.includes(paket) && !uzatma)) {
  console.log('Kullanım: npx tsx doktor/araclar/bagla-onayli.mts <y5…y11|uzatma-y2|uzatma-y5…uzatma-y10> [--denetle]'); process.exit(2);
}
type Onay = { denetim: string; onayli: string[]; bekle: Record<string, string> };
const onayYolu = path.join(KOK, 'doktor/araclar/onay', paket + '.json');
const onay: Onay = fs.existsSync(onayYolu) ? JSON.parse(fs.readFileSync(onayYolu, 'utf8')) : { denetim: '', onayli: [], bekle: {} };
const denetimAni = onay.denetim ? Date.parse(onay.denetim) : 0;
const kaynakKlasoru = uzatma ? uzatma.kaynak : `ekip/doktor/${paket}/kaynak/`;
const kaynaktakiler = fs.existsSync(path.join(KOK, kaynakKlasoru)) ? fs.readdirSync(path.join(KOK, kaynakKlasoru)).filter(f => f.endsWith('.png')).map(f => f.slice(0, -4)) : [];

const bagla: string[] = [], bekleyen: string[] = [];
for (const ad of kaynaktakiler) {
  const mt = fs.statSync(path.join(KOK, kaynakKlasoru, ad + '.png')).mtimeMs;
  if (onay.bekle[ad]) bekleyen.push(`${ad}: ${onay.bekle[ad]}`);
  else if (!onay.onayli.includes(ad)) bekleyen.push(`${ad}: denetlenmedi (%100 boyda bak, onay dosyasına yaz)`);
  else if (denetimAni && mt > denetimAni + 60_000) bekleyen.push(`${ad}: denetimden sonra yeniden teslim edildi, yeniden bak`);
  else bagla.push(ad);
}
console.log(`${paket}: kaynakta ${kaynaktakiler.length}, onaylı ve bağlanacak ${bagla.length}, bekleyen ${bekleyen.length}`);
for (const b of bekleyen) console.log('  bekliyor ·', b);
if (!bagla.length) process.exit(0);

if (!uzatma) {
  // vaka parçaları: teknik denetim ve yazma bagla.mts'te (yalnız onaylı adlar verilir)
  const r = spawnSync('npx', ['tsx', 'doktor/araclar-vaka/bagla.mts', paket, ...(DENETLE ? ['--denetle'] : []), ...bagla], { cwd: KOK, stdio: 'inherit', shell: true });
  process.exit(r.status ?? 1);
}

// uzatma: aynı teknik denetim (tuval oranı, saydam köşe, boş, kenara değen) ve webp
const HEDEF = path.join(KOK, 'assets/doktor', uzatma.klasor);
if (!DENETLE) fs.mkdirSync(HEDEF, { recursive: true });
const sorun: string[] = []; let yazilan = 0;
for (const ad of bagla) {
  const t = uzatma.tuval[ad];
  if (!t) { sorun.push(`${ad}: brief listesinde yok (ad yanlış mı?), bağlanmadı`); continue; }
  const f = path.join(KOK, kaynakKlasoru, ad + '.png');
  const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const a = (x: number, y: number) => data[(y * info.width + x) * 4 + 3];
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (a(x, y) > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { sorun.push(`${ad}: boş`); continue; }
  if (Math.abs((info.width / info.height) / (t[0] / t[1]) - 1) > 0.02) { sorun.push(`${ad}: tuval ${info.width}×${info.height}, brief ${t[0]}×${t[1]} (oran tutmuyor: bağlanmadı)`); continue; }
  if (![a(0, 0), a(info.width - 1, 0), a(0, info.height - 1), a(info.width - 1, info.height - 1)].every(v => v < 10)) sorun.push(`${ad}: köşeler saydam değil`);
  if (t[0] < 2048) { const k = [x0 <= 1 && 'sol', y0 <= 1 && 'üst', x1 >= info.width - 2 && 'sağ', y1 >= info.height - 2 && 'alt'].filter(Boolean); if (k.length) sorun.push(`${ad}: tuvalin ${k.join(', ')} kenarına değiyor`); }
  if (!DENETLE) {
    let s = sharp(f); if (info.width !== t[0] || info.height !== t[1]) s = s.resize(t[0], t[1], { fit: 'fill' });
    await s.ensureAlpha().webp({ quality: 90, alphaQuality: 100, effort: 5 }).toFile(path.join(HEDEF, ad + '.webp')); yazilan++;
  }
}
console.log(`${DENETLE ? 'denetlendi' : `${yazilan} webp yazıldı → assets/doktor/${uzatma.klasor}/`}; sorun ${sorun.length}`);
for (const s of sorun) console.log('  ', s);
