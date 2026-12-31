/**
 * Müzik Odası · Prova 1 çizimlerini oyuna alır: ekip/muzik/astra/teslim/M2/**.png (2048 × 1152 tam tuval) →
 * assets/muzik-odasi/prova1/<hareket>.webp (kayıpsız; her hareketin kareleri boşluğu kırpılıp tek şeritte) ve
 * muzik-odasi/src/cizimler.json (karenin şeritteki yeri ve tuvaldeki konumu). Kaynak PNG'lere yazmaz.
 * Sonunda her kareyi şeritten geri kurup kaynağıyla piksel piksel karşılaştırır; bir piksel bile farklıysa hata verir.
 *   node scripts/muzik/prova1-cizimler.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const KAYNAK = path.join(KOK, 'ekip/muzik/astra/teslim/M2');
const HEDEF = path.join(KOK, 'assets/muzik-odasi/prova1');
const VERI = path.join(KOK, 'muzik-odasi/src/cizimler.json');
const EN = 2048, BOY = 1152, ARA = 2, SERIT_EN = 2048;
/**
 * Oyunda kullanılmayan kareler (çizim kusuru; ORTAK_NOTLAR 12 Aralık). Kaynakta durur, pakete girmez:
 * cal-sol-4: bilek çubuğun üstünde düz kesik, masanın altında ikinci bir el · ceren-yildiz 2–5: elindeki yıldız sarı, panodaki gökkuşağı.
 */
const KULLANILMAYAN = /^(kino-cal-sol-4-(on|arka)|ceren-yildiz-[2-5])$/;

const gruplar = new Map();
for (const klasor of fs.readdirSync(KAYNAK).sort())
  for (const dosya of fs.readdirSync(path.join(KAYNAK, klasor)).filter(f => f.endsWith('.png')).sort()) {
    const ad = dosya.slice(0, -4);
    if (KULLANILMAYAN.test(ad)) continue;
    const grup = ad.replace(/-(\d+)(-on|-arka)?$/, '$2');
    if (!gruplar.has(grup)) gruplar.set(grup, []);
    gruplar.get(grup).push({ ad, yol: path.join(KAYNAK, klasor, dosya) });
  }

const ham = yol => sharp(yol).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
function kutu(p) {
  let x0 = EN, y0 = BOY, x1 = -1, y1 = -1;
  for (let y = 0; y < BOY; y++) for (let x = 0; x < EN; x++) if (p[(y * EN + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x: x0, y: y0, en: x1 - x0 + 1, boy: y1 - y0 + 1 };
}

fs.rmSync(HEDEF, { recursive: true, force: true }); fs.mkdirSync(HEDEF, { recursive: true });
const kareler = {}; let toplam = 0, denetlenen = 0;
for (const [grup, liste] of [...gruplar].sort((a, b) => a[0].localeCompare(b[0]))) {
  const parcalar = [];
  for (const k of liste) {
    const { data, info } = await ham(k.yol);
    if (info.width !== EN || info.height !== BOY) throw new Error(`${k.ad}: ${info.width}×${info.height}`);
    parcalar.push({ ...k, data, ...kutu(data) });
  }
  let sx = 0, sy = 0, satir = 0, en = 0;
  for (const p of parcalar) {
    if (sx && sx + p.en > SERIT_EN) { sx = 0; sy += satir + ARA; satir = 0; }
    p.sx = sx; p.sy = sy; sx += p.en + ARA; satir = Math.max(satir, p.boy); en = Math.max(en, p.sx + p.en);
  }
  const boy = sy + satir, serit = Buffer.alloc(en * boy * 4);
  for (const p of parcalar) for (let y = 0; y < p.boy; y++) p.data.copy(serit, ((p.sy + y) * en + p.sx) * 4, ((p.y + y) * EN + p.x) * 4, ((p.y + y) * EN + p.x + p.en) * 4);
  const cikti = path.join(HEDEF, grup + '.webp');
  await sharp(serit, { raw: { width: en, height: boy, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(cikti);
  toplam += fs.statSync(cikti).size;
  // denetim: görünen her piksel (alfa > 0) kaynaktakiyle aynı
  const { data: geri } = await ham(cikti);
  for (const p of parcalar) {
    for (let y = 0; y < p.boy; y++) for (let x = 0; x < p.en; x++) {
      const a = ((p.sy + y) * en + p.sx + x) * 4, b = ((p.y + y) * EN + p.x + x) * 4;
      if (geri[a + 3] !== p.data[b + 3] || (geri[a + 3] && (geri[a] !== p.data[b] || geri[a + 1] !== p.data[b + 1] || geri[a + 2] !== p.data[b + 2]))) throw new Error(`${p.ad}: piksel farkı ${x},${y}`);
    }
    denetlenen++;
    kareler[p.ad] = [grup, p.sx, p.sy, p.en, p.boy, p.x, p.y];
  }
}
fs.writeFileSync(VERI, '{\n  "aciklama": "scripts/muzik/prova1-cizimler.mjs yazar; elle değiştirme. kare: [şerit, şeritteki x, y, en, boy, 2048×1152 tuvaldeki x, y]",\n  "tuval": [2048, 1152],\n  "kareler": {\n' +
  Object.entries(kareler).map(([a, k]) => `    ${JSON.stringify(a)}: ${JSON.stringify(k)}`).join(',\n') + '\n  }\n}\n');
console.log(`${gruplar.size} şerit, ${denetlenen} kare, ${(toplam / 1024 / 1024).toFixed(2)} MB; görünen pikseller kaynakla birebir.`);
