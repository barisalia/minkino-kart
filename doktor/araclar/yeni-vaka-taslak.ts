/**
 * İkinci dalga vakaları (Y12 usume, Y13 sakiz) için GEÇİCİ çizimler: yalnız geliştirme sunucusunda (?taslak) akışı ve spec'i
 * denemek için. Uygulamaya ve gösterime girmez; çıktı output/doktor/<klasor>-taslak/ (git'te yok).
 *   npx vite-node doktor/araclar/yeni-vaka-taslak.ts -- usume
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const klasor = process.argv.slice(2).filter(a => a !== '--')[0];
if (!klasor) throw new Error('vaka klasörü: usume | sakiz');
const m = await import(`../src/vaka-${klasor}/veri.ts`) as Record<string, unknown>;
const dosyalar = m[Object.keys(m).find(k => k.endsWith('_DOSYALAR'))!] as string[];
const TUVAL = m.TUVAL as Record<string, readonly [number, number]>, OPAK = m.OPAK as string[];
const HEDEF = path.join(KOK, `output/doktor/${klasor}-taslak`);
fs.mkdirSync(HEDEF, { recursive: true });
const K = 'stroke="#2b2440" stroke-width="6"';
const renk = (ad: string): string => { let h = 0; for (const c of ad) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 70% 78%)`; };
const etiket = (x: number, y: number, boy: number, ad: string) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${boy}" text-anchor="middle" fill="#2b2440">${ad}</text>`;
const svg = (g: number, y: number, ic: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${g}" height="${y}">${ic}</svg>`;
function ciz(ad: string): string {
  const [g, y] = TUVAL[ad];
  if (OPAK.includes(ad)) return svg(g, y, `<rect width="${g}" height="${y}" fill="#dccbfb"/><rect y="940" width="${g}" height="${y - 940}" fill="#a9e6cc"/>`);
  if (g === 2048 && y === 1152) {
    // yakın plan katmanı: karakter (gövde + baş) ya da yalnız ilgili bölge; ince çerçeveli şeffaf yer tutucu
    const govde = /yakin|pati|bas|^pm-/.test(ad);
    return svg(g, y, (govde ? `<ellipse cx="900" cy="330" rx="300" ry="250" fill="${renk(ad)}" ${K}/><rect x="600" y="560" width="600" height="420" rx="120" fill="${renk(ad + 'g')}" ${K}/>` : `<rect x="560" y="500" width="700" height="300" rx="60" fill="${renk(ad)}" opacity=".6" ${K}/>`)
      + etiket(900, 300, 44, ad));
  }
  const yuvarlak = /balon|kar|isilti|konfeti|buhar|sicak|cikartma|yaprak|birikinti/.test(ad);
  return svg(g, y, (yuvarlak ? `<ellipse cx="${g / 2}" cy="${y / 2}" rx="${g * 0.4}" ry="${y * 0.4}" fill="${renk(ad)}" ${K}/>` : `<rect x="${g * 0.1}" y="${y * 0.08}" width="${g * 0.8}" height="${y * 0.84}" rx="${Math.min(g, y) * 0.16}" fill="${renk(ad)}" ${K}/>`)
    + etiket(g / 2, y / 2 + 6, Math.max(13, Math.min(g, y) / 9), ad));
}
let n = 0;
for (const ad of dosyalar) { await sharp(Buffer.from(ciz(ad))).png().toFile(path.join(HEDEF, ad + '.png')); n++; }
console.log('geçici çizim:', n, '→', path.relative(KOK, HEDEF));
