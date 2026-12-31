/**
 * Paket Doktor-Y2 · bağlama: denetimden geçmiş kaynak çizimleri (ekip/doktor/y2/kaynak/<ad>.png) webp olarak
 * assets/doktor/dis/ içine yazar. Yalnız `y2-onay.ts` → ONAYLI içindeki adlar bağlanır; ölçü tutmayan bağlanmaz, bildirilir.
 *
 *   npx vite-node doktor/araclar/y2-bagla.ts            # onaylıların hepsi
 *   npx vite-node doktor/araclar/y2-bagla.ts -- durum   # yalnız durum (hiçbir şey yazmaz)
 *
 * 99 karenin hepsi bağlanınca vaka bekleme odasında kendiliğinden açılır (vaka-dis/sahne.ts → eksikCizimler).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { kenarRenginiYay, type Resim } from './gorsel-mantik';
import { DENETIM_ANI, GERI, KAYDIR, ONAYLI, ORTU } from './y2-onay';
import { DISLER_DOSYALAR, OPAK as PAKET_OPAK, TUVAL as PAKET_TUVAL } from '../src/vaka-dis/veri';

/** paketin dışında, isteğe bağlı ek çizimler: iPad'in uzun fonu (vaka-kit/yerlesim.ts; yoksa oyun asıl fonla sürer) */
const EKLER: Readonly<Record<string, readonly [number, number]>> = { 'agiz-fon-uzun': [2048, 1536] };
const TUVAL: Readonly<Record<string, readonly [number, number]>> = { ...PAKET_TUVAL, ...EKLER };
const OPAK: readonly string[] = [...PAKET_OPAK, 'agiz-fon-uzun'];

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const KAYNAK = path.join(KOK, 'ekip/doktor/y2/kaynak'), HEDEF = path.join(KOK, 'assets/doktor/dis');
const YALNIZ_DURUM = process.argv.includes('durum');
const gelen = new Set(fs.existsSync(KAYNAK) ? fs.readdirSync(KAYNAK).filter(f => f.endsWith('.png')).map(f => f.slice(0, -4)) : []);
const bagli = (ad: string) => fs.existsSync(path.join(HEDEF, ad + '.webp'));
for (const ad of ONAYLI) if (!DISLER_DOSYALAR.includes(ad) && !(ad in EKLER)) throw new Error('onay kaydında pakette olmayan ad: ' + ad);
for (const ad of ONAYLI) if (ad in GERI) throw new Error('aynı kare hem onaylı hem geri: ' + ad);
for (const ad of DISLER_DOSYALAR) if (!TUVAL[ad]) throw new Error('tuval ölçüsü yok: ' + ad);

let yazilan = 0;
const sorun: string[] = [];
if (!YALNIZ_DURUM) for (const ad of ONAYLI) {
  const kaynak = path.join(KAYNAK, ad + '.png'), hedef = path.join(HEDEF, ad + '.webp');
  if (!fs.existsSync(kaynak)) { sorun.push(`${ad}: onaylı ama kaynağı yok`); continue; }
  if (fs.statSync(kaynak).mtimeMs > Date.parse(DENETIM_ANI)) { sorun.push(`${ad}: denetimden sonra yeniden teslim edildi; önce %100 boyda bak, sonra DENETIM_ANI'nı ilerlet`); continue; }
  if (fs.existsSync(hedef) && fs.statSync(hedef).mtimeMs >= fs.statSync(kaynak).mtimeMs) continue;      // zaten bağlı ve güncel
  const okunan = await sharp(kaynak).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { info } = okunan;
  let data = okunan.data;
  const k = KAYDIR[ad];
  if (k) { // saydam tuval içinde kaydır (dışarı taşan kısım kesilir, açılan yer saydam)
    const [dx, dy] = k, yeni = Buffer.alloc(data.length);
    for (let y = 0; y < info.height; y++) { const ky = y - dy; if (ky < 0 || ky >= info.height) continue;
      for (let x = 0; x < info.width; x++) { const kx = x - dx; if (kx < 0 || kx >= info.width) continue; data.copy(yeni, (y * info.width + x) * 4, (ky * info.width + kx) * 4, (ky * info.width + kx) * 4 + 4); } }
    data = yeni;
  }
  const [g, y] = TUVAL[ad];
  if (info.width !== g || info.height !== y) { sorun.push(`${ad}: ${info.width} × ${info.height}, beklenen ${g} × ${y}`); continue; }
  for (const [sx, sy, sg, sy2, renk] of ORTU[ad] ?? []) for (let j = sy; j < sy + sy2; j++) for (let i = sx; i < sx + sg; i++) { const o = (j * info.width + i) * 4; data[o] = renk[0]; data[o + 1] = renk[1]; data[o + 2] = renk[2]; data[o + 3] = 255; }
  const r: Resim = { g, y, d: new Uint8Array(data.buffer, data.byteOffset, data.length) };
  const ham = () => sharp(Buffer.from(r.d.buffer, r.d.byteOffset, r.d.length), { raw: { width: g, height: y, channels: 4 } });
  if (OPAK.includes(ad)) await ham().removeAlpha().webp({ quality: 92, effort: 6 }).toFile(hedef);
  else { kenarRenginiYay(r); await ham().webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(hedef); }
  yazilan++;
}
const durum = (ad: string) => (bagli(ad) ? 'bağlı' : ad in GERI ? 'geri' : gelen.has(ad) ? (ONAYLI.includes(ad) ? 'onaylı' : 'denetlenmedi') : 'gelmedi');
const say = (d: string) => DISLER_DOSYALAR.filter(ad => durum(ad) === d);
console.log(`Paket Doktor-Y2 · ${DISLER_DOSYALAR.length} kare: bağlı ${say('bağlı').length}, geri yazılan ${say('geri').length}, denetlenmemiş ${say('denetlenmedi').length}, gelmeyen ${say('gelmedi').length}` + (yazilan ? ` · bu koşuda yazılan ${yazilan}` : ''));
if (say('denetlenmedi').length) console.log('denetlenecek:', say('denetlenmedi').join(', '));
for (const s of sorun) console.log('  !', s);
